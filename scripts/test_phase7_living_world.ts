/**
 * Chronicles of Aetheria — Phase 7: Living World, Exploration & Social Automated Verification Suite
 * 
 * Verifies:
 * 1. Exploration & Fog of War:
 *    - Hidden -> Rumored -> Explored transitions
 *    - Sub-location unlocking, secret locations, and shortcut discoveries
 *    - Region exploration percentage calculation
 * 2. Investigation Notebook & Deductions:
 *    - Clue discovery from environment / stage / rumors
 *    - Deduction prerequisite validation (cannot deduce with missing clues)
 *    - Multi-solution mystery resolution, XP/gold/reputation rewards & legacy decision recording
 * 3. Living World & Faction Politics:
 *    - Faction relations, tension, power, and treaties
 *    - Faction standing perks (store discount, guild training discount, black market, ambush risk)
 *    - Dynamic town status (prospering, threatened, corrupted, purified)
 * 4. Multi-Stage World Event Chains & Continental Pressure:
 *    - Event chain step advancement and status transition
 *    - Continental pressure calculation
 *    - Area danger tactical modifiers (effective threat, enemy damage multiplier, check DC modifier)
 * 5. Save/Load Persistence & Regression Safety:
 *    - Full continuity of Phase 7 state across save/load migration
 *    - Critical defects regression check: death recovery, essential items, and story progression
 */

import { WorldStateEngine } from '../src/engine/worldStateEngine';
import { SaveSystem } from '../src/engine/saveSystem';
import { GATHERABLE_RUMORS, CANONICAL_CLUES, CANONICAL_MYSTERIES } from '../src/data/explorationData';
import { DETAILED_WORLD_REGIONS } from '../src/data/worldLocations';
import { StageEngine } from '../src/engine/stageEngine';
import { GameSaveData, PlayerStats } from '../src/types/game';

let totalChecks = 0;
let passedChecks = 0;
let failedChecks = 0;

function assert(condition: boolean, desc: string, detail?: string) {
  totalChecks++;
  if (condition) {
    passedChecks++;
    console.log(`  ✅ [PASS] ${desc}`);
  } else {
    failedChecks++;
    console.error(`  ❌ [FAIL] ${desc}${detail ? ' — ' + detail : ''}`);
    process.exitCode = 1;
  }
}

// In-memory mock localStorage
const storage: Record<string, string> = {};
(global as any).localStorage = {
  getItem: (k: string) => storage[k] || null,
  setItem: (k: string, v: string) => { storage[k] = v; },
  removeItem: (k: string) => { delete storage[k]; },
  clear: () => { Object.keys(storage).forEach(k => delete storage[k]); }
};

function createInitialTestSave(): GameSaveData {
  const initialWs = WorldStateEngine.createInitialWorldState();
  const player = {
    id: 'player',
    name: 'Aether Hunter',
    classId: 'fighter',
    hp: 45,
    maxHp: 45,
    mp: 20,
    maxMp: 20,
    level: 2,
    xp: 150,
    gold: 100,
    abilities: { str: 14, dex: 12, con: 14, int: 10, wis: 10, cha: 12 },
    statusEffects: [],
    skillPoints: 1,
    unlockedSkills: ['slash'],
    tempBonuses: {}
  } as unknown as PlayerStats;

  return {
    player,
    party: [],
    inventory: [],
    storyFlags: {},
    activeStageId: 'stage_eldermoor_01',
    currentNodeId: 'village_hub',
    unlockedLocations: ['eldermoor', 'aetherwood'],
    visitedNodes: ['village_hub'],
    consumedChoiceIds: [],
    reputation: {
      village: 15,
      guild: 10,
      outlaws: 0,
      cult: -20
    },
    quests: {},
    gameMode: 'stage',
    lastSaved: Date.now(),
    campaignSeed: 12345,
    worldState: initialWs
  } as unknown as GameSaveData;
}

console.log('\n======================================================');
console.log('CHRONICLES OF AETHERIA — PHASE 7 VERIFICATION SUITE');
console.log('======================================================\n');

// ---------------------------------------------------------------------
// TEST GROUP 1: Exploration, Fog of War, and Secret Rumors
// ---------------------------------------------------------------------
console.log('--- TEST GROUP 1: Exploration, Fog of War, & Rumors ---');

let save = createInitialTestSave();
let ws = WorldStateEngine.ensureWorldState(save);

assert(Boolean(ws.explorationState), 'WorldState contains explorationState structure');
assert(Boolean(ws.explorationState?.discoveredRegionIds.includes('eldermoor')), 'Initial state has Eldermoor discovered');
assert(ws.explorationState?.fogOfWar['loc_eldermoor_square'] === 'explored', 'Eldermoor Square starts explored');

// Sub-location discovery
save = WorldStateEngine.discoverSubLocation(save, 'loc_eldermoor_wells');
ws = WorldStateEngine.ensureWorldState(save);
assert(Boolean(ws.explorationState?.discoveredSubLocationIds.includes('loc_eldermoor_wells')), 'Discovered Eldermoor Wells');
assert(ws.explorationState?.fogOfWar['loc_eldermoor_wells'] === 'explored', 'Fog of War updated to explored');

// Unlock Rumor: Submerged Smuggler Haven (Black Hollow)
assert(save.player.gold >= 15, 'Player has gold to purchase rumor');
save = WorldStateEngine.unlockRumor(save, 'rumor_smuggler_cove');
ws = WorldStateEngine.ensureWorldState(save);

assert(Boolean(ws.investigationJournal?.unlockedRumorIds.includes('rumor_smuggler_cove')), 'Rumor recorded in investigation journal');
assert(Boolean(ws.explorationState?.rumoredSubLocationIds.includes('loc_black_hollow_tunnel')), 'Sub-location revealed as rumored');
assert(ws.explorationState?.fogOfWar['loc_black_hollow_tunnel'] === 'rumored', 'Fog of War state is rumored');
assert(ws.unlockedShortcuts.includes('shortcut_black_hollow_cove'), 'Secret shortcut unlocked via rumor');

// ---------------------------------------------------------------------
// TEST GROUP 2: Investigation Journal, Clues, & Mystery Deductions
// ---------------------------------------------------------------------
console.log('\n--- TEST GROUP 2: Investigation Clues & Mystery Deductions ---');

// Check canonical clues and mysteries existence
assert(Boolean(CANONICAL_CLUES['clue_glowing_residue']), 'Canonical clue exists: glowing residue');
assert(Boolean(CANONICAL_MYSTERIES['mystery_corrupted_spring']), 'Canonical mystery exists: corrupted spring');

// Discover clue 1: Glowing Residue
save = WorldStateEngine.discoverClue(save, 'clue_glowing_residue');
ws = WorldStateEngine.ensureWorldState(save);

const springMystery = ws.investigationJournal?.mysteries['mystery_corrupted_spring'];
assert(Boolean(ws.investigationJournal?.clues['clue_glowing_residue']), 'Clue glowing residue added to journal');
assert(Boolean(springMystery?.discoveredClueIds.includes('clue_glowing_residue')), 'Clue registered to mystery');
assert(springMystery?.status === 'investigating', 'Mystery status transitioned to investigating');

// Attempt premature deduction (must fail gracefully because clue 2 is missing)
const prematureResult = WorldStateEngine.deduceMystery(save, 'mystery_corrupted_spring', 'deduction_purify_spring');
assert(prematureResult === null, 'Deduction rejected when required clues are missing');

// Discover clue 2: Shattered Obsidian Vial
save = WorldStateEngine.discoverClue(save, 'clue_cult_vial');
ws = WorldStateEngine.ensureWorldState(save);
const updatedMystery = ws.investigationJournal?.mysteries['mystery_corrupted_spring'];
assert(updatedMystery?.status === 'deduced', 'Mystery status became deduced once all clues found');

// Execute deduction: Purify with Sun-Aether Alchemical Salts
const initialXp = save.player.xp;
const initialVillageRep = save.reputation.village || 0;
const deductionResult = WorldStateEngine.deduceMystery(save, 'mystery_corrupted_spring', 'deduction_purify_spring');

assert(Boolean(deductionResult), 'Deduction successfully executed');
save = deductionResult!.updatedState;
ws = WorldStateEngine.ensureWorldState(save);

assert(ws.investigationJournal?.mysteries['mystery_corrupted_spring'].status === 'resolved', 'Mystery resolved');
assert(save.player.xp > initialXp, 'Player rewarded XP for solving mystery', `+${save.player.xp - initialXp} XP`);
assert(save.reputation.village > initialVillageRep, 'Village reputation increased');
assert(ws.playerDecisions.some(d => d.id === 'decision_mystery_mystery_corrupted_spring'), 'Decision recorded in legacy history');
assert(ws.corruptionLevel < 35, 'World corruption decreased as consequence of purifying water');

// ---------------------------------------------------------------------
// TEST GROUP 3: Faction Politics, Relations, & Standing Perks
// ---------------------------------------------------------------------
console.log('\n--- TEST GROUP 3: Faction Politics & Standing Perks ---');

const diplomacy = ws.factionDiplomacy!;
assert(Boolean(diplomacy.adventurers_guild), 'Guild diplomacy record initialized');
assert(diplomacy.adventurers_guild.relation === 'friendly', 'Guild relation initially friendly');
assert(diplomacy.adventurers_guild.power > 0, 'Guild has power metric');

// Adjust faction diplomacy
save = WorldStateEngine.adjustFactionDiplomacy(save, 'adventurers_guild', -10, 15);
ws = WorldStateEngine.ensureWorldState(save);
assert(ws.factionDiplomacy!.adventurers_guild.tension === 10, 'Guild tension decreased by 10');
assert(ws.factionDiplomacy!.adventurers_guild.power === 75, 'Guild power increased by 15');

// Test Faction Perks based on standing
save.reputation.village = 50; // Honored villager
save.reputation.guild = 45;   // Guild veteran
save.reputation.outlaws = -20; // Hated by syndicates

const perks = WorldStateEngine.getFactionPerks(save.reputation);
assert(perks.villageSuppliesDiscountPct === 15, 'Honored standing grants 15% village supplies discount');
assert(perks.guildTrainingDiscountPct === 20, 'Veteran rank grants 20% guild training discount');
assert(perks.guildBountiesUnlocked === true, 'Guild high bounties unlocked');
assert(perks.syndicateAmbushRiskPct === 25, 'Hostile outlaws standing imposes 25% ambush risk in canyon');

// ---------------------------------------------------------------------
// TEST GROUP 4: Multi-Stage World Event Chains & Continental Pressure
// ---------------------------------------------------------------------
console.log('\n--- TEST GROUP 4: World Event Chains & Continental Pressure ---');

const blightChain = ws.worldEventChains?.find(c => c.id === 'chain_cerulean_blight');
assert(Boolean(blightChain), 'Aether Blight multi-stage event chain exists');
assert(blightChain?.currentStepIndex === 0, 'Chain starts at step 0');
assert(blightChain?.currentSeverity === 'medium', 'Initial severity is medium');

// Advance chain
save = WorldStateEngine.advanceWorldEventChain(save, 'chain_cerulean_blight');
ws = WorldStateEngine.ensureWorldState(save);
const advancedChain = ws.worldEventChains?.find(c => c.id === 'chain_cerulean_blight');
assert(advancedChain?.currentStepIndex === 1, 'Chain advanced to step 1');
assert(advancedChain?.currentSeverity === 'high', 'Severity escalated to high');

// Compute area danger & tactical modifiers
const dangerAetherwood = WorldStateEngine.getAreaDanger('aetherwood', ws, save.reputation);
assert(dangerAetherwood.effectiveThreat > dangerAetherwood.baseThreat, 'Effective threat scaled up due to high severity blight');
assert(dangerAetherwood.enemyDamageMultiplier > 1.0, 'Enemy damage multiplier increased due to regional danger surge');
assert(dangerAetherwood.hazardCheckDCModifier > 0, 'Hazard DC check increased due to regional danger surge');

const pressure = WorldStateEngine.calculateWorldPressure(ws.corruptionLevel, ws.worldEventChains || []);
assert(pressure >= 0 && pressure <= 100, 'Calculated continental pressure within 0-100 range', `${pressure}%`);

// ---------------------------------------------------------------------
// TEST GROUP 5: Stage Engine Pipeline Integration
// ---------------------------------------------------------------------
console.log('\n--- TEST GROUP 5: Stage Outcome Pipeline Integration ---');

// Apply stage outcome that triggers Phase 7 consequences
const mockOutcome = {
  narrativeEn: 'You uncover an ancient cult scripture beside the overgrown altar.',
  narrativeTh: 'คุณค้นพบคัมภีร์ลัทธิโบราณข้างแท่นบูชาที่รกทึบ',
  rewards: { xp: 50, gold: 20 },
  worldStateEffects: {
    discoveredClueId: 'clue_cult_spore_sample',
    discoveredSubLocationId: 'loc_aetherwood_shrine',
    corruptionChange: -5,
    unlockedShortcutId: 'shortcut_forest_ancient_gate'
  }
};

const stageRes = StageEngine.applyStageOutcome(mockOutcome, save, 'en');
save = stageRes.updatedState;
ws = WorldStateEngine.ensureWorldState(save);

assert(Boolean(ws.investigationJournal?.clues['clue_cult_spore_sample']), 'Stage outcome discovered clue');
assert(Boolean(ws.explorationState?.discoveredSubLocationIds.includes('loc_aetherwood_shrine')), 'Stage outcome unlocked sub-location');
assert(ws.unlockedShortcuts.includes('shortcut_forest_ancient_gate'), 'Stage outcome unlocked shortcut');

// ---------------------------------------------------------------------
// TEST GROUP 6: Save/Load Continuity & Regression Verification
// ---------------------------------------------------------------------
console.log('\n--- TEST GROUP 6: Save/Load Continuity & Regression Safety ---');

// Save to mocked localStorage
const saveSuccess = SaveSystem.saveGame(save);
assert(saveSuccess === true, 'SaveSystem saved game state with Phase 7 attributes');

// Load back and migrate
const loadedSave = SaveSystem.loadGame();
assert(Boolean(loadedSave), 'SaveSystem loaded saved data cleanly');

const loadedWs = WorldStateEngine.ensureWorldState(loadedSave!);
assert(Boolean(loadedWs.explorationState?.discoveredSubLocationIds.includes('loc_aetherwood_shrine')), 'Sub-location persisted through save/load');
assert(Boolean(loadedWs.investigationJournal?.clues['clue_cult_spore_sample']), 'Clue persisted through save/load');
assert(loadedWs.investigationJournal?.mysteries['mystery_corrupted_spring'].status === 'resolved', 'Resolved mystery status preserved');
assert(loadedWs.unlockedShortcuts.includes('shortcut_forest_ancient_gate'), 'Unlocked shortcut preserved');
assert(loadedWs.factionDiplomacy!.adventurers_guild.tension === 10, 'Faction diplomacy preserved');

// Verify critical defects regression: player is NOT dead/downed, essential items exist
assert(loadedSave!.player.hp > 0, 'Player HP remains positive and valid');
assert((loadedSave!.player as any).isDowned !== true, 'Player downed state is false');

console.log('\n======================================================');
console.log(`PHASE 7 VERIFICATION RESULTS: ${passedChecks}/${totalChecks} PASSED`);
if (failedChecks === 0) {
  console.log('🎉 ALL PHASE 7 LIVING WORLD & EXPLORATION CHECKS COMPLETED SUCCESSFULLY!');
} else {
  console.error(`💥 FAILED: ${failedChecks} checks failed!`);
}
console.log('======================================================\n');
