/**
 * Chronicles of Aetheria - Playable Character Classes Database
 * Comprehensive D&D 5e-aligned class roles, primary ability stats, base hit die, and skills
 * Rich Status Conditions: Freezing (turns skipped), Slow (sluggish/disadvantage), Stun, Burn, Poison
 */

import { ExpandedClassId, Skill, AbilityScores, FormationRow } from '../types/game';

export interface ClassDefinition {
  id: ExpandedClassId;
  nameEn: string;
  nameTh: string;
  roleEn: string;
  roleTh: string;
  descEn: string;
  descTh: string;
  baseHp: number;
  baseMp: number;
  baseAtk: number;
  baseDef: number;
  baseAc: number;
  preferredFormation: FormationRow;
  primaryAbilities: (keyof AbilityScores | string)[];
  startingWeaponId: string;
  startingArmorId: string;
  icon: string;
  classSkills: Skill[];
}

export const CLASSES: Record<ExpandedClassId, ClassDefinition> = {
  fighter: {
    id: 'fighter',
    nameEn: 'Fighter',
    nameTh: 'นักรบ (Fighter)',
    roleEn: 'Frontline Heavy Tank & Martial Striker',
    roleTh: 'กองหน้าเกราะหนัก รับการปะทะ และฟาดฟันศัตรูด้วยพละกำลัง',
    descEn: 'Masters of martial combat, wielding heavy weapons and shields to dominate the battlefield frontline.',
    descTh: 'ผู้เชี่ยวชาญการต่อสู้ด้วยอาวุธและโล่ สวมใส่เกราะเหล็กหนา ยืนหยัดอยู่แนวหน้าของปาร์ตี้',
    baseHp: 38,
    baseMp: 8,
    baseAtk: 7,
    baseDef: 4,
    baseAc: 16,
    preferredFormation: 'front',
    primaryAbilities: ['STR', 'CON'],
    startingWeaponId: 'iron_sword',
    startingArmorId: 'steel_mail',
    icon: '⚔️',
    classSkills: [
      {
        id: 'second_wind',
        nameKey: 'skill_second_wind',
        nameFallbackEn: 'Second Wind',
        nameFallbackTh: 'พลังใจเฮือกที่สอง (Second Wind)',
        descKey: 'desc_second_wind',
        descFallbackEn: 'Regain 14 HP through pure martial endurance.',
        descFallbackTh: 'ฟื้นฟูพลังชีวิต 14 HP ด้วยความอดทนของนักรบ',
        mpCost: 2,
        icon: '💨',
        targetType: 'self',
        healAmount: 14,
        requiredLevel: 1
      },
      {
        id: 'shield_bash',
        nameKey: 'skill_shield_bash',
        nameFallbackEn: 'Shield Slam',
        nameFallbackTh: 'กระแทกโล่ (Shield Slam)',
        descKey: 'desc_shield_bash',
        descFallbackEn: 'Slam enemy with heavy shield for 1.5x ATK and apply Stun (skips enemy turn).',
        descFallbackTh: 'กระแทกโล่อย่างจัง สร้างความเสียหาย 1.5 เท่า และทำให้ศัตรูมึนงง (ข้ามเทิร์นถัดไป)',
        mpCost: 3,
        icon: '🛡️',
        targetType: 'single_enemy',
        baseDamageMultiplier: 1.5,
        inflictsStatus: 'stunned',
        statusDuration: 1,
        statusChance: 0.85,
        requiredLevel: 1
      },
      {
        id: 'cleave_bleed',
        nameKey: 'skill_cleave_bleed',
        nameFallbackEn: 'Hemorrhage Slash',
        nameFallbackTh: 'ฟันเปิดแผลโลหิต (Hemorrhage Slash)',
        descKey: 'desc_cleave_bleed',
        descFallbackEn: 'A brutal horizontal swing dealing 1.4x damage and inflicting Bleeding for 3 turns.',
        descFallbackTh: 'ตวัดดาบฟันเฉือนจุดสำคัญ สร้างความเสียหาย 1.4 เท่า และทำให้เลือดไหลไม่หยุด 3 เทิร์น',
        mpCost: 3,
        icon: '🩸',
        targetType: 'single_enemy',
        baseDamageMultiplier: 1.4,
        inflictsStatus: 'bleeding',
        statusDuration: 3,
        statusChance: 0.80,
        requiredLevel: 2
      }
    ]
  },
  wizard: {
    id: 'wizard',
    nameEn: 'Wizard',
    nameTh: 'นักเวท (Wizard)',
    roleEn: 'Backline Arcane DPS & Elemental Controller',
    roleTh: 'กองหลังจอมเวท ระเบิดพลังเวทมนตร์ธาตุและควบคุมสนามรบ',
    descEn: 'Scholars who weave the primordial aether into catastrophic firestorms and freezing blizzards.',
    descTh: 'ปราชญ์ผู้ศึกษาคัมภีร์เวทมนตร์ ปลดปล่อยพลังงานทำลายล้างระยะไกล และแช่แข็งศัตรู',
    baseHp: 24,
    baseMp: 24,
    baseAtk: 5,
    baseDef: 1,
    baseAc: 12,
    preferredFormation: 'back',
    primaryAbilities: ['INT', 'WIS'],
    startingWeaponId: 'apprentice_staff',
    startingArmorId: 'leather_armor',
    icon: '🔮',
    classSkills: [
      {
        id: 'arcane_bolt',
        nameKey: 'skill_arcane_bolt',
        nameFallbackEn: 'Arcane Missiles',
        nameFallbackTh: 'ศรเวทมนตร์ (Arcane Missiles)',
        descKey: 'desc_arcane_bolt',
        descFallbackEn: 'Unleash guaranteed tracking darts of pure force (never misses).',
        descFallbackTh: 'ยิงกระสุนพลังเวทมนตร์บริสุทธิ์ แม่นยำไม่มีวันพลาดเป้า',
        mpCost: 2,
        icon: '✨',
        targetType: 'single_enemy',
        baseDamageMultiplier: 1.3,
        requiredLevel: 1
      },
      {
        id: 'frost_nova',
        nameKey: 'skill_frost_nova',
        nameFallbackEn: 'Frost Nova',
        nameFallbackTh: 'ไอเหมันต์แช่แข็ง (Frost Nova)',
        descKey: 'desc_frost_nova',
        descFallbackEn: 'Erupt sub-zero frost, dealing cold damage and inflicting Frozen (turn skipped) or Slowed.',
        descFallbackTh: 'ระเบิดไอเย็นเยือกแข็ง สร้างความเสียหายน้ำแข็ง และมีโอกาสสูงทำให้ศัตรูถูกแช่แข็ง (ข้ามเทิร์น) หรือติดสถานะหนืด',
        mpCost: 4,
        icon: '❄️',
        targetType: 'single_enemy',
        element: 'ice',
        baseDamageMultiplier: 1.6,
        inflictsStatus: 'frozen',
        statusDuration: 2,
        statusChance: 0.85,
        requiredLevel: 1
      },
      {
        id: 'fire_burst',
        nameKey: 'skill_fire_burst',
        nameFallbackEn: 'Flame Burst',
        nameFallbackTh: 'ระเบิดเพลิงเอเธอร์ (Flame Burst)',
        descKey: 'desc_fire_burst',
        descFallbackEn: 'Hurls an explosive sphere of cerulean flame, inflicting Burning for 2 turns.',
        descFallbackTh: 'ขว้างลูกบอลเพลิงสีคราม สร้างความเสียหายไฟและติดสถานะเผาไหม้ต่อเนื่อง 2 เทิร์น',
        mpCost: 3,
        icon: '🔥',
        targetType: 'single_enemy',
        element: 'fire',
        baseDamageMultiplier: 1.5,
        inflictsStatus: 'burning',
        statusDuration: 2,
        statusChance: 0.80,
        requiredLevel: 1
      }
    ]
  },
  rogue: {
    id: 'rogue',
    nameEn: 'Rogue',
    nameTh: 'จอมโจร (Rogue)',
    roleEn: 'Midline Assassin, Infiltrator & Critical Striker',
    roleTh: 'แนวกลางลอบเร้น แทงจุดตาย ยาพิษ และตัดเส้นเอ็น',
    descEn: 'Silent stalkers who exploit armor seams, crippling poisons, and shadowy misdirection.',
    descTh: 'นักฆ่าผู้เชี่ยวชาญการหาจุดอ่อน เคลื่อนไหวในเงามืด การลอบแทง และการใช้ยาพิษทำให้ศัตรูหนืด',
    baseHp: 28,
    baseMp: 12,
    baseAtk: 8,
    baseDef: 2,
    baseAc: 14,
    preferredFormation: 'middle',
    primaryAbilities: ['DEX', 'CHA'],
    startingWeaponId: 'rogue_daggers',
    startingArmorId: 'leather_armor',
    icon: '🗡️',
    classSkills: [
      {
        id: 'poison_blade',
        nameKey: 'skill_poison_blade',
        nameFallbackEn: 'Envenomed Strike',
        nameFallbackTh: 'มีดพิษสังหาร (Envenomed Strike)',
        descKey: 'desc_poison_blade',
        descFallbackEn: 'Coat blades in nightshade toxin, dealing damage and inflicting Poison (-3 to hit & DoT).',
        descFallbackTh: 'เคลือบพิษร้ายลงบนใบมีด สร้างความเสียหายและติดสถานะพิษ (ลดความแม่นยำศัตรูและเสียเลือดต่อเนื่อง)',
        mpCost: 3,
        icon: '☠️',
        targetType: 'single_enemy',
        element: 'poison',
        baseDamageMultiplier: 1.4,
        inflictsStatus: 'poison',
        statusDuration: 3,
        statusChance: 0.90,
        requiredLevel: 1
      },
      {
        id: 'hamstring_snare',
        nameKey: 'skill_hamstring_snare',
        nameFallbackEn: 'Hamstring Slice',
        nameFallbackTh: 'ฟันตัดเอ็นร้อยหวาย (Hamstring Slice)',
        descKey: 'desc_hamstring_snare',
        descFallbackEn: 'Target the tendons to deal 1.3x damage and apply Slowed (50% chance to lose turn & -2 AC).',
        descFallbackTh: 'ฟันเล็งจุดข้อต่อ สร้างความเสียหายและติดสถานะหนืด (มีโอกาส 50% ที่ศัตรูจะเสียเทิร์น และเกราะลดลง 2 AC)',
        mpCost: 3,
        icon: '🐌',
        targetType: 'single_enemy',
        baseDamageMultiplier: 1.3,
        inflictsStatus: 'slowed',
        statusDuration: 2,
        statusChance: 0.85,
        requiredLevel: 1
      },
      {
        id: 'shadow_step',
        nameKey: 'skill_shadow_step',
        nameFallbackEn: 'Shadow Evasion',
        nameFallbackTh: 'ย่างก้าวเงา (Shadow Evasion)',
        descKey: 'desc_shadow_step',
        descFallbackEn: 'Vanish into thin air, granting extreme evasion (+4 AC) for 1 turn.',
        descFallbackTh: 'หลบเข้าสู่เงามืด เพิ่มค่าหลบหลีก +4 AC ในเทิร์นถัดไป',
        mpCost: 2,
        icon: '👤',
        targetType: 'self',
        requiredLevel: 2
      }
    ]
  },
  cleric: {
    id: 'cleric',
    nameEn: 'Cleric',
    nameTh: 'นักบวช (Cleric)',
    roleEn: 'Backline Healer, Protector & Divine Channeler',
    roleTh: 'กองหลังผู้เยียวยา ฟื้นฟูพลังชีวิตและปัดเป่าสิ่งชั่วร้าย',
    descEn: 'Devout servants of celestial light capable of curing grievous wounds and smiting fiends.',
    descTh: 'ผู้รับใช้แสงสว่างแห่งดวงดารา มีเวทมนตร์รักษาบาดแผล เกราะแสง และสายฟ้าลงทัณฑ์',
    baseHp: 30,
    baseMp: 20,
    baseAtk: 6,
    baseDef: 3,
    baseAc: 14,
    preferredFormation: 'back',
    primaryAbilities: ['WIS', 'CHA'],
    startingWeaponId: 'iron_sword',
    startingArmorId: 'leather_armor',
    icon: '✝️',
    classSkills: [
      {
        id: 'healing_word',
        nameKey: 'skill_healing_word',
        nameFallbackEn: 'Celestial Heal',
        nameFallbackTh: 'แสงทิพย์เยียวยา (Celestial Heal)',
        descKey: 'desc_healing_word',
        descFallbackEn: 'Invoke sacred radiance to heal an injured ally or yourself for 18 HP.',
        descFallbackTh: 'อัญเชิญแสงศักดิ์สิทธิ์ฟื้นฟูพลังชีวิต 18 HP',
        mpCost: 3,
        icon: '💚',
        targetType: 'self',
        healAmount: 18,
        requiredLevel: 1
      },
      {
        id: 'sacred_smite',
        nameKey: 'skill_sacred_smite',
        nameFallbackEn: 'Radiant Smite',
        nameFallbackTh: 'แสงศักดิ์สิทธิ์ลงทัณฑ์ (Radiant Smite)',
        descKey: 'desc_sacred_smite',
        descFallbackEn: 'Smite the unholy with concentrated sunlight (1.5x damage + chance to Stun).',
        descFallbackTh: 'ลงทัณฑ์ศัตรูด้วยพลังแสงสุริยะ สร้างความเสียหาย 1.5 เท่า และมีโอกาสทำให้ศัตรูมึนงง',
        mpCost: 4,
        icon: '☀️',
        targetType: 'single_enemy',
        element: 'holy',
        baseDamageMultiplier: 1.5,
        inflictsStatus: 'stunned',
        statusDuration: 1,
        statusChance: 0.70,
        requiredLevel: 1
      }
    ]
  },
  paladin: {
    id: 'paladin',
    nameEn: 'Paladin',
    nameTh: 'อัศวินศักดิ์สิทธิ์ (Paladin)',
    roleEn: 'Frontline Holy Crusader, Tank & Smiter',
    roleTh: 'กองหน้าผู้พิทักษ์ อัศวินเกราะหนาผู้ลงทัณฑ์ศัตรูด้วยแสงแห่งความยุติธรรม',
    descEn: 'Sworn to righteous oaths, paladins blend heavy armor with devastating divine smites.',
    descTh: 'อัศวินผู้ปฏิญาณตนเพื่อความยุติธรรม ผสานวิชาดาบเข้ากับมนตราศักดิ์สิทธิ์',
    baseHp: 36,
    baseMp: 14,
    baseAtk: 7,
    baseDef: 4,
    baseAc: 16,
    preferredFormation: 'front',
    primaryAbilities: ['STR', 'CHA'],
    startingWeaponId: 'iron_sword',
    startingArmorId: 'steel_mail',
    icon: '🛡️',
    classSkills: [
      {
        id: 'divine_smite',
        nameKey: 'skill_divine_smite',
        nameFallbackEn: 'Divine Smite',
        nameFallbackTh: 'ดาบศักดิ์สิทธิ์ประหาร (Divine Smite)',
        descKey: 'desc_divine_smite',
        descFallbackEn: 'Infuse blade with divine wrath, dealing 1.8x damage and stunning evil foes.',
        descFallbackTh: 'อัดฉีดพลังศักดิ์สิทธิ์ลงในคมดาบ สร้างความเสียหายรุนแรง 1.8 เท่า และทำให้ชะงักงัน',
        mpCost: 4,
        icon: '⚡',
        targetType: 'single_enemy',
        element: 'holy',
        baseDamageMultiplier: 1.8,
        inflictsStatus: 'stunned',
        statusDuration: 1,
        statusChance: 0.75,
        requiredLevel: 1
      },
      {
        id: 'lay_on_hands',
        nameKey: 'skill_lay_on_hands',
        nameFallbackEn: 'Lay on Hands',
        nameFallbackTh: 'หัตถ์ฟื้นชีพ (Lay on Hands)',
        descKey: 'desc_lay_on_hands',
        descFallbackEn: 'Bestow soothing divine touch to restore 16 HP.',
        descFallbackTh: 'สัมผัสแห่งการเยียวยา ฟื้นพลัง 16 HP',
        mpCost: 3,
        icon: '✨',
        targetType: 'self',
        healAmount: 16,
        requiredLevel: 1
      }
    ]
  },
  ranger: {
    id: 'ranger',
    nameEn: 'Ranger',
    nameTh: 'พรานป่า (Ranger)',
    roleEn: 'Midline Marksman, Tracker & Wild Scout',
    roleTh: 'แนวกลางมือธนู แกะรอยสัตว์ป่า และโจมตีระยะไกลแม่นยำ',
    descEn: 'Guardians of untamed frontiers, tracking beasts and pinning vitals with chilling frost arrows.',
    descTh: 'ผู้คุ้มกันชายแดนป่าเถื่อน เชี่ยวชาญการใช้ธนูยาว วางกับดัก และยิงลูกศรแช่แข็งตรึงขา',
    baseHp: 30,
    baseMp: 12,
    baseAtk: 7,
    baseDef: 3,
    baseAc: 14,
    preferredFormation: 'middle',
    primaryAbilities: ['DEX', 'WIS'],
    startingWeaponId: 'rogue_daggers',
    startingArmorId: 'leather_armor',
    icon: '🏹',
    classSkills: [
      {
        id: 'pinning_frost_arrow',
        nameKey: 'skill_frost_arrow',
        nameFallbackEn: 'Pinning Frost Arrow',
        nameFallbackTh: 'ศรน้ำแข็งปักตรึง (Frost Arrow)',
        descKey: 'desc_frost_arrow',
        descFallbackEn: 'Loose an arrow coated in liquid frost, dealing 1.4x cold damage and applying Slowed (2 turns).',
        descFallbackTh: 'ยิงลูกศรอาบไอเย็นเยือกแข็ง สร้างความเสียหายน้ำแข็ง 1.4 เท่า และทำให้ศัตรูติดสถานะหนืด (ลดเทิร์นและความเร็ว 2 เทิร์น)',
        mpCost: 3,
        icon: '❄️',
        targetType: 'single_enemy',
        element: 'ice',
        baseDamageMultiplier: 1.4,
        inflictsStatus: 'slowed',
        statusDuration: 2,
        statusChance: 0.85,
        requiredLevel: 1
      },
      {
        id: 'hunters_mark',
        nameKey: 'skill_hunters_mark',
        nameFallbackEn: 'Hunter\'s Mark',
        nameFallbackTh: 'หมายหัวผู้ล่า (Hunter\'s Mark)',
        descKey: 'desc_hunters_mark',
        descFallbackEn: 'Mark an enemy to increase damage dealt to them by +4.',
        descFallbackTh: 'ชี้เป้าศัตรู เพิ่มความเสียหายในการโจมตีใส่เป้าหมาย +4 หน่วย',
        mpCost: 2,
        icon: '🎯',
        targetType: 'single_enemy',
        requiredLevel: 1
      }
    ]
  },
  barbarian: {
    id: 'barbarian',
    nameEn: 'Barbarian',
    nameTh: 'คนเถื่อน (Barbarian)',
    roleEn: 'Frontline Berserker & Raw Damage Juggernaut',
    roleTh: 'กองหน้าผู้บ้าคลั่ง เลือดมหาศาล พลังโจมตีทำลายล้าง',
    descEn: 'Primal warriors fueled by battle fury, slamming the earth to shock and stun enemies.',
    descTh: 'นักรบดึกดำบรรพ์ผู้ขับเคลื่อนด้วยความคลั่ง กระทืบพื้นดินสร้างแรงสั่นสะเทือนให้ศัตรูชะงักงัน',
    baseHp: 44,
    baseMp: 8,
    baseAtk: 8,
    baseDef: 3,
    baseAc: 14,
    preferredFormation: 'front',
    primaryAbilities: ['STR', 'CON'],
    startingWeaponId: 'iron_sword',
    startingArmorId: 'leather_armor',
    icon: '🪓',
    classSkills: [
      {
        id: 'earthquake_slam',
        nameKey: 'skill_earth_slam',
        nameFallbackEn: 'Earthquake Slam',
        nameFallbackTh: 'ทุบปฐพีสะเทือน (Earthquake Slam)',
        descKey: 'desc_earth_slam',
        descFallbackEn: 'Slam weapon into the bedrock, dealing 1.5x damage and applying Stun (skips enemy turn).',
        descFallbackTh: 'ทุบอาวุธลงพื้นหินอย่างบ้าคลั่ง สร้างแรงสั่นสะเทือน 1.5 เท่า และทำให้ศัตรูมึนงงชะงัก (ข้ามเทิร์น)',
        mpCost: 3,
        icon: '💥',
        targetType: 'single_enemy',
        baseDamageMultiplier: 1.5,
        inflictsStatus: 'stunned',
        statusDuration: 1,
        statusChance: 0.80,
        requiredLevel: 1
      },
      {
        id: 'rage',
        nameKey: 'skill_rage',
        nameFallbackEn: 'Primal Rage',
        nameFallbackTh: 'คลั่งศึก (Primal Rage)',
        descKey: 'desc_rage',
        descFallbackEn: 'Enter berserk fury: +4 ATK and 25% damage reduction.',
        descFallbackTh: 'เข้าสู่สถานะคลั่ง เพิ่ม ATK +4 และลดความเสียหายที่ได้รับ 25%',
        mpCost: 3,
        icon: '🔥',
        targetType: 'self',
        requiredLevel: 1
      }
    ]
  },
  warlock: {
    id: 'warlock',
    nameEn: 'Warlock / Witch',
    nameTh: 'วอร์ล็อก / แม่มด (Warlock)',
    roleEn: 'Backline Dark Caster & Hex Specialist',
    roleTh: 'กองหลังผู้ใช้มนตร์ดำ คำสาปแช่แข็ง และละอองพิษ',
    descEn: 'Bound to esoteric entities, casting freezing curses, dark rays, and toxic miasmas.',
    descTh: 'ผู้ครอบครองพลังศาสตร์มืด เชี่ยวชาญการสาปแช่แข็งให้ศัตรูสูญเสียเทิร์น และปล่อยหมอกพิษ',
    baseHp: 26,
    baseMp: 22,
    baseAtk: 6,
    baseDef: 2,
    baseAc: 13,
    preferredFormation: 'back',
    primaryAbilities: ['CHA', 'CON'],
    startingWeaponId: 'apprentice_staff',
    startingArmorId: 'leather_armor',
    icon: '🧙‍♀️',
    classSkills: [
      {
        id: 'glacial_hex',
        nameKey: 'skill_glacial_hex',
        nameFallbackEn: 'Glacial Hex',
        nameFallbackTh: 'คำสาปเยือกแข็งนิรันดร์ (Glacial Hex)',
        descKey: 'desc_glacial_hex',
        descFallbackEn: 'Curse target with sub-zero frost: 1.6x cold damage, inflicting Frozen (skips turn) or Slowed.',
        descFallbackTh: 'ร่ายมนตร์สาปเยือกแข็ง สร้างความเสียหายน้ำแข็ง 1.6 เท่า และแช่แข็งศัตรูให้เสียเทิร์นหรือติดสถานะหนืด',
        mpCost: 4,
        icon: '❄️',
        targetType: 'single_enemy',
        element: 'ice',
        baseDamageMultiplier: 1.6,
        inflictsStatus: 'frozen',
        statusDuration: 2,
        statusChance: 0.85,
        requiredLevel: 1
      },
      {
        id: 'eldritch_blast',
        nameKey: 'skill_eldritch_blast',
        nameFallbackEn: 'Eldritch Blast',
        nameFallbackTh: 'ลำแสงเอลดริตช์ (Eldritch Blast)',
        descKey: 'desc_eldritch_blast',
        descFallbackEn: 'Fire a beam of crackling planar energy (1.4x magic damage).',
        descFallbackTh: 'ยิงลำแสงพลังงานมิติแตกเปรี๊ยะ สร้างความเสียหายเวท 1.4 เท่า',
        mpCost: 2,
        icon: '🟣',
        targetType: 'single_enemy',
        baseDamageMultiplier: 1.4,
        requiredLevel: 1
      }
    ]
  },
  bard: {
    id: 'bard',
    nameEn: 'Bard',
    nameTh: 'กวี (Bard)',
    roleEn: 'Midline Buffer, Disrupter & Morale Weaver',
    roleTh: 'แนวกลางบัฟเพื่อนร่วมทีม กวนสมาธิศัตรู และลดทอนการเคลื่อนไหว',
    descEn: 'Wandering minstrels who channel cosmic melodies to inspire allies and lull foes into sluggish slumber.',
    descTh: 'นักดนตรีพเนจรผู้ขับขานบทเพลงเสริมพลังให้เพื่อน และขับกล่อมให้ศัตรูเชื่องช้าเสียจังหวะ',
    baseHp: 28,
    baseMp: 18,
    baseAtk: 6,
    baseDef: 2,
    baseAc: 13,
    preferredFormation: 'middle',
    primaryAbilities: ['CHA', 'DEX'],
    startingWeaponId: 'rogue_daggers',
    startingArmorId: 'leather_armor',
    icon: '🎵',
    classSkills: [
      {
        id: 'bardic_inspiration',
        nameKey: 'skill_bardic_inspiration',
        nameFallbackEn: 'Bardic Inspiration',
        nameFallbackTh: 'บทเพลงปลุกใจ (Bardic Inspiration)',
        descKey: 'desc_bardic_inspiration',
        descFallbackEn: 'Inspire all allies, giving +2 to attack rolls and healing 10 HP.',
        descFallbackTh: 'บรรเลงเพลงปลุกใจ เพิ่มการโจมตี +2 และฟื้นฟู 10 HP',
        mpCost: 3,
        icon: '🎶',
        targetType: 'self',
        healAmount: 10,
        requiredLevel: 1
      },
      {
        id: 'slumber_ballad',
        nameKey: 'skill_slumber_ballad',
        nameFallbackEn: 'Slumber Ballad',
        nameFallbackTh: 'เพลงกล่อมสะกด (Slumber Ballad)',
        descKey: 'desc_slumber_ballad',
        descFallbackEn: 'Play a mesmerizing melody that slows and lulls the enemy (applies Slowed for 2 turns).',
        descFallbackTh: 'บรรเลงท่วงทำนองสะกดจิต ทำให้ศัตรูติดสถานะหนืด (มีโอกาสเสียเทิร์น 2 เทิร์น)',
        mpCost: 3,
        icon: '🐌',
        targetType: 'single_enemy',
        baseDamageMultiplier: 1.2,
        inflictsStatus: 'slowed',
        statusDuration: 2,
        statusChance: 0.85,
        requiredLevel: 1
      }
    ]
  }
};
