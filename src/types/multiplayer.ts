/**
 * Chronicles of Aetheria - Online Co-op & Multiplayer RPG Definitions
 * Architected for 2-5 Player Parties, Server-Authoritative State Sync,
 * Turn Ownership, Story Voting, Class Insights, and Shared World Evolution.
 */

import { PlayerStats, ExpandedClassId, RaceId, Item } from './game';
import { StageDiceCheck, StagePrerequisites } from './stage';

export type OnlineRole = 'host' | 'client';

export type PlayerConnectionStatus = 'connected' | 'ready' | 'acting' | 'waiting' | 'voted' | 'disconnected';

export interface OnlinePlayer {
  id: string;
  name: string;
  isHost: boolean;
  role: OnlineRole;
  status: PlayerConnectionStatus;
  character: PlayerStats;
  ping: number;
  joinedAt: number;
  personalQuestId?: string;
  secretInfoIds?: string[];
}

export type SessionPhase = 'lobby' | 'adventuring' | 'voting' | 'combat' | 'camp';

export interface VoteOption {
  id: string;
  textEn: string;
  textTh: string;
  recommendedByClass?: ExpandedClassId;
  perceivedBonusEn?: string;
  perceivedBonusTh?: string;
  diceCheck?: StageDiceCheck;
  prerequisites?: StagePrerequisites;
  companionDisagreement?: {
    companionId: string;
    disapprovalPct: number;
    dialogEn: string;
    dialogTh: string;
  };
  isOneTime?: boolean;
}

export interface StoryVoteSession {
  eventId: string;
  titleEn: string;
  titleTh: string;
  situationEn: string;
  situationTh: string;
  options: VoteOption[];
  votes: Record<string, string>; // playerId -> optionId
  timeRemaining: number;
  maxTime: number;
  status: 'voting' | 'concluded' | 'tie';
  winningOptionId?: string;
  tieEvent?: {
    type: 'leader_decision' | 'dice_contest' | 'unexpected_turn';
    descriptionEn: string;
    descriptionTh: string;
  };
}

export interface SecretInformation {
  id: string;
  revealedToPlayerId: string;
  requiredClass?: ExpandedClassId;
  titleEn: string;
  titleTh: string;
  contentEn: string;
  contentTh: string;
  isSharedWithParty: boolean;
  sharedAt?: number;
}

export interface ClassInsight {
  classId: ExpandedClassId;
  insightEn: string;
  insightTh: string;
  confidence: 'high' | 'medium' | 'mystic';
}

export interface PersonalQuest {
  id: string;
  ownerPlayerId: string;
  ownerName: string;
  titleEn: string;
  titleTh: string;
  descriptionEn: string;
  descriptionTh: string;
  currentStage: number;
  maxStages: number;
  stageObjectiveEn: string;
  stageObjectiveTh: string;
  isCompleted: boolean;
  rewardXp: number;
  rewardGold: number;
  rewardItem?: Item;
  conflictsWithParty?: boolean;
}

export type RelationshipTag = 'trust' | 'friendship' | 'rivalry' | 'suspicion' | 'respect';

export interface PartyRelationshipRecord {
  playerAId: string;
  playerBId: string;
  score: number; // -100 to 100
  tag: RelationshipTag;
  unlockedDialogueIds: string[];
}

export interface CoopSynergyCombo {
  id: string;
  nameEn: string;
  nameTh: string;
  requiredClasses: [ExpandedClassId, ExpandedClassId];
  participants: [string, string]; // player IDs
  descriptionEn: string;
  descriptionTh: string;
  apCost: number;
  powerMultiplier: number;
  comboEffect: 'shatter' | 'detonate' | 'holy_sanctuary' | 'ambush_barrage';
  isAvailable: boolean;
  cooldownTurns?: number;
  currentCooldown?: number;
}

export type BattleObjectiveType = 
  | 'eliminate_all' 
  | 'protect_npc' 
  | 'survive_turns' 
  | 'destroy_ritual' 
  | 'escape_battlefield';

export interface BattleObjective {
  type: BattleObjectiveType;
  titleEn: string;
  titleTh: string;
  descriptionEn: string;
  descriptionTh: string;
  turnsRemaining?: number;
  targetNpcName?: string;
  targetNpcHp?: number;
  targetNpcMaxHp?: number;
  isMet: boolean;
}

export interface BattlefieldHazard {
  id: string;
  nameEn: string;
  nameTh: string;
  descriptionEn: string;
  descriptionTh: string;
  effectType: 'collapsing_ceiling' | 'aether_storm' | 'reinforcements' | 'poison_fog';
  intensity: number;
  roundsActive: number;
}

export interface SharedWorldState {
  version: number;
  villageReputation: Record<string, number>; // 'eldermoor': 85
  factionReputation: Record<string, number>; // 'guild': 40, 'aether_cult': -70
  villageStatuses: Record<string, 'thriving' | 'threatened' | 'occupied' | 'liberated'>;
  importantNpcFates: Record<string, 'alive' | 'fallen' | 'rescued' | 'exiled'>;
  monstersSlainTotal: number;
  aetherCrystalsRecovered: number;
  unlockedExpeditionHubs: string[];
  worldThreatLevel: number; // 1 to 5
  decisionsHistory: {
    nodeId: string;
    choiceTextEn: string;
    choiceTextTh: string;
    chosenBy: 'vote' | 'leader' | 'single_player';
    timestamp: number;
  }[];
}

export interface OnlinePartySession {
  partyCode: string;
  hostId: string;
  hostName: string;
  maxPlayers: number;
  phase: SessionPhase;
  players: OnlinePlayer[];
  currentTurnPlayerId?: string;
  turnCountdown: number;
  activeVote?: StoryVoteSession;
  activeBattleObjective?: BattleObjective;
  activeHazard?: BattlefieldHazard;
  secretIntelPool: SecretInformation[];
  personalQuests: PersonalQuest[];
  relationships: PartyRelationshipRecord[];
  worldState: SharedWorldState;
  recentPings: {
    senderId: string;
    senderName: string;
    messageEn: string;
    messageTh: string;
    icon: string;
    timestamp: number;
  }[];
  coopCooldowns?: Record<string, number>;
}
