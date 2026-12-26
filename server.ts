import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json({ limit: '256kb' }));

// Only these sites may call the API from a browser. Requests from the game's own
// page are same-origin and need no CORS headers. Add more with ALLOWED_ORIGINS
// (comma separated) in the environment.
const allowedOriginPattern = /^https?:\/\/(localhost|127\.0\.0\.1|[a-z0-9-]+(\.[a-z0-9-]+)*\.run\.app)(:\d+)?$/i;
const extraOrigins = (process.env.ALLOWED_ORIGINS || '').split(',').map(o => o.trim()).filter(Boolean);
const isAllowedOrigin = (origin: string) => allowedOriginPattern.test(origin) || extraOrigins.includes(origin);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  res.header('Vary', 'Origin');
  const isSameOrigin = !!origin && origin.replace(/^https?:\/\//, '') === req.headers.host;
  if (origin && !isSameOrigin) {
    if (!isAllowedOrigin(origin)) {
      res.status(403).json({ error: 'Origin not allowed' });
      return;
    }
    res.header('Access-Control-Allow-Origin', origin);
  }
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
    return;
  }
  next();
});

// ============================================================================
// AUTHORITATIVE MULTIPLAYER ENGINE & ROOM STATE STORE
// ============================================================================

export interface AuthoritativePlayer {
  id: string;
  name: string;
  isHost: boolean;
  role: 'host' | 'client';
  status: 'connected' | 'ready' | 'acting' | 'waiting' | 'voted' | 'disconnected';
  character: any;
  ping: number;
  joinedAt: number;
  lastHeartbeat: number;
  personalQuestId?: string;
  secretInfoIds?: string[];
}

export interface AuthoritativeRoom {
  roomCode: string;
  partyCode: string;
  hostId: string;
  hostName: string;
  maxPlayers: number;
  phase: 'lobby' | 'adventuring' | 'voting' | 'combat' | 'camp';
  players: AuthoritativePlayer[];
  currentTurnPlayerId?: string;
  turnCountdown: number;
  activeVote?: any;
  worldState: any;
  recentPings: any[];
  partyCompanions?: any[];
  combatState?: {
    enemies: any[];
    round: number;
    log: any[];
    coopCooldowns?: Record<string, number>;
  };
  createdAt: number;
  lastActive: number;
}

// In-Memory & File-Backed Authoritative Rooms Store
// Note: /tmp provides ephemeral container-level persistence across process restarts,
// but is not distributed across separate Cloud Run horizontal autoscaled instances.
const rooms = new Map<string, AuthoritativeRoom>();
const ROOMS_FILE = '/tmp/aetheria_active_rooms.json';

function saveRoomsToDisk() {
  try {
    const list = Array.from(rooms.values());
    const tempFile = `${ROOMS_FILE}.${Date.now()}.${Math.random().toString(36).substring(2, 6)}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(list, null, 2), 'utf-8');
    fs.renameSync(tempFile, ROOMS_FILE);
  } catch (err) {
    console.warn('File-backed room persistence write warning:', err);
  }
}

function loadRoomsFromDisk() {
  try {
    if (fs.existsSync(ROOMS_FILE)) {
      const raw = fs.readFileSync(ROOMS_FILE, 'utf-8');
      try {
        const list = JSON.parse(raw);
        if (Array.isArray(list)) {
          const now = Date.now();
          for (const r of list) {
            // Filter out completely expired rooms older than 2 hours with all disconnected
            const isExpired = (now - r.lastActive > 2 * 60 * 60 * 1000) && r.players?.every((p: any) => p.status === 'disconnected');
            if (r && r.roomCode && !isExpired) {
              rooms.set(r.roomCode.toUpperCase(), r);
            }
          }
        }
      } catch (parseErr) {
        console.warn('Corrupted rooms persistence JSON detected. Recovering cleanly with empty/active in-memory state:', parseErr);
      }
    }
  } catch (readErr) {
    console.warn('Disk read warning during room initialization:', readErr);
  }
}

// Initial load on server startup
loadRoomsFromDisk();

export type RoomLookupResult = 
  | { success: true; room: AuthoritativeRoom }
  | { success: false; error: 'not_found' | 'ambiguous'; matchingCodes?: string[] };

/**
 * Robust room lookup supporting exact match, stripped symbols, URL unwrapping,
 * and unambiguous suffix matching.
 */
export function lookupRoomByCode(inputCode: string): RoomLookupResult {
  if (!inputCode) return { success: false, error: 'not_found' };
  
  let raw = String(inputCode).trim().toUpperCase();
  // Strip URL wrappers if user pasted full URL (e.g. ?party=AETH-9315 or ?room=AETH-9315)
  if (raw.includes('PARTY=')) {
    raw = raw.split('PARTY=')[1].split('&')[0];
  } else if (raw.includes('ROOM=')) {
    raw = raw.split('ROOM=')[1].split('&')[0];
  }
  // Strip surrounding quotes or formatting spaces
  raw = raw.replace(/["']/g, '').trim();

  // 1. Direct exact match
  if (rooms.has(raw)) {
    return { success: true, room: rooms.get(raw)! };
  }

  // 2. Normalized alphanumeric match (stripping dashes, spaces, symbols)
  const normInput = raw.replace(/[^A-Z0-9]/g, '');
  if (!normInput) return { success: false, error: 'not_found' };

  const exactAlphaMatches: AuthoritativeRoom[] = [];
  const suffixMatches: AuthoritativeRoom[] = [];

  for (const [code, r] of rooms.entries()) {
    const normRoom = code.replace(/[^A-Z0-9]/g, '');
    if (normRoom === normInput) {
      exactAlphaMatches.push(r);
    } else if (normInput.length >= 4 && normRoom.endsWith(normInput)) {
      suffixMatches.push(r);
    }
  }

  // Prioritize exact alphanumeric match (e.g. AETH9315 vs AETH-9315)
  if (exactAlphaMatches.length === 1) {
    return { success: true, room: exactAlphaMatches[0] };
  }
  if (exactAlphaMatches.length > 1) {
    return { 
      success: false, 
      error: 'ambiguous', 
      matchingCodes: exactAlphaMatches.map(m => m.roomCode) 
    };
  }

  // Suffix match (e.g. user entered "9315" for "AETH-9315")
  if (suffixMatches.length === 1) {
    return { success: true, room: suffixMatches[0] };
  }
  if (suffixMatches.length > 1) {
    return { 
      success: false, 
      error: 'ambiguous', 
      matchingCodes: suffixMatches.map(m => m.roomCode) 
    };
  }

  return { success: false, error: 'not_found' };
}

/**
 * Backward-compatible helper returning single room or undefined
 */
export function findRoomByAnyCode(inputCode: string): AuthoritativeRoom | undefined {
  const result = lookupRoomByCode(inputCode);
  return result.success ? result.room : undefined;
}

// Server-Sent Events subscribers: roomCode -> Set of express Response objects
const sseClients = new Map<string, Set<express.Response>>();

function broadcastRoomUpdate(roomCode: string, eventType: string, data: any) {
  const clients = sseClients.get(roomCode);
  if (!clients || clients.size === 0) return;

  const payload = `event: ${eventType}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const client of clients) {
    try {
      client.write(payload);
      if (typeof (client as any).flush === 'function') {
        (client as any).flush();
      }
    } catch {
      clients.delete(client);
    }
  }
}

// Background Room Cleanup & Disconnect Watchdog (runs every 5s)
setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms.entries()) {
    let stateChanged = false;

    // Check disconnected players (no heartbeat for > 15 seconds)
    for (const player of room.players) {
      if (player.status !== 'disconnected' && now - player.lastHeartbeat > 15000) {
        player.status = 'disconnected';
        stateChanged = true;

        // If disconnected player was active in combat turn, advance turn automatically
        if (room.currentTurnPlayerId === player.id) {
          const aliveConnected = room.players.filter(p => p.status !== 'disconnected');
          if (aliveConnected.length > 0) {
            room.currentTurnPlayerId = aliveConnected[0].id;
            room.turnCountdown = 30;
          }
        }

        // If host disconnected, promote first connected player
        if (player.isHost) {
          player.isHost = false;
          const nextHost = room.players.find(p => p.status !== 'disconnected');
          if (nextHost) {
            nextHost.isHost = true;
            nextHost.role = 'host';
            room.hostId = nextHost.id;
            room.hostName = nextHost.name;
          }
        }
      }
    }

    // In combat, tick turn countdown
    if (room.phase === 'combat' && room.currentTurnPlayerId) {
      if (room.turnCountdown > 0) {
        room.turnCountdown -= 1;
      } else {
        // Turn timeout: server forces turn advance to prevent freezing
        const nextPlayer = room.players.find(p => p.id !== room.currentTurnPlayerId && p.status !== 'disconnected');
        if (nextPlayer) {
          room.currentTurnPlayerId = nextPlayer.id;
        }
        room.turnCountdown = 30;
        stateChanged = true;
      }
    }

    if (stateChanged) {
      broadcastRoomUpdate(code, 'ROOM_STATE_SYNC', room);
    }

    // Purge completely dead rooms after 2 hours of inactivity
    if (now - room.lastActive > 2 * 60 * 60 * 1000 && room.players.every(p => p.status === 'disconnected')) {
      rooms.delete(code);
      sseClients.delete(code);
    }
  }
}, 3000);

// ============================================================================
// API ROUTES
// ============================================================================

// Backend Health & Status
app.get('/api/multiplayer/status', (_req, res) => {
  res.json({
    status: 'online',
    server: 'Chronicles of Aetheria Server-Authoritative Engine',
    version: '2.5.0',
    activeRooms: rooms.size,
    timestamp: Date.now()
  });
});

// Create Room (Host)
app.post('/api/multiplayer/rooms/create', (req, res) => {
  try {
    const { hostHero, requestedCode } = req.body;
    if (!hostHero || !hostHero.name) {
      res.status(400).json({ error: 'Valid host hero is required' });
      return;
    }

    const roomCode = (requestedCode || 'AETH-' + Math.floor(1000 + Math.random() * 9000)).toUpperCase();
    const hostId = 'p_' + Math.random().toString(36).substring(2, 9);

    const hostPlayer: AuthoritativePlayer = {
      id: hostId,
      name: hostHero.name,
      isHost: true,
      role: 'host',
      status: 'ready',
      character: hostHero,
      ping: 10,
      joinedAt: Date.now(),
      lastHeartbeat: Date.now()
    };

    const newRoom: AuthoritativeRoom = {
      roomCode,
      partyCode: roomCode,
      hostId,
      hostName: hostHero.name,
      maxPlayers: 5,
      phase: 'lobby',
      players: [hostPlayer],
      turnCountdown: 30,
      worldState: {
        version: 2,
        villageReputation: { eldermoor: 50 },
        factionReputation: { adventurers_guild: 25, royal_guard: 10, aether_cult: -50 },
        villageStatuses: { eldermoor: 'thriving' },
        importantNpcFates: { tomas: 'alive', aldric: 'alive', saffron: 'alive', barnaby: 'alive' },
        monstersSlainTotal: 0,
        aetherCrystalsRecovered: 0,
        unlockedExpeditionHubs: ['eldermoor', 'aetherwood'],
        worldThreatLevel: 1,
        decisionsHistory: []
      },
      recentPings: [],
      createdAt: Date.now(),
      lastActive: Date.now()
    };

    rooms.set(roomCode, newRoom);
    saveRoomsToDisk();
    res.json({ success: true, room: newRoom, playerId: hostId });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to create room' });
  }
});

// Join Room (Client)
app.post('/api/multiplayer/rooms/join', (req, res) => {
  try {
    const { roomCode, hero, existingPlayerId } = req.body;
    if (!roomCode || !hero) {
      res.status(400).json({ error: 'roomCode and hero are required' });
      return;
    }

    const lookup = lookupRoomByCode(roomCode);
    if (!lookup.success) {
      if (lookup.error === 'ambiguous') {
        res.status(409).json({ 
          error: `Multiple rooms match this code suffix (${lookup.matchingCodes?.join(', ')}). Please enter the full room code.`,
          code: 'AMBIGUOUS_CODE',
          matchingCodes: lookup.matchingCodes 
        });
        return;
      }
      res.status(404).json({ error: 'Room not found. Check the code and try again.', code: 'NOT_FOUND' });
      return;
    }

    const room = lookup.room;
    const cleanCode = room.roomCode;

    // Check room expiry (inactive for > 2 hours with all players disconnected)
    const now = Date.now();
    const isExpired = (now - room.lastActive > 2 * 60 * 60 * 1000) && room.players.every(p => p.status === 'disconnected');
    if (isExpired) {
      rooms.delete(cleanCode);
      saveRoomsToDisk();
      res.status(410).json({ error: 'Party room has expired due to prolonged inactivity.', code: 'ROOM_EXPIRED' });
      return;
    }

    // Reconnection check by ID or previously disconnected player with same hero name
    const reconnectCandidate = room.players.find(p => 
      (existingPlayerId && p.id === existingPlayerId) ||
      (p.status === 'disconnected' && p.name.trim().toLowerCase() === (hero.name || '').trim().toLowerCase())
    );

    if (reconnectCandidate) {
      reconnectCandidate.status = 'ready';
      reconnectCandidate.character = hero;
      reconnectCandidate.lastHeartbeat = Date.now();
      room.lastActive = Date.now();
      saveRoomsToDisk();
      broadcastRoomUpdate(cleanCode, 'ROOM_STATE_SYNC', room);
      res.json({ success: true, room, playerId: reconnectCandidate.id, isReconnect: true });
      return;
    }

    // Check room capacity
    const connectedPlayers = room.players.filter(p => p.status !== 'disconnected');
    if (connectedPlayers.length >= room.maxPlayers) {
      res.status(400).json({ error: 'Party room is already at maximum capacity (5 players)', code: 'ROOM_FULL' });
      return;
    }

    const isReconnect = Boolean(existingPlayerId);
    const newPlayerId = existingPlayerId || ('p_' + Math.random().toString(36).substring(2, 9));
    const newPlayer: AuthoritativePlayer = {
      id: newPlayerId,
      name: hero.name || 'Hero',
      isHost: false,
      role: 'client',
      status: 'ready',
      character: hero,
      ping: 25,
      joinedAt: Date.now(),
      lastHeartbeat: Date.now()
    };

    room.players.push(newPlayer);
    room.lastActive = Date.now();
    saveRoomsToDisk();

    broadcastRoomUpdate(cleanCode, 'PLAYER_JOINED', { player: newPlayer, room });
    broadcastRoomUpdate(cleanCode, 'ROOM_STATE_SYNC', room);

    res.json({ success: true, room, playerId: newPlayerId, isReconnect });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to join room' });
  }
});

// Get Room State
app.get('/api/multiplayer/rooms/:code', (req, res) => {
  const room = findRoomByAnyCode(req.params.code);
  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }
  res.json({ success: true, room });
});

// SSE Real-time Stream for Room
app.get('/api/multiplayer/rooms/:code/stream', (req, res) => {
  const room = findRoomByAnyCode(req.params.code);
  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }
  const roomCode = room.roomCode;

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  if (!sseClients.has(roomCode)) {
    sseClients.set(roomCode, new Set());
  }
  sseClients.get(roomCode)!.add(res);

  // Send initial state immediately
  res.write(`event: ROOM_INIT\ndata: ${JSON.stringify(room)}\n\n`);
  if (typeof (res as any).flush === 'function') {
    (res as any).flush();
  }

  // Periodic keep-alive ping every 15s to keep proxy connections warm
  const pingInterval = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch {
      clearInterval(pingInterval);
    }
  }, 15000);

  req.on('close', () => {
    clearInterval(pingInterval);
    sseClients.get(roomCode)?.delete(res);
  });
});

// Heartbeat & Connection Keep-Alive
app.post('/api/multiplayer/rooms/:code/heartbeat', (req, res) => {
  const room = findRoomByAnyCode(req.params.code);
  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }
  const roomCode = room.roomCode;
  const { playerId, ping } = req.body;

  const player = room.players.find(p => p.id === playerId);
  if (player) {
    player.lastHeartbeat = Date.now();
    if (ping) player.ping = ping;
    if (player.status === 'disconnected') {
      player.status = 'ready';
      broadcastRoomUpdate(roomCode, 'ROOM_STATE_SYNC', room);
    }
  }

  // Return the FULL authoritative room object so heartbeat acts as guaranteed fallback sync
  res.json({ 
    success: true, 
    room,
    turnCountdown: room.turnCountdown, 
    currentTurnPlayerId: room.currentTurnPlayerId 
  });
});

// Concurrency lock for authoritative combat actions
const roomActionLocks = new Set<string>();

// Authoritative Combat Action Dispatcher (Server-Validated)
app.post('/api/multiplayer/rooms/:code/action', (req, res) => {
  const room = findRoomByAnyCode(req.params.code);
  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }
  const roomCode = room.roomCode;

  // Concurrent request / double-click protection per room
  if (roomActionLocks.has(roomCode)) {
    res.status(409).json({ error: 'Another combat action is currently resolving; please wait.' });
    return;
  }
  roomActionLocks.add(roomCode);

  try {
    const { playerId, actionType, payload } = req.body;

    // Turn authorization check
    if (room.phase === 'combat' && room.currentTurnPlayerId && room.currentTurnPlayerId !== playerId) {
      res.status(403).json({ error: 'Action rejected: Not your turn!' });
      return;
    }

    room.lastActive = Date.now();

    // Handle and server-validate combat action
    if (actionType === 'ATTACK' || actionType === 'SKILL' || actionType === 'COMBO') {
      if (actionType === 'COMBO') {
        const comboId = payload?.comboId;
        if (!room.combatState) {
          room.combatState = { enemies: [], round: 1, log: [], coopCooldowns: {} };
        } else if (!room.combatState.coopCooldowns) {
          room.combatState.coopCooldowns = {};
        }

        const currentCd = room.combatState?.coopCooldowns?.[comboId] || 0;
        if (currentCd > 0) {
          res.status(400).json({ error: `Co-op skill is currently on cooldown (${currentCd} turns remaining)` });
          return;
        }

        // Validate player MP resource
        const actorPlayer = room.players.find(p => p.id === playerId);
        const apCost = payload?.apCost ?? 3;
        if (actorPlayer?.character && actorPlayer.character.mp !== undefined && actorPlayer.character.mp < apCost) {
          res.status(400).json({ error: `Insufficient MP for Co-op combo (Required: ${apCost}, Available: ${actorPlayer.character.mp})` });
          return;
        }
        if (actorPlayer?.character && actorPlayer.character.mp !== undefined) {
          actorPlayer.character.mp = Math.max(0, actorPlayer.character.mp - apCost);
        }

        // Apply authoritative cooldown
        const cdTurns = payload?.cooldownTurns || 3;
        if (room.combatState?.coopCooldowns) {
          room.combatState.coopCooldowns[comboId] = cdTurns;
        }
      }

      // Advance to next living player
      const activePlayers = room.players.filter(p => p.status !== 'disconnected' && p.character?.hp > 0);
      const currentIdx = activePlayers.findIndex(p => p.id === playerId);
      const nextIdx = (currentIdx + 1) % activePlayers.length;
      room.currentTurnPlayerId = activePlayers[nextIdx]?.id || playerId;
      room.turnCountdown = 30;

      // Tick down all coop cooldowns when a round passes
      if (room.combatState?.coopCooldowns && nextIdx === 0) {
        room.combatState.round = (room.combatState.round || 1) + 1;
        for (const cid in room.combatState.coopCooldowns) {
          // Never decrement the combo that was executed in this very action
          if (actionType === 'COMBO' && payload?.comboId === cid) {
            continue;
          }
          if (room.combatState.coopCooldowns[cid] > 0) {
            room.combatState.coopCooldowns[cid] -= 1;
          }
        }
      }

      // Authoritative persistence to disk
      saveRoomsToDisk();

      broadcastRoomUpdate(roomCode, 'COMBAT_ACTION_SYNC', {
        actionType,
        actorPlayerId: playerId,
        payload,
        nextTurnPlayerId: room.currentTurnPlayerId,
        turnCountdown: 30,
        coopCooldowns: room.combatState?.coopCooldowns
      });
      broadcastRoomUpdate(roomCode, 'ROOM_STATE_SYNC', room);

      res.json({ success: true, nextTurnPlayerId: room.currentTurnPlayerId, coopCooldowns: room.combatState?.coopCooldowns });
      return;
    } else if (actionType === 'TURN_PASS') {
      const activePlayers = room.players.filter(p => p.status !== 'disconnected');
      const currentIdx = activePlayers.findIndex(p => p.id === playerId);
      const nextIdx = (currentIdx + 1) % activePlayers.length;
      room.currentTurnPlayerId = activePlayers[nextIdx]?.id || playerId;
      room.turnCountdown = 30;

      // Tick down all coop cooldowns when a round passes
      if (room.combatState?.coopCooldowns && nextIdx === 0) {
        room.combatState.round = (room.combatState.round || 1) + 1;
        for (const cid in room.combatState.coopCooldowns) {
          if (room.combatState.coopCooldowns[cid] > 0) {
            room.combatState.coopCooldowns[cid] -= 1;
          }
        }
      }

      saveRoomsToDisk();

      broadcastRoomUpdate(roomCode, 'TURN_ADVANCED', {
        currentTurnPlayerId: room.currentTurnPlayerId,
        turnCountdown: 30,
        coopCooldowns: room.combatState?.coopCooldowns
      });
      broadcastRoomUpdate(roomCode, 'ROOM_STATE_SYNC', room);
      res.json({ success: true, nextTurnPlayerId: room.currentTurnPlayerId, coopCooldowns: room.combatState?.coopCooldowns });
      return;
    }

    saveRoomsToDisk();
    broadcastRoomUpdate(roomCode, 'ROOM_STATE_SYNC', room);
    res.json({ success: true, room });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Action execution error' });
  } finally {
    roomActionLocks.delete(roomCode);
  }
});

// Authoritative Story Vote Dispatcher
app.post('/api/multiplayer/rooms/:code/vote', (req, res) => {
  const room = findRoomByAnyCode(req.params.code);
  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }
  const roomCode = room.roomCode;
  const { playerId, optionId, voteSession } = req.body;

  if (voteSession) {
    room.activeVote = voteSession;
    room.phase = 'voting';
  } else if (room.activeVote) {
    room.activeVote.votes[playerId] = optionId;
  }

  saveRoomsToDisk();
  broadcastRoomUpdate(roomCode, 'VOTE_SYNC', { activeVote: room.activeVote });
  broadcastRoomUpdate(roomCode, 'ROOM_STATE_SYNC', room);

  res.json({ success: true, activeVote: room.activeVote });
});

// Resolve Story Vote (Host or Consensus)
app.post('/api/multiplayer/rooms/:code/vote-resolve', (req, res) => {
  const room = findRoomByAnyCode(req.params.code);
  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }
  const roomCode = room.roomCode;
  const { winningOptionId, tieEvent } = req.body;

  if (room.activeVote) {
    room.activeVote.status = tieEvent ? 'tie' : 'concluded';
    room.activeVote.winningOptionId = winningOptionId;
    room.activeVote.tieEvent = tieEvent;
    room.phase = 'adventuring';
  }

  saveRoomsToDisk();
  broadcastRoomUpdate(roomCode, 'STORY_VOTE_RESOLVE', {
    status: room.activeVote?.status || 'concluded',
    winningOptionId,
    tieEvent
  });
  broadcastRoomUpdate(roomCode, 'ROOM_STATE_SYNC', room);

  res.json({ success: true, activeVote: room.activeVote });
});

// Synchronize World State & Consequence Decisions Across Co-op Party
app.post('/api/multiplayer/rooms/:code/world-sync', (req, res) => {
  const room = findRoomByAnyCode(req.params.code);
  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }
  const roomCode = room.roomCode;
  const { worldState, decisionNote } = req.body;

  room.worldState = { ...room.worldState, ...worldState };
  if (decisionNote && Array.isArray(room.worldState.decisionsHistory)) {
    room.worldState.decisionsHistory.push(decisionNote);
  }
  room.lastActive = Date.now();

  saveRoomsToDisk();
  broadcastRoomUpdate(roomCode, 'WORLD_STATE_SYNC', { worldState: room.worldState });
  broadcastRoomUpdate(roomCode, 'ROOM_STATE_SYNC', room);

  res.json({ success: true, worldState: room.worldState });
});

// Synchronize Current Story Node Across Co-op Party
app.post('/api/multiplayer/rooms/:code/story-sync', (req, res) => {
  const room = findRoomByAnyCode(req.params.code);
  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }
  const roomCode = room.roomCode;
  const { nodeId, actorPlayerId } = req.body;

  room.lastActive = Date.now();
  saveRoomsToDisk();
  broadcastRoomUpdate(roomCode, 'STORY_NODE_SYNC', { nodeId, actorPlayerId });

  res.json({ success: true, nodeId });
});

// Synchronize Authoritative Combat State Across Co-op Party
app.post('/api/multiplayer/rooms/:code/combat-sync', (req, res) => {
  const room = findRoomByAnyCode(req.params.code);
  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }
  const roomCode = room.roomCode;
  const { combatState } = req.body;

  room.combatState = combatState;
  room.phase = 'combat';
  room.lastActive = Date.now();

  saveRoomsToDisk();
  broadcastRoomUpdate(roomCode, 'COMBAT_STATE_SYNC', { combatState });

  res.json({ success: true });
});

// Synchronize Quest Progression & Consequences
app.post('/api/multiplayer/rooms/:code/quest-sync', (req, res) => {
  const room = findRoomByAnyCode(req.params.code);
  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }
  const roomCode = room.roomCode;
  const { questId, questData } = req.body;

  room.lastActive = Date.now();
  saveRoomsToDisk();
  broadcastRoomUpdate(roomCode, 'QUEST_SYNC', { questId, questData });

  res.json({ success: true });
});

// Synchronize Companion State (Memories, Relationships, Moods) Across Co-op Party
app.post('/api/multiplayer/rooms/:code/companion-sync', (req, res) => {
  const room = findRoomByAnyCode(req.params.code);
  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }
  const roomCode = room.roomCode;
  const { partyCompanions } = req.body;

  room.partyCompanions = partyCompanions;
  room.lastActive = Date.now();
  saveRoomsToDisk();
  broadcastRoomUpdate(roomCode, 'COMPANION_STATE_SYNC', { partyCompanions });

  res.json({ success: true, count: partyCompanions?.length || 0 });
});

// Tactical Ping / Emote Dispatcher
app.post('/api/multiplayer/rooms/:code/ping', (req, res) => {
  const room = findRoomByAnyCode(req.params.code);
  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }
  const roomCode = room.roomCode;
  const { playerId, icon, messageEn, messageTh } = req.body;

  const sender = room.players.find(p => p.id === playerId);
  const pingItem = {
    senderId: playerId,
    senderName: sender?.name || 'Party Member',
    icon,
    messageEn,
    messageTh,
    timestamp: Date.now()
  };

  room.recentPings = [pingItem, ...room.recentPings.slice(0, 5)];
  saveRoomsToDisk();
  broadcastRoomUpdate(roomCode, 'PARTY_PING', pingItem);
  res.json({ success: true });
});

// Leave Room
app.post('/api/multiplayer/rooms/:code/leave', (req, res) => {
  const room = findRoomByAnyCode(req.params.code);
  if (room) {
    const roomCode = room.roomCode;
    const { playerId } = req.body;
    room.players = room.players.filter(p => p.id !== playerId);
    if (room.players.length === 0) {
      rooms.delete(roomCode);
    } else {
      if (room.hostId === playerId) {
        room.players[0].isHost = true;
        room.players[0].role = 'host';
        room.hostId = room.players[0].id;
        room.hostName = room.players[0].name;
      }
      broadcastRoomUpdate(roomCode, 'ROOM_STATE_SYNC', room);
    }
    saveRoomsToDisk();
  }
  res.json({ success: true });
});

// ============================================================================
// FRONTEND SERVING (VITE DEV / STATIC PROD)
// ============================================================================

async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    // In Dev: Mount Vite middlewares for instant HMR / fast reload
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, port: PORT, host: '0.0.0.0' },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // In Production: Serve compiled static assets
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.resolve(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🏰 Chronicles of Aetheria RPG Server running on port ${PORT}`);
    console.log(`🌐 Real Online Multiplayer Engine Active on /api/multiplayer/`);
  });
}

startServer().catch(err => {
  console.error('Fatal: Failed to start server:', err);
  process.exit(1);
});
