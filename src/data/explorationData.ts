/**
 * Chronicles of Aetheria - Exploration, Living World & Social Data Catalog
 * Phase 7: Rumors, Clues, Mysteries, World Event Chains, and Faction Politics
 */

import { 
  InvestigationClue, 
  Mystery, 
  WorldEventChain, 
  FactionDiplomacyRecord, 
  ExplorationState 
} from '../types/worldState';

export interface GatherableRumor {
  id: string;
  titleEn: string;
  titleTh: string;
  speakerEn: string;
  speakerTh: string;
  textEn: string;
  textTh: string;
  regionId: string;
  requiredGold: number;
  unlockedLocationId?: string;
  unlockedShortcutId?: string;
  unlockedClueId?: string;
  factionAffinity?: string;
  minFactionRep?: number;
}

export const GATHERABLE_RUMORS: Record<string, GatherableRumor> = {
  rumor_smuggler_cove: {
    id: 'rumor_smuggler_cove',
    titleEn: 'The Submerged Smuggler Haven',
    titleTh: 'ท่าลับใต้หุบผาของพวกกองโจร',
    speakerEn: 'Underground Courier Dirk',
    speakerTh: 'เดิร์ก สายส่งสารโลกมืด',
    textEn: 'Behind the waterfall at Widow’s Drop, there is a hidden mooring where the Whispering Baron unloads contraband without paying the Guild toll.',
    textTh: 'หลังม่านน้ำตกที่ถ้ำแม่ม่ายสังหาร มีท่าเทียบเรือลับที่บารอนใช้ขนของเถื่อนโดยไม่เสียภาษีให้กิลด์',
    regionId: 'black_hollow',
    requiredGold: 15,
    unlockedLocationId: 'loc_black_hollow_tunnel',
    unlockedShortcutId: 'shortcut_black_hollow_cove',
    factionAffinity: 'outlaws',
    minFactionRep: 5
  },
  rumor_corrupted_spring: {
    id: 'rumor_corrupted_spring',
    titleEn: 'Midnight Glow at Eastern Well',
    titleTh: 'แสงเรืองประหลาดที่บ่อน้ำตะวันออก',
    speakerEn: 'Myrtle the Herbalist',
    speakerTh: 'เมอร์เทิล นักสมุนไพร',
    textEn: 'The medicinal herbs around the eastern wellspring are turning violet. Someone saw a cloaked figure drop a vial into the water at midnight.',
    textTh: 'สมุนไพรรอบบ่อน้ำตะวันออกเริ่มเปลี่ยนเป็นสีม่วงคล้ำ... มีคนเห็นเงาในผ้าคลุมหยดน้ำยาบางอย่างลงในบ่อตอนเที่ยงคืน',
    regionId: 'eldermoor',
    requiredGold: 10,
    unlockedClueId: 'clue_glowing_residue'
  },
  rumor_dwarf_vault: {
    id: 'rumor_dwarf_vault',
    titleEn: 'The Lost Titan Vault of Astralis',
    titleTh: 'ห้องนิรภัยคนแคระโบราณแห่งแอสตราลิส',
    speakerEn: 'Old Miner Torvald',
    speakerTh: 'ทอร์วัลด์ คนเหมืองเฒ่า',
    textEn: 'The dwarven miners carved a vault beneath the ancient ruins. If you align the three celestial levers, the door of star-iron swings open!',
    textTh: 'คนแคระยุคก่อนเคยเจาะห้องนิรภัยไว้ใต้ซากปรักหักพังแอสตราลิส หากหมุนคันโยกดาราศาสตร์ทั้งสามให้ตรง ประตูเหล็กดวงดาวจะเปิดออก!',
    regionId: 'ancient_ruins',
    requiredGold: 20,
    unlockedClueId: 'clue_dwarf_starmap'
  },
  rumor_syndicate_informant: {
    id: 'rumor_syndicate_informant',
    titleEn: 'The Raven with the Golden Ring',
    titleTh: 'อีกาคาบแหวนทองคำ',
    speakerEn: 'Barnaby the Merchant',
    speakerTh: 'บาร์นาบี พ่อค้าเร่',
    textEn: 'Every time my supply wagons get ambushed on the forest road, a black raven takes wing from the village watchtower. Someone inside Eldermoor is passing signals!',
    textTh: 'ทุกครั้งที่ขบวนเกวียนของข้าถูกปล้นบนทางป่า อีกาดำจะบินขึ้นจากหอสังเกตการณ์หมู่บ้านเสมอ... มีคนในเอลเดอร์มัวร์ส่งสัญญาณให้พวกโจร!',
    regionId: 'eldermoor',
    requiredGold: 15,
    unlockedClueId: 'clue_raven_feathers'
  },
  rumor_blight_core: {
    id: 'rumor_blight_core',
    titleEn: 'Heart of the Cerulean Overgrowth',
    titleTh: 'แก่นกลางของม่านหมอกสีคราม',
    speakerEn: 'Guildmaster Valdis',
    speakerTh: 'กิลด์มาสเตอร์วัลดิส',
    textEn: 'Our rangers tracked the crystalline corruption back to a pulsing abyssal spore core deep in the Corrupted Scar. Destroying it will weaken beasts across the realm.',
    textTh: 'พรานตรวจการของเราแกะรอยความเสื่อมทรามไปจนถึงแก่นสปอร์คริสตัลในรอยแยกทมิฬ หากทำลายมันได้ สัตว์ร้ายทั่วทวีปจะอ่อนกำลังลง',
    regionId: 'guild_outpost',
    requiredGold: 25,
    unlockedClueId: 'clue_cult_spore_sample',
    factionAffinity: 'guild',
    minFactionRep: 10
  }
};

export const CANONICAL_CLUES: Record<string, InvestigationClue> = {
  clue_glowing_residue: {
    id: 'clue_glowing_residue',
    mysteryId: 'mystery_corrupted_spring',
    titleEn: 'Iridescent Cerulean Residue',
    titleTh: 'คราบผลึกสีครามเรืองแสง',
    descEn: 'A greasy, violet-blue chemical film clinging to the stones around the eastern wellspring. Emits a faint aether hum.',
    descTh: 'ฟิล์มสารเคมีสีม่วงครามที่เกาะอยู่ตามขอบหินบ่อน้ำตะวันออก ปล่อยเสียงสั่นสะเทือนเวทมนตร์แผ่วเบา',
    category: 'environmental',
    locationId: 'loc_eldermoor_wells',
    discoveredAt: 0,
    icon: '🧪'
  },
  clue_cult_vial: {
    id: 'clue_cult_vial',
    mysteryId: 'mystery_corrupted_spring',
    titleEn: 'Shattered Obsidian Vial',
    titleTh: 'เศษขวดยาแก้วภูเขาไฟสีดำ',
    descEn: 'Black glass fragments stamped with the insignia of the Corrupted Crystal Order. Traces of concentrated aether rot remain inside.',
    descTh: 'เศษแก้วสีดำประทับตราลัทธิผลึกทมิฬ ภายในยังมีคราบสารพิษเอเธอร์เข้มข้นหลงเหลืออยู่',
    category: 'physical_evidence',
    locationId: 'loc_eldermoor_wells',
    discoveredAt: 0,
    icon: '⚗️'
  },
  clue_muddy_footprint: {
    id: 'clue_muddy_footprint',
    mysteryId: 'mystery_corrupted_spring',
    titleEn: 'Hobnailed Boot Print',
    titleTh: 'รอยรองเท้าบูทตอกหมุดโลหะ',
    descEn: 'A distinctive heavy footprint heading toward the southern outskirts. Matches footwear worn by mercenary deserters.',
    descTh: 'รอยเท้าหนักมุ่งหน้าไปทางชานเมืองทิศใต้ เป็นรอยพื้นรองเท้าเฉพาะของทหารรับจ้างแปรพักตร์',
    category: 'physical_evidence',
    locationId: 'loc_eldermoor_barricades',
    discoveredAt: 0,
    icon: '👣'
  },
  clue_raven_feathers: {
    id: 'clue_raven_feathers',
    mysteryId: 'mystery_syndicate_mole',
    titleEn: 'Trained Courier Raven Feather',
    titleTh: 'ขนนกพิราบ/อีกาสื่อสารอาบน้ำมัน',
    descEn: 'A raven primary feather dipped in scent-masking oil, discovered caught in the palisade ropes of the eastern watchtower.',
    descTh: 'ขนนกอีกาสื่อสารอาบน้ำมันดับกลิ่น ติดอยู่กับเชือกรั้วค่ายบนหอสังเกตการณ์ฝั่งตะวันออก',
    category: 'physical_evidence',
    locationId: 'loc_eldermoor_barricades',
    discoveredAt: 0,
    icon: '🪶'
  },
  clue_coded_caravan_ledger: {
    id: 'clue_coded_caravan_ledger',
    mysteryId: 'mystery_syndicate_mole',
    titleEn: 'Ciphered Cargo Schedule',
    titleTh: 'บันทึกตารางเดินเกวียนเข้ารหัส',
    descEn: 'A scrap of parchment detailing Barnaby’s wagon routes with ciphered marks beside shipments of brass and healing potions.',
    descTh: 'เศษกระดาษบันทึกเส้นทางเกวียนของบาร์นาบี มีเครื่องหมายลับกำกับข้างรายการสินค้าทองเหลืองและยาฟื้นพลัง',
    category: 'document',
    locationId: 'loc_eldermoor_square',
    discoveredAt: 0,
    icon: '📜'
  },
  clue_dwarf_starmap: {
    id: 'clue_dwarf_starmap',
    mysteryId: 'mystery_dwarf_vault',
    titleEn: 'Astralis Star Alignment Rubbing',
    titleTh: 'ภาพคัดลอกวงโคจรดวงดาวแอสตราลิส',
    descEn: 'Parchment rubbing of ancient stone carvings showing the constellation of the Dragon, Forge, and Anvil.',
    descTh: 'ภาพคัดลอกศิลาจารึกโบราณ แสดงตำแหน่งกลุ่มดาวมังกร เตาหลอม และทั่งตีเหล็ก',
    category: 'document',
    locationId: 'loc_ruins_library',
    discoveredAt: 0,
    icon: '🗺️'
  },
  clue_titan_key_fragment: {
    id: 'clue_titan_key_fragment',
    mysteryId: 'mystery_dwarf_vault',
    titleEn: 'Star-Iron Key Half',
    titleTh: 'เศษกุญแจเหล็กดวงดาวครึ่งดอก',
    descEn: 'Heavy celestial bronze key fragment recovered from a dormant automaton chassis in the foundry.',
    descTh: 'ชิ้นส่วนกุญแจสัมฤทธิ์โบราณครึ่งดอกที่เก็บได้จากโครงซากโกเลมในโรงหล่อ',
    category: 'physical_evidence',
    locationId: 'loc_ruins_foundry',
    discoveredAt: 0,
    icon: '🗝️'
  },
  clue_cult_spore_sample: {
    id: 'clue_cult_spore_sample',
    mysteryId: 'mystery_blight_source',
    titleEn: 'Hyper-Resonant Spore Specimen',
    titleTh: 'ตัวอย่างสปอร์ผลึกกำทอนคลื่นสูง',
    descEn: 'Sealed glass tube containing crystalline spores that pulse in unison with the Abyssal Spire miles away.',
    descTh: 'หลอดแก้วบรรจุละอองสปอร์คริสตัลที่กะพริบแสงตามจังหวะชีพจรของเสาศิลาทมิฬ',
    category: 'environmental',
    locationId: 'loc_aetherwood_shrine',
    discoveredAt: 0,
    icon: '🔮'
  }
};

export const CANONICAL_MYSTERIES: Record<string, Mystery> = {
  mystery_corrupted_spring: {
    id: 'mystery_corrupted_spring',
    titleEn: 'The Poisoned Well of Eldermoor',
    titleTh: 'คดีบ่อน้ำปนเปื้อนพิษผลึกแห่งเอลเดอร์มัวร์',
    descEn: 'The village water supply is turning toxic. Investigate the well, gather physical evidence, and deduce the culprit before villagers fall ill.',
    descTh: 'แหล่งน้ำหลักของหมู่บ้านเริ่มกลายเป็นพิษ สืบสวนที่บ่อน้ำ รวบรวมหลักฐาน และหาตัวการก่อนชาวบ้านจะล้มป่วย',
    status: 'unsolved',
    totalClues: 3,
    discoveredClueIds: [],
    possibleDeductions: [
      {
        id: 'deduction_purify_spring',
        titleEn: 'Purify with Sun-Aether Alchemical Salts',
        titleTh: 'ใช้เกลือแปรธาตุสุริยันชำระล้างบ่อน้ำ',
        descEn: 'Neutralize the aether corruption at the source with Myrtle’s sanctified salts, securing safe water for Eldermoor.',
        descTh: 'ลบล้างพิษผลึกด้วยเกลือศักดิ์สิทธิ์ของเมอร์เทิล ช่วยให้ชาวบ้านมีน้ำสะอาดดื่มกินอย่างปลอดภัย',
        requiredClueIds: ['clue_glowing_residue', 'clue_cult_vial'],
        rewardXp: 80,
        rewardReputation: { factionId: 'village', amount: 20 },
        rewardStoryFlag: 'wellspringPurified',
        consequenceEn: 'Eldermoor wellspring purified! Villagers praise your heroism, granting market discounts.',
        consequenceTh: 'บ่อน้ำเอลเดอร์มัวร์ได้รับการชำระล้าง! ชาวบ้านยกย่องความดีความชอบ มอบส่วนลดสินค้าในตลาด',
        corruptionChange: -10,
        villageStatusChange: 'prospering'
      },
      {
        id: 'deduction_hunt_saboteur',
        titleEn: 'Track and Ambush the Cult Saboteur',
        titleTh: 'แกะรอยตามล่าผู้ก่อวินาศกรรมลัทธิทมิฬ',
        descEn: 'Follow the hobnailed boot prints into the southern woods and ambush the deserter before they contaminate another spring.',
        descTh: 'ตามรอยรองเท้าบูทเข้าไปในป่าทิศใต้ และดักจับทหารรับจ้างแปรพักตร์ก่อนจะไปวางยาบ่ออื่น',
        requiredClueIds: ['clue_cult_vial', 'clue_muddy_footprint'],
        rewardXp: 100,
        rewardGold: 50,
        rewardReputation: { factionId: 'guild', amount: 15 },
        rewardStoryFlag: 'cultSaboteurCaptured',
        consequenceEn: 'Cult saboteur brought to justice! Captured documents reveal regional cult hideouts.',
        consequenceTh: 'ผู้ก่อวินาศกรรมถูกจับกุม! เอกสารลับในตัวเปิดเผยที่กบดานของลัทธิในพื้นที่'
      }
    ]
  },
  mystery_syndicate_mole: {
    id: 'mystery_syndicate_mole',
    titleEn: 'The Syndicate Informant in Town',
    titleTh: 'หนอนบ่อนไส้สมาคมเงามืดในหมู่บ้าน',
    descEn: 'Merchant convoys are being intercepted with deadly accuracy. Uncover the identity of the inside informant passing routes to Black Hollow.',
    descTh: 'ขบวนเกวียนขนส่งสินค้าถูกดักปล้นอย่างแม่นยำผิดปกติ จงสืบหาตัวหนอนบ่อนไส้ที่ส่งข่าวให้สมาคมเงามืด',
    status: 'unsolved',
    totalClues: 2,
    discoveredClueIds: [],
    possibleDeductions: [
      {
        id: 'deduction_sting_operation',
        titleEn: 'Set a False Cargo Decoy Sting',
        titleTh: 'วางแผนซ้อนกลส่งเกวียนล่อเป้า',
        descEn: 'Plant fake route maps in the ledger to draw the Syndicate ambush into a prepared militia killzone.',
        descTh: 'ใส่แผนที่เส้นทางปลอมในสมุด เพื่อล่อให้กองโจรบุกมาติดกับดักของกองกำลังอาสา',
        requiredClueIds: ['clue_raven_feathers', 'clue_coded_caravan_ledger'],
        rewardXp: 120,
        rewardGold: 75,
        rewardReputation: { factionId: 'village', amount: 15 },
        rewardStoryFlag: 'syndicateAmbushFoiled',
        consequenceEn: 'Decoy convoy crushed the bandit raiders! Road safety dramatically restored.',
        consequenceTh: 'กองกำลังอาสาบดขยี้กองโจรที่มาติดกับ! ความปลอดภัยบนถนนกลับคืนมา'
      },
      {
        id: 'deduction_bribe_mole',
        titleEn: 'Turn the Informant into a Double Agent',
        titleTh: 'เกลี้ยกล่อมสายลับให้แปรพักตร์เป็นสายสองหน้า',
        descEn: 'Confront the courier quietly, offering gold and protection in exchange for feeding false intelligence to the Whispering Baron.',
        descTh: 'เข้าประชิดตัวสายส่งสารอย่างเงียบๆ มอบเงินและความคุ้มครองเพื่อแลกกับข้อมูลข่าวกรองลวงส่งให้บารอน',
        requiredClueIds: ['clue_raven_feathers', 'clue_coded_caravan_ledger'],
        rewardXp: 90,
        rewardReputation: { factionId: 'outlaws', amount: 15 },
        rewardStoryFlag: 'syndicateDoubleAgent',
        consequenceEn: 'Double agent secured! Syndicate ambush risk reduced across all southern roads.',
        consequenceTh: 'ได้สายลับสองหน้าช่วยงาน! ความเสี่ยงถูกดักปล้นบนถนนสายใต้ลดลงอย่างมาก'
      }
    ]
  },
  mystery_dwarf_vault: {
    id: 'mystery_dwarf_vault',
    titleEn: 'The Lost Titan Vault of Astralis',
    titleTh: 'ห้องนิรภัยคนแคระโบราณแห่งแอสตราลิส',
    descEn: 'Ancient dwarven artisans locked away mastercraft relics before the celestial cataclysm. Recover the alignment and key to breach the vault.',
    descTh: 'ช่างฝีมือคนแคระโบราณปิดผนึกวัตถุเวทมนตร์ชั้นเลิศไว้ก่อนยุคมหาวิบัติ จงหาทิศทางดวงดาวและกุญแจเพื่อเปิดประตู',
    status: 'unsolved',
    totalClues: 2,
    discoveredClueIds: [],
    possibleDeductions: [
      {
        id: 'deduction_open_vault',
        titleEn: 'Harmonize Astronomical Alignment & Titan Key',
        titleTh: 'ผสานวงโคจรดาราศาสตร์และไขกุญแจยักษ์',
        descEn: 'Turn the constellation dials to Dragon, Forge, and Anvil, then turn the star-iron key to unlock the sealed treasure cache.',
        descTh: 'หมุนหน้าปัดกลุ่มดาวมังกร เตาหลอม ทั่งตีเหล็ก แล้วไขกุญแจเหล็กดวงดาวเพื่อเปิดห้องสมบัติ',
        requiredClueIds: ['clue_dwarf_starmap', 'clue_titan_key_fragment'],
        rewardXp: 150,
        rewardGold: 200,
        rewardStoryFlag: 'astralisVaultUnlocked',
        consequenceEn: 'Astralis Titan Vault breached! Legendary ancestral weapons recovered for the party.',
        consequenceTh: 'ห้องนิรภัยแอสตราลิสเปิดออก! ได้รับอาวุธและสมบัติโบราณระดับตำนาน'
      }
    ]
  }
};

export const CANONICAL_EVENT_CHAINS: WorldEventChain[] = [
  {
    id: 'chain_cerulean_blight',
    titleEn: 'The Creeping Cerulean Blight',
    titleTh: 'ม่านหมอกสีครามลุกลามทั่วทวีป',
    descEn: 'Unstable aether spores are mutating local fauna into aggressive crystalline horrors.',
    descTh: 'ละอองสปอร์เอเธอร์ไร้เสถียรภาพกำลังแพร่กระจาย กลายพันธุ์สัตว์ป่าให้ดุร้ายและแข็งแกร่ง',
    currentStepIndex: 0,
    totalSteps: 3,
    status: 'active',
    affectedRegionId: 'aetherwood',
    currentSeverity: 'medium',
    pressureContribution: 25,
    steps: [
      {
        stepIndex: 0,
        titleEn: 'Outskirt Spore Drift',
        titleTh: 'ละอองสปอร์พัดสู่ชานป่า',
        descEn: 'Crystalline clouds hover over the western trails, terrifying merchant caravans.',
        descTh: 'เมฆหมอกคริสตัลปกคลุมเส้นทางตะวันตก สร้างความหวาดกลัวแก่กองคาราวาน',
        severity: 'medium'
      },
      {
        stepIndex: 1,
        titleEn: 'Beast Migration to Eldermoor Palasides',
        titleTh: 'ฝูงอสูรผลึกรุกประชิดรั้วค่าย',
        descEn: 'Frenzied timber wolves claw at the village barricades. Militia calls for seasoned blades.',
        descTh: 'หมาป่าผลึกคลุ้มคลั่งบุกประชิดรั้วค่ายหมู่บ้าน กองกำลังอาสาร้องขอนักผจญภัยช่วยคุ้มกัน',
        stageId: 'stage_eldermoor_militia_defense',
        severity: 'high'
      },
      {
        stepIndex: 2,
        titleEn: 'Heartgrove Incursion or Cleansing',
        titleTh: 'ศึกชี้ชะตาใจกลางพฤกษาพิทักษ์',
        descEn: 'The corruption reaches the ancient Treant. The fate of the entire forest hangs in the balance.',
        descTh: 'ความเสื่อมทรามลามถึงพฤกษาพิทักษ์พันปี ชะตากรรมของผืนป่าขึ้นอยู่กับการตัดสินใจของคุณ',
        stageId: 'stage_aetherwood_ancient_treant',
        severity: 'crisis'
      }
    ]
  },
  {
    id: 'chain_syndicate_turf_war',
    titleEn: 'Black Hollow Shadow War',
    titleTh: 'ศึกชิงอำนาจแห่งหุบผาเงาทมิฬ',
    descEn: 'Tension between the Adventurers Guild and the Whispering Baron reaches boiling point.',
    descTh: 'ความตึงเครียดระหว่างกิลด์นักผจญภัยและสมาคมเงามืดกำลังปะทุเป็นสงครามเปิดเผย',
    currentStepIndex: 0,
    totalSteps: 2,
    status: 'active',
    affectedRegionId: 'black_hollow',
    currentSeverity: 'low',
    pressureContribution: 15,
    steps: [
      {
        stepIndex: 0,
        titleEn: 'Toll Bridge Blockade',
        titleTh: 'ปิดสะพานข้ามหุบเหวเก็บส่วย',
        descEn: 'Masked corsairs demand exorbitant passage tolls from traveling guild scouts.',
        descTh: 'กองโจรหน้ากากขูดรีดค่าผ่านสะพานแขวนจากพรานตรวจการของกิลด์',
        stageId: 'stage_black_hollow_shadow_gate',
        severity: 'low'
      },
      {
        stepIndex: 1,
        titleEn: 'Guild Assault on the Velvet Throne',
        titleTh: 'กิลด์บุกประชิดบัลลังก์กำมะหยี่',
        descEn: 'Guildmaster Valdis prepares an armed incursion unless an armistice or deal is brokered.',
        descTh: 'กิลด์มาสเตอร์วัลดิสเตรียมยกกำลังเข้ากวาดล้าง เว้นแต่จะมีการเจรจาสงบศึก',
        stageId: 'stage_black_hollow_baron_audience',
        severity: 'high'
      }
    ]
  }
];

export const INITIAL_FACTION_DIPLOMACY: Record<string, FactionDiplomacyRecord> = {
  eldermoor_villagers: {
    factionId: 'eldermoor_villagers',
    relation: 'friendly',
    tension: 15,
    power: 45,
    activeTreaties: ['Guild Protection Pact'],
    controlledRegions: ['eldermoor'],
    rivalFactionId: 'aether_cult'
  },
  adventurers_guild: {
    factionId: 'adventurers_guild',
    relation: 'friendly',
    tension: 20,
    power: 60,
    activeTreaties: ['Eldermoor Defense Concordat'],
    controlledRegions: ['guild_outpost', 'ancient_ruins'],
    rivalFactionId: 'black_hollow'
  },
  black_hollow: {
    factionId: 'black_hollow',
    relation: 'neutral',
    tension: 40,
    power: 55,
    activeTreaties: [],
    controlledRegions: ['black_hollow'],
    rivalFactionId: 'adventurers_guild'
  },
  aether_cult: {
    factionId: 'aether_cult',
    relation: 'hostile',
    tension: 90,
    power: 70,
    activeTreaties: [],
    controlledRegions: ['sunken_dungeon', 'corrupted_scar'],
    rivalFactionId: 'eldermoor_villagers'
  }
};

export const INITIAL_EXPLORATION_STATE: ExplorationState = {
  discoveredRegionIds: ['eldermoor', 'aetherwood', 'guild_outpost'],
  discoveredSubLocationIds: [
    'loc_eldermoor_square',
    'loc_eldermoor_elder_hall',
    'loc_eldermoor_wells',
    'loc_aetherwood_grove'
  ],
  rumoredSubLocationIds: [
    'loc_aetherwood_tracks',
    'loc_guild_bounties'
  ],
  discoveredSecretIds: [],
  fogOfWar: {
    loc_eldermoor_square: 'explored',
    loc_eldermoor_elder_hall: 'explored',
    loc_eldermoor_wells: 'explored',
    loc_eldermoor_barricades: 'rumored',
    loc_eldermoor_festival: 'hidden',
    loc_aetherwood_grove: 'explored',
    loc_aetherwood_tracks: 'rumored',
    loc_aetherwood_camp: 'hidden',
    loc_aetherwood_shrine: 'hidden',
    loc_aetherwood_treant: 'hidden',
    loc_guild_bounties: 'rumored',
    loc_guild_training: 'hidden',
    loc_guild_briefing: 'hidden',
    loc_guild_vault: 'hidden',
    loc_black_hollow_gate: 'hidden',
    loc_black_hollow_baron: 'hidden',
    loc_black_hollow_tunnel: 'hidden',
    loc_black_hollow_ambush: 'hidden',
    loc_ruins_courtyard: 'hidden',
    loc_ruins_foundry: 'hidden',
    loc_ruins_library: 'hidden',
    loc_dungeon_sluice: 'hidden',
    loc_dungeon_torture: 'hidden',
    loc_dungeon_sanctum: 'hidden',
    loc_scar_edge: 'hidden',
    loc_scar_monolith: 'hidden'
  },
  regionExplorationPct: {
    eldermoor: 60,
    aetherwood: 25,
    guild_outpost: 20,
    black_hollow: 0,
    ancient_ruins: 0,
    sunken_dungeon: 0,
    corrupted_scar: 0
  },
  inspectedPOIs: []
};
