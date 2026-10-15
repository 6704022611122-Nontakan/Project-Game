/**
 * Chronicles of Aetheria - D20 Party-Based Turn Combat Engine
 * Multi-character party initiative, companion AI turns, downed states, synergy abilities
 * Advanced D&D 5e Status Conditions: Frozen (turns skipped), Slowed (sluggish/disadvantage), Stun, Burn, Poison
 */

import { DiceEngine } from './diceEngine';
import { soundManager } from '../audio/audioManager';
import {
  Enemy,
  EnemyIntent,
  PlayerStats,
  Companion,
  CombatLogEntry,
  Item,
  SynergySkill,
  Skill,
  StatusEffectType
} from '../types/game';
import { GAME_ITEMS } from '../data/items';
import { ENEMY_TEMPLATES } from '../data/enemies';
import { CompanionAIEngine } from './companionAI';
import { StatusEffectEngine } from './statusEffectEngine';

export { StatusEffectEngine };

export interface CombatActionResolution {
  playerDamageDealt?: number;
  playerHealed?: number;
  enemyDamageDealt?: number;
  isCrit?: boolean;
  isCritFail?: boolean;
  actionNameEn: string;
  actionNameTh: string;
  logEntries: CombatLogEntry[];
  combatEnded?: 'victory' | 'defeat' | 'escaped';
  lootDropped?: Item[];
  xpGained?: number;
  goldGained?: number;
  levelUpOccurred?: boolean;
  success?: boolean;
  failReason?: 'not_downed' | 'target_downed' | 'full_hp' | 'full_mp' | 'no_effect' | 'not_found';
  failMessageEn?: string;
  failMessageTh?: string;
}

export interface InitiativeEntry {
  id: string;
  name: string;
  isPlayer: boolean;
  isCompanion: boolean;
  isEnemy: boolean;
  dexMod: number;
  roll: number;
  total: number;
  portrait: string;
}

export class CombatEngine {
  /**
   * Applies Break meter damage to an enemy. When the Break meter is depleted,
   * the enemy suffers Broken status (loss of next turn and +50% vulnerability damage).
   */
  public static applyBreakDamage(enemy: Enemy, breakAmount: number, logs: CombatLogEntry[]): void {
    if (enemy.maxBreak === undefined) {
      enemy.maxBreak = enemy.isBoss ? 45 : (enemy.hp > 25 ? 20 : 12);
      enemy.breakMeter = enemy.maxBreak;
      enemy.isBroken = false;
    }

    if (enemy.isBroken) return;

    enemy.breakMeter = Math.max(0, (enemy.breakMeter ?? enemy.maxBreak) - breakAmount);

    if (enemy.breakMeter <= 0) {
      enemy.isBroken = true;
      enemy.breakRecoveryTurns = enemy.isBoss ? 1 : 2;
      soundManager.playCriticalHit();

      logs.push({
        id: Math.random().toString(),
        type: 'crit',
        textEn: `💥 [ENEMY BROKEN!] ${enemy.nameEn}'s stance shattered! Staggered, skips next action, and suffers +50% VULNERABILITY!`,
        textTh: `💥 [เกราะแตกสลาย!] การป้องกันของ ${enemy.nameTh} พังทลาย! ติดสถานะ Broken ข้ามเทิร์นถัดไป และได้รับดาเมจแรงขึ้น +50%!`,
        timestamp: Date.now()
      });

      if (enemy.currentIntent) {
        enemy.currentIntent = {
          actionType: 'special',
          targetName: 'Self',
          telegraphEn: 'Dazed & Staggered (Turn Lost)',
          telegraphTh: 'มึนงงและเสียศูนย์ (ข้ามเทิร์นนี้)',
          icon: '💫',
          dangerLevel: 'normal'
        };
      }
    }
  }

  /**
   * Generates a readable Enemy Intent before the enemy acts so players
   * can strategically use Guard, Stun, Heal, or Break abilities.
   */
  public static calculateEnemyIntent(
    enemy: Enemy,
    targets: (PlayerStats | Companion)[]
  ): EnemyIntent {
    const livingTargets = targets.filter(t => !t.isDowned && t.hp > 0);
    const frontline = livingTargets.filter(t => t.formation === 'front');
    const primaryTarget = frontline.length > 0 ? frontline[Math.floor(Math.random() * frontline.length)] : livingTargets[0];
    const targetName = primaryTarget ? primaryTarget.name : 'Party';

    if (enemy.isBroken) {
      return {
        actionType: 'special',
        targetName: 'Self',
        telegraphEn: 'Dazed & Staggered (Turn Lost)',
        telegraphTh: 'มึนงงและเสียศูนย์ (ข้ามเทิร์นนี้)',
        icon: '💫',
        dangerLevel: 'normal'
      };
    }

    if (enemy.isBoss) {
      if (enemy.hp <= enemy.maxHp * 0.4) {
        return {
          actionType: 'special',
          targetName: 'Entire Party',
          telegraphEn: '⚡ Unleashing Cataclysmic Aether Shockwave!',
          telegraphTh: '⚡ กำลังปลดปล่อยคลื่นมหาคลื่นเอเธอร์ทำลายล้าง!',
          icon: '☠️',
          dangerLevel: 'critical'
        };
      }
      if (Math.random() < 0.4) {
        return {
          actionType: 'cast',
          targetName,
          telegraphEn: `Chanting Void Freeze ritual on ${targetName}`,
          telegraphTh: `ร่ายเวทมนตร์แช่แข็งความว่างเปล่าใส่ ${targetName}`,
          icon: '🔮',
          dangerLevel: 'high'
        };
      }
      return {
        actionType: 'heavy_attack',
        targetName,
        telegraphEn: `Winding up Heavy Cleave at ${targetName}`,
        telegraphTh: `ง้างดาบเตรียมฟาดฟันอย่างรุนแรงใส่ ${targetName}`,
        icon: '💥',
        dangerLevel: 'high'
      };
    }

    switch (enemy.behaviorType) {
      case 'wolf': {
        const weakest = [...livingTargets].sort((a, b) => a.hp - b.hp)[0];
        const flankTarget = weakest ? weakest.name : targetName;
        return {
          actionType: 'flank',
          targetName: flankTarget,
          telegraphEn: `Circling to pounce on vulnerable ${flankTarget}`,
          telegraphTh: `ย่องอ้อมหลังเพื่อกระโจนขย้ำ ${flankTarget}`,
          icon: '🐺',
          dangerLevel: 'high'
        };
      }
      case 'goblin':
        if (enemy.hp < enemy.maxHp * 0.45 && Math.random() < 0.5) {
          return {
            actionType: 'reinforce',
            targetName: 'Allies',
            telegraphEn: 'Blowing horn to rally goblin skirmishers!',
            telegraphTh: 'เป่าเขาสัตว์ปลุกใจและเรียกกำลังเสริม!',
            icon: '📯',
            dangerLevel: 'high'
          };
        }
        return {
          actionType: 'attack',
          targetName,
          telegraphEn: `Sneaky thrust with barbed bone dagger at ${targetName}`,
          telegraphTh: `ลอบแทงด้วยมีดสั้นหยักใส่ ${targetName}`,
          icon: '🗡️',
          dangerLevel: 'normal'
        };
      case 'knight':
        if (Math.random() < 0.4 && !enemy.guarding) {
          return {
            actionType: 'guard',
            targetName: 'Self',
            telegraphEn: 'Fortifying Tower Shield into impenetrable bulwark',
            telegraphTh: 'ยกโล่ทาวเวอร์ชิลด์ขึ้นตั้งการ์ดป้องกันแน่นหนา',
            icon: '🛡️',
            dangerLevel: 'normal'
          };
        }
        return {
          actionType: 'heavy_attack',
          targetName,
          telegraphEn: `Shield bash & heavy spear thrust at ${targetName}`,
          telegraphTh: `กระแทกโล่พร้อมแทงหอกหนักใส่ ${targetName}`,
          icon: '⚔️',
          dangerLevel: 'normal'
        };
      case 'cultist':
      case 'lich':
        return {
          actionType: 'cast',
          targetName,
          telegraphEn: `Incanting Dark Aether Corruption at ${targetName}`,
          telegraphTh: `ร่ายคำสาปเอเธอร์ทมิฬใส่ ${targetName}`,
          icon: '🔮',
          dangerLevel: 'high'
        };
      case 'archer':
        return {
          actionType: 'attack',
          targetName,
          telegraphEn: `Aiming barbed arrow at ${targetName}`,
          telegraphTh: `เล็งยิงธนูเจาะเกราะใส่ ${targetName}`,
          icon: '🏹',
          dangerLevel: 'normal'
        };
      default:
        return {
          actionType: 'attack',
          targetName,
          telegraphEn: `Striking directly at ${targetName}`,
          telegraphTh: `เข้าโจมตีใส่ ${targetName}`,
          icon: '⚔️',
          dangerLevel: 'normal'
        };
    }
  }

  /**
   * Evaluates player turn start: processes burning/poison DoT ticks,
   * decrements status conditions, and checks whether player skips turn
   * (downed, frozen, stunned) to prevent permanent combat stalling.
   */
  public static executePlayerTurnStart(
    player: PlayerStats,
    party: Companion[]
  ): {
    logEntries: CombatLogEntry[];
    isTurnSkipped: boolean;
    reason?: 'downed' | 'frozen' | 'stunned';
  } {
    const logs: CombatLogEntry[] = [];

    // 1. Tick Player DoTs
    if (player.statusEffects && player.statusEffects.length > 0) {
      player.statusEffects.forEach(st => {
        if (st.type === 'burning') {
          const dmg = st.power || 3;
          player.hp = Math.max(0, player.hp - dmg);
          logs.push({
            id: Math.random().toString(),
            type: 'damage',
            textEn: `🔥 You suffer ${dmg} aether burn damage! (${player.hp}/${player.maxHp} HP)`,
            textTh: `🔥 คุณถูกไฟเผาไหม้ เสียหาย ${dmg} หน่วย! (เหลือ ${player.hp}/${player.maxHp} HP)`,
            timestamp: Date.now()
          });
        }
        if (st.type === 'poison') {
          const dmg = st.power || 3;
          player.hp = Math.max(0, player.hp - dmg);
          logs.push({
            id: Math.random().toString(),
            type: 'damage',
            textEn: `🧪 Toxic poison drains ${dmg} HP from you! (${player.hp}/${player.maxHp} HP)`,
            textTh: `🧪 พิษร้ายกัดกร่อนพลังชีวิตของคุณ ${dmg} หน่วย! (เหลือ ${player.hp}/${player.maxHp} HP)`,
            timestamp: Date.now()
          });
        }
      });
    }

    // 2. Tick party status effects
    party.forEach(comp => {
      if (comp.statusEffects && comp.statusEffects.length > 0) {
        comp.statusEffects = comp.statusEffects
          .map(s => ({ ...s, duration: s.duration - 1 }))
          .filter(s => s.duration > 0);
      }
    });

    if (player.hp <= 0) {
      player.isDowned = true;
    }

    if (player.isDowned) {
      logs.push({
        id: Math.random().toString(),
        type: 'damage',
        textEn: `💀 You are unconscious and bleeding out! Roll Death Save or await an ally's aid!`,
        textTh: `💀 คุณหมดสติและกำลังเลือดไหล! ต้องทอย Death Save หรือรอสหายมาช่วยชุบชีวิต!`,
        timestamp: Date.now()
      });
      return { logEntries: logs, isTurnSkipped: true, reason: 'downed' };
    }

    // 3. Check Incapacitated conditions BEFORE decrementing, so 1-turn status takes full effect!
    const isFrozen = player.statusEffects && player.statusEffects.some(s => s.type === 'frozen');
    if (isFrozen) {
      logs.push({
        id: Math.random().toString(),
        type: 'status',
        textEn: `❄️ [FROZEN] Glacial ice encases your limbs! You are unable to act this turn!`,
        textTh: `❄️ [แช่แข็ง] น้ำแข็งเกาะกุมร่างจนขยับไม่ได้ คุณเสียเทิร์นนี้!`,
        timestamp: Date.now()
      });
      // Decrement duration as turn was consumed
      player.statusEffects = player.statusEffects!
        .map(s => ({ ...s, duration: s.duration - 1 }))
        .filter(s => s.duration > 0);
      return { logEntries: logs, isTurnSkipped: true, reason: 'frozen' };
    }

    const isStunned = player.statusEffects && player.statusEffects.some(s => s.type === 'stunned');
    if (isStunned) {
      logs.push({
        id: Math.random().toString(),
        type: 'status',
        textEn: `💫 [STUNNED] Severe concussion leaves your vision swimming! Turn skipped!`,
        textTh: `💫 [มึนงง] ศีรษะกระแทกอย่างแรงจนสายตาพร่ามัว ข้ามเทิร์นนี้!`,
        timestamp: Date.now()
      });
      // Decrement duration as turn was consumed
      player.statusEffects = player.statusEffects!
        .map(s => ({ ...s, duration: s.duration - 1 }))
        .filter(s => s.duration > 0);
      return { logEntries: logs, isTurnSkipped: true, reason: 'stunned' };
    }

    // 4. Decrement duration for active player statuses on normal turn
    if (player.statusEffects && player.statusEffects.length > 0) {
      player.statusEffects = player.statusEffects
        .map(s => ({ ...s, duration: s.duration - 1 }))
        .filter(s => s.duration > 0);
    }

    return { logEntries: logs, isTurnSkipped: false };
  }

  /**
   * D&D 5e-inspired Death Saving Throw when the hero is at 0 HP.
   * Rolling a 20 instantly revives the hero to 10% HP!
   */
  public static executeDeathSavingThrow(player: PlayerStats): {
    logEntries: CombatLogEntry[];
    revived: boolean;
    stabilized: boolean;
  } {
    const logs: CombatLogEntry[] = [];
    const roll = DiceEngine.rollDie(20);
    soundManager.playDiceRoll();

    if (roll === 20) {
      player.isDowned = false;
      player.hp = Math.max(2, Math.floor(player.maxHp * 0.1));
      soundManager.playCriticalHit();
      logs.push({
        id: Math.random().toString(),
        type: 'crit',
        textEn: `🌟 NATURAL 20! A miracle surge of will revives you with ${player.hp} HP! You stand once more!`,
        textTh: `🌟 ทอยได้ 20 ปาฏิหาริย์! พลังใจอันแรงกล้าปลุกคุณฟื้นคืนชีพด้วย ${player.hp} HP! คุณลุกขึ้นสู้ต่อ!`,
        timestamp: Date.now()
      });
      return { logEntries: logs, revived: true, stabilized: true };
    } else if (roll >= 10) {
      logs.push({
        id: Math.random().toString(),
        type: 'dice',
        textEn: `🛡️ Death Save Success! (Roll: ${roll} vs DC 10). Your vital pulse remains steady.`,
        textTh: `🛡️ Death Save สำเร็จ! (ทอยได้ ${roll} เทียบ DC 10) ชีพจรของคุณยังคงเต้นมั่นคง`,
        timestamp: Date.now()
      });
      return { logEntries: logs, revived: false, stabilized: true };
    } else {
      logs.push({
        id: Math.random().toString(),
        type: 'damage',
        textEn: `💀 Death Save Failed! (Roll: ${roll} vs DC 10). Life slips closer to the abyss!`,
        textTh: `💀 Death Save ล้มเหลว! (ทอยได้ ${roll} เทียบ DC 10) ลมหายใจรวยรินลงไปทุกที!`,
        timestamp: Date.now()
      });
      return { logEntries: logs, revived: false, stabilized: false };
    }
  }

  /**
   * Generates and Scales an Encounter Mob based on party size & total party strength
   */
  public static generateEncounterMob(
    primaryEnemyTemplate: Enemy,
    player: PlayerStats,
    party: Companion[],
    explicitEnemyIds?: string[]
  ): Enemy[] {
    const activePartyMembers = party.filter(c => !c.isDowned);
    const partySize = 1 + activePartyMembers.length;

    // Calculate total party strength score
    const playerPower = player.level * 3 + player.atk * 2 + player.def + Math.floor(player.maxHp / 6);
    const companionsPower = activePartyMembers.reduce(
      (sum, c) => sum + c.level * 2 + c.atk * 2 + c.def + Math.floor(c.maxHp / 8),
      0
    );
    const totalPower = playerPower + companionsPower;

    // Scaling multipliers
    const hpMultiplier = Math.max(1, 1 + (partySize - 1) * 0.15 + Math.max(0, (totalPower - 25) * 0.012));
    const atkMultiplier = Math.max(1, 1 + Math.max(0, (totalPower - 30) * 0.008));

    const enemyList: Enemy[] = [];

    const createScaledEnemy = (tpl: Enemy, suffix?: string): Enemy => {
      const scaledMaxHp = Math.round(tpl.maxHp * hpMultiplier);
      const scaledAtk = Math.round(tpl.atk * atkMultiplier);
      const uniqueId = `${tpl.id}_${Math.random().toString(36).substring(2, 7)}`;
      const baseBreak = tpl.maxBreak || (tpl.isBoss ? 45 : (scaledMaxHp > 30 ? 22 : 14));
      const newEnemy: Enemy = {
        ...tpl,
        id: uniqueId,
        nameEn: suffix ? `${tpl.nameEn} [${suffix}]` : tpl.nameEn,
        nameTh: suffix ? `${tpl.nameTh} [${suffix}]` : tpl.nameTh,
        maxHp: scaledMaxHp,
        hp: scaledMaxHp,
        atk: scaledAtk,
        guarding: false,
        statusEffects: [],
        maxBreak: baseBreak,
        breakMeter: baseBreak,
        isBroken: false,
        breakRecoveryTurns: 0
      };
      newEnemy.currentIntent = CombatEngine.calculateEnemyIntent(newEnemy, [player, ...party]);
      return newEnemy;
    };

    if (explicitEnemyIds && explicitEnemyIds.length > 0) {
      explicitEnemyIds.forEach((id, idx) => {
        const tpl = ENEMY_TEMPLATES[id] || primaryEnemyTemplate;
        enemyList.push(createScaledEnemy(tpl, explicitEnemyIds.length > 1 ? String.fromCharCode(65 + idx) : undefined));
      });
      return enemyList;
    }

    // Dynamic Mob Generation:
    if (partySize === 1) {
      // 1 Hero -> 1 Enemy
      enemyList.push(createScaledEnemy(primaryEnemyTemplate));
    } else if (partySize === 2) {
      // 2 Heroes -> 2 Enemies
      enemyList.push(createScaledEnemy(primaryEnemyTemplate, 'A'));
      let minionId = 'cavern_slime';
      if (primaryEnemyTemplate.behaviorType === 'wolf') minionId = 'shadow_wolf';
      else if (primaryEnemyTemplate.behaviorType === 'goblin') minionId = 'goblin_skirmisher';
      else if (primaryEnemyTemplate.behaviorType === 'knight') minionId = 'bone_archer';
      else if (primaryEnemyTemplate.behaviorType === 'cultist') minionId = 'cavern_slime';
      else if (primaryEnemyTemplate.behaviorType === 'boss') minionId = 'cultist_infiltrator';

      const minionTpl = ENEMY_TEMPLATES[minionId] || primaryEnemyTemplate;
      enemyList.push(createScaledEnemy(minionTpl, 'B'));
    } else {
      // 3 or more Heroes -> 2 to 3 Enemies in Pack/Mob!
      enemyList.push(createScaledEnemy(primaryEnemyTemplate, 'A'));

      let minion1Id = 'cavern_slime';
      let minion2Id = 'bone_archer';

      if (primaryEnemyTemplate.behaviorType === 'wolf') {
        minion1Id = 'shadow_wolf';
        minion2Id = 'shadow_wolf';
      } else if (primaryEnemyTemplate.behaviorType === 'goblin') {
        minion1Id = 'goblin_skirmisher';
        minion2Id = 'cavern_slime';
      } else if (primaryEnemyTemplate.behaviorType === 'troll') {
        minion1Id = 'goblin_hunter';
        minion2Id = 'bone_archer';
      } else if (primaryEnemyTemplate.behaviorType === 'harpy') {
        minion1Id = 'screech_harpy';
        minion2Id = 'cavern_slime';
      } else if (primaryEnemyTemplate.behaviorType === 'lich') {
        minion1Id = 'bone_archer';
        minion2Id = 'cultist_infiltrator';
      } else if (primaryEnemyTemplate.behaviorType === 'boss') {
        minion1Id = 'cultist_infiltrator';
        minion2Id = 'bone_archer';
      }

      const minion1 = ENEMY_TEMPLATES[minion1Id] || primaryEnemyTemplate;
      const minion2 = ENEMY_TEMPLATES[minion2Id] || primaryEnemyTemplate;

      enemyList.push(createScaledEnemy(minion1, 'B'));
      if (partySize >= 3) {
        enemyList.push(createScaledEnemy(minion2, 'C'));
      }
    }

    return enemyList;
  }

  public static calculatePartyInitiative(
    player: PlayerStats,
    party: Companion[],
    enemyOrEnemies: Enemy | Enemy[]
  ): InitiativeEntry[] {
    const list: InitiativeEntry[] = [];
    const enemies = Array.isArray(enemyOrEnemies) ? enemyOrEnemies : [enemyOrEnemies];

    // Player
    const pDexMod = DiceEngine.getAbilityModifier(player.abilities.dex);
    const pRoll = DiceEngine.rollDie(20);
    list.push({
      id: 'player',
      name: player.name,
      isPlayer: true,
      isCompanion: false,
      isEnemy: false,
      dexMod: pDexMod,
      roll: pRoll,
      total: pRoll + pDexMod,
      portrait: player.portrait || '⚔️'
    });

    // Companions
    party.forEach(comp => {
      const cDexMod = DiceEngine.getAbilityModifier(comp.abilities.dex);
      const cRoll = DiceEngine.rollDie(20);
      list.push({
        id: comp.id,
        name: comp.name,
        isPlayer: false,
        isCompanion: true,
        isEnemy: false,
        dexMod: cDexMod,
        roll: cRoll,
        total: cRoll + cDexMod,
        portrait: comp.portrait || '🛡️'
      });
    });

    // Enemies
    enemies.forEach((enemy) => {
      const eRoll = DiceEngine.rollDie(20);
      list.push({
        id: enemy.id,
        name: enemy.nameEn,
        isPlayer: false,
        isCompanion: false,
        isEnemy: true,
        dexMod: Math.floor(enemy.atk / 2),
        roll: eRoll,
        total: eRoll + Math.floor(enemy.atk / 2),
        portrait: enemy.icon || '🐺'
      });
    });

    // Sort descending by total initiative
    return list.sort((a, b) => b.total - a.total);
  }

  public static executePlayerAttack(
    player: PlayerStats,
    enemy: Enemy
  ): CombatActionResolution {
    const logs: CombatLogEntry[] = [];
    const dexMod = DiceEngine.getAbilityModifier(player.abilities.dex);
    const strMod = DiceEngine.getAbilityModifier(player.abilities.str);
    const atkMod = Math.max(dexMod, strMod) + (player.equippedWeapon?.atkBonus || 0);

    // D&D status penalties for player
    let hitPenalty = 0;
    if (player.statusEffects.some(s => s.type === 'poison')) hitPenalty -= 3;
    if (player.statusEffects.some(s => s.type === 'slowed')) hitPenalty -= 2;
    if (player.statusEffects.some(s => s.type === 'malnourished')) hitPenalty -= 2;
    if (player.statusEffects.some(s => s.type === 'exhausted')) hitPenalty -= 2;
    if (player.statusEffects.some(s => s.type === 'injury_fractured_arm')) hitPenalty -= 2;
    if (player.statusEffects.some(s => s.type === 'injury_concussion')) hitPenalty -= 2;
    if (player.statusEffects.some(s => s.type === 'well_fed')) hitPenalty += 1;

    // If enemy is slowed, their effective AC is reduced by 2
    const isEnemySlowed = enemy.statusEffects.some(s => s.type === 'slowed');
    const effectiveEnemyAC = isEnemySlowed ? Math.max(10, enemy.ac - 2) : enemy.ac;

    const rollResult = DiceEngine.rollD20(player.abilities.str, effectiveEnemyAC, { proficiencyBonus: 2 });
    soundManager.playDiceRoll();

    const finalRollTotal = rollResult.total + hitPenalty;

    logs.push({
      id: Math.random().toString(),
      type: 'dice',
      textEn: `🎲 Attack Roll: d20 [${rollResult.chosenRoll}] + ${atkMod}${hitPenalty !== 0 ? ` (${hitPenalty} status)` : ''} = ${finalRollTotal} vs Enemy AC ${effectiveEnemyAC}${isEnemySlowed ? ' (Slow penalty)' : ''}`,
      textTh: `🎲 ทอยโจมตี: d20 [${rollResult.chosenRoll}] + ${atkMod}${hitPenalty !== 0 ? ` (${hitPenalty} สถานะผิดปกติ)` : ''} = ${finalRollTotal} เทียบกับเกราะ AC ${effectiveEnemyAC}${isEnemySlowed ? ' (ผลของสถานะหนืด)' : ''}`,
      timestamp: Date.now()
    });

    if (rollResult.isCritFailure) {
      soundManager.playCriticalFailure();
      logs.push({
        id: Math.random().toString(),
        type: 'crit',
        textEn: `⚠️ CRITICAL FAILURE! Natural 1! Your weapon slips awkwardly!`,
        textTh: `⚠️ พลาดอย่างรุนแรง! ทอยได้ 1 อาวุธของคุณแฉลบพลาดเป้า!`,
        timestamp: Date.now()
      });
      return {
        actionNameEn: 'Attack (Critical Miss)',
        actionNameTh: 'โจมตี (พลาดเป้า)',
        isCritFail: true,
        logEntries: logs
      };
    }

    if (finalRollTotal >= effectiveEnemyAC || rollResult.isCritSuccess) {
      const isCrit = rollResult.isCritSuccess;
      if (isCrit) {
        soundManager.playCriticalHit();
        logs.push({
          id: Math.random().toString(),
          type: 'crit',
          textEn: `💥 CRITICAL HIT! Natural 20! A devastating strike!`,
          textTh: `💥 ปาฏิหาริย์แห่งโชค! CRITICAL HIT ทอยได้ 20 ดาบผ่าจุดตายอย่างจัง!`,
          timestamp: Date.now()
        });
      } else {
        soundManager.playAttack();
        logs.push({
          id: Math.random().toString(),
          type: 'player',
          textEn: `⚔️ Direct Hit! Your blade cuts through the beast's guard!`,
          textTh: `⚔️ โจมตีเข้าเป้าอย่างจัง! คมอาวุธแหวกผ่านการป้องกันของศัตรู!`,
          timestamp: Date.now()
        });
      }

      const damageRoll = DiceEngine.rollDamage(8, player.atk + atkMod, isCrit);
      const effectiveDef = enemy.guarding ? enemy.def * 2 : enemy.def;
      let finalDmg = Math.max(1, damageRoll.total - effectiveDef);

      if (player.statusEffects.some(s => s.type === 'well_fed')) {
        finalDmg += 2;
      }
      if (player.statusEffects.some(s => s.type === 'malnourished')) {
        finalDmg = Math.max(1, Math.floor(finalDmg * 0.85));
      }

      if (enemy.isBroken) {
        finalDmg = Math.floor(finalDmg * 1.5);
        logs.push({
          id: Math.random().toString(),
          type: 'crit',
          textEn: `⚡ VULNERABILITY! Staggered defense amplifies attack by +50%! (${finalDmg} DMG)`,
          textTh: `⚡ โจมตีจุดอ่อน! ศัตรูติดสถานะ Broken ได้รับความเสียหายเพิ่มขึ้น +50%! (${finalDmg} หน่วย)`,
          timestamp: Date.now()
        });
      }

      enemy.hp = Math.max(0, enemy.hp - finalDmg);
      enemy.guarding = false;

      // Apply Break damage on hit: Crit deals 8, normal deals 4
      CombatEngine.applyBreakDamage(enemy, isCrit ? 8 : 4, logs);

      logs.push({
        id: Math.random().toString(),
        type: 'damage',
        textEn: `💥 You dealt ${finalDmg} damage to ${enemy.nameEn}! (${enemy.hp}/${enemy.maxHp} HP remaining)`,
        textTh: `💥 สร้างความเสียหาย ${finalDmg} หน่วยให้แก่ ${enemy.nameTh}! (เหลือ ${enemy.hp}/${enemy.maxHp} HP)`,
        timestamp: Date.now()
      });

      return {
        playerDamageDealt: finalDmg,
        isCrit,
        actionNameEn: 'Attack',
        actionNameTh: 'โจมตี',
        logEntries: logs
      };
    } else {
      soundManager.playAttack();
      logs.push({
        id: Math.random().toString(),
        type: 'info',
        textEn: `💨 Miss! The attack was deflected by ${enemy.nameEn}'s armor.`,
        textTh: `💨 พลาดเป้า! การโจมตีถูกเบี่ยงเบนโดยการป้องกันของ ${enemy.nameTh}`,
        timestamp: Date.now()
      });
      return {
        actionNameEn: 'Attack (Miss)',
        actionNameTh: 'โจมตี (เฉียดไป)',
        logEntries: logs
      };
    }
  }

  /**
   * Execute Player Class Skills with D&D status effects (Freezing/Slow, Stun, Burning, Poison)
   */
  public static executePlayerSkill(
    player: PlayerStats,
    enemy: Enemy,
    skill: Skill,
    party: Companion[]
  ): CombatActionResolution {
    const logs: CombatLogEntry[] = [];

    if (player.mp < skill.mpCost) {
      logs.push({
        id: Math.random().toString(),
        type: 'info',
        textEn: `❌ Not enough MP! (Requires ${skill.mpCost} MP)`,
        textTh: `❌ มานาไม่เพียงพอ! (ต้องการ ${skill.mpCost} MP)`,
        timestamp: Date.now()
      });
      return {
        actionNameEn: skill.nameFallbackEn,
        actionNameTh: skill.nameFallbackTh,
        logEntries: logs
      };
    }

    player.mp -= skill.mpCost;

    // Self Heals (e.g. Second Wind)
    if (skill.healAmount && skill.targetType === 'self') {
      soundManager.playHeal();
      const prevHp = player.hp;
      player.hp = Math.min(player.maxHp, player.hp + skill.healAmount);
      const healed = player.hp - prevHp;

      logs.push({
        id: Math.random().toString(),
        type: 'heal',
        textEn: `💚 You activated ${skill.nameFallbackEn}, restoring ${healed} HP!`,
        textTh: `💚 คุณเปิดใช้งาน ${skill.nameFallbackTh} ฟื้นฟู ${healed} HP!`,
        timestamp: Date.now()
      });

      return {
        playerHealed: healed,
        actionNameEn: skill.nameFallbackEn,
        actionNameTh: skill.nameFallbackTh,
        logEntries: logs
      };
    }

    // Offensive Skills
    soundManager.playFireBurst();

    logs.push({
      id: Math.random().toString(),
      type: 'player',
      textEn: `✨ SKILL CAST: You unleash ${skill.nameFallbackEn}!`,
      textTh: `✨ ปลดปล่อยสกิล: คุณใช้ ${skill.nameFallbackTh}!`,
      timestamp: Date.now()
    });

    const isMagic = skill.element && ['ice', 'fire', 'holy', 'lightning'].includes(skill.element);
    const mod = isMagic
      ? DiceEngine.getAbilityModifier(player.abilities.int)
      : DiceEngine.getAbilityModifier(player.abilities.str);

    let mult = skill.baseDamageMultiplier || 1.4;

    // ================= ELEMENTAL / STATUS SYNERGY COMBOS =================
    // 1. Fire on Poison -> VOLATILE DETONATION
    const hasPoison = enemy.statusEffects.some(s => s.type === 'poison');
    if (skill.element === 'fire' && hasPoison) {
      mult += 0.8;
      enemy.statusEffects = enemy.statusEffects.filter(s => s.type !== 'poison');
      logs.push({
        id: Math.random().toString(),
        type: 'crit',
        textEn: `💥 ELEMENTAL COMBO! Flame ignites the venomous toxins, triggering a VOLATILE CHEMICAL DETONATION! (+80% Bonus DMG!)`,
        textTh: `💥 คอมโบธาตุระเบิด! เปลวเพลิงจุดชนวนพิษร้าย เกิดการระเบิดรุนแรง! (เพิ่มพลังโจมตี +80%!)`,
        timestamp: Date.now()
      });
    }

    // 2. Ice on Slowed / Bleeding -> CRYO-SHATTER
    const hasSlowOrBleed = enemy.statusEffects.some(s => s.type === 'slowed' || s.type === 'bleeding');
    if (skill.element === 'ice' && hasSlowOrBleed) {
      mult += 0.6;
      logs.push({
        id: Math.random().toString(),
        type: 'crit',
        textEn: `❄️ CRYO-SHATTER COMBO! Glacial frost crystalizes exposed wounds, shattering brittle armor! (+60% Bonus DMG!)`,
        textTh: `❄️ คอมโบน้ำแข็งแตกสลาย! ไอเย็นเยือกแข็งกระแทกใส่แผลเปิด บดขยี้เกราะศัตรูแหลกละเอียด! (+60% โบนัส!)`,
        timestamp: Date.now()
      });
    }

    // 3. Holy on Undead / Boss -> RADIANT RETRIBUTION
    if (skill.element === 'holy' && (enemy.isBoss || enemy.behaviorType === 'knight')) {
      mult += 0.75;
      logs.push({
        id: Math.random().toString(),
        type: 'crit',
        textEn: `✨ RADIANT RETRIBUTION! Holy celestial light sears through demonic corruption! (+75% Sacred DMG!)`,
        textTh: `✨ ทัณฑ์เทวะศักดิ์สิทธิ์! แสงสวรรค์เผาผลาญความมืดมิดของศัตรูอย่างรุนแรง! (+75% โบนัสศักดิ์สิทธิ์!)`,
        timestamp: Date.now()
      });
    }

    // 4. Lightning on Slowed / Chilled -> SUPERCONDUCT
    const hasSlowOrChilled = enemy.statusEffects.some(s => s.type === 'slowed');
    if (skill.element === 'lightning' && hasSlowOrChilled) {
      mult += 0.65;
      logs.push({
        id: Math.random().toString(),
        type: 'crit',
        textEn: `⚡ SUPERCONDUCT COMBO! Lightning arcs through conductive frost, discharging massive shock! (+65% Shock DMG!)`,
        textTh: `⚡ ซูเปอร์คอนดักต์คอมโบ! สายฟ้าผ่าลงบนไอเย็น เกิดกระแสไฟฟ้าช็อตรุนแรง! (+65% ดาเมจสายฟ้า!)`,
        timestamp: Date.now()
      });
    }

    const baseDamage = Math.floor((player.atk + mod) * mult);
    const roll = DiceEngine.rollDie(6) + DiceEngine.rollDie(6);
    const rawDmg = baseDamage + roll;
    let finalDmg = Math.max(3, rawDmg - Math.floor(enemy.def / 2));

    if (enemy.isBroken) {
      finalDmg = Math.floor(finalDmg * 1.5);
      logs.push({
        id: Math.random().toString(),
        type: 'crit',
        textEn: `⚡ VULNERABILITY! Staggered defense amplifies skill damage by +50%! (${finalDmg} DMG)`,
        textTh: `⚡ โจมตีจุดอ่อน! ศัตรูติดสถานะ Broken ได้รับความเสียหายจากสกิลเพิ่มขึ้น +50%! (${finalDmg} หน่วย)`,
        timestamp: Date.now()
      });
    }

    enemy.hp = Math.max(0, enemy.hp - finalDmg);

    // Apply Break damage from skill
    let breakAmount = 6;
    if (skill.id.includes('bash') || skill.id.includes('slam') || skill.id.includes('breaker') || skill.id.includes('earthshaker')) {
      breakAmount = 14;
    } else if (skill.id.includes('cleave') || skill.id.includes('whirlwind') || skill.id.includes('meteor')) {
      breakAmount = 10;
    }
    if (skill.element && enemy.weaknesses && enemy.weaknesses.includes(skill.element)) {
      breakAmount += 6;
      logs.push({
        id: Math.random().toString(),
        type: 'crit',
        textEn: `🎯 WEAKNESS EXPLOITED! ${skill.element.toUpperCase()} strike crushes enemy break shield! (+6 Break)`,
        textTh: `🎯 โจมตีธาตุที่แพ้ทาง! ธาตุ ${skill.element.toUpperCase()} ทำลายเกราะ Break ของศัตรูอย่างหนัก! (+6 Break)`,
        timestamp: Date.now()
      });
    }
    CombatEngine.applyBreakDamage(enemy, breakAmount, logs);

    // Status Condition Infliction logic
    if (skill.inflictsStatus) {
      const chance = skill.statusChance || 0.80;
      if (Math.random() <= chance) {
        const duration = skill.statusDuration || 2;
        const statusType = skill.inflictsStatus;

        // Special handling for Freezing / Slow
        if (statusType === 'frozen') {
          // 50% chance for full Freeze (turn loss), 50% for Slow (sluggish)
          if (Math.random() < 0.5) {
            StatusEffectEngine.addStatusEffect(enemy, { type: 'frozen', duration: 1, power: 3 });
            logs.push({
              id: Math.random().toString(),
              type: 'status',
              textEn: `❄️ DEEP FREEZE! ${enemy.nameEn} is encased in crystal ice! (Skips next turn!)`,
              textTh: `❄️ แช่แข็งสมบูรณ์! ร่างของ ${enemy.nameTh} ถูกห่อหุ้มด้วยผลึกน้ำแข็ง (ศัตรูจะเสียเทิร์นถัดไป!)`,
              timestamp: Date.now()
            });
          } else {
            StatusEffectEngine.addStatusEffect(enemy, { type: 'slowed', duration: 2, power: 0 });
            logs.push({
              id: Math.random().toString(),
              type: 'status',
              textEn: `🐌 SLOW AFFLICTION! Sub-zero frost freezes ${enemy.nameEn}'s limbs! (Slowed status for 2 turns!)`,
              textTh: `🐌 ติดสถานะหนืด! ไอเย็นเยือกแข็งทำให้กล้ามเนื้อของ ${enemy.nameTh} เคลื่อนไหวฝืดเคือง (ติดสถานะหนืด 2 เทิร์น!)`,
              timestamp: Date.now()
            });
          }
        } else if (statusType === 'stunned') {
          StatusEffectEngine.addStatusEffect(enemy, { type: 'stunned', duration: 1, power: 0 });
          logs.push({
            id: Math.random().toString(),
            type: 'status',
            textEn: `💫 CONCUSSIVE STUN! ${enemy.nameEn} is dazed and CANNOT ACT next turn!`,
            textTh: `💫 สตั๊นมึนงง! แรงกระแทกทำให้ ${enemy.nameTh} มึนงงชะงัก (ข้ามเทิร์นถัดไป!)`,
            timestamp: Date.now()
          });
        } else if (statusType === 'burning') {
          StatusEffectEngine.addStatusEffect(enemy, { type: 'burning', duration: 2, power: 5 });
          logs.push({
            id: Math.random().toString(),
            type: 'status',
            textEn: `🔥 IGNITED! ${enemy.nameEn} bursts into persistent aether flames!`,
            textTh: `🔥 เปลวเพลิงลุกไหม้! ${enemy.nameTh} ติดสถานะเผาไหม้ เสียเลือดต่อเนื่อง!`,
            timestamp: Date.now()
          });
        } else if (statusType === 'poison') {
          StatusEffectEngine.addStatusEffect(enemy, { type: 'poison', duration: 3, power: 4 });
          logs.push({
            id: Math.random().toString(),
            type: 'status',
            textEn: `🧪 ENVENOMED! Deadly viper toxins course through ${enemy.nameEn}'s body! (Poisoned)`,
            textTh: `🧪 พิษแทรกซึม! พิษร้ายเข้าสู่กระแสเลือดของ ${enemy.nameTh}! (ติดพิษต่อเนื่อง)`,
            timestamp: Date.now()
          });
        } else {
          StatusEffectEngine.addStatusEffect(enemy, { type: statusType, duration, power: 3 });
        }
      }
    }

    logs.push({
      id: Math.random().toString(),
      type: 'damage',
      textEn: `💥 ${skill.nameFallbackEn} struck ${enemy.nameEn} for ${finalDmg} damage! (${enemy.hp}/${enemy.maxHp} HP remaining)`,
      textTh: `💥 ${skill.nameFallbackTh} สร้างความเสียหาย ${finalDmg} หน่วยแก่ ${enemy.nameTh}! (เหลือ ${enemy.hp}/${enemy.maxHp} HP)`,
      timestamp: Date.now()
    });

    return {
      playerDamageDealt: finalDmg,
      actionNameEn: skill.nameFallbackEn,
      actionNameTh: skill.nameFallbackTh,
      logEntries: logs
    };
  }

  /**
   * Executes multi-target AOE skills (Whirlwind, Ground Breaker, Blizzard, Meteor,
   * Rain of Arrows, Holy Nova, Dark Nova) across all living battlefield enemies.
   * Deducts MP only once and processes individual Break & Status interactions.
   */
  public static executePlayerAoeSkill(
    player: PlayerStats,
    enemies: Enemy[],
    skill: Skill,
    party: Companion[]
  ): CombatActionResolution {
    const logs: CombatLogEntry[] = [];
    const aliveEnemies = enemies.filter(e => e.hp > 0);

    if (player.mp < skill.mpCost) {
      logs.push({
        id: Math.random().toString(),
        type: 'info',
        textEn: `❌ Not enough MP for ${skill.nameFallbackEn}! (Requires ${skill.mpCost} MP)`,
        textTh: `❌ มานาไม่เพียงพอสำหรับ ${skill.nameFallbackTh}! (ต้องการ ${skill.mpCost} MP)`,
        timestamp: Date.now()
      });
      return {
        actionNameEn: skill.nameFallbackEn,
        actionNameTh: skill.nameFallbackTh,
        logEntries: logs
      };
    }

    player.mp -= skill.mpCost;
    soundManager.playFireBurst();

    logs.push({
      id: Math.random().toString(),
      type: 'crit',
      textEn: `💥 AOE ULTIMATE: ${player.name} unleashes ${skill.nameFallbackEn} across the entire battlefield!`,
      textTh: `💥 ท่าไม้ตายครอบคลุมพื้นที่: ${player.name} ปปลดปล่อย ${skill.nameFallbackTh} กวาดล้างทั้งสมรภูมิ!`,
      timestamp: Date.now()
    });

    const isMagic = skill.element && ['ice', 'fire', 'holy', 'lightning'].includes(skill.element);
    const mod = isMagic
      ? DiceEngine.getAbilityModifier(player.abilities.int)
      : DiceEngine.getAbilityModifier(player.abilities.str);

    let totalDamageDealt = 0;

    aliveEnemies.forEach(curEnemy => {
      let mult = skill.baseDamageMultiplier || 1.35;

      // Synergy combos per enemy:
      if (skill.element === 'fire' && curEnemy.statusEffects.some(s => s.type === 'poison')) {
        mult += 0.7;
        curEnemy.statusEffects = curEnemy.statusEffects.filter(s => s.type !== 'poison');
        logs.push({
          id: Math.random().toString(),
          type: 'crit',
          textEn: `💥 VOLATILE DETONATION on ${curEnemy.nameEn}! (+70% Combo DMG)`,
          textTh: `💥 พิษระเบิดเพลิงใส่ ${curEnemy.nameTh}! (+70% โบนัสคอมโบ)`,
          timestamp: Date.now()
        });
      }

      if (skill.element === 'ice' && curEnemy.statusEffects.some(s => s.type === 'slowed' || s.type === 'bleeding')) {
        mult += 0.6;
        logs.push({
          id: Math.random().toString(),
          type: 'crit',
          textEn: `❄️ CRYO-SHATTER on ${curEnemy.nameEn}! (+60% Shatter DMG)`,
          textTh: `❄️ คอมโบน้ำแข็งแตกสลายใส่ ${curEnemy.nameTh}! (+60% โบนัส)`,
          timestamp: Date.now()
        });
      }

      const baseDamage = Math.floor((player.atk + mod) * mult);
      const roll = DiceEngine.rollDie(6) + DiceEngine.rollDie(4);
      let rawDmg = Math.max(3, baseDamage + roll - Math.floor(curEnemy.def / 2));

      if (curEnemy.isBroken) {
        rawDmg = Math.floor(rawDmg * 1.5);
      }

      curEnemy.hp = Math.max(0, curEnemy.hp - rawDmg);
      totalDamageDealt += rawDmg;

      // Apply Break damage
      const breakAmt = (skill.id.includes('breaker') || skill.id.includes('earthshaker')) ? 14 : 9;
      CombatEngine.applyBreakDamage(curEnemy, breakAmt, logs);

      logs.push({
        id: Math.random().toString(),
        type: 'damage',
        textEn: `⚔️ ${curEnemy.nameEn} takes ${rawDmg} AOE damage! (${curEnemy.hp}/${curEnemy.maxHp} HP)`,
        textTh: `⚔️ ${curEnemy.nameTh} โดนดาเมจพื้นที่ ${rawDmg} หน่วย! (เหลือ ${curEnemy.hp}/${curEnemy.maxHp} HP)`,
        timestamp: Date.now()
      });

      // Status Infliction
      if (skill.inflictsStatus && Math.random() <= (skill.statusChance || 0.75)) {
        StatusEffectEngine.addStatusEffect(curEnemy, {
          type: skill.inflictsStatus,
          duration: skill.statusDuration || 2,
          power: 4
        });
      }
    });

    return {
      playerDamageDealt: totalDamageDealt,
      actionNameEn: skill.nameFallbackEn,
      actionNameTh: skill.nameFallbackTh,
      logEntries: logs
    };
  }

  public static executeFireBurst(
    player: PlayerStats,
    enemy: Enemy
  ): CombatActionResolution {
    const fireSkill: Skill = {
      id: 'skill_fire_burst',
      nameKey: 'skill_fire_burst',
      nameFallbackEn: 'Fire Burst',
      nameFallbackTh: 'ระเบิดเพลิง (Fire Burst)',
      descKey: 'desc_fire_burst',
      descFallbackEn: 'Hurls an explosive sphere of aether flames.',
      descFallbackTh: 'ขว้างลูกบอลเพลิงระเบิดใส่ศัตรู',
      mpCost: 3,
      icon: '🔥',
      targetType: 'single_enemy',
      baseDamageMultiplier: 1.5,
      element: 'fire',
      inflictsStatus: 'burning',
      statusDuration: 2,
      statusChance: 0.85,
      requiredLevel: 1
    };
    return this.executePlayerSkill(player, enemy, fireSkill, []);
  }

  public static executeSynergy(
    synergy: SynergySkill,
    player: PlayerStats,
    party: Companion[],
    enemy: Enemy
  ): CombatActionResolution {
    const logs: CombatLogEntry[] = [];
    if (player.mp < synergy.costMp) {
      logs.push({
        id: Math.random().toString(),
        type: 'info',
        textEn: `❌ Not enough MP to trigger ${synergy.nameEn}!`,
        textTh: `❌ มานาไม่เพียงพอสำหรับสกิลประสาน ${synergy.nameTh}!`,
        timestamp: Date.now()
      });
      return {
        actionNameEn: synergy.nameEn,
        actionNameTh: synergy.nameTh,
        logEntries: logs
      };
    }

    player.mp -= synergy.costMp;
    soundManager.playCriticalHit();

    logs.push({
      id: Math.random().toString(),
      type: 'synergy',
      textEn: `🌟 PARTY SYNERGY: ${synergy.nameEn.toUpperCase()}! ${synergy.descEn}`,
      textTh: `🌟 ท่าประสานปาร์ตี้: ${synergy.nameTh}! ${synergy.descTh}`,
      timestamp: Date.now()
    });

    if (synergy.type === 'damage') {
      const dmg = Math.floor((player.atk + 12) * synergy.power);
      enemy.hp = Math.max(0, enemy.hp - dmg);
      logs.push({
        id: Math.random().toString(),
        type: 'damage',
        textEn: `💥 The combined party assault tore through the enemy for ${dmg} devastating damage!`,
        textTh: `💥 การจู่โจมผสานพลังสร้างความเสียหายมหึมา ${dmg} หน่วย!`,
        timestamp: Date.now()
      });

      if (synergy.id === 'blessed_blade') {
        const healAmt = 12;
        player.hp = Math.min(player.maxHp, player.hp + healAmt);
        party.forEach(c => {
          if (!c.isDowned) c.hp = Math.min(c.maxHp, c.hp + healAmt);
        });
        logs.push({
          id: Math.random().toString(),
          type: 'heal',
          textEn: `✨ Consecrated prayers healed party members for ${healAmt} HP!`,
          textTh: `✨ ไออุ่นศักดิ์สิทธิ์จากการผสานเพลงดาบฟื้นฟู 12 HP ให้สมาชิกปาร์ตี้ทุกคน!`,
          timestamp: Date.now()
        });
      }
    } else if (synergy.type === 'buff') {
      player.hp = Math.min(player.maxHp, player.hp + synergy.power);
      party.forEach(c => {
        c.hp = Math.min(c.maxHp, c.hp + synergy.power);
        c.guarding = true;
      });
      logs.push({
        id: Math.random().toString(),
        type: 'heal',
        textEn: `✨ Radiant light shields the party, granting protective barrier and restoring ${synergy.power} HP!`,
        textTh: `✨ แสงศักดิ์สิทธิ์ปกป้องปาร์ตี้ ฟื้นฟู ${synergy.power} HP และเพิ่มการป้องกันให้ทุกคน!`,
        timestamp: Date.now()
      });
    }

    return {
      actionNameEn: synergy.nameEn,
      actionNameTh: synergy.nameTh,
      logEntries: logs
    };
  }

  public static executeDefend(player: PlayerStats): CombatActionResolution {
    player.guarding = true;
    soundManager.playDefend();
    const logs: CombatLogEntry[] = [{
      id: Math.random().toString(),
      type: 'status',
      textEn: `🛡️ You raise your shield into Guard stance! Next incoming damage reduced by 50%.`,
      textTh: `🛡️ คุณยกโล่และตั้งการ์ดป้องกัน! ความเสียหายครั้งถัดไปจะลดลง 50%`,
      timestamp: Date.now()
    }];

    return {
      actionNameEn: 'Defend',
      actionNameTh: 'ตั้งรับ',
      logEntries: logs
    };
  }

  public static executeHelpRevive(
    player: PlayerStats,
    targetAlly: Companion
  ): CombatActionResolution {
    const logs: CombatLogEntry[] = [];
    if (!targetAlly.isDowned) {
      return {
        actionNameEn: 'Help',
        actionNameTh: 'ช่วยเหลือ',
        logEntries: logs
      };
    }

    targetAlly.isDowned = false;
    targetAlly.hp = 12;
    soundManager.playHeal();

    logs.push({
      id: Math.random().toString(),
      type: 'heal',
      textEn: `🤝 You pull ${targetAlly.name} back to their feet with steady resolve! (${targetAlly.name} revived with 12 HP)`,
      textTh: `🤝 คุณรีบประคอง ${targetAlly.name} ลุกขึ้นมาสู้ต่อ! (${targetAlly.name} ฟื้นคืนสติ 12 HP)`,
      timestamp: Date.now()
    });

    return {
      actionNameEn: 'Help Ally',
      actionNameTh: 'ช่วยเหลือสหาย',
      logEntries: logs
    };
  }

  public static executeUseItem(
    player: PlayerStats,
    itemId: string,
    inventory: Item[],
    targetPartyMember?: PlayerStats | Companion
  ): CombatActionResolution {
    const logs: CombatLogEntry[] = [];
    const itemIdx = inventory.findIndex(i => i.id === itemId);
    if (itemIdx === -1) {
      return {
        actionNameEn: 'Use Item',
        actionNameTh: 'ใช้ไอเทม',
        success: false,
        failReason: 'not_found',
        failMessageEn: 'Item not found in inventory.',
        failMessageTh: 'ไม่พบไอเทมในกระเป๋าเก็บของ',
        logEntries: logs
      };
    }

    const item = inventory[itemIdx];
    const target = targetPartyMember || player;
    const isTargetDowned = Boolean(target.isDowned || target.hp <= 0);

    const DEBUFF_STATUS_TYPES: StatusEffectType[] = [
      'poison',
      'burning',
      'bleeding',
      'corrosion',
      'slowed',
      'frozen',
      'stunned',
      'cursed',
      'feared',
      'shocked',
      'malnourished',
      'exhausted',
      'injury_sprained_ankle',
      'injury_deep_gash',
      'injury_concussion',
      'injury_fractured_arm'
    ];

    // Rule 1: Revival items can only be used on downed targets
    if (item.revivesDowned && !isTargetDowned) {
      return {
        actionNameEn: 'Use Item',
        actionNameTh: 'ใช้ไอเทม',
        success: false,
        failReason: 'not_downed',
        failMessageEn: `${target.name} is conscious and does not need revival.`,
        failMessageTh: `${target.name} มีสติอยู่ จึงไม่จำเป็นต้องใช้ไอเทมชุบชีวิต`,
        logEntries: logs
      };
    }

    // Rule 2: Standard potions cannot revive downed targets unless item.revivesDowned is true
    if (!item.revivesDowned && isTargetDowned) {
      return {
        actionNameEn: 'Use Item',
        actionNameTh: 'ใช้ไอเทม',
        success: false,
        failReason: 'target_downed',
        failMessageEn: `Standard potions cannot revive a downed ally. Use a Phoenix Feather or revival item.`,
        failMessageTh: `น้ำยาทั่วไปไม่สามารถชุบชีวิตผู้หมดสติได้ จำเป็นต้องใช้ขนนกฟีนิกซ์หรือไอเทมชุบชีวิต`,
        logEntries: logs
      };
    }

    // Rule 3: Check if item has any effect
    const canHeal = Boolean(item.hpRestore && target.hp < target.maxHp);
    const canRestoreMp = Boolean(item.mpRestore && target.mp < target.maxMp);
    let canCureStatus = false;
    if (item.curesStatus === 'all' || item.curesStatus === 'debuffs') {
      canCureStatus = Boolean(target.statusEffects && target.statusEffects.some(s => DEBUFF_STATUS_TYPES.includes(s.type)));
    } else if (item.id === 'healing_bandages') {
      canCureStatus = Boolean(target.statusEffects && target.statusEffects.some(s => s.type === 'bleeding' || s.type.startsWith('injury_')));
    } else if (item.curesStatus) {
      canCureStatus = Boolean(target.statusEffects && target.statusEffects.some(s => s.type === item.curesStatus));
    }
    const canBuff = Boolean(item.atkBonus || item.defBonus || item.acBonus);

    if (!item.revivesDowned && !canHeal && !canRestoreMp && !canCureStatus && !canBuff) {
      return {
        actionNameEn: 'Use Item',
        actionNameTh: 'ใช้ไอเทม',
        success: false,
        failReason: 'no_effect',
        failMessageEn: `No effect: ${target.name} is already at full health/mana with no afflicting status.`,
        failMessageTh: `ไม่มีผลลัพธ์: ${target.name} มีพลังชีวิตและมานาเต็มอยู่แล้ว และไม่มีสถานะผิดปกติ`,
        logEntries: logs
      };
    }

    let healed = 0;

    // Apply revival
    if (item.revivesDowned && isTargetDowned) {
      soundManager.playLevelUp();
      target.isDowned = false;
      const reviveAmount = item.hpRestore || Math.max(15, Math.floor(target.maxHp * 0.5));
      target.hp = Math.min(target.maxHp, Math.max(1, reviveAmount));
      healed = target.hp;

      logs.push({
        id: Math.random().toString(),
        type: 'heal',
        textEn: `🪶 ${target.name} was resurrected by the divine warmth of ${item.nameFallbackEn}! (${target.hp}/${target.maxHp} HP)`,
        textTh: `🪶 ${target.name} ได้รับการชุบชีวิตด้วยไออุ่นศักดิ์สิทธิ์ของ ${item.nameFallbackTh}! (${target.hp}/${target.maxHp} HP)`,
        timestamp: Date.now()
      });
    } else if (item.hpRestore && canHeal) {
      soundManager.playHeal();
      const prevHp = target.hp;
      target.hp = Math.min(target.maxHp, target.hp + item.hpRestore);
      healed = target.hp - prevHp;

      logs.push({
        id: Math.random().toString(),
        type: 'heal',
        textEn: `🧪 Applied ${item.nameFallbackEn} to ${target.name}, restoring ${healed} HP!`,
        textTh: `🧪 ใช้งาน ${item.nameFallbackTh} ให้ ${target.name} ฟื้นฟู ${healed} HP!`,
        timestamp: Date.now()
      });
    }

    // Apply MP restoration
    if (item.mpRestore && canRestoreMp) {
      soundManager.playHeal();
      const prevMp = target.mp;
      target.mp = Math.min(target.maxMp, target.mp + item.mpRestore);
      const restored = target.mp - prevMp;
      logs.push({
        id: Math.random().toString(),
        type: 'heal',
        textEn: `💧 Restored ${restored} MP to ${target.name}!`,
        textTh: `💧 ฟื้นฟูมานา ${restored} หน่วยให้ ${target.name}!`,
        timestamp: Date.now()
      });
    }

    // Apply status cure
    if (item.curesStatus === 'all' || item.curesStatus === 'debuffs') {
      const removed = (target.statusEffects || []).filter(s => DEBUFF_STATUS_TYPES.includes(s.type));
      target.statusEffects = (target.statusEffects || []).filter(s => !DEBUFF_STATUS_TYPES.includes(s.type));
      if (removed.length > 0) {
        logs.push({
          id: Math.random().toString(),
          type: 'status',
          textEn: `✨ Cleansed all negative status effects from ${target.name}!`,
          textTh: `✨ ชำระล้างสถานะผิดปกติทั้งหมดของ ${target.name}!`,
          timestamp: Date.now()
        });
      }
    } else if (item.id === 'healing_bandages') {
      const removed = (target.statusEffects || []).filter(s => s.type === 'bleeding' || s.type.startsWith('injury_'));
      target.statusEffects = (target.statusEffects || []).filter(s => s.type !== 'bleeding' && !s.type.startsWith('injury_'));
      if (removed.length > 0) {
        logs.push({
          id: Math.random().toString(),
          type: 'status',
          textEn: `🩹 Bandaged wounds and treated lingering injuries on ${target.name}!`,
          textTh: `🩹 พันแผลและรักษาอาการบาดเจ็บสะสมของ ${target.name}!`,
          timestamp: Date.now()
        });
      }
    } else if (item.curesStatus) {
      const hadStatus = (target.statusEffects || []).some(s => s.type === item.curesStatus);
      target.statusEffects = (target.statusEffects || []).filter(s => s.type !== item.curesStatus);
      if (hadStatus) {
        logs.push({
          id: Math.random().toString(),
          type: 'status',
          textEn: `🌿 Cured status effect: ${item.curesStatus} on ${target.name}!`,
          textTh: `🌿 ขจัดสถานะผิดปกติ ${item.curesStatus} ของ ${target.name}!`,
          timestamp: Date.now()
        });
      }
    }

    // Deduct quantity strictly on success
    if ((item.quantity || 1) > 1) {
      item.quantity = (item.quantity || 1) - 1;
    } else {
      inventory.splice(itemIdx, 1);
    }

    return {
      playerHealed: healed,
      actionNameEn: 'Use Item',
      actionNameTh: 'ใช้ไอเทม',
      success: true,
      logEntries: logs
    };
  }

  /**
   * Execute Enemy Turn with Full D&D Status Conditions Check
   */
  public static executeEnemyTurn(
    enemy: Enemy,
    player: PlayerStats,
    party: Companion[]
  ): CombatActionResolution {
    const logs: CombatLogEntry[] = [];

    // 1. Tick DoT: Burning & Poison
    if (enemy.statusEffects.length > 0) {
      enemy.statusEffects.forEach(st => {
        if (st.type === 'burning') {
          const dmg = st.power || 4;
          enemy.hp = Math.max(0, enemy.hp - dmg);
          logs.push({
            id: Math.random().toString(),
            type: 'status',
            textEn: `🔥 ${enemy.nameEn} suffers ${dmg} burning aether fire damage! (${enemy.hp}/${enemy.maxHp} HP)`,
            textTh: `🔥 ${enemy.nameTh} ถูกเพลิงเผาไหม้ เสียหาย ${dmg} หน่วย! (เหลือ ${enemy.hp}/${enemy.maxHp} HP)`,
            timestamp: Date.now()
          });
        }
        if (st.type === 'poison') {
          const dmg = st.power || 3;
          enemy.hp = Math.max(0, enemy.hp - dmg);
          logs.push({
            id: Math.random().toString(),
            type: 'status',
            textEn: `🧪 ${enemy.nameEn} writhes in agony from ${dmg} poison damage!`,
            textTh: `🧪 ${enemy.nameTh} ทรมานจากพิษ เสียหาย ${dmg} หน่วย!`,
            timestamp: Date.now()
          });
        }
      });

      if (enemy.hp <= 0) {
        return {
          actionNameEn: 'Enemy Affliction Defeat',
          actionNameTh: 'ศัตรูสิ้นชีพจากสถานะผิดปกติ',
          logEntries: logs
        };
      }
    }

    // Decrement enemy status durations
    enemy.statusEffects = enemy.statusEffects
      .map(s => ({ ...s, duration: s.duration - 1 }))
      .filter(s => s.duration > 0);

    // 1b. TURN SKIP CHECK: BROKEN / STAGGERED (เกราะแตกสลาย/เสียศูนย์)
    if (enemy.isBroken) {
      enemy.breakRecoveryTurns = (enemy.breakRecoveryTurns || 1) - 1;
      const recovered = enemy.breakRecoveryTurns <= 0;
      if (recovered) {
        enemy.isBroken = false;
        enemy.breakMeter = enemy.maxBreak || 15;
      }
      logs.push({
        id: Math.random().toString(),
        type: 'status',
        textEn: `💫 [BROKEN / STAGGERED] ${enemy.nameEn} is stunned and unable to act! ${recovered ? `🛡️ Regained posture and restored break shield!` : ''}`,
        textTh: `💫 [เกราะแตก/เสียหลัก] ${enemy.nameTh} ติดสถานะ Broken เสียเทิร์นนี้! ${recovered ? `🛡️ รวบรวมสติและฟื้นฟูเกราะป้องกันกลับมาได้!` : ''}`,
        timestamp: Date.now()
      });
      enemy.currentIntent = CombatEngine.calculateEnemyIntent(enemy, [player, ...party]);
      return {
        actionNameEn: 'Broken (Turn Lost)',
        actionNameTh: 'เสียศูนย์ (เสียเทิร์น)',
        logEntries: logs
      };
    }

    // 1c. INTENT CHECK: GUARD ACTION (ตั้งการ์ดป้องกัน)
    if (enemy.currentIntent?.actionType === 'guard') {
      enemy.guarding = true;
      soundManager.playDefend();
      logs.push({
        id: Math.random().toString(),
        type: 'status',
        textEn: `🛡️ ${enemy.nameEn} locks behind its fortified shield in a defensive posture! (Defense doubled for upcoming strikes)`,
        textTh: `🛡️ ${enemy.nameTh} ยกโล่ขึ้นตั้งการ์ดป้องกันหนาแน่น! (เพิ่มพลังป้องกันเป็น 2 เท่าในการโจมตีถัดไป)`,
        timestamp: Date.now()
      });
      enemy.currentIntent = CombatEngine.calculateEnemyIntent(enemy, [player, ...party]);
      return {
        actionNameEn: 'Defensive Guard',
        actionNameTh: 'ตั้งการ์ดป้องกัน',
        logEntries: logs
      };
    }

    // 2. TURN SKIP CHECK: FROZEN (แช่แข็ง)
    const isFrozen = enemy.statusEffects.some(s => s.type === 'frozen');
    if (isFrozen) {
      logs.push({
        id: Math.random().toString(),
        type: 'status',
        textEn: `❄️ [FROZEN] ${enemy.nameEn} is trapped in glacial ice and SKIPS ITS TURN!`,
        textTh: `❄️ [แช่แข็ง] ${enemy.nameTh} ถูกแช่แข็งในก้อนน้ำแข็งแน่นหนา ข้ามเทิร์นนี้!`,
        timestamp: Date.now()
      });
      return {
        actionNameEn: 'Frozen (Turn Lost)',
        actionNameTh: 'ถูกแช่แข็ง (เสียเทิร์น)',
        logEntries: logs
      };
    }

    // 3. TURN SKIP CHECK: STUNNED (มึนงง)
    const isStunned = enemy.statusEffects.some(s => s.type === 'stunned');
    if (isStunned) {
      logs.push({
        id: Math.random().toString(),
        type: 'status',
        textEn: `💫 [STUNNED] ${enemy.nameEn} is dizzy from the concussive blow and CANNOT MOVE!`,
        textTh: `💫 [มึนงง] ${enemy.nameTh} มึนงงอย่างรุนแรง ไม่สามารถขยับตัวได้ในเทิร์นนี้!`,
        timestamp: Date.now()
      });
      return {
        actionNameEn: 'Stunned (Turn Lost)',
        actionNameTh: 'มึนงง (เสียเทิร์น)',
        logEntries: logs
      };
    }

    // 4. SLOWED CHECK: 50% chance to lose turn entirely due to viscous lethargy
    const isSlowed = enemy.statusEffects.some(s => s.type === 'slowed');
    if (isSlowed && Math.random() < 0.50) {
      logs.push({
        id: Math.random().toString(),
        type: 'status',
        textEn: `🐌 [SLOWED] ${enemy.nameEn} is burdened by thick viscous frost, failing to coordinate an attack!`,
        textTh: `🐌 [สถานะหนืด] ร่างกายของ ${enemy.nameTh} เคลื่อนไหวช้าเกินไปจนพลาดโอกาสโจมตีในเทิร์นนี้!`,
        timestamp: Date.now()
      });
      return {
        actionNameEn: 'Slowed (Action Failed)',
        actionNameTh: 'สถานะหนืด (ออกท่าไม่ทัน)',
        logEntries: logs
      };
    }

    // Pick target: prioritize frontline active members
    const allLivingMembers = [player, ...party].filter(m => !m.isDowned);
    if (allLivingMembers.length === 0) {
      return {
        actionNameEn: 'Party Defeated',
        actionNameTh: 'ปาร์ตี้พ่ายแพ้',
        logEntries: logs
      };
    }

    // Frontline takes higher aggro weight
    const frontlineLiving = allLivingMembers.filter(m => m.formation === 'front');
    const target = frontlineLiving.length > 0 && Math.random() < 0.75
      ? frontlineLiving[Math.floor(Math.random() * frontlineLiving.length)]
      : allLivingMembers[Math.floor(Math.random() * allLivingMembers.length)];

    const targetAC = target.ac || 14;

    // Poison disadvantage on enemy attack
    const isPoisoned = enemy.statusEffects.some(s => s.type === 'poison');
    const poisonDebuff = isPoisoned ? -3 : 0;

    const attackRoll = DiceEngine.rollDie(20) + Math.floor(enemy.atk / 2) + poisonDebuff;

    logs.push({
      id: Math.random().toString(),
      type: 'dice',
      textEn: `🎲 ${enemy.nameEn} strikes at ${target.name}: roll [${attackRoll}] vs AC ${targetAC}`,
      textTh: `🎲 ${enemy.nameTh} โจมตีใส่ ${target.name}: ทอย [${attackRoll}] เทียบกับเกราะ AC ${targetAC}`,
      timestamp: Date.now()
    });

    if (attackRoll >= targetAC) {
      soundManager.playEnemyHit();
      let rawDamage = DiceEngine.rollDie(6) + enemy.atk;

      // Slowed enemy deals 30% less impact damage
      if (isSlowed) {
        rawDamage = Math.max(2, Math.floor(rawDamage * 0.7));
      }

      if (enemy.isBoss && enemy.hp <= 35) {
        rawDamage += 4;
        logs.push({
          id: Math.random().toString(),
          type: 'crit',
          textEn: `⚡ AETHER OVERLOAD! Boss radiates dark lightning!`,
          textTh: `⚡ คลื่นพลังบอสระเบิด! แสงสายฟ้าสีดำแผ่พุ่งเพิ่มพลังโจมตี!`,
          timestamp: Date.now()
        });
      }

      let finalDmg = Math.max(1, rawDamage - target.def);
      if (target.guarding) {
        finalDmg = Math.max(1, Math.floor(finalDmg * 0.5));
        target.guarding = false;
        logs.push({
          id: Math.random().toString(),
          type: 'status',
          textEn: `🛡️ ${target.name}'s Guard absorbed half the impact!`,
          textTh: `🛡️ การตั้งการ์ดของ ${target.name} ลดแรงกระแทกลงได้ครึ่งหนึ่ง!`,
          timestamp: Date.now()
        });
      }

      target.hp = Math.max(0, target.hp - finalDmg);

      // Enemy Status Infliction on Target (Normalized through StatusEffectEngine)
      if (enemy.id.includes('frost_drake') || enemy.id.includes('malakor')) {
        if (Math.random() < 0.60) {
          StatusEffectEngine.addStatusEffect(target, { type: 'slowed', duration: 2, power: 0 });
          logs.push({
            id: Math.random().toString(),
            type: 'status',
            textEn: `❄️ FROSTBREATH! ${target.name} is chilled to the bone! (Slowed status applied)`,
            textTh: `❄️ ลมหายใจเยือกแข็ง! ${target.name} โดนไอเย็นจัดจนติดสถานะหนืด (Slowed)!`,
            timestamp: Date.now()
          });
        }
        if (enemy.id.includes('malakor') && Math.random() < 0.35) {
          StatusEffectEngine.addStatusEffect(target, { type: 'frozen', duration: 1, power: 0 });
          logs.push({
            id: Math.random().toString(),
            type: 'status',
            textEn: `❄️ VOID FREEZE! ${target.name} is encased in glacial aether ice!`,
            textTh: `❄️ มนต์แช่แข็งความว่างเปล่า! ${target.name} ถูกผนึกในก้อนน้ำแข็ง ข้ามเทิร์น!`,
            timestamp: Date.now()
          });
        }
      } else if (enemy.id.includes('goblin') || enemy.id.includes('cavern_slime')) {
        if (Math.random() < 0.60) {
          StatusEffectEngine.addStatusEffect(target, { type: 'poison', duration: 3, power: 3 });
          logs.push({
            id: Math.random().toString(),
            type: 'status',
            textEn: `🧪 VENOM SNARE! ${target.name} was afflicted by caustic poison!`,
            textTh: `🧪 พิษกัดกร่อน! ${target.name} ถูกพิษร้ายแล่นเข้าสู่กระแสเลือด!`,
            timestamp: Date.now()
          });
        }
        if (enemy.id.includes('cavern_slime') && Math.random() < 0.50) {
          StatusEffectEngine.addStatusEffect(target, { type: 'slowed', duration: 2, power: 0 });
          logs.push({
            id: Math.random().toString(),
            type: 'status',
            textEn: `🐌 ACID OOZE! ${target.name} is coated in viscous slime! (Slowed applied)`,
            textTh: `🐌 เมือกกรดเหนียวหนืด! ${target.name} เคลื่อนไหวช้าลงอย่างเห็นได้ชัด!`,
            timestamp: Date.now()
          });
        }
      } else if (enemy.id.includes('wolf') || enemy.id.includes('bone_archer')) {
        if (Math.random() < 0.55) {
          StatusEffectEngine.addStatusEffect(target, { type: 'bleeding', duration: 2, power: 3 });
          logs.push({
            id: Math.random().toString(),
            type: 'status',
            textEn: `🩸 CRIPPLING STRIKE! ${target.name} suffers open wounds and begins bleeding!`,
            textTh: `🩸 บาดแผลฉกรรจ์! ${target.name} เลือดไหลริน เสีย HP ทุกครั้งที่ขยับ!`,
            timestamp: Date.now()
          });
        }
      } else if (enemy.id.includes('troll') || enemy.id.includes('harpy') || enemy.id.includes('hollow_warden')) {
        if (Math.random() < 0.50) {
          StatusEffectEngine.addStatusEffect(target, { type: 'stunned', duration: 1, power: 0 });
          logs.push({
            id: Math.random().toString(),
            type: 'status',
            textEn: `💫 CONCUSSIVE SLAM! ${target.name} is STUNNED by the massive tremor!`,
            textTh: `💫 แรงกระแทกสนั่น! ${target.name} เกิดอาการมึนงง (Stunned) เสียสมาธิในเทิร์นถัดไป!`,
            timestamp: Date.now()
          });
        }
      } else if (enemy.id.includes('lich') || enemy.id.includes('cultist')) {
        if (Math.random() < 0.45) {
          StatusEffectEngine.addStatusEffect(target, { type: 'cursed', duration: 2, power: 0 });
          logs.push({
            id: Math.random().toString(),
            type: 'status',
            textEn: `🔮 NETHER CURSE! ${target.name} is cursed by dark void magic!`,
            textTh: `🔮 คำสาปเนเธอร์! ${target.name} ถูกมนตร์ดำครอบงำ ค่าความแม่นยำลดลง!`,
            timestamp: Date.now()
          });
        }
      } else if (enemy.id.includes('basilisk')) {
        if (Math.random() < 0.65) {
          StatusEffectEngine.addStatusEffect(target, { type: 'slowed', duration: 3, power: 0 });
          logs.push({
            id: Math.random().toString(),
            type: 'status',
            textEn: `👁️ PETRIFYING GAZE! ${target.name}'s muscles turn to sluggish stone!`,
            textTh: `👁️ แววตากลายเป็นหิน! ร่างกายของ ${target.name} หนักอึ้งดั่งศิลา ติดสถานะหนืด!`,
            timestamp: Date.now()
          });
        }
      }

      // Check if target becomes downed
      if (target.hp <= 0) {
        target.isDowned = true;
        logs.push({
          id: Math.random().toString(),
          type: 'crit',
          textEn: `⚠️ ${target.name} collapses to the ground in a DOWNED state!`,
          textTh: `⚠️ ${target.name} ทรุดลงกับพื้นและเข้าสู่สถานะหมดสติ (Downed)!`,
          timestamp: Date.now()
        });
      } else {
        logs.push({
          id: Math.random().toString(),
          type: 'damage',
          textEn: `💔 ${enemy.nameEn} struck ${target.name} for ${finalDmg} damage! (${target.hp}/${target.maxHp} HP)`,
          textTh: `💔 ${enemy.nameTh} โจมตีโดน ${target.name} เสียหาย ${finalDmg} หน่วย! (เหลือ ${target.hp}/${target.maxHp} HP)`,
          timestamp: Date.now()
        });
      }

      enemy.currentIntent = CombatEngine.calculateEnemyIntent(enemy, [player, ...party]);

      return {
        enemyDamageDealt: finalDmg,
        actionNameEn: `${enemy.nameEn} Attack`,
        actionNameTh: `${enemy.nameTh} โจมตี`,
        logEntries: logs
      };
    } else {
      logs.push({
        id: Math.random().toString(),
        type: 'info',
        textEn: `🛡️ ${target.name} deflected ${enemy.nameEn}'s strike!`,
        textTh: `🛡️ ${target.name} ปัดป้องการโจมตีของ ${enemy.nameTh} ได้อย่างฉิวเฉียด!`,
        timestamp: Date.now()
      });

      enemy.currentIntent = CombatEngine.calculateEnemyIntent(enemy, [player, ...party]);

      return {
        actionNameEn: `${enemy.nameEn} Missed`,
        actionNameTh: `${enemy.nameTh} โจมตีพลาด`,
        logEntries: logs
      };
    }
  }

  public static handleCombatVictory(
    player: PlayerStats,
    party: Companion[],
    enemy: Enemy,
    inventory: Item[]
  ): { xpGained: number; goldGained: number; loot: Item[]; levelUp: boolean } {
    soundManager.playBgmMood('victory');
    const xpGained = enemy.xp;
    const goldGained = enemy.gold;
    const loot: Item[] = [];

    enemy.lootTable.forEach(drop => {
      if (Math.random() <= drop.chance) {
        const itemTemplate = GAME_ITEMS[drop.itemId];
        if (itemTemplate) {
          const existing = inventory.find(i => i.id === drop.itemId);
          if (existing && itemTemplate.type === 'consumable') {
            existing.quantity = (existing.quantity || 1) + 1;
            loot.push({ ...existing, quantity: 1 });
          } else {
            const newItem = { ...itemTemplate, quantity: 1 };
            inventory.push(newItem);
            loot.push(newItem);
          }
        }
      }
    });

    player.gold += goldGained;
    player.xp += xpGained;

    // Award XP to all active companions as well
    party.forEach(comp => {
      comp.xp += xpGained;
      if (comp.xp >= comp.nextXp) {
        comp.level += 1;
        comp.xp -= comp.nextXp;
        comp.nextXp = Math.floor(comp.nextXp * 1.5);
        comp.maxHp += 6;
        comp.hp = comp.maxHp;
        comp.atk += 1;
        comp.def += 1;
      }
    });

    let levelUp = false;
    if (player.xp >= player.nextXp) {
      levelUp = true;
      player.level += 1;
      player.skillPoints = (player.skillPoints || 0) + 1;
      player.xp -= player.nextXp;
      player.nextXp = Math.floor(player.nextXp * 1.5);
      player.maxHp += 8;
      player.hp = player.maxHp;
      player.maxMp += 4;
      player.mp = player.maxMp;
      player.atk += 2;
      player.def += 1;
      soundManager.playLevelUp();
    }

    return { xpGained, goldGained, loot, levelUp };
  }
}
