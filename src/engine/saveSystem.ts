/**
 * Chronicles of Aetheria - Save & Load System
 * Manages persistent storage with LocalStorage & schema integrity.
 */

import { GameSaveData, Item, Quest } from '../types/game';
import { StatusEffectEngine } from './statusEffectEngine';
import { findItem } from '../data/items';
import { forget, IN_APP, push } from '../appMode';
import { COMPREHENSIVE_QUESTS } from '../data/quests';
import { COMPANION_TEMPLATES } from '../data/companions';
import { RULES_VERSION, changeGear } from './rules';
import { WorldStateEngine } from './worldStateEngine';
import { STORY_GRAPH } from '../data/storyGraph';
import { STAGE_REGISTRY } from '../data/stages';

const SAVE_KEY = 'chronicles_of_aetheria_save_v1';
export const CURRENT_SAVE_VERSION = 3;

/** Blacksmith upgrades live on the item itself, so keep them when refreshing from the registry. */
const forgedStats = (item: any) => (item?.forgeLevel
  ? {
      forgeLevel: item.forgeLevel, atkBonus: item.atkBonus, defBonus: item.defBonus,
      nameFallbackEn: item.nameFallbackEn, nameFallbackTh: item.nameFallbackTh
    }
  : {});

export class SaveSystem {
  public static saveGame(data: GameSaveData): boolean {
    try {
      // Guard: do not overwrite save file with defeated or dead state
      if (data.player && (data.player.hp <= 0 || data.player.isDowned)) {
        console.warn('Blocked attempt to save game while player is downed or dead');
        return false;
      }

      // Normalize status effects prior to persisting
      const normalizedPlayer = data.player ? {
        ...data.player,
        statusEffects: StatusEffectEngine.normalizeStatusEffects(data.player.statusEffects)
      } : data.player;

      const normalizedParty = Array.isArray(data.party) ? data.party.map(c => ({
        ...c,
        statusEffects: StatusEffectEngine.normalizeStatusEffects(c.statusEffects)
      })) : [];

      const recentEventIds = Array.isArray(data.recentDynamicEventIds)
        ? data.recentDynamicEventIds.slice(0, 10)
        : [];

      const payload: GameSaveData = {
        ...data,
        version: CURRENT_SAVE_VERSION,
        campaignSeed: data.campaignSeed ?? 424242,
        recentDynamicEventIds: recentEventIds,
        coopCooldowns: data.coopCooldowns || data.combatState?.coopCooldowns || {},
        player: normalizedPlayer,
        party: normalizedParty,
        consumedChoiceIds: Array.isArray(data.consumedChoiceIds) ? data.consumedChoiceIds : [],
        timestamp: Date.now()
      };
      const raw = JSON.stringify(payload);
      localStorage.setItem(SAVE_KEY, raw);
      if (IN_APP) void push(raw);
      return true;
    } catch (e) {
      console.error('Save failed:', e);
      return false;
    }
  }

  public static loadGame(): GameSaveData | null {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return this.migrateSaveData(parsed);
    } catch (e) {
      console.error('Load failed (corrupted data):', e);
      return null;
    }
  }

  public static migrateSaveData(raw: any): GameSaveData | null {
    if (!raw || typeof raw !== 'object') return null;
    if (!raw.player || !raw.player.name) {
      console.warn('Corrupted save file detected; ignoring.');
      return null;
    }

    const parsed: any = { ...raw };

    // 1. Version Migration Check (Seamless forward compatibility without wiping)
    if (!parsed.version || parsed.version < CURRENT_SAVE_VERSION) {
      parsed.version = CURRENT_SAVE_VERSION;
    }

      // Ensure foundational arrays & primitives are initialized
      if (!Array.isArray(parsed.party)) parsed.party = [];
      if (!Array.isArray(parsed.waitingCompanions)) parsed.waitingCompanions = [];
      if (!Array.isArray(parsed.unlockedCodexIds)) parsed.unlockedCodexIds = ['codex_aetheria', 'codex_eldermoor'];
      if (!Array.isArray(parsed.consumedChoiceIds)) parsed.consumedChoiceIds = [];
      if (!Array.isArray(parsed.recentDynamicEventIds)) parsed.recentDynamicEventIds = [];
      parsed.recentDynamicEventIds = parsed.recentDynamicEventIds.slice(0, 10);
      if (typeof parsed.campaignSeed !== 'number') parsed.campaignSeed = 424242;
      if (!parsed.reputation || typeof parsed.reputation !== 'object') {
        parsed.reputation = { village: 20, guild: 10, outlaws: 0, cult: -40 };
      }
      if (!parsed.guildRank) parsed.guildRank = 'novice';
      if (!Array.isArray(parsed.unlockedLocations)) parsed.unlockedLocations = ['eldermoor', 'aetherwood'];
      
      // Ensure currentNodeId is valid in STORY_GRAPH or STAGE_REGISTRY; gracefully fall back if obsolete
      if (!parsed.currentNodeId || (!STORY_GRAPH[parsed.currentNodeId] && !STAGE_REGISTRY[parsed.currentNodeId])) {
        parsed.currentNodeId = 'village_hub';
      }
      if (!Array.isArray(parsed.visitedNodes)) parsed.visitedNodes = [parsed.currentNodeId];

      // Validate activeStageId if present
      if (parsed.activeStageId && !STAGE_REGISTRY[parsed.activeStageId]) {
        parsed.activeStageId = undefined;
        parsed.gameMode = 'story';
      }

      // Preserve Co-op Cooldowns
      parsed.coopCooldowns = parsed.coopCooldowns || parsed.combatState?.coopCooldowns || {};

      // 2. Authoritative Rehydration for Inventory (Merges latest GAME_ITEMS while preserving quantity & state)
      if (Array.isArray(parsed.inventory)) {
        parsed.inventory = parsed.inventory.map((savedItem: any) => {
          if (!savedItem || !savedItem.id) return savedItem;
          const registryItem = findItem(savedItem.id);
          if (registryItem) {
            return {
              ...registryItem,
              ...forgedStats(savedItem),
              quantity: savedItem.quantity ?? 1,
              isEquipped: savedItem.isEquipped ?? false
            };
          }
          return savedItem;
        }).filter(Boolean);
      } else {
        parsed.inventory = [];
      }

      // Rehydrate player equipment slots with fresh item definitions
      if (parsed.player?.equipment) {
        for (const slot of Object.keys(parsed.player.equipment)) {
          const eq = (parsed.player.equipment as any)[slot];
          if (eq && eq.id && findItem(eq.id)) {
            (parsed.player.equipment as any)[slot] = {
              ...findItem(eq.id),
              ...forgedStats(eq),
              quantity: eq.quantity ?? 1
            };
          }
        }
      }

      // Rehydrate equippedWeapon and equippedArmor directly
      if (parsed.player?.equippedWeapon && parsed.player.equippedWeapon.id && findItem(parsed.player.equippedWeapon.id)) {
        parsed.player.equippedWeapon = {
          ...findItem(parsed.player.equippedWeapon.id),
          ...forgedStats(parsed.player.equippedWeapon),
          quantity: parsed.player.equippedWeapon.quantity ?? 1
        };
      }
      if (parsed.player?.equippedArmor && parsed.player.equippedArmor.id && findItem(parsed.player.equippedArmor.id)) {
        parsed.player.equippedArmor = {
          ...findItem(parsed.player.equippedArmor.id),
          ...forgedStats(parsed.player.equippedArmor),
          quantity: parsed.player.equippedArmor.quantity ?? 1
        };
      }

      // Saves from before the D&D rules pass kept weapon damage outside of ATK.
      if (parsed.player && (parsed.rulesVersion || 1) < RULES_VERSION) {
        const weapon = parsed.player.equippedWeapon;
        if (weapon) {
          parsed.player.equippedWeapon = undefined;
          parsed.player = changeGear(parsed.player, 'weapon', weapon).hero;
        }
        parsed.rulesVersion = RULES_VERSION;
      }

      // Normalize player status effects
      if (parsed.player) {
        parsed.player.statusEffects = StatusEffectEngine.normalizeStatusEffects(parsed.player.statusEffects);
      }

      // 3. Authoritative Rehydration for Companions (Merges COMPANION_TEMPLATES definitions with player progress)
      const sanitizeAndRehydrateCompanion = (comp: any) => {
        if (!comp || typeof comp !== 'object') return comp;
        const tmpl = comp.id ? COMPANION_TEMPLATES[comp.id] : undefined;
        return {
          ...(tmpl || {}),
          ...comp,
          id: comp.id || tmpl?.id || 'companion_unknown',
          name: tmpl?.name ?? comp.name ?? 'Companion',
          classId: tmpl?.classId ?? comp.classId ?? 'fighter',
          portrait: tmpl?.portrait ?? comp.portrait ?? '🛡️',
          personalityEn: tmpl?.personalityEn ?? comp.personalityEn,
          personalityTh: tmpl?.personalityTh ?? comp.personalityTh,
          likesEn: tmpl?.likesEn ?? comp.likesEn,
          likesTh: tmpl?.likesTh ?? comp.likesTh,
          dislikesEn: tmpl?.dislikesEn ?? comp.dislikesEn,
          dislikesTh: tmpl?.dislikesTh ?? comp.dislikesTh,
          goalEn: tmpl?.goalEn ?? comp.goalEn,
          goalTh: tmpl?.goalTh ?? comp.goalTh,
          synergyPartnerId: tmpl?.synergyPartnerId ?? comp.synergyPartnerId,
          combatRole: tmpl?.combatRole ?? comp.combatRole ?? 'dps',
          level: comp.level ?? tmpl?.level ?? 1,
          hp: comp.hp ?? tmpl?.hp ?? 30,
          maxHp: comp.maxHp ?? tmpl?.maxHp ?? 30,
          relationship: comp.relationship ?? 20,
          approvalRating: comp.approvalRating ?? (comp.relationship ?? 20),
          currentMood: comp.currentMood ?? 'content',
          memories: Array.isArray(comp.memories) ? comp.memories : [],
          dialogueHistory: Array.isArray(comp.dialogueHistory) ? comp.dialogueHistory : [],
          statusEffects: StatusEffectEngine.normalizeStatusEffects(comp.statusEffects)
        };
      };

      parsed.party = parsed.party.map(sanitizeAndRehydrateCompanion);
      parsed.waitingCompanions = parsed.waitingCompanions.map(sanitizeAndRehydrateCompanion);

      // 4. Authoritative Rehydration for Quests (Merges COMPREHENSIVE_QUESTS definitions with player progress)
      const rehydratedQuests: Record<string, Quest> = {};
      const savedQuests = parsed.quests || {};
      for (const [qid, qDef] of Object.entries(COMPREHENSIVE_QUESTS)) {
        const savedQ = savedQuests[qid];
        if (savedQ) {
          rehydratedQuests[qid] = {
            ...qDef,
            status: savedQ.status ?? qDef.status,
            currentStage: savedQ.currentStage ?? qDef.currentStage,
            completedObjectives: Array.isArray(savedQ.completedObjectives) ? savedQ.completedObjectives : [],
            chosenBranch: savedQ.chosenBranch,
            outcome: savedQ.outcome,
            consequenceEn: savedQ.consequenceEn,
            consequenceTh: savedQ.consequenceTh
          };
        } else {
          rehydratedQuests[qid] = { ...qDef };
        }
      }

      // Preserve any custom or non-standard quests present in saved game
      for (const [qid, savedQ] of Object.entries(savedQuests)) {
        if (!rehydratedQuests[qid] && savedQ && typeof savedQ === 'object') {
          rehydratedQuests[qid] = savedQ as Quest;
        }
      }
      parsed.quests = rehydratedQuests;

      // 5. Ensure World State integrity
      parsed.worldState = WorldStateEngine.ensureWorldState(parsed);

      return parsed as GameSaveData;
  }

  public static hasSave(): boolean {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      return !!(parsed && parsed.player && parsed.currentNodeId);
    } catch (e) {
      return false;
    }
  }

  // Alias for backward compatibility
  public static hasSaveGame(): boolean {
    return this.hasSave();
  }

  public static deleteSave(): void {
    try {
      localStorage.removeItem(SAVE_KEY);
      if (IN_APP) forget();
    } catch (e) {}
  }

  // Alias for backward compatibility
  public static clearSave(): void {
    this.deleteSave();
  }
}
