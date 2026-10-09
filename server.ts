import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json());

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
  };
  createdAt: number;
  lastActive: number;
}

// In-Memory Authoritative Rooms
const rooms = new Map<string, AuthoritativeRoom>();

// Server-Sent Events subscribers: roomCode -> Set of express Response objects
const sseClients = new Map<string, Set<express.Response>>();

function broadcastRoomUpdate(roomCode: string, eventType: string, data: any) {
  const clients = sseClients.get(roomCode);
  if (!clients || clients.size === 0) return;

  const payload = `event: ${eventType}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const client of clients) {
    try {
      client.write(payload);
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

    const cleanCode = roomCode.trim().toUpperCase();
    const room = rooms.get(cleanCode);
    if (!room) {
      res.status(404).json({ error: 'Room not found. Check the code and try again.' });
      return;
    }

    // Reconnection check
    if (existingPlayerId) {
      const existing = room.players.find(p => p.id === existingPlayerId);
      if (existing) {
        existing.status = 'ready';
        existing.character = hero;
        existing.lastHeartbeat = Date.now();
        room.lastActive = Date.now();
        broadcastRoomUpdate(cleanCode, 'ROOM_STATE_SYNC', room);
        res.json({ success: true, room, playerId: existing.id, isReconnect: true });
        return;
      }
    }

    if (room.players.filter(p => p.status !== 'disconnected').length >= room.maxPlayers) {
      res.status(400).json({ error: 'Party room is already at maximum capacity (5 players)' });
      return;
    }

    const newPlayerId = 'p_' + Math.random().toString(36).substring(2, 9);
    const newPlayer: AuthoritativePlayer = {
      id: newPlayerId,
      name: hero.name,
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

    broadcastRoomUpdate(cleanCode, 'PLAYER_JOINED', { player: newPlayer, room });
    broadcastRoomUpdate(cleanCode, 'ROOM_STATE_SYNC', room);

    res.json({ success: true, room, playerId: newPlayerId });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to join room' });
  }
});

// Get Room State
app.get('/api/multiplayer/rooms/:code', (req, res) => {
  const room = rooms.get(req.params.code.toUpperCase());
  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }
  res.json({ success: true, room });
});

// SSE Real-time Stream for Room
app.get('/api/multiplayer/rooms/:code/stream', (req, res) => {
  const roomCode = req.params.code.toUpperCase();
  const room = rooms.get(roomCode);
  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  if (!sseClients.has(roomCode)) {
    sseClients.set(roomCode, new Set());
  }
  sseClients.get(roomCode)!.add(res);

  // Send initial state immediately
  res.write(`event: ROOM_INIT\ndata: ${JSON.stringify(room)}\n\n`);

  req.on('close', () => {
    sseClients.get(roomCode)?.delete(res);
  });
});

// Heartbeat & Connection Keep-Alive
app.post('/api/multiplayer/rooms/:code/heartbeat', (req, res) => {
  const roomCode = req.params.code.toUpperCase();
  const { playerId, ping } = req.body;
  const room = rooms.get(roomCode);
  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }

  const player = room.players.find(p => p.id === playerId);
  if (player) {
    player.lastHeartbeat = Date.now();
    if (ping) player.ping = ping;
    if (player.status === 'disconnected') {
      player.status = 'ready';
      broadcastRoomUpdate(roomCode, 'ROOM_STATE_SYNC', room);
    }
  }

  res.json({ success: true, turnCountdown: room.turnCountdown, currentTurnPlayerId: room.currentTurnPlayerId });
});

// Authoritative Combat Action Dispatcher (Server-Validated)
app.post('/api/multiplayer/rooms/:code/action', (req, res) => {
  try {
    const roomCode = req.params.code.toUpperCase();
    const { playerId, actionType, payload } = req.body;
    const room = rooms.get(roomCode);
    if (!room) {
      res.status(404).json({ error: 'Room not found' });
      return;
    }

    // Turn authorization check
    if (room.phase === 'combat' && room.currentTurnPlayerId && room.currentTurnPlayerId !== playerId) {
      res.status(403).json({ error: 'Action rejected: Not your turn!' });
      return;
    }

    room.lastActive = Date.now();

    // Handle and server-validate combat action
    if (actionType === 'ATTACK' || actionType === 'SKILL' || actionType === 'COMBO') {
      // Advance to next living player
      const activePlayers = room.players.filter(p => p.status !== 'disconnected' && p.character?.hp > 0);
      const currentIdx = activePlayers.findIndex(p => p.id === playerId);
      const nextIdx = (currentIdx + 1) % activePlayers.length;
      room.currentTurnPlayerId = activePlayers[nextIdx]?.id || playerId;
      room.turnCountdown = 30;

      broadcastRoomUpdate(roomCode, 'COMBAT_ACTION_SYNC', {
        actionType,
        actorPlayerId: playerId,
        payload,
        nextTurnPlayerId: room.currentTurnPlayerId,
        turnCountdown: 30
      });
    } else if (actionType === 'TURN_PASS') {
      const activePlayers = room.players.filter(p => p.status !== 'disconnected');
      const currentIdx = activePlayers.findIndex(p => p.id === playerId);
      const nextIdx = (currentIdx + 1) % activePlayers.length;
      room.currentTurnPlayerId = activePlayers[nextIdx]?.id || playerId;
      room.turnCountdown = 30;

      broadcastRoomUpdate(roomCode, 'TURN_ADVANCED', {
        currentTurnPlayerId: room.currentTurnPlayerId,
        turnCountdown: 30
      });
    }

    broadcastRoomUpdate(roomCode, 'ROOM_STATE_SYNC', room);
    res.json({ success: true, room });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Action execution error' });
  }
});

// Authoritative Story Vote Dispatcher
app.post('/api/multiplayer/rooms/:code/vote', (req, res) => {
  const roomCode = req.params.code.toUpperCase();
  const { playerId, optionId, voteSession } = req.body;
  const room = rooms.get(roomCode);
  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }

  if (voteSession) {
    room.activeVote = voteSession;
    room.phase = 'voting';
  } else if (room.activeVote) {
    room.activeVote.votes[playerId] = optionId;
  }

  broadcastRoomUpdate(roomCode, 'VOTE_SYNC', { activeVote: room.activeVote });
  broadcastRoomUpdate(roomCode, 'ROOM_STATE_SYNC', room);

  res.json({ success: true, activeVote: room.activeVote });
});

// Resolve Story Vote (Host or Consensus)
app.post('/api/multiplayer/rooms/:code/vote-resolve', (req, res) => {
  const roomCode = req.params.code.toUpperCase();
  const { winningOptionId, tieEvent } = req.body;
  const room = rooms.get(roomCode);
  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }

  if (room.activeVote) {
    room.activeVote.status = tieEvent ? 'tie' : 'concluded';
    room.activeVote.winningOptionId = winningOptionId;
    room.activeVote.tieEvent = tieEvent;
    room.phase = 'adventuring';
  }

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
  const roomCode = req.params.code.toUpperCase();
  const { worldState, decisionNote } = req.body;
  const room = rooms.get(roomCode);
  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }

  room.worldState = { ...room.worldState, ...worldState };
  if (decisionNote && Array.isArray(room.worldState.decisionsHistory)) {
    room.worldState.decisionsHistory.push(decisionNote);
  }
  room.lastActive = Date.now();

  broadcastRoomUpdate(roomCode, 'WORLD_STATE_SYNC', { worldState: room.worldState });
  broadcastRoomUpdate(roomCode, 'ROOM_STATE_SYNC', room);

  res.json({ success: true, worldState: room.worldState });
});

// Synchronize Current Story Node Across Co-op Party
app.post('/api/multiplayer/rooms/:code/story-sync', (req, res) => {
  const roomCode = req.params.code.toUpperCase();
  const { nodeId, actorPlayerId } = req.body;
  const room = rooms.get(roomCode);
  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }

  room.lastActive = Date.now();
  broadcastRoomUpdate(roomCode, 'STORY_NODE_SYNC', { nodeId, actorPlayerId });

  res.json({ success: true, nodeId });
});

// Synchronize Authoritative Combat State Across Co-op Party
app.post('/api/multiplayer/rooms/:code/combat-sync', (req, res) => {
  const roomCode = req.params.code.toUpperCase();
  const { combatState } = req.body;
  const room = rooms.get(roomCode);
  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }

  room.combatState = combatState;
  room.phase = 'combat';
  room.lastActive = Date.now();

  broadcastRoomUpdate(roomCode, 'COMBAT_STATE_SYNC', { combatState });

  res.json({ success: true });
});

// Synchronize Quest Progression & Consequences
app.post('/api/multiplayer/rooms/:code/quest-sync', (req, res) => {
  const roomCode = req.params.code.toUpperCase();
  const { questId, questData } = req.body;
  const room = rooms.get(roomCode);
  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }

  room.lastActive = Date.now();
  broadcastRoomUpdate(roomCode, 'QUEST_SYNC', { questId, questData });

  res.json({ success: true });
});

// Synchronize Companion State (Memories, Relationships, Moods) Across Co-op Party
app.post('/api/multiplayer/rooms/:code/companion-sync', (req, res) => {
  const roomCode = req.params.code.toUpperCase();
  const { partyCompanions } = req.body;
  const room = rooms.get(roomCode);
  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }

  room.partyCompanions = partyCompanions;
  room.lastActive = Date.now();
  broadcastRoomUpdate(roomCode, 'COMPANION_STATE_SYNC', { partyCompanions });

  res.json({ success: true, count: partyCompanions?.length || 0 });
});

// Tactical Ping / Emote Dispatcher
app.post('/api/multiplayer/rooms/:code/ping', (req, res) => {
  const roomCode = req.params.code.toUpperCase();
  const { playerId, icon, messageEn, messageTh } = req.body;
  const room = rooms.get(roomCode);
  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }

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
  broadcastRoomUpdate(roomCode, 'PARTY_PING', pingItem);
  res.json({ success: true });
});

// Leave Room
app.post('/api/multiplayer/rooms/:code/leave', (req, res) => {
  const roomCode = req.params.code.toUpperCase();
  const { playerId } = req.body;
  const room = rooms.get(roomCode);
  if (room) {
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
