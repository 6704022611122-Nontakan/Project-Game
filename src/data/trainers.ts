/**
 * Chronicles of Aetheria - NPC Skill Trainers Database
 * Authentic town trainers offering free introductory techniques
 * and advanced master arts requiring gold, level, or quest completion.
 */

import { ExpandedClassId } from '../types/game';

export interface TrainingOption {
  id: string;
  skillId: string;
  nameEn: string;
  nameTh: string;
  descEn: string;
  descTh: string;
  icon: string;
  costGold: number;
  requiredLevel: number;
  requiredClass?: ExpandedClassId[];
  prerequisiteSkillId?: string;
  isSecret?: boolean;
}

export interface NpcTrainer {
  id: string;
  nameEn: string;
  nameTh: string;
  titleEn: string;
  titleTh: string;
  locationEn: string;
  locationTh: string;
  greetingEn: string;
  greetingTh: string;
  portrait: string;
  trainings: TrainingOption[];
}

export const NPC_TRAINERS: Record<string, NpcTrainer> = {
  blacksmith_aldric: {
    id: 'blacksmith_aldric',
    nameEn: 'Master Aldric',
    nameTh: 'ช่างตีเหล็ก อัลดริก (Master Aldric)',
    titleEn: 'Veteran Blacksmith & Arms Master',
    titleTh: 'ช่างตีเหล็กและปรมาจารย์เพลงอาวุธ',
    locationEn: 'Eldermoor Village Smithy',
    locationTh: 'โรงตีเหล็กหมู่บ้านเอลเดอร์มัวร์',
    greetingEn: 'A blade is only as sharp as the warrior who wields it. Let me teach you true martial footing.',
    greetingTh: 'คมดาบจะทรงพลังได้ก็ต่อเมื่อผู้กวัดแกว่งมีท่วงท่าที่มั่นคง ข้าจะสอนวิชาต่อสู้ระยะประชิดให้เจ้า',
    portrait: '🔨',
    trainings: [
      {
        id: 'train_heavy_strike',
        skillId: 'fighter_heavy_strike',
        nameEn: 'Heavy Strike Technique',
        nameTh: 'วิชาฟาดฟันหนักหน่วง (Heavy Strike)',
        descEn: 'Basic strike focusing muscle power into armor-shattering force. Free for beginners.',
        descTh: 'เทคนิคขั้นพื้นฐาน ถ่ายทอดน้ำหนักตัวลงสู่คมดาบ (เรียนฟรี)',
        icon: '⚔️',
        costGold: 0,
        requiredLevel: 1
      },
      {
        id: 'train_shield_bash',
        skillId: 'fighter_shield_bash',
        nameEn: 'Shield Bash Stun',
        nameTh: 'กระแทกโล่สตัน (Shield Bash)',
        descEn: 'Drive the shield rim into an opponent to disorient and stun them for a turn.',
        descTh: 'กระแทกขอบโล่เหล็กเข้าจุดศูนย์ถ่วงของศัตรู ทำให้มึนงงข้ามเทิร์น',
        icon: '🛡️',
        costGold: 45,
        requiredLevel: 1
      },
      {
        id: 'train_whirlwind',
        skillId: 'fighter_whirlwind',
        nameEn: 'Whirlwind Sweep (AOE)',
        nameTh: 'หมุนดาบวายุ กวาดศัตรูทุกตัว (Whirlwind AOE)',
        descEn: 'Continuous 360-degree rotational swing striking ALL enemies in combat.',
        descTh: 'หมุนตัวฟาดดาบรอบทิศทาง โจมตีศัตรูทุกตัวในสนามรบพร้อมกัน',
        icon: '🌪️',
        costGold: 110,
        requiredLevel: 2
      },
      {
        id: 'train_crushing_blow',
        skillId: 'fighter_crushing_blow',
        nameEn: 'Crushing Blow Mastery',
        nameTh: 'ทุบทะลวงเกราะขั้นสูง (Crushing Blow)',
        descEn: 'Devastating overhead attack that breaks enemy guards.',
        descTh: 'ฟาดฟันกระหน่ำจากด้านบน ทลายเกราะและสร้างความเสียหายรุนแรง',
        icon: '🔨',
        costGold: 220,
        requiredLevel: 4,
        prerequisiteSkillId: 'fighter_heavy_strike'
      }
    ]
  },

  mage_vivienne: {
    id: 'mage_vivienne',
    nameEn: 'Archmage Vivienne',
    nameTh: 'จอมเวท วิเวียน (Archmage Vivienne)',
    titleEn: 'Scholar of Arcane Aether',
    titleTh: 'ปราชญ์เวทมนตร์แห่งเอเธอร์',
    locationEn: 'The Silent Scriptorium',
    locationTh: 'หอจดหมายเหตุเงียบสงัด',
    greetingEn: 'Aether flows through all living things. With the proper cadence, raw energy bends to your will.',
    greetingTh: 'สายธารเอเธอร์ไหลเวียนในทุกสรรพสิ่ง หากเจ้ามีสมาธิ พลังงานเวทมนตร์จะเชื่อฟังคำสั่งของเจ้า',
    portrait: '✨',
    trainings: [
      {
        id: 'train_fire_bolt',
        skillId: 'wizard_fire_bolt',
        nameEn: 'Fire Bolt Cantrip',
        nameTh: 'มนตร์ศรเพลิง (Fire Bolt)',
        descEn: 'Fundamental evocation spell hurling a fiery dart at a single foe.',
        descTh: 'เวทมนตร์พื้นฐาน ยิงประกายไฟเผาผลาญศัตรู (เรียนฟรี)',
        icon: '🔥',
        costGold: 0,
        requiredLevel: 1
      },
      {
        id: 'train_ice_lance',
        skillId: 'wizard_ice_lance',
        nameEn: 'Ice Lance & Chill',
        nameTh: 'หอกน้ำแข็งชะลอความเร็ว (Ice Lance)',
        descEn: 'Condenses ambient moisture into piercing ice that Slows the enemy.',
        descTh: 'ควบแน่นไอน้ำเป็นหอกน้ำแข็งแหลมคม สร้างความเสียหายและทำให้เป้าหมายเชื่องช้า',
        icon: '❄️',
        costGold: 50,
        requiredLevel: 1
      },
      {
        id: 'train_frost_nova',
        skillId: 'wizard_frost_nova',
        nameEn: 'Frost Nova Detonation (AOE)',
        nameTh: 'ระเบิดไอเย็นเยือกแข็ง (Frost Nova AOE)',
        descEn: 'Radial burst of arctic frost damaging and chilling ALL enemies.',
        descTh: 'ระเบิดไอเย็นรอบทิศทาง สร้างดาเมจและลดความเร็วของศัตรูทุกตัว',
        icon: '🧊',
        costGold: 120,
        requiredLevel: 3
      },
      {
        id: 'train_inferno',
        skillId: 'wizard_inferno',
        nameEn: 'Ancient Inferno Incantation',
        nameTh: 'มหาเพลิงนรกผลาญภพ (Inferno AOE)',
        descEn: 'Summons destructive firestorm engulfing the entire battlefield.',
        descTh: 'อัญเชิญพายุเพลิงผลาญสมรภูมิ เผาผลาญศัตรูทั้งหมดด้วยไฟบรรลัยกัลป์',
        icon: '🌋',
        costGold: 280,
        requiredLevel: 5,
        prerequisiteSkillId: 'wizard_fire_bolt'
      }
    ]
  },

  ranger_sylvan: {
    id: 'ranger_sylvan',
    nameEn: 'Tracker Sylvan',
    nameTh: 'พรานป่า ซิลวาน (Tracker Sylvan)',
    titleEn: 'Warden of the Deep Woods',
    titleTh: 'ผู้พิทักษ์พงไพรลึก',
    locationEn: 'Eldermoor Woodsman Lodge',
    locationTh: 'กระท่อมพรานชายป่าเอลเดอร์มัวร์',
    greetingEn: 'The forest speaks to those who listen. Keep your bow strung and your footsteps silent.',
    greetingTh: 'ผืนป่าจะบอกเล่าเรื่องราวแก่ผู้ที่เงี่ยหูฟัง จงขึงสายธนูให้พร้อมและย่างก้าวอย่างไร้เสียง',
    portrait: '🏹',
    trainings: [
      {
        id: 'train_precise_shot',
        skillId: 'ranger_precise_shot',
        nameEn: 'Precise Aiming Discipline',
        nameTh: 'สมาธิยิงเล็งจุดตาย (Precise Shot)',
        descEn: 'Breathe out and release arrow at vulnerable anatomical points.',
        descTh: 'กำหนดลมหายใจและยิงศรเข้าจุดเปราะบาง (เรียนฟรี)',
        icon: '🎯',
        costGold: 0,
        requiredLevel: 1
      },
      {
        id: 'train_multi_shot',
        skillId: 'ranger_multi_shot',
        nameEn: 'Multi-Arrow Volley',
        nameTh: 'ยิงลูกศรแยกสาย (Multi-Shot)',
        descEn: 'Fire two arrows at once, hitting primary target and flanking hostiles.',
        descTh: 'ง้างยิงลูกศรสองดอกพร้อมกัน โจมตีเป้าหมายหลักและศัตรูรอบข้าง',
        icon: '🏹',
        costGold: 110,
        requiredLevel: 3
      },
      {
        id: 'train_rain_of_arrows',
        skillId: 'ranger_rain_of_arrows',
        nameEn: 'Rain of Arrows Barrage (AOE)',
        nameTh: 'ห่าฝนลูกศรคลุมสมรภูมิ (Rain of Arrows AOE)',
        descEn: 'Arc a skyward volley raining countless shafts onto ALL enemies.',
        descTh: 'ยิงธนูขึ้นสู่ท้องฟ้า ตกลงมาเป็นห่าฝนลูกศรสร้างความเสียหายแก่ศัตรูทุกตัว',
        icon: '🌧️',
        costGold: 240,
        requiredLevel: 5
      }
    ]
  },

  rogue_jack: {
    id: 'rogue_jack',
    nameEn: 'Shadow Jack',
    nameTh: 'แจ็คเงาพราย (Shadow Jack)',
    titleEn: 'Underworld Fixer & Blade',
    titleTh: 'นายหน้าโลกมืดและยอดมือสังหาร',
    locationEn: 'Hearthfire Inn Cellar',
    locationTh: 'ห้องลับใต้ดินโรงเตี๊ยมฮาร์ธไฟร์',
    greetingEn: 'Honorable fights are for dead fools. Strike from behind and coat your daggers well.',
    greetingTh: 'การสู้แบบมีเกียรติมีไว้สำหรับคนโง่ที่ตายไปแล้ว ลอบแทงจากด้านหลังและเคลือบพิษให้ชุ่ม นั่นคือทางรอด',
    portrait: '🗡️',
    trainings: [
      {
        id: 'train_sneak_attack',
        skillId: 'rogue_sneak_attack',
        nameEn: 'Shadow Step Ambush',
        nameTh: 'ลอบแทงจากเงามืด (Sneak Attack)',
        descEn: 'Strike unaware foes for critical precision damage.',
        descTh: 'วิชาแทงข้างหลัง สร้างดาเมจคริติคอล 2 เท่า (เรียนฟรี)',
        icon: '🗡️',
        costGold: 0,
        requiredLevel: 1
      },
      {
        id: 'train_poison_strike',
        skillId: 'rogue_poison_strike',
        nameEn: 'Venom Coating Formula',
        nameTh: 'สูตรเคลือบยาพิษงูทมิฬ (Poison Weapon)',
        descEn: 'Apply paralyzing viper toxin onto weapons, poisoning target.',
        descTh: 'เคลือบใบมีดด้วยพิษงูดำ ทำให้ศัตรูสูญเสียพลังชีวิตต่อเนื่อง',
        icon: '🧪',
        costGold: 60,
        requiredLevel: 1
      },
      {
        id: 'train_poison_cloud',
        skillId: 'rogue_poison_cloud',
        nameEn: 'Toxic Flask Dispersal (AOE)',
        nameTh: 'ระเบิดหมอกพิษมรณะ (Poison Cloud AOE)',
        descEn: 'Shatter venom jars into thick gas suffocating ALL enemies.',
        descTh: 'ปาขวดน้ำยาพิษแตกกระจาย ปกคลุมศัตรูทุกตัวด้วยหมอกพิษมรณะ',
        icon: '☣️',
        costGold: 130,
        requiredLevel: 4
      },
      {
        id: 'train_assassinate',
        skillId: 'rogue_assassinate',
        nameEn: 'Lethal Assassination',
        nameTh: 'ปิดชีพสังหารขั้นเด็ดขาด (Assassinate)',
        descEn: 'Unforgiving vital puncture dealing extreme 3.2x critical execution damage.',
        descTh: 'วิชาแทงทะลวงขั้วหัวใจ สร้างดาเมจคริติคอลรุนแรง 3.2 เท่า',
        icon: '💀',
        costGold: 260,
        requiredLevel: 5
      }
    ]
  },

  cleric_eleanor: {
    id: 'cleric_eleanor',
    nameEn: 'Sister Eleanor',
    nameTh: 'แม่ชี เอลีเนอร์ (Sister Eleanor)',
    titleEn: 'Priestess of the Radiant Dawn',
    titleTh: 'นักบวชหญิงแห่งรุ่งอรุณเรืองรอง',
    locationEn: 'Eldermoor Chapel Shrine',
    locationTh: 'วิหารศักดิ์สิทธิ์หมู่บ้านเอลเดอร์มัวร์',
    greetingEn: 'May the light guide your blade and comfort your spirit in dark hours.',
    greetingTh: 'ขอให้แสงแห่งรุ่งอรุณนำทางคมดาบและคุ้มครองดวงวิญญาณของเจ้าในยามมืดมน',
    portrait: '🕊️',
    trainings: [
      {
        id: 'train_holy_light',
        skillId: 'cleric_holy_light',
        nameEn: 'Holy Light Prayer',
        nameTh: 'บทสวดแสงศักดิ์สิทธิ์ (Holy Light)',
        descEn: 'Call forth pure radiant wrath to scourge foes and fiends.',
        descTh: 'อัญเชิญลำแสงศักดิ์สิทธิ์ลงมาเผาผลาญศัตรู (เรียนฟรี)',
        icon: '✨',
        costGold: 0,
        requiredLevel: 1
      },
      {
        id: 'train_mend',
        skillId: 'cleric_mend',
        nameEn: 'Graceful Mend Wounds',
        nameTh: 'คาถาเยียวยาบาดแผล (Mend Wounds)',
        descEn: 'Restore 20 HP to a wounded ally and halt Bleeding effects.',
        descTh: 'ฟื้นฟูพลังชีวิต 20 HP และรักษาอาการเลือดไหล',
        icon: '💖',
        costGold: 45,
        requiredLevel: 1
      },
      {
        id: 'train_holy_nova',
        skillId: 'cleric_holy_nova',
        nameEn: 'Holy Nova Burst (AOE)',
        nameTh: 'ระเบิดรัศมีเทพศักดิ์สิทธิ์ (Holy Nova AOE)',
        descEn: 'Explode radiant dawn in all directions, damaging ALL enemies and healing self.',
        descTh: 'แผ่รัศมีศักดิ์สิทธิ์กวาดใส่ศัตรูทุกตัว พร้อมฟื้นฟูเลือดให้ตนเอง',
        icon: '🌟',
        costGold: 140,
        requiredLevel: 4
      },
      {
        id: 'train_mass_heal',
        skillId: 'cleric_mass_heal',
        nameEn: 'Miracle of Mass Healing',
        nameTh: 'ปาฏิหาริย์มหาเยียวยาทั่วปาร์ตี้ (Mass Heal)',
        descEn: 'Channel divine grace across the whole battlefield, healing ALL companions for 22 HP.',
        descTh: 'อัญเชิญพลังศรัทธาขั้นสูงสุด ฟื้นฟู HP 22 หน่วยให้ทุกคนในปาร์ตี้',
        icon: '🕊️',
        costGold: 260,
        requiredLevel: 5
      }
    ]
  }
};
