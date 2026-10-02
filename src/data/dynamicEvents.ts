/**
 * Chronicles of Aetheria - Dynamic World & Travel Events Database
 * Procedural events featuring mystery, moral dilemmas, ambushes, and rare surprises.
 */

import { StoryVoteSession } from '../types/multiplayer';

export interface DynamicWorldEvent {
  id: string;
  category: 'ambush' | 'rescue' | 'mystery' | 'merchant' | 'dilemma' | 'rare_surprise';
  titleEn: string;
  titleTh: string;
  narrationEn: string;
  narrationTh: string;
  background: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'legendary';
  voteSession: StoryVoteSession;
}

export const DYNAMIC_WORLD_EVENTS: DynamicWorldEvent[] = [
  {
    id: 'event_ambush_collapsed_bridge',
    category: 'ambush',
    titleEn: 'Ambush at the Broken Bridge',
    titleTh: 'การซุ่มโจมตีที่สะพานขาด',
    narrationEn: 'A splintered wooden bridge spans a roaring river ravine. Suddenly, bone archers emerge from the cliffside pines, arrows nocked! The party must coordinate an instant tactical response.',
    narrationTh: 'สะพานไม้ผุพังพาดข้ามหุบเหวที่มีแม่น้ำไหลเชี่ยวกราก ทันใดนั้น พลธนูโครงกระดูกโผล่ขึ้นมาจากแนวป่าสนบนหน้าผาพร้อมง้างคันศร! ปาร์ตี้ต้องตัดสินใจอย่างฉับพลัน',
    background: 'forest_mist',
    rarity: 'common',
    voteSession: {
      eventId: 'event_ambush_collapsed_bridge',
      titleEn: 'Tactical Party Decision: The Bridge Ambush',
      titleTh: 'การลงมติปาร์ตี้: รับมือการซุ่มโจมตีที่สะพาน',
      situationEn: 'Bone archers have the high ground. The wood looks unstable.',
      situationTh: 'พลธนูโครงกระดูกได้เปรียบชัยภูมิบนที่สูง และสะพานไม้ดูไม่มั่นคง',
      maxTime: 25,
      timeRemaining: 25,
      status: 'voting',
      votes: {},
      options: [
        {
          id: 'opt_shield_wall',
          textEn: '🛡️ Form a Shield Wall and advance slowly across (Fighter / Paladin lead)',
          textTh: '🛡️ ตั้งกำแพงโล่แล้วค่อยๆ เดินฝ่าข้ามสะพาน (นักรบ/พาลาดินนำหน้า)',
          recommendedByClass: 'fighter',
          perceivedBonusEn: '+4 Armor against arrows, safe crossing',
          perceivedBonusTh: 'เกราะ +4 ป้องกันธนู ข้ามสะพานได้อย่างปลอดภัย'
        },
        {
          id: 'opt_snipe_archers',
          textEn: '🏹 Loose pinpoint return fire into the snipers (Ranger / Wizard)',
          textTh: '🏹 ระดมยิงและร่ายมนตร์สวนกลับใส่พลซุ่มยิงบนหน้าผา (พราน/จอมเวท)',
          recommendedByClass: 'ranger',
          perceivedBonusEn: 'Eliminates archers before crossing',
          perceivedBonusTh: 'กำจัดพลซุ่มยิงก่อนข้ามสะพาน'
        },
        {
          id: 'opt_flank_ravine',
          textEn: '🗡️ Flank through the rocky riverbank to surprise them (Rogue)',
          textTh: '🗡️ ลอบเดินเลาะโขดหินริมน้ำเพื่อตลบหลังศัตรู (จอมโจร)',
          recommendedByClass: 'rogue',
          perceivedBonusEn: 'Surprise ambush from behind',
          perceivedBonusTh: 'ตลบหลังสร้างความประหลาดใจ'
        },
        {
          id: 'opt_retreat',
          textEn: '🏃 Fall back to the tree line and find a safer ford',
          textTh: '🏃 ถอยร่นกลับเข้าแนวป่าแล้วหาทางข้ามอื่นที่ปลอดภัยกว่า',
          perceivedBonusEn: 'Avoids combat risk entirely',
          perceivedBonusTh: 'หลีกเลี่ยงความเสี่ยงจากการต่อสู้'
        }
      ]
    }
  },
  {
    id: 'event_wandering_legendary_merchant',
    category: 'rare_surprise',
    titleEn: 'The Shimmering Astral Caravan',
    titleTh: 'คาราวานดวงดาวพเนจรในตำนาน',
    narrationEn: 'A lavish wagon drawn by a luminescent spectral elk glides out of the silver mist. The exotic trader "Xander the Star-Peddler" tips his velvet hat. "Greeting travelers! Rare relics from forgotten dimensions... for those with coin or wisdom."',
    narrationTh: 'เกวียนขบวนหรูหราเทียมด้วยกวางวิญญาณเรืองแสงเคลื่อนตัวออกมาจากสายหมอกสีเงิน พ่อค้าลึกลับ "แซนเดอร์ พ่อค้าแห่งดวงดาว" โค้งคำนับอย่างสง่างาม "ยินดีที่ได้พบเหล่านักเดินทาง! ข้ามีโบราณวัตถุจากต่างมิติ... สำหรับผู้ที่มีเหรียญทองหรือสติปัญญา"',
    background: 'tavern_warm',
    rarity: 'rare',
    voteSession: {
      eventId: 'event_wandering_legendary_merchant',
      titleEn: 'Astral Merchant Encounter: Party Choice',
      titleTh: 'การพบพ่อค้าดวงดาว: การลงมติปาร์ตี้',
      situationEn: 'The merchant offers one singular trade boon to the entire party.',
      situationTh: 'พ่อค้าดวงดาวเสนอมอบพรอันวิเศษให้แก่ปาร์ตี้หนึ่งประการ',
      maxTime: 25,
      timeRemaining: 25,
      status: 'voting',
      votes: {},
      options: [
        {
          id: 'opt_buy_party_buff',
          textEn: '✨ Pool 40 Gold to buy "Star-Blessing" (+2 ATK, +2 DEF to ALL for next 3 battles)',
          textTh: '✨ รวบรวม 40 เหรียญทองซื้อ "พรอวยชัยแห่งดวงดาว" (+2 ATK, +2 DEF ให้ทุกคนในการรบ 3 ครั้งถัดไป)',
          perceivedBonusEn: 'High party-wide combat enhancement',
          perceivedBonusTh: 'เสริมพลังการต่อสู้ให้สมาชิกทุกคน'
        },
        {
          id: 'opt_trade_aether_shard',
          textEn: '💎 Trade an Aether Shard for the "Astral Teleport Sigil"',
          textTh: '💎 แลกเศษผลึกเอเธอร์กับ "ตราประทับเคลื่อนย้ายพริบตา"',
          recommendedByClass: 'wizard',
          perceivedBonusEn: 'Unlocks instant travel to any conquered hub',
          perceivedBonusTh: 'ปลดล็อกการวาร์ปข้ามเมืองได้ทันที'
        },
        {
          id: 'opt_interrogate_merchant',
          textEn: '🔍 Question the merchant about the Lich King\'s true phylactery',
          textTh: '🔍 ซักถามข้อมูลลับเกี่ยวกับที่ซ่อนวิญญาณของลิชคิง',
          recommendedByClass: 'cleric',
          perceivedBonusEn: 'Reveals crucial secret intel for upcoming boss',
          perceivedBonusTh: 'เปิดเผยจุดอ่อนลับของบอสตัวถัดไป'
        },
        {
          id: 'opt_polite_farewell',
          textEn: '👋 Politely decline and save resources for the road ahead',
          textTh: '👋 กล่าวอำลาอย่างสุภาพและประหยัดเสบียงไว้เดินทางต่อ',
          perceivedBonusEn: 'Conserves gold and items',
          perceivedBonusTh: 'ประหยัดเหรียญทองและไอเทม'
        }
      ]
    }
  },
  {
    id: 'event_mimic_chest_dilemma',
    category: 'mystery',
    titleEn: 'The Gilded Chest in the Moonlit Shrine',
    titleTh: 'หีบทองคำปริศนาในศาลเจ้าร้าง',
    narrationEn: 'Inside a mossy alcove sits an ornate brass-bound chest glowing with faint golden luminescence. No dust sits on its lid. The air feels charged with static tension.',
    narrationTh: 'ในเวิ้งหินที่ปกคลุมด้วยมอส มีหีบทองเหลืองแกะสลักเรืองแสงสีทองจางๆ ไม่มีฝุ่นจับบนฝาหีบเลยแม้แต่น้อย บรรยากาศรอบข้างเต็มไปด้วยกลิ่นอายเวทมนตร์ตึงเครียด',
    background: 'ruins_rain',
    rarity: 'uncommon',
    voteSession: {
      eventId: 'event_mimic_chest_dilemma',
      titleEn: 'Party Decision: The Suspicious Gilded Chest',
      titleTh: 'การลงมติปาร์ตี้: หีบสมบัติทองคำต้องสงสัย',
      situationEn: 'Could this be legendary lost loot, or a ravenous toothy mimic lying in ambush?',
      situationTh: 'นี่คือหีบสมบัติล้ำค่าในตำนาน หรือเป็นตัวมิคิกจอมเขมือบที่ดักซุ่มรอเหยื่อ?',
      maxTime: 25,
      timeRemaining: 25,
      status: 'voting',
      votes: {},
      options: [
        {
          id: 'opt_inspect_lock_rogue',
          textEn: '🗝️ Have the Rogue inspect the keyhole for breathing teeth (DEX / Thieves\' Tools)',
          textTh: '🗝️ ให้จอมโจรตรวจสอบรูกุญแจดูว่ามีฟันหรือลมหายใจหรือไม่',
          recommendedByClass: 'rogue',
          perceivedBonusEn: 'Safe inspection without triggering trap',
          perceivedBonusTh: 'ตรวจสอบได้อย่างปลอดภัยไร้ความเสี่ยง'
        },
        {
          id: 'opt_blast_from_range',
          textEn: '🔥 Shoot a Fire Bolt at the hinges from 20 paces away',
          textTh: '🔥 ยิงลูกไฟใส่บานพับจากระยะปลอดภัย 20 ก้าว',
          recommendedByClass: 'wizard',
          perceivedBonusEn: 'Forces mimic to reveal itself or breaks lock',
          perceivedBonusTh: 'บังคับให้มิมิกเผยตัวหรือทำลายแม่กุญแจ'
        },
        {
          id: 'opt_bless_and_open',
          textEn: '✨ Recite a protective prayer and lift the lid together',
          textTh: '✨ สวดมนต์คุ้มครองและช่วยกันเปิดฝาหีบอย่างระมัดระวัง',
          recommendedByClass: 'cleric',
          perceivedBonusEn: '50% bonus gold if genuine, half damage if mimic',
          perceivedBonusTh: 'โบนัสทองหากเป็นของจริง ลดดาเมจครึ่งหนึ่งหากเป็นมิมิก'
        },
        {
          id: 'opt_leave_untouched',
          textEn: '🚫 Leave it strictly alone and march onwards',
          textTh: '🚫 เดินผ่านไปโดยไม่แตะต้องสิ่งแปลกปลอมใดๆ',
          perceivedBonusEn: 'Zero risk of injury or poison',
          perceivedBonusTh: 'ไม่มีความเสี่ยงต่อการบาดเจ็บ'
        }
      ]
    }
  }
];
