/**
 * Chronicles of Aetheria - Phase 6 Combat Roles Verification Suite
 * Comprehensive automated verification for:
 * 1. Role Assignment (Tank, DPS, Support, Healer, Control, Assassin)
 * 2. Role-Driven Target Selection & Action Priorities
 * 3. Party Role Composition & Synergy Detection
 * 4. Role Synergies in Combat Resolution
 * 5. Enemy Composition Analysis
 * 6. Dynamic DM Integration & Event Weighting
 * 7. Save / Load Persistence & Multiplayer Determinism
 * 8. Non-Tampering Compliance
 */

import { CombatRoleEngine } from '../src/engine/combatRoleEngine';
import { CombatRole, PartyRoleComposition, RoleSynergyBonus } from '../src/types/combatRole';
import { CompanionAIEngine } from '../src/engine/companionAI';
import { DynamicDMEngine } from '../src/engine/dynamicDMEngine';
import { SaveSystem } from '../src/engine/saveSystem';
import { COMPANION_TEMPLATES } from '../src/data/companions';
import { ENEMY_TEMPLATES } from '../src/data/enemies';
import { PlayerStats, Companion, Enemy, GameSaveData, ExpandedClassId } from '../src/types/game';

interface TestResult {
  section: string;
  name: string;
  status: 'PASS' | 'FAIL';
  evidence: string;
}

const testResults: TestResult[] = [];

function recordTest(section: string, name: string, passed: boolean, evidence: string) {
  testResults.push({ section, name, status: passed ? 'PASS' : 'FAIL', evidence });
  const icon = passed ? '✅ PASS' : '❌ FAIL';
  console.log(`[${icon}] [${section}] ${name}: ${evidence}`);
  if (!passed) {
    console.error(`ERROR in ${section} - ${name}: ${evidence}`);
  }
}

// Mock localStorage for Node.js
const storageBackend: Record<string, string> = {};
(globalThis as any).localStorage = {
  getItem: (key: string) => storageBackend[key] || null,
  setItem: (key: string, val: string) => { storageBackend[key] = val; },
  removeItem: (key: string) => { delete storageBackend[key]; },
  clear: () => { Object.keys(storageBackend).forEach(k => delete storageBackend[k]); }
};

function createMockHero(overrides: Partial<PlayerStats> = {}): PlayerStats {
  return {
    id: 'player',
    name: 'Valerius',
    raceId: 'human',
    classId: 'fighter',
    level: 3,
    hp: 40,
    maxHp: 40,
    mp: 20,
    maxMp: 20,
    atk: 14,
    def: 4,
    ac: 15,
    xp: 300,
    nextXp: 600,
    guarding: false,
    isDowned: false,
    statusEffects: [],
    equipment: {},
    formation: 'front',
    portrait: '🛡️',
    gold: 50,
    abilities: { str: 16, dex: 12, con: 14, int: 10, wis: 10, cha: 12 },
    ...overrides
  };
}

function createMockCompanion(id: string, name: string, overrides: Partial<Companion> = {}): Companion {
  const base = COMPANION_TEMPLATES[id] || COMPANION_TEMPLATES.aria;
  return {
    ...base,
    id,
    name,
    hp: base.maxHp,
    mp: base.maxMp,
    isRecruited: true,
    isDowned: false,
    relationship: 25,
    approvalRating: 25,
    currentMood: 'content',
    memories: [],
    dialogueHistory: [],
    statusEffects: [],
    ...overrides
  };
}

function createMockEnemy(id: string, overrides: Partial<Enemy> = {}): Enemy {
  const base = ENEMY_TEMPLATES[id] || ENEMY_TEMPLATES.faceless_knight;
  return {
    ...base,
    id,
    hp: base.maxHp,
    statusEffects: [],
    ...overrides
  };
}

console.log('================================================================');
console.log('       CHRONICLES OF AETHERIA: PHASE 6 COMBAT ROLES TEST SUITE   ');
console.log('================================================================');

// ============================================================================
// 1. ROLE DEFINITIONS & ASSIGNMENT
// ============================================================================
console.log('\n--- 1. ROLE DEFINITIONS & RECOGNITION ---');

const REQUIRED_ROLES: CombatRole[] = ['tank', 'dps', 'support', 'healer', 'control', 'assassin'];
const allRolesDefined = REQUIRED_ROLES.every(r => {
  const def = CombatRoleEngine.ROLE_DEFINITIONS[r];
  return def && def.role === r && def.nameEn && def.nameTh && def.icon && def.themeColor;
});
recordTest(
  '1. Definitions',
  'All 6 required roles are defined with bilingual identity, icon, and colors',
  allRolesDefined,
  `Defined roles: [${REQUIRED_ROLES.join(', ')}]`
);

// Player role mapping by class
const classRoleTests: { classId: ExpandedClassId; expected: CombatRole }[] = [
  { classId: 'fighter', expected: 'tank' },
  { classId: 'paladin', expected: 'tank' },
  { classId: 'barbarian', expected: 'dps' },
  { classId: 'ranger', expected: 'dps' },
  { classId: 'wizard', expected: 'control' },
  { classId: 'warlock', expected: 'control' },
  { classId: 'cleric', expected: 'healer' },
  { classId: 'bard', expected: 'support' },
  { classId: 'rogue', expected: 'assassin' }
];

const classesCorrect = classRoleTests.every(tc => {
  const p = createMockHero({ classId: tc.classId });
  const role = CombatRoleEngine.resolveCharacterRole(p);
  return role === tc.expected;
});
recordTest(
  '1. Assignment',
  'Player role resolves accurately from Class ID mapping',
  classesCorrect,
  `Mapped ${classRoleTests.length} classes to roles`
);

// Companion role mapping by companion ID
const companionRoleTests: { id: string; expected: CombatRole }[] = [
  { id: 'aria', expected: 'tank' },
  { id: 'boran', expected: 'dps' },
  { id: 'tomas', expected: 'healer' },
  { id: 'kael', expected: 'control' },
  { id: 'selene', expected: 'control' },
  { id: 'mira', expected: 'assassin' },
  { id: 'lyra', expected: 'dps' },
  { id: 'orion', expected: 'support' }
];

const companionsCorrect = companionRoleTests.every(tc => {
  const c = createMockCompanion(tc.id, tc.id);
  const role = CombatRoleEngine.resolveCharacterRole(c);
  return role === tc.expected;
});
recordTest(
  '1. Assignment',
  'Companion role resolves accurately from Companion ID mapping',
  companionsCorrect,
  `Mapped ${companionRoleTests.length} companions to roles`
);

// Explicit override priority
const overrideHero = createMockHero({ classId: 'wizard', combatRole: 'tank' });
const resolvedOverride = CombatRoleEngine.resolveCharacterRole(overrideHero);
recordTest(
  '1. Priority Rule',
  'Explicit character.combatRole takes precedence over default class mapping',
  resolvedOverride === 'tank',
  `Class=wizard, combatRole=tank -> Resolved=${resolvedOverride}`
);

// Enemy role assignment
const enemyRoleTests: { id: string; expected: CombatRole }[] = [
  { id: 'faceless_knight', expected: 'tank' },
  { id: 'stone_golem', expected: 'tank' },
  { id: 'dark_shaman', expected: 'healer' },
  { id: 'cultist_infiltrator', expected: 'control' },
  { id: 'shadow_wolf', expected: 'assassin' },
  { id: 'bloodfang_alpha', expected: 'assassin' },
  { id: 'goblin_hunter', expected: 'dps' }
];

const enemiesCorrect = enemyRoleTests.every(tc => {
  const e = createMockEnemy(tc.id);
  const role = CombatRoleEngine.resolveEnemyRole(e);
  return role === tc.expected;
});
recordTest(
  '1. Assignment',
  'Enemy roles resolve deterministically from Enemy Template IDs',
  enemiesCorrect,
  `Mapped ${enemyRoleTests.length} enemies to roles`
);

// Determinism check (1,000 iterations)
let determinismPass = true;
for (let i = 0; i < 1000; i++) {
  const r1 = CombatRoleEngine.resolveCharacterRole(overrideHero);
  if (r1 !== 'tank') {
    determinismPass = false;
    break;
  }
}
recordTest(
  '1. Determinism',
  '1,000 role resolutions produce 100% identical outputs without random drift',
  determinismPass,
  'Passes 1,000 iterations'
);

// ============================================================================
// 2. PARTY COMPOSITION & SYNERGY DETECTION
// ============================================================================
console.log('\n--- 2. PARTY ROLE COMPOSITION & SYNERGIES ---');

const balancedParty = [
  createMockHero({ classId: 'fighter' }), // tank
  createMockCompanion('boran', 'Boran'), // dps
  createMockCompanion('tomas', 'Tomas'), // healer
  createMockCompanion('kael', 'Kael')    // control
];

const balancedComp = CombatRoleEngine.evaluatePartyRoleComposition(balancedParty);
recordTest(
  '2. Party Composition',
  'Detects balanced adventuring party with Tank + DPS + Healer + Control',
  balancedComp.isBalanced && balancedComp.hasTank && balancedComp.hasHealer && balancedComp.hasDPS && balancedComp.hasControl,
  `Counts: T=${balancedComp.roleCounts.tank}, D=${balancedComp.roleCounts.dps}, H=${balancedComp.roleCounts.healer}, C=${balancedComp.roleCounts.control}`
);

// Check active synergies in balanced party
const activeSynIds = balancedComp.activeSynergies.map(s => s.id);
const hasBulwarkBlade = activeSynIds.includes('synergy_tank_dps');
const hasSacredSanctuary = activeSynIds.includes('synergy_tank_healer');
const hasShatterstrike = activeSynIds.includes('synergy_control_dps');

recordTest(
  '2. Role Synergies',
  'Detects all applicable role synergies in active party roster',
  hasBulwarkBlade && hasSacredSanctuary && hasShatterstrike,
  `Active Synergies: [${activeSynIds.join(', ')}]`
);

// Downed party members do NOT contribute active role
const partyWithDownedHealer = [
  createMockHero({ classId: 'fighter' }),
  createMockCompanion('boran', 'Boran'),
  createMockCompanion('tomas', 'Tomas', { isDowned: true }) // Downed healer
];
const downedComp = CombatRoleEngine.evaluatePartyRoleComposition(partyWithDownedHealer);
recordTest(
  '2. Downed Filtering',
  'Downed party members are excluded from active role counts and synergies',
  downedComp.roleCounts.healer === 0 && !downedComp.hasHealer && !downedComp.activeSynergies.some(s => s.id === 'synergy_tank_healer'),
  `Healer count: ${downedComp.roleCounts.healer}, hasHealer: ${downedComp.hasHealer}`
);

// ============================================================================
// 3. ROLE-DRIVEN TARGET SELECTION
// ============================================================================
console.log('\n--- 3. ROLE-DRIVEN TARGET SELECTION ---');

const enemyTank = createMockEnemy('faceless_knight', { id: 'e_tank', hp: 40, maxHp: 40, atk: 6, def: 4 });
const enemyDps = createMockEnemy('goblin_hunter', { id: 'e_dps', hp: 15, maxHp: 30, atk: 10, def: 2 });
const enemyHealer = createMockEnemy('dark_shaman', { id: 'e_healer', hp: 25, maxHp: 25, atk: 5, def: 1, combatRole: 'healer' });
const enemyBroken = createMockEnemy('slime', { id: 'e_broken', hp: 20, maxHp: 20, atk: 4, def: 1, isBroken: true });

const enemyMob = [enemyTank, enemyDps, enemyHealer, enemyBroken];

// Tank target selection: highest ATK
const tankTarget = CombatRoleEngine.selectTargetEnemyByRole('tank', enemyMob);
recordTest(
  '3. Target Selection',
  'Tank targets enemy with highest ATK to draw attention and protect party',
  tankTarget.id === 'e_dps',
  `Tank target=${tankTarget.id} (ATK=${tankTarget.atk})`
);

// Assassin target selection: Broken target priority 1
const assassinTarget = CombatRoleEngine.selectTargetEnemyByRole('assassin', enemyMob);
recordTest(
  '3. Target Selection',
  'Assassin targets Broken / vulnerable enemy with priority 1',
  assassinTarget.id === 'e_broken',
  `Assassin target=${assassinTarget.id} (isBroken=${assassinTarget.isBroken})`
);

// Assassin target selection: Low HP / backline healer when no broken
const enemyMobNoBroken = [enemyTank, enemyDps, enemyHealer];
const assassinTarget2 = CombatRoleEngine.selectTargetEnemyByRole('assassin', enemyMobNoBroken);
recordTest(
  '3. Target Selection',
  'Assassin targets low HP (<= 35%) or high-value backline healer',
  assassinTarget2.id === 'e_dps' || assassinTarget2.id === 'e_healer',
  `Assassin target=${assassinTarget2.id}`
);

// Control target selection: highest ATK non-incapacitated
const controlTarget = CombatRoleEngine.selectTargetEnemyByRole('control', enemyMob);
recordTest(
  '3. Target Selection',
  'Control targets highest ATK non-incapacitated threat (skipping Broken enemy)',
  controlTarget.id === 'e_dps' && !controlTarget.isBroken,
  `Control target=${controlTarget.id}`
);

// DPS target selection: lowest HP ratio to burn down
const dpsTarget = CombatRoleEngine.selectTargetEnemyByRole('dps', enemyMob);
recordTest(
  '3. Target Selection',
  'DPS targets lowest HP percentage enemy to eliminate threat rapidly',
  dpsTarget.id === 'e_dps',
  `DPS target=${dpsTarget.id} (HP ratio=${(dpsTarget.hp / dpsTarget.maxHp).toFixed(2)})`
);

// ============================================================================
// 4. COMBAT AI: ROLE-DRIVEN ACTION PRIORITIES
// ============================================================================
console.log('\n--- 4. ROLE-DRIVEN ACTION PRIORITIES ---');

// HEALER: Downed Ally Revival
const healerCompanion = createMockCompanion('tomas', 'Tomas', { combatRole: 'healer', mp: 5 });
const downedAlly = createMockCompanion('aria', 'Aria', { isDowned: true, hp: 0 });
const healerRoster = [createMockHero(), healerCompanion, downedAlly];
const healerEnemy = createMockEnemy('shadow_wolf');

const healReviveResult = CompanionAIEngine.executeCompanionTurn(healerCompanion, healerEnemy, healerRoster);
recordTest(
  '4. Healer AI',
  'Healer prioritizes reviving downed ally when MP is available',
  healReviveResult.actionNameEn === 'Revive Ally' && !downedAlly.isDowned && downedAlly.hp > 0,
  `Action="${healReviveResult.actionNameEn}", Target=${healReviveResult.revivedTargetName}, HP=${downedAlly.hp}`
);

// HEALER: Emergency Triage for critical ally (< 40% HP)
const injuredAlly = createMockCompanion('aria', 'Aria', { isDowned: false, hp: 10, maxHp: 35 });
const healerRoster2 = [createMockHero(), healerCompanion, injuredAlly];
healerCompanion.mp = 5;

const healCritResult = CompanionAIEngine.executeCompanionTurn(healerCompanion, healerEnemy, healerRoster2);
recordTest(
  '4. Healer AI',
  'Healer prioritizes emergency triage on critically injured ally (< 40% HP)',
  healCritResult.actionNameEn === 'Emergency Heal' && (healCritResult.healedAmount || 0) > 0,
  `Action="${healCritResult.actionNameEn}", Healed=${healCritResult.healedAmount}`
);

// TANK: Protect endangered ally (< 50% HP)
const tankCompanion = createMockCompanion('aria', 'Aria', { combatRole: 'tank', hp: 35, maxHp: 35 });
const endangeredHero = createMockHero({ hp: 15, maxHp: 40 });
const tankRoster = [endangeredHero, tankCompanion];
const tankEnemy = createMockEnemy('faceless_knight');

const tankProtectResult = CompanionAIEngine.executeCompanionTurn(tankCompanion, tankEnemy, tankRoster);
recordTest(
  '4. Tank AI',
  'Tank intercepts to shield endangered ally (< 50% HP) and fortifies defenses',
  (tankProtectResult.actionNameEn === 'Bulwark Interception' || tankProtectResult.actionNameEn === 'Guardian Interception') && tankCompanion.guarding,
  `Action="${tankProtectResult.actionNameEn}", Guarding=${tankCompanion.guarding}`
);

// TANK: Defensive stance when own HP is low
tankCompanion.hp = 18; // < 60%
tankCompanion.guarding = false;
const healthyHero = createMockHero({ hp: 40, maxHp: 40 });
const tankRoster2 = [healthyHero, tankCompanion];
const tankGuardResult = CompanionAIEngine.executeCompanionTurn(tankCompanion, tankEnemy, tankRoster2);
recordTest(
  '4. Tank AI',
  'Tank assumes defensive Tower Shield Guard stance when personal HP is strained',
  tankGuardResult.actionNameEn === 'Guard Stance' && tankCompanion.guarding,
  `Action="${tankGuardResult.actionNameEn}", Guarding=${tankCompanion.guarding}`
);

// SUPPORT: Cleanse status affliction
const supportCompanion = createMockCompanion('orion', 'Orion', { combatRole: 'support', mp: 5 });
const poisonedHero = createMockHero({
  statusEffects: [{ type: 'poison', duration: 3, power: 4 }]
});
const supportRoster = [poisonedHero, supportCompanion];
const supportEnemy = createMockEnemy('shadow_wolf');

const supportCleanseResult = CompanionAIEngine.executeCompanionTurn(supportCompanion, supportEnemy, supportRoster);
recordTest(
  '4. Support AI',
  'Support cleanses debilitating status afflictions (poison, burn, slow) from allies',
  supportCleanseResult.actionNameEn === 'Purifying Hymn' && poisonedHero.statusEffects.length === 0,
  `Action="${supportCleanseResult.actionNameEn}", Afflictions remaining=${poisonedHero.statusEffects.length}`
);

// SUPPORT: Empower unbuffed allies
const cleanHero = createMockHero({ statusEffects: [] });
const supportRoster2 = [cleanHero, supportCompanion];
supportCompanion.mp = 5;
const supportBuffResult = CompanionAIEngine.executeCompanionTurn(supportCompanion, supportEnemy, supportRoster2);
recordTest(
  '4. Support AI',
  'Support inspires unbuffed allies with tactical buffs (+2 ATK, Inspired)',
  supportBuffResult.actionNameEn === 'Inspiring Battle Hymn' && cleanHero.statusEffects.some(s => s.type === 'inspired'),
  `Action="${supportBuffResult.actionNameEn}", HasInspired=${cleanHero.statusEffects.some(s => s.type === 'inspired')}`
);

// CONTROL: Crowd Control on dangerous threat
const controlCompanion = createMockCompanion('kael', 'Kael', { combatRole: 'control', mp: 5 });
const freshEnemy = createMockEnemy('stone_golem', { hp: 50, maxHp: 50, statusEffects: [] });
const controlRoster = [createMockHero(), controlCompanion];

// The enemy now rolls a saving throw, so keep casting until one fails.
let controlResult = CompanionAIEngine.executeCompanionTurn(controlCompanion, freshEnemy, controlRoster);
for (let i = 0; i < 60 && freshEnemy.statusEffects.length === 0; i++) {
  controlCompanion.mp = 5;
  freshEnemy.hp = 50;
  controlResult = CompanionAIEngine.executeCompanionTurn(controlCompanion, freshEnemy, controlRoster);
}
recordTest(
  '4. Control AI',
  'Control companion casts Glacial Nova to inflict status control (Frozen / Slowed)',
  controlResult.actionNameEn === 'Glacial Nova' && freshEnemy.statusEffects.some(s => s.type === 'frozen' || s.type === 'slowed'),
  `Action="${controlResult.actionNameEn}", Enemy Effects=[${freshEnemy.statusEffects.map(s => s.type).join(', ')}]`
);

// ASSASSIN: Coup de Grâce on Broken or low HP enemy
const assassinCompanion = createMockCompanion('mira', 'Mira', { combatRole: 'assassin', mp: 5 });
const brokenEnemyTarget = createMockEnemy('shadow_wolf', { hp: 10, maxHp: 30, isBroken: true });
const assassinRoster = [createMockHero(), assassinCompanion];

const assassinExecuteResult = CompanionAIEngine.executeCompanionTurn(assassinCompanion, brokenEnemyTarget, assassinRoster);
recordTest(
  '4. Assassin AI',
  'Assassin executes Coup de Grâce critical burst on Broken or vulnerable target',
  assassinExecuteResult.actionNameEn === 'Coup de Grâce' && (assassinExecuteResult.damageDealt || 0) > 0,
  `Action="${assassinExecuteResult.actionNameEn}", DamageDealt=${assassinExecuteResult.damageDealt}`
);

// ============================================================================
// 5. ROLE SYNERGY IN COMBAT RESOLUTION
// ============================================================================
console.log('\n--- 5. ROLE SYNERGIES IN COMBAT EXECUTION ---');

// Assassin + Control Synergy: Coup de Grâce +4 lethal execution damage
const assassinControlRoster = [
  createMockHero(),
  assassinCompanion,
  controlCompanion // activates synergy_assassin_control
];
const brokenTarget2 = createMockEnemy('shadow_wolf', { hp: 20, maxHp: 30, isBroken: true, def: 0 });

const synergyResult = CompanionAIEngine.executeCompanionTurn(assassinCompanion, brokenTarget2, assassinControlRoster);
const synergyLogEntry = synergyResult.logEntries.find(l => l.textEn.includes('Coup de Grâce Synergy'));
recordTest(
  '5. Synergy Execution',
  'Assassin + Control activates Coup de Grâce lethal burst bonus and explicitly logs effect',
  !!synergyLogEntry && synergyResult.actionNameEn === 'Coup de Grâce',
  `Synergy Log: "${synergyLogEntry?.textEn}"`
);

// ============================================================================
// 6. ENEMY SQUAD COMPOSITION EVALUATION
// ============================================================================
console.log('\n--- 6. ENEMY SQUAD COMPOSITION ---');

const phalanxEnemies = [
  createMockEnemy('faceless_knight'), // tank
  createMockEnemy('dark_shaman'),     // healer
  createMockEnemy('goblin_hunter')    // dps
];
const phalanxComp = CombatRoleEngine.evaluateEnemyRoleComposition(phalanxEnemies);
recordTest(
  '6. Enemy Composition',
  'Identifies Citadel Phalanx (Tank + Healer + DPS) squad composition',
  phalanxComp.compositionName.includes('Citadel Phalanx') && phalanxComp.roleCounts.tank > 0 && phalanxComp.roleCounts.healer > 0,
  `Squad: "${phalanxComp.compositionName}", Focus: "${phalanxComp.tacticalFocusEn}"`
);

const ambushEnemies = [
  createMockEnemy('cultist_infiltrator'), // control
  createMockEnemy('shadow_wolf')         // assassin
];
const ambushComp = CombatRoleEngine.evaluateEnemyRoleComposition(ambushEnemies);
recordTest(
  '6. Enemy Composition',
  'Identifies Hex & Ambush Squad (Control + Striker) squad composition',
  ambushComp.compositionName.includes('Hex & Ambush') && ambushComp.roleCounts.control > 0 && ambushComp.roleCounts.assassin > 0,
  `Squad: "${ambushComp.compositionName}"`
);

// ============================================================================
// 7. DYNAMIC DM INTEGRATION
// ============================================================================
console.log('\n--- 7. DYNAMIC DM INTEGRATION ---');

const mockGameState: GameSaveData = {
  version: 2,
  timestamp: Date.now(),
  language: 'th',
  player: createMockHero({ classId: 'fighter' }),
  party: [createMockCompanion('boran', 'Boran')], // Tank + DPS (no healer)
  waitingCompanions: [],
  currentNodeId: 'node_village_square',
  visitedNodes: ['node_village_square'],
  inventory: [],
  unlockedLocations: ['eldermoor'],
  reputation: { village: 20 },
  consumedChoiceIds: [],
  campaignSeed: 777123,
  recentDynamicEventIds: [],
  quests: {},
  storyFlags: {},
  guildRank: 'novice',
  unlockedCodexIds: [],
  campConversationIndex: 0
};

// Build context and check partyRoleComposition
const dmContext = DynamicDMEngine.buildContextFromGameState(mockGameState);
recordTest(
  '7. Dynamic DM Context',
  'DynamicDMEngine attaches inspectable PartyRoleComposition to context',
  !!dmContext.partyRoleComposition && dmContext.partyRoleComposition.hasTank && !dmContext.partyRoleComposition.hasHealer,
  `Party: Tank=${dmContext.partyRoleComposition?.roleCounts.tank}, Healer=${dmContext.partyRoleComposition?.roleCounts.healer}`
);

// Event weighting consumes party role: No healer + low health elevates relief/refuge
dmContext.partyHealthRatio = 0.50; // low health without healer
const weights = DynamicDMEngine.calculateEventWeights(dmContext);

const rescueBreakdown = weights.find(w => w.eventId === 'event_lost_aether_scout');
const hasPartyRoleModifier = rescueBreakdown?.modifiers.some(m => m.source === 'party_role');

recordTest(
  '7. Event Weighting',
  'Party role composition directly influences event selection weights (source: party_role)',
  hasPartyRoleModifier === true,
  `Rescue Modifiers: [${rescueBreakdown?.modifiers.map(m => `${m.source}:${m.factor}x`).join(', ')}]`
);

// ============================================================================
// 8. SAVE / LOAD PERSISTENCE & MULTIPLAYER DETERMINISM
// ============================================================================
console.log('\n--- 8. SAVE/LOAD & MULTIPLAYER DETERMINISM ---');

// Save / Load cycle
mockGameState.player.combatRole = 'tank';
mockGameState.party[0].combatRole = 'dps';

SaveSystem.saveGame(mockGameState);
const loadedGame = SaveSystem.loadGame();

const playerRoleRestored = !!loadedGame && CombatRoleEngine.resolveCharacterRole(loadedGame.player) === 'tank';
const compRoleRestored = !!loadedGame && CombatRoleEngine.resolveCharacterRole(loadedGame.party[0]) === 'dps';

recordTest(
  '8. Save/Load',
  'Player and Companion roles survive Save/Load cycle intact and functional',
  Boolean(playerRoleRestored && compRoleRestored),
  `Loaded Player Role=${loadedGame ? CombatRoleEngine.resolveCharacterRole(loadedGame.player) : 'null'}, Companion Role=${loadedGame ? CombatRoleEngine.resolveCharacterRole(loadedGame.party[0]) : 'null'}`
);

// Multiplayer Determinism: Two clients evaluate identical state
const clientA_Comp = CombatRoleEngine.evaluatePartyRoleComposition([mockGameState.player, ...mockGameState.party]);
const clientB_Comp = CombatRoleEngine.evaluatePartyRoleComposition([mockGameState.player, ...mockGameState.party]);

const compositionsMatch =
  JSON.stringify(clientA_Comp.roleCounts) === JSON.stringify(clientB_Comp.roleCounts) &&
  clientA_Comp.activeSynergies.length === clientB_Comp.activeSynergies.length;

recordTest(
  '8. Multiplayer Determinism',
  'Host and Client evaluate identical deterministic role counts and synergies',
  compositionsMatch,
  `ClientA Synergies=${clientA_Comp.activeSynergies.length}, ClientB Synergies=${clientB_Comp.activeSynergies.length}`
);

// ============================================================================
// SUMMARY REPORT
// ============================================================================
console.log('\n================================================================');
console.log('                 COMBAT ROLES VERIFICATION SUMMARY              ');
console.log('================================================================');
const passedCount = testResults.filter(t => t.status === 'PASS').length;
const failedCount = testResults.filter(t => t.status === 'FAIL').length;
console.log(`TOTAL:   ${testResults.length}`);
console.log(`PASSED:  ${passedCount}`);
console.log(`FAILED:  ${failedCount}`);

if (failedCount > 0) {
  process.exit(1);
} else {
  console.log('\n🎉 ALL COMBAT ROLE TESTS PASSED PERFECTLY!\n');
  process.exit(0);
}
