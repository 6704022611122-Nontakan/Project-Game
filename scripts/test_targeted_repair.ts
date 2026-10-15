/**
 * Chronicles of Aetheria — Targeted Repair & Integration Verification Suite
 * Verifies:
 * 1. BUG-COOP-01: Co-op skill cooldowns, resource costs, concurrency, reconnect, save/load
 * 2. BUG-STORY-01: Seamless legacy story <-> stage <-> dynamic DM <-> world state <-> companion memories
 * 3. BUG-UPDATE-01: Static content rehydration, schema versioning, backward compatibility without wiping
 * 4. UNIFIED-DM-CHOICE & ADAPTIVE-GAMEPLAY: Full pipeline check
 */

import {
  COOP_SYNERGY_CATALOG,
  findAvailableCoopCombos,
  canExecuteCoopCombo,
  applyCoopCooldown,
  tickCoopCooldowns
} from '../src/data/coopSynergies';
import { GameSaveData, PlayerStats, Companion, Quest } from '../src/types/game';
import { SaveSystem, CURRENT_SAVE_VERSION } from '../src/engine/saveSystem';
import { WorldStateEngine } from '../src/engine/worldStateEngine';
import { DynamicDMEngine } from '../src/engine/dynamicDMEngine';
import { DYNAMIC_WORLD_EVENTS } from '../src/data/dynamicEvents';
import { StageEngine } from '../src/engine/stageEngine';
import { ChoiceResolutionEngine } from '../src/engine/choiceResolutionEngine';
import { STORY_GRAPH } from '../src/data/storyGraph';
import { GAME_ITEMS } from '../src/data/items';
import { COMPANION_TEMPLATES } from '../src/data/companions';
import { COMPREHENSIVE_QUESTS } from '../src/data/quests';
import { STAGE_REGISTRY } from '../src/data/stages';
import { CompanionIntelligenceEngine } from '../src/engine/companionIntelligenceEngine';

let totalTests = 0;
let passedTests = 0;

function assert(condition: boolean, desc: string, detail?: string) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✅ [PASS] ${desc}`);
  } else {
    console.error(`  ❌ [FAIL] ${desc}${detail ? ' — ' + detail : ''}`);
    process.exitCode = 1;
  }
}

// Mock localStorage for node environment
const storage: Record<string, string> = {};
(global as any).localStorage = {
  getItem: (k: string) => storage[k] || null,
  setItem: (k: string, v: string) => { storage[k] = v; },
  removeItem: (k: string) => { delete storage[k]; },
  clear: () => { Object.keys(storage).forEach(k => delete storage[k]); }
};

function createBaseState(): GameSaveData {
  return {
    version: CURRENT_SAVE_VERSION,
    timestamp: Date.now(),
    language: 'th',
    campaignSeed: 12345678,
    currentNodeId: 'village_hub',
    visitedNodes: ['village_hub'],
    consumedChoiceIds: [],
    storyFlags: {},
    reputation: { village: 20, guild: 10, outlaws: 0, cult: -40 },
    guildRank: 'novice',
    unlockedLocations: ['eldermoor'],
    unlockedCodexIds: ['codex_aetheria'],
    campConversationIndex: 1,
    recentDynamicEventIds: [],
    waitingCompanions: [],
    coopCooldowns: {},
    player: {
      id: 'player_hero',
      name: 'Valen',
      raceId: 'human',
      classId: 'fighter',
      backgroundId: 'soldier',
      level: 2,
      xp: 150,
      nextXp: 300,
      gold: 100,
      hp: 40,
      maxHp: 40,
      mp: 15,
      maxMp: 15,
      atk: 10,
      def: 5,
      ac: 15,
      abilities: { str: 16, dex: 12, con: 14, int: 10, wis: 10, cha: 12 },
      statusEffects: [],
      guarding: false,
      isDowned: false,
      formation: 'front',
      portrait: 'warrior',
      skillPoints: 1,
      learnedSkillIds: ['heavy_strike'],
      equipment: {}
    },
    party: [
      {
        ...COMPANION_TEMPLATES.kael,
        level: 2,
        relationship: 25,
        approvalRating: 25,
        isRecruited: true
      }
    ],
    inventory: [
      { ...GAME_ITEMS['health_potion'], quantity: 2 }
    ],
    quests: { ...COMPREHENSIVE_QUESTS },
    worldState: WorldStateEngine.createInitialWorldState()
  };
}

async function runTestSuite() {
  console.log('\n======================================================');
  console.log('🧪 CHRONICLES OF AETHERIA: TARGETED REPAIR VERIFICATION');
  console.log('======================================================\n');

  // ==========================================
  // SECTION 1: BUG-COOP-01 (Co-op Skills Rate & Cooldown)
  // ==========================================
  console.log('--- 1. Testing BUG-COOP-01: Co-op Skill Rate & Cooldown System ---');

  // Combo discovery with empty cooldowns
  const combos = findAvailableCoopCombos(['fighter', 'wizard'], ['player_hero', 'kael'], {});
  const arcCleave = combos.find(c => c.id === 'coop_arcane_smash');
  assert(Boolean(arcCleave), 'Fighter + Wizard composition unlocks Arcane Cleave combo');
  assert(arcCleave?.isAvailable === true, 'Initially, Arcane Cleave is available (cd = 0)');
  assert(arcCleave?.cooldownTurns === 3, 'Catalog baseline specifies 3 cooldown turns');

  // Validation 1: First execution allowed
  let activeCds: Record<string, number> = {};
  let val1 = canExecuteCoopCombo('coop_arcane_smash', activeCds, 15);
  assert(val1.allowed, 'First execution of Co-op combo is allowed with sufficient MP');

  // Execution: Apply cooldown
  activeCds = applyCoopCooldown('coop_arcane_smash', activeCds);
  assert(activeCds['coop_arcane_smash'] === 3, 'Applying Co-op combo sets cooldown to 3 turns');

  // Validation 2: Immediate repeat execution BLOCKED
  let valImmediate = canExecuteCoopCombo('coop_arcane_smash', activeCds, 15);
  assert(!valImmediate.allowed, 'Immediate repeat execution is rejected');
  assert(Boolean(valImmediate.reasonEn?.includes('cooldown')), 'Rejection provides descriptive English cooldown notice');
  assert(Boolean(valImmediate.reasonTh?.includes('คูลดาวน์')), 'Rejection provides descriptive Thai cooldown notice');

  // Check findAvailableCoopCombos with active cooldowns
  const combosOnCd = findAvailableCoopCombos(['fighter', 'wizard'], ['player_hero', 'kael'], activeCds);
  const arcCleaveOnCd = combosOnCd.find(c => c.id === 'coop_arcane_smash');
  assert(arcCleaveOnCd?.isAvailable === false, 'findAvailableCoopCombos marks combo unavailable during cooldown');
  assert(arcCleaveOnCd?.currentCooldown === 3, 'findAvailableCoopCombos reports currentCooldown = 3');

  // Validation 3: Turn tick decrements properly
  activeCds = tickCoopCooldowns(activeCds);
  assert(activeCds['coop_arcane_smash'] === 2, 'After 1 round passes, cooldown decrements to 2');
  let valTurn2 = canExecuteCoopCombo('coop_arcane_smash', activeCds, 15);
  assert(!valTurn2.allowed, 'Execution in round 2 is still blocked');

  activeCds = tickCoopCooldowns(activeCds);
  assert(activeCds['coop_arcane_smash'] === 1, 'After 2 rounds pass, cooldown decrements to 1');
  let valTurn3 = canExecuteCoopCombo('coop_arcane_smash', activeCds, 15);
  assert(!valTurn3.allowed, 'Execution in round 3 is still blocked');

  activeCds = tickCoopCooldowns(activeCds);
  assert(!activeCds['coop_arcane_smash'], 'After 3 rounds pass, cooldown expires and is cleared');

  // Validation 4: Execution after cooldown expires allowed
  let valExpired = canExecuteCoopCombo('coop_arcane_smash', activeCds, 15);
  assert(valExpired.allowed, 'Execution is permitted once cooldown expires');

  // Validation 5: Resource Cost Check (Insufficient MP)
  let valNoMp = canExecuteCoopCombo('coop_arcane_smash', activeCds, 2); // apCost is 4
  assert(!valNoMp.allowed, 'Execution is rejected if player MP is lower than AP cost');
  assert(Boolean(valNoMp.reasonEn?.includes('Insufficient MP')), 'Rejection cites insufficient MP');

  // Validation 6: Save & Load persistence of Co-op cooldowns
  const stateWithCd = createBaseState();
  stateWithCd.coopCooldowns = { 'coop_arcane_smash': 2 };
  SaveSystem.saveGame(stateWithCd);
  const loadedStateWithCd = SaveSystem.loadGame()!;
  assert(
    loadedStateWithCd.coopCooldowns?.['coop_arcane_smash'] === 2,
    'Active Co-op cooldowns survive Save & Load cycle'
  );

  // ==========================================
  // SECTION 2: BUG-STORY-01 (Legacy Story & New Story Continuity)
  // ==========================================
  console.log('\n--- 2. Testing BUG-STORY-01: Legacy Story <-> Dynamic DM <-> Stage Continuity ---');

  const campaignState = createBaseState();

  // Step A: Player makes legacy decision at intro milestone
  const introNode = STORY_GRAPH['intro_arrival'];
  assert(Boolean(introNode), 'Legacy intro node exists');

  // Player chooses to heed warning and walk into village
  const initialVillRep = campaignState.reputation['village'];
  const legacyDecision = {
    id: 'legacy_intro_arrival_c_enter_village',
    titleEn: 'Enter Eldermoor Gates',
    titleTh: 'เข้าสู่หมู่บ้านเอลเดอร์มัวร์',
    choiceEn: 'Walk through wooden gates',
    choiceTh: 'เดินผ่านประตูไม้',
    consequenceEn: 'Entered village calmly.',
    consequenceTh: 'เข้าสู่หมู่บ้านอย่างระมัดระวัง'
  };

  const stateAfterLegacy = WorldStateEngine.recordLegacyDecision(campaignState, legacyDecision);
  assert(
    Boolean(stateAfterLegacy.worldState?.playerDecisions.some(d => d.id === legacyDecision.id)),
    'Legacy decision is permanently stamped in worldState.playerDecisions'
  );

  // Companion memory recorded from legacy choice reaction
  const comp = stateAfterLegacy.party[0];
  const compWithMemory = CompanionIntelligenceEngine.recordMemory(comp, {
    type: 'quest_outcome',
    titleEn: 'Cautious Entry',
    titleTh: 'การเข้าสู่หมู่บ้านอย่างระวัง',
    descriptionEn: 'Kaelen approved of your cautious approach.',
    descriptionTh: 'เคเลนเห็นชอบกับท่าทีที่รอบคอบของคุณ',
    approvalDelta: 5
  });
  stateAfterLegacy.party[0] = compWithMemory;
  assert(
    Boolean(stateAfterLegacy.party[0]?.memories?.length && stateAfterLegacy.party[0].memories.length > 0),
    'Companion records persistent memory from narrative decision'
  );

  // Step B: Transition from legacy story node to Stage
  const squareStage = StageEngine.getStage('stage_eldermoor_square')!;
  stateAfterLegacy.activeStageId = squareStage.id;
  stateAfterLegacy.gameMode = 'stage';
  stateAfterLegacy.currentNodeId = squareStage.id;
  stateAfterLegacy.visitedNodes.push(squareStage.id);

  // Step C: Build Dynamic DM context from campaign state
  const dmContext = DynamicDMEngine.buildContextFromGameState(stateAfterLegacy, 1);
  assert(dmContext.activeStageId === squareStage.id, 'Dynamic DM context accurately tracks activeStageId');
  assert(dmContext.reputation['village'] === initialVillRep, 'Dynamic DM context maintains legacy faction reputation');
  assert(Boolean(dmContext.worldState?.playerDecisions && dmContext.worldState.playerDecisions.length > 0), 'Dynamic DM context sees legacy narrative decisions');
  assert(Boolean(dmContext.party[0]?.memories?.length && dmContext.party[0].memories.length > 0), 'Dynamic DM context sees companion memories from legacy decisions');

  // Step D: Execute Stage Choice with ChoiceResolutionEngine
  const choiceLockAcquired = ChoiceResolutionEngine.acquireLock(squareStage.id, squareStage.availableChoices[0].id);
  assert(choiceLockAcquired, 'ChoiceResolutionEngine acquires atomic lock for stage choice');

  const stageResolution = StageEngine.applyStageOutcome(
    squareStage.availableChoices[0].successOutcome,
    stateAfterLegacy,
    'th'
  );
  ChoiceResolutionEngine.completeResolution(squareStage.id, squareStage.availableChoices[0].id);

  assert(Boolean(stageResolution.updatedState), 'Stage outcome resolves and mutates state');

  // Step E: Save and Load full campaign and verify no loss of legacy or new progression
  SaveSystem.saveGame(stageResolution.updatedState);
  const reloadedCampaign = SaveSystem.loadGame()!;

  assert(
    Boolean(reloadedCampaign.worldState?.playerDecisions.some(d => d.id === legacyDecision.id)),
    'Legacy narrative decisions survive save/load after stage play'
  );
  assert(
    Boolean(reloadedCampaign.party?.[0]?.memories?.some(m => m.titleEn === 'Cautious Entry')),
    'Companion memories from legacy story survive save/load after stage play'
  );
  assert(
    reloadedCampaign.visitedNodes.includes('stage_eldermoor_square'),
    'Visited stages survive save/load without losing story history'
  );

  // ==========================================
  // SECTION 3: BUG-UPDATE-01 (Content Registry & Save Migration)
  // ==========================================
  console.log('\n--- 3. Testing BUG-UPDATE-01: Update Reflection & Safe Migration ---');

  // Create an old v1 save representation with stale item and companion definitions
  const legacyV1Save: any = {
    version: 1,
    timestamp: Date.now() - 10000000,
    language: 'en',
    currentNodeId: 'village_hub',
    player: {
      name: 'OldHero',
      level: 1,
      hp: 30,
      maxHp: 30,
      gold: 50,
      equippedWeapon: {
        id: 'iron_sword',
        nameFallbackEn: 'Stale Iron Blade', // Outdated text
        atkBonus: 1 // Old outdated stat
      },
      equipment: {
        weapon: {
          id: 'iron_sword',
          nameFallbackEn: 'Stale Iron Blade'
        }
      }
    },
    inventory: [
      { id: 'health_potion', quantity: 5, nameFallbackEn: 'Old Potion' } // Stale description
    ],
    party: [
      {
        id: 'kael',
        name: 'Kael', // Old name
        level: 3, // Player earned level 3
        relationship: 45 // Player earned relationship 45
      }
    ],
    worldState: {
      villageStatus: 'threatened',
      corruptionLevel: 35,
      npcRoster: {
        // Missing newly added NPCs!
        elder_oakhaven: {
          id: 'elder_oakhaven',
          nameEn: 'Old Oakhaven',
          status: 'alive'
        }
      }
    }
  };

  storage['chronicles_of_aetheria_save_v1'] = JSON.stringify(legacyV1Save);

  const migratedSave = SaveSystem.loadGame()!;
  assert(Boolean(migratedSave), 'Legacy v1 save loads successfully without error');
  assert(migratedSave.version === CURRENT_SAVE_VERSION, `Migrated save upgraded to version ${CURRENT_SAVE_VERSION}`);

  // Check 1: Static Item definitions updated from GAME_ITEMS
  const swordDef = GAME_ITEMS['iron_sword'];
  assert(
    migratedSave.player.equippedWeapon?.atkBonus === swordDef.atkBonus,
    'Equipped weapon stat rehydrated with authoritative GAME_ITEMS definition'
  );
  assert(
    migratedSave.inventory[0].nameFallbackEn === GAME_ITEMS['health_potion'].nameFallbackEn,
    'Inventory item definition refreshed from GAME_ITEMS'
  );
  // Check 1b: Player progress preserved
  assert(migratedSave.inventory[0].quantity === 5, 'Player item quantity (5) preserved');

  // Check 2: Companions updated with template while preserving progression
  const rehydratedComp = migratedSave.party[0];
  assert(rehydratedComp.level === 3, 'Player-earned companion level (3) preserved');
  assert(rehydratedComp.relationship === 45, 'Player-earned companion relationship (45) preserved');
  assert(rehydratedComp.portrait === COMPANION_TEMPLATES['kael'].portrait, 'Companion portrait rehydrated from template');
  assert(rehydratedComp.personalityEn === COMPANION_TEMPLATES['kael'].personalityEn, 'Companion personality rehydrated from template');

  // Check 3: WorldState rehydrated with newly added NPCs
  assert(
    Boolean(migratedSave.worldState?.npcRoster['mira_herbalist']),
    'Newly registered NPC (mira_herbalist) automatically injected into old save'
  );
  assert(
    Boolean(migratedSave.worldState?.npcRoster['whispering_baron']),
    'Newly registered NPC (whispering_baron) automatically injected into old save'
  );
  assert(
    migratedSave.worldState?.villageStatus === 'threatened',
    'Player world progression (villageStatus: threatened) preserved'
  );

  // Check 4: Obsolete node fallback
  const obsoleteNodeSave = {
    ...migratedSave,
    currentNodeId: 'non_existent_old_node'
  };
  storage['chronicles_of_aetheria_save_v1'] = JSON.stringify(obsoleteNodeSave);
  const loadedWithObsoleteNode = SaveSystem.loadGame()!;
  assert(
    loadedWithObsoleteNode.currentNodeId === 'village_hub',
    'Obsolete currentNodeId safely falls back to village_hub without crashing'
  );

  // ==========================================
  // SECTION 4: UNIFIED-DM-CHOICE & ADAPTIVE GAMEPLAY
  // ==========================================
  console.log('\n--- 4. Testing UNIFIED-DM-CHOICE & ADAPTIVE-GAMEPLAY ---');

  // Verify Party Health distress adapter
  const distressState = createBaseState();
  distressState.player.hp = 5; // 5 / 40 = 12.5% HP (low health)
  distressState.party[0].hp = 4; // Battered party
  const distressContext = DynamicDMEngine.buildContextFromGameState(distressState, 1);
  const distressBreakdowns = DynamicDMEngine.calculateEventWeights(DYNAMIC_WORLD_EVENTS, distressContext);

  const reliefEvent = distressBreakdowns.find(b => b.eventId === 'event_frontier_farmer_rescue' || b.eventId === 'event_wandering_legendary_merchant');
  const ambushEvent = distressBreakdowns.find(b => b.eventId === 'event_ambush_collapsed_bridge');

  const ambushHealthMod = ambushEvent?.modifiers.find(m => m.source === 'health');
  assert(
    ambushHealthMod?.factor !== undefined && ambushHealthMod.factor < 1.0,
    'Low party health heavily suppresses hostile ambush encounters (factor < 1.0)'
  );

  // Verify Role Composition (Lacking Healer modifier)
  const noHealerMod = reliefEvent?.modifiers.find(m => m.source === 'party_role');
  assert(Boolean(noHealerMod), 'Party lacking dedicated healer triggers party_role adaptive consideration');

  // Anti-Repetition Exclusion
  const stateWithRecent = createBaseState();
  stateWithRecent.recentDynamicEventIds = ['event_frontier_farmer_rescue'];
  const recentContext = DynamicDMEngine.buildContextFromGameState(stateWithRecent, 2);
  const recentBreakdowns = DynamicDMEngine.calculateEventWeights(DYNAMIC_WORLD_EVENTS, recentContext);
  const excludedEvent = recentBreakdowns.find(b => b.eventId === 'event_frontier_farmer_rescue');
  assert(
    excludedEvent?.finalWeight === 0 && !excludedEvent?.eligible,
    'Immediate prior dynamic event is strictly excluded by Anti-Repetition cooldown (weight = 0)'
  );

  // Ensure Existing Combat Engine is used
  const stageCombat = squareStage.availableChoices.find(c => (c.successOutcome as any).combatConfig);
  if (stageCombat && (stageCombat.successOutcome as any).combatConfig) {
    const config = (stageCombat.successOutcome as any).combatConfig;
    assert(Boolean(config.enemyId), 'Stage and DM combat events specify standard enemy IDs from ENEMY_TEMPLATES');
  }

  console.log('\n======================================================');
  console.log(`🎉 TEST SUMMARY: ${passedTests}/${totalTests} PASSED (${Math.round((passedTests/totalTests)*100)}%)`);
  console.log('======================================================\n');
}

runTestSuite().catch(err => {
  console.error('Test suite failed:', err);
  process.exit(1);
});
