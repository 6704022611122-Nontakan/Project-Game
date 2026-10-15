/**
 * Chronicles of Aetheria - Economy, Travel, Caravan & Delayed Consequence Catalog
 * Phase 8: Consequence, Economy, Travel & Survival
 */

import { 
  RegionalMarketState, 
  TravelingCaravan, 
  TravelState, 
  DelayedConsequence 
} from '../types/worldState';

export interface TravelRoute {
  fromRegionId: string;
  toRegionId: string;
  distanceMiles: number;
  baseDays: number;
  baseHazardDC: number;
  nameEn: string;
  nameTh: string;
  terrainEn: string;
  terrainTh: string;
}

export const CANONICAL_TRAVEL_ROUTES: TravelRoute[] = [
  {
    fromRegionId: 'eldermoor',
    toRegionId: 'aetherwood',
    distanceMiles: 12,
    baseDays: 1,
    baseHazardDC: 10,
    nameEn: 'Whispering Canopy Trail',
    nameTh: 'เส้นทางแนวพฤกษาคร่ำครวญ',
    terrainEn: 'Dense ancient forest fringes with mossy roots and damp trails.',
    terrainTh: 'แนวป่าโบราณรกทึบ มีรากไม้ชื้นแฉะและละอองหมอกเย็น'
  },
  {
    fromRegionId: 'eldermoor',
    toRegionId: 'guild_outpost',
    distanceMiles: 24,
    baseDays: 2,
    baseHazardDC: 11,
    nameEn: 'Old Stone Kingsroad',
    nameTh: 'ถนนหินโบราณสายกษัตริย์',
    terrainEn: 'Paved military highway with stone watchtowers and river crossings.',
    terrainTh: 'ทางหลวงทหารปูหินกว้าง มีหอคอยสังเกตการณ์และสะพานข้ามแม่น้ำ'
  },
  {
    fromRegionId: 'aetherwood',
    toRegionId: 'ancient_ruins',
    distanceMiles: 30,
    baseDays: 2,
    baseHazardDC: 14,
    nameEn: 'Crag of Fallen Pillars',
    nameTh: 'ช่องผาเสาศิลาถล่ม',
    terrainEn: 'Treacherous mountain passes with crumbling stone colossi and wind gusts.',
    terrainTh: 'ช่องเขาลาดชัน เต็มไปด้วยซากเสาศิลาปรักหักพังและกระแสลมกรรโชก'
  },
  {
    fromRegionId: 'guild_outpost',
    toRegionId: 'black_hollow',
    distanceMiles: 20,
    baseDays: 2,
    baseHazardDC: 13,
    nameEn: 'Widow’s Shadow Pass',
    nameTh: 'ช่องเขาเงาแม่ม่าย',
    terrainEn: 'Narrow canyon gorge with concealed smuggler ambuscades and loose shale.',
    terrainTh: 'หุบเขาลึกคดเคี้ยว จุดซุ่มโจมตีของกองโจรและหินกรวดเลื่อนไถล'
  },
  {
    fromRegionId: 'black_hollow',
    toRegionId: 'sunken_dungeon',
    distanceMiles: 26,
    baseDays: 2,
    baseHazardDC: 15,
    nameEn: 'Subterranean Sluice Descent',
    nameTh: 'ทางลาดอุโมงค์ระบายน้ำใต้พิภพ',
    terrainEn: 'Dark underground drainage aqueducts coated in slick slime and toxic vapors.',
    terrainTh: 'ท่อส่งน้ำและอุโมงค์ระบายน้ำโบราณมืดมิด ลื่นและเต็มไปด้วยไอดินพิษ'
  },
  {
    fromRegionId: 'ancient_ruins',
    toRegionId: 'corrupted_scar',
    distanceMiles: 36,
    baseDays: 3,
    baseHazardDC: 16,
    nameEn: 'Shattered Obsidian Rift',
    nameTh: 'รอยแยกผลึกภูเขาไฟแตกร้าว',
    terrainEn: 'Jagged crystal crags humming with violent resonance and volatile ground.',
    terrainTh: 'แนวหินผลึกคมกริบ กราวนด์สั่นไหวและปล่อยคลื่นพลังงานไร้เสถียรภาพ'
  }
];

export const CANONICAL_CARAVANS: TravelingCaravan[] = [
  {
    id: 'caravan_barnaby',
    nameEn: 'Barnaby’s Frontier Provisioners',
    nameTh: 'กองคาราวานเสบียงบาร์นาบี',
    leaderEn: 'Barnaby Stoutfoot',
    leaderTh: 'บาร์นาบี สเตาต์ฟุต',
    currentRegionId: 'eldermoor',
    destinationRegionId: 'guild_outpost',
    progressPct: 20,
    status: 'traveling',
    tradeInventoryItemIds: [
      'trail_rations',
      'health_potion',
      'antidote',
      'healing_bandages',
      'iron_sword'
    ]
  },
  {
    id: 'caravan_dirk_contraband',
    nameEn: 'Dirk’s Shadow Haulers',
    nameTh: 'เกวียนลอบขนส่งสารโลกมืดเดิร์ก',
    leaderEn: 'Courier Dirk',
    leaderTh: 'เดิร์ก สายส่งสารโลกมืด',
    currentRegionId: 'black_hollow',
    destinationRegionId: 'ancient_ruins',
    progressPct: 40,
    status: 'trading',
    tradeInventoryItemIds: [
      'potion_poison_coating',
      'smoke_bomb',
      'survival_kit',
      'purifying_salve'
    ]
  },
  {
    id: 'caravan_guild_supply',
    nameEn: 'Adventurers Guild Quartermasters',
    nameTh: 'ขบวนเสบียงอาวุธกิลด์นักผจญภัย',
    leaderEn: 'Quartermaster Thorne',
    leaderTh: 'นายกองเสบียงธอร์น',
    currentRegionId: 'guild_outpost',
    destinationRegionId: 'eldermoor',
    progressPct: 70,
    status: 'traveling',
    tradeInventoryItemIds: [
      'trail_rations',
      'mana_potion',
      'greater_health_potion',
      'healing_bandages',
      'steel_claymore'
    ]
  }
];

export const INITIAL_REGIONAL_MARKETS: Record<string, RegionalMarketState> = {
  eldermoor: {
    regionId: 'eldermoor',
    priceMultiplier: 1.0,
    demandCategoryModifiers: {
      consumable: 0.9,  // abundant local herbs
      weapon: 1.1,      // village imports weapons
      armor: 1.1,
      accessory: 1.0
    },
    shortageItemIds: ['steel_claymore', 'iron_shield'],
    surplusItemIds: ['health_potion', 'antidote', 'trail_rations'],
    lastUpdatedDay: 1
  },
  aetherwood: {
    regionId: 'aetherwood',
    priceMultiplier: 1.15,
    demandCategoryModifiers: {
      consumable: 0.85, // abundant mystical flora
      weapon: 1.25,     // heavy tools & weapons scarce
      armor: 1.2,
      accessory: 1.0
    },
    shortageItemIds: ['healing_bandages', 'iron_sword'],
    surplusItemIds: ['mana_potion', 'potion_strength'],
    lastUpdatedDay: 1
  },
  guild_outpost: {
    regionId: 'guild_outpost',
    priceMultiplier: 1.0,
    demandCategoryModifiers: {
      consumable: 1.15, // high demand from active squads
      weapon: 0.9,      // heavily equipped forge
      armor: 0.9,
      accessory: 1.0
    },
    shortageItemIds: ['health_potion', 'greater_health_potion', 'purifying_salve'],
    surplusItemIds: ['steel_claymore', 'trail_rations'],
    lastUpdatedDay: 1
  },
  black_hollow: {
    regionId: 'black_hollow',
    priceMultiplier: 1.25,
    demandCategoryModifiers: {
      consumable: 1.2,
      weapon: 1.0,
      armor: 1.1,
      accessory: 0.9    // smugglers trade stolen jewelry & gadgets
    },
    shortageItemIds: ['trail_rations', 'purifying_salve', 'antidote'],
    surplusItemIds: ['potion_poison_coating', 'smoke_bomb'],
    lastUpdatedDay: 1
  },
  ancient_ruins: {
    regionId: 'ancient_ruins',
    priceMultiplier: 1.35,
    demandCategoryModifiers: {
      consumable: 1.4,  // expeditions consume rations & water rapidly
      weapon: 0.95,
      armor: 0.95,
      accessory: 0.85
    },
    shortageItemIds: ['trail_rations', 'healing_bandages', 'health_potion'],
    surplusItemIds: ['survival_kit'],
    lastUpdatedDay: 1
  }
};

export const INITIAL_TRAVEL_STATE: TravelState = {
  currentRegionId: 'eldermoor',
  currentSubLocationId: 'loc_eldermoor_square',
  totalDaysTraveled: 0,
  totalDistanceTraveledMiles: 0,
  totalRationsConsumed: 0,
  starvationDays: 0,
  activeCaravans: JSON.parse(JSON.stringify(CANONICAL_CARAVANS))
};

export const CANONICAL_DELAYED_CONSEQUENCES: DelayedConsequence[] = [
  {
    id: 'dc_wellspring_caravan_gift',
    titleEn: 'Gratitude of Eldermoor Herbalists',
    titleTh: 'ของกำนัลตอบแทนจากนักสมุนไพรเอลเดอร์มัวร์',
    descEn: 'Word of the purified wellspring reaches merchant caravans, prompting a gift of supplies.',
    descTh: 'ข่าวการชำระล้างบ่อน้ำแพร่ไปยังคาราวานสินค้า ชาวบ้านและพ่อค้าจึงส่งเสบียงตอบแทน',
    triggerType: 'days_passed',
    targetThreshold: 2,
    currentProgress: 0,
    status: 'pending',
    createdTimestamp: 0,
    outcome: {
      narrativeEn: 'A courier from Eldermoor catches up with your camp, delivering a basket of fresh trail rations and 35 Gold in gratitude for securing the village well.',
      narrativeTh: 'ผู้ส่งสารจากเอลเดอร์มัวร์ตามมาส่งมอบตะกร้าเสบียงแห้งสดใหม่และทอง 35 เหรียญ เพื่อขอบคุณที่ช่วยกอบกู้บ่อน้ำของหมู่บ้าน',
      goldDelta: 35,
      xpDelta: 40,
      itemRewards: ['trail_rations', 'trail_rations', 'health_potion'],
      reputationDeltas: { village: 5 }
    }
  },
  {
    id: 'dc_guild_reinforcements_arrived',
    titleEn: 'Guild Bastion Reinforcements Dispatched',
    titleTh: 'กองกำลังเสริมกิลด์เคลื่อนพลประจำการ',
    descEn: 'Guildmaster Valdis musters veteran rangers to secure the border road.',
    descTh: 'กิลด์มาสเตอร์วัลดิสระดมพรานป่ารุ่นเก๋าออกลาดตระเวนแนวถนนสายหลัก',
    triggerType: 'travel_count',
    targetThreshold: 2,
    currentProgress: 0,
    status: 'pending',
    createdTimestamp: 0,
    outcome: {
      narrativeEn: 'Heavily armored Guild Rangers have secured checkpoints along the Old Stone Kingsroad. Travel hazards in the region are reduced!',
      narrativeTh: 'กองทหารกิลด์ในชุดเกราะหนาเข้าคุมจุดตรวจตามถนนหินโบราณแล้ว อันตรายในการเดินทางตามเส้นทางลดลงอย่างเห็นได้ชัด',
      xpDelta: 50,
      reputationDeltas: { guild: 10 },
      storyFlagDeltas: { guildCheckpointsEstablished: true }
    }
  },
  {
    id: 'dc_syndicate_extortion_ambush',
    titleEn: 'Syndicate Extortion Notice',
    titleTh: 'หมายทวงหนี้และสกัดขบวนของสมาคมเงามืด',
    descEn: 'The Whispering Baron’s scouts track parties moving through southern passes without paying toll.',
    descTh: 'สายสืบของบารอนผู้กระซิบสะกดรอยตามผู้ที่ผ่านช่องแคบใต้โดยไม่ยอมจ่ายค่าผ่านทาง',
    triggerType: 'travel_count',
    targetThreshold: 3,
    currentProgress: 0,
    status: 'pending',
    createdTimestamp: 0,
    outcome: {
      narrativeEn: 'A volley of black-fletched crossbow bolts thuds into a tree inches away! Syndicate cutthroats demand a heavy toll or blood!',
      narrativeTh: 'ลูกศรหน้าไม้สีดำปักลงบนลำต้นไม้ห่างไปเพียงคืบ! กองโจรแบล็คฮอลโลว์ปรากฏตัวเรียกร้องค่าผ่านทางก้อนโต',
      goldDelta: -20,
      storyFlagDeltas: { syndicateAmbushEncountered: true }
    }
  }
];
