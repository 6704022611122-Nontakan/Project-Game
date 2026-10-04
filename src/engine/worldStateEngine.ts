/**
 * Chronicles of Aetheria - World State & Living Consequences Engine
 * Central authority for tracking persistent world reactions, faction diplomacy,
 * NPC status, fail-forward quest outcomes, and regional dynamic states.
 */

import { GameSaveData, Language } from '../types/game';
import { WorldState, VillageStatus, NPCState, WorldEvent, PlayerLegacyDecision } from '../types/worldState';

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
          nameEn: 'Mira the Herbalist',
          nameTh: 'มิรา นักสมุนไพร',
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
      playerDecisions: []
    };
  }

  /**
   * Ensures that GameSaveData contains an up-to-date and populated worldState.
   */
  public static ensureWorldState(saveData: GameSaveData): WorldState {
    if (saveData.worldState && saveData.worldState.npcRoster) {
      return saveData.worldState;
    }
    const base = this.createInitialWorldState();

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
}
