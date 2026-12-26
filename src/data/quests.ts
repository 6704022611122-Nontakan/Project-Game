/**
 * Chronicles of Aetheria - Quest System 2.0 (Multi-stage, Multi-approach, Fail-Forward)
 */

import { Quest } from '../types/game';

export const COMPREHENSIVE_QUESTS: Record<string, Quest> = {
  // Main Quest 1: Missing Villagers
  main_missing_villagers: {
    id: 'main_missing_villagers',
    titleEn: 'The Missing People of Eldermoor',
    titleTh: 'คนหายแห่งเอลเดอร์มัวร์',
    descEn: 'Four people followed a blue light into Aetherwood three nights ago. Bring them home.',
    descTh: 'สามคืนก่อน มีคนสี่คนเดินตามแสงสีครามเข้าป่าเอเธอร์วู้ดไป พาพวกเขากลับบ้าน',
    status: 'active',
    currentStage: 1,
    maxStages: 4,
    objectivesEn: [
      'Go into Aetherwood by the east gate',
      'Find Tomas, the scout who followed them',
      'Reach the crystal at the old altar',
      'Get past the Hollow Warden'
    ],
    objectivesTh: [
      'เข้าป่าเอเธอร์วู้ดทางประตูตะวันออก',
      'ตามหาโทมัส หน่วยสอดแนมที่ตามพวกเขาไป',
      'ไปให้ถึงคริสตัลที่แท่นบูชาเก่า',
      'ผ่านผู้พิทักษ์กลวงเปล่าไปให้ได้'
    ],
    completedObjectives: [],
    rewardXp: 250,
    rewardGold: 160,
    rewardItemId: 'aether_crystal_shard',
    isMainQuest: true,
    factionAlignments: [
      { factionId: 'village', change: 25 },
      { factionId: 'guild', change: 15 }
    ]
  },

  // Major Quest 2: The Broken Aether Seal
  major_broken_seal: {
    id: 'major_broken_seal',
    titleEn: 'The Leaking Vault',
    titleTh: 'ห้องใต้หอดูดาว',
    descEn: 'Blue light is leaking out of a vault under the ruined observatory. The Guild wants it dealt with.',
    descTh: 'มีแสงสีครามรั่วออกจากห้องใต้ซากหอดูดาวเก่า กิลด์อยากให้มีคนไปจัดการ',
    status: 'not_started',
    currentStage: 1,
    maxStages: 3,
    objectivesEn: [
      'Get through the vault door',
      'Find out what is leaking',
      'Decide who the light belongs to'
    ],
    objectivesTh: [
      'ผ่านประตูห้องเข้าไปให้ได้',
      'หาว่าอะไรรั่วออกมา',
      'ตัดสินว่าแสงนี้ควรเป็นของใคร'
    ],
    completedObjectives: [],
    rewardXp: 300,
    rewardGold: 220,
    rewardItemId: 'sunforged_halberd',
    isMainQuest: true,
    factionAlignments: [
      { factionId: 'guild', change: 20 },
      { factionId: 'village', change: 15 }
    ]
  },

  // Side Quest: Barnaby's Cargo & Smuggled Contraband
  side_lost_cargo: {
    id: 'side_lost_cargo',
    titleEn: 'Barnaby\'s Crate',
    titleTh: 'หีบของบาร์นาบี',
    descEn: 'Barnaby\'s wagon went into the ravine in Aetherwood. He is more worried about one crate than he should be.',
    descTh: 'เกวียนของบาร์นาบีตกหุบเหวในป่าเอเธอร์วู้ด เขาเป็นห่วงหีบใบหนึ่งมากกว่าที่ควรจะเป็น',
    status: 'not_started',
    currentStage: 1,
    maxStages: 2,
    objectivesEn: [
      'Find the wagon in the ravine',
      'Bring the crate back, and see what is inside'
    ],
    objectivesTh: [
      'หาเกวียนในหุบเหว',
      'นำหีบกลับมา แล้วดูว่าข้างในมีอะไร'
    ],
    completedObjectives: [],
    rewardXp: 120,
    rewardGold: 100,
    rewardItemId: 'greater_health_potion',
    isMainQuest: false,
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
