/**
 * Chronicles of Aetheria - Factions & World Geography
 */

export interface FactionInfo {
  id: string;
  nameEn: string;
  nameTh: string;
  descEn: string;
  descTh: string;
  leaderEn: string;
  leaderTh: string;
  reputationKey: string;
  icon: string;
}

export const FACTIONS: Record<string, FactionInfo> = {
  eldermoor_villagers: {
    id: 'eldermoor_villagers',
    nameEn: 'Eldermoor Villagers',
    nameTh: 'ชาวบ้านเอลเดอร์มัวร์',
    descEn: 'Hardworking farmers, herbalists, and timbercutters living at the foothills of Aetherwood.',
    descTh: 'เกษตรกร นักสมุนไพร และคนตัดไม้ผู้รักสงบ อาศัยอยู่บริเวณเชิงเขาป่าเอเธอร์วู้ด',
    leaderEn: 'Elder Oakhaven',
    leaderTh: 'ผู้เฒ่าโอ๊คฮาเวน',
    reputationKey: 'village',
    icon: '🏡'
  },
  adventurers_guild: {
    id: 'adventurers_guild',
    nameEn: 'Aetherian Adventurers Guild',
    nameTh: 'กิลด์นักผจญภัยแห่งเอเธอร์เรีย',
    descEn: 'The continental order of explorers, monster hunters, and relic guardians.',
    descTh: 'องค์กรนักสำรวจ นักล่านักผจญภัย และผู้พิทักษ์โบราณวัตถุระดับทวีป',
    leaderEn: 'Guildmaster Valdis',
    leaderTh: 'กิลด์มาสเตอร์วัลดิส',
    reputationKey: 'guild',
    icon: '🛡️'
  },
  black_hollow: {
    id: 'black_hollow',
    nameEn: 'Black Hollow Syndicate',
    nameTh: 'สมาคมเงามืดแบล็คฮอลโลว์',
    descEn: 'A cunning network of smugglers, scouts, and outlaws controlling the southern gorges.',
    descTh: 'เครือข่ายกองโจร ผู้ลักลอบค้าของเถื่อน และสายลับผู้กุมอำนาจในหุบเหวทิศใต้',
    leaderEn: 'The Whispering Baron',
    leaderTh: 'บารอนผู้กระซิบ',
    reputationKey: 'outlaws',
    icon: '🗡️'
  },
  aether_cult: {
    id: 'aether_cult',
    nameEn: 'The Corrupted Crystal Order',
    nameTh: 'ลัทธิผลึกทมิฬ (Aether Cult)',
    descEn: 'Zealots who believe the corruption is the true evolution of life in Aetheria.',
    descTh: 'กลุ่มคลั่งลัทธิที่เชื่อว่าความเสื่อมทรามคือวิวัฒนาการขั้นสูงสุดของสรรพชีวิต',
    leaderEn: 'The Hollow Warden / Faceless Archon',
    leaderTh: 'ผู้พิทักษ์กลวงเปล่า / อัครสาวกไร้หน้า',
    reputationKey: 'cult',
    icon: '🌑'
  }
};

export interface WorldRegion {
  id: string;
  nameEn: string;
  nameTh: string;
  descEn: string;
  descTh: string;
  dangerLevel: number;
  unlockedByDefault: boolean;
  icon: string;
  color: string;
  coordinates: { x: number; y: number };
}

export const WORLD_REGIONS: Record<string, WorldRegion> = {
  eldermoor: {
    id: 'eldermoor',
    nameEn: 'Eldermoor Village',
    nameTh: 'หมู่บ้านเอลเดอร์มัวร์',
    descEn: 'A serene hamlet on the edge of the ancient forest. Safe haven with trading posts and hearth.',
    descTh: 'หมู่บ้านอันสงบสุขริมป่าโบราณ แหล่งพักผ่อน เติมเสบียง และศูนย์รวมข่าวสาร',
    dangerLevel: 1,
    unlockedByDefault: true,
    icon: '🏡',
    color: '#10b981',
    coordinates: { x: 30, y: 70 }
  },
  aetherwood: {
    id: 'aetherwood',
    nameEn: 'Aetherwood Grove',
    nameTh: 'ป่าโบราณเอเธอร์วู้ด',
    descEn: 'Dense ironwood canopy shrouded in mist, pulsing with unpredictable sapphire aether crystal currents.',
    descTh: 'ป่าสนดึกดำบรรพ์ที่ปกคลุมด้วยสายหมอก มีผลึกคริสตัลเอเธอร์เปล่งแสงสีครามเร้นลับ',
    dangerLevel: 2,
    unlockedByDefault: true,
    icon: '🌲',
    color: '#06b6d4',
    coordinates: { x: 50, y: 50 }
  },
  black_hollow: {
    id: 'black_hollow',
    nameEn: 'Black Hollow Ravine',
    nameTh: 'หุบผาเงาทมิฬ (Black Hollow)',
    descEn: 'Jagged canyons teeming with rogue syndicates, ancient ruins, and hidden caverns.',
    descTh: 'หุบเขาหินลึกสลับซับซ้อน แหล่งกบดานของกลุ่มนอกกฎหมายและถ้ำใต้ดินโบราณ',
    dangerLevel: 3,
    unlockedByDefault: false,
    icon: '⛰️',
    color: '#8b5cf6',
    coordinates: { x: 75, y: 65 }
  },
  ironpeak: {
    id: 'ironpeak',
    nameEn: 'Ironpeak Basalt Fortress',
    nameTh: 'ป้อมปราการหินผาไอรอนพีค',
    descEn: 'Towering volcanic peaks where dwarven smiths hammer enchanted alloys over molten veins.',
    descTh: 'ยอดเขาภูเขาไฟสูงตระหง่าน แหล่งหลอมเหล็กกล้าและโรงประดิษฐ์ของคนแคระ',
    dangerLevel: 4,
    unlockedByDefault: false,
    icon: '🌋',
    color: '#f59e0b',
    coordinates: { x: 65, y: 25 }
  },
  sunreach: {
    id: 'sunreach',
    nameEn: 'Sunreach Citadel',
    nameTh: 'มหานครปราการสุริยัน (Sunreach)',
    descEn: 'The gleaming white stone capital of the high kingdom, guarded by knights and imperial archmages.',
    descTh: 'มหานครหลวงสร้างจากศิลาขาวพิสุทธิ์ ศูนย์กลางอำนาจของกษัตริย์และสภาจอมเวท',
    dangerLevel: 5,
    unlockedByDefault: false,
    icon: '🏰',
    color: '#eab308',
    coordinates: { x: 20, y: 30 }
  }
};
