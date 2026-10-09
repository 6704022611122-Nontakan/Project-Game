/**
 * Chronicles of Aetheria - Status Effect Engine
 * Normalizes, deduplicates, and manages status effect lifecycles.
 * Prevents duplicate status instances (such as multiple "slowed" badges)
 * and guarantees stable rendering identity.
 */

import { StatusEffect, StatusEffectType } from '../types/game';

export class StatusEffectEngine {
  /**
   * Adds or updates a status effect on a character target.
   * Enforces status policy:
   * - 'slowed', 'frozen', 'stunned', 'cursed', 'feared', 'shocked', 'guard', 'blessed', 'downed':
   *   Refreshes duration to Math.max(existing, new), power to Math.max(existing, new). Never adds duplicate object.
   * - 'burning', 'poison', 'bleeding', 'corrosion':
   *   Refreshes duration and stacks power up to a safe cap (25).
   * - 'well_fed', 'inspired', 'dragon_fury':
   *   Refreshes duration and keeps highest power.
   */
  public static addStatusEffect(
    target: { statusEffects?: StatusEffect[] },
    effect: StatusEffect
  ): StatusEffect[] {
    if (!target.statusEffects) {
      target.statusEffects = [];
    }

    const effects = target.statusEffects;
    const existingIndex = effects.findIndex(s => s.type === effect.type);

    if (existingIndex !== -1) {
      const existing = effects[existingIndex];
      switch (effect.type) {
        case 'slowed':
        case 'frozen':
        case 'stunned':
        case 'cursed':
        case 'feared':
        case 'shocked':
        case 'guard':
        case 'blessed':
        case 'downed':
          existing.duration = Math.max(existing.duration, effect.duration);
          existing.power = Math.max(existing.power, effect.power);
          break;

        case 'burning':
        case 'poison':
        case 'bleeding':
        case 'corrosion':
          existing.duration = Math.max(existing.duration, effect.duration);
          existing.power = Math.min(25, (existing.power || 0) + (effect.power || 3));
          break;

        case 'well_fed':
        case 'inspired':
        case 'dragon_fury':
          existing.duration = Math.max(existing.duration, effect.duration);
          existing.power = Math.max(existing.power, effect.power);
          break;

        default:
          existing.duration = Math.max(existing.duration, effect.duration);
          existing.power = Math.max(existing.power, effect.power);
          break;
      }
      return effects;
    }

    // New status effect: generate stable instance ID if missing
    const id = effect.id || `status_${effect.type}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    effects.push({
      ...effect,
      id
    });

    return effects;
  }

  /**
   * Sanitizes and normalizes an entire array of status effects.
   * Merges any duplicates that might have been stored in old saves or legacy state.
   */
  public static normalizeStatusEffects(effects?: StatusEffect[]): StatusEffect[] {
    if (!effects || !Array.isArray(effects)) return [];
    const container: { statusEffects: StatusEffect[] } = { statusEffects: [] };

    for (const eff of effects) {
      if (eff && eff.type && eff.duration > 0) {
        StatusEffectEngine.addStatusEffect(container, eff);
      }
    }

    return container.statusEffects;
  }

  /**
   * Removes a specific status effect by type
   */
  public static removeStatusEffect(
    target: { statusEffects?: StatusEffect[] },
    type: StatusEffectType
  ): StatusEffect[] {
    if (!target.statusEffects) {
      target.statusEffects = [];
      return target.statusEffects;
    }
    target.statusEffects = target.statusEffects.filter(s => s.type !== type);
    return target.statusEffects;
  }
}
