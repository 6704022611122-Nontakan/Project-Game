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
}
