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
    options?: { advantage?: boolean; disadvantage?: boolean; proficiencyBonus?: number; isHalflingLucky?: boolean }
  ): DiceRollResult {
    const advantage = !!options?.advantage;
    const disadvantage = !!options?.disadvantage;
    const profBonus = options?.proficiencyBonus || 0;
    const isHalflingLucky = !!options?.isHalflingLucky;
    const abilityMod = this.getAbilityModifier(abilityScore);
    const totalBonus = abilityMod + profBonus;

    let roll1 = this.rollDie(20);
    if (isHalflingLucky && roll1 === 1) {
      roll1 = this.rollDie(20);
    }
    let chosenRoll = roll1;
    let secondRoll: number | undefined = undefined;

    if (advantage && !disadvantage) {
      let r2 = this.rollDie(20);
      if (isHalflingLucky && r2 === 1) {
        r2 = this.rollDie(20);
      }
      secondRoll = r2;
      chosenRoll = Math.max(roll1, secondRoll);
    } else if (disadvantage && !advantage) {
      let r2 = this.rollDie(20);
      if (isHalflingLucky && r2 === 1) {
        r2 = this.rollDie(20);
      }
      secondRoll = r2;
      chosenRoll = Math.min(roll1, secondRoll);
    }

    const isCritSuccess = chosenRoll === 20;
    const isCritFailure = chosenRoll === 1;

    const total = chosenRoll + totalBonus;
    // Natural 20 is always success; Natural 1 is always failure; otherwise total >= DC
    const success = isCritSuccess || (!isCritFailure && total >= dc);

    // Degree of Success calculation (Fail, Success, Strong Success >= DC+5, Exceptional Success >= DC+10, Nat 20, Nat 1)
    let degreeOfSuccess: import('../types/game').DegreeOfSuccess;
    if (isCritSuccess) {
      degreeOfSuccess = 'critical_success';
    } else if (isCritFailure) {
      degreeOfSuccess = 'critical_failure';
    } else if (total >= dc + 10) {
      degreeOfSuccess = 'exceptional_success';
    } else if (total >= dc + 5) {
      degreeOfSuccess = 'strong_success';
    } else if (total >= dc) {
      degreeOfSuccess = 'success';
    } else {
      degreeOfSuccess = 'failure';
    }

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
      disadvantage,
      degreeOfSuccess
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
