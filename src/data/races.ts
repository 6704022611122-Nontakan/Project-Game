/**
 * Chronicles of Aetheria - Playable Races Database
 * Comprehensive D&D 5e-aligned lore, racial traits, stat bonuses, class restrictions, and background restrictions
 */

import { RaceId, AbilityScores, ExpandedClassId, BackgroundId, PixelCharacterConfig } from '../types/game';

export interface ForbiddenClassRule {
  classId: ExpandedClassId;
  reasonEn: string;
  reasonTh: string;
}

export interface ForbiddenBackgroundRule {
  backgroundId: BackgroundId;
  reasonEn: string;
  reasonTh: string;
}

export interface RaceDefinition {
  id: RaceId;
  nameEn: string;
  nameTh: string;
  descEn: string;
  descTh: string;
  loreEn: string;
  loreTh: string;
  traitNameEn: string;
  traitNameTh: string;
  traitDescEn: string;
  traitDescTh: string;
  abilityBonuses: Partial<AbilityScores>;
  allowedClasses: ExpandedClassId[];
  recommendedClasses: ExpandedClassId[];
  forbiddenClasses: ForbiddenClassRule[];
  allowedBackgrounds: BackgroundId[];
  recommendedBackgrounds: BackgroundId[];
  forbiddenBackgrounds: ForbiddenBackgroundRule[];
  defaultPixelPreset: 'knight' | 'torchbearer' | 'ranger' | 'rogue' | 'witch' | 'wizard' | 'dwarf' | 'sage' | 'goblin';
  defaultPixelConfig: PixelCharacterConfig;
  icon: string;
  dialogueTag: string;
}

export const RACES: Record<RaceId, RaceDefinition> = {
  human: {
    id: 'human',
    nameEn: 'Human',
    nameTh: 'มนุษย์ (Human)',
    descEn: 'Adaptable and ambitious pioneers of the mortal kingdoms.',
    descTh: 'เผ่าพันธุ์ที่มีความยืดหยุ่นสูง ปรับตัวเก่ง และเต็มไปด้วยความทะเยอทะยาน',
    loreEn: 'From bustling southern trade ports to highland hamlets like Eldermoor, humans master every discipline from knightly orders to eldritch pacts.',
    loreTh: 'จากนครการค้าอันรุ่งเรืองทางใต้สู่หมู่บ้านเชิงเขา มนุษย์เรียนรู้และเชี่ยวชาญได้ทุกศาสตร์ทั้งเพลงดาบและมนตรา',
    traitNameEn: 'Versatile Ambition',
    traitNameTh: 'ความมุ่งมั่นรอบด้าน',
    traitDescEn: '+1 to all Ability Scores, +10 Bonus Gold at start. Can choose ANY class and background.',
    traitDescTh: 'เพิ่มค่าความสามารถทุกค่า +1, ได้รับทองเริ่มต้น +10G สามารถเลือกได้ทุกสายอาชีพและภูมิหลัง',
    abilityBonuses: { str: 1, dex: 1, con: 1, int: 1, wis: 1, cha: 1 },
    allowedClasses: ['fighter', 'wizard', 'rogue', 'cleric', 'paladin', 'ranger', 'barbarian', 'warlock', 'bard'],
    recommendedClasses: ['fighter', 'paladin', 'cleric', 'wizard'],
    forbiddenClasses: [],
    allowedBackgrounds: ['soldier', 'scholar', 'criminal', 'noble', 'outlander', 'acolyte', 'merchant', 'hunter', 'farmer', 'traveler', 'mercenary', 'exile'],
    recommendedBackgrounds: ['noble', 'soldier', 'merchant', 'scholar', 'farmer'],
    forbiddenBackgrounds: [
      {
        backgroundId: 'noble_bloodline',
        reasonEn: 'Humans belong to mortal kingdoms; Draconic ancient bloodlines belong exclusively to Dragonborn.',
        reasonTh: 'มนุษย์สืบเชื้อสายจากกษัตริย์สามัญ สายเลือดกษัตริย์มังกรโบราณเป็นเอกสิทธิ์ของดรากอนบอร์น'
      },
      {
        backgroundId: 'forest_guardian',
        reasonEn: 'Deep forest guardian rites require centuries of elven attunement to sacred groves.',
        reasonTh: 'พิธีกรรมผู้พิทักษ์พงไพรต้องใช้การฝึกฝนหลายศตวรรษซึ่งเป็นวิถีของเอลฟ์โบราณ'
      }
    ],
    defaultPixelPreset: 'knight',
    defaultPixelConfig: {
      presetId: 'knight',
      hairStyle: 'short',
      hairColor: '#b45309',
      skinTone: '#fed7aa',
      headwear: 'knight_helm',
      outfit: 'plate_armor',
      heldItem: 'sword_shield'
    },
    icon: '👑',
    dialogueTag: '[Human]'
  },

  elf: {
    id: 'elf',
    nameEn: 'Elf',
    nameTh: 'เอลฟ์ (High & Wood Elf)',
    descEn: 'Graceful, long-lived scholars and archers attuned to nature and starlight.',
    descTh: 'เผ่าพันธุ์โบราณผู้สง่างาม อายุยืนยาว ผูกพันกับธรรมชาติและดาราจักรอย่างลึกซึ้ง',
    loreEn: 'Elves possess innate arcane grace. However, their contemplative culture abhors mindless berserker fury and petty thievery.',
    loreTh: 'เอลฟ์มีสัมผัสเวทมนตร์แต่กำเนิด วัฒนธรรมที่สุขุมไม่นิยมความบ้าคลั่งไร้สติ และรังเกียจการลักขโมยในเงามืด',
    traitNameEn: 'Fey Ancestry & Keen Senses',
    traitNameTh: 'สายเลือดพราย & ประสาทสัมผัสเฉียบคม',
    traitDescEn: '+2 DEX, +1 INT. Advantage against being charmed; cannot be magically put to sleep.',
    traitDescTh: 'เพิ่ม DEX +2, INT +1 ต้านทานเวทมนตร์สะกดจิต และไม่มีวันหลับใหลจากเวทมนตร์',
    abilityBonuses: { dex: 2, int: 1 },
    allowedClasses: ['wizard', 'ranger', 'rogue', 'bard', 'cleric'],
    recommendedClasses: ['wizard', 'ranger'],
    forbiddenClasses: [
      {
        classId: 'barbarian',
        reasonEn: 'Elven philosophy prioritizes grace, mindfulness, and discipline over chaotic rage.',
        reasonTh: 'ปรัชญาของเอลฟ์ยึดมั่นในสมาธิและท่วงท่าอันสง่างาม ขัดแย้งกับความคลั่งอันไร้การควบคุมของคนเถื่อน'
      },
      {
        classId: 'paladin',
        reasonEn: 'Traditional Elves follow the Seldarine pantheon and nature spirits, rarely swearing feudal oaths.',
        reasonTh: 'เอลฟ์นับถือวิญญาณแห่งผืนป่าและเทพดาราจักร มักไม่ผูกมัดตนด้วยคำสาบานศักดิ์สิทธิ์แบบอัศวินมนุษย์'
      }
    ],
    allowedBackgrounds: ['forest_guardian', 'arcane_scholar', 'ancient_noble', 'exile', 'scholar', 'noble', 'hunter', 'scout', 'wanderer'],
    recommendedBackgrounds: ['forest_guardian', 'arcane_scholar', 'ancient_noble', 'exile'],
    forbiddenBackgrounds: [
      {
        backgroundId: 'criminal',
        reasonEn: 'High elven culture strictly punishes petty burglary; thieves are exiled from the Silver Spires.',
        reasonTh: 'วัฒนธรรมเอลฟ์ชั้นสูงรังเกียจการลักขโมยอย่างรุนแรง ขโมยจะถูกเนรเทศออกจากหอคอยเงินทันที'
      },
      {
        backgroundId: 'clan_smith',
        reasonEn: 'Deep mountain runic smithing belongs to dwarven stone crafts, foreign to elven fey-wood crafting.',
        reasonTh: 'การตีเหล็กรูนใต้พิภพเป็นศาสตร์ของคนแคระ แตกต่างจากศิลปะพฤกษาและงานเงินของเอลฟ์'
      },
      {
        backgroundId: 'miner',
        reasonEn: 'Elves revere open canopies and starlight, finding subterranean stone shafts suffocating.',
        reasonTh: 'เอลฟ์รักอิสระใต้ฟากฟ้าและหมู่ดาว มองว่าการขุดเจาะใต้ดินอันมืดมิดคือการกักขังวิญญาณ'
      },
      {
        backgroundId: 'warband',
        reasonEn: 'Elven contemplative harmony rejects the brutal horde warfare of savage warbands.',
        reasonTh: 'ความสงบแห่งจิตวิญญาณเอลฟ์ปฏิเสธวิถีแห่งกองโจรและกองพันปล้นสะดม'
      }
    ],
    defaultPixelPreset: 'ranger',
    defaultPixelConfig: {
      presetId: 'ranger',
      hairStyle: 'ponytail',
      hairColor: '#fef08a',
      skinTone: '#f6dcc0',
      headwear: 'ranger_hood',
      outfit: 'tunic_green',
      heldItem: 'bow',
      feature: 'elf',
      eyes: '#3a9a6a'
    },
    icon: '🧝',
    dialogueTag: '[Elf]'
  },

  dwarf: {
    id: 'dwarf',
    nameEn: 'Dwarf',
    nameTh: 'คนแคระ (Mountain Dwarf)',
    descEn: 'Stout, resilient subterranean smiths and holy defenders of the forge.',
    descTh: 'ผู้ชำนาญการสร้าง ร่างกายหนาแน่น ทนทานต่อพิษ และศรัทธาในเตาหลอมบรรพชน',
    loreEn: 'Carved from mountain stone, dwarves thrive in heavy plate armor. They distrust fickle arcane wizardry and forest hunting.',
    loreTh: 'คนแคระเติบโตในเหมืองลึกและป้อมปราการหินใต้ดิน สวมเกราะหนา ไม่คุ้นเคยกับเวทมนตร์คาถาและไม่ล่าสัตว์ในป่า',
    traitNameEn: 'Dwarven Resilience & Stonecunning',
    traitNameTh: 'ความทรหดแห่งศิลา & ช่างหินชำนาญการ',
    traitDescEn: '+2 CON, +2 STR. Advantage on saving throws against poison and poison resistance.',
    traitDescTh: 'เพิ่ม CON +2, STR +2 ต้านทานพิษและได้รับความเสียหายจากพิษลดลงครึ่งหนึ่ง',
    abilityBonuses: { con: 2, str: 2 },
    allowedClasses: ['fighter', 'cleric', 'paladin', 'barbarian'],
    recommendedClasses: ['fighter', 'cleric'],
    forbiddenClasses: [
      {
        classId: 'wizard',
        reasonEn: 'Dwarven tradition focuses on runic forgecraft; academic arcane study is shunned.',
        reasonTh: 'วัฒนธรรมคนแคระยึดมั่นในอักขระแห่งเตาหลอม การร่ำเรียนเวทมนตร์วิชาการขัดกับธรรมเนียมบรรพบุรุษ'
      },
      {
        classId: 'rogue',
        reasonEn: 'Dwarven pride considers stealth and lockpicking dishonorable to the clan forge.',
        reasonTh: 'ศักดิ์ศรีคนแคระถือว่าการย่องเบาและสะเดาะกลอนเป็นการเสื่อมเสียเกียรติยศประจำตระกูล'
      },
      {
        classId: 'ranger',
        reasonEn: 'Dwarves thrive deep beneath mountains, not roaming open wilderness forests.',
        reasonTh: 'คนแคระอาศัยในอุโมงค์เหมืองหินใต้พิภพ จึงไม่มีความชำนาญในการแกะรอยสัตว์ป่าบนผิวดิน'
      },
      {
        classId: 'bard',
        reasonEn: 'Dwarven chants are solemn sacred dirges, not flamboyant tavern balladeering.',
        reasonTh: 'บทสวดคนแคระเป็นบทเพลงศักดิ์สิทธิ์แด่บรรพชน ไม่ใช่การขับขานเพลงกวีเร่ร่อนในโรงเตี๊ยม'
      }
    ],
    allowedBackgrounds: ['clan_smith', 'miner', 'clan_warrior', 'exile', 'soldier', 'merchant', 'mercenary', 'guardian'],
    recommendedBackgrounds: ['clan_smith', 'miner', 'clan_warrior', 'exile'],
    forbiddenBackgrounds: [
      {
        backgroundId: 'forest_guardian',
        reasonEn: 'Dwarves live in stone fortresses; deep forest nature rites are entirely outside their culture.',
        reasonTh: 'คนแคระสร้างบ้านแปงเมืองในหินผา พิธีกรรมพิทักษ์ป่าทึบจึงขัดกับขนบธรรมเนียมอย่างสิ้นเชิง'
      },
      {
        backgroundId: 'criminal',
        reasonEn: 'The Book of Grudges holds theft as an unforgivable clan stain punishable by permanent outcast.',
        reasonTh: 'สมุดบันทึกความแค้นถือว่าการลักขโมยเป็นมลทินร้ายแรงที่ไม่อาจให้อภัย'
      },
      {
        backgroundId: 'occult_scholar',
        reasonEn: 'Dwarven elders forbid dark void pacts; ancestral runic stonecraft is the only true magic.',
        reasonTh: 'ผู้อาวุโสคนแคระสั่งห้ามศาสตร์มืด อักขระรูนของบรรพบุรุษเท่านั้นคือเวทมนตร์ที่ถูกต้อง'
      }
    ],
    defaultPixelPreset: 'dwarf',
    defaultPixelConfig: {
      presetId: 'dwarf',
      hairStyle: 'beard_braided',
      hairColor: '#b91c1c',
      skinTone: '#ffedd5',
      headwear: 'none',
      outfit: 'plate_armor',
      heldItem: 'battleaxe'
    },
    icon: '🧔',
    dialogueTag: '[Dwarf]'
  },

  halfling: {
    id: 'halfling',
    nameEn: 'Halfling',
    nameTh: 'ฮาล์ฟลิง (Lightfoot Halfling)',
    descEn: 'Nimble, courageous, and cheerful folk with an affinity for stealth and comfort.',
    descTh: 'ชนเผ่าร่างเล็กที่ว่องไว มีไหวพริบ ร่าเริง และมีโชคลาภเกื้อหนุนอย่างน่าอัศจรรย์',
    loreEn: 'Halflings avoid the bloody burdens of war and heavy plate mail, preferring clever wits and agile fingers.',
    loreTh: 'ฮาล์ฟลิงหลีกเลี่ยงสงครามรุนแรงและเกราะเหล็กหนัก พวกเขาใช้ความคล่องตัวและโชคชะตาในการเอาตัวรอด',
    traitNameEn: 'Halfling Luck & Nimbleness',
    traitNameTh: 'โชคดีแห่งฮาล์ฟลิง & ความปราดเปรียว',
    traitDescEn: '+2 DEX, +1 CHA. Can reroll natural 1s on attack rolls and ability checks.',
    traitDescTh: 'เพิ่ม DEX +2, CHA +1 เมื่อทอยได้ 1 สามารถทอยใหม่ได้ 1 ครั้ง',
    abilityBonuses: { dex: 2, cha: 1 },
    allowedClasses: ['rogue', 'bard', 'ranger', 'cleric'],
    recommendedClasses: ['rogue', 'bard'],
    forbiddenClasses: [
      {
        classId: 'barbarian',
        reasonEn: 'Halfling stature cannot wield heavy greatweapons, and their peaceful culture rejects savage fury.',
        reasonTh: 'ขนาดร่างกายของฮาล์ฟลิงไม่สามารถถืออาวุธยักษ์ได้ และธรรมเนียมสงบสุขไม่สอดคล้องกับความคลั่ง'
      },
      {
        classId: 'paladin',
        reasonEn: 'Halfling culture values simple domestic joys over rigid dogmatic crusades and heavy plate.',
        reasonTh: 'ชาวฮาล์ฟลิงรักความเรียบง่ายและอบอุ่นในชุมชน ไม่นิยมการผูกมัดด้วยกฎสงครามครูเสดอันหนักอึ้ง'
      },
      {
        classId: 'fighter',
        reasonEn: 'Frontline heavy warfare is ill-suited to smaller folk who excel at agility and misdirection.',
        reasonTh: 'การสวมเกราะเหล็กหนาปะทะแถวหน้าไม่เหมาะกับสรีระที่เน้นความเร็วและความพริ้วไหว'
      }
    ],
    allowedBackgrounds: ['traveler', 'merchant', 'scout', 'farmer', 'criminal', 'wanderer', 'acolyte'],
    recommendedBackgrounds: ['traveler', 'merchant', 'scout', 'farmer'],
    forbiddenBackgrounds: [
      {
        backgroundId: 'warband',
        reasonEn: 'Halflings maintain peaceful shires and reject savage marauding warbands.',
        reasonTh: 'ชาวฮาล์ฟลิงรักความสงบในหมู่บ้าน และปฏิเสธวิถีแห่งกองโจรสงครามอันป่าเถื่อน'
      },
      {
        backgroundId: 'noble_bloodline',
        reasonEn: 'Halfling shires are egalitarian; draconic imperial dynasties are non-existent.',
        reasonTh: 'ฮาล์ฟลิงอยู่ร่วมกันอย่างเท่าเทียม ไม่มีระบบสายเลือดจักรพรรดิโบราณ'
      },
      {
        backgroundId: 'ancient_noble',
        reasonEn: 'Halflings reject high feudal court politics in favor of local community democracy.',
        reasonTh: 'ฮาล์ฟลิงไม่ยอมรับระบอบชนชั้นขุนนางศักดินา และยึดมั่นในประชาธิปไตยชุมชน'
      }
    ],
    defaultPixelPreset: 'rogue',
    defaultPixelConfig: {
      presetId: 'rogue',
      hairStyle: 'short',
      hairColor: '#78350f',
      skinTone: '#fed7aa',
      headwear: 'none',
      outfit: 'leather_doublet',
      heldItem: 'dagger'
    },
    icon: '👞',
    dialogueTag: '[Halfling]'
  },

  orc: {
    id: 'orc',
    nameEn: 'Orc / Half-Orc',
    nameTh: 'ออร์ค / ครึ่งออร์ค (Half-Orc)',
    descEn: 'Fierce warriors carrying primal blood, unmatched brute strength and endurance.',
    descTh: 'นักรบผู้เปี่ยมพละกำลังดั้งเดิม ดุดัน แข็งแกร่ง และยืนหยัดสู้อย่างไม่ยอมล้ม',
    loreEn: 'Half-orcs feel the burning battle drums in their blood. Scholarly libraries and peaceful monasteries reject them.',
    loreTh: 'สายเลือดนักรบเรียกร้องการประลองกำลังในสมรภูมิ พวกเขาถูกขับออกจากหอสมุดและวิหารของมนุษย์',
    traitNameEn: 'Relentless Endurance & Savage Attacks',
    traitNameTh: 'ความทรหดไม่ยอมล้ม & การฟันสังหาร',
    traitDescEn: '+2 STR, +1 CON. When reduced to 0 HP, drop to 1 HP instead once per day.',
    traitDescTh: 'เพิ่ม STR +2, CON +1 เมื่อพลังชีวิตลดเหลือ 0 จะฟื้นคืน 1 HP ทันที (วันละ 1 ครั้ง)',
    abilityBonuses: { str: 2, con: 1 },
    allowedClasses: ['barbarian', 'fighter', 'ranger', 'warlock'],
    recommendedClasses: ['barbarian', 'fighter'],
    forbiddenClasses: [
      {
        classId: 'wizard',
        reasonEn: 'Orc culture values martial prowess and ancestral totems; written book wizardry is foreign.',
        reasonTh: 'ออร์คยึดถือพละกำลังและบทสวดบรรพบุรุษ การนั่งอ่านตำราเวทมนตร์วิชาการไม่ใช่วิถีของเผ่า'
      },
      {
        classId: 'bard',
        reasonEn: 'Courtly diplomacy and musical panache clash with the guttural war cries of orc clans.',
        reasonTh: 'การดีดพิณขับกล่อมในราชสำนักขัดแย้งกับสัญชาตญาณเสียงกู่ร้องแห่งสงคราม'
      },
      {
        classId: 'cleric',
        reasonEn: 'Civilized high temples shun orcs from their holy priesthoods.',
        reasonTh: 'ศาสนสถานของดินแดนมนุษย์ไม่ยอมรับออร์คเข้าเป็นนักบวชชั้นสูง'
      }
    ],
    allowedBackgrounds: ['warband', 'hunter', 'mercenary', 'exile', 'outlander', 'soldier', 'clan_warrior'],
    recommendedBackgrounds: ['warband', 'hunter', 'mercenary', 'exile'],
    forbiddenBackgrounds: [
      {
        backgroundId: 'noble_bloodline',
        reasonEn: 'Orcs are barred from human royal courts and draconic imperial lines.',
        reasonTh: 'ออร์คถูกกีดกันออกจากราชสำนักมนุษย์และไม่มีส่วนเกี่ยวข้องกับสายเลือดจักรพรรดิมังกร'
      },
      {
        backgroundId: 'ancient_noble',
        reasonEn: 'Civilized high-court feudal dynasties reject orcs from aristocratic peerage.',
        reasonTh: 'ราชสำนักศักดินาโบราณไม่ยอมรับนักรบออร์คเข้าสู่สภาขุนนาง'
      },
      {
        backgroundId: 'arcane_scholar',
        reasonEn: 'Orc history is passed via battle scars and war drums, not academic ivory towers.',
        reasonTh: 'ประวัติศาสตร์ออร์คถ่ายทอดผ่านรอยแผลเป็นและกลองศึก ไม่ใช่วิชาการในหอคอยเวท'
      }
    ],
    defaultPixelPreset: 'goblin',
    defaultPixelConfig: {
      presetId: 'goblin',
      hairStyle: 'wild',
      hairColor: '#1c1a18',
      skinTone: '#86a862',
      headwear: 'none',
      outfit: 'barbarian_fur',
      heldItem: 'battleaxe',
      feature: 'tusks',
      eyes: '#c8902a'
    },
    icon: '👹',
    dialogueTag: '[Orc]'
  },

  tiefling: {
    id: 'tiefling',
    nameEn: 'Tiefling',
    nameTh: 'ทีฟลิง (Infernal Planetouched)',
    descEn: 'Charismatic individuals marked by infernal heritage, horned crowns and dark flames.',
    descTh: 'ผู้มีสายเลือดแห่งขุมนรก มีเสน่ห์ลึกลับ รูปลักษณ์สง่างามพร้อมเขาและเปลวไฟมืด',
    loreEn: 'Bearing horns and tails, tieflings are viewed with fear by temple priests. They excel at warlock pacts and subterfuge.',
    loreTh: 'มีเขาและดวงตาลุกโชน มักถูกวิหารศักดิ์สิทธิ์หวาดระแวง เชี่ยวชาญการทำสัญญาเวทมนตร์มืดและการเจรจาใต้ดิน',
    traitNameEn: 'Hellfire & Thaumaturgy',
    traitNameTh: 'เพลิงนรก & เวทมนตร์สัมผัส',
    traitDescEn: '+2 CHA, +1 INT. Resistance to Fire damage and darkvision.',
    traitDescTh: 'เพิ่ม CHA +2, INT +1 ได้รับความเสียหายจากไฟลดลงครึ่งหนึ่ง และมองเห็นในความมืด',
    abilityBonuses: { cha: 2, int: 1 },
    allowedClasses: ['warlock', 'rogue', 'wizard', 'bard', 'fighter'],
    recommendedClasses: ['warlock', 'bard'],
    forbiddenClasses: [
      {
        classId: 'paladin',
        reasonEn: 'Righteous knightly orders reject fiend-blooded mortals from taking sacred oaths.',
        reasonTh: 'กองอัศวินแห่งแสงปฏิเสธไม่ให้ผู้มีสายเลือดมารสาบานตนเป็นพาลาดิน'
      },
      {
        classId: 'cleric',
        reasonEn: 'Sun and Light deities burn infernal blood; orthodox temples deny tiefling ordination.',
        reasonTh: 'แสงสุริยะศักดิ์สิทธิ์เผาไหม้สายเลือดนรก วิหารหลักจึงไม่อนุญาตให้ทีฟลิงเป็นนักบวช'
      }
    ],
    allowedBackgrounds: ['outcast', 'occult_scholar', 'cult_escapee', 'wanderer', 'criminal', 'scholar', 'exile'],
    recommendedBackgrounds: ['outcast', 'occult_scholar', 'cult_escapee', 'wanderer'],
    forbiddenBackgrounds: [
      {
        backgroundId: 'noble_bloodline',
        reasonEn: 'Tieflings are marked by the infernal lower planes; draconic ancient bloodlines reject fiendish heritage.',
        reasonTh: 'ทีฟลิงมีรอยประทับจากแดนนรกภูมิ สายเลือดมังกรจักรพรรดิจึงไม่ยอมรับเชื้อสายมาร'
      },
      {
        backgroundId: 'ancient_noble',
        reasonEn: 'Superstitious mortal kingdoms deny infernal-blooded tieflings high aristocratic noble peerage.',
        reasonTh: 'อาณาจักรที่งมงายปฏิเสธการแต่งตั้งยศขุนนางชั้นสูงแก่ผู้มีสายเลือดปีศาจ'
      },
      {
        backgroundId: 'clan_smith',
        reasonEn: 'Mountain dwarf forge-clans keep runic smithing secrets closely guarded from fiend-blooded outcasts.',
        reasonTh: 'ตระกูลช่างตีเหล็กคนแคระหวงแหนความลับแห่งเตาหลอม ไม่ถ่ายทอดให้คนนอกที่มีสายเลือดนรก'
      }
    ],
    defaultPixelPreset: 'witch',
    defaultPixelConfig: {
      presetId: 'witch',
      hairStyle: 'wild',
      hairColor: '#2a1420',
      skinTone: '#c8606a',
      headwear: 'witch_hat',
      outfit: 'mage_robe',
      heldItem: 'staff_aether',
      feature: 'horns',
      eyes: '#f0c03a'
    },
    icon: '😈',
    dialogueTag: '[Tiefling]'
  },

  dragonborn: {
    id: 'dragonborn',
    nameEn: 'Dragonborn',
    nameTh: 'ดรากอนบอร์น (Dragonborn)',
    descEn: 'Proud draconic warriors endowed with elemental breath and chivalric clan honor.',
    descTh: 'นักรบผู้สืบสายเลือดมังกรโบราณ มีลมหายใจธาตุ และยึดมั่นในเกียรติยศแห่งเผ่าพันธุ์อย่างสูงสุด',
    loreEn: 'Dragonborn dedicate themselves to clan oaths and battlefield glory. Petty thievery brings exile.',
    loreTh: 'ดรากอนบอร์นอุทิศตนเพื่อเกียรติยศแห่งเผ่าและสมรภูมิ การลอบเร้นหรือการเป็นหัวขโมยนำมาซึ่งความอัปยศสูงสุด',
    traitNameEn: 'Draconic Breath & Damage Resistance',
    traitNameTh: 'ลมหายใจมังกร & การต้านทานธาตุ',
    traitDescEn: '+2 STR, +1 CHA. Can unleash an elemental breath weapon once per encounter.',
    traitDescTh: 'เพิ่ม STR +2, CHA +1 สามารถพ่นลมหายใจมังกรสร้างความเสียหายธาตุได้ในการต่อสู้',
    abilityBonuses: { str: 2, cha: 1 },
    allowedClasses: ['paladin', 'fighter', 'barbarian', 'cleric', 'warlock'],
    recommendedClasses: ['paladin', 'fighter'],
    forbiddenClasses: [
      {
        classId: 'rogue',
        reasonEn: 'Draconic code of honor strictly condemns pickpocketing, stealth, and cowardly assassination.',
        reasonTh: 'กฎเกียรติยศมังกรประณามการย่องเบา การซุ่มแทง และการขโมยของอย่างรุนแรง'
      },
      {
        classId: 'bard',
        reasonEn: 'Dragonborn focus on martial hymns of ancestry rather than frivolous tavern entertainment.',
        reasonTh: 'ดรากอนบอร์นให้ความสำคัญกับบทเพลงเกียรติยศแห่งบรรพบุรุษ ไม่ใช่นักร้องเพลงเร่ในโรงเตี๊ยม'
      }
    ],
    allowedBackgrounds: ['clan_warrior', 'guardian', 'draconic_scholar', 'noble_bloodline', 'soldier', 'scholar'],
    recommendedBackgrounds: ['clan_warrior', 'guardian', 'draconic_scholar', 'noble_bloodline'],
    forbiddenBackgrounds: [
      {
        backgroundId: 'criminal',
        reasonEn: 'Draconic honor dictates execution or exile for any thief who stains the clan name.',
        reasonTh: 'กฎเหล็กของเผ่ามังกรลงโทษการขโมยด้วยการประหารหรือเนรเทศออกจากตระกูลตลอดชีวิต'
      },
      {
        backgroundId: 'outcast',
        reasonEn: 'Dragonborn stand proud under clan banners; self-pitying pariah status is rejected.',
        reasonTh: 'ดรากอนบอร์นยืนหยัดอย่างทะนงใต้ธงตระกูล การยอมจำนนเป็นคนนอกคอกถือว่าไร้ศักดิ์ศรี'
      },
      {
        backgroundId: 'cult_escapee',
        reasonEn: 'Dragonborn warriors die fighting rather than surrendering to dark cult captivity.',
        reasonTh: 'นักรบดรากอนบอร์นสู้จนตัวตายในสนามรบมากกว่ายอมถูกลัทธิมารจับกุมเป็นเชลย'
      }
    ],
    defaultPixelPreset: 'torchbearer',
    defaultPixelConfig: {
      presetId: 'torchbearer',
      hairStyle: 'bald',
      hairColor: '#f59e0b',
      skinTone: '#b8603a',
      headwear: 'none',
      outfit: 'plate_armor',
      heldItem: 'sword_shield',
      feature: 'scales',
      eyes: '#f0b02a'
    },
    icon: '🐉',
    dialogueTag: '[Dragonborn]'
  }
};
