/**
 * Chronicles of Aetheria - Phase 6: Dynamic DM Verification Suite
 * Validates deterministic PRNG, context-aware event selection, event weighting,
 * adaptive encounter scaling, anti-repetition cooldowns, recent event memory,
 * choice pipeline integration, and multiplayer authority.
 */

import { DynamicDMEngine } from '../src/engine/dynamicDMEngine';
import { DYNAMIC_WORLD_EVENTS, DynamicWorldEvent } from '../src/data/dynamicEvents';
import { DynamicDMContext, DynamicEventRecord } from '../src/types/dynamicDM';
import { ChoiceResolutionEngine } from '../src/engine/choiceResolutionEngine';
import { StatusEffectEngine } from '../src/engine/statusEffectEngine';
import { SaveSystem } from '../src/engine/saveSystem';
import { WorldStateEngine } from '../src/engine/worldStateEngine';
import { COMPANION_TEMPLATES } from '../src/data/companions';
import { GameSaveData, PlayerStats, Companion } from '../src/types/game';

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

function createMockHero(overrides: Partial<PlayerStats> = {}): PlayerStats {
  return {
    id: 'hero_test',
    name: 'Valerius',
    raceId: 'human',
    classId: 'fighter',
    level: 3,
    hp: 35,
    maxHp: 35,
    mp: 15,
    maxMp: 15,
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

// Mock localStorage for Node.js test environment
const storageBackend: Record<string, string> = {};
(globalThis as any).localStorage = {
  getItem: (key: string) => storageBackend[key] || null,
  setItem: (key: string, val: string) => { storageBackend[key] = val; },
  removeItem: (key: string) => { delete storageBackend[key]; },
  clear: () => { Object.keys(storageBackend).forEach(k => delete storageBackend[k]); }
};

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

function createMockGameState(overrides: Partial<GameSaveData> = {}): GameSaveData {
  return {
    version: 2,
    timestamp: Date.now(),
    language: 'th',
    player: createMockHero(),
    party: [createMockCompanion('aria', 'Aria')],
    waitingCompanions: [],
    inventory: [],
    quests: {},
    currentNodeId: 'village_hub',
    visitedNodes: ['village_hub'],
    consumedChoiceIds: [],
    storyFlags: {},
    reputation: { village: 20, guild: 15, outlaws: 5, cult: 0 },
    guildRank: 'novice',
    unlockedLocations: ['eldermoor'],
    unlockedCodexIds: [],
    campConversationIndex: 0,
    campaignSeed: 88888,
    recentDynamicEventIds: [],
    worldState: {
      ...WorldStateEngine.createInitialWorldState(),
      corruptionLevel: 10,
      villageStatus: 'saved'
    },
    ...overrides
  };
}

async function runDynamicDMTests() {
  console.log('================================================================');
  console.log('       CHRONICLES OF AETHERIA: PHASE 6 DYNAMIC DM TEST SUITE     ');
  console.log('================================================================\n');

  // --- 1. DETERMINISTIC PRNG (MULBERRY32) ---
  console.log('--- 1. DETERMINISTIC PRNG TEST ---');
  {
    const seed = 12345;
    const rng1 = DynamicDMEngine.createDeterministicRNG(seed);
    const rng2 = DynamicDMEngine.createDeterministicRNG(seed);

    const seq1 = [rng1(), rng1(), rng1(), rng1(), rng1()];
    const seq2 = [rng2(), rng2(), rng2(), rng2(), rng2()];

    const isIdentical = seq1.every((v, i) => Math.abs(v - seq2[i]) < 1e-9);
    const inRange = seq1.every(v => v >= 0 && v < 1);

    const diffSeedRNG = DynamicDMEngine.createDeterministicRNG(54321);
    const diffVal = diffSeedRNG();
    const isDistinct = Math.abs(diffVal - seq1[0]) > 1e-4;

    recordTest(
      '1. PRNG',
      'Mulberry32 Determinism and Range',
      isIdentical && inRange && isDistinct,
      `Seq1[0]=${seq1[0].toFixed(5)}, Seq2[0]=${seq2[0].toFixed(5)}, Distinct Seed Val=${diffVal.toFixed(5)}`
    );
  }

  // --- 2. DETERMINISTIC STATE SEED COMPUTATION ---
  console.log('\n--- 2. DETERMINISTIC STATE SEED COMPUTATION ---');
  {
    const state = createMockGameState();
    const ctx1 = DynamicDMEngine.buildContextFromGameState(state, 1);
    const ctx2 = DynamicDMEngine.buildContextFromGameState(state, 1);

    const hash1 = DynamicDMEngine.computeStateSeed(ctx1);
    const hash2 = DynamicDMEngine.computeStateSeed(ctx2);

    const ctxDifferentTurn = DynamicDMEngine.buildContextFromGameState(state, 2);
    const hashDiffTurn = DynamicDMEngine.computeStateSeed(ctxDifferentTurn);

    recordTest(
      '2. State Seed',
      'State Seed reproducibility and sensitivity',
      hash1 === hash2 && hash1 !== hashDiffTurn,
      `Hash1=${hash1}, Hash2=${hash2}, DiffTurnHash=${hashDiffTurn}`
    );
  }

  // --- 3. CONTEXT-AWARE ELIGIBILITY FILTERS ---
  console.log('\n--- 3. CONTEXT-AWARE ELIGIBILITY FILTERS ---');
  {
    // Case 3A: Level filter (event_wandering_legendary_merchant requires level 2)
    const lowLevelHero = createMockHero({ level: 1 });
    const lowLevelState = createMockGameState({ player: lowLevelHero });
    const lowLevelCtx = DynamicDMEngine.buildContextFromGameState(lowLevelState, 1);
    const lowLevelWeights = DynamicDMEngine.calculateEventWeights(DYNAMIC_WORLD_EVENTS, lowLevelCtx);

    const merchantBreakdown = lowLevelWeights.find(w => w.eventId === 'event_wandering_legendary_merchant');
    const isLevelBlocked = merchantBreakdown?.eligible === false && (merchantBreakdown?.finalWeight === 0);

    recordTest(
      '3. Context Eligibility',
      '3A - Level requirement strictly locks high-level event for level 1 hero',
      isLevelBlocked,
      `Event "${merchantBreakdown?.eventId}" eligible=${merchantBreakdown?.eligible}, reason="${merchantBreakdown?.ineligibleReason}"`
    );

    // Case 3B: Companion requirement (event requires specific companion)
    const eventWithCompanion: DynamicWorldEvent = {
      id: 'test_event_req_aria',
      category: 'rescue',
      titleEn: 'Aria Test Event',
      titleTh: 'เหตุการณ์ทดสอบอาเรีย',
      narrationEn: 'Requires Aria',
      narrationTh: 'ต้องการอาเรีย',
      background: 'forest_mist',
      rarity: 'common',
      baseWeight: 100,
      requiredCompanion: 'aria',
      voteSession: {
        eventId: 'test_event_req_aria',
        titleEn: 'Test',
        titleTh: 'ทดสอบ',
        situationEn: 'Test',
        situationTh: 'ทดสอบ',
        maxTime: 20,
        timeRemaining: 20,
        status: 'voting',
        votes: {},
        options: []
      }
    };

    const stateWithoutAria = createMockGameState({ party: [createMockCompanion('kael', 'Kael')] });
    const ctxWithoutAria = DynamicDMEngine.buildContextFromGameState(stateWithoutAria, 1);
    const weightsWithoutAria = DynamicDMEngine.calculateEventWeights([eventWithCompanion], ctxWithoutAria);

    const stateWithAria = createMockGameState({ party: [createMockCompanion('aria', 'Aria')] });
    const ctxWithAria = DynamicDMEngine.buildContextFromGameState(stateWithAria, 1);
    const weightsWithAria = DynamicDMEngine.calculateEventWeights([eventWithCompanion], ctxWithAria);

    const companionFilterPassed = weightsWithoutAria[0].eligible === false && weightsWithAria[0].eligible === true;

    recordTest(
      '3. Context Eligibility',
      '3B - Companion requirement properly filters based on party roster',
      companionFilterPassed,
      `Without Aria eligible=${weightsWithoutAria[0].eligible}, With Aria eligible=${weightsWithAria[0].eligible}`
    );

    // Case 3C: Faction requirement
    const eventWithFaction: DynamicWorldEvent = {
      id: 'test_event_req_faction',
      category: 'mystery',
      titleEn: 'Outlaw Stash',
      titleTh: 'ที่ซ่อนโจร',
      narrationEn: 'Needs outlaws',
      narrationTh: 'ต้องการชื่อเสียงโจร',
      background: 'night_dungeon',
      rarity: 'uncommon',
      baseWeight: 80,
      requiredFaction: { factionId: 'outlaws', minRep: 20 },
      voteSession: {
        eventId: 'test_event_req_faction',
        titleEn: 'Test',
        titleTh: 'ทดสอบ',
        situationEn: 'Test',
        situationTh: 'ทดสอบ',
        maxTime: 20,
        timeRemaining: 20,
        status: 'voting',
        votes: {},
        options: []
      }
    };

    const stateLowRep = createMockGameState({ reputation: { outlaws: 5 } });
    const weightsLowRep = DynamicDMEngine.calculateEventWeights([eventWithFaction], DynamicDMEngine.buildContextFromGameState(stateLowRep));

    const stateHighRep = createMockGameState({ reputation: { outlaws: 25 } });
    const weightsHighRep = DynamicDMEngine.calculateEventWeights([eventWithFaction], DynamicDMEngine.buildContextFromGameState(stateHighRep));

    const factionFilterPassed = weightsLowRep[0].eligible === false && weightsHighRep[0].eligible === true;

    recordTest(
      '3. Context Eligibility',
      '3C - Faction reputation threshold properly gates event eligibility',
      factionFilterPassed,
      `Rep 5 eligible=${weightsLowRep[0].eligible}, Rep 25 eligible=${weightsHighRep[0].eligible}`
    );
  }

  // --- 4. ADAPTIVE DIFFICULTY EVALUATION ---
  console.log('\n--- 4. ADAPTIVE DIFFICULTY EVALUATION ---');
  {
    // Healthy full party
    const healthyParty = [
      createMockCompanion('aria', 'Aria'),
      createMockCompanion('kael', 'Kael'),
      createMockCompanion('mira', 'Mira')
    ];
    const healthyState = createMockGameState({ party: healthyParty, player: createMockHero({ hp: 35, maxHp: 35 }) });
    const healthyCtx = DynamicDMEngine.buildContextFromGameState(healthyState, 1);
    const healthyDiff = DynamicDMEngine.evaluateAdaptiveDifficulty(healthyCtx);

    // Battered party with critical HP
    const batteredHero = createMockHero({ hp: 5, maxHp: 35 });
    const batteredParty = [
      createMockCompanion('aria', 'Aria', { hp: 4, maxHp: 28 }),
      createMockCompanion('kael', 'Kael', { hp: 0, maxHp: 20, isDowned: true })
    ];
    const batteredState = createMockGameState({ party: batteredParty, player: batteredHero });
    const batteredCtx = DynamicDMEngine.buildContextFromGameState(batteredState, 1);
    const batteredDiff = DynamicDMEngine.evaluateAdaptiveDifficulty(batteredCtx);

    const difficultyEasesOnLowHp = batteredDiff.finalDifficulty < healthyDiff.finalDifficulty;
    const hasExplainableReasons = batteredDiff.reasons.length > 0 && healthyDiff.reasons.length > 0;
    const isDeterministic = healthyDiff.finalDifficulty === DynamicDMEngine.evaluateAdaptiveDifficulty(healthyCtx).finalDifficulty;

    recordTest(
      '4. Adaptive Difficulty',
      'Difficulty dynamically scales and transparently details numerical reasons',
      difficultyEasesOnLowHp && hasExplainableReasons && isDeterministic,
      `Healthy Diff=${healthyDiff.finalDifficulty} (${healthyDiff.dangerClassification}), Battered Diff=${batteredDiff.finalDifficulty} (${batteredDiff.dangerClassification})`
    );
  }

  // --- 5. EVENT WEIGHTING & ADAPTIVE MODIFIERS ---
  console.log('\n--- 5. EVENT WEIGHTING & ADAPTIVE MODIFIERS ---');
  {
    // Low health should suppress ambush events (-60%) and elevate rescue/merchant (+60%)
    const lowHpState = createMockGameState({
      player: createMockHero({ hp: 5, maxHp: 35 }),
      party: [createMockCompanion('aria', 'Aria', { hp: 5, maxHp: 28 })]
    });
    const lowHpCtx = DynamicDMEngine.buildContextFromGameState(lowHpState, 1);
    const lowHpWeights = DynamicDMEngine.calculateEventWeights(DYNAMIC_WORLD_EVENTS, lowHpCtx);

    const ambushWeight = lowHpWeights.find(w => w.eventId === 'event_ambush_collapsed_bridge');
    const rescueWeight = lowHpWeights.find(w => w.eventId === 'event_frontier_farmer_rescue');

    const ambushSuppressed = ambushWeight?.modifiers.some(m => m.source === 'health' && m.factor < 1.0);
    const rescueElevated = rescueWeight?.modifiers.some(m => m.source === 'health' && m.factor > 1.0);

    recordTest(
      '5. Event Weighting',
      'Party distress context shifts weights away from ambush toward relief',
      Boolean(ambushSuppressed && rescueElevated),
      `Ambush Modifiers=${JSON.stringify(ambushWeight?.modifiers.map(m => m.factor))}, Rescue Modifiers=${JSON.stringify(rescueWeight?.modifiers.map(m => m.factor))}`
    );
  }

  // --- 6. ANTI-REPETITION & COOLDOWN TEST ---
  console.log('\n--- 6. ANTI-REPETITION & COOLDOWN TEST ---');
  {
    const eventId = 'event_ambush_collapsed_bridge';

    // Case 6A: Immediate distance (distance 1) -> 0 weight (excluded)
    const historyDist1: DynamicEventRecord[] = [
      { eventId, timestamp: Date.now(), turnIndex: 1, contextNodeId: 'node_1' }
    ];
    const ctxDist1 = { ...DynamicDMEngine.buildContextFromGameState(createMockGameState()), recentEventHistory: historyDist1 };
    const weightsDist1 = DynamicDMEngine.calculateEventWeights(DYNAMIC_WORLD_EVENTS, ctxDist1);
    const eventDist1 = weightsDist1.find(w => w.eventId === eventId);

    // Case 6B: Near distance (distance 2) -> factor 0.2
    const historyDist2: DynamicEventRecord[] = [
      { eventId: 'other_event_1', timestamp: Date.now(), turnIndex: 2, contextNodeId: 'node_2' },
      { eventId, timestamp: Date.now() - 1000, turnIndex: 1, contextNodeId: 'node_1' }
    ];
    const ctxDist2 = { ...DynamicDMEngine.buildContextFromGameState(createMockGameState()), recentEventHistory: historyDist2 };
    const weightsDist2 = DynamicDMEngine.calculateEventWeights(DYNAMIC_WORLD_EVENTS, ctxDist2);
    const eventDist2 = weightsDist2.find(w => w.eventId === eventId);

    // Case 6C: Mid distance (distance 3) -> factor 0.5
    const historyDist3: DynamicEventRecord[] = [
      { eventId: 'other_event_2', timestamp: Date.now(), turnIndex: 3, contextNodeId: 'node_3' },
      { eventId: 'other_event_1', timestamp: Date.now() - 1000, turnIndex: 2, contextNodeId: 'node_2' },
      { eventId, timestamp: Date.now() - 2000, turnIndex: 1, contextNodeId: 'node_1' }
    ];
    const ctxDist3 = { ...DynamicDMEngine.buildContextFromGameState(createMockGameState()), recentEventHistory: historyDist3 };
    const weightsDist3 = DynamicDMEngine.calculateEventWeights(DYNAMIC_WORLD_EVENTS, ctxDist3);
    const eventDist3 = weightsDist3.find(w => w.eventId === eventId);

    const dist1Locked = eventDist1?.finalWeight === 0 && eventDist1?.eligible === false;
    const dist2Reduced = (eventDist2?.finalWeight ?? 0) < (eventDist3?.finalWeight ?? 0);
    const dist3Reduced = (eventDist3?.finalWeight ?? 0) < (eventDist3?.baseWeight ?? 100);

    recordTest(
      '6. Anti-Repetition',
      'Cooldown degrades from 100% suppression at dist 1 to partial recovery at dist 2 & 3',
      dist1Locked && dist2Reduced && dist3Reduced,
      `Dist1 W=${eventDist1?.finalWeight}, Dist2 W=${eventDist2?.finalWeight}, Dist3 W=${eventDist3?.finalWeight}`
    );

    // Case 6D: Anti-Starvation Fallback
    // If all events in pool are locked by cooldown distance 1, fallback relaxes cooldown
    const singleEventPool = [DYNAMIC_WORLD_EVENTS[0]];
    const historyLockAll: DynamicEventRecord[] = [
      { eventId: singleEventPool[0].id, timestamp: Date.now(), turnIndex: 1, contextNodeId: 'node_1' }
    ];
    const ctxStarvation = { ...DynamicDMEngine.buildContextFromGameState(createMockGameState()), recentEventHistory: historyLockAll };
    const selectedFallback = DynamicDMEngine.selectDynamicEvent(singleEventPool, ctxStarvation);

    recordTest(
      '6. Anti-Repetition',
      'Anti-Starvation fallback releases cooldown to prevent soft-locking when event pool is constrained',
      selectedFallback !== null,
      `Fallback selected event="${selectedFallback?.selectedEvent.id}" successfully`
    );
  }

  // --- 7. RECENT EVENT MEMORY BOUNDS & PERSISTENCE ---
  console.log('\n--- 7. RECENT EVENT MEMORY BOUNDS & PERSISTENCE ---');
  {
    let history: DynamicEventRecord[] = [];
    for (let i = 1; i <= 15; i++) {
      history = DynamicDMEngine.recordEventResolution(history, `event_${i}`, i, `node_${i}`);
    }

    const isBounded = history.length === 10;
    const hasMostRecentFirst = history[0].eventId === 'event_15';

    // Verify Save/Load persistence integration
    const state = createMockGameState({
      recentDynamicEventIds: history.map(h => h.eventId)
    });
    SaveSystem.saveGame(state);
    const loadedState = SaveSystem.loadGame();

    const saveLoadedPreserved = loadedState?.recentDynamicEventIds?.length === 10 &&
      loadedState?.recentDynamicEventIds[0] === 'event_15';

    recordTest(
      '7. Recent Memory',
      'Recent dynamic event history maintains strict bound of 10 and survives Save/Load cycle',
      isBounded && hasMostRecentFirst && saveLoadedPreserved,
      `History length=${history.length}, Most recent="${history[0].eventId}", Loaded count=${loadedState?.recentDynamicEventIds?.length}`
    );
  }

  // --- 8. REPRODUCIBLE DETERMINISTIC EVENT SELECTION ---
  console.log('\n--- 8. REPRODUCIBLE EVENT SELECTION ---');
  {
    const state = createMockGameState({ campaignSeed: 777123 });
    const ctx = DynamicDMEngine.buildContextFromGameState(state, 5);

    const delivery1 = DynamicDMEngine.selectDynamicEvent(DYNAMIC_WORLD_EVENTS, ctx);
    const delivery2 = DynamicDMEngine.selectDynamicEvent(DYNAMIC_WORLD_EVENTS, ctx);

    const isIdenticalEvent = delivery1?.selectedEvent.id === delivery2?.selectedEvent.id;
    const isIdenticalWeight = delivery1?.weightBreakdown.finalWeight === delivery2?.weightBreakdown.finalWeight;

    recordTest(
      '8. Event Selection',
      'Identical Campaign Seed and Context produces 100% reproducible event selection',
      Boolean(isIdenticalEvent && isIdenticalWeight),
      `Run 1="${delivery1?.selectedEvent.id}", Run 2="${delivery2?.selectedEvent.id}", Seed=${delivery1?.seedUsed}`
    );
  }

  // --- 9. CHOICE RESOLUTION ENGINE INTEGRATION & ATOMIC LOCKING ---
  console.log('\n--- 9. CHOICE RESOLUTION ENGINE INTEGRATION ---');
  {
    ChoiceResolutionEngine.forceReset();
    const event = DYNAMIC_WORLD_EVENTS[0];
    const optionId = event.voteSession.options[0].id;
    const state = createMockGameState();

    // First execution
    const res1 = DynamicDMEngine.executeDynamicChoice(event.id, optionId, state);

    // Immediate second execution on same lock context (simulating rapid double-click)
    // Note: Since executeDynamicChoice calls completeResolution, lock is completed.
    // If we re-attempt same option immediately while in completed set or locked:
    const resDuplicate = DynamicDMEngine.executeDynamicChoice(event.id, optionId, state);

    const firstSucceeded = res1.success === true;
    const duplicateRejected = resDuplicate.success === false;

    // Check outcome consequences
    const goldUpdated = (res1.updatedState?.player.gold ?? 0) >= state.player.gold;
    const recentRecorded = res1.updatedState?.recentDynamicEventIds?.includes(event.id);

    recordTest(
      '9. Choice Pipeline',
      'Dynamic Event execution uses ChoiceResolutionEngine lock, prevents duplicate execution, updates state',
      Boolean(firstSucceeded && duplicateRejected && goldUpdated && recentRecorded),
      `1st Success=${res1.success}, 2nd Rejected=${!resDuplicate.success}, Gold=${res1.updatedState?.player.gold}, RecentRecorded=${recentRecorded}`
    );

    ChoiceResolutionEngine.forceReset();
  }

  // --- 10. MULTIPLAYER AUTHORITY INTEGRATION ---
  console.log('\n--- 10. MULTIPLAYER AUTHORITY INTEGRATION ---');
  {
    const state = createMockGameState({ campaignSeed: 999444 });
    const ctx = DynamicDMEngine.buildContextFromGameState(state, 3);

    // Host selects
    const hostDelivery = DynamicDMEngine.selectDynamicEvent(DYNAMIC_WORLD_EVENTS, ctx, 'host');
    // Client receives synced result
    const clientDelivery = { ...hostDelivery, authority: 'synced_client' as const };

    const authorityPreserved = hostDelivery?.authority === 'host' && clientDelivery.authority === 'synced_client';
    const clientSeedMatches = hostDelivery?.seedUsed === clientDelivery.seedUsed;

    recordTest(
      '10. Multiplayer Authority',
      'Authority model designates Host decision-maker while clients preserve deterministic state payload',
      Boolean(authorityPreserved && clientSeedMatches),
      `Host Auth="${hostDelivery?.authority}", Client Auth="${clientDelivery.authority}", Synced Seed=${clientDelivery.seedUsed}`
    );
  }

  console.log('\n================================================================');
  console.log('                 DYNAMIC DM VERIFICATION SUMMARY                ');
  console.log('================================================================');
  const total = testResults.length;
  const passed = testResults.filter(t => t.status === 'PASS').length;
  const failed = testResults.filter(t => t.status === 'FAIL').length;

  console.log(`TOTAL:   ${total}`);
  console.log(`PASSED:  ${passed}`);
  console.log(`FAILED:  ${failed}`);

  if (failed > 0) {
    process.exit(1);
  }
}

runDynamicDMTests().catch(err => {
  console.error('Test suite uncaught error:', err);
  process.exit(1);
});
