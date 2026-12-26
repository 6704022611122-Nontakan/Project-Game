/**
 * Chronicles of Aetheria - Companion Combat AI Engine
 * Autonomous tactical decisions based on class, role, and companion AI mode
 * Integrated D&D Status Conditions: Freezing (turns skipped), Slow (sluggish penalty), Stun, Poison, Burn
 */

import { Companion, Enemy, PlayerStats, CombatLogEntry, TeamOrder } from '../types/game';
import { powerOf } from './powers';
import { DiceEngine } from './diceEngine';
import { soundManager } from '../audio/audioManager';
import { CompanionIntelligenceEngine } from './companionIntelligenceEngine';
import { StatusEffectEngine } from './statusEffectEngine';
import { CombatRoleEngine } from './combatRoleEngine';
import { CombatEngine } from './combatEngine';
import {
  attackBonus, attackStatusBonus, attacksWithDisadvantage, castingMod, countDownStatuses, damageStatusBonus,
  effectiveAC, wound, enemySaveBonus, grantsAdvantage, hasStatus, logEntry, spellSaveDC,
  tickDamageOverTime, weaponDie
} from './rules';
import { ElementalType } from '../types/game';
import { RoleSynergyBonus } from '../types/combatRole';

/** Same d20 rules as the hero: 0 is a miss, 2 a critical hit. */
function rollToHit(c: Companion, enemy: Enemy, bonus = 0): 0 | 1 | 2 {
  const power = powerOf(c);
  const adv = grantsAdvantage(enemy) || (!!power.firstStrike && !c.spent?.firstStrike);
  if (power.firstStrike) c.spent = { ...c.spent, firstStrike: true };
  const dis = attacksWithDisadvantage(c);
  const d20 = () => { const n = DiceEngine.rollDie(20); return n === 1 && power.lucky ? DiceEngine.rollDie(20) : n; };
  const a = d20();
  const b = d20();
  const die = adv === dis ? a : adv ? Math.max(a, b) : Math.min(a, b);
  if (die >= 20 - (power.crit || 0)) return 2;
  return die !== 1 && die + (power.hit || 0) + attackBonus(c) + attackStatusBonus(c) + bonus >= effectiveAC(enemy) ? 1 : 0;
}

const failsSave = (c: Companion, enemy: Enemy): boolean =>
  DiceEngine.rollDie(20) + enemySaveBonus(enemy) < spellSaveDC(c);

/** Applies resistances and the Broken bonus, then takes the HP off. */
function strike(_c: Companion, enemy: Enemy, amount: number, element?: ElementalType): number {
  return wound(enemy, amount, element).dealt;
}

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
    activeRoleSynergies?: RoleSynergyBonus[],
    order: TeamOrder = 'free'
  ): CompanionActionResult {
    const logs: CombatLogEntry[] = [];
    const isFierce = order === 'allout' || companion.aiMode === 'aggressive';
    const own = powerOf(companion);
    const heals = (n: number) => Math.round(n * (1 + (own.healPct || 0) / 100));
    const spell = 1 + (own.skillPct || 0) / 100;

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

    companion.guarding = false;
    logs.push(...tickDamageOverTime(companion, companion.name, companion.name));
    logs.push(...CombatEngine.renew(companion));

    if (companion.hp <= 0) {
      CombatEngine.knockOut(companion);
      logs.push(logEntry('crit', `⚠️ ${companion.name} collapses!`, `⚠️ ${companion.name} ทนบาดแผลไม่ไหวและล้มลงหมดสติ!`));
      return { companion, actionNameEn: 'Incapacitated', actionNameTh: 'หมดสติ', logEntries: logs };
    }

    // Checked before the countdown so a 1-turn effect costs a full turn.
    const lostTurn = hasStatus(companion, 'frozen') ? 'frozen' : hasStatus(companion, 'stunned') ? 'stunned' : null;
    countDownStatuses(companion);
    if (lostTurn) {
      logs.push(lostTurn === 'frozen'
        ? logEntry('status', `❄️ ${companion.name} is frozen and loses the turn!`, `❄️ ${companion.name} ถูกแช่แข็ง เสียเทิร์นนี้!`)
        : logEntry('status', `💫 ${companion.name} is stunned and loses the turn!`, `💫 ${companion.name} มึนงง เสียเทิร์นนี้!`));
      return { companion, actionNameEn: 'Turn Lost', actionNameTh: 'เสียเทิร์น', logEntries: logs };
    }

    // ==========================================
    // RELATIONSHIP & SYNERGY MODIFIERS (Phase 5)
    // ==========================================
    const combatMods = CompanionIntelligenceEngine.getCombatModifiers(companion);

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
      StatusEffectEngine.addStatusEffect(playerMember, { type: 'guard', duration: 2, power: 2 });
      soundManager.playDefend();
      logs.push({
        id: Math.random().toString(),
        type: 'companion',
        textEn: `🛡️ [GUARDIAN BOND] ${companion.name} steps into the breach to shield you! (+2 AC)`,
        textTh: `🛡️ [สายสัมพันธ์ผู้พิทักษ์] ${companion.name} ก้าวเข้ามาขวางการโจมตีเพื่อปกป้องคุณ! (+2 AC)`,
        timestamp: Date.now()
      });
      return {
        companion,
        actionNameEn: 'Guardian Interception',
        actionNameTh: 'เข้าสกัดกั้นพิทักษ์สหาย',
        logEntries: logs
      };
    }

    // "Protect" order: whoever is worst off gets a shield in front of them
    if (order === 'protect' && effectiveRole !== 'healer') {
      const weakest = allPartyMembers.filter(m => !m.isDowned && m.hp < m.maxHp * 0.85 && !hasStatus(m, 'guard')).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
      if (weakest) {
        companion.guarding = true;
        StatusEffectEngine.addStatusEffect(weakest, { type: 'guard', duration: 2, power: 3 });
        soundManager.playDefend();
        logs.push(logEntry('companion', `🛡️ ${companion.name} covers ${weakest.name} (+3 AC)`, `🛡️ ${companion.name} เข้าคุ้มกัน ${weakest.name} (+3 AC)`));
        return { companion, actionNameEn: 'Cover', actionNameTh: 'คุ้มกัน', logEntries: logs };
      }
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
        CombatEngine.standUp(downedAlly, heals(14));
        soundManager.playHeal();

        logs.push({
          id: Math.random().toString(),
          type: 'heal',
          textEn: `✨ [💚 HEALER REVIVAL] ${companion.name} rushes to ${downedAlly.name}'s side with celestial grace, reviving them back to their feet! (+${heals(14)} HP)`,
          textTh: `✨ [💚 ผู้เยียวยา] ${companion.name} ปรี่เข้าไปร่ายมนตร์แสงสวรรค์ฟื้นคืนสติให้ ${downedAlly.name}! (+${heals(14)} HP)`,
          timestamp: Date.now()
        });

        return {
          companion,
          actionNameEn: 'Revive Ally',
          actionNameTh: 'ฟื้นคืนชีพสหาย',
          healedAmount: heals(14),
          revivedTargetName: downedAlly.name,
          logEntries: logs
        };
      }

      const criticallyInjuredAlly = order !== 'allout' && allPartyMembers.find(m => !m.isDowned && m.hp < m.maxHp * 0.4);
      if (criticallyInjuredAlly && companion.mp >= 3) {
        companion.mp -= 3;
        const healAmt = heals(16);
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

      const moderatelyInjuredAlly = !isFierce && allPartyMembers.find(m => !m.isDowned && m.hp < m.maxHp * 0.75);
      if (moderatelyInjuredAlly && companion.mp >= 2) {
        companion.mp -= 2;
        const healAmt = heals(12);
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
    if (!isFierce && (effectiveRole === 'support' || companion.aiMode === 'support' || companion.classId === 'bard')) {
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
      const endangeredAlly = !isFierce && allPartyMembers.find(m => m.id !== companion.id && !m.isDowned && m.hp < m.maxHp * 0.5);
      if (endangeredAlly && !companion.guarding) {
        companion.guarding = true;
        StatusEffectEngine.addStatusEffect(endangeredAlly, { type: 'guard', duration: 2, power: 2 });
        soundManager.playDefend();

        logs.push({
          id: Math.random().toString(),
          type: 'companion',
          textEn: `🛡️ [🛡️ TANK BULWARK] ${companion.name} locks iron shields in front of ${endangeredAlly.name}, drawing threat and shielding them! (+2 AC)`,
          textTh: `🛡️ [🛡️ ผู้พิทักษ์] ${companion.name} ก้าวเข้าขวางหน้า ${endangeredAlly.name} ตรึงความสนใจศัตรูและเพิ่มเกราะป้องกัน! (+2 AC)`,
          timestamp: Date.now()
        });

        return {
          companion,
          actionNameEn: 'Bulwark Interception',
          actionNameTh: 'ปราการสกัดกั้น',
          logEntries: logs
        };
      }

      if (!isFierce && companion.hp < companion.maxHp * 0.6 && !companion.guarding) {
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

        if (rollToHit(companion, enemy)) {
          const dmg = strike(companion, enemy, DiceEngine.rollDie(8) + companion.atk + (own.damage || 0) - enemy.def);
          CombatEngine.chargeUp(companion, enemy, logs);
          CombatEngine.applyBreakDamage(enemy, 6, logs);

          if (enemy.hp > 0 && failsSave(companion, enemy)) {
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

        const saved = !failsSave(companion, enemy);
        const full = Math.round((DiceEngine.rollDie(6) + DiceEngine.rollDie(6) + castingMod(companion) + Math.floor(companion.atk / 2)) * spell);
        const dmg = strike(companion, enemy, saved ? Math.floor(full / 2) : full, 'ice');
        CombatEngine.chargeUp(companion, enemy, logs);

        if (saved) {
          logs.push(logEntry('dice', `🛡️ ${enemy.nameEn} saves for half damage`, `🛡️ ${enemy.nameTh} ต้านทานได้ รับดาเมจครึ่งเดียว`));
        } else if (Math.random() < 0.50) {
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
        const dmg = strike(companion, enemy, Math.round((DiceEngine.rollDie(8) + DiceEngine.rollDie(6) + castingMod(companion)) * spell), 'fire');
        CombatEngine.chargeUp(companion, enemy, logs);
        if (enemy.hp > 0 && failsSave(companion, enemy)) StatusEffectEngine.addStatusEffect(enemy, { type: 'burning', duration: 2, power: 3 });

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
      if (isExecutionTarget) { // a finishing blow never misses
        soundManager.playCriticalHit();
        const bonusSynergy = hasAssassinControlSynergy ? 4 : 0;
        const baseBurst = DiceEngine.rollDie(8) + DiceEngine.rollDie(8) + companion.atk + 4 + bonusSynergy + (own.damage || 0);
        const dmg = strike(companion, enemy, Math.max(4, baseBurst - enemy.def));
        CombatEngine.chargeUp(companion, enemy, logs);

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

        const sneak = rollToHit(companion, enemy);
        if (sneak) {
          if (sneak === 2) logs.push(logEntry('crit', `💥 ${companion.name} lands a critical hit!`, `💥 ${companion.name} โจมตีคริติคอล!`));
          const dmg = strike(companion, enemy, DiceEngine.rollDie(6) + (sneak === 2 ? DiceEngine.rollDie(6) + 2 : 0) + companion.atk + (own.damage || 0) - enemy.def);
          CombatEngine.chargeUp(companion, enemy, logs);
          if (enemy.hp > 0 && failsSave(companion, enemy)) {
            StatusEffectEngine.addStatusEffect(enemy, { type: 'poison', duration: 3, power: 3 });
            StatusEffectEngine.addStatusEffect(enemy, { type: 'slowed', duration: 2, power: 0 });
          }

          logs.push({
            id: Math.random().toString(),
            type: 'companion',
            textEn: `🗡️ [🗡️ ASSASSIN SNEAK] ${companion.name} sinks an envenomed blade into ${enemy.nameEn} for ${dmg} damage!`,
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
    const synergyAtkBonus = combatMods.statBonus + (hasTankDpsSynergy ? 2 : 0) + (hasSupportDpsSynergy ? 1 : 0);

    const hit = rollToHit(companion, enemy, synergyAtkBonus);
    if (hit) {
      soundManager.playAttack();
      const power = powerOf(companion);
      let dmg = Math.max(2, DiceEngine.rollDie(weaponDie(companion)) + companion.atk + damageStatusBonus(companion) + (power.damage || 0) - enemy.def);
      if (hit === 2) {
        dmg += DiceEngine.rollDie(weaponDie(companion)) + 2;
        soundManager.playCriticalHit();
        logs.push(logEntry('crit', `💥 ${companion.name} lands a critical hit!`, `💥 ${companion.name} โจมตีคริติคอล!`));
      }
      dmg = Math.floor(dmg * (1 + ((power.weaponPct || 0) + CombatEngine.againstTarget(companion, enemy) + (isFierce ? 15 : 0)) / 100));

      const hasAffliction = (enemy.statusEffects || []).length > 0 || enemy.isBroken;
      if (hasControlDpsSynergy && hasAffliction) {
        dmg = Math.floor(dmg * 1.2); // +20% Shatterstrike damage
      }

      dmg = strike(companion, enemy, dmg);
      dmg += CombatEngine.weaponHit(companion, enemy, dmg, logs);
      CombatEngine.applyBreakDamage(enemy, 3, logs);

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
