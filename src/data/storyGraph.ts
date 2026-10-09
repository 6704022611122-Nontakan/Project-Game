/**
 * Chronicles of Aetheria - Chapter 1 Story Graph (Expanded Party & Companions)
 * Branching narrative with companion recruitment, moral decisions, and racial checks
 */

import { StoryNode } from '../types/game';

export const STORY_GRAPH: Record<string, StoryNode> = {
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
    narrationEn: 'Dusk falls over the rugged highlands. Cold rain patters against your travel cloak as you stand before a moss-covered milestone reading "Eldermoor - 1 League". Beyond the wooden gate, smoke curls from thatched rooftops, but an eerie stillness hangs in the air. Deep within the woods to the east, an unnatural cerulean glow pulses intermittently between the ancient pine branches.',
    narrationTh: 'พลบค่ำโปรยปรายลงสู่ที่ราบสูงอันหนาวเหน็บ ละอองฝนเย็นเฉียบกระทบเสื้อคลุมของคุณ ขณะยืนอยู่หน้าหลักหินสลักข้อความ "เอลเดอร์มัวร์ - 1 ลีก" หลังรั้วไม้ค่าย ทัศนียภาพของหมู่บ้านดูเงียบงันผิดปกติ มีเพียงควันไฟลอยจากหลังคาฟาง และลึกเข้าไปในป่าเอเธอร์วู้ดทางทิศตะวันออก แสงสีครามสว่างวาบผิดธรรมชาติเป็นจังหวะลอดผ่านกิ่งก้านสนโบราณ',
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
    sceneNameEn: 'Scratched Runes',
    sceneNameTh: 'อักขระและรอยกรงเล็บ',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🔍',
    narrationEn: 'You scrape away the wet lichen. Beneath it, deep jagged gouges mar the stone—not from tools, but crystalline beast claws. A freshly carved charcoal warning reads: "Beware the Night Mist. The Warden stirs."',
    narrationTh: 'คุณปัดคราบตะไคร่น้ำเปียกชื้นออก เผยให้เห็นรอยกรงเล็บแหลมคมบาดลึกลงในเนื้อหิน ไม่ใช่รอยจากเครื่องมือโลหะ แต่เป็นกรงเล็บผลึกของสัตว์ร้าย และมีรอยถ่านเขียนเตือนไว้ว่า: "จงระวังหมอกยามค่ำคืน... ผู้พิทักษ์ได้ตื่นขึ้นแล้ว"',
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
    act: 1,
    chapter: 1,
    sceneNameEn: 'Eldermoor Village Square',
    sceneNameTh: 'ลานกลางหมู่บ้านเอลเดอร์มัวร์',
    speakerEn: 'Elder Oakhaven',
    speakerTh: 'ผู้เฒ่าโอ๊คฮาเวน (Elder Oakhaven)',
    speakerPortrait: '🧙‍♂️',
    narrationEn: 'An elderly man leaning on a gnarled staff approaches you. Beside him stands a tall, armored warrior woman with a kite shield strapped to her back.\n\n"Praise the stars, an adventurer!" Elder Oakhaven sighs in relief. "Three nights ago, four of our villagers vanished into Aetherwood following a blue light. The wolves attacked our scouts. Will you help us find them?"\n\nThe female warrior steps forward, eyes burning with quiet resolve. "I am Aria. I came to protect these people, but the forest is too treacherous alone. Let me fight at your side."',
    narrationTh: 'ชายชราผู้หนึ่งถือไม้เท้าเดินเข้ามาหาคุณ ด้านข้างของเขามีสตรีในชุดเกราะเหล็กสะพายโล่รูปว่าวยืนคุมเชิงอย่างสง่างาม\n\n"ขอบคุณดวงดารา! นักผจญภัยมาถึงแล้ว" ผู้เฒ่าโอ๊คฮาเวนถอนหายใจด้วยความโล่งอก "สามคืนก่อน ชาวบ้านของเราสี่คนหายตัวเข้าไปในป่าตามแสงสีคราม ฝูงหมาป่าเข้าขย้ำหน่วยสอดแนมของเรา... ท่านจะช่วยตามหาพวกเขาได้หรือไม่?"\n\nนักรบหญิงก้าวขึ้นมาข้างหน้า แววตามุ่งมั่น "ข้าชื่ออาเรีย (Aria) ข้ามาที่นี่เพื่อปกป้องผู้คน แต่ป่านั้นอันตรายเกินกว่าจะลุยเดี่ยว ให้ข้าเข้าร่วมปาร์ตี้ต่อสู้เคียงข้างท่านเถิด!"',
    background: 'eldermoor_village',
    weather: 'clear',
    bgmMood: 'peaceful',
    choices: [
      {
        id: 'c_recruit_aria',
        textEn: '[Recruit Companion] "Welcome, Aria. An honorable blade is always welcome in my party."',
        textTh: '[รับสหายเข้าปาร์ตี้] "ยินดีต้อนรับ อาเรีย คมดาบและโล่ที่มีเกียรติของเจ้ายินดีต้อนรับในปาร์ตี้ข้าเสมอ"',
        type: 'companion_recruit',
        companionRecruitId: 'aria',
        relationshipEffects: [{ companionId: 'aria', change: 25 }],
        nextNodeId: 'elder_quest_accepted'
      },
      {
        id: 'c_accept_quest_solo',
        textEn: '"I will undertake this mission on my own terms."',
        textTh: '"ข้าขอรับภารกิจนี้ แต่จะขอจัดการตามวิถีของข้า"',
        type: 'narrative',
        relationshipEffects: [{ companionId: 'aria', change: -5 }],
        nextNodeId: 'elder_quest_accepted'
      },
      {
        id: 'c_ask_blue_light',
        textEn: '"Tell me more about this blue light and the Aether Crystal rumors."',
        textTh: '"ช่วยเล่าให้ข้าฟังเพิ่มเติมเกี่ยวกับแสงสีครามและข่าวลือเรื่องคริสตัลเอเธอร์"',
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
    narrationEn: '"You have our eternal gratitude! Take this healing draft from our storehouse. Barnaby at the general store can supply provisions, and the Hearthfire Inn houses travelers from distant kingdoms. When you are ready, follow the northern trail into Aetherwood."',
    narrationTh: '"พวกเราซาบซึ้งในน้ำใจของท่านยิ่งนัก! โปรดรับน้ำยาฟื้นพลังนี้ไป พ่อค้าบาร์นาบีมีเสบียงขาย และโรงเตี๊ยมไฟอุ่นมีนักเดินทางจากแดนไกลแวะเวียนมาเสมอ เมื่อท่านพร้อม จงมุ่งหน้าขึ้นเหนือสู่ป่าเอเธอร์วู้ด"',
    background: 'elder_hall',
    weather: 'clear',
    bgmMood: 'peaceful',
    onEnter: (state) => {
      const given = state.storyFlags['elderGavePotion'];
      if (!given) {
        const inv = [...state.inventory];
        const existingHp = inv.find(i => i.id === 'health_potion');
        if (existingHp) existingHp.quantity = (existingHp.quantity || 1) + 1;
        else inv.push({ ...state.inventory[0], quantity: 1 });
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
        textEn: 'Explore the village facilities and recruit companions',
        textTh: 'สำรวจสถานที่ในหมู่บ้านและมองหาเพื่อนร่วมทางเพิ่มเติม',
        type: 'narrative',
        nextNodeId: 'village_hub'
      },
      {
        id: 'c_straight_to_forest',
        textEn: 'March through the forest gate into Aetherwood',
        textTh: 'เดินทัพผ่านประตูค่ายมุ่งหน้าเข้าสู่ป่าเอเธอร์วู้ดทันที',
        type: 'narrative',
        nextNodeId: 'forest_entrance'
      }
    ]
  },

  'elder_lore': {
    id: 'elder_lore',
    act: 1,
    chapter: 1,
    sceneNameEn: 'Lore of the Aether Crystal',
    sceneNameTh: 'ตำนานผลึกคริสตัลเอเธอร์',
    speakerEn: 'Elder Oakhaven',
    speakerTh: 'ผู้เฒ่าโอ๊คฮาเวน',
    speakerPortrait: '📖',
    narrationEn: '"Centuries ago, an Aether Crystal fell from the heavens and lodged deep within the grove. Its gentle emanations nourished our crops, but a dark corruption is twisting its light. Beasts born of flesh are turning to crystal, and their master, the Hollow Warden, now walks."',
    narrationTh: '"หลายศตวรรษก่อน ผลึกคริสตัลเอเธอร์ได้ตกลงมาจากฟากฟ้าฝังลึกลงในหุบเขา ละอองพลังของมันช่วยให้พืชผลอุดมสมบูรณ์ ทว่าบัดนี้ ความเสื่อมทรามกำลังกลืนกินแสงสว่าง สัตว์ป่ากลายสภาพเป็นผลึกอสูร และผู้พิทักษ์กลวงเปล่า (The Hollow Warden) ก็ตื่นขึ้นมารับใช้ความมืด"',
    background: 'elder_hall',
    weather: 'clear',
    bgmMood: 'mystery',
    choices: [
      {
        id: 'c_lore_back',
        textEn: '"I understand the gravity of this threat. I will set out."',
        textTh: '"ข้าเข้าใจถึงความร้ายแรงของภัยพิบัตินี้แล้ว ข้าพร้อมออกเดินทาง"',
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
    sceneNameEn: 'Eldermoor Village Hub',
    sceneNameTh: 'ศูนย์กลางหมู่บ้านเอลเดอร์มัวร์',
    speakerEn: 'Narrator',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🏘️',
    narrationEn: 'The town square bustles with anxious activity. To your left, Merchant Barnaby arranges trade supplies. Ahead, warm candlelight and lively laughter spill from the Hearthfire Inn. To the north stands the reinforced timber gate leading into Aetherwood.',
    narrationTh: 'ลานกลางหมู่บ้านเต็มไปด้วยความเคลื่อนไหว ทางซ้าย พ่อค้าบาร์นาบีกำลังจัดเรียงเสบียง ด้านหน้า แสงเทียนอบอุ่นและเสียงหัวเราะดังแว่วมาจากโรงเตี๊ยมไฟอุ่น และทางเหนือคือประตูไม้ซุงขนาดใหญ่ที่เปิดสู่อาณาเขตป่าเอเธอร์วู้ด',
    background: 'eldermoor_village',
    weather: 'clear',
    bgmMood: 'peaceful',
    choices: [
      {
        id: 'c_visit_merchant',
        textEn: 'Visit Barnaby\'s General Store (Potions / Side Quest)',
        textTh: 'แวะร้านชำบาร์นาบี (ซื้อโพชั่น / รับภารกิจเสริม)',
        type: 'narrative',
        nextNodeId: 'merchant_shop'
      },
      {
        id: 'c_visit_inn',
        textEn: 'Enter The Hearthfire Inn (Rest / Meet Mira the Rogue)',
        textTh: 'เข้าโรงเตี๊ยมไฟอุ่น (พักผ่อน / พบ มิร่า จอมโจรฮาล์ฟลิง)',
        type: 'narrative',
        nextNodeId: 'hearthfire_inn'
      },
      {
        id: 'c_visit_kael_corner',
        textEn: 'Approach the Elven scholar studying ruins near the stone well',
        textTh: 'เดินเข้าไปหาจอมเวทเอลฟ์ที่กำลังจดบันทึกข้างบ่อน้ำโบราณ (พบ Kael)',
        type: 'narrative',
        nextNodeId: 'kael_recruitment_scene'
      },
      {
        id: 'c_go_forest_gate',
        textEn: 'Venture into the misty depths of Aetherwood (Chapter 1)',
        textTh: 'ก้าวผ่านประตูค่าย มุ่งหน้าเข้าสู่ป่าเอเธอร์วู้ด (ภารกิจบทที่ 1)',
        type: 'narrative',
        nextNodeId: 'forest_entrance'
      },
      {
        id: 'c_go_chapter_2',
        textEn: '[Chapter 2] Embark on the Northern Expedition to the Sunken Citadel',
        textTh: '[บทที่ 2] เดินทัพขึ้นเหนือสู่ปราการใต้พิภพซันเคนซิทาเดล (Chapter 2)',
        type: 'narrative',
        nextNodeId: 'ch2_citadel_expedition_start'
      },
      {
        id: 'c_go_infinite_dungeon',
        textEn: '[Infinite Dungeon] Descend into the Endless Abyss of Aetheria',
        textTh: '[ดันเจี้ยนไร้สิ้นสุด] บุกตะลุยเขาวงกตใต้พิภพไร้ที่สิ้นสุด (ฟาร์มของ/ล่ามอนสเตอร์)',
        type: 'narrative',
        nextNodeId: 'infinite_dungeon_entry'
      },
      {
        id: 'c_go_guild_outpost',
        textEn: 'Visit the Adventurers Guild Outpost & Bounty Board',
        textTh: 'แวะที่ทำการกิลด์นักผจญภัยและกระดานล่าค่าหัว',
        type: 'narrative',
        nextNodeId: 'guild_outpost_arrival'
      },
      {
        id: 'c_go_toxic_caverns',
        textEn: '⚔️ [New Expedition] Cavern of Acid Slimes & Sunken Lich Crypt',
        textTh: '⚔️ [เนื้อเรื่องใหม่] ภารกิจสำรวจ: ถ้ำสไลม์กรดและสุสานโบราณแห่งลิชคิง (มอนสเตอร์ฝูงใหญ่)',
        type: 'narrative',
        nextNodeId: 'toxic_cavern_entrance'
      },
      {
        id: 'c_open_realm_atlas',
        textEn: '🗺️ Open Aetherian Realm Map & Stage Expeditions',
        textTh: '🗺️ เปิดแผนที่ทวีปเอเธอร์เรีย & เลือกสำรวจดินแดนต่างๆ (World Map & Stages)',
        type: 'world_map'
      },
      {
        id: 'c_visit_equipment_shop',
        textEn: '⚒️ Visit Master Aldric\'s Forge & Armory (Weapons, Armor & Upgrades)',
        textTh: '⚒️ แวะโรงตีเหล็กและคลังแสงอัลดริก (ซื้อดาบ เกราะ โล่ และหลอมตีบวก)',
        type: 'equipment_shop'
      },
      {
        id: 'c_visit_potion_shop',
        textEn: '⚗️ Enter The Old Cauldron Apothecary (Potion Shop)',
        textTh: '⚗️ แวะร้านหม้อต้มยาเอลเดอร์มัวร์ (ซื้อยาฟื้นฟู/โอสถบัฟการต่อสู้)',
        type: 'potion_shop'
      },
      {
        id: 'c_visit_skill_trainer',
        textEn: '🥋 Visit Master Aldric at the Village Smithy (NPC Skill Training)',
        textTh: '🥋 ไปหาช่างตีเหล็กอัลดริกเพื่อฝึกวิชาและเพลงดาบ (NPC Skill Trainer)',
        type: 'skill_trainer'
      },
      {
        id: 'c_open_skill_tree',
        textEn: '⚡ Meditate & Open Class Skill Tree',
        textTh: '⚡ นั่งสมาธิและเปิดผังทักษะอาชีพ (Class Skill Tree)',
        type: 'skill_tree'
      }
    ]
  },

  // =================== COMPANION: KAEL (ELVEN WIZARD) ===================
  'kael_recruitment_scene': {
    id: 'kael_recruitment_scene',
    act: 1,
    chapter: 1,
    sceneNameEn: 'The Elven Scholar',
    sceneNameTh: 'จอมเวทเอลฟ์ผู้ค้นคว้า',
    speakerEn: 'Kaelen Swiftwind',
    speakerTh: 'เคลเลน สวิฟต์วินด์ (Kael)',
    speakerPortrait: '🔮',
    narrationEn: 'A slender elf with silver-white hair and midnight robes examines an ancient blue shard with a magnifying crystal lens. He looks up, piercing violet eyes assessing your gear.\n\n"Fascinating... the ley line resonance here is spiking exponentially. You possess the aura of one walking into the eye of the storm. I am Kaelen. If you intend to pierce the heart of Aetherwood, my arcane incantations will prove invaluable. Allow me to accompany your expedition."',
    narrationTh: 'เอลฟ์หนุ่มผมสีเงินในชุดคลุมสีฟ้ายามราตรีกำลังใช้เลนส์ผลึกส่องตรวจสอบเศษหินสีคราม เขาเงยหน้าขึ้น ดวงตาสีม่วงอันลึกลับกวาดมองอาวุธและชุดเกราะของคุณ\n\n"น่าหลงใหลยิ่งนัก... การสั่นสะเทือนของเส้นสายเวทมนตร์กำลังพุ่งสูงขึ้นอย่างก้าวกระโดด ท่านมีกลิ่นอายของผู้ที่จะมุ่งหน้าเข้าสู่ใจกลางพายุ ข้าคือเคลเลน (Kael) หากท่านตั้งใจจะบุกทะลวงเข้าสู่ป่าเอเธอร์วู้ด เวทมนตร์ของข้าจะเป็นประโยชน์อย่างมหาศาล ให้ข้าร่วมทางไปกับปาร์ตี้ของท่านเถิด"',
    background: 'eldermoor_village',
    weather: 'clear',
    bgmMood: 'mystery',
    choices: [
      {
        id: 'c_recruit_kael',
        textEn: '[Recruit Companion] "Your arcane mastery will be a powerful asset, Kael. Welcome."',
        textTh: '[รับสหายเข้าปาร์ตี้] "เวทมนตร์ของเจ้าจะมีค่ามหาศาลในการศึกครั้งนี้ ยินดีต้อนรับ เคล"',
        type: 'companion_recruit',
        companionRecruitId: 'kael',
        relationshipEffects: [{ companionId: 'kael', change: 25 }],
        nextNodeId: 'village_hub'
      },
      {
        id: 'c_decline_kael',
        textEn: '"I prefer not to travel with unpredictable mages."',
        textTh: '"ข้าไม่นิยมเดินทางร่วมกับจอมเวทที่ไม่อาจคาดเดาได้"',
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
    narrationEn: 'A crackling stone hearth warms the tavern. Sitting atop a barrel, playfully flipping a brass coin between her nimble fingers, is a cheerful halfling girl with twinned daggers.\n\n"Well, well! Look at the shiny hero," Mira smirks with a wink. "Heard you\'re marching into the beast-infested woods. Old Barnaby\'s missing cargo isn\'t the only thing out there—there are trapped crypts and locked relics! You need someone who can pop locks and disarm spring-blades before they turn you into pincushions. What do you say, partner?"',
    narrationTh: 'เตาผิงหินส่งเสียงฟืนปะทุให้ความอบอุ่น บนถังไม้โอ๊กมีหญิงสาวฮาล์ฟลิงร่างเล็กหน้าตาสดใสกำลังดีดเหรียญทองเหลืองเล่นอย่างคล่องแคล่ว ข้างเอวของเธอมีมีดสั้นคู่เล่มงามเหน็บอยู่\n\n"แหมๆ! ดูสิว่าใครเดินเข้ามา ฮีโร่คนใหม่นี่เอง" มิร่ายิ้มกวนๆ "ได้ยินว่ากำลังจะบุกเข้าไปในป่าดงสัตว์ร้าย เกวียนของบาร์นาบีไม่ใช่สิ่งเดียวที่ซ่อนอยู่ในนั้นหรอกนะ มีทั้งกับดัก หีบสมบัติ และกลไกโบราณ! เจ้าต้องการคนมือเบาที่สะเดาะกุญแจและปลดกับดักได้ก่อนที่มันจะเสียบร่างเจ้าเป็นเม่น ว่าไง สนใจรับจอมโจรตัวเล็กแต่ใจใหญ่คนนี้เข้าปาร์ตี้ไหม?"',
    background: 'tavern_warm',
    weather: 'clear',
    bgmMood: 'peaceful',
    choices: [
      {
        id: 'c_tavern_open_menu',
        textEn: '🍺 [Tavern Menu] Order Ales, Roasted Meats, Listen to Rumors',
        textTh: '🍺 [เมนูอาหารและเครื่องดื่ม] สั่งเบียร์ดำคนแคระ หมูป่าย่างเตาฟืน & ฟังข่าวลือ',
        type: 'tavern_menu'
      },
      {
        id: 'c_recruit_mira',
        textEn: '[Recruit Companion] "A cunning scout is just what we need. Welcome aboard, Mira."',
        textTh: '[รับสหายเข้าปาร์ตี้] "จอมโจรสายตามังกรอย่างเจ้าคือสิ่งที่เรากำลังตามหา ยินดีต้อนรับสู่ปาร์ตี้ มิร่า"',
        type: 'companion_recruit',
        companionRecruitId: 'mira',
        relationshipEffects: [{ companionId: 'mira', change: 25 }],
        nextNodeId: 'village_hub'
      },
      {
        id: 'c_rest_inn_party',
        textEn: 'Rest by the hearth (Restore all Party HP/MP) - 10 Gold',
        textTh: 'พักผ่อนข้างเตาผิง (ฟื้นฟู HP/MP ทุกคนในปาร์ตี้) - ราคา 10G',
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
    narrationEn: 'You and your companions share a hot venison stew beside the crackling hearth. Warmth seeps into tired muscles, restoring full vitality and magical mana to the entire party.',
    narrationTh: 'คุณและเพื่อนร่วมทางร่วมรับประทานสตูเนื้อกวางร้อนๆ ข้างกองไฟ ความอบอุ่นซึมซาบเข้าสู่ร่างกาย ฟื้นฟูพลังชีวิตและพลังเวทมนตร์ของทุกคนในปาร์ตี้จนเต็มเปี่ยม',
    background: 'tavern_warm',
    weather: 'clear',
    bgmMood: 'peaceful',
    onEnter: (state) => {
      const cost = Math.min(state.player.gold, 10);
      const healedParty = state.party.map(c => ({
        ...c,
        hp: c.maxHp,
        mp: c.maxMp,
        isDowned: false
      }));
      return {
        party: healedParty,
        player: {
          ...state.player,
          hp: state.player.maxHp,
          mp: state.player.maxMp,
          isDowned: false,
          gold: state.player.gold - cost
        }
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
    narrationEn: 'A plump merchant wrings his hands anxiously behind a counter.\n\n"Ah, travellers! Heading into that cursed forest? If you find my lost trade cargo wagon near the western ravine, bring back my crate! I\'ll reward you handsomely with gold and potions!"',
    narrationTh: 'พ่อค้าเคราแดงร่างท้วมยืนขยำมือด้วยความกังวลอยู่หลังเคาน์เตอร์\n\n"โอ้ เหล่านักเดินทาง! หากพวกท่านพบเกวียนสินค้าที่ข้าทำหายแถวหุบเหวทิศตะวันตก ได้โปรดนำหีบสินค้าของข้ากลับมาด้วย! ข้าจะมอบรางวัลเป็นเหรียญทองและน้ำยาอย่างงาม!"',
    background: 'eldermoor_village',
    weather: 'clear',
    bgmMood: 'peaceful',
    onEnter: (state) => {
      const updatedQuests = { ...state.quests };
      if (updatedQuests['side_lost_cargo']) {
        updatedQuests['side_lost_cargo'].status = 'active';
      }
      return { quests: updatedQuests };
    },
    choices: [
      {
        id: 'c_buy_hp_potion',
        textEn: 'Buy Health Potion (Restores 15 HP) - 15 Gold',
        textTh: 'ซื้อน้ำยาฟื้นพลังชีวิต (ฟื้น 15 HP) - ราคา 15G',
        type: 'shop',
        nextNodeId: 'merchant_buy_hp'
      },
      {
        id: 'c_buy_mp_potion',
        textEn: 'Buy Mana Potion (Restores 8 MP) - 20 Gold',
        textTh: 'ซื้อน้ำยาฟื้นมานา (ฟื้น 8 MP) - ราคา 20G',
        type: 'shop',
        nextNodeId: 'merchant_buy_mp'
      },
      {
        id: 'c_turn_in_cargo',
        textEn: '[Eldermoor Villagers] Return cargo safely to honest Barnaby (+25 Village, 50G, Potions)',
        textTh: '[ชาวบ้านเอลเดอร์มัวร์] คืนสินค้าให้บาร์นาบีผู้ซื่อสัตย์ (+25 ชื่อเสียงหมู่บ้าน, 50G, น้ำยาฟื้นพลัง)',
        type: 'quest',
        requiredCondition: (state) => state.inventory.some(i => i.id === 'barnaby_cargo'),
        nextNodeId: 'merchant_cargo_turned_in'
      },
      {
        id: 'c_turn_in_cargo_syndicate',
        textEn: '[Black Hollow Syndicate] Sell smuggled contraband to shady smuggler (+30 Outlaws, 200G)',
        textTh: '[สมาคมเงามืด] ลักลอบนำของเถื่อนในหีบไปขายให้สายสืบ (+30 ชื่อเสียงโจร, 200G)',
        type: 'quest',
        requiredCondition: (state) => state.inventory.some(i => i.id === 'barnaby_cargo'),
        nextNodeId: 'cargo_syndicate_sold'
      },
      {
        id: 'c_turn_in_cargo_guild',
        textEn: '[Adventurers Guild] Confiscate illicit contraband and turn in to Valdis (+25 Guild, -20 Outlaws)',
        textTh: '[กิลด์นักผจญภัย] ยึดของกลางผิดกฎหมายส่งมอบให้กิลด์มาสเตอร์วัลดิส (+25 กิลด์, -20 โจร)',
        type: 'quest',
        requiredCondition: (state) => state.inventory.some(i => i.id === 'barnaby_cargo'),
        nextNodeId: 'cargo_guild_turned_in'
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

  'merchant_buy_hp': {
    id: 'merchant_buy_hp',
    act: 1,
    chapter: 1,
    sceneNameEn: 'Potion Purchased',
    sceneNameTh: 'ซื้อน้ำยาสำเร็จ',
    speakerEn: 'Barnaby the Merchant',
    speakerTh: 'พ่อค้าบาร์นาบี',
    speakerPortrait: '💰',
    narrationEn: '"Here you go! May it keep your party standing when the claws strike."',
    narrationTh: '"นี่เลยท่าน! ขอให้มันช่วยพยุงชีวิตปาร์ตี้ของท่านยามที่กรงเล็บอสูรตวัดเข้าใส่"',
    background: 'eldermoor_village',
    weather: 'clear',
    bgmMood: 'peaceful',
    onEnter: (state) => {
      if (state.player.gold >= 15) {
        const inv = [...state.inventory];
        const item = inv.find(i => i.id === 'health_potion');
        if (item) item.quantity = (item.quantity || 1) + 1;
        return {
          player: { ...state.player, gold: state.player.gold - 15 },
          inventory: inv
        };
      }
      return {};
    },
    choices: [
      {
        id: 'c_shop_again',
        textEn: 'Continue shopping with Barnaby',
        textTh: 'เลือกดูสินค้าต่อ',
        type: 'narrative',
        nextNodeId: 'merchant_shop'
      }
    ]
  },

  'merchant_buy_mp': {
    id: 'merchant_buy_mp',
    act: 1,
    chapter: 1,
    sceneNameEn: 'Mana Potion Purchased',
    sceneNameTh: 'ซื้อน้ำยามานาสำเร็จ',
    speakerEn: 'Barnaby the Merchant',
    speakerTh: 'พ่อค้าบาร์นาบี',
    speakerPortrait: '💰',
    narrationEn: '"Pure distilled aether essence! Use it to unleash your most potent spells."',
    narrationTh: '"สารสกัดเอเธอร์บริสุทธิ์เข้มข้น! ดื่มเพื่อปลดปล่อยเวทมนตร์อันทรงพลังของท่าน"',
    background: 'eldermoor_village',
    weather: 'clear',
    bgmMood: 'peaceful',
    onEnter: (state) => {
      if (state.player.gold >= 20) {
        const inv = [...state.inventory];
        const item = inv.find(i => i.id === 'mana_potion');
        if (item) item.quantity = (item.quantity || 1) + 1;
        return {
          player: { ...state.player, gold: state.player.gold - 20 },
          inventory: inv
        };
      }
      return {};
    },
    choices: [
      {
        id: 'c_shop_again_mp',
        textEn: 'Continue shopping with Barnaby',
        textTh: 'เลือกดูสินค้าต่อ',
        type: 'narrative',
        nextNodeId: 'merchant_shop'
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
    narrationEn: '"By the gods, you found it intact! My trade enterprise is saved! Take 50 gold coins and two greater potions as your well-deserved reward!"',
    narrationTh: '"โอ้เหล่าทวยเทพ! ท่านนำมันกลับมาได้อย่างปลอดภัย ธุรกิจของข้ารอดพ้นแล้ว! โปรดรับรางวัลนี้ไป: 50 เหรียญทอง และน้ำยาฟื้นพลังระดับสูง 2 ขวด!"',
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
          consequenceEn: 'Barnaby remains in business and grants generous village discounts.',
          consequenceTh: 'บาร์นาบีสามารถเปิดร้านค้าต่อไปได้และมอบส่วนลดแก่คุณอย่างจริงใจ'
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
        textEn: 'Return to village square',
        textTh: 'กลับสู่ลานกลางหมู่บ้าน',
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
    narrationEn: 'In a dimly lit corner of the hearthfire alley, a hooded figure inspects the brass seal and slips you a heavy leather purse. "The Baron extends his appreciation. Contraband Aether glass is worth a fortune on the southern markets. Here is your cut—200 gold coins. Remember: the Syndicate always pays its debts."',
    narrationTh: 'ในเงามืดหลังซอยโรงเตี๊ยม ร่างในชุดคลุมตรวจสอบตราผนึกทองเหลืองและยื่นถุงหนังหนักอึ้งให้คุณ "บารอนฝากขอบใจ แก้วผลึกเอเธอร์เถื่อนพวกนี้มีค่ามหาศาลในตลาดทิศใต้ นี่คือส่วนแบ่งของพวกเจ้า—200 เหรียญทอง จำไว้ให้ดี: สมาคมแบล็คฮอลโลว์ไม่เคยเบี้ยวหนี้"',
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
          consequenceEn: 'Contraband sold on black market. Syndicate favor increased (+30 Rep), but Barnaby remains broke.',
          consequenceTh: 'ลักลอบขายของเถื่อนในตลาดมืด ได้รับความไว้วางใจจากสมาคม (+30 Rep) แต่บาร์นาบีหมดตัว'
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
        textEn: 'Slip back into the village crowd with your coins',
        textTh: 'เก็บเหรียญทองเข้ากระเป๋าแล้วเดินกลับสู่ฝูงชนในหมู่บ้าน',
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
    narrationEn: '"By the Oath, these crates were laced with illegal void shards destined for bandit cells!" Valdis slams his fist on the oak desk. "You did the honorable thing turning this in instead of peddling it. The Guild officially awards you 80 gold, 120 XP, and a Guild Commendation Ribbon!"',
    narrationTh: '"สาบานต่อคำปฏิญาณ! ในหีบพวกนี้ซุกซ่อนเศษผลึกแห่งความมืดผิดกฎหมายที่จะส่งให้กองโจร!" วัลดิสทุบโต๊ะไม้โอ๊ค "พวกเจ้าทำสิ่งที่น่ายกย่องมากที่นำมันมาส่งมอบแทนที่จะเอาไปขายในตลาดมืด กิลด์ขอมอบรางวัล 80 เหรียญทอง, 120 XP และริบบิ้นเชิดชูเกียรติแห่งกิลด์!"',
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
          consequenceEn: 'Contraband confiscated by Guild. Guild standing boosted (+25), but Syndicate harbors a grudge (-20).',
          consequenceTh: 'ยึดของกลางผิดกฎหมายเข้ากิลด์ ชื่อเสียงกิลด์เพิ่มขึ้น (+25) แต่สมาคมเงามืดผูกใจเจ็บ (-20)'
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
        textEn: 'Return to village hub with guild honors',
        textTh: 'กลับสู่ลานกลางหมู่บ้านพร้อมเกียรติยศแห่งกิลด์',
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
    narrationEn: 'Your party steps through the palisade into Aetherwood. The canopy of ironwood trees shuts out daylight. Pale ground mist snakes around twisted roots. Ahead, the path forks: one trail descends toward a rocky ravine where splintered wagon timber lies scattered, while the main trail leads directly toward an echoing crystalline hum.',
    narrationTh: 'ปาร์ตี้ของคุณก้าวผ่านรั้วไม้ค่ายเข้าสู่เขตป่าเอเธอร์วู้ด กิ่งก้านหนาทึบของต้นสนบดบังแสงตะวันจนป่าเบื้องล่างมืดสลัว สายหมอกสีซีดเลื้อยพันไปตามรากไม้ เบื้องหน้าทางเดินแยกออกเป็นสองสาย: ทางซ้ายลาดลงสู่หุบเหวหินที่มีซากเกวียนแตกหักกระจัดกระจาย ส่วนทางหลักทอดยาวตรงไปยังเสียงสั่นสะเทือนของผลึกแก้ว',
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
          onFailureNodeId: 'rescue_guard_success'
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
    narrationEn: 'With a heave, the shattered beam is shoved aside. Tomas exhales in immense relief.\n\n"Bless you! The missing villagers... they were herded toward the ancient Aether Altar deeper in the canyon! The Warden is draining their life force! Take my short sword—or better yet, let me take up my bow and join your party to save them!"',
    narrationTh: 'ด้วยพละกำลังของปาร์ตี้ คานไม้แตกหักถูกดันออกไป โทมัสถอนหายใจด้วยความโล่งอก\n\n"ขอบคุณสวรรค์! ชาวบ้านที่หายไป... พวกเขาถูกต้อนไปยังแท่นบูชาเอเธอร์โบราณในหุบเขา! ผู้พิทักษ์กลวงเปล่ากำลังสูบพลังชีวิตของพวกเขา! ให้ข้าหยิบคันธนูแล้วเข้าร่วมปาร์ตี้ของท่านเพื่อไปช่วยทุกคนเถิด!"',
    background: 'forest_mist',
    weather: 'mist',
    bgmMood: 'tension',
    choices: [
      {
        id: 'c_recruit_tomas',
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
    narrationEn: 'Your party arrives at an ancient stone amphitheatre. Suspended within a ring of cracked runestones floats a massive sapphire Aether Crystal. Black obsidian veins crawl across its surface, weeping shadowy miasma. Three villagers are bound by dark tendrils at the base of the altar.',
    narrationTh: 'ปาร์ตี้ของคุณก้าวเข้าสู่ลานหินโบราณทรงกลม ผลึกคริสตัลเอเธอร์สีครามขนาดมหึมาลอยอยู่กลางแท่นบูชา บนผิวของมันมีเส้นใยหินสีดำสนิทชอนไช ปล่อยไอมลพิษสีมืด ชาวบ้านสามคนถูกพันธนาการด้วยเถาวัลย์เงาทมิฬอยู่ที่ฐานของแท่นบูชา',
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
    narrationEn: 'You weave your party\'s willpower into the crystalline hum. The black veins crack and recede, releasing a soothing wave of azure radiance! The villagers\' bonds dissolve, and your party\'s weapons are imbued with radiant light (+2 ATK for all party members in the battle ahead)!',
    narrationTh: 'ปาร์ตี้ของคุณผสานพลังสมาธิเข้ากับคลื่นเสียงของคริสตัล เส้นใยสีดำแตกร้าวและถอยร่น ปลดปล่อยคลื่นแสงสีครามแผ่กระจายไปทั่ว พันธนาการของชาวบ้านสลายไป อาวุธของสมาชิกทุกคนอาบแสงศักดิ์สิทธิ์ (+2 ATK ให้ทุกคนในปาร์ตี้)!',
    background: 'crystal_grove',
    weather: 'aether_sparks',
    bgmMood: 'mystery',
    onEnter: (state) => ({
      player: { ...state.player, atk: state.player.atk + 2, hp: state.player.maxHp },
      party: state.party.map(c => ({ ...c, atk: c.atk + 2, hp: c.maxHp })),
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
    narrationEn: 'The forest falls deathly silent.\n\nFrom the swirling vortex of corrupted mist steps a towering figure clad in spiked granite armor. Its visor is pitch black, burning with twin abyssal eyes. In its right hand, it drags an enormous obsidian greatsword.\n\n"INTRUDERS... THE AETHER SHALL NOT BE UNBOUND..." a hollow, subterranean voice echoes inside your skulls.\n\nThe Hollow Warden raises its colossal blade and charges your party!',
    narrationTh: 'ทั่วทั้งผืนป่าตกอยู่ในความเงียบงันราวกับป่าช้า...\n\nจากวงน้ำวนของหมอกทมิฬ ร่างมหึมาสูงตระหง่านในชุดเกราะศิลาสีดำก้าวออกมา หมวกเหล็กไร้ใบหน้ามีดวงตาสีครามลุกโชน ในมือขวา มันลากดาบใหญ่ขนาดมหึมาที่หุ้มด้วยผลึกออบซิเดียนแหลมคม\n\n"ผู้บุกรุก... คริสตัลเอเธอร์จะไม่มีวันเป็นอิสระ..." เสียงก้องกังวานอันว่างเปล่าดังก้องในโสตประสาทของทุกคน\n\nผู้พิทักษ์กลวงเปล่า (The Hollow Warden) เงื้อดาบยักษ์ขึ้นและพุ่งเข้าโจมตีปาร์ตี้ของคุณ!',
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
    narrationEn: 'With a thunderous crash, the Hollow Warden collapses to its knees. Its stone armor cracks down the center, dissolving into sparkling stardust that drifts into the night sky. In the hollow where its chest once lay, a radiant cerulean crystal fragment hovers: the legendary Aether Crystal Shard.\n\nBehind your party, morning sunlight pierces the forest canopy for the first time in weeks. The corruption has receded, and Eldermoor is saved.',
    narrationTh: 'ด้วยเสียงแตกหักดังกึกก้องกัมปนาท ผู้พิทักษ์กลวงเปล่าทรุดตัวลงคุกเข่า เกราะหินผาแตกกระจายออกเป็นเสี่ยงๆ ก่อนจะสลายกลายเป็นละอองดาราระยิบระยับลอยขึ้นสู่ฟากฟ้า กลางอกที่ว่างเปล่าของมัน มีเศษเสี้ยวผลึกคริสตัลสีครามบริสุทธิ์ลอยเด่นอยู่: "เศษเสี้ยวคริสตัลเอเธอร์ (Aether Crystal Shard)"\n\nเบื้องหลังปาร์ตี้ของคุณ แสงตะวันยามเช้าสาดส่องผ่านยอดไม้ลงมายังผืนดินเป็นครั้งแรกในรอบหลายสัปดาห์ ความเสื่อมทรามถอยร่นไป และเอลเดอร์มัวร์ได้รับการกอบกู้',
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
        updatedQuests['main_missing_villagers'].status = 'completed';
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
        textEn: 'Claim the Aether Crystal Shard and return triumphantly with your party',
        textTh: 'รับเศษเสี้ยวคริสตัลเอเธอร์ และนำพาสหายเดินทางกลับสู่หมู่บ้านเอลเดอร์มัวร์อย่างผู้พิชิต',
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
    isChapterEnd: true,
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
    narrationEn: 'With the corruption quelled in the grove, the Aetherian Adventurers Guild has established an expedition outpost in Eldermoor! A carved wooden bounty board hangs outside the newly renovated stone guildhall, offering continuous contracts across the realm.\n\n"Word of your party\'s triumph has spread," Valdis nods with a hearty grin. "The world of Aetheria is vast. The northern passes are beset by outlaws, the sunken crypts rattle with ancient guardians, and the high citadel is calling for heroes. Take up new bounties whenever your blade is ready!"',
    narrationTh: 'หลังความเสื่อมทรามในป่าเอเธอร์วู้ดถูกกอบกู้ กิลด์นักผจญภัยได้ก่อตั้งสำนักงานสาขาขึ้นในหมู่บ้านเอลเดอร์มัวร์! มีป้ายประกาศไม้แกะสลักแขวนอยู่หน้าอาคารหินที่เพิ่งบูรณะใหม่ เต็มไปด้วยใบประกาศจับและสัญญาว่าจ้างทั่วดินแดน\n\n"กิตติศัพท์ความเก่งกาจของปาร์ตี้เจ้าเลื่องลือไปไกล" วัลดิสยิ้มต้อนรับอย่างอบอุ่น "โลกแห่งเอเธอร์เรียยังกว้างใหญ่นัก เส้นทางขึ้นเหนือถูกพวกนอกกฎหมายดักปล้น สุสานโบราณมีผู้พิทักษ์ตื่นขึ้น และปราการสุริยันกำลังตามหาวีรบุรุษ มารับงานว่าจ้างใหม่ได้ทุกเมื่อที่คมดาบของเจ้าพร้อม!"',
    background: 'eldermoor_village',
    weather: 'clear',
    bgmMood: 'peaceful',
    onEnter: (state) => ({
      guildRank: 'bronze',
      unlockedLocations: ['eldermoor', 'aetherwood', 'black_hollow', 'ironpeak'],
      storyFlags: { ...state.storyFlags, guildOutpostUnlocked: true }
    }),
    choices: [
      {
        id: 'c_bounty_broken_seal',
        textEn: '⚡ [Major Quest] "The Broken Aether Seal" — Subterranean Vault Crisis',
        textTh: '⚡ [เควสต์มหากาพย์] "ผนึกเอเธอร์ที่แตกสลาย" — วิกฤตการณ์ห้องนิรภัยใต้ดิน',
        type: 'narrative',
        nextNodeId: 'broken_seal_entrance'
      },
      {
        id: 'c_bounty_crypt',
        textEn: '[Dungeon Bounty] Explore the Sunken Crypts of the Forgotten Knights',
        textTh: '[เควสต์ดันเจี้ยน] สำรวจสุสานโบราณใต้ดินของเหล่าอัศวินที่ถูกลืม',
        type: 'narrative',
        nextNodeId: 'dungeon_crypt_entrance'
      },
      {
        id: 'c_bounty_cult',
        textEn: '[Cultist Hunt] Track the Corrupted Aether Cultists near Black Hollow',
        textTh: '[เควสต์ล่าลัทธิมืด] สะกดรอยตามสาวกลัทธิผลึกทมิฬใกล้หุบผาแบล็คฮอลโลว์',
        type: 'combat',
        combatEnemyId: 'faceless_knight',
        nextNodeId: 'guild_outpost_arrival'
      },
      {
        id: 'c_guild_armory',
        textEn: '⚒️ Visit the Guild Armory & Master Aldric\'s Forge',
        textTh: '⚒️ แวะคลังสรรพาวุธของกิลด์และโรงตีเหล็กอัลดริก',
        type: 'equipment_shop'
      },
      {
        id: 'c_back_to_village_hub',
        textEn: 'Return to the village square and taverns',
        textTh: 'กลับสู่ลานหมู่บ้านและโรงเตี๊ยม',
        type: 'narrative',
        nextNodeId: 'village_hub'
      }
    ]
  },

  'dungeon_crypt_entrance': {
    id: 'dungeon_crypt_entrance',
    act: 2,
    chapter: 1,
    sceneNameEn: 'The Sunken Crypts Entrance',
    sceneNameTh: 'ทางเข้าสุสานใต้ดินโบราณ',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🗝️',
    narrationEn: 'You descend stone steps covered in phosphorescent moss. Moisture drips from the vaulted ceiling. Ahead, an iron-banded stone portal blocks the passageway. A series of tension wires and needle holes line the stone floor—a deadly mechanical trap!',
    narrationTh: 'ปาร์ตี้ของคุณก้าวลงสู่บันไดหินที่ปกคลุมด้วยมอสเรืองแสง ละอองน้ำหยดลงมาจากเพดานโค้งหิน เบื้องหน้ามีประตูกลหินเสริมแถบเหล็กปิดกั้นทางเดิน บนพื้นมีลวดสลิงตึงบางๆ และรูเข็มซ่อนอยู่ตามร่องหิน—มันคือกลไกกับดักอันตราย!',
    background: 'night_dungeon',
    weather: 'darkness',
    bgmMood: 'tension',
    choices: [
      {
        id: 'c_disarm_trap_rogue',
        textEn: '[Thieves\' Tools / DEX] Attempt to carefully disarm the needle trap mechanism',
        textTh: '[เครื่องมือโจร/DEX] พยายามตัดและปลดกลไกกับดักเข็มพิษอย่างระมัดระวัง',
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
        textEn: '[Athletics / STR] Shield-ram the stone portal open, bracing for the blast',
        textTh: '[พละกำลัง/STR] ใช้โล่หนักกระแทกประตูหินให้เปิดออก ยอมรับแรงกระแทก',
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
        textEn: 'Withdraw from the crypt and report back to the Guild Outpost',
        textTh: 'ถอยร่นออกจากสุสานและกลับไปรายงานที่ทำการกิลด์',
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
    narrationEn: 'With a satisfying click, the springs are uncoiled! The heavy stone portal swings inward without a sound, revealing a forgotten vault. Inside, a gilded stone chest rests atop an altar, brimming with 75 Gold coins and a pair of enchanted Greater Health Potions! Your party celebrates a flawless dungeon heist.',
    narrationTh: 'สปริงกับดักคลายตัวออกอย่างปลอดภัยด้วยเสียงคลิก! ประตูหินขนาดใหญ่เปิดออกอย่างไร้เสียง เผยให้เห็นห้องนิรภัยที่สาบสูญ ภายในมีหีบศิลาประดับทองคำวางอยู่บนแท่นบูชา บรรจุเหรียญทอง 75G และน้ำยาฟื้นพลังระดับสูง 2 ขวด! ปาร์ตี้ของคุณพิชิตดันเจี้ยนได้อย่างไร้รอยขีดข่วน',
    background: 'night_dungeon',
    weather: 'clear',
    bgmMood: 'victory',
    onEnter: (state) => {
      const inv = [...state.inventory];
      const ghp = inv.find(i => i.id === 'greater_health_potion');
      if (ghp) ghp.quantity = (ghp.quantity || 1) + 2;
      return {
        inventory: inv,
        player: { ...state.player, gold: state.player.gold + 75, xp: state.player.xp + 50 }
      };
    },
    choices: [
      {
        id: 'c_crypt_to_guild',
        textEn: 'Collect the treasure and return to the Guild Outpost',
        textTh: 'เก็บสมบัติและเดินทางกลับสู่ที่ทำการกิลด์',
        type: 'narrative',
        nextNodeId: 'guild_outpost_arrival'
      }
    ]
  },

  'dungeon_crypt_fail_forward': {
    id: 'dungeon_crypt_fail_forward',
    act: 2,
    chapter: 1,
    sceneNameEn: 'Spring Trap Triggered (Fail Forward)',
    sceneNameTh: 'กับดักทำงาน! (ผลกระทบต่อเนื่อง)',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '💥',
    narrationEn: 'SNAP! Your hand slips, triggering the wire! A barrage of poison darts whistles through the dark, nicking your arm for 6 damage and inflicting Poison! However, the violent mechanism shatters the locking latch, forcing the portal open! You gain access to the chamber, but must tend to your wounds.',
    narrationTh: 'แกร๊ก! มือของคุณลื่นไถลไปสะกิดลวดสลิง! ห่าฝนเข็มพิษพุ่งแหวกอากาศกรีดผ่านแขน สร้างความเสียหาย 6 หน่วยและติดสถานะพิษ! ทว่าแรงกระแทกของกลไกได้หักสลักล็อคประตูจนเปิดอ้าออก! ปาร์ตี้สามารถผ่านเข้าไปในห้องสมบัติได้สำเร็จ แม้จะต้องแลกมาด้วยบาดแผล',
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
        textEn: 'Drink an antidote and claim the recovered coins (Return to Guild)',
        textTh: 'ดื่มยาแก้พิษและเก็บเหรียญทองที่กู้มาได้ (กลับสู่กิลด์)',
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
    sceneNameEn: 'The Northern Expedition Briefing',
    sceneNameTh: 'การประชุมวางแผนเดินทัพสู่แดนเหนือ (บทที่ 2)',
    speakerEn: 'Elder Oakhaven',
    speakerTh: 'ผู้เฒ่าโอ๊คฮาเวน',
    speakerPortrait: '🧙‍♂️',
    narrationEn: 'The Council of Eldermoor convenes under the starry canopy. The Aether Crystal Shard you carry hums with an urgent cadence, pulsing in sync with an aurora over the northern Frost Peaks.\n\n"The ancient texts speak true," Elder Oakhaven murmurs with grave eyes. "The Sunken Citadel of Astralis was once the planetary nexus of all celestial energy. Arch-Mage Malakor has desecrated its halls, attempting to crack the planetary core. If he succeeds, the abyss will swallow Aetheria whole. You must march north and shatter his ritual."',
    narrationTh: 'สภาหมู่บ้านเอลเดอร์มัวร์รวมตัวกันใต้แสงดวงดาว เศษเสี้ยวคริสตัลเอเธอร์ที่คุณพกติดตัวส่งเสียงสะท้อนเป็นจังหวะเร่งร้อน สอดรับกับแสงออโรร่าสีครามเหนือยอดเขาหมอกแดนเหนือ\n\n"บันทึกโบราณกล่าวไว้ถูกต้องทุกประการ" ผู้เฒ่าโอ๊คฮาเวนกล่าวด้วยสีหน้าจริงจัง "ปราการซันเคนซิทาเดลเคยเป็นศูนย์กลางแห่งพลังดาราจักรของโลก บัดนี้จอมเวทนอกรีตมาลาคอร์ (Malakor) ได้บุกยึดวิหารและกำลังสูบพลังเพื่อเปิดประตูนรก หากเขาทำสำเร็จ เอเธอร์เรียจะถูกความมืดกลืนกิน จงนำปาร์ตี้ของเจ้าขึ้นเหนือและขัดขวางพิธีกรรมทมิฬนี้ให้จงได้!"',
    background: 'elder_hall',
    weather: 'aether_sparks',
    bgmMood: 'tension',
    choices: [
      {
        id: 'c_embark_mountain_pass',
        textEn: 'Gather warm gear and begin ascending the freezing Ironpeak mountain pass',
        textTh: 'จัดเตรียมเสบียงและเริ่มปีนขึ้นสู่ช่องเขาหิมะไอรอนพีค',
        type: 'narrative',
        nextNodeId: 'ch2_mountain_pass'
      },
      {
        id: 'c_back_to_hub_prep',
        textEn: 'Return to village to buy potions and adjust party formation first',
        textTh: 'กลับไปเตรียมตัวที่หมู่บ้าน ซื้อโพชั่น และจัดกระบวนทัพก่อน',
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
    narrationEn: 'Bitter gale winds whip snow and ice crystals across the razor-sharp mountain ridge. Below lies a bottomless abyss. Suddenly, the party spots an avalanche ridge and hears a terrifying draconic screech piercing the blizzard!',
    narrationTh: 'ลมพายุหิมะกรีดร้องพัดพาผลึกน้ำแข็งบาดผิวตามแนวสันเขาคมกริบ เบื้องล่างคือหุบเหวลึกไร้ก้น ทันใดนั้น ปาร์ตี้ของคุณสังเกตเห็นรอยแตกของหิมะถล่ม และได้ยินเสียงหวีดร้องคำรามของอสูรบินที่แหวกม่านพายุหิมะเข้ามา!',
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
    sceneNameTh: 'ปราการใต้พิภพซันเคนซิทาเดล',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🏛️',
    narrationEn: 'Beyond the mountain crest, the blizzard gives way to an awe-inspiring subterranean chasm. Partially submerged in a subterranean glacial lake stands the Sunken Citadel of Astralis. Soaring basalt towers glow with bioluminescent crystal veins.\n\nAhead stands the Grand Keystone Portal, sealed by three rotating astronomical discs aligned with the constellations.',
    narrationTh: 'พ้นสันเขาหิมะ พายุสงบลงเผยให้เห็นหุบผาใต้พิภพอันยิ่งใหญ่อลังการ ปราการซันเคนซิทาเดลตั้งตระหง่านอยู่กึ่งกลางทะเลสาบธารน้ำแข็งใต้ดิน หอคอยหินบะซอลต์ส่องแสงเรืองรองด้วยเส้นสายคริสตัลเอเธอร์โบราณ\n\nเบื้องหน้าคือประตูบานยักษ์ที่ถูกปิดผนึกด้วยแผ่นศิลาจักรราศีสามชิ้นที่ต้องจัดตำแหน่งให้ตรงกับดวงดารา',
    background: 'night_dungeon',
    weather: 'aether_sparks',
    bgmMood: 'mystery',
    onEnter: (state) => ({
      unlockedLocations: [...state.unlockedLocations, 'sunken_citadel']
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
    narrationEn: 'Deeper in the sanctum, dark-robed sorcerers of the Eclipse Cult chant around a fractured runic conduit. Void sparks crackle in the air. "The Master will have his ascension!" their leader hisses, lunging forward with poisoned daggers!',
    narrationTh: 'ลึกเข้าไปในห้องศิลา สาวกลัทธิสุริยคราสในชุดคลุมสีดำกำลังสวดมนต์ล้อมรอบท่อส่งพลังเอเธอร์ ประกายไฟแห่งความว่างเปล่าแตกเปรี๊ยะในอากาศ "ท่านอาจารย์จะต้องบรรลุความเป็นอมตะ!" หัวหน้าลัทธิขู่ฟ่อแล้วพุ่งเข้าใส่พร้อมมีดสั้นอาบพิษ!',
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
    narrationEn: 'At the apex of the flooded throne room hovers the second, colossal Aether Crystal: the Astral Heart. Suspended before it, shrouded in swirling void tendrils, floats Arch-Mage Malakor.\n\n"You are too late, insects," Malakor laughs with a voice like shattering glass. "Eldermoor was merely the kindling. Here, at the axis of Astralis, I forge the key to unmake reality itself!"\n\nHe raises both hands, summoning a storm of abyssal void spikes!',
    narrationTh: 'ณ ยอดสูงสุดของห้องบัลลังก์ใต้วารี ผลึกคริสตัลเอเธอร์ชิ้นที่สองขนาดมหึมาลอยเด่นอยู่: "หัวใจดาราจักร (Astral Heart)" ลอยอยู่เบื้องหน้าผลึกคือร่างของมหาจอมเวทมาลาคอร์ที่ห่อหุ้มด้วยเถาวัลย์แห่งความว่างเปล่า\n\n"พวกเจ้ามาช้าไป เจ้ามดปลวก!" มาลาคอร์หัวเราะด้วยน้ำเสียงดังก้องดั่งแก้วแตก "เอลเดอร์มัวร์เป็นแค่เชื้อไฟเริ่มต้น ณ จุดศูนย์กลางแห่งแอสตราลิสนี้ ข้าจะหลอมกุญแจทำลายล้างความจริงทั้งปวง!"\n\nเขายกมือทั้งสองขึ้น เรียกลิ่มหอกทมิฬแห่งแดนว่างเปล่าพุ่งเข้าถล่มปาร์ตี้ของคุณ!',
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
    narrationEn: 'Malakor shrieks as his void barrier shatters! The abyssal portal collapses into a singularity, swallowing the corrupt tendrils before vanishing forever. The Astral Heart descends gently into your hands, fusing its harmonizing resonance with your first shard!\n\nA brilliant pillar of sapphire light erupts through the sunken dome into the heavens, purifying the entire northern continent. Your party reaches Level 3, earning 250 Gold, legendary loot, and the prestigious Silver Guild Rank!',
    narrationTh: 'มาลาคอร์กรีดร้องเมื่อบาเรียความว่างเปล่าของเขาแตกสลาย! ประตูมิติอเวจีหดตัวกลืนกินร่างของเขาและเถาวัลย์ทมิฬจนสูญสลายไปตลอดกาล ผลึกหัวใจดาราจักร (Astral Heart) ลอยลงมาสู่ฝ่ามือของคุณอย่างนุ่มนวล หลอมรวมคลื่นพลังเข้ากับเศษเสี้ยวแรกอย่างสมบูรณ์แบบ!\n\nเสาแสงสีครามอันเจิดจ้าพุ่งทะลุโดมวิหารขึ้นสู่สรวงสวรรค์ ชำระล้างดินแดนแดนเหนือให้กลับมาสงบสุข ปาร์ตี้ของคุณเลเวลอัพ ได้รับทอง 250G ไอเทมระดับตำนาน และเลื่อนยศเป็นกิลด์ระดับเงิน (Silver Rank)!',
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
      },
      {
        id: 'c_enter_infinite_delve',
        textEn: 'Explore the newly opened Endless Abyss of Aetheria (Infinite Dungeon)',
        textTh: 'มุ่งหน้าสู่เขาวงกตใต้พิภพไร้ที่สิ้นสุด (ลุยดันเจี้ยนฟาร์มของไม่รู้จบ)',
        type: 'narrative',
        nextNodeId: 'infinite_dungeon_entry'
      }
    ]
  },

  // =========================================================================
  // INFINITE EXPEDITION / REPEATABLE DUNGEON DELVER (เล่นได้ไม่รู้จบ 30+ นาที)
  // =========================================================================
  'infinite_dungeon_entry': {
    id: 'infinite_dungeon_entry',
    act: 2,
    chapter: 2,
    sceneNameEn: 'The Endless Abyss of Aetheria',
    sceneNameTh: 'เขาวงกตใต้พิภพไร้ที่สิ้นสุด (Endless Dungeon)',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🗝️',
    narrationEn: 'Beneath the ancient catacombs lies a bottomless labyrinth carved by primordial giants. Here, time and space loop in eternal resonance. Every floor descends deeper into untold dangers, guarded by wandering horrors, cursed gilded chests, and sacred restorative shrines.\n\nHow deep does your party dare to delve?',
    narrationTh: 'ลึกลงไปใต้สุสานโบราณ คือเขาวงกตไร้ก้นบึ้งที่ถูกแกะสลักโดยเหล่ายักษ์ดึกดำบรรพ์ กาลเวลาและมิติที่นี่บิดเบี้ยววนเวียนไม่รู้จบ แต่ละชั้นซุกซ่อนอันตราย มอนสเตอร์กลายพันธุ์ หีบสมบัติลวงตา และแท่นบูชาศักดิ์สิทธิ์\n\nปาร์ตี้ของคุณกล้าหาญพอที่จะลงลึกไปถึงชั้นใด?',
    background: 'night_dungeon',
    weather: 'darkness',
    bgmMood: 'tension',
    choices: [
      {
        id: 'c_floor1_goblins',
        textEn: '[Floor 1] Enter the Mossy Caverns (Goblin Hunters & Ambush)',
        textTh: '[ชั้นที่ 1] โพรงถ้ำมอสเขียว (ล่านายพรานก็อบลิน & สมบัติเบื้องต้น)',
        type: 'combat',
        combatEnemyId: 'goblin_hunter',
        nextNodeId: 'inf_floor_treasure'
      },
      {
        id: 'c_floor2_shadows',
        textEn: '[Floor 2] The Hall of Faceless Knights (Armored Guardians)',
        textTh: '[ชั้นที่ 2] โถงอัศวินไร้หน้า (ประจัญบานอัศวินเกราะดำ & ฟาร์มเกราะเหล็ก)',
        type: 'combat',
        combatEnemyId: 'faceless_knight',
        nextNodeId: 'inf_floor_treasure'
      },
      {
        id: 'c_floor3_mimics',
        textEn: '[Floor 3] The Gilded Vaults (Risk of Mimic Attack / High Gold)',
        textTh: '[ชั้นที่ 3] ห้องนิรภัยทองคำ (ระวังหีบสมบัติกลายพันธุ์ Mimic / ทองคำมหาศาล)',
        type: 'combat',
        combatEnemyId: 'dungeon_mimic',
        nextNodeId: 'inf_floor_shrine'
      },
      {
        id: 'c_floor4_drakes',
        textEn: '[Floor 4] The Frozen Wyrm Lair (Frost Drakes & Rare Relics)',
        textTh: '[ชั้นที่ 4] รังมังกรเหมันต์ (สู้เดรคหิมะ & ชิงไอเทมหายาก)',
        type: 'combat',
        combatEnemyId: 'frost_drake',
        nextNodeId: 'inf_floor_shrine'
      },
      {
        id: 'c_floor5_bloodfang',
        textEn: '[Floor 5 Boss] The Lair of Bloodfang the Pack Patriarch (Epic Bounty)',
        textTh: '[ชั้นที่ 5 มินิบอส] ถ้ำจ่าฝูงโลหิต Bloodfang (ล่าค่าหัว 120G + ไอเทมหายาก)',
        type: 'combat',
        combatEnemyId: 'bloodfang_alpha',
        nextNodeId: 'inf_floor_treasure'
      },
      {
        id: 'c_floor6_slime_caverns',
        textEn: '[Floor 6] The Caustic Ooze Caves (Acid Cavern Slimes & Basilisk)',
        textTh: '[ชั้นที่ 6] ถ้ำเมือกกรดมรณะ (ฝูงสไลม์กรด Cavern Slime & บาซิลิสก์)',
        type: 'combat',
        combatEnemyId: 'cavern_slime',
        nextNodeId: 'inf_floor_shrine'
      },
      {
        id: 'c_floor7_screech_cliffs',
        textEn: '[Floor 7] The Screeching Crags (Stormcrest Harpies & Bone Archers)',
        textTh: '[ชั้นที่ 7] ผาหินเสียงกรีดร้อง (ฮาร์ปี้พายุ Harpy & พลธนูโครงกระดูก)',
        type: 'combat',
        combatEnemyId: 'screech_harpy',
        nextNodeId: 'inf_floor_shrine'
      },
      {
        id: 'c_floor8_troll_chasm',
        textEn: '[Floor 8 Boss] The Mountain Cave Troll Chasm (Earth Shatter Slam)',
        textTh: '[ชั้นที่ 8 บอสยักษ์] หุบเหวโทรลล์ถ้ำยักษ์ Cave Troll (กระบองหินแผ่นดินไหว)',
        type: 'combat',
        combatEnemyId: 'cave_troll',
        nextNodeId: 'inf_floor_treasure'
      },
      {
        id: 'c_floor9_lich_crypt',
        textEn: '[Floor 9 Mythic Boss] The Nether Lich Crypt (Cursed Soul Frost Nova)',
        textTh: '[ชั้นที่ 9 บอสลิชในตำนาน] สุสานลิชทมิฬ Nether Lich (มนต์แช่แข็งวิญญาณ)',
        type: 'combat',
        combatEnemyId: 'ancient_lich',
        nextNodeId: 'inf_floor_treasure'
      },
      {
        id: 'c_return_hub_from_inf',
        textEn: 'Surface from the abyss and return to Eldermoor Village',
        textTh: 'เดินทางกลับขึ้นสู่ผิวดิน กลับสู่หมู่บ้านเอลเดอร์มัวร์',
        type: 'narrative',
        nextNodeId: 'village_hub'
      }
    ]
  },

  'inf_floor_treasure': {
    id: 'inf_floor_treasure',
    act: 2,
    chapter: 2,
    sceneNameEn: 'Sunken Vault Spoils',
    sceneNameTh: 'หีบสมบัติห้องนิรภัยใต้ดิน',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '💰',
    narrationEn: 'With the chamber secured, your party discovers an iron-reinforced chest tucked in a stone alcove. Inside gleams a pile of gold coins and curative potions!',
    narrationTh: 'หลังกำจัดอสูรคุ้มกันได้สำเร็จ ปาร์ตี้ของคุณพบหีบเหล็กโบราณซ่อนอยู่ในซอกหิน ภายในมีกองเหรียญทองคำส่องประกายและน้ำยาฟื้นฟูพลังชั้นเลิศ!',
    background: 'night_dungeon',
    weather: 'clear',
    bgmMood: 'victory',
    onEnter: (state) => {
      const inv = [...state.inventory];
      const hp = inv.find(i => i.id === 'health_potion');
      if (hp) hp.quantity = (hp.quantity || 1) + 1;
      return {
        inventory: inv,
        player: { ...state.player, gold: state.player.gold + 45, xp: state.player.xp + 40 }
      };
    },
    choices: [
      {
        id: 'c_delve_deeper',
        textEn: 'Delve deeper into the Endless Abyss',
        textTh: 'ลงลึกต่อไปในเขาวงกตใต้พิภพไร้ที่สิ้นสุด',
        type: 'narrative',
        nextNodeId: 'infinite_dungeon_entry'
      },
      {
        id: 'c_treasure_to_shrine',
        textEn: 'Seek out the restorative Font of Aether',
        textTh: 'ค้นหาแท่นบูชาน้ำพุเอเธอร์เพื่อฟื้นฟูร่างกาย',
        type: 'narrative',
        nextNodeId: 'inf_floor_shrine'
      },
      {
        id: 'c_treasure_to_village',
        textEn: 'Cash in spoils at Eldermoor Village',
        textTh: 'นำสมบัติกลับไปจับจ่ายที่หมู่บ้านเอลเดอร์มัวร์',
        type: 'narrative',
        nextNodeId: 'village_hub'
      }
    ]
  },

  'inf_floor_shrine': {
    id: 'inf_floor_shrine',
    act: 2,
    chapter: 2,
    sceneNameEn: 'Restorative Font of Aether',
    sceneNameTh: 'น้ำพุเอเธอร์ศักดิ์สิทธิ์ฟื้นฟูพลัง',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '⛲',
    narrationEn: 'A tranquil crystalline spring bubbles up through a carved stone lotus. The water radiates soothing celestial warmth, instantly healing your party\'s wounds and restoring spent mana!',
    narrationTh: 'น้ำพุคริสตัลใสบริสุทธิ์ผุดขึ้นมาจากดอกบัวศิลาแกะสลัก ไออุ่นแห่งดาราจักรแผ่ซ่าน ชำระล้างบาดแผลของทุกคนในปาร์ตี้ให้สมานตัว ฟื้นฟูทั้งพลังชีวิต (HP) และมานา (MP) จนเต็มเปี่ยม!',
    background: 'crystal_grove',
    weather: 'clear',
    bgmMood: 'peaceful',
    onEnter: (state) => ({
      player: { ...state.player, hp: state.player.maxHp, mp: state.player.maxMp, isDowned: false },
      party: state.party.map(c => ({ ...c, hp: c.maxHp, mp: c.maxMp, isDowned: false }))
    }),
    choices: [
      {
        id: 'c_shrine_continue_delve',
        textEn: 'Continue expedition with fully restored party',
        textTh: 'ลุยดันเจี้ยนต่อด้วยพลังที่ฟื้นฟูเต็มเปี่ยม',
        type: 'narrative',
        nextNodeId: 'infinite_dungeon_entry'
      },
      {
        id: 'c_shrine_return_camp',
        textEn: 'Rest by the campfire in the village',
        textTh: 'กลับไปพักผ่อนข้างกองไฟที่หมู่บ้าน',
        type: 'narrative',
        nextNodeId: 'village_hub'
      }
    ]
  },

  // =================== EXPEDITION: CAVERN OF ACID SLIMES & SUNKEN LICH CRYPT ===================
  'toxic_cavern_entrance': {
    id: 'toxic_cavern_entrance',
    act: 1,
    chapter: 3,
    sceneNameEn: 'Mouth of the Corrosive Mine',
    sceneNameTh: 'ปากถ้ำเหมืองร้างกรดมรณะ',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🧪',
    narrationEn: 'A pungent, vinegar-sharp odor of caustic acid billows from the gaping rock fracture in the mountainside. Phosphorescent emerald slime drips rhythmically from jagged limestone stalactites, hissing as it dissolves the bedrock.\n\nFrom the humid darkness deeper within, you hear wet bubbling slurps mingled with the hollow clatter of weathered bones. Your companions draw their steel, sensing danger.',
    narrationTh: 'กลิ่นฉุนแสบจมูกของไอกรดเข้มข้นลอยฟุ้งออกมาจากรอยแยกหินผาขนาดใหญ่บนไหล่เขา สไลม์สีเขียวเรืองแสงหยดลงมาจากหินย้อยแหลมคม เสียงซู่ดังขึ้นทันทีที่หยดกรดกระทบพื้นหินจนละลายเป็นฟองควัน\n\nจากความมืดมิดชื้นแฉะเบื้องลึก เสียงของเหลวหนืดกระเพื่อมดังแว่วมา ผสมผสานกับเสียงกระทบของโครงกระดูกผุกร่อน เพื่อนร่วมปาร์ตี้ของคุณกระชับอาวุธในมือแน่น รับรู้ได้ถึงภัยคุกคามที่รออยู่ข้างหน้า!',
    background: 'night_dungeon',
    weather: 'mist',
    bgmMood: 'tension',
    choices: [
      {
        id: 'c_cavern_roll_perception',
        textEn: '🔍 [Perception Check] Scan the slime trails for safe footing and hidden predators',
        textTh: '🔍 [ทอยสอดส่อง (Perception)] ตรวจสอบรอยทางสไลม์เพื่อหาเส้นทางปลอดภัยและดักฟังสัตว์ร้าย',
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
        textEn: '⚔️ Ready shields and march in battle formation into the cavern',
        textTh: '⚔️ ตั้งโล่และเดินทัพในขบวนรบประจัญบานเข้าไปในถ้ำทันที',
        type: 'combat',
        combatEnemyIds: ['cavern_slime', 'cavern_slime', 'bone_archer'],
        nextNodeId: 'toxic_cavern_depths'
      },
      {
        id: 'c_cavern_retreat_hub',
        textEn: 'Retreat to Eldermoor Village to prepare more antitoxins and provisions',
        textTh: 'ถอนกำลังกลับไปหมู่บ้านเอลเดอร์มัวร์เพื่อเตรียมยาต้านพิษและเสบียงเพิ่มเติม',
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
    narrationEn: 'The corrosive slimes dissolve into harmless green puddles, and the skeletal archer shatters into bone fragments. Sifting through an abandoned minecart nearby, your party discovers 60 Gold, an invigorating flask of Dwarven Stout Ale, and an Elixir of Mana!\n\nAs you press forward, the tunnel opens into a vast subterranean chasm. Spanning the abyss is a perilous bridge of petrified dragon ribs. Perched upon a rocky ledge above, a screeching Harpy flutters its feathered wings, while a colossal, stone-skinned Cave Troll roars and brandishes an entire tree trunk!',
    narrationTh: 'สไลม์กรดละลายสลายกลายเป็นแอ่งน้ำสีเขียวที่หมดฤทธิ์ และพลธนูกระดูกแหลกสลายกลายเป็นเศษกระดูก เมื่อตรวจค้นรถเหมืองเก่าข้างทาง ปาร์ตี้พบเหรียญทอง 60G, เบียร์ดำคนแคระ (Dwarven Stout Ale) และขวดยาน้ำยามานา!\n\nเมื่อเดินลึกเข้าไป อุโมงค์เปิดออกสู่หุบเหวใต้พิภพอันกว้างใหญ่ มีสะพานกระดูกซี่โครงมังกรโบราณพาดข้ามเหวลึก บนชะง่อนผาด้านบน อสูรฮาร์ปี (Screech Harpy) กรีดร้องสะบัดปีกขนนก ขณะที่โทรลล์ถ้ำขนาดยักษ์ (Cave Troll) ผิวหนังหนาราวหินผาคำรามกึกก้องพร้อมแกว่งท่อนซุงขนาดมหึมา!',
    background: 'night_dungeon',
    weather: 'darkness',
    bgmMood: 'tension',
    onEnter: (state) => {
      const inv = [...state.inventory];
      const ale = inv.find(i => i.id === 'dwarven_stout_ale');
      if (ale) ale.quantity = (ale.quantity || 1) + 1;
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
      },
      {
        id: 'c_troll_drink_ale_then_fight',
        textEn: '🍺 Drink Dwarven Stout Ale for Inspired attack bonus (+2 ATK), then charge!',
        textTh: '🍺 ดื่มเบียร์ดำคนแคระเพื่อรับสถานะฮึกเหิม (+2 ATK) ก่อนเปิดฉากบุก!',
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
        combatEnemyIds: ['ancient_lich', 'basilisk', 'bone_archer'],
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
      const inv = [...state.inventory];
      const wine = inv.find(i => i.id === 'moonlit_elven_wine');
      if (wine) wine.quantity = (wine.quantity || 1) + 2;
      const boar = inv.find(i => i.id === 'roasted_boar_platter');
      if (boar) boar.quantity = (boar.quantity || 1) + 1;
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
    sceneNameEn: 'The Subterranean Vault Gates',
    sceneNameTh: 'หน้าประตูห้องนิรภัยใต้พิภพ',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🗝️',
    narrationEn: 'Deep beneath the basalt foundation of the ancient observatory, you stand before a colossal adamantine portal. A crack running down the center leaks vibrant, unstable azure plasma that hums in dissonance. The doors are locked with three concentric dwarven tumblers, warded by archaic draconic glyphs, and encrusted with corrupted void slime.\n\nSeveral viable paths present themselves to your party:',
    narrationTh: 'ลึกลงไปใต้ฐานรากหินบะซอลต์ของหอดูดาวโบราณ ปาร์ตี้ของคุณยืนอยู่หน้าประตูเหล็กกล้าอดามันไทน์ขนาดยักษ์ รอยแตกร้าวตรงกึ่งกลางบานประตูกำลังปล่อยพลาสมาเอเธอร์สีครามที่ไม่เสถียร ส่งเสียงครางหึ่งๆ ก้องกังวาน ประตูถูกผนึกด้วยกลไกคนแคระสามชั้น เสริมด้วยอักขระมังกรโบราณ และมีเมือกทมิฬเกาะกุม\n\nปาร์ตี้ของคุณมีทางเลือกในการแก้ปัญหาหลายรูปแบบตามความเชี่ยวชาญ:',
    background: 'night_dungeon',
    weather: 'aether_sparks',
    bgmMood: 'tension',
    choices: [
      {
        id: 'c_seal_wiz',
        textEn: '[Wizard / Arcane] Align magical frequencies with the humming seal',
        textTh: '[จอมเวท/เวทมนตร์] ปรับความถี่คลื่นมนตราให้สอดคล้องกับผนึก',
        type: 'roll',
        tag: '[INT DC 12]',
        rollRequest: {
          id: 'roll_seal_wizard',
          reasonEn: 'Deciphering the arcane oscillation frequency to unlock the glyphs',
          reasonTh: 'ถอดรหัสคลื่นความถี่สั่นพ้องเพื่อปลดผนึกอักขระเวท',
          abilityKey: 'int',
          dc: 12,
          onSuccessNodeId: 'broken_seal_arcane_success',
          onFailureNodeId: 'broken_seal_arcane_fail_forward'
        }
      },
      {
        id: 'c_seal_rog',
        textEn: '[Rogue / Dexterity] Pick the intricate three-tumbler dwarven lock',
        textTh: '[โร้ก/DEX] สะเดาะกลอนสามชั้นอันซับซ้อนของช่างคนแคระ',
        type: 'roll',
        tag: '[DEX DC 13]',
        rollRequest: {
          id: 'roll_seal_rogue',
          reasonEn: 'Delicately manipulating the internal adamantine pins',
          reasonTh: 'ใช้เหล็กสะเดาะเลื่อนสลักกลไกอดามันไทน์ภายใน',
          abilityKey: 'dex',
          dc: 13,
          onSuccessNodeId: 'broken_seal_rogue_success',
          onFailureNodeId: 'broken_seal_rogue_fail_forward'
        }
      },
      {
        id: 'c_seal_cle',
        textEn: '[Cleric / Holy] Consecrate and dissolve the corrupted slime binding the hinges',
        textTh: '[เคลริก/ศักดิ์สิทธิ์] สวดภาวนาชำระล้างเมือกทมิฬที่เกาะกุมบานพับ',
        type: 'roll',
        tag: '[WIS DC 11]',
        rollRequest: {
          id: 'roll_seal_cleric',
          reasonEn: 'Channeling radiant light to burn away void corruption',
          reasonTh: 'อัญเชิญแสงศักดิ์สิทธิ์เผาผลาญไอพิษแห่งความมืด',
          abilityKey: 'wis',
          dc: 11,
          onSuccessNodeId: 'broken_seal_cleric_success',
          onFailureNodeId: 'broken_seal_cleric_fail_forward'
        }
      },
      {
        id: 'c_seal_fig',
        textEn: '[Fighter / Strength] Batter the rusted hinges with a shielded sledge breach',
        textTh: '[ไฟเตอร์/STR] ใช้โล่หนาและค้อนกระแทกทำลายบานพับขึ้นสนิม',
        type: 'roll',
        tag: '[STR DC 13]',
        rollRequest: {
          id: 'roll_seal_fighter',
          reasonEn: 'Forcing the massive vault door open through sheer athletic power',
          reasonTh: 'ออกแรงมหาศาลกระแทกประตูนิรภัยให้เปิดออก',
          abilityKey: 'str',
          dc: 13,
          onSuccessNodeId: 'broken_seal_fighter_success',
          onFailureNodeId: 'broken_seal_fighter_fail_forward'
        }
      },
      {
        id: 'c_seal_syndicate',
        textEn: '[Black Hollow Key] Unlock secret maintenance bypass (Requires Syndicate Rep >= 10)',
        textTh: '[กุญแจสมาคมเงามืด] ใช้ดอกกุญแจลับเปิดช่องระบายน้ำฉุกเฉิน (ต้องการชื่อเสียงโจร >= 10)',
        type: 'narrative',
        requiredCondition: (state) => (state.reputation.outlaws || 0) >= 10,
        nextNodeId: 'broken_seal_syndicate_success'
      },
      {
        id: 'c_seal_scholar',
        textEn: '[Scholar Lore] Recite the ancient draconic phonetic bypass phrases',
        textTh: '[ภูมิหลังนักวิชาการ] เอ่ยรหัสผ่านภาษาโบราณตามที่สลักไว้บนศิลาเอก',
        type: 'roll',
        tag: '[INT DC 11]',
        rollRequest: {
          id: 'roll_seal_scholar',
          reasonEn: 'Translating archaic celestial script accurately',
          reasonTh: 'แปลและอ่านออกเสียงอักขระโบราณอย่างถูกต้อง',
          abilityKey: 'int',
          dc: 11,
          onSuccessNodeId: 'broken_seal_scholar_success',
          onFailureNodeId: 'broken_seal_arcane_fail_forward'
        }
      }
    ]
  },

  'broken_seal_arcane_success': {
    id: 'broken_seal_arcane_success',
    act: 2,
    chapter: 1,
    sceneNameEn: 'Harmonic Attunement Triumph',
    sceneNameTh: 'การปรับคลื่นเวทมนตร์สำเร็จอย่างหมดจด',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '✨',
    narrationEn: 'You close your eyes and hum a gentle counter-frequency. The screaming aether plasma stabilizes into a serene blue glow. The glowing runes chime in perfect octaves, and the colossal adamantine doors slide open smoothly on oiled bearings!',
    narrationTh: 'คุณหลับตาลงและถ่ายทอดคลื่นเวทหักล้างอย่างนุ่มนวล พลาสมาเอเธอร์ที่เคยสั่นไหวรุนแรงสงบลงเป็นแสงสีครามนิ่งสงบ อักขระเวทส่งเสียงกังวานไพเราะ และประตูเหล็กหนาเลื่อนเปิดออกอย่างไร้เสียง!',
    background: 'night_dungeon',
    weather: 'clear',
    bgmMood: 'victory',
    choices: [
      {
        id: 'c_enter_core_chamber_arcane',
        textEn: 'Step inside the Aether Nexus Core Chamber',
        textTh: 'ก้าวเข้าสู่ห้องแกนกลางเอเธอร์เน็กซัส',
        type: 'narrative',
        nextNodeId: 'broken_seal_chamber_core'
      }
    ]
  },

  'broken_seal_arcane_fail_forward': {
    id: 'broken_seal_arcane_fail_forward',
    act: 2,
    chapter: 1,
    sceneNameEn: 'Arcane Backlash (Fail-Forward)',
    sceneNameTh: 'คลื่นสะท้อนกลับ (ผ่านโดยมีเงื่อนไข)',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '⚡',
    narrationEn: 'Your attunement wobbles! A burst of ozone and blue lightning arcs across your chest. The surge drains 10 MP and shocks your party for 8 damage, but the chaotic overload shatters the central locking crystal, forcing the doors ajar!',
    narrationTh: 'การควบคุมคลื่นเวทของคุณคลาดเคลื่อนเล็กน้อย! สายฟ้าเอเธอร์สีครามฟาดเปรี้ยงใส่แผงอก สูบมานาไป 10 MP และสร้างความเสียหาย 8 แต้ม ทว่าพลังระเบิดที่ล้นทะลักได้ทำให้ผลึกสลักแตกกระจาย และผลักประตูให้เปิดอ้าออก!',
    background: 'night_dungeon',
    weather: 'aether_sparks',
    bgmMood: 'tension',
    onEnter: (state) => ({
      player: {
        ...state.player,
        hp: Math.max(1, state.player.hp - 8),
        mp: Math.max(0, state.player.mp - 10)
      }
    }),
    choices: [
      {
        id: 'c_enter_core_chamber_backlash',
        textEn: 'Shake off the shock and slip through the cracked doors',
        textTh: 'สะบัดความชาออกจากตัวแล้วแทรกตัวผ่านประตูเข้าไป',
        type: 'narrative',
        nextNodeId: 'broken_seal_chamber_core'
      }
    ]
  },

  'broken_seal_rogue_success': {
    id: 'broken_seal_rogue_success',
    act: 2,
    chapter: 1,
    sceneNameEn: 'Master Locksmith Bypass',
    sceneNameTh: 'ฝีมือสะเดาะกลอนชั้นครู',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🗝️',
    narrationEn: 'Click... click... clack! With surgeon-like precision, your picks coax the three dwarven tumblers into alignment. Not a single ward triggers as the heavy counterweights swing the portal wide open.',
    narrationTh: 'คลิก... คลิก... แก๊ก! ด้วยความประณีตระดับมืออาชีพ เหล็กสะเดาะของคุณเลื่อนสลักคนแคระทั้งสามชั้นลงล็อกโดยสมบูรณ์ ไม่มีกับดักหรือสัญญาณเตือนใดถูกกระตุ้น ประตูเปิดกว้างอย่างราบรื่น',
    background: 'night_dungeon',
    weather: 'clear',
    bgmMood: 'victory',
    choices: [
      {
        id: 'c_enter_core_chamber_rogue',
        textEn: 'Slip into the Core Chamber unseen',
        textTh: 'ลอบเร้นเข้าสู่ห้องแกนกลางอย่างเงียบกริบ',
        type: 'narrative',
        nextNodeId: 'broken_seal_chamber_core'
      }
    ]
  },

  'broken_seal_rogue_fail_forward': {
    id: 'broken_seal_rogue_fail_forward',
    act: 2,
    chapter: 1,
    sceneNameEn: 'Broken Pick & Alarm (Fail-Forward)',
    sceneNameTh: 'เหล็กสะเดาะหักและสัญญาณเตือนภัย',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🚨',
    narrationEn: 'SNAP! The final tungsten pick snaps inside the lock housing. You frantically jam a crowbar into the seam, wrenching the bolt free (-15 Gold worth of ruined tools). An iron siren clangs through the corridors, but the entrance is breached!',
    narrationTh: 'เป๊าะ! เหล็กสะเดาะหักคาอยู่ในรูกลอน คุณตัดสินใจใช้ชะแลงงัดกระแทกจนสลักหลุดออก (สูญเสียอุปกรณ์มูลค่า 15G) แม้เสียงไซเรนโลหะจะดังลั่นก้องทางเดิน แต่ประตูก็ถูกเปิดออกแล้ว!',
    background: 'night_dungeon',
    weather: 'darkness',
    bgmMood: 'tension',
    onEnter: (state) => ({
      player: {
        ...state.player,
        gold: Math.max(0, state.player.gold - 15)
      },
      storyFlags: { ...state.storyFlags, vaultAlarmRaised: true }
    }),
    choices: [
      {
        id: 'c_enter_core_chamber_alarm',
        textEn: 'Hurry through before automated sentries converge',
        textTh: 'รีบเข้าไปข้างในก่อนที่องครักษ์กลไกจะมารวมตัว',
        type: 'narrative',
        nextNodeId: 'broken_seal_chamber_core'
      }
    ]
  },

  'broken_seal_cleric_success': {
    id: 'broken_seal_cleric_success',
    act: 2,
    chapter: 1,
    sceneNameEn: 'Sacred Purification',
    sceneNameTh: 'การชำระล้างศักดิ์สิทธิ์',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '✨',
    narrationEn: 'Radiant golden warmth pours from your holy symbol. The void corruption hisses, vaporizing into white steam. Blessed glyphs flare on the archway, welcoming your righteous party inside.',
    narrationTh: 'ไออุ่นสีทองเปล่งประกายจากสัญลักษณ์ศักดิ์สิทธิ์ของคุณ เมือกทมิฬส่งเสียงฟู่และระเหยกลายเป็นไอขาว อักขระที่ได้รับการอวยพรสว่างวาบเชื้อเชิญปาร์ตี้ของคุณเข้าสู่ภายใน',
    background: 'night_dungeon',
    weather: 'clear',
    bgmMood: 'peaceful',
    choices: [
      {
        id: 'c_enter_core_chamber_cleric',
        textEn: 'Enter the sanctified Core Chamber',
        textTh: 'ก้าวเข้าสู่ห้องแกนกลางที่ได้รับการชำระล้าง',
        type: 'narrative',
        nextNodeId: 'broken_seal_chamber_core'
      }
    ]
  },

  'broken_seal_cleric_fail_forward': {
    id: 'broken_seal_cleric_fail_forward',
    act: 2,
    chapter: 1,
    sceneNameEn: 'Purifying Trial (Fail-Forward)',
    sceneNameTh: 'บททดสอบแห่งการชำระล้าง',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🕯️',
    narrationEn: 'The corruption resists your prayers, unleashing a stinging miasma before disintegrating. You suffer 6 necrotic burn damage, but the hinges yield and the doors part.',
    narrationTh: 'ความมืดพยายามขัดขืนบทสวด พ่นละอองพิษเฉียบพลันใส่คุณทำให้เสียเลือด 6 HP ก่อนจะสลายตัวไป ประตูหินคลายตัวและเปิดออกให้ผ่านไปได้',
    background: 'night_dungeon',
    weather: 'mist',
    bgmMood: 'tension',
    onEnter: (state) => ({
      player: { ...state.player, hp: Math.max(1, state.player.hp - 6) }
    }),
    choices: [
      {
        id: 'c_enter_core_chamber_cleric_ff',
        textEn: 'Press on into the chamber',
        textTh: 'ก้าวเดินต่อเข้าสู่ห้องแกนกลาง',
        type: 'narrative',
        nextNodeId: 'broken_seal_chamber_core'
      }
    ]
  },

  'broken_seal_fighter_success': {
    id: 'broken_seal_fighter_success',
    act: 2,
    chapter: 1,
    sceneNameEn: 'Vanguard Breach',
    sceneNameTh: 'การบุกทะลวงของแถวหน้า',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🛡️',
    narrationEn: 'With a roar of martial discipline, you smash your steel bulwark against the weakened hinge pins. Stone dust showers down as the heavy portal groans and falls back with a resounding crash!',
    narrationTh: 'ด้วยเสียงคำรามแห่งระเบียบวินัยนักรบ คุณกระแทกโล่เหล็กกล้าเข้าใส่สลักบานพับที่ผุกร่อน เศษหินร่วงกราวขณะที่ประตูยักษ์เปิดอ้าออกด้วยเสียงดังกึกก้อง!',
    background: 'night_dungeon',
    weather: 'clear',
    bgmMood: 'victory',
    choices: [
      {
        id: 'c_enter_core_chamber_fighter',
        textEn: 'March through the shattered portal',
        textTh: 'เดินทัพผ่านซากประตูเข้าไป',
        type: 'narrative',
        nextNodeId: 'broken_seal_chamber_core'
      }
    ]
  },

  'broken_seal_fighter_fail_forward': {
    id: 'broken_seal_fighter_fail_forward',
    act: 2,
    chapter: 1,
    sceneNameEn: 'Dented Bulwark (Fail-Forward)',
    sceneNameTh: 'โล่บุบจากการปะทะ (ผ่านโดยมีเงื่อนไข)',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🔨',
    narrationEn: 'The impact jars your shoulders and leaves a deep dent in your shield rim (-1 AC until your next camp rest). But your raw persistence pays off: the rusted bolts buckle and the gates break open.',
    narrationTh: 'แรงปะทะสะเทือนไปถึงหัวไหล่และทำให้ขอบโล่ของคุณบุบลง (-1 AC จนกว่าจะได้พักแรม) แต่ความมุ่งมั่นของคุณสัมฤทธิ์ผล สลักขึ้นสนิมหักสะบั้นและประตูเปิดออก',
    background: 'night_dungeon',
    weather: 'clear',
    bgmMood: 'tension',
    choices: [
      {
        id: 'c_enter_core_chamber_fig_ff',
        textEn: 'Catch your breath and advance into the core',
        textTh: 'สูดหายใจลึกแล้วเดินหน้าเข้าสู่ห้องแกนกลาง',
        type: 'narrative',
        nextNodeId: 'broken_seal_chamber_core'
      }
    ]
  },

  'broken_seal_syndicate_success': {
    id: 'broken_seal_syndicate_success',
    act: 2,
    chapter: 1,
    sceneNameEn: 'Syndicate Contraband Bypass',
    sceneNameTh: 'ช่องทางลับของสมาคมเงามืด',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🗝️',
    narrationEn: 'You produce the black iron key stamped with the Baron’s signet and insert it into a disguised drainage grate. A hidden stone counterweight shifts, revealing a dry maintenance tunnel that leads directly behind the reinforced vault doors!',
    narrationTh: 'คุณหยิบกุญแจเหล็กดำประทับตราของบารอนเสียบเข้ากับช่องตะแกรงระบายน้ำที่พรางตัวไว้ กลไกถ่วงน้ำหนักทำงาน เผยอุโมงค์บำรุงรักษาแห้งที่พาปาร์ตี้อ้อมผ่านประตูนิมิตเข้าสู่ห้องแกนกลางโดยตรง!',
    background: 'night_dungeon',
    weather: 'clear',
    bgmMood: 'mystery',
    choices: [
      {
        id: 'c_enter_core_chamber_syn',
        textEn: 'Emerge inside the Core Chamber via the secret sluice',
        textTh: 'ก้าวออกจากอุโมงค์ลับเข้าสู่ห้องแกนกลาง',
        type: 'narrative',
        nextNodeId: 'broken_seal_chamber_core'
      }
    ]
  },

  'broken_seal_scholar_success': {
    id: 'broken_seal_scholar_success',
    act: 2,
    chapter: 1,
    sceneNameEn: 'Words of the First Archons',
    sceneNameTh: 'วจนะแห่งปฐมอัครมหาจารย์',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '📜',
    narrationEn: 'You trace the ancient draconic phonetic runes carved on the lintel: "Aeth-Vaelon Cor-Kalis". As you speak the phrase aloud, the crystalline network chimes in recognition, disarming every trap and sliding open the gates.',
    narrationTh: 'คุณลูบไล้อักขระมังกรโบราณบนกรอบประตู: "เอธ-วาเอลอน คอร์-คาลิส" เมื่อคุณเปล่งเสียงวจนะนี้อย่างถูกต้อง โครงข่ายคริสตัลตอบรับทันที กับดักทั้งหมดถูกปลด และประตูเลื่อนเปิดอย่างสง่างาม',
    background: 'night_dungeon',
    weather: 'clear',
    bgmMood: 'peaceful',
    choices: [
      {
        id: 'c_enter_core_chamber_scholar',
        textEn: 'Step gracefully into the Nexus Chamber',
        textTh: 'ก้าวเข้าสู่ห้องเน็กซัสอย่างสง่างาม',
        type: 'narrative',
        nextNodeId: 'broken_seal_chamber_core'
      }
    ]
  },

  'broken_seal_chamber_core': {
    id: 'broken_seal_chamber_core',
    act: 2,
    chapter: 1,
    sceneNameEn: 'The Broken Nexus Core',
    sceneNameTh: 'แกนกลางเน็กซัสที่แตกร้าว',
    speakerEn: 'Dungeon Master',
    speakerTh: 'ผู้ดำเนินเรื่องราว',
    speakerPortrait: '🔮',
    narrationEn: 'You stand in a vast domed chamber. At the center levitates the Great Aether Seal—a spinning gyro of sapphire crystal rings fractured by creeping fissures. Raw celestial magic floods the room, awaiting calibration.\n\nThree distinct fates lie in the party’s hands:',
    narrationTh: 'คุณยืนอยู่ใจกลางห้องโถงทรงโดมอันโอ่อ่า ตรงกลางมีมหาผนึกเอเธอร์ลอยเคว้งอยู่—วงแหวนผลึกแซฟไฟร์สามชั้นที่กำลังหมุนวนแต่มีรอยแตกร้าวลึก พลังงานเวทมนตร์สวรรค์อันบริสุทธิ์ไหลทะลักออกมา รอคอยการปรับสมดุล\n\nการตัดสินใจขั้นสูงสุดตกอยู่ในมือปาร์ตี้ของคุณ:',
    background: 'crystal_grove',
    weather: 'aether_sparks',
    bgmMood: 'tension',
    choices: [
      {
        id: 'c_seal_decision_guild',
        textEn: '[Adventurers Guild] Dedicate the repaired Seal to Guild Protection (+30 Guild, -15 Outlaws, Sunforged Weapon)',
        textTh: '[กิลด์นักผจญภัย] มอบสิทธิ์การดูแลผนึกให้กิลด์นักผจญภัย (+30 กิลด์, -15 โจร, ปลดล็อกอาวุธสุริยัน)',
        type: 'narrative',
        nextNodeId: 'broken_seal_resolve_guild'
      },
      {
        id: 'c_seal_decision_syndicate',
        textEn: '[Black Hollow Syndicate] Sell a siphon conduit to the Syndicate (+35 Outlaws, -20 Guild, 250 Gold, Eclipse Dagger)',
        textTh: '[สมาคมเงามืด] แอบต่อท่อถ่ายเทพลังงานขายให้สมาคมเงามืด (+35 โจร, -20 กิลด์, 250G, กริชคราส)',
        type: 'narrative',
        nextNodeId: 'broken_seal_resolve_syndicate'
      },
      {
        id: 'c_seal_decision_village',
        textEn: '[Eldermoor Villagers] Channel the purified font to warm Eldermoor forever (+35 Village, +25 Aether Resonance)',
        textTh: '[ชาวบ้านเอลเดอร์มัวร์] น้อมนำพลังงานบริสุทธิ์ไปหล่อเลี้ยงและปกป้องหมู่บ้าน (+35 หมู่บ้าน, +25 พลังเอเธอร์)',
        type: 'narrative',
        nextNodeId: 'broken_seal_resolve_village'
      }
    ]
  },

  'broken_seal_resolve_guild': {
    id: 'broken_seal_resolve_guild',
    act: 2,
    chapter: 1,
    sceneNameEn: 'The Wardens of the Citadel',
    sceneNameTh: 'ผู้พิทักษ์แห่งปราการ',
    speakerEn: 'Guildmaster Valdis',
    speakerTh: 'กิลด์มาสเตอร์วัลดิส',
    speakerPortrait: '🛡️',
    narrationEn: '"An exemplary victory for the realm!" Valdis proclaims as guild engineers anchor heavy brass stabilizers onto the seal. "The Adventurers Guild officially names your party Champions of the Seal. Elite gear is now unlocked in the Guild Armory!"',
    narrationTh: '"ชัยชนะอันเป็นแบบอย่างแก่ปวงชน!" วัลดิสประกาศก้องขณะที่วิศวกรของกิลด์ติดตั้งเสาค้ำยันทัศนูปกรณ์เข้ากับผนึก "กิลด์นักผจญภัยขอแต่งตั้งปาร์ตี้ของท่านเป็นวีรบุรุษแห่งมหาผนึก คลังสรรพาวุธระดับสูงเปิดให้ท่านใช้งานได้ทันที!"',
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
          consequenceEn: 'Guild fortified the seal and stationed knights. Guild armory unlocked, but Syndicate holds a grudge.',
          consequenceTh: 'กิลด์ตั้งกองกำลังปกป้องผนึก คลังอาวุธกิลด์เปิดเต็มรูปแบบ แต่สมาคมเงามืดไม่พอใจ'
        };
      }
      return {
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
        textEn: 'Return to the Guild Outpost as celebrated champions',
        textTh: 'กลับสู่ที่ทำการกิลด์ในฐานะแชมเปียนผู้ยิ่งใหญ่',
        type: 'narrative',
        nextNodeId: 'guild_outpost_arrival'
      }
    ]
  },

  'broken_seal_resolve_syndicate': {
    id: 'broken_seal_resolve_syndicate',
    act: 2,
    chapter: 1,
    sceneNameEn: 'Black Market Conduit',
    sceneNameTh: 'ช่องทางส่งกำลังตลาดมืด',
    speakerEn: 'The Whispering Baron',
    speakerTh: 'บารอนผู้กระซิบ',
    speakerPortrait: '🗡️',
    narrationEn: '"Exquisite pragmatism," the Baron whispers as rogue artificers tap an invisible conduit to the subterranean grid. "The Syndicate now controls the purest power market on the continent. Enjoy your riches—and access to our contraband armory!"',
    narrationTh: '"ความเฉียบแหลมที่ยอดเยี่ยม" บารอนกระซิบขณะที่ช่างกลนอกกฎหมายต่อท่อส่งพลังงานลับเข้าสู่โครงข่ายใต้ดิน "บัดนี้สมาคมเป็นผู้กุมตลาดพลังงานบริสุทธิ์ที่สุดในทวีป ขอให้ท่านเพลิดเพลินกับทรัพย์สิน—และคลังสินค้าเถื่อนของเรา!"',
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
          consequenceEn: 'Syndicate established black market aether pipeline (+35 Outlaws Rep, 250 Gold). Guild relations strained.',
          consequenceTh: 'สมาคมเงามืดควบคุมท่อส่งพลังงานตลาดมืด (+35 โจร, 250G) ความสัมพันธ์กับกิลด์ตึงเครียด'
        };
      }
      return {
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
        textEn: 'Return to the village tavern with your spoils',
        textTh: 'กลับสู่โรงเตี๊ยมหมู่บ้านพร้อมทรัพย์สินและของตอบแทน',
        type: 'narrative',
        nextNodeId: 'village_hub'
      }
    ]
  },

  'broken_seal_resolve_village': {
    id: 'broken_seal_resolve_village',
    act: 2,
    chapter: 1,
    sceneNameEn: 'The Font of Renewal',
    sceneNameTh: 'ตาน้ำพุแห่งการฟื้นฟู',
    speakerEn: 'Elder Oakhaven',
    speakerTh: 'ผู้เฒ่าโอ๊คฮาเวน',
    speakerPortrait: '🌿',
    narrationEn: 'A warm cerulean glow radiates across the valley. Crops bloom overnight, hearths blaze with gentle warmth, and the weeping mist permanently disperses from Eldermoor. Elder Oakhaven clasps your hands in tears of boundless joy.\n\n"You did not hoard this power for war or greed. You gave life back to the land. Eldermoor will sing your names for generations!"',
    narrationTh: 'ไออุ่นสีครามแผ่ซ่านไปทั่วหุบเขา พืชผลในไร่เบ่งบานชั่วข้ามคืน เตาผิงในบ้านทุกหลังสว่างไสวด้วยความอบอุ่น และหมอกพิษสลายไปจากเอลเดอร์มัวร์ตลอดกาล ผู้เฒ่าโอ๊คฮาเวนกุมมือคุณด้วยน้ำตาแห่งความสุขล้นพ้น\n\n"พวกท่านมิได้กักตุนพลังนี้เพื่อสงครามหรือความโลภ แต่ได้คืนชีวิตให้แก่แผ่นดิน ชาวเอลเดอร์มัวร์จะขับขานชื่อของพวกท่านสืบไปชั่วลูกชั่วหลาน!"',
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
          consequenceEn: 'Eldermoor Village transformed into a prosperous haven (+35 Village Rep, +25 Aether Resonance).',
          consequenceTh: 'เอลเดอร์มัวร์กลายเป็นเมืองที่รุ่งเรืองและปลอดภัย (+35 ชื่อเสียงหมู่บ้าน, +25 พลังเอเธอร์)'
        };
      }
      return {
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
        textEn: 'Celebrate with the grateful villagers in the square',
        textTh: 'ร่วมเฉลิมฉลองกับชาวบ้านที่ลานกลางหมู่บ้าน',
        type: 'narrative',
        nextNodeId: 'village_hub'
      }
    ]
  }
};

