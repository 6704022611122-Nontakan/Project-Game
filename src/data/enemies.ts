/**
 * Chronicles of Aetheria - Enemies Database
 * Distinct AI behaviors, attack patterns, phases, and D20 stats.
 * Expanded with Chapter 2 Citadel Bosses, Drakes, Cultists & Infinite Dungeon Mimics
 */

import { Enemy } from '../types/game';

export const ENEMY_TEMPLATES: Record<string, Enemy> = {
  // ================= CHAPTER 1 ENEMIES =================
  shadow_wolf: {
    id: 'shadow_wolf',
    nameKey: 'enemy_shadow_wolf',
    nameEn: 'Shadow Wolf',
    nameTh: 'หมาป่าเงาทมิฬ (Shadow Wolf)',
    descEn: 'A predatory beast that slips through mist and darkness with ghostly agility.',
    descTh: 'นักล่าดุร้ายที่เคลื่อนผ่านเงามืดและสายหมอกอย่างเงียบงันและว่องไว',
    hp: 18,
    maxHp: 18,
    atk: 5,
    def: 1,
    ac: 12,
    xp: 35,
    gold: 12,
    lootTable: [
      { itemId: 'health_potion', chance: 0.5 },
      { itemId: 'antidote', chance: 0.3 }
    ],
    icon: '🐺',
    themeColor: '#7c3aed',
    behaviorType: 'wolf',
    statusEffects: []
  },

  goblin_hunter: {
    id: 'goblin_hunter',
    nameKey: 'enemy_goblin_hunter',
    nameEn: 'Goblin Hunter',
    nameTh: 'นายพรานก็อบลิน (Goblin Hunter)',
    descEn: 'A cunning woodsman armed with jagged bone daggers and barbed snare traps.',
    descTh: 'ก็อบลินเจ้าเล่ห์ที่ใช้มีดสั้นกระดูกและกับดักลอบโจมตีจากพุ่มไม้',
    hp: 24,
    maxHp: 24,
    atk: 6,
    def: 2,
    ac: 13,
    xp: 45,
    gold: 20,
    lootTable: [
      { itemId: 'health_potion', chance: 0.6 },
      { itemId: 'rogue_daggers', chance: 0.2 }
    ],
    icon: '👺',
    themeColor: '#16a34a',
    behaviorType: 'goblin',
    statusEffects: []
  },

  faceless_knight: {
    id: 'faceless_knight',
    nameKey: 'enemy_faceless_knight',
    nameEn: 'Faceless Knight',
    nameTh: 'อัศวินไร้หน้า (Faceless Knight)',
    descEn: 'An ancient warrior bound in blackened plate mail, hollow eyes burning with cursed aether.',
    descTh: 'อัศวินในชุดเกราะโบราณสีดำสนิทที่ถูกคำสาปกลืนกิน ดวงตากลวงเปล่าลุกโชนด้วยเปลวไฟสีคราม',
    hp: 34,
    maxHp: 34,
    atk: 7,
    def: 3,
    ac: 15,
    xp: 65,
    gold: 35,
    lootTable: [
      { itemId: 'steel_mail', chance: 0.25 },
      { itemId: 'greater_health_potion', chance: 0.5 }
    ],
    icon: '🛡️',
    themeColor: '#475569',
    behaviorType: 'knight',
    statusEffects: []
  },

  hollow_warden: {
    id: 'hollow_warden',
    nameKey: 'boss_hollow_warden',
    nameEn: 'The Hollow Warden',
    nameTh: 'ผู้พิทักษ์กลวงเปล่า (The Hollow Warden)',
    descEn: 'The corrupted ancient guardian of the Aether Crystal grove. Its towering body is reinforced by crystallized dark aether.',
    descTh: 'ผู้พิทักษ์โบราณที่ถูกความเสื่อมทรามของคริสตัลครอบงำ ร่างมหึมาหุ้มด้วยศิลาผลึกเอเธอร์สีดำที่ปล่อยพลังทำลายล้าง',
    hp: 70,
    maxHp: 70,
    atk: 8,
    def: 3,
    ac: 15,
    xp: 150,
    gold: 100,
    lootTable: [
      { itemId: 'aether_crystal_shard', chance: 1.0 },
      { itemId: 'greater_health_potion', chance: 1.0 },
      { itemId: 'aether_blade', chance: 0.7 }
    ],
    icon: '👑',
    themeColor: '#dc2626',
    behaviorType: 'boss',
    isBoss: true,
    bossPhase: 1,
    maxPhases: 3,
    statusEffects: []
  },

  // ================= CHAPTER 2: CITADEL & EXPEDITION ENEMIES =================
  cultist_infiltrator: {
    id: 'cultist_infiltrator',
    nameKey: 'enemy_cultist',
    nameEn: 'Eclipse Cultist Stalker',
    nameTh: 'สาวกลัทธิสุริยคราส (Eclipse Cultist)',
    descEn: 'Fanatic sorcerers siphoning tainted aether leylines, wielding void daggers and dark curses.',
    descTh: 'สาวกลัทธิคลั่งที่ดูดกลืนพลังเอเธอร์แปดเปื้อน ใช้มีดสั้นอาบมนตร์ดำและคำสาป',
    hp: 38,
    maxHp: 38,
    atk: 7,
    def: 2,
    ac: 14,
    xp: 75,
    gold: 45,
    lootTable: [
      { itemId: 'mana_potion', chance: 0.6 },
      { itemId: 'greater_health_potion', chance: 0.4 }
    ],
    icon: '🔮',
    themeColor: '#9333ea',
    behaviorType: 'cultist',
    statusEffects: []
  },

  frost_drake: {
    id: 'frost_drake',
    nameKey: 'enemy_frost_drake',
    nameEn: 'Mist Peak Frost Drake',
    nameTh: 'เดรคเหมันต์แห่งยอดเขาหมอก (Frost Drake)',
    descEn: 'A winged draconic predator from the northern mountain passes with icy breath and razor scales.',
    descTh: 'กิ้งก่ามังกรมีปีกจากช่องเขาแดนเหนือ มีลมหายใจน้ำแข็งเยือกแข็งและเกล็ดแหลมคมดั่งมีดโกน',
    hp: 52,
    maxHp: 52,
    atk: 8,
    def: 4,
    ac: 16,
    xp: 110,
    gold: 60,
    lootTable: [
      { itemId: 'greater_health_potion', chance: 0.7 },
      { itemId: 'steel_mail', chance: 0.3 }
    ],
    icon: '🐲',
    themeColor: '#0284c7',
    behaviorType: 'wolf',
    statusEffects: []
  },

  stone_golem: {
    id: 'stone_golem',
    nameKey: 'enemy_stone_golem',
    nameEn: 'Citadel Runegolem',
    nameTh: 'โกเลมหินอักขระโบราณ (Runegolem)',
    descEn: 'A monolithic automated guardian constructed by ancient mages to guard the Sunken Citadel gates.',
    descTh: 'หุ่นยนต์ศิลาแกะสลักอักขระเวทโบราณที่ปกป้องประตูทางเข้าปราการซันเคนซิทาเดล ทนทานต่อการโจมตีกายภาพสูง',
    hp: 65,
    maxHp: 65,
    atk: 9,
    def: 5,
    ac: 17,
    xp: 140,
    gold: 80,
    lootTable: [
      { itemId: 'greater_health_potion', chance: 0.8 },
      { itemId: 'iron_sword', chance: 0.5 }
    ],
    icon: '🗿',
    themeColor: '#78716c',
    behaviorType: 'knight',
    statusEffects: []
  },

  malakor_void_seeker: {
    id: 'malakor_void_seeker',
    nameKey: 'boss_malakor',
    nameEn: 'Malakor the Void Seeker',
    nameTh: 'มาลาคอร์ ผู้ค้นหาความว่างเปล่า (Arch-Mage Malakor)',
    descEn: 'A fallen Arch-Mage who shattered his soul into aether conduits to open an abyssal gateway beneath Astralis.',
    descTh: 'อดีตมหาจอมเวทผู้แปรพักตร์ ละทิ้งกายเนื้อเพื่อหลอมรวมวิญญาณเข้ากับผลึกเอเธอร์ทมิฬเพื่อเปิดประตูนรกสู่แดนว่างเปล่า',
    hp: 125,
    maxHp: 125,
    atk: 11,
    def: 4,
    ac: 16,
    xp: 350,
    gold: 250,
    lootTable: [
      { itemId: 'aether_crystal_shard', chance: 1.0 },
      { itemId: 'aether_blade', chance: 1.0 },
      { itemId: 'greater_health_potion', chance: 1.0 }
    ],
    icon: '☠️',
    themeColor: '#4c1d95',
    behaviorType: 'boss',
    isBoss: true,
    bossPhase: 1,
    maxPhases: 3,
    statusEffects: []
  },

  // ================= INFINITE DUNGEON & BOUNTY ENEMIES =================
  dungeon_mimic: {
    id: 'dungeon_mimic',
    nameKey: 'enemy_mimic',
    nameEn: 'Gilded Mimic',
    nameTh: 'หีบสมบัติกลายพันธุ์ (Gilded Mimic)',
    descEn: 'A predatory shapeshifter masquerading as an ornate brass treasure chest in dark dungeons.',
    descTh: 'สัตว์ร้ายแปลงกายเป็นหีบสมบัติทองเหลืองเพื่อหลอกล่อนักผจญภัยที่โลภมาก',
    hp: 36,
    maxHp: 36,
    atk: 7,
    def: 3,
    ac: 14,
    xp: 80,
    gold: 90,
    lootTable: [
      { itemId: 'greater_health_potion', chance: 0.7 },
      { itemId: 'mana_potion', chance: 0.6 }
    ],
    icon: '📦',
    themeColor: '#d97706',
    behaviorType: 'goblin',
    statusEffects: []
  },

  bloodfang_alpha: {
    id: 'bloodfang_alpha',
    nameKey: 'bounty_bloodfang',
    nameEn: 'Bloodfang the Pack Patriarch',
    nameTh: 'บลัดแฟงก์ จ่าฝูงโลหิต (Bloodfang)',
    descEn: 'A gargantuan mutated dire wolf with blood-red fur that has slaughtered three hunting guilds.',
    descTh: 'หมาป่ากลายพันธุ์ขนาดยักษ์ ขนสีแดงฉานดั่งโลหิต เป้าหมายค่าหัวสำคัญของกิลด์นักผจญภัย',
    hp: 60,
    maxHp: 60,
    atk: 9,
    def: 3,
    ac: 15,
    xp: 130,
    gold: 120,
    lootTable: [
      { itemId: 'greater_health_potion', chance: 1.0 },
      { itemId: 'steel_mail', chance: 0.5 }
    ],
    icon: '🩸',
    themeColor: '#b91c1c',
    behaviorType: 'wolf',
    statusEffects: []
  },

  // ================= EXPANDED MONSTER ROSTER =================
  frost_spider: {
    id: 'frost_spider',
    nameKey: 'enemy_frost_spider',
    nameEn: 'Glacial Cave Spider',
    nameTh: 'พญาแมงมุมเหมันต์ (Frost Spider)',
    descEn: 'Eight-legged predator from deep icy caverns. Shoots freezing webs and venomous fangs.',
    descTh: 'อสูรแปดขาจากถ้ำน้ำแข็งใต้พิภพ พ่นใยเยือกแข็งทำให้ศัตรูหนืดและกัดด้วยเขี้ยวพิษ',
    hp: 30,
    maxHp: 30,
    atk: 6,
    def: 2,
    ac: 13,
    xp: 60,
    gold: 30,
    lootTable: [
      { itemId: 'antidote', chance: 0.6 },
      { itemId: 'health_potion', chance: 0.5 }
    ],
    icon: '🕷️',
    themeColor: '#0ea5e9',
    behaviorType: 'goblin',
    statusEffects: []
  },

  skeleton_warrior: {
    id: 'skeleton_warrior',
    nameKey: 'enemy_skeleton',
    nameEn: 'Cursed Skeletal Guard',
    nameTh: 'พลกระดูกต้องคำสาป (Skeleton Warrior)',
    descEn: 'Reanimated remains of fallen crusaders bound in rusted iron plates and wielding ancient scimitars.',
    descTh: 'โครงกระดูกอัศวินโบราณที่ลุกขึ้นมาด้วยอำนาจมืด สวมเศษเกราะสนิมและถือดาบโค้ง',
    hp: 28,
    maxHp: 28,
    atk: 6,
    def: 3,
    ac: 14,
    xp: 55,
    gold: 25,
    lootTable: [
      { itemId: 'iron_sword', chance: 0.3 },
      { itemId: 'health_potion', chance: 0.4 }
    ],
    icon: '💀',
    themeColor: '#cbd5e1',
    behaviorType: 'knight',
    statusEffects: []
  },

  shadow_assassin: {
    id: 'shadow_assassin',
    nameKey: 'enemy_assassin',
    nameEn: 'Eclipse Nightblade',
    nameTh: 'นักฆ่าเงาทมิฬ (Shadow Assassin)',
    descEn: 'A fanatical rogue wielding paired serrated daggers that rend arteries and inflict bleeding.',
    descTh: 'นักฆ่าลอบเร้นในเงามืด ใช้มีดสั้นคู่ฟันจุดตายทำให้เลือดไหลไม่หยุด',
    hp: 32,
    maxHp: 32,
    atk: 8,
    def: 2,
    ac: 15,
    xp: 85,
    gold: 55,
    lootTable: [
      { itemId: 'rogue_daggers', chance: 0.3 },
      { itemId: 'greater_health_potion', chance: 0.5 }
    ],
    icon: '🥷',
    themeColor: '#701a75',
    behaviorType: 'bandit',
    statusEffects: []
  },

  magma_fiend: {
    id: 'magma_fiend',
    nameKey: 'enemy_magma_fiend',
    nameEn: 'Molten Core Fiend',
    nameTh: 'ปีศาจแมกม่าเพลิง (Magma Fiend)',
    descEn: 'A creature of living fire and cracked volcanic rock. Exudes searing heat and burns foes.',
    descTh: 'อสูรหินภูเขาไฟที่มีลาวาไหลเวียน พ่นเปลวเพลิงแผดเผาให้ศัตรูติดสถานะเผาไหม้',
    hp: 48,
    maxHp: 48,
    atk: 9,
    def: 4,
    ac: 15,
    xp: 120,
    gold: 75,
    lootTable: [
      { itemId: 'greater_health_potion', chance: 0.6 },
      { itemId: 'aether_crystal_shard', chance: 0.4 }
    ],
    icon: '🔥',
    themeColor: '#ea580c',
    behaviorType: 'boss',
    statusEffects: []
  },

  abyssal_necromancer: {
    id: 'abyssal_necromancer',
    nameKey: 'enemy_necromancer',
    nameEn: 'Abyssal Necromancer',
    nameTh: 'เนโครแมนเซอร์แห่งความว่างเปล่า',
    descEn: 'A master of dark soulcraft chanting decaying curses that sap vitality and freeze blood.',
    descTh: 'ผู้บงการวิญญาณคนตาย ร่ายมนตร์เน่าเปื่อยและไอเย็นกัดกระดูกเพื่อแช่แข็งปาร์ตี้',
    hp: 55,
    maxHp: 55,
    atk: 9,
    def: 3,
    ac: 14,
    xp: 160,
    gold: 110,
    lootTable: [
      { itemId: 'mana_potion', chance: 1.0 },
      { itemId: 'greater_health_potion', chance: 0.8 }
    ],
    icon: '🧙‍♂️',
    themeColor: '#14532d',
    behaviorType: 'cultist',
    statusEffects: []
  },

  goblin_skirmisher: {
    id: 'goblin_skirmisher',
    nameKey: 'enemy_goblin_skirmisher',
    nameEn: 'Goblin Skirmisher',
    nameTh: 'พลจู่โจมก็อบลิน (Goblin Skirmisher)',
    descEn: 'A fast-moving goblin raider with spiked club and sling stones.',
    descTh: 'ก็อบลินกองหน้าเคลื่อนไหวว่องไว ใช้กระบองหนามและหนังสติ๊กหิน',
    hp: 18,
    maxHp: 18,
    atk: 5,
    def: 1,
    ac: 12,
    xp: 35,
    gold: 15,
    lootTable: [
      { itemId: 'health_potion', chance: 0.5 }
    ],
    icon: '👺',
    themeColor: '#16a34a',
    behaviorType: 'goblin',
    statusEffects: []
  },

  // NEW MONSTER TYPES (MOB & DUNGEON EXPANSION)
  cavern_slime: {
    id: 'cavern_slime',
    nameKey: 'enemy_cavern_slime',
    nameEn: 'Acid Cavern Slime',
    nameTh: 'สไลม์กรดถ้ำลึก (Cavern Slime)',
    descEn: 'An amorphous gelatinous ooze dripping with acidic enzymes that slow prey and dissolve armor.',
    descTh: 'ก้อนเมือกกรดมีชีวิตที่พ่นกรดกัดกร่อน ทำให้ศัตรูเคลื่อนไหวติดสถานะหนืดและทำลายเกราะ',
    hp: 22,
    maxHp: 22,
    atk: 5,
    def: 1,
    ac: 11,
    xp: 40,
    gold: 18,
    lootTable: [
      { itemId: 'antidote', chance: 0.6 },
      { itemId: 'health_potion', chance: 0.4 }
    ],
    icon: '🟢',
    themeColor: '#22c55e',
    behaviorType: 'slime',
    statusEffects: []
  },

  bone_archer: {
    id: 'bone_archer',
    nameKey: 'enemy_bone_archer',
    nameEn: 'Skeleton Bone Archer',
    nameTh: 'พลธนูโครงกระดูกโบราณ (Bone Archer)',
    descEn: 'An undead archer from the old kingdom firing barbed bone arrows that cause deep bleeding.',
    descTh: 'พลธนูผีดิบโบราณที่ยิงศรปลายกระดูกแหลมคม สร้างบาดแผลเลือดไหลอย่างรุนแรง',
    hp: 26,
    maxHp: 26,
    atk: 6,
    def: 2,
    ac: 13,
    xp: 50,
    gold: 25,
    lootTable: [
      { itemId: 'health_potion', chance: 0.5 },
      { itemId: 'iron_sword', chance: 0.2 }
    ],
    icon: '🏹',
    themeColor: '#64748b',
    behaviorType: 'archer',
    statusEffects: []
  },

  screech_harpy: {
    id: 'screech_harpy',
    nameKey: 'enemy_screech_harpy',
    nameEn: 'Stormcrest Harpy',
    nameTh: 'ฮาร์ปี้พายุเสียงหวีด (Stormcrest Harpy)',
    descEn: 'A winged predator of the high crags whose ear-piercing scream stuns and disorients entire parties.',
    descTh: 'อสูรมีปีกแห่งยอดเขาหิน ส่งเสียงกรีดร้องสะเทือนแก้วหู ทำให้เหยื่อติดสถานะมึนงง',
    hp: 36,
    maxHp: 36,
    atk: 7,
    def: 2,
    ac: 14,
    xp: 75,
    gold: 40,
    lootTable: [
      { itemId: 'greater_health_potion', chance: 0.5 },
      { itemId: 'mana_potion', chance: 0.5 }
    ],
    icon: '🦅',
    themeColor: '#3b82f6',
    behaviorType: 'harpy',
    statusEffects: []
  },

  cave_troll: {
    id: 'cave_troll',
    nameKey: 'enemy_cave_troll',
    nameEn: 'Mountain Cave Troll',
    nameTh: 'โทรลล์ยักษ์ถ้ำภูเขา (Cave Troll)',
    descEn: 'A hulking beast wielding a boulder club. Its heavy strikes shake the earth and knock heroes unconscious.',
    descTh: 'โทรลล์ยักษ์พละกำลังมหาศาล ฟาดกระบองหินแผ่นดินไหว ทำให้ติดสถานะมึนงงและกระแทกอย่างรุนแรง',
    hp: 75,
    maxHp: 75,
    atk: 9,
    def: 4,
    ac: 14,
    xp: 150,
    gold: 90,
    lootTable: [
      { itemId: 'greater_health_potion', chance: 0.8 },
      { itemId: 'steel_mail', chance: 0.4 }
    ],
    icon: '🧌',
    themeColor: '#4d7c0f',
    behaviorType: 'troll',
    statusEffects: []
  },

  ancient_lich: {
    id: 'ancient_lich',
    nameKey: 'enemy_ancient_lich',
    nameEn: 'Cursed Nether Lich',
    nameTh: 'ลิชคอร์รัปต์เนเธอร์ (Nether Lich)',
    descEn: 'An immortal spellcaster draped in void shrouds, casting freezing frost novas and soul-draining hexes.',
    descTh: 'จอมเวทอมตะร่างกระดูก ปลดปล่อยไอน้ำแข็งแช่แข็งและคำสาปกัดกร่อนพลังชีวิต',
    hp: 95,
    maxHp: 95,
    atk: 10,
    def: 4,
    ac: 15,
    xp: 240,
    gold: 180,
    lootTable: [
      { itemId: 'mana_potion', chance: 1.0 },
      { itemId: 'greater_health_potion', chance: 1.0 },
      { itemId: 'aether_crystal_shard', chance: 0.8 }
    ],
    icon: '💀',
    themeColor: '#7e22ce',
    behaviorType: 'lich',
    statusEffects: []
  },

  poisonous_basilisk: {
    id: 'poisonous_basilisk',
    nameKey: 'enemy_basilisk',
    nameEn: 'Obsidian Basilisk',
    nameTh: 'บาซิลิสก์เกล็ดดำ (Obsidian Basilisk)',
    descEn: 'A deadly 6-legged reptilian beast whose petrifying gaze inflicts severe viscous slowness and deadly venom.',
    descTh: 'กิ้งก่าพิษหกขาเกล็ดนิล สบตาสร้างสถานะหนืดคล้ายกลายเป็นหิน และพ่นพิษร้ายแรง',
    hp: 58,
    maxHp: 58,
    atk: 8,
    def: 4,
    ac: 15,
    xp: 130,
    gold: 85,
    lootTable: [
      { itemId: 'antidote', chance: 1.0 },
      { itemId: 'greater_health_potion', chance: 0.6 }
    ],
    icon: '🦎',
    themeColor: '#059669',
    behaviorType: 'basilisk',
    statusEffects: []
  }
};
