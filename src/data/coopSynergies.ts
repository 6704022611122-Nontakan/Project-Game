/**
 * Chronicles of Aetheria - Cooperative Party Synergy Combos
 * High-impact cooperative techniques executable when 2 player classes align.
 */

import { ExpandedClassId } from '../types/game';
import { CoopSynergyCombo } from '../types/multiplayer';

export const COOP_SYNERGY_CATALOG: Omit<CoopSynergyCombo, 'participants' | 'isAvailable'>[] = [
  {
    id: 'coop_arcane_smash',
    nameEn: 'Arcane Cleave (Arcane Smash)',
    nameTh: 'ดาบผ่ามิติเวทสังหาร (Arcane Smash)',
    requiredClasses: ['fighter', 'wizard'],
    descriptionEn: 'The Wizard infuses raw crystalline mana into the Fighter\'s greatblade. Cleaves through enemy defenses for 2.2x damage and inflicts Burning!',
    descriptionTh: 'จอมเวทถ่ายทอดกระแสพลังเวทคริสตัลลงสู่ดาบของนักรบ ฟันกวาดทำลายการป้องกันของศัตรู สร้างความเสียหาย 2.2 เท่า และติดสถานะเผาไหม้!',
    apCost: 4,
    powerMultiplier: 2.2,
    comboEffect: 'detonate',
    cooldownTurns: 3
  },
  {
    id: 'coop_predators_volley',
    nameEn: 'Predator\'s Deadly Volley',
    nameTh: 'ห่ากระสุนเงาล่าสังหาร (Predator\'s Volley)',
    requiredClasses: ['ranger', 'rogue'],
    descriptionEn: 'The Rogue distracts the target from behind while the Ranger looses three pinpoint arrows into vital nerve clusters. Guarantees Critical Hit!',
    descriptionTh: 'จอมโจรเบี่ยงเบนความสนใจจากด้านหลัง ขณะที่พรานป่ายิงลูกศรแม่นยำเข้าสู่จุดตายสามดอกซ้อน การันตีติดคริติคอลอย่างแน่นอน!',
    apCost: 4,
    powerMultiplier: 2.0,
    comboEffect: 'ambush_barrage',
    cooldownTurns: 3
  },
  {
    id: 'coop_holy_convergence',
    nameEn: 'Holy Convergence (Aegis of Radiance)',
    nameTh: 'เทวาประสานรังสีธรรม (Holy Convergence)',
    requiredClasses: ['cleric', 'paladin'],
    descriptionEn: 'Channels celestial grace: restores 30 HP to all allies and cleanses all lingering poisons, burns, and curses with blinding light.',
    descriptionTh: 'รวบรวมพรแห่งสวรรค์: ฟื้นฟู 30 HP ให้แก่เพื่อนร่วมปาร์ตี้ทุกคน พร้อมทั้งขจัดพิษ คำสาป และไฟมอดไหม้ให้หมดสิ้น!',
    apCost: 5,
    powerMultiplier: 1.8,
    comboEffect: 'holy_sanctuary',
    cooldownTurns: 3
  },
  {
    id: 'coop_elemental_resonance',
    nameEn: 'Elemental Resonance (Dual Nova)',
    nameTh: 'คลื่นสะท้อนธาตุคู่ (Elemental Resonance)',
    requiredClasses: ['wizard', 'wizard'],
    descriptionEn: 'Two mages synchronize their somatic chants to unleash a dual-element vortex of frost and thunder across the entire enemy line.',
    descriptionTh: 'จอมเวทสองท่านร่ายเวทมนตร์สอดประสานกัน ก่อกำเนิดพายุหมุนน้ำแข็งสายฟ้ากวาดล้างศัตรูทุกตัวในสนามรบ!',
    apCost: 6,
    powerMultiplier: 2.5,
    comboEffect: 'shatter',
    cooldownTurns: 3
  },
  {
    id: 'coop_titan_breaker',
    nameEn: 'Titan Sledge Breaker',
    nameTh: 'ค้อนทุบสะท้านพสุธา (Titan Breaker)',
    requiredClasses: ['barbarian', 'fighter'],
    descriptionEn: 'Both warriors unleash an earth-shattering simultaneous ground slam, stunning all enemies for 1 turn and reducing their armor by 4 AC.',
    descriptionTh: 'สองนักรบกระแทกอาวุธหนักลงสู่ผืนดินพร้อมกัน ทำให้ศัตรูทั้งหมดติดสตั๊นมึนงง 1 เทิร์น และเกราะลดลง 4 AC!',
    apCost: 4,
    powerMultiplier: 1.9,
    comboEffect: 'shatter',
    cooldownTurns: 3
  },
  {
    id: 'coop_shadow_sanctuary',
    nameEn: 'Shadow Sanctuary Veil',
    nameTh: 'ม่านหมอกเงามืดพิทักษ์ (Shadow Sanctuary)',
    requiredClasses: ['rogue', 'cleric'],
    descriptionEn: 'Weaves smoke and sacred blessing, granting the whole party Invisibility / Evasion (+4 AC) for 2 rounds.',
    descriptionTh: 'ถักทอม่านควันและมนตราศักดิ์สิทธิ์ มอบสถานะล่องหนหลบหลีก (+4 AC) ให้แก่สมาชิกปาร์ตี้ทุกคนเป็นเวลา 2 รอบ!',
    apCost: 3,
    powerMultiplier: 1.2,
    comboEffect: 'holy_sanctuary',
    cooldownTurns: 3
  }
];

export function findAvailableCoopCombos(
  partyClasses: ExpandedClassId[],
  partyPlayerIds: string[],
  activeCooldowns: Record<string, number> = {}
): CoopSynergyCombo[] {
  const combos: CoopSynergyCombo[] = [];

  COOP_SYNERGY_CATALOG.forEach(catalogItem => {
    const [c1, c2] = catalogItem.requiredClasses;
    // Find player 1 matching c1 and player 2 matching c2
    const idx1 = partyClasses.indexOf(c1);
    if (idx1 !== -1) {
      // Find second player matching c2
      const idx2 = partyClasses.findIndex((c, i) => c === c2 && i !== idx1);
      if (idx2 !== -1) {
        const cd = activeCooldowns[catalogItem.id] || 0;
        combos.push({
          ...catalogItem,
          cooldownTurns: catalogItem.cooldownTurns ?? 3,
          currentCooldown: cd,
          participants: [partyPlayerIds[idx1] || 'p1', partyPlayerIds[idx2] || 'p2'],
          isAvailable: cd <= 0
        });
      }
    }
  });

  return combos;
}

export function canExecuteCoopCombo(
  comboId: string,
  activeCooldowns: Record<string, number> = {},
  playerMp: number = 999
): { allowed: boolean; reasonEn?: string; reasonTh?: string; combo?: Omit<CoopSynergyCombo, 'participants' | 'isAvailable'> } {
  const catalogItem = COOP_SYNERGY_CATALOG.find(c => c.id === comboId);
  if (!catalogItem) {
    return {
      allowed: false,
      reasonEn: `Unknown co-op combo: ${comboId}`,
      reasonTh: `ไม่พบคอมโบ Co-op: ${comboId}`
    };
  }

  const currentCd = activeCooldowns[comboId] || 0;
  if (currentCd > 0) {
    return {
      allowed: false,
      reasonEn: `${catalogItem.nameEn} is on cooldown (${currentCd} round${currentCd > 1 ? 's' : ''} remaining).`,
      reasonTh: `${catalogItem.nameTh} กำลังติดคูลดาวน์ (เหลือ ${currentCd} เทิร์น)`,
      combo: catalogItem
    };
  }

  if (playerMp < catalogItem.apCost) {
    return {
      allowed: false,
      reasonEn: `Insufficient MP/AP for ${catalogItem.nameEn} (Requires ${catalogItem.apCost} MP, current: ${playerMp}).`,
      reasonTh: `MP ไม่เพียงพอสำหรับ ${catalogItem.nameTh} (ต้องการ ${catalogItem.apCost} MP, ปัจจุบันมี: ${playerMp})`,
      combo: catalogItem
    };
  }

  return { allowed: true, combo: catalogItem };
}

export function applyCoopCooldown(
  comboId: string,
  activeCooldowns: Record<string, number> = {}
): Record<string, number> {
  const catalogItem = COOP_SYNERGY_CATALOG.find(c => c.id === comboId);
  const cdTurns = catalogItem?.cooldownTurns ?? 3;
  return {
    ...activeCooldowns,
    [comboId]: cdTurns
  };
}

export function tickCoopCooldowns(
  activeCooldowns: Record<string, number> = {}
): Record<string, number> {
  const updated: Record<string, number> = {};
  for (const [id, turns] of Object.entries(activeCooldowns)) {
    if (turns > 1) {
      updated[id] = turns - 1;
    }
  }
  return updated;
}
