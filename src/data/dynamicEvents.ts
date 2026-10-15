/**
 * Chronicles of Aetheria - Dynamic World & Travel Events Database
 * Procedural events featuring mystery, moral dilemmas, ambushes, and rare surprises.
 * Fully mapped to the core Choice & Consequence pipeline.
 */

import { StoryVoteSession } from '../types/multiplayer';
import { StageOutcome } from '../types/stage';

export interface DynamicEventOutcome {
  outcomeType?: 'combat' | 'buff' | 'reward' | 'safe_retreat' | 'reputation_shift';
  goldChange?: number;
  xpGained?: number;
  hpDelta?: number;
  mpDelta?: number;
  reputationShift?: Record<string, number>;
  companionApprovalDelta?: { companionId: string; delta: number }[];
  statusInfliction?: { type: string; duration: number; power: number };
  combatEnemyId?: string;
  combatEnemyIds?: string[];
  toastEn: string;
  toastTh: string;
  items?: string[];
  skillPoints?: number;
  questProgress?: StageOutcome['questProgress'];
  worldStateEffects?: StageOutcome['worldStateEffects'];
  companionEffects?: StageOutcome['companionEffects'];
  unlocks?: StageOutcome['unlocks'];
  failForward?: boolean | string;
  actionType?: string;
}

export interface DynamicWorldEvent {
  id: string;
  category: 'ambush' | 'rescue' | 'mystery' | 'merchant' | 'dilemma' | 'rare_surprise';
  titleEn: string;
  titleTh: string;
  narrationEn: string;
  narrationTh: string;
  background: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'legendary';
  baseWeight?: number;
  minLevel?: number;
  minCorruption?: number;
  maxCorruption?: number;
  allowedRegions?: string[];
  allowedStages?: string[];
  minDanger?: number;
  maxDanger?: number;
  requiredCompanion?: string;
  requiredFaction?: { factionId: string; minRep?: number; maxRep?: number };
  requiredQuest?: { questId: string; status?: 'active' | 'completed' };
  voteSession: StoryVoteSession;
  outcomes?: Record<string, DynamicEventOutcome>;
  failureOutcomes?: Record<string, DynamicEventOutcome>;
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
    baseWeight: 100,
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
          perceivedBonusTh: 'เกราะ +4 ป้องกันธนู ข้ามสะพานได้อย่างปลอดภัย',
          diceCheck: {
            abilityKey: 'str',
            dc: 11,
            descriptionEn: 'STR Athletics check to lock shields against piercing volleys',
            descriptionTh: 'การทดสอบพละกำลังเพื่อตั้งกำแพงโล่ต้านทานห่ากระสุนธนู',
            failureConsequence: 'Shield line buckles partially under arrow volley'
          }
        },
        {
          id: 'opt_snipe_archers',
          textEn: '🏹 Loose pinpoint return fire into the snipers (Ranger / Wizard)',
          textTh: '🏹 ระดมยิงและร่ายมนตร์สวนกลับใส่พลซุ่มยิงบนหน้าผา (พราน/จอมเวท)',
          recommendedByClass: 'ranger',
          perceivedBonusEn: 'Eliminates archers before crossing',
          perceivedBonusTh: 'กำจัดพลซุ่มยิงก่อนข้ามสะพาน',
          diceCheck: {
            abilityKey: 'dex',
            dc: 12,
            descriptionEn: 'DEX Archery check to neutralize ridge snipers',
            descriptionTh: 'การทดสอบความแม่นยำเพื่อกำจัดพลธนูบนหน้าผา'
          }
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
    },
    outcomes: {
      opt_shield_wall: {
        outcomeType: 'reward',
        xpGained: 45,
        goldChange: 15,
        companionApprovalDelta: [{ companionId: 'aria', delta: 4 }],
        toastEn: '🛡️ Shield Wall holds firm! Party advances safely and loots dropped quivers (+45 XP, +15 Gold).',
        toastTh: '🛡️ กำแพงโล่ต้านทานลูกธนูได้อย่างมั่นคง! ปาร์ตี้ข้ามสะพานสำเร็จ (+45 XP, +15 Gold)'
      },
      opt_snipe_archers: {
        outcomeType: 'reward',
        xpGained: 55,
        goldChange: 20,
        companionApprovalDelta: [{ companionId: 'lyra', delta: 4 }, { companionId: 'kael', delta: 3 }],
        toastEn: '🏹 Precision counter-fire neutralizes the snipers completely (+55 XP, +20 Gold)!',
        toastTh: '🏹 การยิงสวนกลับอันแม่นยำกำจัดพลธนูศัตรูได้ราบคาบ (+55 XP, +20 Gold)!'
      },
      opt_flank_ravine: {
        outcomeType: 'combat',
        combatEnemyId: 'skeleton_warrior',
        combatEnemyIds: ['skeleton_warrior', 'shadow_wolf'],
        xpGained: 25,
        companionApprovalDelta: [{ companionId: 'mira', delta: 4 }],
        toastEn: '🗡️ Flanking maneuver engages enemies at point-blank range!',
        toastTh: '🗡️ การตลบหลังเปิดฉากการประจัญบานระยะประชิด!'
      },
      opt_retreat: {
        outcomeType: 'safe_retreat',
        hpDelta: 0,
        toastEn: '🏃 Disciplined retreat preserves party strength and avoids ambush.',
        toastTh: '🏃 การถอยร่นอย่างมีระเบียบช่วยรักษาพลังชีวิตของปาร์ตี้'
      }
    },
    failureOutcomes: {
      opt_shield_wall: {
        outcomeType: 'reward',
        xpGained: 25,
        hpDelta: -6,
        failForward: true,
        toastEn: '🛡️ Fail-Forward: Arrow volley pierces outer shield edge (-6 HP), but party crosses safely (+25 XP).',
        toastTh: '🛡️ Fail-Forward: ลูกธนูทะลุขอบโล่ (-6 HP) แต่ปาร์ตี้ข้ามสะพานได้สำเร็จ (+25 XP)'
      },
      opt_snipe_archers: {
        outcomeType: 'reward',
        xpGained: 30,
        hpDelta: -8,
        failForward: true,
        toastEn: '🏹 Fail-Forward: Counter-fire forces archers back, but returning arrow grazes party (-8 HP, +30 XP).',
        toastTh: '🏹 Fail-Forward: การยิงสวนทำให้พลธนูถอย แต่ถูกลูกธนูเฉียด (-8 HP, +30 XP)'
      }
    }
  },
  {
    id: 'event_wandering_legendary_merchant',
    category: 'merchant',
    titleEn: 'The Shimmering Astral Caravan',
    titleTh: 'คาราวานดวงดาวพเนจรในตำนาน',
    narrationEn: 'A lavish wagon drawn by a luminescent spectral elk glides out of the silver mist. The exotic trader "Xander the Star-Peddler" tips his velvet hat. "Greeting travelers! Rare relics from forgotten dimensions... for those with coin or wisdom."',
    narrationTh: 'เกวียนขบวนหรูหราเทียมด้วยกวางวิญญาณเรืองแสงเคลื่อนตัวออกมาจากสายหมอกสีเงิน พ่อค้าลึกลับ "แซนเดอร์ พ่อค้าแห่งดวงดาว" โค้งคำนับอย่างสง่างาม "ยินดีที่ได้พบเหล่านักเดินทาง! ข้ามีโบราณวัตถุจากต่างมิติ... สำหรับผู้ที่มีเหรียญทองหรือสติปัญญา"',
    background: 'tavern_warm',
    rarity: 'rare',
    baseWeight: 45,
    minLevel: 2,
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
          textEn: '✨ Pool 30 Gold to buy "Star-Blessing" (+2 ATK to hero)',
          textTh: '✨ รวบรวม 30 เหรียญทองซื้อ "พรอวยชัยแห่งดวงดาว" (+2 ATK ให้ฮีโร่)',
          perceivedBonusEn: 'High party-wide combat enhancement',
          perceivedBonusTh: 'เสริมพลังการต่อสู้ให้สมาชิกทุกคน'
        },
        {
          id: 'opt_trade_aether_shard',
          textEn: '💎 Purchase Rare Rejuvenation Elixir (40 Gold)',
          textTh: '💎 ซื้อยาวิเศษฟื้นฟูกายาจากต่างมิติ (40 เหรียญทอง)',
          recommendedByClass: 'wizard',
          perceivedBonusEn: 'Restores full party HP and MP',
          perceivedBonusTh: 'ฟื้นฟู HP และ MP ทั้งหมด'
        },
        {
          id: 'opt_interrogate_merchant',
          textEn: '🔍 Question the merchant about regional lore and monster weaknesses',
          textTh: '🔍 ซักถามข้อมูลลับเกี่ยวกับจุดอ่อนของสิ่งมีชีวิตในแดนนี้',
          recommendedByClass: 'cleric',
          perceivedBonusEn: 'Gains 60 XP through esoteric insight',
          perceivedBonusTh: 'ได้รับ 60 XP จากความรู้โบราณ'
        },
        {
          id: 'opt_polite_farewell',
          textEn: '👋 Politely decline and save resources for the road ahead',
          textTh: '👋 กล่าวอำลาอย่างสุภาพและประหยัดเสบียงไว้เดินทางต่อ',
          perceivedBonusEn: 'Conserves gold and items',
          perceivedBonusTh: 'ประหยัดเหรียญทองและไอเทม'
        }
      ]
    },
    outcomes: {
      opt_buy_party_buff: {
        outcomeType: 'buff',
        goldChange: -30,
        statusInfliction: { type: 'inspired', duration: 4, power: 2 },
        toastEn: '✨ The Star-Peddler bestows celestial inspiration upon your party (-30 Gold)!',
        toastTh: '✨ พ่อค้าดวงดาวประสิทธิ์ประสาทพรแห่งความฮึกเหิมให้แก่คุณ (-30 Gold)!'
      },
      opt_trade_aether_shard: {
        outcomeType: 'reward',
        goldChange: -40,
        hpDelta: 30,
        mpDelta: 15,
        toastEn: '💎 Astral Rejuvenation restores vitality to the hero (-40 Gold, +30 HP, +15 MP)!',
        toastTh: '💎 โอสถแห่งดวงดาวฟื้นฟูพลังชีวิตและมานาอย่างเต็มเปี่ยม (-40 Gold, +30 HP, +15 MP)!'
      },
      opt_interrogate_merchant: {
        outcomeType: 'reward',
        xpGained: 60,
        toastEn: '🔍 Arcane secrets shared by the astral traveler grant deep tactical wisdom (+60 XP)!',
        toastTh: '🔍 ปาร์ตี้ได้รับความรู้ลี้ลับทางยุทธวิธีจากนักเดินทางดวงดาว (+60 XP)!'
      },
      opt_polite_farewell: {
        outcomeType: 'safe_retreat',
        toastEn: '👋 You bid farewell to the caravan and continue on your path.',
        toastTh: '👋 คุณกล่าวอำลาขบวนเกวียนและมุ่งหน้าเดินทางต่อไป'
      }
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
    baseWeight: 70,
    voteSession: {
      eventId: 'event_mimic_chest_dilemma',
      titleEn: 'Party Decision: The Suspicious Gilded Chest',
      titleTh: 'การลงมติปาร์ตี้: หีบสมบัติทองคำต้องสงสัย',
      situationEn: 'Could this be legendary lost loot, or a ravenous toothy mimic lying in ambush?',
      situationTh: 'นี่คือหีบสมบัติล้ำค่าในตำนาน หรือเป็นตัวมิมิกจอมเขมือบที่ดักซุ่มรอเหยื่อ?',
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
          perceivedBonusTh: 'ตรวจสอบได้อย่างปลอดภัยไร้ความเสี่ยง',
          diceCheck: {
            abilityKey: 'dex',
            dc: 12,
            descriptionEn: 'DEX Sleight of Hand / Thieves Tools check',
            descriptionTh: 'การทดสอบความคล่องแคล่วและการสะเดาะกุญแจ'
          }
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
    },
    outcomes: {
      opt_inspect_lock_rogue: {
        outcomeType: 'reward',
        goldChange: 35,
        xpGained: 40,
        items: ['health_potion'],
        companionApprovalDelta: [{ companionId: 'mira', delta: 3 }],
        toastEn: '🗝️ Cautious lockpicking disarms the hidden needle! 35 Gold and Health Potion recovered safely (+40 XP)!',
        toastTh: '🗝️ การสะเดาะกุญแจอย่างระมัดระวังปลดเข็มพิษได้สำเร็จ! ได้รับ 35 Gold และ Health Potion (+40 XP)!'
      },
      opt_blast_from_range: {
        outcomeType: 'combat',
        combatEnemyId: 'shadow_wolf',
        xpGained: 30,
        companionApprovalDelta: [{ companionId: 'kael', delta: 3 }],
        toastEn: '🔥 The firebolt shatters the chest facade, revealing a frenzied beast!',
        toastTh: '🔥 ลูกไฟทำลายฉากพรางตัว เผยให้เห็นสัตว์ร้ายที่ดักซุ่มอยู่!'
      },
      opt_bless_and_open: {
        outcomeType: 'reward',
        goldChange: 50,
        xpGained: 35,
        companionApprovalDelta: [{ companionId: 'aria', delta: 3 }, { companionId: 'tomas', delta: 3 }],
        toastEn: '✨ Holy ward shields the lid as sacred relic gold spills forth (+50 Gold, +35 XP)!',
        toastTh: '✨ มนต์ศักดิ์สิทธิ์ปกป้องปาร์ตี้ขณะเปิดหีบโบราณสำเร็จ (+50 Gold, +35 XP)!'
      },
      opt_leave_untouched: {
        outcomeType: 'safe_retreat',
        toastEn: '🚫 The party leaves the eerie alcove untouched, risking nothing.',
        toastTh: '🚫 ปาร์ตี้เลือกที่จะไม่เสี่ยงและเดินผ่านเวิ้งหินไปอย่างปลอดภัย'
      }
    },
    failureOutcomes: {
      opt_inspect_lock_rogue: {
        outcomeType: 'reward',
        goldChange: 15,
        xpGained: 20,
        hpDelta: -5,
        statusInfliction: { type: 'poison', duration: 3, power: 4 },
        failForward: true,
        toastEn: '⚠️ Fail-Forward: Poison needle pricks your finger (-5 HP, Poisoned)! But the lock clicks open and you salvage 15 Gold.',
        toastTh: '⚠️ Fail-Forward: เข็มพิษทิ่มนิ้วมือ (-5 HP, ติดพิษ)! แต่กลไกสะเดาะหลุดและยังเก็บกู้ทองได้ 15 Gold'
      }
    }
  },
  {
    id: 'event_frontier_farmer_rescue',
    category: 'rescue',
    titleEn: 'Bloodfang Prowlers at the Mill',
    titleTh: 'หมาป่าเขี้ยวโลหิตล้อมโรงสี',
    narrationEn: 'Desperate cries echo from an abandoned water mill. A lone frontier miller and his apprentice have barricaded themselves inside while bloodfang predators claw at the timber doors.',
    narrationTh: 'เสียงร้องขอความช่วยเหลือดังมาจากโรงสีเก่า ชาวบ้านและเด็กฝึกงานขังตัวเองอยู่ข้างใน ขณะที่หมาป่าเขี้ยวโลหิตกำลังตะกุยประตูไม้อย่างบ้าคลั่ง',
    background: 'village_square',
    rarity: 'common',
    baseWeight: 85,
    voteSession: {
      eventId: 'event_frontier_farmer_rescue',
      titleEn: 'Rescue Mission: Defend the Water Mill',
      titleTh: 'ภารกิจช่วยเหลือ: ปกป้องโรงสีน้ำ',
      situationEn: 'The timber door is splintering. Action is urgently required.',
      situationTh: 'ประตูไม้กำลังจะพัง ต้องลงมือทันที',
      maxTime: 25,
      timeRemaining: 25,
      status: 'voting',
      votes: {},
      options: [
        {
          id: 'opt_charge_beasts',
          textEn: '⚔️ Charge into the pack with drawn blades to draw their fury',
          textTh: '⚔️ พุ่งเข้าใส่ฝูงหมาป่าเพื่อดึงดูดความสนใจ',
          recommendedByClass: 'fighter',
          perceivedBonusEn: 'Protects innocents completely, +Village reputation',
          perceivedBonusTh: 'ปกป้องชาวบ้านได้ 100%, เพิ่มชื่อเสียงหมู่บ้าน'
        },
        {
          id: 'opt_distract_torch',
          textEn: '🔥 Throw burning pitch torches to scatter the pack',
          textTh: '🔥 ขว้างคบเพลิงน้ำมันดินเพื่อทำให้ฝูงสัตว์แตกตื่น',
          recommendedByClass: 'ranger',
          perceivedBonusEn: 'Drives beasts away without taking damage',
          perceivedBonusTh: 'ขับไล่สัตว์ร้ายโดยไม่ได้รับบาดเจ็บ'
        },
        {
          id: 'opt_ignore_mill',
          textEn: '🏃 The road is perilous; avoid entanglement and press on',
          textTh: '🏃 เส้นทางข้างหน้าอันตราย หลีกเลี่ยงการพัวพันแล้วเดินทางต่อ',
          perceivedBonusEn: 'Saves party stamina and spells',
          perceivedBonusTh: 'ประหยัดพลังและมานาของปาร์ตี้'
        }
      ]
    },
    outcomes: {
      opt_charge_beasts: {
        outcomeType: 'combat',
        combatEnemyId: 'shadow_wolf',
        combatEnemyIds: ['shadow_wolf', 'shadow_wolf'],
        xpGained: 40,
        reputationShift: { village: 5 },
        companionApprovalDelta: [{ companionId: 'aria', delta: 5 }, { companionId: 'boran', delta: 3 }],
        toastEn: '⚔️ Heroic charge draws the beasts into combat! Eldermoor villagers will hear of this (+5 Village Rep)!',
        toastTh: '⚔️ การเข้าชาร์จอันกล้าหาญดึงดูดสัตว์ร้ายเข้าสู่การต่อสู้! ชาวบ้านเอลเดอร์มัวร์ซาบซึ้งใจ (+5 ชื่อเสียงหมู่บ้าน)!'
      },
      opt_distract_torch: {
        outcomeType: 'reward',
        xpGained: 50,
        goldChange: 25,
        reputationShift: { village: 4 },
        companionApprovalDelta: [{ companionId: 'lyra', delta: 4 }],
        toastEn: '🔥 Fiery distraction scatters the beasts! Grateful millers gift fresh flour supplies (+25 Gold, +50 XP)!',
        toastTh: '🔥 คบเพลิงขับไล่ฝูงสัตว์ร้ายจนเตลิดไป! ชาวโรงสีมอบเสบียงตอบแทน (+25 Gold, +50 XP)!'
      },
      opt_ignore_mill: {
        outcomeType: 'safe_retreat',
        companionApprovalDelta: [{ companionId: 'aria', delta: -5 }],
        toastEn: '⚠️ You bypass the cries. Aria looks back with quiet disappointment.',
        toastTh: '⚠️ คุณเดินผ่านเสียงกรีดร้องไป อาเรียมองกลับหลังด้วยความผิดหวังในใจ'
      }
    }
  },
  {
    id: 'event_cult_blood_altar',
    category: 'dilemma',
    titleEn: 'The Corrupted Obelisk of Blood',
    titleTh: 'เสาหินโลหิตต้องสาปของลัทธิทมิฬ',
    narrationEn: 'Deep in the twisted grove, an obsidian pillar hums with malevolent dark aether. Fresh crimson runes drip down its sides. It emanates immense forbidden power, but corrupts the very earth beneath it.',
    narrationTh: 'ลึกเข้าไปในดงไม้บิดเบี้ยว เสาหินออบซิเดียนส่งเสียงหึ่งก้องด้วยไอพลังเอเธอร์ทมิฬ รอยอักขระสีเลือดหยดลงมาตามขอบเสา มันแผ่พลังอำนาจต้องห้ามอันมหาศาล ทว่ากำลังกัดกร่อนผืนดินโดยรอบ',
    background: 'dungeon_crypt',
    rarity: 'rare',
    baseWeight: 50,
    minCorruption: 20,
    voteSession: {
      eventId: 'event_cult_blood_altar',
      titleEn: 'Moral Dilemma: The Blood Pillar',
      titleTh: 'การตัดสินใจเชิงศีลธรรม: เสาหินโลหิต',
      situationEn: 'Siphon the forbidden energy for raw power, or consecrate it to heal the land?',
      situationTh: 'จะดึงพลังอำนาจมืดมาเสริมพลัง หรือชำระล้างเพื่อฟื้นฟูแผ่นดิน?',
      maxTime: 25,
      timeRemaining: 25,
      status: 'voting',
      votes: {},
      options: [
        {
          id: 'opt_cleanse_altar',
          textEn: '✨ Channel radiant prayers to shatter the dark monolith (Purify Land)',
          textTh: '✨ ประสานพลังศักดิ์สิทธิ์ทำลายเสาหินทมิฬ (ชำระล้างแผ่นดิน)',
          recommendedByClass: 'cleric',
          perceivedBonusEn: '-15 Corruption, +Village & Guild reputation',
          perceivedBonusTh: 'ลดการกัดกร่อน -15, เพิ่มชื่อเสียงหมู่บ้านและกิลด์'
        },
        {
          id: 'opt_siphon_dark_power',
          textEn: '🔮 Absorb the bottled dark essence into an enchanted aether flask',
          textTh: '🔮 กักเก็บแก่นแท้แห่งความมืดใส่ขวดอาคมเพื่อนำมาใช้งาน',
          recommendedByClass: 'wizard',
          perceivedBonusEn: '+40 Gold, +Dark blessing buff, +10 Corruption',
          perceivedBonusTh: '+40 Gold, พลังโจมตีเพิ่มขึ้น, แต่เพิ่มการกัดกร่อน +10'
        },
        {
          id: 'opt_smash_crude',
          textEn: '🔨 Smite the stone with brute force and scatter the fragments',
          textTh: '🔨 ใช้ค้อนศึกทุบทำลายเสาหินด้วยพละกำลัง',
          recommendedByClass: 'fighter',
          perceivedBonusEn: 'Simple destruction, minor recoil damage',
          perceivedBonusTh: 'ทำลายอย่างรวดเร็ว แต่อาจโดนสะเก็ดหินเล็กน้อย'
        }
      ]
    },
    outcomes: {
      opt_cleanse_altar: {
        outcomeType: 'reward',
        xpGained: 65,
        reputationShift: { village: 6, guild: 6, cult: -10 },
        companionApprovalDelta: [{ companionId: 'aria', delta: 5 }, { companionId: 'kael', delta: 4 }],
        toastEn: '✨ Pure light shatters the blood pillar! The land breathes easier (+65 XP, -15 World Corruption)!',
        toastTh: '✨ แสงบริสุทธิ์ทำลายเสาหินโลหิตจนแหลกสลาย! ผืนดินกลับมาสงบสุข (+65 XP, ลดการกัดกร่อน)!'
      },
      opt_siphon_dark_power: {
        outcomeType: 'buff',
        goldChange: 40,
        xpGained: 40,
        statusInfliction: { type: 'dragon_fury', duration: 4, power: 3 },
        reputationShift: { cult: 5, village: -5 },
        companionApprovalDelta: [{ companionId: 'mira', delta: 4 }, { companionId: 'aria', delta: -5 }],
        toastEn: '🔮 Dark aether courses through your veins! Power granted at a spiritual cost (+40 Gold, +Dragon Fury)!',
        toastTh: '🔮 พลังเอเธอร์ทมิฬไหลเวียนในกาย! ได้รับพลังอำนาจแลกกับมลทิน (+40 Gold, +เพลิงมังกร)!'
      },
      opt_smash_crude: {
        outcomeType: 'reward',
        xpGained: 35,
        hpDelta: -5,
        companionApprovalDelta: [{ companionId: 'boran', delta: 4 }],
        toastEn: '🔨 Shattered stone fragments fly everywhere! Monolith destroyed (-5 HP recoil, +35 XP).',
        toastTh: '🔨 ค้อนยักษ์ทุบเสาหินแตกกระจาย! เสาหินถูกทำลาย (เสีย 5 HP, +35 XP)'
      }
    }
  },
  {
    id: 'event_celestial_stag_fountain',
    category: 'rare_surprise',
    titleEn: 'The Silver Stag at the Moon Well',
    titleTh: 'กวางเงินศักดิ์สิทธิ์ ณ บ่อน้ำแสงจันทร์',
    narrationEn: 'A tranquil glade opens before the party. Beside a crystalline moonlit pool drinks a majestic Silver Stag with antlers woven of starlight. The creature looks up with calm, ancient eyes, unhurried and unafraid.',
    narrationTh: 'ป่าโปร่งอันเงียบสงบปรากฏขึ้นเบื้องหน้า ริมบ่อน้ำแสงจันทร์ใสราวกระจก มีกวางสีเงินสง่างามที่มีเขาถักทอจากแสงดาวกำลังก้มดื่มน้ำ มันเงยหน้าขึ้นสบตากับปาร์ตี้ด้วยแววตาเปี่ยมปัญญาไร้ความหวาดกลัว',
    background: 'forest_mist',
    rarity: 'legendary',
    baseWeight: 20,
    minLevel: 1,
    voteSession: {
      eventId: 'event_celestial_stag_fountain',
      titleEn: 'Miraculous Encounter: The Silver Stag',
      titleTh: 'การพบพานมหัศจรรย์: กวางเงินศักดิ์สิทธิ์',
      situationEn: 'The sacred beast emanates boundless peace and restoration.',
      situationTh: 'สัตว์ศักดิ์สิทธิ์แผ่ความสงบและการเยียวยาอันไร้ขอบเขต',
      maxTime: 25,
      timeRemaining: 25,
      status: 'voting',
      votes: {},
      options: [
        {
          id: 'opt_bow_and_drink',
          textEn: '🙏 Bow in reverence and drink from the consecrated moon well',
          textTh: '🙏 โค้งคำนับด้วยความเคารพและดื่มน้ำจากบ่อน้ำศักดิ์สิทธิ์',
          perceivedBonusEn: 'Fully heals party and removes all debuffs',
          perceivedBonusTh: 'ฟื้นฟูพลังชีวิตเต็มเปี่ยมและลบล้างสถานะผิดปกติทั้งหมด'
        },
        {
          id: 'opt_commune_nature',
          textEn: '🌿 Offer fresh herbs and commune with the ancient spirit',
          textTh: '🌿 มอบสมุนไพรสดและสื่อสารจิตกับดวงวิญญาณพฤกษาโบราณ',
          recommendedByClass: 'ranger',
          perceivedBonusEn: 'Grants deep celestial blessing and 80 XP',
          perceivedBonusTh: 'ได้รับพรอวยชัยแห่งดวงดาวและ 80 XP'
        },
        {
          id: 'opt_quiet_spectacle',
          textEn: '✨ Stand in quiet awe, letting the serene aura wash over you',
          textTh: '✨ ยืนชมด้วยความสงบนิ่ง ปล่อยให้จิตใจได้รับการฟื้นฟู',
          perceivedBonusEn: 'Boosts all companion relationships by +5',
          perceivedBonusTh: 'เพิ่มค่าความสัมพันธ์กับสหายทุกคน +5'
        }
      ]
    },
    outcomes: {
      opt_bow_and_drink: {
        outcomeType: 'buff',
        hpDelta: 50,
        mpDelta: 25,
        statusInfliction: { type: 'blessed', duration: 5, power: 3 },
        companionApprovalDelta: [{ companionId: 'aria', delta: 4 }, { companionId: 'kael', delta: 4 }],
        toastEn: '🙏 Consecrated waters wash away all fatigue and afflictions (+50 HP, +25 MP, Blessed)!',
        toastTh: '🙏 สายน้ำศักดิ์สิทธิ์ชะล้างความเหนื่อยล้าและคำสาปทั้งมวล (+50 HP, +25 MP, ได้รับพร)!'
      },
      opt_commune_nature: {
        outcomeType: 'reward',
        xpGained: 80,
        statusInfliction: { type: 'inspired', duration: 5, power: 2 },
        companionApprovalDelta: [{ companionId: 'lyra', delta: 5 }],
        toastEn: '🌿 The Silver Stag touches its muzzle to your brow, granting timeless insight (+80 XP)!',
        toastTh: '🌿 กวางเงินจรดจมูกลงบนหน้าผากของคุณ มอบปัญญาญาณอันไร้กาลเวลา (+80 XP)!'
      },
      opt_quiet_spectacle: {
        outcomeType: 'reward',
        companionApprovalDelta: [
          { companionId: 'aria', delta: 5 },
          { companionId: 'kael', delta: 5 },
          { companionId: 'mira', delta: 5 },
          { companionId: 'lyra', delta: 5 },
          { companionId: 'boran', delta: 5 }
        ],
        toastEn: '✨ Shared reverence strengthens the bonds between all companions (+5 Relationship to all)!',
        toastTh: '✨ ความประทับใจร่วมกันหลอมรวมสายสัมพันธ์ของสหายทุกคนให้แน่นแฟ้น (+5 ความสัมพันธ์ทุกคน)!'
      }
    }
  },
  {
    id: 'event_smuggler_cache_tunnels',
    category: 'mystery',
    titleEn: 'Hidden Cache in the Smuggler Den',
    titleTh: 'คลังลับในถ้ำกองโจรลักลอบ',
    narrationEn: 'Behind a cluster of thorny brambles lies a concealed tunnel mouth marked with the subtle chalk glyphs of the Black Hollow Syndicate. Faint clinking of glass and metal echoes within.',
    narrationTh: 'หลังดงหนามรกทึบ มีปากทางเข้าอุโมงค์ลับที่ถูกทำสัญลักษณ์ชอล์กของสมาคมเงามืดแบล็กฮอลโลว์ มีเสียงกริ๊กเบาๆ ของขวดแก้วและโลหะสะท้อนออกมาจากด้านใน',
    background: 'night_dungeon',
    rarity: 'uncommon',
    baseWeight: 75,
    voteSession: {
      eventId: 'event_smuggler_cache_tunnels',
      titleEn: 'Tactical Decision: Smuggler Tunnel Cache',
      titleTh: 'การตัดสินใจของปาร์ตี้: คลังลับอุโมงค์โจรลักลอบ',
      situationEn: 'The tunnel may contain illicit supplies, traps, or syndicate guards.',
      situationTh: 'อุโมงค์อาจเต็มไปด้วยเสบียงเถื่อน กับดัก หรือเวรยามของกองโจร',
      maxTime: 25,
      timeRemaining: 25,
      status: 'voting',
      votes: {},
      options: [
        {
          id: 'opt_pick_lock_carefully',
          textEn: '🗝️ Disarm the tripwire and crack the iron supply strongbox (Rogue / DEX)',
          textTh: '🗝️ ปลดกับดักลวดสะดุดและสะเดาะกล่องเสบียงเหล็ก (จอมโจร/DEX)',
          recommendedByClass: 'rogue',
          perceivedBonusEn: 'Disarms traps safely, yields rare loot and gold',
          perceivedBonusTh: 'ปลดกับดักอย่างปลอดภัย ได้รับสมบัติและทอง'
        },
        {
          id: 'opt_barter_with_syndicate',
          textEn: '🤝 Announce peaceful intentions and offer to buy contraband openly',
          textTh: '🤝 ประกาศเจตนาเป็นมิตรและขอซื้อเสบียงเถื่อนโดยสุภาพ',
          perceivedBonusEn: '+Outlaws reputation, avoids any confrontation',
          perceivedBonusTh: 'เพิ่มชื่อเสียงสมาคมเงามืด หลีกเลี่ยงการปะทะ'
        },
        {
          id: 'opt_report_to_guards',
          textEn: '🛡️ Mark the location on your map to report to Eldermoor guards later',
          textTh: '🛡️ ทำเครื่องหมายบนแผนที่เพื่อแจ้งเวรยามเอลเดอร์มัวร์ในภายหลัง',
          recommendedByClass: 'paladin',
          perceivedBonusEn: '+Village reputation and guild commendation',
          perceivedBonusTh: 'เพิ่มชื่อเสียงหมู่บ้านและกิลด์'
        }
      ]
    },
    outcomes: {
      opt_pick_lock_carefully: {
        outcomeType: 'reward',
        goldChange: 35,
        xpGained: 45,
        companionApprovalDelta: [{ companionId: 'mira', delta: 4 }],
        toastEn: '🗝️ Trap bypassed cleanly! Discovered 35 Gold and contraband rations (+45 XP)!',
        toastTh: '🗝️ ปลดกับดักสำเร็จ! พบทอง 35 Gold และเสบียงล้ำค่า (+45 XP)!'
      },
      opt_barter_with_syndicate: {
        outcomeType: 'reputation_shift',
        goldChange: -15,
        xpGained: 30,
        reputationShift: { outlaws: 6 },
        companionApprovalDelta: [{ companionId: 'mira', delta: 2 }, { companionId: 'aria', delta: -3 }],
        toastEn: '🤝 Peaceful accord reached with smugglers (-15 Gold, +6 Syndicate Rep, +30 XP)!',
        toastTh: '🤝 บรรลุข้อตกลงกับพ่อค้าเถื่อนด้วยสันติวิธี (-15 Gold, +6 ชื่อเสียงสมาคมเงา, +30 XP)!'
      },
      opt_report_to_guards: {
        outcomeType: 'reward',
        xpGained: 40,
        reputationShift: { village: 5, guild: 4, outlaws: -5 },
        companionApprovalDelta: [{ companionId: 'aria', delta: 4 }],
        toastEn: '🛡️ Smuggler hideout mapped for town watch (+5 Village Rep, +4 Guild Rep, +40 XP)!',
        toastTh: '🛡️ บันทึกพิกัดรังโจรส่งเวรยามสำเร็จ (+5 ชื่อเสียงหมู่บ้าน, +4 ชื่อเสียงกิลด์, +40 XP)!'
      }
    }
  },
  {
    id: 'event_lost_aether_scout',
    category: 'rescue',
    titleEn: 'Stranded Guild Scout',
    titleTh: 'หน่วยสอดแนมกิลด์ผู้พลัดหลง',
    narrationEn: 'A wounded Adventurers Guild scout is pinned under a fallen aether-scorched oak, clutching a broken spear. Shadow prowlers circle in the gloom, waiting for sunset.',
    narrationTh: 'หน่วยสอดแนมกิลด์นักผจญภัยได้รับบาดเจ็บและถูกท่อนไม้ล้มทับ พลางกำหอกหักแน่น ฝูงสัตว์ร้ายในเงามืดกำลังวนเวียนรอเวลาพระอาทิตย์ตกดิน',
    background: 'forest_mist',
    rarity: 'common',
    baseWeight: 80,
    voteSession: {
      eventId: 'event_lost_aether_scout',
      titleEn: 'Rescue Action: Guild Scout Relief',
      titleTh: 'ปฏิบัติการช่วยเหลือ: หน่วยสอดแนมกิลด์',
      situationEn: 'Predators are closing in. Lift the log quickly or fend off the beasts first?',
      situationTh: 'สัตว์ร้ายกำลังคืบคลานเข้ามา จะช่วยยกไม้ก่อนหรือตั้งรับฝูงสัตว์ร้าย?',
      maxTime: 25,
      timeRemaining: 25,
      status: 'voting',
      votes: {},
      options: [
        {
          id: 'opt_heave_log_strength',
          textEn: '🏋️ Heave the heavy timber off the scout immediately (STR check / Fighter)',
          textTh: '🏋️ รวมพลังยกร่อนท่อนไม้ออกจากตัวหน่วยสอดแนมทันที (นักรบ/STR)',
          recommendedByClass: 'fighter',
          perceivedBonusEn: 'Frees the scout without causing further injury',
          perceivedBonusTh: 'ช่วยปลดปล่อยทหารสอดแนมได้อย่างรวดเร็ว'
        },
        {
          id: 'opt_protective_barrier',
          textEn: '✨ Cast a radiant protective barrier while tending wounds (Cleric / Paladin)',
          textTh: '✨ กางบาเรียศักดิ์สิทธิ์คุ้มกันพร้อมปฐมพยาบาลบาดแผล (นักบวช/พาลาดิน)',
          recommendedByClass: 'cleric',
          perceivedBonusEn: 'Heals the scout and repels shadow beasts',
          perceivedBonusTh: 'รักษาบาดแผลและขับไล่สัตว์เงา'
        },
        {
          id: 'opt_leave_scout',
          textEn: '🏃 Distract the beasts with trail rations and slip away',
          textTh: '🏃 โยนเสบียงล่อสัตว์ร้ายแล้วรีบถอยร่นออกไป',
          perceivedBonusEn: 'Avoids combat danger',
          perceivedBonusTh: 'หลีกเลี่ยงอันตรายจากการต่อสู้'
        }
      ]
    },
    outcomes: {
      opt_heave_log_strength: {
        outcomeType: 'reward',
        xpGained: 55,
        goldChange: 20,
        reputationShift: { guild: 6, village: 3 },
        companionApprovalDelta: [{ companionId: 'boran', delta: 4 }, { companionId: 'aria', delta: 3 }],
        toastEn: '🏋️ Scout pulled to safety! The Adventurers Guild rewards your valor (+20 Gold, +55 XP, +6 Guild Rep)!',
        toastTh: '🏋️ ช่วยเหลือหน่วยสอดแนมสำเร็จ! กิลด์นักผจญภัยปูนบำเหน็จ (+20 Gold, +55 XP, +6 ชื่อเสียงกิลด์)!'
      },
      opt_protective_barrier: {
        outcomeType: 'reward',
        xpGained: 60,
        goldChange: 25,
        reputationShift: { guild: 7 },
        companionApprovalDelta: [{ companionId: 'aria', delta: 5 }, { companionId: 'tomas', delta: 4 }],
        toastEn: '✨ Radiant ward drives beasts away and knits wounds (+25 Gold, +60 XP, +7 Guild Rep)!',
        toastTh: '✨ มนต์ศักดิ์สิทธิ์รักษาบาดแผลและขับไล่สัตว์ร้าย (+25 Gold, +60 XP, +7 ชื่อเสียงกิลด์)!'
      },
      opt_leave_scout: {
        outcomeType: 'safe_retreat',
        companionApprovalDelta: [{ companionId: 'aria', delta: -6 }],
        toastEn: '⚠️ You abandon the scout to their fate. Aria looks upon you with cold scorn.',
        toastTh: '⚠️ คุณปล่อยทิ้งหน่วยสอดแนมไว้ อาเรียมองคุณด้วยสายตาเย็นชาและผิดหวัง'
      }
    }
  },
  {
    id: 'event_shadow_stalker_prowl',
    category: 'ambush',
    titleEn: 'Midnight Stalkers in the Fog',
    titleTh: 'ผู้ล่าเงาทมิฬในสายหมอกยามเที่ยงคืน',
    narrationEn: 'Ghostly mist coalesces into predatory shapes. Twin pairs of crimson eyes ignite within the dark underbrush—feral shadow stalkers hunger for aether energy.',
    narrationTh: 'สายหมอกวิญญาณควบแน่นเป็นเงาร่างของสัตว์ร้าย ดวงตาสีเพลิงคู่หนึ่งส่องประกายวาววับในพุ่มไม้—นักล่าเงามืดกระหายกลิ่นอายเอเธอร์ในร่างปาร์ตี้',
    background: 'forest_mist',
    rarity: 'uncommon',
    baseWeight: 65,
    voteSession: {
      eventId: 'event_shadow_stalker_prowl',
      titleEn: 'Ambush Response: Midnight Predators',
      titleTh: 'การรับมือการซุ่มโจมตี: นักล่าแห่งราตรีกาล',
      situationEn: 'The creatures flank from opposite sides of the road.',
      situationTh: 'สัตว์ร้ายกำลังเข้าโอบล้อมทั้งสองฟากของถนน',
      maxTime: 25,
      timeRemaining: 25,
      status: 'voting',
      votes: {},
      options: [
        {
          id: 'opt_coordinated_stand',
          textEn: '⚔️ Back-to-back formation! Prepare counter-strikes (Fighter / Tank lead)',
          textTh: '⚔️ หันหลังชนกันตั้งขบวนวงกลม! เตรียมโจมตีสวนกลับ (นักรบนำทัพ)',
          recommendedByClass: 'fighter',
          perceivedBonusEn: 'Defensive coordination negates enemy surprise advantage',
          perceivedBonusTh: 'การตั้งรับอย่างเป็นระเบียบลบล้างความได้เปรียบของศัตรู'
        },
        {
          id: 'opt_sunlight_flare',
          textEn: '☀️ Ignite a radiant solar flash to blind the stalkers (Wizard / Cleric)',
          textTh: '☀️ ระเบิดแสงสุริยันศักดิ์สิทธิ์ทำให้สัตว์ร้ายตาพร่ามัว (จอมเวท/นักบวช)',
          recommendedByClass: 'wizard',
          perceivedBonusEn: 'Blinds enemies and drives them into retreat',
          perceivedBonusTh: 'ทำให้ศัตรูตาพร่ามัวและล่าถอย'
        },
        {
          id: 'opt_tactical_flee',
          textEn: '🏃 Scatter caltrops and sprint toward illuminated village boundary',
          textTh: '🏃 โปรยหนามเหล็กสกัดกั้นแล้ววิ่งหนีเข้าสู่เขตหมู่บ้าน',
          perceivedBonusEn: 'Conserves combat strength',
          perceivedBonusTh: 'รักษาพลังชีวิตจากการต่อสู้'
        }
      ]
    },
    outcomes: {
      opt_coordinated_stand: {
        outcomeType: 'combat',
        combatEnemyId: 'shadow_wolf',
        combatEnemyIds: ['shadow_wolf', 'shadow_wolf'],
        xpGained: 45,
        companionApprovalDelta: [{ companionId: 'boran', delta: 4 }],
        toastEn: '⚔️ Coordinated counter-offensive engages the shadow predators!',
        toastTh: '⚔️ ขบวนรบอันแข็งแกร่งเปิดฉากตอบโต้ฝูงสัตว์ร้าย!'
      },
      opt_sunlight_flare: {
        outcomeType: 'reward',
        xpGained: 50,
        goldChange: 15,
        companionApprovalDelta: [{ companionId: 'kael', delta: 4 }],
        toastEn: '☀️ Blinding solar flare banishes the shadows, leaving behind dropped aether shards (+15 Gold, +50 XP)!',
        toastTh: '☀️ ประกายแสงสุริยันขับไล่เงามืดจนเตลิดไป ทิ้งสะเก็ดเอเธอร์ไว้ (+15 Gold, +50 XP)!'
      },
      opt_tactical_flee: {
        outcomeType: 'safe_retreat',
        toastEn: '🏃 Caltrops slow the beasts as the party safely reaches the perimeter.',
        toastTh: '🏃 หนามเหล็กช่วยถ่วงเวลาให้ปาร์ตี้หลบหนีเข้าสู่เขตปลอดภัย'
      }
    }
  },
  {
    id: 'event_ancient_archmage_riddle',
    category: 'mystery',
    titleEn: 'The Floating Astral Sphinx',
    titleTh: 'สฟิงซ์ลอยฟ้าแห่งดวงดาวโบราณ',
    narrationEn: 'A colossal runic face of carved lapis lazuli floats three paces above an ancient stone dais. Its jeweled eyes hum with celestial intellect. "Traveler... answer the riddle of the cosmos, or depart empty-handed."',
    narrationTh: 'ใบหน้าหินลาพิสสลักอักขระลอยตระหง่านอยู่เหนือแท่นบูชา ดวงตาอัญมณีเปล่งประกายภูมิปัญญาแห่งจักรวาล "เหล่านักเดินทาง... จงตอบปริศนาแห่งดวงดาว หรือจงกลับไปมือเปล่า"',
    background: 'ancient_altar',
    rarity: 'rare',
    baseWeight: 50,
    minLevel: 2,
    voteSession: {
      eventId: 'event_ancient_archmage_riddle',
      titleEn: 'Cosmic Riddle: The Astral Sphinx',
      titleTh: 'ปริศนาจักรวาล: สฟิงซ์แห่งดวงดาว',
      situationEn: 'The sphinx asks: "What is born in silence, weaves fate without hands, yet binds gods and mortals alike?"',
      situationTh: 'สฟิงซ์ถาม: "สิ่งใดกำเนิดในความเงียบ ถักทอชะตากรรมโดยไร้ฝ่ามือ ทว่าผูกมัดทั้งทวยเทพและมนุษย์?"',
      maxTime: 25,
      timeRemaining: 25,
      status: 'voting',
      votes: {},
      options: [
        {
          id: 'opt_answer_time',
          textEn: '⏳ Answer: "Time and Destiny" (Wisdom / Arcana)',
          textTh: '⏳ ตอบ: "กาลเวลาและชะตากรรม" (ปัญญา/ศาสตร์ลี้ลับ)',
          recommendedByClass: 'wizard',
          perceivedBonusEn: 'Correct answer yields profound arcane blessing',
          perceivedBonusTh: 'คำตอบที่ถูกต้องมอบพรอันล้ำค่า'
        },
        {
          id: 'opt_answer_aether',
          textEn: '✨ Answer: "The Primordial Aether" (Intuition)',
          textTh: '✨ ตอบ: "กระแสเอเธอร์ดึกดำบรรพ์" (สัญชาตญาณ)',
          recommendedByClass: 'cleric',
          perceivedBonusEn: 'Philosophical resonance with ancient spirit',
          perceivedBonusTh: 'สอดคล้องกับเจตจำนงของวิญญาณโบราณ'
        },
        {
          id: 'opt_smash_riddle',
          textEn: '🔨 Refuse the games of stone idols and demand passage',
          textTh: '🔨 ปฏิเสธการเล่นทายคำของรูปปั้นหินและเดินทางต่อ',
          perceivedBonusEn: 'No time wasted on puzzles',
          perceivedBonusTh: 'ไม่เสียเวลาถอดรหัส'
        }
      ]
    },
    outcomes: {
      opt_answer_time: {
        outcomeType: 'buff',
        xpGained: 75,
        statusInfliction: { type: 'inspired', duration: 5, power: 3 },
        companionApprovalDelta: [{ companionId: 'kael', delta: 5 }, { companionId: 'aria', delta: 3 }],
        toastEn: '⏳ "Wise indeed," the Sphinx intones. Starlight crowns your brow (+75 XP, Inspired Buff)!',
        toastTh: '⏳ "เจ้าตอบได้เฉียบแหลมยิ่ง" สฟิงซ์กล่าว แสงดาวประทานพรครอบลงบนหน้าผาก (+75 XP, บัฟฮึกเหิม)!'
      },
      opt_answer_aether: {
        outcomeType: 'reward',
        xpGained: 60,
        goldChange: 30,
        companionApprovalDelta: [{ companionId: 'kael', delta: 4 }],
        toastEn: '✨ The dais opens, unveiling ancient enchanted relics (+30 Gold, +60 XP)!',
        toastTh: '✨ แท่นหินเปิดออก เผยให้เห็นโบราณวัตถุและเหรียญทองโบราณ (+30 Gold, +60 XP)!'
      },
      opt_smash_riddle: {
        outcomeType: 'safe_retreat',
        toastEn: '🚶 The stone face closes its eyes with a quiet sigh as you pass by.',
        toastTh: '🚶 ใบหน้าหินปิดเปลือกตาลงพร้อมเสียงถอนหายใจแผ่วเบาขณะที่คุณเดินผ่านไป'
      }
    }
  },
  {
    id: 'event_plague_cart_dilemma',
    category: 'dilemma',
    titleEn: 'The Quarantined Pilgrim Cart',
    titleTh: 'เกวียนผู้แสวงบุญในเขตกักกันโรค',
    narrationEn: 'A broken wooden wagon sits halted at the crossroads, adorned with quarantine bells. Several feverish travelers plead for water and medicine, while nearby town militia warn travelers to keep away on pain of death.',
    narrationTh: 'เกวียนไม้หักจอดนิ่งอยู่ตรงทางแยก มีกระดิ่งกักกันโรคแขวนอยู่ ผู้แสวงบุญตัวร้อนรุมร้องขอน้ำและยารักษา ขณะที่กองกำลังชาวบ้านใกล้ๆ สั่งห้ามใครเข้าใกล้เด็ดขาด',
    background: 'village_square',
    rarity: 'uncommon',
    baseWeight: 70,
    voteSession: {
      eventId: 'event_plague_cart_dilemma',
      titleEn: 'Moral Dilemma: The Quarantined Cart',
      titleTh: 'การตัดสินใจเชิงศีลธรรม: เกวียนเขตกักกัน',
      situationEn: 'Offer scarce medicinal supplies, honor the strict quarantine, or negotiate with the militia?',
      situationTh: 'จะแบ่งปันยารักษา เคารพคำสั่งกักกันโรค หรือเจรจากับกองกำลังชาวบ้าน?',
      maxTime: 25,
      timeRemaining: 25,
      status: 'voting',
      votes: {},
      options: [
        {
          id: 'opt_purify_illness',
          textEn: '✨ Administer healing prayers and spare a potion to cure the pilgrims (Cleric)',
          textTh: '✨ ใช้มนต์บำบัดศักดิ์สิทธิ์และแบ่งปันโอสถรักษาผู้แสวงบุญ (นักบวช)',
          recommendedByClass: 'cleric',
          perceivedBonusEn: 'Saves innocent lives, massive moral praise',
          perceivedBonusTh: 'ช่วยชีวิตผู้บริสุทธิ์ ได้รับความเคารพอย่างสูง'
        },
        {
          id: 'opt_enforce_quarantine',
          textEn: '🛡️ Stand with town militia to prevent contagion spreading to Eldermoor',
          textTh: '🛡️ ร่วมมือกับกองกำลังชาวบ้านเพื่อป้องกันโรคระบาดเข้าสู่หมู่บ้าน',
          recommendedByClass: 'paladin',
          perceivedBonusEn: '+Village reputation and militia trust',
          perceivedBonusTh: 'เพิ่มชื่อเสียงหมู่บ้านและความไว้วางใจ'
        },
        {
          id: 'opt_avoid_entanglement',
          textEn: '🏃 Circle around the checkpoint silently to avoid contamination',
          textTh: '🏃 เดินอ้อมจุดตรวจอย่างเงียบเชียบเพื่อไม่ให้สัมผัสเชื้อโรค',
          perceivedBonusEn: 'Safest choice for party health',
          perceivedBonusTh: 'ปลอดภัยที่สุดต่อสุขภาพของปาร์ตี้'
        }
      ]
    },
    outcomes: {
      opt_purify_illness: {
        outcomeType: 'reward',
        xpGained: 65,
        reputationShift: { village: 4, guild: 5 },
        companionApprovalDelta: [{ companionId: 'aria', delta: 5 }, { companionId: 'tomas', delta: 4 }],
        toastEn: '✨ Miracle of radiant healing dispels the fever! The travelers weep with gratitude (+65 XP, +Village/Guild Rep)!',
        toastTh: '✨ ปาฏิหาริย์แห่งแสงสว่างรักษาไข้จนหายปลิดทิ้ง! เหล่าผู้แสวงบุญซาบซึ้งใจ (+65 XP, เพิ่มชื่อเสียง)!'
      },
      opt_enforce_quarantine: {
        outcomeType: 'reputation_shift',
        xpGained: 40,
        reputationShift: { village: 6 },
        companionApprovalDelta: [{ companionId: 'boran', delta: 3 }, { companionId: 'aria', delta: -3 }],
        toastEn: '🛡️ Strict quarantine enforced to protect the village (+6 Village Rep, +40 XP).',
        toastTh: '🛡️ บังคับใช้มาตรการกักกันโรคอย่างเข้มงวดเพื่อความปลอดภัยของส่วนรวม (+6 ชื่อเสียงหมู่บ้าน, +40 XP)'
      },
      opt_avoid_entanglement: {
        outcomeType: 'safe_retreat',
        toastEn: '🏃 The party bypasses the checkpoint without contracting the affliction.',
        toastTh: '🏃 ปาร์ตี้เดินทางอ้อมจุดตรวจไปได้อย่างปลอดภัย'
      }
    }
  },
  {
    id: 'event_phoenix_feather_shrine',
    category: 'rare_surprise',
    titleEn: 'The Altar of the Solar Phoenix',
    titleTh: 'แท่นบูชาขนนกฟีนิกซ์สุริยัน',
    narrationEn: 'Perched upon a sun-drenched crag sits a golden brazier that burns without fuel. Within the shimmering sacred flame floats a solitary molten feather of the legendary Solar Phoenix, radiating vibrant rebirth.',
    narrationTh: 'บนชะง่อนผาที่อาบแสงตะวัน มีกระถางทองคำที่ลุกไหม้โดยไร้เชื้อเพลิง ภายในเปลวเพลิงศักดิ์สิทธิ์มีขนนกหลอมเหลวของพญาฟีนิกซ์สุริยันลอยอยู่ แผ่ไอพลังแห่งการคืนชีพและความอบอุ่น',
    background: 'ancient_altar',
    rarity: 'legendary',
    baseWeight: 25,
    minLevel: 2,
    voteSession: {
      eventId: 'event_phoenix_feather_shrine',
      titleEn: 'Legendary Boon: The Solar Phoenix Altar',
      titleTh: 'พรอันล้ำค่าในตำนาน: แท่นบูชาฟีนิกซ์สุริยัน',
      situationEn: 'The holy flame can imbue one profound blessing upon the party.',
      situationTh: 'เปลวเพลิงศักดิ์สิทธิ์สามารถประสาทพรวิเศษหนึ่งประการแก่ปาร์ตี้',
      maxTime: 25,
      timeRemaining: 25,
      status: 'voting',
      votes: {},
      options: [
        {
          id: 'opt_touch_flame_revitalize',
          textEn: '🔥 Reach into the embers to bathe the party in the Flame of Rebirth',
          textTh: '🔥 ยื่นมือสัมผัสเปลวเพลิงเพื่ออาบเพลิงแห่งการกำเนิดใหม่ให้ปาร์ตี้',
          perceivedBonusEn: 'Fully revives and restores all party HP & MP',
          perceivedBonusTh: 'ชุบชีวิตและฟื้นฟู HP/MP ของทุกคนจนเต็มเปี่ยม'
        },
        {
          id: 'opt_channel_solar_wrath',
          textEn: '⚔️ Channel the heat into the party\'s weapons (Dragon Fury Buff)',
          textTh: '⚔️ ผสานความร้อนเข้าสู่อาวุธของปาร์ตี้ (บัฟเพลิงมังกร)',
          recommendedByClass: 'fighter',
          perceivedBonusEn: 'Grants fierce combat damage enhancement',
          perceivedBonusTh: 'เสริมพลังการโจมตีอย่างมหาศาล'
        },
        {
          id: 'opt_reverent_prayer',
          textEn: '🙏 Offer a silent song of gratitude to the eternal flames',
          textTh: '🙏 ขับขานบทเพลงสรรเสริญแด่เปลวเพลิงนิรันดร์',
          perceivedBonusEn: 'Grants 100 XP and party-wide relationship boost',
          perceivedBonusTh: 'ได้รับ 100 XP และเพิ่มความสัมพันธ์กับสหายทุกคน'
        }
      ]
    },
    outcomes: {
      opt_touch_flame_revitalize: {
        outcomeType: 'buff',
        hpDelta: 60,
        mpDelta: 30,
        statusInfliction: { type: 'blessed', duration: 5, power: 3 },
        companionApprovalDelta: [{ companionId: 'aria', delta: 4 }, { companionId: 'lyra', delta: 4 }],
        toastEn: '🔥 The Flame of Rebirth washes away all wounds and fatigue (+60 HP, +30 MP, Blessed)!',
        toastTh: '🔥 เพลิงแห่งการกำเนิดใหม่ชะล้างบาดแผลและความเหนื่อยล้าจนหมดสิ้น (+60 HP, +30 MP, ได้รับพร)!'
      },
      opt_channel_solar_wrath: {
        outcomeType: 'buff',
        xpGained: 50,
        statusInfliction: { type: 'dragon_fury', duration: 5, power: 4 },
        companionApprovalDelta: [{ companionId: 'boran', delta: 5 }],
        toastEn: '⚔️ Solar fire courses through your armaments! Weapons blazing with Dragon Fury (+50 XP)!',
        toastTh: '⚔️ เปลวเพลิงสุริยันหลอมรวมเข้ากับศาสตราวุธ! อาวุธลุกโชนด้วยเพลิงมังกร (+50 XP)!'
      },
      opt_reverent_prayer: {
        outcomeType: 'reward',
        xpGained: 100,
        companionApprovalDelta: [
          { companionId: 'aria', delta: 5 },
          { companionId: 'kael', delta: 5 },
          { companionId: 'mira', delta: 5 },
          { companionId: 'lyra', delta: 5 },
          { companionId: 'boran', delta: 5 }
        ],
        toastEn: '🙏 Reverent gratitude pleases the eternal spirit (+100 XP, +5 Relationship with all companions)!',
        toastTh: '🙏 จิตคารวะสร้างความประทับใจแก่วิญญาณนิรันดร์ (+100 XP, +5 ความสัมพันธ์ทุกคน)!'
      }
    }
  }
];
