/**
 * Chronicles of Aetheria - World State & Persistent Consequence Types
 */

import { Language } from './game';

export type VillageStatus = 
  | 'threatened'
  | 'saved'
  | 'prospering'
  | 'festival'
  | 'evacuated'
  | 'corrupted';

export type NPCState = 'alive' | 'rescued' | 'missing' | 'fallen' | 'hostile' | 'allied';

export interface NPCStatusRecord {
  id: string;
  nameEn: string;
  nameTh: string;
  status: NPCState;
  locationEn: string;
  locationTh: string;
  opinionEn: string;
  opinionTh: string;
}

export interface WorldEvent {
  id: string;
  titleEn: string;
  titleTh: string;
  descEn: string;
  descTh: string;
  active: boolean;
  severity: 'low' | 'medium' | 'high' | 'crisis';
  affectedRegionId: string;
}

export interface PlayerLegacyDecision {
  id: string;
  titleEn: string;
  titleTh: string;
  choiceEn: string;
  choiceTh: string;
  consequenceEn: string;
  consequenceTh: string;
  timestamp: number;
}

export interface WorldState {
  villageStatus: VillageStatus;
  corruptionLevel: number; // 0 - 100
  aetherResonance: number; // 0 - 100
  npcRoster: Record<string, NPCStatusRecord>;
  factionControl: Record<string, string>; // regionId -> factionId / status
  factionInfluence: Record<string, number>; // factionId -> power (0 - 100)
  majorEnemiesDefeated: string[];
  activeEvents: WorldEvent[];
  unlockedShortcuts: string[];
  syndicateAmbushRisk: number; // 0 - 100%
  completedQuestOutcomes: Record<string, {
    outcome: 'triumph' | 'partial_success' | 'compromised' | 'failed';
    chosenBranch: string;
    consequenceEn: string;
    consequenceTh: string;
  }>;
  playerDecisions: PlayerLegacyDecision[];
  // Phase 7: Living World, Exploration & Social
  explorationState?: ExplorationState;
  investigationJournal?: InvestigationJournal;
  factionDiplomacy?: Record<string, FactionDiplomacyRecord>;
  worldEventChains?: WorldEventChain[];
  worldPressure?: number; // 0 - 100 continental stress
  // Phase 8: Consequence, Economy, Travel & Survival
  delayedConsequences?: DelayedConsequence[];
  marketStates?: Record<string, RegionalMarketState>;
  travelState?: TravelState;
}

export type FogState = 'hidden' | 'rumored' | 'explored';

export interface ExplorationState {
  discoveredRegionIds: string[];
  discoveredSubLocationIds: string[];
  rumoredSubLocationIds: string[];
  discoveredSecretIds: string[];
  fogOfWar: Record<string, FogState>; // subLocationId -> FogState
  regionExplorationPct: Record<string, number>; // regionId -> 0-100
  inspectedPOIs: string[];
}

export type ClueCategory = 'document' | 'physical_evidence' | 'npc_testimony' | 'environmental';

export interface InvestigationClue {
  id: string;
  mysteryId: string;
  titleEn: string;
  titleTh: string;
  descEn: string;
  descTh: string;
  category: ClueCategory;
  locationId: string;
  discoveredAt: number;
  icon?: string;
}

export interface MysteryDeduction {
  id: string;
  titleEn: string;
  titleTh: string;
  descEn: string;
  descTh: string;
  requiredClueIds: string[];
  rewardXp: number;
  rewardGold?: number;
  rewardReputation?: { factionId: string; amount: number };
  rewardStoryFlag?: string;
  consequenceEn: string;
  consequenceTh: string;
  corruptionChange?: number;
  villageStatusChange?: VillageStatus;
}

export interface Mystery {
  id: string;
  titleEn: string;
  titleTh: string;
  descEn: string;
  descTh: string;
  status: 'unsolved' | 'investigating' | 'deduced' | 'resolved';
  totalClues: number;
  discoveredClueIds: string[];
  possibleDeductions: MysteryDeduction[];
  chosenDeductionId?: string;
  resolvedAt?: number;
}

export interface InvestigationJournal {
  clues: Record<string, InvestigationClue>;
  mysteries: Record<string, Mystery>;
  unlockedRumorIds: string[];
}

export type FactionDiplomacyRelation = 'allied' | 'friendly' | 'neutral' | 'strained' | 'hostile' | 'at_war';

export interface FactionDiplomacyRecord {
  factionId: string;
  relation: FactionDiplomacyRelation;
  tension: number; // 0 - 100
  power: number; // 0 - 100
  activeTreaties: string[];
  controlledRegions: string[];
  rivalFactionId?: string;
}

export interface WorldEventChainStep {
  stepIndex: number;
  titleEn: string;
  titleTh: string;
  descEn: string;
  descTh: string;
  stageId?: string;
  severity: 'low' | 'medium' | 'high' | 'crisis';
}

export interface WorldEventChain {
  id: string;
  titleEn: string;
  titleTh: string;
  descEn: string;
  descTh: string;
  currentStepIndex: number;
  totalSteps: number;
  status: 'active' | 'resolved_triumph' | 'resolved_crisis' | 'escalated';
  affectedRegionId: string;
  currentSeverity: 'low' | 'medium' | 'high' | 'crisis';
  pressureContribution: number;
  steps: WorldEventChainStep[];
}

export interface AreaDangerInfo {
  regionId: string;
  baseThreat: number;
  effectiveThreat: number;
  worldPressure: number;
  dangerModifierDescEn: string;
  dangerModifierDescTh: string;
  enemyDamageMultiplier: number;
  hazardCheckDCModifier: number;
}

// Phase 8: Consequence, Economy, Travel & Survival Types
export type DelayedConsequenceTriggerType = 'days_passed' | 'travel_count' | 'rest_count' | 'quest_completed' | 'stage_visited';

export interface DelayedConsequenceOutcome {
  narrativeEn: string;
  narrativeTh: string;
  goldDelta?: number;
  xpDelta?: number;
  itemRewards?: string[];
  itemPenalties?: string[];
  reputationDeltas?: Record<string, number>;
  worldStateMutations?: {
    villageStatus?: VillageStatus;
    corruptionDelta?: number;
    npcStatusUpdate?: { npcId: string; status: NPCState; locationEn?: string; locationTh?: string };
    unlockedLocationId?: string;
    unlockedShortcutId?: string;
  };
  storyFlagDeltas?: Record<string, boolean | number | string>;
}

export interface DelayedConsequence {
  id: string;
  titleEn: string;
  titleTh: string;
  descEn: string;
  descTh: string;
  sourceChoiceId?: string;
  triggerType: DelayedConsequenceTriggerType;
  targetThreshold: number;
  currentProgress: number;
  status: 'pending' | 'triggered' | 'resolved';
  createdTimestamp: number;
  triggeredTimestamp?: number;
  outcome: DelayedConsequenceOutcome;
}

export interface RegionalMarketState {
  regionId: string;
  priceMultiplier: number; // e.g. 1.0 = standard, 1.3 = crisis, 0.85 = prosperous
  demandCategoryModifiers: Record<string, number>; // category -> multiplier
  shortageItemIds: string[]; // Items with +25% sell value
  surplusItemIds: string[];  // Items with -15% buy price
  lastUpdatedDay: number;
}

export interface TravelingCaravan {
  id: string;
  nameEn: string;
  nameTh: string;
  leaderEn: string;
  leaderTh: string;
  currentRegionId: string;
  destinationRegionId: string;
  progressPct: number; // 0 - 100%
  status: 'traveling' | 'trading' | 'ambushed' | 'resting';
  tradeInventoryItemIds: string[];
}

export interface TravelState {
  currentRegionId: string;
  currentSubLocationId: string;
  totalDaysTraveled: number;
  totalDistanceTraveledMiles: number;
  totalRationsConsumed: number;
  starvationDays: number;
  activeCaravans: TravelingCaravan[];
  lastTravelEncounterId?: string;
}

