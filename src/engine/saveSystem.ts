/**
 * Chronicles of Aetheria - Save & Load System
 * Manages persistent storage with LocalStorage & schema integrity.
 */

import { GameSaveData } from '../types/game';
import { StatusEffectEngine } from './statusEffectEngine';

const SAVE_KEY = 'chronicles_of_aetheria_save_v1';

export class SaveSystem {
  public static saveGame(data: GameSaveData): boolean {
    try {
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
        campaignSeed: data.campaignSeed ?? 424242,
        recentDynamicEventIds: recentEventIds,
        player: normalizedPlayer,
        party: normalizedParty,
        consumedChoiceIds: Array.isArray(data.consumedChoiceIds) ? data.consumedChoiceIds : [],
        timestamp: Date.now()
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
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
      if (!parsed || typeof parsed !== 'object') return null;
      if (!parsed.player || !parsed.player.name || !parsed.currentNodeId) {
        console.warn('Corrupted save file detected; ignoring.');
        return null;
      }
      // Ensure arrays are initialized for backward compatibility
      if (!Array.isArray(parsed.party)) parsed.party = [];
      if (!Array.isArray(parsed.waitingCompanions)) parsed.waitingCompanions = [];
      if (!Array.isArray(parsed.inventory)) parsed.inventory = [];
      if (!Array.isArray(parsed.unlockedCodexIds)) parsed.unlockedCodexIds = ['codex_aetheria', 'codex_eldermoor'];
      if (!Array.isArray(parsed.consumedChoiceIds)) parsed.consumedChoiceIds = [];
      if (!Array.isArray(parsed.recentDynamicEventIds)) parsed.recentDynamicEventIds = [];
      parsed.recentDynamicEventIds = parsed.recentDynamicEventIds.slice(0, 10);
      if (typeof parsed.campaignSeed !== 'number') parsed.campaignSeed = 424242;

      // Normalize player status effects
      if (parsed.player) {
        parsed.player.statusEffects = StatusEffectEngine.normalizeStatusEffects(parsed.player.statusEffects);
      }

      // Ensure companions have Phase 5 properties initialized and normalized status effects
      const sanitizeCompanion = (comp: any) => ({
        ...comp,
        relationship: comp.relationship ?? 20,
        approvalRating: comp.approvalRating ?? (comp.relationship ?? 20),
        currentMood: comp.currentMood ?? 'content',
        memories: Array.isArray(comp.memories) ? comp.memories : [],
        dialogueHistory: Array.isArray(comp.dialogueHistory) ? comp.dialogueHistory : [],
        statusEffects: StatusEffectEngine.normalizeStatusEffects(comp.statusEffects)
      });

      parsed.party = parsed.party.map(sanitizeCompanion);
      parsed.waitingCompanions = parsed.waitingCompanions.map(sanitizeCompanion);

      return parsed as GameSaveData;
    } catch (e) {
      console.error('Load failed (corrupted data):', e);
      return null;
    }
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
    } catch (e) {}
  }

  // Alias for backward compatibility
  public static clearSave(): void {
    this.deleteSave();
  }
}
