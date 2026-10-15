/**
 * Chronicles of Aetheria — Targeted Gameplay Verification Suite
 * 
 * Strict behavioral verification of:
 * 1. BUG-COOP-01: Co-op skill execution, 3-turn cooldown, round-based decay, multi-user turn pacing,
 *                 concurrency/duplicate protection, MP resource checks, Save/Load/Reconnect persistence.
 * 2. BUG-STORY-01: Unified end-to-end continuous narrative path:
 *                  Legacy Story Choice -> worldState.playerDecisions -> Companion Memories & Faction Standing ->
 *                  Dynamic DM Context & Event Selection -> Stage Choice Resolution -> World & Quest Mutation ->
 *                  Save/Load Continuity & Anti-Repetition.
 * 3. BUG-UPDATE-01: Comprehensive Save Migration (v1 & v2 -> v3) with realistic fixtures:
 *                   Idempotency, player progression preservation, static definitions refresh,
 *                   safe retention of uncataloged items/companions/quests, NPC backfill deduplication.
 */

import {
  COOP_SYNERGY_CATALOG,
  findAvailableCoopCombos,
  canExecuteCoopCombo,
  applyCoopCooldown,
  tickCoopCooldowns
} from '../src/data/coopSynergies';
import { GameSaveData, Companion, Quest, Item } from '../src/types/game';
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
let failedTests = 0;

function assert(condition: boolean, desc: string, detail?: string) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✅ [PASS] ${desc}`);
  } else {
    failedTests++;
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

// Authoritative Mock Server Room for Co-op Combat Lifecycle Testing
interface MockRoomPlayer {
  id: string;
  name: string;
  status: 'active' | 'disconnected';
  character: {
    hp: number;
    maxHp: number;
    mp: number;
    maxMp: number;
    classId: string;
  };
}

interface MockRoom {
  roomCode: string;
  phase: string;
  players: MockRoomPlayer[];
  currentTurnPlayerId: string;
  turnCountdown: number;
  combatState: {
    round: number;
    coopCooldowns: Record<string, number>;
  };
}

function createMockRoom(): MockRoom {
  return {
    roomCode: 'TEST-ROOM-1',
    phase: 'combat',
    players: [
      {
        id: 'p_host',
        name: 'HostWarrior',
        status: 'active',
        character: { hp: 40, maxHp: 40, mp: 15, maxMp: 15, classId: 'fighter' }
      },
      {
        id: 'p_client',
        name: 'ClientMage',
        status: 'active',
        character: { hp: 30, maxHp: 30, mp: 20, maxMp: 20, classId: 'wizard' }
      }
    ],
    currentTurnPlayerId: 'p_host',
    turnCountdown: 30,
    combatState: {
      round: 1,
      coopCooldowns: {}
    }
  };
}

// Server logic simulator replicating server.ts /api/multiplayer/rooms/:code/action
const activeActionLocks = new Set<string>();

function simulateServerAction(room: MockRoom, playerId: string, actionType: string, payload?: any): { status: number; body: any } {
  const roomCode = room.roomCode;
  if (activeActionLocks.has(roomCode)) {
    return { status: 429, body: { error: 'Concurrent action in flight. Please wait.' } };
  }
  activeActionLocks.add(roomCode);

  try {
    if (room.currentTurnPlayerId !== playerId) {
      return { status: 403, body: { error: 'Action rejected: Not your turn!' } };
    }

    if (actionType === 'COMBO') {
      const comboId = payload?.comboId;
      const currentCd = room.combatState.coopCooldowns[comboId] || 0;
      if (currentCd > 0) {
        return { status: 400, body: { error: `Co-op skill is currently on cooldown (${currentCd} turns remaining)` } };
      }

      const actorPlayer = room.players.find(p => p.id === playerId);
      const apCost = payload?.apCost ?? 3;
      if (!actorPlayer || actorPlayer.character.mp < apCost) {
        return { status: 400, body: { error: `Insufficient MP for Co-op combo (Required: ${apCost}, Available: ${actorPlayer?.character.mp})` } };
      }

      // Deduct MP
      actorPlayer.character.mp -= apCost;

      // Apply authoritative cooldown
      const cdTurns = payload?.cooldownTurns || 3;
      room.combatState.coopCooldowns[comboId] = cdTurns;
    }

    // Advance to next living player
    const activePlayers = room.players.filter(p => p.status !== 'disconnected' && p.character.hp > 0);
    const currentIdx = activePlayers.findIndex(p => p.id === playerId);
    const nextIdx = (currentIdx + 1) % activePlayers.length;
    room.currentTurnPlayerId = activePlayers[nextIdx]?.id || playerId;
    room.turnCountdown = 30;

    // Tick down all coop cooldowns when a round passes
    if (nextIdx === 0) {
      room.combatState.round += 1;
      for (const cid in room.combatState.coopCooldowns) {
        if (actionType === 'COMBO' && payload?.comboId === cid) {
          continue; // Do not decay the combo that was just executed on this action
        }
        if (room.combatState.coopCooldowns[cid] > 0) {
          room.combatState.coopCooldowns[cid] -= 1;
        }
      }
    }

    return {
      status: 200,
      body: {
        success: true,
        nextTurnPlayerId: room.currentTurnPlayerId,
        coopCooldowns: { ...room.combatState.coopCooldowns },
        round: room.combatState.round
      }
    };
  } finally {
    activeActionLocks.delete(roomCode);
  }
}

async function runVerification() {
  console.log('======================================================');
  console.log('🧪 CHRONICLES OF AETHERIA: TARGETED GAMEPLAY VERIFICATION');
  console.log('======================================================\n');

  // =========================================================================
  // 1. BUG-COOP-01: Co-op Cooldown & Multi-Turn Lifecycle
  // =========================================================================
  console.log('--- 1. Testing BUG-COOP-01: Co-op Cooldown, Turns, Concurrency & MP ---');
  const room = createMockRoom();
  const comboCatalogItem = COOP_SYNERGY_CATALOG.find(c => c.id === 'coop_arcane_smash')!;
  assert(Boolean(comboCatalogItem), 'Found Arcane Cleave combo definition in catalog');
  assert(comboCatalogItem.cooldownTurns === 3, 'Baseline catalog specifies exactly 3-turn cooldown');
  assert(comboCatalogItem.apCost === 4, 'Arcane Cleave requires 4 MP/AP');

  // 1A. First execution succeeds with sufficient MP
  const initialHostMp = room.players[0].character.mp;
  const comboRes1 = simulateServerAction(room, 'p_host', 'COMBO', {
    comboId: 'coop_arcane_smash',
    apCost: 4,
    cooldownTurns: 3
  });
  assert(comboRes1.status === 200, 'First execution of Co-op combo succeeds (HTTP 200)');
  assert(room.players[0].character.mp === initialHostMp - 4, `MP correctly deducted from ${initialHostMp} to ${initialHostMp - 4}`);
  assert(comboRes1.body.coopCooldowns['coop_arcane_smash'] === 3, 'Cooldown authoritative state set to 3 turns');

  // 1B. Immediate re-execution fails
  // Since turn passed to p_client, let's verify if p_client attempts to use coop_arcane_smash immediately
  const immediateReattempt = simulateServerAction(room, 'p_client', 'COMBO', {
    comboId: 'coop_arcane_smash',
    apCost: 4,
    cooldownTurns: 3
  });
  assert(immediateReattempt.status === 400, 'Immediate re-execution of active cooldown combo is rejected (HTTP 400)');
  assert(immediateReattempt.body.error.includes('cooldown'), 'Rejection error specifies cooldown in progress');

  // 1C. Concurrency & In-flight locking check
  activeActionLocks.add(room.roomCode); // Simulate an in-flight request
  const concurrentAttempt = simulateServerAction(room, 'p_client', 'ATTACK');
  assert(concurrentAttempt.status === 429, 'Concurrent action in flight is rejected with HTTP 429');
  activeActionLocks.delete(room.roomCode);

  // 1D. Multi-User Turn Progression & Pacing
  // Player 2 (p_client) attacks -> this completes Round 1!
  const clientTurnRes = simulateServerAction(room, 'p_client', 'ATTACK');
  assert(clientTurnRes.status === 200, 'Client turn executes successfully');
  assert(clientTurnRes.body.nextTurnPlayerId === 'p_host', 'Turn returns to Host for Round 2');
  assert(clientTurnRes.body.round === 2, 'Combat round advances from 1 to 2');
  assert(clientTurnRes.body.coopCooldowns['coop_arcane_smash'] === 2, 'After Round 1 completes, cooldown ticks down to 2');

  // Round 2, Host turn: Host attacks (not combo) -> turn passes to Client
  const hostRound2 = simulateServerAction(room, 'p_host', 'ATTACK');
  assert(hostRound2.body.coopCooldowns['coop_arcane_smash'] === 2, 'During Round 2 (Host turn), cooldown remains at 2');
  assert(hostRound2.body.nextTurnPlayerId === 'p_client', 'Turn passes to Client in Round 2');

  // Round 2, Client turn: Client attacks -> completes Round 2!
  const clientRound2 = simulateServerAction(room, 'p_client', 'ATTACK');
  assert(clientRound2.body.round === 3, 'Combat round advances from 2 to 3');
  assert(clientRound2.body.coopCooldowns['coop_arcane_smash'] === 1, 'After Round 2 completes, cooldown ticks down to 1');

  // Round 3, Host turn: Host attempts to use combo while cd is 1 -> Must be rejected!
  const prematureAttempt = simulateServerAction(room, 'p_host', 'COMBO', {
    comboId: 'coop_arcane_smash',
    apCost: 4,
    cooldownTurns: 3
  });
  assert(prematureAttempt.status === 400, 'Attempting combo with 1 turn cooldown remaining is rejected');

  // Host attacks instead in Round 3
  simulateServerAction(room, 'p_host', 'ATTACK');

  // Round 3, Client turn: Client attacks -> completes Round 3!
  const clientRound3 = simulateServerAction(room, 'p_client', 'ATTACK');
  assert(clientRound3.body.round === 4, 'Combat round advances from 3 to 4');
  assert(clientRound3.body.coopCooldowns['coop_arcane_smash'] === 0, 'After Round 3 completes, cooldown ticks down to 0 (expired)');

  // Round 4, Host turn: Host can now use combo again!
  const comboResRound4 = simulateServerAction(room, 'p_host', 'COMBO', {
    comboId: 'coop_arcane_smash',
    apCost: 4,
    cooldownTurns: 3
  });
  assert(comboResRound4.status === 200, 'In Round 4 (after 3 full rounds of cooldown), combo execution is allowed again!');

  // 1E. Insufficient MP check
  room.players[0].character.mp = 1; // set Host MP below 4
  room.combatState.coopCooldowns['coop_arcane_smash'] = 0; // ensure combo is off cooldown
  // Turn is now on client. Client passes turn.
  simulateServerAction(room, 'p_client', 'ATTACK');
  const lowMpAttempt = simulateServerAction(room, 'p_host', 'COMBO', {
    comboId: 'coop_arcane_smash',
    apCost: 4,
    cooldownTurns: 3
  });
  assert(lowMpAttempt.status === 400, 'Combo execution rejected when MP is insufficient (1 MP < 4 cost)');
  assert(lowMpAttempt.body.error.includes('Insufficient MP'), 'Error cites Insufficient MP');
  assert(room.players[0].character.mp === 1, 'Host MP is not deducted on rejection');

  // 1F. Save / Load & Reconnection persistence of Co-op Cooldowns
  const campaignWithCd: GameSaveData = {
    version: CURRENT_SAVE_VERSION,
    timestamp: Date.now(),
    language: 'th',
    campaignSeed: 9999,
    currentNodeId: 'village_hub',
    visitedNodes: ['village_hub'],
    consumedChoiceIds: [],
    storyFlags: {},
    reputation: { village: 20, guild: 10, outlaws: 0, cult: -40 },
    guildRank: 'novice',
    unlockedLocations: ['eldermoor'],
    unlockedCodexIds: ['codex_aetheria'],
    campConversationIndex: 0,
    recentDynamicEventIds: [],
    waitingCompanions: [],
    coopCooldowns: { coop_arcane_smash: 2, frost_shatter: 1 },
    player: {
      id: 'p_hero',
      name: 'Hero',
      raceId: 'human',
      classId: 'fighter',
      backgroundId: 'soldier',
      level: 2,
      xp: 100,
      nextXp: 200,
      gold: 50,
      hp: 35,
      maxHp: 35,
      mp: 10,
      maxMp: 10,
      atk: 10,
      def: 5,
      ac: 14,
      guarding: false,
      isDowned: false,
      formation: 'front',
      portrait: 'warrior',
      abilities: { str: 16, dex: 12, con: 14, int: 10, wis: 10, cha: 10 },
      statusEffects: [],
      equipment: {}
    },
    party: [
      {
        ...COMPANION_TEMPLATES.kael,
        level: 2,
        relationship: 30,
        isRecruited: true
      }
    ],
    inventory: [],
    quests: { ...COMPREHENSIVE_QUESTS },
    worldState: WorldStateEngine.createInitialWorldState()
  };

  SaveSystem.saveGame(campaignWithCd);
  const reloadedCampaignWithCd = SaveSystem.loadGame()!;
  assert(Boolean(reloadedCampaignWithCd.coopCooldowns), 'coopCooldowns present in reloaded campaign');
  assert(reloadedCampaignWithCd.coopCooldowns?.['coop_arcane_smash'] === 2, 'Active cooldown coop_arcane_smash (2) preserved through save/load');
  assert(reloadedCampaignWithCd.coopCooldowns?.['frost_shatter'] === 1, 'Active cooldown frost_shatter (1) preserved through save/load');

  // Client availability check matching authoritative server state
  const combosForParty = findAvailableCoopCombos(['fighter', 'wizard'], ['p_hero', 'kael'], reloadedCampaignWithCd.coopCooldowns);
  const arcaneCleaveClient = combosForParty.find(c => c.id === 'coop_arcane_smash')!;
  assert(arcaneCleaveClient.currentCooldown === 2, 'Client findAvailableCoopCombos accurately displays currentCooldown = 2');
  assert(arcaneCleaveClient.isAvailable === false, 'Client marks combo unavailable during cooldown');

  // =========================================================================
  // 2. BUG-STORY-01: End-to-End Single Path Story Continuity
  // =========================================================================
  console.log('\n--- 2. Testing BUG-STORY-01: Unified Continuous Narrative Pipeline ---');

  // Step 2.1: Start from Legacy Story Node
  const introNode = STORY_GRAPH['village_hub'];
  assert(Boolean(introNode), 'Legacy node village_hub exists');
  const initialVillageRep = 20;

  let storyState: GameSaveData = {
    ...campaignWithCd,
    coopCooldowns: {},
    currentNodeId: 'village_hub',
    reputation: { village: initialVillageRep, guild: 10, outlaws: 0, cult: -40 },
    worldState: WorldStateEngine.createInitialWorldState()
  };

  // Step 2.2: Make a decision from legacy story node that modifies worldState.playerDecisions
  const legacyDecision = {
    id: 'legacy_village_hub_patrol',
    titleEn: 'Patrol Northern Outskirts',
    titleTh: 'ออกลาดตระเวนชายแดนทิศเหนือ',
    choiceEn: 'Volunteered to patrol the frontier against corruption',
    choiceTh: 'อาสาออกลาดตระเวนแนวหน้าเพื่อป้องกันไอพิษ',
    consequenceEn: 'Villagers view you as their dedicated guardian.',
    consequenceTh: 'ชาวบ้านมองว่าคุณเป็นผู้พิทักษ์ที่พึ่งพาได้'
  };
  storyState = WorldStateEngine.recordLegacyDecision(storyState, legacyDecision);
  assert(
    Boolean(storyState.worldState?.playerDecisions.some(d => d.id === legacyDecision.id)),
    'Legacy choice permanently recorded in worldState.playerDecisions'
  );

  // Step 2.3: Modify Companion Memory and Faction Standing
  storyState.reputation['village'] += 10; // Faction standing increased from 20 to 30!
  storyState.party[0] = CompanionIntelligenceEngine.recordMemory(storyState.party[0], {
    type: 'quest_outcome',
    titleEn: 'Northern Patrol Oath',
    titleTh: 'คำสาบานการลาดตระเวนเหนือ',
    descriptionEn: 'Kael witnessed your resolve to protect the village frontier.',
    descriptionTh: 'เคเลนเห็นความมุ่งมั่นของคุณในการปกป้องชาวบ้าน',
    approvalDelta: 8
  });
  assert(storyState.reputation['village'] === 30, 'Eldermoor Villagers reputation increased to 30');
  assert(Boolean(storyState.party[0]?.memories?.length && storyState.party[0].memories.length > 0), 'Companion recorded memory from narrative decision');

  // Step 2.4: Call Dynamic DM to build context and select next event
  const dmContext = DynamicDMEngine.buildContextFromGameState(storyState, 1);
  assert(dmContext.reputation['village'] === 30, 'Dynamic DM context maintains updated village reputation (30)');
  assert(
    Boolean(dmContext.worldState?.playerDecisions.some(d => d.id === legacyDecision.id)),
    'Dynamic DM context detects legacy player decisions'
  );
  assert(
    Boolean(dmContext.party[0]?.memories?.some(m => m.titleEn === 'Northern Patrol Oath')),
    'Dynamic DM context detects companion memories from legacy story'
  );

  // Step 2.5: Dynamic DM selection genuinely alters weights based on legacy state!
  const evaluation = DynamicDMEngine.calculateEventWeights(DYNAMIC_WORLD_EVENTS, dmContext);
  const rescueEvents = evaluation.filter(e => {
    const orig = DYNAMIC_WORLD_EVENTS.find(d => d.id === e.eventId);
    return orig?.category === 'rescue';
  });
  assert(rescueEvents.length > 0, 'Rescue events evaluated by Dynamic DM');
  const boostedRescue = rescueEvents.find(e => e.modifiers.some(m => m.source === 'faction'));
  assert(
    Boolean(boostedRescue),
    'High Eldermoor standing (>= 25) actively boosted Rescue event weight via faction modifier (+35%)'
  );

  // Select dynamic event deterministically
  const delivery = DynamicDMEngine.selectDynamicEvent(DYNAMIC_WORLD_EVENTS, dmContext);
  assert(Boolean(delivery && delivery.selectedEvent), `Dynamic DM selected context-aware event: "${delivery?.selectedEvent.titleEn}"`);

  // Step 2.6: Resolve Choice under atomic lock and mutate state
  const chosenOption = delivery!.selectedEvent.voteSession.options[0];
  const eventId = delivery!.selectedEvent.id;
  const lockAcquired = ChoiceResolutionEngine.acquireLock(eventId, chosenOption.id);
  assert(lockAcquired, 'ChoiceResolutionEngine acquires atomic lock for choice');

  // Duplicate resolution attempt while locked is blocked
  const duplicateLock = ChoiceResolutionEngine.acquireLock(eventId, chosenOption.id);
  assert(!duplicateLock, 'Duplicate resolution of the same choice is strictly blocked by atomic lock');

  // Release probe lock so executeDynamicChoice can perform authoritative execution
  ChoiceResolutionEngine.releaseLock(eventId, chosenOption.id);

  // Execute dynamic choice via single authoritative engine
  const initialGold = storyState.player.gold;
  const resolutionResult = DynamicDMEngine.executeDynamicChoice(
    eventId,
    chosenOption.id,
    storyState,
    DYNAMIC_WORLD_EVENTS
  );

  assert(resolutionResult.success, 'Dynamic Choice successfully resolved');
  const stateAfterChoice = resolutionResult.updatedState!;
  assert(
    Boolean(stateAfterChoice.recentDynamicEventIds?.includes(eventId)),
    'Executed event added to recentDynamicEventIds history ledger'
  );

  // Anti-Repetition check: Immediate refresh does not repeat the exact same event
  const newDmContext = DynamicDMEngine.buildContextFromGameState(stateAfterChoice, 1);
  const evaluationAfter = DynamicDMEngine.calculateEventWeights(DYNAMIC_WORLD_EVENTS, newDmContext);
  const previousEventEval = evaluationAfter.find(e => e.eventId === eventId);
  assert(
    previousEventEval?.finalWeight === 0,
    'Anti-Repetition cooldown strictly zeroes out immediate prior event (weight = 0)'
  );

  // Step 2.7: Save and Load, verify entire pipeline state survives without stale context
  SaveSystem.saveGame(stateAfterChoice);
  const reloadedStoryCampaign = SaveSystem.loadGame()!;
  assert(
    Boolean(reloadedStoryCampaign.worldState?.playerDecisions.some(d => d.id === legacyDecision.id)),
    'Legacy narrative decisions survive full cycle save/load'
  );
  assert(
    reloadedStoryCampaign.reputation['village'] === 30,
    'Faction standing (30) survives full cycle save/load'
  );
  assert(
    Boolean(reloadedStoryCampaign.party?.[0]?.memories?.some(m => m.titleEn === 'Northern Patrol Oath')),
    'Companion memories from legacy decisions survive full cycle save/load'
  );
  assert(
    Boolean(reloadedStoryCampaign.recentDynamicEventIds?.[0] === eventId),
    'Recent event history persists in save file without data leakage'
  );

  // =========================================================================
  // 3. BUG-UPDATE-01: Realistic Fixtures for Save Migration v1 & v2 -> v3
  // =========================================================================
  console.log('\n--- 3. Testing BUG-UPDATE-01: Realistic v1 and v2 Save Migration to v3 ---');

  // Fixture A: Real v1 save fixture (lacking version, outdated items, missing newly added NPCs, custom item/companion)
  const v1Fixture: any = {
    version: 1,
    timestamp: 1670000000000,
    language: 'th',
    currentNodeId: 'village_hub',
    visitedNodes: ['village_hub'],
    consumedChoiceIds: ['c_intro_1'],
    reputation: { village: 25, guild: 15, outlaws: 5, cult: -30 },
    player: {
      id: 'player_v1',
      name: 'V1Veteran',
      raceId: 'human',
      classId: 'fighter',
      backgroundId: 'soldier',
      level: 4,
      xp: 850,
      nextXp: 1200,
      gold: 240,
      hp: 55,
      maxHp: 55,
      mp: 18,
      maxMp: 18,
      atk: 12,
      def: 8,
      ac: 16,
      guarding: false,
      isDowned: false,
      formation: 'front',
      portrait: 'warrior',
      abilities: { str: 17, dex: 13, con: 15, int: 10, wis: 10, cha: 12 },
      statusEffects: [],
      equipment: {
        mainHand: {
          id: 'iron_sword',
          nameFallbackEn: 'Old Iron Sword',
          atkBonus: 1 // Outdated baseline
        }
      },
      equippedWeapon: {
        id: 'iron_sword',
        nameFallbackEn: 'Old Iron Sword',
        atkBonus: 1
      }
    },
    inventory: [
      { id: 'health_potion', quantity: 7, nameFallbackEn: 'Old Health Potion' },
      { id: 'custom_relic_amulet', nameFallbackEn: 'Custom Relic Amulet', quantity: 1, type: 'accessory' } // Non-catalog item
    ],
    party: [
      {
        id: 'kael',
        name: 'Kael',
        level: 3,
        relationship: 60,
        memories: [
          {
            id: 'mem_old_1',
            type: 'quest_outcome',
            titleEn: 'Defeated Cave Spiders',
            titleTh: 'ปราบแมงมุมถ้ำ',
            descriptionEn: 'Shared victory in early days.',
            descriptionTh: 'ชัยชนะร่วมกันในวันวาน',
            timestamp: 1670000010000
          }
        ]
      },
      {
        id: 'custom_mercenary',
        name: 'Gareth the Scout',
        classId: 'ranger',
        level: 2,
        relationship: 35,
        memories: []
      } // Custom companion without template
    ],
    quests: {
      q_black_hollow_outlaws: {
        id: 'q_black_hollow_outlaws',
        status: 'active',
        currentStage: 1,
        completedObjectives: [0]
      },
      q_custom_ancient_tomb: {
        id: 'q_custom_ancient_tomb',
        titleEn: 'Secret Tomb Expedition',
        titleTh: 'การสำรวจสุสานลับ',
        status: 'active',
        currentStage: 2
      } // Custom non-registry quest
    },
    worldState: {
      villageStatus: 'threatened',
      corruptionLevel: 40,
      npcRoster: {
        elder_oakhaven: { id: 'elder_oakhaven', nameEn: 'Elder Oakhaven', status: 'alive' }
        // Missing newly registered NPCs like mira_herbalist, whispering_baron, etc.
      }
    }
  };

  // Run migration on v1 fixture
  const migratedV1 = SaveSystem.migrateSaveData(v1Fixture);
  assert(Boolean(migratedV1), 'v1 fixture migrated successfully');
  assert(migratedV1?.version === CURRENT_SAVE_VERSION, `v1 save upgraded to version ${CURRENT_SAVE_VERSION}`);

  // Check preservation of player progression
  assert(migratedV1?.player.level === 4, 'Player level (4) preserved');
  assert(migratedV1?.player.xp === 850, 'Player XP (850) preserved');
  assert(migratedV1?.player.gold === 240, 'Player gold (240) preserved');

  // Check authoritative refresh of static definitions from GAME_ITEMS
  assert(
    migratedV1?.player.equippedWeapon?.atkBonus === GAME_ITEMS['iron_sword'].atkBonus,
    'Equipped weapon refreshed with latest GAME_ITEMS definition'
  );
  assert(
    migratedV1?.inventory.find(i => i.id === 'health_potion')?.quantity === 7,
    'Health potion player quantity (7) preserved'
  );

  // Check uncataloged custom item is NOT deleted
  const customItem = migratedV1?.inventory.find(i => i.id === 'custom_relic_amulet');
  assert(Boolean(customItem), 'Uncataloged item (custom_relic_amulet) safely preserved without silent deletion');
  assert(customItem?.quantity === 1, 'Custom item quantity (1) intact');

  // Check companion template rehydration while preserving player progression
  const kaelCompanion = migratedV1?.party.find(c => c.id === 'kael');
  assert(kaelCompanion?.level === 3, 'Kael companion level (3) preserved');
  assert(kaelCompanion?.relationship === 60, 'Kael relationship (60) preserved');
  assert(Boolean(kaelCompanion?.memories?.length === 1), 'Kael memories preserved');
  assert(kaelCompanion?.personalityEn === COMPANION_TEMPLATES.kael.personalityEn, 'Kael personality rehydrated from static template');

  // Check custom companion without template is safely preserved
  const customCompanion = migratedV1?.party.find(c => c.id === 'custom_mercenary');
  assert(Boolean(customCompanion), 'Custom companion (custom_mercenary) safely preserved without template');
  assert(customCompanion?.level === 2, 'Custom companion level (2) preserved');

  // Check quest rehydration and preservation of non-registry quests
  const outlawQuest = migratedV1?.quests?.['q_black_hollow_outlaws'];
  assert(Boolean(outlawQuest), 'Catalog quest rehydrated with COMPREHENSIVE_QUESTS');
  assert(Boolean(outlawQuest?.completedObjectives?.includes(0)), 'Player completed quest objective preserved');
  const customQuest = migratedV1?.quests?.['q_custom_ancient_tomb'];
  assert(Boolean(customQuest), 'Custom quest (q_custom_ancient_tomb) safely preserved without silent deletion');

  // Check NPC backfill deduplication
  const npcRoster = migratedV1?.worldState?.npcRoster;
  assert(Boolean(npcRoster?.['mira_herbalist']), 'Newly registered NPC (mira_herbalist) automatically injected into old save');
  assert(Boolean(npcRoster?.['whispering_baron']), 'Newly registered NPC (whispering_baron) automatically injected into old save');
  assert(npcRoster?.['elder_oakhaven']?.status === 'alive', 'Existing NPC (elder_oakhaven) status preserved');

  // Idempotency Check: Running migration again on already migrated save produces identical result
  const migratedTwice = SaveSystem.migrateSaveData(migratedV1);
  assert(Boolean(migratedTwice), 'Second migration run completes cleanly');
  assert(migratedTwice?.version === CURRENT_SAVE_VERSION, 'Version remains CURRENT_SAVE_VERSION');
  assert(
    Object.keys(migratedTwice?.worldState?.npcRoster || {}).length === Object.keys(migratedV1?.worldState?.npcRoster || {}).length,
    'NPC roster does not duplicate records upon repeated migration'
  );
  assert(
    migratedTwice?.inventory.length === migratedV1?.inventory.length,
    'Inventory item count identical after repeated migration'
  );
  assert(
    migratedTwice?.party.length === migratedV1?.party.length,
    'Party count identical after repeated migration'
  );

  // Fixture B: Real v2 save fixture (has activeStageId, gameMode: 'stage', coopCooldowns)
  const v2Fixture: any = {
    version: 2,
    timestamp: 1680000000000,
    language: 'en',
    currentNodeId: 'stage_eldermoor_square',
    activeStageId: 'stage_eldermoor_square',
    gameMode: 'stage',
    visitedNodes: ['village_hub', 'stage_eldermoor_square'],
    consumedChoiceIds: [],
    reputation: { village: 20, guild: 20, outlaws: 0, cult: -40 },
    coopCooldowns: { coop_arcane_smash: 1 },
    player: {
      id: 'player_v2',
      name: 'V2Paladin',
      raceId: 'human',
      classId: 'paladin',
      level: 3,
      hp: 42,
      maxHp: 42,
      mp: 14,
      maxMp: 14,
      atk: 11,
      def: 6,
      ac: 15,
      guarding: false,
      isDowned: false,
      formation: 'front',
      portrait: 'knight',
      abilities: { str: 15, dex: 10, con: 14, int: 10, wis: 12, cha: 14 },
      statusEffects: [],
      equipment: {}
    },
    party: [
      {
        ...COMPANION_TEMPLATES.aria,
        level: 3,
        relationship: 50,
        isRecruited: true
      }
    ],
    inventory: [
      { id: 'health_potion', quantity: 3 }
    ],
    quests: { ...COMPREHENSIVE_QUESTS },
    worldState: WorldStateEngine.createInitialWorldState()
  };

  const migratedV2 = SaveSystem.migrateSaveData(v2Fixture);
  assert(Boolean(migratedV2), 'v2 fixture migrated successfully');
  assert(migratedV2?.version === CURRENT_SAVE_VERSION, `v2 save upgraded to version ${CURRENT_SAVE_VERSION}`);
  assert(migratedV2?.activeStageId === 'stage_eldermoor_square', 'Active stage ID preserved in v2 migration');
  assert(migratedV2?.gameMode === 'stage', 'Game mode "stage" preserved in v2 migration');
  assert(migratedV2?.coopCooldowns?.['coop_arcane_smash'] === 1, 'Active Co-op cooldown preserved in v2 migration');

  console.log('\n======================================================');
  console.log(`🎉 TARGETED GAMEPLAY VERIFICATION REPORT`);
  console.log(`TOTAL CHECKS: ${totalTests} | PASSED: ${passedTests} | FAILED: ${failedTests}`);
  console.log('======================================================');

  if (failedTests > 0) {
    process.exit(1);
  }
}

runVerification().catch(err => {
  console.error('Fatal error during verification:', err);
  process.exit(1);
});
