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
    comboEffect: 'detonate'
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
    comboEffect: 'ambush_barrage'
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
    comboEffect: 'holy_sanctuary'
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
    comboEffect: 'shatter'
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
    comboEffect: 'shatter'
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
    comboEffect: 'holy_sanctuary'
  }
];

export function findAvailableCoopCombos(partyClasses: ExpandedClassId[], partyPlayerIds: string[]): CoopSynergyCombo[] {
  const combos: CoopSynergyCombo[] = [];

  COOP_SYNERGY_CATALOG.forEach(catalogItem => {
    const [c1, c2] = catalogItem.requiredClasses;
    // Find player 1 matching c1 and player 2 matching c2
    const idx1 = partyClasses.indexOf(c1);
    if (idx1 !== -1) {
      // Find second player matching c2
      const idx2 = partyClasses.findIndex((c, i) => c === c2 && i !== idx1);
      if (idx2 !== -1) {
        combos.push({
          ...catalogItem,
          participants: [partyPlayerIds[idx1] || 'p1', partyPlayerIds[idx2] || 'p2'],
          isAvailable: true
        });
      }
    }
  });

  return combos;
}
