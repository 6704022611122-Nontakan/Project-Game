/**
 * Chronicles of Aetheria - Dynamic DM & Event Director Types
 * Strict, inspectable models for context-aware event selection,
 * deterministic weighting, anti-repetition, and adaptive encounter scaling.
 */

import { PlayerStats, Companion, Language } from './game';
import { WorldState } from './worldState';
import { DynamicWorldEvent } from '../data/dynamicEvents';
import { PartyRoleComposition } from './combatRole';

export interface DynamicEventRecord {
  eventId: string;
  timestamp: number;
  turnIndex: number;
  contextNodeId: string;
  stageId?: string;
}

export interface DynamicDMContext {
  campaignSeed: number;
  turnIndex: number;
  currentNodeId: string;
  activeStageId?: string;
  regionId: string;
  player: PlayerStats;
  party: Companion[];
  reputation: Record<string, number>;
  quests?: Record<string, any>;
  worldState?: WorldState;
  recentEventHistory: DynamicEventRecord[];
  consumedChoiceIds: string[];
  partyHealthRatio: number; // 0.0 to 1.0 (average party HP)
  worldCorruption: number;  // 0 to 100
  dangerLevel?: number;     // 1 to 5
  recentCombatOutcome?: 'victory' | 'defeat' | 'fled';
  partyRoleComposition?: PartyRoleComposition;
}

export interface EventWeightModifier {
  reason: string;
  factor: number;
  source?: 'eligibility' | 'cooldown' | 'health' | 'faction' | 'corruption' | 'companion' | 'quest' | 'danger' | 'party_role';
}

export interface EventWeightBreakdown {
  eventId: string;
  baseWeight: number;
  modifiers: EventWeightModifier[];
  finalWeight: number;
  eligible: boolean;
  ineligibleReason?: string;
  cooldownDistance?: number;
}

export interface AdaptiveDifficultyReport {
  baseDifficulty: number;
  partyPowerFactor: number;
  healthRiskFactor: number;
  worldCorruptionFactor: number;
  dangerFactor: number;
  finalDifficulty: number;
  dangerClassification: 'tranquil' | 'moderate' | 'perilous' | 'deadly';
  reasons: string[];
}

export interface DynamicDMDelivery {
  selectedEvent: DynamicWorldEvent;
  difficultyReport: AdaptiveDifficultyReport;
  weightBreakdown: EventWeightBreakdown;
  allBreakdowns: EventWeightBreakdown[];
  seedUsed: number;
  authority: 'host' | 'single_player' | 'synced_client';
  context?: DynamicDMContext;
}
