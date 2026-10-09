/**
 * Chronicles of Aetheria - Companion Combat AI Engine
 * Autonomous tactical decisions based on class, role, and companion AI mode
 * Integrated D&D Status Conditions: Freezing (turns skipped), Slow (sluggish penalty), Stun, Poison, Burn
 */

import { Companion, Enemy, PlayerStats, CombatLogEntry } from '../types/game';
import { DiceEngine } from './diceEngine';
import { soundManager } from '../audio/audioManager';
import { CompanionIntelligenceEngine } from './companionIntelligenceEngine';
import { StatusEffectEngine } from './statusEffectEngine';
import { CombatRoleEngine } from './combatRoleEngine';
import { CombatRole, RoleSynergyBonus } from '../types/combatRole';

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
    enemyOrEnemies: Enemy | Enemy[],
    allPartyMembers: (PlayerStats | Companion)[],
    activeRoleSynergies?: RoleSynergyBonus[]
  ): CompanionActionResult {
    const logs: CombatLogEntry[] = [];

    // Resolve effective combat role deterministically
    const effectiveRole = CombatRoleEngine.resolveCharacterRole(companion);

    // Target Selection: If an array of enemies was provided, select target deterministically based on role
    let enemy: Enemy;
    if (Array.isArray(enemyOrEnemies)) {
      const aliveEnemies = enemyOrEnemies.filter(e => e.hp > 0);
      enemy = aliveEnemies.length > 0
        ? CombatRoleEngine.selectTargetEnemyByRole(effectiveRole, aliveEnemies, companion)
        : enemyOrEnemies[0];
    } else {
      enemy = enemyOrEnemies;
    }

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

    if (!companion.statusEffects) {
      companion.statusEffects = [];
    }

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

    // Turn Skips: FROZEN or STUNNED (checked BEFORE decrementing so 1-turn effects take effect)
    const isFrozen = companion.statusEffects.some(s => s.type === 'frozen');
    if (isFrozen) {
      logs.push({
        id: Math.random().toString(),
        type: 'status',
        textEn: `❄️ [FROZEN] ${companion.name} is encased in thick rime of ice and CANNOT ACT this turn!`,
        textTh: `❄️ [แช่แข็ง] ร่างของ ${companion.name} ถูกหุ้มด้วยผลึกน้ำแข็งหนาทึบ ข้ามเทิร์นนี้!`,
        timestamp: Date.now()
      });
      // Decrement duration as turn was lost
      companion.statusEffects = companion.statusEffects
        .map(s => ({ ...s, duration: s.duration - 1 }))
        .filter(s => s.duration > 0);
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
      // Decrement duration as turn was lost
      companion.statusEffects = companion.statusEffects
        .map(s => ({ ...s, duration: s.duration - 1 }))
        .filter(s => s.duration > 0);
      return {
        companion,
        actionNameEn: 'Stunned (Turn Lost)',
        actionNameTh: 'มึนงง (เสียเทิร์น)',
        logEntries: logs
      };
    }

    // Decrement status turns on valid acting turn
    companion.statusEffects = companion.statusEffects
      .map(s => ({ ...s, duration: s.duration - 1 }))
      .filter(s => s.duration > 0);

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
    // RELATIONSHIP & SYNERGY MODIFIERS (Phase 5)
    // ==========================================
    const combatMods = CompanionIntelligenceEngine.getCombatModifiers(companion);
    const companionsOnly = allPartyMembers.filter(m => m.id !== 'player') as Companion[];
    const activeSynergies = CompanionIntelligenceEngine.getActiveSynergies(companionsOnly);

    // Contextual tactical bark based on relationship
    if (combatMods.tacticalBarkEn && Math.random() < 0.25) {
      logs.push({
        id: Math.random().toString(),
        type: 'companion',
        textEn: `💬 ${combatMods.tacticalBarkEn}`,
        textTh: `💬 ${combatMods.tacticalBarkTh || combatMods.tacticalBarkEn}`,
        timestamp: Date.now()
      });
    }

    // Guardian Bond: Trusted/Loyal companions intercept to protect the player if player is low HP
    const playerMember = allPartyMembers.find(m => m.id === 'player');
    if (playerMember && !playerMember.isDowned && playerMember.hp < playerMember.maxHp * 0.4 && Math.random() < combatMods.protectAllyChance) {
      companion.guarding = true;
      playerMember.def = (playerMember.def || 0) + 2;
      soundManager.playDefend();
      logs.push({
        id: Math.random().toString(),
        type: 'companion',
        textEn: `🛡️ [GUARDIAN BOND] ${companion.name} steps into the breach to shield you! (+2 DEF)`,
        textTh: `🛡️ [สายสัมพันธ์ผู้พิทักษ์] ${companion.name} ก้าวเข้ามาขวางการโจมตีเพื่อปกป้องคุณ! (+2 DEF)`,
        timestamp: Date.now()
      });
      return {
        companion,
        actionNameEn: 'Guardian Interception',
        actionNameTh: 'เข้าสกัดกั้นพิทักษ์สหาย',
        logEntries: logs
      };
    }

    // ==========================================
    // COMBAT ROLE SYSTEM & SYNERGIES (Phase 6)
    // ==========================================
    const partyRoleComp = CombatRoleEngine.evaluatePartyRoleComposition(allPartyMembers);
    const synergies = activeRoleSynergies || partyRoleComp.activeSynergies;
    const hasTankDpsSynergy = synergies.some(s => s.id === 'synergy_tank_dps');
    const hasControlDpsSynergy = synergies.some(s => s.id === 'synergy_control_dps');
    const hasSupportDpsSynergy = synergies.some(s => s.id === 'synergy_support_dps');
    const hasAssassinControlSynergy = synergies.some(s => s.id === 'synergy_assassin_control');
    const hasTankHealerSynergy = synergies.some(s => s.id === 'synergy_tank_healer');

    // ==========================================
    // 1. HEALER ROLE: EMERGENCY TRIAGE & REVIVAL
    // ==========================================
    if (effectiveRole === 'healer' || companion.classId === 'cleric') {
      const downedAlly = allPartyMembers.find(m => m.isDowned);
      if (downedAlly && companion.mp >= 3) {
        companion.mp -= 3;
        downedAlly.isDowned = false;
        downedAlly.hp = 14;
        soundManager.playHeal();

        logs.push({
          id: Math.random().toString(),
          type: 'heal',
          textEn: `✨ [💚 HEALER REVIVAL] ${companion.name} rushes to ${downedAlly.name}'s side with celestial grace, reviving them back to their feet! (+14 HP)`,
          textTh: `✨ [💚 ผู้เยียวยา] ${companion.name} ปรี่เข้าไปร่ายมนตร์แสงสวรรค์ฟื้นคืนสติให้ ${downedAlly.name}! (+14 HP)`,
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

      const criticallyInjuredAlly = allPartyMembers.find(m => !m.isDowned && m.hp < m.maxHp * 0.4);
      if (criticallyInjuredAlly && companion.mp >= 3) {
        companion.mp -= 3;
        const healAmt = 16;
        criticallyInjuredAlly.hp = Math.min(criticallyInjuredAlly.maxHp, criticallyInjuredAlly.hp + healAmt);
        soundManager.playHeal();

        logs.push({
          id: Math.random().toString(),
          type: 'heal',
          textEn: `💚 [💚 HEALER EMERGENCY] ${companion.name} casts Celestial Word upon ${criticallyInjuredAlly.name}, restoring ${healAmt} HP!`,
          textTh: `💚 [💚 ผู้เยียวยา] ${companion.name} ร่ายเวทเยียวยาฉุกเฉินใส่ ${criticallyInjuredAlly.name} ฟื้นฟู ${healAmt} HP!`,
          timestamp: Date.now()
        });

        return {
          companion,
          actionNameEn: 'Emergency Heal',
          actionNameTh: 'รักษาฉุกเฉิน',
          healedAmount: healAmt,
          logEntries: logs
        };
      }

      const moderatelyInjuredAlly = allPartyMembers.find(m => !m.isDowned && m.hp < m.maxHp * 0.75);
      if (moderatelyInjuredAlly && companion.mp >= 2) {
        companion.mp -= 2;
        const healAmt = 12;
        moderatelyInjuredAlly.hp = Math.min(moderatelyInjuredAlly.maxHp, moderatelyInjuredAlly.hp + healAmt);
        soundManager.playHeal();

        logs.push({
          id: Math.random().toString(),
          type: 'heal',
          textEn: `💚 [💚 HEALER SUSTAIN] ${companion.name} channels Holy Mend upon ${moderatelyInjuredAlly.name}, restoring ${healAmt} HP!`,
          textTh: `💚 [💚 ผู้เยียวยา] ${companion.name} ร่ายเวทฟื้นฟูใส่ ${moderatelyInjuredAlly.name} ฟื้นฟู ${healAmt} HP!`,
          timestamp: Date.now()
        });

        return {
          companion,
          actionNameEn: 'Holy Mend',
          actionNameTh: 'ฟื้นฟูพลังชีวิต',
          healedAmount: healAmt,
          logEntries: logs
        };
      }
    }

    // ==========================================
    // 2. SUPPORT ROLE: CLEANSE & EMPOWER BUFFS
    // ==========================================
    if (effectiveRole === 'support' || companion.aiMode === 'support' || companion.classId === 'bard') {
      const afflictedAlly = allPartyMembers.find(m => !m.isDowned && (m.statusEffects || []).some(s => s.type === 'poison' || s.type === 'burning' || s.type === 'slowed'));
      if (afflictedAlly && companion.mp >= 2) {
        companion.mp -= 2;
        afflictedAlly.statusEffects = (afflictedAlly.statusEffects || []).filter(s => s.type !== 'poison' && s.type !== 'burning' && s.type !== 'slowed');
        soundManager.playHeal();

        logs.push({
          id: Math.random().toString(),
          type: 'status',
          textEn: `✨ [✨ SUPPORT CLEANSE] ${companion.name} chants a Purifying Hymn over ${afflictedAlly.name}, dispelling debilitating status afflictions!`,
          textTh: `✨ [✨ ผู้สนับสนุน] ${companion.name} ร่ายบทสวดชำระล้างใส่ ${afflictedAlly.name} ลบล้างสถานะผิดปกติทั้งหมด!`,
          timestamp: Date.now()
        });

        return {
          companion,
          actionNameEn: 'Purifying Hymn',
          actionNameTh: 'บทสวดชำระล้าง',
          logEntries: logs
        };
      }

      const unbuffedAlly = allPartyMembers.find(m => !m.isDowned && !(m.statusEffects || []).some(s => s.type === 'inspired'));
      if (unbuffedAlly && companion.mp >= 2) {
        companion.mp -= 2;
        StatusEffectEngine.addStatusEffect(unbuffedAlly, { type: 'inspired', duration: 2, power: 2 });
        soundManager.playLevelUp();

        logs.push({
          id: Math.random().toString(),
          type: 'companion',
          textEn: `✨ [✨ SUPPORT EMPOWER] ${companion.name} intones an Inspiring Battle Hymn for ${unbuffedAlly.name} (+2 ATK, Inspired for 2 turns)!`,
          textTh: `✨ [✨ ผู้สนับสนุน] ${companion.name} ขับขานบทเพลงศึกเพิ่มพลังให้ ${unbuffedAlly.name} (+2 โจมตี ได้รับสถานะฮึกเหิม 2 เทิร์น)!`,
          timestamp: Date.now()
        });

        return {
          companion,
          actionNameEn: 'Inspiring Battle Hymn',
          actionNameTh: 'บทเพลงศึกเสริมพลัง',
          logEntries: logs
        };
      }
    }

    // ==========================================
    // 3. TANK ROLE: BULWARK INTERCEPTION, GUARD, & STUN
    // ==========================================
    if (effectiveRole === 'tank' || companion.aiMode === 'defensive') {
      const endangeredAlly = allPartyMembers.find(m => m.id !== companion.id && !m.isDowned && m.hp < m.maxHp * 0.5);
      if (endangeredAlly && !companion.guarding) {
        companion.guarding = true;
        endangeredAlly.def = (endangeredAlly.def || 0) + 2;
        soundManager.playDefend();

        logs.push({
          id: Math.random().toString(),
          type: 'companion',
          textEn: `🛡️ [🛡️ TANK BULWARK] ${companion.name} locks iron shields in front of ${endangeredAlly.name}, drawing threat and shielding them! (+2 DEF)`,
          textTh: `🛡️ [🛡️ ผู้พิทักษ์] ${companion.name} ก้าวเข้าขวางหน้า ${endangeredAlly.name} ตรึงความสนใจศัตรูและเพิ่มเกราะป้องกัน! (+2 DEF)`,
          timestamp: Date.now()
        });

        return {
          companion,
          actionNameEn: 'Bulwark Interception',
          actionNameTh: 'ปราการสกัดกั้น',
          logEntries: logs
        };
      }

      if (companion.hp < companion.maxHp * 0.6 && !companion.guarding) {
        companion.guarding = true;
        soundManager.playDefend();

        const wardBonus = hasTankHealerSynergy ? ' (Sacred Sanctuary: -2 Guard Damage)' : '';
        logs.push({
          id: Math.random().toString(),
          type: 'companion',
          textEn: `🛡️ [🛡️ TANK GUARD] ${companion.name} interposes her heavy tower shield into an impenetrable vanguard stance!${wardBonus}`,
          textTh: `🛡️ [🛡️ ผู้พิทักษ์] ${companion.name} ตั้งการ์ดโล่ทาวเวอร์ชิลด์แน่นหนาเตรียมรับการปะทะ!`,
          timestamp: Date.now()
        });

        return {
          companion,
          actionNameEn: 'Guard Stance',
          actionNameTh: 'ตั้งการ์ดป้องกัน',
          logEntries: logs
        };
      }

      if (companion.mp >= 2) {
        companion.mp -= 2;
        soundManager.playAttack();

        const attackRoll = DiceEngine.rollDie(20) + DiceEngine.getAbilityModifier(companion.abilities?.str ?? 10) + 2;
        if (attackRoll >= enemy.ac) {
          const dmg = DiceEngine.rollDie(10) + companion.atk;
          enemy.hp = Math.max(0, enemy.hp - dmg);
          if (enemy.breakMeter !== undefined) {
            enemy.breakMeter = Math.max(0, enemy.breakMeter - 6);
            if (enemy.breakMeter <= 0) enemy.isBroken = true;
          }

          if (Math.random() < 0.70) {
            StatusEffectEngine.addStatusEffect(enemy, { type: 'stunned', duration: 1, power: 0 });
            logs.push({
              id: Math.random().toString(),
              type: 'status',
              textEn: `💫 [🛡️ TANK STUN] Concussive Slam dazes ${enemy.nameEn}! (Enemy Stunned for 1 turn!)`,
              textTh: `💫 [🛡️ ผู้พิทักษ์] การกระแทกโล่ทำให้ ${enemy.nameTh} ติดสถานะมึนงง (ข้ามเทิร์นถัดไป!)`,
              timestamp: Date.now()
            });
          }

          logs.push({
            id: Math.random().toString(),
            type: 'companion',
            textEn: `🛡️ [🛡️ TANK SLAM] ${companion.name} lands Concussive Shield Slam on ${enemy.nameEn} for ${dmg} damage! (${enemy.hp}/${enemy.maxHp} HP)`,
            textTh: `🛡️ [🛡️ ผู้พิทักษ์] ${companion.name} กระแทกโล่ใส่ ${enemy.nameTh} เสียหาย ${dmg} หน่วย!`,
            timestamp: Date.now()
          });

          return {
            companion,
            actionNameEn: 'Concussive Shield Slam',
            actionNameTh: 'กระแทกโล่มึนงง',
            damageDealt: dmg,
            logEntries: logs
          };
        }
      }
    }

    // ==========================================
    // 4. CONTROL ROLE: CROWD CONTROL & ACTION DENIAL
    // ==========================================
    if (effectiveRole === 'control' || companion.classId === 'wizard' || companion.classId === 'warlock') {
      const hasHardCc = (enemy.statusEffects || []).some(s => s.type === 'frozen' || s.type === 'stunned');
      if (!hasHardCc && !enemy.isBroken && companion.mp >= 3) {
        companion.mp -= 3;
        soundManager.playFireBurst();

        // Control spells target spell saving throw / touch AC with spell proficiency bonus (+3)
        const roll = DiceEngine.rollDie(20) + DiceEngine.getAbilityModifier(companion.abilities?.int ?? 10) + 3;
        const dmg = Math.max(3, DiceEngine.rollDie(6) + DiceEngine.rollDie(6) + 3 - (roll < enemy.ac ? Math.floor(enemy.def / 2) : 0));
        enemy.hp = Math.max(0, enemy.hp - dmg);

        const rngStatus = Math.random();
        if (rngStatus < 0.50) {
          StatusEffectEngine.addStatusEffect(enemy, { type: 'frozen', duration: 1, power: 2 });
          logs.push({
            id: Math.random().toString(),
            type: 'status',
            textEn: `❄️ [🌀 CONTROL FREEZE] Glacial Nova freezes ${enemy.nameEn} SOLID! (Enemy loses next turn!)`,
            textTh: `❄️ [🌀 ผู้ควบคุม] คลื่นไอเหมันต์แช่แข็ง ${enemy.nameTh} จนเป็นน้ำแข็ง (ข้ามเทิร์นถัดไป!)`,
            timestamp: Date.now()
          });
        } else {
          StatusEffectEngine.addStatusEffect(enemy, { type: 'slowed', duration: 2, power: 0 });
          logs.push({
            id: Math.random().toString(),
            type: 'status',
            textEn: `🐌 [🌀 CONTROL SLOW] Bitter frost chills ${enemy.nameEn}'s veins! (Slowed status for 2 turns!)`,
            textTh: `🐌 [🌀 ผู้ควบคุม] ความเย็นยะเยือกทำให้ ${enemy.nameTh} ติดสถานะหนืด 2 เทิร์น!`,
            timestamp: Date.now()
          });
        }

        logs.push({
          id: Math.random().toString(),
          type: 'companion',
          textEn: `🌀 [🌀 CONTROL DISRUPT] ${companion.name} casts Glacial Nova upon ${enemy.nameEn} for ${dmg} cold damage! (${enemy.hp}/${enemy.maxHp} HP)`,
          textTh: `🌀 [🌀 ผู้ควบคุม] ${companion.name} ร่ายเวทไอเหมันต์ใส่ ${enemy.nameTh} เสียหาย ${dmg} หน่วย!`,
          timestamp: Date.now()
        });

        return {
          companion,
          actionNameEn: 'Glacial Nova',
          actionNameTh: 'ไอเหมันต์แช่แข็ง',
          damageDealt: dmg,
          logEntries: logs
        };
      }

      if (companion.mp >= 3) {
        companion.mp -= 3;
        soundManager.playFireBurst();
        const dmg = DiceEngine.rollDie(8) + DiceEngine.rollDie(6) + 4;
        enemy.hp = Math.max(0, enemy.hp - dmg);
        StatusEffectEngine.addStatusEffect(enemy, { type: 'burning', duration: 2, power: 4 });

        logs.push({
          id: Math.random().toString(),
          type: 'companion',
          textEn: `🌀 [🌀 CONTROL HEX] ${companion.name} hurls Arcane Fire inflicting Burning on ${enemy.nameEn} for ${dmg} damage!`,
          textTh: `🌀 [🌀 ผู้ควบคุม] ${companion.name} ร่ายเพลิงเวทมนตร์ใส่ ${enemy.nameTh} เสียหาย ${dmg} หน่วย!`,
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

    // ==========================================
    // 5. ASSASSIN ROLE: COUP DE GRÂCE & SNEAK EXECUTE
    // ==========================================
    if (effectiveRole === 'assassin' || companion.classId === 'rogue') {
      const isExecutionTarget = enemy.isBroken || enemy.hp <= enemy.maxHp * 0.35;
      if (isExecutionTarget) {
        soundManager.playCriticalHit();
        const bonusSynergy = hasAssassinControlSynergy ? 4 : 0;
        const baseBurst = DiceEngine.rollDie(8) + DiceEngine.rollDie(8) + companion.atk + 4 + bonusSynergy;
        const dmg = Math.max(4, baseBurst - Math.floor(enemy.def / 2));
        enemy.hp = Math.max(0, enemy.hp - dmg);

        logs.push({
          id: Math.random().toString(),
          type: 'crit',
          textEn: `🗡️ [🗡️ ASSASSIN EXECUTE] ${companion.name} strikes the vital opening! Coup de Grâce deals ${dmg} lethal burst damage to ${enemy.nameEn}!${hasAssassinControlSynergy ? ' (Coup de Grâce Synergy: +4 lethal DMG!)' : ''} (${enemy.hp}/${enemy.maxHp} HP)`,
          textTh: `🗡️ [🗡️ นักลอบสังหาร] ${companion.name} ลอบแทงจุดตายฉับพลัน! Coup de Grâce สร้างความเสียหาย ${dmg} หน่วยใส่ ${enemy.nameTh}! (${enemy.hp}/${enemy.maxHp} HP)`,
          timestamp: Date.now()
        });

        return {
          companion,
          actionNameEn: 'Coup de Grâce',
          actionNameTh: 'ปลิดชีพจุดตาย',
          damageDealt: dmg,
          logEntries: logs
        };
      }

      if (companion.mp >= 2) {
        companion.mp -= 2;
        soundManager.playAttack();

        const attackRoll = DiceEngine.rollDie(20) + DiceEngine.getAbilityModifier(companion.abilities?.dex ?? 10) + 2;
        if (attackRoll >= enemy.ac) {
          const dmg = DiceEngine.rollDie(8) + companion.atk;
          enemy.hp = Math.max(0, enemy.hp - dmg);
          StatusEffectEngine.addStatusEffect(enemy, { type: 'poison', duration: 3, power: 4 });
          StatusEffectEngine.addStatusEffect(enemy, { type: 'slowed', duration: 2, power: 0 });

          logs.push({
            id: Math.random().toString(),
            type: 'companion',
            textEn: `🗡️ [🗡️ ASSASSIN SNEAK] ${companion.name} sinks an envenomed blade into ${enemy.nameEn} for ${dmg} damage! (Poisoned & Slowed)`,
            textTh: `🗡️ [🗡️ นักลอบสังหาร] ${companion.name} ลอบแทงอาบพิษใส่ ${enemy.nameTh} เสียหาย ${dmg} หน่วย! (ติดพิษและสถานะหนืด)`,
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
    }

    // ==========================================
    // 6. DPS ROLE & STANDARD MARTIAL STRIKE
    // ==========================================
    const strScore = companion.abilities?.str ?? 10;
    const dexScore = companion.abilities?.dex ?? 10;
    const statMod = companion.classId === 'rogue' || companion.classId === 'ranger'
      ? DiceEngine.getAbilityModifier(dexScore)
      : DiceEngine.getAbilityModifier(strScore);

    const isPoisoned = companion.statusEffects.some(s => s.type === 'poison');
    const poisonPenalty = isPoisoned ? -3 : 0;
    const synergyAtkBonus = (hasTankDpsSynergy ? 2 : 0) + (hasSupportDpsSynergy ? 1 : 0);

    const attackRoll = DiceEngine.rollDie(20) + statMod + 2 + poisonPenalty + synergyAtkBonus;

    if (attackRoll >= enemy.ac) {
      soundManager.playAttack();
      let dmg = Math.max(2, DiceEngine.rollDie(8) + companion.atk - enemy.def);

      const hasAffliction = (enemy.statusEffects || []).length > 0 || enemy.isBroken;
      if (hasControlDpsSynergy && hasAffliction) {
        dmg = Math.floor(dmg * 1.2); // +20% Shatterstrike damage
      }

      enemy.hp = Math.max(0, enemy.hp - dmg);

      const synergyNotes: string[] = [];
      if (hasTankDpsSynergy) synergyNotes.push('Bulwark & Blade (+2 ATK)');
      if (hasSupportDpsSynergy) synergyNotes.push('War Anthem (+1 ATK)');
      if (hasControlDpsSynergy && hasAffliction) synergyNotes.push('Shatterstrike (+20% DMG)');
      const noteStr = synergyNotes.length > 0 ? ` [${synergyNotes.join(', ')}]` : '';

      logs.push({
        id: Math.random().toString(),
        type: 'companion',
        textEn: `⚔️ [${effectiveRole.toUpperCase()}] ${companion.name} strikes ${enemy.nameEn} with lethal efficiency, dealing ${dmg} damage!${noteStr} (${enemy.hp}/${enemy.maxHp} HP)`,
        textTh: `⚔️ [${effectiveRole}] ${companion.name} โจมตีใส่ ${enemy.nameTh} สร้างความเสียหาย ${dmg} หน่วย! (${enemy.hp}/${enemy.maxHp} HP)`,
        timestamp: Date.now()
      });

      return {
        companion,
        actionNameEn: effectiveRole === 'dps' ? 'Focused DPS Strike' : 'Martial Strike',
        actionNameTh: 'โจมตีเป้าหมาย',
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
