/**
 * Chronicles of Aetheria - Stage Engine
 * Central runtime for executing data-driven stages, evaluating prerequisites,
 * applying World State consequences, triggering contextual random encounters,
 * and maintaining seamless compatibility with D20 rolls, Combat, and Quests.
 */

import { GameSaveData, Language, Companion, StatusEffectType } from '../types/game';
import { StageDefinition, StageChoice, StageOutcome } from '../types/stage';
import { STAGE_REGISTRY } from '../data/stages';
import { WorldStateEngine } from './worldStateEngine';
import { GAME_ITEMS } from '../data/items';
import { COMPREHENSIVE_QUESTS } from '../data/quests';
import { CompanionIntelligenceEngine } from './companionIntelligenceEngine';
import { StatusEffectEngine } from './statusEffectEngine';
import { DelayedConsequenceEngine } from './delayedConsequenceEngine';

export class StageEngine {
  /**
   * Retrieves a stage definition by ID.
   */
  public static getStage(stageId: string): StageDefinition | null {
    return STAGE_REGISTRY[stageId] || null;
  }

  /**
   * Checks whether a stage satisfies all prerequisites against the current game state.
   */
  public static isStageAvailable(stage: StageDefinition, gameState: GameSaveData): boolean {
    if (!stage.prerequisites) return true;
    const prereq = stage.prerequisites;

    if (prereq.minLevel && gameState.player.level < prereq.minLevel) {
      return false;
    }

    if (prereq.requiredStoryFlags && prereq.requiredStoryFlags.length > 0) {
      const hasAll = prereq.requiredStoryFlags.every(flag => Boolean(gameState.storyFlags?.[flag]));
      if (!hasAll) return false;
    }

    if (prereq.forbiddenStoryFlags && prereq.forbiddenStoryFlags.length > 0) {
      const hasAnyForbidden = prereq.forbiddenStoryFlags.some(flag => Boolean(gameState.storyFlags?.[flag]));
      if (hasAnyForbidden) return false;
    }

    if (prereq.requiredQuestId) {
      const quest = gameState.quests?.[prereq.requiredQuestId];
      if (!quest) return false;
      if (prereq.requiredQuestStatus && quest.status !== prereq.requiredQuestStatus) {
        return false;
      }
    }

    if (prereq.minFactionRep) {
      const rep = gameState.reputation?.[prereq.minFactionRep.factionId] ?? 0;
      if (rep < prereq.minFactionRep.minRep) return false;
    }

    if (prereq.maxFactionRep) {
      const rep = gameState.reputation?.[prereq.maxFactionRep.factionId] ?? 0;
      if (rep > prereq.maxFactionRep.maxRep) return false;
    }

    if (prereq.requiredCompanionId) {
      const hasCompanion = gameState.party.some(c => c.id === prereq.requiredCompanionId);
      if (!hasCompanion) return false;
    }

    const ws = WorldStateEngine.ensureWorldState(gameState);
    if (prereq.minCorruptionLevel && ws.corruptionLevel < prereq.minCorruptionLevel) {
      return false;
    }
    if (prereq.maxCorruptionLevel && ws.corruptionLevel > prereq.maxCorruptionLevel) {
      return false;
    }

    if (prereq.requiredItemId) {
      const hasItem = gameState.inventory.some(i => i.id === prereq.requiredItemId && (i.quantity ?? 1) > 0);
      if (!hasItem) return false;
    }

    if (prereq.customCondition && !prereq.customCondition(gameState)) {
      return false;
    }

    return true;
  }

  /**
   * Retrieves all currently active and available stages for a given location.
   */
  public static getAvailableStagesForLocation(
    regionId: string,
    locationId: string,
    gameState: GameSaveData
  ): StageDefinition[] {
    return Object.values(STAGE_REGISTRY).filter(stage => {
      if (stage.regionId !== regionId) return false;
      if (stage.locationId !== locationId) return false;
      return this.isStageAvailable(stage, gameState);
    });
  }

  /**
   * Mulberry32 PRNG for deterministic wilderness encounter rolls.
   */
  public static createDeterministicRNG(seed: number): () => number {
    let s = (seed | 0) + 0x6D2B79F5;
    return () => {
      s = Math.imul(s ^ (s >>> 15), 1 | s);
      s = (s + Math.imul(s ^ (s >>> 7), 61 | s)) ^ s;
      return ((s ^ (s >>> 14)) >>> 0) / 4294967296;
    };
  }

  /**
   * Evaluates contextual conditions to determine if a dynamic random encounter should trigger.
   * Uses deterministic PRNG driven by Campaign Seed + Region to prevent re-render flicker.
   */
  public static getContextualRandomEncounter(
    gameState: GameSaveData,
    regionId: string,
    deterministicRng?: () => number
  ): StageDefinition | null {
    const ws = WorldStateEngine.ensureWorldState(gameState);
    const perks = WorldStateEngine.getFactionPerks(gameState.reputation);
    
    let roll: number;
    if (deterministicRng) {
      roll = deterministicRng() * 100;
    } else {
      let seed = (gameState.campaignSeed ?? 1337) ^ ((gameState.campConversationIndex || 1) * 31);
      for (let i = 0; i < regionId.length; i++) {
        seed = (Math.imul(seed, 37) + regionId.charCodeAt(i)) | 0;
      }
      const rng = this.createDeterministicRNG(seed >>> 0);
      roll = rng() * 100;
    }

    // 1. Hostile Syndicate ambush (Triggered if syndicate hostile and in dangerous regions)
    if (perks.syndicateHostile && (regionId === 'black_hollow' || regionId === 'aetherwood')) {
      if (roll < perks.syndicateAmbushRiskPct) {
        return STAGE_REGISTRY['stage_encounter_syndicate_ambush'] || null;
      }
    }

    // 2. High Corruption Blight Anomaly (If corruption > 45 in Aetherwood or Corrupted Scar)
    if (ws.corruptionLevel > 45 && (regionId === 'aetherwood' || regionId === 'corrupted_scar')) {
      if (roll < 30) {
        return STAGE_REGISTRY['stage_encounter_aether_blight_anomaly'] || null;
      }
    }

    // 3. Guild Ranger Patrol (If high guild rep in forest or outpost)
    if (perks.guildBountiesUnlocked && (regionId === 'guild_outpost' || regionId === 'eldermoor')) {
      if (roll < 20) {
        return STAGE_REGISTRY['stage_encounter_guild_patrol'] || null;
      }
    }

    // 4. Wandering Merchant on trade roads (Eldermoor / Guild)
    if (regionId === 'eldermoor' && roll < 15) {
      return STAGE_REGISTRY['stage_encounter_wandering_merchant'] || null;
    }

    return null;
  }

  /**
   * Applies all effects of a stage outcome cleanly into GameSaveData,
   * stamping World State changes, rewards, penalties, and unlocking new stages.
   */
  public static applyStageOutcome(
    outcome: StageOutcome,
    gameState: GameSaveData,
    language: Language
  ): {
    updatedState: GameSaveData;
    toastMessage: string | null;
    nextStageId?: string;
    combatConfig?: any;
    storyNodeId?: string;
  } {
    let nextState = { ...gameState };
    const baseWs = WorldStateEngine.ensureWorldState(nextState);
    let ws = {
      ...baseWs,
      npcRoster: { ...baseWs.npcRoster },
      factionControl: { ...baseWs.factionControl },
      factionInfluence: { ...baseWs.factionInfluence },
      majorEnemiesDefeated: [...baseWs.majorEnemiesDefeated],
      activeEvents: [...baseWs.activeEvents],
      unlockedShortcuts: [...baseWs.unlockedShortcuts],
      completedQuestOutcomes: { ...baseWs.completedQuestOutcomes },
      playerDecisions: [...baseWs.playerDecisions]
    };
    const toasts: string[] = [];

    // 1. REWARDS
    if (outcome.rewards) {
      const { xp, gold, items, skillPoints } = outcome.rewards;
      if (xp) {
        nextState.player = { ...nextState.player, xp: nextState.player.xp + xp };
        toasts.push(`+${xp} XP`);
      }
      if (gold) {
        nextState.player = { ...nextState.player, gold: nextState.player.gold + gold };
        toasts.push(`+${gold} Gold`);
      }
      if (skillPoints) {
        nextState.player = {
          ...nextState.player,
          skillPoints: (nextState.player.skillPoints ?? 0) + skillPoints
        };
        toasts.push(`+${skillPoints} Skill Point`);
      }
      if (items && items.length > 0) {
        const updatedInv = [...nextState.inventory];
        items.forEach(itemId => {
          const itemDef = GAME_ITEMS[itemId];
          if (itemDef) {
            const existing = updatedInv.find(i => i.id === itemId);
            if (existing) {
              existing.quantity = (existing.quantity || 1) + 1;
            } else {
              updatedInv.push({ ...itemDef, quantity: 1 });
            }
            toasts.push(language === 'th' ? `+ ได้รับ ${itemDef.nameFallbackTh}` : `+ Acquired ${itemDef.nameFallbackEn}`);
          }
        });
        nextState.inventory = updatedInv;
      }
    }

    // 2. PENALTIES
    if (outcome.penalties) {
      const { hpLoss, mpLoss, goldLoss, inflictStatus } = outcome.penalties;
      if (goldLoss && goldLoss > 0) {
        nextState.player = {
          ...nextState.player,
          gold: Math.max(0, nextState.player.gold - goldLoss)
        };
        toasts.push(`-${goldLoss} Gold`);
      }
      if (hpLoss && hpLoss > 0) {
        const nextHp = Math.max(1, nextState.player.hp - hpLoss);
        nextState.player = { ...nextState.player, hp: nextHp };
        // Apply to party
        nextState.party = nextState.party.map(c => ({
          ...c,
          hp: Math.max(1, c.hp - Math.round(hpLoss * 0.7))
        }));
        toasts.push(`-${hpLoss} HP`);
      }
      if (mpLoss && mpLoss > 0) {
        nextState.player = {
          ...nextState.player,
          mp: Math.max(0, nextState.player.mp - mpLoss)
        };
        toasts.push(`-${mpLoss} MP`);
      }
      if (inflictStatus) {
        const rawType = inflictStatus as string;
        const statusType: StatusEffectType = (rawType === 'poisoned' ? 'poison' : rawType) as StatusEffectType;
        const currentEffects = nextState.player.statusEffects || [];
        nextState.player = {
          ...nextState.player,
          statusEffects: StatusEffectEngine.addStatusEffect(
            { statusEffects: [...currentEffects] },
            { type: statusType, duration: 3, power: 10 }
          )
        };
        toasts.push(language === 'th' ? `⚠️ ติดสถานะ ${statusType}` : `⚠️ Inflicted with ${statusType}`);
      }
    }

    // 3. FACTION EFFECTS
    if (outcome.factionEffects && outcome.factionEffects.length > 0) {
      const nextRep = { ...nextState.reputation };
      outcome.factionEffects.forEach(eff => {
        nextRep[eff.factionId] = (nextRep[eff.factionId] || 0) + eff.change;
        const facName = eff.factionId === 'village' ? (language === 'th' ? 'ชาวบ้านเอลเดอร์มัวร์' : 'Eldermoor Villagers')
          : eff.factionId === 'guild' ? (language === 'th' ? 'กิลด์นักผจญภัย' : 'Adventurers Guild')
          : eff.factionId === 'outlaws' ? (language === 'th' ? 'สมาคมเงามืด' : 'Black Hollow Syndicate')
          : (language === 'th' ? 'ลัทธิผลึกทมิฬ' : 'Aether Cult');
        toasts.push(
          eff.change > 0
            ? `🏆 ${facName} (+${eff.change})`
            : `⚠️ ${facName} (${eff.change})`
        );
      });
      nextState.reputation = nextRep;
    }

    // 4. COMPANION EFFECTS
    if (outcome.companionEffects && outcome.companionEffects.length > 0) {
      const updatedParty = nextState.party.map(c => {
        const eff = outcome.companionEffects!.find(e => e.companionId === c.id);
        if (eff) {
          const updatedComp = CompanionIntelligenceEngine.recordMemory(c, {
            type: eff.relationshipChange >= 0 ? 'quest_outcome' : 'disagreement',
            titleEn: eff.relationshipChange >= 0 ? 'Favored Choice' : 'Moral Disagreement',
            titleTh: eff.relationshipChange >= 0 ? 'การตัดสินใจที่เห็นพ้อง' : 'ความขัดแย้งทางอุดมการณ์',
            descriptionEn: eff.dialogueEn || (eff.relationshipChange >= 0 ? `${c.name} approved of your leadership decision.` : `${c.name} questioned your actions.`),
            descriptionTh: eff.dialogueTh || (eff.relationshipChange >= 0 ? `${c.name} เห็นชอบกับการตัดสินใจของคุณ` : `${c.name} เคลือบแคลงในการกระทำของคุณ`),
            approvalDelta: eff.relationshipChange
          });
          toasts.push(
            eff.relationshipChange > 0
              ? `✨ ${c.name} (+${eff.relationshipChange})`
              : `⚠️ ${c.name} (${eff.relationshipChange})`
          );
          if (eff.dialogueEn) {
            toasts.push(language === 'th' && eff.dialogueTh ? `"${eff.dialogueTh}"` : `"${eff.dialogueEn}"`);
          }
          return updatedComp;
        }
        return c;
      });
      nextState.party = updatedParty;
    }

    // 5. WORLD STATE EFFECTS
    if (outcome.worldStateEffects) {
      const wse = outcome.worldStateEffects;
      if (wse.villageStatus) {
        ws.villageStatus = wse.villageStatus;
      }
      if (wse.corruptionChange) {
        ws.corruptionLevel = Math.max(0, Math.min(100, ws.corruptionLevel + wse.corruptionChange));
        toasts.push(
          wse.corruptionChange < 0
            ? (language === 'th' ? `✨ ความเสื่อมทรามโลกลดลง (${wse.corruptionChange})` : `✨ Corruption reduced (${wse.corruptionChange})`)
            : (language === 'th' ? `⚠️ ความเสื่อมทรามโลกเพิ่มขึ้น (+${wse.corruptionChange})` : `⚠️ Corruption increased (+${wse.corruptionChange})`)
        );
      }
      if (wse.aetherChange) {
        ws.aetherResonance = Math.max(0, Math.min(100, ws.aetherResonance + wse.aetherChange));
      }
      if (wse.npcStatusUpdate) {
        const { npcId, status, locationEn, locationTh, opinionEn, opinionTh } = wse.npcStatusUpdate;
        if (ws.npcRoster[npcId]) {
          ws.npcRoster[npcId] = {
            ...ws.npcRoster[npcId],
            status,
            locationEn: locationEn || ws.npcRoster[npcId].locationEn,
            locationTh: locationTh || ws.npcRoster[npcId].locationTh,
            opinionEn: opinionEn || ws.npcRoster[npcId].opinionEn,
            opinionTh: opinionTh || ws.npcRoster[npcId].opinionTh
          };
        }
      }
      if (wse.legacyDecision) {
        nextState.worldState = ws;
        nextState = WorldStateEngine.recordLegacyDecision(nextState, wse.legacyDecision);
        ws = WorldStateEngine.ensureWorldState(nextState);
      }
      if (wse.unlockedLocationId) {
        if (!nextState.unlockedLocations.includes(wse.unlockedLocationId)) {
          nextState.unlockedLocations = [...nextState.unlockedLocations, wse.unlockedLocationId];
          toasts.push(language === 'th' ? '🗺️ ปลดล็อกดินแดนใหม่บนแผนที่โลก!' : '🗺️ New Region unlocked on World Map!');
        }
      }
      if (wse.unlockedShortcutId) {
        if (!ws.unlockedShortcuts.includes(wse.unlockedShortcutId)) {
          ws.unlockedShortcuts = [...ws.unlockedShortcuts, wse.unlockedShortcutId];
          toasts.push(language === 'th' ? '🗝️ ค้นพบเส้นทางลัดลับใหม่!' : '🗝️ Secret shortcut discovered!');
        }
      }
      if (wse.setStoryFlags) {
        nextState.storyFlags = {
          ...nextState.storyFlags,
          ...wse.setStoryFlags
        };
      }
      if (wse.discoveredSubLocationId) {
        nextState.worldState = ws;
        nextState = WorldStateEngine.discoverSubLocation(nextState, wse.discoveredSubLocationId);
        ws = WorldStateEngine.ensureWorldState(nextState);
        toasts.push(language === 'th' ? '🗺️ สำรวจและเปิดแผนที่พื้นที่ใหม่!' : '🗺️ Explored new location on map!');
      }
      if (wse.discoveredClueId) {
        nextState.worldState = ws;
        nextState = WorldStateEngine.discoverClue(nextState, wse.discoveredClueId);
        ws = WorldStateEngine.ensureWorldState(nextState);
        toasts.push(language === 'th' ? '🔍 ค้นพบเบาะแสการสืบสวนใหม่!' : '🔍 New investigation clue discovered!');
      }
      if (wse.unlockedRumorId) {
        nextState.worldState = ws;
        nextState = WorldStateEngine.unlockRumor(nextState, wse.unlockedRumorId);
        ws = WorldStateEngine.ensureWorldState(nextState);
        toasts.push(language === 'th' ? '👂 ได้ยินข่าวลือสำคัญในพื้นที่!' : '👂 Uncovered vital local rumor!');
      }
      if (wse.advancedEventChainId) {
        nextState.worldState = ws;
        nextState = WorldStateEngine.advanceWorldEventChain(nextState, wse.advancedEventChainId);
        ws = WorldStateEngine.ensureWorldState(nextState);
        toasts.push(language === 'th' ? '⚡ เหตุการณ์โลกมีความคืบหน้า!' : '⚡ World event advanced!');
      }
    }

    // 6. QUEST PROGRESS
    if (outcome.questProgress) {
      const qp = outcome.questProgress;
      const currentQuest = nextState.quests?.[qp.questId];
      const targetStageNum = currentQuest
        ? (currentQuest.currentStage ?? 1) + (qp.advanceStage ?? 1)
        : (qp.advanceStage || 2);

      nextState.worldState = ws;
      nextState = WorldStateEngine.advanceQuestStage(
        nextState,
        qp.questId,
        targetStageNum,
        undefined,
        qp.outcome || 'triumph',
        qp.consequenceEn || '',
        qp.consequenceTh || ''
      );
      ws = WorldStateEngine.ensureWorldState(nextState);
      toasts.push(language === 'th' ? '📜 ภารกิจมีความคืบหน้า!' : '📜 Quest Progress updated!');
    }

    // 7. UNLOCKS
    if (outcome.unlocks) {
      if (outcome.unlocks.locations) {
        outcome.unlocks.locations.forEach(loc => {
          if (!nextState.unlockedLocations.includes(loc)) {
            nextState.unlockedLocations = [...nextState.unlockedLocations, loc];
            toasts.push(language === 'th' ? '🗺️ ปลดล็อกดินแดนใหม่บนแผนที่โลก!' : '🗺️ New Region unlocked on World Map!');
          }
        });
      }
      if (outcome.unlocks.stages) {
        outcome.unlocks.stages.forEach(stg => {
          nextState.storyFlags = {
            ...nextState.storyFlags,
            [`stage_unlocked_${stg}`]: true
          };
          toasts.push(language === 'th' ? '🔓 ปลดล็อกด่านการผจญภัยใหม่!' : '🔓 New Adventure Stage unlocked!');
        });
      }
      if (outcome.unlocks.codex) {
        outcome.unlocks.codex.forEach(c => {
          if (!nextState.unlockedCodexIds.includes(c)) {
            nextState.unlockedCodexIds = [...nextState.unlockedCodexIds, c];
            toasts.push(language === 'th' ? '📖 บันทึกคลังความรู้ใหม่!' : '📖 New Codex entry unlocked!');
          }
        });
      }
      if (outcome.unlocks.quests) {
        outcome.unlocks.quests.forEach(qid => {
          if (!nextState.quests[qid] && COMPREHENSIVE_QUESTS[qid]) {
            nextState.quests = {
              ...nextState.quests,
              [qid]: { ...COMPREHENSIVE_QUESTS[qid], status: 'active' }
            };
            toasts.push(language === 'th' ? `📜 ปลดล็อกภารกิจใหม่: ${COMPREHENSIVE_QUESTS[qid].titleTh}` : `📜 New Quest Discovered: ${COMPREHENSIVE_QUESTS[qid].titleEn}`);
          }
        });
      }
    }

    // 8. FAIL-FORWARD NARRATIVE
    if (outcome.failForward) {
      toasts.push(
        typeof outcome.failForward === 'string'
          ? outcome.failForward
          : (language === 'th' ? '✓ มีทางไปต่อแม้ล้มเหลว (Fail-Forward)' : '✓ Fail-Forward: Progress continues')
      );
    }

    // 9. DELAYED CONSEQUENCE
    if (outcome.delayedConsequence) {
      nextState.worldState = ws;
      nextState = DelayedConsequenceEngine.registerConsequence(nextState, outcome.delayedConsequence);
      ws = WorldStateEngine.ensureWorldState(nextState);
      toasts.push(language === 'th' ? '⏳ การตัดสินใจจะมีผลลัพธ์ตามมาในภายหลัง' : '⏳ Your actions will have lasting consequences...');
    }

    nextState.worldState = ws;

    return {
      updatedState: nextState,
      toastMessage: toasts.join(' • '),
      nextStageId: outcome.nextStageId,
      combatConfig: outcome.combatEncounter,
      storyNodeId: outcome.storyNodeId
    };
  }
}
