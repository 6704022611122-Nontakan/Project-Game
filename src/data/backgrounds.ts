/**
 * Chronicles of Aetheria - Character Backgrounds Database
 * Provides skill proficiencies, starting equipment/gold, and dialogue roleplay tags
 */

import { BackgroundId } from '../types/game';

export interface BackgroundDefinition {
  id: BackgroundId;
  nameEn: string;
  nameTh: string;
  descEn: string;
  descTh: string;
  skillProficiencies: string[];
  startingBonusGold: number;
  traitNameEn: string;
  traitNameTh: string;
  traitDescEn: string;
  traitDescTh: string;
  dialogueTag: string;
  icon: string;
}

export const BACKGROUNDS: Record<BackgroundId, BackgroundDefinition> = {
  soldier: {
    id: 'soldier',
    nameEn: 'Soldier',
    nameTh: 'ทหารผ่านศึก (Soldier)',
    descEn: 'Trained in formation tactics, barracks discipline, and martial authority.',
    descTh: 'ผ่านการฝึกฝนระเบียบวินัยในกองทัพ มีทักษะการรบเป็นทีมและความน่าเกรงขาม',
    skillProficiencies: ['Athletics', 'Intimidation'],
    startingBonusGold: 15,
    traitNameEn: 'Military Rank & Authority',
    traitNameTh: 'บารมีแห่งนายทหาร',
    traitDescEn: 'Guards and town militias respect your presence; +1 to Intimidation checks.',
    traitDescTh: 'ทหารยามและกองกำลังให้ความเกรงใจ ได้โบนัส +1 ในการข่มขู่',
    dialogueTag: '[Soldier]',
    icon: '🎖️'
  },
  scholar: {
    id: 'scholar',
    nameEn: 'Scholar',
    nameTh: 'นักปราชญ์ (Scholar)',
    descEn: 'Dedicated to uncovering ancient glyphs, crystal lore, and lost histories.',
    descTh: 'อุทิศตนให้กับการศึกษาอักขระโบราณ ประวัติศาสตร์ที่สาบสูญ และศาสตร์แห่งคริสตัล',
    skillProficiencies: ['Arcana', 'History'],
    startingBonusGold: 20,
    traitNameEn: 'Researcher of Antiquity',
    traitNameTh: 'ผู้รอบรู้โบราณคดี',
    traitDescEn: 'Automatically decipher forgotten runes; +1 to Arcana and Investigation checks.',
    traitDescTh: 'สามารถถอดรหัสอักขระโบราณได้ง่ายขึ้น ได้โบนัส +1 ตรวจสอบเวทมนตร์',
    dialogueTag: '[Scholar]',
    icon: '📜'
  },
  criminal: {
    id: 'criminal',
    nameEn: 'Criminal',
    nameTh: 'อาชญากร / นอกกฎหมาย (Criminal)',
    descEn: 'Familiar with underground syndicates, lockpicking, and streetwise survival.',
    descTh: 'คุ้นเคยกับตลาดมืด แหล่งกบดาน และทักษะเอาชีวิตรอดในเงามืด',
    skillProficiencies: ['Stealth', 'Deception'],
    startingBonusGold: 30,
    traitNameEn: 'Underworld Contact',
    traitNameTh: 'เส้นสายตลาดมืด',
    traitDescEn: 'Can find fencing contacts; +1 to Stealth checks and trap disarming.',
    traitDescTh: 'รู้จักแหล่งรับซื้อของเถื่อน ได้โบนัส +1 ในการลอบเร้นและปลดกับดัก',
    dialogueTag: '[Criminal]',
    icon: '🗝️'
  },
  noble: {
    id: 'noble',
    nameEn: 'Noble',
    nameTh: 'ขุนนางผู้สูงศักดิ์ (Noble)',
    descEn: 'Born to privilege, etiquette, and high-court diplomacy.',
    descTh: 'เกิดในตระกูลขุนนาง เชี่ยวชาญการทูต มารยาทชนชั้นสูง และการเจรจาต่อรอง',
    skillProficiencies: ['Persuasion', 'History'],
    startingBonusGold: 50,
    traitNameEn: 'Position of Privilege',
    traitNameTh: 'เอกสิทธิ์แห่งชนชั้นสูง',
    traitDescEn: 'Welcomed by town dignitaries; +2 to Persuasion checks when dealing with officials.',
    traitDescTh: 'ได้รับการต้อนรับจากผู้นำเมือง ได้โบนัส +2 ในการเจรจาโน้มน้าวใจ',
    dialogueTag: '[Noble]',
    icon: '💎'
  },
  outlander: {
    id: 'outlander',
    nameEn: 'Outlander',
    nameTh: 'คนแดนเถื่อน (Outlander)',
    descEn: 'Raised in wild frontier steppes where survival requires listening to the land.',
    descTh: 'เติบโตในดินแดนรกร้างชายขอบ รู้จักการหาอาหารและฟังเสียงสายลม',
    skillProficiencies: ['Athletics', 'Survival'],
    startingBonusGold: 10,
    traitNameEn: 'Wanderer\'s Eye',
    traitNameTh: 'สายตานักพเนจร',
    traitDescEn: 'Never lose direction in dense forests; party cannot be surprised by nature ambushes.',
    traitDescTh: 'ไม่มีวันหลงทางในป่าลึก และปาร์ตี้ไม่ตกเป็นเป้าการซุ่มโจมตีของสัตว์ป่า',
    dialogueTag: '[Outlander]',
    icon: '🌲'
  },
  acolyte: {
    id: 'acolyte',
    nameEn: 'Acolyte',
    nameTh: 'ผู้รับใช้ศาสนสถาน (Acolyte)',
    descEn: 'Spent years in service to a temple, performing sacred rituals and offering counsel.',
    descTh: 'รับใช้ในวิหารศักดิ์สิทธิ์ ปฏิบัติพิธีกรรมทางศาสนา และมีศรัทธาแรงกล้า',
    skillProficiencies: ['Religion', 'Insight'],
    startingBonusGold: 15,
    traitNameEn: 'Sanctuary Shelter',
    traitNameTh: 'ที่พึ่งแห่งศรัทธา',
    traitDescEn: 'Free lodging at temples and shrines; +1 to Insight and saving throws against curses.',
    traitDescTh: 'พักผ่อนฟรีในวิหาร ได้โบนัส +1 ในการหยั่งรู้จิตใจและต้านทานคำสาป',
    dialogueTag: '[Acolyte]',
    icon: '🕯️'
  },
  merchant: {
    id: 'merchant',
    nameEn: 'Merchant',
    nameTh: 'พ่อค้าวาณิช (Merchant)',
    descEn: 'Skilled in assessing item values, ledger management, and striking profitable bargains.',
    descTh: 'เชี่ยวชาญการประเมินมูลค่าสินค้า ตรวจสอบบัญชี และเจรจาค้าขายให้ได้กำไรสูงสุด',
    skillProficiencies: ['Persuasion', 'Insight'],
    startingBonusGold: 40,
    traitNameEn: 'Master of Coin',
    traitNameTh: 'นายหน้าค้ากำไร',
    traitDescEn: '10% discount on all shop purchases; gain +15% more gold from monster rewards.',
    traitDescTh: 'ซื้อของในร้านค้าลดราคา 10% และได้รับเงินทองจากการต่อสู้เพิ่มขึ้น 15%',
    dialogueTag: '[Merchant]',
    icon: '💰'
  },
  hunter: {
    id: 'hunter',
    nameEn: 'Hunter',
    nameTh: 'นายพรานช่ำชอง (Hunter)',
    descEn: 'Patient tracker skilled with snares, camouflage, and predatory creature anatomy.',
    descTh: 'พรานป่าผู้สุขุม เชี่ยวชาญการวางกับดัก พรางตัว และรู้จุดตายของอสูร',
    skillProficiencies: ['Perception', 'Survival'],
    startingBonusGold: 20,
    traitNameEn: 'Beast Slayer Lore',
    traitNameTh: 'ศาสตร์แห่งการล่าสัตว์ร้าย',
    traitDescEn: '+1 to Attack rolls against beast and monstrous creature types.',
    traitDescTh: 'เพิ่มความแม่นยำ +1 เมื่อโจมตีสัตว์ร้ายและมอนสเตอร์ในป่า',
    dialogueTag: '[Hunter]',
    icon: '🏹'
  }
};
