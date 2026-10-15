/**
 * Chronicles of Aetheria - Data-driven Stage Definitions Registry (30+ Stages)
 * Scales seamlessly up to 100+ stages across Eldermoor, Aetherwood, Guild Outpost,
 * Black Hollow, Ancient Ruins, Sunken Dungeon, Corrupted Scar, and Contextual Encounters.
 */

import { StageDefinition } from '../types/stage';

export const STAGE_REGISTRY: Record<string, StageDefinition> = {
  // =========================================================================
  // 1. ELDERMOOR VILLAGE REGION (5+ STAGES)
  // =========================================================================

  'stage_eldermoor_square': {
    id: 'stage_eldermoor_square',
    regionId: 'eldermoor',
    locationId: 'loc_eldermoor_square',
    titleEn: 'Eldermoor Town Square & Bounties',
    titleTh: 'ลานจัตุรัสกลางหมู่บ้านเอลเดอร์มัวร์',
    descriptionEn: 'Smoke curls from timber chimneys as villagers and itinerant merchants gather around the ancient oak well. The town notice board flutters with bounties for lost timber cutters and crystal beast warnings.',
    descriptionTh: 'ควันไฟลอยกรุ่นจากปล่องไฟบ้านไม้ ขณะที่ชาวบ้านและพ่อค้าเร่มาชุมนุมกันรอบบ่อน้ำโอ๊คโบราณ ป้ายประกาศงานจ้างวานส่งเสียงกระพือตามลม มีทั้งภารกิจตามหาคนตัดไม้ที่สูญหายและคำเตือนเรื่องสัตว์ร้ายผลึกคราม',
    stageType: 'social',
    background: 'eldermoor_village',
    speakerEn: 'Town Crier Hal',
    speakerTh: 'ฮัล โฆษกประจำหมู่บ้าน',
    speakerPortrait: '📢',
    bgmMood: 'peaceful',
    repeatable: true,
    objectivesEn: ['Check the local notice board', 'Converse with locals and gather rumors'],
    objectivesTh: ['ตรวจสอบป้ายประกาศงานจ้างวาน', 'พูดคุยกับชาวบ้านและรับฟังข่าวลือ'],
    companionPerceptions: [
      {
        companionId: 'valen',
        commentEn: 'These folk look anxious. We should speak to Elder Oakhaven or reinforce their palisades.',
        commentTh: 'ชาวบ้านที่นี่ดูกระวนกระวายใจยิ่งนัก เราควรไปปรึกษาผู้เฒ่าโอ๊คฮาเวนหรือช่วยเสริมค่ายป้องกัน'
      },
      {
        companionId: 'lyra',
        commentEn: 'The scent of roasted acorns masks the creeping stench of tainted aether on the wind.',
        commentTh: 'กลิ่นหอมของลูกโอ๊คคั่วไม่อาจกลบกลิ่นเหม็นอับของไอเอเธอร์แปดเปื้อนที่ลอยมาตามลมได้เลย'
      }
    ],
    availableChoices: [
      {
        id: 'c_square_inspect_board',
        textEn: '[Investigation] Examine the highest-priority bounty contract',
        textTh: '[สืบสวน] ตรวจสอบใบประกาศค่าหัวที่มีความสำคัญสูงสุด',
        tag: '[INT DC 10]',
        icon: '🔍',
        hideIfConsumed: true,
        diceCheck: {
          abilityKey: 'int',
          dc: 10,
          descriptionEn: 'Deciphering cryptic markings on the notice board',
          descriptionTh: 'วิเคราะห์รหัสและลายมือหวัดบนใบประกาศเพื่อจับสังเกตเบาะแส'
        },
        successOutcome: {
          narrativeEn: 'You uncover a secret sub-contract signed with a falcon wax seal: The Guild has placed an urgent bounty on corrupted aether shards (+10 Guild Rep).',
          narrativeTh: 'คุณสังเกตเห็นตราประทับขี้ผึ้งรูปเหยี่ยวซ่อนอยู่: กิลด์นักผจญภัยกำลังต้องการตัวอย่างผลึกเอเธอร์อย่างเร่งด่วน พร้อมเงินรางวัลพิเศษ (+10 กิลด์)',
          nextStageId: 'stage_guild_bounty_board',
          rewards: { xp: 40, gold: 20 },
          factionEffects: [{ factionId: 'guild', change: 10 }],
          unlocks: { stages: ['stage_guild_bounty_board'] }
        },
        failureOutcome: {
          narrativeEn: 'The parchment is smudged with rain and soot. You only grasp the general direction towards the eastern forest edge.',
          narrativeTh: 'กระดาษเปียกฝนและเปื้อนเขม่าไฟ คุณจับใจความได้เพียงว่าเป้าหมายอยู่ในป่าทิศตะวันออก',
          failForward: 'Fail-Forward: No dead end. You gain the trail direction regardless, but miss the guild bonus.'
        }
      },
      {
        id: 'c_square_aid_villagers',
        textEn: '[Charisma] Reassure the gathered crowd and volunteer to hunt the beasts',
        textTh: '[เสน่ห์บารมี] กล่าวปลอบขวัญชาวบ้านและอาสาออกล่าสัตว์ร้าย',
        tag: '[CHA DC 12]',
        icon: '👑',
        diceCheck: {
          abilityKey: 'cha',
          dc: 12,
          descriptionEn: 'Inspiring courage in the terrified villagers',
          descriptionTh: 'กล่าวสุนทรพจน์ปลุกขวัญและกำลังใจแก่ชาวบ้านที่กำลังหวาดกลัว'
        },
        successOutcome: {
          narrativeEn: 'Cheered by your resolute voice, local bakers hand you fresh crusty bread and an herbal draught (+15 Village Rep).',
          narrativeTh: 'ชาวบ้านมีขวัญกำลังใจขึ้นอย่างเห็นได้ชัด แม่ค้านำขนมปังอบใหม่และยาบำรุงมามอบให้แก่ปาร์ตี้ของคุณ (+15 ชื่อเสียงชาวบ้าน)',
          rewards: { xp: 50, items: ['potion_health'] },
          factionEffects: [{ factionId: 'village', change: 15 }],
          worldStateEffects: { villageStatus: 'saved' }
        },
        failureOutcome: {
          narrativeEn: 'A cynical blacksmith scoffs at your words, demanding real deeds instead of rhetoric. But an elder quietly slips you directions to the wellspring.',
          narrativeTh: 'ช่างตีเหล็กหัวเราะเยาะในคำพูด ทว่าหญิงชราคนหนึ่งแอบกระซิบบอกทางไปยังบ่อน้ำที่มีเรื่องผิดปกติ',
          nextStageId: 'stage_eldermoor_investigate_wells',
          failForward: 'Fail-Forward: Your words fall flat, but an elderly villager points you toward the wellspring investigation.'
        }
      },
      {
        id: 'c_square_visit_elder',
        textEn: 'Walk to the Elder Council Chamber to meet Elder Oakhaven',
        textTh: 'เดินตรงไปยังหอประชุมผู้เฒ่าโอ๊คฮาเวน',
        icon: '🏛️',
        successOutcome: {
          narrativeEn: 'You ascend the wooden steps to the council hall, where solemn voices murmur behind heavy oak doors.',
          narrativeTh: 'คุณก้าวขึ้นบันไดไม้สู่หอประชุม เสียงปรึกษาหารืออย่างเคร่งเครียดดังแว่วลอดบานประตูโอ๊คหนา',
          nextStageId: 'stage_eldermoor_elder_council'
        }
      },
      {
        id: 'c_square_check_wells',
        textEn: 'Head east toward the apothecary and the shimmering wellspring',
        textTh: 'มุ่งหน้าไปทางทิศตะวันออกเพื่อตรวจดูเรือนสมุนไพรและบ่อน้ำ',
        icon: '🧪',
        successOutcome: {
          narrativeEn: 'A faint blue vapor hovers over the cobblestones as you approach the apothecary gardens.',
          narrativeTh: 'ละอองไอสีฟ้าจางๆ ลอยปกคลุมพื้นหินเมื่อคุณก้าวเข้าสู่สวนสมุนไพรของมิรา',
          nextStageId: 'stage_eldermoor_investigate_wells'
        }
      }
    ]
  },

  'stage_eldermoor_investigate_wells': {
    id: 'stage_eldermoor_investigate_wells',
    regionId: 'eldermoor',
    locationId: 'loc_eldermoor_wells',
    titleEn: 'Investigating the Tainted Wellspring',
    titleTh: 'สืบสวนบ่อน้ำและสายแร่เอเธอร์แปดเปื้อน',
    descriptionEn: 'Mira the herbalist stands beside the stone bucket crank, weeping softly. The water drawn from thirty paces deep sparkles with violet crystalline sludge. The village livestock has begun falling violently ill.',
    descriptionTh: 'มิรา นักสมุนไพรยืนอยู่ข้างรอกถังน้ำหินด้วยสีหน้ากังวล น้ำที่สาวขึ้นมาจากก้นบ่อลึกสามสิบก้าวมีตะกอนผลึกสีม่วงเปล่งแสงระยิบระยับ สัตว์เลี้ยงในคอกเริ่มล้มป่วยอย่างไม่ทราบสาเหตุ',
    stageType: 'investigation',
    background: 'eldermoor_village',
    speakerEn: 'Mira the Herbalist',
    speakerTh: 'มิรา นักสมุนไพร',
    speakerPortrait: '🌿',
    bgmMood: 'mystery',
    objectivesEn: ['Examine the tainted water sample', 'Purify the well or trace the underground seepage'],
    objectivesTh: ['ตรวจวิเคราะห์ตัวอย่างน้ำปนเปื้อน', 'ชำระล้างบ่อน้ำหรือสืบหาต้นตอตาน้ำใต้ดิน'],
    companionPerceptions: [
      {
        companionId: 'morwenna',
        commentEn: 'This is not natural mineral runoff. Someone placed an aether focus stone beneath the aquifer.',
        commentTh: 'นี่ไม่ใช่แร่ธาตุธรรมชาติไหลซึม... มีใครบางคนจงใจฝังหินสื่อพลังเอเธอร์ไว้ใต้ตาน้ำ'
      }
    ],
    availableChoices: [
      {
        id: 'c_wells_arcane_analysis',
        textEn: '[Arcana / INT] Analyze the chemical and magical resonance of the sediment',
        textTh: '[เวทมนตร์ / INT] วิเคราะห์โครงสร้างเวทมนตร์และสารตกค้างในตะกอนผลึก',
        tag: '[INT DC 13]',
        icon: '🔮',
        diceCheck: {
          abilityKey: 'int',
          dc: 13,
          descriptionEn: 'Detecting the precise ritual frequency of the poison',
          descriptionTh: 'ตรวจวัดคลื่นความถี่ของพิษผลึกที่แทรกซึมในน้ำ'
        },
        successOutcome: {
          narrativeEn: 'Brilliant deduction! You isolate the contaminant as a corrupted residue from the Sunken Citadel. Mira crafts three concentrated antidotes with your guidance.',
          narrativeTh: 'การวิเคราะห์ยอดเยี่ยม! คุณระบุได้ชัดเจนว่าเป็นเศษตะกอนพิษจากปราการซันเคน มิราจึงสามารถปรุงยาต้านพิษเข้มข้นได้สำเร็จ 3 ขวด',
          nextStageId: 'stage_eldermoor_square',
          rewards: { xp: 60, items: ['potion_antidote', 'potion_antidote'] },
          questProgress: {
            questId: 'main_missing_villagers',
            advanceStage: 1,
            completeObjectiveIndex: 0,
            outcome: 'triumph',
            consequenceEn: 'Clean water supply secured; trail to Aetherwood confirmed.',
            consequenceTh: 'ระบบน้ำสะอาดได้รับการคุ้มครอง ยืนยันร่องรอยมุ่งหน้าสู่ป่าเอเธอร์วู้ด'
          },
          worldStateEffects: {
            corruptionChange: -5,
            discoveredClueId: 'clue_glowing_residue',
            legacyDecision: {
              id: 'dec_purified_wells',
              titleEn: 'Purified the Eldermoor Wells',
              titleTh: 'กอบกู้ตาน้ำศักดิ์สิทธิ์เอลเดอร์มัวร์',
              choiceEn: 'Isolated the arcane poison and provided remedies to villagers.',
              choiceTh: 'แยกแยะสารพิษเวทมนตร์และปรุงยารักษาชาวบ้านได้ทันท่วงที',
              consequenceEn: 'Villagers health restored; apothecary prices discounted.',
              consequenceTh: 'ชาวบ้านหายป่วย ราคาสมุนไพรในร้านลดลง 15%'
            }
          }
        },
        failureOutcome: {
          narrativeEn: 'The corrosive vapor singes your nostrils (Party takes 6 Poison Dmg). You still confirm the poison flows from the east forest shrine, pocketing a broken cult vial from the silt.',
          narrativeTh: 'ไอพิษกรดแสบจมูกจนคุณสูดสำลัก (ปาร์ตี้เสียพลังชีวิต 6 HP) แต่ก็พอยืนยันได้ว่าพิษนี้ไหลมาจากแท่นบูชาในป่าทิศตะวันออก ทั้งยังเก็บเศษขวดยาลัทธิจากก้นบ่อมาได้',
          penalties: { hpLoss: 6 },
          nextStageId: 'stage_aetherwood_corrupted_shrine',
          failForward: 'Fail-Forward: You suffer minor poison damage, but successfully discover the lead to the Aetherwood Corrupted Shrine.',
          worldStateEffects: {
            discoveredClueId: 'clue_cult_vial'
          }
        }
      },
      {
        id: 'c_wells_morwenna_cleansing',
        textEn: '[Companion: Morwenna] Channel witch flame to sterilize the cistern',
        textTh: '[เพื่อนร่วมทีม: มอร์เวนนา] ร่ายมนตร์เปลวเพลิงแม่มดเพื่อเผาผลาญสารปนเปื้อนในบ่อ',
        tag: '[Morwenna Ritual]',
        icon: '🔥',
        requiredCompanionId: 'morwenna',
        successOutcome: {
          narrativeEn: 'Morwenna chants ancient hexes into the depths. Violet flames erupt and cleanse the basin. Mira gazes at her with a mix of awe and terror.',
          narrativeTh: 'มอร์เวนนาสวดมนตร์โบราณ เปลวไฟสีม่วงลุกโชติช่วงเผาผลาญตะกอนผลึกจนน้ำกลับมาใสสะอาด มิรามองดูด้วยความทึ่งปนหวาดเกรง',
          rewards: { xp: 50 },
          companionEffects: [{ companionId: 'morwenna', relationshipChange: 15, dialogueEn: 'Childs play. But at least the sheep will live.', dialogueTh: 'เวทพื้นๆ... แต่อย่างน้อยแกะพวกนี้ก็คงไม่ตายแล้วล่ะ' }],
          worldStateEffects: { corruptionChange: -10 }
        }
      }
    ]
  },

  'stage_eldermoor_elder_council': {
    id: 'stage_eldermoor_elder_council',
    regionId: 'eldermoor',
    locationId: 'loc_eldermoor_elder_hall',
    titleEn: 'The Elder Oakhaven Dilemma',
    titleTh: 'การประชุมวิกฤตสภาผู้เฒ่าโอ๊คฮาเวน',
    descriptionEn: 'Elder Oakhaven grips his gnarled oak staff, flanked by worried family heads. Refugees from the eastern homesteads are begging for shelter inside the barricades, but food reserves are dangerously meager.',
    descriptionTh: 'ผู้เฒ่าโอ๊คฮาเวนจับไม้เท้าโอ๊คแน่น ข้างกายมีหัวหน้าครอบครัวยืนโต้เถียงกันอย่างตึงเครียด ผู้ลี้ภัยจากฟาร์มชายป่ากำลังขอร้องให้เปิดค่ายรับพวกเขาเข้ามา ทว่าเสบียงอาหารในหมู่บ้านร่อยหรออย่างน่าใจหาย',
    stageType: 'social',
    background: 'elder_hall',
    speakerEn: 'Elder Oakhaven',
    speakerTh: 'ผู้เฒ่าโอ๊คฮาเวน',
    speakerPortrait: '👴',
    bgmMood: 'tension',
    availableChoices: [
      {
        id: 'c_council_welcome_refugees',
        textEn: '[Wisdom / Persuasion] Open the gates to all refugees and organize shared foraging rations',
        textTh: '[ปรีชาญาณ / โน้มน้าว] เปิดประตูรับผู้ลี้ภัยทุกคน พร้อมจัดเวรยามออกหาเสบียงร่วมกัน',
        tag: '[WIS DC 11]',
        icon: '🤝',
        diceCheck: {
          abilityKey: 'wis',
          dc: 11,
          descriptionEn: 'Unifying the frightened farmers behind a communal plan',
          descriptionTh: 'โน้มน้าวให้ชาวบ้านมองเห็นคุณค่าของการร่วมแรงร่วมใจ'
        },
        successOutcome: {
          narrativeEn: 'The Council embraces your wisdom. The refugees are housed, and their strong hunters pledge their bows to defend Eldermoor (+25 Village Rep).',
          narrativeTh: 'สภาผู้เฒ่ายอมรับคำแนะนำด้วยความซาบซึ้งใจ ผู้ลี้ภัยได้รับการต้อนรับ และนายพรานในกลุ่มผู้ลี้ภัยอาสาช่วยจับธนูลาดตระเวนป้องกันหมู่บ้าน (+25 ชื่อเสียงชาวบ้าน)',
          rewards: { xp: 75 },
          factionEffects: [{ factionId: 'village', change: 25 }],
          worldStateEffects: {
            villageStatus: 'prospering',
            legacyDecision: {
              id: 'dec_sheltered_refugees',
              titleEn: 'Sheltered the Frontier Refugees',
              titleTh: 'เปิดรับผู้ลี้ภัยชายแดน',
              choiceEn: 'Welcomed all homeless refugees into Eldermoor.',
              choiceTh: 'เปิดประตูรับผู้ลี้ภัยทุกคนเข้าสู่ความคุ้มครองของหมู่บ้าน',
              consequenceEn: 'Village manpower boosted; defense against raids increased.',
              consequenceTh: 'กำลังคนในหมู่บ้านเพิ่มขึ้น แนวป้องกันแข็งแกร่งขึ้น'
            }
          }
        },
        failureOutcome: {
          narrativeEn: 'Tempers flare. The elders agree to let women and children enter, but able-bodied men must camp outside under armed watch.',
          narrativeTh: 'การโต้เถียงดำเนินไปอย่างดุเดือด ผู้เฒ่ายอมรับเฉพาะเด็กและสตรีเข้ามาในค่าย ส่วนชายฉกรรจ์ต้องตั้งค่ายอยู่นอกรั้วไม้',
          factionEffects: [{ factionId: 'village', change: 10 }],
          failForward: 'Fail-Forward: Compromised solution. Partial trust gained, no dead end.'
        }
      },
      {
        id: 'c_council_valen_leadership',
        textEn: '[Companion: Valen] Propose a Paladin oath of protection and strict rationing',
        textTh: '[เพื่อนร่วมทีม: วาเลน] ประกาศคำสัตย์ปฏิญาณแห่งอัศวินและจัดสรรเสบียงตามหลักวินัยทหาร',
        tag: '[Valen Command]',
        icon: '🛡️',
        requiredCompanionId: 'valen',
        successOutcome: {
          narrativeEn: 'Valen plants his dawn blade into the timber floor. His resolute vow calms every trembling heart. Order is restored without spilling a single drop of blood.',
          narrativeTh: 'วาเลนปักดาบอรุณรุ่งลงบนพื้นไม้ คำสัตย์อันหนักแน่นของอัศวินทำให้ทุกคนสงบลง ความเป็นระเบียบถูกจัดตั้งขึ้นโดยไม่ต้องสูญเสียเลือดเนื้อ',
          rewards: { xp: 60 },
          companionEffects: [{ companionId: 'valen', relationshipChange: 20, dialogueEn: 'True duty begins with sheltering the helpless.', dialogueTh: 'หน้าที่อันแท้จริงเริ่มต้นจากการปกป้องผู้ไร้ทางสู้' }],
          factionEffects: [{ factionId: 'village', change: 20 }]
        }
      }
    ]
  },

  'stage_eldermoor_market_dispute': {
    id: 'stage_eldermoor_market_dispute',
    regionId: 'eldermoor',
    locationId: 'loc_eldermoor_square',
    titleEn: 'Black Market Smuggler Confrontation',
    titleTh: 'การเผชิญหน้าพ่อค้าเถื่อนแห่งสมาคมเงามืด',
    descriptionEn: 'Near the hay wagons, Barnaby the merchant is engaged in a heated standoff with a cloaked Syndicate fence known as Dirk the Dagger. Dirk is selling illicit monster venoms openly.',
    descriptionTh: 'ใกล้กับเกวียนบรรทุกหญ้าแห้ง บาร์นาบีพ่อค้าเร่กำลังมีปากเสียงรุนแรงกับเดิร์กมีดบิน สายสืบแห่งสมาคมเงามืดแบล็คฮอลโลว์ ที่แอบนำยาพิษและของเถื่อนมาเร่ขายอย่างเปิดเผย',
    stageType: 'faction',
    background: 'eldermoor_village',
    speakerEn: 'Dirk the Dagger',
    speakerTh: 'เดิร์ก มีดบิน',
    speakerPortrait: '🗡️',
    bgmMood: 'tension',
    availableChoices: [
      {
        id: 'c_market_side_barnaby',
        textEn: '[Strength / Intimidation] Drive Dirk and the Syndicate out of the village market',
        textTh: '[พละกำลัง / ข่มขู่] ชักอาวุธขับไล่เดิร์กและสมาคมเงามืดออกจากลานตลาด',
        tag: '[STR DC 12]',
        icon: '⚔️',
        diceCheck: {
          abilityKey: 'str',
          dc: 12,
          descriptionEn: 'Flexing muscle and showing zero tolerance for illegal poisons',
          descriptionTh: 'แสดงแสนยานุภาพและเตือนว่าที่นี่ไม่ต้อนรับพ่อค้าของเถื่อน'
        },
        successOutcome: {
          narrativeEn: 'Dirk spits on the ground, gathers his vials, and sneers: "The Whispering Baron will hear of this." Barnaby is overjoyed (+20 Village, -15 Outlaws).',
          narrativeTh: 'เดิร์กถ่มน้ำลายลงพื้น เก็บขวดยาพิษพร้อมขู่ว่าบารอนต้องได้ยินเรื่องนี้ บาร์นาบีดีใจยกใหญ่และมอบส่วนลดสินค้าให้คุณ (+20 ชาวบ้าน, -15 สมาคมเงามืด)',
          rewards: { xp: 50, gold: 35 },
          factionEffects: [
            { factionId: 'village', change: 20 },
            { factionId: 'outlaws', change: -15 }
          ]
        },
        failureOutcome: {
          narrativeEn: 'Dirk flips a smoke bomb and vanishes into the crowd, leaving a note: "You owe the Syndicate 50 gold for lost merchandise."',
          narrativeTh: 'เดิร์กปาระเบิดควันพรางตัวหนีไปได้ พร้อมทิ้งจดหมายเตือนว่าปาร์ตี้ของคุณติดหนี้สมาคมเงามืด',
          factionEffects: [{ factionId: 'outlaws', change: -10 }],
          failForward: 'Fail-Forward: Dirk slips away, but the market is cleared. Syndicate hostility increases slightly.'
        }
      },
      {
        id: 'c_market_side_syndicate',
        textEn: '[Underworld Deal] Buy Dirk’s contraband sample and establish Syndicate ties',
        textTh: '[ข้อตกลงโลกมืด] ซื้อตัวอย่างสินค้าเถื่อนของเดิร์กและผูกมิตรกับสมาคมเงามืด',
        icon: '🪙',
        companionDisagreement: {
          companionId: 'aria',
          disapprovalPct: 40,
          dialogEn: 'Dealing in lethal poisons with Syndicate outlaws stains our honor and endangers innocent villagers!',
          dialogTh: 'การซื้อขายยาพิษร้ายแรงกับสมาคมเงามืดสร้างมลทินให้แก่เกียรติยศและเป็นอันตรายต่อชาวบ้านผู้บริสุทธิ์!'
        },
        successOutcome: {
          narrativeEn: 'Dirk winks and hands you a phial of Wyvern Venom. He marks the secret pass to Black Hollow on your map (-15 Village, +25 Outlaws).',
          narrativeTh: 'เดิร์กยิ้มกริ่ม ส่งขวดยาพิษไวเวิร์นให้คุณ และขีดเขียนเส้นทางลับสู่หุบผาแบล็คฮอลโลว์ลงในแผนที่ (-15 ชาวบ้าน, +25 สมาคมเงามืด)',
          rewards: { xp: 60, items: ['potion_poison_coating'] },
          factionEffects: [
            { factionId: 'village', change: -15 },
            { factionId: 'outlaws', change: 25 }
          ],
          worldStateEffects: {
            unlockedLocationId: 'black_hollow',
            unlockedShortcutId: 'shortcut_black_hollow'
          },
          unlocks: { locations: ['black_hollow'] }
        }
      }
    ]
  },

  'stage_eldermoor_militia_defense': {
    id: 'stage_eldermoor_militia_defense',
    regionId: 'eldermoor',
    locationId: 'loc_eldermoor_barricades',
    titleEn: 'Fortifying the Northern Timber Palisade',
    titleTh: 'เสริมแนวค่ายปราการไม้ทิศเหนือ',
    descriptionEn: 'The sun dips below the mountains. Screeches of corrupted wolves echo from the tree line. The local militia captain is desperate for experienced fighters to direct the line.',
    descriptionTh: 'พระอาทิตย์ลับขอบฟ้า เสียงหอนโหยหวนของหมาป่าผลึกครามดังสะท้อนออกมาจากแนวป่า ผู้กองกองกำลังอาสาต้องการนักรบผู้มีประสบการณ์มาช่วยบัญชาการแนวตั้งรับด่วน',
    stageType: 'combat',
    background: 'ruins_rain',
    speakerEn: 'Militia Captain Vance',
    speakerTh: 'ผู้กองแวนซ์',
    speakerPortrait: '🛡️',
    bgmMood: 'tension',
    availableChoices: [
      {
        id: 'c_militia_lead_charge',
        textEn: '[Combat Encounter] Lead the vanguard to repel the probing wolf pack',
        textTh: '[การต่อสู้] นำทัพหน้าเข้าปะทะเพื่อขับไล่ฝูงหมาป่าสอดแนม',
        tag: '[Combat vs Shadow Wolves]',
        icon: '⚔️',
        successOutcome: {
          narrativeEn: 'You draw your weapons as glowing red eyes emerge from the mist!',
          narrativeTh: 'คุณชักอาวุธขึ้นประจันหน้า ดวงตาสีแดงฉานนับคู่เริ่มโผล่ออกมาจากสายหมอก!',
          combatEncounter: {
            enemyId: 'shadow_wolf',
            enemyIds: ['shadow_wolf', 'shadow_wolf'],
            onVictoryStageId: 'stage_eldermoor_square'
          }
        }
      },
      {
        id: 'c_militia_set_traps',
        textEn: '[Dexterity / Engineering] Lay spike pits and tar caltrops along the chokepoint',
        textTh: '[ความคล่องแคล่ว / วิศวกรรม] วางกับดักขวากหนามและน้ำมันดินดักซุ่มตรงคอขวด',
        tag: '[DEX DC 11]',
        icon: '⚙️',
        diceCheck: {
          abilityKey: 'dex',
          dc: 11,
          descriptionEn: 'Wiring the tripwires and hidden deadfall timbers',
          descriptionTh: 'ผูกเส้นลวดดักและติดตั้งท่อนไม้ถล่มอย่างแนบเนียน'
        },
        successOutcome: {
          narrativeEn: 'The ambush works brilliantly! When the wolves charge, the deadfall crushes three beasts instantly. The rest flee back into the darkness.',
          narrativeTh: 'กับดักทำงานได้อย่างไร้ที่ติ! เมื่อฝูงหมาป่าพุ่งเข้ามา ท่อนไม้หนามก็ถล่มทับพวกมันทันที ที่เหลือต่างเตลิดหนีกลับเข้าป่าลึก',
          rewards: { xp: 80, gold: 40 },
          factionEffects: [{ factionId: 'village', change: 20 }],
          worldStateEffects: { corruptionChange: -5 }
        },
        failureOutcome: {
          narrativeEn: 'A tripwire snaps early, alerting the pack. They flank around the ditch, forcing an immediate melee skirmish!',
          narrativeTh: 'ลวดดักขาดก่อนเวลา ทำให้ฝูงหมาป่ารู้ตัวและอ้อมมาโจมตีทางปีกข้าง บีบให้ต้องเข้าสู่การต่อสู้ระยะประชิดทันที!',
          combatEncounter: {
            enemyId: 'shadow_wolf',
            onVictoryStageId: 'stage_eldermoor_square'
          },
          failForward: 'Fail-Forward: Trap fails to kill them all, transitioning seamlessly into direct defensive combat.'
        }
      }
    ]
  },

  'stage_eldermoor_festival_hall': {
    id: 'stage_eldermoor_festival_hall',
    regionId: 'eldermoor',
    locationId: 'loc_eldermoor_festival',
    titleEn: 'Harvest Hearth Victory Banquet',
    titleTh: 'งานเลี้ยงฉลองชัยชนะแห่งรวงข้าวเอลเดอร์มัวร์',
    descriptionEn: 'Golden lanterns hang from every timber beam. Roasted boar, honey mead, and fiddlers fill the night with song. The entire village celebrates your triumph.',
    descriptionTh: 'โคมไฟสีทองถูกจุดสว่างไสวทั่วทุกขื่อไม้ กลิ่นหมูป่าอบ น้ำผึ้งหมัก และเสียงไวโอลินขับขานก้องราตรี ชาวบ้านทุกคนร่วมกันเฉลิมฉลองชัยชนะของปาร์ตี้คุณ',
    stageType: 'camp',
    background: 'tavern_warm',
    speakerEn: 'Elder Oakhaven',
    speakerTh: 'ผู้เฒ่าโอ๊คฮาเวน',
    speakerPortrait: '🏆',
    bgmMood: 'victory',
    repeatable: true,
    availableChoices: [
      {
        id: 'c_festival_rest',
        textEn: 'Feast with your companions (Fully restores HP/MP for entire party)',
        textTh: 'ร่วมโต๊ะอาหารกับเพื่อนร่วมทีม (ฟื้นฟู HP/MP เต็มทุกคนในปาร์ตี้)',
        icon: '🍖',
        successOutcome: {
          narrativeEn: 'You laugh, drink, and share war stories until dawn. The party wakes up invigorated and blessed by the community.',
          narrativeTh: 'คุณหัวเราะ ดื่มด่ำ และเล่าเรื่องราวการผจญภัยจนรุ่งสาง ปาร์ตี้ตื่นขึ้นมาด้วยพละกำลังเต็มเปี่ยมและคำอวยพรจากชุมชน',
          rewards: { xp: 50 },
          nextStageId: 'stage_eldermoor_square'
        }
      }
    ]
  },

  // =========================================================================
  // 2. AETHERWOOD CANOPY REGION (5+ STAGES)
  // =========================================================================

  'stage_aetherwood_whispering_grove': {
    id: 'stage_aetherwood_whispering_grove',
    regionId: 'aetherwood',
    locationId: 'loc_aetherwood_grove',
    titleEn: 'The Whispering Grove Crossroads',
    titleTh: 'ทางแยกแห่งดงไม้กระซิบ',
    descriptionEn: 'Mist clings to the forest floor like cold spiderwebs. Deep within the woods, twin paths branch off: one leads toward howling wolves and broken iron cages, the other toward an eerie violet altar.',
    descriptionTh: 'หมอกหนาเกาะผิวดินราวกับใยแมงมุมเย็นเยียบ ทางเดินในป่าแยกออกเป็นสองสาย: สายหนึ่งมุ่งหน้าสู่เสียงหมาป่าหอนและกรงเหล็กหักโค่น อีกสายมุ่งหน้าสู่แสงเรืองรองของแท่นบูชาสีม่วง',
    stageType: 'exploration',
    background: 'forest_mist',
    speakerEn: 'Forest Whispers',
    speakerTh: 'เสียงกระซิบแห่งพงไพร',
    speakerPortrait: '🌲',
    bgmMood: 'mystery',
    companionPerceptions: [
      {
        companionId: 'lyra',
        commentEn: 'Do you see those crushed ferns? A woodcutter ran for his life this morning. We can still save him.',
        commentTh: 'เห็นรอยกิ่งเฟิร์นหักตรงนั้นไหม? มีคนตัดไม้วิ่งหนีเอาชีวิตรอดเมื่อเช้านี้ เรายังตามไปช่วยเขาทัน'
      }
    ],
    availableChoices: [
      {
        id: 'c_aetherwood_follow_tracks',
        textEn: '[Survival / WIS] Track the fresh bootprints and blood trails into the ravine',
        textTh: '[การเอาชีวิตรอด / WIS] แกะรอยรองเท้าบูทและคราบเลือดมุ่งหน้าสู่หุบผา',
        tag: '[WIS DC 11]',
        icon: '🐾',
        diceCheck: {
          abilityKey: 'wis',
          dc: 11,
          descriptionEn: 'Distinguishing human footsteps from hunting wolf claws',
          descriptionTh: 'แยกแยะรอยเท้ามนุษย์ออกจากรอยกรงเล็บหมาป่า'
        },
        successOutcome: {
          narrativeEn: 'You track Tomas the woodsman directly to the captive clearing before the beasts notice you (+Advantage on surprise assault).',
          narrativeTh: 'คุณตามรอยโทมัส คนตัดไม้ ไปจนถึงลานกรงขังได้สำเร็จก่อนที่พวกสัตว์ร้ายจะรู้ตัว (+ได้เปรียบในการจู่โจม)',
          nextStageId: 'stage_aetherwood_captive_woodsman',
          rewards: { xp: 45 }
        },
        failureOutcome: {
          narrativeEn: 'A sudden aether tremor confuses the tracks. You stumble into the clearing just as the alpha growls an alarm!',
          narrativeTh: 'คลื่นพลังเอเธอร์สั่นสะเทือนทำลายร่องรอย คุณพลัดหลุดเข้าไปในลานโล่งจังหวะเดียวกับที่จ่าฝูงหมาป่าส่งเสียงคำรามเตือนภัย!',
          nextStageId: 'stage_aetherwood_captive_woodsman',
          failForward: 'Fail-Forward: You find the captive woodsman, but lost the element of surprise.'
        }
      },
      {
        id: 'c_aetherwood_head_to_shrine',
        textEn: 'Follow the pulsating violet glow toward the ancient aether shrine',
        textTh: 'เดินตามแสงสีม่วงที่เรืองรองมุ่งหน้าสู่แท่นบูชาเอเธอร์โบราณ',
        icon: '🔮',
        successOutcome: {
          narrativeEn: 'The air turns humid and ozone-charged as crystal monoliths loom through the fog.',
          narrativeTh: 'อากาศเริ่มอุ่นชื้นและมีกลิ่นประจุไฟฟ้า เมื่อเสาผลึกโบราณปรากฏขึ้นกลางม่านหมอก',
          nextStageId: 'stage_aetherwood_corrupted_shrine'
        }
      }
    ]
  },

  'stage_aetherwood_crystalline_beast_track': {
    id: 'stage_aetherwood_crystalline_beast_track',
    regionId: 'aetherwood',
    locationId: 'loc_aetherwood_tracks',
    titleEn: 'Hunting the Bloodfang Alpha',
    titleTh: 'ตามล่านักล่าจ่าฝูงบลัดแฟง',
    descriptionEn: 'Deep claw scores scar the ironwood trunks. Blue crystal shards are embedded in the bark. The bloodfang alpha is a terror of muscle and jagged sapphire shards.',
    descriptionTh: 'รอยกรงเล็บลึกฝังบนลำต้นไม้เหล็ก มีเศษผลึกสีน้ำเงินปักคาอยู่ จ่าฝูงบลัดแฟงเป็นอสุรกายร่างยักษ์ที่มีผลึกแซฟไฟร์งอกออกมาจากกระดูกสันหลัง',
    stageType: 'investigation',
    background: 'crystal_grove',
    speakerEn: 'Track Signs',
    speakerTh: 'ร่องรอยการล่า',
    speakerPortrait: '🐺',
    bgmMood: 'tension',
    availableChoices: [
      {
        id: 'c_beast_ambush',
        textEn: '[Stealth / DEX] Conceal yourself in the pine branches for a leaping strike',
        textTh: '[ลอบเร้น / DEX] พรางตัวบนกิ่งสนเพื่อกระโจนโจมตีจากมุมสูง',
        tag: '[DEX DC 12]',
        icon: '🎯',
        diceCheck: {
          abilityKey: 'dex',
          dc: 12,
          descriptionEn: 'Silently positioning yourself downwind of the beast',
          descriptionTh: 'เคลื่อนที่อยู่เหนือลมอย่างไร้เสียงเพื่อไม่ให้มันได้กลิ่น'
        },
        successOutcome: {
          narrativeEn: 'Critical opening! Your surprise plunge shatters its crystal flank guard before combat even begins!',
          narrativeTh: 'จังหวะสังหารสมบูรณ์แบบ! การกระโจนฟันจากมุมอับทำลายเกราะผลึกที่สีข้างของมันตั้งแต่เปิดฉาก!',
          combatEncounter: {
            enemyId: 'bloodfang_alpha',
            onVictoryStageId: 'stage_aetherwood_whispering_grove'
          }
        },
        failureOutcome: {
          narrativeEn: 'A twig snaps underfoot! The beast whirls around with bared fangs!',
          narrativeTh: 'กิ่งไม้หักดังเป๊าะ! อสูรหมาป่าหันขวับกลับมาพร้อมแยกเขี้ยวคมกริบ!',
          combatEncounter: {
            enemyId: 'bloodfang_alpha',
            onVictoryStageId: 'stage_aetherwood_whispering_grove'
          },
          failForward: 'Fail-Forward: You enter direct combat without the surprise bonus.'
        }
      }
    ]
  },

  'stage_aetherwood_captive_woodsman': {
    id: 'stage_aetherwood_captive_woodsman',
    regionId: 'aetherwood',
    locationId: 'loc_aetherwood_camp',
    titleEn: 'Rescue of Tomas the Woodsman',
    titleTh: 'การช่วยเหลือโทมัส คนตัดไม้',
    descriptionEn: 'Tomas is bound with thorn ropes inside a hollow log cage. Two crystal blights and a corrupted wolf prowl around him, snapping their jaws hungrily.',
    descriptionTh: 'โทมัสถูกมัดด้วยเถาวัลย์หนามอยู่ข้างในโพรงไม้ขอนยักษ์ สัตว์ร้ายผลึกครามสองตัวและหมาป่ากำลังเดินวนเวียนรอคอยเวลาขย้ำเหยื่อ',
    stageType: 'combat',
    background: 'forest_mist',
    speakerEn: 'Tomas the Woodsman',
    speakerTh: 'โทมัส คนตัดไม้',
    speakerPortrait: '🪵',
    bgmMood: 'tension',
    availableChoices: [
      {
        id: 'c_captive_charge',
        textEn: '[Direct Assault] Charge the beasts to protect the log cage',
        textTh: '[บุกเข้าประจันหน้า] พุ่งเข้าขวางหน้ากรงไม้เพื่อปกป้องโทมัส',
        icon: '⚔️',
        successOutcome: {
          narrativeEn: 'You shout a battle cry and drive the beasts away from the woodcutter!',
          narrativeTh: 'คุณกู่ร้องเสียงศึกและพุ่งเข้าสกัดกั้นสัตว์ร้ายให้ออกห่างจากโทมัส!',
          combatEncounter: {
            enemyId: 'shadow_wolf',
            enemyIds: ['shadow_wolf', 'crystal_spider'],
            onVictoryStageId: 'stage_aetherwood_tomas_rescued'
          }
        }
      }
    ]
  },

  'stage_aetherwood_tomas_rescued': {
    id: 'stage_aetherwood_tomas_rescued',
    regionId: 'aetherwood',
    locationId: 'loc_aetherwood_camp',
    titleEn: 'Tomas Gratitude & Secret Trail',
    titleTh: 'คำขอบคุณของโทมัสและทางลัดลับ',
    descriptionEn: 'Tomas rubs his bruised wrists and falls to his knees in gratitude. "You saved my life, travelers! Take this key—I found it on an imperial courier swallowed by the woods."',
    descriptionTh: 'โทมัสลูบข้อมือที่ถลอกและก้มกราบขอบคุณด้วยน้ำตา "พวกท่านช่วยชีวิตข้าไว้! โปรดรับกุญแจดอกนี้ไป... ข้าเก็บมันได้จากร่างทหารม้าหลวงที่ถูกกลืนหายไปในป่า"',
    stageType: 'story',
    background: 'forest_mist',
    speakerEn: 'Tomas the Woodsman',
    speakerTh: 'โทมัส คนตัดไม้',
    speakerPortrait: '🪵',
    bgmMood: 'victory',
    availableChoices: [
      {
        id: 'c_tomas_escort_home',
        textEn: 'Escort Tomas safely back toward Eldermoor village',
        textTh: 'คุ้มกันโทมัสกลับสู่ความปลอดภัยของหมู่บ้านเอลเดอร์มัวร์',
        icon: '🏡',
        successOutcome: {
          narrativeEn: 'Tomas returns to his family in tears of joy. The whole village celebrates your heroism (+30 Village Rep).',
          narrativeTh: 'โทมัสได้กลับไปสู่อ้อมกอดของครอบครัวอย่างปลอดภัย ชาวบ้านเอลเดอร์มัวร์ต่างยกย่องความกล้าหาญของคุณ (+30 ชื่อเสียงชาวบ้าน)',
          rewards: { xp: 100, gold: 50, items: ['potion_health', 'potion_health'] },
          factionEffects: [{ factionId: 'village', change: 30 }],
          worldStateEffects: {
            npcStatusUpdate: {
              npcId: 'tomas',
              status: 'rescued',
              locationEn: 'Eldermoor Village (Hearthfire Inn)',
              locationTh: 'หมู่บ้านเอลเดอร์มัวร์ (โรงเตี๊ยมฮาร์ธไฟร์)',
              opinionEn: 'Eternally indebted for rescuing him from the forest beasts.',
              opinionTh: 'ซาบซึ้งในบุญคุณอย่างหาที่สุดมิได้ที่ช่วยชีวิตจากคมเขี้ยวอสูร'
            },
            legacyDecision: {
              id: 'dec_rescued_tomas',
              titleEn: 'Rescued Tomas the Woodsman',
              titleTh: 'ช่วยชีวิตโทมัส คนตัดไม้',
              choiceEn: 'Defeated the woodland beasts and escorted Tomas home.',
              choiceTh: 'ปราบสัตว์ร้ายและพาโทมัสกลับคืนสู่อ้อมกอดของครอบครัว',
              consequenceEn: 'Eldermoor timber trade restored; woodcutter tavern rumors unlocked.',
              consequenceTh: 'การค้าไม้ฟื้นฟู ข่าวลือและเรื่องเล่าในโรงเตี๊ยมปลดล็อก'
            }
          },
          nextStageId: 'stage_eldermoor_square'
        }
      }
    ]
  },

  'stage_aetherwood_corrupted_shrine': {
    id: 'stage_aetherwood_corrupted_shrine',
    regionId: 'aetherwood',
    locationId: 'loc_aetherwood_shrine',
    titleEn: 'The Corrupted Aether Shrine',
    titleTh: 'แท่นบูชาผลึกเอเธอร์แปดเปื้อน',
    descriptionEn: 'A ring of jagged obsidian pillars surrounds a hovering dark crystal. The air hums with unnatural static that makes your hair stand on end. Black veins spread from the altar into the surrounding roots.',
    descriptionTh: 'เสาหินออบซิเดียนตั้งล้อมรอบผลึกคริสตัลมืดที่ลอยคว้างอยู่กลางอากาศ เสียงฮัมของสนามพลังทำให้ขนลุกซู่ เส้นเลือดสีดำแพร่กระจายจากแท่นบูชาชอนไชไปตามรากไม้รอบข้าง',
    stageType: 'puzzle',
    background: 'ancient_altar',
    speakerEn: 'Dark Resonance',
    speakerTh: 'คลื่นพลังมืด',
    speakerPortrait: '🔮',
    bgmMood: 'mystery',
    availableChoices: [
      {
        id: 'c_shrine_purify_cleric',
        textEn: '[Religion / INT] Disrupt the unholy runes and shatter the crystal core',
        textTh: '[ศาสนศาสตร์ / INT] ทำลายอักขระนอกรีตและทุบทำลายแกนผลึกมืด',
        tag: '[INT DC 12]',
        icon: '✨',
        diceCheck: {
          abilityKey: 'int',
          dc: 12,
          descriptionEn: 'Channeling pure energy to counter the corruption resonance',
          descriptionTh: 'สวดมนตร์และถ่ายเทพลังเพื่อทำลายคลื่นความถี่มืด'
        },
        successOutcome: {
          narrativeEn: 'With a deafening crack, the dark crystal shatters into inert glass dust! A burst of clean spring light sweeps through the grove (-20 Global Corruption).',
          narrativeTh: 'เสียงระเบิดดังกึกก้อง ผลึกมืดแตกกระจายกลายเป็นผงแก้วไร้พิษ! คลื่นแสงบริสุทธิ์แผ่ซ่านชำระล้างผืนป่าโดยรอบ (-20 ระดับความเสื่อมทรามโลก)',
          rewards: { xp: 120, gold: 60, items: ['phoenix_feather'] },
          worldStateEffects: {
            corruptionChange: -20,
            aetherChange: 15
          },
          factionEffects: [{ factionId: 'village', change: 20 }]
        },
        failureOutcome: {
          narrativeEn: 'The feedback pulse zaps your party with necrotic shock (Party takes 10 Arcane Dmg), but the crystal cracks and destabilizes.',
          narrativeTh: 'พลังสะท้อนกลับฟาดเข้าใส่ปาร์ตี้อย่างจัง (ทุกคนเสีย 10 Arcane Dmg) แต่ผลึกก็แตกร้าวและสูญเสียพลังไปส่วนใหญ่',
          penalties: { hpLoss: 10 },
          worldStateEffects: { corruptionChange: -10 },
          failForward: 'Fail-Forward: You suffer necrotic backlash, but still partially neutralize the corrupting beacon.'
        }
      },
      {
        id: 'c_shrine_siphon_dark',
        textEn: '[Dark Path] Siphon the dark aether core into your weapons (+Atk power, +Cult favor)',
        textTh: '[เส้นทางสายมืด] สูบกลืนพลังผลึกมืดเข้าสู่อาวุธ (+พลังโจมตี, +ความชื่นชอบจากลัทธิ)',
        icon: '🌑',
        companionDisagreement: {
          companionId: 'boran',
          disapprovalPct: 45,
          dialogEn: 'Desecration! Binding abyssal corruption to our blades violates every sacred law of the forge!',
          dialogTh: 'นอกรีตสิ้นดี! การผูกมัดไอความมืดแปดเปื้อนเข้ากับคมดาบละเมิดกฎศักดิ์สิทธิ์แห่งโรงหลอม!'
        },
        successOutcome: {
          narrativeEn: 'Black lightning dances across your blades. Your weapons thrum with dark malice (+2 Atk permanently, +25 Cult, -20 Village).',
          narrativeTh: 'สายฟ้าสีดำแล่นพล่านไปตามคมดาบ อาวุธของคุณเปล่งประกายพลังทำลายล้าง (+2 พลังโจมตีถาวร, +25 ลัทธิ, -20 ชาวบ้าน)',
          rewards: { xp: 100 },
          factionEffects: [
            { factionId: 'cult', change: 25 },
            { factionId: 'village', change: -20 }
          ],
          worldStateEffects: {
            corruptionChange: 15,
            legacyDecision: {
              id: 'dec_absorbed_dark_aether',
              titleEn: 'Absorbed the Corrupted Shrine',
              titleTh: 'ดูดกลืนพลังแท่นบูชามืด',
              choiceEn: 'Harnessed the toxic aether rather than destroying it.',
              choiceTh: 'เลือกครอบครองพลังมืดแทนที่จะทำลายทิ้ง',
              consequenceEn: 'Party weapons empowered; corruption in Aetherwood escalated.',
              consequenceTh: 'อาวุธรุนแรงขึ้น แต่ความเสื่อมทรามในป่าลุกลามหนักขึ้น'
            }
          }
        }
      }
    ]
  },

  'stage_aetherwood_ancient_treant': {
    id: 'stage_aetherwood_ancient_treant',
    regionId: 'aetherwood',
    locationId: 'loc_aetherwood_treant',
    titleEn: 'Audience with the Ancient Treant Elder',
    titleTh: 'การเข้าพบพฤกษาพิทักษ์โบราณ (Elder Treant)',
    descriptionEn: 'The colossal moss-covered trunk groans like grinding millstones as two luminous amber eyes open deep within the bark. "Two-legged creatures... why do you tread upon my bleeding roots?"',
    descriptionTh: 'ลำต้นไม้ยักษ์ปกคลุมด้วยมอสส่งเสียงเสียดสีราวกับหินโม่แป้ง ดวงตาสีอำพันเรืองแสงลืมตาขึ้นช้าๆ จากเนื้อไม้ "สิ่งมีชีวิตสองขา... ไฉนจึงก้าวเท้ามาเหยียบย่ำรากไม้ที่กำลังหลั่งเลือดของข้า?"',
    stageType: 'boss',
    background: 'crystal_grove',
    speakerEn: 'Elder Treant Oakhart',
    speakerTh: 'ผู้เฒ่าพฤกษา โอ๊คฮาร์ท',
    speakerPortrait: '🌳',
    bgmMood: 'boss',
    availableChoices: [
      {
        id: 'c_treant_commune',
        textEn: '[Nature / Wisdom] Offer purified water and demonstrate your will to heal the forest',
        textTh: '[ธรรมชาติวิทยา / ปรีชาญาณ] มอบน้ำบริสุทธิ์และแสดงเจตจำนงในการเยียวยาผืนป่า',
        tag: '[WIS DC 13]',
        icon: '🌿',
        diceCheck: {
          abilityKey: 'wis',
          dc: 13,
          descriptionEn: 'Speaking the archaic dialect of the green canopy',
          descriptionTh: 'สื่อสารด้วยภาษาจิตวิญญาณแห่งผืนพงไพร'
        },
        successOutcome: {
          narrativeEn: 'The Treant rumbles with deep satisfaction. He bestows the Ancient Bark Shield and opens the path northward to the Ancient Ruins!',
          narrativeTh: 'พฤกษาโบราณส่งเสียงคำรามด้วยความพึงพอใจ มอบโล่ไม้พฤกษาพันปีและเปิดเส้นทางลับขึ้นเหนือสู่ซากปรักหักพังแอสตราลิส!',
          rewards: { xp: 150, gold: 80, items: ['shield_iron'] },
          worldStateEffects: {
            unlockedLocationId: 'ancient_ruins',
            unlockedShortcutId: 'shortcut_ancient_ruins'
          },
          unlocks: { locations: ['ancient_ruins'], stages: ['stage_ruins_sunken_courtyard'] }
        },
        failureOutcome: {
          narrativeEn: 'The Treant doubts your sincerity, suspecting you are lumberjacks in disguise. Heavy roots lash out to test your mettle!',
          narrativeTh: 'พฤกษาโบราณยังคงแคลงใจ เกรงว่าคุณคือพวกลักลอบตัดไม้ รากไม้ยักษ์จึงฟาดลงมาเพื่อทดสอบฝีมือ!',
          combatEncounter: {
            enemyId: 'cave_troll',
            onVictoryStageId: 'stage_aetherwood_whispering_grove'
          },
          failForward: 'Fail-Forward: You must prove your strength in combat to earn the Treant’s respect.'
        }
      }
    ]
  },

  // =========================================================================
  // 3. ADVENTURERS GUILD OUTPOST (3+ STAGES)
  // =========================================================================

  'stage_guild_bounty_board': {
    id: 'stage_guild_bounty_board',
    regionId: 'guild_outpost',
    locationId: 'loc_guild_bounties',
    titleEn: 'Adventurers Guild Continental Hall',
    titleTh: 'หอเกียรติยศและป้ายภารกิจกิลด์นักผจญภัย',
    descriptionEn: 'The guild outpost rings with clattering broadswords, laughter, and boiling stew. Veteran adventurers from across the realm polish armor and review royal contracts.',
    descriptionTh: 'เสียงดาบกระทบกัน เสียงหัวเราะ และกลิ่นสตูว์เนื้อตลบอบอวลในค่ายหน้าด่านกิลด์ เหล่านักผจญภัยรุ่นเก๋าจากทั่วสารทิศกำลังขัดเกราะและตรวจสอบสัญญาจ้างวานหลวง',
    stageType: 'faction',
    background: 'tavern_warm',
    speakerEn: 'Guildmaster Valdis',
    speakerTh: 'กิลด์มาสเตอร์วัลดิส',
    speakerPortrait: '🛡️',
    bgmMood: 'peaceful',
    repeatable: true,
    availableChoices: [
      {
        id: 'c_guild_accept_high_bounty',
        textEn: 'Register your party for the Sunken Citadel Expedition contract',
        textTh: 'ลงทะเบียนปาร์ตี้ของคุณสำหรับภารกิจบุกปราการใต้พิภพซันเคน',
        icon: '📜',
        successOutcome: {
          narrativeEn: 'Guildmaster Valdis stamps your adventurer charter with the Golden Gryphon seal: "Make us proud, champions."',
          narrativeTh: 'กิลด์มาสเตอร์วัลดิสประทับตรากริฟฟอนทองคำลงบนเอกสารนักผจญภัย: "สร้างชื่อเสียงให้กิลด์ของเราด้วยล่ะ เหล่าผู้กล้า"',
          rewards: { xp: 60, gold: 50 },
          factionEffects: [{ factionId: 'guild', change: 20 }],
          worldStateEffects: {
            unlockedLocationId: 'sunken_dungeon'
          },
          unlocks: { locations: ['sunken_dungeon'], stages: ['stage_dungeon_flooded_corridor'] }
        }
      },
      {
        id: 'c_guild_spar_valdis',
        textEn: 'Step into the training yard to spar with Guildmaster Valdis',
        textTh: 'ก้าวเข้าสู่ลานประลองเพื่อขอฝึกวิชากับกิลด์มาสเตอร์วัลดิส',
        icon: '⚔️',
        successOutcome: {
          narrativeEn: 'Valdis grins and draws his practice greatsword. "Let us see if your edge is as sharp as your reputation!"',
          narrativeTh: 'วัลดิสยิ้มกว้าง ชักดาบซ้อมเล่มยักษ์ขึ้นมา "มาดูกันซิว่าฝีมือเจ้าจะคมเหมือนชื่อเสียงหรือไม่!"',
          nextStageId: 'stage_guild_valdis_sparring'
        }
      }
    ]
  },

  'stage_guild_valdis_sparring': {
    id: 'stage_guild_valdis_sparring',
    regionId: 'guild_outpost',
    locationId: 'loc_guild_training',
    titleEn: 'Sparring Trial with Guildmaster Valdis',
    titleTh: 'การประลองฝีมือกับกิลด์มาสเตอร์วัลดิส',
    descriptionEn: 'Dirt kicks up beneath heavy iron boots. Valdis stands like an immovable mountain of tempered steel, watching your posture with calculating eyes.',
    descriptionTh: 'ฝุ่นดินตลบขึ้นใต้รองเท้าเกราะเหล็กหนัก วัลดิสยืนหยัดมั่นคงราวกับขุนเขาเหล็กกล้า ดวงตาจับจ้องท่วงท่าของคุณอย่างพินิจพิเคราะห์',
    stageType: 'combat',
    background: 'ruins_rain',
    speakerEn: 'Guildmaster Valdis',
    speakerTh: 'กิลด์มาสเตอร์วัลดิส',
    speakerPortrait: '⚔️',
    bgmMood: 'combat',
    availableChoices: [
      {
        id: 'c_valdis_spar_strength',
        textEn: '[Athletics / STR] Match his crushing overhead blow with an unyielding parry',
        textTh: '[พละกำลัง / STR] รับการฟาดฟันจากด้านบนด้วยการปัดป้องอย่างหนักแน่น',
        tag: '[STR DC 14]',
        icon: '🛡️',
        diceCheck: {
          abilityKey: 'str',
          dc: 14,
          descriptionEn: 'Absorbing the kinetic impact of a veteran warblade',
          descriptionTh: 'ต้านทานแรงกระแทกจากดาบศึกของนักรบเจนศึก'
        },
        successOutcome: {
          narrativeEn: 'Sparks fly! Your blade locks his weapon in place. Valdis roars with approval: "Splendid form! You fight like a lion of Astralis!" (+1 Skill Point).',
          narrativeTh: 'ประกายไฟแตกกระจาย! ดาบของคุณล็อคดาบของเขาไว้ได้อย่างสมบูรณ์ วัลดิสหัวเราะชอบใจ: "ยอดเยี่ยมมาก! เจ้าสู้อย่างสมเกียรติสมศักดิ์ศรี!" (+1 แต้มสกิล)',
          rewards: { xp: 120, skillPoints: 1 },
          factionEffects: [{ factionId: 'guild', change: 25 }]
        },
        failureOutcome: {
          narrativeEn: 'The impact staggers you backward onto the dirt. Valdis offers a hand to pull you up: "Good grit, but keep your center lower."',
          narrativeTh: 'แรงปะทะทำให้คุณเสียหลักเซถอยหลัง วัลดิสยื่นมือมาดึงคุณขึ้น: "ใจสู้ดีมาก แต่อย่ายกจุดศูนย์ถ่วงสูงเกินไป"',
          rewards: { xp: 50 },
          failForward: 'Fail-Forward: Friendly sparring defeat gives valuable XP and lessons without death.'
        }
      }
    ]
  },

  'stage_guild_expedition_briefing': {
    id: 'stage_guild_expedition_briefing',
    regionId: 'guild_outpost',
    locationId: 'loc_guild_briefing',
    titleEn: 'Citadel War Council Table',
    titleTh: 'โต๊ะแผนยุทธการสำรวจซันเคน',
    descriptionEn: 'Senior scouts and mages surround an intricate sand table. They trace subterranean water pipes that lead straight beneath the flooded fortress.',
    descriptionTh: 'นายพรานและนักเวทอาวุโสล้อมรอบโต๊ะแผนที่ทราย พวกเขาชี้ให้เห็นท่อระบายน้ำโบราณที่นำตรงเข้าสู่ห้องใต้ดินของปราการซันเคน',
    stageType: 'investigation',
    background: 'elder_hall',
    speakerEn: 'Master Scout Kaelen',
    speakerTh: 'หัวหน้านายพราน คาเอเลน',
    speakerPortrait: '🏹',
    bgmMood: 'mystery',
    availableChoices: [
      {
        id: 'c_briefing_memorize_plans',
        textEn: '[Intelligence] Memorize the water sluice blueprints to bypass traps',
        textTh: '[สติปัญญา / INT] จดจำพิมพ์เขียวทางน้ำเพื่อหลบเลี่ยงกับดักในดันเจี้ยน',
        tag: '[INT DC 12]',
        icon: '🧠',
        diceCheck: {
          abilityKey: 'int',
          dc: 12,
          descriptionEn: 'Committing complex civil engineering diagrams to memory',
          descriptionTh: 'จดจำผังกลไกประตูน้ำและระดับน้ำใต้ดิน'
        },
        successOutcome: {
          narrativeEn: 'You memorize the sluice gate override codes. In the Sunken Dungeon, you will be able to drain floodwaters easily!',
          narrativeTh: 'คุณจดจำรหัสปลดล็อคประตูระบายน้ำได้ขึ้นใจ เมื่อเข้าสู่ดันเจี้ยนซันเคน คุณจะสามารถระบายน้ำท่วมขังได้อย่างง่ายดาย!',
          rewards: { xp: 80 },
          worldStateEffects: { unlockedShortcutId: 'shortcut_dungeon_drain' }
        },
        failureOutcome: {
          narrativeEn: 'The dwarven notations are baffling, but you jot down a sketch of the main door.',
          narrativeTh: 'สัญลักษณ์ของคนแคระซับซ้อนเกินไป แต่คุณก็พอย่นย่อแผนที่ทางเข้าหลักเก็บไว้ได้',
          failForward: 'Fail-Forward: You miss the sluice shortcut, but the main door path is safely marked.'
        }
      }
    ]
  },

  'stage_guild_relic_vault': {
    id: 'stage_guild_relic_vault',
    regionId: 'guild_outpost',
    locationId: 'loc_guild_vault',
    titleEn: 'The Subterranean Relic Vault',
    titleTh: 'ห้องนิรภัยวัตถุโบราณใต้ดิน',
    descriptionEn: 'Heavy iron grates slide aside with a deep metallic groan. Shelves lined with rune-carved stone tablets, glass spheres containing suspended starlight, and ancient armor glimmer in the dark.',
    descriptionTh: 'ลูกกรงเหล็กหนาเลื่อนเปิดออกด้วยเสียงกังวาน บนชั้นวางเต็มไปด้วยแผ่นศิลาสลักอักขระ ลูกแก้วบรรจุแสงดาว และชุดเกราะโบราณที่เปล่งประกายในความมืด',
    stageType: 'puzzle',
    background: 'ancient_altar',
    speakerEn: 'Vault Keeper Orin',
    speakerTh: 'ผู้เฝ้าห้องนิรภัย โอริน',
    speakerPortrait: '🗝️',
    bgmMood: 'mystery',
    availableChoices: [
      {
        id: 'c_vault_choose_relic',
        textEn: '[Guild Privileges] Select an ancient relic granted to elite guild champions',
        textTh: '[อภิสิทธิ์กิลด์] เลือกรับวัตถุโบราณที่มอบให้แก่นักผจญภัยระดับสูง',
        icon: '🏆',
        successOutcome: {
          narrativeEn: 'Keeper Orin presents a velvet coffer containing an enchanted Ring of Protection (+2 AC bonus).',
          narrativeTh: 'ผู้เฝ้าห้องนิรภัยมอบหีบกำมะหยี่บรรจุแหวนพิทักษ์มนตรา (+2 AC ป้องกันการโจมตี) ให้แก่คุณ',
          rewards: { xp: 100, items: ['ring_protection'] },
          nextStageId: 'stage_guild_bounty_board'
        }
      }
    ]
  },

  // =========================================================================
  // 4. BLACK HOLLOW RAVINE (3+ STAGES)
  // =========================================================================

  'stage_black_hollow_shadow_gate': {
    id: 'stage_black_hollow_shadow_gate',
    regionId: 'black_hollow',
    locationId: 'loc_black_hollow_gate',
    titleEn: 'Black Hollow Shadow Toll Gate',
    titleTh: 'ประตูด่านเก็บส่วยเงามืด (Black Hollow)',
    descriptionEn: 'The iron rope bridge sways terrifyingly over a thousand-foot crevasse. Two masked syndicate scouts step out from the rock face, their crossbows trained on your chest.',
    descriptionTh: 'สะพานเชือกเหล็กแกว่งไกวเหนือเหวลึกพันฟุต กองโจรหน้ากากสองคนก้าวออกมาจากหลืบหิน คันหน้าไม้ในมือเล็งตรงมาที่หน้าอกของคุณ',
    stageType: 'social',
    background: 'ruins_rain',
    speakerEn: 'Syndicate Lookout',
    speakerTh: 'หน่วยสอดแนมสมาคมเงามืด',
    speakerPortrait: '🎭',
    bgmMood: 'tension',
    availableChoices: [
      {
        id: 'c_gate_bribe',
        textEn: 'Pay the bridge toll peacefully (Cost: 30 Gold)',
        textTh: 'จ่ายค่าผ่านสะพานอย่างสันติ (เสีย 30 Gold)',
        icon: '🪙',
        companionDisagreement: {
          companionId: 'grok',
          disapprovalPct: 35,
          dialogEn: 'Grok pay NO tribute to sneaky bandits! We smash their crossbows!',
          dialogTh: 'กร็อกไม่ยอมจ่ายส่วยให้โจรขี้ขลาด! พวกเราควรทุบหน้าไม้ของพวกมันให้แหลก!'
        },
        successOutcome: {
          narrativeEn: 'The guard weighs the coins in his palm and lowers his crossbow: "Pass through, traveler. Mind your purse in the tavern."',
          narrativeTh: 'ยามโยนเหรียญทองเล่นในมือแล้วลดหน้าไม้ลง: "ข้ามไปได้ แต่อย่าลืมระวังกระเป๋าเงินตัวเองให้ดีในเมืองใต้ดินล่ะ"',
          penalties: { goldLoss: 30 },
          nextStageId: 'stage_black_hollow_baron_audience',
          factionEffects: [{ factionId: 'outlaws', change: 10 }]
        }
      },
      {
        id: 'c_gate_rogue_secret_handshake',
        textEn: '[Dexterity / Underworld Lore] Display the hidden three-finger thief sign',
        textTh: '[ความคล่องแคล่ว / รหัสลับโลกมืด] ทำสัญลักษณ์มือสามนิ้วของเครือข่ายสมาคมเงามืด',
        tag: '[DEX DC 11]',
        icon: '🤝',
        diceCheck: {
          abilityKey: 'dex',
          dc: 11,
          descriptionEn: 'Executing the subtle gesture without hesitation',
          descriptionTh: 'แสดงท่าทางลับอย่างแนบเนียนไม่ให้มีพิรุธ'
        },
        successOutcome: {
          narrativeEn: 'The scouts stiffen, nod with mutual respect, and step aside without taking a single copper (+20 Outlaws Rep).',
          narrativeTh: 'ยามทั้งสองสะดุ้งเล็กน้อยก่อนจะพยักหน้าให้ความเคารพ และเปิดทางให้ผ่านไปโดยไม่คิดเงินแม้แต่เหรียญเดียว (+20 สมาคมเงามืด)',
          rewards: { xp: 60 },
          factionEffects: [{ factionId: 'outlaws', change: 20 }],
          nextStageId: 'stage_black_hollow_baron_audience'
        },
        failureOutcome: {
          narrativeEn: 'Your fingers fumble the gesture. The scouts laugh loudly: "Amateur! That will cost you double the toll (60 Gold)!"',
          narrativeTh: 'นิ้วมือของคุณเก้ๆ กังๆ ยามหัวเราะลั่น: "มือสมัครเล่นนี่หว่า! งั้นต้องจ่ายค่าปรับเป็นสองเท่า (60 Gold)!"',
          penalties: { goldLoss: 40 },
          nextStageId: 'stage_black_hollow_baron_audience',
          failForward: 'Fail-Forward: You pay a penalty fee, but proceed across the bridge safely.'
        }
      }
    ]
  },

  'stage_black_hollow_baron_audience': {
    id: 'stage_black_hollow_baron_audience',
    regionId: 'black_hollow',
    locationId: 'loc_black_hollow_baron',
    titleEn: 'Audience with the Whispering Baron',
    titleTh: 'การเข้าพบ "บารอนผู้กระซิบ" ณ แดนเงามืด',
    descriptionEn: 'The Baron lounges upon a carved ebony throne draped in dyed ermine. He sips vintage wine, his scarred fingers toying with a ring containing a glowing aether crystal.',
    descriptionTh: 'บารอนผู้กระซิบนั่งเอกเขนกบนบัลลังก์ไม้มะเกลือ จิบไวน์ชั้นดี นิ้วมือที่มีรอยแผลเป็นกำลังลูบคลำแหวนหัวผลึกเอเธอร์ที่เปล่งแสงระยิบระยับ',
    stageType: 'social',
    background: 'tavern_warm',
    speakerEn: 'The Whispering Baron',
    speakerTh: 'บารอนผู้กระซิบ',
    speakerPortrait: '🍷',
    bgmMood: 'tension',
    availableChoices: [
      {
        id: 'c_baron_negotiate_tunnel',
        textEn: '[Charisma / Persuasion] Negotiate access to the secret smuggler tunnel into the Citadel',
        textTh: '[เสน่ห์บารมี / โน้มน้าว] เจรจาขอผ่านทางอุโมงค์ลับเพื่อลอบเข้าปราการใต้พิภพ',
        tag: '[CHA DC 13]',
        icon: '🗝️',
        diceCheck: {
          abilityKey: 'cha',
          dc: 13,
          descriptionEn: 'Convincing the greedy Baron that your success benefits his syndicate',
          descriptionTh: 'โน้มน้าวให้บารอนเห็นว่าหากคุณโค่นลัทธิได้ ผลประโยชน์จะตกแก่เขา'
        },
        successOutcome: {
          narrativeEn: 'The Baron smiles thinly: "A mutual partnership. The cult cuts into my smuggling profits. Take the key to the Sub-Citadel tunnel."',
          narrativeTh: 'บารอนยิ้มมุมปาก: "ผลประโยชน์ต่างตอบแทน... พวกคลั่งลัทธิมันขัดผลประโยชน์ข้า เอาดอกกุญแจอุโมงค์ลับนี้ไป"',
          rewards: { xp: 100, gold: 50 },
          factionEffects: [{ factionId: 'outlaws', change: 25 }],
          worldStateEffects: {
            unlockedShortcutId: 'shortcut_smuggler_tunnel',
            unlockedLocationId: 'sunken_dungeon'
          },
          unlocks: { stages: ['stage_black_hollow_smuggler_tunnel'] }
        },
        failureOutcome: {
          narrativeEn: 'The Baron shakes his head: "Nothing in this gorge is free. Bring me the Golden Chalice from the Ancient Ruins, or pay 100 Gold."',
          narrativeTh: 'บารอนส่ายหน้า: "ในหุบเหวนี้ไม่มีอะไรฟรี เจ้าต้องไปนำจอกทองคำจากซากปรักหักพังมาให้ข้า หรือจ่ายมา 100 Gold"',
          failForward: 'Fail-Forward: You are offered an alternative barter quest rather than a dead-end lockout.'
        }
      }
    ]
  },

  'stage_black_hollow_smuggler_tunnel': {
    id: 'stage_black_hollow_smuggler_tunnel',
    regionId: 'black_hollow',
    locationId: 'loc_black_hollow_tunnel',
    titleEn: 'The Smuggler’s Sub-Citadel Tunnel',
    titleTh: 'อุโมงค์ลับผู้ลักลอบสู่ใต้ปราการ',
    descriptionEn: 'A claustrophobic corridor carved straight through basalt and sulfur veins. Droplets of condensation drip onto your neck as you bypass the fortified surface gates.',
    descriptionTh: 'ทางเดินแคบๆ ที่เจาะผ่านหินบะซอลต์และสายแร่กำมะถัน หยดน้ำเย็นเฉียบหยดลงบนหลังคอคุณขณะที่คุณกำลังลอบเลี่ยงประตูด่านหน้าที่มีทหารเฝ้าแน่นหนา',
    stageType: 'dungeon',
    background: 'night_dungeon',
    speakerEn: 'Underground Tunnel',
    speakerTh: 'อุโมงค์ใต้ดิน',
    speakerPortrait: '⛏️',
    bgmMood: 'tension',
    availableChoices: [
      {
        id: 'c_tunnel_disarm_tripwire',
        textEn: '[Dexterity / Sleight of Hand] Carefully disarm the explosive oil jar tripwire',
        textTh: '[ความคล่องแคล่ว / DEX] ปลดสายลวดกับดักไหหม้อน้ำมันดินระเบิด',
        tag: '[DEX DC 12]',
        icon: '💣',
        diceCheck: {
          abilityKey: 'dex',
          dc: 12,
          descriptionEn: 'Clipping the tension wire without friction sparks',
          descriptionTh: 'ตัดเส้นลวดตึงโดยไม่ให้เกิดประกายไฟ'
        },
        successOutcome: {
          narrativeEn: 'Click. The tension release holds. You harvest two pots of unstable explosive grease (+2 Grenades)!',
          narrativeTh: 'กริ๊ก... กลไกปลดล็อคอย่างเงียบเชียบ คุณเก็บกู้ไหระเบิดน้ำมันดินมาได้ 2 ลูก!',
          rewards: { xp: 80, items: ['potion_health'] },
          nextStageId: 'stage_dungeon_flooded_corridor'
        },
        failureOutcome: {
          narrativeEn: 'Boom! The oil pot explodes with a fiery roar (Party takes 12 Fire Dmg). The shockwave blasts open the inner iron grating.',
          narrativeTh: 'ตูม! ไหระเบิดทำงานเกิดเปลวไฟลุกท่วม (ทุกคนเสีย 12 Fire Dmg) ทว่าแรงระเบิดก็พังประตูลูกกรงเหล็กชั้นในให้เปิดออกเช่นกัน',
          penalties: { hpLoss: 12 },
          nextStageId: 'stage_dungeon_flooded_corridor',
          failForward: 'Fail-Forward: The explosion hurts the party, but effectively blasts open the doorway to proceed.'
        }
      }
    ]
  },

  'stage_black_hollow_ambush_alley': {
    id: 'stage_black_hollow_ambush_alley',
    regionId: 'black_hollow',
    locationId: 'loc_black_hollow_ambush',
    titleEn: 'Widow’s Drop Ambush Alley',
    titleTh: 'การซุ่มโจมตี ณ ถ้ำแม่ม่ายสังหาร',
    descriptionEn: 'Shadows detach from the limestone pillars. Rogue mercenaries hired by bitter rivals draw serrated scythes, blocking both ends of the narrow canyon.',
    descriptionTh: 'เงามืดแยกตัวออกจากเสาหินปูน กองโจรรับจ้างที่ถูกศัตรูส่งมาชักเคียวฟันปลาออกมา ปิดหัวปิดท้ายช่องแคบในหุบเขา',
    stageType: 'combat',
    background: 'ruins_rain',
    speakerEn: 'Rogue Ambush Leader',
    speakerTh: 'หัวหน้ากองโจรซุ่มโจมตี',
    speakerPortrait: '💀',
    bgmMood: 'combat',
    availableChoices: [
      {
        id: 'c_ambush_fight',
        textEn: 'Fight your way through the assassin blockade',
        textTh: 'ต่อสู้ฝ่าวงล้อมของเหล่านักฆ่า',
        icon: '⚔️',
        successOutcome: {
          narrativeEn: 'Steel clashes against steel as you fight for your lives!',
          narrativeTh: 'เสียงโลหะปะทะกันกึกก้อง ขณะที่คุณต่อสู้เพื่อเอาชีวิตรอด!',
          combatEncounter: {
            enemyId: 'bandit_scout',
            enemyIds: ['bandit_scout', 'shadow_wolf'],
            onVictoryStageId: 'stage_black_hollow_baron_audience'
          }
        }
      }
    ]
  },

  // =========================================================================
  // 5. ANCIENT RUINS OF ASTRALIS (3+ STAGES)
  // =========================================================================

  'stage_ruins_sunken_courtyard': {
    id: 'stage_ruins_sunken_courtyard',
    regionId: 'ancient_ruins',
    locationId: 'loc_ruins_courtyard',
    titleEn: 'The Celestial Sunken Courtyard',
    titleTh: 'ลานเสาศิลาดาราศาสตร์ (Astralis Ruins)',
    descriptionEn: 'Broken white marble colonnades rise above drifting mist. Huge celestial brass gears, frozen mid-rotation for a thousand years, jut out from the ruined flagstones.',
    descriptionTh: 'เสาหินอ่อนสีขาวหักโค่นโผล่พ้นม่านหมอก เฟืองทองเหลืองดาราศาสตร์ขนาดยักษ์ที่หยุดหมุนมานานนับพันปีโผล่พ้นขึ้นมาจากแผ่นหินปูพื้น',
    stageType: 'puzzle',
    background: 'ancient_altar',
    speakerEn: 'Astral Echoes',
    speakerTh: 'เสียงสะท้อนดวงดาว',
    speakerPortrait: '✨',
    bgmMood: 'mystery',
    availableChoices: [
      {
        id: 'c_ruins_align_constellations',
        textEn: '[Investigation / INT] Align the star dial with the zenith of the northern dragon constellation',
        textTh: '[สืบสวน / INT] หมุนแป้นดวงดาวให้ตรงกับตำแหน่งจุดสูงสุดของกลุ่มดาวมังกรทิศเหนือ',
        tag: '[INT DC 13]',
        icon: '🌌',
        diceCheck: {
          abilityKey: 'int',
          dc: 13,
          descriptionEn: 'Solving the geometric star puzzle of the ancients',
          descriptionTh: 'ถอดรหัสกลไกเรขาคณิตดาราศาสตร์โบราณ'
        },
        successOutcome: {
          narrativeEn: 'Gears shudder and groan! A hidden vault slides open, revealing an Aether Core relic and illuminating the library entrance!',
          narrativeTh: 'ฟันเฟืองเริ่มส่งเสียงคำรามและหมุนอย่างช้าๆ! แท่นหินเลื่อนเปิดออก เผยให้เห็นแกนผลึกเอเธอร์บริสุทธิ์และเปิดประตูสู่หอสมุดโบราณ!',
          rewards: { xp: 120, gold: 80, items: ['phoenix_feather'] },
          worldStateEffects: { aetherChange: 20 },
          unlocks: { stages: ['stage_ruins_library_of_stars'] }
        },
        failureOutcome: {
          narrativeEn: 'The counter-weight clicks incorrectly, releasing a dormant clockwork defense pulse (Party takes 8 Lightning Dmg), but the door cracks open halfway.',
          narrativeTh: 'ตุ้มน้ำหนักลงผิดจังหวะ ปลดปล่อยคลื่นสายฟ้าป้องกันตัว (ทุกคนเสีย 8 Lightning Dmg) แต่ประตูก็แง้มเปิดออกครึ่งหนึ่ง',
          penalties: { hpLoss: 8 },
          failForward: 'Fail-Forward: Electric trap shocks the party, but leaves the passage accessible.'
        }
      }
    ]
  },

  'stage_ruins_guardian_golem': {
    id: 'stage_ruins_guardian_golem',
    regionId: 'ancient_ruins',
    locationId: 'loc_ruins_foundry',
    titleEn: 'The Ancient Clockwork Sentry',
    titleTh: 'ผู้พิทักษ์จักรกลโบราณ (Aether Golem)',
    descriptionEn: 'A towering brass automaton with glowing blue ocular lenses rouses from centuries of slumber. Steam roars from its iron shoulders as it raises a massive crushing fist.',
    descriptionTh: 'หุ่นรบยักษ์ทองเหลืองโบราณที่มีดวงตาเลนส์แก้วสีฟ้าเรืองแสงตื่นขึ้นจากการหลับใหล ไอพ่นพวยพุ่งออกจากหัวไหล่ขณะที่มันยกหมัดเหล็กยักษ์ขึ้นพร้อมทุบทำลาย',
    stageType: 'boss',
    background: 'boss_arena',
    speakerEn: 'Sentry Automaton Unit-7',
    speakerTh: 'จักรกลตรวจการณ์ หน่วย-7',
    speakerPortrait: '🤖',
    bgmMood: 'boss',
    availableChoices: [
      {
        id: 'c_golem_disarm_gem',
        textEn: '[Acrobatics / DEX] Vault onto its iron shoulder and pull the crystal power rod',
        textTh: '[กายกรรม / DEX] ตีลังกาปีนขึ้นบนหัวไหล่เพื่อดึงแท่งคริสตัลพลังงานออก',
        tag: '[DEX DC 14]',
        icon: '⚡',
        diceCheck: {
          abilityKey: 'dex',
          dc: 14,
          descriptionEn: 'Balancing on vibrating iron plating while dodging steam jets',
          descriptionTh: 'ทรงตัวบนแผ่นเกราะที่สั่นสะเทือนพร้อมหลบไอน้ำร้อนจัด'
        },
        successOutcome: {
          narrativeEn: 'You rip out the glowing rod with a triumphant yell! The titan whines down, its ocular lenses fading into harmless glass (+100 XP, Ancient Core acquired).',
          narrativeTh: 'คุณกระชากแท่งผลึกพลังงานออกมาได้สำเร็จ! จักรกลยักษ์หยุดชะงักลง ดวงตาสีฟ้าค่อยๆ ดับลงอย่างไร้พิษสง (+100 XP, ได้รับแกนพลังงานโบราณ)',
          rewards: { xp: 150, gold: 100, items: ['phoenix_feather'] },
          worldStateEffects: { corruptionChange: -15 }
        },
        failureOutcome: {
          narrativeEn: 'The steam jet knocks you airborne! The golem swings into combat mode with whirring blades!',
          narrativeTh: 'ไอพ่นแรงดันสูงซัดคุณลอยละลิ่ว! โกเลมหันขวับเข้าสู่โหมดสังหารพร้อมใบมีดหมุนวน!',
          combatEncounter: {
            enemyId: 'cave_troll', // Using existing heavy tank template
            onVictoryStageId: 'stage_ruins_library_of_stars'
          },
          failForward: 'Fail-Forward: Disarm attempt fails, transitioning smoothly into a tactical boss brawl.'
        }
      }
    ]
  },

  'stage_ruins_library_of_stars': {
    id: 'stage_ruins_library_of_stars',
    regionId: 'ancient_ruins',
    locationId: 'loc_ruins_archive',
    titleEn: 'The Library of Starlight',
    titleTh: 'หอสมุดบันทึกแสงดารา (Astralis Archive)',
    descriptionEn: 'Floating crystalline codices drift in silent orbits around an illuminated celestial globe. Inscribed upon the walls is the lost chronicle of the Aether Calamity.',
    descriptionTh: 'หนังสือผลึกลอยวนอย่างเงียบเชียบรอบลูกโลกดาราศาสตร์ที่เปล่งประกาย บนผนังศิลาสลักพงศาวดารการล่มสลายของอารยธรรมเอเธอร์โบราณ',
    stageType: 'story',
    background: 'ancient_altar',
    speakerEn: 'The Archivist Phantom',
    speakerTh: 'วิญญาณผู้พิทักษ์บันทึก',
    speakerPortrait: '📖',
    bgmMood: 'peaceful',
    availableChoices: [
      {
        id: 'c_library_absorb_knowledge',
        textEn: 'Absorb the celestial wisdom (Permanent +2 INT & WIS check bonus, +Codex unlock)',
        textTh: 'ซึมซับปรีชาญาณแห่งดวงดาว (เพิ่มโบนัสการทอย INT และ WIS ถาวร, ปลดล็อกคลังความรู้)',
        icon: '🧠',
        hideIfConsumed: true,
        successOutcome: {
          narrativeEn: 'Starlight streams into your mind. You now comprehend the weakness of the Hollow Warden and the secret of purifying the realm!',
          narrativeTh: 'แสงดวงดาวหลั่งไหลเข้าสู่ห้วงคำนึง คุณล่วงรู้จุดอ่อนที่แท้จริงของผู้พิทักษ์กลวงเปล่าและวิธีชำระล้างแผ่นดิน!',
          rewards: { xp: 200, skillPoints: 1 },
          unlocks: { codex: ['codex_astralis_lore'] },
          worldStateEffects: {
            legacyDecision: {
              id: 'dec_absorbed_astral_knowledge',
              titleEn: 'Unlocked the Lost Astralis Archive',
              titleTh: 'ปลดล็อกคลังความรู้แอสตราลิส',
              choiceEn: 'Communed with the celestial knowledge crystals.',
              choiceTh: 'เชื่อมต่อจิตกับผลึกบันทึกแห่งดวงดาว',
              consequenceEn: 'Permanent insight into boss mechanics and ancient history.',
              consequenceTh: 'ล่วงรู้ความลับของบอสและประวัติศาสตร์ที่สาบสูญ'
            }
          }
        }
      }
    ]
  },

  // =========================================================================
  // 6. DUNGEON AREA (SUNKEN CITADEL) (3+ STAGES)
  // =========================================================================

  'stage_dungeon_flooded_corridor': {
    id: 'stage_dungeon_flooded_corridor',
    regionId: 'sunken_dungeon',
    locationId: 'loc_dungeon_sluice',
    titleEn: 'Flooded Sluice Corridor',
    titleTh: 'ทางเดินประตูระบายน้ำท่วมขัง (Sunken Citadel)',
    descriptionEn: 'Frigid black water reaches up to your waist. Rotting tapestries drift like drowned ghosts, and bubbles break the surface where subterranean beasts lie in wait.',
    descriptionTh: 'น้ำเย็นเฉียบสีดำท่วมสูงถึงเอว ผ้าม่านโบราณเปื่อยยุ่ยลอยคว้างราวกับวิญญาณคนจมน้ำ พรายฟองอากาศผุดขึ้นจากผิวน้ำบ่งบอกถึงอสูรที่ซุ่มรออยู่ด้านล่าง',
    stageType: 'dungeon',
    background: 'night_dungeon',
    speakerEn: 'Sunken Catacombs',
    speakerTh: 'สุสานใต้สายน้ำ',
    speakerPortrait: '🌊',
    bgmMood: 'tension',
    availableChoices: [
      {
        id: 'c_dungeon_drain_water',
        textEn: '[Athletics / STR] Force the rusted sluice wheel to drain the submerged hallway',
        textTh: '[พละกำลัง / STR] ออกแรงหมุนพวงมาลัยเหล็กขึ้นสนิมเพื่อระบายน้ำออกจากโถง',
        tag: '[STR DC 13]',
        icon: '🚰',
        diceCheck: {
          abilityKey: 'str',
          dc: 13,
          descriptionEn: 'Cracking the sediment seal on centuries-old iron gears',
          descriptionTh: 'บดขยี้สนิมและตะกอนที่เกาะแน่นบนเฟืองเหล็ก'
        },
        successOutcome: {
          narrativeEn: 'The iron wheel turns with an agonizing screech. Giant floodgates drop, and millions of gallons of water drain away, exposing dry stone and safe footing!',
          narrativeTh: 'พวงมาลัยเหล็กหมุนส่งเสียงเสียดสี ประตูระบายน้ำยักษ์เลื่อนเปิดออก น้ำนับล้านแกลลอนไหลพรวดลงสู่ก้นเหว เผยให้เห็นพื้นหินแห้งสนิท!',
          rewards: { xp: 100 },
          nextStageId: 'stage_dungeon_torture_chamber'
        },
        failureOutcome: {
          narrativeEn: 'The wheel snaps in your grip! Lurking marsh abominations surge out of the depths to attack!',
          narrativeTh: 'ก้านพวงมาลัยหักคามือ! อสูรใต้น้ำพุ่งทะยานขึ้นมาจากความมืดเข้าจู่โจม!',
          combatEncounter: {
            enemyId: 'shadow_wolf',
            onVictoryStageId: 'stage_dungeon_torture_chamber'
          },
          failForward: 'Fail-Forward: You must fight the water beasts, after which you climb over the broken gate.'
        }
      }
    ]
  },

  'stage_dungeon_torture_chamber': {
    id: 'stage_dungeon_torture_chamber',
    regionId: 'sunken_dungeon',
    locationId: 'loc_dungeon_torture',
    titleEn: 'The Iron Oubliette & Captives',
    titleTh: 'คุกทรมานกรงเหล็กดิ่งเหว',
    descriptionEn: 'Rusted cages hang over a chasm of green sulfur fire. Inside one of the cages, a bruised paladin of the Sunreach Order breathes weakly, bound in runic chains.',
    descriptionTh: 'กรงเหล็กขึ้นสนิมแขวนแกว่งไกวเหนือปากเหวเปลวเพลิงกำมะถันสีเขียว ในกรงขังหนึ่งมีอัศวินพาลาดินแห่งซันรีชในสภาพบอบช้ำ สวมโซ่ตรวนสะกดเวทมนตร์',
    stageType: 'social',
    background: 'night_dungeon',
    speakerEn: 'Captive Paladin Sir Joshua',
    speakerTh: 'เซอร์ โจชัวร์ อัศวินผู้ถูกคุมขัง',
    speakerPortrait: '🛡️',
    bgmMood: 'tension',
    availableChoices: [
      {
        id: 'c_free_paladin',
        textEn: '[Lockpicking / DEX] Pick the intricate cult lock and free the paladin',
        textTh: '[สะเดาะกลอน / DEX] ปลดล็อคแม่กุญแจเวทมนตร์ของลัทธิและปล่อยตัวอัศวิน',
        tag: '[DEX DC 12]',
        icon: '🗝️',
        diceCheck: {
          abilityKey: 'dex',
          dc: 12,
          descriptionEn: 'Bypassing the needle-poison trap in the keyhole',
          descriptionTh: 'สะเดาะกลอนโดยหลบหลีกเข็มอาบยาพิษที่ซ่อนอยู่ในรูกุญแจ'
        },
        successOutcome: {
          narrativeEn: 'Click! The lock springs open. Sir Joshua drops to one knee and blesses your weapons with Radiant Holy Light (+Divine Smite effect)!',
          narrativeTh: 'กริ๊ก! แม่กุญแจดีดเปิดออก เซอร์โจชัวร์คุกเข่าลงและสวดอวยพรให้แก่อาวุธของปาร์ตี้ด้วยแสงศักดิ์สิทธิ์ (+โบนัสโจมตีธาตุแสงศักดิ์สิทธิ์)!',
          rewards: { xp: 120, items: ['potion_health'] },
          factionEffects: [{ factionId: 'guild', change: 25 }],
          nextStageId: 'stage_dungeon_inner_sanctum'
        },
        failureOutcome: {
          narrativeEn: 'The poison needle pricks your thumb (Takes 8 Poison Dmg). You still snap the chain and free him.',
          narrativeTh: 'เข็มอาบยาพิษดีดแทงนิ้วของคุณ (เสีย 8 Poison Dmg) แต่คุณก็สามารถพังโซ่ตรวนช่วยเขาออกมาได้',
          penalties: { hpLoss: 8 },
          nextStageId: 'stage_dungeon_inner_sanctum',
          failForward: 'Fail-Forward: You absorb minor trap damage, but complete the rescue.'
        }
      }
    ]
  },

  'stage_dungeon_inner_sanctum': {
    id: 'stage_dungeon_inner_sanctum',
    regionId: 'sunken_dungeon',
    locationId: 'loc_dungeon_sanctum',
    titleEn: 'The Inner Hollow Sanctum',
    titleTh: 'โถงวิหารชั้นในสุดแห่งความว่างเปล่า',
    descriptionEn: 'Pillars of black glass rise toward a vaulted ceiling veiled in dark lightning. At the center stands the Hollow Warden, blade wreathed in screaming violet souls.',
    descriptionTh: 'เสาแก้วสีดำตั้งตระหง่านค้ำเพดานทรงโค้งที่มีสายฟ้าสีม่วงแล่นผ่าน ณ ใจกลางโถง ผู้พิทักษ์กลวงเปล่ายืนหยัด ดาบศึกในมือลุกโชนด้วยวิญญาณกรีดร้อง',
    stageType: 'boss',
    background: 'boss_arena',
    speakerEn: 'The Hollow Warden',
    speakerTh: 'ผู้พิทักษ์กลวงเปล่า (Hollow Warden)',
    speakerPortrait: '💀',
    bgmMood: 'boss',
    availableChoices: [
      {
        id: 'c_fight_warden',
        textEn: '[Climactic Battle] Engage the Hollow Warden in mortal combat!',
        textTh: '[ศึกตัดสินชะตากรรม] เข้าประจันหน้ากับผู้พิทักษ์กลวงเปล่า!',
        icon: '⚔️',
        successOutcome: {
          narrativeEn: 'You unsheathe your steel as the boss unleashes a bone-chilling battle roar!',
          narrativeTh: 'คุณชักดาบขึ้นพร้อมกันทั้งปาร์ตี้ ขณะที่บอสคำรามก้องสะท้านปฐพี!',
          combatEncounter: {
            enemyId: 'hollow_warden',
            onVictoryStageId: 'stage_eldermoor_festival_hall'
          }
        }
      }
    ]
  },

  // =========================================================================
  // 7. CORRUPTED ZONE (THE SCAR) (2+ STAGES)
  // =========================================================================

  'stage_corrupted_scar_edge': {
    id: 'stage_corrupted_scar_edge',
    regionId: 'corrupted_scar',
    locationId: 'loc_scar_edge',
    titleEn: 'The Boiling Glass Rim',
    titleTh: 'ขอบผาแก้วหลอมเหลว (Corrupted Scar)',
    descriptionEn: 'The very earth has turned to razor-sharp black obsidian. Toxic violet vapors billow from the canyon, burning your lungs with raw cosmic energy.',
    descriptionTh: 'แผ่นดินหลอมละลายกลายเป็นแก้วภูเขาไฟสีดำคมกริบ ไอพิษสีม่วงพวยพุ่งขึ้นมาจากรอยแยก แผดเผาปอดด้วยพลังงานคอสมิกดิบอันตราย',
    stageType: 'exploration',
    background: 'boss_arena',
    speakerEn: 'Toxic Aether Winds',
    speakerTh: 'ลมกรดเอเธอร์พิษ',
    speakerPortrait: '🌋',
    bgmMood: 'tension',
    availableChoices: [
      {
        id: 'c_scar_endure_winds',
        textEn: '[Constitution / Survival] Endure the searing heat and forge a trail across the obsidian bridge',
        textTh: '[ความอดทน / CON] ทนทานต่อคลื่นความร้อนและบุกเบิกเส้นทางข้ามสะพานแก้วคมกริบ',
        tag: '[CON DC 13]',
        icon: '🛡️',
        diceCheck: {
          abilityKey: 'con',
          dc: 13,
          descriptionEn: 'Holding breath and resisting radiant cosmic burns',
          descriptionTh: 'กลั้นหายใจและต้านทานรังสีความร้อนที่แผดเผา'
        },
        successOutcome: {
          narrativeEn: 'Your sheer physical fortitude withstands the scorched gale. You secure a guide rope across the abyss (+100 XP, Scar Trail opened)!',
          narrativeTh: 'ความอดทนอันไร้ขีดจำกัดช่วยให้คุณต้านทานความร้อนได้สำเร็จ คุณผูกเชือกนำทางข้ามหุบเหวได้ (+100 XP, เปิดเส้นทางรอยแยกทมิฬ)!',
          rewards: { xp: 120, gold: 80 },
          nextStageId: 'stage_corrupted_monolith'
        },
        failureOutcome: {
          narrativeEn: 'The glass shards cut through your boots (Party takes 10 Slashing Dmg), but you drag yourself across to the other side.',
          narrativeTh: 'คมแก้วบาดทะลุรองเท้าบูท (ทุกคนเสีย 10 Slashing Dmg) แต่คุณก็สามารถกัดฟันลากสังขารข้ามมาถึงอีกฝั่งได้',
          penalties: { hpLoss: 10 },
          nextStageId: 'stage_corrupted_monolith',
          failForward: 'Fail-Forward: You suffer cuts and burn damage, but successfully reach the opposite cliff.'
        }
      }
    ]
  },

  'stage_corrupted_monolith': {
    id: 'stage_corrupted_monolith',
    regionId: 'corrupted_scar',
    locationId: 'loc_scar_monolith',
    titleEn: 'The Abyssal Spire Core',
    titleTh: 'แกนกลางเสาผลึกศิลากลืนวิญญาณ',
    descriptionEn: 'The kilometer-high violet needle pierces the clouds. Cultist zealots in obsidian robes kneel in worship around the pulsing epicenter of corruption.',
    descriptionTh: 'เสาเข็มผลึกสีม่วงสูงเสียดฟ้าแทงทะลุม่านเมฆ นักบวชลัทธิคลั่งในชุดคลุมสีดำกำลังคุกเข่าสวดมนตร์รอบศูนย์กลางการแพร่กระจายความเสื่อมทราม',
    stageType: 'boss',
    background: 'crystal_grove',
    speakerEn: 'Cult Archon Malakor',
    speakerTh: 'อัครสาวกลัทธิ มาลาคอร์',
    speakerPortrait: '🌑',
    bgmMood: 'boss',
    availableChoices: [
      {
        id: 'c_scar_shatter_spire',
        textEn: '[Climactic Raid] Strike down Archon Malakor and shatter the continental beacon',
        textTh: '[การบุกจู่โจมครั้งประวัติศาสตร์] สังหารมาลาคอร์และทำลายเสาส่งสัญญาณมืดระดับทวีป',
        icon: '⚔️',
        successOutcome: {
          narrativeEn: 'Malakor roars with fanatic frenzy as dark lightning erupts from his staff!',
          narrativeTh: 'มาลาคอร์คำรามด้วยความบ้าคลั่ง ขณะที่สายฟ้าสีดำระเบิดออกจากไม้เท้าของเขา!',
          combatEncounter: {
            enemyId: 'corrupted_aether_colossus',
            onVictoryStageId: 'stage_eldermoor_festival_hall'
          }
        }
      }
    ]
  },

  // =========================================================================
  // 8. CONTEXTUAL RANDOM ENCOUNTERS (5+ STAGES)
  // =========================================================================

  'stage_encounter_syndicate_ambush': {
    id: 'stage_encounter_syndicate_ambush',
    regionId: 'black_hollow',
    locationId: 'loc_black_hollow_ambush',
    titleEn: 'Syndicate Hit Squad Ambush!',
    titleTh: 'การซุ่มโจมตีของหน่วยสังหารสมาคมเงามืด!',
    descriptionEn: 'Crossbow bolts embed into the dirt inches from your feet! Shadow corsairs leap from the crags with poisoned daggers drawn: "The Whispering Baron sends his regards!"',
    descriptionTh: 'ลูกหน้าไม้ยิงปักพื้นห่างจากเท้าคุณเพียงไม่กี่นิ้ว! มือสังหารในเงามืดกระโจนลงมาจากชะง่อนผาพร้อมกริชอาบยาพิษ: "บารอนผู้กระซิบฝากความระลึกถึงมา!"',
    stageType: 'random_encounter',
    background: 'ruins_rain',
    speakerEn: 'Syndicate Assassin',
    speakerTh: 'มือสังหารสมาคมเงามืด',
    speakerPortrait: '🗡️',
    bgmMood: 'combat',
    availableChoices: [
      {
        id: 'c_encounter_ambush_fight',
        textEn: 'Fight off the assassins',
        textTh: 'ต่อสู้ขับไล่มือสังหาร',
        icon: '⚔️',
        successOutcome: {
          narrativeEn: 'You draw steel to meet their lethal assault!',
          narrativeTh: 'คุณชักดาบขึ้นพร้อมรับมือการจู่โจมสังหาร!',
          combatEncounter: {
            enemyId: 'bandit_scout',
            enemyIds: ['bandit_scout'],
            onVictoryStageId: 'stage_eldermoor_square'
          }
        }
      }
    ]
  },

  'stage_encounter_guild_patrol': {
    id: 'stage_encounter_guild_patrol',
    regionId: 'guild_outpost',
    locationId: 'loc_guild_bounties',
    titleEn: 'Friendly Guild Ranger Patrol',
    titleTh: 'หน่วยพรานแห่งกิลด์นักผจญภัยลาดตระเวน',
    descriptionEn: 'A troop of green-cloaked Aetherian Guild Rangers salutes your colors. Recognizing your high guild standing, they share trail rations and give tactical warnings.',
    descriptionTh: 'กองร้อยพรานแห่งกิลด์นักผจญภัยในชุดคลุมสีเขียวทำความเคารพตราของคุณ เมื่อจำได้ว่าคุณคือสมาชิกคนสำคัญ พวกเขาจึงร่วมแบ่งปันเสบียงและแจ้งเตือนข่าวกรอง',
    stageType: 'random_encounter',
    background: 'forest_mist',
    speakerEn: 'Ranger Captain Thorne',
    speakerTh: 'ผู้กองธอร์น',
    speakerPortrait: '🏹',
    bgmMood: 'peaceful',
    availableChoices: [
      {
        id: 'c_patrol_accept_aid',
        textEn: 'Accept field rations and trade intelligence (+15 Party HP, +20 Guild Rep)',
        textTh: 'รับเสบียงเดินป่าและแลกเปลี่ยนข่าวกรอง (+15 HP แก่ปาร์ตี้, +20 ชื่อเสียงกิลด์)',
        icon: '🍞',
        successOutcome: {
          narrativeEn: 'The warm dried venison and herbal broth restore your stamina. Thorne points out safe trails ahead.',
          narrativeTh: 'เนื้อกวางตากแห้งและน้ำแกงสมุนไพรอุ่นๆ ช่วยฟื้นฟูกำลังวังชา ธอร์นชี้แนะเส้นทางปลอดภัยข้างหน้าให้แก่คุณ',
          rewards: { xp: 40, gold: 20 },
          factionEffects: [{ factionId: 'guild', change: 20 }],
          nextStageId: 'stage_eldermoor_square'
        }
      }
    ]
  },

  'stage_encounter_aether_blight_anomaly': {
    id: 'stage_encounter_aether_blight_anomaly',
    regionId: 'aetherwood',
    locationId: 'loc_aetherwood_grove',
    titleEn: 'Wild Aether Blight Storm',
    titleTh: 'พายุหมอกผลึกเอเธอร์แปรปรวน',
    descriptionEn: 'The sky turns indigo. Sparks of wild crystalline lightning strike the pine needles around you, threatening to blind the party or overload magical items.',
    descriptionTh: 'ท้องฟ้าเปลี่ยนเป็นสีครามเข้ม ประกายสายฟ้าผลึกฟาดเปรี้ยงปร้างลงบนยอดสนรอบตัว เสี่ยงที่จะทำให้ปาร์ตี้ตาพร่ามัวหรือไอเทมเวทมนตร์ระเบิดพลังเกินขนาด',
    stageType: 'random_encounter',
    background: 'crystal_grove',
    speakerEn: 'The Aether Tempest',
    speakerTh: 'พายุหมุนเอเธอร์',
    speakerPortrait: '⚡',
    bgmMood: 'tension',
    availableChoices: [
      {
        id: 'c_tempest_absorb',
        textEn: '[Arcana / INT] Ground the electrical storm into an empty gem flask',
        textTh: '[เวทมนตร์ / INT] ถ่ายประจุสายฟ้าลงในขวดแก้วมนตราเพื่อสะสมพลัง',
        tag: '[INT DC 12]',
        icon: '🧪',
        diceCheck: {
          abilityKey: 'int',
          dc: 12,
          descriptionEn: 'Creating a makeshift lightning capacitor',
          descriptionTh: 'ประดิษฐ์ตัวนำประจุเพื่อดูดซับพลังงานไฟฟ้า'
        },
        successOutcome: {
          narrativeEn: 'Lightning swirls into the bottle! You harvest an Overcharged Aether Battery (+100 XP, rare item)!',
          narrativeTh: 'สายฟ้าหมุนวนเข้าไปในขวดแก้ว! คุณเก็บเกี่ยวผลึกพลังงานเอเธอร์ประจุเต็มเปี่ยมได้สำเร็จ (+100 XP, ไอเทมหายาก)!',
          rewards: { xp: 100, items: ['potion_mana'] },
          worldStateEffects: { aetherChange: 15 },
          nextStageId: 'stage_aetherwood_whispering_grove'
        },
        failureOutcome: {
          narrativeEn: 'The flask shatters! The shockwave singes your robes (Takes 8 Lightning Dmg), but the storm dissipates.',
          narrativeTh: 'ขวดแก้วแตกละเอียด! คลื่นกระแทกช็อตใส่เสื้อคลุม (เสีย 8 Lightning Dmg) แต่พายุก็สลายตัวไป',
          penalties: { hpLoss: 8 },
          failForward: 'Fail-Forward: You take minor shock damage, but the anomaly clears.'
        }
      }
    ]
  },

  'stage_encounter_lost_pilgrim': {
    id: 'stage_encounter_lost_pilgrim',
    regionId: 'eldermoor',
    locationId: 'loc_eldermoor_square',
    titleEn: 'The Injured Hermit of the Ridge',
    titleTh: 'ฤๅษีผู้บาดเจ็บแห่งสันเขา',
    descriptionEn: 'An elderly traveler lies collapsed beside an overturned cart, his ankle broken. In his satchel lies a forbidden theological text bearing the mark of the Corrupted Order.',
    descriptionTh: 'นักเดินทางชรานอนหมดสติอยู่ข้างเกวียนที่คว่ำ ข้อเท้าหัก ในย่ามของเขามีคัมภีร์เทววิทยาต้องห้ามที่มีตราประทับของลัทธิผลึกทมิฬ',
    stageType: 'social',
    background: 'ruins_rain',
    speakerEn: 'Injured Hermit Brother Cassian',
    speakerTh: 'บราเธอร์ คาสเซียน',
    speakerPortrait: '📜',
    bgmMood: 'mystery',
    availableChoices: [
      {
        id: 'c_pilgrim_heal_and_question',
        textEn: '[Medicine / WIS] Set his broken bone and question him about the dark scripture',
        textTh: '[การแพทย์ / WIS] ดามกระดูกและซักถามเกี่ยวกับคัมภีร์มืด',
        tag: '[WIS DC 11]',
        icon: '🩹',
        diceCheck: {
          abilityKey: 'wis',
          dc: 11,
          descriptionEn: 'Delicately splinting the fracture while extracting truth',
          descriptionTh: 'ดามกระดูกอย่างชำนาญพร้อมสืบหาความจริงด้วยความสุภาพ'
        },
        successOutcome: {
          narrativeEn: 'He weeps with relief and confesses: he was blackmailed by the cult. In gratitude, he hands you the key to their secret meeting house.',
          narrativeTh: 'เขาร่ำไห้ด้วยความโล่งใจและสารภาพว่าถูกลัทธิขู่กรรโชก ด้วยความสำนึกในบุญคุณ เขาจึงมอบกุญแจลับสู่บ้านประชุมของลัทธิให้แก่คุณ',
          rewards: { xp: 80, gold: 30 },
          factionEffects: [{ factionId: 'village', change: 15 }]
        },
        failureOutcome: {
          narrativeEn: 'You bandage the ankle awkwardly, but he gives you a healing draft as thanks before limping away.',
          narrativeTh: 'คุณพันผ้าพันแผลอย่างทุลักทุเล แต่เขาก็มอบยารักษาแผลให้เป็นการตอบแทนก่อนจะกะเผลกจากไป',
          rewards: { items: ['potion_health'] },
          failForward: 'Fail-Forward: You gain medicine rewards without unlocking the cultist key.'
        }
      }
    ]
  },

  'stage_encounter_wandering_merchant': {
    id: 'stage_encounter_wandering_merchant',
    regionId: 'eldermoor',
    locationId: 'loc_eldermoor_square',
    titleEn: 'The Astralis Caravan Peddler',
    titleTh: 'คาราวานพ่อค้าเร่แห่งแอสตราลิส',
    descriptionEn: 'A colorful gypsy wagon drawn by two armored highland yaks pulls up. The merchant spreads velvet cloths covered in enchanted rings, dwarven whetstones, and phoenix plumes.',
    descriptionTh: 'เกวียนคาราวานสีสันสดใสเทียมด้วยจามรีเกราะหนาสองตัวหยุดลง พ่อค้าคลี่ผ้ากำมะหยี่ที่เต็มไปด้วยแหวนมนตรา หินลับมีดคนแคระ และขนนกฟีนิกซ์หายาก',
    stageType: 'shop',
    background: 'tavern_warm',
    speakerEn: 'Peddler Faruq',
    speakerTh: 'ฟารุก พ่อค้าเร่แดนไกล',
    speakerPortrait: '🐫',
    bgmMood: 'peaceful',
    availableChoices: [
      {
        id: 'c_peddler_bargain',
        textEn: '[Charisma / Barter] Haggle for a rare Phoenix Feather and restorative elixirs',
        textTh: '[เสน่ห์บารมี / ต่อรอง] เจรจาต่อรองขอซื้อขนนกฟีนิกซ์และน้ำยาฟื้นพลังในราคาพิเศษ',
        tag: '[CHA DC 12]',
        icon: '🪶',
        diceCheck: {
          abilityKey: 'cha',
          dc: 12,
          descriptionEn: 'Flattering the foreign peddler and praising his rare wares',
          descriptionTh: 'เจรจาพาทีและชื่นชมสินค้าแปลกตาเพื่อขอลดราคา'
        },
        successOutcome: {
          narrativeEn: 'Faruq chuckles: "You have the golden tongue of a Sunreach ambassador!" He sells you a genuine Phoenix Feather for only 40 Gold!',
          narrativeTh: 'ฟารุกหัวเราะชอบใจ: "ท่านมีวาจาคมคายเหมือนทูตแห่งซันรีช!" เขายอมขายขนนกฟีนิกซ์แท้ให้คุณในราคาเพียง 40 Gold!',
          rewards: { xp: 60, items: ['phoenix_feather'] },
          penalties: { goldLoss: 40 }
        },
        failureOutcome: {
          narrativeEn: 'Faruq shrugs: "Prices are firm, friend. But have a cup of warm spiced tea on the house."',
          narrativeTh: 'ฟารุกยักไหล่: "ราคานี้ลดไม่ได้จริงๆ สหาย แต่เชิญดื่มชาร้อนหอมกรุ่นฟรีสักถ้วยเถิด"',
          rewards: { xp: 20 },
          failForward: 'Fail-Forward: No loss; party is refreshed by warm spiced tea.'
        }
      }
    ]
  }
};
