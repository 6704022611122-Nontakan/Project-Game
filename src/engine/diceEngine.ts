/**
 * Chronicles of Aetheria - D20 Tabletop Dice Engine
 * Standard D&D 5e-style mechanics: d20 + modifier vs DC / AC
 */

import { AbilityScores, DiceRollResult } from '../types/game';

export class DiceEngine {
  public static getAbilityModifier(score: number): number {
    return Math.floor((score - 10) / 2);
  }

  public static formatModifier(mod: number): string {
    return mod >= 0 ? `+${mod}` : `${mod}`;
  }

  public static rollDie(sides: number): number {
    return Math.floor(Math.random() * sides) + 1;
  }

  public static rollD20(
    abilityScore: number,
    dc: number,
    options?: { advantage?: boolean; disadvantage?: boolean; proficiencyBonus?: number }
  ): DiceRollResult {
    const advantage = !!options?.advantage;
    const disadvantage = !!options?.disadvantage;
    const profBonus = options?.proficiencyBonus || 0;
    const abilityMod = this.getAbilityModifier(abilityScore);
    const totalBonus = abilityMod + profBonus;

    const roll1 = this.rollDie(20);
    let chosenRoll = roll1;
    let secondRoll: number | undefined = undefined;

    if (advantage && !disadvantage) {
      secondRoll = this.rollDie(20);
      chosenRoll = Math.max(roll1, secondRoll);
    } else if (disadvantage && !advantage) {
      secondRoll = this.rollDie(20);
      chosenRoll = Math.min(roll1, secondRoll);
    }

    const isCritSuccess = chosenRoll === 20;
    const isCritFailure = chosenRoll === 1;

    const total = chosenRoll + totalBonus;
    // Natural 20 is always success; Natural 1 is always failure; otherwise total >= DC
    const success = isCritSuccess || (!isCritFailure && total >= dc);

    return {
      d20Roll: roll1,
      secondD20: secondRoll,
      chosenRoll,
      abilityBonus: totalBonus,
      total,
      dc,
      success,
      isCritSuccess,
      isCritFailure,
      advantage,
      disadvantage
    };
  }

  public static rollDamage(
    baseDie: number,
    bonus: number,
    isCrit = false
  ): { diceResults: number[]; total: number } {
    const diceCount = isCrit ? 2 : 1;
    const rolls: number[] = [];
    let sum = 0;

    for (let i = 0; i < diceCount; i++) {
      const r = this.rollDie(baseDie);
      rolls.push(r);
      sum += r;
    }

    const total = Math.max(1, sum + bonus);
    return { diceResults: rolls, total };
  }
}
