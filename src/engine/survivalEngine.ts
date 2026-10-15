/**
 * Chronicles of Aetheria - Survival, Food, Injury & Recovery Engine
 * Phase 8: Rations, Malnutrition, Lingering Injuries, Healing Bandages & Safe Foraging
 */

import { GameSaveData, Item, StatusEffectType } from '../types/game';
import { GAME_ITEMS } from '../data/items';
import { StatusEffectEngine } from './statusEffectEngine';
import { WorldStateEngine } from './worldStateEngine';
import { DelayedConsequenceEngine } from './delayedConsequenceEngine';
import { DiceEngine } from './diceEngine';

export interface CampRestResult {
  updatedState: GameSaveData;
  isFed: boolean;
  rationsConsumed: number;
  hpRestored: number;
  mpRestored: number;
  cleansedInjuries: string[];
  messageEn: string;
  messageTh: string;
}

export interface ForageResult {
  updatedState: GameSaveData;
  success: boolean;
  rationsFound: number;
  roll: number;
  messageEn: string;
  messageTh: string;
}

export class SurvivalEngine {
  /**
   * Consumes food/rations from inventory.
   * Prioritizes trail_rations, then cooked meals, then beverages.
   */
  public static consumeFoodItems(
    saveData: GameSaveData,
    requiredCount: number
  ): { updatedState: GameSaveData; consumedCount: number; remainingNeeded: number } {
    let remainingNeeded = requiredCount;
    let consumedCount = 0;
    const inv = [...saveData.inventory];

    const foodPriority = ['trail_rations', 'travelers_stew', 'roasted_boar_platter', 'honey_mead'];

    for (const foodId of foodPriority) {
      if (remainingNeeded <= 0) break;
      const idx = inv.findIndex(i => i.id === foodId);
      if (idx !== -1) {
        const available = inv[idx].quantity || 1;
        const take = Math.min(available, remainingNeeded);
        consumedCount += take;
        remainingNeeded -= take;

        if (available === take) {
          inv.splice(idx, 1);
        } else {
          inv[idx] = {
            ...inv[idx],
            quantity: available - take
          };
        }
      }
    }

    return {
      updatedState: {
        ...saveData,
        inventory: inv
      },
      consumedCount,
      remainingNeeded
    };
  }

  /**
   * Executes camp or tavern resting with full survival accounting.
   * If fed: full HP/MP restoration, clears malnutrition/exhaustion, and heals minor conditions.
   * If starving: partial recovery (60% HP, 40% MP), applies malnutrition, but never soft-locks.
   */
  public static executeCampRest(
    saveData: GameSaveData,
    forceFreeTavernMeal: boolean = false
  ): CampRestResult {
    const partySize = 1 + (saveData.party?.length || 0);
    const requiredRations = partySize;

    let currentState = { ...saveData };
    let rationsConsumed = 0;
    let isFed = false;

    if (forceFreeTavernMeal) {
      isFed = true;
      rationsConsumed = 0;
    } else {
      const foodRes = this.consumeFoodItems(currentState, requiredRations);
      currentState = foodRes.updatedState;
      rationsConsumed = foodRes.consumedCount;
      isFed = foodRes.remainingNeeded === 0;
    }

    const cleansedInjuries: string[] = [];
    const player = { ...currentState.player };
    let hpRestored = 0;
    let mpRestored = 0;

    if (isFed) {
      // Full Rest with Sustenance
      hpRestored = player.maxHp - player.hp;
      mpRestored = player.maxMp - player.mp;
      player.hp = player.maxHp;
      player.mp = player.maxMp;
      player.isDowned = false;

      // Remove negative survival status effects
      StatusEffectEngine.removeStatusEffect(player, 'malnourished');
      StatusEffectEngine.removeStatusEffect(player, 'exhausted');
      StatusEffectEngine.removeStatusEffect(player, 'bleeding');

      // Grant well-fed stamina bonus for 5 combat turns / next encounter
      StatusEffectEngine.addStatusEffect(player, {
        type: 'well_fed',
        duration: 5,
        power: 5
      });

      // Restore party members
      const restoredParty = (currentState.party || []).map(c => {
        const comp = { ...c, hp: c.maxHp, mp: c.maxMp, isDowned: false };
        StatusEffectEngine.removeStatusEffect(comp, 'malnourished');
        StatusEffectEngine.removeStatusEffect(comp, 'exhausted');
        StatusEffectEngine.removeStatusEffect(comp, 'bleeding');
        return comp;
      });

      currentState.player = player;
      currentState.party = restoredParty;

      // Advance rest-based delayed consequences
      const dcResult = DelayedConsequenceEngine.advanceProgress(currentState, 'rest_count', 1);
      currentState = dcResult.updatedState;

      return {
        updatedState: currentState,
        isFed: true,
        rationsConsumed,
        hpRestored,
        mpRestored,
        cleansedInjuries,
        messageEn: `Hearty Rest! Consumed ${rationsConsumed} rations. Party fully restored with Well-Fed bonus.`,
        messageTh: `พักผ่อนเต็มอิ่ม! ใช้เสบียง ${rationsConsumed} ชุด ฟื้นฟู HP/MP เต็มสมบูรณ์ พร้อมบัฟอิ่มหนำสำราญ`
      };
    } else {
      // Starving Rest (Partial recovery, never soft-locks)
      const targetHp = Math.max(player.hp, Math.round(player.maxHp * 0.60));
      const targetMp = Math.max(player.mp, Math.round(player.maxMp * 0.40));
      hpRestored = targetHp - player.hp;
      mpRestored = targetMp - player.mp;
      player.hp = targetHp;
      player.mp = targetMp;
      player.isDowned = false;

      // Apply malnutrition debuff (-10% effective stamina until fed)
      StatusEffectEngine.addStatusEffect(player, {
        type: 'malnourished',
        duration: 8,
        power: 4
      });

      const partyRest = (currentState.party || []).map(c => {
        const targetCHp = Math.max(c.hp, Math.round(c.maxHp * 0.60));
        const targetCMp = Math.max(c.mp, Math.round(c.maxMp * 0.40));
        const comp = { ...c, hp: targetCHp, mp: targetCMp, isDowned: false };
        StatusEffectEngine.addStatusEffect(comp, {
          type: 'malnourished',
          duration: 8,
          power: 4
        });
        return comp;
      });

      currentState.player = player;
      currentState.party = partyRest;

      // Still advance rest consequences
      const dcResult = DelayedConsequenceEngine.advanceProgress(currentState, 'rest_count', 1);
      currentState = dcResult.updatedState;

      return {
        updatedState: currentState,
        isFed: false,
        rationsConsumed,
        hpRestored,
        mpRestored,
        cleansedInjuries,
        messageEn: `Fitful Sleep on an empty stomach. Restored partial vitals (60% HP, 40% MP). Suffer Malnutrition until fed!`,
        messageTh: `หลับไม่สนิทเนื่องจากขาดเสบียงอาหาร ฟื้นฟูบางส่วน (60% HP, 40% MP) ติดสถานะหิวโหยจนกว่าจะได้รับอาหาร`
      };
    }
  }

  /**
   * Treats an injury or status condition using medical items (bandages, salve).
   */
  public static treatInjury(
    saveData: GameSaveData,
    injuryType: StatusEffectType,
    itemId: string
  ): { success: boolean; updatedState: GameSaveData; messageEn: string; messageTh: string } {
    const inv = [...saveData.inventory];
    const itemIdx = inv.findIndex(i => i.id === itemId);

    if (itemIdx === -1) {
      return {
        success: false,
        updatedState: saveData,
        messageEn: 'No medical treatment item available in inventory.',
        messageTh: 'ไม่มีไอเทมปฐมพยาบาลในกระเป๋า'
      };
    }

    // Deduct item
    if ((inv[itemIdx].quantity || 1) > 1) {
      inv[itemIdx] = { ...inv[itemIdx], quantity: (inv[itemIdx].quantity || 1) - 1 };
    } else {
      inv.splice(itemIdx, 1);
    }

    const player = { ...saveData.player };
    StatusEffectEngine.removeStatusEffect(player, injuryType);
    player.hp = Math.min(player.maxHp, player.hp + 5);

    return {
      success: true,
      updatedState: {
        ...saveData,
        player,
        inventory: inv
      },
      messageEn: `Injury treated successfully! Cleansed ${injuryType}.`,
      messageTh: `ปฐมพยาบาลสำเร็จ! ลบล้างอาการ ${injuryType} เรียบร้อย`
    };
  }

  /**
   * Forages in the wilderness using Wisdom / Constitution check.
   * Guarantees that players can always acquire sustenance and never get soft-locked in the wild!
   */
  public static executeForage(
    saveData: GameSaveData,
    regionId: string = 'aetherwood'
  ): ForageResult {
    const wis = saveData.player?.abilities?.wis || 10;
    const con = saveData.player?.abilities?.con || 10;
    const modifier = Math.floor((Math.max(wis, con) - 10) / 2);

    const roll = DiceEngine.rollDie(20);
    const totalCheck = roll + modifier;
    const dc = 11; // Fair nature survival DC

    let rationsFound = 0;
    let messageEn = '';
    let messageTh = '';
    const inv = [...saveData.inventory];

    if (totalCheck >= dc || roll === 20) {
      // Success: Found wild game, berries, or tubers
      rationsFound = roll >= 16 ? 2 : 1;
      const rationItem = GAME_ITEMS['trail_rations'];

      const existingIdx = inv.findIndex(i => i.id === 'trail_rations');
      if (existingIdx !== -1) {
        inv[existingIdx] = {
          ...inv[existingIdx],
          quantity: (inv[existingIdx].quantity || 1) + rationsFound
        };
      } else {
        inv.push({ ...rationItem, quantity: rationsFound });
      }

      messageEn = `Foraging Success! (D20: ${roll} + ${modifier} = ${totalCheck} vs DC ${dc}). Gathered ${rationsFound} Trail Rations.`;
      messageTh = `หาอาหารสำเร็จ! (ทอยเต๋า: ${roll} + ${modifier} = ${totalCheck} เทียบ DC ${dc}) พบเสบียงป่า ${rationsFound} ชุด`;
    } else {
      // Partial fail forward: found emergency bitter roots (1 ration with warning)
      rationsFound = 1;
      const rationItem = GAME_ITEMS['trail_rations'];

      const existingIdx = inv.findIndex(i => i.id === 'trail_rations');
      if (existingIdx !== -1) {
        inv[existingIdx] = {
          ...inv[existingIdx],
          quantity: (inv[existingIdx].quantity || 1) + 1
        };
      } else {
        inv.push({ ...rationItem, quantity: 1 });
      }

      messageEn = `Foraged tough bitter tubers. (D20: ${roll} + ${modifier} = ${totalCheck} vs DC ${dc}). Enough for 1 emergency ration.`;
      messageTh = `ขุดพบหัวเผือกป่ารสขม (ทอยเต๋า: ${roll} + ${modifier} = ${totalCheck} เทียบ DC ${dc}) พอประทังชีพได้ 1 มื้อ`;
    }

    const updatedState: GameSaveData = {
      ...saveData,
      player: {
        ...saveData.player,
        xp: saveData.player.xp + 15
      },
      inventory: inv
    };

    return {
      updatedState,
      success: totalCheck >= dc,
      rationsFound,
      roll: totalCheck,
      messageEn,
      messageTh
    };
  }
}
