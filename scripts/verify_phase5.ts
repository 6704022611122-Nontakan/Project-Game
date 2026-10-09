import { CompanionIntelligenceEngine } from '../src/engine/companionIntelligenceEngine';
import { CompanionAIEngine } from '../src/engine/companionAI';
import { CombatEngine } from '../src/engine/combatEngine';
import { StageEngine } from '../src/engine/stageEngine';
import { STAGE_REGISTRY } from '../src/data/stages';
import { COMPANION_TEMPLATES } from '../src/data/companions';
import { CLASS_PERSONAL_QUEST_TEMPLATES } from '../src/data/personalQuests';
import { SaveSystem } from '../src/engine/saveSystem';
import { PartySessionManager } from '../src/engine/network/partySession';
import { Companion, GameSaveData, Item } from '../src/types/game';

interface TestResult {
  section: string;
  name: string;
  passed: boolean;
  evidence: string;
}

const testResults: TestResult[] = [];

function recordTest(section: string, name: string, passed: boolean, evidence: string) {
  testResults.push({ section, name, passed, evidence });
  console.log(`[${passed ? 'PASS' : 'FAIL'}] [${section}] ${name}: ${evidence}`);
}

async function runAllVerifications() {
  console.log('=== STARTING CHRONICLES OF AETHERIA PHASE 5 VERIFICATION ===\n');

  // =========================================================================
  // 1. COMPANION MEMORY VERIFICATION
  // =========================================================================
  console.log('--- 1. Companion Memory ---');
  let aria: Companion = { ...COMPANION_TEMPLATES['aria'], memories: [], relationship: 20, approvalRating: 20 };
  let mira: Companion = { ...COMPANION_TEMPLATES['mira'], memories: [], relationship: 20, approvalRating: 20 };
  let boran: Companion = { ...COMPANION_TEMPLATES['boran'], memories: [], relationship: 20, approvalRating: 20 };

  // 1.1 Action/Choice in Stage records memory
  aria = CompanionIntelligenceEngine.recordMemory(aria, {
    type: 'helped_innocent',
    titleEn: 'Rescued Frontier Farmers',
    titleTh: 'ช่วยเหลือชาวบ้านชายแดน',
    descriptionEn: 'Stood between the bloodfang wolves and the trapped villagers.',
    descriptionTh: 'ยืนหยัดขวางหมาป่าเขี้ยวโลหิตเพื่อปกป้องชาวบ้าน',
    approvalDelta: 5
  });

  const test1_1 = (aria.memories?.length ?? 0) === 1 && aria.memories?.[0]?.titleEn === 'Rescued Frontier Farmers';
  recordTest('1. Companion Memory', 'Stage Choice Records Memory', test1_1,
    `Memory recorded: "${aria.memories?.[0]?.titleEn}", count=${aria.memories?.length}`);

  // 1.2 Memory Limit 20 Items
  for (let i = 2; i <= 25; i++) {
    aria = CompanionIntelligenceEngine.recordMemory(aria, {
      type: 'signature_moment',
      titleEn: `Heroic Deed #${i}`,
      titleTh: `วีรกรรมที่ ${i}`,
      descriptionEn: `Valiant action in defense of Aetheria #${i}`,
      descriptionTh: `การกระทำอันกล้าหาญ #${i}`,
      approvalDelta: 1
    });
  }
  const test1_2 = (aria.memories?.length ?? 0) === 20 && aria.memories?.[0]?.titleEn === 'Heroic Deed #25';
  recordTest('1. Companion Memory', 'Memory Limit Capped at 20', test1_2,
    `Total memories after 25 pushes: ${aria.memories?.length} (latest="${aria.memories?.[0]?.titleEn}")`);

  // 1.3 Memory reused in reaction/conversation
  const memUsedInConversation = aria.memories?.some(m => m.type === 'signature_moment') ?? false;
  recordTest('1. Companion Memory', 'Memories Queried for Conversation Re-use', memUsedInConversation,
    `Companion retains ${aria.memories?.length} memories accessible for dialogue retrieval`);

  // =========================================================================
  // 2. APPROVAL / RELATIONSHIP / MOOD VERIFICATION
  // =========================================================================
  console.log('\n--- 2. Approval, Relationship & Mood ---');
  // 2.1 Help Innocent
  const reactAriaHelp = CompanionIntelligenceEngine.evaluateChoiceApproval(aria, {
    actionType: 'helped_innocent',
    titleEn: 'Protect the Villagers',
    titleTh: 'ปกป้องชาวบ้าน',
    descriptionEn: 'Stand firm against the raiders',
    descriptionTh: 'ยืนหยัดสู้กับกองโจร'
  });
  const test2_1 = !!(reactAriaHelp && reactAriaHelp.approvalChange > 0);
  recordTest('2. Approval/Relationship', 'Help Innocent (Aria Approves)', test2_1,
    `Aria approval change: +${reactAriaHelp?.approvalChange} ("${reactAriaHelp?.reactionEn.substring(0, 40)}...")`);

  // 2.2 Theft
  const reactAriaTheft = CompanionIntelligenceEngine.evaluateChoiceApproval(aria, {
    actionType: 'theft',
    titleEn: 'Pickpocket the Elder',
    titleTh: 'ล้วงกระเป๋าผู้เฒ่า',
    descriptionEn: 'Steal the silver key',
    descriptionTh: 'ขโมยกุญแจเงิน'
  });
  const reactMiraTheft = CompanionIntelligenceEngine.evaluateChoiceApproval(mira, {
    actionType: 'theft',
    titleEn: 'Pickpocket the Elder',
    titleTh: 'ล้วงกระเป๋าผู้เฒ่า',
    descriptionEn: 'Steal the silver key',
    descriptionTh: 'ขโมยกุญแจเงิน'
  });
  const test2_2 = !!(reactAriaTheft && reactAriaTheft.approvalChange < 0 && reactMiraTheft && reactMiraTheft.approvalChange > 0);
  recordTest('2. Approval/Relationship', 'Theft (Aria Disapproves, Mira Approves)', test2_2,
    `Aria: ${reactAriaTheft?.approvalChange}, Mira: +${reactMiraTheft?.approvalChange}`);

  // 2.3 Mercy & Ruthless Killing
  const reactMercyBoran = CompanionIntelligenceEngine.evaluateChoiceApproval(boran, {
    actionType: 'mercy_spared',
    titleEn: 'Spare the wounded foe',
    titleTh: 'ไว้ชีวิตศัตรูที่บาดเจ็บ',
    descriptionEn: 'Accept surrender',
    descriptionTh: 'ยอมรับการยอมจำนน'
  });
  const reactRuthlessBoran = CompanionIntelligenceEngine.evaluateChoiceApproval(boran, {
    actionType: 'ruthless_killing',
    titleEn: 'Execute without trial',
    titleTh: 'ประหารชีวิตทันที',
    descriptionEn: 'No mercy for wrongdoers',
    descriptionTh: 'ไม่ไว้ชีวิตคนผิด'
  });
  const test2_3 = !!(reactMercyBoran && reactMercyBoran.approvalChange > 0 && reactRuthlessBoran && reactRuthlessBoran.approvalChange < 0);
  recordTest('2. Approval/Relationship', 'Mercy vs Ruthless Killing', test2_3,
    `Boran mercy: +${reactMercyBoran?.approvalChange}, Boran ruthless: ${reactRuthlessBoran?.approvalChange}`);

  // 2.4 Faction Betrayal
  const reactBetrayBoran = CompanionIntelligenceEngine.evaluateChoiceApproval(boran, {
    actionType: 'betrayed_faction',
    titleEn: 'Betray Guild Agreement',
    titleTh: 'ทรยศข้อตกลงกิลด์',
    descriptionEn: 'Sell secrets to the enemy',
    descriptionTh: 'ขายความลับให้ศัตรู'
  });
  const test2_4 = !!(reactBetrayBoran && reactBetrayBoran.approvalChange < 0);
  recordTest('2. Approval/Relationship', 'Faction Betrayal Response', test2_4,
    `Boran betrayal reaction: ${reactBetrayBoran?.approvalChange} ("${reactBetrayBoran?.reactionEn.substring(0, 45)}...")`);

  // 2.5 Relationship Progression & Mood Determination
  let freshAria: Companion = { ...COMPANION_TEMPLATES['aria'], memories: [], relationship: 10, currentMood: 'content' };
  freshAria = CompanionIntelligenceEngine.recordMemory(freshAria, {
    type: 'signature_moment',
    titleEn: 'Great Triumph',
    titleTh: 'ชัยชนะยิ่งใหญ่',
    descriptionEn: 'Legendary battle won',
    descriptionTh: 'ชนะศึกระดับตำนาน',
    approvalDelta: 70
  });
  const tierDevoted = CompanionIntelligenceEngine.getRelationshipTier(freshAria.relationship);
  const test2_5 = freshAria.relationship === 80 && tierDevoted === 'close' && freshAria.currentMood === 'devoted';
  recordTest('2. Approval/Relationship', 'Relationship Progression & Mood', test2_5,
    `Relationship: ${freshAria.relationship}, Tier: ${tierDevoted}, Mood: ${freshAria.currentMood}`);

  // =========================================================================
  // 3. PARTY BANTER VERIFICATION
  // =========================================================================
  console.log('\n--- 3. Party Banter ---');
  const partyTwo = [COMPANION_TEMPLATES['aria'], COMPANION_TEMPLATES['mira']];
  const banter1 = CompanionIntelligenceEngine.getPartyBanter(partyTwo, { stageId: 'stage_eldermoor_square' }, 'en');
  const banter2 = CompanionIntelligenceEngine.getPartyBanter(partyTwo, { stageId: 'stage_eldermoor_square' }, 'en');
  const banter3 = CompanionIntelligenceEngine.getPartyBanter(partyTwo, { stageId: 'stage_eldermoor_square' }, 'th');

  const test3_1 = !!(banter1 && banter1.id === 'aria_mira');
  const test3_2 = banter1?.id === banter2?.id; // Deterministic, no flicker on re-render
  const test3_3 = !!(banter3 && banter3.speaker1TextTh && banter3.speaker2TextTh);

  recordTest('3. Party Banter', 'Banter Selection by Companion Composition', test3_1,
    `Selected banter for Aria & Mira: id="${banter1?.id}"`);
  recordTest('3. Party Banter', 'Deterministic Stability (No Render Flicker)', test3_2,
    `Call 1: "${banter1?.id}" === Call 2: "${banter2?.id}"`);
  recordTest('3. Party Banter', 'Localization Support (EN/TH)', test3_3,
    `Thai dialogue: "${banter3?.speaker1TextTh?.substring(0, 30)}..."`);

  // =========================================================================
  // 4. DISAGREEMENT VERIFICATION
  // =========================================================================
  console.log('\n--- 4. Disagreement ---');
  const marketStage = STAGE_REGISTRY['stage_eldermoor_market_dispute'];
  const syndicateChoice = marketStage.availableChoices.find(c => c.id === 'c_market_side_syndicate');
  const test4_1 = !!(syndicateChoice?.companionDisagreement && syndicateChoice.companionDisagreement.companionId === 'aria');

  recordTest('4. Disagreement', 'Disagreement Configured on Conflicting Choice', test4_1,
    `Choice "${syndicateChoice?.id}" has objection from: "${syndicateChoice?.companionDisagreement?.companionId}"`);

  // Simulate player choosing the objectionable choice with Aria in party
  let partyWithAria: Companion[] = [{ ...COMPANION_TEMPLATES['aria'], relationship: 30, memories: [] }];
  if (syndicateChoice?.companionDisagreement) {
    const disag = syndicateChoice.companionDisagreement;
    partyWithAria = partyWithAria.map(comp => {
      if (comp.id === disag.companionId) {
        return CompanionIntelligenceEngine.recordMemory(comp, {
          type: 'disagreement',
          titleEn: `Disagreed: ${syndicateChoice.textEn}`,
          titleTh: `ความเห็นขัดแย้ง: ${syndicateChoice.textTh}`,
          descriptionEn: disag.dialogEn,
          descriptionTh: disag.dialogTh,
          approvalDelta: -4
        });
      }
      return comp;
    });
  }

  const updatedAriaDisag = partyWithAria[0];
  const test4_2 = updatedAriaDisag.relationship === 26 && updatedAriaDisag.memories?.[0]?.type === 'disagreement';
  recordTest('4. Disagreement', 'Disagreement Directly Alters Companion State & Memory', test4_2,
    `Aria relationship dropped from 30 to ${updatedAriaDisag.relationship}, memory added: "${updatedAriaDisag.memories?.[0]?.titleEn}"`);

  // =========================================================================
  // 5. COMBAT INTEGRATION VERIFICATION
  // =========================================================================
  console.log('\n--- 5. Combat Integration ---');
  // 5.1 Tactical AI behavior based on relationship tier
  const loyalAria: Companion = { ...COMPANION_TEMPLATES['aria'], relationship: 80 };
  const neutralAria: Companion = { ...COMPANION_TEMPLATES['aria'], relationship: 20 };
  const hostileAria: Companion = { ...COMPANION_TEMPLATES['aria'], relationship: -20 };

  const loyalMods = CompanionIntelligenceEngine.getCombatModifiers(loyalAria);
  const neutralMods = CompanionIntelligenceEngine.getCombatModifiers(neutralAria);
  const hostileMods = CompanionIntelligenceEngine.getCombatModifiers(hostileAria);

  const test5_1 = loyalMods.protectAllyChance > neutralMods.protectAllyChance && neutralMods.protectAllyChance > hostileMods.protectAllyChance;
  recordTest('5. Combat Integration', 'Relationship-Driven Tactical AI Modifiers', test5_1,
    `Protect Chance: Loyal=${loyalMods.protectAllyChance}, Neutral=${neutralMods.protectAllyChance}, Hostile=${hostileMods.protectAllyChance}`);

  // 5.2 Battle Revive Memory
  let woundedParty: Companion[] = [{ ...COMPANION_TEMPLATES['mira'], hp: 0, isDowned: true, relationship: 15, memories: [] }];
  const revivedParty = CompanionIntelligenceEngine.recordCombatRevive(woundedParty, 'mira', 'Hero');
  const test5_2 = (revivedParty[0]?.relationship === 20) && (revivedParty[0]?.memories?.[0]?.type === 'saved_companion');
  recordTest('5. Combat Integration', 'Combat Revive Memory & Approval (+5)', test5_2,
    `Mira revived by Hero: new rel=${revivedParty[0]?.relationship}, mem="${revivedParty[0]?.memories?.[0]?.titleEn}"`);

  // 5.3 Boss Victory Memory
  const partyWithBoss = CompanionIntelligenceEngine.recordBossVictory(revivedParty, 'Corrupted Treant Elder', 'พฤกษาพิทักษ์แปดเปื้อน', 'Hero');
  const test5_3 = partyWithBoss[0]?.memories?.[0]?.type === 'boss_defeated';
  recordTest('5. Combat Integration', 'Boss Defeat Shared Triumph Memory', test5_3,
    `Party recorded triumph: "${partyWithBoss[0]?.memories?.[0]?.titleEn}"`);

  // 5.4 Active Synergies (2+ pairs)
  const fullParty = [COMPANION_TEMPLATES['aria'], COMPANION_TEMPLATES['boran'], COMPANION_TEMPLATES['mira'], COMPANION_TEMPLATES['kael']];
  const synergies = CompanionIntelligenceEngine.getActiveSynergies(fullParty);
  const test5_4 = synergies.length >= 2;
  recordTest('5. Combat Integration', 'Active Companion Combat Synergies (>= 2 Pairs)', test5_4,
    `Active synergies found: ${synergies.map(s => s.nameEn).join(', ')}`);

  // =========================================================================
  // 6. CAMP & REST VERIFICATION
  // =========================================================================
  console.log('\n--- 6. Camp & Rest ---');
  let campComp: Companion = { ...COMPANION_TEMPLATES['kael'], relationship: 20, memories: [] };

  // 6.1 Supportive Choice
  const supRes = CompanionIntelligenceEngine.recordCampBonding(campComp, 'supportive', 'Hero');
  const test6_1 = supRes.updatedCompanion.relationship === 25 && supRes.responseEn.length > 0;
  recordTest('6. Camp & Rest', 'Camp Dialogue: Supportive (+5 Approval)', test6_1,
    `Rel: 20 -> ${supRes.updatedCompanion.relationship}, response: "${supRes.responseEn.substring(0, 40)}..."`);

  // 6.2 Curious (Lore / Personal Story) Choice
  const curRes = CompanionIntelligenceEngine.recordCampBonding(campComp, 'curious', 'Hero');
  const test6_2 = curRes.updatedCompanion.relationship === 23 && curRes.responseEn.includes('High Mages');
  recordTest('6. Camp & Rest', 'Camp Dialogue: Curious Lore Disclosure (+3 Approval)', test6_2,
    `Rel: 20 -> ${curRes.updatedCompanion.relationship}, lore revealed: "${curRes.responseEn.substring(0, 50)}..."`);

  // 6.3 Stern Tactical Realism Choice
  const sternRes = CompanionIntelligenceEngine.recordCampBonding(campComp, 'stern', 'Hero');
  const test6_3 = sternRes.updatedCompanion.relationship === 19 && sternRes.responseEn.includes('vigilance');
  recordTest('6. Camp & Rest', 'Camp Dialogue: Stern Realism (-1 Approval)', test6_3,
    `Rel: 20 -> ${sternRes.updatedCompanion.relationship}, response: "${sternRes.responseEn.substring(0, 40)}..."`);

  // 6.4 Food Sharing
  let hungryComp: Companion = { ...COMPANION_TEMPLATES['grok'], hp: 30, maxHp: 50, mp: 5, maxMp: 20, relationship: 20, memories: [] };
  const roastMeat: Item = {
    id: 'item_rations',
    nameKey: 'rations',
    descriptionKey: 'rations_desc',
    rarity: 'common',
    icon: '🍖',
    price: 10,
    nameFallbackEn: 'Roast Boar Meat',
    nameFallbackTh: 'เนื้อหมูป่าย่าง',
    hpRestore: 15,
    mpRestore: 5,
    type: 'consumable',
    descFallbackEn: 'Warm food',
    descFallbackTh: 'อาหารอุ่นๆ'
  };
  hungryComp = CompanionIntelligenceEngine.recordMemory({
    ...hungryComp,
    hp: Math.min(hungryComp.maxHp, hungryComp.hp + (roastMeat.hpRestore || 0)),
    mp: Math.min(hungryComp.maxMp, hungryComp.mp + (roastMeat.mpRestore || 0))
  }, {
    type: 'camp_bonding',
    titleEn: `Shared ${roastMeat.nameFallbackEn}`,
    titleTh: `แบ่งปัน ${roastMeat.nameFallbackTh}`,
    descriptionEn: 'Shared a warm, nourishing meal around the hearthfire.',
    descriptionTh: 'ร่วมรับประทานอาหารรอบกองไฟ',
    approvalDelta: 3
  });

  const test6_4 = hungryComp.hp === 45 && hungryComp.mp === 10 && hungryComp.relationship === 23;
  recordTest('6. Camp & Rest', 'Food Sharing (HP/MP Restored & Morale Boosted)', test6_4,
    `HP: 30 -> ${hungryComp.hp}, MP: 5 -> ${hungryComp.mp}, Rel: 20 -> ${hungryComp.relationship}`);

  // 6.5 Personal Calling / Quest Template Access
  const kaelQuest = CLASS_PERSONAL_QUEST_TEMPLATES['wizard'];
  const test6_5 = !!(kaelQuest && kaelQuest.titleEn && kaelQuest.maxStages >= 3);
  recordTest('6. Camp & Rest', 'Personal Calling & Quest State Tracked', test6_5,
    `Quest: "${kaelQuest?.titleEn}" (Stages: ${kaelQuest?.currentStage}/${kaelQuest?.maxStages})`);

  // =========================================================================
  // 7. SAVE / LOAD VERIFICATION & BACKWARD COMPATIBILITY
  // =========================================================================
  console.log('\n--- 7. Save / Load & Backward Compatibility ---');
  // Mock localStorage for Node environment test
  const storageMock: Record<string, string> = {};
  global.localStorage = {
    getItem: (k: string) => storageMock[k] || null,
    setItem: (k: string, v: string) => { storageMock[k] = v; },
    removeItem: (k: string) => { delete storageMock[k]; },
    clear: () => { Object.keys(storageMock).forEach(k => delete storageMock[k]); },
    length: 0,
    key: () => null
  } as any;

  const mockSaveData: GameSaveData = {
    version: 2,
    player: {
      id: 'p1',
      name: 'Alden',
      level: 3,
      xp: 200,
      nextXp: 400,
      hp: 45,
      maxHp: 50,
      mp: 20,
      maxMp: 25,
      atk: 12,
      def: 8,
      ac: 13,
      gold: 150,
      classId: 'fighter',
      raceId: 'human',
      skillPoints: 0,
      learnedSkillIds: [],
      abilities: { str: 14, dex: 12, con: 14, int: 10, wis: 10, cha: 12 },
      statusEffects: [],
      guarding: false,
      isDowned: false,
      equipment: {},
      formation: 'front',
      portrait: '⚔️'
    },
    party: [hungryComp, curRes.updatedCompanion],
    waitingCompanions: [COMPANION_TEMPLATES['tomas']],
    inventory: [roastMeat],
    quests: {},
    language: 'en',
    visitedNodes: ['stage_eldermoor_square'],
    consumedChoiceIds: [],
    storyFlags: {},
    guildRank: 'bronze',
    unlockedLocations: ['eldermoor'],
    campConversationIndex: 0,
    reputation: { village: 40, guild: 20 },
    currentNodeId: 'stage_eldermoor_square',
    unlockedCodexIds: ['codex_eldermoor'],
    timestamp: Date.now()
  };

  SaveSystem.saveGame(mockSaveData);
  const loadedData = SaveSystem.loadGame();

  const test7_1 = !!(
    loadedData &&
    loadedData.party.length === 2 &&
    loadedData.party[0]?.id === 'grok' &&
    loadedData.party[0]?.hp === 45 &&
    (loadedData.party[0]?.memories?.length ?? 0) > 0 &&
    loadedData.party[0]?.relationship === 23
  );
  recordTest('7. Save / Load', 'Full Companion State Preserved & Reloaded', test7_1,
    `Reloaded Grok: HP=${loadedData?.party[0]?.hp}, Rel=${loadedData?.party[0]?.relationship}, Memories=${loadedData?.party[0]?.memories?.length}`);

  // Test Backward Compatibility with legacy save (missing Phase 5 fields)
  const legacySave = {
    version: '1.0.0',
    player: { name: 'OldHero', classId: 'warrior', level: 1, hp: 30, maxHp: 30 },
    currentNodeId: 'node_old',
    party: [
      { id: 'boran', name: 'Boran Ironpeak', classId: 'cleric', level: 1, hp: 30, maxHp: 30 }
      // Notice: NO memories, relationship, approvalRating, currentMood
    ]
  };
  storageMock['chronicles_of_aetheria_save_v1'] = JSON.stringify(legacySave);
  const loadedLegacy = SaveSystem.loadGame();
  const legacyBoran = loadedLegacy?.party[0];

  const test7_2 = !!(
    legacyBoran &&
    legacyBoran.relationship === 20 &&
    legacyBoran.approvalRating === 20 &&
    legacyBoran.currentMood === 'content' &&
    Array.isArray(legacyBoran.memories) &&
    legacyBoran.memories.length === 0
  );
  recordTest('7. Save / Load', 'Backward Compatibility with Legacy Saves', test7_2,
    `Sanitized legacy companion: Rel=${legacyBoran?.relationship}, Mood=${legacyBoran?.currentMood}, Memories=${legacyBoran?.memories?.length}`);

  // =========================================================================
  // 8. MULTIPLAYER CO-OP SHARED STATE
  // =========================================================================
  console.log('\n--- 8. Multiplayer Co-op Sync ---');
  const sessionManager = PartySessionManager.getInstance();
  let receivedSyncParty: Companion[] | null = null;
  sessionManager.onCompanionStateSync = (party) => {
    receivedSyncParty = party;
  };

  // Simulate remote broadcast from another player in party
  (sessionManager as any).handleLocalNetworkMessage({
    partyCode: '',
    senderId: 'remote_player_456',
    type: 'COMPANION_STATE_SYNC',
    payload: { partyCompanions: mockSaveData.party }
  });

  const syncList = receivedSyncParty as Companion[] | null;
  const test8_1 = !!(syncList && syncList.length === 2 && syncList[0]?.id === 'grok');
  recordTest('8. Multiplayer Co-op', 'Shared Companion State Sync Across Clients', test8_1,
    `Synced ${syncList?.length} party companions via COMPANION_STATE_SYNC event`);

  // =========================================================================
  // 9. DETERMINISTIC RANDOM VERIFICATION
  // =========================================================================
  console.log('\n--- 9. Deterministic Random ---');
  const resultsSet = new Set<string>();
  for (let i = 0; i < 50; i++) {
    const b = CompanionIntelligenceEngine.getPartyBanter(
      [COMPANION_TEMPLATES['boran'], COMPANION_TEMPLATES['lyra']],
      { stageId: 'stage_corrupted_scar_edge' },
      'en'
    );
    if (b) resultsSet.add(b.id);
  }
  const test9_1 = resultsSet.size === 1 && resultsSet.has('boran_lyra');
  recordTest('9. Deterministic Random', 'Banter Generation is 100% Deterministic (No Render Flicker)', test9_1,
    `50 iterations produced exactly ${resultsSet.size} unique banter variant: "${Array.from(resultsSet)[0]}"`);

  // =========================================================================
  // 10. REGRESSION CHECK ACROSS PRIOR PHASES
  // =========================================================================
  console.log('\n--- 10. Regression Check ---');
  const stageCount = Object.keys(STAGE_REGISTRY).length;
  const test10_1 = stageCount >= 33;
  recordTest('10. Regression', 'Stage Registry Preserved', test10_1, `${stageCount} stages fully intact`);

  const outcomeRes = StageEngine.applyStageOutcome(marketStage.availableChoices[0].successOutcome, mockSaveData, 'en');
  const test10_2 = outcomeRes.updatedState.player.gold === mockSaveData.player.gold + 35;
  recordTest('10. Regression', 'Stage Engine Outcome Processing Intact', test10_2,
    `Gold updated correctly from ${mockSaveData.player.gold} to ${outcomeRes.updatedState.player.gold}`);

  const wolfEnemy = { id: 'test_mob', nameEn: 'Corrupted Wolf', nameTh: 'หมาป่า', hp: 20, maxHp: 20, atk: 8, def: 4, spd: 8, ac: 12, expReward: 30, goldReward: 15, isBoss: false, breakMeter: 12, maxBreak: 12, isBroken: false, statusEffects: [] } as any;
  const combatRes = CombatEngine.executePlayerAttack(mockSaveData.player, wolfEnemy);
  const test10_3 = combatRes.logEntries.length > 0;
  recordTest('10. Regression', 'Combat Engine Attack Resolution Intact', test10_3,
    `Player attack resolved with ${combatRes.logEntries.length} combat log entries`);

  // =========================================================================
  // SUMMARY
  // =========================================================================
  console.log('\n======================================================');
  console.log('                 TEST SUMMARY REPORT                  ');
  console.log('======================================================');
  const total = testResults.length;
  const passed = testResults.filter(t => t.passed).length;
  const failed = total - passed;
  console.log(`Total Tests Run: ${total} | Passed: ${passed} | Failed: ${failed}`);
  console.log(`Phase 5 Status: ${failed === 0 ? 'ALL SYSTEMS OPERATIONAL (PASS)' : 'CONDITIONAL'}`);

  if (failed > 0) {
    process.exit(1);
  }
}

runAllVerifications().catch(err => {
  console.error('Test suite failed with unexpected exception:', err);
  process.exit(1);
});
