/**
 * Chronicles of Aetheria - Party Synergy System
 * Powerful combination abilities unlocked by specific party compositions
 */

import { SynergySkill, ExpandedClassId } from '../types/game';

export const PARTY_SYNERGIES: SynergySkill[] = [
  {
    id: 'arcane_strike',
    nameEn: 'Arcane Strike',
    nameTh: 'ดาบผสานเวทมนตร์ (Arcane Strike)',
    descEn: 'Fighter and Wizard combine martial momentum with raw elemental flames, detonating a 2.2x damage explosive shockwave!',
    descTh: 'นักรบและจอมเวทผสานเพลงดาบเข้ากับเปลวเพลิงเอเธอร์ ระเบิดคลื่นกระแทกสร้างความเสียหาย 2.2 เท่า!',
    classesRequired: ['fighter', 'wizard'],
    costMp: 5,
    icon: '🔥',
    power: 2.2,
    type: 'damage'
  },
  {
    id: 'coordinated_ambush',
    nameEn: 'Coordinated Ambush',
    nameTh: 'ลอบสังหารสอดประสาน (Coordinated Ambush)',
    descEn: 'Rogue and Ranger execute a synchronized pinpoint strike on vital organs, dealing 2.0x damage and bypassing 50% enemy armor.',
    descTh: 'จอมโจรและพรานป่าลอบเข้าจุดตายพร้อมกัน สร้างความเสียหาย 2.0 เท่า และเจาะทะลุเกราะศัตรู 50%',
    classesRequired: ['rogue', 'ranger'],
    costMp: 4,
    icon: '🏹',
    power: 2.0,
    type: 'damage'
  },
  {
    id: 'divine_bastion',
    nameEn: 'Divine Bastion',
    nameTh: 'ป้อมปราการแห่งทวยเทพ (Divine Bastion)',
    descEn: 'Cleric and Paladin channel twin pillars of celestial sunlight, granting all party members +4 AC and 20 Temporary HP!',
    descTh: 'นักบวชและอัศวินศักดิ์สิทธิ์อัญเชิญเสาแสงแห่งสวรรค์ เพิ่มเกราะ +4 AC และมอบเกราะพลังชีวิต 20 HP ให้ทุกคนในปาร์ตี้!',
    classesRequired: ['cleric', 'paladin'],
    costMp: 6,
    icon: '✨',
    power: 20,
    type: 'buff'
  },
  {
    id: 'primal_whirlwind',
    nameEn: 'Primal Cataclysm',
    nameTh: 'หายนะแห่งคนเถื่อน (Primal Cataclysm)',
    descEn: 'Barbarian and Fighter unleash an unyielding tandem cleave, staggering the foe and guaranteeing a critical roll.',
    descTh: 'คนเถื่อนและนักรบกระหน่ำจามขวานและดาบพร้อมกัน ทำให้ศัตรูชะงักงันและการันตี Critical Hit',
    classesRequired: ['barbarian', 'fighter'],
    costMp: 4,
    icon: '🌪️',
    power: 2.4,
    type: 'damage'
  }
];

export function getAvailableSynergies(activeClasses: ExpandedClassId[]): SynergySkill[] {
  return PARTY_SYNERGIES.filter(syn => {
    return syn.classesRequired.every(req => activeClasses.includes(req));
  });
}
