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
    descEn: 'Fighter and Wizard combine martial momentum with raw elemental flames, detonating a 1.85x damage explosive shockwave!',
    descTh: 'นักรบและจอมเวทผสานเพลงดาบเข้ากับเปลวเพลิงเอเธอร์ ระเบิดคลื่นกระแทกสร้างความเสียหาย 1.85 เท่า!',
    classesRequired: ['fighter', 'wizard'],
    costMp: 4,
    icon: '🔥',
    power: 1.85,
    type: 'damage'
  },
  {
    id: 'blade_and_shadow',
    nameEn: 'Blade & Shadow',
    nameTh: 'ดาบประกบเงาลอบสังหาร (Blade & Shadow)',
    descEn: 'Fighter draws enemy guard while Rogue slips behind the foe, dealing 1.8x damage and inflicting Bleeding.',
    descTh: 'นักรบดึงความสนใจข้างหน้าเปิดช่องให้จอมโจรแทงจุดตายข้างหลัง ทำดาเมจ 1.8 เท่าและทำให้เลือดไหล',
    classesRequired: ['fighter', 'rogue'],
    costMp: 4,
    icon: '🗡️',
    power: 1.8,
    type: 'damage'
  },
  {
    id: 'coordinated_ambush',
    nameEn: 'Coordinated Ambush',
    nameTh: 'ลอบสังหารสอดประสาน (Coordinated Ambush)',
    descEn: 'Rogue and Ranger execute a synchronized pinpoint strike on vital organs, dealing 1.75x damage and bypassing 35% enemy armor.',
    descTh: 'จอมโจรและพรานป่าลอบเข้าจุดตายพร้อมกัน สร้างความเสียหาย 1.75 เท่า และเจาะทะลุเกราะศัตรู 35%',
    classesRequired: ['rogue', 'ranger'],
    costMp: 4,
    icon: '🏹',
    power: 1.75,
    type: 'damage'
  },
  {
    id: 'frost_volley',
    nameEn: 'Frost-Tipped Volley',
    nameTh: 'ห่าฝนเกล็ดน้ำแข็ง (Frost Volley)',
    descEn: 'Wizard enchants the Ranger\'s arrows with glacial frost, dealing 1.7x damage and reducing enemy turn speed.',
    descTh: 'จอมเวทเคลือบหัวศรของพรานป่าด้วยมนตร์เยือกแข็ง สร้างความเสียหาย 1.7 เท่า และชะลอความเร็วศัตรู',
    classesRequired: ['wizard', 'ranger'],
    costMp: 4,
    icon: '❄️',
    power: 1.7,
    type: 'damage'
  },
  {
    id: 'vanguard_crossfire',
    nameEn: 'Vanguard Crossfire',
    nameTh: 'ค่ายกลหน้ากระดานยิงประกบ (Vanguard Crossfire)',
    descEn: 'Fighter locks the enemy in close quarters while Ranger unleashes a heavy armor-piercing shot for 1.7x damage.',
    descTh: 'นักรบตรึงศัตรูให้อยู่กับที่เพื่อให้พรานป่ายิงศรเจาะเกราะทะลวงร่าง ทำความเสียหาย 1.7 เท่า',
    classesRequired: ['fighter', 'ranger'],
    costMp: 4,
    icon: '🎯',
    power: 1.7,
    type: 'damage'
  },
  {
    id: 'arcane_backstab',
    nameEn: 'Arcane Distraction',
    nameTh: 'เงาลวงตาผสานพิษ (Arcane Distraction)',
    descEn: 'Wizard blinds the foe with an illusory flash while Rogue plants a venomous blade, dealing 1.75x damage.',
    descTh: 'จอมเวทร่ายแสงลวงตาให้ศัตรูตาพร่า ขณะที่จอมโจรฉวยโอกาสจ้วงมีดพิษ ทำความเสียหาย 1.75 เท่า',
    classesRequired: ['wizard', 'rogue'],
    costMp: 4,
    icon: '🔮',
    power: 1.75,
    type: 'damage'
  },
  {
    id: 'divine_bastion',
    nameEn: 'Divine Bastion',
    nameTh: 'ป้อมปราการแห่งทวยเทพ (Divine Bastion)',
    descEn: 'Cleric and Paladin channel twin pillars of celestial sunlight, granting all party members +3 AC and 16 Temporary HP!',
    descTh: 'นักบวชและอัศวินศักดิ์สิทธิ์อัญเชิญเสาแสงแห่งสวรรค์ เพิ่มเกราะ +3 AC และมอบเกราะพลังชีวิต 16 HP ให้ทุกคนในปาร์ตี้!',
    classesRequired: ['cleric', 'paladin'],
    costMp: 5,
    icon: '✨',
    power: 16,
    type: 'buff'
  },
  {
    id: 'primal_whirlwind',
    nameEn: 'Primal Cataclysm',
    nameTh: 'หายนะแห่งคนเถื่อน (Primal Cataclysm)',
    descEn: 'Barbarian and Fighter unleash an unyielding tandem cleave, dealing 1.95x damage and staggering the foe.',
    descTh: 'คนเถื่อนและนักรบกระหน่ำจามขวานและดาบพร้อมกัน สร้างความเสียหาย 1.95 เท่า และทำให้ศัตรูชะงักงัน',
    classesRequired: ['barbarian', 'fighter'],
    costMp: 4,
    icon: '🌪️',
    power: 1.95,
    type: 'damage'
  },
  {
    id: 'blessed_blade',
    nameEn: 'Blessed Vanguard Strike',
    nameTh: 'คมดาบประสาทพร (Blessed Vanguard Strike)',
    descEn: 'Fighter and Cleric combine consecrated steel with prayer, dealing 1.7x radiant damage and healing the party for 12 HP.',
    descTh: 'นักรบและนักบวชผสานเพลงดาบเข้ากับบทสวดศักดิ์สิทธิ์ ทำความเสียหายรังสีแสง 1.7 เท่า พร้อมฟื้นฟู 12 HP ให้ทั้งปาร์ตี้',
    classesRequired: ['fighter', 'cleric'],
    costMp: 4,
    icon: '⚔️',
    power: 1.7,
    type: 'damage'
  },
  {
    id: 'radiant_storm',
    nameEn: 'Radiant Firestorm',
    nameTh: 'พายุเพลิงแสงศักดิ์สิทธิ์ (Radiant Firestorm)',
    descEn: 'Paladin and Wizard invoke celestial fire, incinerating the target for 1.85x holy damage and scorching enemy defense.',
    descTh: 'อัศวินศักดิ์สิทธิ์และจอมเวทผสานเปลวเพลิงกับแสงสวรรค์ ทำลายล้างศัตรู 1.85 เท่าและลดการป้องกันของศัตรู',
    classesRequired: ['paladin', 'wizard'],
    costMp: 5,
    icon: '☀️',
    power: 1.85,
    type: 'damage'
  }
];

export function getAvailableSynergies(activeClasses: ExpandedClassId[]): SynergySkill[] {
  return PARTY_SYNERGIES.filter(syn => {
    return syn.classesRequired.every(req => activeClasses.includes(req));
  });
}
