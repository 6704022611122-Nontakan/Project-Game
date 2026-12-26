/**
 * Chronicles of Aetheria - World State & Living Consequences Engine
 * Central authority for tracking persistent world reactions, faction diplomacy,
 * NPC status, fail-forward quest outcomes, and regional dynamic states.
 */

import { GameSaveData, Language } from '../types/game';
import { 
  WorldState, 
  VillageStatus, 
  NPCState, 
  NPCStatusRecord, 
  WorldEvent, 
  PlayerLegacyDecision,
  ExplorationState,
  InvestigationJournal,
  FactionDiplomacyRecord,
  WorldEventChain,
  AreaDangerInfo,
  Mystery,
  InvestigationClue
} from '../types/worldState';
import { 
  INITIAL_EXPLORATION_STATE, 
  CANONICAL_MYSTERIES, 
  CANONICAL_CLUES, 
  INITIAL_FACTION_DIPLOMACY, 
  CANONICAL_EVENT_CHAINS,
  GATHERABLE_RUMORS
} from '../data/explorationData';
import { 
  INITIAL_REGIONAL_MARKETS, 
  INITIAL_TRAVEL_STATE, 
  CANONICAL_DELAYED_CONSEQUENCES 
} from '../data/economyTravelData';
import { DETAILED_WORLD_REGIONS } from '../data/worldLocations';

export interface FactionGameplayPerks {
  // Village
  villageFriendly: boolean;
  villageSuppliesDiscountPct: number; // e.g. 15% discount
  villageRumorsUnlocked: boolean;

  // Guild
  guildEliteEquipmentUnlocked: boolean;
  guildTrainingDiscountPct: number; // e.g. 20% training discount
  guildBountiesUnlocked: boolean;

  // Syndicate (Black Hollow)
  syndicateBlackMarketUnlocked: boolean;
  syndicateContrabandUnlocked: boolean;
  syndicateHostile: boolean;
  syndicatePricePenaltyPct: number; // 25% price penalty if disliked
  syndicateAmbushRiskPct: number; // 0 to 45%

  // Cult (Corrupted Crystal Order)
  cultForbiddenLoreUnlocked: boolean;
  cultDarkAetherTradeUnlocked: boolean;
  cultInquisitionHostility: boolean;
}

export class WorldStateEngine {
  /**
   * Generates a pristine initial world state for new games or migrations.
   */
  public static createInitialWorldState(): WorldState {
    return {
      villageStatus: 'threatened',
      corruptionLevel: 35,
      aetherResonance: 45,
      npcRoster: {
        elder_oakhaven: {
          id: 'elder_oakhaven',
          nameEn: 'Elder Oakhaven',
          nameTh: 'ผู้เฒ่าโอ๊คฮาเวน',
          status: 'alive',
          locationEn: 'Eldermoor Village (Elder Hall)',
          locationTh: 'หมู่บ้านเอลเดอร์มัวร์ (หอผู้นำ)',
          opinionEn: 'Cautiously hopeful that your party can save the village.',
          opinionTh: 'ฝากความหวังอย่างระมัดระวังไว้กับปาร์ตี้ของคุณในการกอบกู้หมู่บ้าน'
        },
        barnaby: {
          id: 'barnaby',
          nameEn: 'Barnaby the Merchant',
          nameTh: 'บาร์นาบี พ่อค้าเร่',
          status: 'alive',
          locationEn: 'Eldermoor Market Square',
          locationTh: 'ลานตลาดหมู่บ้านเอลเดอร์มัวร์',
          opinionEn: 'Desperate to recover his brass trade crate lost in the ravine.',
          opinionTh: 'กระวนกระวายใจอยากได้หีบสินค้าทองเหลืองที่ตกหายในหุบเหวคืน'
        },
        tomas: {
          id: 'tomas',
          nameEn: 'Tomas the Woodsman',
          nameTh: 'โทมัส คนตัดไม้',
          status: 'missing',
          locationEn: 'Deep Aetherwood Grove (Captured)',
          locationTh: 'ใจกลางป่าเอเธอร์วู้ด (ถูกจับตัว)',
          opinionEn: 'Trapped by corrupted blights, praying for aid.',
          opinionTh: 'ติดอยู่ในดงอสูรผลึก สวดอ้อนวอนขอการช่วยเหลือ'
        },
        guildmaster_valdis: {
          id: 'guildmaster_valdis',
          nameEn: 'Guildmaster Valdis',
          nameTh: 'กิลด์มาสเตอร์วัลดิส',
          status: 'allied',
          locationEn: 'Guild Outpost Watchtower',
          locationTh: 'หอคอยตรวจการกิลด์นักผจญภัย',
          opinionEn: 'Respects capable blades who uphold the adventurer code.',
          opinionTh: 'ชื่นชอบนักผจญภัยที่ยึดมั่นในกฎและกล้าหาญ'
        },
        whispering_baron: {
          id: 'whispering_baron',
          nameEn: 'The Whispering Baron',
          nameTh: 'บารอนผู้กระซิบ',
          status: 'alive',
          locationEn: 'Black Hollow Shadow Haven',
          locationTh: 'หุบผาเงาทมิฬ แหล่งกบดานใต้ดิน',
          opinionEn: 'Values profit, discretion, and useful mercenaries.',
          opinionTh: 'ให้ราคากับผลกำไร ความรอบคอบ และทหารรับจ้างที่พูดน้อย'
        },
        mira_herbalist: {
          id: 'mira_herbalist',
          nameEn: 'Myrtle the Herbalist',
          nameTh: 'เมอร์เทิล นักสมุนไพร',
          status: 'alive',
          locationEn: 'Eldermoor Apothecary',
          locationTh: 'ร้านปรุงยาสมุนไพรเอลเดอร์มัวร์',
          opinionEn: 'Grateful for clean Aether samples and safe herb paths.',
          opinionTh: 'ยินดีช่วยเหลือผู้ที่นำตัวอย่างสมุนไพรสะอาดมามอบให้'
        }
      },
      factionControl: {
        eldermoor: 'eldermoor_villagers',
        aetherwood: 'corrupted_beasts',
        black_hollow: 'black_hollow',
        ironpeak: 'dwarf_clans',
        sunreach: 'adventurers_guild'
      },
      factionInfluence: {
        village: 50,
        guild: 45,
        outlaws: 40,
        cult: 35
      },
      majorEnemiesDefeated: [],
      activeEvents: [
        {
          id: 'event_aether_blight',
          titleEn: 'The Creeping Cerulean Blight',
          titleTh: 'ม่านหมอกสีครามลุกลาม',
          descEn: 'Corrupted crystalline spores drift across western trade trails. Wild beasts are erratic and aggressive.',
          descTh: 'ละอองผลึกคริสตัลแพร่กระจายข้ามเส้นทางค้าขายทางตะวันตก สัตว์ป่าดุร้ายและบ้าคลั่ง',
          active: true,
          severity: 'medium',
          affectedRegionId: 'aetherwood'
        }
      ],
      unlockedShortcuts: [],
      syndicateAmbushRisk: 0,
      completedQuestOutcomes: {},
      playerDecisions: [],
      explorationState: {
        ...INITIAL_EXPLORATION_STATE,
        fogOfWar: { ...INITIAL_EXPLORATION_STATE.fogOfWar },
        regionExplorationPct: { ...INITIAL_EXPLORATION_STATE.regionExplorationPct },
        discoveredRegionIds: [...INITIAL_EXPLORATION_STATE.discoveredRegionIds],
        discoveredSubLocationIds: [...INITIAL_EXPLORATION_STATE.discoveredSubLocationIds],
        rumoredSubLocationIds: [...INITIAL_EXPLORATION_STATE.rumoredSubLocationIds],
        discoveredSecretIds: [...INITIAL_EXPLORATION_STATE.discoveredSecretIds],
        inspectedPOIs: []
      },
      investigationJournal: {
        clues: {},
        mysteries: JSON.parse(JSON.stringify(CANONICAL_MYSTERIES)),
        unlockedRumorIds: []
      },
      factionDiplomacy: JSON.parse(JSON.stringify(INITIAL_FACTION_DIPLOMACY)),
      worldEventChains: JSON.parse(JSON.stringify(CANONICAL_EVENT_CHAINS)),
      worldPressure: 35,
      delayedConsequences: JSON.parse(JSON.stringify(CANONICAL_DELAYED_CONSEQUENCES)),
      marketStates: JSON.parse(JSON.stringify(INITIAL_REGIONAL_MARKETS)),
      travelState: JSON.parse(JSON.stringify(INITIAL_TRAVEL_STATE))
    };
  }

  /**
   * Ensures that GameSaveData contains an up-to-date and populated worldState.
   */
  public static ensureWorldState(saveData: GameSaveData): WorldState {
    const base = this.createInitialWorldState();
    const existing = saveData.worldState;

    if (!existing || typeof existing !== 'object' || !existing.npcRoster) {
      // Reconcile with existing storyFlags if present
      if (saveData.storyFlags?.bossDefeated || saveData.storyFlags?.hollowWardenDefeated) {
        base.villageStatus = 'saved';
        base.corruptionLevel = Math.max(10, base.corruptionLevel - 20);
        base.aetherResonance = Math.min(85, base.aetherResonance + 25);
        if (!base.majorEnemiesDefeated.includes('hollow_warden')) {
          base.majorEnemiesDefeated.push('hollow_warden');
        }
        if (base.npcRoster.tomas) {
          base.npcRoster.tomas.status = 'rescued';
          base.npcRoster.tomas.locationEn = 'Eldermoor Hearthfire Tavern';
          base.npcRoster.tomas.locationTh = 'โรงเตี๊ยมฮาร์ธไฟร์ เอลเดอร์มัวร์';
        }
      }

      if (saveData.storyFlags?.rescuedGuard) {
        if (base.npcRoster.tomas) {
          base.npcRoster.tomas.status = 'rescued';
        }
      }

      return base;
    }

    // Rehydrate and merge existing worldState with updated canonical definitions
    const mergedRoster: Record<string, NPCStatusRecord> = { ...existing.npcRoster };
    for (const [npcId, baseNpc] of Object.entries(base.npcRoster)) {
      if (!mergedRoster[npcId]) {
        mergedRoster[npcId] = { ...baseNpc };
      } else {
        const savedNpc = mergedRoster[npcId];
        mergedRoster[npcId] = {
          ...baseNpc,
          status: savedNpc.status ?? baseNpc.status,
          locationEn: savedNpc.status !== 'alive' ? (savedNpc.locationEn || baseNpc.locationEn) : baseNpc.locationEn,
          locationTh: savedNpc.status !== 'alive' ? (savedNpc.locationTh || baseNpc.locationTh) : baseNpc.locationTh,
          opinionEn: savedNpc.opinionEn || baseNpc.opinionEn,
          opinionTh: savedNpc.opinionTh || baseNpc.opinionTh
        };
      }
    }

    const existingEvents = Array.isArray(existing.activeEvents) ? existing.activeEvents : [];
    const eventIds = new Set(existingEvents.map(e => e.id));
    const mergedEvents = [...existingEvents];
    for (const baseEv of base.activeEvents) {
      if (!eventIds.has(baseEv.id)) {
        mergedEvents.push(baseEv);
      }
    }

    // Merge Exploration State
    const existingExploration = existing.explorationState;
    const baseExploration = base.explorationState!;
    const mergedExploration: ExplorationState = {
      discoveredRegionIds: Array.isArray(existingExploration?.discoveredRegionIds)
        ? Array.from(new Set([...baseExploration.discoveredRegionIds, ...existingExploration.discoveredRegionIds]))
        : baseExploration.discoveredRegionIds,
      discoveredSubLocationIds: Array.isArray(existingExploration?.discoveredSubLocationIds)
        ? Array.from(new Set([...baseExploration.discoveredSubLocationIds, ...existingExploration.discoveredSubLocationIds]))
        : baseExploration.discoveredSubLocationIds,
      rumoredSubLocationIds: Array.isArray(existingExploration?.rumoredSubLocationIds)
        ? Array.from(new Set([...baseExploration.rumoredSubLocationIds, ...existingExploration.rumoredSubLocationIds]))
        : baseExploration.rumoredSubLocationIds,
      discoveredSecretIds: Array.isArray(existingExploration?.discoveredSecretIds)
        ? Array.from(new Set([...baseExploration.discoveredSecretIds, ...existingExploration.discoveredSecretIds]))
        : baseExploration.discoveredSecretIds,
      fogOfWar: { ...baseExploration.fogOfWar, ...(existingExploration?.fogOfWar || {}) },
      regionExplorationPct: { ...baseExploration.regionExplorationPct, ...(existingExploration?.regionExplorationPct || {}) },
      inspectedPOIs: Array.isArray(existingExploration?.inspectedPOIs) ? existingExploration.inspectedPOIs : []
    };

    // Merge Investigation Journal
    const existingJournal = existing.investigationJournal;
    const baseJournal = base.investigationJournal!;
    const mergedMysteries: Record<string, Mystery> = { ...baseJournal.mysteries };
    if (existingJournal?.mysteries) {
      for (const [mid, m] of Object.entries(existingJournal.mysteries)) {
        if (mergedMysteries[mid]) {
          mergedMysteries[mid] = {
            ...mergedMysteries[mid],
            status: m.status ?? mergedMysteries[mid].status,
            discoveredClueIds: Array.isArray(m.discoveredClueIds) ? m.discoveredClueIds : [],
            chosenDeductionId: m.chosenDeductionId,
            resolvedAt: m.resolvedAt
          };
        } else {
          mergedMysteries[mid] = m;
        }
      }
    }
    const mergedJournal: InvestigationJournal = {
      clues: { ...baseJournal.clues, ...(existingJournal?.clues || {}) },
      mysteries: mergedMysteries,
      unlockedRumorIds: Array.isArray(existingJournal?.unlockedRumorIds) ? existingJournal.unlockedRumorIds : []
    };

    // Merge Faction Diplomacy
    const mergedDiplomacy: Record<string, FactionDiplomacyRecord> = {
      ...base.factionDiplomacy,
      ...(existing.factionDiplomacy || {})
    };

    // Merge World Event Chains
    const existingChains = Array.isArray(existing.worldEventChains) ? existing.worldEventChains : [];
    const chainIds = new Set(existingChains.map(c => c.id));
    const mergedChains = [...existingChains];
    for (const baseChain of (base.worldEventChains || [])) {
      if (!chainIds.has(baseChain.id)) {
        mergedChains.push(baseChain);
      }
    }

    // Merge Delayed Consequences
    const existingDCs = Array.isArray(existing.delayedConsequences) ? existing.delayedConsequences : [];
    const dcIds = new Set(existingDCs.map(c => c.id));
    const mergedDCs = [...existingDCs];
    for (const baseDC of (base.delayedConsequences || [])) {
      if (!dcIds.has(baseDC.id)) {
        mergedDCs.push(baseDC);
      }
    }

    return {
      ...base,
      villageStatus: existing.villageStatus ?? base.villageStatus,
      corruptionLevel: typeof existing.corruptionLevel === 'number' ? existing.corruptionLevel : base.corruptionLevel,
      aetherResonance: typeof existing.aetherResonance === 'number' ? existing.aetherResonance : base.aetherResonance,
      npcRoster: mergedRoster,
      factionControl: { ...base.factionControl, ...(existing.factionControl || {}) },
      factionInfluence: { ...base.factionInfluence, ...(existing.factionInfluence || {}) },
      majorEnemiesDefeated: Array.isArray(existing.majorEnemiesDefeated) ? existing.majorEnemiesDefeated : base.majorEnemiesDefeated,
      activeEvents: mergedEvents,
      unlockedShortcuts: Array.isArray(existing.unlockedShortcuts) ? existing.unlockedShortcuts : base.unlockedShortcuts,
      syndicateAmbushRisk: typeof existing.syndicateAmbushRisk === 'number' ? existing.syndicateAmbushRisk : base.syndicateAmbushRisk,
      completedQuestOutcomes: existing.completedQuestOutcomes || base.completedQuestOutcomes,
      playerDecisions: Array.isArray(existing.playerDecisions) ? existing.playerDecisions : base.playerDecisions,
      explorationState: mergedExploration,
      investigationJournal: mergedJournal,
      factionDiplomacy: mergedDiplomacy,
      worldEventChains: mergedChains,
      worldPressure: typeof existing.worldPressure === 'number' ? existing.worldPressure : base.worldPressure,
      delayedConsequences: mergedDCs,
      marketStates: existing.marketStates ? { ...base.marketStates, ...existing.marketStates } : base.marketStates,
      travelState: existing.travelState ? { ...base.travelState, ...existing.travelState } : base.travelState
    };
  }

  /**
   * Calculates gameplay modifiers, merchant prices, training unlocks, and hazards
   * based on current faction reputation.
   */
  public static getFactionPerks(reputation: Record<string, number>): FactionGameplayPerks {
    const village = reputation.village ?? 0;
    const guild = reputation.guild ?? 0;
    const outlaws = reputation.outlaws ?? 0;
    const cult = reputation.cult ?? 0;

    return {
      // Village
      villageFriendly: village >= 15,
      villageSuppliesDiscountPct: village >= 20 ? 15 : village >= 10 ? 5 : 0,
      villageRumorsUnlocked: village >= 10,

      // Guild
      guildEliteEquipmentUnlocked: guild >= 20,
      guildTrainingDiscountPct: guild >= 20 ? 20 : guild >= 10 ? 10 : 0,
      guildBountiesUnlocked: guild >= 15,

      // Syndicate
      syndicateBlackMarketUnlocked: outlaws >= 10,
      syndicateContrabandUnlocked: outlaws >= 20,
      syndicateHostile: outlaws < -10,
      syndicatePricePenaltyPct: outlaws < -10 ? 25 : outlaws < 0 ? 10 : 0,
      syndicateAmbushRiskPct: outlaws < -20 ? 40 : outlaws < -10 ? 25 : 0,

      // Cult
      cultForbiddenLoreUnlocked: cult >= 15,
      cultDarkAetherTradeUnlocked: cult >= 25,
      cultInquisitionHostility: cult >= 20 // Helping cult angers Paladins/Guild
    };
  }

  /**
   * Records a significant narrative decision made by the player/party,
   * stamping it into persistent history.
   */
  public static recordLegacyDecision(
    saveData: GameSaveData,
    decision: {
      id: string;
      titleEn: string;
      titleTh: string;
      choiceEn: string;
      choiceTh: string;
      consequenceEn: string;
      consequenceTh: string;
    }
  ): GameSaveData {
    const ws = this.ensureWorldState(saveData);
    const existingIndex = ws.playerDecisions.findIndex(d => d.id === decision.id);

    const record: PlayerLegacyDecision = {
      ...decision,
      timestamp: Date.now()
    };

    const updatedDecisions = existingIndex >= 0
      ? ws.playerDecisions.map((d, i) => i === existingIndex ? record : d)
      : [...ws.playerDecisions, record];

    return {
      ...saveData,
      worldState: {
        ...ws,
        playerDecisions: updatedDecisions
      }
    };
  }

  /**
   * Applies an outcome to a multi-stage quest, mutating stage progress,
   * recording fail-forward complications or triumphal branches, and reflecting
   * in the world state.
   */
  public static advanceQuestStage(
    saveData: GameSaveData,
    questId: string,
    stageNumber: number,
    approachId?: string,
    outcome: 'triumph' | 'partial_success' | 'compromised' | 'failed' = 'triumph',
    consequenceEn: string = '',
    consequenceTh: string = ''
  ): GameSaveData {
    const ws = this.ensureWorldState(saveData);
    const quest = saveData.quests[questId];
    if (!quest) return saveData;

    const maxStages = quest.maxStages || 3;
    const isFinalStage = stageNumber >= maxStages;

    const updatedQuest = {
      ...quest,
      currentStage: Math.min(maxStages, stageNumber),
      chosenBranch: approachId || quest.chosenBranch,
      outcome: isFinalStage ? outcome : quest.outcome,
      status: isFinalStage 
        ? (outcome === 'failed' ? ('failed' as const) : ('completed' as const))
        : ('active' as const),
      consequenceEn: consequenceEn || quest.consequenceEn,
      consequenceTh: consequenceTh || quest.consequenceTh
    };

    // If final stage, record in world state
    const updatedOutcomes = { ...ws.completedQuestOutcomes };
    if (isFinalStage) {
      updatedOutcomes[questId] = {
        outcome,
        chosenBranch: approachId || 'standard',
        consequenceEn,
        consequenceTh
      };
    }

    return {
      ...saveData,
      quests: {
        ...saveData.quests,
        [questId]: updatedQuest
      },
      worldState: {
        ...ws,
        completedQuestOutcomes: updatedOutcomes
      }
    };
  }

  /**
   * Evaluates if a dynamic road encounter occurs (e.g. Syndicate Ambush from bad rep,
   * Guild Patrol offering medical aid, or roaming Aether anomaly).
   */
  public static checkRandomWorldEncounter(
    saveData: GameSaveData
  ): {
    isEncounter: boolean;
    type: 'syndicate_ambush' | 'guild_patrol' | 'refugee_caravan' | 'corrupted_anomaly';
    titleEn: string;
    titleTh: string;
    descEn: string;
    descTh: string;
    enemyId?: string;
  } | null {
    const perks = this.getFactionPerks(saveData.reputation);
    const rng = Math.random() * 100;

    // Hostile Syndicate ambush check
    if (perks.syndicateHostile && rng < perks.syndicateAmbushRiskPct) {
      return {
        isEncounter: true,
        type: 'syndicate_ambush',
        titleEn: 'Syndicate Hit Squad Ambush!',
        titleTh: 'การซุ่มโจมตีของหน่วยสังหารสมาคมเงามืด!',
        descEn: 'The Whispering Baron remembers your defiance. Shadowy corsairs leap from the crags with poisoned daggers drawn!',
        descTh: 'บารอนผู้กระซิบไม่เคยลืมศัตรู... มือสังหารในเงามืดกระโจนลงมาจากชะง่อนผาพร้อมกริชอาบยาพิษ!',
        enemyId: 'bandit_scout'
      };
    }

    // Friendly Adventurers Guild patrol giving field rations
    if (perks.guildBountiesUnlocked && rng < 18) {
      return {
        isEncounter: true,
        type: 'guild_patrol',
        titleEn: 'Guild Ranger Patrol Greetings',
        titleTh: 'หน่วยลาดตระเวนกิลด์เข้ามาทักทาย',
        descEn: 'A patrol of Aetherian Guild Rangers salutes your colors and shares trail rations (+15 HP to active party).',
        descTh: 'หน่วยพรานแห่งกิลด์นักผจญภัยทำความเคารพตราประจำตัวคุณ และแบ่งปันเสบียงเดินป่า (+15 HP แก่ทุกคนในปาร์ตี้)'
      };
    }

    return null;
  }

  // ==========================================
  // PHASE 7: LIVING WORLD & EXPLORATION ENGINE
  // ==========================================

  /**
   * Fully explores a sub-location, lifting the fog of war and updating regional progress.
   */
  public static discoverSubLocation(saveData: GameSaveData, subLocationId: string): GameSaveData {
    const ws = this.ensureWorldState(saveData);
    const exp = ws.explorationState!;
    const isNew = exp.fogOfWar[subLocationId] !== 'explored';

    const updatedFog = { ...exp.fogOfWar, [subLocationId]: 'explored' as const };
    const updatedSubLocs = exp.discoveredSubLocationIds.includes(subLocationId)
      ? exp.discoveredSubLocationIds
      : [...exp.discoveredSubLocationIds, subLocationId];

    // Find parent region
    let parentRegionId = 'eldermoor';
    for (const reg of Object.values(DETAILED_WORLD_REGIONS)) {
      if (reg.locations.some(l => l.id === subLocationId)) {
        parentRegionId = reg.id;
        break;
      }
    }

    const updatedRegions = exp.discoveredRegionIds.includes(parentRegionId)
      ? exp.discoveredRegionIds
      : [...exp.discoveredRegionIds, parentRegionId];

    // Recalculate exploration percentage
    const regionDef = DETAILED_WORLD_REGIONS[parentRegionId];
    const totalSubLocs = regionDef ? regionDef.locations.length : 1;
    const exploredInRegion = regionDef 
      ? regionDef.locations.filter(l => updatedFog[l.id] === 'explored').length 
      : 1;
    const pct = Math.min(100, Math.round((exploredInRegion / totalSubLocs) * 100));

    const updatedPct = {
      ...exp.regionExplorationPct,
      [parentRegionId]: pct
    };

    // XP reward for new discoveries
    const updatedPlayer = isNew
      ? { ...saveData.player, xp: saveData.player.xp + 25 }
      : saveData.player;

    return {
      ...saveData,
      player: updatedPlayer,
      worldState: {
        ...ws,
        explorationState: {
          ...exp,
          discoveredRegionIds: updatedRegions,
          discoveredSubLocationIds: updatedSubLocs,
          fogOfWar: updatedFog,
          regionExplorationPct: updatedPct
        }
      }
    };
  }

  /**
   * Partially reveals a sub-location via rumor or scouting (shown with 'rumored' fog of war).
   */
  public static revealRumorLocation(saveData: GameSaveData, subLocationId: string): GameSaveData {
    const ws = this.ensureWorldState(saveData);
    const exp = ws.explorationState!;
    if (exp.fogOfWar[subLocationId] === 'explored') return saveData;

    return {
      ...saveData,
      worldState: {
        ...ws,
        explorationState: {
          ...exp,
          rumoredSubLocationIds: exp.rumoredSubLocationIds.includes(subLocationId)
            ? exp.rumoredSubLocationIds
            : [...exp.rumoredSubLocationIds, subLocationId],
          fogOfWar: {
            ...exp.fogOfWar,
            [subLocationId]: 'rumored'
          }
        }
      }
    };
  }

  /**
   * Marks a point of interest or environmental feature as inspected.
   */
  public static inspectPOI(saveData: GameSaveData, poiId: string): GameSaveData {
    const ws = this.ensureWorldState(saveData);
    const exp = ws.explorationState!;
    if (exp.inspectedPOIs.includes(poiId)) return saveData;

    return {
      ...saveData,
      worldState: {
        ...ws,
        explorationState: {
          ...exp,
          inspectedPOIs: [...exp.inspectedPOIs, poiId]
        }
      }
    };
  }

  /**
   * Gathers and unlocks a rumor, triggering linked locations, shortcuts, or clues.
   */
  public static unlockRumor(saveData: GameSaveData, rumorId: string): GameSaveData {
    const ws = this.ensureWorldState(saveData);
    const journal = ws.investigationJournal!;
    const rumor = GATHERABLE_RUMORS[rumorId];
    if (!rumor) return saveData;

    let nextState: GameSaveData = {
      ...saveData,
      worldState: {
        ...ws,
        investigationJournal: {
          ...journal,
          unlockedRumorIds: journal.unlockedRumorIds.includes(rumorId)
            ? journal.unlockedRumorIds
            : [...journal.unlockedRumorIds, rumorId]
        }
      }
    };

    if (rumor.unlockedLocationId) {
      nextState = this.revealRumorLocation(nextState, rumor.unlockedLocationId);
    }
    if (rumor.unlockedShortcutId) {
      const shortcuts = nextState.worldState?.unlockedShortcuts || [];
      if (!shortcuts.includes(rumor.unlockedShortcutId)) {
        nextState = {
          ...nextState,
          worldState: {
            ...nextState.worldState!,
            unlockedShortcuts: [...shortcuts, rumor.unlockedShortcutId]
          }
        };
      }
    }
    if (rumor.unlockedClueId) {
      nextState = this.discoverClue(nextState, rumor.unlockedClueId);
    }

    return nextState;
  }

  /**
   * Records a clue into the player's Investigation Journal and updates related mysteries.
   */
  public static discoverClue(saveData: GameSaveData, clueId: string): GameSaveData {
    const ws = this.ensureWorldState(saveData);
    const journal = ws.investigationJournal!;
    const canonicalClue = CANONICAL_CLUES[clueId];
    if (!canonicalClue) return saveData;

    const isNew = !journal.clues[clueId];
    const updatedClues = {
      ...journal.clues,
      [clueId]: {
        ...canonicalClue,
        discoveredAt: journal.clues[clueId]?.discoveredAt || Date.now()
      }
    };

    // Update mystery clue discovery
    const mystery = journal.mysteries[canonicalClue.mysteryId];
    let updatedMysteries = { ...journal.mysteries };
    if (mystery) {
      const updatedClueIds = mystery.discoveredClueIds.includes(clueId)
        ? mystery.discoveredClueIds
        : [...mystery.discoveredClueIds, clueId];

      const canDeduce = mystery.possibleDeductions.some(d =>
        d.requiredClueIds.every(cid => updatedClueIds.includes(cid))
      );

      const nextStatus = mystery.status === 'resolved'
        ? 'resolved'
        : (canDeduce ? ('deduced' as const) : ('investigating' as const));

      updatedMysteries[canonicalClue.mysteryId] = {
        ...mystery,
        status: nextStatus,
        discoveredClueIds: updatedClueIds
      };
    }

    const updatedPlayer = isNew
      ? { ...saveData.player, xp: saveData.player.xp + 30 }
      : saveData.player;

    return {
      ...saveData,
      player: updatedPlayer,
      worldState: {
        ...ws,
        investigationJournal: {
          ...journal,
          clues: updatedClues,
          mysteries: updatedMysteries
        }
      }
    };
  }

  /**
   * Resolves a mystery through player deduction, applying rich consequences and rewards.
   */
  public static deduceMystery(
    saveData: GameSaveData,
    mysteryId: string,
    deductionId: string
  ): { updatedState: GameSaveData; deduction: import('../types/worldState').MysteryDeduction } | null {
    const ws = this.ensureWorldState(saveData);
    const journal = ws.investigationJournal!;
    const mystery = journal.mysteries[mysteryId];
    if (!mystery) return null;

    const deduction = mystery.possibleDeductions.find(d => d.id === deductionId);
    if (!deduction) return null;

    // Check prerequisites
    const hasAllClues = deduction.requiredClueIds.every(cid =>
      mystery.discoveredClueIds.includes(cid)
    );
    if (!hasAllClues) return null;

    // Apply rewards
    let nextPlayer = {
      ...saveData.player,
      xp: saveData.player.xp + deduction.rewardXp,
      gold: saveData.player.gold + (deduction.rewardGold || 0)
    };

    let nextReputation = { ...saveData.reputation };
    if (deduction.rewardReputation) {
      const repKey = deduction.rewardReputation.factionId;
      nextReputation[repKey] = (nextReputation[repKey] || 0) + deduction.rewardReputation.amount;
    }

    let nextStoryFlags = { ...saveData.storyFlags };
    if (deduction.rewardStoryFlag) {
      nextStoryFlags[deduction.rewardStoryFlag] = true;
    }

    const updatedMystery: Mystery = {
      ...mystery,
      status: 'resolved',
      chosenDeductionId: deductionId,
      resolvedAt: Date.now()
    };

    const recordDecision: PlayerLegacyDecision = {
      id: `decision_mystery_${mysteryId}`,
      titleEn: mystery.titleEn,
      titleTh: mystery.titleTh,
      choiceEn: deduction.titleEn,
      choiceTh: deduction.titleTh,
      consequenceEn: deduction.consequenceEn,
      consequenceTh: deduction.consequenceTh,
      timestamp: Date.now()
    };

    let nextCorruption = ws.corruptionLevel;
    if (typeof deduction.corruptionChange === 'number') {
      nextCorruption = Math.max(0, Math.min(100, ws.corruptionLevel + deduction.corruptionChange));
    }

    let nextVillageStatus = ws.villageStatus;
    if (deduction.villageStatusChange) {
      nextVillageStatus = deduction.villageStatusChange;
    }

    let updatedState: GameSaveData = {
      ...saveData,
      player: nextPlayer,
      reputation: nextReputation,
      storyFlags: nextStoryFlags,
      worldState: {
        ...ws,
        corruptionLevel: nextCorruption,
        villageStatus: nextVillageStatus,
        playerDecisions: [...ws.playerDecisions.filter(d => d.id !== recordDecision.id), recordDecision],
        investigationJournal: {
          ...journal,
          mysteries: {
            ...journal.mysteries,
            [mysteryId]: updatedMystery
          }
        }
      }
    };

    return { updatedState, deduction };
  }

  /**
   * Advances a multi-stage world event chain, escalating crisis or resolving tension.
   */
  public static advanceWorldEventChain(
    saveData: GameSaveData,
    chainId: string,
    targetStepIndex?: number
  ): GameSaveData {
    const ws = this.ensureWorldState(saveData);
    const chains = ws.worldEventChains || [];
    const chainIndex = chains.findIndex(c => c.id === chainId);
    if (chainIndex < 0) return saveData;

    const chain = chains[chainIndex];
    const nextStep = typeof targetStepIndex === 'number' 
      ? targetStepIndex 
      : chain.currentStepIndex + 1;

    const isFinal = nextStep >= chain.totalSteps - 1;
    const stepDef = chain.steps[nextStep] || chain.steps[chain.steps.length - 1];

    const updatedChain: WorldEventChain = {
      ...chain,
      currentStepIndex: Math.min(chain.totalSteps - 1, nextStep),
      currentSeverity: stepDef ? stepDef.severity : chain.currentSeverity,
      status: isFinal ? 'escalated' : 'active'
    };

    const updatedChains = [...chains];
    updatedChains[chainIndex] = updatedChain;

    const newWorldPressure = this.calculateWorldPressure(ws.corruptionLevel, updatedChains);

    return {
      ...saveData,
      worldState: {
        ...ws,
        worldEventChains: updatedChains,
        worldPressure: newWorldPressure
      }
    };
  }

  /**
   * Updates diplomatic relations between factions (alliance, neutrality, war).
   */
  public static updateFactionDiplomacy(
    saveData: GameSaveData,
    factionId: string,
    relation: import('../types/worldState').FactionDiplomacyRelation,
    tensionDelta: number = 0,
    powerDelta: number = 0
  ): GameSaveData {
    const ws = this.ensureWorldState(saveData);
    const diplomacy = ws.factionDiplomacy || {};
    const record = diplomacy[factionId];
    if (!record) return saveData;

    const updatedRecord: FactionDiplomacyRecord = {
      ...record,
      relation,
      tension: Math.max(0, Math.min(100, record.tension + tensionDelta)),
      power: Math.max(0, Math.min(100, record.power + powerDelta))
    };

    return {
      ...saveData,
      worldState: {
        ...ws,
        factionDiplomacy: {
          ...diplomacy,
          [factionId]: updatedRecord
        }
      }
    };
  }

  /**
   * Adjusts tension and power for a faction without changing diplomatic relation.
   */
  public static adjustFactionDiplomacy(
    saveData: GameSaveData,
    factionId: string,
    tensionDelta: number,
    powerDelta: number
  ): GameSaveData {
    const ws = this.ensureWorldState(saveData);
    const diplomacy = ws.factionDiplomacy || {};
    const record = diplomacy[factionId];
    if (!record) return saveData;
    return this.updateFactionDiplomacy(saveData, factionId, record.relation, tensionDelta, powerDelta);
  }

  /**
   * Computes effective threat and tactical modifiers for a region, combining base threat,
   * active world events, corruption level, and faction hostility.
   */
  public static getAreaDanger(
    regionId: string,
    worldState: WorldState,
    reputation: Record<string, number>
  ): AreaDangerInfo {
    const region = DETAILED_WORLD_REGIONS[regionId];
    const baseThreat = region ? region.threatLevel : 1;

    // Severity from active events in this region
    let eventModifier = 0;
    for (const ev of worldState.activeEvents) {
      if (ev.affectedRegionId === regionId && ev.active) {
        if (ev.severity === 'crisis') eventModifier += 3;
        else if (ev.severity === 'high') eventModifier += 2;
        else if (ev.severity === 'medium') eventModifier += 1;
      }
    }

    // World event chains modifier
    for (const chain of (worldState.worldEventChains || [])) {
      if (chain.affectedRegionId === regionId && chain.status === 'active') {
        if (chain.currentSeverity === 'crisis') eventModifier += 2;
        else if (chain.currentSeverity === 'high') eventModifier += 1;
      }
    }

    // High corruption continental surge
    const corruptionMod = worldState.corruptionLevel > 60 ? 1 : 0;

    const effectiveThreat = Math.max(1, Math.min(6, baseThreat + eventModifier + corruptionMod));
    const worldPressure = worldState.worldPressure ?? this.calculateWorldPressure(worldState.corruptionLevel, worldState.worldEventChains || []);

    const dangerDifference = effectiveThreat - baseThreat;
    const enemyDamageMultiplier = Number((1 + Math.max(0, dangerDifference * 0.15)).toFixed(2));
    const hazardCheckDCModifier = Math.max(0, dangerDifference * 2);

    let modifierEn = 'Normal wilderness conditions. Standard hazard parameters.';
    let modifierTh = 'สภาพแวดล้อมปกติ ไม่มีภัยพิบัติผิดธรรมชาติ';

    if (dangerDifference > 0) {
      modifierEn = `High Danger Surge (+${Math.round((enemyDamageMultiplier - 1) * 100)}% enemy damage, +${hazardCheckDCModifier} check DC)`;
      modifierTh = `ภัยคุกคามพุ่งสูง (ศัตรูโจมตีแรงขึ้น +${Math.round((enemyDamageMultiplier - 1) * 100)}%, ความยาก DC +${hazardCheckDCModifier})`;
    } else if (worldState.villageStatus === 'prospering' && regionId === 'eldermoor') {
      modifierEn = 'Protected Haven: Safe travel corridor and rested stamina.';
      modifierTh = 'เขตปลอดภัยสงบสุข: มีการคุ้มกันเข้มงวดและถนนหนทางราบรื่น';
    }

    return {
      regionId,
      baseThreat,
      effectiveThreat,
      worldPressure,
      dangerModifierDescEn: modifierEn,
      dangerModifierDescTh: modifierTh,
      enemyDamageMultiplier,
      hazardCheckDCModifier
    };
  }

  /**
   * Calculates overall continental world pressure from corruption and event chains.
   */
  public static calculateWorldPressure(
    corruptionLevel: number,
    chains: WorldEventChain[]
  ): number {
    let pressure = Math.round(corruptionLevel * 0.5);
    for (const c of chains) {
      if (c.status === 'active') {
        pressure += c.pressureContribution;
      }
    }
    return Math.max(0, Math.min(100, pressure));
  }
}
