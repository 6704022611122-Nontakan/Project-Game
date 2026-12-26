/**
 * Chronicles of Aetheria - Chapter 1 Story Graph (Expanded Party & Companions)
 * Branching narrative with companion recruitment, moral decisions, and racial checks
 */

import { AGAIN_SCENES, MEET_SCENES, MUSTER_CHOICES, MUSTER_ECHOES, QUEST_SCENES } from './companyStories';
import { GameSaveData, StoryNode } from '../types/game';
import { GAME_ITEMS } from './items';
import { addToBag, restHero } from '../engine/rules';
import { all, chapter1Done, chapter2Done, chapter3Done, has, needs, not, notRecruited, seen, tomasFriend } from './storyKit';
import { afterChapter1, CHAPTER_CHOICES, CHAPTER_SCENES } from './storyChapters';
import { CHOICE_RESULTS, EXTRA_CHOICES, NEW_SCENES, REPLACED_CHOICES, SCENE_CHANGES } from './storyDecisions';
import { ORIGIN_CHOICES, ORIGIN_ECHOES, ORIGIN_SCENES } from './storyOrigins';
import { PAST_CHOICES, PAST_SCENES } from './storyBackgrounds';
import { FINALE_SCENES } from './storyFinale';

const needsGold = (gold: number) => needs(s => s.player.gold >= gold, `Needs ${gold} gold`, `ต้องมีเงิน ${gold}G`);

const BASE_SCENES: Record<string, StoryNode> = {
  // =================== INTRO & ARRIVAL ===================
  'intro_arrival': {
    id: 'intro_arrival',
    act: 1,
    chapter: 1,
    sceneNameEn: 'Arrival at Eldermoor',
    sceneNameTh: 'การมาถึงหมู่บ้านเอลเดอร์มัวร์',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว (Dungeon Master)',
    speakerPortrait: '📜',
    narrationEn: 'Dusk, and freezing rain. Since yesterday you have carried a page in your pocket: "People missing. Eldermoor. Will pay." Now a milestone stands beside the road: "Eldermoor, 1 league".\n\nDown the hill a handful of chimneys smoke behind a timber fence, far too quietly for suppertime. To the east, inside the forest of Aetherwood, a blue light goes on and off, on and off, like something breathing.',
    narrationTh: 'พลบค่ำ ฝนเย็นจัด ตั้งแต่เมื่อวานคุณพกกระดาษแผ่นหนึ่งไว้ในกระเป๋า "คนหาย หมู่บ้านเอลเดอร์มัวร์ มีค่าจ้าง" ตอนนี้มีหลักหินตั้งอยู่ข้างทาง สลักว่า "เอลเดอร์มัวร์ 1 ลีก"\n\nใต้เนินลงไป หลังรั้วไม้ มีควันลอยจากปล่องไฟไม่กี่ปล่อง เงียบเกินไปสำหรับเวลาอาหารเย็น ส่วนทางตะวันออก ลึกเข้าไปในป่าเอเธอร์วู้ด แสงสีครามสว่างแล้วดับ สว่างแล้วดับ เหมือนบางสิ่งกำลังหายใจ',
    background: 'ruins_rain',
    weather: 'rain',
    bgmMood: 'mystery',
    choices: [
      {
        id: 'c_enter_village',
        textEn: 'Walk through the wooden gates into Eldermoor',
        textTh: 'เดินผ่านประตูไม้เข้าสู่หมู่บ้านเอลเดอร์มัวร์',
        type: 'narrative',
        nextNodeId: 'village_square'
      },
      {
        id: 'c_inspect_milestone',
        textEn: '[Investigation] Inspect the mossy milestone for recent marks',
        textTh: '[สืบสวน] ตรวจสอบหลักหินหาเบาะแสและร่องรอยล่าสุด',
        type: 'roll',
        tag: '[INT DC 11]',
        rollRequest: {
          id: 'roll_milestone',
          reasonEn: 'Investigating the milestone carvings for claw marks or warnings',
          reasonTh: 'ตรวจสอบร่องรอยกรงเล็บหรือคำเตือนบนหลักหิน',
          abilityKey: 'int',
          dc: 11,
          onSuccessNodeId: 'milestone_success',
          onFailureNodeId: 'milestone_fail'
        }
      },
      {
        id: 'c_gaze_forest',
        textEn: '[Perception] Observe the pulsing blue glow in the trees',
        textTh: '[สังเกต] เพ่งมองแสงสีครามประหลาดที่เรืองรองอยู่ในป่า',
        type: 'roll',
        tag: '[WIS DC 12]',
        rollRequest: {
          id: 'roll_gaze_forest',
          reasonEn: 'Discerning the nature of the strange aether light',
          reasonTh: 'เพ่งพินิจเพื่อจับสังเกตธรรมชาติของแสงเอเธอร์ประหลาด',
          abilityKey: 'wis',
          dc: 12,
          onSuccessNodeId: 'forest_gaze_success',
          onFailureNodeId: 'forest_gaze_fail'
        }
      }
    ]
  },

  'milestone_success': {
    id: 'milestone_success',
    act: 1,
    chapter: 1,
    sceneNameEn: 'Sword Marks',
    sceneNameTh: 'รอยดาบบนหลักหิน',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🔍',
    narrationEn: 'You brush away the wet moss. The gouges in the stone are deep and straight. No claw did this. It was a very large sword, swung by something that came as far as this road and then turned back.\n\nUnder them somebody has written in charcoal: "Stay in at night. The Warden is awake."',
    narrationTh: 'คุณปัดมอสเปียกออก รอยบาดบนหินลึกและเป็นเส้นตรง ไม่ใช่กรงเล็บ แต่เป็นดาบใหญ่มาก เหวี่ยงโดยบางสิ่งที่เดินมาถึงถนนเส้นนี้แล้วหันกลับ\n\nข้างใต้มีคนเอาถ่านเขียนไว้ว่า "กลางคืนอย่าออกจากบ้าน ผู้พิทักษ์ตื่นแล้ว"',
    background: 'ruins_rain',
    weather: 'rain',
    bgmMood: 'mystery',
    onEnter: (state) => ({
      storyFlags: { ...state.storyFlags, readMilestoneWarning: true }
    }),
    choices: [
      {
        id: 'c_milestone_to_village',
        textEn: 'Heed the warning and hurry inside Eldermoor',
        textTh: 'จดจำคำเตือนแล้วรีบก้าวเท้าเข้าสู่หมู่บ้านเอลเดอร์มัวร์',
        type: 'narrative',
        nextNodeId: 'village_square'
      }
    ]
  },

  'milestone_fail': {
    id: 'milestone_fail',
    act: 1,
    chapter: 1,
    sceneNameEn: 'Slippery Moss',
    sceneNameTh: 'มอสลื่นริมทาง',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🌧️',
    narrationEn: 'Your fingers slip along the slimy moss in the downpour. You discern only that the stone is ancient, but the cold rain chills you to the bone. You must seek shelter quickly.',
    narrationTh: 'นิ้วมือของคุณลื่นไถลไปตามคราบมอสเปียกปอนท่ามกลางสายฝนกระหน่ำ คุณมองไม่เห็นอะไรนอกจากความเก่าแก่ของหิน ละอองฝนเย็นยะเยือกทำให้คุณสั่นสะท้าน คุณควรรีบหาที่กำบัง',
    background: 'ruins_rain',
    weather: 'rain',
    bgmMood: 'mystery',
    choices: [
      {
        id: 'c_fail_to_village',
        textEn: 'Head inside the village to find shelter',
        textTh: 'มุ่งหน้าเข้าสู่หมู่บ้านเพื่อหาที่หลบฝน',
        type: 'narrative',
        nextNodeId: 'village_square'
      }
    ]
  },

  'forest_gaze_success': {
    id: 'forest_gaze_success',
    act: 1,
    chapter: 1,
    sceneNameEn: 'Gaze into Aetherwood',
    sceneNameTh: 'สัมผัสแห่งเอเธอร์',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '✨',
    narrationEn: 'Your senses tune into the arcane currents. The blue pulses beat like a diseased heart. You hear an unsettling low frequency hum and catch the silhouette of shadowy wolves patrolling the perimeter.',
    narrationTh: 'ประสาทสัมผัสของคุณจูนเข้ากับกระแสเวทมนตร์ แสงสีครามเต้นเป็นจังหวะราวกับหัวใจที่แปดเปื้อนพิษร้าย คุณได้ยินเสียงสั่นสะเทือนความถี่ต่ำ และมองเห็นเงารางๆ ของฝูงหมาป่าเงาลาดตระเวนอยู่ริมขอบป่า',
    background: 'forest_mist',
    weather: 'mist',
    bgmMood: 'tension',
    onEnter: (state) => ({
      storyFlags: { ...state.storyFlags, sensedAetherPulse: true }
    }),
    choices: [
      {
        id: 'c_forest_gaze_to_village',
        textEn: 'Enter the village to gather allies and information first',
        textTh: 'เข้าสู่หมู่บ้านเพื่อรวบรวมข่าวสารและหาเพื่อนร่วมทางก่อน',
        type: 'narrative',
        nextNodeId: 'village_square'
      }
    ]
  },

  'forest_gaze_fail': {
    id: 'forest_gaze_fail',
    act: 1,
    chapter: 1,
    sceneNameEn: 'Blinding Fog',
    sceneNameTh: 'สายหมอกบดบังสายตา',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🌫️',
    narrationEn: 'The dense mist rolls across the treeline, obscuring your vision. A cold wind howls through the branches, causing the lanterns of Eldermoor to flicker invitingly.',
    narrationTh: 'หมอกหนาทึบพัดผ่านแนวต้นไม้ บดบังสายตาจนมองไม่เห็นรายละเอียด ลมหนาวหวีดหวิวผ่านกิ่งไม้ ทำให้แสงตะเกียงของเอลเดอร์มัวร์ดูอบอุ่นและเชื้อเชิญ',
    background: 'ruins_rain',
    weather: 'rain',
    bgmMood: 'mystery',
    choices: [
      {
        id: 'c_fail_gaze_to_village',
        textEn: 'Step through the gate into Eldermoor',
        textTh: 'เดินผ่านประตูรั้วเข้าสู่เอลเดอร์มัวร์',
        type: 'narrative',
        nextNodeId: 'village_square'
      }
    ]
  },

  // =================== ELDERMOOR VILLAGE SQUARE ===================
  'village_square': {
    id: 'village_square',
    guest: 'aria',
    act: 1,
    chapter: 1,
    sceneNameEn: 'Eldermoor Village Square',
    sceneNameTh: 'ลานกลางหมู่บ้านเอลเดอร์มัวร์',
    speakerEn: 'Elder Oakhaven',
    speakerTh: 'ผู้เฒ่าโอ๊คฮาเวน (Elder Oakhaven)',
    speakerPortrait: '🧙‍♂️',
    narrationEn: 'An old man with a notched staff comes across the square to meet you. Beside him walks a woman in steel with a kite shield on her back.\n\n"So somebody did read my notice," says Elder Oakhaven. "Three nights ago the blue light called four of our people out of their beds and into the forest. There is an old Warden in there. As long as anyone can remember it has turned people away from the crystal. Now it lets them in, and it does not let them out. The scouts I sent have not come back either."\n\nThe woman holds out a hand. "Aria. I read the same notice, and got here a day before you. I was about to go in alone, which is a stupid way to die."',
    narrationTh: 'ชายชราถือไม้เท้าที่มีรอยบากเดินข้ามลานมาหาคุณ ข้างเขามีหญิงในชุดเกราะเหล็กสะพายโล่รูปว่าว\n\n"ในที่สุดก็มีคนอ่านประกาศของข้า" ผู้เฒ่าโอ๊คฮาเวนว่า "สามคืนก่อน แสงสีครามเรียกคนของเราสี่คนลุกจากเตียงเดินเข้าป่าไป ในป่านั้นมีผู้พิทักษ์เก่าแก่อยู่ตนหนึ่ง เท่าที่ใครๆ จำได้ มันคอยไล่คนไม่ให้เข้าใกล้คริสตัล แต่ตอนนี้มันปล่อยให้คนเข้าไป แล้วไม่ปล่อยให้ออกมา หน่วยสอดแนมที่ข้าส่งไปก็ยังไม่กลับ"\n\nหญิงในชุดเกราะยื่นมือมา "อาเรีย ข้าอ่านประกาศแผ่นเดียวกัน มาถึงก่อนเจ้าหนึ่งวัน กำลังจะเข้าไปคนเดียวพอดี ซึ่งเป็นวิธีตายที่โง่มาก"',
    background: 'eldermoor_village',
    weather: 'clear',
    bgmMood: 'peaceful',
    choices: [
      {
        id: 'c_recruit_aria',
        requiredCondition: notRecruited('aria'),
        textEn: '[Recruit] "Then come with me, and we will both be a little less stupid."',
        textTh: '[ชวนร่วมทาง] "งั้นไปกับข้า จะได้โง่น้อยลงทั้งคู่"',
        type: 'companion_recruit',
        companionRecruitId: 'aria',
        relationshipEffects: [{ companionId: 'aria', change: 25 }],
        nextNodeId: 'elder_quest_accepted'
      },
      {
        id: 'c_accept_quest_solo',
        textEn: '"I will find them. I work alone."',
        textTh: '"ข้าจะไปตามหาพวกเขาเอง ข้าทำงานคนเดียว"',
        type: 'narrative',
        relationshipEffects: [{ companionId: 'aria', change: -5 }],
        nextNodeId: 'elder_quest_accepted'
      },
      {
        id: 'c_ask_blue_light',
        textEn: '"What is that light? And what is the crystal?"',
        textTh: '"แสงนั่นคืออะไร แล้วคริสตัลที่ว่าคืออะไร"',
        type: 'narrative',
        nextNodeId: 'elder_lore'
      }
    ]
  },

  'elder_quest_accepted': {
    id: 'elder_quest_accepted',
    act: 1,
    chapter: 1,
    sceneNameEn: 'The Elder\'s Blessing',
    sceneNameTh: 'คำอวยพรและเสบียงจากผู้เฒ่า',
    speakerEn: 'Elder Oakhaven',
    speakerTh: 'ผู้เฒ่าโอ๊คฮาเวน',
    speakerPortrait: '🧙‍♂️',
    narrationEn: '"Take this, and this," says the Elder, giving you a potion and a purse. "The forest is east, through the timber gate. The four doors nobody has closed are on the street behind the chapel, if you want to see how they left."\n\nHe hesitates. "If you find a loose piece of the crystal, bring it to me. It is better here than out there."',
    narrationTh: '"รับนี่ไป แล้วก็นี่ด้วย" ผู้เฒ่ายื่นน้ำยากับถุงเงินให้ "ป่าอยู่ทางตะวันออก ออกทางประตูไม้ซุง ส่วนบ้านของสี่คนนั้นอยู่บนถนนหลังโบสถ์ ยังไม่มีใครไปปิดประตูให้ เผื่อท่านอยากเห็นว่าพวกเขาออกไปกันอย่างไร"\n\nเขาลังเลอยู่ครู่หนึ่ง "ถ้าเจอเศษคริสตัลที่หลุดออกมา ช่วยเอามาให้ข้าด้วย มันอยู่ที่นี่ปลอดภัยกว่าอยู่ข้างนอกนั่น"',
    background: 'elder_hall',
    weather: 'clear',
    bgmMood: 'peaceful',
    onEnter: (state) => {
      const given = state.storyFlags['elderGavePotion'];
      if (!given) {
        let inv = [...state.inventory];
        inv = addToBag(inv, GAME_ITEMS.health_potion);
        return {
          inventory: inv,
          storyFlags: { ...state.storyFlags, elderGavePotion: true },
          player: { ...state.player, gold: state.player.gold + 25 }
        };
      }
      return {};
    },
    choices: [
      {
        id: 'c_to_hub_after_elder',
        textEn: 'Look around the village first',
        textTh: 'เดินดูรอบหมู่บ้านก่อน',
        type: 'narrative',
        nextNodeId: 'village_hub'
      },
      {
        id: 'c_straight_to_forest',
        textEn: 'Go out through the east gate at once',
        textTh: 'ออกประตูตะวันออก มุ่งหน้าเข้าป่าทันที',
        type: 'narrative',
        nextNodeId: 'forest_entrance'
      }
    ]
  },

  'elder_lore': {
    id: 'elder_lore',
    act: 1,
    chapter: 1,
    sceneNameEn: 'The Light on the Hill',
    sceneNameTh: 'แสงที่ตกลงบนเนินเขา',
    speakerEn: 'Elder Oakhaven',
    speakerTh: 'ผู้เฒ่าโอ๊คฮาเวน',
    speakerPortrait: '📖',
    narrationEn: '"Before my grandfather\'s grandfather, a light came down on this hill," says the Elder. "Since then our fields have never failed, not one year. A splinter of it stands in the forest, and the Warden stands beside it. We leave it alone, and it leaves us alone."\n\nHe turns the staff in his hands. "This winter the light began to flicker. I do not know why." He has answered every part of the question except the one that matters.',
    narrationTh: '"ก่อนรุ่นปู่ของปู่ข้า มีแสงดวงหนึ่งตกลงมาบนเนินเขานี้" ผู้เฒ่าเล่า "ตั้งแต่นั้นมาไร่ของเราไม่เคยเสียหายเลย ไม่เคยแม้แต่ปีเดียว เศษของมันตั้งอยู่ในป่า มีผู้พิทักษ์ยืนเฝ้า เราไม่ยุ่งกับมัน มันก็ไม่ยุ่งกับเรา"\n\nเขาหมุนไม้เท้าในมือ "แต่หนาวนี้แสงเริ่มกะพริบ ข้าไม่รู้ว่าเพราะอะไร" เขาตอบทุกอย่างที่คุณถาม ยกเว้นเรื่องที่สำคัญที่สุด',
    background: 'elder_hall',
    weather: 'clear',
    bgmMood: 'mystery',
    choices: [
      {
        id: 'c_lore_back',
        textEn: '"I have heard enough. I will go."',
        textTh: '"พอแล้ว ข้าจะไปตามหาพวกเขา"',
        type: 'narrative',
        nextNodeId: 'village_hub'
      }
    ]
  },

  // =================== VILLAGE HUB ===================
  'village_hub': {
    id: 'village_hub',
    act: 1,
    chapter: 1,
    sceneNameEn: 'Eldermoor',
    sceneNameTh: 'หมู่บ้านเอลเดอร์มัวร์',
    speakerEn: 'Narrator',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🏘️',
    narrationEn: 'A small square around an old well with a wooden lid on it. Nobody draws water here any more; they use the new one by the herb house. The inn is on one side, the shops on the other. The east gate leads to the forest, and the north road to the mountains.',
    narrationTh: 'ลานเล็กๆ ล้อมบ่อน้ำเก่าที่มีฝาไม้ปิดอยู่ ไม่มีใครตักน้ำจากบ่อนี้แล้ว ทุกคนไปใช้บ่อใหม่ข้างเรือนสมุนไพร ฟากหนึ่งเป็นโรงเตี๊ยม อีกฟากเป็นร้านค้า ประตูตะวันออกออกไปสู่ป่า ถนนสายเหนือขึ้นไปหาภูเขา',
    background: 'eldermoor_village',
    weather: 'clear',
    bgmMood: 'peaceful',
    choices: [
      { id: 'c_go_forest_gate', group: 'story', type: 'narrative', textEn: 'Out through the east gate, into Aetherwood, to find the missing people', textTh: 'ออกประตูตะวันออกเข้าป่าเอเธอร์วู้ด ไปตามหาคนที่หายไป', nextNodeId: 'forest_entrance', requiredCondition: not(chapter1Done) },
      { id: 'c_go_chapter_2', group: 'story', type: 'narrative', textEn: 'Go to the council: somebody has to deal with the light in the north', textTh: 'ไปที่สภาหมู่บ้าน: ต้องมีคนจัดการกับแสงทางทิศเหนือ', nextNodeId: 'ch2_citadel_expedition_start', requiredCondition: all(chapter1Done, not(chapter2Done)) },
      { id: 'c_go_toxic_caverns', group: 'story', type: 'narrative', textEn: 'Go to bed. You have earned one quiet night', textTh: 'เข้านอน คุณควรได้พักเงียบๆ สักคืน', nextNodeId: 'ch3_opening', requiredCondition: all(chapter2Done, not(chapter3Done), not(seen('ch3_opening'))) },
      { id: 'c_go_guild_outpost', group: 'side', type: 'narrative', textEn: 'Go to the Guild in the old toll house: paid work', textTh: 'ไปที่ทำการกิลด์ในโรงเก็บภาษีเก่า: งานมีค่าจ้าง', nextNodeId: 'guild_outpost_arrival', requiredCondition: chapter1Done },
      { id: 'c_visit_merchant', group: 'side', type: 'narrative', textEn: 'Barnaby\'s shop: look in on him', textTh: 'ร้านของบาร์นาบี: แวะไปดูเขาหน่อย', nextNodeId: 'merchant_shop' },
      { id: 'c_visit_kael_corner', group: 'people', type: 'narrative', textEn: 'An elf is lying on the ground beside the old well, listening to it', textTh: 'เอลฟ์คนหนึ่งนอนแนบหูฟังอยู่ข้างบ่อน้ำเก่า', nextNodeId: 'kael_recruitment_scene', requiredCondition: notRecruited('kael') },
      { id: 'c_visit_inn', group: 'people', type: 'narrative', textEn: 'The Hearthfire Inn: food, beds and gossip', textTh: 'โรงเตี๊ยมไฟอุ่น: อาหาร ที่นอน และข่าวลือ', nextNodeId: 'hearthfire_inn' },
      { id: 'c_go_muster', group: 'people', type: 'narrative', textEn: 'The long table in the inn: your people, and people worth meeting', textTh: 'โต๊ะยาวในโรงเตี๊ยม: คนของคุณ และคนที่น่าไปเจอ', nextNodeId: 'companion_muster' },
      { id: 'c_visit_equipment_shop', group: 'places', type: 'equipment_shop', textEn: '⚒️ Aldric\'s forge: weapons, armour and upgrades', textTh: '⚒️ โรงตีเหล็กของอัลดริก: อาวุธ เกราะ และตีบวก' },
      { id: 'c_visit_potion_shop', group: 'places', type: 'potion_shop', textEn: '⚗️ The Old Cauldron: potions', textTh: '⚗️ ร้านหม้อต้มยา: น้ำยาทุกชนิด' },
      { id: 'c_visit_lodge', group: 'places', type: 'lodge', textEn: '🏹 Greta\'s hunting lodge: contracts, hunting and trophies', textTh: '🏹 โรงนักล่าของเกร็ตตา: ใบล่า ออกล่า และแลกชิ้นส่วน' },
      { id: 'c_visit_peddler', group: 'places', type: 'peddler', textEn: '🎪 Silas Three-Pockets, behind the inn: odd things, new every day', textTh: '🎪 ไซลัสสามกระเป๋าหลังโรงเตี๊ยม: ของแปลก เปลี่ยนทุกวัน' },
      { id: 'c_open_realm_atlas', group: 'places', type: 'world_map', textEn: '🗺️ The map: travel to other places in the realm', textTh: '🗺️ แผนที่: เดินทางไปที่อื่นในดินแดน' },
      { id: 'c_visit_skill_trainer', group: 'self', type: 'skill_trainer', textEn: '🥋 Train with Aldric', textTh: '🥋 ฝึกวิชากับอัลดริก' },
      { id: 'c_open_skill_tree', group: 'self', type: 'skill_tree', textEn: '⚡ Your skills', textTh: '⚡ ผังสกิลของคุณ' },
    ]
  },

  // =================== COMPANION: KAEL (ELVEN WIZARD) ===================
  'companion_muster': {
    id: 'companion_muster',
    act: 1,
    chapter: 1,
    sceneNameEn: 'The Long Table at the Hearthfire Inn',
    sceneNameTh: 'โต๊ะยาวแห่งโรงเตี๊ยมไฟอุ่น',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🍻',
    narrationEn: 'The long table by the hearth is where news ends up. Carters, shepherds and people who will not say what they do lean over their cups and tell each other about strangers. When you sit down, somebody pushes a stool towards you.\n\nFour companions can travel with you. Anyone beyond that has a bed here, and can be sent out on errands.',
    narrationTh: 'โต๊ะยาวข้างเตาผิงคือที่ที่ข่าวทุกอย่างมาจบลง คนขับเกวียน คนเลี้ยงแกะ และคนที่ไม่ยอมบอกว่าทำอาชีพอะไร โน้มตัวเหนือแก้วเหล้าเล่าเรื่องคนแปลกหน้าให้กันฟัง เมื่อคุณนั่งลง ใครคนหนึ่งก็เลื่อนม้านั่งมาให้\n\nมีสหายร่วมทางได้ 4 คน ใครที่เกินมามีเตียงนอนที่นี่ และส่งออกไปทำงานได้',
    background: 'tavern_warm',
    weather: 'clear',
    bgmMood: 'peaceful',
    echoes: MUSTER_ECHOES,
    choices: MUSTER_CHOICES
  },

  'kael_recruitment_scene': {
    id: 'kael_recruitment_scene',
    act: 1,
    chapter: 1,
    sceneNameEn: 'The Elven Scholar',
    sceneNameTh: 'จอมเวทเอลฟ์ผู้ค้นคว้า',
    speakerEn: 'Kaelen Swiftwind',
    speakerTh: 'เคลเลน สวิฟต์วินด์ (Kael)',
    speakerPortrait: '🔮',
    narrationEn: 'A silver-haired elf is lying on his stomach beside the old well, listening to the paving stones through a brass lens. He does not get up.\n\n"The light in the forest flickers," he says. "And eleven heartbeats later, so does something down here. Nobody in this village finds that interesting. Do you?" He looks at your weapon. "You are going in there. I am Kaelen. Kael, if you are in a hurry. I would very much like to be standing next to you when you find out what it is."',
    narrationTh: 'เอลฟ์ผมสีเงินนอนคว่ำอยู่ข้างบ่อน้ำเก่า เอาเลนส์ทองเหลืองแนบพื้นหินแล้วเงี่ยหูฟัง เขาไม่ลุกขึ้นมา\n\n"แสงในป่ากะพริบหนึ่งครั้ง" เขาพูด "แล้วอีกสิบเอ็ดจังหวะหัวใจ บางอย่างข้างล่างนี้ก็กะพริบตาม ไม่มีใครในหมู่บ้านนี้คิดว่ามันน่าสนใจเลย ท่านล่ะ" เขามองอาวุธของคุณ "ท่านกำลังจะเข้าไปในนั้น ข้าชื่อเคลเลน เรียกเคลก็ได้ถ้ารีบ ข้าอยากยืนอยู่ข้างท่านมากๆ ตอนที่ท่านรู้ว่ามันคืออะไร"',
    background: 'eldermoor_village',
    weather: 'clear',
    bgmMood: 'mystery',
    choices: [
      {
        id: 'c_recruit_kael',
        requiredCondition: notRecruited('kael'),
        textEn: '[Recruit] "Very interesting. Come along, Kael."',
        textTh: '[ชวนร่วมทาง] "น่าสนใจมาก มาด้วยกันสิ เคล"',
        type: 'companion_recruit',
        companionRecruitId: 'kael',
        relationshipEffects: [{ companionId: 'kael', change: 25 }],
        nextNodeId: 'village_hub'
      },
      {
        id: 'c_decline_kael',
        textEn: '"I do not travel with people who listen to floors."',
        textTh: '"ข้าไม่เดินทางกับคนที่คุยกับพื้น"',
        type: 'narrative',
        relationshipEffects: [{ companionId: 'kael', change: -10 }],
        nextNodeId: 'village_hub'
      }
    ]
  },

  // =================== HEARTHFIRE INN & MIRA (ROGUE) ===================
  'hearthfire_inn': {
    id: 'hearthfire_inn',
    act: 1,
    chapter: 1,
    sceneNameEn: 'The Hearthfire Inn',
    sceneNameTh: 'โรงเตี๊ยมไฟอุ่น (Hearthfire Inn)',
    speakerEn: 'Mira Shadowfoot',
    speakerTh: 'มิร่า ชาโดว์ฟุต (Mira)',
    speakerPortrait: '🗡️',
    narrationEn: 'A big stone hearth, wet cloaks steaming on chairs, and talk that drops a little when you come in. On a barrel by the fire a halfling is rolling a brass coin across her knuckles.\n\n"You are the one going into the forest," says Mira. She does not make it a question. "Everybody at this bar has bet on how long you will last. I have money on you, so I am worried. There are old traps in there, and locks, and you walk like a cupboard. You could use someone small."',
    narrationTh: 'เตาผิงหินก้อนใหญ่ เสื้อคลุมเปียกๆ พาดเก้าอี้ส่งไอน้ำกรุ่น เสียงคุยเบาลงเล็กน้อยตอนคุณเดินเข้ามา บนถังไม้ข้างเตาไฟ สาวฮาล์ฟลิงกำลังกลิ้งเหรียญทองเหลืองไปมาบนหลังนิ้ว\n\n"เจ้าคือคนที่จะเข้าป่า" มิร่าพูด ไม่ได้ถาม "ทุกคนในร้านนี้พนันกันว่าเจ้าจะอยู่ได้นานแค่ไหน ข้าลงเงินไว้ข้างเจ้า ก็เลยกังวลนิดหน่อย ในป่านั่นมีกับดักเก่าๆ มีกุญแจ แล้วเจ้าก็เดินเสียงดังเหมือนตู้เสื้อผ้า เจ้าน่าจะอยากได้คนตัวเล็กๆ สักคน"',
    background: 'tavern_warm',
    weather: 'clear',
    bgmMood: 'peaceful',
    choices: [
      {
        id: 'c_tavern_open_menu',
        textEn: '🍺 Order food and drink, and listen to the gossip',
        textTh: '🍺 สั่งอาหารกับเครื่องดื่ม แล้วฟังข่าวลือ',
        type: 'tavern_menu'
      },
      {
        id: 'c_recruit_mira',
        requiredCondition: notRecruited('mira'),
        textEn: '[Recruit] "All right. Protect your bet."',
        textTh: '[ชวนร่วมทาง] "ก็ได้ มาดูแลเงินพนันของเจ้าเอง"',
        type: 'companion_recruit',
        companionRecruitId: 'mira',
        relationshipEffects: [{ companionId: 'mira', change: 25 }],
        nextNodeId: 'village_hub'
      },
      {
        id: 'c_rest_inn_party',
        lockedReason: needsGold(10),
        textEn: 'Take rooms for the night (10 gold, everyone fully rested)',
        textTh: 'เช่าห้องพักหนึ่งคืน (10G ทุกคนฟื้นเต็ม)',
        type: 'narrative',
        nextNodeId: 'inn_rest_result'
      },
      {
        id: 'c_leave_inn_hub',
        textEn: 'Step back outside to the village square',
        textTh: 'เดินกลับออกไปที่ลานหมู่บ้าน',
        type: 'narrative',
        nextNodeId: 'village_hub'
      }
    ]
  },

  'inn_rest_result': {
    id: 'inn_rest_result',
    act: 1,
    chapter: 1,
    sceneNameEn: 'Refreshed & Rejuvenated',
    sceneNameTh: 'พักผ่อนเต็มอิ่ม',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🛌',
    narrationEn: 'Venison stew, dry blankets, and rain on somebody else\'s roof. Everyone sleeps, and wakes up whole.',
    narrationTh: 'สตูเนื้อกวาง ผ้าห่มแห้งๆ และเสียงฝนที่ตกบนหลังคาของคนอื่น ทุกคนหลับสนิท และตื่นมาแข็งแรงดี',
    background: 'tavern_warm',
    weather: 'clear',
    bgmMood: 'peaceful',
    onEnter: (state) => {
      if (state.player.gold < 10) return {};
      return {
        party: state.party.map(restHero),
        waitingCompanions: state.waitingCompanions.map(restHero),
        player: { ...restHero(state.player), gold: state.player.gold - 10 },
        storyFlags: { ...state.storyFlags, shortRestsUsed: 0 }
      };
    },
    choices: [
      {
        id: 'c_after_rest_hub',
        textEn: 'Return to village square feeling ready',
        textTh: 'กลับสู่ลานหมู่บ้านด้วยความพร้อมเต็มเปี่ยม',
        type: 'narrative',
        nextNodeId: 'village_hub'
      }
    ]
  },

  // =================== MERCHANT BARNABY ===================
  'merchant_shop': {
    id: 'merchant_shop',
    act: 1,
    chapter: 1,
    sceneNameEn: 'Barnaby\'s Supplies',
    sceneNameTh: 'ร้านขายของชำบาร์นาบี',
    speakerEn: 'Barnaby the Merchant',
    speakerTh: 'พ่อค้าบาร์นาบี (Barnaby)',
    speakerPortrait: '💰',
    narrationEn: 'The red-bearded shopkeeper is wringing his hands over an empty counter.\n\n"My wagon went into the ravine, a little way into the forest," says Barnaby. "Everything that I own was on it. The driver ran. Tomas, one of the scouts, went to look for it, and he has not come back." He lowers his voice. "Bring me Tomas. And the crate, if you can carry both. The crate matters more than it should."',
    narrationTh: 'เจ้าของร้านเคราแดงยืนขยำมือตัวเองอยู่หลังเคาน์เตอร์ที่ว่างเปล่า\n\n"เกวียนข้าตกหุบเหวอยู่ในป่า ไม่ไกลจากชายป่าหรอก" บาร์นาบีว่า "ทุกอย่างที่ข้ามีอยู่บนนั้น คนขับหนีไปแล้ว โทมัส หน่วยสอดแนม ไปช่วยหาให้ แล้วก็ยังไม่กลับมา" เขาลดเสียงลง "ช่วยพาโทมัสกลับมาที แล้วก็หีบด้วย ถ้าหิ้วไหวทั้งคู่ หีบใบนั้นสำคัญกว่าที่มันควรจะเป็น"',
    background: 'eldermoor_village',
    weather: 'clear',
    bgmMood: 'peaceful',
    onEnter: (state) => {
      const updatedQuests = { ...state.quests };
      if (updatedQuests['side_lost_cargo'] && updatedQuests['side_lost_cargo'].status !== 'completed') {
        updatedQuests['side_lost_cargo'] = { ...updatedQuests['side_lost_cargo'], status: 'active' };
      }
      return { quests: updatedQuests };
    },
    choices: [
      {
        id: 'c_open_crate',
        textEn: 'Put the crate on his counter',
        textTh: 'วางหีบลงบนเคาน์เตอร์',
        type: 'narrative',
        requiredCondition: has('barnaby_cargo'),
        nextNodeId: 'crate_opened'
      },
      {
        id: 'c_merchant_leave',
        textEn: 'Leave the shop and return to town square',
        textTh: 'ออกจากร้าน กลับสู่ลานหมู่บ้าน',
        type: 'narrative',
        nextNodeId: 'village_hub'
      }
    ]
  },



  'merchant_cargo_turned_in': {
    id: 'merchant_cargo_turned_in',
    act: 1,
    chapter: 1,
    sceneNameEn: 'Barnaby\'s Cargo Recovered!',
    sceneNameTh: 'ส่งมอบสินค้าของบาร์นาบีสำเร็จ!',
    speakerEn: 'Barnaby the Merchant',
    speakerTh: 'พ่อค้าบาร์นาบี',
    speakerPortrait: '🎉',
    narrationEn: 'You empty the tubes into the stream one by one. Each splinter of light goes out with a small sigh, except for the last, which floats away toward the old well.\n\nBarnaby counts out 50 gold and finds you two of his best bottles. "I am going to sell buttons," he says. "Nobody has ever been killed over buttons."',
    narrationTh: 'คุณเทหลอดแก้วลงลำธารทีละหลอด เศษแสงแต่ละชิ้นดับลงพร้อมเสียงถอนหายใจเบาๆ ยกเว้นชิ้นสุดท้าย มันลอยไปทางบ่อน้ำเก่า\n\nบาร์นาบีนับเงิน 50G ให้ แล้วหาน้ำยาขวดดีที่สุดมาให้อีกสองขวด "ต่อไปข้าจะขายกระดุม" เขาว่า "ไม่เคยมีใครถูกฆ่าเพราะกระดุม"',
    background: 'eldermoor_village',
    weather: 'clear',
    bgmMood: 'victory',
    onEnter: (state) => {
      const inv = state.inventory.filter(i => i.id !== 'barnaby_cargo');
      const updatedQuests = { ...state.quests };
      if (updatedQuests['side_lost_cargo']) {
        updatedQuests['side_lost_cargo'] = {
          ...updatedQuests['side_lost_cargo'],
          status: 'completed',
          currentStage: 2,
          chosenBranch: 'Return to Honest Barnaby',
          outcome: 'triumph',
          consequenceEn: 'Barnaby poured the light away, and sells buttons now.',
          consequenceTh: 'บาร์นาบีเททิ้งทั้งหมด แล้วเปลี่ยนไปขายกระดุม'
        };
      }
      return {
        inventory: inv,
        quests: updatedQuests,
        reputation: { ...state.reputation, village: (state.reputation.village || 0) + 25 },
        player: { ...state.player, gold: state.player.gold + 50, xp: state.player.xp + 60 }
      };
    },
    choices: [
      {
        id: 'c_cargo_done_hub',
        textEn: 'Back to the square',
        textTh: 'กลับไปที่ลานหมู่บ้าน',
        type: 'narrative',
        nextNodeId: 'village_hub'
      }
    ]
  },

  'cargo_syndicate_sold': {
    id: 'cargo_syndicate_sold',
    act: 1,
    chapter: 1,
    sceneNameEn: 'Shadow Syndicate Exchange',
    sceneNameTh: 'การส่งมอบลับแก่สมาคมเงามืด',
    speakerEn: 'Syndicate Smuggler',
    speakerTh: 'สายสืบสมาคมเงามืด',
    speakerPortrait: '🗡️',
    narrationEn: 'A hooded man checks the seals in the alley behind the inn. "Twenty. Good. Our friend up north goes through these like bread," he says, and hands you a heavy purse. "The Baron remembers people who do not ask questions."\n\nBarnaby never gets his goods back. By morning the whole street knows it.',
    narrationTh: 'ในตรอกหลังโรงเตี๊ยม ชายสวมฮู้ดตรวจตราผนึกทีละหลอด "ยี่สิบ ดี เพื่อนเราทางเหนือใช้ของพวกนี้เปลืองยังกับขนมปัง" เขาว่า แล้วยื่นถุงเงินหนักอึ้งให้ "บารอนจำคนที่ไม่ถามมากได้เสมอ"\n\nบาร์นาบีไม่ได้ของของเขาคืน และพอเช้าขึ้น คนทั้งถนนก็รู้เรื่อง',
    background: 'tavern_warm',
    weather: 'clear',
    bgmMood: 'mystery',
    onEnter: (state) => {
      const inv = state.inventory.filter(i => i.id !== 'barnaby_cargo');
      const updatedQuests = { ...state.quests };
      if (updatedQuests['side_lost_cargo']) {
        updatedQuests['side_lost_cargo'] = {
          ...updatedQuests['side_lost_cargo'],
          status: 'completed',
          currentStage: 2,
          chosenBranch: 'Fenced to Black Hollow Syndicate',
          outcome: 'compromised',
          consequenceEn: 'You sold the tubes yourself. Barnaby lost everything.',
          consequenceTh: 'คุณเอาหลอดแก้วไปขายเอง ส่วนบาร์นาบีหมดตัว'
        };
      }
      return {
        inventory: inv,
        quests: updatedQuests,
        reputation: {
          ...state.reputation,
          outlaws: (state.reputation.outlaws || 0) + 30,
          village: Math.max(-20, (state.reputation.village || 0) - 15)
        },
        player: { ...state.player, gold: state.player.gold + 200, xp: state.player.xp + 80 }
      };
    },
    choices: [
      {
        id: 'c_syndicate_done_hub',
        textEn: 'Take the money and go',
        textTh: 'เก็บเงินแล้วเดินออกมา',
        type: 'narrative',
        nextNodeId: 'village_hub'
      }
    ]
  },

  'cargo_guild_turned_in': {
    id: 'cargo_guild_turned_in',
    act: 1,
    chapter: 1,
    sceneNameEn: 'Contraband Seized by Guild',
    sceneNameTh: 'กิลด์นักผจญภัยยึดของกลาง',
    speakerEn: 'Guildmaster Valdis',
    speakerTh: 'กิลด์มาสเตอร์วัลดิส',
    speakerPortrait: '🛡️',
    narrationEn: 'Valdis holds one of the tubes up to the lamp. "We have found these all along the north road," she says. "Somebody up at Ironpeak is buying every splinter of that crystal he can get. Now I can prove who carries them for him."\n\nShe pays you out of the evidence fund, and writes Barnaby\'s name down under "witness", not "smuggler".',
    narrationTh: 'วัลดิสยกหลอดแก้วขึ้นส่องกับตะเกียง "เราเจอของแบบนี้ตลอดถนนสายเหนือ" เธอว่า "มีใครบางคนที่ไอรอนพีคกว้านซื้อเศษคริสตัลทุกชิ้นที่หาได้ ตอนนี้ข้าพิสูจน์ได้แล้วว่าใครเป็นคนขนให้เขา"\n\nเธอจ่ายเงินรางวัลให้คุณ และเขียนชื่อบาร์นาบีไว้ในช่อง "พยาน" ไม่ใช่ "คนลักลอบ"',
    background: 'eldermoor_village',
    weather: 'clear',
    bgmMood: 'victory',
    onEnter: (state) => {
      const inv = state.inventory.filter(i => i.id !== 'barnaby_cargo');
      const updatedQuests = { ...state.quests };
      if (updatedQuests['side_lost_cargo']) {
        updatedQuests['side_lost_cargo'] = {
          ...updatedQuests['side_lost_cargo'],
          status: 'completed',
          currentStage: 2,
          chosenBranch: 'Turned In to Adventurers Guild',
          outcome: 'triumph',
          consequenceEn: 'The Guild has its evidence. The Syndicate knows who gave it to them.',
          consequenceTh: 'กิลด์ได้หลักฐานแล้ว และสมาคมเงามืดก็รู้ว่าใครเป็นคนส่งให้'
        };
      }
      return {
        inventory: inv,
        quests: updatedQuests,
        reputation: {
          ...state.reputation,
          guild: (state.reputation.guild || 0) + 25,
          outlaws: (state.reputation.outlaws || 0) - 20
        },
        player: { ...state.player, gold: state.player.gold + 80, xp: state.player.xp + 120 }
      };
    },
    choices: [
      {
        id: 'c_guild_cargo_hub',
        textEn: 'Back to the square',
        textTh: 'กลับไปที่ลานหมู่บ้าน',
        type: 'narrative',
        nextNodeId: 'village_hub'
      }
    ]
  },

  // =================== ENTERING AETHERWOOD ===================
  'forest_entrance': {
    id: 'forest_entrance',
    act: 1,
    chapter: 1,
    sceneNameEn: 'The Edge of Aetherwood',
    sceneNameTh: 'แนวป่าเอเธอร์วู้ด',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🌲',
    narrationEn: 'East of the gate the pines close over the path until the day turns green and dim. The footprints of four people go in. Pale mist lies around the roots.\n\nAfter a mile the track divides. On the left it drops into a stony ravine full of broken wagon. Straight ahead, the crystal is humming.',
    narrationTh: 'พ้นประตูตะวันออกไป ต้นสนโน้มเข้าหากันจนแสงวันกลายเป็นสีเขียวสลัว มีรอยเท้าคนสี่คนเดินเข้าไป หมอกซีดๆ คลุมอยู่ตามรากไม้\n\nเดินมาราวหนึ่งไมล์ ทางก็แยกเป็นสองสาย ทางซ้ายลาดลงสู่หุบเหวหินที่มีซากเกวียนกระจัดกระจาย ส่วนทางตรงไป คุณได้ยินเสียงคริสตัลครางหึ่งๆ',
    background: 'forest_mist',
    weather: 'mist',
    bgmMood: 'tension',
    choices: [
      {
        id: 'c_investigate_tracks',
        textEn: '[Perception] Examine the muddy trail for villager and beast tracks',
        textTh: '[สังเกต] ตรวจสอบรอยเท้าบนโคลนเพื่อตามหารอยของชาวบ้านและสัตว์ร้าย',
        type: 'roll',
        tag: '[WIS DC 11]',
        rollRequest: {
          id: 'roll_forest_tracks',
          reasonEn: 'Tracking muddy footprints toward the missing villagers',
          reasonTh: 'แกะรอยฝีเท้าโคลนเพื่อตามหาชาวบ้านที่หายไป',
          abilityKey: 'wis',
          dc: 11,
          onSuccessNodeId: 'tracks_success',
          onFailureNodeId: 'tracks_ambush'
        }
      },
      {
        id: 'c_explore_ravine_cargo',
        textEn: 'Investigate the rocky ravine (Search for Barnaby\'s wagon & survivors)',
        textTh: 'สำรวจหุบเหวหินลาดชัน (ค้นหาเกวียนสินค้าและผู้รอดชีวิต)',
        type: 'narrative',
        nextNodeId: 'ravine_cargo_search'
      },
      {
        id: 'c_follow_blue_light_direct',
        textEn: 'March directly toward the pulsating blue aether hum',
        textTh: 'มุ่งหน้าตรงไปยังจุดกำเนิดเสียงสั่นสะเทือนของแสงสีคราม',
        type: 'narrative',
        nextNodeId: 'crystal_grove_approach'
      }
    ]
  },

  'tracks_success': {
    id: 'tracks_success',
    act: 1,
    chapter: 1,
    sceneNameEn: 'Fresh Tracks Discovered',
    sceneNameTh: 'พบรอยเท้าสดใหม่',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '👣',
    narrationEn: 'Your keen eyes spot human boots leading alongside claw marks. You spot a prowling Shadow Wolf before it senses the party, giving your team the initiative!',
    narrationTh: 'สายตาเฉียบคมของปาร์ตี้มองเห็นรอยเท้ามนุษย์คู่กับรอยกรงเล็บอสูร ทำให้คุณมองเห็นหมาป่าเงาทมิฬก่อนที่มันจะรู้ตัว ปาร์ตี้ของคุณได้เปรียบในการชิงจังหวะโจมตี!',
    background: 'forest_mist',
    weather: 'mist',
    bgmMood: 'combat',
    choices: [
      {
        id: 'c_ambush_wolf',
        opening: 'advantage',
        textEn: 'Engage the Shadow Wolf with party advantage (Combat)',
        textTh: 'นำปาร์ตี้เข้าโจมตีหมาป่าเงาทมิฬด้วยความได้เปรียบ (เข้าสู่การต่อสู้)',
        type: 'combat',
        combatEnemyId: 'shadow_wolf',
        nextNodeId: 'wolf_defeated_path'
      },
      {
        id: 'c_sneak_past_wolf',
        textEn: '[Stealth] Guide your companions quietly through the briars',
        textTh: '[ลอบเร้น] นำพาสมาชิกทุกคนย่องผ่านพุ่มไม้หนามหลบเลี่ยงการปะทะ',
        type: 'roll',
        tag: '[DEX DC 12]',
        rollRequest: {
          id: 'roll_sneak_wolf',
          reasonEn: 'Stealthily bypassing the prowling wolf with the party',
          reasonTh: 'ลอบเร้นผ่านสายตาของหมาป่าเงาพร้อมปาร์ตี้',
          abilityKey: 'dex',
          dc: 12,
          onSuccessNodeId: 'sneak_wolf_success',
          onFailureNodeId: 'tracks_ambush'
        }
      }
    ]
  },

  'tracks_ambush': {
    id: 'tracks_ambush',
    act: 1,
    chapter: 1,
    sceneNameEn: 'Ambush from the Shadows!',
    sceneNameTh: 'การซุ่มโจมตีจากเงามืด!',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🐺',
    narrationEn: 'Twin violet eyes ignite behind a mossy boulder. With a guttural snarl, a Shadow Wolf lunges from the mist with bared fangs!',
    narrationTh: 'ดวงตาสีม่วงคู่หนึ่งสว่างวาบขึ้นจากหลังโขดหิน หมาป่าเงาทมิฬส่งเสียงคำรามในลำคอแล้วพุ่งกระโจนออกจากสายหมอกพร้อมกรงเล็บแหลมคม!',
    background: 'forest_mist',
    weather: 'mist',
    bgmMood: 'combat',
    choices: [
      {
        id: 'c_fight_ambush_wolf',
        opening: 'ambushed',
        textEn: 'Form battle lines and fight! (Combat)',
        textTh: 'จัดขบวนรบและเข้าประจัญบาน! (เข้าสู่การต่อสู้)',
        type: 'combat',
        combatEnemyId: 'shadow_wolf',
        nextNodeId: 'wolf_defeated_path'
      }
    ]
  },

  'sneak_wolf_success': {
    id: 'sneak_wolf_success',
    act: 1,
    chapter: 1,
    sceneNameEn: 'Silent Passage',
    sceneNameTh: 'ลอบเร้นผ่านสำเร็จ',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🤫',
    narrationEn: 'Holding breath, the party melts into the ferns. The beast sniffs the damp air and bounds off. You press forward toward the ravine undetected.',
    narrationTh: 'ทุกคนในปาร์ตี้กลั้นหายใจและแนบตัวลงกับดงเฟิร์น สัตว์ร้ายดมกลิ่นแล้วกระโจนหายเข้าไปในดงไม้ คุณสามารถมุ่งหน้าสู่หุบเหวได้โดยไร้รอยขีดข่วน',
    background: 'forest_mist',
    weather: 'mist',
    bgmMood: 'tension',
    choices: [
      {
        id: 'c_sneak_to_grove',
        textEn: 'Advance toward the canyon and crystal grove',
        textTh: 'มุ่งหน้าต่อไปยังหุบเขาและดงคริสตัลเอเธอร์',
        type: 'narrative',
        nextNodeId: 'ravine_cargo_search'
      }
    ]
  },

  'wolf_defeated_path': {
    id: 'wolf_defeated_path',
    act: 1,
    chapter: 1,
    sceneNameEn: 'After the Hunt',
    sceneNameTh: 'หลังการปะทะสิ้นสุด',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '⚔️',
    narrationEn: 'The beast dissolves into smoky black aether, leaving muddy tracks leading directly toward the rocky ravine. Your party regroups and checks weapons.',
    narrationTh: 'ร่างของอสูรเงาสลายกลายเป็นไอควันสีดำจางหายไป ทิ้งไว้เพียงรอยเท้าบนโคลนที่นำทางตรงไปยังหุบเหว ปาร์ตี้ของคุณตรวจเช็กอาวุธและพร้อมเดินทางต่อ',
    background: 'forest_mist',
    weather: 'mist',
    bgmMood: 'mystery',
    choices: [
      {
        id: 'c_wolf_to_ravine',
        textEn: 'Follow tracks down into the ravine',
        textTh: 'เดินตามรอยเท้าลงสู่หุบเหวหิน',
        type: 'narrative',
        nextNodeId: 'ravine_cargo_search'
      }
    ]
  },

  // =================== RAVINE & TOMAS RECRUITMENT ===================
  'ravine_cargo_search': {
    id: 'ravine_cargo_search',
    act: 1,
    chapter: 1,
    sceneNameEn: 'The Overturned Wagon',
    sceneNameTh: 'เกวียนสินค้าที่พลิกคว่ำ',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '📦',
    narrationEn: 'At the bottom of the gully lies a shattered trade cart. Trapped beneath the axle is Tomas, an injured young scout clutching a fractured spear. Near him, an intact brass-bound crate stamped with Barnaby\'s crest rests half-hidden in the reeds.',
    narrationTh: 'ก้นหุบเหวมีซากเกวียนสินค้าไม้แตกหักพลิกคว่ำอยู่ ใต้เพลาเกวียนมีโทมัส ยามหนุ่มได้รับบาดเจ็บ มือยังกำหอกหักไว้แน่น ข้างๆ ตัวเขามีหีบไม้ปิดผนึกทองเหลืองของบาร์นาบีซุกซ่อนอยู่ในพงอ้อ',
    background: 'forest_mist',
    weather: 'mist',
    bgmMood: 'tension',
    choices: [
      {
        id: 'c_rescue_tomas',
        textEn: '[Athletics] Lift the heavy timber wagon together to free the trapped scout',
        textTh: '[พละกำลัง] รวมพลังยกร่างเกวียนไม้เพื่อช่วยผู้รอดชีวิตออกมาทันที',
        type: 'roll',
        tag: '[STR DC 11]',
        relationshipEffects: [
          { companionId: 'aria', change: 15 },
          { companionId: 'tomas', change: 25 }
        ],
        rollRequest: {
          id: 'roll_lift_wagon',
          reasonEn: 'Lifting the broken wagon frame off the injured scout',
          reasonTh: 'ยกร่างเกวียนไม้ที่ทับร่างของยามเฝ้าเกวียนออก',
          abilityKey: 'str',
          dc: 11,
          onSuccessNodeId: 'rescue_guard_success',
          onFailureNodeId: 'rescue_guard_fail',
          onStrongSuccessNodeId: 'rescue_both'
        }
      },
      {
        id: 'c_grab_cargo_first',
        textEn: 'Secure Barnaby\'s Trade Crate first before helping',
        textTh: 'เก็บกู้หีบสินค้าของพ่อค้าบาร์นาบีขึ้นมาก่อน',
        type: 'narrative',
        relationshipEffects: [
          { companionId: 'aria', change: -15 },
          { companionId: 'mira', change: 10 }
        ],
        nextNodeId: 'take_cargo_crate'
      }
    ]
  },

  'rescue_guard_fail': {
    id: 'rescue_guard_fail',
    act: 1,
    chapter: 1,
    sceneNameEn: 'The Axle Snaps',
    sceneNameTh: 'เพลาเกวียนหัก',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '💥',
    narrationEn: 'The cart lurches up, then the axle snaps. You throw your own shoulder under the falling beam and take the weight long enough for the trapped man to crawl free. He is alive. Your shoulder is not happy about it. (The hero loses 6 HP)',
    narrationTh: 'เกวียนขยับขึ้นได้เพียงครู่เดียว เพลาไม้ก็หักสะบั้น คุณพุ่งเข้าใช้ไหล่รับน้ำหนักคานที่ถล่มลงมา ยื้อเวลาจนชายผู้ติดอยู่คลานหนีออกมาได้ เขารอดชีวิต แต่ไหล่ของคุณช้ำไปทั้งแถบ (ฮีโร่เสีย 6 HP)',
    background: 'forest_mist',
    weather: 'mist',
    bgmMood: 'tension',
    onEnter: state => ({ player: { ...state.player, hp: Math.max(1, state.player.hp - 6) } }),
    choices: [
      {
        id: 'c_rescue_fail_continue',
        textEn: 'Help the wounded man to his feet',
        textTh: 'ประคองชายผู้บาดเจ็บให้ลุกขึ้น',
        type: 'narrative',
        nextNodeId: 'rescue_guard_success'
      }
    ]
  },

  'take_cargo_crate': {
    id: 'take_cargo_crate',
    act: 1,
    chapter: 1,
    sceneNameEn: 'Cargo Secured',
    sceneNameTh: 'เก็บกู้หีบสินค้าสำเร็จ',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '📦',
    narrationEn: 'You heave the brass-bound crate out of the reeds. It is tightly padlocked and stamped with the merchant seal. Now you turn back to the trapped scout.',
    narrationTh: 'คุณยกหีบไม้ผนึกทองเหลืองขึ้นจากพงอ้อ มันหนักพอสมควรและมีกุญแจผนึกแน่นหนา จากนั้นคุณจึงหันกลับไปช่วยยามที่ติดอยู่ใต้เกวียน',
    background: 'forest_mist',
    weather: 'mist',
    bgmMood: 'peaceful',
    onEnter: (state) => {
      const inv = [...state.inventory];
      if (!inv.some(i => i.id === 'barnaby_cargo')) {
        inv.push({
          id: 'barnaby_cargo',
          nameKey: 'item_barnaby_cargo',
          nameFallbackEn: 'Barnaby\'s Lost Trade Crate',
          nameFallbackTh: 'หีบสินค้าหายของพ่อค้าบาร์นาบี',
          descriptionKey: 'desc_barnaby_cargo',
          descFallbackEn: 'Sealed trade goods for Barnaby.',
          descFallbackTh: 'สินค้าปิดผนึกของบาร์นาบี',
          type: 'quest',
          rarity: 'rare',
          icon: '📦',
          price: 0
        });
      }
      return { inventory: inv, storyFlags: { ...state.storyFlags, hasBarnabyCargo: true } };
    },
    choices: [
      {
        id: 'c_now_rescue_guard',
        textEn: 'Now lift the axle and free the wounded scout',
        textTh: 'ออกแรงยกเพลาเกวียนช่วยยามที่ติดอยู่ออกมา',
        type: 'narrative',
        nextNodeId: 'rescue_guard_success'
      }
    ]
  },

  'rescue_guard_success': {
    id: 'rescue_guard_success',
    act: 1,
    chapter: 1,
    sceneNameEn: 'Tomas the Scout',
    sceneNameTh: 'โทมัส หน่วยสอดแนมผู้รอดชีวิต',
    speakerEn: 'Tomas',
    speakerTh: 'โทมัส (Tomas)',
    speakerPortrait: '🛡️',
    narrationEn: 'The beam comes off him at last. The young scout lies there getting his breath back.\n\n"Tomas," he says. "I followed the four of them. They are at the old altar, tied up in some kind of vine, and the crystal is drinking them. The Warden just stands there. I shouted at it. All my life it has chased people out of that clearing, and it looked at me as if it did not remember how." He feels around for his bow. "I can still shoot."',
    narrationTh: 'ในที่สุดคานไม้ก็หลุดจากตัวเขา หน่วยสอดแนมหนุ่มนอนหอบอยู่ครู่หนึ่ง\n\n"ข้าชื่อโทมัส" เขาว่า "ข้าตามสี่คนนั้นไป พวกเขาอยู่ที่แท่นบูชาเก่า มีเถาวัลย์อะไรสักอย่างมัดไว้ แล้วคริสตัลก็กำลังดูดพวกเขา ส่วนผู้พิทักษ์แค่ยืนอยู่ตรงนั้น ข้าตะโกนใส่มัน ตั้งแต่เด็กข้าเห็นมันไล่คนออกจากลานนั้นมาตลอด แต่คราวนี้มันมองข้าเหมือนลืมไปแล้วว่าต้องทำอย่างไร" เขาคลำหาคันธนู "ข้ายังยิงไหว"',
    background: 'forest_mist',
    weather: 'mist',
    bgmMood: 'tension',
    choices: [
      {
        id: 'c_recruit_tomas',
        requiredCondition: notRecruited('tomas'),
        textEn: '[Recruit Companion] "Grab your bow, Tomas. We march on the altar together!"',
        textTh: '[รับสหายเข้าปาร์ตี้] "หยิบคันธนูของเจ้าขึ้นมาเถิดโทมัส เราจะบุกไปที่แท่นบูชาด้วยกัน!"',
        type: 'companion_recruit',
        companionRecruitId: 'tomas',
        relationshipEffects: [{ companionId: 'tomas', change: 30 }],
        nextNodeId: 'crystal_grove_approach'
      },
      {
        id: 'c_send_tomas_back',
        textEn: '"Rest here, Tomas. My party will handle the Warden."',
        textTh: '"พักรักษาตัวที่นี่เถิดโทมัส ปาร์ตี้ของข้าจะจัดการผู้พิทักษ์เอง"',
        type: 'narrative',
        nextNodeId: 'crystal_grove_approach'
      }
    ]
  },

  // =================== CRYSTAL GROVE ===================
  'crystal_grove_approach': {
    id: 'crystal_grove_approach',
    act: 1,
    chapter: 1,
    sceneNameEn: 'The Corrupted Grove',
    sceneNameTh: 'สวนผลึกอันเสื่อมทราม',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '💠',
    narrationEn: 'A ring of standing stones, and in the middle, floating over an altar, a splinter of blue crystal as tall as a house. Black veins are growing through it. Every time it dims, the vines around the altar tighten.\n\nThree villagers are tangled in them. They are alive, and their lips are moving, but no sound is coming out. They are forgetting how to call for help.',
    narrationTh: 'วงหินตั้งโบราณ ตรงกลางเหนือแท่นบูชา เศษคริสตัลสีครามสูงเท่าบ้านลอยอยู่ เส้นสีดำชอนไชไปทั่วเนื้อผลึก ทุกครั้งที่แสงหรี่ลง เถาวัลย์รอบแท่นก็รัดแน่นขึ้น\n\nชาวบ้านสามคนติดอยู่ในนั้น พวกเขายังมีชีวิต ริมฝีปากยังขยับ แต่ไม่มีเสียงออกมา พวกเขากำลังลืมวิธีร้องขอความช่วยเหลือ',
    background: 'crystal_grove',
    weather: 'aether_sparks',
    bgmMood: 'tension',
    choices: [
      {
        id: 'c_purify_crystal',
        textEn: '[Arcana] Channel collective magical focus to stabilize the crystal\'s resonance',
        textTh: '[เวทมนตร์] รวมสมาธิถ่ายทอดกระแสเวทเพื่อปรับสมดุลคลื่นพลังคริสตัล',
        type: 'roll',
        tag: '[INT DC 12]',
        relationshipEffects: [
          { companionId: 'kael', change: 20 },
          { companionId: 'aria', change: 10 }
        ],
        rollRequest: {
          id: 'roll_purify_crystal',
          reasonEn: 'Stabilizing the pulsating aether frequency with arcane knowledge',
          reasonTh: 'ปรับสมดุลความถี่พลังงานเอเธอร์ด้วยองค์ความรู้ทางเวทมนตร์',
          abilityKey: 'int',
          dc: 12,
          onSuccessNodeId: 'crystal_stabilized',
          onFailureNodeId: 'crystal_overload'
        }
      },
      {
        id: 'c_cut_tendrils',
        textEn: '[Weapons] Coordinate party strikes to sever the dark tendrils and free the villagers',
        textTh: '[โจมตี] ประสานคมอาวุธฟาดฟันเถาวัลย์เงาเพื่อปลดปล่อยชาวบ้านพร้อมกัน',
        type: 'roll',
        tag: '[STR DC 11]',
        relationshipEffects: [
          { companionId: 'aria', change: 15 },
          { companionId: 'tomas', change: 15 }
        ],
        rollRequest: {
          id: 'roll_cut_tendrils',
          reasonEn: 'Severing the dark tendrils before the Warden awakens',
          reasonTh: 'ตัดทำลายเถาวัลย์ความมืดก่อนที่ผู้พิทักษ์จะรู้ตัว',
          abilityKey: 'str',
          dc: 11,
          onSuccessNodeId: 'villagers_freed_success',
          onFailureNodeId: 'villagers_freed_fail'
        }
      },
      {
        id: 'c_guard_confrontation',
        textEn: 'Form defensive formation and prepare for the guardian\'s arrival',
        textTh: 'จัดกระบวนทัพตั้งรับเตรียมพร้อมรับมือผู้พิทักษ์ที่กำลังจะปรากฏตัว',
        type: 'narrative',
        nextNodeId: 'boss_intro'
      }
    ]
  },

  'crystal_stabilized': {
    id: 'crystal_stabilized',
    act: 1,
    chapter: 1,
    sceneNameEn: 'Harmonic Resonance',
    sceneNameTh: 'เสียงสะท้อนแห่งความกลมกลืน',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '✨',
    narrationEn: 'You weave your party\'s willpower into the crystalline hum. The black veins crack and recede, releasing a soothing wave of azure radiance! The villagers\' bonds dissolve, and your party\'s weapons are imbued with radiant light!',
    narrationTh: 'ปาร์ตี้ของคุณผสานพลังสมาธิเข้ากับคลื่นเสียงของคริสตัล เส้นใยสีดำแตกร้าวและถอยร่น ปลดปล่อยคลื่นแสงสีครามแผ่กระจายไปทั่ว พันธนาการของชาวบ้านสลายไป อาวุธของสมาชิกทุกคนอาบแสงศักดิ์สิทธิ์!',
    background: 'crystal_grove',
    weather: 'aether_sparks',
    bgmMood: 'mystery',
    onEnter: (state) => ({
      ...(state.storyFlags.crystalBlessed ? {} : {
        player: { ...state.player, atk: state.player.atk + 2, hp: state.player.maxHp },
        party: state.party.map(c => ({ ...c, atk: c.atk + 2, hp: c.maxHp }))
      }),
      storyFlags: { ...state.storyFlags, crystalBlessed: true, freedVillagers: true }
    }),
    choices: [
      {
        id: 'c_blessed_to_boss',
        textEn: 'Face the Hollow Warden with the crystal\'s blessing',
        textTh: 'หันหน้าเผชิญกับผู้พิทักษ์ด้วยพรแห่งคริสตัล',
        type: 'narrative',
        nextNodeId: 'boss_intro'
      }
    ]
  },

  'crystal_overload': {
    id: 'crystal_overload',
    act: 1,
    chapter: 1,
    sceneNameEn: 'Aetheric Shockwave',
    sceneNameTh: 'คลื่นกระแทกเอเธอร์',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '💥',
    narrationEn: 'The unstable crystal shrieks as your spell clashes with dark taint. A shockwave blows the party back into the stone pillars, dealing 5 damage, but the force severs the villagers\' ropes, sending them fleeing toward safety.',
    narrationTh: 'คริสตัลที่ปั่นป่วนส่งเสียงกรีดร้องก้องกังวาน คลื่นกระแทกซัดปาร์ตี้ของคุณกระเด็นไปกระแทกเสาหิน สร้างความเสียหาย 5 หน่วย แต่แรงระเบิดก็ได้ตัดเชือกจนชาวบ้านหลุดรอดและวิ่งหนีกลับหมู่บ้านได้ทัน',
    background: 'crystal_grove',
    weather: 'darkness',
    bgmMood: 'tension',
    onEnter: (state) => ({
      player: { ...state.player, hp: Math.max(1, state.player.hp - 5) },
      party: state.party.map(c => ({ ...c, hp: Math.max(1, c.hp - 5) })),
      storyFlags: { ...state.storyFlags, freedVillagers: true }
    }),
    choices: [
      {
        id: 'c_shockwave_to_boss',
        textEn: 'Recover your stance as heavy footfalls shake the ground',
        textTh: 'ตั้งหลักอย่างรวดเร็ว เมื่อเสียงฝีเท้าหนักอึ้งสั่นสะเทือนปฐพี',
        type: 'narrative',
        nextNodeId: 'boss_intro'
      }
    ]
  },

  'villagers_freed_success': {
    id: 'villagers_freed_success',
    act: 1,
    chapter: 1,
    sceneNameEn: 'Bonds Severed',
    sceneNameTh: 'ปลดปล่อยพันธนาการสำเร็จ',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🗡️',
    narrationEn: 'With clean, coordinated strikes, your party severs the shadow tendrils. The villagers gasp, scramble to their feet, and whisper blessings before racing toward safety.',
    narrationTh: 'ด้วยคมอาวุธที่ประสานกันอย่างแม่นยำ ปาร์ตี้ของคุณตัดเถาวัลย์เงาขาดสะบั้น ชาวบ้านหลุดพ้นจากพันธนาการ กล่าวขอบคุณทั้งน้ำตา แล้วพากันวิ่งหลบหนีกลับสู่แนวป่าอย่างปลอดภัย',
    background: 'crystal_grove',
    weather: 'clear',
    bgmMood: 'tension',
    onEnter: (state) => ({
      storyFlags: { ...state.storyFlags, freedVillagers: true },
      player: { ...state.player, xp: state.player.xp + 40 }
    }),
    choices: [
      {
        id: 'c_freed_to_boss',
        textEn: 'Turn toward the altar as the shadows converge',
        textTh: 'หันกลับไปที่แท่นบูชา เมื่อเงามืดเริ่มรวมตัวกันเป็นร่างยักษ์',
        type: 'narrative',
        nextNodeId: 'boss_intro'
      }
    ]
  },

  'villagers_freed_fail': {
    id: 'villagers_freed_fail',
    act: 1,
    chapter: 1,
    sceneNameEn: 'Thick Shadow Briars',
    sceneNameTh: 'เถาวัลย์เงาหนาทึบ',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🕸️',
    narrationEn: 'The dark tendrils writhe and reform like liquid tar. You saw through the bonds after several desperate moments. The delay alerts the master of the grove!',
    narrationTh: 'เถาวัลย์เงาสีดำบิดงอและคืนรูป คุณต้องใช้เวลาฟันซ้ำหลายครั้งจึงจะตัดขาด ชาวบ้านหนีรอดไปได้ ทว่าความล่าช้านี้ได้ปลุกเจ้านายแห่งพงไพรให้ตื่นขึ้นเต็มที่!',
    background: 'crystal_grove',
    weather: 'darkness',
    bgmMood: 'tension',
    onEnter: (state) => ({
      storyFlags: { ...state.storyFlags, freedVillagers: true }
    }),
    choices: [
      {
        id: 'c_fail_freed_to_boss',
        textEn: 'Prepare for battle!',
        textTh: 'เตรียมพร้อมเข้าสู่สมรภูมิ!',
        type: 'narrative',
        nextNodeId: 'boss_intro'
      }
    ]
  },

  // =================== MINI-BOSS: THE HOLLOW WARDEN ===================
  'boss_intro': {
    id: 'boss_intro',
    act: 1,
    chapter: 1,
    sceneNameEn: 'The Hollow Warden Emerges',
    sceneNameTh: 'การปรากฏตัวของผู้พิทักษ์กลวงเปล่า',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '👑',
    narrationEn: 'The whole forest goes silent.\n\nOut of the mist steps a suit of black stone armour, twice as tall as a man, with crystal growing out through every joint. It is dragging a greatsword. There is blue fire where the face should be.\n\n"Nobody..." says a hollow voice, and stops, as if it had lost the word. "Nobody... may... touch it." The sword goes up.',
    narrationTh: 'ทั้งป่าเงียบลงพร้อมกัน\n\nชุดเกราะหินสีดำสูงสองเท่าของคนก้าวออกมาจากหมอก มีผลึกงอกทะลุออกมาตามข้อต่อทุกข้อ มันลากดาบใหญ่มาด้วย ตรงที่ควรเป็นใบหน้ามีแต่ไฟสีคราม\n\n"ห้าม..." เสียงกลวงๆ พูดขึ้น แล้วหยุด เหมือนทำคำหล่นหาย "ห้าม... ใคร... แตะมัน" แล้วดาบก็ยกขึ้น',
    background: 'boss_arena',
    weather: 'darkness',
    bgmMood: 'boss',
    choices: [
      {
        id: 'c_fight_hollow_warden',
        textEn: 'Engage The Hollow Warden in Tactical Party Combat!',
        textTh: 'นำปาร์ตี้เข้าสู่การต่อสู้ตัดสินชะตากรรมกับ The Hollow Warden!',
        type: 'combat',
        combatEnemyId: 'hollow_warden',
        nextNodeId: 'boss_victory_scene'
      }
    ]
  },

  // =================== AFTERMATH & CHAPTER 1 CLIMAX ===================
  'boss_victory_scene': {
    id: 'boss_victory_scene',
    act: 1,
    chapter: 1,
    sceneNameEn: 'Fall of the Warden',
    sceneNameTh: 'การล่มสลายของผู้พิทักษ์กลวงเปล่า',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '💎',
    narrationEn: 'The Warden goes down on one knee. The stone falls off it in plates, and there is nothing inside but light. Where a heart would be hangs a splinter of clear blue crystal, beating.\n\nThe great crystal over the altar goes quiet. For the first time in weeks the sun reaches the ground here. The Warden had stood in this clearing for longer than anyone knows, and for all but the last three days of it, it had been keeping people safe.',
    narrationTh: 'ผู้พิทักษ์ทรุดลงคุกเข่า เกราะหินหลุดร่วงเป็นแผ่นๆ ข้างในไม่มีอะไรนอกจากแสง ตรงที่ควรเป็นหัวใจ มีเศษผลึกสีครามใสลอยอยู่ และมันกำลังเต้น\n\nคริสตัลใหญ่เหนือแท่นบูชาเงียบลง แสงแดดส่องถึงพื้นลานเป็นครั้งแรกในรอบหลายสัปดาห์ ผู้พิทักษ์ยืนอยู่ตรงนี้มานานเกินกว่าใครจะรู้ และตลอดเวลานั้น ยกเว้นเพียงไม่กี่วันสุดท้าย มันคอยปกป้องผู้คนมาตลอด',
    background: 'ancient_altar',
    weather: 'clear',
    bgmMood: 'victory',
    onEnter: (state) => {
      const inv = [...state.inventory];
      if (!inv.some(i => i.id === 'aether_crystal_shard')) {
        inv.push({
          id: 'aether_crystal_shard',
          nameKey: 'item_aether_shard',
          nameFallbackEn: 'Pulsing Aether Crystal Fragment',
          nameFallbackTh: 'เศษเสี้ยวคริสตัลเอเธอร์เรืองแสง',
          descriptionKey: 'desc_aether_shard',
          descFallbackEn: 'A mythical fragment of raw primordial aether. +4 ATK, +3 DEF.',
          descFallbackTh: 'เศษเสี้ยวพลังงานดึกดำบรรพ์ เพิ่ม ATK +4, DEF +3',
          type: 'accessory',
          rarity: 'mythic',
          icon: '💎',
          atkBonus: 4,
          defBonus: 3,
          price: 500
        });
      }
      const updatedQuests = { ...state.quests };
      if (updatedQuests['main_missing_villagers']) {
        updatedQuests['main_missing_villagers'] = { ...updatedQuests['main_missing_villagers'], status: 'completed' };
      }
      return {
        inventory: inv,
        quests: updatedQuests,
        storyFlags: { ...state.storyFlags, defeatedBoss: true, chapter1Cleared: true },
        player: { ...state.player, xp: state.player.xp + 100, gold: state.player.gold + 100 }
      };
    },
    choices: [
      {
        id: 'c_take_crystal_relic',
        textEn: 'Take the splinter and go home',
        textTh: 'เก็บเศษผลึกไว้ แล้วกลับหมู่บ้าน',
        type: 'narrative',
        nextNodeId: 'chapter_1_complete'
      }
    ]
  },

  'chapter_1_complete': {
    id: 'chapter_1_complete',
    act: 1,
    chapter: 1,
    sceneNameEn: 'Heroes of Eldermoor',
    sceneNameTh: 'วีรบุรุษแห่งเอลเดอร์มัวร์',
    speakerEn: 'Elder Oakhaven',
    speakerTh: 'ผู้เฒ่าโอ๊คฮาเวน',
    speakerPortrait: '🏆',
    narrationEn: 'The entire village turns out to welcome your party! Tomas and the missing villagers embrace their families in tears of joy. Elder Oakhaven places a hand on your shoulder with deep reverence.\n\n"You have brought back our people and quelled the beast. But this crystal fragment you carry... its harmonic resonance reaches across mountain ranges. Far to the north, in the sunken spires of the Sunken Citadel, another crystal stirs. Your legend in Aetheria has only just begun."',
    narrationTh: 'ชาวบ้านทุกคนออกมารอต้อนรับปาร์ตี้ของคุณด้วยเสียงโห่ร้องยินดี! โทมัสและชาวบ้านที่รอดชีวิตเข้าสวมกอดครอบครัวด้วยน้ำตาแห่งความปีติ ผู้เฒ่าโอ๊คฮาเวนวางมือลงบนบ่าของคุณด้วยความเคารพอย่างลึกซึ้ง\n\n"พวกท่านได้นำพาผู้คนของเรากลับมาและปราบอสูรลงได้ ทว่าเศษเสี้ยวคริสตัลที่ท่านถืออยู่นี้... คลื่นพลังของมันกำลังส่งเสียงสะท้อนข้ามเทือกเขาไปไกล ลึกขึ้นไปทางเหนือ ในวิหารโบราณซันเคนซิทาเดล คริสตัลอีกชิ้นหนึ่งกำลังเริ่มตื่นขึ้น... ตำนานการเดินทางของท่านในดินแดนเอเธอร์เรีย เพิ่งจะเริ่มต้นขึ้นเท่านั้น!"',
    background: 'eldermoor_village',
    weather: 'clear',
    bgmMood: 'victory',
    choices: [
      {
        id: 'c_view_chapter_stats',
        textEn: 'View Chapter 1 Summary & Adventure Achievements',
        textTh: 'ดูสรุปผลงานและการบรรลุภารกิจในบทที่ 1',
        type: 'narrative',
        nextNodeId: 'guild_outpost_arrival'
      }
    ]
  },

  // =================== CONTINUOUS ADVENTURE ARCS & BOUNTY BOARD ===================
  'guild_outpost_arrival': {
    id: 'guild_outpost_arrival',
    act: 2,
    chapter: 1,
    sceneNameEn: 'The Adventurers Guild Outpost',
    sceneNameTh: 'ที่ทำการกิลด์นักผจญภัยเอลเดอร์มัวร์',
    speakerEn: 'Guildmaster Valdis',
    speakerTh: 'กิลด์มาสเตอร์วัลดิส (Guildmaster Valdis)',
    speakerPortrait: '🛡️',
    narrationEn: 'The Adventurers Guild read the Elder\'s notice too. They arrived two days after you had finished, unloaded their wagons anyway, and rented the old toll house.\n\n"I hate being late," says Guildmaster Valdis. "But since we are here: that crystal of yours is not the only strange thing in this valley. I have paid work on the board, if you want it. And I would like to know why one small village needs so many of its people to be brave."',
    narrationTh: 'กิลด์นักผจญภัยก็อ่านประกาศของผู้เฒ่าเหมือนกัน พวกเขามาถึงช้าไปสองวัน แต่ก็ยังขนของลงจากเกวียน แล้วเช่าโรงเก็บภาษีเก่าเป็นที่ทำการ\n\n"ข้าเกลียดการมาสาย" กิลด์มาสเตอร์วัลดิสว่า "แต่ไหนๆ ก็มาแล้ว คริสตัลของเจ้าไม่ใช่เรื่องประหลาดเรื่องเดียวในหุบเขานี้ บนกระดานมีงานพร้อมค่าจ้าง ถ้าเจ้าสนใจ แล้วข้าก็อยากรู้ด้วยว่า ทำไมหมู่บ้านเล็กๆ แห่งเดียวถึงต้องการคนกล้ามากมายขนาดนั้น"',
    background: 'eldermoor_village',
    weather: 'clear',
    bgmMood: 'peaceful',
    onEnter: s => {
      const vault = s.quests['major_broken_seal'];
      const open = afterChapter1(s);
      if (!vault || vault.status === 'completed') return open;
      return { ...open, quests: { ...s.quests, major_broken_seal: s.storyFlags.sealHome
        ? { ...vault, status: 'completed', consequenceEn: 'You let the light run home. Nobody paid you for it.', consequenceTh: 'คุณปล่อยให้แสงไหลกลับบ้าน ไม่มีใครจ่ายเงินให้คุณเรื่องนี้' }
        : { ...vault, status: 'active' } } };
    },
    choices: [
      {
        id: 'c_bounty_broken_seal',
        requiredCondition: s => !s.storyFlags.sealHome && !['guild', 'syndicate', 'village'].some(x => seen(`broken_seal_resolve_${x}`)(s)),
        textEn: 'Job: blue light is leaking from a vault under the old observatory',
        textTh: 'งาน: มีแสงสีครามรั่วออกมาจากห้องใต้หอดูดาวเก่า',
        type: 'narrative',
        nextNodeId: 'broken_seal_entrance'
      },
      {
        id: 'c_bounty_crypt',
        requiredCondition: s => !seen('dungeon_crypt_success')(s) && !seen('dungeon_crypt_fail_forward')(s),
        textEn: 'Job: something has moved inside the knights\' crypt behind the hill',
        textTh: 'งาน: มีบางอย่างขยับในสุสานอัศวินหลังเนินเขา',
        type: 'narrative',
        nextNodeId: 'dungeon_crypt_entrance'
      },
      {
        id: 'c_bounty_cult',
        requiredCondition: not(chapter2Done),
        textEn: 'Job: hooded people are buying crystal splinters on the north road',
        textTh: 'งาน: คนสวมฮู้ดกำลังกว้านซื้อเศษคริสตัลบนถนนสายเหนือ',
        type: 'combat',
        once: true,
        combatEnemyIds: ['cultist_infiltrator', 'cultist_infiltrator'],
        after: { success: { outcomeEn: 'In one of the bags is a list of names. Not targets: members. Beside each is another name, and a year. "My brother, twenty years ago." "My aunt, forty." Every one of them comes from Eldermoor, and had to leave it before they could remember.', outcomeTh: 'ในกระเป๋าใบหนึ่งมีรายชื่อ ไม่ใช่รายชื่อเหยื่อ แต่เป็นรายชื่อสมาชิก ข้างแต่ละชื่อมีอีกชื่อหนึ่งกับปี "พี่ชายข้า ยี่สิบปีก่อน" "ป้าของข้า สี่สิบปีก่อน" ทุกคนมาจากเอลเดอร์มัวร์ และต้องย้ายออกมาก่อน ถึงจะจำได้', effects: { xp: 60, gold: 90, rep: { guild: 10 }, flags: { cultNames: true } } } },
        nextNodeId: 'guild_outpost_arrival'
      },
      {
        id: 'c_guild_armory',
        textEn: '⚒️ Look at Master Aldric\'s weapons and armour',
        textTh: '⚒️ ดูอาวุธและเกราะของช่างอัลดริก',
        type: 'equipment_shop'
      },
      {
        id: 'c_back_to_village_hub',
        textEn: 'Back to the village square',
        textTh: 'กลับไปที่ลานหมู่บ้าน',
        type: 'narrative',
        nextNodeId: 'village_hub'
      }
    ]
  },

  'dungeon_crypt_entrance': {
    id: 'dungeon_crypt_entrance',
    act: 2,
    chapter: 1,
    sceneNameEn: 'The Wellkeepers\' Crypt',
    sceneNameTh: 'สุสานอัศวินผู้เฝ้าบ่อ',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🗝️',
    narrationEn: 'Twelve steps under the hill behind the village is the tomb of an order that nobody here can name. Over the door a well has been carved, and a sword standing in it.\n\nThe door is shut. A thin wire runs along the floor in front of it, and there are needle holes between the stones. Somebody did not want these knights disturbed.',
    narrationTh: 'ใต้เนินหลังหมู่บ้าน ลงบันไดไปสิบสองขั้น คือสุสานของอัศวินคณะหนึ่งที่ไม่มีใครที่นี่จำชื่อได้ เหนือประตูสลักรูปบ่อน้ำ มีดาบปักอยู่ตรงกลาง\n\nประตูปิดสนิท บนพื้นมีลวดเส้นบางขึงไว้ ตามร่องหินมีรูเข็ม ใครบางคนไม่อยากให้มีคนมารบกวนอัศวินพวกนี้',
    background: 'night_dungeon',
    weather: 'darkness',
    bgmMood: 'tension',
    choices: [
      {
        id: 'c_disarm_trap_rogue',
        textEn: '[Dexterity] Cut the wire and take the needles out',
        textTh: '[ความคล่องแคล่ว] ตัดลวดแล้วถอดเข็มออก',
        type: 'roll',
        tag: '[DEX DC 12]',
        rollRequest: {
          id: 'roll_crypt_trap',
          reasonEn: 'Disarming ancient pressure-plate poison dart trap',
          reasonTh: 'ปลดกับดักเข็มพิษกลไกสปริงโบราณ',
          abilityKey: 'dex',
          dc: 12,
          onSuccessNodeId: 'dungeon_crypt_success',
          onFailureNodeId: 'dungeon_crypt_fail_forward'
        }
      },
      {
        id: 'c_force_door_str',
        textEn: '[Strength] Put a shield in front of you and hit the door',
        textTh: '[พละกำลัง] ยกโล่บังตัวแล้วพุ่งชนประตู',
        type: 'roll',
        tag: '[STR DC 13]',
        rollRequest: {
          id: 'roll_force_portal',
          reasonEn: 'Forcing the jammed stone crypt portal with brute strength',
          reasonTh: 'ใช้กำลังกระแทกเปิดประตูดันเจี้ยน',
          abilityKey: 'str',
          dc: 13,
          onSuccessNodeId: 'dungeon_crypt_success',
          onFailureNodeId: 'dungeon_crypt_fail_forward'
        }
      },
      {
        id: 'c_retreat_to_guild',
        textEn: 'Leave the dead alone and report back',
        textTh: 'ปล่อยคนตายไว้อย่างนั้น แล้วกลับไปรายงาน',
        type: 'narrative',
        nextNodeId: 'guild_outpost_arrival'
      }
    ]
  },

  'dungeon_crypt_success': {
    id: 'dungeon_crypt_success',
    act: 2,
    chapter: 1,
    sceneNameEn: 'The Vault of Antiquity',
    sceneNameTh: 'ห้องนิรภัยโบราณสถาน',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '✨',
    narrationEn: 'Twelve stone coffins stand in a ring. Eleven are sealed. The lid of the twelfth leans against the wall, and there is nothing inside but dust.\n\nBetween them is a chest with the order\'s money in it: 75 gold, and two bottles that have aged very well.',
    narrationTh: 'โลงหินสิบสองโลงตั้งเรียงเป็นวงกลม สิบเอ็ดโลงปิดผนึก ฝาของโลงที่สิบสองพิงผนังไว้ ข้างในมีแต่ฝุ่น\n\nตรงกลางมีหีบเก็บเงินของคณะ ในนั้นมี 75G กับน้ำยาสองขวดที่เก็บไว้นานจนได้ที่',
    background: 'night_dungeon',
    weather: 'clear',
    bgmMood: 'victory',
    onEnter: (state) => {
      let inv = [...state.inventory];
      inv = addToBag(inv, GAME_ITEMS.greater_health_potion, 2);
      return {
        inventory: inv,
        player: { ...state.player, gold: state.player.gold + 75, xp: state.player.xp + 50 }
      };
    },
    choices: [
      {
        id: 'c_crypt_to_guild',
        textEn: 'Take the money and go',
        textTh: 'เก็บเงินแล้วกลับ',
        type: 'narrative',
        nextNodeId: 'guild_outpost_arrival'
      }
    ]
  },

  'dungeon_crypt_fail_forward': {
    id: 'dungeon_crypt_fail_forward',
    act: 2,
    chapter: 1,
    sceneNameEn: 'The Trap Goes Off',
    sceneNameTh: 'กับดักทำงาน',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '💥',
    narrationEn: 'Click. The needles go through your sleeve like rain, and the arm under it starts to burn. But the whole mechanism has torn loose, and the door swings open behind it.\n\nInside is a ring of stone coffins, and a chest nobody will miss.',
    narrationTh: 'แกร๊ก! เข็มพุ่งทะลุแขนเสื้อคุณเหมือนฝน แล้วแขนก็เริ่มแสบร้อน แต่กลไกทั้งชุดก็หลุดออกมาด้วย และประตูเปิดอ้า\n\nข้างในมีโลงหินตั้งเป็นวง และหีบใบหนึ่งที่คงไม่มีใครคิดถึง',
    background: 'night_dungeon',
    weather: 'darkness',
    bgmMood: 'tension',
    onEnter: (state) => ({
      player: {
        ...state.player,
        hp: Math.max(1, state.player.hp - 6),
        gold: state.player.gold + 40,
        xp: state.player.xp + 30
      }
    }),
    choices: [
      {
        id: 'c_fail_forward_collect',
        textEn: 'Take what is in the chest and get that arm seen to',
        textTh: 'หยิบของในหีบ แล้วรีบไปทำแผล',
        type: 'narrative',
        nextNodeId: 'guild_outpost_arrival'
      }
    ]
  },

  // =========================================================================
  // CHAPTER 2: THE SUNKEN CITADEL OF ASTRALIS (บทที่ 2: ปราการใต้พิภพแห่งแอสตราลิส)
  // =========================================================================
  'ch2_citadel_expedition_start': {
    id: 'ch2_citadel_expedition_start',
    act: 2,
    chapter: 2,
    sceneNameEn: 'The Light in the North',
    sceneNameTh: 'แสงทางทิศเหนือ',
    speakerEn: 'Elder Oakhaven',
    speakerTh: 'ผู้เฒ่าโอ๊คฮาเวน',
    speakerPortrait: '🧙‍♂️',
    narrationEn: 'Since the night you came home, a blue light has been burning over the mountains in the north, and the village council has stopped pretending not to see it.\n\n"The splinter in the forest was only a fingertip," says Elder Oakhaven. "The trouble is up there, in the sunken citadel of Astralis. A man called Malakor is drinking the light out of a much larger piece: the Astral Heart. The more he drinks, the hungrier..." He stops. "The more restless it gets down here. That is why the Warden lost its mind. Stop him, and bring the Heart to me."',
    narrationTh: 'ตั้งแต่คืนที่คุณกลับมา มีแสงสีครามลุกอยู่เหนือภูเขาทางเหนือ และสภาหมู่บ้านก็เลิกแกล้งทำเป็นมองไม่เห็น\n\n"เศษผลึกในป่าเป็นแค่ปลายนิ้ว" ผู้เฒ่าโอ๊คฮาเวนกล่าว "ต้นเหตุอยู่ข้างบนนั้น ในปราการจมแห่งแอสตราลิส ชายชื่อมาลาคอร์กำลังดูดแสงออกจากชิ้นที่ใหญ่กว่ามาก มันชื่อหัวใจดาราจักร ยิ่งเขาดูด มันก็ยิ่งหิว..." เขาชะงัก "ข้าหมายถึง ที่นี่ก็ยิ่งวุ่นวาย ผู้พิทักษ์ถึงได้เสียสติไป ไปหยุดเขา แล้วนำหัวใจดวงนั้นกลับมาให้ข้า"',
    background: 'elder_hall',
    weather: 'aether_sparks',
    bgmMood: 'tension',
    choices: [
      {
        id: 'c_embark_mountain_pass',
        textEn: 'Set out over the Ironpeak pass with the people you have',
        textTh: 'ออกเดินทางข้ามช่องเขาไอรอนพีคกับคนที่มี',
        type: 'narrative',
        nextNodeId: 'ch2_mountain_pass'
      },
      {
        id: 'c_back_to_hub_prep',
        textEn: 'Not yet: go and get ready first',
        textTh: 'ยังก่อน ขอไปเตรียมตัว',
        type: 'narrative',
        nextNodeId: 'village_hub'
      }
    ]
  },

  'ch2_mountain_pass': {
    id: 'ch2_mountain_pass',
    act: 2,
    chapter: 2,
    sceneNameEn: 'The Mist Peaks Ascent',
    sceneNameTh: 'เส้นทางไต่ผาหิมะยอดเขาหมอก',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🏔️',
    narrationEn: 'The path runs along the edge of the mountain, and the wind is trying to take you off it. Every flake of snow is sharp.\n\nSomething screams above the cloud. It is large, it has wings, and it has seen you.',
    narrationTh: 'ทางเดินเลียบไปตามขอบเขา และลมก็พยายามผลักคุณลงไป เกล็ดหิมะทุกเกล็ดคมเหมือนเศษแก้ว\n\nมีเสียงกรีดร้องดังมาจากเหนือเมฆ มันตัวใหญ่ มันมีปีก และมันเห็นคุณแล้ว',
    background: 'ruins_rain',
    weather: 'mist',
    bgmMood: 'tension',
    choices: [
      {
        id: 'c_scout_crevice_wis',
        textEn: '[Perception / WIS] Spot safe cavern shelter and prepare for aerial ambush',
        textTh: '[การสังเกต/WIS] มองหาโพรงถ้ำกำบังพายุและชิงจังหวะตั้งรับการจู่โจมทางอากาศ',
        type: 'roll',
        tag: '[WIS DC 12]',
        rollRequest: {
          id: 'roll_mountain_perception',
          reasonEn: 'Spotting the frost drake in blinding mountain blizzard',
          reasonTh: 'จับตำแหน่งการบินของเดรคเหมันต์ท่ามกลางพายุหิมะ',
          abilityKey: 'wis',
          dc: 12,
          onSuccessNodeId: 'ch2_scout_success',
          onFailureNodeId: 'ch2_pass_frost_drake'
        }
      },
      {
        id: 'c_direct_fight_drake',
        textEn: 'Form battle lines and face the Mist Peak Frost Drake!',
        textTh: 'จัดขบวนรบและเข้าประจัญบานกับเดรคเหมันต์ (Frost Drake)!',
        type: 'combat',
        combatEnemyId: 'frost_drake',
        nextNodeId: 'ch2_citadel_exterior'
      }
    ]
  },

  'ch2_scout_success': {
    id: 'ch2_scout_success',
    act: 2,
    chapter: 2,
    sceneNameEn: 'High Ground Ambush',
    sceneNameTh: 'ช่วงชิงชัยภูมิสูงได้เปรียบ',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🎯',
    narrationEn: 'Your keen eyes pinpoint the Frost Drake through the blinding squall! Positioning your party on an overhanging basalt shelf, your ranged attacks catch the dragon off-guard with advantage!',
    narrationTh: 'สายตาอันเฉียบคมมองทะลุม่านพายุหิมะจนเห็นเงาร่างของเดรคเหมันต์! คุณพาสมาชิกขึ้นไปประจำตำแหน่งบนชะง่อนผาหินบะซอลต์ ทำให้การโจมตีเปิดฉากได้เปรียบอย่างสมบูรณ์แบบ!',
    background: 'ruins_rain',
    weather: 'mist',
    bgmMood: 'combat',
    choices: [
      {
        id: 'c_ambush_drake_combat',
        opening: 'advantage',
        textEn: 'Unleash surprise volley on the Frost Drake (Combat Advantage)',
        textTh: 'ระดมยิงและเข้าโจมตีสายฟ้าแลบใส่ Frost Drake!',
        type: 'combat',
        combatEnemyId: 'frost_drake',
        nextNodeId: 'ch2_citadel_exterior'
      }
    ]
  },

  'ch2_pass_frost_drake': {
    id: 'ch2_pass_frost_drake',
    act: 2,
    chapter: 2,
    sceneNameEn: 'Frost Drake Ambush!',
    sceneNameTh: 'การซุ่มโจมตีของเดรคเหมันต์!',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🐲',
    narrationEn: 'The snow explodes! A massive scaled Frost Drake crashes onto the ledge with razor talons and frigid frost breath! Weapons ready!',
    narrationTh: 'หิมะระเบิดกระจายออก! เดรคเหมันต์ขนาดยักษ์พุ่งโฉบลงมากระแทกชะง่อนผา กรงเล็บคมกริบและไอเย็นแผ่ซ่านทั่วสมรภูมิ! อาวุธพร้อมเข้าต่อสู้!',
    background: 'ruins_rain',
    weather: 'mist',
    bgmMood: 'combat',
    choices: [
      {
        id: 'c_battle_drake_direct',
        opening: 'ambushed',
        textEn: 'Fight for survival against the Frost Drake! (Combat)',
        textTh: 'ต่อสู้เพื่อเอาชีวิตรอดกับ Frost Drake!',
        type: 'combat',
        combatEnemyId: 'frost_drake',
        nextNodeId: 'ch2_citadel_exterior'
      }
    ]
  },

  'ch2_citadel_exterior': {
    id: 'ch2_citadel_exterior',
    act: 2,
    chapter: 2,
    sceneNameEn: 'The Sunken Citadel of Astralis',
    sceneNameTh: 'ปราการจมแห่งแอสตราลิส',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🏛️',
    narrationEn: 'Beyond the pass there ought to be a mountain. There is a hole instead, and at the bottom of it a frozen lake, and in the middle of the lake, tilted like a sinking ship, the citadel of Astralis. It used to stand on the summit. One night four hundred years ago the summit went down.\n\nThe gate is held by three stone discs covered in stars. Fresh footprints lead up to it.',
    narrationTh: 'พ้นช่องเขาไปควรจะเป็นยอดเขา แต่กลับเป็นหลุมยักษ์ ก้นหลุมคือทะเลสาบน้ำแข็ง และกลางทะเลสาบ เอียงเหมือนเรือที่กำลังจม คือปราการแอสตราลิส มันเคยตั้งอยู่บนยอดเขา แล้วคืนหนึ่งเมื่อสี่ร้อยปีก่อน ยอดเขาก็ยุบลงทั้งยอด\n\nประตูถูกยึดไว้ด้วยแผ่นศิลาสามแผ่นที่สลักรูปดวงดาวเต็มไปหมด มีรอยเท้าใหม่ๆ เดินไปถึงหน้าประตู',
    background: 'night_dungeon',
    weather: 'aether_sparks',
    bgmMood: 'mystery',
    onEnter: (state) => ({
      unlockedLocations: [...new Set([...state.unlockedLocations, 'sunken_citadel'])]
    }),
    choices: [
      {
        id: 'c_solve_astral_puzzle_int',
        textEn: '[Arcana / INT] Decipher the celestial constellation equations on the discs',
        textTh: '[ศาสตร์ลี้ลับ/INT] ถอดรหัสสมการดวงดาวบนแผ่นศิลาจักรราศีโบราณ',
        type: 'roll',
        tag: '[INT DC 13]',
        rollRequest: {
          id: 'roll_citadel_arcana',
          reasonEn: 'Deciphering ancient planetary alignment keystone puzzle',
          reasonTh: 'ถอดรหัสกลไกหินผาจัดเรียงดวงดาวของวิหารโบราณ',
          abilityKey: 'int',
          dc: 13,
          onSuccessNodeId: 'ch2_puzzle_success',
          onFailureNodeId: 'ch2_puzzle_failed_alarm'
        }
      },
      {
        id: 'c_pry_gears_str',
        textEn: '[Athletics / STR] Jam a steel crowbar into the frozen counterweights',
        textTh: '[พละกำลัง/STR] สอดชะแลงเหล็กงัดฟันเฟืองน้ำแข็งที่ติดขัดให้หมุนเปิด',
        type: 'roll',
        tag: '[STR DC 14]',
        rollRequest: {
          id: 'roll_citadel_force',
          reasonEn: 'Forcing the frozen stone cog mechanism',
          reasonTh: 'ใช้กำลังงัดกลไกฟันเฟืองหินที่แข็งเป็นน้ำแข็ง',
          abilityKey: 'str',
          dc: 14,
          onSuccessNodeId: 'ch2_puzzle_success',
          onFailureNodeId: 'ch2_puzzle_failed_alarm'
        }
      }
    ]
  },

  'ch2_puzzle_success': {
    id: 'ch2_puzzle_success',
    act: 2,
    chapter: 2,
    sceneNameEn: 'Gates of Astralis Opened',
    sceneNameTh: 'ประตูแห่งแอสตราลิสเปิดออก',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '✨',
    narrationEn: 'CLANK! The celestial runes ignite with dazzling blue starlight. Heavy counterweights drop, and the colossal stone portals part smoothly into the masonry, granting your party stealthy entry into the Grand Colonnade!',
    narrationTh: 'แกร๊ก! อักขระดวงดาราสว่างวาบขึ้นด้วยแสงสีครามอันเจิดจ้า ลูกตุ้มถ่วงน้ำหนักโบราณเลื่อนตัวลง และประตูหินขนาดยักษ์เลื่อนเปิดออกอย่างไร้เสียง นำพาปาร์ตี้ของคุณก้าวเข้าสู่โถงเสาหินวิหารใหญ่โดยไม่มีศัตรูรู้ตัว!',
    background: 'night_dungeon',
    weather: 'clear',
    bgmMood: 'victory',
    onEnter: (state) => ({
      player: { ...state.player, xp: state.player.xp + 50 }
    }),
    choices: [
      {
        id: 'c_advance_grand_hall',
        textEn: 'Step into the Grand Colonnade with weapons ready',
        textTh: 'ก้าวเข้าสู่โถงเสาหินใหญ่ พร้อมอาวุธในมือ',
        type: 'narrative',
        nextNodeId: 'ch2_citadel_interior'
      }
    ]
  },

  'ch2_puzzle_failed_alarm': {
    id: 'ch2_puzzle_failed_alarm',
    act: 2,
    chapter: 2,
    sceneNameEn: 'Alarm Resonates (Fail Forward)',
    sceneNameTh: 'สัญญาณเตือนดังสะท้อน! (ผลกระทบต่อเนื่อง)',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '⚡',
    narrationEn: 'A screeching mechanical grinding echoes through the valley! The portal shatters open from the strain, but the violent tremor awakens the Citadel Runegolem standing sentinel inside!',
    narrationTh: 'เสียงฟันเฟืองบดขยี้กันดังก้องกังวานไปทั่วหุบผา! แรงกระแทกทำให้ประตูเปิดออกได้สำเร็จ ทว่าความสั่นสะเทือนได้ปลุก "โกเลมหินอักขระ (Runegolem)" ที่ยืนเฝ้าด้านในให้ตื่นขึ้นมาปกป้องวิหาร!',
    background: 'night_dungeon',
    weather: 'darkness',
    bgmMood: 'tension',
    choices: [
      {
        id: 'c_face_runegolem',
        textEn: 'Brace for impact against the Citadel Runegolem! (Combat)',
        textTh: 'ตั้งรับการโจมตีของโกเลมหินอักขระโบราณ! (เข้าสู่การต่อสู้)',
        type: 'combat',
        combatEnemyId: 'stone_golem',
        nextNodeId: 'ch2_cultist_encounter'
      }
    ]
  },

  'ch2_citadel_interior': {
    id: 'ch2_citadel_interior',
    act: 2,
    chapter: 2,
    sceneNameEn: 'The Submerged Colonnade',
    sceneNameTh: 'โถงเสาหินใต้วารี',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🗿',
    narrationEn: 'Towering marble pillars rise from shallow crystal-clear water reflecting starry glyphs on the vaulted ceiling. Ahead, an ancient Runegolem stands motionless until your party approaches, its runic eyes flaring to life!',
    narrationTh: 'เสาหินอ่อนขนาดยักษ์ตั้งตระหง่านอยู่เหนือน้ำใสกระจ่างที่สะท้อนแสงอักขระดวงดาวจากเพดานโค้ง เบื้องหน้า โกเลมหินโบราณที่ยืนนิ่งสงบ ค่อยๆ ลืมตาสีครามลุกโชนขึ้นเมื่อรับรู้ถึงผู้บุกรุก!',
    background: 'night_dungeon',
    weather: 'aether_sparks',
    bgmMood: 'boss',
    choices: [
      {
        id: 'c_fight_golem',
        textEn: 'Destroy the ancient Runegolem to secure the hallway! (Combat)',
        textTh: 'เข้าต่อสู้และทำลายโกเลมหินเพื่อเปิดทางสู่ห้องพิธีกรรม! (Combat)',
        type: 'combat',
        combatEnemyId: 'stone_golem',
        nextNodeId: 'ch2_cultist_encounter'
      }
    ]
  },

  'ch2_cultist_encounter': {
    id: 'ch2_cultist_encounter',
    act: 2,
    chapter: 2,
    sceneNameEn: 'The Eclipse Siphoners',
    sceneNameTh: 'สาวกลัทธิสูบกลืนเอเธอร์',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🔮',
    narrationEn: 'A dozen people in black hoods stand around a pipe as thick as a tree, chanting. Glass tubes of blue light are being emptied into it, one after another.\n\nThey are not soldiers. One is wearing a baker\'s apron under his robe. "Only a few more nights!" the leader shouts when he sees you. "Then nobody will ever be chosen again!" He draws a poisoned knife, and his hand is shaking.',
    narrationTh: 'คนสวมฮู้ดดำราวสิบคนยืนสวดล้อมท่อที่หนาเท่าต้นไม้ มีคนเทหลอดแก้วบรรจุแสงสีครามลงไปทีละหลอด\n\nพวกเขาไม่ใช่ทหาร คนหนึ่งยังใส่ผ้ากันเปื้อนคนทำขนมปังไว้ใต้เสื้อคลุม "อีกไม่กี่คืนเท่านั้น!" หัวหน้าตะโกนเมื่อเห็นคุณ "แล้วจะไม่มีใครต้องถูกเลือกอีก!" เขาชักมีดอาบพิษออกมา และมือเขากำลังสั่น',
    background: 'night_dungeon',
    weather: 'darkness',
    bgmMood: 'combat',
    choices: [
      {
        id: 'c_battle_cultists',
        textEn: 'Strike down the Eclipse Cultists! (Combat)',
        textTh: 'กำจัดสาวกลัทธิสุริยคราส! (เข้าสู่การต่อสู้)',
        type: 'combat',
        combatEnemyId: 'cultist_infiltrator',
        nextNodeId: 'ch2_ritual_chamber'
      }
    ]
  },

  'ch2_ritual_chamber': {
    id: 'ch2_ritual_chamber',
    act: 2,
    chapter: 2,
    sceneNameEn: 'The Astral Sanctum of Astralis',
    sceneNameTh: 'ห้องพิธีกรรมแห่งวิหารดาราจักร',
    speakerEn: 'Arch-Mage Malakor',
    speakerTh: 'มหาจอมเวทมาลาคอร์ (Malakor)',
    speakerPortrait: '☠️',
    narrationEn: 'The Astral Heart hangs in chains above a throne. The man on the throne has black vines growing from his arms up into the light, and his eyes are shut.\n\n"Eldermoor sent you," says Malakor. "Does he still carry that staff? How many notches are there on it now?" The whole room breathes in with him. "I am nearly large enough. One more night, and I can take its place, and nothing will ever be hungry again."\n\nHe opens his eyes. There is no white left in them. "Go home, or become part of it."',
    narrationTh: 'หัวใจดาราจักรถูกล่ามโซ่ลอยอยู่เหนือบัลลังก์ ชายบนบัลลังก์มีเถาวัลย์สีดำงอกจากแขนขึ้นไปหาแสง และเขากำลังหลับตา\n\n"เอลเดอร์มัวร์ส่งเจ้ามา" มาลาคอร์พูด "เขายังถือไม้เท้าอันนั้นอยู่ไหม ตอนนี้มีรอยบากกี่รอยแล้ว" ทั้งห้องหายใจเข้าพร้อมกับเขา "ข้าเกือบใหญ่พอแล้ว อีกคืนเดียวข้าจะเข้าไปแทนที่มันได้ แล้วจะไม่มีอะไรต้องหิวอีก"\n\nเขาลืมตา ในนั้นไม่เหลือสีขาวเลย "กลับบ้านไป หรือไม่ก็มาเป็นส่วนหนึ่งของมัน"',
    background: 'boss_arena',
    weather: 'darkness',
    bgmMood: 'boss',
    choices: [
      {
        id: 'c_fight_malakor_boss',
        textEn: 'BATTLE ARCH-MAGE MALAKOR THE VOID SEEKER (Chapter 2 Boss)',
        textTh: 'เผชิญหน้าศึกตัดสินชะตากับมหาจอมเวทมาลาคอร์ (บอสใหญ่บทที่ 2)!',
        type: 'combat',
        combatEnemyId: 'malakor_void_seeker',
        nextNodeId: 'ch2_citadel_cleansed'
      }
    ]
  },

  'ch2_citadel_cleansed': {
    id: 'ch2_citadel_cleansed',
    act: 2,
    chapter: 2,
    sceneNameEn: 'Purification of Astralis',
    sceneNameTh: 'การชำระล้างแห่งแอสตราลิส (ชัยชนะบทที่ 2)',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '💎',
    narrationEn: 'Everything that Malakor drank in thirty years leaves him in one breath, and there is not enough of him left to stand up. The vines turn to ash. The chains let go.\n\nThe Astral Heart comes down into your hands. It is warm. It is beating. And far away to the south, something has just felt it move.',
    narrationTh: 'ทุกอย่างที่มาลาคอร์ดูดไว้ตลอดสามสิบปีไหลออกจากตัวเขาในลมหายใจเดียว และตัวเขาเองก็เหลือไม่พอจะยืนอยู่ได้ เถาวัลย์กลายเป็นเถ้า โซ่ทุกเส้นคลายออก\n\nหัวใจดาราจักรลอยลงมาในมือคุณ มันอุ่น มันกำลังเต้น และไกลออกไปทางใต้ มีบางสิ่งเพิ่งรู้สึกว่ามันขยับ',
    background: 'ancient_altar',
    weather: 'clear',
    bgmMood: 'victory',
    onEnter: (state) => ({
      player: {
        ...state.player,
        xp: state.player.xp + 250,
        gold: state.player.gold + 250,
        atk: state.player.atk + 4,
        def: state.player.def + 3,
        level: state.player.level + 1
      },
      guildRank: 'silver',
      storyFlags: { ...state.storyFlags, chapter2Cleared: true, astralHeartAcquired: true }
    }),
    choices: [
      {
        id: 'c_triumph_return_village',
        textEn: 'Return to Eldermoor as Celebrated Protectors of the Realm',
        textTh: 'นำพาสหายเดินทางกลับสู่เอลเดอร์มัวร์ในฐานะผู้พิทักษ์แห่งอาณาจักร',
        type: 'narrative',
        nextNodeId: 'village_hub'
      }
    ]
  },

  // =========================================================================
  // INFINITE EXPEDITION / REPEATABLE DUNGEON DELVER (เล่นได้ไม่รู้จบ 30+ นาที)
  // =========================================================================



  // =================== EXPEDITION: CAVERN OF ACID SLIMES & SUNKEN LICH CRYPT ===================
  'toxic_cavern_entrance': {
    id: 'toxic_cavern_entrance',
    act: 1,
    chapter: 3,
    sceneNameEn: 'The Old Mine',
    sceneNameTh: 'เหมืองเก่า',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🧪',
    narrationEn: 'The old mine was closed two hundred years ago, when the rock began to sweat acid. Green slime drips from the roof, and the stone hisses where it lands. Somewhere below, bones are walking.\n\nA man who wants visitors does not build here. Mal\'Zul chose this place because nobody would ever come in by accident.',
    narrationTh: 'เหมืองเก่าปิดไปเมื่อสองร้อยปีก่อน ตอนที่หินเริ่มมีกรดซึมออกมา เมือกสีเขียวหยดจากเพดาน ตกตรงไหนหินก็ดังฟู่ ลึกลงไปข้างล่าง มีเสียงกระดูกเดิน\n\nคนที่อยากมีแขกไม่มาอยู่ที่แบบนี้ มัลซูลเลือกที่นี่เพราะไม่มีทางที่ใครจะหลงเข้ามาโดยบังเอิญ',
    background: 'night_dungeon',
    weather: 'mist',
    bgmMood: 'tension',
    choices: [
      {
        id: 'c_cavern_roll_perception',
        textEn: '[Wisdom] Look for the safe stones, and listen',
        textTh: '[ปัญญาญาณ] หาหินที่เหยียบได้ แล้วเงี่ยหูฟัง',
        type: 'roll',
        rollRequest: {
          id: 'roll_cavern_perception',
          abilityKey: 'wis',
          dc: 12,
          reasonEn: 'Perception Check (DC 12): Discern enemy ambushes amid the dripping acid',
          reasonTh: 'การทดสอบสัมผัสหยั่งรู้ (DC 12): สังเกตการซุ่มโจมตีของอสูรท่ามกลางหยดกรด',
          onSuccessNodeId: 'toxic_cavern_ambush_advantage',
          onFailureNodeId: 'toxic_cavern_ambush_surprise'
        }
      },
      {
        id: 'c_cavern_charge_in',
        textEn: 'Shields up, and straight in',
        textTh: 'ตั้งโล่แล้วบุกเข้าไปตรงๆ',
        type: 'combat',
        combatEnemyIds: ['cavern_slime', 'cavern_slime', 'bone_archer'],
        nextNodeId: 'toxic_cavern_depths'
      },
      {
        id: 'c_cavern_retreat_hub',
        textEn: 'Go back to the village and prepare',
        textTh: 'กลับไปเตรียมตัวที่หมู่บ้านก่อน',
        type: 'narrative',
        nextNodeId: 'village_hub'
      }
    ]
  },

  'toxic_cavern_ambush_advantage': {
    id: 'toxic_cavern_ambush_advantage',
    act: 1,
    chapter: 3,
    sceneNameEn: 'Tactical Ambush Opportunity',
    sceneNameTh: 'ชิงความได้เปรียบทางยุทธวิธี',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🎯',
    narrationEn: 'Your keen eyes spot two amorphous acidic slimes clinging upside down to the cavern ceiling, ready to drop! Meanwhile, an skeletal archer with glowing green arrows is notching its recurve bow behind a boulder.\n\nThanks to your vigilance, your party strikes before the monsters realize they have been spotted!',
    narrationTh: 'สายตาเฉียบคมของคุณมองเห็นสไลม์กรดสองตัวเกาะห้อยหัวอยู่บนเพดานถ้ำ เตรียมทิ้งตัวลงใส่เหยื่อ! ในขณะเดียวกัน พลธนูกระดูกตาเรืองแสงสีเขียวพิษกำลังเหนี่ยวสายธนูอยู่หลังก้อนหิน\n\nด้วยความระมัดระวังของคุณ ปาร์ตี้จึงสามารถเปิดฉากจู่โจมก่อนที่พวกมันจะทันรู้ตัว!',
    background: 'night_dungeon',
    weather: 'mist',
    bgmMood: 'combat',
    choices: [
      {
        id: 'c_cavern_strike_with_advantage',
        opening: 'advantage',
        textEn: '⚔️ Strike the Slime Pack & Bone Archer with surprise initiative!',
        textTh: '⚔️ โจมตีฝูงสไลม์กรดและพลธนูกระดูกด้วยความได้เปรียบในการเปิดฉาก!',
        type: 'combat',
        combatEnemyIds: ['cavern_slime', 'cavern_slime', 'bone_archer'],
        nextNodeId: 'toxic_cavern_depths'
      }
    ]
  },

  'toxic_cavern_ambush_surprise': {
    id: 'toxic_cavern_ambush_surprise',
    act: 1,
    chapter: 3,
    sceneNameEn: 'Sudden Acid Rain',
    sceneNameTh: 'หยดกรดลอบจู่โจมกะทันหัน',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '⚠️',
    narrationEn: 'SPLASH! A glob of burning acid drops from the roof, scorching your vanguard! Two acidic slimes drop from the stalactites with a wet thump, while whistling bone arrows fly from the darkness!',
    narrationTh: 'ซู่! หยดกรดร้อนจัดตกลงมาจากเพดานถ้ำ เผาไหม้ชุดเกราะของแนวหน้า! สไลม์กรดสองตัวร่วงลงมาขวางทาง พร้อมกับลูกธนูกระดูกที่พุ่งแหวกลมมาจากความมืด!',
    background: 'night_dungeon',
    weather: 'mist',
    bgmMood: 'combat',
    choices: [
      {
        id: 'c_cavern_defend_surprise',
        opening: 'ambushed',
        textEn: '⚔️ Stand ground and battle the acidic mob!',
        textTh: '⚔️ ตั้งรับและเปิดศึกกับฝูงมอนสเตอร์สไลม์และพลธนูกระดูก!',
        type: 'combat',
        combatEnemyIds: ['cavern_slime', 'cavern_slime', 'bone_archer'],
        nextNodeId: 'toxic_cavern_depths'
      }
    ]
  },

  'toxic_cavern_depths': {
    id: 'toxic_cavern_depths',
    act: 1,
    chapter: 3,
    sceneNameEn: 'Subterranean Chasm of the Troll',
    sceneNameTh: 'หุบเหวใต้พิภพแห่งโทรลล์',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🪨',
    narrationEn: 'The slime runs off down the cracks. In an old mine cart you find 60 gold, a bottle of dwarven stout, and nobody to ask about them.\n\nFurther in, the tunnel opens over a drop so deep that it has its own weather. A bridge made of one enormous ribcage goes across. A harpy is sitting on the railing. A cave troll is sitting on the bridge. Until you arrived, they were ignoring each other.',
    narrationTh: 'เมือกไหลหายลงไปในรอยแตก ในรถเหมืองเก่ามีเงิน 60G เบียร์ดำคนแคระหนึ่งขวด และไม่มีใครให้ถามว่าเป็นของใคร\n\nลึกเข้าไป อุโมงค์เปิดออกเหนือเหวที่ลึกจนมีเมฆของตัวเอง สะพานที่ทำจากซี่โครงยักษ์ทอดข้ามไป มีฮาร์ปีเกาะอยู่บนราวสะพาน และมีโทรลล์ถ้ำนั่งอยู่กลางสะพาน ก่อนคุณจะมา พวกมันต่างฝ่ายต่างทำเป็นไม่เห็นกัน',
    background: 'night_dungeon',
    weather: 'darkness',
    bgmMood: 'tension',
    onEnter: (state) => {
      let inv = [...state.inventory];
      inv = addToBag(inv, GAME_ITEMS.dwarven_stout_ale, 1);
      return {
        player: { ...state.player, gold: state.player.gold + 60, xp: state.player.xp + 50 },
        inventory: inv
      };
    },
    choices: [
      {
        id: 'c_troll_chasm_battle',
        textEn: '⚔️ [Engage Multi-Monster Mob] Confront the Cave Troll & Screech Harpy duo!',
        textTh: '⚔️ [ประจัญบานมอนสเตอร์คู่] ปะทะโทรลล์ถ้ำและฮาร์ปีกรีดร้องพร้อมกัน!',
        type: 'combat',
        combatEnemyIds: ['cave_troll', 'screech_harpy'],
        nextNodeId: 'lich_crypt_gates'
      }
    ]
  },

  'lich_crypt_gates': {
    id: 'lich_crypt_gates',
    act: 1,
    chapter: 3,
    sceneNameEn: 'The Sunken Crypt of Mal\'Zul',
    sceneNameTh: 'ประตูปราการสุสานโบราณมัลซูล',
    speakerEn: 'Mal\'Zul the Lich',
    speakerTh: 'มัลซูล ลิชคิง (Mal\'Zul the Ancient Lich)',
    speakerPortrait: '💀',
    narrationEn: 'The hulking troll crashes down into the bottomless abyss, and the pierced harpy falls silent. Your party crosses the bone bridge, arriving before monumental obsidian doors carved with necromantic runes.\n\nWith a bone-chilling grinding sound, the black doors slide open on their own. Hovering in the icy air of the vaulted crypt is an ancient skeletal arch-lich draped in tattered velvet and crowned with cold iron. At his side curls a six-eyed stone Basilisk, its gaze glowing with petrifying emerald malice!\n\n"Fools of flesh," whispers Mal\'Zul, his voice reverberating like frozen gravel. "You survived my vermin only to offer your souls to the eternal frost!"',
    narrationTh: 'ร่างยักษ์ของโทรลล์ถ้ำร่วงหล่นลงสู่ก้นเหวลึก และเสียงกรีดร้องของฮาร์ปีก็สงบลง ปาร์ตี้ของคุณก้าวข้ามสะพานกระดูกมาถึงประตูหินออบซิเดียนขนาดยักษ์ที่สลักอักขระมนต์ดำโบราณ\n\nด้วยเสียงครืนสนั่น ประตูสีดำค่อยๆ เลื่อนเปิดออกเอง ลอยอยู่กลางอากาศหนาวเหน็บภายในสุสานคือ อาร์คลิชโครงกระดูกโบราณสวมมงกุฎเหล็กเย็นเยียบและผ้าคลุมกำมะหยี่ขาดวิ่น ด้านข้างมี บาซิลิสก์หินหกตา (Petrifying Basilisk) หมอบคอยท่า แววตาสีเขียวมรกตแผ่รังสีแห่งการกลายเป็นหิน!\n\n"พวกสิ่งมีชีวิตเนื้อหนังอันโง่เขลา..." เสียงกระซิบของมัลซูลก้องสะท้อนราวกับก้อนน้ำแข็งเสียดสีกัน "พวกเจ้ารอดจากสัตว์เลี้ยงของข้ามาได้ ก็เพื่อจะมามอบดวงวิญญาณให้กลายเป็นเหมันต์นิรันดร์!"',
    background: 'night_dungeon',
    weather: 'aether_sparks',
    bgmMood: 'boss',
    choices: [
      {
        id: 'c_battle_lich_king_trio',
        textEn: '⚔️ [Epic Boss Battle] Challenge Mal\'Zul the Lich, his Basilisk, and Bone Archer guard!',
        textTh: '⚔️ [ศึกบอสใหญ่ 3 ศัตรู] ท้าประลอง มัลซูล ลิชคิง, บาซิลิสก์หกตา และพลธนูกระดูก!',
        type: 'combat',
        combatEnemyIds: ['ancient_lich', 'poisonous_basilisk', 'bone_archer'],
        nextNodeId: 'lich_crypt_victory'
      }
    ]
  },

  'lich_crypt_victory': {
    id: 'lich_crypt_victory',
    act: 1,
    chapter: 3,
    sceneNameEn: 'Triumph over the Undead Arch-Lich',
    sceneNameTh: 'ชัยชนะเหนือกองทัพอมตะแห่งลิชคิง',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '👑',
    narrationEn: 'With a blinding cascade of shattered ice and dying necromantic light, Mal\'Zul lets out an unearthly wail as his iron phylactery implodes into dust! The petrifying gaze of the Basilisk fades into harmless stone, and the crypt falls into sacred, peaceful silence.\n\nIn the treasure vault behind the throne, your party unearths a royal chest overflowing with 180 Gold, rare Aether Crystal Shards, and finest vintage Moonlit Elven Wine and Roasted Boar meats! Your party\'s deeds have eradicated the blight threatening Eldermoor!',
    narrationTh: 'ด้วยแสงแห่งมนตราที่ระเบิดออกเป็นเกล็ดน้ำแข็งนับล้าน มัลซูลกรีดร้องเสียงโหยหวนเมื่อศิลาเก็บวิญญาณเหล็กของมันแตกสลายกลายเป็นเถ้าถ่าน! ดวงตากลายเป็นหินของบาซิลิสก์ดับวูบลง และสุสานโบราณกลับคืนสู่ความสงบสุข\n\nในห้องสมบัติหลังบัลลังก์ ปาร์ตี้ของคุณพบหีบสมบัติราชวงศ์ที่อัดแน่นไปด้วยเหรียญทอง 180G, เศษผลึกคริสตัลเอเธอร์บริสุทธิ์, ไวน์เอลฟ์อาบแสงจันทร์ (Moonlit Elven Wine) และเนื้อหมูป่าย่างชั้นเลิศ! วีรกรรมของปาร์ตี้คุณได้ขจัดภัยคุกคามอันดำมืดและสร้างตำนานบทใหม่ให้แก่เอลเดอร์มัวร์!',
    background: 'crystal_grove',
    weather: 'clear',
    bgmMood: 'victory',
    onEnter: (state) => {
      let inv = [...state.inventory];
      inv = addToBag(inv, GAME_ITEMS.moonlit_elven_wine, 2);
      inv = addToBag(inv, GAME_ITEMS.roasted_boar_platter, 1);
      return {
        player: {
          ...state.player,
          gold: state.player.gold + 180,
          xp: state.player.xp + 150,
          hp: state.player.maxHp,
          mp: state.player.maxMp
        },
        party: state.party.map(c => ({
          ...c,
          hp: c.maxHp,
          mp: c.maxMp,
          relationship: Math.min(100, (c.relationship || 50) + 20)
        })),
        inventory: inv
      };
    },
    choices: [
      {
        id: 'c_lich_return_tavern_celebrate',
        textEn: '🍺 Return to the Hearthfire Inn for a lavish celebration feast and drinks!',
        textTh: '🍺 เดินทางกลับสู่โรงเตี๊ยมไฟอุ่นเพื่อจัดงานเลี้ยงฉลองชัยชนะ สั่งเหล้าและอาหารเลี้ยงปาร์ตี้!',
        type: 'tavern_menu'
      },
      {
        id: 'c_lich_return_village_hub',
        textEn: 'Return to Eldermoor Village Square as renowned champions',
        textTh: 'กลับสู่ลานกลางหมู่บ้านเอลเดอร์มัวร์ในฐานะวีรบุรุษผู้พิชิต',
        type: 'narrative',
        nextNodeId: 'village_hub'
      }
    ]
  },

  // =================== MAJOR QUEST: THE BROKEN AETHER SEAL ===================
  'broken_seal_entrance': {
    id: 'broken_seal_entrance',
    act: 2,
    chapter: 1,
    sceneNameEn: 'The Leaking Vault',
    sceneNameTh: 'ห้องใต้หอดูดาว',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🗝️',
    narrationEn: 'Under the ruined observatory a steel door is humming. There is a crack down the middle, and blue light leaks through it and creeps along the floor like water, always to the south.\n\nThe people of Astralis built this to tap something that runs through the rock. The door has three dwarven locks, a line of script, rusty hinges, and four hundred years of black slime.',
    narrationTh: 'ใต้ซากหอดูดาวเก่า ประตูเหล็กบานหนึ่งกำลังครางหึ่งๆ ตรงกลางมีรอยแตก แสงสีครามรั่วออกมาแล้วไหลไปตามพื้นเหมือนน้ำ มันไหลลงใต้เสมอ\n\nชาวแอสตราลิสสร้างที่นี่ไว้เจาะเอาบางสิ่งที่ไหลอยู่ในเนื้อหิน ประตูมีกลอนคนแคระสามชั้น อักขระหนึ่งแถว บานพับขึ้นสนิม และเมือกดำที่จับมาสี่ร้อยปี',
    background: 'night_dungeon',
    weather: 'aether_sparks',
    bgmMood: 'tension',
    choices: [
      {
        id: 'c_seal_wiz', type: 'roll', tag: '[INT DC 12]',
        textEn: '[Intelligence] Read the script and say it back', textTh: '[สติปัญญา] อ่านอักขระแล้วเอ่ยตาม',
        rollRequest: { id: 'roll_c_seal_wiz', reasonEn: 'Read the script and say it back', reasonTh: 'อ่านอักขระแล้วเอ่ยตาม', abilityKey: 'int', dc: 12, onSuccessNodeId: 'broken_seal_chamber_core', onFailureNodeId: 'broken_seal_chamber_core' },
        after: {
          success: { outcomeEn: 'It is not a spell. It is a request, and a polite one: "Please let us in." The door does.', outcomeTh: 'มันไม่ใช่คาถา มันคือคำขอที่สุภาพมาก "ได้โปรดให้พวกเราเข้าไป" แล้วประตูก็ยอม', effects: { xp: 40, mp: 5 } },
          failure: { outcomeEn: 'You get one vowel wrong. The door throws you across the room, and then falls open out of embarrassment.', outcomeTh: 'คุณออกเสียงผิดไปหนึ่งสระ ประตูดีดคุณกระเด็นไปอีกฟากห้อง แล้วก็เปิดอ้าออกเหมือนรู้สึกผิด', effects: { hp: -8, mp: -6 } }
        }
      },
      {
        id: 'c_seal_rog', type: 'roll', tag: '[DEX DC 13]',
        textEn: '[Dexterity] Pick the three locks', textTh: '[ความคล่องแคล่ว] สะเดาะกลอนทั้งสามชั้น',
        rollRequest: { id: 'roll_c_seal_rog', reasonEn: 'Pick the three locks', reasonTh: 'สะเดาะกลอนทั้งสามชั้น', abilityKey: 'dex', dc: 13, onSuccessNodeId: 'broken_seal_chamber_core', onFailureNodeId: 'broken_seal_chamber_core' },
        after: {
          success: { outcomeEn: 'Click. Click. A very long wait. Click. Behind the third lock somebody left a dwarven coin for whoever got this far.', outcomeTh: 'คลิก คลิก แล้วก็รอนานมาก คลิก หลังกลอนชั้นที่สาม มีคนทิ้งเหรียญคนแคระไว้ให้คนที่มาถึงตรงนี้ได้', effects: { gold: 60, relation: { mira: 6 } } },
          failure: { outcomeEn: 'The pick snaps. You open the rest of the way with a crowbar and no dignity.', outcomeTh: 'เหล็กสะเดาะหักคากลอน คุณเปิดส่วนที่เหลือด้วยชะแลงและไร้ศักดิ์ศรี', effects: { gold: -15 } }
        }
      },
      {
        id: 'c_seal_cle', type: 'roll', tag: '[WIS DC 11]',
        textEn: '[Wisdom] Pray the black slime off the hinges', textTh: '[ปัญญาญาณ] สวดภาวนาไล่เมือกดำออกจากบานพับ',
        rollRequest: { id: 'roll_c_seal_cle', reasonEn: 'Pray the black slime off the hinges', reasonTh: 'สวดภาวนาไล่เมือกดำออกจากบานพับ', abilityKey: 'wis', dc: 11, onSuccessNodeId: 'broken_seal_chamber_core', onFailureNodeId: 'broken_seal_chamber_core' },
        after: {
          success: { outcomeEn: 'It lets go with a sigh. Underneath, somebody has scratched: "forgive us".', outcomeTh: 'มันยอมปล่อยพร้อมเสียงถอนหายใจ ข้างใต้มีรอยขีดไว้ว่า "ยกโทษให้พวกเราด้วย"', effects: { corruption: -5, relation: { boran: 6 } } },
          failure: { outcomeEn: 'The slime does not like being prayed at. It says so, all over your hands.', outcomeTh: 'เมือกไม่ชอบให้ใครสวดใส่ และมันแสดงออกทั่วมือทั้งสองข้างของคุณ', effects: { hp: -6, corruption: 2 } }
        }
      },
      {
        id: 'c_seal_fig', type: 'roll', tag: '[STR DC 13]',
        textEn: '[Strength] Hit the hinges until there are no hinges', textTh: '[พละกำลัง] ทุบบานพับจนไม่เหลือบานพับ',
        rollRequest: { id: 'roll_c_seal_fig', reasonEn: 'Hit the hinges until there are no hinges', reasonTh: 'ทุบบานพับจนไม่เหลือบานพับ', abilityKey: 'str', dc: 13, onSuccessNodeId: 'broken_seal_chamber_core', onFailureNodeId: 'broken_seal_chamber_core' },
        after: {
          success: { outcomeEn: 'The door comes down flat, with a noise they hear in the village.', outcomeTh: 'ประตูล้มลงทั้งบาน เสียงดังไปถึงหมู่บ้าน', effects: { xp: 50, relation: { grok: 6, aria: 3 } } },
          failure: { outcomeEn: 'The hinges give way at last. So does something in your shoulder.', outcomeTh: 'ในที่สุดบานพับก็ยอม แล้วไหล่คุณก็ยอมตามไปด้วย', effects: { hp: -7, xp: 20 } }
        }
      },
      {
        id: 'c_seal_syndicate', type: 'narrative', nextNodeId: 'broken_seal_chamber_core',
        textEn: 'Use the drain that the Syndicate has been using for years', textTh: 'มุดท่อระบายน้ำที่สมาคมเงามืดใช้มาหลายปีแล้ว',
        outcomeEn: 'The drain is swept clean and has a lamp in it. Somebody has been carrying glass tubes out of here by the crate.', outcomeTh: 'ในท่อสะอาดเอี่ยมและมีตะเกียงแขวนไว้ให้ มีคนขนหลอดแก้วออกไปจากที่นี่เป็นลังๆ',
        effects: { xp: 25, rep: { outlaws: 5 } },
        requiredCondition: s => (s.reputation.outlaws || 0) >= 10
      }
    ]
  },











  'broken_seal_chamber_core': {
    id: 'broken_seal_chamber_core',
    act: 2,
    chapter: 1,
    sceneNameEn: 'The Vein of Light',
    sceneNameTh: 'เส้นเลือดแห่งแสง',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🔮',
    narrationEn: 'Three rings of crystal turn around a bright thread that comes up out of the floor and goes down into it again. It is not a machine. It is a vein. Something very large and a long way off is bleeding light through it.\n\nOne of the rings has cracked. You can feel the pull from here: always south, and always down.',
    narrationTh: 'วงแหวนผลึกสามวงหมุนรอบเส้นแสงเส้นหนึ่ง มันโผล่ขึ้นมาจากพื้นแล้วมุดกลับลงไป นี่ไม่ใช่เครื่องจักร มันคือเส้นเลือด บางสิ่งที่ใหญ่มากและอยู่ไกลออกไปกำลังเสียเลือดเป็นแสงอยู่ตรงนี้\n\nวงแหวนวงหนึ่งแตกแล้ว คุณรู้สึกได้ถึงแรงดึง ลงใต้เสมอ และลึกลงไปเสมอ',
    background: 'crystal_grove',
    weather: 'aether_sparks',
    bgmMood: 'tension',
    choices: [
      {
        id: 'c_seal_decision_guild',
        textEn: 'Mend the ring, and let the Guild stand guard over it',
        textTh: 'ซ่อมวงแหวน แล้วให้กิลด์มาเฝ้า',
        type: 'narrative',
        nextNodeId: 'broken_seal_resolve_guild'
      },
      {
        id: 'c_seal_decision_syndicate',
        textEn: 'Let the Syndicate put a tap on it, for a price',
        textTh: 'ให้สมาคมเงามืดต่อก๊อก แลกกับเงินก้อนใหญ่',
        type: 'narrative',
        nextNodeId: 'broken_seal_resolve_syndicate'
      },
      {
        id: 'c_seal_decision_village',
        textEn: 'Lead the light into the village',
        textTh: 'ต่อแสงเข้าไปใช้ในหมู่บ้าน',
        type: 'narrative',
        nextNodeId: 'broken_seal_resolve_village'
      }
    ]
  },

  'broken_seal_resolve_guild': {
    id: 'broken_seal_resolve_guild',
    act: 2,
    chapter: 1,
    sceneNameEn: 'A Bandage',
    sceneNameTh: 'ผ้าพันแผล',
    speakerEn: 'Guildmaster Valdis',
    speakerTh: 'กิลด์มาสเตอร์วัลดิส',
    speakerPortrait: '🛡️',
    narrationEn: 'Valdis\'s engineers put iron around the crack, and two bored knights in front of the iron. The leak becomes a drip.\n\n"I do not know what we are bandaging," she says, and pays you. "But things that bleed usually belong to somebody."',
    narrationTh: 'วิศวกรของวัลดิสเอาเหล็กมารัดรอยแตก แล้วเอาอัศวินหน้าเบื่อสองคนมายืนหน้าเหล็กอีกที แสงที่รั่วเหลือแค่หยดๆ\n\n"ข้าไม่รู้หรอกว่าเรากำลังพันแผลให้อะไร" เธอว่าขณะจ่ายเงินให้คุณ "แต่สิ่งที่มีเลือดออก มักจะเป็นของใครสักคน"',
    background: 'eldermoor_village',
    weather: 'clear',
    bgmMood: 'victory',
    onEnter: (state) => {
      const updatedQuests = { ...state.quests };
      if (updatedQuests['major_broken_seal']) {
        updatedQuests['major_broken_seal'] = {
          ...updatedQuests['major_broken_seal'],
          status: 'completed',
          currentStage: 3,
          chosenBranch: 'Adventurers Guild Custody',
          outcome: 'triumph',
          consequenceEn: 'Two bored knights are guarding a bandage.',
          consequenceTh: 'อัศวินหน้าเบื่อสองคนกำลังเฝ้าผ้าพันแผล'
        };
      }
      return {
        storyFlags: { ...state.storyFlags, sealGuild: true },
        quests: updatedQuests,
        reputation: {
          ...state.reputation,
          guild: (state.reputation.guild || 0) + 30,
          outlaws: (state.reputation.outlaws || 0) - 15
        },
        player: { ...state.player, gold: state.player.gold + 150, xp: state.player.xp + 220 }
      };
    },
    choices: [
      {
        id: 'c_seal_guild_back_hub',
        textEn: 'Back to the toll house',
        textTh: 'กลับไปที่ทำการกิลด์',
        type: 'narrative',
        nextNodeId: 'guild_outpost_arrival'
      }
    ]
  },

  'broken_seal_resolve_syndicate': {
    id: 'broken_seal_resolve_syndicate',
    act: 2,
    chapter: 1,
    sceneNameEn: 'The Tap',
    sceneNameTh: 'ก๊อก',
    speakerEn: 'The Whispering Baron',
    speakerTh: 'บารอนผู้กระซิบ',
    speakerPortrait: '🗡️',
    narrationEn: 'By midnight there is a brass tap on the crack and a queue of men with crates. "A thing of beauty," whispers the Baron, watching the tubes fill. "There is always a gentleman somewhere who will take every drop."\n\nYour share is very large. The light coming out is a little paler than it was this morning.',
    narrationTh: 'พอเที่ยงคืนก็มีก๊อกทองเหลืองติดอยู่ตรงรอยแตก และมีคนหิ้วลังมาต่อแถว "งดงามจริงๆ" บารอนกระซิบขณะมองหลอดแก้วเต็มทีละหลอด "มีสุภาพบุรุษสักคนรับซื้อทุกหยดเสมอ"\n\nส่วนแบ่งของคุณก้อนใหญ่มาก แสงที่ไหลออกมาซีดกว่าเมื่อเช้าเล็กน้อย',
    background: 'tavern_warm',
    weather: 'clear',
    bgmMood: 'mystery',
    onEnter: (state) => {
      const updatedQuests = { ...state.quests };
      if (updatedQuests['major_broken_seal']) {
        updatedQuests['major_broken_seal'] = {
          ...updatedQuests['major_broken_seal'],
          status: 'completed',
          currentStage: 3,
          chosenBranch: 'Black Hollow Syndicate Siphon',
          outcome: 'compromised',
          consequenceEn: 'There is a tap on the wound now, and a queue.',
          consequenceTh: 'ตอนนี้มีก๊อกติดอยู่บนแผล และมีคนมาต่อแถว'
        };
      }
      return {
        storyFlags: { ...state.storyFlags, sealSyndicate: true },
        quests: updatedQuests,
        reputation: {
          ...state.reputation,
          outlaws: (state.reputation.outlaws || 0) + 35,
          guild: (state.reputation.guild || 0) - 20
        },
        player: { ...state.player, gold: state.player.gold + 250, xp: state.player.xp + 240 }
      };
    },
    choices: [
      {
        id: 'c_seal_syndicate_back_hub',
        textEn: 'Take your share home',
        textTh: 'รับส่วนแบ่งแล้วกลับหมู่บ้าน',
        type: 'narrative',
        nextNodeId: 'village_hub'
      }
    ]
  },

  'broken_seal_resolve_village': {
    id: 'broken_seal_resolve_village',
    act: 2,
    chapter: 1,
    sceneNameEn: 'The Blue Fountain',
    sceneNameTh: 'น้ำพุสีคราม',
    speakerEn: 'Elder Oakhaven',
    speakerTh: 'ผู้เฒ่าโอ๊คฮาเวน',
    speakerPortrait: '🌿',
    narrationEn: 'They build a small fountain for it on the street behind the chapel. It gives light all night, and it is warm, and the beans beside it come up in a week. Children sit around it to do their sums.\n\nElder Oakhaven stands and looks at the fountain for a long time. "You mean well," he says at last. He does not drink from it.',
    narrationTh: 'พวกเขาสร้างน้ำพุเล็กๆ ให้มันบนถนนหลังโบสถ์ มันส่องสว่างทั้งคืน มันอุ่น และถั่วที่ปลูกข้างๆ งอกภายในสัปดาห์เดียว เด็กๆ มานั่งทำการบ้านล้อมมัน\n\nผู้เฒ่าโอ๊คฮาเวนยืนมองน้ำพุอยู่นาน "ท่านหวังดี" ในที่สุดเขาก็พูด แต่เขาไม่ดื่มน้ำจากมัน',
    background: 'eldermoor_village',
    weather: 'clear',
    bgmMood: 'victory',
    onEnter: (state) => {
      const updatedQuests = { ...state.quests };
      if (updatedQuests['major_broken_seal']) {
        updatedQuests['major_broken_seal'] = {
          ...updatedQuests['major_broken_seal'],
          status: 'completed',
          currentStage: 3,
          chosenBranch: 'Dedicated to Eldermoor Commons',
          outcome: 'triumph',
          consequenceEn: 'The village has a fountain that glows. The Elder does not drink from it.',
          consequenceTh: 'หมู่บ้านมีน้ำพุที่เรืองแสงได้ ผู้เฒ่าไม่ดื่มน้ำจากมัน'
        };
      }
      return {
        storyFlags: { ...state.storyFlags, sealVillage: true },
        quests: updatedQuests,
        reputation: {
          ...state.reputation,
          village: (state.reputation.village || 0) + 35
        },
        player: { ...state.player, gold: state.player.gold + 100, xp: state.player.xp + 260 }
      };
    },
    choices: [
      {
        id: 'c_seal_village_back_hub',
        textEn: 'Sit by the fountain for a while',
        textTh: 'นั่งเล่นข้างน้ำพุสักพัก',
        type: 'narrative',
        nextNodeId: 'village_hub'
      }
    ]
  }
};


/** The whole story: base scenes, plus the results, routes and callbacks layered on top. */
export const STORY_GRAPH: Record<string, StoryNode> = Object.fromEntries(
  [...Object.values(BASE_SCENES), ...ORIGIN_SCENES, ...NEW_SCENES, ...CHAPTER_SCENES, ...FINALE_SCENES, ...PAST_SCENES, ...MEET_SCENES, ...AGAIN_SCENES, ...QUEST_SCENES].map(node => {
    const base = node.choices.filter(c => !REPLACED_CHOICES.has(c.id)).map(c => ({ ...c, ...CHOICE_RESULTS[c.id] }));
    const extra = [...(EXTRA_CHOICES[node.id] || []), ...(CHAPTER_CHOICES[node.id] || []), ...(ORIGIN_CHOICES[node.id] || []), ...(PAST_CHOICES[node.id] || [])];
    // In the hub the main story goes first; elsewhere new options follow the original ones.
    const choices = node.id === 'village_hub' ? [...extra, ...base] : [...base, ...extra];
    const scene = { ...node, ...SCENE_CHANGES[node.id], choices };
    return [node.id, ORIGIN_ECHOES[node.id] ? { ...scene, echoes: [...ORIGIN_ECHOES[node.id], ...(scene.echoes || [])] } : scene];
  })
);
