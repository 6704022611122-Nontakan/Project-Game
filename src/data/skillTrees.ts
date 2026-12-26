/**
 * Chronicles of Aetheria - RPG Skill Tree Database
 * Multi-branched progression trees for every class with prerequisites,
 * skill point costs, upgrade ranks, and AOE / multi-target abilities.
 */

import { BONUS_SKILLS, EXTRA_NODES, EXTRA_STARTERS } from './skillTreesExtra';
import { ExpandedClassId, Skill, ElementalType, StatusEffectType } from '../types/game';

export interface SkillTreeNode extends Skill {
  /** Always on: never appears among battle skills. */
  passive?: boolean;
  branch: string;
  tier: number; // 1, 2, 3
  prerequisiteSkillId?: string;
  skillPointCost: number;
  maxRank: number;
  currentRank?: number;
  damageMultiplierPerRank?: number;
  healPerRank?: number;
}

const BASE_TREES: Record<ExpandedClassId, SkillTreeNode[]> = {
  fighter: [
    // Branch 1: Weapon Mastery
    {
      id: 'fighter_heavy_strike',
      nameKey: 'skill_heavy_strike',
      nameFallbackEn: 'Heavy Strike',
      nameFallbackTh: 'ฟาดฟันหนักหน่วง (Heavy Strike)',
      descKey: 'desc_heavy_strike',
      descFallbackEn: 'Channel martial strength into a punishing blow dealing 1.6x damage.',
      descFallbackTh: 'รวบรวมพละกำลังฟาดฟันศัตรูอย่างรุนแรง สร้างความเสียหาย 1.6 เท่า',
      mpCost: 2,
      icon: '⚔️',
      targetType: 'single_enemy',
      baseDamageMultiplier: 1.6,
      requiredLevel: 1,
      classRequirement: 'fighter',
      branch: 'Weapon Mastery',
      tier: 1,
      skillPointCost: 1,
      maxRank: 3,
      damageMultiplierPerRank: 0.25
    },
    {
      id: 'fighter_crushing_blow',
      nameKey: 'skill_crushing_blow',
      nameFallbackEn: 'Crushing Blow',
      nameFallbackTh: 'ทุบทะลวงเกราะ (Crushing Blow)',
      descKey: 'desc_crushing_blow',
      descFallbackEn: 'A crushing downward hammer/blade strike dealing 2.2x damage and reducing target AC.',
      descFallbackTh: 'กระหน่ำโจมตีลงมาจากเบื้องบน สร้างความเสียหาย 2.2 เท่า และลดเกราะศัตรู',
      mpCost: 4,
      icon: '🔨',
      targetType: 'single_enemy',
      baseDamageMultiplier: 2.2,
      requiredLevel: 4,
      prerequisiteSkillId: 'fighter_heavy_strike',
      classRequirement: 'fighter',
      branch: 'Weapon Mastery',
      tier: 2,
      skillPointCost: 1,
      maxRank: 3,
      damageMultiplierPerRank: 0.3
    },
    // Branch 2: Shield Mastery
    {
      id: 'fighter_shield_bash',
      nameKey: 'skill_shield_bash',
      nameFallbackEn: 'Shield Bash',
      nameFallbackTh: 'กระแทกโล่สตัน (Shield Bash)',
      descKey: 'desc_shield_bash',
      descFallbackEn: 'Slam enemy with your heavy iron shield for 1.4x ATK and apply Stun (85% chance).',
      descFallbackTh: 'กระแทกโล่เหล็กเข้าใบหน้าศัตรู สร้างดาเมจ 1.4 เท่า และมีโอกาส 85% ทำให้สตัน',
      mpCost: 3,
      icon: '🛡️',
      targetType: 'single_enemy',
      baseDamageMultiplier: 1.4,
      inflictsStatus: 'stunned',
      statusDuration: 1,
      statusChance: 0.85,
      requiredLevel: 1,
      classRequirement: 'fighter',
      branch: 'Shield Mastery',
      tier: 1,
      skillPointCost: 1,
      maxRank: 3
    },
    {
      id: 'fighter_shield_wall',
      nameKey: 'skill_shield_wall',
      nameFallbackEn: 'Shield Wall',
      nameFallbackTh: 'กำแพงโล่เหล็กกล้า (Shield Wall)',
      descKey: 'desc_shield_wall',
      descFallbackEn: 'Assume an impenetrable stance, boosting AC by +5 and granting Guard to entire party.',
      descFallbackTh: 'ตั้งกำแพงโล่เหล็กกล้า เพิ่มค่า AC +5 และมอบการป้องกันลดดาเมจให้ทั้งปาร์ตี้',
      mpCost: 4,
      icon: '🏰',
      targetType: 'self',
      requiredLevel: 3,
      prerequisiteSkillId: 'fighter_shield_bash',
      classRequirement: 'fighter',
      branch: 'Shield Mastery',
      tier: 2,
      skillPointCost: 1,
      maxRank: 3
    },
    // Branch 3: Bladework (AOE)
    {
      id: 'fighter_whirlwind',
      nameKey: 'skill_whirlwind',
      nameFallbackEn: 'Whirlwind',
      nameFallbackTh: 'หมุนดาบวายุ (Whirlwind AOE)',
      descKey: 'desc_whirlwind',
      descFallbackEn: 'Spin in a lethal circle, slicing ALL enemies for 1.3x ATK.',
      descFallbackTh: 'หมุนตัวฟาดดาบรอบทิศทาง โจมตีศัตรูทุกตัวในสนามรบด้วยความเสียหาย 1.3 เท่า',
      mpCost: 4,
      icon: '🌪️',
      targetType: 'all_enemies',
      baseDamageMultiplier: 1.3,
      requiredLevel: 2,
      classRequirement: 'fighter',
      branch: 'Bladework',
      tier: 1,
      skillPointCost: 1,
      maxRank: 3,
      damageMultiplierPerRank: 0.2
    },
    {
      id: 'fighter_bladestorm',
      nameKey: 'skill_bladestorm',
      nameFallbackEn: 'Bladestorm',
      nameFallbackTh: 'พายุคมดาบสั่งหาร (Bladestorm AOE)',
      descKey: 'desc_bladestorm',
      descFallbackEn: 'Unleash an unrelenting tempest of steel hitting ALL enemies for 2.0x ATK and inflicting Bleed.',
      descFallbackTh: 'ระเบิดพายุคมดาบสังหาร ฟาดฟันศัตรูทุกตัว 2.0 เท่า พร้อมสถานะเลือดไหล (Bleeding)',
      mpCost: 6,
      icon: '⚔️',
      targetType: 'all_enemies',
      baseDamageMultiplier: 2.0,
      inflictsStatus: 'bleeding',
      statusDuration: 3,
      statusChance: 0.85,
      requiredLevel: 5,
      prerequisiteSkillId: 'fighter_whirlwind',
      classRequirement: 'fighter',
      branch: 'Bladework',
      tier: 2,
      skillPointCost: 2,
      maxRank: 3,
      damageMultiplierPerRank: 0.3
    }
  ],

  wizard: [
    // Branch 1: Fire
    {
      id: 'wizard_fire_bolt',
      nameKey: 'skill_fire_bolt',
      nameFallbackEn: 'Fire Bolt',
      nameFallbackTh: 'ศรเพลิง (Fire Bolt)',
      descKey: 'desc_fire_bolt',
      descFallbackEn: 'Hurl a mote of magical fire dealing 1.8x fire damage with 30% Burn chance.',
      descFallbackTh: 'ยิงลูกศรเพลิงเวทมนตร์ สร้างความเสียหายธาตุไฟ 1.8 เท่า และมีโอกาสติดไฟ 30%',
      mpCost: 2,
      icon: '🔥',
      targetType: 'single_enemy',
      element: 'fire',
      baseDamageMultiplier: 1.8,
      inflictsStatus: 'burning',
      statusDuration: 2,
      statusChance: 0.3,
      requiredLevel: 1,
      classRequirement: 'wizard',
      branch: 'Pyromancy',
      tier: 1,
      skillPointCost: 1,
      maxRank: 3,
      damageMultiplierPerRank: 0.3
    },
    {
      id: 'wizard_fire_burst',
      nameKey: 'skill_fire_burst',
      nameFallbackEn: 'Fire Burst',
      nameFallbackTh: 'ระเบิดเพลิง (Fire Burst AOE)',
      descKey: 'desc_fire_burst',
      descFallbackEn: 'Detonate a sphere of flame hitting ALL enemies for 1.5x damage with 60% Burn.',
      descFallbackTh: 'จุดชนวนระเบิดเพลิงกวาดล้างศัตรูทุกตัว 1.5 เท่า และโอกาสติดไฟ 60%',
      mpCost: 4,
      icon: '💥',
      targetType: 'all_enemies',
      element: 'fire',
      baseDamageMultiplier: 1.5,
      inflictsStatus: 'burning',
      statusDuration: 3,
      statusChance: 0.6,
      requiredLevel: 3,
      prerequisiteSkillId: 'wizard_fire_bolt',
      classRequirement: 'wizard',
      branch: 'Pyromancy',
      tier: 2,
      skillPointCost: 1,
      maxRank: 3,
      damageMultiplierPerRank: 0.25
    },
    {
      id: 'wizard_inferno',
      nameKey: 'skill_inferno',
      nameFallbackEn: 'Inferno',
      nameFallbackTh: 'เพลิงนรกผลาญภพ (Inferno AOE)',
      descKey: 'desc_inferno',
      descFallbackEn: 'Engulf the entire battlefield in ancient hellfire, dealing 2.4x damage to ALL enemies.',
      descFallbackTh: 'เผาผลาญทั้งสมรภูมิด้วยเพลิงนรกบรรพกาล สร้างความเสียหาย 2.4 เท่าแก่ศัตรูทั้งหมด',
      mpCost: 7,
      icon: '🌋',
      targetType: 'all_enemies',
      element: 'fire',
      baseDamageMultiplier: 2.4,
      inflictsStatus: 'burning',
      statusDuration: 4,
      statusChance: 0.95,
      requiredLevel: 5,
      prerequisiteSkillId: 'wizard_fire_burst',
      classRequirement: 'wizard',
      branch: 'Pyromancy',
      tier: 3,
      skillPointCost: 2,
      maxRank: 3,
      damageMultiplierPerRank: 0.35
    },
    // Branch 2: Frost
    {
      id: 'wizard_ice_lance',
      nameKey: 'skill_ice_lance',
      nameFallbackEn: 'Ice Lance',
      nameFallbackTh: 'หอกน้ำแข็ง (Ice Lance)',
      descKey: 'desc_ice_lance',
      descFallbackEn: 'Conjure a piercing spike of cold dealing 1.7x ice damage and inflicting Slowed.',
      descFallbackTh: 'เสกหอกน้ำแข็งแหลมคมแทงทะลวง สร้างความเสียหาย 1.7 เท่า และทำให้เป้าหมายเชื่องช้า (Slowed)',
      mpCost: 2,
      icon: '❄️',
      targetType: 'single_enemy',
      element: 'ice',
      baseDamageMultiplier: 1.7,
      inflictsStatus: 'slowed',
      statusDuration: 2,
      statusChance: 0.8,
      requiredLevel: 1,
      classRequirement: 'wizard',
      branch: 'Cryomancy',
      tier: 1,
      skillPointCost: 1,
      maxRank: 3
    },
    {
      id: 'wizard_frost_nova',
      nameKey: 'skill_frost_nova',
      nameFallbackEn: 'Frost Nova',
      nameFallbackTh: 'คลื่นเยือกแข็งระเบิด (Frost Nova AOE)',
      descKey: 'desc_frost_nova',
      descFallbackEn: 'Unleash an explosion of sub-zero ice striking ALL enemies for 1.4x and slowing them.',
      descFallbackTh: 'ระเบิดคลื่นน้ำแข็งกวาดใส่ศัตรูทุกตัว สร้างความเสียหาย 1.4 เท่า และทำให้ติดสโลว์',
      mpCost: 4,
      icon: '🧊',
      targetType: 'all_enemies',
      element: 'ice',
      baseDamageMultiplier: 1.4,
      inflictsStatus: 'slowed',
      statusDuration: 3,
      statusChance: 0.85,
      requiredLevel: 3,
      prerequisiteSkillId: 'wizard_ice_lance',
      classRequirement: 'wizard',
      branch: 'Cryomancy',
      tier: 2,
      skillPointCost: 1,
      maxRank: 3
    },
    {
      id: 'wizard_blizzard',
      nameKey: 'skill_blizzard',
      nameFallbackEn: 'Blizzard',
      nameFallbackTh: 'พายุหิมะน้ำแข็งนิรันดร์ (Blizzard AOE)',
      descKey: 'desc_blizzard',
      descFallbackEn: 'Summon a catastrophic ice blizzard freezing ALL enemies in deep permafrost.',
      descFallbackTh: 'อัญเชิญพายุหิมะถล่มศัตรูทุกตัว สร้างดาเมจ 2.2 เท่า และมีโอกาสแช่แข็งสมบูรณ์ (Frozen)',
      mpCost: 7,
      icon: '🌨️',
      targetType: 'all_enemies',
      element: 'ice',
      baseDamageMultiplier: 2.2,
      inflictsStatus: 'frozen',
      statusDuration: 1,
      statusChance: 0.75,
      requiredLevel: 5,
      prerequisiteSkillId: 'wizard_frost_nova',
      classRequirement: 'wizard',
      branch: 'Cryomancy',
      tier: 3,
      skillPointCost: 2,
      maxRank: 3
    }
  ],

  rogue: [
    // Branch 1: Stealth & Assassination
    {
      id: 'rogue_sneak_attack',
      nameKey: 'skill_sneak_attack',
      nameFallbackEn: 'Sneak Attack',
      nameFallbackTh: 'ลอบแทงจุดตาย (Sneak Attack)',
      descKey: 'desc_sneak_attack',
      descFallbackEn: 'Strike from the shadows for 2.0x critical damage.',
      descFallbackTh: 'ลอบโจมตีจากเงามืดใส่จุดตาย สร้างความเสียหายคริติคอล 2.0 เท่า',
      mpCost: 2,
      icon: '🗡️',
      targetType: 'single_enemy',
      baseDamageMultiplier: 2.0,
      requiredLevel: 1,
      classRequirement: 'rogue',
      branch: 'Assassination',
      tier: 1,
      skillPointCost: 1,
      maxRank: 3,
      damageMultiplierPerRank: 0.3
    },
    {
      id: 'rogue_assassinate',
      nameKey: 'skill_assassinate',
      nameFallbackEn: 'Assassinate',
      nameFallbackTh: 'ปิดชีพสังหาร (Assassinate)',
      descKey: 'desc_assassinate',
      descFallbackEn: 'A lethal execution dealing 3.2x damage with guaranteed critical strike.',
      descFallbackTh: 'เพลงดาบสังหารทะลวงขั้วหัวใจ สร้างความเสียหายรุนแรง 3.2 เท่าการันตีคริติคอล',
      mpCost: 5,
      icon: '💀',
      targetType: 'single_enemy',
      baseDamageMultiplier: 3.2,
      requiredLevel: 4,
      prerequisiteSkillId: 'rogue_sneak_attack',
      classRequirement: 'rogue',
      branch: 'Assassination',
      tier: 2,
      skillPointCost: 2,
      maxRank: 3
    },
    // Branch 2: Poison
    {
      id: 'rogue_poison_strike',
      nameKey: 'skill_poison_strike',
      nameFallbackEn: 'Poison Weapon',
      nameFallbackTh: 'เคลือบพิษสังหาร (Poison Weapon)',
      descKey: 'desc_poison_strike',
      descFallbackEn: 'Coat your blade in venom, dealing 1.5x damage and inflicting Poisoned for 3 turns.',
      descFallbackTh: 'เคลือบใบมีดด้วยพิษร้าย แทงสร้างดาเมจ 1.5 เท่า และศัตรูติดพิษ 3 เทิร์น',
      mpCost: 2,
      icon: '🧪',
      targetType: 'single_enemy',
      baseDamageMultiplier: 1.5,
      inflictsStatus: 'poison',
      statusDuration: 3,
      statusChance: 0.9,
      requiredLevel: 1,
      classRequirement: 'rogue',
      branch: 'Venomcraft',
      tier: 1,
      skillPointCost: 1,
      maxRank: 3
    },
    {
      id: 'rogue_poison_cloud',
      nameKey: 'skill_poison_cloud',
      nameFallbackEn: 'Poison Cloud',
      nameFallbackTh: 'หมอกพิษมรณะ (Poison Cloud AOE)',
      descKey: 'desc_poison_cloud',
      descFallbackEn: 'Shatter a toxic flask covering ALL enemies in deadly poisonous gas.',
      descFallbackTh: 'ปาขวดสารพิษแตกกระจาย ปกคลุมศัตรูทุกตัวด้วยไอพิษมรณะ (Poisoned AOE)',
      mpCost: 4,
      icon: '☣️',
      targetType: 'all_enemies',
      baseDamageMultiplier: 1.4,
      inflictsStatus: 'poison',
      statusDuration: 4,
      statusChance: 0.95,
      requiredLevel: 4,
      prerequisiteSkillId: 'rogue_poison_strike',
      classRequirement: 'rogue',
      branch: 'Venomcraft',
      tier: 2,
      skillPointCost: 1,
      maxRank: 3
    }
  ],

  ranger: [
    // Branch 1: Archery
    {
      id: 'ranger_precise_shot',
      nameKey: 'skill_precise_shot',
      nameFallbackEn: 'Precise Shot',
      nameFallbackTh: 'ยิงเล็งจุดตาย (Precise Shot)',
      descKey: 'desc_precise_shot',
      descFallbackEn: 'Carefully aim at weak spots, dealing 1.7x damage with high accuracy.',
      descFallbackTh: 'เล็งยิงจุดอ่อนอย่างประณีต สร้างความเสียหาย 1.7 เท่าและแม่นยำสูง',
      mpCost: 2,
      icon: '🏹',
      targetType: 'single_enemy',
      baseDamageMultiplier: 1.7,
      requiredLevel: 1,
      classRequirement: 'ranger',
      branch: 'Archery',
      tier: 1,
      skillPointCost: 1,
      maxRank: 3
    },
    {
      id: 'ranger_multi_shot',
      nameKey: 'skill_multi_shot',
      nameFallbackEn: 'Multi-Shot',
      nameFallbackTh: 'ยิงลูกศรแยกสาย (Multi-Shot)',
      descKey: 'desc_multi_shot',
      descFallbackEn: 'Nock multiple arrows simultaneously, striking primary target and adjacent foes for 1.4x.',
      descFallbackTh: 'ง้างยิงธนูหลายดอกพร้อมกัน โจมตีเป้าหมายและศัตรูรอบข้าง 1.4 เท่า',
      mpCost: 3,
      icon: '🎯',
      targetType: 'single_enemy',
      baseDamageMultiplier: 1.8,
      requiredLevel: 3,
      prerequisiteSkillId: 'ranger_precise_shot',
      classRequirement: 'ranger',
      branch: 'Archery',
      tier: 2,
      skillPointCost: 1,
      maxRank: 3
    },
    {
      id: 'ranger_rain_of_arrows',
      nameKey: 'skill_rain_of_arrows',
      nameFallbackEn: 'Rain of Arrows',
      nameFallbackTh: 'ห่าฝนลูกศร (Rain of Arrows AOE)',
      descKey: 'desc_rain_of_arrows',
      descFallbackEn: 'Blanket the battlefield in an arrow volley dealing 1.8x damage to ALL enemies.',
      descFallbackTh: 'ยิงห่าฝนลูกศรพุ่งตกลงมาปกคลุมสมรภูมิ สร้างความเสียหาย 1.8 เท่าแก่ศัตรูทุกตัว',
      mpCost: 5,
      icon: '🌧️',
      targetType: 'all_enemies',
      baseDamageMultiplier: 1.8,
      inflictsStatus: 'bleeding',
      statusDuration: 2,
      statusChance: 0.7,
      requiredLevel: 5,
      prerequisiteSkillId: 'ranger_multi_shot',
      classRequirement: 'ranger',
      branch: 'Archery',
      tier: 3,
      skillPointCost: 2,
      maxRank: 3
    }
  ],

  cleric: [
    // Branch 1: Holy Radiant
    {
      id: 'cleric_holy_light',
      nameKey: 'skill_holy_light',
      nameFallbackEn: 'Holy Light',
      nameFallbackTh: 'แสงศักดิ์สิทธิ์ (Holy Light)',
      descKey: 'desc_holy_light',
      descFallbackEn: 'Call down heavenly light dealing 1.6x radiant damage (double against undead).',
      descFallbackTh: 'อัญเชิญแสงศักดิ์สิทธิ์ลงมาเผาผลาญศัตรู 1.6 เท่า (รุนแรง 2 เท่าต่อผีดิบ)',
      mpCost: 2,
      icon: '✨',
      targetType: 'single_enemy',
      element: 'holy',
      baseDamageMultiplier: 1.6,
      requiredLevel: 1,
      classRequirement: 'cleric',
      branch: 'Radiance',
      tier: 1,
      skillPointCost: 1,
      maxRank: 3
    },
    {
      id: 'cleric_holy_nova',
      nameKey: 'skill_holy_nova',
      nameFallbackEn: 'Holy Nova',
      nameFallbackTh: 'ระเบิดรัศมีเทพ (Holy Nova AOE)',
      descKey: 'desc_holy_nova',
      descFallbackEn: 'Blast ALL enemies with divine radiance for 1.6x damage while healing player for 12 HP.',
      descFallbackTh: 'ระเบิดรัศมีเทพศักดิ์สิทธิ์ใส่ศัตรูทุกตัว 1.6 เท่า พร้อมฟื้นฟู HP 12 หน่วยให้ตนเอง',
      mpCost: 5,
      icon: '🌟',
      targetType: 'all_enemies',
      element: 'holy',
      baseDamageMultiplier: 1.6,
      healAmount: 12,
      requiredLevel: 4,
      prerequisiteSkillId: 'cleric_holy_light',
      classRequirement: 'cleric',
      branch: 'Radiance',
      tier: 2,
      skillPointCost: 2,
      maxRank: 3
    },
    // Branch 2: Restoration
    {
      id: 'cleric_mend',
      nameKey: 'skill_mend',
      nameFallbackEn: 'Mend Wounds',
      nameFallbackTh: 'เยียวยาบาดแผล (Mend Wounds)',
      descKey: 'desc_mend',
      descFallbackEn: 'Heal an ally or self for 20 HP and cure Bleeding.',
      descFallbackTh: 'ฟื้นฟูพลังชีวิต 20 HP ให้ตนเองหรือเพื่อนร่วมทีม และรักษาอาการเลือดไหล',
      mpCost: 3,
      icon: '💖',
      targetType: 'self',
      healAmount: 20,
      requiredLevel: 1,
      classRequirement: 'cleric',
      branch: 'Restoration',
      tier: 1,
      skillPointCost: 1,
      maxRank: 3
    },
    {
      id: 'cleric_mass_heal',
      nameKey: 'skill_mass_heal',
      nameFallbackEn: 'Mass Heal',
      nameFallbackTh: 'มหาเยียวยาทั่วปาร์ตี้ (Mass Heal)',
      descKey: 'desc_mass_heal',
      descFallbackEn: 'Bathe entire party in restorative grace, healing ALL party members for 22 HP.',
      descFallbackTh: 'แผ่พลังเยียวยาขั้นสูง ฟื้นฟูพลังชีวิตให้สมาชิกทุกคนในปาร์ตี้ 22 HP',
      mpCost: 6,
      icon: '🕊️',
      targetType: 'all_allies',
      healAmount: 22,
      requiredLevel: 4,
      prerequisiteSkillId: 'cleric_mend',
      classRequirement: 'cleric',
      branch: 'Restoration',
      tier: 2,
      skillPointCost: 2,
      maxRank: 3
    }
  ],

  paladin: [
    {
      id: 'paladin_divine_smite',
      nameKey: 'skill_divine_smite',
      nameFallbackEn: 'Divine Smite',
      nameFallbackTh: 'หัตถ์สวรรค์พิพากษา (Divine Smite)',
      descKey: 'desc_divine_smite',
      descFallbackEn: 'Infuse your weapon with holy wrath, dealing 2.0x holy damage.',
      descFallbackTh: 'รวมพลังศรัทธาลงบนคมดาบ ฟาดฟันความเสียหายศักดิ์สิทธิ์ 2.0 เท่า',
      mpCost: 3,
      icon: '⚡',
      targetType: 'single_enemy',
      element: 'holy',
      baseDamageMultiplier: 2.0,
      requiredLevel: 1,
      classRequirement: 'paladin',
      branch: 'Holy Retribution',
      tier: 1,
      skillPointCost: 1,
      maxRank: 3
    },
    {
      id: 'paladin_radiant_cleave',
      nameKey: 'skill_radiant_cleave',
      nameFallbackEn: 'Radiant Cleave',
      nameFallbackTh: 'ตวัดดาบรัศมีทอง (Radiant Cleave AOE)',
      descKey: 'desc_radiant_cleave',
      descFallbackEn: 'Sweep your glowing blade striking ALL enemies for 1.6x radiant damage.',
      descFallbackTh: 'กวาดดาบเปล่งรัศมีทองคำ ฟาดใส่ศัตรูทุกตัวด้วยความเสียหายศักดิ์สิทธิ์ 1.6 เท่า',
      mpCost: 5,
      icon: '🗡️',
      targetType: 'all_enemies',
      element: 'holy',
      baseDamageMultiplier: 1.6,
      requiredLevel: 3,
      prerequisiteSkillId: 'paladin_divine_smite',
      classRequirement: 'paladin',
      branch: 'Holy Retribution',
      tier: 2,
      skillPointCost: 1,
      maxRank: 3
    }
  ],

  barbarian: [
    {
      id: 'barbarian_rage_strike',
      nameKey: 'skill_rage_strike',
      nameFallbackEn: 'Reckless Assault',
      nameFallbackTh: 'จู่โจมบ้าคลั่ง (Reckless Assault)',
      descKey: 'desc_rage_strike',
      descFallbackEn: 'Unleash wild fury for 2.2x heavy damage.',
      descFallbackTh: 'ปลดปล่อยโทสะคนเถื่อน ฟาดฟันความเสียหายหนักหน่วง 2.2 เท่า',
      mpCost: 2,
      icon: '🪓',
      targetType: 'single_enemy',
      baseDamageMultiplier: 2.2,
      requiredLevel: 1,
      classRequirement: 'barbarian',
      branch: 'Primal Fury',
      tier: 1,
      skillPointCost: 1,
      maxRank: 3
    },
    {
      id: 'barbarian_earthshaker',
      nameKey: 'skill_earthshaker',
      nameFallbackEn: 'Earthshaker',
      nameFallbackTh: 'ทุบพสุธาสั่นสะเทือน (Earthshaker AOE)',
      descKey: 'desc_earthshaker',
      descFallbackEn: 'Slam ground with colossal force, dealing 1.7x damage to ALL enemies with Stun.',
      descFallbackTh: 'กระหน่ำทุบพื้นดินอย่างรุนแรง เขย่าศัตรูทุกตัว 1.7 เท่า พร้อมโอกาสสตัน',
      mpCost: 5,
      icon: '💥',
      targetType: 'all_enemies',
      baseDamageMultiplier: 1.7,
      inflictsStatus: 'stunned',
      statusDuration: 1,
      statusChance: 0.65,
      requiredLevel: 4,
      prerequisiteSkillId: 'barbarian_rage_strike',
      classRequirement: 'barbarian',
      branch: 'Primal Fury',
      tier: 2,
      skillPointCost: 2,
      maxRank: 3
    }
  ],

  warlock: [
    {
      id: 'warlock_eldritch_blast',
      nameKey: 'skill_eldritch_blast',
      nameFallbackEn: 'Eldritch Blast',
      nameFallbackTh: 'ลำแสงมนตร์ดำ (Eldritch Blast)',
      descKey: 'desc_eldritch_blast',
      descFallbackEn: 'Shoot a beam of eerie dark force dealing 1.8x shadow damage.',
      descFallbackTh: 'ยิงลำแสงพลังงานมืดมนเข้าใส่ศัตรู สร้างความเสียหาย 1.8 เท่า',
      mpCost: 2,
      icon: '🔮',
      targetType: 'single_enemy',
      element: 'dark',
      baseDamageMultiplier: 1.8,
      requiredLevel: 1,
      classRequirement: 'warlock',
      branch: 'Eldritch Invocations',
      tier: 1,
      skillPointCost: 1,
      maxRank: 3
    },
    {
      id: 'warlock_dark_wave',
      nameKey: 'skill_dark_wave',
      nameFallbackEn: 'Dark Wave',
      nameFallbackTh: 'คลื่นทมิฬกลืนวิญญาณ (Dark Wave AOE)',
      descKey: 'desc_dark_wave',
      descFallbackEn: 'Unleash a wave of void energy washing over ALL enemies for 1.7x dark damage.',
      descFallbackTh: 'ปลดปล่อยระลอกคลื่นพลังงานความมืด ซัดกลืนศัตรูทุกตัว 1.7 เท่า',
      mpCost: 5,
      icon: '🌊',
      targetType: 'all_enemies',
      element: 'dark',
      baseDamageMultiplier: 1.7,
      requiredLevel: 3,
      prerequisiteSkillId: 'warlock_eldritch_blast',
      classRequirement: 'warlock',
      branch: 'Eldritch Invocations',
      tier: 2,
      skillPointCost: 1,
      maxRank: 3
    }
  ],

  bard: [
    {
      id: 'bard_dissonant_whispers',
      nameKey: 'skill_dissonant_whispers',
      nameFallbackEn: 'Dissonant Whispers',
      nameFallbackTh: 'เสียงกระซิบเสียดแทง (Dissonant Whispers)',
      descKey: 'desc_dissonant_whispers',
      descFallbackEn: 'Whisper a psychic discord dealing 1.6x damage and confusing target.',
      descFallbackTh: 'กระซิบทำนองดนตรีแปลกประหลาด กัดกินจิตใจศัตรู 1.6 เท่า',
      mpCost: 2,
      icon: '🎵',
      targetType: 'single_enemy',
      baseDamageMultiplier: 1.6,
      requiredLevel: 1,
      classRequirement: 'bard',
      branch: 'Songcraft',
      tier: 1,
      skillPointCost: 1,
      maxRank: 3
    },
    {
      id: 'bard_cacophony',
      nameKey: 'skill_cacophony',
      nameFallbackEn: 'Discordant Echo',
      nameFallbackTh: 'เสียงก้องแห่งความสับสน (Discordant Echo AOE)',
      descKey: 'desc_cacophony',
      descFallbackEn: 'Play a piercing chord striking ALL enemies for 1.4x damage with Slowed.',
      descFallbackTh: 'บรรเลงคอร์ดเสียงแหลมสูงสะเทือนขวัญ กวาดใส่ศัตรูทุกตัว 1.4 เท่า และติดสโลว์',
      mpCost: 4,
      icon: '🎸',
      targetType: 'all_enemies',
      baseDamageMultiplier: 1.4,
      inflictsStatus: 'slowed',
      statusDuration: 2,
      statusChance: 0.75,
      requiredLevel: 3,
      prerequisiteSkillId: 'bard_dissonant_whispers',
      classRequirement: 'bard',
      branch: 'Songcraft',
      tier: 2,
      skillPointCost: 1,
      maxRank: 3
    }
  ]
};

/** Class techniques plus the talents and moves in skillTreesExtra.ts. */
export const CLASS_SKILL_TREES = Object.fromEntries(
  Object.entries(BASE_TREES).map(([id, nodes]) => [id, [...nodes, ...EXTRA_NODES[id as ExpandedClassId]]])
) as Record<ExpandedClassId, SkillTreeNode[]>;

const startersOf = (classId: ExpandedClassId): string[] => [
  ...(BASE_TREES[classId] || []).filter(n => n.tier === 1 && n.requiredLevel === 1).map(n => n.id), ...(EXTRA_STARTERS[classId] || [])
];

/**
 * Returns all skills known by the player (combines base class skills, unlocked skill tree nodes, and NPC training)
 */
/** Skills a hero can use: whatever they learned, or their class's level 1 skills. */
export function knownSkillIds(hero: { classId: ExpandedClassId; learnedSkillIds?: string[] }): string[] {
  const tree = CLASS_SKILL_TREES[hero.classId] || [];
  const known = (hero.learnedSkillIds || []).filter(id => tree.some(n => n.id === id));
  return known.length > 0 ? hero.learnedSkillIds! : startersOf(hero.classId);
}

export function getPlayerActiveSkills(
  classId: ExpandedClassId,
  learnedSkillIds?: string[],
  skillRanks?: Record<string, number>
): Skill[] {
  // Trainers can teach techniques from other classes, so look through every tree.
  const own = CLASS_SKILL_TREES[classId] || [];
  const treeNodes = [...own, ...Object.values(CLASS_SKILL_TREES).flat().filter(n => !own.includes(n)), ...BONUS_SKILLS];
  
  const effectiveLearned = knownSkillIds({ classId, learnedSkillIds });

  return treeNodes
    .filter(node => effectiveLearned.includes(node.id) && !node.passive)
    .map(node => {
      const rank = (skillRanks && skillRanks[node.id]) || 1;
      const dmgBonus = (node.damageMultiplierPerRank || 0) * (rank - 1);
      const healBonus = (node.healPerRank || 0) * (rank - 1);

      return {
        ...node,
        baseDamageMultiplier: node.baseDamageMultiplier ? node.baseDamageMultiplier + dmgBonus : undefined,
        healAmount: node.healAmount ? node.healAmount + healBonus : undefined,
        nameFallbackEn: rank > 1 ? `${node.nameFallbackEn} (Rank ${rank})` : node.nameFallbackEn,
        nameFallbackTh: rank > 1 ? `${node.nameFallbackTh} (ขั้น ${rank})` : node.nameFallbackTh
      };
    });
}
