/**
 * Chronicles of Aetheria - Phase 7 Automated Verification Test Suite
 * Comprehensive testing for:
 * 1. Living World Simulation (Dynamic Towns, NPC States, Faction Politics, World Events & Pressure)
 * 2. Exploration & Discovery (Fog of War, Sub-location Mapping, Secret Locations & POI Inspection)
 * 3. Social & Investigation (Rumor Unlocking, Clue Journal, Multi-solution Deductions & Legacy Decisions)
 * 4. Save/Load Persistence & Critical Regression Closure
 */

import { WorldStateEngine } from '../src/engine/worldStateEngine';
import { StageEngine } from '../src/engine/stageEngine';
import { SaveSystem } from '../src/engine/saveSystem';
import { CombatEngine } from '../src/engine/combatEngine';
import { GAME_ITEMS } from '../src/data/items';
import { GATHERABLE_RUMORS, CANONICAL_MYSTERIES, CANONICAL_CLUES } from '../src/data/explorationData';
import { DETAILED_WORLD_REGIONS } from '../src/data/worldLocations';
import { GameSaveData, PlayerStats } from '../src/types/game';

let totalTests = 0;
let passedTests = 0;

function assert(condition: boolean, testName: string) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✅ [PASS] ${testName}`);
  } else {
    console.error(`  ❌ [FAIL] ${testName}`);
    throw new Error(`Assertion failed: ${testName}`);
  }
}

function createMockGameState(): GameSaveData {
  const hero: any = {
    id: 'player_hero',
    name: 'Valerius',
    raceId: 'human',
    classId: 'fighter',
    level: 3,
    hp: 45,
    maxHp: 45,
    mp: 20,
    maxMp: 20,
    atk: 14,
    def: 12,
    ac: 14,
    speed: 10,
    xp: 250,
    nextXp: 500,
    gold: 150,
    isDowned: false,
    guarding: false,
    statusEffects: [],
    skillPoints: 2,
    skills: [],
    equipment: {},
    formation: 'front',
    portrait: '⚔️',
    abilities: { str: 16, dex: 12, con: 14, int: 10, wis: 12, cha: 10 }
  };

  const initialWs = WorldStateEngine.createInitialWorldState();

  return {
    version: 3,
    timestamp: Date.now(),
    language: 'en',
    player: hero as PlayerStats,
    party: [
      {
        ...hero,
        id: 'morwenna',
        name: 'Morwenna',
        classId: 'warlock',
        raceId: 'human',
        relationship: 40,
        approvalRating: 40,
        currentMood: 'content',
        formationRow: 'back',
        aiMode: 'support'
      } as any
    ],
    waitingCompanions: [],
    inventory: [
      { ...GAME_ITEMS.health_potion, quantity: 3 },
      { ...GAME_ITEMS.purifying_salve, quantity: 2 },
      { ...GAME_ITEMS.phoenix_feather, quantity: 1 }
    ],
    quests: {},
    currentNodeId: 'village_hub',
    visitedNodes: ['village_hub'],
    consumedChoiceIds: [],
    storyFlags: {},
    reputation: { village: 20, guild: 15, outlaws: 0, cult: -30 },
    guildRank: 'bronze',
    unlockedLocations: ['eldermoor', 'aetherwood', 'guild_outpost'],
    unlockedCodexIds: ['codex_eldermoor'],
    campConversationIndex: 1,
    campaignSeed: 98765,
    worldState: initialWs
  };
}

async function runTests() {
  console.log('\n======================================================');
  console.log('🧪 CHRONICLES OF AETHERIA: PHASE 7 VERIFICATION SUITE');
  console.log('======================================================\n');

  // ------------------------------------------------------------------
  // PART 1: LIVING WORLD SIMULATION
  // ------------------------------------------------------------------
  console.log('--- PART 1: Living World Simulation & Dynamic Ecosystem ---');
  let state = createMockGameState();
  const ws = state.worldState!;

  assert(ws.villageStatus === 'threatened', 'Initial village status is threatened');
  assert(ws.corruptionLevel === 35, 'Initial corruption level is 35%');
  assert(ws.npcRoster.elder_oakhaven.status === 'alive', 'Elder Oakhaven is alive in village');
  assert(ws.npcRoster.tomas.status === 'missing', 'Tomas is initially missing in deep grove');

  // 1.1 Village status evolution
  state = StageEngine.applyStageOutcome({
    narrativeEn: 'Victory over corrupt beasts!',
    narrativeTh: 'ชัยชนะเหนืออสูรผลึก!',
    worldStateEffects: {
      villageStatus: 'saved',
      corruptionChange: -15,
      npcStatusUpdate: {
        npcId: 'tomas',
        status: 'rescued',
        locationEn: 'Eldermoor Hearthfire Tavern',
        locationTh: 'โรงเตี๊ยมฮาร์ธไฟร์ เอลเดอร์มัวร์',
        opinionEn: 'Eternally grateful for rescue.',
        opinionTh: 'ซาบซึ้งในบุญคุณที่ช่วยชีวิต'
      }
    }
  }, state, 'en').updatedState;

  assert(state.worldState?.villageStatus === 'saved', 'Village status evolved to saved');
  assert(state.worldState?.corruptionLevel === 20, 'Corruption level reduced from 35 to 20');
  assert(state.worldState?.npcRoster.tomas.status === 'rescued', 'Tomas status transitioned to rescued');
  assert(state.worldState?.npcRoster.tomas.locationEn === 'Eldermoor Hearthfire Tavern', 'Tomas relocated to Tavern');

  // 1.2 Faction Politics & Diplomacy
  assert(Boolean(state.worldState?.factionDiplomacy?.adventurers_guild), 'Guild diplomacy record initialized');
  assert(state.worldState?.factionDiplomacy?.adventurers_guild.relation === 'friendly', 'Guild relation is friendly');

  // Escalate conflict with Syndicate
  state = WorldStateEngine.updateFactionDiplomacy(state, 'black_hollow', 'hostile', 30, 10);
  assert(state.worldState?.factionDiplomacy?.black_hollow.relation === 'hostile', 'Syndicate diplomacy shifted to hostile');
  assert((state.worldState?.factionDiplomacy?.black_hollow.tension || 0) >= 70, 'Syndicate tension elevated to >= 70');

  // 1.3 World Event Chains & Continental Pressure
  assert(Array.isArray(state.worldState?.worldEventChains), 'World Event Chains array present');
  const initialChain = state.worldState?.worldEventChains?.find(c => c.id === 'chain_cerulean_blight');
  assert(initialChain?.currentStepIndex === 0, 'Cerulean Blight starts at step 0');

  // Advance event chain
  state = WorldStateEngine.advanceWorldEventChain(state, 'chain_cerulean_blight');
  const advancedChain = state.worldState?.worldEventChains?.find(c => c.id === 'chain_cerulean_blight');
  assert(advancedChain?.currentStepIndex === 1, 'Cerulean Blight advanced to step 1');
  assert(advancedChain?.currentSeverity === 'high', 'Severity escalated to high');
  assert(typeof state.worldState?.worldPressure === 'number' && state.worldState.worldPressure > 0, 'World Pressure dynamically calculated');

  // 1.4 Area Danger Level calculation
  const aetherwoodDanger = WorldStateEngine.getAreaDanger('aetherwood', state.worldState!, state.reputation);
  assert(aetherwoodDanger.baseThreat === 2, 'Aetherwood base threat is 2');
  assert(aetherwoodDanger.effectiveThreat >= 3, 'Aetherwood effective threat scaled up due to high severity event');
  assert(aetherwoodDanger.enemyDamageMultiplier > 1.0, 'Enemy damage multiplier boosted by danger surge');

  // ------------------------------------------------------------------
  // PART 2: EXPLORATION, FOG OF WAR & DISCOVERY
  // ------------------------------------------------------------------
  console.log('\n--- PART 2: Exploration, Fog of War & Discovery ---');
  const exp = state.worldState?.explorationState!;
  assert(exp.fogOfWar.loc_eldermoor_square === 'explored', 'Eldermoor Square is initially explored');
  assert(exp.fogOfWar.loc_black_hollow_gate === 'hidden', 'Black Hollow Gate is shrouded in hidden fog');

  // 2.1 Reveal via rumor
  state = WorldStateEngine.revealRumorLocation(state, 'loc_black_hollow_gate');
  assert(state.worldState?.explorationState?.fogOfWar.loc_black_hollow_gate === 'rumored', 'Location transitioned from hidden to rumored');
  assert(state.worldState?.explorationState?.rumoredSubLocationIds.includes('loc_black_hollow_gate') === true, 'Added to rumored sub-locations');

  // 2.2 Full discovery of location
  const xpBefore = state.player.xp;
  state = WorldStateEngine.discoverSubLocation(state, 'loc_black_hollow_gate');
  assert(state.worldState?.explorationState?.fogOfWar.loc_black_hollow_gate === 'explored', 'Location transitioned from rumored to explored');
  assert(state.worldState?.explorationState?.discoveredSubLocationIds.includes('loc_black_hollow_gate') === true, 'Added to discovered sub-locations');
  assert(state.player.xp === xpBefore + 25, 'Player awarded +25 XP for discovery');
  assert(state.worldState?.explorationState?.regionExplorationPct.black_hollow! > 0, 'Region exploration percentage increased');

  // 2.3 Environmental POI inspection
  state = WorldStateEngine.inspectPOI(state, 'poi_ancient_altar_runes');
  assert(state.worldState?.explorationState?.inspectedPOIs.includes('poi_ancient_altar_runes') === true, 'POI inspection recorded');

  // ------------------------------------------------------------------
  // PART 3: SOCIAL, RUMORS & INVESTIGATION NOTEBOOK
  // ------------------------------------------------------------------
  console.log('\n--- PART 3: Social, Rumors & Investigation Notebook ---');

  // 3.1 Unlock gatherable rumor
  assert(Boolean(GATHERABLE_RUMORS.rumor_corrupted_spring), 'Catalog contains rumor_corrupted_spring');
  state = WorldStateEngine.unlockRumor(state, 'rumor_corrupted_spring');
  assert(state.worldState?.investigationJournal?.unlockedRumorIds.includes('rumor_corrupted_spring') === true, 'Rumor unlocked in notebook');
  assert(Boolean(state.worldState?.investigationJournal?.clues.clue_glowing_residue), 'Clue unlocked automatically from rumor');

  // 3.2 Discover physical clue
  state = WorldStateEngine.discoverClue(state, 'clue_cult_vial');
  assert(Boolean(state.worldState?.investigationJournal?.clues.clue_cult_vial), 'Physical clue registered in journal');
  const mysterySpring = state.worldState?.investigationJournal?.mysteries.mystery_corrupted_spring!;
  assert(mysterySpring.discoveredClueIds.includes('clue_cult_vial'), 'Clue associated with Mystery of the Poisoned Well');
  assert(mysterySpring.status === 'deduced', 'Mystery status ready for deduction');

  // 3.3 Execute deduction & verify consequences
  const repBefore = state.reputation.village || 0;
  const deductionResult = WorldStateEngine.deduceMystery(state, 'mystery_corrupted_spring', 'deduction_purify_spring');
  assert(deductionResult !== null, 'Deduction executed successfully');
  state = deductionResult!.updatedState;

  assert(state.worldState?.investigationJournal?.mysteries.mystery_corrupted_spring.status === 'resolved', 'Mystery status is now resolved');
  assert(state.worldState?.investigationJournal?.mysteries.mystery_corrupted_spring.chosenDeductionId === 'deduction_purify_spring', 'Chosen deduction preserved');
  assert(Boolean(state.storyFlags.wellspringPurified), 'Reward story flag wellspringPurified set');
  assert((state.reputation.village || 0) === repBefore + 20, 'Village reputation increased by 20');
  assert(state.worldState?.playerDecisions.some(d => d.id === 'decision_mystery_mystery_corrupted_spring') === true, 'Legacy decision stamped into world history');

  // ------------------------------------------------------------------
  // PART 4: SAVE/LOAD PERSISTENCE & SYSTEM INTEGRITY
  // ------------------------------------------------------------------
  console.log('\n--- PART 4: Save/Load Persistence & Critical Regression ---');

  // 4.1 Mock Save to LocalStorage / In-Memory
  const serialized = JSON.stringify(state);
  const rehydrated = SaveSystem.migrateSaveData(JSON.parse(serialized))!;

  assert(rehydrated.worldState?.villageStatus === 'prospering', 'Persisted villageStatus preserved through migration');
  assert(rehydrated.worldState?.explorationState?.fogOfWar.loc_black_hollow_gate === 'explored', 'Persisted Fog of War preserved');
  assert(rehydrated.worldState?.investigationJournal?.mysteries.mystery_corrupted_spring.status === 'resolved', 'Persisted mystery resolution preserved');
  assert(rehydrated.worldState?.factionDiplomacy?.black_hollow.relation === 'hostile', 'Persisted faction diplomacy preserved');
  assert(rehydrated.worldState?.worldEventChains?.find(c => c.id === 'chain_cerulean_blight')?.currentStepIndex === 1, 'Persisted event chain stage preserved');

  // 4.2 Critical Regression Check: Death loop prevention & essential items
  console.log('\n--- Regression Check: Death Loop & Essential Items ---');
  let healthyHero = { ...state.player, hp: 45, isDowned: false };
  let downedHero = { ...state.player, hp: 0, isDowned: true };

  // Verify potion cannot revive downed ally
  const testInv = [{ ...GAME_ITEMS.health_potion, quantity: 2 }];
  const potionUse = CombatEngine.executeUseItem(downedHero, 'health_potion', testInv, downedHero);
  assert(!potionUse.success, 'Standard health potion strictly cannot revive downed ally');
  assert(downedHero.isDowned === true, 'Target remains downed');
  assert(testInv[0].quantity === 2, 'Health potion was NOT consumed on invalid use');

  // Verify purifying salve cleanses all debuffs
  let afflictedHero = {
    ...healthyHero,
    statusEffects: [
      { type: 'poison' as const, duration: 3, power: 5 },
      { type: 'burning' as const, duration: 2, power: 4 },
      { type: 'cursed' as const, duration: 4, power: 2 }
    ]
  };
  const salveInv = [{ ...GAME_ITEMS.purifying_salve, quantity: 1 }];
  const salveUse = CombatEngine.executeUseItem(afflictedHero, 'purifying_salve', salveInv, afflictedHero);
  assert(Boolean(salveUse.success), 'Purifying salve successfully cleanses debuffs');
  assert(afflictedHero.statusEffects.length === 0, 'All 3 negative status effects removed');

  console.log('\n======================================================');
  console.log(`🎉 PHASE 7 VERIFICATION COMPLETE: ${passedTests}/${totalTests} CHECKS PASSED`);
  console.log('======================================================\n');
}

runTests().catch(err => {
  console.error('\n❌ TEST RUN FAILED:', err);
  process.exit(1);
});
