/**
 * Chronicles of Aetheria - Quest System 2.0 (Multi-stage, Multi-approach, Fail-Forward)
 */

import { Quest } from '../types/game';

export const COMPREHENSIVE_QUESTS: Record<string, Quest> = {
  // Main Quest 1: Missing Villagers
  main_missing_villagers: {
    id: 'main_missing_villagers',
    titleEn: 'The Missing Villagers of Eldermoor',
    titleTh: 'ชาวบ้านที่หายสาบสูญแห่งเอลเดอร์มัวร์',
    descEn: 'Investigate the disappearance of Eldermoor villagers who ventured into Aetherwood. Uncover the secret of the pulsing blue aether light and defeat the entity haunting the sacred grove.',
    descTh: 'สืบหาสาเหตุการหายตัวไปของชาวบ้านเอลเดอร์มัวร์ที่เดินละเมอเข้าไปในป่าเอเธอร์วู้ด และเปิดโปงความลับของแสงสีครามปริศนาพร้อมปราบอสูรที่ยึดครองลานหินศักดิ์สิทธิ์',
    status: 'active',
    currentStage: 1,
    maxStages: 4,
    objectivesEn: [
      'Enter Aetherwood through the village gate',
      'Investigate beast tracks and rescue woodsman Tomas',
      'Reach the ancient Aether Crystal grove',
      'Defeat The Hollow Warden and reclaim the Aether fragment'
    ],
    objectivesTh: [
      'เดินทางผ่านประตูค่ายเข้าสู่ป่าเอเธอร์วู้ด',
      'ตรวจสอบร่องรอยอสูรและช่วยเหลือโทมัส คนตัดไม้',
      'มุ่งหน้าสู่ลานหินแท่นบูชาคริสตัลโบราณ',
      'ปราบผู้พิทักษ์กลวงเปล่า (The Hollow Warden) และกอบกู้เศษเสี้ยวคริสตัล'
    ],
    completedObjectives: [],
    rewardXp: 250,
    rewardGold: 160,
    rewardItemId: 'aether_crystal_shard',
    isMainQuest: true,
    stages: [
      {
        stageNumber: 1,
        titleEn: 'Crossing the Ironwood Perimeter',
        titleTh: 'ก้าวข้ามแนวเขตป่าไอรอนวู้ด',
        descriptionEn: 'Enter the misty fringe of Aetherwood. Choose how to navigate the thick underbrush.',
        descriptionTh: 'ก้าวเข้าสู่ชายป่าเอเธอร์วู้ดที่ปกคลุมด้วยไอหมอก เลือกวิธีการนำทางฝ่าดงสนหนาทึบ',
        isCompleted: false,
        approaches: [
          {
            id: 'ranger_trail',
            nameEn: 'Ranger Trailfinding',
            nameTh: 'แกะรอยตามสัญชาตญาณพรานป่า',
            tag: '[Ranger / Elf / Scout]',
            descriptionEn: 'Bypass thorny briars and hostile wolf nests entirely.',
            descriptionTh: 'หลบเลี่ยงพงหนามและรังหมาป่าได้อย่างสมบูรณ์แบบ'
          },
          {
            id: 'fighter_vanguard',
            nameEn: 'Armored Vanguard',
            nameTh: 'บุกทะลวงด้วยเกราะหนา',
            tag: '[Fighter / Paladin]',
            descriptionEn: 'Smash through brush with shield raised, ready for any beast ambush.',
            descriptionTh: 'ใช้โล่หนาและอาวุธกรุยทาง พร้อมรับมือการซุ่มโจมตีของสัตว์ร้าย',
            failForwardCostEn: 'Takes minor scratch damage (-5 HP) but holds defensive line.',
            failForwardCostTh: 'ได้รับรอยขีดข่วนเล็กน้อย (-5 HP) แต่ยึดแนวรบได้อย่างมั่นคง'
          },
          {
            id: 'wizard_detect',
            nameEn: 'Detect Aether Currents',
            nameTh: 'ตรวจจับกระแสคลื่นเวทเอเธอร์',
            tag: '[Wizard / Scholar]',
            descriptionEn: 'Follow the harmonic resonant vibrations in the air toward the disturbance.',
            descriptionTh: 'ตรวจจับและติดตามคลื่นสะท้อนเวทมนตร์ในอากาศตรงไปยังจุดกำเนิดแสง'
          }
        ]
      },
      {
        stageNumber: 2,
        titleEn: 'The Captured Woodsman',
        titleTh: 'คนตัดไม้ที่ถูกจับกุม',
        descriptionEn: 'Tomas is pinned beneath a fallen log surrounded by corrupted beasts.',
        descriptionTh: 'โทมัสติดอยู่ใต้ซากท่อนซุงโดยมีฝูงหมาป่าผลึกคริสตัลล้อมรอบ',
        isCompleted: false,
        approaches: [
          {
            id: 'rogue_distract',
            nameEn: 'Silent Ambush & Extraction',
            nameTh: 'เบี่ยงเบนความสนใจและเข้าช่วยเงียบๆ',
            tag: '[Rogue / Halfling]',
            descriptionEn: 'Throw pebbles to lure the alpha away, cut Tomas free quietly.',
            descriptionTh: 'ขว้างก้อนหินล่อจ่าฝูงออกไป แล้วตัดเชือกช่วยโทมัสออกมาอย่างเงียบเชียบ'
          },
          {
            id: 'cleric_radiance',
            nameEn: 'Radiant Turn Undead / Ward',
            nameTh: 'ส่องแสงศักดิ์สิทธิ์ขับไล่',
            tag: '[Cleric / Holy]',
            descriptionEn: 'Channel sacred light to blind and scare the beasts off without blood.',
            descriptionTh: 'ปลดปล่อยแสงศักดิ์สิทธิ์ทำให้สัตว์ร้ายตาพร่าและเตลิดหนีไป'
          }
        ]
      },
      {
        stageNumber: 3,
        titleEn: 'The Overgrown Altar',
        titleTh: 'แท่นบูชาหินโบราณ',
        descriptionEn: 'Decipher the containment runes or smash the crystal conduit.',
        descriptionTh: 'ถอดรหัสอักขระกักขังหรือทำลายท่อนำส่งพลังงานผลึก',
        isCompleted: false
      },
      {
        stageNumber: 4,
        titleEn: 'The Final Reckoning',
        titleTh: 'การตัดสินขั้นสุดท้าย',
        descriptionEn: 'Defeat The Hollow Warden and decide the fate of the Core Shard.',
        descriptionTh: 'ปราบผู้พิทักษ์กลวงเปล่าและตัดสินใจว่าจะเก็บหรือชำระล้างผลึกแกนกลาง',
        isCompleted: false
      }
    ],
    factionAlignments: [
      { factionId: 'village', change: 25 },
      { factionId: 'guild', change: 15 }
    ]
  },

  // Major Quest 2: The Broken Aether Seal
  major_broken_seal: {
    id: 'major_broken_seal',
    titleEn: 'The Broken Aether Seal',
    titleTh: 'ผนึกเอเธอร์ที่แตกสลาย',
    descEn: 'An ancient subterranean ward keeping celestial cataclysms at bay has cracked beneath the ruins. Multiple factions vie for its fragments, while raw chaotic energy spills into the countryside.',
    descTh: 'มหาผนึกโบราณใต้ซากวิหารที่เคยกักขังพลังภัยพิบัติแห่งสวรรค์ได้แตกร้าว พลังงานโกลาหลไหลทะลักสู่แผ่นดิน ขณะที่กลุ่มอำนาจต่างๆ จ้องจะชิงเศษเสี้ยวไปครอง',
    status: 'active',
    currentStage: 1,
    maxStages: 3,
    objectivesEn: [
      'Infiltrate or gain entrance to the Restricted Vault',
      'Investigate the cracked Runestone array',
      'Stabilize, purge, or harness the Aether Nexus'
    ],
    objectivesTh: [
      'หาทางเข้าสู่ห้องนิรภัยเขตหวงห้ามใต้ซากโบราณ',
      'ตรวจสอบโครงข่ายศิลาอักขระที่แตกร้าว',
      'ผนึกเสถียรภาพ, ชำระล้าง, หรือดูดซับพลังงานแกนกลางเอเธอร์'
    ],
    completedObjectives: [],
    rewardXp: 300,
    rewardGold: 220,
    rewardItemId: 'sunforged_halberd',
    isMainQuest: true,
    stages: [
      {
        stageNumber: 1,
        titleEn: 'Breaching the Subterranean Vault',
        titleTh: 'การเจาะเข้าสู่ห้องนิรภัยใต้ดิน',
        descriptionEn: 'The vault is sealed with dwarven locks and guarded by enchanted wardens. Choose your party’s angle of approach.',
        descriptionTh: 'ประตูห้องนิรภัยถูกปิดตายด้วยกลไกคนแคระและมีองครักษ์มนตราเฝ้าอยู่ จงเลือกกลยุทธ์ของปาร์ตี้คุณ',
        isCompleted: false,
        approaches: [
          {
            id: 'wizard_resonance',
            nameEn: 'Wizard: Arcane Harmonic Resonator',
            nameTh: 'จอมเวท: สั่นพ้องคลื่นเสียงเวทมนตร์',
            tag: '[Wizard / Arcane Scholar]',
            descriptionEn: 'Tune your magical focus to match the seal frequency, bypassing the locking wards without triggering traps.',
            descriptionTh: 'ปรับความถี่สมาธิเวทมนตร์ให้ตรงกับวงแหวนผนึก เปิดประตูโดยไม่กระตุ้นกับดัก',
            failForwardCostEn: 'Consumes 12 MP and triggers a minor arcane backlash (3 Shock damage).'
          },
          {
            id: 'rogue_infiltrate',
            nameEn: 'Rogue: Skeleton Picks & Shadow Sneak',
            nameTh: 'โร้ก: กุญแจผีและการย่องผ่านเงามืด',
            tag: '[Rogue / Outcast]',
            descriptionEn: 'Pick the intricate three-tumbler lock while slipping past the stone sentry’s line of sight.',
            descriptionTh: 'สะเดาะกลอนสามชั้นอันซับซ้อนพร้อมทั้งเบี่ยงตัวหลบสายตายามศิลา',
            failForwardCostEn: 'Snapped pick! Costs 20 Gold in tools and raises dungeon alertness.'
          },
          {
            id: 'cleric_purify',
            nameEn: 'Cleric: Sacred Consecration Prayer',
            nameTh: 'เคลริก: บทสวดชำระล้างสิ่งแปดเปื้อน',
            tag: '[Cleric / Paladin]',
            descriptionEn: 'Invoke the Radiant Dawn to burn away the corrupted sludge jamming the hinge gears.',
            descriptionTh: 'อัญเชิญแสงแห่งรุ่งอรุณเผาผลาญเมือกทมิฬที่เกาะกุมเฟืองประตูหิน'
          },
          {
            id: 'fighter_vanguard',
            nameEn: 'Fighter: Shield-Wall Breach',
            nameTh: 'ไฟเตอร์: ใช้โล่กระแทกและตั้งแนวป้องกัน',
            tag: '[Fighter / Dwarf / Clan Warrior]',
            descriptionEn: 'Sledgehammer the rusted hinges while guarding scholars with a heavy shield wall.',
            descriptionTh: 'ใช้ค้อนศึกกระแทกบานพับขึ้นสนิม พร้อมยกโล่กำบังนักวิจัยจากเศษหินถล่ม',
            failForwardCostEn: 'Shield takes heavy dents (-1 AC until rest) but forces the iron gates open!'
          },
          {
            id: 'syndicate_smuggle_key',
            nameEn: 'Syndicate Favor: Smuggled Master Key',
            nameTh: 'บารมีสมาคมเงามืด: ดอกกุญแจผีนำเข้าพิเศษ',
            tag: '[Black Hollow Rep >= 10]',
            requiredFaction: { factionId: 'outlaws', minRep: 10 },
            descriptionEn: 'Use a contraband key stamped with the Baron’s signet to open the maintenance sluice.',
            descriptionTh: 'ใช้กุญแจเถื่อนที่ประทับตราของบารอนเปิดเข้าทางท่อระบายน้ำลับอย่างง่ายดาย'
          },
          {
            id: 'scholar_glyphs',
            nameEn: 'Scholar Background: Ancient Glyph Decryption',
            nameTh: 'ภูมิหลังนักวิชาการ: ถอดรหัสอักขระปฐมกาล',
            tag: '[Scholar / Dragonborn]',
            descriptionEn: 'Recognize the archaic draconic phonetics on the keystone to speak the secret passage passphrase.',
            descriptionTh: 'จดจำเสียงอ่านมังกรโบราณบนศิลาเอก และเอ่ยรหัสลับเปิดทางได้อย่างสง่างาม'
          }
        ]
      },
      {
        stageNumber: 2,
        titleEn: 'The Destabilized Core Chamber',
        titleTh: 'ห้องแกนพลังงานที่เสียสมดุล',
        descriptionEn: 'Violent aether sparks arc across the obsidian ceiling. Repair the conduits or extract the core.',
        descriptionTh: 'ประกายสายฟ้าเอเธอร์ฟาดเปรี้ยงปร้างไปทั่วเพดานหินออบซิเดียน ต้องซ่อมแซมท่อส่งหรือถอดแกนพลังงาน',
        isCompleted: false
      },
      {
        stageNumber: 3,
        titleEn: 'Nexus Equilibrium',
        titleTh: 'ดุลยภาพแห่งเน็กซัส',
        descriptionEn: 'Decide whether to dedicate the restored seal to the Adventurers Guild, sell access to the Syndicate, or let the village use its energy for warming hearths.',
        descriptionTh: 'ตัดสินใจว่าจะมอบผนึกที่ซ่อมเสร็จให้กิลด์นักผจญภัยดูแล ขายสัมปทานให้สมาคมเงามืด หรือยกพลังงานให้ชาวบ้านใช้สอย',
        isCompleted: false
      }
    ],
    factionAlignments: [
      { factionId: 'guild', change: 20 },
      { factionId: 'village', change: 15 }
    ]
  },

  // Side Quest: Barnaby's Cargo & Smuggled Contraband
  side_lost_cargo: {
    id: 'side_lost_cargo',
    titleEn: 'Barnaby\'s Lost Cargo & Syndicate Contraband',
    titleTh: 'สินค้าที่สูญหายของบาร์นาบีและของเถื่อนสมาคม',
    descEn: 'Recover Barnaby\'s brass-bound trade crate from the ravine wagon wreck. When opened, it reveals not only wool and spices, but smuggled black market crystals bearing the mark of Black Hollow.',
    descTh: 'เก็บกู้หีบสินค้าทองเหลืองของบาร์นาบีจากซากเกวียนตกเหว เมื่อเปิดดูจะพบว่านอกจากขนสัตว์และเครื่องเทศแล้ว ยังมีผลึกคริสตัลเถื่อนประทับตราสมาคมเงามืดซุกซ่อนอยู่ด้วย',
    status: 'active',
    currentStage: 1,
    maxStages: 2,
    objectivesEn: [
      'Locate the overturned wagon in the ravine',
      'Decide whether to return the cargo to Barnaby, deliver contraband to Syndicate, or seize for Guild'
    ],
    objectivesTh: [
      'ค้นหาซากเกวียนที่พลิกคว่ำในหุบเหว',
      'ตัดสินใจว่าจะนำสินค้าไปคืนบาร์นาบี, ส่งมอบให้สมาคมเงามืด, หรือยึดเข้ากิลด์นักผจญภัย'
    ],
    completedObjectives: [],
    rewardXp: 120,
    rewardGold: 100,
    rewardItemId: 'greater_health_potion',
    isMainQuest: false,
    stages: [
      {
        stageNumber: 1,
        titleEn: 'Ravine Search',
        titleTh: 'การค้นหาในหุบเหว',
        descriptionEn: 'Locate the wreckage amidst jagged rocks and scavenging basilisks.',
        descriptionTh: 'ตามหาซากเกวียนท่ามกลางโขดหินแหลมคมและอสูรบาซิลิสก์',
        isCompleted: false
      },
      {
        stageNumber: 2,
        titleEn: 'The Moral Disposition',
        titleTh: 'การเลือกฝ่ายและศีลธรรม',
        descriptionEn: 'Three parties want this crate. Your choice alters faction standing permanently.',
        descriptionTh: 'สามกลุ่มอำนาจต้องการหีบนี้ การตัดสินใจของคุณจะเปลี่ยนความสัมพันธ์ของฝ่ายต่างๆ ถาวร',
        isCompleted: false,
        approaches: [
          {
            id: 'return_barnaby',
            nameEn: 'Return to Honest Barnaby',
            nameTh: 'คืนสินค้าให้บาร์นาบีผู้ซื่อสัตย์',
            tag: '[Lawful / Village +25]',
            descriptionEn: 'Barnaby is moved to tears and offers lifetime discounts at his stall.',
            descriptionTh: 'บาร์นาบีซาบซึ้งจนน้ำตาซึมและมอบส่วนลดร้านค้าถาวร'
          },
          {
            id: 'fence_syndicate',
            nameEn: 'Fence to the Black Hollow Syndicate',
            nameTh: 'ส่งขายให้สมาคมเงามืดแบล็คฮอลโลว์',
            tag: '[Outlaw / Syndicate +30 / Gold 250]',
            descriptionEn: 'The Baron rewards your loyalty with heavy pouches of coin and contraband daggers.',
            descriptionTh: 'บารอนตบรางวัลความภักดีด้วยเหรียญทองก้อนโตและกริชตลาดมืดชั้นยอด'
          },
          {
            id: 'turn_in_guild',
            nameEn: 'Confiscate & Turn In to Adventurers Guild',
            nameTh: 'ยึดเป็นของกลางและส่งมอบให้กิลด์',
            tag: '[Guild +30 / Outlaw -25]',
            descriptionEn: 'Valdis commends your integrity and issues a formal commendation medal.',
            descriptionTh: 'วัลดิสยกย่องความซื่อตรงของคุณและมอบเหรียญเชิดชูเกียรติแห่งกิลด์'
          }
        ]
      }
    ]
  },

  // =========================================================================
  // COMPANION PERSONAL QUESTS (Phase 5)
  // =========================================================================

  quest_aria_vanguard: {
    id: 'quest_aria_vanguard',
    titleEn: 'Aria: The Standard of the Silver Vanguard',
    titleTh: 'อาเรีย: ธงศึกแห่งกองพันซิลเวอร์แวนการ์ด',
    descEn: 'Help Aria retrieve the blessed silver standard of her fallen vanguard legion from the corrupted crypt in Black Hollow.',
    descTh: 'ช่วยเหลืออาเรียกอบกู้ธงศึกศักดิ์สิทธิ์ของกองพันซิลเวอร์แวนการ์ดที่ตกหล่นอยู่ในสุสานแปดเปื้อนใต้แบล็คฮอลโลว์',
    status: 'not_started',
    currentStage: 1,
    maxStages: 2,
    objectivesEn: [
      'Inquire with the Guild Outpost about the last battle of the Vanguard',
      'Recover the Silver Standard from the Crypt of the Fallen'
    ],
    objectivesTh: [
      'สอบถามกิลด์นักผจญภัยเกี่ยวกับสมรภูมิสุดท้ายของกองพันแวนการ์ด',
      'กอบกู้ธงศึกเงินตราจากสุสานแห่งผู้ล่วงลับ'
    ],
    completedObjectives: [],
    rewardXp: 300,
    rewardGold: 150,
    rewardItemId: 'steel_mail',
    isMainQuest: false,
    isCompanionQuest: true,
    companionId: 'aria'
  },

  quest_kael_grimoire: {
    id: 'quest_kael_grimoire',
    titleEn: 'Kael: The Forbidden Starlight Grimoire',
    titleTh: 'เคล: คัมภีร์ดาราต้องห้าม',
    descEn: 'Kael seeks the lost pages of his astronomical research sealed inside the Ancient Ruins before dark cultists desecrate it.',
    descTh: 'เคลต้องการค้นหาบันทึกการวิจัยดาราศาสตร์ที่สูญหายในซากปรักหักพังโบราณ ก่อนที่ลัทธิมืดจะนำไปใช้บิดเบือนพลัง',
    status: 'not_started',
    currentStage: 1,
    maxStages: 2,
    objectivesEn: [
      'Search the sunken library in Ancient Ruins',
      'Neutralize the arcane ward and decode the starlight runes'
    ],
    objectivesTh: [
      'สำรวจห้องสมุดใต้พิภพในซากปรักหักพังโบราณ',
      'ปลดผนึกม่านมนตราและถอดรหัสอักขระดวงดาว'
    ],
    completedObjectives: [],
    rewardXp: 280,
    rewardGold: 140,
    rewardItemId: 'apprentice_staff',
    isMainQuest: false,
    isCompanionQuest: true,
    companionId: 'kael'
  },

  quest_mira_heist: {
    id: 'quest_mira_heist',
    titleEn: 'Mira: The Baron’s Secret Vault',
    titleTh: 'มิร่า: ตู้นิรภัยลับของบารอน',
    descEn: 'Infiltrate the secret treasury of the Black Hollow Syndicate to reclaim Mira’s stolen family heirloom pendant.',
    descTh: 'ลอบเร้นเข้าสู่คลังสมบัติลับของสมาคมเงามืดเพื่อชิงจี้ประจำตระกูลที่ถูกบารอนริบไปคืนมา',
    status: 'not_started',
    currentStage: 1,
    maxStages: 2,
    objectivesEn: [
      'Pick the lock to the Baron’s private counting room',
      'Disarm the poisoned dart trap and recover the heirloom'
    ],
    objectivesTh: [
      'สะเดาะกลอนเข้าสู่ห้องทำงานส่วนตัวของบารอน',
      'ปลดกับดักลูกดอกพิษและกอบกู้จี้ประจำตระกูล'
    ],
    completedObjectives: [],
    rewardXp: 300,
    rewardGold: 220,
    rewardItemId: 'rogue_daggers',
    isMainQuest: false,
    isCompanionQuest: true,
    companionId: 'mira'
  },

  quest_tomas_redemption: {
    id: 'quest_tomas_redemption',
    titleEn: 'Tomas: The Beast of Whispering Grove',
    titleTh: 'โทมัส: อสูรแห่งป่ากระซิบ',
    descEn: 'Tomas must face the Alpha Shadowstalker that decimated his logging party and prove his survival was not cowardice.',
    descTh: 'โทมัสต้องเผชิญหน้ากับจ่าฝูงหมาป่าเงาที่เคยทำลายขบวนคนตัดไม้ เพื่อพิสูจน์เกียรติยศและชำระบาดแผลในใจ',
    status: 'not_started',
    currentStage: 1,
    maxStages: 2,
    objectivesEn: [
      'Track the beast trail deep into Whispering Grove',
      'Defeat the Alpha Shadowstalker and cleanse the den'
    ],
    objectivesTh: [
      'แกะรอยกรงเล็บอสูรลึกเข้าไปในป่ากระซิบ',
      'ปราบจ่าฝูงหมาป่าเงาและชำระล้างรังอสูร'
    ],
    completedObjectives: [],
    rewardXp: 260,
    rewardGold: 120,
    rewardItemId: 'leather_armor',
    isMainQuest: false,
    isCompanionQuest: true,
    companionId: 'tomas'
  },

  quest_boran_shrine: {
    id: 'quest_boran_shrine',
    titleEn: 'Boran: The Defiled Clan Hearth',
    titleTh: 'โบราน: แท่นบูชาเพลิงศักดิ์สิทธิ์ที่แปดเปื้อน',
    descEn: 'Cleanse the defiled altar in the Sunken Citadel and consecrate the ancestral dwarf hammer in sacred aether flame.',
    descTh: 'ชำระล้างแท่นบูชาที่ถูกปีศาจครอบงำในปราการใต้พิภพ และทำพิธีประสิทธิ์ประสาทค้อนคนแคระบรรพชน',
    status: 'not_started',
    currentStage: 1,
    maxStages: 2,
    objectivesEn: [
      'Reach the subterranean dwarven chapel',
      'Perform the sacred rite of purification against the fiend'
    ],
    objectivesTh: [
      'เดินทางสู่วิหารคนแคระใต้พิภพ',
      'ประกอบพิธีชำระล้างศักดิ์สิทธิ์และขับไล่ปีศาจ'
    ],
    completedObjectives: [],
    rewardXp: 320,
    rewardGold: 180,
    rewardItemId: 'steel_mail',
    isMainQuest: false,
    isCompanionQuest: true,
    companionId: 'boran'
  },

  quest_lyra_hex: {
    id: 'quest_lyra_hex',
    titleEn: 'Lyra: The Dragonfrost Catalyst',
    titleTh: 'ไลรา: ตัวเร่งมนตรามังกรน้ำแข็ง',
    descEn: 'Gather the rare frostbloom petals in the Corrupted Scar to complete Lyra’s restorative Eternal Frost Elixir.',
    descTh: 'เก็บเกี่ยวดอกบัวน้ำแข็งหายากในรอยแยกแปดเปื้อนเพื่อสกัดน้ำยาแช่แข็งนิรันดร์รักษาคำสาป',
    status: 'not_started',
    currentStage: 1,
    maxStages: 2,
    objectivesEn: [
      'Search the freezing cavern within the Corrupted Scar',
      'Distill the elixir and protect the cauldron from shadowy shades'
    ],
    objectivesTh: [
      'สำรวจถ้ำเยือกแข็งในรอยแยกแปดเปื้อน',
      'กลั่นน้ำยามนตราและปกป้องหม้อต้มจากเงาปีศาจ'
    ],
    completedObjectives: [],
    rewardXp: 290,
    rewardGold: 160,
    rewardItemId: 'potion_iron_skin',
    isMainQuest: false,
    isCompanionQuest: true,
    companionId: 'lyra'
  },

  quest_eldor_chronos: {
    id: 'quest_eldor_chronos',
    titleEn: 'Eldor: The Mending of the Chrono-Hourglass',
    titleTh: 'เอลดอร์: การซ่อมแซมนาฬิกาทรายแห่งกาลเวลา',
    descEn: 'Eldor requires temporal quartz crystals from the Sunken Citadel to repair his precognitive hourglass.',
    descTh: 'เอลดอร์ต้องการผลึกควอตซ์กาลเวลาจากปราการซันเคนเพื่อซ่อมแซมนาฬิกาทรายหยั่งรู้อนาคต',
    status: 'not_started',
    currentStage: 1,
    maxStages: 2,
    objectivesEn: [
      'Retrieve the temporal sand from the high terrace altar',
      'Cast the chronomantic stabilization spell'
    ],
    objectivesTh: [
      'เก็บกู้ทรายกาลเวลาจากแท่นบูชาบนระเบียงสูง',
      'ร่ายมนตร์จัดสมดุลการไหลเวียนของกระแสเวลา'
    ],
    completedObjectives: [],
    rewardXp: 310,
    rewardGold: 170,
    rewardItemId: 'mana_potion',
    isMainQuest: false,
    isCompanionQuest: true,
    companionId: 'eldor'
  },

  quest_grok_honor: {
    id: 'quest_grok_honor',
    titleEn: 'Grok: The Trial of the Ancestral Boar',
    titleTh: 'กร็อก: บททดสอบหมูป่ายักษ์แห่งบรรพชน',
    descEn: 'Accompany Grok to the highland crags where he must prove his warrior spirit without dishonorable tricks.',
    descTh: 'ร่วมเดินทางกับกร็อกสู่ยอดเขาศิลาเพื่อรับบททดสอบความแข็งแกร่งของนักรบออร์คอย่างสมเกียรติ',
    status: 'not_started',
    currentStage: 1,
    maxStages: 2,
    objectivesEn: [
      'Challenge the Great Highland Behemoth in single combat',
      'Spare the wounded cub and earn the blessing of the spirits'
    ],
    objectivesTh: [
      'ประลองพลังกับอสูรยักษ์แห่งขุนเขาตัวต่อตัว',
      'ไว้ชีวิตลูกสัตว์ที่บาดเจ็บและรับพรอันศักดิ์สิทธิ์จากบรรพชน'
    ],
    completedObjectives: [],
    rewardXp: 300,
    rewardGold: 150,
    rewardItemId: 'iron_sword',
    isMainQuest: false,
    isCompanionQuest: true,
    companionId: 'grok'
  },

  quest_roland_torch: {
    id: 'quest_roland_torch',
    titleEn: 'Roland: The Charting of the Abyssal Sluice',
    titleTh: 'โรแลนด์: การทำแผนที่ทางน้ำใต้พิภพ',
    descEn: 'Help Roland blaze a trail with his everlasting torch through the subterranean waterways beneath the citadel.',
    descTh: 'ช่วยโรแลนด์จุดคบเพลิงนำทางและทำแผนที่ทางน้ำลับใต้ดินที่เชื่อมต่อไปยังใจกลางปราการ',
    status: 'not_started',
    currentStage: 1,
    maxStages: 2,
    objectivesEn: [
      'Light the three ancient beacon pyres in the waterway',
      'Complete the master cartographic chart of the underground'
    ],
    objectivesTh: [
      'จุดคบเพลิงสัญญาณโบราณ 3 จุดในอุโมงค์ทางน้ำ',
      'เขียนแผนที่ทางน้ำใต้พิภพฉบับสมบูรณ์'
    ],
    completedObjectives: [],
    rewardXp: 280,
    rewardGold: 140,
    rewardItemId: 'adventurers_lantern',
    isMainQuest: false,
    isCompanionQuest: true,
    companionId: 'roland'
  }
};
