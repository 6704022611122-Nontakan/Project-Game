/**
 * Chronicles of Aetheria - Combat Role System Types
 * Explicit, inspectable role identities, behavioral priorities,
 * party synergies, and enemy compositions.
 */

import { ExpandedClassId } from './game';

export type CombatRole = 'tank' | 'dps' | 'support' | 'healer' | 'control' | 'assassin';

export interface CombatRoleDefinition {
  role: CombatRole;
  nameEn: string;
  nameTh: string;
  descriptionEn: string;
  descriptionTh: string;
  icon: string;
  themeColor: string;
  preferredFormation: 'front' | 'middle' | 'back';
  tacticalPriorityEn: string;
  tacticalPriorityTh: string;
}

export interface RoleSynergyBonus {
  id: string;
  nameEn: string;
  nameTh: string;
  rolesRequired: CombatRole[];
  descriptionEn: string;
  descriptionTh: string;
  effectType: 'damage_boost' | 'defense_aura' | 'combo_burst' | 'safe_ward' | 'execution_burst';
  bonusValue: number;
}

export interface PartyRoleComposition {
  roleCounts: Record<CombatRole, number>;
  activeSynergies: RoleSynergyBonus[];
  hasTank: boolean;
  hasHealer: boolean;
  hasDPS: boolean;
  hasControl: boolean;
  hasSupport: boolean;
  hasAssassin: boolean;
  isBalanced: boolean;
  summaryEn: string;
  summaryTh: string;
}

export interface EnemyRoleComposition {
  compositionName: string;
  roleCounts: Record<CombatRole, number>;
  enemyRoles: { enemyId: string; enemyName: string; role: CombatRole }[];
  tacticalFocusEn: string;
  tacticalFocusTh: string;
}
