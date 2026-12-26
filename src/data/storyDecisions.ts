/**
 * Chapters 1-3: what each decision costs, gives and changes later.
 * storyGraph.ts holds the original scenes; this file layers results, extra routes and callbacks on top of them.
 */

import { StoryChoice, StoryNode } from '../types/game';
import {
  all, any, beat, chapter1Done, chapter2Done, chapter3Done, fight, flag, go, has, hasHeart, needs, not, notRecruited, rep, roll, scene, seen, tomasFriend, withParty
} from './storyKit';

const completeQuest = (id: string): StoryNode['onEnter'] => s =>
  (s.quests[id] ? { quests: { ...s.quests, [id]: { ...s.quests[id], status: 'completed' } } } : {});

/** Results added to choices that already exist, by choice id. */
export const CHOICE_RESULTS: Record<string, Partial<StoryChoice>> = {
  // ------------------------------------------------ Arrival
  c_enter_village: beat(
    ['The gatekeeper waves you in before the storm breaks and hands you a wrapped bundle of rations meant for the scouts who never came back.', 'ยามเฝ้าประตูกวักมือเรียกคุณเข้ามาก่อนพายุจะกระหน่ำ แล้วยัดห่อเสบียงใส่มือ มันเคยเป็นของหน่วยสอดแนมที่ไม่ได้กลับมา'],
    { items: { trail_rations: 1 } }),
  c_inspect_milestone: { after: {
    success: beat(['The gouges tell you how it swings: always from the right, always high.', 'รอยบาดบนหินบอกวิธีฟาดของมัน มันลงดาบจากทางขวาและเหวี่ยงสูงเสมอ'], { xp: 20 }),
    failure: beat(['You crouch in the freezing rain too long and learn nothing.', 'คุณนั่งยองๆ กลางฝนเย็นจัดนานเกินไป และไม่ได้อะไรเลย'], { hp: -3 })
  } },
  c_gaze_forest: { after: {
    success: beat(['For a heartbeat the light and your own pulse keep the same time.', 'ชั่วขณะหนึ่ง แสงนั้นกับชีพจรของคุณเต้นเป็นจังหวะเดียวกัน'], { mp: 4, xp: 20 }),
    failure: beat(['You see nothing. But you are certain that something in there saw you.', 'คุณมองไม่เห็นอะไรเลย แต่คุณแน่ใจว่ามีบางสิ่งในนั้นมองเห็นคุณ'], { corruption: 2, flags: { starSawYou: true } })
  } },
  c_milestone_to_village: beat(
    ['You repeat the warning to the gatekeeper. He doubles the watch that night.', 'คุณเล่าคำเตือนให้ยามเฝ้าประตูฟัง คืนนั้นเขาเพิ่มเวรยามเป็นสองเท่า'], { rep: { village: 5 } }),

  // ------------------------------------------------ Eldermoor
  c_recruit_aria: beat(
    ['Aria grips your forearm the way soldiers do. "Then we both walk out of that forest, or neither does."', 'อาเรียจับท่อนแขนคุณแบบที่ทหารทักทายกัน "งั้นเราจะเดินออกจากป่านั้นด้วยกันทั้งคู่ หรือไม่ก็ไม่ออกมาเลย"']),
  c_accept_quest_solo: beat(
    ['The Elder counts out the wages meant for two. Aria says nothing, tightens her shield strap and goes to guard the gate alone.', 'ผู้เฒ่านับเงินค่าจ้างที่เตรียมไว้สำหรับสองคนให้คุณ อาเรียไม่พูดอะไร เธอรัดสายโล่ให้แน่นแล้วเดินไปเฝ้าประตูเพียงลำพัง'],
    { gold: 40, flags: { leftAriaBehind: true } }),
  c_ask_blue_light: { once: true, ...beat(
    ['The Elder answers a little too quickly, as if he had practised.', 'ผู้เฒ่าตอบเร็วไปนิด ราวกับซ้อมมาแล้ว'], { xp: 15 }) },
  c_to_hub_after_elder: beat(
    ['You take an hour to get to know the village. Children point out which doors have been empty for three nights.', 'คุณใช้เวลาหนึ่งชั่วโมงทำความรู้จักหมู่บ้าน เด็กๆ ชี้ให้ดูว่าประตูบ้านหลังไหนว่างเปล่ามาสามคืนแล้ว'], { rep: { village: 3 } }),
  c_straight_to_forest: beat(
    ['You leave while the trail is still fresh. Whatever is happening at the altar, it has had less time to finish.', 'คุณออกเดินทางตอนที่รอยเท้ายังใหม่ ไม่ว่ากำลังเกิดอะไรขึ้นที่แท่นบูชา มันมีเวลาน้อยลงที่จะทำให้สำเร็จ'], { xp: 25, flags: { rushedForest: true } }),
  c_lore_back: beat(
    ['He blesses you for the road. His hand is ice cold.', 'เขาอวยพรให้คุณก่อนออกเดินทาง มือของเขาเย็นเฉียบราวน้ำแข็ง'], { hp: 5 }),
  c_recruit_kael: beat(
    ['Kael closes his notebook. "Excellent. I was going to follow you anyway."', 'เคลปิดสมุดบันทึก "ยอดเยี่ยม ข้ากะจะเดินตามท่านไปอยู่แล้ว"']),
  c_decline_kael: beat(
    ['"As you wish." He returns to his lens. Villagers who distrust magic nod at you with approval.', '"ตามใจท่าน" เขาหันกลับไปหาเลนส์ ชาวบ้านที่ระแวงเวทมนตร์พยักหน้าให้คุณอย่างพอใจ'], { rep: { village: 3 }, flags: { slightedKael: true } }),
  c_recruit_mira: beat(
    ['Mira returns your coin purse. You had not noticed it was gone. "Consider that my job interview."', 'มิร่าคืนถุงเงินให้คุณ คุณไม่ทันสังเกตด้วยซ้ำว่ามันหายไป "ถือว่าเป็นการสัมภาษณ์งานก็แล้วกัน"']),
  c_after_rest_hub: beat(
    ['You sleep without dreaming, the last quiet night for a while.', 'คุณหลับสนิทไร้ความฝัน เป็นคืนสงบคืนสุดท้ายไปอีกพักใหญ่']),

  // ------------------------------------------------ Aetherwood
  c_investigate_tracks: { after: {
    success: beat(['Four people walked in. The prints of only three are heavy with fear; the fourth walked calmly.', 'มีคนเดินเข้าไปสี่คน รอยเท้าสามคนลากด้วยความกลัว แต่คนที่สี่เดินอย่างสงบ'], { xp: 20, flags: { fourthWalkedCalmly: true } }),
    failure: beat(['You follow the wrong prints straight into its den.', 'คุณตามรอยผิดเส้น และเดินตรงเข้าไปในรังของมัน'])
  } },
  c_explore_ravine_cargo: beat(['You climb down over wet rock toward the sound of someone breathing hard.', 'คุณปีนลงตามหินเปียกลื่น ไปทางเสียงหายใจหอบของใครบางคน']),
  c_follow_blue_light_direct: beat(
    ['Behind you, from the ravine, a voice calls for help. Then it stops.\n\nYou reach the grove before the dark has fully closed around it.', 'ข้างหลังคุณ มีเสียงร้องขอความช่วยเหลือดังมาจากหุบเหว แล้วมันก็เงียบไป\n\nคุณไปถึงลานผลึกก่อนที่ความมืดจะโอบล้อมจนมิด'],
    { relation: { aria: -15, boran: -10 }, flags: { abandonedTomas: true, rushedForest: true } }),
  c_sneak_past_wolf: { after: {
    success: beat(['Twelve breaths. Nobody steps on a twig.', 'สิบสองลมหายใจ ไม่มีใครเหยียบกิ่งไม้สักกิ่ง'], { xp: 35 }),
    failure: beat(['A buckle clinks. Both violet eyes turn at once.', 'หัวเข็มขัดกระทบกันดังแกร๊ก ดวงตาสีม่วงทั้งคู่หันมาพร้อมกัน'])
  } },
  c_wolf_to_ravine: beat(['You move on while the forest is still holding its breath.', 'คุณเดินหน้าต่อขณะที่ป่ายังกลั้นหายใจอยู่'], { flags: { rushedForest: true } }),
  c_sneak_to_grove: beat(['You slip away in the direction the beast came from.', 'คุณเลี่ยงออกไปตามทางที่สัตว์ร้ายเดินมา']),
  c_rescue_tomas: {
    after: {
      success: beat(['The wagon crashes aside, and the crate beside it slides into the flooded stream. You chose the man over the goods.', 'เกวียนล้มโครมไปอีกทาง และหีบสินค้าข้างๆ ไถลลงลำธารที่กำลังหลาก คุณเลือกคนก่อนของ'],
        { xp: 40, rep: { village: 10 }, relation: { aria: 10, boran: 10, tomas: 10 }, flags: { barnabyCrateLost: true } }),
      failure: beat(['The axle snaps in your hands. The crate is swept away with the splinters.', 'เพลาหักคามือคุณ หีบสินค้าถูกกระแสน้ำพัดไปพร้อมเศษไม้'], { flags: { barnabyCrateLost: true } })
    }
  },
  c_grab_cargo_first: beat(
    ['The crate is safe. Behind you the axle settles another inch, and the man beneath it screams.', 'หีบปลอดภัยแล้ว แต่ข้างหลังคุณ เพลาเกวียนทรุดลงอีกนิ้ว และชายใต้ซากร้องลั่น'],
    { relation: { aria: -10, mira: 5 }, flags: { tomasWounded: true } }),
  c_recruit_tomas: {
    lockedReason: needs(not(flag('tomasWounded')), 'His leg is crushed: he cannot march until Chapter 1 is over', 'ขาของเขาบาดเจ็บหนัก เดินไม่ไหวจนกว่าจะจบบทที่ 1'),
    ...beat(['Tomas strings his bow with shaking hands that go perfectly still once the arrow is on it.', 'โทมัสขึ้นสายธนูด้วยมือสั่นเทา แต่มือนั้นนิ่งสนิททันทีที่พาดลูกศร'])
  },
  c_send_tomas_back: beat(
    ['He limps home and tells everyone which way you went. By nightfall the village has lit a lantern in every window.', 'เขากะเผลกกลับบ้านแล้วเล่าให้ทุกคนฟังว่าคุณไปทางไหน พอค่ำลง หมู่บ้านจุดตะเกียงไว้ทุกหน้าต่าง'], { rep: { village: 8 }, items: { health_potion: 1 } }),

  // ------------------------------------------------ Crystal grove
  c_purify_crystal: { after: {
    success: beat(['All three villagers wake up at the same moment.', 'ชาวบ้านทั้งสามลืมตาตื่นขึ้นพร้อมกัน'], { corruption: -8, xp: 40, flags: { villagersSaved: 3 } }),
    failure: beat(['It hurts, but the vines burn away with it.', 'มันเจ็บ แต่เถาวัลย์ก็มอดไหม้ไปพร้อมกัน'], { corruption: 4, flags: { villagersSaved: 3 } })
  } },
  c_cut_tendrils: { after: {
    success: beat(['Three cuts, three people on their feet.', 'สามดาบ สามคนลุกขึ้นยืนได้'], { rep: { village: 8 }, flags: { villagersSaved: 3 } }),
    failure: beat(['Two of them run. The third does not get up, and you will learn her name later: Else, the baker.', 'สองคนวิ่งหนีไปได้ คนที่สามไม่ลุกขึ้นมาอีก และคุณจะได้รู้ชื่อเธอทีหลัง: เอลเซ คนทำขนมปัง'], { corruption: 3, flags: { villagersSaved: 2, wardenAwake: true } })
  } },
  c_guard_confrontation: beat(
    ['You choose the ground and set your line. The vines keep drinking while you wait. When the ground shakes, only one villager is still breathing.', 'คุณเลือกชัยภูมิและตั้งแถวรบ เถาวัลย์ดูดกลืนต่อไประหว่างที่คุณรอ เมื่อพื้นดินเริ่มสั่น มีชาวบ้านเพียงคนเดียวที่ยังหายใจ'],
    { relation: { aria: -10, boran: -10, grok: 5 }, flags: { villagersSaved: 1, heldTheLine: true } }),
  c_blessed_to_boss: beat(['Your blades hum like struck glass.', 'คมดาบของทุกคนส่งเสียงครางเหมือนแก้วที่ถูกเคาะ']),
  c_fight_hollow_warden: {
    textEn: 'Meet The Hollow Warden head on', textTh: 'เข้าปะทะผู้พิทักษ์กลวงเปล่าซึ่งๆ หน้า',
    enemyHpPct: s => (s.storyFlags.rushedForest ? 0.9 : 1) + (s.storyFlags.wardenAwake ? 0.1 : 0)
  },
  c_take_crystal_relic: beat(
    ['The shard settles against your chest and beats there, a little slower than your own heart.', 'เศษผลึกแนบอยู่กับอกของคุณ มันเต้นช้ากว่าหัวใจของคุณเล็กน้อย'], { skillPoints: 1, corruption: 3, flags: { keptShard: true } }),

  // ------------------------------------------------ Chapter 1 ending
  c_view_chapter_stats: {
    textEn: 'Join the feast and stay until the last song', textTh: 'ร่วมงานเลี้ยงและอยู่จนจบเพลงสุดท้าย',
    ...beat(['Someone puts a sleepy child in your lap. For one night nobody in Eldermoor is afraid of the dark.', 'มีคนเอาเด็กที่ง่วงงุนมาวางบนตักคุณ คืนนั้นไม่มีใครในเอลเดอร์มัวร์กลัวความมืดเลย'], { fullRest: true, rep: { village: 10 }, relation: { all: 10 } }),
    nextNodeId: 'ch1_linna_door', endsChapter: true
  },

  // ------------------------------------------------ Guild work
  c_disarm_trap_rogue: { after: {
    success: beat(['Eleven needles, all intact. An alchemist will pay for the venom.', 'เข็มสิบเอ็ดเล่ม ครบทุกเล่ม นักปรุงยาจะยอมจ่ายเพื่อซื้อพิษนี้'], { gold: 60, items: { antidote: 1 } }),
    failure: beat(['The twelfth needle was not where you thought it was.', 'เข็มเล่มที่สิบสองไม่ได้อยู่ตรงที่คุณคิด'])
  } },
  c_force_door_str: { after: {
    success: beat(['The door comes off its hinges and takes the trap with it. So much for subtlety, but nothing in this crypt will surprise anyone again.', 'ประตูหลุดจากบานพับพร้อมกลไกกับดักทั้งชุด ไม่แนบเนียนเลย แต่จะไม่มีอะไรในสุสานนี้ทำร้ายใครได้อีก'], { hp: -4, xp: 40, rep: { guild: 8 } }),
    failure: beat(['The door holds. Your shoulder does not.', 'ประตูไม่ขยับ แต่ไหล่คุณเคลื่อน'], { hp: -5 })
  } },
  c_retreat_to_guild: beat(['Valdis writes down what you saw and sends someone to rope the stairs off.', 'วัลดิสจดสิ่งที่คุณเห็น แล้วส่งคนไปขึงเชือกกั้นบันไดไว้']),

  // ------------------------------------------------ Chapter 2: the road north
  c_embark_mountain_pass: beat(['You go with what you have and who you have.', 'คุณออกเดินทางด้วยสิ่งที่มีและคนที่มี'], { xp: 40, relation: { all: 5 }, flags: { wentAlone: true } }),
  c_scout_crevice_wis: { after: {
    success: beat(['There, on the ledge: a shape too still to be snow.', 'ตรงนั้น บนชะง่อนผา มีเงาร่างที่นิ่งเกินกว่าจะเป็นหิมะ'], { xp: 40 }),
    failure: beat(['The shelter you picked already has an owner.', 'ที่หลบภัยที่คุณเลือกมีเจ้าของอยู่แล้ว'], { hp: -4 })
  } },
  c_direct_fight_drake: { enemyHpPct: 1 },
  c_solve_astral_puzzle_int: { after: {
    success: beat(['The discs are not a lock. They are a map of a single star falling, drawn by someone who watched it land under what is now Eldermoor.', 'แผ่นศิลาเหล่านี้ไม่ใช่แม่กุญแจ แต่เป็นแผนที่ของดวงดาวดวงเดียวที่ร่วงหล่น วาดโดยคนที่เห็นมันตกลงใต้ผืนดินซึ่งบัดนี้คือเอลเดอร์มัวร์'], { flags: { readStarChart: true } }),
    failure: beat(['The wrong constellation lights up red.', 'กลุ่มดาวผิดดวงสว่างวาบเป็นสีแดง'], { mp: -4 })
  } },
  c_pry_gears_str: { after: {
    success: beat(['The counterweight splits. Inside the gearbox a crystal lamp is still burning after four hundred years. Yours now.', 'ลูกตุ้มถ่วงแตกออก ในกล่องเฟืองมีตะเกียงผลึกที่ยังลุกอยู่หลังผ่านไปสี่ร้อยปี ตอนนี้เป็นของคุณแล้ว'], { hp: -3, items: { everburning_crystal: 1 } }),
    failure: beat(['The bar kicks back like a mule.', 'ชะแลงดีดกลับเหมือนล่อเตะ'], { hp: -6 })
  } },
  c_fight_golem: { enemyHpPct: 1 },
  c_face_runegolem: { opening: 'ambushed' },
  c_battle_cultists: beat(['They fight for a man who promised that nobody else would ever have to be chosen. You do not understand the words until much later.', 'พวกเขาสู้เพื่อชายที่สัญญาว่าจะไม่มีใครต้องถูกเลือกอีก คุณยังไม่เข้าใจคำพูดนั้น จนกว่าจะผ่านไปอีกนาน'], { flags: { killedCultists: true } }),
  c_fight_malakor_boss: {
    textEn: 'Raise your weapon against Malakor', textTh: 'ชักอาวุธเข้าสู้กับมาลาคอร์',
    enemyHpPct: s => (s.storyFlags.golemAlly || s.storyFlags.wardsBroken ? 0.85 : 1) + (s.storyFlags.soldTubes || s.storyFlags.sealSyndicate ? 0.08 : 0)
  },
  c_triumph_return_village: { textEn: 'Look behind the throne before you go', textTh: 'ดูหลังบัลลังก์ก่อนกลับ', nextNodeId: 'ch2_study',
    ...beat(['Behind the throne a line of lamplight shows under a door.', 'หลังบัลลังก์ มีแสงตะเกียงลอดออกมาใต้ประตูบานหนึ่ง']) },

  // ------------------------------------------------ Chapter 3: under the mountain
  c_cavern_roll_perception: { after: {
    success: beat(['You mark the safe stones with chalk.', 'คุณทำเครื่องหมายชอล์กไว้บนหินที่เหยียบได้'], { xp: 40 }),
    failure: beat(['What you took for a stone blinks.', 'สิ่งที่คุณนึกว่าเป็นก้อนหินกะพริบตา'], { hp: -4 })
  } },
  c_cavern_charge_in: beat(['No plan survives the first slime anyway.', 'แผนไหนก็พังตั้งแต่สไลม์ตัวแรกอยู่แล้ว'], { relation: { grok: 8, eldor: -5 } }),
  c_troll_chasm_battle: { textEn: 'Take them both on at the bridge', textTh: 'รับมือทั้งคู่พร้อมกันที่ปากสะพาน' },
  c_battle_lich_king_trio: { textEn: "Refuse him and attack", textTh: 'ปฏิเสธและบุกเข้าโจมตี', enemyHpPct: 1 },
};

/** Choices the new routes replace. */
export const REPLACED_CHOICES = new Set(['c_lich_return_tavern_celebrate', 'c_lich_return_village_hub']);

/** Choices added to existing scenes. */
export const EXTRA_CHOICES: Record<string, StoryChoice[]> = {
  milestone_success: [
    go('c_milestone_scrub', ['Rub the charcoal away so nobody panics', 'ลบรอยถ่านทิ้ง ชาวบ้านจะได้ไม่แตกตื่น'], 'village_square',
      beat(['Your thumb comes away black. Under the charcoal is older writing, cut deep: forty short lines, like a tally.', 'นิ้วโป้งของคุณเปื้อนดำ ใต้รอยถ่านมีรอยสลักเก่ากว่านั้น บากลึก ขีดสั้นๆ สี่สิบขีดเรียงกันเหมือนการนับแต้ม'], { xp: 20, flags: { sawTally: true } }))
  ],
  milestone_fail: [
    go('c_fail_forage', ['Shelter under the pines and gather herbs until it eases', 'หลบใต้ต้นสนและเก็บสมุนไพรรอฝนซา'], 'village_square',
      beat(['You arrive late and soaked, with a pocket full of feverleaf.', 'คุณมาถึงช้าและเปียกโชก แต่มีใบแก้พิษเต็มกระเป๋า'], { items: { antidote: 1 } }))
  ],
  forest_gaze_success: [
    go('c_gaze_answer', ['Hum the same note back at the light', 'ฮัมเสียงเดียวกันตอบกลับไปหาแสงนั้น'], 'village_square',
      beat(['The light stops. Then, very softly, it answers in your voice.', 'แสงหยุดนิ่ง แล้วมันก็ตอบกลับมาแผ่วเบา ด้วยเสียงของคุณเอง'], { mp: 6, corruption: 3, flags: { starSawYou: true, sangToStar: true } }))
  ],
  village_square: [
    roll('c_aria_spar', ['"Show me." Draw, and cross blades with Aria', '"พิสูจน์ให้ดูหน่อย" ชักอาวุธแล้วประมือกับอาเรีย'], 'str', 13, 'elder_quest_accepted', 'elder_quest_accepted', {
      success: beat(['You put her on one knee, and she looks up at you as if someone had opened a window. "Good," says Aria. "I was afraid that I would have to do all of it."', 'คุณกดเธอลงคุกเข่าข้างหนึ่งได้ เธอเงยหน้ามองคุณเหมือนมีใครเปิดหน้าต่าง "ดี" อาเรียว่า "ข้ากลัวว่าจะต้องทำทุกอย่างคนเดียว"'], { xp: 30, recruit: { id: 'aria', relation: 25 } }),
      failure: beat(['You are looking at the sky. A gauntlet comes into view, and pulls you up. "You got up," says Aria. "That is the part I was checking."', 'คุณกำลังมองท้องฟ้า แล้วถุงมือเกราะก็ยื่นเข้ามาฉุดคุณขึ้น "เจ้าลุกขึ้นมาได้" อาเรียบอก "ข้าดูแค่ตรงนั้นแหละ"'], { hp: -3, recruit: { id: 'aria', relation: 18 } })
    }, { once: true, requiredCondition: notRecruited('aria') }),
    roll('c_read_elder', ['Watch the Elder\'s face while he talks about the missing', 'จับสังเกตสีหน้าผู้เฒ่าขณะเขาพูดถึงคนที่หายไป'], 'wis', 13, 'elder_quest_accepted', 'elder_quest_accepted', {
      success: beat(['He says "four villagers" the way a man reads out a bill he has already paid.', 'เขาเอ่ยคำว่า "ชาวบ้านสี่คน" เหมือนคนที่อ่านบิลซึ่งจ่ายไปแล้ว'], { xp: 30, flags: { suspectElder: true } }),
      failure: beat(['He catches you staring. "Is there something on my face, traveller?" People around you frown.', 'เขาจับได้ว่าคุณจ้อง "มีอะไรติดหน้าข้าหรือ นักเดินทาง" คนรอบข้างขมวดคิ้ว'], { rep: { village: -5 } })
    }, { once: true })
  ],
  elder_quest_accepted: [
    go('c_refuse_reward', ['Give the money back: "Spend it on the families."', 'คืนเงินให้: "เอาไปช่วยครอบครัวของพวกเขาเถิด"'], 'village_hub',
      beat(['The square goes quiet. Someone starts to clap, then stops, embarrassed, then starts again.', 'ลานกลางหมู่บ้านเงียบลง มีใครคนหนึ่งเริ่มปรบมือ หยุดเพราะเขิน แล้วปรบต่อ'], { gold: -25, rep: { village: 12 }, relation: { aria: 8, boran: 5 }, flags: { refusedReward: true } }))
  ],
  elder_lore: [
    go('c_ask_keeper', ['"Who looked after the crystal before all this?"', '"ก่อนหน้านี้ใครเป็นผู้ดูแลคริสตัล"'], 'village_square',
      beat(['"A knight," he says at last. "He volunteered. They all volunteer." He does not say who else.', '"อัศวินผู้หนึ่ง" เขาตอบในที่สุด "เขาอาสา พวกเขาอาสากันทั้งนั้น" เขาไม่ได้บอกว่ามีใครอีก'], { xp: 25, flags: { askedKeeper: true } }))
  ],
  kael_recruitment_scene: [
    roll('c_kael_formula', ['Read his notes upside down, and finish the sum', 'อ่านโน้ตของเขากลับหัว แล้วเติมคำตอบให้'], 'int', 13, 'village_hub', 'village_hub', {
      success: beat(['He stares at the number. He checks it. He checks it again. "I have been out by one for eleven days," he says faintly. "Please may I come with you?"', 'เขาจ้องตัวเลข ตรวจ แล้วตรวจอีกรอบ "ข้าคิดผิดไปหนึ่งมาสิบเอ็ดวัน" เขาพูดเสียงแผ่ว "ขอข้าไปกับท่านด้วยเถอะ"'], { xp: 40, recruit: { id: 'kael', relation: 30 } }),
      failure: beat(['"That is a drawing of a duck," says Kael. He looks at you for a while. "I find that I want to know what you will say next." He packs his lenses.', '"นั่นรูปเป็ด" เคลบอก เขามองคุณอยู่พักหนึ่ง "ข้าพบว่าข้าอยากรู้ว่าท่านจะพูดอะไรต่อ" แล้วเขาก็เก็บเลนส์'], { recruit: { id: 'kael', relation: 12 } })
    }, { once: true, requiredCondition: notRecruited('kael') }),
    go('c_kael_trade', ['Trade what you know about the light, and part as friends', 'แลกเปลี่ยนเรื่องแสงประหลาดที่คุณรู้ แล้วแยกย้ายกันด้วยดี'], 'village_hub',
      beat(['He writes down every word and pays you the only way he knows.', 'เขาจดทุกคำ แล้วตอบแทนคุณด้วยวิธีเดียวที่เขารู้จัก'], { items: { mana_potion: 2 }, xp: 15 }))
  ],
  hearthfire_inn: [
    roll('c_mira_catch', ['Catch the hand that is in your pocket', 'คว้ามือที่กำลังล้วงกระเป๋าคุณ'], 'dex', 13, 'village_hub', 'village_hub', {
      success: beat(['You are holding a small wrist. At the end of it are Mira, your purse, and somebody else\'s watch. "Nobody," she breathes, "has EVER done that." She falls in beside you, delighted. She forgets to take the watch back.', 'คุณจับข้อมือเล็กๆ ไว้ได้ ปลายอีกด้านคือมิร่า ถุงเงินของคุณ และนาฬิกาของคนอื่น "ไม่เคย" เธอพูดแทบไม่มีเสียง "ไม่เคยมีใครจับได้เลย" เธอเดินมาข้างคุณอย่างปลื้มสุดๆ และลืมเอานาฬิกาคืน'], { gold: 15, recruit: { id: 'mira', relation: 28 } }),
      failure: beat(['You are holding a sausage. Mira is on the other side of the room, waving your purse. She throws most of it back. "You need me," she says. "That was embarrassing."', 'คุณจับไส้กรอกอยู่ มิร่าอยู่อีกฟากของห้อง กำลังโบกถุงเงินของคุณ เธอโยนคืนมาเกือบหมด "คุณต้องมีฉันแล้วล่ะ" เธอบอก "เมื่อกี้น่าอายมาก"'], { gold: -12, recruit: { id: 'mira', relation: 15 } })
    }, { once: true, requiredCondition: notRecruited('mira') })
  ],
  inn_rest_result: [
    go('c_rest_eavesdrop', ['Stay up and listen to the table behind you', 'นั่งต่อและแอบฟังโต๊ะข้างหลัง'], 'village_hub',
      beat(['"My gran said the same thing happened ten years before I was born. And ten before that."', '"ย่าข้าเล่าว่าเคยเกิดเรื่องแบบนี้ สิบปีก่อนข้าเกิด แล้วก็สิบปีก่อนหน้านั้นอีก"'], { xp: 15, flags: { heardTenYears: true } }), { once: true })
  ],
  merchant_shop: [
    go('c_buy_torch', ['Buy a torch - 10 Gold', 'ซื้อคบเพลิง - 10G'], 'merchant_shop',
      beat(['"Good for dark places. Bad for gassy ones. Or very good, depending."', '"ดีกับที่มืด ไม่ดีกับที่มีแก๊ส หรืออาจดีมากก็ได้ แล้วแต่มุมมอง"'], { gold: -10, items: { torch: 1 } }),
      { lockedReason: needs(s => s.player.gold >= 10, 'Needs 10 gold', 'ต้องมีเงิน 10G') }),
    go('c_save_barnaby', ['Lend Barnaby 60 gold to restock his empty shelves', 'ให้บาร์นาบียืม 60G เติมของขึ้นชั้นที่ว่างเปล่า'], 'merchant_shop',
      beat(['He turns away for a moment and pretends to count jars. "I will not forget this. Red beards never do."', 'เขาหันหน้าหนีครู่หนึ่ง แกล้งนับโหลบนชั้น "ข้าจะไม่ลืมเรื่องนี้ คนเคราแดงไม่เคยลืม"'], { gold: -60, rep: { village: 15 }, items: { trail_rations: 2 }, flags: { savedBarnaby: true } }),
      { once: true, requiredCondition: all(flag('barnabyCrateLost'), not(flag('hasBarnabyCargo'))), lockedReason: needs(s => s.player.gold >= 60, 'Needs 60 gold', 'ต้องมีเงิน 60G') })
  ],
  forest_entrance: [],
  tracks_success: [
    go('c_feed_wolf', ['Throw it your rations and back away slowly', 'โยนเสบียงให้มัน แล้วค่อยๆ ถอยออกมา'], 'sneak_wolf_success',
      beat(['It eats like something that remembers being an ordinary animal.', 'มันกินเหมือนสัตว์ที่ยังจำได้ว่าตัวเองเคยเป็นหมาป่าธรรมดา'], { removeItems: ['trail_rations'], relation: { grok: 12, tomas: 5 }, corruption: -2, flags: { fedWolf: true } }),
      { lockedReason: needs(has('trail_rations'), 'Needs a pack of rations', 'ต้องมีเสบียงเดินทาง 1 ห่อ') })
  ],
  wolf_defeated_path: [
    go('c_take_claw', ['Break off its crystal claws to sell', 'หักกรงเล็บผลึกของมันเก็บไว้ขาย'], 'ravine_cargo_search',
      beat(['They are still warm, and they click together in your bag whenever you stop walking.', 'มันยังอุ่นอยู่ และกระทบกันดังกริ๊กในกระเป๋าทุกครั้งที่คุณหยุดเดิน'], { gold: 35, corruption: 2 }))
  ],
  sneak_wolf_success: [
    go('c_search_den', ['Search the den it just left', 'ค้นรังที่มันเพิ่งจากไป'], 'ravine_cargo_search',
      beat(['A scout\'s satchel, untouched. Whoever carried it did not need it any more.', 'กระเป๋าของหน่วยสอดแนม ยังไม่มีใครแตะ คนที่สะพายมันไม่ต้องใช้มันอีกแล้ว'], { items: { greater_health_potion: 1 } }))
  ],
  crystal_stabilized: [
    go('c_listen_crystal', ['Keep your hand on the crystal and listen', 'วางมือบนคริสตัลต่อแล้วตั้งใจฟัง'], 'boss_intro',
      beat(['Not a stone. Not a spell. A piece of something small and terribly young, asking when it can go home.', 'มันไม่ใช่หิน ไม่ใช่มนตรา แต่เป็นเศษเสี้ยวของบางสิ่งที่ตัวเล็กและเยาว์วัยเหลือเกิน กำลังถามว่าเมื่อไรจะได้กลับบ้าน'], { mp: 8, flags: { heardCrystal: true } }))
  ],
  crystal_overload: [
    go('c_overload_shard', ['Pull a glowing splinter out of the pillar beside you', 'ดึงเศษผลึกเรืองแสงที่ปักอยู่บนเสาข้างตัวออกมา'], 'boss_intro',
      beat(['It burns your palm and fills you with borrowed strength.', 'มันลวกฝ่ามือ และเติมพลังที่ยืมมาเข้าสู่ร่าง'], { hp: -3, mp: 10, corruption: 3 }))
  ],
  villagers_freed_success: [
    go('c_ask_villagers', ['Ask the villagers what they saw before they run', 'ถามชาวบ้านก่อนวิ่งหนีว่าเห็นอะไรบ้าง'], 'boss_intro',
      beat(['"There were four of us. Linna just... walked in. Smiling. The old man told her it was an honour." The speaker claps a hand over his mouth and runs.', '"พวกเรามากันสี่คน ลินนา... เดินเข้าไปเอง ยิ้มด้วย ผู้เฒ่าบอกนางว่ามันเป็นเกียรติ" คนพูดเอามือปิดปากตัวเอง แล้ววิ่งหนีไป'], { flags: { suspectElder: true, heardLinna: true } }))
  ],
  villagers_freed_fail: [
    go('c_carry_else', ['Carry Else\'s body to the edge of the light before you turn', 'อุ้มร่างของเอลเซไปวางที่ขอบแสงสว่างก่อนหันกลับไปสู้'], 'boss_intro',
      beat(['It costs you the good ground. Nobody in your party asks why you did it.', 'คุณเสียชัยภูมิที่ดีไป แต่ไม่มีใครในปาร์ตี้ถามว่าทำไม'], { hp: -3, relation: { all: 12 }, rep: { village: 5 }, flags: { carriedElse: true } }))
  ],
  boss_intro: [
    fight('c_warden_read_swing', ['Use what the milestone taught you: step inside his right-hand swing', 'ใช้สิ่งที่หลักหินบอก: ก้าวเข้าวงในของดาบขวาที่เหวี่ยงสูง'], ['hollow_warden'], 'boss_victory_scene',
      { opening: 'advantage', requiredCondition: flag('readMilestoneWarning') }),
    fight('c_warden_break_crystal', ['Smash the crystal that feeds him, whatever it does to the forest', 'ทุบคริสตัลที่หล่อเลี้ยงเขา ไม่ว่าป่าจะเป็นอย่างไร'], ['hollow_warden'], 'boss_victory_scene',
      { enemyHpPct: 0.7, ...beat(['The crystal screams with a child\'s voice. The Warden staggers, and every tree around the clearing turns grey.', 'คริสตัลกรีดร้องด้วยเสียงของเด็ก ผู้พิทักษ์ซวนเซ และต้นไม้ทุกต้นรอบลานกลายเป็นสีเทา'], { corruption: 12, relation: { tomas: -10, grok: -10 }, flags: { crackedGrove: true } }) }),
    roll('c_warden_talk', ['Lower your weapon: "Who were you, before?"', 'ลดอาวุธลง: "ก่อนหน้านี้ท่านเคยเป็นใคร"'], 'cha', 13, 'warden_parley', 'boss_intro_refused', {
      success: beat(['The greatsword stops a hand\'s breadth from your face.', 'ดาบใหญ่หยุดห่างจากหน้าคุณเพียงฝ่ามือเดียว'], { xp: 50 }),
      failure: beat(['The empty helm tilts, almost listening. Then the crystal pulses, and the blade comes down.', 'หมวกเหล็กว่างเปล่าเอียงเหมือนกำลังฟัง แล้วคริสตัลก็สว่างวาบ คมดาบฟาดลงมา'], { hp: -5 })
    })
  ],
  boss_victory_scene: [
    go('c_share_shard', ['Break the shard and bury half beneath the oldest pine', 'หักเศษผลึก แล้วฝังครึ่งหนึ่งไว้ใต้ต้นสนที่เก่าแก่ที่สุด'], 'chapter_1_complete',
      beat(['By the time you reach the treeline, there is new green on every branch behind you.', 'ก่อนที่คุณจะเดินพ้นแนวป่า กิ่งไม้ทุกกิ่งข้างหลังก็ผลิใบเขียวแล้ว'], { corruption: -14, rep: { village: 10 }, relation: { tomas: 10, grok: 10 }, flags: { sharedShard: true } })),
    go('c_sell_shard', ['Sell the shard to the hooded buyer waiting at the treeline', 'ขายเศษผลึกให้คนสวมฮู้ดที่ยืนรออยู่ริมป่า'], 'chapter_1_complete',
      beat(['He pays without haggling. That should have worried you.', 'เขาจ่ายโดยไม่ต่อราคาเลย เรื่องนั้นน่าจะทำให้คุณเอะใจ'], { gold: 250, corruption: 5, rep: { outlaws: 15 }, removeItems: ['aether_crystal_shard'], relation: { mira: 5, aria: -10 }, flags: { shardSold: true } }))
  ],
  chapter_1_complete: [
    go('c_ch1_private', ['Take the Elder aside: "Tell me about the ones before."', 'ขอคุยกับผู้เฒ่าตามลำพัง: "เล่าเรื่องคนก่อนหน้านี้ให้ข้าฟัง"'], 'ch1_linna_door',
      beat(['The smile stays; the eyes do not. "Every village has its dead, traveller. Ours were generous." He leaves the feast early, and you see him stop at the old well.', 'รอยยิ้มยังอยู่ แต่แววตาหายไป "ทุกหมู่บ้านล้วนมีคนตาย นักเดินทาง คนของเราเพียงแต่ใจกว้าง" เขาออกจากงานเลี้ยงก่อนใคร และคุณเห็นเขาหยุดยืนที่บ่อน้ำเก่า'], { xp: 60, rep: { village: -5 }, flags: { suspectElder: true, elderPressed: true } }), { endsChapter: true }),
    go('c_ch1_payment', ['"The job is done. There was talk of payment."', '"งานเสร็จแล้ว เคยพูดกันเรื่องค่าจ้างไว้"'], 'ch1_linna_door',
      beat(['They pay you out of the winter fund. The music starts again, a little quieter.', 'พวกเขาจ่ายคุณด้วยเงินกองทุนหน้าหนาว ดนตรีเริ่มบรรเลงต่อ แต่เบาลงเล็กน้อย'], { gold: 180, rep: { village: -12 }, relation: { mira: 5, aria: -5 }, flags: { tookWinterFund: true } }), { endsChapter: true }),
    go('c_ch1_give_shard', ['Give the Elder the splinter, as he asked', 'มอบเศษผลึกให้ผู้เฒ่าตามที่เขาขอ'], 'ch1_linna_door',
      beat(['He wraps it in his own scarf, very gently, the way you would wrap something that was crying. That night the light in his window stays on until morning.', 'เขาเอาผ้าพันคอของตัวเองห่อมันไว้อย่างเบามือ เหมือนห่อสิ่งที่กำลังร้องไห้ คืนนั้นไฟที่หน้าต่างบ้านเขาสว่างจนถึงเช้า'], { gold: 120, rep: { village: 15 }, corruption: -4, removeItems: ['aether_crystal_shard'], flags: { shardGiven: true } }),
      { requiredCondition: has('aether_crystal_shard') })
  ],
  ch2_citadel_expedition_start: [
    go('c_ch2_guild', ['Ask Valdis for a squad of guild knights', 'ขอกำลังอัศวินกิลด์จากวัลดิส'], 'ch2_mountain_pass',
      beat(['Six knights with ice axes and no sense of humour. They will hold your back trail, today and later.', 'อัศวินหกคนพร้อมขวานน้ำแข็งและไร้อารมณ์ขัน พวกเขาจะคุ้มกันหลังให้คุณ ทั้งวันนี้และวันหน้า'], { hp: 8, items: { greater_health_potion: 1 }, flags: { allyGuild: true } }),
      { lockedReason: needs(rep('guild', 20), 'Needs 20 reputation with the Guild', 'ต้องมีชื่อเสียงกับกิลด์ 20') }),
    go('c_ch2_smugglers', ['Pay the Syndicate to take you under the mountain', 'จ่ายให้สมาคมเงามืดพาลอดใต้ภูเขา'], 'ch2_smuggler_tunnel',
      beat(['They blindfold you, spin you around twice, and charge extra for the blindfold.', 'พวกเขาผูกตาคุณ จับหมุนสองรอบ แล้วคิดค่าผ้าผูกตาเพิ่ม'], { gold: -50, flags: { allySyndicate: true } }),
      { lockedReason: needs(all(rep('outlaws', 15), s => s.player.gold >= 50), 'Needs 15 reputation with the Syndicate and 50 gold', 'ต้องมีชื่อเสียงกับสมาคมเงามืด 15 และเงิน 50G') }),
    go('c_ch2_roland', ['Let Roland show you the passage he never put on a map', 'ให้โรแลนด์พาไปทางลับที่เขาไม่เคยวาดลงแผนที่'], 'ch2_smuggler_tunnel',
      beat(['"It comes out under your village well," Roland says. "Nearly. I always wondered who would dig that far and then stop."', '"มันไปโผล่ใต้บ่อน้ำของหมู่บ้าน" โรแลนด์บอก "เกือบจะโผล่ ข้าสงสัยมาตลอดว่าใครกันที่ขุดมาไกลขนาดนี้แล้วก็หยุด"'], { relation: { roland: 15 }, flags: { knowsWellPassage: true } }),
      { requiredCondition: withParty('roland') }),
    go('c_ch2_village', ['Accept the winter coats the villagers sewed for you', 'รับเสื้อกันหนาวที่ชาวบ้านช่วยกันเย็บให้'], 'ch2_mountain_pass',
      beat(['Every coat has a name stitched inside the collar: the one who made it. You will not feel the cold on this road.', 'ในปกเสื้อทุกตัวปักชื่อคนเย็บไว้ คุณจะไม่รู้สึกหนาวเลยบนเส้นทางนี้'], { fullRest: true, items: { trail_rations: 2 }, relation: { all: 5 }, flags: { villageCoats: true } }),
      { lockedReason: needs(rep('village', 40), 'Needs 40 reputation with Eldermoor', 'ต้องมีชื่อเสียงกับหมู่บ้าน 40') })
  ],
  ch2_scout_success: [
    roll('c_drake_spare', ['Put your weapon down: there is an egg behind her', 'วางอาวุธลง: มีไข่อยู่ข้างหลังนาง'], 'wis', 13, 'ch2_drake_friend', 'ch2_pass_frost_drake', {
      success: beat(['You breathe slowly until she breathes with you.', 'คุณหายใจช้าลง จนนางหายใจตามจังหวะเดียวกัน'], { xp: 130, relation: { lyra: 20, grok: 12, all: 3 }, flags: { drakeFriend: true } }),
      failure: beat(['You were one step too close.', 'คุณก้าวเข้าไปใกล้เกินไปหนึ่งก้าว'], { hp: -6 })
    })
  ],
  ch2_puzzle_success: [
    go('c_loot_gatehouse', ['Search the gatehouse before going in', 'ค้นห้องเฝ้าประตูก่อนเข้าไป'], 'ch2_citadel_interior',
      beat(['Four centuries of dust, one excellent bottle, and boots that were not here four centuries ago. Someone is ahead of you.', 'ฝุ่นสี่ร้อยปี ยาชั้นดีหนึ่งขวด และรอยรองเท้าที่ไม่ได้อยู่ตรงนี้เมื่อสี่ร้อยปีก่อน มีใครบางคนมาก่อนคุณ'], { gold: 45, items: { greater_mana_potion: 1 } }))
  ],
  ch2_citadel_interior: [
    roll('c_command_golem', ['Speak the word of command you read on the star chart', 'เอ่ยคำสั่งที่คุณอ่านเจอบนแผนที่ดาว'], 'int', 13, 'ch2_cultist_encounter', 'ch2_puzzle_failed_alarm', {
      success: beat(['The golem kneels. Its shoulder is just the right height to climb onto.', 'โกเลมคุกเข่าลง ไหล่ของมันสูงพอดีให้ปีนขึ้นไป'], { xp: 120, flags: { golemAlly: true } }),
      failure: beat(['Close. In its language you have just called it a teapot.', 'เกือบถูก ในภาษาของมัน คุณเพิ่งเรียกมันว่ากาน้ำชา'])
    }, { lockedReason: needs(flag('readStarChart'), 'You would need to have read the star chart at the gate', 'ต้องเคยอ่านแผนที่ดาวที่ประตูปราการ') }),
    roll('c_golem_slip', ['Cross while its head is turned', 'ข้ามไปขณะที่มันหันหน้าไปทางอื่น'], 'dex', 14, 'ch2_cultist_encounter', 'ch2_puzzle_failed_alarm', {
      success: beat(['You are past it before the light in its eyes finishes turning. No fight, and no spoils.', 'คุณผ่านไปก่อนที่แสงในตามันจะหมุนกลับมา ไม่ต้องสู้ และไม่ได้ของรางวัล'], { xp: 60 }),
      failure: beat(['The floor tile you chose is loose.', 'แผ่นหินที่คุณเลือกเหยียบมันหลวม'])
    })
  ],
  ch2_cultist_encounter: [
    roll('c_cult_impersonate', ['Pull up your hood and join the chant', 'ดึงฮู้ดขึ้นแล้วร่วมสวดไปกับพวกเขา'], 'cha', 13, 'ch2_cultist_truth', 'ch2_cultists_angry', {
      success: beat(['You move your lips and let the others carry the tune.', 'คุณขยับปากตาม ปล่อยให้คนอื่นร้องทำนอง'], { xp: 60 }),
      failure: beat(['There was a second verse.', 'มันมีท่อนที่สองด้วย'])
    }),
    roll('c_cult_mercy', ['"Walk away. He is not worth dying for."', '"เดินออกไปเสีย เขาไม่คู่ควรให้พวกเจ้าตายแทน"'], 'cha', 14, 'ch2_ritual_chamber', 'ch2_cultists_angry', {
      success: beat(['A knife hits the floor, then another. The youngest is crying. "He said it would stop the choosing," she tells you, and runs.', 'มีดเล่มหนึ่งร่วงกระทบพื้น แล้วก็อีกเล่ม คนที่เด็กที่สุดร้องไห้ "ท่านบอกว่ามันจะหยุดการคัดเลือก" เธอบอกคุณ แล้ววิ่งหนีไป'], { xp: 90, rep: { cult: 10 }, relation: { boran: 10, aria: 8 }, flags: { sparedCultists: true } }),
      failure: beat(['"Worth dying for?" The leader laughs. "That is the whole point."', '"คู่ควรให้ตายแทนหรือ" หัวหน้าลัทธิหัวเราะ "นั่นแหละคือประเด็นทั้งหมด"'])
    })
  ],
  ch2_ritual_chamber: [
    roll('c_malakor_persuade', ['"You were his apprentice. Help me end it properly."', '"เจ้าเคยเป็นศิษย์ของเขา ช่วยข้าจบเรื่องนี้ให้ถูกวิธีเถิด"'], 'cha', 14, 'ch2_malakor_yields', 'ch2_malakor_refuses', {
      success: beat(['For the first time he looks at you instead of through you.', 'เป็นครั้งแรกที่เขามองคุณ ไม่ใช่มองทะลุผ่านคุณไป'], { xp: 350, gold: 100, flags: { chapter2Cleared: true, astralHeartAcquired: true } }),
      failure: beat(['"You know the word apprentice," he says, "and nothing about what it cost."', '"เจ้ารู้จักคำว่าศิษย์" เขากล่าว "แต่ไม่รู้เลยว่ามันแลกด้วยอะไร"'], { hp: -6 })
    }, { lockedReason: needs(flag('malakorTruth'), 'You know too little about him: learn who he was from his followers', 'คุณยังรู้จักเขาน้อยเกินไป: ต้องรู้อดีตของเขาจากเหล่าสาวกก่อน') }),
    fight('c_malakor_shatter', ['Hurl your weapon at the Astral Heart that feeds him', 'ขว้างอาวุธใส่หัวใจดาราจักรที่หล่อเลี้ยงเขา'], ['malakor_void_seeker'], 'ch2_citadel_cleansed',
      { enemyHpPct: 0.65, ...beat(['A crack runs through the Heart from top to bottom. Malakor falls to one knee, howling, and somewhere far to the south something under the ground howls with him.', 'รอยร้าวแล่นผ่าหัวใจดาราจักรจากบนจรดล่าง มาลาคอร์ทรุดลงคุกเข่าโหยหวน และไกลออกไปทางใต้ มีบางสิ่งใต้พื้นดินโหยหวนไปพร้อมกับเขา'], { corruption: 10, flags: { heartCracked: true } }) }),
    go('c_malakor_pact', ['Lower your sword and hear his offer', 'ลดดาบลงแล้วฟังข้อเสนอของเขา'], 'ch2_malakor_pact',
      beat(['His hand closes around your wrist. It leaves a black ring that will not wash off.', 'มือของเขากำรอบข้อมือคุณ มันทิ้งวงสีดำที่ล้างไม่ออกไว้'], { gold: 300, xp: 200, corruption: 15, skillPoints: 2, relation: { all: -20 }, rep: { guild: -15, cult: 25 }, flags: { pactMalakor: true, chapter2Cleared: true } }))
  ],
  toxic_cavern_entrance: [
    fight('c_cavern_ignite', ['Toss a lit torch into the gas and close your eyes', 'โยนคบเพลิงติดไฟเข้าไปในไอแก๊สแล้วหลับตา'], ['cavern_slime', 'cavern_slime', 'bone_archer'], 'toxic_cavern_depths',
      { enemyHpPct: 0.5, lockedReason: needs(has('torch'), 'Needs a torch', 'ต้องมีคบเพลิง'),
        ...beat(['The mountain coughs. When you can hear again, half of the cavern is on fire, and so is your cloak.', 'ภูเขาไอโขลก พอคุณกลับมาได้ยินอีกครั้ง ครึ่งหนึ่งของถ้ำก็ลุกเป็นไฟ เสื้อคลุมของคุณด้วย'], { hp: -8, removeItems: ['torch'], relation: { roland: 10 } }) })
  ],
  toxic_cavern_depths: [
    roll('c_troll_provoke', ['Throw a stone at the harpy so that it lands on the troll', 'ปาก้อนหินใส่ฮาร์ปีให้กระดอนไปโดนโทรลล์'], 'dex', 13, 'ch3_troll_alone', 'ch3_both_angry', {
      success: beat(['The troll looks up. The harpy looks down. Neither looks at you.', 'โทรลล์เงยหน้าขึ้น ฮาร์ปีก้มหน้าลง ไม่มีตัวไหนมองมาที่คุณ'], { xp: 50, relation: { mira: 8 } }),
      failure: beat(['It lands on neither. They both watch it roll to your feet.', 'หินไม่โดนตัวไหนเลย ทั้งคู่มองมันกลิ้งมาหยุดแทบเท้าคุณ'])
    }),
    go('c_troll_feast', ['Offer the troll a whole roast boar as a toll', 'ยื่นหมูป่าย่างทั้งตัวให้โทรลล์เป็นค่าผ่านทาง'], 'lich_crypt_gates',
      beat(['He eats it in two bites, thinks for a while, and carries your party across the bridge, one under each arm.', 'มันกินหมดในสองคำ ครุ่นคิดอยู่ครู่หนึ่ง แล้วหิ้วปาร์ตี้ของคุณข้ามสะพานไปข้างละแขน'], { xp: 120, removeItems: ['roasted_boar_platter'], relation: { grok: 15 }, flags: { trollFed: true } }),
      { lockedReason: needs(has('roasted_boar_platter'), 'Needs a Roasted Boar Platter from the inn', 'ต้องมีหมูป่าย่างจากโรงเตี๊ยม') })
  ],
  lich_crypt_gates: [
    roll('c_lich_phylactery', ['Ignore him: smash the iron urn behind the throne', 'ไม่สนใจเขา: พุ่งไปทุบโถเหล็กหลังบัลลังก์'], 'dex', 14, 'ch3_lich_unbound', 'ch3_lich_furious', {
      success: beat(['The urn is full of teeth and one small gold ring. It breaks beautifully.', 'ในโถมีแต่ฟันกับแหวนทองวงเล็กหนึ่งวง มันแตกได้สวยงามมาก'], { xp: 60 }),
      failure: beat(['The basilisk\'s tail gets there first.', 'หางของบาซิลิสก์ไปถึงก่อนคุณ'], { hp: -8 })
    }),
    go('c_lich_bargain', ['"What did you find out that you had to die to keep?"', '"เจ้าค้นพบอะไร ถึงต้องยอมตายเพื่อเก็บมันไว้"'], 'ch3_lich_bargain',
      beat(['The cold in the room changes. It has been four hundred years since anyone asked him a question.', 'ไอเย็นในห้องเปลี่ยนไป สี่ร้อยปีแล้วที่ไม่มีใครถามคำถามเขาเลย'], { xp: 80 }))
  ],
  lich_crypt_victory: [
    go('c_lich_read', ['Read his journal, all of it, to the last page', 'อ่านบันทึกของเขาทั้งเล่มจนถึงหน้าสุดท้าย'], 'ch3_homeward',
      beat(['"The crystals are not ore. They are pieces of an infant star. I pulled it down. It is starving, and beneath the village of Eldermoor someone has been feeding it."', '"คริสตัลมิใช่แร่ มันคือชิ้นส่วนของดวงดาวทารก ข้าเป็นคนดึงมันลงมา มันกำลังอดอยาก และใต้หมู่บ้านเอลเดอร์มัวร์ มีใครบางคนคอยป้อนอาหารให้มัน"'], { mp: -6, corruption: 4, skillPoints: 1, flags: { starTruth: true } })),
    go('c_lich_burn', ['Burn every book in the crypt unread', 'เผาหนังสือทุกเล่มในสุสานโดยไม่อ่าน'], 'ch3_homeward',
      beat(['Four hundred years of notes go up in green smoke. Whatever he knew, nobody will ever use it, including you.', 'บันทึกสี่ร้อยปีลอยขึ้นเป็นควันสีเขียว ไม่ว่าเขารู้อะไร จะไม่มีใครได้ใช้มันอีก รวมถึงคุณด้วย'], { corruption: -12, relation: { boran: 12, aria: 6, eldor: -12, kael: -12 } })),
    go('c_lich_sell', ['Pack the library up and sell it to the Guild', 'ขนตำราทั้งห้องไปขายให้กิลด์'], 'ch3_homeward',
      beat(['Valdis pays by weight. A clerk turns pale at page three and quietly locks one volume away.', 'วัลดิสจ่ายตามน้ำหนัก เสมียนคนหนึ่งหน้าซีดเมื่อถึงหน้าสาม แล้วแอบเก็บเล่มหนึ่งใส่กุญแจไว้เงียบๆ'], { gold: 260, rep: { guild: 15 } }))
  ],
  village_hub: [
    { ...go('c_go_chapter_4', ['Follow the bell: the sky over Eldermoor is splitting', 'ตามเสียงระฆังไป: ท้องฟ้าเหนือเอลเดอร์มัวร์กำลังแตกออก'], 'ch4_sky_breaks'), group: 'story', requiredCondition: all(chapter3Done, not(seen('ch4_sky_breaks'))) },
    { ...go('c_back_to_chapter_4', ['Return to the bell tower', 'กลับไปที่หอระฆัง'], 'ch4_crossroads'), group: 'story', requiredCondition: all(seen('ch4_sky_breaks'), not(flag('storyEnded'))) },
    // Opens the news board instead of a scene (see handleSelectChoice)
    { ...go('c_notice_board', ['The notice board: what is happening in the realm', 'กระดานข่าว: ตอนนี้เกิดอะไรขึ้นในดินแดนบ้าง'], 'village_hub'), group: 'side' }
  ]
};

export const NEW_SCENES: StoryNode[] = [
  // ------------------------------------------------ Chapter 1
  scene('rescue_both', 1, ['Man and Cargo', 'ได้ทั้งคนทั้งของ'], 'tomas', ['forest_mist', 'mist', 'tension'],
    ['You heave the wagon up so hard that it rolls clean over. The guard crawls free, and he has the wit to hook the brass-sealed crate with his broken spear before the stream takes it.\n\n"Tomas," he gasps. "Scout. Thank you. The missing people are at the old altar. Something hollow is standing over them."',
      'คุณงัดเกวียนขึ้นแรงจนมันพลิกกลับไปทั้งคัน ยามหนุ่มคลานออกมาได้ และยังไวพอจะใช้หอกหักเกี่ยวหีบผนึกทองเหลืองไว้ก่อนลำธารจะพัดไป\n\n"โทมัส" เขาหอบ "หน่วยสอดแนม ขอบคุณ คนที่หายไปอยู่ที่แท่นบูชาเก่า มีบางสิ่งที่กลวงเปล่ายืนคุมพวกเขาอยู่"'],
    [
      go('c_both_continue', ['Take the crate and hear him out', 'เก็บหีบไว้แล้วฟังเขาให้จบ'], 'rescue_guard_success',
        beat(['You saved everything there was to save.', 'คุณช่วยไว้ได้ทุกอย่างที่ช่วยได้'], { xp: 60, rep: { village: 12 }, relation: { all: 5 }, items: { barnaby_cargo: 1 }, flags: { hasBarnabyCargo: true, barnabyCrateLost: false } })),
      go('c_both_give', ['Send Tomas home with the crate for Barnaby', 'ให้โทมัสนำหีบกลับไปคืนบาร์นาบีเลย'], 'crystal_grove_approach',
        beat(['When you come home, Barnaby has already told the story six times, and in his version you lifted the wagon with one hand.', 'พอคุณกลับถึงหมู่บ้าน บาร์นาบีเล่าเรื่องนี้ไปแล้วหกรอบ และในฉบับของเขา คุณยกเกวียนด้วยมือเดียว'], { gold: 50, rep: { village: 25 }, items: { greater_health_potion: 1 }, flags: { savedBarnaby: true } }))
    ]),
  scene('boss_intro_refused', 1, ['The Blade Falls', 'คมดาบร่วงลงมา'], 'warden', ['boss_arena', 'darkness', 'boss'],
    ['"I... had... a name," the voice says from inside the empty armour. "It... was... taken."\n\nThe crystal flares. Whatever was listening to you is gone, and what is left attacks.', '"ข้า... เคยมี... ชื่อ" เสียงดังมาจากในเกราะว่างเปล่า "มัน... ถูกเอาไป"\n\nคริสตัลลุกวาบ สิ่งที่กำลังฟังคุณอยู่หายไปแล้ว เหลือเพียงสิ่งที่จู่โจม'],
    [fight('c_refused_fight', ['Defend yourself', 'ป้องกันตัว'], ['hollow_warden'], 'boss_victory_scene', { opening: 'ambushed' }),
      fight('c_refused_name', ['Shout the only thing you have: "Then I will find it for you!"', 'ตะโกนสิ่งเดียวที่คุณมี: "ถ้าอย่างนั้นข้าจะตามหามันให้!"'], ['hollow_warden'], 'boss_victory_scene',
        { enemyHpPct: 0.9, ...beat(['The next blow is slower. He is fighting two opponents now, and one of them is himself.', 'ดาบต่อมาช้าลง ตอนนี้เขากำลังสู้กับคนสองคน และหนึ่งในนั้นคือตัวเขาเอง'], { flags: { promisedWarden: true } }) })]),
  scene('warden_parley', 1, ['The Knight Inside', 'อัศวินที่อยู่ข้างใน'], 'warden', ['boss_arena', 'aether_sparks', 'mystery'],
    ['"Corin," the armour says slowly, as if the word weighed more than the sword. "Knight of the well. I volunteered. He said ten years, and then another would take my place. That was... I have stopped counting."\n\nThe gauntlet points past you, toward Eldermoor. "I do not guard the crystal from you. I guard you from what it is a piece of."',
      '"โคริน" เกราะเอ่ยช้าๆ ราวกับคำนั้นหนักกว่าดาบ "อัศวินแห่งบ่อน้ำ ข้าอาสาเอง เขาบอกว่าสิบปี แล้วจะมีคนมารับช่วงต่อ นั่นมัน... ข้าเลิกนับไปแล้ว"\n\nถุงมือเหล็กชี้ผ่านคุณไปทางเอลเดอร์มัวร์ "ข้าไม่ได้เฝ้าคริสตัลจากพวกเจ้า ข้าเฝ้าพวกเจ้าจากสิ่งที่มันเป็นเศษเสี้ยว"'],
    [
      roll('c_warden_release', ['Speak his name and release him from the oath', 'เอ่ยนามของเขาและปลดเขาจากคำสาบาน'], 'wis', 14, 'warden_freed_scene', 'warden_cannot_stop', {
        success: beat(['"Corin of the well, your watch is over."', '"โครินแห่งบ่อน้ำ เวรยามของเจ้าสิ้นสุดแล้ว"'],
          { xp: 250, gold: 100, corruption: -6, items: { aether_crystal_shard: 1 }, relation: { all: 10 }, flags: { wardenTruth: true, wardenFreed: true, chapter1Cleared: true, defeatedBoss: true } }),
        failure: beat(['He wants to. His arms do not.', 'เขาอยากทำตาม แต่แขนของเขาไม่ยอม'], { flags: { wardenTruth: true } })
      }),
      fight('c_warden_mercy_fight', ['"Then I will end your watch the only way I can."', '"ถ้าอย่างนั้น ข้าจะจบเวรยามของเจ้าด้วยวิธีเดียวที่ทำได้"'], ['hollow_warden'], 'boss_victory_scene',
        { enemyHpPct: 0.75, opening: 'advantage', ...beat(['He salutes you with the greatsword. He will not hold back, but he will not dodge either.', 'เขายกดาบใหญ่คารวะคุณ เขาจะไม่ออมมือ แต่ก็จะไม่หลบเช่นกัน'], { flags: { wardenTruth: true } }) })
    ]),
  scene('warden_cannot_stop', 1, ['"Hurry"', '"เร็วเข้า"'], 'warden', ['boss_arena', 'darkness', 'boss'],
    ['The crystal pulls his arm up like a puppet\'s. "Hurry," says Corin, quite clearly, as the blade comes down.', 'คริสตัลดึงแขนเขาขึ้นเหมือนชักหุ่น "เร็วเข้า" โครินพูดออกมาชัดถ้อยชัดคำ ขณะที่คมดาบฟาดลงมา'],
    [fight('c_cannot_stop_fight', ['Give him the ending he asked for', 'มอบจุดจบที่เขาขอ'], ['hollow_warden'], 'boss_victory_scene', { enemyHpPct: 0.85 }),
      go('c_cannot_stop_bind', ['Spend all your magic to hold his arm for one breath', 'ทุ่มพลังเวททั้งหมดตรึงแขนเขาไว้ชั่วลมหายใจ'], 'warden_freed_scene',
        beat(['One breath is enough. He puts the sword down himself.', 'ชั่วลมหายใจเดียวก็พอ เขาวางดาบลงด้วยตัวเอง'], { mp: -12, hp: -8, xp: 180, items: { aether_crystal_shard: 1 }, flags: { wardenFreed: true, chapter1Cleared: true, defeatedBoss: true } }),
        { lockedReason: needs(s => s.player.mp >= 12, 'Needs 12 MP', 'ต้องมี MP อย่างน้อย 12') })]),
  scene('warden_freed_scene', 1, ['The Watch Ends', 'สิ้นสุดเวรยาม'], 'warden', ['ancient_altar', 'clear', 'victory'],
    ['The helm comes off. There is nothing inside but light, and the light has the shape of a tired young man.\n\n"Thank you," says Corin. He places a pulsing blue shard in your palm. "If you ever stand at the bottom of the well, call me. I would like to see it end."\n\nMorning reaches the grove for the first time in weeks.',
      'หมวกเหล็กถูกถอดออก ข้างในไม่มีอะไรนอกจากแสง และแสงนั้นมีรูปร่างเป็นชายหนุ่มที่เหนื่อยล้า\n\n"ขอบใจ" โครินกล่าว เขาวางเศษผลึกสีครามที่เต้นตุบๆ ลงบนฝ่ามือคุณ "หากวันใดเจ้ายืนอยู่ก้นบ่อ จงเรียกข้า ข้าอยากเห็นมันจบลง"\n\nแสงเช้าส่องถึงลานผลึกเป็นครั้งแรกในรอบหลายสัปดาห์'],
    [
      go('c_freed_keep', ['Keep the shard and go home', 'เก็บเศษผลึกไว้แล้วกลับบ้าน'], 'chapter_1_complete', beat(['It beats against your chest, a little slower than your own heart.', 'มันเต้นอยู่แนบอก ช้ากว่าหัวใจของคุณเล็กน้อย'], { skillPoints: 1, flags: { keptShard: true } })),
      go('c_freed_share', ['Bury half of it here, where he stood', 'ฝังครึ่งหนึ่งไว้ตรงที่เขาเคยยืน'], 'chapter_1_complete', beat(['Something sprouts before you have finished covering it.', 'มีบางสิ่งแตกหน่อขึ้นมาก่อนที่คุณจะกลบดินเสร็จ'], { corruption: -14, rep: { village: 10 }, flags: { sharedShard: true } }))
    ], { onEnter: completeQuest('main_missing_villagers') }),

  // ------------------------------------------------ Chapter 2
  scene('ch2_smuggler_tunnel', 2, ['Beneath the Mountain', 'ลอดใต้ภูเขา'], 'dm', ['night_dungeon', 'darkness', 'mystery'],
    ['No wind, no snow, no drake. Only a tunnel, and chisel marks that all run the same way: south, toward Eldermoor. Someone dug this alone, from the citadel, and it must have taken years.\n\nHalfway along, a side gallery glitters.', 'ไม่มีลม ไม่มีหิมะ ไม่มีเดรค มีเพียงอุโมงค์กับรอยสิ่วที่วิ่งไปทางเดียวกันหมด คือลงใต้ มุ่งหน้าสู่เอลเดอร์มัวร์ ใครบางคนขุดมันคนเดียวจากฝั่งปราการ และคงใช้เวลาหลายปี\n\nกลางทาง มีโพรงแยกที่ส่องประกายระยิบระยับ'],
    [
      go('c_tunnel_march', ['Keep moving and reach the citadel rested', 'เดินต่อ ไปถึงปราการโดยไม่เสียแรง'], 'ch2_citadel_exterior', beat(['You come out behind the storm.', 'คุณโผล่ออกมาอีกฟากของพายุ'], { fullRest: true })),
      go('c_tunnel_gallery', ['Explore the glittering gallery', 'สำรวจโพรงที่ส่องประกาย'], 'ch2_citadel_exterior',
        beat(['Names. Forty of them, scratched beside forty dates, ten years apart. The dust on the last one is fresh.', 'รายชื่อ สี่สิบชื่อขีดไว้ข้างวันที่สี่สิบวัน ห่างกันสิบปี ฝุ่นบนชื่อสุดท้ายยังใหม่'], { hp: -4, gold: 60, xp: 40, flags: { sawNames: true, suspectElder: true } }))
    ]),
  scene('ch2_drake_friend', 2, ['The Mother on the Ledge', 'แม่ผู้เฝ้าชะง่อนผา'], 'dm', ['snow_pass', 'mist', 'peaceful'],
    ['The frost drake lowers her head until her breath freezes on your collar. Behind her, wrapped in snow, an egg shifts. She has not been hunting travellers. She has been keeping them away.\n\nShe moves one wing aside. The path is open.', 'เดรคเหมันต์ก้มหัวลงจนลมหายใจของนางกลายเป็นเกล็ดน้ำแข็งบนปกเสื้อคุณ ข้างหลังนาง ไข่ใบหนึ่งขยับอยู่ในหิมะ นางไม่ได้ล่านักเดินทาง นางแค่ไล่ไม่ให้ใครเข้าใกล้\n\nนางขยับปีกข้างหนึ่งออก ทางเปิดแล้ว'],
    [
      go('c_drake_leave_food', ['Leave her your last rations', 'ทิ้งเสบียงไว้ให้นาง'], 'ch2_citadel_exterior', beat(['She watches you all the way down. You have the feeling that she is learning your scent.', 'นางมองตามคุณจนลับสายตา คุณรู้สึกว่านางกำลังจดจำกลิ่นของคุณ'], { removeItems: ['trail_rations'], relation: { grok: 8, lyra: 8 }, flags: { drakeOath: true } })),
      go('c_drake_scale', ['Pick up a shed scale and go', 'เก็บเกล็ดที่หลุดร่วงแล้วเดินต่อ'], 'ch2_citadel_exterior', beat(['It never warms up, not even in your hand. Any smith would pay for it.', 'มันไม่เคยอุ่นขึ้นเลย แม้อยู่ในมือคุณ ช่างตีเหล็กคนไหนก็ยอมจ่ายเพื่อมัน'], { gold: 120 }))
    ]),
  scene('ch2_cultists_angry', 2, ['No More Words', 'หมดเวลาเจรจา'], 'dm', ['citadel_hall', 'darkness', 'combat'],
    ['Poisoned knives come out of a dozen sleeves.', 'มีดอาบพิษโผล่ออกจากแขนเสื้อนับสิบ'],
    [fight('c_angry_fight', ['Fight your way through', 'ฝ่าออกไป'], ['cultist_infiltrator', 'cultist_infiltrator'], 'ch2_ritual_chamber', { opening: 'ambushed', effects: { flags: { killedCultists: true } } }),
      go('c_angry_run', ['Run for the inner door and bar it behind you', 'วิ่งไปที่ประตูชั้นในแล้วลงกลอนตามหลัง'], 'ch2_ritual_chamber', beat(['You make it. Not all of the knives miss.', 'คุณไปถึง แต่มีดไม่ได้พลาดทุกเล่ม'], { hp: -12 }))]),
  scene('ch2_cultist_truth', 2, ['What They Pray For', 'สิ่งที่พวกเขาภาวนา'], 'dm', ['citadel_hall', 'aether_sparks', 'mystery'],
    ['Between verses the woman beside you whispers, thinking you are new. "He grew up in Eldermoor, you know. The Elder\'s own apprentice. The year his sister was chosen for the well, he asked why it always had to be someone. The Elder told him: because it is hungry."\n\n"So the Master means to become something that is never hungry. Then nobody else will be chosen."',
      'ระหว่างท่อนสวด หญิงข้างๆ กระซิบ เพราะนึกว่าคุณเป็นคนใหม่ "ท่านโตมาที่เอลเดอร์มัวร์นะ เป็นศิษย์ของผู้เฒ่าเองเลย ปีที่น้องสาวท่านถูกเลือกลงบ่อ ท่านถามว่าทำไมต้องมีใครสักคนเสมอ ผู้เฒ่าตอบว่า เพราะมันหิว"\n\n"ท่านอาจารย์จึงจะกลายเป็นสิ่งที่ไม่มีวันหิว แล้วจะไม่มีใครต้องถูกเลือกอีก"'],
    [
      go('c_truth_slip', ['Slip away toward the throne room', 'แยกตัวออกไปยังห้องบัลลังก์'], 'ch2_ritual_chamber', beat(['Now you know what to say to him.', 'ตอนนี้คุณรู้แล้วว่าจะพูดอะไรกับเขา'], { flags: { malakorTruth: true, suspectElder: true } })),
      go('c_truth_poison', ['Spill the ritual oil so that their wards fail', 'ทำน้ำมันประกอบพิธีหก ให้เขตมนตร์ของพวกเขาพัง'], 'ch2_ritual_chamber', beat(['The braziers gutter out one by one. The Master will be weaker, and he will know that he was betrayed.', 'กระถางไฟดับลงทีละอัน ท่านอาจารย์จะอ่อนแรงลง และจะรู้ว่าตนถูกทรยศ'], { flags: { wardsBroken: true, suspectElder: true } }))
    ]),
  scene('ch2_malakor_refuses', 2, ['Too Late for Talk', 'สายเกินจะคุย'], 'malakor', ['void_throne', 'darkness', 'boss'],
    ['"Do you think I did not ask him nicely, the first ten times?" The void spears turn in the air until every one of them is pointing at you.', '"เจ้าคิดว่าข้าไม่ได้ขอร้องเขาดีๆ สิบครั้งแรกหรือ" หอกแห่งความว่างเปล่าหมุนกลางอากาศ จนทุกเล่มชี้มาที่คุณ'],
    [fight('c_refuses_fight', ['Break his spears', 'หักหอกพวกนั้นเสีย'], ['malakor_void_seeker'], 'ch2_citadel_cleansed', { enemyHpPct: 0.92 }),
      fight('c_refuses_sister', ['"Your sister would be ashamed of this."', '"น้องสาวเจ้าคงอับอายที่เห็นสิ่งนี้"'], ['malakor_void_seeker'], 'ch2_citadel_cleansed',
        { opening: 'ambushed', enemyHpPct: 0.78, ...beat(['He stops thinking. That makes him wild, and it makes him careless.', 'เขาเลิกคิด นั่นทำให้เขาคลุ้มคลั่ง และทำให้เขาประมาท'], { relation: { all: -4 } }) })]),
  scene('ch2_malakor_yields', 2, ['The Apprentice', 'ศิษย์ผู้นั้น'], 'malakor', ['void_throne', 'aether_sparks', 'victory'],
    ['The void drains out of the room like water. What is left on the throne is a gaunt man of about fifty with tears on his face.\n\n"Her name was Ysolde," he says. "I was going to make a world where it could not happen. I forgot to leave anyone in it."\n\nHe lets the Astral Heart float down into your hands. "It is not mine. It is not yours either. Ask yourself whose heart it is."',
      'ความว่างเปล่าไหลออกจากห้องเหมือนน้ำ สิ่งที่เหลือบนบัลลังก์คือชายผอมซูบวัยราวห้าสิบ มีน้ำตาบนใบหน้า\n\n"นางชื่ออิโซลเดอ" เขากล่าว "ข้าจะสร้างโลกที่เรื่องแบบนั้นเกิดขึ้นไม่ได้ แล้วข้าก็ลืมเหลือใครไว้ในโลกนั้น"\n\nเขาปล่อยให้หัวใจดาราจักรลอยลงมาสู่มือคุณ "มันไม่ใช่ของข้า และไม่ใช่ของเจ้าด้วย ลองถามตัวเองดูว่ามันเป็นหัวใจของใคร"'],
    [
      go('c_yields_free', ['Let him walk out into the snow', 'ปล่อยให้เขาเดินออกไปในหิมะ'], 'ch2_study', beat(['He leaves his crown on the step. You will see him once more.', 'เขาวางมงกุฎทิ้งไว้บนขั้นบันได คุณจะได้พบเขาอีกครั้ง'], { corruption: -10, relation: { boran: 10, eldor: 10 }, flags: { malakorFree: true } })),
      go('c_yields_arrest', ['Hand him over to the Guild for trial', 'ส่งตัวเขาให้กิลด์ไต่สวน'], 'ch2_study', beat(['He holds out his wrists before you ask. The Guild calls it the arrest of the century.', 'เขายื่นข้อมือออกมาก่อนคุณจะเอ่ยปาก กิลด์เรียกมันว่าการจับกุมแห่งศตวรรษ'], { gold: 200, rep: { guild: 30 }, relation: { aria: 10 }, flags: { malakorJailed: true } }))
    ], { onEnter: s => ({ guildRank: s.guildRank === 'novice' || s.guildRank === 'bronze' ? 'silver' : s.guildRank }) }),
  scene('ch2_malakor_pact', 2, ['A Ring of Black', 'วงสีดำรอบข้อมือ'], 'malakor', ['void_throne', 'darkness', 'mystery'],
    ['"You are the first one who listened," says Malakor. "Go home. Smile at the old man. When he finally shows you the well, you will understand what I am, and you will call me. I will not ask for your soul. I will only ask you to open a door."\n\nHe keeps the Astral Heart.',
      '"เจ้าเป็นคนแรกที่ยอมฟัง" มาลาคอร์กล่าว "กลับบ้านไป ยิ้มให้ตาแก่นั่น เมื่อเขายอมให้เจ้าเห็นบ่อน้ำในที่สุด เจ้าจะเข้าใจว่าข้าคืออะไร และเจ้าจะเรียกหาข้า ข้าจะไม่ขอวิญญาณเจ้า ข้าจะขอแค่ให้เจ้าเปิดประตูบานหนึ่ง"\n\nเขาเก็บหัวใจดาราจักรไว้'],
    [
      go('c_pact_lie', ['Tell the village that Malakor is dead', 'บอกหมู่บ้านว่ามาลาคอร์ตายแล้ว'], 'village_hub', beat(['They cheer. Someone notices that you are wearing gloves indoors.', 'พวกเขาโห่ร้องยินดี มีคนสังเกตว่าคุณใส่ถุงมืออยู่ในบ้าน'], { gold: 100, rep: { village: 15 }, flags: { liedAboutMalakor: true } })),
      go('c_pact_confess', ['Tell your companions everything on the way down', 'เล่าทุกอย่างให้เพื่อนร่วมทางฟังระหว่างลงเขา'], 'village_hub', beat(['Nobody speaks for a long time. Then somebody hands you a cup of something hot.', 'ไม่มีใครพูดอะไรอยู่นาน แล้วก็มีคนยื่นถ้วยเครื่องดื่มร้อนๆ ให้คุณ'], { relation: { all: 15 }, flags: { confessedPact: true } }), { requiredCondition: s => s.party.length > 0 })
    ], { echoes: [{ when: s => s.party.length > 0, en: 'Your companions walk several paces behind you all the way down the mountain.', th: 'เพื่อนร่วมทางเดินทิ้งระยะตามหลังคุณตลอดทางลงเขา' }] }),
  scene('ch2_heart_choice', 2, ['The Astral Heart', 'หัวใจดาราจักร'], 'dm', ['citadel_hall', 'aether_sparks', 'mystery'],
    ['It is the size of a loaf of bread, and as warm as one. It has a pulse. The man who sent you here asked for it by name. The Guild would pay a great deal to lock it up. And some part of you has already started to call it yours.',
      'มันใหญ่เท่าขนมปังก้อนหนึ่งและอุ่นเท่ากัน และมันมีชีพจร ชายที่ส่งคุณมาเอ่ยชื่อขอมันโดยตรง กิลด์คงยอมจ่ายหนักเพื่อเอามันไปขังไว้ และส่วนหนึ่งในตัวคุณก็เริ่มเรียกมันว่าของฉันแล้ว'],
    [
      go('c_heart_carry', ['Carry it yourself, wrapped in your cloak', 'ห่อด้วยเสื้อคลุมแล้วพกไว้เอง'], 'ch2_homeward', beat(['You sleep badly and dream of a very large, very dark sky.', 'คุณหลับไม่สนิท และฝันถึงท้องฟ้าที่กว้างใหญ่และมืดมิดเหลือเกิน'], { mp: 10, corruption: 4, flags: { heartCarried: true } }), { lockedReason: needs(not(flag('heartCracked')), 'It is cracked and will not survive the journey in your pack', 'มันร้าวแล้ว ไม่รอดการเดินทางในย่ามแน่') }),
      go('c_heart_guild', ['Have it sealed in the Guild vault', 'ให้กิลด์ผนึกไว้ในห้องนิรภัย'], 'ch2_homeward', beat(['Nine locks. Valdis gives you the tenth key.', 'แม่กุญแจเก้าชั้น วัลดิสมอบกุญแจดอกที่สิบให้คุณ'], { corruption: -4, rep: { guild: 25 }, flags: { heartSealed: true } })),
      go('c_heart_elder', ['Keep it for Elder Oakhaven, as he asked', 'มอบให้ผู้เฒ่าโอ๊คฮาเวนตามที่เขาขอ'], 'ch2_homeward', beat(['He takes it with both hands, like a man handed a full plate after a long fast. "You have no idea what you have done for us."', 'เขารับมันด้วยสองมือ เหมือนคนอดอยากมานานที่ได้รับอาหารเต็มจาน "เจ้าไม่รู้เลยว่าเจ้าทำอะไรเพื่อพวกเรา"'], { gold: 200, rep: { village: 20 }, flags: { heartGiven: true } })),
      go('c_heart_absorb', ['Press it to your chest and let it in', 'แนบมันกับอกแล้วปล่อยให้มันเข้ามา'], 'ch2_homeward', beat(['Your heart stops. Then something else takes over the beat, and it is much stronger than you were.', 'หัวใจคุณหยุดเต้น แล้วสิ่งอื่นก็เข้ามาเต้นแทน และมันแข็งแกร่งกว่าที่คุณเคยเป็นมาก'], { fullRest: true, skillPoints: 3, corruption: 18, relation: { all: -12 }, flags: { heartAbsorbed: true } }), { lockedReason: needs(not(flag('heartCracked')), 'It is cracked: the light is leaking out of it', 'มันร้าวแล้ว แสงรั่วไหลออกไปหมด') })
    ]),
  scene('ch2_homeward', 2, ['The Road South', 'ทางลงใต้'], 'dm', ['dawn_valley', 'clear', 'victory'],
    ['The storm over Ironpeak is gone. Far below, Eldermoor is a handful of lights, and above the lights there is a white line in the sky, as thin as a hair. You blink, and tell yourself that you are tired.\n\nBehind you, where the throne stood, the floor has opened. A stairway goes down.', 'พายุเหนือไอรอนพีคหายไปแล้ว ไกลลงไปข้างล่าง เอลเดอร์มัวร์เป็นเพียงแสงไฟหยิบมือหนึ่ง และเหนือแสงเหล่านั้นมีเส้นสีขาวบางเท่าเส้นผมพาดอยู่บนฟ้า คุณกะพริบตา แล้วบอกตัวเองว่าคงเหนื่อย\n\nข้างหลังคุณ ตรงที่บัลลังก์เคยตั้งอยู่ พื้นเปิดออก มีบันไดทอดลงไป'],
    [
      go('c_ch2_home', ['Go home', 'กลับบ้าน'], 'village_hub', beat(['Barnaby sees you first and drops an entire crate of eggs.', 'บาร์นาบีเห็นคุณเป็นคนแรก แล้วทำไข่หล่นทั้งลัง'], { rep: { village: 10 } })),
      go('c_ch2_abyss', ['Go down and see where it leads', 'ลงไปดูว่ามันไปที่ไหน'], 'under_stair_1', beat(['The air smells of cold iron and old gold.', 'อากาศมีกลิ่นเหล็กเย็นกับทองเก่า'], { xp: 30 }))
    ]),

  // ------------------------------------------------ Chapter 3
  scene('ch3_troll_alone', 3, ['Two\'s a Crowd', 'สองตัวก็แน่นแล้ว'], 'dm', ['toxic_cavern', 'mist', 'tension'],
    ['They fight for ten very loud minutes. The harpy leaves with one wing. The troll stays, with a headache, and finally notices you.', 'พวกมันสู้กันสิบนาทีเต็มๆ เสียงดังลั่นถ้ำ ฮาร์ปีบินหนีไปด้วยปีกข้างเดียว โทรลล์ยังอยู่ ปวดหัว และในที่สุดก็สังเกตเห็นคุณ'],
    [fight('c_alone_fight', ['Finish the tired troll', 'จัดการโทรลล์ที่เหนื่อยหอบ'], ['cave_troll'], 'lich_crypt_gates', { enemyHpPct: 0.55, opening: 'advantage' }),
      go('c_alone_pass', ['Walk past it very politely', 'เดินผ่านมันไปอย่างสุภาพที่สุด'], 'lich_crypt_gates', beat(['It grunts. In Troll that may well be "good evening".', 'มันคำรามในคอ ในภาษาโทรลล์นั่นอาจแปลว่า "สวัสดีตอนค่ำ"'], { xp: 60, flags: { trollSpared: true } }))]),
  scene('ch3_both_angry', 3, ['Everyone Looks at You', 'ทุกตัวมองมาที่คุณ'], 'dm', ['toxic_cavern', 'darkness', 'combat'],
    ['For the first time in its life the troll has an ally.', 'เป็นครั้งแรกในชีวิตที่โทรลล์มีพวก'],
    [fight('c_both_angry_fight', ['Fight both of them', 'สู้กับทั้งคู่'], ['cave_troll', 'screech_harpy'], 'lich_crypt_gates', { opening: 'ambushed' })]),
  scene('ch3_lich_unbound', 3, ['Mortal Again', 'กลับมาเป็นคนอีกครั้ง'], 'lich', ['lich_crypt', 'aether_sparks', 'boss'],
    ['Mal\'Zul looks at his own hands. They have begun to shake. "I had forgotten," he says, "that it could end."', 'มัลซูลมองมือของตัวเอง มันเริ่มสั่น "ข้าลืมไปแล้ว" เขากล่าว "ว่ามันจบลงได้"'],
    [fight('c_unbound_fight', ['End it', 'จบมันเสีย'], ['ancient_lich', 'poisonous_basilisk'], 'lich_crypt_victory', { enemyHpPct: 0.6 }),
      go('c_unbound_ring', ['Hold out the small gold ring from the urn', 'ยื่นแหวนทองวงเล็กจากในโถให้เขา'], 'lich_crypt_victory', beat(['He puts it on. He says a woman\'s name. Then the robes are empty, and the basilisk lies down beside them and closes all six eyes.', 'เขาสวมมัน เอ่ยชื่อหญิงคนหนึ่ง แล้วผ้าคลุมก็ว่างเปล่า บาซิลิสก์นอนลงข้างๆ และหลับตาทั้งหกดวง'], { xp: 260, corruption: -8, relation: { boran: 12, all: 5 }, flags: { lichAtRest: true } }))]),
  scene('ch3_lich_furious', 3, ['Nine Hundred Years of Anger', 'โทสะสี่ร้อยปี'], 'lich', ['lich_crypt', 'darkness', 'boss'],
    ['"You reached for my soul," says Mal\'Zul, quite calmly, while the ceiling freezes. "Allow me to return the courtesy."', '"เจ้าเอื้อมมาหาวิญญาณข้า" มัลซูลกล่าวอย่างใจเย็น ขณะที่เพดานกลายเป็นน้ำแข็ง "ขอข้าตอบแทนมารยาทนั้นบ้าง"'],
    [fight('c_furious_fight', ['Hold together and fight', 'เกาะกลุ่มกันไว้แล้วสู้'], ['ancient_lich', 'poisonous_basilisk', 'bone_archer'], 'lich_crypt_victory', { opening: 'ambushed' })]),
  scene('ch3_lich_bargain', 3, ['The Scholar', 'บัณฑิต'], 'lich', ['lich_crypt', 'aether_sparks', 'mystery'],
    ['"My king wanted a lamp that would never go out," says Mal\'Zul. "I told him that a star is only a fire. I drew the circle, and we threw the nets, and it came down. Then it cried. Fires do not cry."\n\n"I wrote to the man who lives on top of it. He answered that the matter was in hand. I was so glad to believe him that I died of it, and stayed." He leans closer. "I will tell you what it eats, and how to send it home. It will cost you one year of your life. I collect them. I keep thinking that with enough years I shall be brave enough to go myself."',
      '"พระราชาของข้าอยากได้ตะเกียงที่ไม่มีวันดับ" มัลซูลเล่า "ข้าบอกพระองค์ว่าดวงดาวก็แค่ไฟ ข้าเป็นคนวาดวงกลม เราเหวี่ยงตาข่ายขึ้นไป แล้วมันก็ลงมา จากนั้นมันก็ร้องไห้ ไฟมันไม่ร้องไห้"\n\n"ข้าเขียนจดหมายไปหาชายที่อาศัยอยู่เหนือมัน เขาตอบว่าเรื่องนี้จัดการเรียบร้อยแล้ว ข้าดีใจที่ได้เชื่อเขา ดีใจจนตาย แล้วก็ยังอยู่" เขาโน้มตัวลงมา "ข้าจะบอกว่ามันกินอะไร และจะส่งมันกลับบ้านได้อย่างไร แลกกับชีวิตเจ้าหนึ่งปี ข้าสะสมมันไว้ ข้าคิดเสมอว่าถ้ามีเวลามากพอ ข้าคงกล้าไปหามันเอง"'],
    [
      go('c_bargain_accept', ['"One year. Tell me."', '"หนึ่งปี เล่ามา"'], 'ch3_homeward', beat(['A grey hair appears at your temple. In return you know everything: it eats memories, and with both its pieces in your hands and the right words, it could rise again.', 'ผมหงอกเส้นหนึ่งโผล่ขึ้นที่ขมับคุณ แลกกับการรู้ทุกอย่าง มันกินความทรงจำ และหากถือชิ้นส่วนของมันครบทั้งสองชิ้นพร้อมถ้อยคำที่ถูกต้อง มันจะลอยขึ้นฟ้าได้อีกครั้ง'], { hp: -10, xp: 200, corruption: 5, relation: { boran: -12, eldor: 10, kael: 8 }, flags: { starTruth: true, lichBargain: true, chapter3Cleared: true } })),
      fight('c_bargain_refuse', ['"I have heard enough." Attack while he is talking', '"ข้าฟังมาพอแล้ว" โจมตีขณะเขายังพูดอยู่'], ['ancient_lich', 'poisonous_basilisk', 'bone_archer'], 'lich_crypt_victory', { opening: 'advantage' })
    ]),
  scene('ch3_homeward', 3, ['Smoke on the Road', 'ควันบนเส้นทางกลับ'], 'dm', ['dawn_valley', 'clear', 'mystery'],
    ['You are still half a day from home when every bird on the hillside goes up at once. Over Eldermoor the white scratch in the sky is as wide as your hand, and something bright is moving behind it. Whatever is under that well has stopped turning over in its sleep. It is getting up.',
      'คุณอยู่ห่างจากบ้านอีกครึ่งวัน เมื่อนกทุกตัวบนเนินเขาบินขึ้นพร้อมกัน เหนือเอลเดอร์มัวร์ รอยขีดสีขาวบนฟ้ากว้างเท่าฝ่ามือแล้ว และมีบางอย่างสว่างๆ ขยับอยู่ข้างหลังมัน สิ่งที่อยู่ใต้บ่อน้ำไม่ได้แค่พลิกตัวละเมออีกต่อไป มันกำลังลุกขึ้น'],
    [
      go('c_ch3_feast', ['Let everyone have one last good evening at the inn', 'ให้ทุกคนได้มีค่ำคืนดีๆ ที่โรงเตี๊ยมอีกสักคืน'], 'village_hub', beat(['Songs, stew, and a toast to people who are not there. In the morning the line in the sky is wider.', 'เพลง สตู และการชูแก้วให้คนที่ไม่อยู่แล้ว พอเช้าขึ้น เส้นบนฟ้าก็กว้างกว่าเดิม'], { fullRest: true, relation: { all: 12 }, flags: { lastFeast: true, chapter3Cleared: true } })),
      go('c_ch3_hurry', ['Ride through the night', 'ควบม้าตลอดคืน'], 'village_hub', beat(['You arrive exhausted, but the bell is only just starting to ring.', 'คุณมาถึงอย่างหมดแรง แต่ระฆังเพิ่งจะเริ่มดัง'], { hp: -5, xp: 80, flags: { arrivedBeforeBell: true, chapter3Cleared: true } }))
    ])
];

type Echo = NonNullable<StoryNode['echoes']>[number];
const echo = (when: Echo['when'], en: string, th: string): Echo => ({ when, en, th });
const saved = (n: number) => (s: { storyFlags: Record<string, unknown> }) => s.storyFlags.villagersSaved === n;

/** Changes to existing scenes: better backdrops, rewritten lines and paragraphs that remember. */
export const SCENE_CHANGES: Record<string, Partial<StoryNode>> = {
  intro_arrival: { echoes: [
    echo(flag('motive_sibling'), 'Your sister\'s letter is in the same pocket as the notice. Nine years old, four lines long, posted from this village.', 'จดหมายของน้องสาวคุณอยู่ในกระเป๋าเดียวกับประกาศแผ่นนั้น อายุเก้าปี ยาวสี่บรรทัด ส่งมาจากหมู่บ้านนี้'),
    echo(flag('motive_debt'), 'It is a long way from Black Hollow, and it pays. Those were your only two questions.', 'มันอยู่ไกลจากแบล็คฮอลโลว์ และมันจ่ายเงิน คุณถามแค่สองข้อนี้'),
    echo(flag('motive_oath'), 'Your friend had folded this same notice into the back of their diary, with the date ringed twice. You are here in their place.', 'เพื่อนของคุณเคยพับประกาศแผ่นนี้เก็บไว้ท้ายสมุดบันทึก วงวันที่ไว้สองรอบ คุณมาแทนเขา'),
    echo(flag('motive_star'), 'You know that light. You have seen it every night of your life, with your eyes shut.', 'คุณรู้จักแสงนั้น คุณเห็นมันทุกคืนมาทั้งชีวิต ตอนที่หลับตาอยู่'),
    echo(flag('motive_fame'), 'Four people to save and a haunted forest. If there is not a song in this, there is no song in anything.', 'คนสี่คนให้ช่วย กับป่าผีสิงหนึ่งแห่ง ถ้าเรื่องนี้ไม่มีใครแต่งเพลง ก็ไม่มีเรื่องไหนควรแต่งแล้ว')
  ] },
  village_square: { retold: [
    echo(seen('elder_lore'), 'The Elder is waiting for your answer, and Aria is pretending that she did not hear his.', 'ผู้เฒ่ารอคำตอบจากคุณ ส่วนอาเรียแกล้งทำเป็นไม่ได้ยินคำตอบของเขา')
  ], echoes: [
    echo(flag('sawTally'), 'He leans on his staff. You count the notches on it without meaning to. They look like the ones on the milestone.', 'เขายันกายด้วยไม้เท้า คุณเผลอนับรอยบากบนมัน มันเหมือนรอยบนหลักหิน'),
    echo(flag('sensedAetherPulse'), 'The hum from the forest is here too, very faint. It comes from under the square.', 'เสียงครางจากในป่าอยู่ที่นี่ด้วย แผ่วเบามาก มันดังมาจากใต้ลานหมู่บ้าน')
  ] },
  village_hub: {
    later: { when: all(chapter3Done, not(flag('storyEnded'))), background: 'village_star', weather: 'aether_sparks' },
    echoes: [
    echo(all(chapter1Done, not(chapter2Done)), 'Every evening now there is a blue glow over the mountains in the north.', 'ทุกเย็นตอนนี้ มีแสงสีครามเรืองอยู่เหนือภูเขาทางเหนือ'),
    echo(all(chapter1Done, flag('wroteLinna')), 'Marta reads the name on her doorframe aloud. She does it every morning before she lights the fire.', 'มาร์ธาอ่านชื่อบนวงกบประตูออกเสียงดังๆ นางทำแบบนี้ทุกเช้าก่อนก่อไฟ'),
    echo(flag('sealVillage'), 'The blue fountain hums behind the chapel. The children who play there have started to smile a little too long.', 'น้ำพุสีครามส่งเสียงหึ่งๆ อยู่หลังโบสถ์ เด็กที่ไปเล่นแถวนั้นเริ่มยิ้มค้างนานไปนิดหน่อย'),
      echo(all(chapter1Done, flag('sharedShard')), 'A pine nobody planted is growing beside the gate. It is already taller than the gatekeeper.', 'มีต้นสนที่ไม่มีใครปลูกงอกอยู่ข้างประตู มันสูงกว่ายามเฝ้าประตูแล้ว'),
      echo(all(chapter1Done, flag('tookWinterFund')), 'Fewer chimneys are smoking than before. People are saving firewood.', 'ปล่องไฟที่มีควันน้อยลงกว่าเดิม ผู้คนกำลังประหยัดฟืน'),
      echo(all(chapter1Done, saved(3)), 'Three people you cut loose in the grove wave at you every single time you pass.', 'คนทั้งสามที่คุณช่วยไว้ในลานผลึกโบกมือให้คุณทุกครั้งที่เดินผ่าน'),
      echo(all(chapter1Done, any(saved(1), saved(2))), 'There are fresh flowers on a grave behind the chapel. Nobody blames you to your face.', 'มีดอกไม้สดวางบนหลุมศพหลังโบสถ์ ไม่มีใครกล่าวโทษคุณต่อหน้า'),
      echo(all(chapter1Done, flag('abandonedTomas')), 'Tomas sits outside the inn with his leg in splints. He looks at you, and then at something else.', 'โทมัสนั่งอยู่หน้าโรงเตี๊ยม ขาเข้าเฝือก เขามองคุณ แล้วก็หันไปมองอย่างอื่น'),
      echo(all(chapter2Done, flag('liedAboutMalakor')), 'They have started building a statue of you. The left hand is wearing a glove.', 'พวกเขาเริ่มสร้างรูปปั้นของคุณ มือซ้ายของมันสวมถุงมือ'),
      echo(s => s.storyFlags.ending === 'sky', 'After dark, people come out to look for one particular star. It is always there.', 'พอมืดลง ผู้คนออกมามองหาดาวดวงหนึ่ง มันอยู่ตรงนั้นเสมอ'),
      echo(s => s.storyFlags.ending === 'dawn', 'The street lamps burn oil now. It smells, and nobody minds.', 'ตะเกียงริมทางใช้น้ำมันแล้ว กลิ่นมันแรง แต่ไม่มีใครถือสา'),
      echo(all(chapter3Done, not(flag('storyEnded'))), 'The bell has not stopped since dawn. The crack in the sky runs from the chapel roof to the horizon, and light is dripping out of it.', 'ระฆังดังไม่หยุดตั้งแต่เช้ามืด รอยแตกบนฟ้าทอดจากหลังคาโบสถ์จรดขอบฟ้า และมีแสงหยดลงมาจากมัน')
    ]
  },
  merchant_shop: { retold: [
    echo(has('barnaby_cargo'), 'Barnaby sees what is on your shoulder before he sees you. "You found it," he says, and it does not sound like good news. "You had better bring it round the back."', 'บาร์นาบีเห็นของบนบ่าคุณก่อนจะเห็นหน้าคุณเสียอีก "เจอมันแล้วสินะ" เขาพูด น้ำเสียงไม่เหมือนข่าวดีเลย "เอามันมาหลังร้านดีกว่า"'),
    echo(any(flag('savedBarnaby'), seen('merchant_cargo_turned_in'), seen('cargo_guild_turned_in')), 'The shelves are full again: rope, lamps, and a frankly unreasonable number of buttons. Barnaby waves at you with both hands.', 'ของเต็มชั้นอีกครั้ง มีเชือก ตะเกียง และกระดุมในจำนวนที่เกินเหตุไปมาก บาร์นาบีโบกมือให้คุณทั้งสองข้าง'),
    echo(seen('cargo_syndicate_sold'), 'Barnaby is selling the shelves. He serves you without looking up, and gives you exactly the right change.', 'บาร์นาบีกำลังขายชั้นวางของทิ้ง เขาขายของให้คุณโดยไม่เงยหน้า และทอนเงินให้พอดีเป๊ะ'),
    echo(any(chapter1Done, flag('barnabyCrateLost'), flag('abandonedTomas')), 'Barnaby has heard about the wagon. He is dusting a shelf with nothing on it.', 'บาร์นาบีรู้เรื่องเกวียนแล้ว เขากำลังปัดฝุ่นชั้นที่ไม่มีของวางอยู่เลย')
  ], background: 'merchant_stall', echoes: [
    echo(all(flag('barnabyCrateLost'), not(flag('hasBarnabyCargo')), not(flag('savedBarnaby'))), 'Half of the shelves are empty. "The stream took the wagon," he says. "Everything I had was in that crate."', 'ชั้นวางของว่างไปครึ่งหนึ่ง "ลำธารพัดเกวียนไปแล้ว" เขาบอก "ทุกอย่างที่ข้ามีอยู่ในหีบนั้น"'),
    echo(flag('savedBarnaby'), 'He refuses to let you leave without an apple.', 'เขาไม่ยอมให้คุณออกจากร้านโดยไม่ได้แอปเปิลติดมือไปสักลูก')
  ] },
  merchant_cargo_turned_in: { background: 'merchant_stall' },
  cargo_guild_turned_in: { background: 'guild_hall' },
  hearthfire_inn: { retold: [
    echo(not(notRecruited('mira')), 'A big stone hearth, wet cloaks steaming on chairs, and a halfling-shaped dent in the barrel by the fire. The innkeeper would like to know when Mira is going to pay for last week.', 'เตาผิงหินก้อนใหญ่ เสื้อคลุมเปียกๆ พาดเก้าอี้ส่งไอน้ำกรุ่น และถังไม้ข้างเตาที่บุบเป็นรูปก้นฮาล์ฟลิง เจ้าของร้านอยากรู้ว่ามิร่าจะจ่ายค่าอาหารของอาทิตย์ที่แล้วเมื่อไร'),
    echo(chapter1Done, 'A big stone hearth, wet cloaks steaming on chairs. People make room for you now. On the barrel by the fire the halfling is still rolling her coin. "I won my bet," says Mira. "I should like to bet on you again, from closer up."', 'เตาผิงหินก้อนใหญ่ เสื้อคลุมเปียกๆ พาดเก้าอี้ส่งไอน้ำกรุ่น ตอนนี้ทุกคนขยับที่ให้คุณนั่ง บนถังไม้ข้างเตา สาวฮาล์ฟลิงยังกลิ้งเหรียญอยู่เหมือนเดิม "ข้าชนะพนัน" มิร่าว่า "อยากลงเงินข้างเจ้าอีกสักรอบ แต่คราวนี้ขอดูใกล้ๆ"')
  ], echoes: [
    echo(all(flag('leftAriaBehind'), not(chapter1Done)), 'Through the window you can see Aria at the gate, alone, in the rain.', 'มองผ่านหน้าต่าง คุณเห็นอาเรียยืนเฝ้าประตูอยู่คนเดียวกลางสายฝน')
  ] },
  rescue_guard_success: { echoes: [
    echo(flag('tomasWounded'), 'His left leg bends where legs do not bend. "You were carrying a box," he says. It is not quite a question.', 'ขาซ้ายของเขางอตรงที่ขาไม่ควรงอ "ท่านกำลังแบกหีบอยู่" เขาพูด มันไม่เชิงเป็นคำถาม')
  ] },
  crystal_grove_approach: { echoes: [
    echo(flag('rushedForest'), 'The vines have not finished growing. You came in time to interrupt something.', 'เถาวัลย์ยังงอกไม่เต็มที่ คุณมาทันขัดจังหวะบางอย่าง'),
    echo(flag('fourthWalkedCalmly'), 'Three villagers. Four sets of tracks. The fourth lead straight into the crystal, in good boots, and do not come out.', 'ชาวบ้านสามคน แต่รอยเท้าสี่คู่ คู่ที่สี่เดินตรงเข้าไปในคริสตัลและไม่กลับออกมา')
  ] },
  villagers_freed_fail: {
    narrationEn: 'The shadow vines twist away from the blade and close again behind it. You hack at them over and over. Two villagers tear free and run. The delay has fully woken the master of the forest.',
    narrationTh: 'เถาวัลย์เงาบิดหนีคมดาบแล้วปิดกลับเข้าหากัน คุณฟันซ้ำแล้วซ้ำเล่า ชาวบ้านสองคนดิ้นหลุดและวิ่งหนีไป แต่ความล่าช้านี้ได้ปลุกเจ้าแห่งพงไพรให้ตื่นเต็มที่'
  },
  boss_intro: { speakerEn: 'The Hollow Warden', speakerTh: 'ผู้พิทักษ์กลวงเปล่า', echoes: [
    echo(flag('heldTheLine'), 'He walks into the ground you prepared. It is a good position. You try not to look at the altar.', 'เขาก้าวเข้ามาในชัยภูมิที่คุณเตรียมไว้ มันเป็นตำแหน่งที่ดี คุณพยายามไม่มองไปที่แท่นบูชา'),
    echo(flag('wardenAwake'), 'He is wide awake. Your fight with the vines gave him all the time he needed.', 'เขาตื่นเต็มตาแล้ว การต่อสู้กับเถาวัลย์ของคุณให้เวลาเขามากพอ'),
    echo(flag('askedKeeper'), 'Under the crystal, the breastplate carries a knight\'s crest. "He volunteered," the Elder had said.', 'ใต้ผลึก บนเกราะอกมีตราอัศวิน "เขาอาสา" ผู้เฒ่าเคยบอกไว้')
  ] },
  chapter_1_complete: {
    narrationEn: 'The whole village is waiting at the gate, and the cheering starts before you reach it. Families hold on to the people you brought back. Elder Oakhaven lays a cold hand on your shoulder.\n\n"You have given us our people," he says. He looks tired enough to be a hundred. "And the splinter? Did you find a piece that had come loose?"',
    narrationTh: 'คนทั้งหมู่บ้านมารอที่ประตู เสียงโห่ร้องดังขึ้นตั้งแต่คุณยังเดินมาไม่ถึง หลายครอบครัวกอดคนที่คุณพากลับมาไว้แน่น ผู้เฒ่าโอ๊คฮาเวนวางมือเย็นเฉียบลงบนไหล่คุณ\n\n"ท่านพาคนของเรากลับมา" เขาว่า ท่าทางเขาเหนื่อยเหมือนคนอายุสักร้อยปี "แล้วเศษผลึกล่ะ ท่านเจอชิ้นที่หลุดออกมาบ้างไหม"',
    echoes: [
      echo(flag('refusedReward'), 'The purse you gave back has been turned into a banner. Your name is spelled wrong on it.', 'ถุงเงินที่คุณคืนให้กลายเป็นธงผืนหนึ่ง บนนั้นสะกดชื่อคุณผิด'),
      echo(saved(3), 'Three came home. Nobody mentions the fourth, not even to be sad.', 'กลับมาได้สามคน ไม่มีใครพูดถึงคนที่สี่เลย ไม่มีแม้แต่คนเสียใจ'),
      echo(saved(2), 'The baker\'s husband stands at the back of the crowd with his hat in his hands.', 'สามีของคนทำขนมปังยืนอยู่ท้ายฝูงชน ถือหมวกไว้ในมือ'),
      echo(saved(1), 'One came home. The cheering is for her, and it sounds thinner than it should.', 'กลับมาได้คนเดียว เสียงโห่ร้องเป็นของเธอ และมันฟังเบากว่าที่ควร'),
      echo(all(tomasFriend, seen('rescue_guard_success')), 'Tomas is there, telling anyone who will listen about the wagon.', 'โทมัสอยู่ที่นั่น กำลังเล่าเรื่องเกวียนให้ทุกคนที่ยอมฟัง'),
      echo(flag('abandonedTomas'), 'At dawn the scouts carried Tomas out of the ravine on a door. He will live. He asks who walked past.', 'หน่วยสอดแนมหามโทมัสออกจากหุบเหวตอนรุ่งสางบนบานประตู เขาจะรอด เขาถามว่าใครเดินผ่านไป'),
      echo(flag('shardSold'), 'When you say that the shard is gone, the Elder\'s hand tightens until it hurts.', 'เมื่อคุณบอกว่าไม่มีเศษผลึกแล้ว มือของผู้เฒ่าก็บีบแน่นจนเจ็บ')
    ]
  },
  guild_outpost_arrival: { retold: [
    echo(chapter3Done, 'Every knight in the toll house is looking out of the window at the sky. "Whatever that is, the Guild has no form for it," says Valdis. "Go. I will bring everyone that I have."', 'อัศวินทุกคนในโรงเก็บภาษีเก่ากำลังมองท้องฟ้าผ่านหน้าต่าง "ไม่ว่านั่นจะเป็นอะไร กิลด์ไม่มีแบบฟอร์มสำหรับมัน" วัลดิสว่า "ไปเถอะ ข้าจะพาทุกคนที่มีตามไป"'),
    echo(chapter2Done, 'Somebody has painted your name on the board, in the place where the prices go. "You are a landmark now," says Valdis. "What will it be?"', 'มีคนเขียนชื่อคุณไว้บนกระดาน ตรงช่องที่ปกติใช้เขียนราคา "ตอนนี้เจ้าเป็นสถานที่สำคัญไปแล้ว" วัลดิสว่า "วันนี้เอางานไหน"'),
    echo(any(flag('sealHome'), flag('sealGuild'), flag('sealSyndicate'), flag('sealVillage'), flag('corinTomb'), seen('dungeon_crypt_success'), seen('dungeon_crypt_fail_forward')), 'The toll house smells of ink and wet dog. "Back already?" says Valdis, crossing a line off the board. "Good. I like people who finish things."', 'โรงเก็บภาษีเก่ามีกลิ่นหมึกกับกลิ่นหมาเปียก "กลับมาแล้วรึ" วัลดิสว่า พลางขีดงานหนึ่งบรรทัดออกจากกระดาน "ดี ข้าชอบคนที่ทำอะไรแล้วทำให้จบ"')
  ], background: 'guild_hall' },
  broken_seal_resolve_guild: { background: 'guild_hall' },
  ch2_citadel_expedition_start: { retold: [
    echo(seen('ch2_elder_answers'), 'The council has finished talking. The road north is open, there is still light on the mountains, and the Elder has not taken his eyes off you.', 'สภาคุยกันจบแล้ว ถนนสายเหนือเปิดอยู่ แสงบนภูเขายังไม่ดับ และผู้เฒ่าไม่ละสายตาจากคุณเลย')
  ], echoes: [
    echo(flag('shardGiven'), 'There is no sign of the splinter you gave him. His eyes are less tired than they were.', 'ไม่มีวี่แววของเศษผลึกที่คุณให้เขาไป แต่แววตาเขาดูเหนื่อยน้อยลง'),
    echo(flag('slightedKael'), 'The elf you turned away at the well is packing his lenses. "Unpredictable mages," he says to nobody in particular, "are going to the coast."', 'เอลฟ์ที่คุณปฏิเสธไว้ข้างบ่อน้ำกำลังเก็บเลนส์ลงกล่อง "จอมเวทที่คาดเดาไม่ได้" เขาพูดลอยๆ "กำลังจะไปชายทะเล"'),
    echo(flag('suspectElder'), 'He names the place, the road and the man. It is a great deal for an old villager to know.', 'เขาบอกได้ทั้งสถานที่ เส้นทาง และตัวคน มันมากเกินกว่าที่ชายชราในหมู่บ้านควรจะรู้')
  ] },
  boss_victory_scene: { echoes: [
    echo(flag('promisedWarden'), 'Scratched on the inside of the breastplate, where only the wearer could feel it, is a name: Corin. You keep your promise and say it aloud.', 'ด้านในเกราะอก ตรงที่มีเพียงผู้สวมจะสัมผัสได้ มีชื่อขีดไว้: โคริน คุณรักษาสัญญาและเอ่ยมันออกมาดังๆ')
  ] },
  ch2_mountain_pass: { background: 'snow_pass', echoes: [
    echo(flag('villageCoats'), 'The wind cuts at your face and finds nothing else to cut. The coats hold.', 'ลมบาดหน้าคุณ แต่บาดที่อื่นไม่ได้เลย เสื้อกันหนาวเอาอยู่'),
    echo(flag('allyGuild'), 'The knights rope up without being told. The going is slow, but nobody falls.', 'เหล่าอัศวินผูกเชือกต่อกันโดยไม่ต้องสั่ง เดินได้ช้า แต่ไม่มีใครตก')
  ] },
  ch2_scout_success: { background: 'snow_pass' },
  ch2_pass_frost_drake: { background: 'snow_pass' },
  ch2_citadel_exterior: { background: 'citadel', echoes: [
    echo(flag('wentAlone'), 'Nobody came with you but the people who would have come anyway. They stand a little closer than usual.', 'ไม่มีใครมากับคุณนอกจากคนที่จะมาอยู่แล้ว พวกเขายืนชิดกันกว่าปกติเล็กน้อย')
  ] },
  ch2_puzzle_success: { background: 'citadel' },
  ch2_puzzle_failed_alarm: { background: 'citadel_hall' },
  ch2_citadel_interior: { background: 'citadel_hall' },
  ch2_cultist_encounter: { background: 'citadel_hall', echoes: [
    echo(flag('cultNames'), 'You know who these people are. You have read the list: a brother, an aunt, a daughter. All from Eldermoor.', 'คุณรู้ว่าคนพวกนี้เป็นใคร คุณเคยอ่านรายชื่อนั้น พี่ชาย ป้า ลูกสาว ทุกคนมาจากเอลเดอร์มัวร์')
  ] },
  ch2_ritual_chamber: { background: 'void_throne', echoes: [
    echo(flag('shardSold'), 'Set in the front of his crown is a splinter of blue crystal. You know every edge of it. You sold it.', 'หน้ามงกุฎของเขาฝังเศษผลึกสีครามไว้ชิ้นหนึ่ง คุณจำมันได้ทุกเหลี่ยม คุณเป็นคนขายมันเอง'),
    echo(any(flag('soldTubes'), flag('sealSyndicate')), 'Glass tubes stand in rows around the throne, still in their crates. You know the seal on the lids. You were paid for them.', 'หลอดแก้วเรียงเป็นแถวรอบบัลลังก์ ยังอยู่ในลังเดิม คุณจำตราบนฝาได้ คุณได้เงินจากมันมาแล้ว'),
    echo(flag('sawNames'), 'The hand on the armrest is scarred with old chisel cuts.', 'มือที่วางบนที่พักแขนเต็มไปด้วยแผลเป็นเก่าจากสิ่ว'),
    echo(flag('malakorTruth'), 'Without the crown he would look like anybody\'s older brother.', 'ถ้าไม่มีมงกุฎ เขาคงดูเหมือนพี่ชายของใครสักคน'),
    echo(flag('golemAlly'), 'Behind you, your unexpected help shakes the floor. Malakor\'s wards flicker.', 'ข้างหลังคุณ ตัวช่วยที่ไม่คาดฝันทำให้พื้นสะเทือน เขตมนตร์ของมาลาคอร์กะพริบถี่')
  ] },
  ch2_citadel_cleansed: { background: 'citadel_hall', echoes: [
    echo(flag('malakorTruth'), 'The last thing he says is a girl\'s name.', 'สิ่งสุดท้ายที่เขาเอ่ยคือชื่อของเด็กผู้หญิงคนหนึ่ง'),
    echo(flag('heartCracked'), 'The Heart is split. It is warm, but it is no longer beating.', 'หัวใจดาราจักรแตกร้าว มันยังอุ่น แต่ไม่เต้นอีกแล้ว')
  ] },
  toxic_cavern_entrance: { act: 3, background: 'toxic_cavern' },
  toxic_cavern_ambush_advantage: { act: 3, background: 'toxic_cavern' },
  toxic_cavern_ambush_surprise: { act: 3, background: 'toxic_cavern' },
  toxic_cavern_depths: { act: 3, background: 'toxic_cavern' },
  lich_crypt_gates: { act: 3, background: 'lich_crypt',
    narrationEn: 'The bone bridge ends at doors of black obsidian. They swing open by themselves.\n\nInside, in freezing air, floats a crowned skeleton in rotting velvet, with a brass star-glass hanging from its neck. A six-eyed basilisk lies coiled at his feet, and looking at it makes your joints stiffen.\n\n"Visitors," whispers Mal\'Zul, in a voice like ice grinding on ice. "I sent for somebody four hundred years ago. You are late. I have grown used to nobody knowing what I did, and I should like to keep it that way."',
    narrationTh: 'สะพานกระดูกสิ้นสุดลงที่ประตูหินออบซิเดียนสีดำ มันค่อยๆ เปิดออกเอง\n\nข้างในหนาวเหน็บ โครงกระดูกสวมมงกุฎในผ้ากำมะหยี่ขาดวิ่นลอยอยู่ ที่คอห้อยกล้องส่องดาวทองเหลือง แทบเท้าเขามีบาซิลิสก์หกตาขดตัว เพียงมองมัน ข้อต่อของคุณก็เริ่มแข็ง\n\n"มีแขกมา" มัลซูลกระซิบ เสียงเหมือนก้อนน้ำแข็งบดกัน "ข้าส่งจดหมายไปเชิญเมื่อสี่ร้อยปีก่อน พวกเจ้ามาช้า ตอนนี้ข้าชินกับการที่ไม่มีใครรู้แล้วว่าข้าทำอะไรลงไป และข้าอยากให้มันเป็นอย่างนั้นต่อไป"',
    echoes: [
    echo(flag('sawShepherd'), 'You think of the painted wall, and of the last picture that somebody scraped off. The finger bones of his right hand are worn down to points.', 'คุณนึกถึงกำแพงภาพวาด และภาพสุดท้ายที่มีคนขูดทิ้ง กระดูกนิ้วมือขวาของเขาสึกจนแหลม'),
    echo(flag('elderForbade'), '"Do not go down that mine," the Elder had said, twice.', '"อย่าลงไปในเหมืองนั่น" ผู้เฒ่าเคยพูดไว้ ถึงสองรอบ'),
    echo(flag('trollFed'), 'Behind you the troll waves goodbye with somebody\'s oar.', 'ข้างหลังคุณ โทรลล์โบกไม้พายของใครไม่รู้อำลา'),
    echo(hasHeart, 'His gaze stops on the light under your cloak. "You carry its heart," he says. "How brave. How stupid."', 'สายตาเขาหยุดที่แสงใต้เสื้อคลุมของคุณ "เจ้าพกหัวใจของมันอยู่" เขาว่า "ช่างกล้าหาญ ช่างโง่เขลา"')
  ] },
  lich_crypt_victory: { act: 3, background: 'lich_crypt',
    narrationEn: 'The crypt is quiet for the first time in four hundred years. Frost slides off the walls in sheets.\n\nBehind the throne is a royal chest with 180 gold, two bottles of moonlit elven wine and, kept fresh by the cold, a whole roast boar. And behind the chest is what he was really guarding: a small, neat library, and one journal bound in blue.',
    narrationTh: 'สุสานเงียบสงบเป็นครั้งแรกในรอบสี่ร้อยปี น้ำแข็งเลื่อนหลุดจากผนังเป็นแผ่นๆ\n\nหลังบัลลังก์มีหีบสมบัติราชวงศ์ ในนั้นมีทอง 180G ไวน์เอลฟ์อาบแสงจันทร์สองขวด และหมูป่าย่างทั้งตัวที่ความเย็นรักษาไว้ให้สดใหม่ แต่หลังหีบคือสิ่งที่เขาเฝ้าอยู่จริงๆ ห้องสมุดเล็กๆ ที่จัดไว้เป็นระเบียบ กับสมุดบันทึกปกสีฟ้าหนึ่งเล่ม' }
};
