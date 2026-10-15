/**
 * Chronicles of Aetheria - Stage Architecture & Dynamic Story System
 * Supports data-driven scaling up to 100+ stages with D&D ability checks,
 * Fail-Forward branches, World State consequences, Faction shifts, and Companion synergies.
 */

import { 
  GameSaveData, 
  AbilityScores, 
  ExpandedClassId, 
  SceneBackgroundType, 
  VillageStatus, 
  NPCState 
} from './game';

export type StageType = 
  | 'story'
  | 'exploration'
  | 'combat'
  | 'social'
  | 'investigation'
  | 'puzzle'
  | 'dungeon'
  | 'faction'
  | 'companion'
  | 'random_encounter'
  | 'boss'
  | 'camp'
  | 'shop';

export interface StagePrerequisites {
  minLevel?: number;
  requiredStoryFlags?: string[];
  forbiddenStoryFlags?: string[];
  requiredQuestId?: string;
  requiredQuestStatus?: 'active' | 'completed';
  minFactionRep?: { factionId: string; minRep: number };
  maxFactionRep?: { factionId: string; maxRep: number };
  requiredCompanionId?: string;
  minCorruptionLevel?: number;
  maxCorruptionLevel?: number;
  requiredItemId?: string;
  customCondition?: (state: GameSaveData) => boolean;
}

export interface StageDiceCheck {
  abilityKey: keyof AbilityScores;
  dc: number;
  descriptionEn: string;
  descriptionTh: string;
  advantageCondition?: (state: GameSaveData) => boolean;
  disadvantageCondition?: (state: GameSaveData) => boolean;
  failureConsequence?: string;
}

export interface StageCombatConfig {
  enemyId: string;
  enemyIds?: string[];
  onVictoryStageId?: string;
  onDefeatStageId?: string;
  bossTheme?: boolean;
}

export interface StageOutcome {
  narrativeEn: string;
  narrativeTh: string;
  failForward?: boolean | string;
  nextStageId?: string;
  storyNodeId?: string; // Bridge to classic story graph if needed
  rewards?: {
    xp?: number;
    gold?: number;
    items?: string[];
    skillPoints?: number;
  };
  penalties?: {
    hpLoss?: number;
    mpLoss?: number;
    goldLoss?: number;
    inflictStatus?: string;
  };
  questProgress?: {
    questId: string;
    advanceStage?: number;
    completeObjectiveIndex?: number;
    outcome?: 'triumph' | 'partial_success' | 'compromised' | 'failed';
    consequenceEn?: string;
    consequenceTh?: string;
  };
  factionEffects?: {
    factionId: string; // 'village' | 'guild' | 'outlaws' | 'cult'
    change: number;
  }[];
  worldStateEffects?: {
    villageStatus?: VillageStatus;
    corruptionChange?: number; // e.g. -10 or +15
    aetherChange?: number;     // e.g. +10
    npcStatusUpdate?: {
      npcId: string;
      status: NPCState;
      locationEn?: string;
      locationTh?: string;
      opinionEn?: string;
      opinionTh?: string;
    };
    legacyDecision?: {
      id: string;
      titleEn: string;
      titleTh: string;
      choiceEn: string;
      choiceTh: string;
      consequenceEn: string;
      consequenceTh: string;
    };
    unlockedLocationId?: string;
    unlockedShortcutId?: string;
    setStoryFlags?: Record<string, boolean | number | string>;
    discoveredClueId?: string;
    discoveredSubLocationId?: string;
    unlockedRumorId?: string;
    advancedEventChainId?: string;
  };
  companionEffects?: {
    companionId: string;
    relationshipChange: number;
    dialogueEn?: string;
    dialogueTh?: string;
  }[];
  combatEncounter?: StageCombatConfig;
  unlocks?: {
    stages?: string[];
    locations?: string[];
    codex?: string[];
    quests?: string[];
  };
  delayedConsequence?: import('./worldState').DelayedConsequence;
}

export interface StageChoice {
  id: string;
  textEn: string;
  textTh: string;
  descriptionEn?: string;
  descriptionTh?: string;
  tag?: string; // e.g. '[D20 + STR (DC 13)]', '[Lyra Elven Scout]', '[Guild Rank]'
  icon?: string;
  
  // Specific restrictions
  requiredConditions?: (state: GameSaveData) => boolean;
  requiredCompanionId?: string; // Only appears or activates if companion is in party
  requiredClass?: ExpandedClassId;
  requiredFaction?: { factionId: string; minRep: number };
  requiredItem?: string;
  
  // D&D Check (if present, prompts D20 dice roll)
  diceCheck?: StageDiceCheck;

  // Outcomes
  successOutcome: StageOutcome;
  failureOutcome?: StageOutcome;
  
  // Fail-forward mechanics
  failForward?: boolean | string; // Explains non-dead-end consequence
  
  // Companion reaction (if this choice causes disagreement)
  companionDisagreement?: {
    companionId: string;
    disapprovalPct: number;
    dialogEn: string;
    dialogTh: string;
  };

  hideIfConsumed?: boolean;
}

export interface StageDefinition {
  id: string;
  regionId: string;
  locationId: string;
  titleEn: string;
  titleTh: string;
  descriptionEn: string;
  descriptionTh: string;
  stageType: StageType;
  background: SceneBackgroundType;
  speakerEn?: string;
  speakerTh?: string;
  speakerPortrait?: string;
  bgmMood?: 'peaceful' | 'mystery' | 'tension' | 'combat' | 'boss' | 'victory';
  
  prerequisites?: StagePrerequisites;
  availableChoices: StageChoice[];
  defaultNextStageId?: string;
  repeatable?: boolean;
  
  // Companion dynamic insights
  companionPerceptions?: {
    companionId: string;
    commentEn: string;
    commentTh: string;
  }[];

  // Tactical objectives for exploration or combat
  objectivesEn?: string[];
  objectivesTh?: string[];
}
