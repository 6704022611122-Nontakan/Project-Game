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
  Power,
  Skill,
  StatusEffectType,
  ElementalType,
  CombatOpening
} from '../types/game';
import { GAME_ITEMS, findItem } from '../data/items';
import { LOOT_BASES, enchantRandomly } from '../data/itemsExtra';
import { ENEMY_TEMPLATES } from '../data/enemies';
import { COMPANY, ELITES, kindOf, MOVES } from '../data/monsterMoves';
import { DROPS } from '../data/monsterLoot';
import { beforeTurn, chooseMove, playMove, prepareFoe } from './monsterTurn';
import { StatusEffectEngine } from './statusEffectEngine';
import {
  AbilityKey, CLASS_RULES, addToBag, attackBonus, attackStatusBonus, attacksWithDisadvantage, castingMod,
  countDownStatuses, damageStatusBonus, effectiveAC, elementMultiplier, wound, enemyAttackBonus,
  enemySaveBonus, enemySaveDC, gainXp, grantsAdvantage, hasStatus, logEntry, mod, spellAttackBonus,
  spellSaveDC, tickDamageOverTime, weaponDie, saveBonus, skillCost, takeFromBag
} from './rules';
import { nameOf } from '../data/companyPowers';
import { powerOf } from './powers';

export { StatusEffectEngine };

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

export const STATUS_NAMES: Partial<Record<StatusEffectType, { en: string; th: string }>> = {
  burning: { en: 'burning', th: 'ไฟเผาไหม้' },
  poison: { en: 'poisoned', th: 'พิษ' },
  bleeding: { en: 'bleeding', th: 'เลือดไหล' },
  corrosion: { en: 'corroded', th: 'กรดกัดกร่อน' },
  frozen: { en: 'frozen', th: 'แช่แข็ง' },
  stunned: { en: 'stunned', th: 'มึนงง' },
  slowed: { en: 'slowed', th: 'เชื่องช้า' },
  cursed: { en: 'cursed', th: 'คำสาป' },
  feared: { en: 'frightened', th: 'หวาดกลัว' },
  shocked: { en: 'shocked', th: 'ไฟฟ้าช็อต' },
  marked: { en: 'marked', th: 'ตราเป้า' }
};

/** What each family of monsters can do to you on a hit, and the save that stops it. */
const ENEMY_AFFLICTIONS: {
  match: RegExp; type: StatusEffectType; save: AbilityKey; chance: number; duration: number; power: number;
}[] = [
  { match: /malakor/, type: 'frozen', save: 'con', chance: 0.5, duration: 1, power: 0 },
  { match: /frost_drake|basilisk/, type: 'slowed', save: 'con', chance: 0.7, duration: 3, power: 0 },
  { match: /cavern_slime/, type: 'corrosion', save: 'con', chance: 0.6, duration: 3, power: 2 },
  { match: /goblin|spider|assassin/, type: 'poison', save: 'con', chance: 0.6, duration: 3, power: 2 },
  { match: /wolf|bloodfang|bone_archer|bandit/, type: 'bleeding', save: 'con', chance: 0.5, duration: 3, power: 2 },
  { match: /troll|harpy|hollow_warden|golem|colossus/, type: 'stunned', save: 'con', chance: 0.4, duration: 1, power: 0 },
  { match: /magma/, type: 'burning', save: 'dex', chance: 0.6, duration: 3, power: 3 },
  { match: /root_elder/, type: 'slowed', save: 'str', chance: 0.6, duration: 2, power: 0 },
  { match: /starving_star|hollow_villager/, type: 'cursed', save: 'cha', chance: 0.5, duration: 2, power: 0 },
  { match: /lich|cultist|necromancer/, type: 'cursed', save: 'wis', chance: 0.5, duration: 3, power: 0 }
];

export interface InitiativeEntry {
  id: string;
  name: string;
  nameTh?: string;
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
    targets: (PlayerStats | Companion)[],
    allies: Enemy[] = [enemy]
  ): EnemyIntent {
    if (!enemy.isBroken) { const chosen = chooseMove(enemy, targets, allies); if (chosen) return chosen; }
    const livingTargets = targets.filter(t => !t.isDowned && t.hp > 0);
    const frontline = livingTargets.filter(t => t.formation === 'front');
    const pool = frontline.length > 0 && Math.random() < 0.75 ? frontline : livingTargets;
    const primaryTarget = pool[Math.floor(Math.random() * pool.length)];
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
      if (enemy.hp <= enemy.maxHp * 0.4 && enemy.currentIntent?.actionType !== 'special') {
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
   * Start of the hero's turn: guard drops, damage-over-time ticks, and
   * frozen / stunned / downed heroes are reported so the turn can be skipped.
   */
  public static executePlayerTurnStart(
    player: PlayerStats,
    _party: Companion[]
  ): {
    logEntries: CombatLogEntry[];
    isTurnSkipped: boolean;
    reason?: 'downed' | 'frozen' | 'stunned';
  } {
    const logs: CombatLogEntry[] = [];
    player.guarding = false;

    if (!player.isDowned && player.hp > 0) {
      logs.push(...tickDamageOverTime(player, player.name, player.name));
      logs.push(...CombatEngine.renew(player));
    }

    if (player.hp <= 0 || player.isDowned) {
      if (!player.isDowned) CombatEngine.knockOut(player);
      logs.push(logEntry(
        'damage',
        `💀 ${player.name} is unconscious! Roll a death save.`,
        `💀 ${player.name} หมดสติ! ต้องทอย Death Save`
      ));
      return { logEntries: logs, isTurnSkipped: true, reason: 'downed' };
    }

    // Checked before the countdown so a 1-turn effect costs a full turn.
    const reason = hasStatus(player, 'frozen') ? 'frozen' : hasStatus(player, 'stunned') ? 'stunned' : undefined;
    countDownStatuses(player);

    if (reason) {
      logs.push(reason === 'frozen'
        ? logEntry('status', `❄️ ${player.name} is frozen and loses the turn!`, `❄️ ${player.name} ถูกแช่แข็ง เสียเทิร์นนี้!`)
        : logEntry('status', `💫 ${player.name} is stunned and loses the turn!`, `💫 ${player.name} มึนงง เสียเทิร์นนี้!`));
      return { logEntries: logs, isTurnSkipped: true, reason };
    }
    return { logEntries: logs, isTurnSkipped: false };
  }

  /** HP and MP that come back at the start of a turn. */
  public static renew(hero: PlayerStats | Companion): CombatLogEntry[] {
    if (hero.hp <= 0 || hero.isDowned) return [];
    const { regen = 0, mpRegen = 0 } = powerOf(hero);
    const hp = Math.min(regen, hero.maxHp - hero.hp), mp = Math.min(mpRegen, hero.maxMp - hero.mp);
    hero.hp += hp; hero.mp += mp;
    const parts = [hp > 0 && `+${hp} HP`, mp > 0 && `+${mp} MP`].filter(Boolean).join(', ');
    return parts ? [logEntry('heal', `🌿 ${hero.name} recovers ${parts}`, `🌿 ${hero.name} ฟื้นฟู ${parts}`)] : [];
  }

  /** What a hero's gear and talents do after a weapon hit lands. */
  public static weaponHit(hero: PlayerStats | Companion, enemy: Enemy, dealt: number, logs: CombatLogEntry[]): number {
    const p = powerOf(hero);
    let extra = 0;
    if (enemy.stance === 'counter' && enemy.hp > 0) {
      const back = Math.max(1, Math.floor(dealt / 2));
      hero.hp = Math.max(1, hero.hp - back);
      logs.push(logEntry('damage', `🪞 ${enemy.nameEn} throws ${back} damage back at ${hero.name}!`, `🪞 ${enemy.nameTh} สวนกลับ ${hero.name} ${back} หน่วย!`));
    }
    p.burst?.forEach(b => { if (enemy.hp > 0) extra += CombatEngine.hurtEnemy(enemy, DiceEngine.rollDie(b.die), b.element, 0, logs); });
    if (enemy.hp > 0) p.inflict?.forEach(i => {
      if (Math.random() > i.chance * (enemy.isBoss ? 0.5 : 1)) return;
      const isDot = ['burning', 'poison', 'bleeding', 'corrosion'].includes(i.type);
      StatusEffectEngine.addStatusEffect(enemy, { type: i.type, duration: i.turns, power: isDot ? 2 + Math.floor(hero.level / 2) : 0 });
      const name = STATUS_NAMES[i.type] || { en: i.type, th: i.type };
      logs.push(logEntry('status', `✨ ${enemy.nameEn}: ${name.en}!`, `✨ ${enemy.nameTh} ติดสถานะ${name.th}!`));
    });
    CombatEngine.chargeUp(hero, enemy, logs);
    const drained = Math.min(hero.maxHp - hero.hp, Math.floor((dealt + extra) * (p.lifesteal || 0) / 100));
    if (drained > 0) {
      hero.hp += drained;
      logs.push(logEntry('heal', `🩸 ${hero.name} drains ${drained} HP`, `🩸 ${hero.name} ดูดเลือด ${drained} HP`));
    }
    return extra;
  }

  /** Who is in this fight, so a weapon can reach everyone. Set by Battle. */
  public static field: { heroes: (PlayerStats | Companion)[]; enemies: Enemy[] } = { heroes: [], enemies: [] };

  /** Personal weapons build up with every hit and then let go. */
  public static chargeUp(hero: PlayerStats | Companion, enemy: Enemy, logs: CombatLogEntry[]): void {
    const c = powerOf(hero).charge;
    if (!c) return;
    const n = (hero.spent?.charge || 0) + 1;
    hero.spent = { ...hero.spent, charge: n >= c.every ? 0 : n };
    if (n < c.every) return;
    const foes = c.all ? CombatEngine.field.enemies.filter(e => e.hp > 0) : [enemy].filter(e => e.hp > 0);
    logs.push(logEntry('synergy', `🌟 ${hero.name}: ${c.nameEn}!`, `🌟 ${hero.name}: ${c.nameTh}!`));
    foes.forEach(e => {
      let dmg = Math.floor(hero.level / 2); for (let i = 0; i < c.dice; i++) dmg += DiceEngine.rollDie(c.die);
      CombatEngine.hurtEnemy(e, dmg, c.element, 4, logs);
      if (c.inflict && e.hp > 0) StatusEffectEngine.addStatusEffect(e, { type: c.inflict, duration: 2, power: ['poison', 'burning'].includes(c.inflict) ? 2 + Math.floor(hero.level / 2) : 0 });
    });
    if (c.heal || c.guard) (CombatEngine.field.heroes.length ? CombatEngine.field.heroes : [hero]).filter(h => !h.isDowned && h.hp > 0).forEach(h => {
      if (c.heal) h.hp = Math.min(h.maxHp, h.hp + c.heal);
      if (c.guard) StatusEffectEngine.addStatusEffect(h, { type: 'guard', duration: 2, power: c.guard });
    });
  }

  /** Percent bonuses that depend on who is being hit. */
  public static againstTarget(hero: PlayerStats | Companion, enemy: Enemy): number {
    const p = powerOf(hero);
    return (enemy.hp < enemy.maxHp / 3 ? p.execute || 0 : 0) + (enemy.isBoss ? p.bossPct || 0 : 0);
  }

  /** Drops a creature to 0 HP and starts its death saves. */
  public static knockOut(hero: PlayerStats | Companion): void {
    hero.hp = 0;
    hero.isDowned = true;
    hero.guarding = false;
    hero.deathSaves = { successes: 0, failures: 0 };
    hero.statusEffects = [];
  }

  public static standUp(hero: PlayerStats | Companion, hp: number): void {
    hero.isDowned = false;
    hero.hp = Math.min(hero.maxHp, Math.max(1, hp));
    hero.deathSaves = undefined;
  }

  /**
   * Death save: 10+ is a success, 9 or less a failure, natural 1 counts as two
   * failures, natural 20 puts the hero back up. Three successes: the hero comes
   * round with 1 HP. Three failures: the hero dies.
   */
  public static executeDeathSavingThrow(player: PlayerStats): {
    logEntries: CombatLogEntry[];
    revived: boolean;
    stabilized: boolean;
    died: boolean;
  } {
    const logs: CombatLogEntry[] = [];
    const saves = player.deathSaves || { successes: 0, failures: 0 };
    const roll = DiceEngine.rollDie(20);
    soundManager.playDiceRoll();

    if (roll === 20) {
      CombatEngine.standUp(player, Math.max(2, Math.floor(player.maxHp * 0.1)));
      soundManager.playCriticalHit();
      logs.push(logEntry(
        'crit',
        `🌟 Death save: natural 20! ${player.name} stands back up with ${player.hp} HP!`,
        `🌟 Death Save ทอยได้ 20! ${player.name} ลุกขึ้นสู้ต่อด้วย ${player.hp} HP!`
      ));
      return { logEntries: logs, revived: true, stabilized: true, died: false };
    }

    const passed = roll >= 10;
    const next = {
      successes: saves.successes + (passed ? 1 : 0),
      failures: saves.failures + (passed ? 0 : roll === 1 ? 2 : 1)
    };
    player.deathSaves = next;
    logs.push(logEntry(
      passed ? 'dice' : 'damage',
      `${passed ? '🛡️' : '💀'} Death save d20 = ${roll}: ${passed ? 'success' : 'failure'} (✔ ${next.successes}/3 · ✘ ${Math.min(3, next.failures)}/3)`,
      `${passed ? '🛡️' : '💀'} Death Save ทอยได้ ${roll}: ${passed ? 'สำเร็จ' : 'ล้มเหลว'} (✔ ${next.successes}/3 · ✘ ${Math.min(3, next.failures)}/3)`
    ));

    if (next.successes >= 3) {
      CombatEngine.standUp(player, 1);
      logs.push(logEntry('heal', `💚 ${player.name} stabilises and comes round with 1 HP!`, `💚 ${player.name} อาการคงที่และฟื้นคืนสติด้วย 1 HP!`));
      return { logEntries: logs, revived: true, stabilized: true, died: false };
    }
    return { logEntries: logs, revived: false, stabilized: passed, died: next.failures >= 3 };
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
    const hpMultiplier = Math.min(1.9, 1 + (partySize - 1) * 0.12 + Math.max(0, (totalPower - 25) * 0.005));
    const atkMultiplier = Math.min(1.35, 1 + Math.max(0, (totalPower - 30) * 0.0035));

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
      // One in eight is something special, once the hero can handle it
      const isElite = !tpl.isBoss && player.level >= 2 && !!MOVES[tpl.id] && tpl.id !== 'treasure_imp' && !enemyList.some(e => e.elite) && Math.random() < 0.12;
      prepareFoe(newEnemy, isElite ? Object.keys(ELITES)[Math.floor(Math.random() * Object.keys(ELITES).length)] : undefined);
      newEnemy.scale = hpMultiplier;
      newEnemy.currentIntent = CombatEngine.calculateEnemyIntent(newEnemy, [player, ...party], enemyList);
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
    const friends = COMPANY[primaryEnemyTemplate.id] || ['cavern_slime', 'bone_archer'];
    const friendOf = (i: number) => friends[i % Math.max(1, friends.length)] || primaryEnemyTemplate.id;
    if (friends.length === 0) return [createScaledEnemy(primaryEnemyTemplate)];
    if (partySize === 1) {
      // 1 Hero -> 1 Enemy
      enemyList.push(createScaledEnemy(primaryEnemyTemplate));
    } else if (partySize === 2) {
      // 2 Heroes -> 2 Enemies
      enemyList.push(createScaledEnemy(primaryEnemyTemplate, 'A'));
      const minionId = friendOf(0);

      const minionTpl = ENEMY_TEMPLATES[minionId] || primaryEnemyTemplate;
      enemyList.push(createScaledEnemy(minionTpl, 'B'));
    } else {
      // 3 or more Heroes -> 2 to 3 Enemies in Pack/Mob!
      enemyList.push(createScaledEnemy(primaryEnemyTemplate, 'A'));

      const minion1Id = friendOf(0), minion2Id = friendOf(1);

      const minion1 = ENEMY_TEMPLATES[minion1Id] || primaryEnemyTemplate;
      const minion2 = ENEMY_TEMPLATES[minion2Id] || primaryEnemyTemplate;

      enemyList.push(createScaledEnemy(minion1, 'B'));
      // A boss is a threat on its own, so it only brings a second escort against a full party.
      if (!primaryEnemyTemplate.isBoss || partySize >= 5) {
        enemyList.push(createScaledEnemy(minion2, 'C'));
      }
    }

    return enemyList;
  }

  /**
   * Rolls d20 + DEX for everyone. The side that was caught off guard rolls with
   * disadvantage.
   */
  public static calculatePartyInitiative(
    player: PlayerStats,
    party: Companion[],
    enemyOrEnemies: Enemy | Enemy[],
    opening: CombatOpening = 'normal'
  ): InitiativeEntry[] {
    const enemies = Array.isArray(enemyOrEnemies) ? enemyOrEnemies : [enemyOrEnemies];
    const rollFor = (surprised: boolean) =>
      surprised ? Math.min(DiceEngine.rollDie(20), DiceEngine.rollDie(20)) : DiceEngine.rollDie(20);

    const heroEntry = (h: PlayerStats | Companion, isPlayer: boolean): InitiativeEntry => {
      const dexMod = mod(h.abilities?.dex) + (powerOf(h).initiative || 0);
      const roll = rollFor(opening === 'ambushed');
      return {
        id: isPlayer ? 'player' : h.id, name: h.name, nameTh: isPlayer ? h.name : nameOf(h.id)[1],
        isPlayer, isCompanion: !isPlayer, isEnemy: false,
        dexMod, roll, total: roll + dexMod, portrait: h.portrait || '⚔️'
      };
    };

    const list: InitiativeEntry[] = [
      heroEntry(player, true),
      ...party.map(c => heroEntry(c, false)),
      ...enemies.map(e => {
        const dexMod = Math.max(0, e.ac - 12);
        const roll = rollFor(opening === 'advantage');
        return {
          id: e.id, name: e.nameEn, nameTh: e.nameTh,
          isPlayer: false, isCompanion: false, isEnemy: true,
          dexMod, roll, total: roll + dexMod, portrait: e.icon || '🐺'
        };
      })
    ];
    // Ties go to the higher bonus, then to the party.
    return list.sort((a, b) => b.total - a.total || b.dexMod - a.dexMod || Number(a.isEnemy) - Number(b.isEnemy));
  }

  /** d20 attack roll with advantage / disadvantage. Natural 20 crits, natural 1 misses. */
  public static rollAttack(bonus: number, ac: number, advantage: boolean, disadvantage: boolean, power: Power = {}) {
    const d20 = () => { const n = DiceEngine.rollDie(20); return n === 1 && power.lucky ? DiceEngine.rollDie(20) : n; };
    const a = d20();
    const b = d20();
    const net = advantage === disadvantage ? 0 : advantage ? 1 : -1;
    const die = net === 0 ? a : net > 0 ? Math.max(a, b) : Math.min(a, b);
    const total = die + bonus;
    const isCrit = die >= 20 - (power.crit || 0);
    const isFumble = die === 1;
    const sign = bonus >= 0 ? `+ ${bonus}` : `- ${-bonus}`;
    const dice = net === 0 ? `${die}` : `${a}, ${b} → ${die}`;
    return {
      hit: isCrit || (!isFumble && total >= ac), isCrit, isFumble,
      textEn: `d20 [${dice}] ${sign} = ${total} vs AC ${ac}${net > 0 ? ' (advantage)' : net < 0 ? ' (disadvantage)' : ''}`,
      textTh: `d20 [${dice}] ${sign} = ${total} เทียบ AC ${ac}${net > 0 ? ' (ได้เปรียบ)' : net < 0 ? ' (เสียเปรียบ)' : ''}`
    };
  }

  /** Applies resistances, Broken and break damage, then takes the HP off. */
  public static hurtEnemy(
    enemy: Enemy,
    amount: number,
    element: ElementalType | undefined,
    breakAmount: number,
    logs: CombatLogEntry[]
  ): number {
    const { dealt: dmg, soaked, result } = wound(enemy, amount, element);
    if (soaked) logs.push(logEntry('info', `🔷 The barrier soaks ${soaked} (${enemy.barrier} left)`, `🔷 เกราะพลังรับไว้ ${soaked} (เหลือ ${enemy.barrier})`));
    if (result !== 'normal') {
      const text = {
        weak: ['🎯 Weakness! +50% damage', '🎯 โจมตีถูกจุดอ่อน! ดาเมจ +50%'],
        resist: ['🧱 Resisted: half damage', '🧱 ศัตรูต้านทานธาตุนี้ ดาเมจเหลือครึ่ง'],
        immune: ['🚫 Immune: no damage', '🚫 ศัตรูไม่ได้รับผลจากธาตุนี้เลย']
      }[result];
      logs.push(logEntry('info', text[0], text[1]));
    }
    logs.push(logEntry(
      'damage',
      `💥 ${enemy.nameEn} takes ${dmg} damage (${enemy.hp}/${enemy.maxHp} HP)`,
      `💥 ${enemy.nameTh} เสียหาย ${dmg} หน่วย (เหลือ ${enemy.hp}/${enemy.maxHp} HP)`
    ));
    if (enemy.hp > 0) CombatEngine.applyBreakDamage(enemy, breakAmount + (result === 'weak' ? 6 : 0), logs);
    else logs.push(logEntry('crit', `☠️ ${enemy.nameEn} is defeated!`, `☠️ ${enemy.nameTh} ถูกกำจัดแล้ว!`));
    return dmg;
  }

  /** The target rolls a save against the caster's DC; on a failure the condition lands. */
  private static tryInflictOnEnemy(player: PlayerStats, enemy: Enemy, skill: Skill, logs: CombatLogEntry[]): void {
    if (!skill.inflictsStatus || enemy.hp <= 0) return;
    const dc = spellSaveDC(player);
    const roll = DiceEngine.rollDie(20);
    const total = roll + enemySaveBonus(enemy);
    const status = skill.inflictsStatus;
    const name = STATUS_NAMES[status] || { en: status, th: status };
    if (total >= dc) {
      logs.push(logEntry('dice',
        `🛡️ ${enemy.nameEn} saves against ${name.en} (${total} vs DC ${dc})`,
        `🛡️ ${enemy.nameTh} ต้านทาน${name.th}ได้ (${total} เทียบ DC ${dc})`));
      return;
    }
    const isDot = status === 'burning' || status === 'poison' || status === 'bleeding' || status === 'corrosion';
    StatusEffectEngine.addStatusEffect(enemy, {
      type: status,
      duration: status === 'frozen' || status === 'stunned' ? 1 : skill.statusDuration || 2,
      power: isDot ? 3 + Math.floor(player.level / 2) : 0
    });
    logs.push(logEntry('status',
      `✨ ${enemy.nameEn} fails its save (${total} vs DC ${dc}): ${name.en}!`,
      `✨ ${enemy.nameTh} ต้านทานไม่สำเร็จ (${total} เทียบ DC ${dc}) ติดสถานะ${name.th}!`));
  }

  /** Weapon attack: d20 + ability + proficiency vs AC. */
  public static executePlayerAttack(
    player: PlayerStats,
    enemy: Enemy,
    options: { advantage?: boolean } = {}
  ): CombatActionResolution {
    const logs: CombatLogEntry[] = [];
    soundManager.playDiceRoll();
    const power = powerOf(player);
    const surprise = !!power.firstStrike && !player.spent?.firstStrike;
    player.spent = { ...player.spent, firstStrike: true };
    const roll = CombatEngine.rollAttack(
      attackBonus(player) + attackStatusBonus(player) + (power.hit || 0),
      effectiveAC(enemy),
      !!options.advantage || surprise || grantsAdvantage(enemy),
      attacksWithDisadvantage(player),
      power
    );
    logs.push(logEntry('dice',
      `🎲 ${player.name} attacks ${enemy.nameEn}: ${roll.textEn}`,
      `🎲 ${player.name} โจมตี ${enemy.nameTh}: ${roll.textTh}`));

    if (!roll.hit) {
      if (roll.isFumble) soundManager.playCriticalFailure(); else soundManager.playAttack();
      logs.push(roll.isFumble
        ? logEntry('info', '⚠️ Natural 1! A clumsy miss.', '⚠️ ทอยได้ 1! พลาดเป้าอย่างจัง')
        : logEntry('info', `💨 Miss! ${enemy.nameEn} turns the blow aside.`, `💨 พลาดเป้า! ${enemy.nameTh} ปัดป้องไว้ได้`));
      return { actionNameEn: 'Attack (Miss)', actionNameTh: 'โจมตี (พลาด)', isCritFail: roll.isFumble, logEntries: logs };
    }

    if (roll.isCrit) {
      soundManager.playCriticalHit();
      logs.push(logEntry('crit', '💥 CRITICAL HIT! Double dice!', '💥 คริติคอล! ทอยลูกเต๋าดาเมจสองเท่า!'));
    } else {
      soundManager.playAttack();
    }
    const damage = DiceEngine.rollDamage(
      weaponDie(player), player.atk + mod(player.abilities[CLASS_RULES[player.classId]?.attack || 'str']) + damageStatusBonus(player) + (power.damage || 0), roll.isCrit
    ).total * (1 + ((power.weaponPct || 0) + CombatEngine.againstTarget(player, enemy)) / 100);
    const armor = enemy.guarding ? enemy.def * 2 : enemy.def;
    enemy.guarding = false;
    const dealt = CombatEngine.hurtEnemy(enemy, Math.max(1, damage - armor), player.equippedWeapon?.element, (roll.isCrit ? 8 : 4) + (power.breaker || 0), logs);
    const extra = CombatEngine.weaponHit(player, enemy, dealt, logs);
    return { playerDamageDealt: dealt + extra, isCrit: roll.isCrit, actionNameEn: 'Attack', actionNameTh: 'โจมตี', logEntries: logs };
  }

  /**
   * Uses a class skill. Healing and protection skills help the party, area
   * skills let each enemy save for half, and single-target skills roll to hit.
   */
  public static executePlayerSkill(
    player: PlayerStats,
    enemy: Enemy,
    skill: Skill,
    party: Companion[],
    options: { advantage?: boolean } = {}
  ): CombatActionResolution {
    const logs: CombatLogEntry[] = [];
    const base = { actionNameEn: skill.nameFallbackEn, actionNameTh: skill.nameFallbackTh, logEntries: logs };
    if (!CombatEngine.payForSkill(player, skill, logs)) return { ...base, success: false };

    if (skill.targetType === 'self' || skill.targetType === 'single_ally' || skill.targetType === 'all_allies') {
      return { ...base, ...CombatEngine.supportSkill(player, party, skill, logs), success: true };
    }

    const isSpell = !!skill.element && skill.element !== 'physical';
    if (isSpell) soundManager.playFireBurst(); else soundManager.playAttack();
    const power = powerOf(player);
    let dealt = 0, landed = 0, isCrit = false, isCritFail = false;
    for (let i = 0; i < (skill.hits || 1) && enemy.hp > 0; i++) {
      const roll = CombatEngine.rollAttack(
        spellAttackBonus(player) + attackStatusBonus(player) + (power.hit || 0),
        effectiveAC(enemy),
        !!options.advantage || grantsAdvantage(enemy),
        attacksWithDisadvantage(player),
        power
      );
      logs.push(logEntry('dice',
        `🎲 ${skill.nameFallbackEn} on ${enemy.nameEn}: ${roll.textEn}`,
        `🎲 ${skill.nameFallbackTh} ใส่ ${enemy.nameTh}: ${roll.textTh}`));
      if (!roll.hit) {
        isCritFail = isCritFail || roll.isFumble;
        logs.push(logEntry('info', `💨 Miss! ${skill.nameFallbackEn} fails to connect.`, `💨 พลาดเป้า! ${skill.nameFallbackTh} ไม่โดน`));
        continue;
      }
      landed += 1;
      if (roll.isCrit) {
        isCrit = true;
        soundManager.playCriticalHit();
        logs.push(logEntry('crit', '💥 CRITICAL HIT! Double dice!', '💥 คริติคอล! ทอยลูกเต๋าดาเมจสองเท่า!'));
      }
      dealt += CombatEngine.hurtEnemy(
        enemy, CombatEngine.skillDamage(player, enemy, skill, logs, roll.isCrit), skill.element, CombatEngine.skillBreak(skill) + (power.breaker || 0), logs
      );
      if (enemy.hp > 0 || powerOf(player).charge?.all) CombatEngine.chargeUp(player, enemy, logs);
    }
    if (landed === 0) return { ...base, isCritFail, success: true };
    CombatEngine.tryInflictOnEnemy(player, enemy, skill, logs);
    const drained = Math.min(player.maxHp - player.hp, Math.floor(dealt * (skill.drain || 0) / 100));
    if (drained > 0) {
      player.hp += drained;
      logs.push(logEntry('heal', `🦇 ${player.name} drinks ${drained} HP`, `🦇 ${player.name} สูบ HP ${drained} หน่วย`));
    }
    return { ...base, playerDamageDealt: dealt, playerHealed: Math.max(0, drained), isCrit, success: true };
  }

  /** Area skill: MP is paid once and every living enemy saves for half damage. */
  public static executePlayerAoeSkill(
    player: PlayerStats,
    enemies: Enemy[],
    skill: Skill,
    party: Companion[]
  ): CombatActionResolution {
    const logs: CombatLogEntry[] = [];
    const base = { actionNameEn: skill.nameFallbackEn, actionNameTh: skill.nameFallbackTh, logEntries: logs };
    if (!CombatEngine.payForSkill(player, skill, logs)) return { ...base, success: false };
    soundManager.playFireBurst();
    logs.push(logEntry('player',
      `🌀 ${player.name} unleashes ${skill.nameFallbackEn} on every enemy!`,
      `🌀 ${player.name} ใช้ ${skill.nameFallbackTh} ใส่ศัตรูทุกตัว!`));

    const dc = spellSaveDC(player);
    let total = 0;
    enemies.filter(e => e.hp > 0).forEach(e => {
      const save = DiceEngine.rollDie(20) + enemySaveBonus(e);
      const saved = save >= dc;
      logs.push(logEntry('dice',
        `🎲 ${e.nameEn} saves: ${save} vs DC ${dc} – ${saved ? 'half damage' : 'full damage'}`,
        `🎲 ${e.nameTh} ทอยหลบ: ${save} เทียบ DC ${dc} – ${saved ? 'ดาเมจครึ่งเดียว' : 'รับดาเมจเต็ม'}`));
      const raw = CombatEngine.skillDamage(player, e, skill, logs, false);
      total += CombatEngine.hurtEnemy(e, saved ? raw / 2 : raw, skill.element, CombatEngine.skillBreak(skill), logs);
      if (!saved) CombatEngine.tryInflictOnEnemy(player, e, skill, logs);
    });

    let healed = 0;
    if (skill.healAmount) {
      const before = player.hp;
      player.hp = Math.min(player.maxHp, player.hp + skill.healAmount);
      healed = player.hp - before;
      if (healed > 0) logs.push(logEntry('heal', `💚 ${player.name} recovers ${healed} HP`, `💚 ${player.name} ฟื้นฟู ${healed} HP`));
    }
    void party;
    return { ...base, playerDamageDealt: total, playerHealed: healed, success: true };
  }

  private static payForSkill(player: PlayerStats, skill: Skill, logs: CombatLogEntry[]): boolean {
    const cost = skillCost(player, skill);
    if (player.mp < cost) {
      logs.push(logEntry('info',
        `❌ Not enough MP for ${skill.nameFallbackEn} (needs ${cost})`,
        `❌ มานาไม่พอสำหรับ ${skill.nameFallbackTh} (ต้องใช้ ${cost} MP)`));
      return false;
    }
    player.mp -= cost;
    return true;
  }

  private static skillBreak(skill: Skill): number {
    if (/bash|slam|breaker|earthshaker|crushing/.test(skill.id)) return 14;
    if (/cleave|whirlwind|meteor|bladestorm/.test(skill.id)) return 10;
    return 6;
  }

  private static skillDamage(player: PlayerStats, enemy: Enemy, skill: Skill, logs: CombatLogEntry[], isCrit: boolean): number {
    let mult = skill.baseDamageMultiplier || 1.2;
    const combo = (cond: boolean, bonus: number, en: string, th: string) => {
      if (!cond) return;
      mult += bonus;
      logs.push(logEntry('crit', en, th));
    };
    if (skill.element === 'fire' && hasStatus(enemy, 'poison')) {
      StatusEffectEngine.removeStatusEffect(enemy, 'poison');
      combo(true, 0.7, '💥 COMBO! Fire ignites the poison! (+70%)', '💥 คอมโบ! ไฟจุดระเบิดพิษ! (+70%)');
    }
    combo(skill.element === 'ice' && (hasStatus(enemy, 'slowed') || hasStatus(enemy, 'bleeding')), 0.5,
      '❄️ COMBO! Frost shatters open wounds! (+50%)', '❄️ คอมโบ! น้ำแข็งแตกสลายใส่แผลเปิด! (+50%)');
    combo(skill.element === 'lightning' && hasStatus(enemy, 'slowed'), 0.5,
      '⚡ COMBO! Lightning arcs through the frost! (+50%)', '⚡ คอมโบ! สายฟ้าวิ่งผ่านไอเย็น! (+50%)');
    const found = skill.comboOn?.status.find(type => hasStatus(enemy, type));
    if (found) combo(true, mult * skill.comboOn!.pct / 100,
      `💥 ${skill.nameFallbackEn} feeds on ${STATUS_NAMES[found]?.en || found}! (+${skill.comboOn!.pct}%)`,
      `💥 ${skill.nameFallbackTh} ซ้ำเติม${STATUS_NAMES[found]?.th || found}! (+${skill.comboOn!.pct}%)`);
    combo(!!skill.finisher && enemy.hp < enemy.maxHp / 3, mult * (skill.finisher || 0) / 100, '⚰️ Finishing blow!', '⚰️ ท่าปลิดชีพ!');
    const power = powerOf(player);
    mult *= 1 + ((power.skillPct || 0) + CombatEngine.againstTarget(player, enemy)) / 100;
    const dice = DiceEngine.rollDie(6) + DiceEngine.rollDie(6) + (isCrit ? DiceEngine.rollDie(6) + DiceEngine.rollDie(6) : 0);
    const raw = Math.floor((player.atk + castingMod(player) + damageStatusBonus(player) + (power.damage || 0)) * mult) + dice;
    return Math.max(3, raw - Math.floor(enemy.def / 2));
  }

  /** Healing, shielding and other skills that never touch an enemy. */
  private static supportSkill(
    player: PlayerStats,
    party: Companion[],
    skill: Skill,
    logs: CombatLogEntry[]
  ): { playerHealed?: number } {
    const everyone: (PlayerStats | Companion)[] = [player, ...party];
    const standing = everyone.filter(m => !m.isDowned && m.hp > 0);
    const name = [skill.nameFallbackEn, skill.nameFallbackTh];
    let healedTotal = 0;

    if (skill.inspire) {
      standing.forEach(m => StatusEffectEngine.addStatusEffect(m, { type: 'inspired', duration: 4, power: skill.inspire! }));
      logs.push(logEntry('status', `🎺 ${name[0]}: the party deals +${skill.inspire} damage for 3 turns!`, `🎺 ${name[1]}: ทั้งปาร์ตี้ทำดาเมจ +${skill.inspire} นาน 3 เทิร์น!`));
    }
    if (skill.restoreMp) {
      const back = Math.min(skill.restoreMp, player.maxMp - player.mp);
      player.mp += back;
      logs.push(logEntry('heal', `🔷 ${player.name} recovers ${back} MP`, `🔷 ${player.name} ฟื้น ${back} MP`));
    }
    if (skill.healAmount) {
      soundManager.playHeal();
      const amount = Math.round((skill.healAmount + Math.max(0, castingMod(player))) * (1 + (powerOf(player).healPct || 0) / 100));
      // "Self" heals go to whoever needs them most, as the skill text says.
      const worst = [...standing].sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0] || player;
      const targets = skill.targetType === 'all_allies' ? standing : [worst];
      targets.forEach(m => {
        const before = m.hp;
        m.hp = Math.min(m.maxHp, m.hp + amount);
        healedTotal += m.hp - before;
        StatusEffectEngine.removeStatusEffect(m, 'bleeding');
        logs.push(logEntry('heal',
          `💚 ${skill.nameFallbackEn}: ${m.name} recovers ${m.hp - before} HP (${m.hp}/${m.maxHp})`,
          `💚 ${skill.nameFallbackTh}: ${m.name} ฟื้นฟู ${m.hp - before} HP (${m.hp}/${m.maxHp})`));
      });
    }
    if (skill.cleanse) {
      const targets = skill.targetType === 'all_allies' ? standing : [...standing].sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp).slice(0, 1);
      targets.forEach(m => { m.statusEffects = (m.statusEffects || []).filter(s => !DEBUFF_STATUS_TYPES.includes(s.type)); });
      logs.push(logEntry('status', `💧 ${name[0]} washes away bad conditions`, `💧 ${name[1]} ชำระล้างสถานะผิดปกติ`));
    }
    if ((skill.healAmount || skill.inspire || skill.cleanse) && !skill.shield) return { playerHealed: healedTotal };

    soundManager.playDefend();
    standing.forEach(m => {
      StatusEffectEngine.addStatusEffect(m, { type: 'guard', duration: 2, power: m.id === player.id ? 5 : 2 });
      m.guarding = true;
    });
    logs.push(logEntry('status',
      `🏰 ${skill.nameFallbackEn}: ${player.name} gains +5 AC, allies +2 AC, and everyone is on guard!`,
      `🏰 ${skill.nameFallbackTh}: ${player.name} ได้ AC +5 เพื่อนได้ AC +2 และทุกคนตั้งการ์ด!`));
    return { playerHealed: healedTotal };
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
      party.filter(c => !c.isDowned).forEach(c => {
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

  /** Dodge: attacks against the hero have disadvantage and hit for half until their next turn. */
  public static executeDefend(player: PlayerStats): CombatActionResolution {
    player.guarding = true;
    soundManager.playDefend();
    return {
      actionNameEn: 'Defend',
      actionNameTh: 'ตั้งรับ',
      logEntries: [logEntry('status',
        `🛡️ ${player.name} takes a guard stance: attacks have disadvantage and deal half damage until the next turn.`,
        `🛡️ ${player.name} ตั้งการ์ด! ศัตรูโจมตีแบบเสียเปรียบและทำดาเมจได้ครึ่งเดียวจนถึงเทิร์นหน้า`)]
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

    CombatEngine.standUp(targetAlly, 12);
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

  /** Thrown flasks and scrolls: the enemy saves for half, and the condition only lands on a failed save. */
  public static executeBattleItem(player: PlayerStats, party: Companion[], enemies: Enemy[], target: Enemy, itemId: string, inventory: Item[]): CombatActionResolution {
    const logs: CombatLogEntry[] = [];
    const item = inventory.find(i => i.id === itemId);
    const use = item?.battleUse;
    if (!item || !use) return { actionNameEn: 'Item', actionNameTh: 'ไอเทม', logEntries: logs, success: false, failReason: 'not_found' };
    inventory.splice(0, inventory.length, ...takeFromBag(inventory, itemId));
    const base = { actionNameEn: item.nameFallbackEn, actionNameTh: item.nameFallbackTh, logEntries: logs, success: true };
    logs.push(logEntry('player', `${item.icon} ${player.name} uses ${item.nameFallbackEn}!`, `${item.icon} ${player.name} ใช้${item.nameFallbackTh}!`));
    if (use.target === 'party') {
      soundManager.playDefend();
      [player, ...party].filter(m => !m.isDowned && m.hp > 0).forEach(m => {
        m.hp = Math.min(m.maxHp, m.hp + (use.heal || 0));
        if (use.guard) StatusEffectEngine.addStatusEffect(m, { type: 'guard', duration: 3, power: use.guard });
      });
      logs.push(logEntry('heal', `🛡️ The party gains +${use.guard || 0} AC and ${use.heal || 0} HP`, `🛡️ ทั้งปาร์ตี้ได้ AC +${use.guard || 0} และฟื้น ${use.heal || 0} HP`));
      return base;
    }
    soundManager.playFireBurst();
    const dc = 12 + Math.floor(player.level / 2);
    let total = 0;
    (use.target === 'enemies' ? enemies.filter(e => e.hp > 0) : [target]).forEach(e => {
      const save = DiceEngine.rollDie(20) + enemySaveBonus(e), saved = save >= dc;
      logs.push(logEntry('dice', `🎲 ${e.nameEn} saves: ${save} vs DC ${dc} – ${saved ? 'half damage' : 'full damage'}`, `🎲 ${e.nameTh} ทอยหลบ: ${save} เทียบ DC ${dc} – ${saved ? 'ดาเมจครึ่งเดียว' : 'รับดาเมจเต็ม'}`));
      let dmg = player.level;
      for (let i = 0; i < use.dice; i++) dmg += DiceEngine.rollDie(6);
      total += CombatEngine.hurtEnemy(e, saved ? dmg / 2 : dmg, use.element, 8, logs);
      if (!saved && use.inflicts && e.hp > 0) {
        const isDot = ['burning', 'poison', 'bleeding', 'corrosion'].includes(use.inflicts);
        StatusEffectEngine.addStatusEffect(e, { type: use.inflicts, duration: use.turns || 2, power: isDot ? 3 + Math.floor(player.level / 2) : 0 });
        const name = STATUS_NAMES[use.inflicts]!;
        logs.push(logEntry('status', `✨ ${e.nameEn}: ${name.en}!`, `✨ ${e.nameTh} ติดสถานะ${name.th}!`));
      }
    });
    return { ...base, playerDamageDealt: total };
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
      target.deathSaves = undefined;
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

    // Battle draughts give a timed bonus instead of vanishing with no effect
    if (canBuff && item.type === 'consumable') {
      soundManager.playLevelUp();
      if (item.atkBonus) StatusEffectEngine.addStatusEffect(target, { type: 'inspired', duration: 4, power: item.atkBonus });
      const armor = item.acBonus || item.defBonus;
      if (armor) StatusEffectEngine.addStatusEffect(target, { type: 'guard', duration: 4, power: armor });
      logs.push(logEntry('status',
        `⚗️ ${target.name} drinks ${item.nameFallbackEn}: ${item.atkBonus ? `+${item.atkBonus} damage` : `+${armor} AC`} for 3 turns!`,
        `⚗️ ${target.name} ดื่ม ${item.nameFallbackTh}: ${item.atkBonus ? `ดาเมจ +${item.atkBonus}` : `AC +${armor}`} นาน 3 เทิร์น!`));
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
   * One monster's turn. It does what its telegraph said it would do, to the
   * target it named, unless that target is already down.
   */
  public static executeEnemyTurn(
    enemy: Enemy,
    player: PlayerStats,
    party: Companion[],
    allies: Enemy[] = [enemy]
  ): CombatActionResolution & { summoned?: Enemy; summonedAll?: Enemy[] } {
    const logs: CombatLogEntry[] = [];
    const heroes: (PlayerStats | Companion)[] = [player, ...party];
    const done = (en: string, th: string, extra: Partial<CombatActionResolution> & { summoned?: Enemy; summonedAll?: Enemy[] } = {}) => {
      if (enemy.hp > 0 && !enemy.charging) enemy.currentIntent = CombatEngine.calculateEnemyIntent(enemy, heroes, allies);
      return { actionNameEn: en, actionNameTh: th, logEntries: logs, ...extra };
    };
    enemy.guarding = false;

    const wasBurning = hasStatus(enemy, 'burning');
    logs.push(...tickDamageOverTime(enemy, enemy.nameEn, enemy.nameTh));
    if (wasBurning && enemy.hp <= 0) enemy.lastHit = 'fire';
    beforeTurn(enemy, logs);
    if (enemy.hp <= 0) {
      logs.push(logEntry('crit', `☠️ ${enemy.nameEn} succumbs!`, `☠️ ${enemy.nameTh} ทนไม่ไหวและล้มลง!`));
      return done('Succumbed', 'สิ้นชีพจากสถานะผิดปกติ');
    }

    const skip = enemy.isBroken ? 'broken'
      : hasStatus(enemy, 'frozen') ? 'frozen'
      : hasStatus(enemy, 'stunned') ? 'stunned' : null;
    countDownStatuses(enemy);
    if (skip) {
      if (skip === 'broken') {
        enemy.breakRecoveryTurns = (enemy.breakRecoveryTurns || 1) - 1;
        if (enemy.breakRecoveryTurns <= 0) {
          enemy.isBroken = false;
          enemy.breakMeter = enemy.maxBreak || 15;
        }
      }
      const why = {
        broken: ['💫', 'is staggered', 'เสียหลัก'], frozen: ['❄️', 'is frozen', 'ถูกแช่แข็ง'], stunned: ['💫', 'is stunned', 'มึนงง']
      }[skip];
      logs.push(logEntry('status', `${why[0]} ${enemy.nameEn} ${why[1]} and loses its turn!`, `${why[0]} ${enemy.nameTh} ${why[2]} เสียเทิร์นนี้!`));
      return done('Turn Lost', 'เสียเทิร์น');
    }

    const standing = heroes.filter(m => !m.isDowned && m.hp > 0);
    if (standing.length === 0) return done('Party Defeated', 'ปาร์ตี้พ่ายแพ้');

    if (!enemy.currentIntent?.moveId) { const fresh = chooseMove(enemy, heroes, allies); if (fresh && !enemy.currentIntent) enemy.currentIntent = fresh; }
    const played = playMove(enemy, heroes, allies);
    if (played) {
      logs.push(...played.logs);
      return done(played.name[0], played.name[1], { enemyDamageDealt: played.damage, summonedAll: played.summoned });
    }

    const intent = enemy.currentIntent;
    const action = intent?.actionType || 'attack';

    if (action === 'guard') {
      enemy.guarding = true;
      soundManager.playDefend();
      logs.push(logEntry('status', `🛡️ ${enemy.nameEn} raises its guard: armor doubled against the next hit.`, `🛡️ ${enemy.nameTh} ตั้งการ์ด: เกราะเพิ่มเป็นสองเท่าต่อการโจมตีครั้งถัดไป`));
      return done('Guard', 'ตั้งการ์ด');
    }

    if (action === 'reinforce') {
      if (allies.filter(e => e.hp > 0).length < 4) {
        const tpl = ENEMY_TEMPLATES.goblin_skirmisher;
        const summoned: Enemy = {
          ...tpl, id: `${tpl.id}_${Math.random().toString(36).slice(2, 7)}`, hp: Math.ceil(tpl.maxHp / 2),
          statusEffects: [], maxBreak: 12, breakMeter: 12, isBroken: false
        };
        summoned.currentIntent = CombatEngine.calculateEnemyIntent(summoned, heroes);
        logs.push(logEntry('enemy', `📯 ${enemy.nameEn} blows a horn: a ${tpl.nameEn} joins the fight!`, `📯 ${enemy.nameTh} เป่าเขาสัตว์: ${tpl.nameTh} เข้ามาเสริมทัพ!`));
        return done('Reinforcements', 'เรียกกำลังเสริม', { summoned });
      }
    }

    const defaultTarget = () => {
      const front = standing.filter(m => m.formation === 'front');
      const pool = front.length > 0 && Math.random() < 0.75 ? front : standing;
      return pool[Math.floor(Math.random() * pool.length)];
    };
    const target = standing.find(m => m.name === intent?.targetName) || defaultTarget();
    let total = 0;

    if (action === 'special') {
      soundManager.playFireBurst();
      logs.push(logEntry('enemy', `☠️ ${enemy.nameEn} unleashes an aether shockwave on the whole party!`, `☠️ ${enemy.nameTh} ปลดปล่อยคลื่นเอเธอร์ใส่ทั้งปาร์ตี้!`));
      standing.forEach(m => { total += CombatEngine.enemySpell(enemy, m, 'dex', DiceEngine.rollDie(6) + Math.floor(enemy.atk * 0.7), logs); });
      return done('Aether Shockwave', 'คลื่นเอเธอร์', { enemyDamageDealt: total });
    }
    if (action === 'cast') {
      soundManager.playFireBurst();
      logs.push(logEntry('enemy', `🔮 ${enemy.nameEn} casts a spell on ${target.name}!`, `🔮 ${enemy.nameTh} ร่ายเวทใส่ ${target.name}!`));
      total = CombatEngine.enemySpell(enemy, target, 'wis', DiceEngine.rollDie(8) + Math.floor(enemy.atk * 0.8), logs);
      if (!target.isDowned) CombatEngine.tryInflictOnHero(enemy, target, logs);
      return done('Spell', 'ร่ายเวท', { enemyDamageDealt: total });
    }

    const heavy = action === 'heavy_attack';
    const roll = CombatEngine.rollAttack(
      enemyAttackBonus(enemy) - (heavy ? 1 : 0),
      effectiveAC(target) + (target.guarding ? powerOf(target).guard || 0 : 0),
      action === 'flank' || grantsAdvantage(target),
      target.guarding || attacksWithDisadvantage(enemy)
    );
    logs.push(logEntry('dice',
      `🎲 ${enemy.nameEn} ${heavy ? 'swings heavily at' : 'attacks'} ${target.name}: ${roll.textEn}`,
      `🎲 ${enemy.nameTh} ${heavy ? 'ฟาดหนักใส่' : 'โจมตี'} ${target.name}: ${roll.textTh}`));
    if (!roll.hit) {
      logs.push(logEntry('info', `🛡️ ${target.name} avoids the attack!`, `🛡️ ${target.name} หลบการโจมตีได้!`));
      return done(`${enemy.nameEn} Missed`, `${enemy.nameTh} โจมตีพลาด`);
    }
    soundManager.playEnemyHit();
    if (roll.isCrit) logs.push(logEntry('crit', '💢 Critical hit on the party!', '💢 ศัตรูตีติดคริติคอล!'));
    const dice = DiceEngine.rollDie(6) + (roll.isCrit ? DiceEngine.rollDie(6) : 0) + (heavy ? DiceEngine.rollDie(6) : 0);
    total = CombatEngine.hurtHero(enemy, target, dice + enemy.atk - target.def, logs);
    if (!target.isDowned) CombatEngine.tryInflictOnHero(enemy, target, logs);
    const thorns = powerOf(target).thorns || 0;
    if (thorns > 0 && enemy.behaviorType !== 'archer') {
      enemy.hp = Math.max(0, enemy.hp - thorns);
      logs.push(logEntry('damage', `🌵 ${enemy.nameEn} takes ${thorns} from the thorns (${enemy.hp}/${enemy.maxHp} HP)`, `🌵 ${enemy.nameTh} โดนหนามสะท้อน ${thorns} (เหลือ ${enemy.hp}/${enemy.maxHp} HP)`));
    }
    return done(`${enemy.nameEn} Attack`, `${enemy.nameTh} โจมตี`, { enemyDamageDealt: total, isCrit: roll.isCrit });
  }

  public static hurtHero(enemy: Enemy, target: PlayerStats | Companion, amount: number, logs: CombatLogEntry[]): number {
    const power = powerOf(target);
    const dmg = Math.max(1, Math.floor(target.guarding ? amount / 2 : amount) - (power.toughness || 0));
    target.hp = Math.max(0, target.hp - dmg);
    logs.push(logEntry('damage',
      `💔 ${target.name} takes ${dmg} damage from ${enemy.nameEn}${target.guarding ? ' (guarded)' : ''} (${target.hp}/${target.maxHp} HP)`,
      `💔 ${target.name} เสียหาย ${dmg} หน่วยจาก ${enemy.nameTh}${target.guarding ? ' (ตั้งการ์ดอยู่)' : ''} (เหลือ ${target.hp}/${target.maxHp} HP)`));
    if (target.hp <= 0 && power.lastStand && !target.spent?.lastStand) {
      target.hp = 1;
      target.spent = { ...target.spent, lastStand: true };
      logs.push(logEntry('crit', `🔥 ${target.name} refuses to fall! (1 HP)`, `🔥 ${target.name} ไม่ยอมล้ม! (เหลือ 1 HP)`));
    }
    if (target.hp <= 0) {
      CombatEngine.knockOut(target);
      logs.push(logEntry('crit', `⚠️ ${target.name} is downed!`, `⚠️ ${target.name} ล้มลงหมดสติ!`));
    }
    return dmg;
  }

  public static enemySpell(enemy: Enemy, target: PlayerStats | Companion, ability: AbilityKey, amount: number, logs: CombatLogEntry[]): number {
    const dc = enemySaveDC(enemy);
    const save = DiceEngine.rollDie(20) + saveBonus(target, ability);
    const saved = save >= dc;
    logs.push(logEntry('dice',
      `🎲 ${target.name} ${ability.toUpperCase()} save: ${save} vs DC ${dc} – ${saved ? 'half damage' : 'failed'}`,
      `🎲 ${target.name} ทอยต้านทาน ${ability.toUpperCase()}: ${save} เทียบ DC ${dc} – ${saved ? 'รับดาเมจครึ่งเดียว' : 'ไม่สำเร็จ'}`));
    return CombatEngine.hurtHero(enemy, target, (saved ? amount / 2 : amount) - Math.floor(target.def / 2), logs);
  }

  private static tryInflictOnHero(enemy: Enemy, target: PlayerStats | Companion, logs: CombatLogEntry[]): void {
    const effect = ENEMY_AFFLICTIONS.find(a => a.match.test(enemy.id));
    if (!effect || Math.random() > effect.chance || powerOf(target).resist?.includes(effect.type)) return;
    const dc = enemySaveDC(enemy);
    const save = DiceEngine.rollDie(20) + saveBonus(target, effect.save);
    const name = STATUS_NAMES[effect.type]!;
    if (save >= dc) {
      logs.push(logEntry('dice',
        `🛡️ ${target.name} resists ${name.en} (${effect.save.toUpperCase()} ${save} vs DC ${dc})`,
        `🛡️ ${target.name} ต้านทาน${name.th}ได้ (${effect.save.toUpperCase()} ${save} เทียบ DC ${dc})`));
      return;
    }
    // Applied after the target's countdown for this round, so N means N turns felt.
    StatusEffectEngine.addStatusEffect(target, { type: effect.type, duration: effect.duration, power: effect.power });
    logs.push(logEntry('status',
      `⚠️ ${target.name} fails the ${effect.save.toUpperCase()} save (${save} vs DC ${dc}): ${name.en}!`,
      `⚠️ ${target.name} ต้านทาน ${effect.save.toUpperCase()} ไม่สำเร็จ (${save} เทียบ DC ${dc}) ติดสถานะ${name.th}!`));
  }

  /** Pays out one defeated enemy. Characters are updated in place. */
  public static handleCombatVictory(
    player: PlayerStats,
    party: Companion[],
    enemy: Enemy,
    inventory: Item[]
  ): { xpGained: number; goldGained: number; loot: Item[]; levelUp: boolean } {
    const loot: Item[] = [];
    enemy.lootTable.forEach(drop => {
      const item = GAME_ITEMS[drop.itemId];
      if (!item || Math.random() > drop.chance) return;
      loot.push({ ...item, quantity: 1 });
      const bag = addToBag(inventory, item);
      inventory.splice(0, inventory.length, ...bag);
    });

    const found = (id: string | undefined, chance: number) => {
      const item = id ? findItem(id) : undefined;
      if (!item || Math.random() > chance) return;
      loot.push({ ...item, quantity: 1 });
      inventory.splice(0, inventory.length, ...addToBag(inventory, item));
    };
    if (!enemy.isMinion) {
      // Better odds the better you know it, for elites, and for a clean finish on a staggered body
      const luck = 1 + 0.15 * (enemy.known || 0) + (enemy.elite ? 0.8 : 0), drop = DROPS[kindOf(enemy.id)];
      if (drop) {
        found(drop.part, enemy.isBroken ? 1 : drop.chance * luck);
        if (enemy.elite || enemy.isBoss) found(drop.part, 1);
        if (drop.prize) found(drop.prize[Math.floor(Math.random() * drop.prize.length)], (drop.prizeChance || 0) * luck);
      }
      found('moonherb', 0.25);
      const tier = [...LOOT_BASES].reverse().find(([min]) => player.level >= min)![1];
      const gear = GAME_ITEMS[tier[Math.floor(Math.random() * tier.length)]];
      if (gear && Math.random() < (enemy.isBoss || enemy.elite ? 1 : 0.1)) found(enchantRandomly(gear, player.level + (enemy.isBoss ? 6 : enemy.elite ? 4 : 0)).id, 1);
    }

    const power = powerOf(player);
    const gold = Math.round(enemy.gold * (1 + (power.goldPct || 0) / 100)), xp = Math.round(enemy.xp * (1 + (power.xpPct || 0) / 100));
    player.gold += gold;
    const gained = gainXp(player, xp);
    Object.assign(player, gained.hero);
    party.forEach(c => Object.assign(c, gainXp(c, enemy.xp).hero));
    if (gained.levels > 0) soundManager.playLevelUp();
    return { xpGained: xp, goldGained: gold, loot, levelUp: gained.levels > 0 };
  }

}
