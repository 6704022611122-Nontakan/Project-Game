/**
 * Automated Verification Suite for Phase 6 Step 2: Choice / Option System Hardening
 */

import { StatusEffectEngine } from '../src/engine/statusEffectEngine';
import { ChoiceResolutionEngine } from '../src/engine/choiceResolutionEngine';
import { SaveSystem } from '../src/engine/saveSystem';
import { CombatEngine } from '../src/engine/combatEngine';
import { CompanionAIEngine } from '../src/engine/companionAI';
import { PlayerStats, StatusEffect } from '../src/types/game';
import { ENEMY_TEMPLATES } from '../src/data/enemies';
import { COMPANION_TEMPLATES } from '../src/data/companions';

const MOCK_PLAYER: PlayerStats = {
  id: 'hero_test',
  name: 'Hero',
  raceId: 'human',
  classId: 'fighter',
  level: 1,
  hp: 30,
  maxHp: 30,
  mp: 10,
  maxMp: 10,
  atk: 10,
  def: 10,
  ac: 12,
  xp: 0,
  nextXp: 100,
  gold: 20,
  abilities: { str: 14, dex: 12, con: 12, int: 10, wis: 10, cha: 10 },
  guarding: false,
  isDowned: false,
  statusEffects: [],
  equipment: {},
  formation: 'front',
  portrait: '🛡️'
};

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`❌ FAIL: ${message}`);
    process.exit(1);
  }
  console.log(`✅ PASS: ${message}`);
}

console.log('--- 1. Testing Status Effect Normalization & Deduplication ---');
{
  const target = {
    statusEffects: [] as StatusEffect[]
  };

  // Add slowed status
  StatusEffectEngine.addStatusEffect(target, { type: 'slowed', duration: 2, power: 0 });
  assert(target.statusEffects.length === 1, 'Initial slowed status added');
  assert(target.statusEffects[0].type === 'slowed', 'Type is slowed');
  assert(typeof target.statusEffects[0].id === 'string', 'Has stable instance id');

  const firstId = target.statusEffects[0].id;

  // Add another slowed status (the exact cause of duplicate key warning!)
  StatusEffectEngine.addStatusEffect(target, { type: 'slowed', duration: 3, power: 0 });
  assert(target.statusEffects.length === 1, 'Duplicate slowed status prevented from creating extra array elements');
  assert(target.statusEffects[0].duration === 3, 'Duration refreshed to max duration (3 turns)');
  assert(target.statusEffects[0].id === firstId, 'Preserved stable instance id across duration refresh');

  // Add burning (stackable DoT)
  StatusEffectEngine.addStatusEffect(target, { type: 'burning', duration: 2, power: 4 });
  assert(target.statusEffects.length === 2, 'Added burning status');
  StatusEffectEngine.addStatusEffect(target, { type: 'burning', duration: 3, power: 4 });
  assert(target.statusEffects.length === 2, 'Burning refreshed without duplicating element');
  assert(target.statusEffects[1].duration === 3, 'Burning duration refreshed to 3');
  assert(target.statusEffects[1].power === 8, 'Burning power stacked to 8 (4 + 4)');

  // Test array normalization for legacy dirty arrays
  const legacyDirtyList: StatusEffect[] = [
    { type: 'slowed', duration: 2, power: 0 },
    { type: 'slowed', duration: 1, power: 0 },
    { type: 'frozen', duration: 1, power: 2 },
    { type: 'slowed', duration: 3, power: 0 }
  ];
  const cleaned = StatusEffectEngine.normalizeStatusEffects(legacyDirtyList);
  assert(cleaned.length === 2, 'Legacy dirty array normalized to exactly 2 unique statuses');
  const cleanedSlow = cleaned.find(s => s.type === 'slowed');
  assert(cleanedSlow !== undefined && cleanedSlow.duration === 3, 'Normalized slowed kept max duration 3');
}

console.log('\n--- 2. Testing Choice Resolution Engine (FSM & Idempotency) ---');
{
  ChoiceResolutionEngine.forceReset();
  assert(ChoiceResolutionEngine.getState() === 'IDLE', 'Initial state is IDLE');

  const contextId = 'stage_eldermoor_square';
  const choiceId = 'stg_ch_inspect_square';

  // Acquire lock
  const locked = ChoiceResolutionEngine.acquireLock(contextId, choiceId);
  assert(locked === true, 'Lock acquired successfully');
  assert(ChoiceResolutionEngine.getState() === 'RESOLVING', 'State changed to RESOLVING');

  // Double click / concurrent click attempt
  const concurrentAttempt = ChoiceResolutionEngine.acquireLock(contextId, choiceId);
  assert(concurrentAttempt === false, 'Concurrent/double click rejected by atomic lock');

  // Complete resolution
  ChoiceResolutionEngine.completeResolution(contextId, choiceId);
  assert(ChoiceResolutionEngine.getState() === 'RESOLVED', 'State transitioned to RESOLVED');

  // Rapid repeat click within idempotency window
  const rapidRepeatAttempt = ChoiceResolutionEngine.acquireLock(contextId, choiceId);
  assert(rapidRepeatAttempt === false, 'Rapid repeated click rejected by idempotency ledger');

  // Different choice can proceed once state returns to IDLE
  ChoiceResolutionEngine.releaseLock();
  assert(ChoiceResolutionEngine.getState() === 'IDLE', 'Lock released to IDLE');
  const differentChoice = ChoiceResolutionEngine.acquireLock(contextId, 'stg_ch_talk_villagers');
  assert(differentChoice === true, 'Different choice in same context acquires lock cleanly');
  ChoiceResolutionEngine.releaseLock();
}

console.log('\n--- 3. Testing Combat Turn Start & Skip Turn Logic ---');
{
  const mockPlayer = {
    ...MOCK_PLAYER,
    hp: 20,
    maxHp: 30,
    statusEffects: [{ type: 'frozen' as const, duration: 1, power: 0 }]
  };
  const mockParty = [{ ...COMPANION_TEMPLATES.lyra_swiftbow, isDowned: false }];

  const res = CombatEngine.executePlayerTurnStart(mockPlayer, mockParty);
  assert(res.isTurnSkipped === true, 'executePlayerTurnStart flagged isTurnSkipped=true for frozen player');
  assert(res.reason === 'frozen', 'Reason is frozen');

  // Normal player
  const normalPlayer = {
    ...MOCK_PLAYER,
    hp: 30,
    maxHp: 30,
    statusEffects: []
  };
  const normalRes = CombatEngine.executePlayerTurnStart(normalPlayer, mockParty);
  assert(normalRes.isTurnSkipped === false, 'Normal player turn is not skipped');
}

console.log('\n--- 4. Testing Save/Load Hardening & Legacy Migration ---');
{
  // Mock localStorage
  const store: Record<string, string> = {};
  (globalThis as any).localStorage = {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, val: string) => { store[key] = val; },
    removeItem: (key: string) => { delete store[key]; }
  };

  // 4a. Legacy save without consumedChoiceIds and with dirty status effects
  const dirtySave = {
    player: {
      ...MOCK_PLAYER,
      statusEffects: [
        { type: 'slowed', duration: 2, power: 0 },
        { type: 'slowed', duration: 2, power: 0 }
      ]
    },
    currentNodeId: 'village_hub',
    party: [
      {
        ...(COMPANION_TEMPLATES.lyra || COMPANION_TEMPLATES.aria),
        statusEffects: [
          { type: 'slowed', duration: 1, power: 0 },
          { type: 'slowed', duration: 3, power: 0 }
        ]
      }
    ]
    // Note: consumedChoiceIds is missing!
  };
  store['chronicles_of_aetheria_save_v1'] = JSON.stringify(dirtySave);

  const loaded = SaveSystem.loadGame();
  assert(loaded !== null, 'Loaded legacy save successfully');
  assert(Array.isArray(loaded?.consumedChoiceIds), 'consumedChoiceIds defaulted to array');
  assert(loaded?.consumedChoiceIds.length === 0, 'consumedChoiceIds is empty array without errors');
  assert(loaded?.player.statusEffects.length === 1, 'Player duplicate slowed status normalized to 1');
  assert(loaded?.party[0].statusEffects.length === 1, 'Party companion duplicate slowed normalized to 1');
  assert(loaded?.party[0].statusEffects[0].duration === 3, 'Companion status normalized with max duration 3');

  // 4b. Saving persists clean normalized state
  const saveSuccess = SaveSystem.saveGame(loaded!);
  assert(saveSuccess === true, 'Saving sanitized game data succeeded');
  const rawSaved = JSON.parse(store['chronicles_of_aetheria_save_v1']);
  assert(rawSaved.player.statusEffects.length === 1, 'Stored save JSON has normalized status effects');
}

console.log('\n--- 5. Testing Companion AI Execution with Status Engine ---');
{
  const testCompanion = { ...COMPANION_TEMPLATES.aria, mp: 10, atk: 5 };
  const testEnemy: { hp: number; ac: number; statusEffects: StatusEffect[] } = {
    ...ENEMY_TEMPLATES.shadow_wolf,
    hp: 40,
    ac: 8,
    statusEffects: []
  };

  // Multiple companion attacks should not cause duplicate status keys
  for (let i = 0; i < 5; i++) {
    testCompanion.mp = 10;
    CompanionAIEngine.executeCompanionTurn(testCompanion, testEnemy as any, [testCompanion]);
  }

  const types = testEnemy.statusEffects.map(s => s.type);
  const uniqueTypes = new Set(types);
  assert(types.length === uniqueTypes.size, 'All enemy status effects remain strictly unique in type');
}

console.log('\n🎉 ALL PHASE 6 HARDENING VERIFICATION TESTS PASSED!\n');
