/**
 * Chronicles of Aetheria - Save & Load System
 * Manages persistent storage with LocalStorage & schema integrity.
 */

import { GameSaveData } from '../types/game';

const SAVE_KEY = 'chronicles_of_aetheria_save_v1';

export class SaveSystem {
  public static saveGame(data: GameSaveData): boolean {
    try {
      const payload: GameSaveData = {
        ...data,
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
