/**
 * Chronicles of Aetheria - Class Perceptions & Secret Intel Database
 * Tailored sensory and tactical insights that enrich party decision-making.
 */

import { ExpandedClassId } from '../types/game';
import { SecretInformation, ClassInsight } from '../types/multiplayer';

export const SCENE_CLASS_INSIGHTS: Record<string, Partial<Record<ExpandedClassId, ClassInsight>>> = {
  // Gate to Aetherwood / Village Gate
  'village_gate': {
    rogue: {
      classId: 'rogue',
      insightEn: 'You notice hidden tripwires disguised under dry pine needles near the left gatepost.',
      insightTh: 'คุณสังเกตเห็นเส้นลวดกับดักถูกพรางไว้ใต้กิ่งสนแห้งบริเวณเสาประตูด้านซ้าย',
      confidence: 'high'
    },
    wizard: {
      classId: 'wizard',
      insightEn: 'You sense residual abjuration runes carved into the lintel, humming with unstable celestial magic.',
      insightTh: 'คุณสัมผัสได้ถึงอักขระเวทป้องกันที่สลักไว้บนขื่อประตู กำลังสั่นสะเทือนด้วยไอเวทที่ไม่เสถียร',
      confidence: 'mystic'
    },
    cleric: {
      classId: 'cleric',
      insightEn: 'A chill passes down your spine; the air ahead smells faintly of necrotic blight.',
      insightTh: 'ไอเย็นยะเยือกแล่นผ่านสันหลัง อากาศเบื้องหน้ามีกลิ่นสาปจางๆ ของความเสื่อมทราม',
      confidence: 'high'
    },
    ranger: {
      classId: 'ranger',
      insightEn: 'Heavy corrupted beast tracks circle the perimeter, heading towards the western ravine.',
      insightTh: 'รอยเท้าสัตว์ร้ายกลายพันธุ์วนเวียนอยู่รอบแนวรั้ว มุ่งหน้าตรงไปยังหุบผาด้านทิศตะวันตก',
      confidence: 'high'
    },
    fighter: {
      classId: 'fighter',
      insightEn: 'The iron hinges on the wooden palisade are rusted through; a solid shoulder charge could force it open.',
      insightTh: 'บานพับเหล็กบนรั้วไม้เกิดสนิมกินจนกร่อน การกระแทกอย่างแรงจะสามารถพังมันออกได้ง่ายดาย',
      confidence: 'high'
    }
  },

  // Hearthfire Tavern
  'hearthfire_inn': {
    rogue: {
      classId: 'rogue',
      insightEn: 'The courier sitting in the dark corner is subtly concealing a heavy lockbox under his cloak.',
      insightTh: 'สายส่งสารในมุมมืดกำลังพยายามซ่อนหีบล็อกนิรภัยหนาไว้ใต้เสื้อคลุมอย่างมีพิรุธ',
      confidence: 'high'
    },
    wizard: {
      classId: 'wizard',
      insightEn: 'The hearth flame burns with a strange violet tinge; aether residue lingers in the chimney soot.',
      insightTh: 'เปลวไฟในเตาผิงมีประกายสีม่วงผิดธรรมชาติ เขม่าควันในปล่องไฟมีฝุ่นละอองเอเธอร์เกาะอยู่',
      confidence: 'mystic'
    },
    cleric: {
      classId: 'cleric',
      insightEn: 'The barmaid\'s silver medallion is blessed by the Sisterhood of Mercy; she is trustworthy.',
      insightTh: 'เหรียญเงินของสาวเสิร์ฟผ่านพิธีเจิมจากสำนักแห่งความเมตตา นางเป็นคนที่ไว้ใจได้',
      confidence: 'high'
    }
  },

  // Ancient Grove / Boss Lair
  'crystal_grove': {
    wizard: {
      classId: 'wizard',
      insightEn: 'The crystal core pulses every 6 seconds; striking immediately after a pulse bypasses its elemental shield!',
      insightTh: 'แกนกลางคริสตัลเต้นเป็นจังหวะทุก 6 วินาที การโจมตีทันทีหลังจังหวะชีพจรจะทะลวงเกราะเวทได้!',
      confidence: 'high'
    },
    fighter: {
      classId: 'fighter',
      insightEn: 'The Warden\'s left knee armor is cracked; targeting it will knock the titan off balance.',
      insightTh: 'เกราะเข่าซ้ายของวอร์เดนมีรอยร้าวแตก การเล็งโจมตีจุดนั้นจะทำให้มันเสียการทรงตัว!',
      confidence: 'high'
    },
    cleric: {
      classId: 'cleric',
      insightEn: 'Consecrated radiant spells will shatter the crystal\'s necrotic tether and weaken its regenerations.',
      insightTh: 'เวทมนตร์แสงศักดิ์สิทธิ์จะตัดสายใยแห่งความมืดของคริสตัลและยับยั้งการฟื้นฟูของมันได้',
      confidence: 'mystic'
    }
  }
};

export const SECRET_INFORMATION_POOL: SecretInformation[] = [
  {
    id: 'secret_stolen_cargo',
    revealedToPlayerId: '',
    requiredClass: 'rogue',
    titleEn: 'SECRET INTEL: Barnaby\'s Double Dealings',
    titleTh: 'ข้อมูลลับ: แผนการซ่อนเร้นของพ่อค้าบาร์นาบี',
    contentEn: 'You noticed the seal on Barnaby\'s cargo is stamped with the emblem of the Shadow Syndicate, not the official Merchant Guild. The crate contains forbidden raw aether shards worth hundreds of gold on the black market.',
    contentTh: 'คุณสังเกตเห็นตราประทับบนหีบสินค้าของบาร์นาบีเป็นตราของสมาคมเงามืด ไม่ใช่สมาคมการค้าทางการ หีบนี้บรรจุเศษผลึกเอเธอร์ต้องห้ามที่มีมูลค่ามหาศาลในตลาดมืด',
    isSharedWithParty: false
  },
  {
    id: 'secret_cultist_infiltrator',
    revealedToPlayerId: '',
    requiredClass: 'cleric',
    titleEn: 'SECRET INTEL: Dark Omen on the Elder',
    titleTh: 'ข้อมูลลับ: ลางร้ายเหนือผู้เฒ่าหมู่บ้าน',
    contentEn: 'You caught a brief glimpse of an inverted eclipse mark branded behind Elder Oakhaven\'s neck—the mark of the Sunken Citadel\'s heralds. He is withholding crucial lore about the crystal\'s corruption.',
    contentTh: 'คุณเหลือบเห็นรอยสักรูปสุริยุปราคาคว่ำที่ท้ายทอยของผู้เฒ่าโอ๊คฮาเวน—ซึ่งเป็นสัญลักษณ์ของทูตแห่งซันเคนซิทาเดล เขากำลังปกปิดความจริงบางอย่างเกี่ยวกับคำสาปของคริสตัล',
    isSharedWithParty: false
  },
  {
    id: 'secret_hidden_vault',
    revealedToPlayerId: '',
    requiredClass: 'wizard',
    titleEn: 'SECRET INTEL: Ley-Vault Ley-Cipher',
    titleTh: 'ข้อมูลลับ: รหัสผ่านห้องนิรภัยใต้พิภพ',
    contentEn: 'Your arcane deciphering revealed that entering the code "IGNIS-GLACIES-AETHER" at the sunken temple gate will bypass all guardian golems and lead directly to the relic chamber.',
    contentTh: 'การถอดรหัสเวทมนตร์ของคุณเผยให้เห็นว่า การเอ่ยนาม "อิกนิส-กลาซีส-เอเธอร์" ที่หน้าประตูวิหาร จะช่วยให้ผ่านโกเลมผู้พิทักษ์ทั้งหมดไปยังห้องเก็บสมบัติโบราณได้โดยตรง',
    isSharedWithParty: false
  }
];
