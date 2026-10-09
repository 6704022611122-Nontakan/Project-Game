/**
 * Chronicles of Aetheria - World Geography, Regions & Dynamic Locations
 * Full map architecture connecting Regions -> Locations -> Stages -> Quests
 */

import { GameSaveData } from '../types/game';
import { WorldState } from '../types/worldState';

export type RegionStatus = 'peaceful' | 'threatened' | 'contested' | 'corrupted' | 'purified' | 'prospering';

export interface WorldSubLocation {
  id: string;
  regionId: string;
  nameEn: string;
  nameTh: string;
  descEn: string;
  descTh: string;
  icon: string;
  dangerLevel: number;
  isSecret?: boolean;
  stageIds: string[];
  unlockPrerequisites?: {
    requiredFlags?: string[];
    requiredQuestId?: string;
    requiredShortcutId?: string;
    minFactionRep?: { factionId: string; minRep: number };
  };
}

export interface DetailedWorldRegion {
  id: string;
  nameEn: string;
  nameTh: string;
  descEn: string;
  descTh: string;
  threatLevel: number; // 1 to 5
  baseFaction: string; // 'village' | 'guild' | 'outlaws' | 'cult'
  icon: string;
  color: string;
  coordinates: { x: number; y: number };
  unlockedByDefault: boolean;
  requiredStoryFlags?: string[];
  travelHazardDescEn: string;
  travelHazardDescTh: string;
  locations: WorldSubLocation[];
  defaultStageId: string;
}

export const DETAILED_WORLD_REGIONS: Record<string, DetailedWorldRegion> = {
  eldermoor: {
    id: 'eldermoor',
    nameEn: 'Eldermoor Village',
    nameTh: 'หมู่บ้านเอลเดอร์มัวร์',
    descEn: 'A tranquil highland settlement protected by oak palisades. The starting cradle and safe refuge for weary wanderers.',
    descTh: 'หมู่บ้านบนที่ราบสูงอันเงียบสงบ ล้อมรอบด้วยรั้วไม้โอ๊คแน่นหนา จุดเริ่มต้นและที่พักพิงปลอดภัยของเหล่านักเดินทาง',
    threatLevel: 1,
    baseFaction: 'village',
    icon: '🏡',
    color: '#10b981',
    coordinates: { x: 28, y: 72 },
    unlockedByDefault: true,
    travelHazardDescEn: 'Maintained cobblestone road, low wilderness hazard.',
    travelHazardDescTh: 'ถนนหินทางเกวียนปลอดภัย แทบไม่มีสัตว์ร้ายรบกวน',
    defaultStageId: 'stage_eldermoor_square',
    locations: [
      {
        id: 'loc_eldermoor_square',
        regionId: 'eldermoor',
        nameEn: 'Town Square & Notice Board',
        nameTh: 'ลานจัตุรัสกลาง & ป้ายประกาศ',
        descEn: 'The beating heart of the village with traders, gossiping locals, and bounties.',
        descTh: 'ศูนย์กลางชุมชนที่มีพ่อค้า ชาวบ้าน และบอร์ดประกาศงานจ้างวาน',
        icon: '📜',
        dangerLevel: 1,
        stageIds: ['stage_eldermoor_square', 'stage_eldermoor_market_dispute']
      },
      {
        id: 'loc_eldermoor_elder_hall',
        regionId: 'eldermoor',
        nameEn: 'Elder Council Chamber',
        nameTh: 'หอประชุมผู้เฒ่าโอ๊คฮาเวน',
        descEn: 'High-ceilinged hall where village elders deliberate on village security and politics.',
        descTh: 'หอประชุมใหญ่ที่ผู้เฒ่าประจำหมู่บ้านใช้หารือเรื่องความปลอดภัยและการจัดสรรเสบียง',
        icon: '🏛️',
        dangerLevel: 1,
        stageIds: ['stage_eldermoor_elder_council']
      },
      {
        id: 'loc_eldermoor_wells',
        regionId: 'eldermoor',
        nameEn: 'Apothecary & Eastern Wellspring',
        nameTh: 'เรือนสมุนไพรมิรา & บ่อน้ำตะวันออก',
        descEn: 'Ancient crystal-clear spring now showing faint signs of cerulean luminescence.',
        descTh: 'บ่อน้ำโบราณที่เริ่มมีประกายแสงสีครามเร้นลับและเรือนสมุนไพรของมิรา',
        icon: '🧪',
        dangerLevel: 2,
        stageIds: ['stage_eldermoor_investigate_wells']
      },
      {
        id: 'loc_eldermoor_barricades',
        regionId: 'eldermoor',
        nameEn: 'Militia Defense Perimeter',
        nameTh: 'แนวค่ายป้องกันกองกำลังอาสา',
        descEn: 'Spiked timber palisades erected to repel nocturnal woodland incursions.',
        descTh: 'รั้วไม้หนามและหอสังเกตการณ์ที่ชาวบ้านสร้างไว้รับมือสัตว์ป่าบ้าคลั่งยามค่ำคืน',
        icon: '🛡️',
        dangerLevel: 2,
        stageIds: ['stage_eldermoor_militia_defense']
      },
      {
        id: 'loc_eldermoor_festival',
        regionId: 'eldermoor',
        nameEn: 'Harvest Hearth Festival Grounds',
        nameTh: 'ลานเฉลิมฉลองเทศกาลเก็บเกี่ยว',
        descEn: 'Lively banquet lawn decorated with lanterns when the village is rescued.',
        descTh: 'ลานงานฉลองประดับโคมไฟที่จะคึกคักเป็นพิเศษเมื่อหมู่บ้านพ้นจากภัยคุกคาม',
        icon: '🎉',
        dangerLevel: 1,
        stageIds: ['stage_eldermoor_festival_hall'],
        unlockPrerequisites: {
          requiredFlags: ['bossDefeated']
        }
      }
    ]
  },

  aetherwood: {
    id: 'aetherwood',
    nameEn: 'Aetherwood Canopy',
    nameTh: 'ป่าโบราณเอเธอร์วู้ด',
    descEn: 'Ancient towering pines bathed in shifting cerulean mist. Unstable crystal nodes corrupt the wild fauna.',
    descTh: 'ป่าสนดึกดำบรรพ์สูงเสียดฟ้าที่ปกคลุมด้วยไอหมอกสีคราม คลื่นพลังเอเธอร์ทำให้สัตว์ป่าดุร้ายและกลายพันธุ์',
    threatLevel: 2,
    baseFaction: 'village',
    icon: '🌲',
    color: '#06b6d4',
    coordinates: { x: 48, y: 52 },
    unlockedByDefault: true,
    travelHazardDescEn: 'Dense mists and corrupted predator tracks. Watch the treetops.',
    travelHazardDescTh: 'หมอกหนาทึบและรอยเท้านักล่าผลึก พึงระวังยอดไม้และรากไม้พิษ',
    defaultStageId: 'stage_aetherwood_whispering_grove',
    locations: [
      {
        id: 'loc_aetherwood_grove',
        regionId: 'aetherwood',
        nameEn: 'The Whispering Grove',
        nameTh: 'ดงไม้กระซิบ',
        descEn: 'Mossy woodland crossroads where magical winds carry phantom echoes.',
        descTh: 'ทางแยกกลางป่าที่ลมเวทมนตร์พัดพาเสียงสะท้อนลึกลับมาตามกิ่งไม้',
        icon: '🍃',
        dangerLevel: 2,
        stageIds: ['stage_aetherwood_whispering_grove']
      },
      {
        id: 'loc_aetherwood_tracks',
        regionId: 'aetherwood',
        nameEn: 'Bloodfang Stalker Ravine',
        nameTh: 'หุบผารอยเท้านักล่าบลัดแฟง',
        descEn: 'Jagged claw marks on ironwood trunks indicate an alpha predator patrolling.',
        descTh: 'รอยกรงเล็บคมกริบบนเปลือกไม้ บ่งบอกถึงจ่าฝูงหมาป่าผลึกที่คอยดักซุ่ม',
        icon: '🐾',
        dangerLevel: 3,
        stageIds: ['stage_aetherwood_crystalline_beast_track']
      },
      {
        id: 'loc_aetherwood_camp',
        regionId: 'aetherwood',
        nameEn: 'Captured Woodcutters Clearing',
        nameTh: 'ลานกรงขังคนตัดไม้',
        descEn: 'Makeshift cages made of thorn roots where lost woodsmen are held hostage.',
        descTh: 'กรงขังจากเถาวัลย์หนามที่คนตัดไม้ชาวเอลเดอร์มัวร์ถูกกักขังไว้',
        icon: '⛓️',
        dangerLevel: 2,
        stageIds: ['stage_aetherwood_captive_woodsman']
      },
      {
        id: 'loc_aetherwood_shrine',
        regionId: 'aetherwood',
        nameEn: 'Corrupted Aether Shrine',
        nameTh: 'แท่นบูชาผลึกเอเธอร์แปดเปื้อน',
        descEn: 'A pre-human stone monolith radiating dark pulsating resonance into the canopy.',
        descTh: 'ศิลาโบราณก่อนยุคมนุษย์ที่ปลดปล่อยคลื่นพลังผลึกมืดกัดกินธรรมชาติรอบข้าง',
        icon: '🔮',
        dangerLevel: 3,
        stageIds: ['stage_aetherwood_corrupted_shrine']
      },
      {
        id: 'loc_aetherwood_treant',
        regionId: 'aetherwood',
        nameEn: 'Heart of the Elder Treant',
        nameTh: 'แกนกลางพฤกษาพิทักษ์โบราณ',
        descEn: 'Massive millennium-old living tree holding communion with the forest spirit.',
        descTh: 'ต้นไม้ยักษ์อายุพันปีที่ควบคุมจิตวิญญาณแห่งผืนป่า สามารถเจรจาหรือประลองกำลังได้',
        icon: '🌳',
        dangerLevel: 4,
        stageIds: ['stage_aetherwood_ancient_treant']
      }
    ]
  },

  guild_outpost: {
    id: 'guild_outpost',
    nameEn: 'Adventurers Guild Outpost',
    nameTh: 'ค่ายหน้าด่านกิลด์นักผจญภัย',
    descEn: 'A fortified bastion of stone and iron overlooking the northern frontier, manned by veteran monster slayers.',
    descTh: 'ปราการศิลาและเหล็กกล้าที่ควบคุมเส้นทางขึ้นเหนือ ศูนย์บัญชาการของเหล่านักล่านักผจญภัยมือฉมัง',
    threatLevel: 2,
    baseFaction: 'guild',
    icon: '🛡️',
    color: '#3b82f6',
    coordinates: { x: 38, y: 34 },
    unlockedByDefault: true,
    travelHazardDescEn: 'Regular patrols keep wild beasts away. Safe travel corridor.',
    travelHazardDescTh: 'มีลาดตระเวนสม่ำเสมอ เดินทางได้ปลอดภัยไร้กังวล',
    defaultStageId: 'stage_guild_bounty_board',
    locations: [
      {
        id: 'loc_guild_bounties',
        regionId: 'guild_outpost',
        nameEn: 'Continental Bounty Board',
        nameTh: 'กระดานประกาศจับระดับทวีป',
        descEn: 'High-value contracts for rogue beasts, missing scouts, and dungeon expeditions.',
        descTh: 'ประกาศค่าหัวล่าอสูร สัตว์ร้าย และภารกิจสำรวจดันเจี้ยนพร้อมเงินรางวัล',
        icon: '📜',
        dangerLevel: 2,
        stageIds: ['stage_guild_bounty_board']
      },
      {
        id: 'loc_guild_training',
        regionId: 'guild_outpost',
        nameEn: 'Guildmaster Sparring Arena',
        nameTh: 'ลานประลองฝีมือท่านวัลดิส',
        descEn: 'Pounded dirt ring where recruits test their martial reflexes against the Guildmaster.',
        descTh: 'ลานประลองที่นักผจญภัยสามารถทดสอบวิชาดาบและรับการชี้แนะจากกิลด์มาสเตอร์',
        icon: '⚔️',
        dangerLevel: 3,
        stageIds: ['stage_guild_valdis_sparring']
      },
      {
        id: 'loc_guild_briefing',
        regionId: 'guild_outpost',
        nameEn: 'Citadel War Council Table',
        nameTh: 'โต๊ะแผนยุทธการสำรวจซันเคน',
        descEn: 'Tactical sand table mapping the sunken citadel tunnels to the north.',
        descTh: 'โต๊ะแผนที่ยุทธวิธีวางแผนบุกตะลุยปราการใต้พิภพซันเคนซิทาเดล',
        icon: '🗺️',
        dangerLevel: 2,
        stageIds: ['stage_guild_expedition_briefing']
      },
      {
        id: 'loc_guild_vault',
        regionId: 'guild_outpost',
        nameEn: 'Subterranean Relic Vault',
        nameTh: 'ห้องนิรภัยเก็บโบราณวัตถุใต้ดิน',
        descEn: 'Sealed vault holding sealed artifacts recovered from Astralis ruins.',
        descTh: 'ห้องนิรภัยปิดผนึกที่เก็บวัตถุโบราณต้องห้ามที่กู้มาจากซากปรักหักพัง',
        icon: '💎',
        dangerLevel: 3,
        stageIds: ['stage_guild_relic_vault'],
        unlockPrerequisites: {
          minFactionRep: { factionId: 'guild', minRep: 15 }
        }
      }
    ]
  },

  black_hollow: {
    id: 'black_hollow',
    nameEn: 'Black Hollow Ravine',
    nameTh: 'หุบผาเงาทมิฬ (Black Hollow)',
    descEn: 'A labyrinth of jagged rock spires and dark caves where the Whispering Baron rules over smugglers and outlaws.',
    descTh: 'หุบเขาหินลึกคดเคี้ยวสลับซับซ้อน แหล่งกบดานของสมาคมกองโจรและเครือข่ายค้าของเถื่อน',
    threatLevel: 3,
    baseFaction: 'outlaws',
    icon: '⛰️',
    color: '#8b5cf6',
    coordinates: { x: 74, y: 64 },
    unlockedByDefault: false,
    requiredStoryFlags: ['readMilestoneWarning', 'visitedForestGaze', 'rescuedGuard'],
    travelHazardDescEn: 'Hidden traps, toll bridges, and poison-tipped arrows in the shadows.',
    travelHazardDescTh: 'กับดักซ่อน ด่านเก็บส่วย และลูกธนูอาบยาพิษในเงามืด',
    defaultStageId: 'stage_black_hollow_shadow_gate',
    locations: [
      {
        id: 'loc_black_hollow_gate',
        regionId: 'black_hollow',
        nameEn: 'Shadow Toll Gate',
        nameTh: 'ประตูด่านเก็บส่วยเงามืด',
        descEn: 'Suspended iron rope bridge guarded by masked Syndicate scouts.',
        descTh: 'สะพานเชือกเหล็กแขวนข้ามหุบเหวที่มีกองโจรหน้ากากคอยดักตรวจผู้สัญจร',
        icon: '🌉',
        dangerLevel: 3,
        stageIds: ['stage_black_hollow_shadow_gate']
      },
      {
        id: 'loc_black_hollow_baron',
        regionId: 'black_hollow',
        nameEn: 'The Baron’s Velvet Throne',
        nameTh: 'บัลลังก์กำมะหยี่บารอนผู้กระซิบ',
        descEn: 'A decadent underground salon furnished with looted empire rugs and rare poisons.',
        descTh: 'ห้องโถงหรูหราใต้ดินของบารอนผู้กระซิบ ผู้กุมความลับและเส้นทางใต้พิภพ',
        icon: '👑',
        dangerLevel: 3,
        stageIds: ['stage_black_hollow_baron_audience']
      },
      {
        id: 'loc_black_hollow_tunnel',
        regionId: 'black_hollow',
        nameEn: 'Smuggler’s Sub-Citadel Tunnel',
        nameTh: 'อุโมงค์ลับผู้ลักลอบสู่ปราการโบราณ',
        descEn: 'Narrow, secret passage bypassing the heavily guarded main dungeon doors.',
        descTh: 'ทางลับใต้ดินที่เจาะทะลุหลบเลี่ยงประตูดันเจี้ยนหลักที่มีการคุ้มกันแน่นหนา',
        icon: '🗝️',
        dangerLevel: 4,
        isSecret: true,
        stageIds: ['stage_black_hollow_smuggler_tunnel'],
        unlockPrerequisites: {
          minFactionRep: { factionId: 'outlaws', minRep: 10 }
        }
      },
      {
        id: 'loc_black_hollow_ambush',
        regionId: 'black_hollow',
        nameEn: 'Widow’s Drop Cavern',
        nameTh: 'ถ้ำหินย้อยแม่ม่ายสังหาร',
        descEn: 'Treacherous vertical drop zone where unwanted guests vanish without a trace.',
        descTh: 'หน้าผาหินย้อยลึกที่มักใช้เป็นจุดซุ่มสังหารผู้ที่ไม่ยอมจ่ายส่วยให้สมาคม',
        icon: '💀',
        dangerLevel: 3,
        stageIds: ['stage_black_hollow_ambush_alley']
      }
    ]
  },

  ancient_ruins: {
    id: 'ancient_ruins',
    nameEn: 'Ancient Ruins of Astralis',
    nameTh: 'ซากปรักหักพังโบราณแอสตราลิส',
    descEn: 'Crumbled pre-cataclysm city of celestial marble and dormant arcane automatons, humming with raw star energy.',
    descTh: 'มหานครก่อนยุคมหาวิบัติที่สร้างจากหินอ่อนดาราศาสตร์ เต็มไปด้วยจักรกลเวทมนตร์หลับใหล',
    threatLevel: 4,
    baseFaction: 'guild',
    icon: '🏛️',
    color: '#eab308',
    coordinates: { x: 55, y: 22 },
    unlockedByDefault: false,
    travelHazardDescEn: 'Ancient magical wards, unstable floating debris, and clockwork sentries.',
    travelHazardDescTh: 'ข่ายอาคมป้องกันโบราณ เศษซากอาคารลอยฟ้า และโกเลมยามตรวจการณ์',
    defaultStageId: 'stage_ruins_sunken_courtyard',
    locations: [
      {
        id: 'loc_ruins_courtyard',
        regionId: 'ancient_ruins',
        nameEn: 'Celestial Sunken Courtyard',
        nameTh: 'ลานเสาศิลาดาราศาสตร์',
        descEn: 'Fallen obelisks inscribed with astronomical alignments and star runes.',
        descTh: 'เสาหินโอเบลิสก์หักโค่นที่สลักวงโคจรดวงดาวและอักขระเวทมนตร์ยุคแรกเริ่ม',
        icon: '✨',
        dangerLevel: 4,
        stageIds: ['stage_ruins_sunken_courtyard']
      },
      {
        id: 'loc_ruins_foundry',
        regionId: 'ancient_ruins',
        nameEn: 'Aether Golem Foundry',
        nameTh: 'โรงหล่อโกเลมศิลาเอเธอร์',
        descEn: 'Dormant mechanical titans connected to glowing crystal conduit rails.',
        descTh: 'ห้องประดิษฐ์จักรกลหุ่นรบยักษ์โบราณที่เชื่อมต่อกับรางส่งพลังงานคริสตัล',
        icon: '🤖',
        dangerLevel: 4,
        stageIds: ['stage_ruins_guardian_golem']
      },
      {
        id: 'loc_ruins_library',
        regionId: 'ancient_ruins',
        nameEn: 'The Library of Starlight',
        nameTh: 'หอสมุดบันทึกแสงดารา',
        descEn: 'Preserved parchment and crystalline scrolls documenting the true origin of the Blight.',
        descTh: 'ม้วนคัมภีร์ผลึกและกระดาษโบราณที่บันทึกต้นกำเนิดที่แท้จริงของความเสื่อมทราม',
        icon: '📖',
        dangerLevel: 3,
        stageIds: ['stage_ruins_library_of_stars']
      }
    ]
  },

  sunken_dungeon: {
    id: 'sunken_dungeon',
    nameEn: 'Sunken Citadel Crypts',
    nameTh: 'ปราการใต้พิภพซันเคน (Dungeon Area)',
    descEn: 'Subterranean fortress beneath the northern mountains, overtaken by ancient abominations and dark aether cultists.',
    descTh: 'ป้อมปราการใต้พิภพอันมืดมิดใต้เทือกเขาทางเหนือ แหล่งซ่องสุมของอสูรและลัทธิผลึกทมิฬ',
    threatLevel: 4,
    baseFaction: 'cult',
    icon: '🏰',
    color: '#ef4444',
    coordinates: { x: 38, y: 18 },
    unlockedByDefault: false,
    travelHazardDescEn: 'Flooded tunnels, choking spore gases, and fanatic death-sworn cultists.',
    travelHazardDescTh: 'อุโมงค์น้ำท่วมขัง ก๊าซสปอร์พิษ และนักบวชลัทธิคลั่งที่พร้อมสละชีวิต',
    defaultStageId: 'stage_dungeon_flooded_corridor',
    locations: [
      {
        id: 'loc_dungeon_sluice',
        regionId: 'sunken_dungeon',
        nameEn: 'Flooded Sluice Corridor',
        nameTh: 'ทางเดินประตูระบายน้ำท่วมขัง',
        descEn: 'Deep icy water hiding submerged traps and lurking water horrors.',
        descTh: 'ทางเดินใต้ดินที่น้ำท่วมถึงอก มีกลไกใต้น้ำและอสูรใต้สายน้ำดักรออยู่',
        icon: '🌊',
        dangerLevel: 4,
        stageIds: ['stage_dungeon_flooded_corridor']
      },
      {
        id: 'loc_dungeon_torture',
        regionId: 'sunken_dungeon',
        nameEn: 'The Iron Oubliette',
        nameTh: 'คุกทรมานกรงเหล็กดิ่งเหว',
        descEn: 'Hanging iron cages where captured holy knights and scholars face conversion.',
        descTh: 'กรงเหล็กแขวนเหนือปากเหวลึกที่ลัทธิใช้ทรมานอัศวินและปราชญ์ที่ไม่ยอมก้มหัว',
        icon: '⛓️',
        dangerLevel: 4,
        stageIds: ['stage_dungeon_torture_chamber']
      },
      {
        id: 'loc_dungeon_sanctum',
        regionId: 'sunken_dungeon',
        nameEn: 'The Inner Hollow Sanctum',
        nameTh: 'วิหารชั้นในสุดแห่งความว่างเปล่า',
        descEn: 'The pulsating central chamber where the Hollow Warden communes with the Abyss.',
        descTh: 'โถงวิหารแกนกลางที่ผู้พิทักษ์กลวงเปล่าทำการเชื่อมต่อกับมิติอเวจี',
        icon: '👁️',
        dangerLevel: 5,
        stageIds: ['stage_dungeon_inner_sanctum']
      }
    ]
  },

  corrupted_scar: {
    id: 'corrupted_scar',
    nameEn: 'The Corrupted Scar',
    nameTh: 'รอยแยกทมิฬ (Corrupted Zone)',
    descEn: 'An open geological fissure bleeding toxic raw aether and cosmic horrors into the soil. Highest danger in the realm.',
    descTh: 'รอยแยกเปลือกโลกที่หลั่งไหลพลังงานเอเธอร์ดิบอันเป็นพิษและอสุรกายจากมิติลี้ลับ อันตรายสูงสุด',
    threatLevel: 5,
    baseFaction: 'cult',
    icon: '⚡',
    color: '#ec4899',
    coordinates: { x: 72, y: 32 },
    unlockedByDefault: false,
    travelHazardDescEn: 'Lethal aether radiation burns flesh. Gas mask or purifying charms required.',
    travelHazardDescTh: 'รังสีเอเธอร์เข้มข้นเผาผลาญผิวหนัง จำเป็นต้องมีเครื่องรางหรือเวทชำระล้าง',
    defaultStageId: 'stage_corrupted_scar_edge',
    locations: [
      {
        id: 'loc_scar_edge',
        regionId: 'corrupted_scar',
        nameEn: 'The Boiling Glass Rim',
        nameTh: 'ขอบผาแก้วหลอมเหลว',
        descEn: 'Sand and stone fused into razor-sharp obsidian glass by intense aether heat.',
        descTh: 'หน้าผาหินและทรายที่ถูกความร้อนเอเธอร์หลอมกลายเป็นแก้วภูเขาไฟคมกริบ',
        icon: '🌋',
        dangerLevel: 5,
        stageIds: ['stage_corrupted_scar_edge']
      },
      {
        id: 'loc_scar_monolith',
        regionId: 'corrupted_scar',
        nameEn: 'The Abyssal Spire',
        nameTh: 'เสาผลึกศิลากลืนวิญญาณ',
        descEn: 'A kilometer-high spire of violet crystal siphoning the life energy of the continent.',
        descTh: 'เสาผลึกม่วงยักษ์สูงเสียดฟ้าที่คอยสูบพลังชีวิตของทวีปเอเธอร์เรีย',
        icon: '🔮',
        dangerLevel: 5,
        stageIds: ['stage_corrupted_monolith']
      }
    ]
  }
};

/**
 * Calculates dynamic region status based on world state
 */
export function getDynamicRegionStatus(regionId: string, worldState: WorldState): RegionStatus {
  if (regionId === 'eldermoor') {
    if (worldState.villageStatus === 'saved' || worldState.villageStatus === 'prospering') return 'prospering';
    if (worldState.villageStatus === 'threatened') return 'threatened';
    if (worldState.villageStatus === 'corrupted') return 'corrupted';
    return 'peaceful';
  }

  if (regionId === 'aetherwood') {
    if (worldState.corruptionLevel > 60) return 'corrupted';
    if (worldState.corruptionLevel < 25) return 'purified';
    return 'threatened';
  }

  if (regionId === 'black_hollow') {
    if (worldState.factionInfluence.outlaws > 60) return 'contested';
    return 'threatened';
  }

  if (regionId === 'guild_outpost') {
    return 'peaceful';
  }

  if (regionId === 'ancient_ruins') {
    return worldState.corruptionLevel > 50 ? 'corrupted' : 'contested';
  }

  if (regionId === 'sunken_dungeon' || regionId === 'corrupted_scar') {
    return 'corrupted';
  }

  return 'peaceful';
}

/**
 * Checks if a region is accessible to travel to based on current game state
 */
export function isRegionUnlocked(regionId: string, gameState: GameSaveData): boolean {
  const reg = DETAILED_WORLD_REGIONS[regionId];
  if (!reg) return false;
  if (reg.unlockedByDefault) return true;
  if (gameState.unlockedLocations?.includes(regionId)) return true;

  // Check required story flags
  if (reg.requiredStoryFlags && reg.requiredStoryFlags.length > 0) {
    const hasFlags = reg.requiredStoryFlags.some(flag => Boolean(gameState.storyFlags?.[flag]));
    if (hasFlags) return true;
  }

  // Check if player has unlocked shortcut
  if (gameState.worldState?.unlockedShortcuts?.includes(`shortcut_${regionId}`)) {
    return true;
  }

  return false;
}

/**
 * Checks if a sub-location within a region is accessible to explore.
 */
export function isSubLocationUnlocked(
  loc: WorldSubLocation,
  gameState: GameSaveData,
  worldState?: WorldState
): boolean {
  const ws = worldState || gameState.worldState;

  // Secret location check
  if (loc.isSecret) {
    const reqShortcut = loc.unlockPrerequisites?.requiredShortcutId || `shortcut_${loc.id}`;
    const hasShortcut = ws?.unlockedShortcuts?.includes(reqShortcut) ||
      ws?.unlockedShortcuts?.includes(loc.id);
    if (!hasShortcut && !loc.unlockPrerequisites?.minFactionRep) {
      return false;
    }
  }

  if (loc.unlockPrerequisites) {
    const p = loc.unlockPrerequisites;
    if (p.requiredFlags && p.requiredFlags.length > 0) {
      const hasAllFlags = p.requiredFlags.every(f => Boolean(gameState.storyFlags?.[f]));
      if (!hasAllFlags) return false;
    }
    if (p.requiredQuestId) {
      const q = gameState.quests?.[p.requiredQuestId];
      if (!q || q.status !== 'completed') return false;
    }
    if (p.requiredShortcutId) {
      if (!ws?.unlockedShortcuts?.includes(p.requiredShortcutId)) return false;
    }
    if (p.minFactionRep) {
      const rep = gameState.reputation?.[p.minFactionRep.factionId] ?? 0;
      if (rep < p.minFactionRep.minRep) return false;
    }
  }

  return true;
}
