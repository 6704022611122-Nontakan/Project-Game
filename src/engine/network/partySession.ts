/**
 * Chronicles of Aetheria - Real-Time Party Session & Networking Engine
 * Uses Web BroadcastChannel API for multi-tab real-time party synchronization
 * with zero external dependencies, robust disconnect fallbacks, and single-player compatibility.
 */

import {
  OnlinePartySession,
  OnlinePlayer,
  StoryVoteSession,
  BattleObjective,
  BattlefieldHazard,
  SharedWorldState,
  SecretInformation,
  PersonalQuest,
  PartyRelationshipRecord
} from '../../types/multiplayer';
import { PlayerStats, Enemy, Item } from '../../types/game';
import { CLASS_PERSONAL_QUEST_TEMPLATES } from '../../data/personalQuests';
import { SECRET_INFORMATION_POOL } from '../../data/classPerceptions';

export type PartyEventType =
  | 'SESSION_INIT'
  | 'PLAYER_JOIN'
  | 'PLAYER_LEAVE'
  | 'PLAYER_READY'
  | 'COMBAT_TURN_CHANGE'
  | 'COMBAT_ACTION_SYNC'
  | 'STORY_VOTE_START'
  | 'STORY_VOTE_CAST'
  | 'STORY_VOTE_RESOLVE'
  | 'SECRET_REVEAL'
  | 'WORLD_STATE_SYNC'
  | 'PARTY_PING';

export interface PartyNetworkMessage {
  type: PartyEventType;
  partyCode: string;
  senderId: string;
  senderName: string;
  payload: any;
  timestamp: number;
}

export class PartySessionManager {
  private static instance: PartySessionManager | null = null;
  private channel: BroadcastChannel | null = null;
  private listeners: ((session: OnlinePartySession) => void)[] = [];

  public isOnline: boolean = false;
  public localPlayerId: string = '';
  public partyCode: string = '';
  public isHost: boolean = false;

  public currentSession: OnlinePartySession;

  private constructor() {
    this.localPlayerId = 'p_' + Math.random().toString(36).substring(2, 9);
    this.currentSession = this.createDefaultSession();
  }

  public static getInstance(): PartySessionManager {
    if (!PartySessionManager.instance) {
      PartySessionManager.instance = new PartySessionManager();
    }
    return PartySessionManager.instance;
  }

  private createDefaultSession(): OnlinePartySession {
    const defaultWorld: SharedWorldState = {
      version: 1,
      villageReputation: { eldermoor: 50 },
      factionReputation: { adventurers_guild: 25, aether_cult: -40 },
      villageStatuses: { eldermoor: 'thriving' },
      importantNpcFates: { tomas: 'alive', oakhaven: 'alive', barnaby: 'alive' },
      monstersSlainTotal: 0,
      aetherCrystalsRecovered: 0,
      unlockedExpeditionHubs: ['eldermoor'],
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
      recentPings: []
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
   * Initialize a new Online Party as Host
   */
  public createParty(hostHero: PlayerStats, code?: string): OnlinePartySession {
    this.isOnline = true;
    this.isHost = true;
    this.partyCode = code || 'AETH-' + Math.floor(1000 + Math.random() * 9000);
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
      ping: 15,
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

    this.broadcast('SESSION_INIT', this.currentSession);
    this.notify();
    return this.currentSession;
  }

  /**
   * Join an Existing Party with a Party Code
   */
  public joinParty(partyCode: string, hero: PlayerStats): boolean {
    if (!partyCode) return false;
    this.isOnline = true;
    this.isHost = false;
    this.partyCode = partyCode.trim().toUpperCase();
    this.initBroadcastChannel(this.partyCode);

    const personalQuestTpl = CLASS_PERSONAL_QUEST_TEMPLATES[hero.classId];
    const personalQuest: PersonalQuest = {
      ...personalQuestTpl,
      id: `pq_${this.localPlayerId}`,
      ownerPlayerId: this.localPlayerId,
      ownerName: hero.name,
      isCompleted: false
    };

    const joiner: OnlinePlayer = {
      id: this.localPlayerId,
      name: hero.name,
      isHost: false,
      role: 'client',
      status: 'ready',
      character: hero,
      ping: 28,
      joinedAt: Date.now(),
      personalQuestId: personalQuest.id
    };

    // Update local state and announce join to host
    this.currentSession.partyCode = this.partyCode;
    const existingIdx = this.currentSession.players.findIndex(p => p.id === this.localPlayerId);
    if (existingIdx !== -1) {
      this.currentSession.players[existingIdx] = joiner;
    } else {
      this.currentSession.players.push(joiner);
    }

    this.broadcast('PLAYER_JOIN', { player: joiner, personalQuest });
    this.notify();
    return true;
  }

  /**
   * Leave current online party and revert to single-player session
   */
  public leaveParty() {
    if (this.isOnline && this.channel) {
      this.broadcast('PLAYER_LEAVE', { playerId: this.localPlayerId });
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
   * Setup BroadcastChannel for Cross-Tab / Cross-Window Sync
   */
  private initBroadcastChannel(code: string) {
    if (this.channel) {
      this.channel.close();
    }
    try {
      this.channel = new BroadcastChannel(`aetheria_party_${code}`);
      this.channel.onmessage = (event: MessageEvent<PartyNetworkMessage>) => {
        this.handleNetworkMessage(event.data);
      };
    } catch (e) {
      console.warn('BroadcastChannel not supported in this context, falling back to local simulation', e);
    }
  }

  private broadcast(type: PartyEventType, payload: any) {
    if (!this.channel) return;
    const msg: PartyNetworkMessage = {
      type,
      partyCode: this.partyCode,
      senderId: this.localPlayerId,
      senderName: this.currentSession.hostName,
      payload,
      timestamp: Date.now()
    };
    try {
      this.channel.postMessage(msg);
    } catch (err) {
      console.error('Failed to broadcast network message:', err);
    }
  }

  private handleNetworkMessage(msg: PartyNetworkMessage) {
    if (msg.partyCode !== this.partyCode || msg.senderId === this.localPlayerId) return;

    switch (msg.type) {
      case 'SESSION_INIT':
        if (!this.isHost) {
          this.currentSession = { ...msg.payload };
          this.notify();
        }
        break;

      case 'PLAYER_JOIN': {
        const { player, personalQuest } = msg.payload;
        if (!this.currentSession.players.some(p => p.id === player.id)) {
          this.currentSession.players.push(player);
          if (personalQuest) {
            this.currentSession.personalQuests.push(personalQuest);
          }
          if (this.isHost) {
            // Host responds with full authoritative session sync
            this.broadcast('SESSION_INIT', this.currentSession);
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

      case 'SECRET_REVEAL': {
        const { secretId } = msg.payload;
        const targetIntel = this.currentSession.secretIntelPool.find(s => s.id === secretId);
        if (targetIntel) {
          targetIntel.isSharedWithParty = true;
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
    }
  }

  // ===================== ACTION DISPATCHERS =====================

  public castVote(optionId: string) {
    if (!this.currentSession.activeVote) return;
    this.currentSession.activeVote.votes[this.localPlayerId] = optionId;
    this.broadcast('STORY_VOTE_CAST', { playerId: this.localPlayerId, optionId });
    this.notify();
  }

  public resolveVote(winningOptionId: string, tieEvent?: any) {
    if (!this.currentSession.activeVote) return;
    this.currentSession.activeVote.status = tieEvent ? 'tie' : 'concluded';
    this.currentSession.activeVote.winningOptionId = winningOptionId;
    this.currentSession.activeVote.tieEvent = tieEvent;
    this.broadcast('STORY_VOTE_RESOLVE', {
      status: this.currentSession.activeVote.status,
      winningOptionId,
      tieEvent
    });
    this.notify();
  }

  public startStoryVote(voteSession: StoryVoteSession) {
    this.currentSession.activeVote = voteSession;
    this.currentSession.phase = 'voting';
    this.broadcast('STORY_VOTE_START', { voteSession });
    this.notify();
  }

  public revealSecretToParty(secretId: string) {
    const s = this.currentSession.secretIntelPool.find(item => item.id === secretId);
    if (s) {
      s.isSharedWithParty = true;
      s.sharedAt = Date.now();
      this.broadcast('SECRET_REVEAL', { secretId });
      this.notify();
    }
  }

  public sendPartyPing(icon: string, messageEn: string, messageTh: string) {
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
    this.broadcast('PARTY_PING', ping);
    this.notify();
  }

  public updateWorldState(updater: (state: SharedWorldState) => SharedWorldState) {
    this.currentSession.worldState = updater(this.currentSession.worldState);
    this.broadcast('WORLD_STATE_SYNC', { worldState: this.currentSession.worldState });
    this.notify();
  }

  public syncTurnOwnership(nextTurnPlayerId: string, countdown: number = 30) {
    this.currentSession.currentTurnPlayerId = nextTurnPlayerId;
    this.currentSession.turnCountdown = countdown;
    this.broadcast('COMBAT_TURN_CHANGE', {
      currentTurnPlayerId: nextTurnPlayerId,
      turnCountdown: countdown
    });
    this.notify();
  }
}
