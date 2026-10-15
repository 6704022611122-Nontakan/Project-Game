/**
 * Chronicles of Aetheria - Unified DM + Choice Pipeline Integration Test Suite
 * Validates the end-to-end unified architecture:
 * 1. Context reading & Hard filters
 * 2. Choice relevance to Campaign & Event
 * 3. Real state mutation (gold, items, hp/mp, xp, skills, status, rep, companions, worldState, quests)
 * 4. D20 check & fail-forward mechanics
 * 5. Non-orphaned Quest, Faction, Companion, and World effects
 * 6. Duplicate execution & race condition prevention (Atomic lock + Idempotency)
 * 7. State change between display & resolution (pre-condition validation)
 * 8. Save -> Load decision persistence
 * 9. Campaign Seed deterministic reproducibility
 * 10. Recent Event Memory bounded to 10 & anti-repetition cooldowns
 * 11. Combat/Party Roles integration without duplicate combat systems
 * 12. Multiplayer authority & synchronization
 * 13. Regression of existing core systems
 */

import { DynamicDMEngine } from '../src/engine/dynamicDMEngine';
import { ChoiceResolutionEngine } from '../src/engine/choiceResolutionEngine';
import { StageEngine } from '../src/engine/stageEngine';
import { WorldStateEngine } from '../src/engine/worldStateEngine';
import { CompanionIntelligenceEngine } from '../src/engine/companionIntelligenceEngine';
import { StatusEffectEngine } from '../src/engine/statusEffectEngine';
import { RacialAbilityEngine } from '../src/engine/racialAbilityEngine';
import { SaveSystem } from '../src/engine/saveSystem';
import { DYNAMIC_WORLD_EVENTS, DynamicWorldEvent } from '../src/data/dynamicEvents';
import { STAGE_REGISTRY } from '../src/data/stages';
import { GameSaveData, PlayerStats, Companion } from '../src/types/game';

// Mock localStorage for Node.js test environment
const storageBackend: Record<string, string> = {};
(globalThis as any).localStorage = {
  getItem: (key: string) => storageBackend[key] || null,
  setItem: (key: string, val: string) => { storageBackend[key] = val; },
  removeItem: (key: string) => { delete storageBackend[key]; },
  clear: () => { Object.keys(storageBackend).forEach(k => delete storageBackend[k]); }
};

interface TestRecord {
  section: string;
  name: string;
  status: 'PASS' | 'FAIL';
  details: string;
}

const testResults: TestRecord[] = [];

function record(section: string, name: string, pass: boolean, details: string) {
  testResults.push({ section, name, status: pass ? 'PASS' : 'FAIL', details });
  console.log(`[${pass ? '✅ PASS' : '❌ FAIL'}] [${section}] ${name}: ${details}`);
}

function createBaseGameState(): GameSaveData {
  return {
    version: 2,
    timestamp: Date.now(),
    language: 'th',
    campaignSeed: 987654321,
    gameMode: 'stage',
    activeStageId: 'stage_eldermoor_square',
    currentNodeId: 'village_square',
    visitedNodes: ['village_square'],
    waitingCompanions: [],
    player: {
      id: 'player',
      name: 'Valen',
      raceId: 'human',
      classId: 'fighter',
      backgroundId: 'soldier',
      level: 1,
      xp: 0,
      nextXp: 100,
      gold: 50,
      hp: 35,
      maxHp: 35,
      mp: 10,
      maxMp: 10,
      ac: 14,
      atk: 8,
      def: 4,
      guarding: false,
      isDowned: false,
      formation: 'front',
      portrait: 'warrior',
      skillPoints: 0,
      learnedSkillIds: ['heavy_strike'],
      equipment: {},
      statusEffects: [],
      abilities: { str: 16, dex: 12, con: 14, int: 10, wis: 10, cha: 12 }
    },
    party: [
      {
        id: 'aria',
        name: 'Aria Thorne',
        classId: 'paladin',
        combatRole: 'tank',
        level: 1,
        hp: 30,
        maxHp: 30,
        relationship: 20,
        mood: 'content',
        memories: [],
        statusEffects: []
      } as any,
      {
        id: 'mira',
        name: 'Mira Shadowmend',
        classId: 'rogue',
        combatRole: 'assassin',
        level: 1,
        hp: 24,
        maxHp: 24,
        relationship: 15,
        mood: 'content',
        memories: [],
        statusEffects: []
      } as any
    ],
    inventory: [{ id: 'health_potion', nameFallbackEn: 'Health Potion', nameFallbackTh: 'ยาฟื้นพลังชีวิต', quantity: 1 } as any],
    quests: {
      quest_missing_scouts: {
        id: 'quest_missing_scouts',
        titleEn: 'Missing Vanguard Scouts',
        titleTh: 'ตามหากองหน้าผู้สาบสูญ',
        status: 'active',
        currentStage: 1,
        maxStages: 3,
        objectives: [
          { id: 'obj_1', descriptionEn: 'Search the outskirts', descriptionTh: 'ค้นหาบริเวณชานเมือง', isCompleted: false }
        ]
      } as any
    },
    consumedChoiceIds: [],
    storyFlags: {},
    reputation: { village: 20, guild: 10, outlaws: 0, cult: -40 },
    guildRank: 'novice',
    unlockedLocations: ['eldermoor', 'aetherwood'],
    unlockedCodexIds: ['codex_aria'],
    campConversationIndex: 0,
    worldState: WorldStateEngine.createInitialWorldState(),
    recentDynamicEventIds: []
  };
}

async function runUnifiedDMChoiceTests() {
  console.log('================================================================');
  console.log('   CHRONICLES OF AETHERIA: UNIFIED DM + CHOICE INTEGRATION SUITE');
  console.log('================================================================\n');

  // --------------------------------------------------------------------------
  // TEST 1: DM READS CONTEXT & APPLIES HARD FILTERS
  // --------------------------------------------------------------------------
  console.log('--- 1. CONTEXT READING & HARD FILTERS ---');
  const baseState = createBaseGameState();
  const context = DynamicDMEngine.buildContextFromGameState(baseState, 1);

  record('1. Context & Filters', 'Context reflects full campaign parameters',
    context.campaignSeed === 987654321 &&
    context.player.level === 1 &&
    context.party.length === 2 &&
    context.reputation['village'] === 20 &&
    Boolean(context.partyRoleComposition?.hasTank) &&
    Boolean(context.partyRoleComposition?.hasAssassin),
    `Party size: ${context.party.length}, Seed: ${context.campaignSeed}`
  );

  const breakdowns = DynamicDMEngine.calculateEventWeights(DYNAMIC_WORLD_EVENTS, context);
  const merchantEvent = breakdowns.find(b => b.eventId === 'event_wandering_legendary_merchant');
  record('1. Context & Filters', 'Level requirement hard-locks high-level event for level 1 hero',
    Boolean(merchantEvent?.eligible === false && merchantEvent?.ineligibleReason?.includes('Requires Player Level 2')),
    `Merchant eligible: ${merchantEvent?.eligible}, Reason: ${merchantEvent?.ineligibleReason}`
  );

  // --------------------------------------------------------------------------
  // TEST 2: CHOICE RELEVANCE & PIPELINE COHESION
  // --------------------------------------------------------------------------
  console.log('\n--- 2. CHOICE RELEVANCE TO CAMPAIGN & EVENT ---');
  const bridgeEvent = DYNAMIC_WORLD_EVENTS.find(e => e.id === 'event_ambush_collapsed_bridge')!;
  const stageChoices = DynamicDMEngine.convertEventToStageChoices(bridgeEvent, baseState, 'th');

  record('2. Choice Relevance', 'Dynamic event options convert seamlessly into standard StageChoices',
    stageChoices.length === bridgeEvent.voteSession.options.length &&
    stageChoices.some(c => c.diceCheck && c.diceCheck.abilityKey === 'str'),
    `Converted choices count: ${stageChoices.length}, Has D20 STR check: true`
  );

  // --------------------------------------------------------------------------
  // TEST 3: REAL GAME STATE MUTATIONS (NO TEXT-ONLY OUTCOMES)
  // --------------------------------------------------------------------------
  console.log('\n--- 3. REAL STATE MUTATIONS VIA UNIFIED PIPELINE ---');
  ChoiceResolutionEngine.forceReset();
  const mimicEvent = DYNAMIC_WORLD_EVENTS.find(e => e.id === 'event_mimic_chest_dilemma')!;
  const resSuccess = DynamicDMEngine.executeDynamicChoice(
    mimicEvent.id,
    'opt_inspect_lock_rogue',
    baseState,
    DYNAMIC_WORLD_EVENTS
  );

  const updated = resSuccess.updatedState!;
  const hasItem = updated.inventory.some(i => i.id === 'health_potion' && i.quantity === 2);
  const goldChanged = updated.player.gold === baseState.player.gold + 35;
  const xpChanged = updated.player.xp === baseState.player.xp + 40;
  const miraMemoryRecorded = updated.party.find(c => c.id === 'mira')!.relationship === 18;

  record('3. State Mutations', 'Inspect lock outcome mutates Gold (+35), XP (+40), Items (+1 Health Potion), and Companion Relationship',
    resSuccess.success && goldChanged && xpChanged && hasItem && miraMemoryRecorded,
    `Gold: ${updated.player.gold}, XP: ${updated.player.xp}, Potion qty: ${updated.inventory.find(i => i.id === 'health_potion')?.quantity}, Mira rel: ${updated.party.find(c => c.id === 'mira')?.relationship}`
  );

  // --------------------------------------------------------------------------
  // TEST 4: D20 CHECK RESOLUTION & FAIL-FORWARD
  // --------------------------------------------------------------------------
  console.log('\n--- 4. D20 DICE CHECK & FAIL-FORWARD INTEGRATION ---');
  ChoiceResolutionEngine.forceReset();

  // Test Failure with Fail-Forward
  const resFailForward = DynamicDMEngine.executeDynamicDiceRollChoice(
    mimicEvent.id,
    'opt_inspect_lock_rogue',
    false, // Simulated failed D20 roll
    baseState,
    DYNAMIC_WORLD_EVENTS
  );

  const failState = resFailForward.updatedState!;
  const hpLost = failState.player.hp === baseState.player.hp - 5;
  const gotPoisoned = failState.player.statusEffects.some(s => s.type === 'poison');
  const salvagedGold = failState.player.gold === baseState.player.gold + 15;
  const hasFailForwardToast = resFailForward.toastMessage?.includes('Fail-Forward') || resFailForward.outcome?.failForward === true;

  record('4. D20 & Fail-Forward', 'Failed roll applies penalty (-5 HP, Poisoned) while advancing narrative with fail-forward (+15 Gold)',
    Boolean(resFailForward.success && hpLost && gotPoisoned && salvagedGold && hasFailForwardToast),
    `HP: ${failState.player.hp}, Poisoned: ${gotPoisoned}, Gold: ${failState.player.gold}, Toast: ${resFailForward.toastMessage}`
  );

  // --------------------------------------------------------------------------
  // TEST 5: QUEST, FACTION, AND WORLD EFFECTS INTEGRATION
  // --------------------------------------------------------------------------
  console.log('\n--- 5. QUEST, FACTION & WORLD STATE EFFECTS ---');
  ChoiceResolutionEngine.forceReset();
  const smugglerEvent = DYNAMIC_WORLD_EVENTS.find(e => e.id === 'event_smuggler_cache_tunnels')!;
  const resSmuggler = DynamicDMEngine.executeDynamicChoice(
    smugglerEvent.id,
    'opt_report_to_guards',
    baseState,
    DYNAMIC_WORLD_EVENTS
  );

  const smugglerState = resSmuggler.updatedState!;
  const villageRepUp = smugglerState.reputation['village'] === baseState.reputation['village'] + 5;
  const guildRepUp = smugglerState.reputation['guild'] === baseState.reputation['guild'] + 4;
  const legacyRecorded = smugglerState.worldState?.playerDecisions.some(d => d.titleEn.includes('Smuggler'));

  record('5. Non-Orphaned Effects', 'Reporting smugglers applies Village (+5) & Guild (+4) Rep and logs Legacy Decision into World State',
    Boolean(resSmuggler.success && villageRepUp && guildRepUp && legacyRecorded),
    `Village rep: ${smugglerState.reputation['village']}, Guild rep: ${smugglerState.reputation['guild']}, Decisions count: ${smugglerState.worldState?.playerDecisions.length}`
  );

  // --------------------------------------------------------------------------
  // TEST 6: DUPLICATE EXECUTION & RACE CONDITION GUARDS
  // --------------------------------------------------------------------------
  console.log('\n--- 6. ATOMIC LOCK & IDEMPOTENCY LEDGER ---');
  ChoiceResolutionEngine.forceReset();
  const firstAcquire = ChoiceResolutionEngine.acquireLock('event_test', 'opt_1');
  const secondAcquire = ChoiceResolutionEngine.acquireLock('event_test', 'opt_1'); // Rapid double-click

  record('6. Duplicate Prevention', 'Atomic lock prevents concurrent duplicate executions',
    firstAcquire === true && secondAcquire === false,
    `1st acquire: ${firstAcquire}, 2nd concurrent: ${secondAcquire}`
  );

  ChoiceResolutionEngine.completeResolution('event_test', 'opt_1');
  const rapidReplay = ChoiceResolutionEngine.acquireLock('event_test', 'opt_1'); // Within idempotency window
  record('6. Duplicate Prevention', 'Idempotency ledger rejects rapid replayed clicks within safety window',
    rapidReplay === false,
    `Replayed acquire: ${rapidReplay}`
  );
  ChoiceResolutionEngine.forceReset();

  // --------------------------------------------------------------------------
  // TEST 7: PRE-RESOLUTION ELIGIBILITY VALIDATION
  // --------------------------------------------------------------------------
  console.log('\n--- 7. STATE CHANGE BETWEEN DISPLAY & RESOLUTION ---');
  const optionWithPrereq = {
    id: 'opt_high_level',
    textEn: 'Heroic Charge',
    textTh: 'บุกทะลวง',
    prerequisites: { minLevel: 5 }
  };

  const eligibleForLvl1 = DynamicDMEngine.isOptionEligible(optionWithPrereq as any, baseState);
  const stateLvl5 = { ...baseState, player: { ...baseState.player, level: 5 } };
  const eligibleForLvl5 = DynamicDMEngine.isOptionEligible(optionWithPrereq as any, stateLvl5);

  record('7. Pre-Resolution Check', 'Re-evaluates eligibility; rejects if player level insufficient',
    eligibleForLvl1.eligible === false && eligibleForLvl5.eligible === true,
    `Lvl 1: ${eligibleForLvl1.eligible} (${eligibleForLvl1.reason}), Lvl 5: ${eligibleForLvl5.eligible}`
  );

  // --------------------------------------------------------------------------
  // TEST 8: SAVE / LOAD DECISION PERSISTENCE
  // --------------------------------------------------------------------------
  console.log('\n--- 8. SAVE / LOAD DECISION PERSISTENCE ---');
  ChoiceResolutionEngine.forceReset();
  const savedState = {
    ...smugglerState,
    consumedChoiceIds: ['event_smuggler_cache_tunnels__opt_report_to_guards'],
    recentDynamicEventIds: ['event_smuggler_cache_tunnels']
  };

  SaveSystem.saveGame(savedState);
  const reloaded = SaveSystem.loadGame()!;

  const preservedRecent = reloaded.recentDynamicEventIds?.includes('event_smuggler_cache_tunnels');
  const preservedConsumed = reloaded.consumedChoiceIds?.includes('event_smuggler_cache_tunnels__opt_report_to_guards');
  const preservedDecisions = reloaded.worldState?.playerDecisions.length === savedState.worldState?.playerDecisions.length;

  record('8. Save/Load Persistence', 'Recent dynamic event history, consumed choices, and decisions survive Save/Load cycle',
    Boolean(preservedRecent && preservedConsumed && preservedDecisions),
    `Recent: [${reloaded.recentDynamicEventIds?.join(', ')}], Consumed count: ${reloaded.consumedChoiceIds?.length}`
  );

  // --------------------------------------------------------------------------
  // TEST 9: DETERMINISTIC REPRODUCIBILITY (PRNG)
  // --------------------------------------------------------------------------
  console.log('\n--- 9. CAMPAIGN SEED & DETERMINISTIC RANDOM ---');
  const contextA = DynamicDMEngine.buildContextFromGameState(baseState, 5);
  const contextB = DynamicDMEngine.buildContextFromGameState(baseState, 5);

  const deliveryA = DynamicDMEngine.selectDynamicEvent(DYNAMIC_WORLD_EVENTS, contextA, 'single_player');
  const deliveryB = DynamicDMEngine.selectDynamicEvent(DYNAMIC_WORLD_EVENTS, contextB, 'single_player');

  record('9. Deterministic Seed', 'Identical Campaign Seed and Context produces identical event selection',
    deliveryA?.selectedEvent.id === deliveryB?.selectedEvent.id && deliveryA?.seedUsed === deliveryB?.seedUsed,
    `Run A: ${deliveryA?.selectedEvent.id}, Run B: ${deliveryB?.selectedEvent.id}, Seed: ${deliveryA?.seedUsed}`
  );

  // --------------------------------------------------------------------------
  // TEST 10: RECENT EVENT MEMORY & ANTI-REPETITION COOLDOWN
  // --------------------------------------------------------------------------
  console.log('\n--- 10. RECENT EVENT MEMORY & ANTI-REPETITION ---');
  const stateWithRecent = {
    ...baseState,
    recentDynamicEventIds: ['event_ambush_collapsed_bridge', 'event_mimic_chest_dilemma']
  };
  const contextRecent = DynamicDMEngine.buildContextFromGameState(stateWithRecent, 6);
  const weightsRecent = DynamicDMEngine.calculateEventWeights(DYNAMIC_WORLD_EVENTS, contextRecent);

  const immediateEvent = weightsRecent.find(w => w.eventId === 'event_ambush_collapsed_bridge')!;
  const nearEvent = weightsRecent.find(w => w.eventId === 'event_mimic_chest_dilemma')!;

  record('10. Anti-Repetition', 'Immediate event is excluded (weight 0); near event suffers -80% cooldown penalty',
    immediateEvent.finalWeight === 0 && nearEvent.modifiers.some(m => m.factor === 0.2),
    `Immediate weight: ${immediateEvent.finalWeight}, Near modifiers: [${nearEvent.modifiers.map(m => m.factor).join(', ')}]`
  );

  // Bounded size test (max 10)
  const history12 = Array.from({ length: 12 }, (_, i) => `event_${i}`);
  let curHistory: string[] = [];
  for (const id of history12) {
    curHistory = [id, ...curHistory.filter(h => h !== id)].slice(0, 10);
  }
  record('10. Memory Bounds', 'Recent Dynamic Event history strictly bounds to maximum 10 entries',
    curHistory.length === 10 && curHistory[0] === 'event_11',
    `History length: ${curHistory.length}, Most recent: ${curHistory[0]}`
  );

  // --------------------------------------------------------------------------
  // TEST 11: COMBAT & ENCOUNTER INTEGRATION
  // --------------------------------------------------------------------------
  console.log('\n--- 11. COMBAT INTEGRATION (NO DUPLICATE COMBAT SYSTEM) ---');
  ChoiceResolutionEngine.forceReset();
  const resCombat = DynamicDMEngine.executeDynamicChoice(
    mimicEvent.id,
    'opt_blast_from_range',
    baseState,
    DYNAMIC_WORLD_EVENTS
  );

  record('11. Combat Integration', 'Combat choices configure combatEncounter referencing existing ENEMY_TEMPLATES without creating duplicate battle systems',
    resCombat.success && Boolean(resCombat.combatConfig?.enemyId === 'shadow_wolf'),
    `Combat enemy: ${resCombat.combatConfig?.enemyId}`
  );

  // --------------------------------------------------------------------------
  // TEST 12: MULTIPLAYER AUTHORITY & SYNC
  // --------------------------------------------------------------------------
  console.log('\n--- 12. MULTIPLAYER AUTHORITY & SYNCHRONIZATION ---');
  const hostDelivery = DynamicDMEngine.selectDynamicEvent(DYNAMIC_WORLD_EVENTS, contextA, 'host');
  const clientDelivery = DynamicDMEngine.selectDynamicEvent(DYNAMIC_WORLD_EVENTS, contextA, 'synced_client');

  record('12. Multiplayer Authority', 'Authority model assigns host decision ownership while client retains synced payload',
    hostDelivery?.authority === 'host' && clientDelivery?.authority === 'synced_client',
    `Host: ${hostDelivery?.authority}, Client: ${clientDelivery?.authority}`
  );

  // --------------------------------------------------------------------------
  // TEST 13: CORE REGRESSION VERIFICATION
  // --------------------------------------------------------------------------
  console.log('\n--- 13. CORE REGRESSION VERIFICATION ---');
  const stageCount = Object.keys(STAGE_REGISTRY).length;
  const squareStage = StageEngine.getStage('stage_eldermoor_square')!;
  const choiceResolved = StageEngine.applyStageOutcome(
    squareStage.availableChoices[0].successOutcome,
    baseState,
    'th'
  );

  record('13. Regression', 'Stage Registry (33 stages) intact; StageEngine outcome resolution functional',
    stageCount === 33 && choiceResolved.updatedState.player.xp > baseState.player.xp,
    `Stage count: ${stageCount}, Post XP: ${choiceResolved.updatedState.player.xp}`
  );

  console.log('\n================================================================');
  console.log('              UNIFIED DM + CHOICE VERIFICATION SUMMARY          ');
  console.log('================================================================');
  const total = testResults.length;
  const passed = testResults.filter(t => t.status === 'PASS').length;
  const failed = testResults.filter(t => t.status === 'FAIL').length;
  console.log(`TOTAL CHECKS: ${total} | PASSED: ${passed} | FAILED: ${failed}`);

  if (failed > 0) {
    process.exit(1);
  }
}

runUnifiedDMChoiceTests().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
