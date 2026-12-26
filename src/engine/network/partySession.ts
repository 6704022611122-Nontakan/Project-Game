/**
 * Chronicles of Aetheria - Real-Time Party Session & Networking Engine
 * Connects to Authoritative Server (Node/Express API + SSE Streams)
 * Supports Room Codes, Host/Client Roles, Server-Side Turn Validation,
 * Story Voting, Disconnect/Reconnect Watchdog, and Single-Player Fallback.
 */

import { IN_APP } from '../../appMode';
import {
  OnlinePartySession,
  OnlinePlayer,
  StoryVoteSession,
  SharedWorldState,
  PersonalQuest
} from '../../types/multiplayer';
import { PlayerStats, ExpandedClassId, RaceId, Companion } from '../../types/game';
import { CLASS_PERSONAL_QUEST_TEMPLATES } from '../../data/personalQuests';
import { SECRET_INFORMATION_POOL } from '../../data/classPerceptions';

export type BackendConnectionMode = 'authoritative_server' | 'offline_local';

function getApiUrl(path: string): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return path;
  }
  return `http://127.0.0.1:3000${path}`;
}

export class PartySessionManager {
  private static instance: PartySessionManager | null = null;
  private channel: BroadcastChannel | null = null;
  private eventSource: EventSource | null = null;
  private heartbeatInterval: any = null;
  private isHeartbeatInFlight: boolean = false;
  private listeners: ((session: OnlinePartySession) => void)[] = [];

  public isOnline: boolean = false;
  public localPlayerId: string = '';
  public partyCode: string = '';
  public isHost: boolean = false;
  public backendMode: BackendConnectionMode = 'authoritative_server';
  public serverStatusText: string = 'Checking server connection...';

  // Real-time synchronization event callbacks
  public onStoryNodeSync?: (nodeId: string, actorPlayerId?: string) => void;
  public onWorldStateSync?: (worldState: any) => void;
  public onQuestSync?: (questId: string, questData: any) => void;
  public onCombatStateSync?: (combatState: any) => void;
  public onCompanionStateSync?: (partyCompanions: Companion[]) => void;

  public currentSession: OnlinePartySession;

  private constructor() {
    this.localPlayerId = 'p_' + Math.random().toString(36).substring(2, 9);
    this.currentSession = this.createDefaultSession();
    if (!IN_APP) this.probeServerHealth();
  }

  public static getInstance(): PartySessionManager {
    if (!PartySessionManager.instance) {
      PartySessionManager.instance = new PartySessionManager();
    }
    return PartySessionManager.instance;
  }

  /**
   * Probe real backend status on initialization
   */
  public async probeServerHealth(): Promise<boolean> {
    try {
      const res = await fetch(getApiUrl('/api/multiplayer/status'));
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const data = await res.json();
        this.backendMode = 'authoritative_server';
        this.serverStatusText = `Authoritative Server Online (v${data.version || '2.5'}) - Active Rooms: ${data.activeRooms || 0}`;
        return true;
      }
    } catch {
      // Backend not running on same origin
    }
    this.backendMode = 'offline_local';
    this.serverStatusText = 'Local Simulation Mode (Backend API not reachable)';
    return false;
  }

  private createDefaultSession(): OnlinePartySession {
    const defaultWorld: SharedWorldState = {
      version: 2,
      villageReputation: { eldermoor: 50 },
      factionReputation: { adventurers_guild: 25, royal_guard: 10, aether_cult: -40 },
      villageStatuses: { eldermoor: 'thriving' },
      importantNpcFates: { tomas: 'alive', aldric: 'alive', saffron: 'alive', barnaby: 'alive' },
      monstersSlainTotal: 0,
      aetherCrystalsRecovered: 0,
      unlockedExpeditionHubs: ['eldermoor', 'aetherwood'],
      worldThreatLevel: 1,
      decisionsHistory: []
    };

    return {
      partyCode: '',
      hostId: this.localPlayerId,
      hostName: 'Hero',
      maxPlayers: 5,
      phase: 'lobby',
      players: [],
      turnCountdown: 30,
      secretIntelPool: [...SECRET_INFORMATION_POOL],
      personalQuests: [],
      relationships: [],
      worldState: defaultWorld,
      recentPings: [],
      coopCooldowns: {}
    };
  }

  public subscribe(listener: (session: OnlinePartySession) => void): () => void {
    this.listeners.push(listener);
    listener(this.currentSession);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach(l => l({ ...this.currentSession }));
  }

  /**
   * Create a new Online Room (Host)
   */
  public async createParty(hostHero: PlayerStats, code?: string): Promise<OnlinePartySession> {
    this.isOnline = true;
    this.isHost = true;
    this.partyCode = (code || 'AETH-' + Math.floor(1000 + Math.random() * 9000)).toUpperCase();

    // 1. Try real backend creation
    try {
      const res = await fetch(getApiUrl('/api/multiplayer/rooms/create'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hostHero, requestedCode: this.partyCode })
      });

      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const data = await res.json();
        const resolvedPartyCode = data.room.partyCode || data.room.roomCode || this.partyCode;
        this.backendMode = 'authoritative_server';
        this.serverStatusText = `Authoritative Room Created: ${resolvedPartyCode}`;
        this.partyCode = resolvedPartyCode;
        this.localPlayerId = data.playerId;
        this.currentSession = {
          ...this.currentSession,
          ...data.room,
          partyCode: resolvedPartyCode,
          hostId: data.playerId,
          hostName: hostHero.name
        };

        this.initSseStream(this.partyCode);
        this.initBroadcastChannel(this.partyCode);
        this.startHeartbeat();
        this.notify();
        return this.currentSession;
      }
    } catch (err) {
      console.warn('Real server unavailable, falling back to local multi-tab sync:', err);
    }

    // 2. Graceful fallback (Local Multi-Tab via BroadcastChannel)
    this.backendMode = 'offline_local';
    this.serverStatusText = 'Local Simulation Mode (Multi-tab active)';
    this.initBroadcastChannel(this.partyCode);

    const personalQuestTpl = CLASS_PERSONAL_QUEST_TEMPLATES[hostHero.classId];
    const personalQuest: PersonalQuest = {
      ...personalQuestTpl,
      id: `pq_${this.localPlayerId}`,
      ownerPlayerId: this.localPlayerId,
      ownerName: hostHero.name,
      isCompleted: false
    };

    const hostPlayer: OnlinePlayer = {
      id: this.localPlayerId,
      name: hostHero.name,
      isHost: true,
      role: 'host',
      status: 'ready',
      character: hostHero,
      ping: 12,
      joinedAt: Date.now(),
      personalQuestId: personalQuest.id
    };

    this.currentSession = {
      ...this.currentSession,
      partyCode: this.partyCode,
      hostId: this.localPlayerId,
      hostName: hostHero.name,
      phase: 'lobby',
      players: [hostPlayer],
      personalQuests: [personalQuest]
    };

    this.broadcastLocal('SESSION_INIT', this.currentSession);
    this.notify();
    return this.currentSession;
  }

  /**
   * Join an Existing Room with Room Code (Client)
   */
  public async joinParty(partyCode: string, hero: PlayerStats): Promise<{ success: boolean; error?: string }> {
    if (!partyCode) return { success: false, error: 'Please enter a party code' };
    const cleanCode = partyCode.trim().toUpperCase();
    this.partyCode = cleanCode;

    // 1. Try real backend join
    try {
      const res = await fetch(getApiUrl('/api/multiplayer/rooms/join'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomCode: cleanCode,
          hero,
          existingPlayerId: this.localPlayerId
        })
      });

      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const data = await res.json();
        const resolvedPartyCode = data.room.partyCode || data.room.roomCode || cleanCode;
        this.isOnline = true;
        this.isHost = data.room.hostId === data.playerId;
        this.localPlayerId = data.playerId;
        this.partyCode = resolvedPartyCode;
        this.backendMode = 'authoritative_server';
        this.serverStatusText = `Authoritative Room Connected: ${resolvedPartyCode}`;
        this.currentSession = { 
          ...this.currentSession, 
          ...data.room,
          partyCode: resolvedPartyCode,
          hostId: data.room.hostId,
          hostName: data.room.hostName
        };

        this.initSseStream(resolvedPartyCode);
        this.initBroadcastChannel(resolvedPartyCode);
        this.startHeartbeat();

        const myJoinPlayer = this.currentSession.players.find(p => p.id === data.playerId);
        if (myJoinPlayer) {
          this.broadcastLocal('PLAYER_JOIN', { player: myJoinPlayer, room: this.currentSession });
        }

        this.notify();
        return { success: true };
      } else {
        const errorData = await res.json().catch(() => ({}));
        return { success: false, error: errorData.error || 'Could not join room' };
      }
    } catch {
      // Backend unreachable, attempt local BroadcastChannel join
    }

    // 2. Fallback to Local BroadcastChannel
    this.isOnline = true;
    this.isHost = false;
    this.backendMode = 'offline_local';
    this.serverStatusText = 'Local Simulation Mode (Multi-tab active)';
    this.initBroadcastChannel(cleanCode);

    const joiner: OnlinePlayer = {
      id: this.localPlayerId,
      name: hero.name,
      isHost: false,
      role: 'client',
      status: 'ready',
      character: hero,
      ping: 28,
      joinedAt: Date.now()
    };

    this.currentSession.partyCode = cleanCode;
    const existingIdx = this.currentSession.players.findIndex(p => p.id === this.localPlayerId);
    if (existingIdx !== -1) {
      this.currentSession.players[existingIdx] = joiner;
    } else {
      this.currentSession.players.push(joiner);
    }

    this.broadcastLocal('PLAYER_JOIN', { player: joiner });
    this.notify();
    return { success: true };
  }

  /**
   * Leave Current Party and Revert Safely to Single-Player
   */
  public leaveParty() {
    if (this.isOnline) {
      if (this.backendMode === 'authoritative_server' && this.partyCode) {
        fetch(getApiUrl(`/api/multiplayer/rooms/${this.partyCode}/leave`), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ playerId: this.localPlayerId })
        }).catch(() => {});
      } else if (this.channel) {
        this.broadcastLocal('PLAYER_LEAVE', { playerId: this.localPlayerId });
      }
    }

    this.stopHeartbeat();
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
    if (this.channel) {
      this.channel.close();
      this.channel = null;
    }

    this.isOnline = false;
    this.isHost = false;
    this.partyCode = '';
    this.currentSession = this.createDefaultSession();
    this.notify();
  }

  /**
   * Real-Time Server-Sent Events (SSE) Stream Setup
   */
  private initSseStream(roomCode: string) {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }

    if (typeof EventSource === 'undefined') {
      return;
    }

    try {
      this.eventSource = new EventSource(getApiUrl(`/api/multiplayer/rooms/${roomCode}/stream`));

      this.eventSource.addEventListener('ROOM_INIT', (event: any) => {
        try {
          const room = JSON.parse(event.data);
          const pCode = room.partyCode || room.roomCode || this.partyCode || roomCode;
          this.partyCode = pCode;
          const mergedCds = room.combatState?.coopCooldowns || room.coopCooldowns || this.currentSession.coopCooldowns || {};
          this.currentSession = { 
            ...this.currentSession, 
            ...room,
            coopCooldowns: mergedCds,
            partyCode: pCode
          };
          this.notify();
        } catch (e) {
          console.error('Failed to parse ROOM_INIT:', e);
        }
      });

      this.eventSource.addEventListener('ROOM_STATE_SYNC', (event: any) => {
        try {
          const room = JSON.parse(event.data);
          const pCode = room.partyCode || room.roomCode || this.partyCode || roomCode;
          this.partyCode = pCode;
          const mergedCds = room.combatState?.coopCooldowns || room.coopCooldowns || this.currentSession.coopCooldowns || {};
          this.currentSession = { 
            ...this.currentSession, 
            ...room,
            coopCooldowns: mergedCds,
            partyCode: pCode
          };
          this.notify();
        } catch (e) {
          console.error('Failed to parse ROOM_STATE_SYNC:', e);
        }
      });

      this.eventSource.addEventListener('PLAYER_JOINED', (event: any) => {
        try {
          const { player, room } = JSON.parse(event.data);
          const pCode = room?.partyCode || room?.roomCode || this.partyCode || roomCode;
          this.partyCode = pCode;
          if (room) {
            this.currentSession = { 
              ...this.currentSession, 
              ...room,
              partyCode: pCode
            };
          } else if (!this.currentSession.players.some(p => p.id === player.id)) {
            this.currentSession.players.push(player);
          }
          this.notify();
        } catch (e) {
          console.error('Failed to parse PLAYER_JOINED:', e);
        }
      });

      this.eventSource.addEventListener('COMBAT_ACTION_SYNC', (event: any) => {
        try {
          const { nextTurnPlayerId, turnCountdown, coopCooldowns } = JSON.parse(event.data);
          this.currentSession.currentTurnPlayerId = nextTurnPlayerId;
          this.currentSession.turnCountdown = turnCountdown;
          if (coopCooldowns) {
            this.currentSession.coopCooldowns = coopCooldowns;
          }
          this.notify();
        } catch (e) {
          console.error('Failed to parse COMBAT_ACTION_SYNC:', e);
        }
      });

      this.eventSource.addEventListener('VOTE_SYNC', (event: any) => {
        try {
          const { activeVote } = JSON.parse(event.data);
          this.currentSession.activeVote = activeVote;
          this.currentSession.phase = 'voting';
          this.notify();
        } catch (e) {
          console.error('Failed to parse VOTE_SYNC:', e);
        }
      });

      this.eventSource.addEventListener('PARTY_PING', (event: any) => {
        try {
          const ping = JSON.parse(event.data);
          this.currentSession.recentPings = [ping, ...this.currentSession.recentPings.slice(0, 5)];
          this.notify();
        } catch (e) {
          console.error('Failed to parse PARTY_PING:', e);
        }
      });

      this.eventSource.addEventListener('STORY_VOTE_RESOLVE', (event: any) => {
        try {
          const { status, winningOptionId, tieEvent } = JSON.parse(event.data);
          if (this.currentSession.activeVote) {
            this.currentSession.activeVote.status = status;
            this.currentSession.activeVote.winningOptionId = winningOptionId;
            this.currentSession.activeVote.tieEvent = tieEvent;
          }
          this.currentSession.phase = 'adventuring';
          this.notify();
        } catch (e) {
          console.error('Failed to parse STORY_VOTE_RESOLVE:', e);
        }
      });

      this.eventSource.addEventListener('WORLD_STATE_SYNC', (event: any) => {
        try {
          const { worldState } = JSON.parse(event.data);
          if (worldState) {
            this.currentSession.worldState = worldState;
            this.notify();
            this.onWorldStateSync?.(worldState);
          }
        } catch (e) {
          console.error('Failed to parse WORLD_STATE_SYNC:', e);
        }
      });

      this.eventSource.addEventListener('STORY_NODE_SYNC', (event: any) => {
        try {
          const { nodeId, actorPlayerId } = JSON.parse(event.data);
          if (nodeId) {
            this.onStoryNodeSync?.(nodeId, actorPlayerId);
          }
        } catch (e) {
          console.error('Failed to parse STORY_NODE_SYNC:', e);
        }
      });

      this.eventSource.addEventListener('COMBAT_STATE_SYNC', (event: any) => {
        try {
          const { combatState } = JSON.parse(event.data);
          if (combatState) {
            if (combatState.coopCooldowns) {
              this.currentSession.coopCooldowns = combatState.coopCooldowns;
            }
            this.onCombatStateSync?.(combatState);
            this.notify();
          }
        } catch (e) {
          console.error('Failed to parse COMBAT_STATE_SYNC:', e);
        }
      });

      this.eventSource.addEventListener('QUEST_SYNC', (event: any) => {
        try {
          const { questId, questData } = JSON.parse(event.data);
          if (questId) {
            this.onQuestSync?.(questId, questData);
          }
        } catch (e) {
          console.error('Failed to parse QUEST_SYNC:', e);
        }
      });

      this.eventSource.addEventListener('COMPANION_STATE_SYNC', (event: any) => {
        try {
          const { partyCompanions } = JSON.parse(event.data);
          if (partyCompanions) {
            this.onCompanionStateSync?.(partyCompanions);
          }
        } catch (e) {
          console.error('Failed to parse COMPANION_STATE_SYNC:', e);
        }
      });

      this.eventSource.onerror = () => {
        // SSE disconnected, will auto-reconnect
      };
    } catch (err) {
      console.warn('SSE stream error:', err);
    }
  }

  /**
   * Heartbeat to track presence and detect disconnects
   */
  private startHeartbeat() {
    this.stopHeartbeat();
    this.heartbeatInterval = setInterval(async () => {
      if (!this.isOnline || !this.partyCode || this.backendMode !== 'authoritative_server') return;
      if (this.isHeartbeatInFlight) return; // Prevent overlapping requests on slow network
      this.isHeartbeatInFlight = true;

      try {
        const start = performance.now();
        const res = await fetch(getApiUrl(`/api/multiplayer/rooms/${this.partyCode}/heartbeat`), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ playerId: this.localPlayerId, ping: Math.round(performance.now() - start) })
        });
        if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
          const data = await res.json();
          if (data.room) {
            const pCode = data.room.partyCode || data.room.roomCode || this.partyCode;
            this.partyCode = pCode;
            this.currentSession = {
              ...this.currentSession,
              ...data.room,
              partyCode: pCode
            };
            this.notify();
          }
          if (data.turnCountdown !== undefined) {
            this.currentSession.turnCountdown = data.turnCountdown;
          }
          if (data.currentTurnPlayerId !== undefined) {
            this.currentSession.currentTurnPlayerId = data.currentTurnPlayerId;
          }
        }
      } catch {
        // Heartbeat failed
      } finally {
        this.isHeartbeatInFlight = false;
      }
    }, 2000);
  }

  private stopHeartbeat() {
    this.isHeartbeatInFlight = false;
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  // ===================== ACTION DISPATCHERS =====================

  public async dispatchCombatAction(actionType: string, payload: any) {
    if (!this.isOnline || !this.partyCode) return;

    if (this.backendMode === 'authoritative_server') {
      try {
        await fetch(getApiUrl(`/api/multiplayer/rooms/${this.partyCode}/action`), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            playerId: this.localPlayerId,
            actionType,
            payload
          })
        });
      } catch (err) {
        console.error('Failed to dispatch combat action to server:', err);
      }
    } else {
      // Local broadcast
      this.broadcastLocal('COMBAT_ACTION_SYNC', { actionType, payload });
    }
  }

  public async castVote(optionId: string, voterId?: string) {
    if (!this.currentSession.activeVote) return;
    const effectiveVoterId = voterId || this.localPlayerId;
    this.currentSession.activeVote.votes[effectiveVoterId] = optionId;

    if (this.backendMode === 'authoritative_server' && this.partyCode) {
      try {
        await fetch(getApiUrl(`/api/multiplayer/rooms/${this.partyCode}/vote`), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ playerId: effectiveVoterId, optionId })
        });
      } catch (err) {
        console.error('Failed to post vote to server:', err);
      }
    } else {
      this.broadcastLocal('STORY_VOTE_CAST', { playerId: effectiveVoterId, optionId });
    }
    this.notify();
  }

  public async startStoryVote(voteSession: StoryVoteSession) {
    this.currentSession.activeVote = voteSession;
    this.currentSession.phase = 'voting';

    if (this.backendMode === 'authoritative_server' && this.partyCode) {
      try {
        await fetch(getApiUrl(`/api/multiplayer/rooms/${this.partyCode}/vote`), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ playerId: this.localPlayerId, voteSession })
        });
      } catch (err) {
        console.error('Failed to post story vote start to server:', err);
      }
    } else {
      this.broadcastLocal('STORY_VOTE_START', { voteSession });
    }
    this.notify();

    // Trigger simulated players to cast votes with realistic delays
    const simulatedPlayers = this.currentSession.players.filter(p => p.id.startsWith('sim_'));
    simulatedPlayers.forEach((sim, idx) => {
      setTimeout(() => {
        if (!this.currentSession.activeVote || this.currentSession.activeVote.status !== 'voting') return;
        // Pick an option based on class preference or randomized among valid options
        const opts = voteSession.options;
        if (opts.length === 0) return;
        let chosenOpt = opts[idx % opts.length];
        if (sim.character.classId === 'wizard' && opts.some(o => o.id.includes('search') || o.id.includes('arcane') || o.id.includes('2'))) {
          chosenOpt = opts.find(o => o.id.includes('search') || o.id.includes('arcane') || o.id.includes('2')) || chosenOpt;
        } else if (sim.character.classId === 'fighter' && opts.some(o => o.id.includes('force') || o.id.includes('attack') || o.id.includes('1'))) {
          chosenOpt = opts.find(o => o.id.includes('force') || o.id.includes('attack') || o.id.includes('1')) || chosenOpt;
        } else if (sim.character.classId === 'cleric' && opts.some(o => o.id.includes('negotiate') || o.id.includes('3'))) {
          chosenOpt = opts.find(o => o.id.includes('negotiate') || o.id.includes('3')) || chosenOpt;
        }
        this.castVote(chosenOpt.id, sim.id);
      }, 700 + idx * 800);
    });
  }

  /**
   * Add a simulated AI co-op companion player for rapid local testing
   */
  public addSimulatedPlayer(customClass?: ExpandedClassId): OnlinePlayer | null {
    if (this.currentSession.players.length >= 5) return null;

    const PRESET_SIMULATED: Array<{
      name: string;
      race: RaceId;
      classId: ExpandedClassId;
      tag: string;
      hp: number;
      mp: number;
    }> = [
      { name: 'Lyra Silverleaf', race: 'elf', classId: 'wizard', tag: 'Scholar of High Magic', hp: 28, mp: 40 },
      { name: 'Theron Emberheart', race: 'human', classId: 'fighter', tag: 'Iron Vanguard', hp: 42, mp: 10 },
      { name: 'Kaelen Shadowveil', race: 'elf', classId: 'rogue', tag: 'Shadow Infiltrator', hp: 32, mp: 20 },
      { name: 'Valeria Dawnseeker', race: 'human', classId: 'cleric', tag: 'Hand of the Sun', hp: 36, mp: 35 },
      { name: 'Torin Ironfist', race: 'dwarf', classId: 'barbarian', tag: 'Mountain Berserker', hp: 48, mp: 5 }
    ];

    const existingNames = new Set(this.currentSession.players.map(p => p.name));
    const candidate = PRESET_SIMULATED.find(p => !existingNames.has(p.name)) || PRESET_SIMULATED[0];
    const targetClass = customClass || candidate.classId;

    const simId = `sim_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const personalQuestTpl = CLASS_PERSONAL_QUEST_TEMPLATES[targetClass];
    const personalQuest: PersonalQuest = {
      ...personalQuestTpl,
      id: `pq_${simId}`,
      ownerPlayerId: simId,
      ownerName: candidate.name,
      isCompleted: false
    };

    const simHero: PlayerStats = {
      id: simId,
      name: candidate.name,
      raceId: candidate.race,
      classId: targetClass,
      backgroundId: 'soldier',
      level: 2,
      hp: candidate.hp,
      maxHp: candidate.hp,
      mp: candidate.mp,
      maxMp: candidate.mp,
      atk: 12,
      def: 2,
      ac: 14,
      xp: 250,
      nextXp: 500,
      guarding: false,
      isDowned: false,
      statusEffects: [],
      equipment: {},
      formation: 'front',
      portrait: targetClass === 'wizard' ? '🧙‍♀️' : targetClass === 'fighter' ? '🛡️' : targetClass === 'rogue' ? '🗡️' : targetClass === 'cleric' ? '✨' : '🪓',
      gold: 50,
      abilities: {
        str: targetClass === 'fighter' || targetClass === 'barbarian' ? 16 : 10,
        dex: targetClass === 'rogue' || targetClass === 'ranger' ? 16 : 12,
        con: 14,
        int: targetClass === 'wizard' ? 16 : 10,
        wis: targetClass === 'cleric' ? 16 : 10,
        cha: 12
      }
    };

    const simPlayer: OnlinePlayer = {
      id: simId,
      name: candidate.name,
      isHost: false,
      role: 'client',
      status: 'ready',
      character: simHero,
      ping: Math.floor(15 + Math.random() * 20),
      joinedAt: Date.now(),
      personalQuestId: personalQuest.id
    };

    this.currentSession.players.push(simPlayer);
    this.currentSession.personalQuests.push(personalQuest);

    this.broadcastLocal('PLAYER_JOIN', { player: simPlayer });
    this.notify();
    return simPlayer;
  }

  public removePlayer(playerId: string) {
    this.currentSession.players = this.currentSession.players.filter(p => p.id !== playerId);
    this.currentSession.personalQuests = this.currentSession.personalQuests.filter(q => q.ownerPlayerId !== playerId);
    this.broadcastLocal('PLAYER_LEAVE', { playerId });
    this.notify();
  }

  public async resolveVote(winningOptionId: string, tieEvent?: any) {
    if (!this.currentSession.activeVote) return;
    this.currentSession.activeVote.status = tieEvent ? 'tie' : 'concluded';
    this.currentSession.activeVote.winningOptionId = winningOptionId;
    this.currentSession.activeVote.tieEvent = tieEvent;
    this.currentSession.phase = 'adventuring';

    if (this.backendMode === 'authoritative_server' && this.partyCode) {
      try {
        await fetch(getApiUrl(`/api/multiplayer/rooms/${this.partyCode}/vote-resolve`), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ winningOptionId, tieEvent })
        });
      } catch (err) {
        console.error('Failed to post vote resolve to server:', err);
      }
    } else {
      this.broadcastLocal('STORY_VOTE_RESOLVE', {
        status: this.currentSession.activeVote.status,
        winningOptionId,
        tieEvent
      });
    }
    this.notify();
  }

  public async syncStoryNode(nodeId: string) {
    if (!this.isOnline || !this.partyCode) return;
    if (this.backendMode === 'authoritative_server') {
      try {
        await fetch(getApiUrl(`/api/multiplayer/rooms/${this.partyCode}/story-sync`), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nodeId, actorPlayerId: this.localPlayerId })
        });
      } catch (err) {
        console.error('Failed to sync story node with server:', err);
      }
    } else {
      this.broadcastLocal('STORY_NODE_SYNC', { nodeId, actorPlayerId: this.localPlayerId });
    }
  }

  public async syncCombatState(combatState: any) {
    if (!this.isOnline || !this.partyCode) return;
    if (this.backendMode === 'authoritative_server') {
      try {
        await fetch(getApiUrl(`/api/multiplayer/rooms/${this.partyCode}/combat-sync`), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ combatState })
        });
      } catch (err) {
        console.error('Failed to sync combat state with server:', err);
      }
    } else {
      this.broadcastLocal('COMBAT_STATE_SYNC', { combatState });
    }
  }

  public async syncQuest(questId: string, questData: any) {
    if (!this.isOnline || !this.partyCode) return;
    if (this.backendMode === 'authoritative_server') {
      try {
        await fetch(getApiUrl(`/api/multiplayer/rooms/${this.partyCode}/quest-sync`), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ questId, questData })
        });
      } catch (err) {
        console.error('Failed to sync quest with server:', err);
      }
    } else {
      this.broadcastLocal('QUEST_SYNC', { questId, questData });
    }
  }

  public async syncWorldState(worldState: any, decisionNote?: any) {
    if (!this.isOnline || !this.partyCode) return;
    if (this.backendMode === 'authoritative_server') {
      try {
        await fetch(getApiUrl(`/api/multiplayer/rooms/${this.partyCode}/world-sync`), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ worldState, decisionNote })
        });
      } catch (err) {
        console.error('Failed to sync world state with server:', err);
      }
    } else {
      this.broadcastLocal('WORLD_STATE_SYNC', { worldState });
    }
  }

  public async syncCompanionState(partyCompanions: Companion[]) {
    if (!this.isOnline || !this.partyCode) return;
    if (this.backendMode === 'authoritative_server') {
      try {
        await fetch(getApiUrl(`/api/multiplayer/rooms/${this.partyCode}/companion-sync`), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ partyCompanions })
        });
      } catch (err) {
        console.error('Failed to sync companion state with server:', err);
      }
    } else {
      this.broadcastLocal('COMPANION_STATE_SYNC', { partyCompanions });
    }
  }

  public async sendPartyPing(icon: string, messageEn: string, messageTh: string) {
    const sender = this.currentSession.players.find(p => p.id === this.localPlayerId);
    const ping = {
      senderId: this.localPlayerId,
      senderName: sender?.name || 'Party Member',
      icon,
      messageEn,
      messageTh,
      timestamp: Date.now()
    };
    this.currentSession.recentPings = [ping, ...this.currentSession.recentPings.slice(0, 5)];

    if (this.backendMode === 'authoritative_server' && this.partyCode) {
      try {
        await fetch(getApiUrl(`/api/multiplayer/rooms/${this.partyCode}/ping`), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ playerId: this.localPlayerId, icon, messageEn, messageTh })
        });
      } catch {
        // Ping failed
      }
    } else {
      this.broadcastLocal('PARTY_PING', ping);
    }
    this.notify();
  }

  public revealSecretToParty(secretId: string) {
    const s = this.currentSession.secretIntelPool.find(item => item.id === secretId);
    if (s) {
      s.isSharedWithParty = true;
      s.sharedAt = Date.now();
      this.broadcastLocal('SECRET_REVEAL', { secretId });
      this.notify();
    }
  }

  public updateWorldState(updater: (state: SharedWorldState) => SharedWorldState) {
    this.currentSession.worldState = updater(this.currentSession.worldState);
    if (this.backendMode === 'authoritative_server' && this.partyCode) {
      fetch(getApiUrl(`/api/multiplayer/rooms/${this.partyCode}/world-sync`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ worldState: this.currentSession.worldState })
      }).catch(err => console.error('Failed to sync worldState to server:', err));
    } else {
      this.broadcastLocal('WORLD_STATE_SYNC', { worldState: this.currentSession.worldState });
    }
    this.notify();
  }

  public syncTurnOwnership(nextTurnPlayerId: string, countdown: number = 30) {
    this.currentSession.currentTurnPlayerId = nextTurnPlayerId;
    this.currentSession.turnCountdown = countdown;
    if (this.backendMode === 'authoritative_server' && this.partyCode) {
      this.dispatchCombatAction('TURN_PASS', { nextTurnPlayerId, countdown });
    } else {
      this.broadcastLocal('COMBAT_TURN_CHANGE', {
        currentTurnPlayerId: nextTurnPlayerId,
        turnCountdown: countdown
      });
    }
    this.notify();
  }

  // ===================== LOCAL FALLBACK BROADCAST =====================

  private initBroadcastChannel(code: string) {
    if (this.channel) {
      this.channel.close();
    }
    try {
      this.channel = new BroadcastChannel(`aetheria_party_${code}`);
      this.channel.onmessage = (event: MessageEvent<any>) => {
        this.handleLocalNetworkMessage(event.data);
      };
    } catch (e) {
      console.warn('BroadcastChannel not supported', e);
    }
  }

  private broadcastLocal(type: string, payload: any) {
    if (!this.channel) return;
    const msg = {
      type,
      partyCode: this.partyCode,
      senderId: this.localPlayerId,
      senderName: this.currentSession.hostName,
      payload,
      timestamp: Date.now()
    };
    try {
      this.channel.postMessage(msg);
    } catch {}
  }

  private handleLocalNetworkMessage(msg: any) {
    if (msg.partyCode !== this.partyCode || msg.senderId === this.localPlayerId) return;

    switch (msg.type) {
      case 'SESSION_INIT':
        if (!this.isHost) {
          this.currentSession = { ...msg.payload };
          this.notify();
        }
        break;

      case 'PLAYER_JOIN': {
        const { player } = msg.payload;
        if (!this.currentSession.players.some(p => p.id === player.id)) {
          this.currentSession.players.push(player);
          if (this.isHost) {
            this.broadcastLocal('SESSION_INIT', this.currentSession);
          }
          this.notify();
        }
        break;
      }

      case 'PLAYER_LEAVE': {
        const { playerId } = msg.payload;
        this.currentSession.players = this.currentSession.players.filter(p => p.id !== playerId);
        this.notify();
        break;
      }

      case 'COMBAT_TURN_CHANGE': {
        const { currentTurnPlayerId, turnCountdown } = msg.payload;
        this.currentSession.currentTurnPlayerId = currentTurnPlayerId;
        this.currentSession.turnCountdown = turnCountdown;
        this.notify();
        break;
      }

      case 'STORY_VOTE_START': {
        this.currentSession.activeVote = msg.payload.voteSession;
        this.currentSession.phase = 'voting';
        this.notify();
        break;
      }

      case 'STORY_VOTE_CAST': {
        const { playerId, optionId } = msg.payload;
        if (this.currentSession.activeVote) {
          this.currentSession.activeVote.votes[playerId] = optionId;
          this.notify();
        }
        break;
      }

      case 'STORY_VOTE_RESOLVE': {
        if (this.currentSession.activeVote) {
          this.currentSession.activeVote.status = msg.payload.status;
          this.currentSession.activeVote.winningOptionId = msg.payload.winningOptionId;
          this.currentSession.activeVote.tieEvent = msg.payload.tieEvent;
          this.notify();
        }
        break;
      }

      case 'PARTY_PING': {
        this.currentSession.recentPings = [msg.payload, ...this.currentSession.recentPings.slice(0, 5)];
        this.notify();
        break;
      }

      case 'WORLD_STATE_SYNC': {
        this.currentSession.worldState = msg.payload.worldState;
        this.notify();
        break;
      }

      case 'COMPANION_STATE_SYNC': {
        if (msg.payload.partyCompanions) {
          this.onCompanionStateSync?.(msg.payload.partyCompanions);
        }
        break;
      }
    }
  }
}
