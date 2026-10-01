/**
 * Chronicles of Aetheria - Companion Combat AI Engine
 * Autonomous tactical decisions based on class, role, and companion AI mode
 * Integrated D&D Status Conditions: Freezing (turns skipped), Slow (sluggish penalty), Stun, Poison, Burn
 */

import { Companion, Enemy, PlayerStats, CombatLogEntry } from '../types/game';
import { DiceEngine } from './diceEngine';
import { soundManager } from '../audio/audioManager';

export interface CompanionActionResult {
  companion: Companion;
  actionNameEn: string;
  actionNameTh: string;
  damageDealt?: number;
  healedAmount?: number;
  revivedTargetName?: string;
  logEntries: CombatLogEntry[];
}

export class CompanionAIEngine {
  public static executeCompanionTurn(
    companion: Companion,
    enemy: Enemy,
    allPartyMembers: (PlayerStats | Companion)[]
  ): CompanionActionResult {
    const logs: CombatLogEntry[] = [];

    // If companion is downed, they cannot act
    if (companion.isDowned) {
      return {
        companion,
        actionNameEn: 'Downed',
        actionNameTh: 'หมดสติ',
        logEntries: logs
      };
    }

    // ==========================================
    // 0. STATUS EFFECT CHECKS & PENALTIES (D&D)
    // ==========================================

    // Tick Damage over Time: Burning & Poison
    companion.statusEffects.forEach(st => {
      if (st.type === 'burning') {
        const burnDmg = st.power || 3;
        companion.hp = Math.max(0, companion.hp - burnDmg);
        logs.push({
          id: Math.random().toString(),
          type: 'status',
          textEn: `🔥 ${companion.name} suffers ${burnDmg} burning fire damage! (${companion.hp}/${companion.maxHp} HP)`,
          textTh: `🔥 ${companion.name} ถูกเผาไหม้ เสียหาย ${burnDmg} หน่วย! (เหลือ ${companion.hp}/${companion.maxHp} HP)`,
          timestamp: Date.now()
        });
      }
      if (st.type === 'poison') {
        const poisonDmg = st.power || 3;
        companion.hp = Math.max(0, companion.hp - poisonDmg);
        logs.push({
          id: Math.random().toString(),
          type: 'status',
          textEn: `🧪 ${companion.name} takes ${poisonDmg} poison damage from toxins in their veins!`,
          textTh: `🧪 ${companion.name} ถูกพิษกำเริบ เสียหาย ${poisonDmg} หน่วย!`,
          timestamp: Date.now()
        });
      }
    });

    // Check if companion went down from DoT
    if (companion.hp <= 0) {
      companion.isDowned = true;
      logs.push({
        id: Math.random().toString(),
        type: 'crit',
        textEn: `⚠️ ${companion.name} collapses from status afflictions!`,
        textTh: `⚠️ ${companion.name} ทนพิษบาดแผลไม่ไหวและทรุดลงหมดสติ!`,
        timestamp: Date.now()
      });
      return {
        companion,
        actionNameEn: 'Incapacitated',
        actionNameTh: 'หมดสติจากพิษ',
        logEntries: logs
      };
    }

    // Decrement status turns
    companion.statusEffects = companion.statusEffects
      .map(s => ({ ...s, duration: s.duration - 1 }))
      .filter(s => s.duration > 0);

    // Turn Skips: FROZEN or STUNNED
    const isFrozen = companion.statusEffects.some(s => s.type === 'frozen');
    if (isFrozen) {
      logs.push({
        id: Math.random().toString(),
        type: 'status',
        textEn: `❄️ [FROZEN] ${companion.name} is encased in thick rime of ice and CANNOT ACT this turn!`,
        textTh: `❄️ [แช่แข็ง] ร่างของ ${companion.name} ถูกหุ้มด้วยผลึกน้ำแข็งหนาทึบ ข้ามเทิร์นนี้!`,
        timestamp: Date.now()
      });
      return {
        companion,
        actionNameEn: 'Frozen (Turn Lost)',
        actionNameTh: 'ถูกแช่แข็ง (เสียเทิร์น)',
        logEntries: logs
      };
    }

    const isStunned = companion.statusEffects.some(s => s.type === 'stunned');
    if (isStunned) {
      logs.push({
        id: Math.random().toString(),
        type: 'status',
        textEn: `💫 [STUNNED] ${companion.name} reels from dizziness and loses their action!`,
        textTh: `💫 [มึนงง] ${companion.name} ยังคงมึนงงชะงัก ไม่สามารถขยับตัวได้ในเทิร์นนี้!`,
        timestamp: Date.now()
      });
      return {
        companion,
        actionNameEn: 'Stunned (Turn Lost)',
        actionNameTh: 'มึนงง (เสียเทิร์น)',
        logEntries: logs
      };
    }

    // SLOWED: D&D viscous lethargy -> 50% chance to lose action
    const isSlowed = companion.statusEffects.some(s => s.type === 'slowed');
    if (isSlowed && Math.random() < 0.5) {
      logs.push({
        id: Math.random().toString(),
        type: 'status',
        textEn: `🐌 [SLOWED] ${companion.name}'s muscles are chilled and sluggish, failing to act in time!`,
        textTh: `🐌 [สถานะหนืด] ร่างกายของ ${companion.name} ฝืดหนืดชักช้า พลาดจังหวะออกท่าในเทิร์นนี้!`,
        timestamp: Date.now()
      });
      return {
        companion,
        actionNameEn: 'Slowed (Lethargy)',
        actionNameTh: 'สถานะหนืด (เสียจังหวะ)',
        logEntries: logs
      };
    }

    // ==========================================
    // 1. TACTICAL HEALING / REVIVAL CHECK (Clerics, Paladins, or Support AI)
    // ==========================================
    const downedAlly = allPartyMembers.find(m => m.isDowned);
    const criticallyInjuredAlly = allPartyMembers.find(m => !m.isDowned && m.hp < m.maxHp * 0.4);

    if (downedAlly && (companion.classId === 'cleric' || companion.classId === 'paladin' || companion.aiMode === 'support')) {
      if (companion.mp >= 3) {
        companion.mp -= 3;
        downedAlly.isDowned = false;
        downedAlly.hp = 14;
        soundManager.playHeal();

        logs.push({
          id: Math.random().toString(),
          type: 'heal',
          textEn: `✨ ${companion.name} rushes to ${downedAlly.name}'s side with celestial grace, reviving them back to their feet! (+14 HP)`,
          textTh: `✨ ${companion.name} ปรี่เข้าไปร่ายมนตร์แสงสวรรค์ฟื้นคืนสติให้ ${downedAlly.name}! (+14 HP)`,
          timestamp: Date.now()
        });

        return {
          companion,
          actionNameEn: 'Revive Ally',
          actionNameTh: 'ฟื้นคืนชีพสหาย',
          healedAmount: 14,
          revivedTargetName: downedAlly.name,
          logEntries: logs
        };
      }
    }

    if (criticallyInjuredAlly && (companion.classId === 'cleric' || companion.classId === 'paladin' || companion.aiMode === 'support')) {
      if (companion.mp >= 3) {
        companion.mp -= 3;
        const healAmt = 16;
        criticallyInjuredAlly.hp = Math.min(criticallyInjuredAlly.maxHp, criticallyInjuredAlly.hp + healAmt);
        soundManager.playHeal();

        logs.push({
          id: Math.random().toString(),
          type: 'heal',
          textEn: `💚 ${companion.name} casts Celestial Word upon ${criticallyInjuredAlly.name}, restoring ${healAmt} HP!`,
          textTh: `💚 ${companion.name} ร่ายเวทเยียวยาใส่ ${criticallyInjuredAlly.name} ฟื้นฟู ${healAmt} HP!`,
          timestamp: Date.now()
        });

        return {
          companion,
          actionNameEn: 'Heal Ally',
          actionNameTh: 'เยียวยาสหาย',
          healedAmount: healAmt,
          logEntries: logs
        };
      }
    }

    // ==========================================
    // 2. DEFENSIVE TANK ACTION (Fighter / Paladin with defensive stance)
    // ==========================================
    if (companion.aiMode === 'defensive' && companion.hp < companion.maxHp * 0.5 && !companion.guarding) {
      companion.guarding = true;
      soundManager.playDefend();

      logs.push({
        id: Math.random().toString(),
        type: 'companion',
        textEn: `🛡️ ${companion.name} interposes her iron shield in front of the party, locking into Guard stance!`,
        textTh: `🛡️ ${companion.name} ยกโล่เหล็กกล้าขึ้นคุ้มกันเพื่อนร่วมทีม เข้าสู่สถานะตั้งการ์ด!`,
        timestamp: Date.now()
      });

      return {
        companion,
        actionNameEn: 'Guard Stance',
        actionNameTh: 'ตั้งการ์ดป้องกัน',
        logEntries: logs
      };
    }

    // ==========================================
    // 3. WIZARD & SAGE & WITCH: FROST NOVA / SLOW / HEX (STATUS CONDITIONS)
    // ==========================================
    if ((companion.classId === 'wizard' || companion.classId === 'warlock') && companion.mp >= 4) {
      companion.mp -= 4;
      soundManager.playFireBurst();

      const roll = DiceEngine.rollDie(20) + DiceEngine.getAbilityModifier(companion.abilities.int);
      if (roll >= enemy.ac) {
        const isFrost = Math.random() < 0.65;
        if (isFrost) {
          // Frost Nova: Deals Cold damage and applies FROZEN or SLOWED
          const dmg = DiceEngine.rollDie(6) + DiceEngine.rollDie(6) + 3;
          enemy.hp = Math.max(0, enemy.hp - dmg);

          // 75% Chance to inflict Frozen or Slowed
          const rngStatus = Math.random();
          if (rngStatus < 0.40) {
            enemy.statusEffects.push({ type: 'frozen', duration: 1, power: 2 });
            logs.push({
              id: Math.random().toString(),
              type: 'status',
              textEn: `❄️ ICE BIND! ${companion.name}'s glacial blast freezes ${enemy.nameEn} SOLID! (Enemy loses next turn!)`,
              textTh: `❄️ ไอเหมันต์ผนึกร่าง! เวทน้ำแข็งของ ${companion.name} แช่แข็ง ${enemy.nameTh} จนเป็นน้ำแข็ง (ศัตรูจะเสียเทิร์นถัดไป!)`,
              timestamp: Date.now()
            });
          } else {
            enemy.statusEffects.push({ type: 'slowed', duration: 2, power: 0 });
            logs.push({
              id: Math.random().toString(),
              type: 'status',
              textEn: `🐌 SLOW AFFLICTION! Bitter frost chills ${enemy.nameEn}'s veins! (Slowed status for 2 turns!)`,
              textTh: `🐌 ติดสถานะหนืด! ความเย็นยะเยือกของ ${companion.name} ทำให้ ${enemy.nameTh} ติดสถานะหนืด (ลดเทิร์นและความเร็ว 2 เทิร์น!)`,
              timestamp: Date.now()
            });
          }

          logs.push({
            id: Math.random().toString(),
            type: 'companion',
            textEn: `❄️ ${companion.name} unleashes Frost Nova upon ${enemy.nameEn} for ${dmg} cold damage! (${enemy.hp}/${enemy.maxHp} HP)`,
            textTh: `❄️ ${companion.name} ร่ายคลื่นไอเหมันต์ระเบิดใส่ ${enemy.nameTh} เสียหาย ${dmg} หน่วย! (เหลือ ${enemy.hp}/${enemy.maxHp} HP)`,
            timestamp: Date.now()
          });

          return {
            companion,
            actionNameEn: 'Frost Nova',
            actionNameTh: 'ไอเหมันต์แช่แข็ง',
            damageDealt: dmg,
            logEntries: logs
          };
        } else {
          // Flame Burst: Deals Fire damage and applies Burning
          const dmg = DiceEngine.rollDie(8) + DiceEngine.rollDie(6) + 4;
          enemy.hp = Math.max(0, enemy.hp - dmg);
          enemy.statusEffects.push({ type: 'burning', duration: 2, power: 4 });

          logs.push({
            id: Math.random().toString(),
            type: 'companion',
            textEn: `🔥 ${companion.name} chants an incantation of fire! Starlight flames strike ${enemy.nameEn} for ${dmg} damage! (Burning applied)`,
            textTh: `🔥 ${companion.name} ร่ายมนตร์เพลิงดารา! ระเบิดใส่ ${enemy.nameTh} ${dmg} หน่วย! (ศัตรูติดสถานะเผาไหม้)`,
            timestamp: Date.now()
          });

          return {
            companion,
            actionNameEn: 'Arcane Fire',
            actionNameTh: 'เพลิงเวทมนตร์',
            damageDealt: dmg,
            logEntries: logs
          };
        }
      }
    }

    // ==========================================
    // 4. ROGUE: SNEAK ATTACK & POISON / SLOWING HAMSTRING
    // ==========================================
    if (companion.classId === 'rogue' && companion.mp >= 2) {
      companion.mp -= 2;
      soundManager.playAttack();

      const attackRoll = DiceEngine.rollDie(20) + DiceEngine.getAbilityModifier(companion.abilities.dex) + 2;
      if (attackRoll >= enemy.ac) {
        const dmg = DiceEngine.rollDie(8) + companion.atk;
        enemy.hp = Math.max(0, enemy.hp - dmg);

        // Apply Poison and Slow
        if (!enemy.statusEffects.some(s => s.type === 'poison')) {
          enemy.statusEffects.push({ type: 'poison', duration: 3, power: 4 });
        }
        if (Math.random() < 0.60 && !enemy.statusEffects.some(s => s.type === 'slowed')) {
          enemy.statusEffects.push({ type: 'slowed', duration: 2, power: 0 });
        }

        logs.push({
          id: Math.random().toString(),
          type: 'companion',
          textEn: `🗡️ ${companion.name} slips through the shadows, sinking a venomous blade into ${enemy.nameEn} for ${dmg} damage! (Poisoned & Slowed)`,
          textTh: `🗡️ ${companion.name} ลอบแทงเส้นเอ็นจากเงามืด สร้างความเสียหาย ${dmg} หน่วย! (ศัตรูติดพิษและสถานะหนืด!)`,
          timestamp: Date.now()
        });

        return {
          companion,
          actionNameEn: 'Poison Hamstring',
          actionNameTh: 'แทงพิษตัดเส้นเอ็น',
          damageDealt: dmg,
          logEntries: logs
        };
      }
    }

    // ==========================================
    // 5. FIGHTER & BARBARIAN: SHIELD SLAM / GROUND STUN
    // ==========================================
    if ((companion.classId === 'fighter' || companion.classId === 'barbarian') && companion.mp >= 3) {
      companion.mp -= 3;
      soundManager.playAttack();

      const attackRoll = DiceEngine.rollDie(20) + DiceEngine.getAbilityModifier(companion.abilities.str) + 2;
      if (attackRoll >= enemy.ac) {
        const dmg = DiceEngine.rollDie(10) + companion.atk;
        enemy.hp = Math.max(0, enemy.hp - dmg);

        // 70% Chance to Stun
        if (Math.random() < 0.70) {
          enemy.statusEffects.push({ type: 'stunned', duration: 1, power: 0 });
          logs.push({
            id: Math.random().toString(),
            type: 'status',
            textEn: `💫 SHIELD SLAM! ${companion.name}'s heavy strike dazes ${enemy.nameEn}! (Enemy Stunned for 1 turn!)`,
            textTh: `💫 กระแทกโล่สนั่น! การโจมตีของ ${companion.name} ทำให้ ${enemy.nameTh} ติดสถานะมึนงง (ข้ามเทิร์นถัดไป!)`,
            timestamp: Date.now()
          });
        }

        logs.push({
          id: Math.random().toString(),
          type: 'companion',
          textEn: `💥 ${companion.name} lands a crushing blow for ${dmg} damage! (${enemy.hp}/${enemy.maxHp} HP)`,
          textTh: `💥 ${companion.name} ฟาดอาวุธเต็มแรงสร้างความเสียหาย ${dmg} หน่วย! (เหลือ ${enemy.hp}/${enemy.maxHp} HP)`,
          timestamp: Date.now()
        });

        return {
          companion,
          actionNameEn: 'Concussive Slam',
          actionNameTh: 'กระแทกมึนงง',
          damageDealt: dmg,
          logEntries: logs
        };
      }
    }

    // ==========================================
    // 6. RANGER: PINNING FROST ARROW
    // ==========================================
    if (companion.classId === 'ranger' && companion.mp >= 2) {
      companion.mp -= 2;
      soundManager.playAttack();

      const attackRoll = DiceEngine.rollDie(20) + DiceEngine.getAbilityModifier(companion.abilities.dex) + 2;
      if (attackRoll >= enemy.ac) {
        const dmg = DiceEngine.rollDie(8) + companion.atk;
        enemy.hp = Math.max(0, enemy.hp - dmg);

        // 75% Chance to Slow
        if (Math.random() < 0.75) {
          enemy.statusEffects.push({ type: 'slowed', duration: 2, power: 0 });
          logs.push({
            id: Math.random().toString(),
            type: 'status',
            textEn: `🐌 PINNING SHOT! ${companion.name}'s frost arrow pins ${enemy.nameEn}, slowing their movement!`,
            textTh: `🐌 ศรปักตรึง! ลูกศรอาบไอเย็นของ ${companion.name} ตรึงเท้า ${enemy.nameTh} ทำให้ติดสถานะหนืด!`,
            timestamp: Date.now()
          });
        }

        logs.push({
          id: Math.random().toString(),
          type: 'companion',
          textEn: `🏹 ${companion.name} looses an arrow straight through ${enemy.nameEn}'s defenses for ${dmg} damage!`,
          textTh: `🏹 ${companion.name} ยิงธนูเข้าจุดตายสร้างความเสียหาย ${dmg} หน่วย!`,
          timestamp: Date.now()
        });

        return {
          companion,
          actionNameEn: 'Pinning Shot',
          actionNameTh: 'ศรปักตรึงลดความเร็ว',
          damageDealt: dmg,
          logEntries: logs
        };
      }
    }

    // ==========================================
    // 7. STANDARD MARTIAL STRIKE
    // ==========================================
    const statMod = companion.classId === 'rogue' || companion.classId === 'ranger'
      ? DiceEngine.getAbilityModifier(companion.abilities.dex)
      : DiceEngine.getAbilityModifier(companion.abilities.str);

    // If companion is poisoned, apply D&D disadvantage
    const isPoisoned = companion.statusEffects.some(s => s.type === 'poison');
    const poisonPenalty = isPoisoned ? -3 : 0;

    const attackRoll = DiceEngine.rollDie(20) + statMod + 2 + poisonPenalty;

    if (attackRoll >= enemy.ac) {
      soundManager.playAttack();
      const dmg = Math.max(2, DiceEngine.rollDie(8) + companion.atk - enemy.def);
      enemy.hp = Math.max(0, enemy.hp - dmg);

      logs.push({
        id: Math.random().toString(),
        type: 'companion',
        textEn: `⚔️ ${companion.name} strikes ${enemy.nameEn} with precision, dealing ${dmg} damage! (${enemy.hp}/${enemy.maxHp} HP)`,
        textTh: `⚔️ ${companion.name} ตวัดอาวุธฟาดฟัน ${enemy.nameTh} สร้างความเสียหาย ${dmg} หน่วย! (เหลือ ${enemy.hp}/${enemy.maxHp} HP)`,
        timestamp: Date.now()
      });

      return {
        companion,
        actionNameEn: 'Martial Strike',
        actionNameTh: 'โจมตีปกติ',
        damageDealt: dmg,
        logEntries: logs
      };
    } else {
      logs.push({
        id: Math.random().toString(),
        type: 'info',
        textEn: `💨 ${companion.name}'s attack was deflected by ${enemy.nameEn}.`,
        textTh: `💨 การโจมตีของ ${companion.name} ถูกเบี่ยงเบนออกไป`,
        timestamp: Date.now()
      });

      return {
        companion,
        actionNameEn: 'Miss',
        actionNameTh: 'พลาดเป้า',
        logEntries: logs
      };
    }
  }
}
