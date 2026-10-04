/**
 * Chronicles of Aetheria - Codex / Adventurer's Journal
 * Rich lore encyclopedia unlocked through exploration and discovery
 */

import { CodexEntry } from '../types/game';

export const CODEX_ENTRIES: Record<string, CodexEntry> = {
  // Characters
  codex_aria: {
    id: 'codex_aria',
    category: 'characters',
    titleEn: 'Aria of the Silver Vanguard',
    titleTh: 'อาเรีย แห่งกองหน้าเงิน (Aria)',
    subtitleEn: 'Human Fighter • Stalwart Protector',
    subtitleTh: 'นักรบมนุษย์ • ผู้พิทักษ์ผู้ไม่ยอมจำนน',
    descEn: 'A veteran knight who survived the tragic fall of her legion. Aria holds honor above all, wielding a kite shield and heavy blade to shield innocent villagers from corrupted abominations.',
    descTh: 'อัศวินหญิงผู้รอดชีวิตจากโศกนาฏกรรมแห่งกองทหารหน้าเงิน อาเรียยึดมั่นในเกียรติยศเหนือสิ่งอื่นใด ใช้โล่รูปว่าวและดาบเหล็กกล้าปกป้องผู้บริสุทธิ์จากอสูรต้องสาป',
    icon: '🛡️',
    unlocked: true
  },
  codex_kael: {
    id: 'codex_kael',
    category: 'characters',
    titleEn: 'Kaelen Swiftwind',
    titleTh: 'เคลเลน สวิฟต์วินด์ (Kael)',
    subtitleEn: 'Elf Wizard • Arcane Scholar',
    subtitleTh: 'จอมเวทเอลฟ์ • นักปราชญ์ดึกดำบรรพ์',
    descEn: 'An exiled elven scholar obsessed with deciphering ancient crystalline resonances. His mastery of fire and frost makes him a devastating force on the battlefield.',
    descTh: 'จอมเวทเอลฟ์ผู้ถูกเนรเทศเนื่องจากการศึกษาอักขระดาราต้องห้าม เขามีความเชี่ยวชาญเวทมนตร์เปลวเพลิงและไอเหมันต์ที่ทรงพลัง',
    icon: '🔮',
    unlocked: true
  },
  codex_mira: {
    id: 'codex_mira',
    category: 'characters',
    titleEn: 'Mira Shadowfoot',
    titleTh: 'มิร่า ชาโดว์ฟุต (Mira)',
    subtitleEn: 'Halfling Rogue • Infiltrator & Scout',
    subtitleTh: 'จอมโจรฮาล์ฟลิง • นักสืบและผู้ปลดกับดัก',
    descEn: 'Quick-fingered and sharp-witted, Mira was raised on the cobblestones of southern smuggler ports. She uses twin daggers, stealth, and lucky charm tokens to turn the tide.',
    descTh: 'จอมโจรสาวร่างเล็กผู้เติบโตในตรอกมืดของเมืองท่าแดนใต้ ว่องไวในการสะเดาะกลอน ปลดกับดัก และใช้มีดสั้นคู่แทงจุดตายอย่างแม่นยำ',
    icon: '🗡️',
    unlocked: true
  },
  codex_tomas: {
    id: 'codex_tomas',
    category: 'characters',
    titleEn: 'Tomas the Scout',
    titleTh: 'โทมัส หน่วยสอดแนม (Tomas)',
    subtitleEn: 'Human Ranger • Woodsman & Tracker',
    subtitleTh: 'พรานป่ามนุษย์ • ผู้เชี่ยวชาญการแกะรอย',
    descEn: 'A local hunter from Eldermoor who was ambushed by shadow beasts while protecting a merchant caravan. Rescued from the ravine, he pledges his sharp bow to your banner.',
    descTh: 'พรานหนุ่มแห่งเอลเดอร์มัวร์ที่รอดชีวิตจากการโจมตีของฝูงหมาป่าเงาใต้ซากเกวียน เขาใช้คันธนูยาวนำทางและชี้เป้าจุดอ่อนของสัตว์ร้าย',
    icon: '🏹',
    unlocked: true
  },

  // Enemies
  codex_wolf: {
    id: 'codex_wolf',
    category: 'enemies',
    titleEn: 'Shadow Wolf',
    titleTh: 'หมาป่าเงาทมิฬ (Shadow Wolf)',
    subtitleEn: 'Beast • Corrupted Pack Hunter',
    subtitleTh: 'สัตว์ร้าย • นักล่าเงามืด',
    descEn: 'Once natural timber wolves, their bodies have grown jagged aether crystals and shadowy fur. They hunt in packs through mist and flank backline spellcasters.',
    descTh: 'หมาป่าป่าสนที่ร่างกายถูกผลึกเอเธอร์กลืนกิน ขนเปลี่ยนเป็นไอหมอกสีดำ มีความว่องไวสูงและมักลอบโจมตีตัวเปราะบางในแนวหลัง',
    icon: '🐺',
    unlocked: true
  },
  codex_goblin: {
    id: 'codex_goblin',
    category: 'enemies',
    titleEn: 'Goblin Hunter',
    titleTh: 'นายพรานก็อบลิน (Goblin Hunter)',
    subtitleEn: 'Humanoid • Ambush Specialist',
    subtitleTh: 'อมนุษย์ • ผู้เชี่ยวชาญการซุ่มโจมตี',
    descEn: 'Equipped with barbed daggers and snare traps, these cunning scouts patrol the borders of Aetherwood searching for vulnerable travelers.',
    descTh: 'ก็อบลินลาดตระเวนที่ใช้มีดสั้นอาบยาพิษและกับดักหนาม ดักซุ่มโจมตีคาราวานสินค้าในหุบเขา',
    icon: '👺',
    unlocked: true
  },
  codex_warden: {
    id: 'codex_warden',
    category: 'enemies',
    titleEn: 'The Hollow Warden',
    titleTh: 'ผู้พิทักษ์กลวงเปล่า (The Hollow Warden)',
    subtitleEn: 'Ancient Guardian • Corrupted Titan',
    subtitleTh: 'ผู้พิทักษ์โบราณ • ร่างศิลาต้องสาป',
    descEn: 'An ancient knight whose soul was bound to the sapphire Aether Crystal centuries ago. Corrupted by dark tendrils, its towering granite frame commands an obsidian greatsword and dark lightning.',
    descTh: 'อัศวินโบราณที่วิญญาณผูกพันกับคริสตัลเอเธอร์ ถูกความมืดครอบงำจนกลายสภาพเป็นยักษ์ศิลาถือดาบยักษ์ออบซิเดียนที่ปล่อยสายฟ้าสีดำทำลายล้าง',
    icon: '👑',
    unlocked: true
  },

  // Locations
  codex_eldermoor: {
    id: 'codex_eldermoor',
    category: 'locations',
    titleEn: 'Eldermoor Village',
    titleTh: 'หมู่บ้านเอลเดอร์มัวร์ (Eldermoor)',
    subtitleEn: 'Foothills Hamlet • Safe Haven',
    subtitleTh: 'หมู่บ้านเชิงเขา • ที่พักพิงอันปลอดภัย',
    descEn: 'Nestled beneath the ironwood ridges, Eldermoor has stood for over two hundred years. It houses the Hearthfire Inn, Barnaby’s trading post, and the Elder’s council hall.',
    descTh: 'หมู่บ้านเก่าแก่กว่าสองร้อยปีริมป่าเอเธอร์วู้ด มีโรงเตี๊ยมไฟอุ่น ร้านค้าเสบียงบาร์นาบี และเรือนผู้นำหมู่บ้านเป็นศูนย์กลาง',
    icon: '🏡',
    unlocked: true
  },
  codex_aetherwood: {
    id: 'codex_aetherwood',
    category: 'locations',
    titleEn: 'Aetherwood Grove',
    titleTh: 'ป่าโบราณเอเธอร์วู้ด (Aetherwood)',
    subtitleEn: 'Ancient Forest • Crystal Leylines',
    subtitleTh: 'ป่าสนดึกดำบรรพ์ • ชีพจรผลึกเอเธอร์',
    descEn: 'A primordial forest where gigantic pine canopies block out the sun. The soil vibrates with arcane frequencies generated by ancient floating crystals.',
    descTh: 'ป่าโบราณที่ยอดไม้หนาทึบบดบังแสงตะวัน ผืนดินสั่นสะเทือนด้วยคลื่นพลังงานเวทมนตร์จากผลึกคริสตัลลอยฟ้า',
    icon: '🌲',
    unlocked: true
  },

  // Lore
  codex_aether_crystal: {
    id: 'codex_aether_crystal',
    category: 'lore',
    titleEn: 'The Aether Crystals & Ley Lines',
    titleTh: 'ผลึกคริสตัลเอเธอร์และชีพจรเวทมนตร์',
    subtitleEn: 'Primordial Cosmology',
    subtitleTh: 'จักรวาลวิทยาโบราณ',
    descEn: 'Legend recounts that when the heavens first cooled, celestial tears crystallized upon the bedrock of Aetheria. These gems regulate all seasons, magic, and life force. Rupturing them unleashes dark miasma.',
    descTh: 'ตำนานเล่าว่าเมื่อฟากฟ้าก่อกำเนิด หยาดน้ำตาแห่งดวงดาราได้ตกผลึกลงบนแผ่นดินเอเธอร์เรีย ควบคุมฤดูกาลและพลังชีวิต หากแก่นของมันแตกร้าว ความเสื่อมทรามจะแพร่กระจาย',
    icon: '💎',
    unlocked: true
  },
  codex_d20_rules: {
    id: 'codex_d20_rules',
    category: 'lore',
    titleEn: 'The Tabletop Law of D20',
    titleTh: 'กฎแห่งลูกเต๋า D20 และการตัดสินโชคชะตา',
    subtitleEn: 'Tabletop RPG Mechanics',
    subtitleTh: 'ระบบลูกเต๋า D&D Tabletop',
    descEn: 'Every uncertain action is decided by the 20-sided die: Roll + Ability Modifier + Proficiency vs Difficulty Class (DC) or Armor Class (AC). Natural 20 yields Critical Success; Natural 1 invites Critical Failure with Fail-Forward consequences.',
    descTh: 'ทุกการกระทำที่มีความไม่แน่นอนจะถูกตัดสินด้วยลูกเต๋า 20 หน้า: แต้มเต๋า + โบนัสความสามารถ เทียบกับค่าความยาก (DC) หรือระดับเกราะ (AC) การทอยได้ 20 คือความสำเร็จขั้นสุดยอด ขณะที่ 1 คือความผิดพลาดที่มีผลกระทบต่อเนื่อง',
    icon: '🎲',
    unlocked: true
  },
  codex_aether_resonance: {
    id: 'codex_aether_resonance',
    category: 'lore',
    titleEn: 'Aether Resonance & ley Monoliths',
    titleTh: 'การสั่นพ้องแห่งเอเธอร์และอนุสรณ์หิน',
    subtitleEn: 'Planar Mechanics',
    subtitleTh: 'กลไกกระแสพลังโลก',
    descEn: 'Aether Resonance measures the harmonic alignment between the party and the crystal ley lines. High resonance unlocks ancient machinery, enhances elemental magic, and reveals hidden paths, but also draws the attention of mutated apex predators.',
    descTh: 'การสั่นพ้องแห่งเอเธอร์สะท้อนถึงการปรับจูนของจิตใจและผลึกโบราณ ระดับการสั่นพ้องที่สูงจะปลดล็อกกลไกโบราณ เร่งพลังเวท และเปิดเส้นทางลับ ทว่ายังดึงดูดสัตว์ร้ายที่หิวกระหายพลังงานเข้ามาด้วย',
    icon: '✨',
    unlocked: true
  },

  // Factions
  codex_fac_eldermoor: {
    id: 'codex_fac_eldermoor',
    category: 'factions',
    titleEn: 'Eldermoor Village Fellowship',
    titleTh: 'สมาคมชาวบ้านเอลเดอร์มัวร์',
    subtitleEn: 'Rural Settlement • Honest Laborers',
    subtitleTh: 'ชุมชนกสิกรรม • ประชาชนผู้รักสงบ',
    descEn: 'A community of humble farmers, brewers, and herbalists led by Elder Oakhaven. They revere the old trees and trade dried herbs and supplies. Gaining their favor lowers tavern costs and opens home hospitality.',
    descTh: 'ชุมชนคนธรรมดาที่รักสงบ นำโดยผู้เฒ่าโอ๊คฮาเวน พึ่งพาการเกษตร สมุนไพร และงานไม้ การได้รับความเคารพจากพวกเขาช่วยลดค่าที่พักในโรงเตี๊ยมและเปิดทางสู่การต้อนรับอย่างอบอุ่น',
    icon: '🏡',
    unlocked: true
  },
  codex_fac_guild: {
    id: 'codex_fac_guild',
    category: 'factions',
    titleEn: 'Aetherian Adventurers Guild',
    titleTh: 'กิลด์นักผจญภัยแห่งเอเธอร์เรีย',
    subtitleEn: 'Continental Order • Bounty & Exploration',
    subtitleTh: 'องค์กรนักผจญภัย • ล่าค่าหัวและสำรวจ',
    descEn: 'Commanded by Guildmaster Valdis, the Guild monitors monster threats, licenses exploration parties, and grants rank badges (Novice to Mythic). Higher standing unlocks rare weapon blueprints and veteran combat trainers.',
    descTh: 'ควบคุมโดยกิลด์มาสเตอร์วัลดิส คอยจัดสรรสัญญาจ้างล่ามอนสเตอร์และสำรวจดันเจี้ยน การเลื่อนระดับตราสัญลักษณ์จะปลดล็อกแบบสร้างอาวุธระดับสูงและครูฝึกวิชาดาบ',
    icon: '🛡️',
    unlocked: true
  },
  codex_fac_black_hollow: {
    id: 'codex_fac_black_hollow',
    category: 'factions',
    titleEn: 'Black Hollow Syndicate',
    titleTh: 'สมาคมเงามืดแบล็คฮอลโลว์',
    subtitleEn: 'Smugglers & Scouts • Southern Gorges',
    subtitleTh: 'เครือข่ายกองโจรและสายลับ • หุบเหวทิศใต้',
    descEn: 'A clandestine syndicate operating along the border canyons. While distrusted by authorities, their black market offers lockpicks, poisons, and secret back-alleys to bypass guarded fortresses.',
    descTh: 'องค์กรใต้ดินที่ครอบครองเส้นทางลับในหุบเขา แม้จะเป็นที่ระแวงของทหารหลวง แต่ตลาดมืดของพวกเขามีอุปกรณ์สะเดาะกลอน พิษ และข่าวกรองทางทหารที่หาที่อื่นไม่ได้',
    icon: '🗡️',
    unlocked: true
  },
  codex_fac_cult: {
    id: 'codex_fac_cult',
    category: 'factions',
    titleEn: 'The Corrupted Crystal Order',
    titleTh: 'ลัทธิผลึกทมิฬ (Aether Cult)',
    subtitleEn: 'Subterranean Zealots • Forbidden Transcendence',
    subtitleTh: 'สาวกลัทธิคลั่งใต้พิภพ • การกลายพันธุ์ทมิฬ',
    descEn: 'Fanatics who worship corrupted shards and sacrifice travelers to awaken the sleeping wyrms beneath the crust. They believe the corruption is divine perfection, actively sabotaging protective wardstones.',
    descTh: 'กลุ่มผู้คลั่งไคล้ที่บูชาเศษผลึกทมิฬและทำพิธีสังเวยเพื่อปลุกมังกรโบราณใต้ผืนพิภพ พวกเขาเชื่อว่าไอหมอกแห่งความเสื่อมทรามคือวิวัฒนาการขั้นต่อไปของสรรพชีวิต',
    icon: '🌑',
    unlocked: true
  }
};
