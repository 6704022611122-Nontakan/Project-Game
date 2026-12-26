/** Chapter 4: the star beneath the well, and the ways it can end. */

import { GameSaveData, StoryNode } from '../types/game';
import { all, any, beat, fight, flag, forBand, go, hasHeart, hasShard, knowsStar, rep, roll, scene, tomasFriend, withParty } from './storyKit';

export type EndingId = 'dawn' | 'sky' | 'warden' | 'power' | 'oath' | 'void';

const f = (s: GameSaveData, name: string) => !!s.storyFlags[name];

/** The Elder fights with whatever the star was fed and whoever stands against him. */
const elderHp = forBand(s =>
  1 + (f(s, 'heartGiven') ? 0.2 : 0) + (f(s, 'elderHadTime') ? 0.1 : 0) - (f(s, 'corinAtWell') ? 0.2 : 0) - (f(s, 'villageKnows') ? 0.1 : 0));

/** Everything that was taken from the star, or given to it, shows up here. */
const starHp = forBand(s => Math.max(0.6,
  1 + (f(s, 'heartGiven') ? 0.15 : 0) + (f(s, 'ateCrumb') ? 0.05 : 0) + (f(s, 'soldTubes') || f(s, 'sealSyndicate') ? 0.05 : 0) - (f(s, 'freedCrumb') ? 0.08 : 0) - (f(s, 'sealHome') ? 0.08 : 0) - (f(s, 'sealGuild') ? 0.05 : 0) + (f(s, 'crackedGrove') ? 0.05 : 0) - (f(s, 'heartCracked') ? 0.15 : 0)
  - (f(s, 'rushedWell') ? 0.1 : 0) - (f(s, 'golemHoldsDoor') ? 0.1 : 0) - (f(s, 'plannedAttack') ? 0.1 : 0) - (f(s, 'arrivedBeforeBell') ? 0.05 : 0)));

const canSendHome = all(knowsStar, hasShard, hasHeart);
const missingForSky = (s: GameSaveData) => {
  if (!knowsStar(s)) return { en: 'You do not know enough about what the star is', th: 'คุณยังรู้ไม่พอว่าดวงดาวนี้คืออะไร' };
  if (!hasShard(s)) return { en: 'You no longer have the splinter from Aetherwood', th: 'คุณไม่มีเศษผลึกจากป่าเอเธอร์วู้ดแล้ว' };
  return hasHeart(s) ? null : { en: 'The Astral Heart is broken, spent or in other hands', th: 'หัวใจดาราจักรแตกสลาย ถูกใช้ หรืออยู่ในมือคนอื่นแล้ว' };
};

const ending = (
  id: EndingId, name: [string, string], look: Parameters<typeof scene>[4], text: [string, string], speaker: 'dm' | 'star' | 'elder' | 'malakor' = 'dm'
): StoryNode => scene(`ending_${id}`, 4, name, speaker, look, text, [
  { id: `c_epilogue_${id}`, textEn: 'See what became of everyone', textTh: 'ดูว่าทุกคนเป็นอย่างไรต่อไป', type: 'epilogue' }
], {
  onEnter: s => ({ storyFlags: { ...s.storyFlags, storyEnded: true, ending: id } })
});

export const FINALE_SCENES: StoryNode[] = [
  scene('ch4_sky_breaks', 4, ['The Crack in the Sky', 'รอยแตกบนฟ้า'], 'dm', ['village_star', 'aether_sparks', 'tension'],
    ['The bell has been ringing by itself since dawn. Light runs down out of the crack in the sky like water down a wall, and where it touches the square people stop walking, smile, and turn to face the well.\n\nElder Oakhaven\'s door is open. He is not inside. On the well\'s rim lies his walking stick, forty notches cut into the wood and room for one more.',
      'ระฆังดังขึ้นเองมาตั้งแต่เช้ามืด แสงไหลลงจากรอยแตกบนฟ้าเหมือนน้ำไหลตามผนัง ตรงไหนที่มันแตะลานหมู่บ้าน ผู้คนก็หยุดเดิน ยิ้ม แล้วหันหน้าไปทางบ่อน้ำ\n\nประตูบ้านผู้เฒ่าโอ๊คฮาเวนเปิดอยู่ แต่เขาไม่อยู่ข้างใน บนขอบบ่อมีไม้เท้าของเขาวางไว้ บนเนื้อไม้มีรอยบากสี่สิบรอย และยังเหลือที่ว่างอีกหนึ่งรอย'],
    [
      go('c_ch4_evacuate', ['Get everyone out of the village first', 'พาทุกคนออกจากหมู่บ้านก่อน'], 'ch4_evacuation', beat(['You start at the houses closest to the well.', 'คุณเริ่มจากบ้านที่อยู่ใกล้บ่อน้ำที่สุด'], { rep: { village: 20 }, relation: { aria: 12, boran: 12, all: 3 }, flags: { evacuated: true, elderHadTime: true } })),
      go('c_ch4_hall', ['Search the Elder\'s house', 'ค้นบ้านของผู้เฒ่า'], 'ch4_hall', beat(['The hearth is cold. It looks as though it has been cold for years.', 'เตาผิงเย็นเฉียบ ดูเหมือนมันเย็นมาหลายปีแล้ว'], { xp: 40 })),
      go('c_ch4_rush', ['Go straight down the well', 'ลงบ่อน้ำไปทันที'], 'ch4_well', beat(['Every step you gain on him is a step someone up here has to take alone.', 'ทุกก้าวที่คุณไล่ทันเขา คือก้าวที่ใครบางคนข้างบนนี้ต้องเดินเพียงลำพัง'], { corruption: 4, flags: { rushedWell: true } }))
    ], { echoes: [
      { when: flag('malakorJailed'), en: 'Two knights are bringing Malakor across the square in irons. He looks at the well and holds up his chained hands. "Let me carry the children," he says. They let him.', th: 'อัศวินสองคนพามาลาคอร์ในโซ่ตรวนข้ามลานมา เขามองบ่อน้ำแล้วชูมือที่ถูกล่ามขึ้น "ให้ข้าช่วยอุ้มเด็กเถิด" และพวกเขาก็ยอม' },
      { when: flag('sealVillage'), en: 'The blue fountain behind the chapel has boiled dry. Everyone who used to drink from it is smiling already.', th: 'น้ำพุสีครามหลังโบสถ์เดือดจนแห้ง ทุกคนที่เคยดื่มมันยิ้มอยู่แล้ว' },
      { when: flag('sealGuild'), en: 'The knights that Valdis left at the vault are on the road, running. "The iron burst!" one shouts. "But it held all night!"', th: 'อัศวินที่วัลดิสทิ้งไว้เฝ้าห้องใต้หอดูดาววิ่งมาตามถนน "เหล็กระเบิดแล้ว!" คนหนึ่งตะโกน "แต่มันทนได้ทั้งคืน!"' },
      { when: flag('wroteLinna'), en: 'Marta is not smiling. She stands with her hand flat against her doorframe. "I am coming down there with you," she says. "Do not argue."', th: 'มาร์ธาไม่ได้ยิ้ม นางยืนทาบมือไว้บนวงกบประตู "ข้าจะลงไปกับเจ้าด้วย" นางบอก "ไม่ต้องเถียง"' },
      { when: flag('liedLinna'), en: 'Marta is walking to the well with a bowl in her hands. She does not know who it is for.', th: 'มาร์ธาเดินไปทางบ่อน้ำ ในมือถือชามหนึ่งใบ นางไม่รู้ว่ามันเป็นของใคร' },
      { when: flag('rivalsAllied'), en: 'The Silver Five are already at the gate, passing children over the fence. "You take the well," shouts Seren. "We have got the rest."', th: 'คณะดาบเงินอยู่ที่ประตูแล้ว กำลังส่งเด็กๆ ข้ามรั้ว "ท่านไปที่บ่อน้ำ" เซเรนตะโกน "ที่เหลือพวกเราจัดการเอง"' },
      { when: flag('refugeesHome'), en: 'The newcomers know about losing a town in one night. They are the calmest people in the square.', th: 'ชาวบ้านใหม่รู้จักการเสียเมืองในคืนเดียว พวกเขาเป็นคนที่ใจเย็นที่สุดในลานหมู่บ้าน' },
      { when: flag('fedWolf'), en: 'A shadow wolf is lying across the path to the well. It lets no child past. You know those ribs: you fed them.', th: 'หมาป่าเงาตัวหนึ่งนอนขวางทางไปบ่อน้ำ มันไม่ยอมให้เด็กคนไหนผ่าน คุณจำซี่โครงคู่นั้นได้ คุณเคยให้อาหารมัน' },
      { when: flag('drakeOath'), en: 'High above the crack, something with wide white wings is circling.', th: 'สูงขึ้นไปเหนือรอยแตก มีบางสิ่งที่ปีกขาวกว้างกำลังบินวน' },
      { when: flag('arrivedBeforeBell'), en: 'You rode all night, and it shows on both sides: you are tired, and the star is not fully awake yet.', th: 'คุณควบม้ามาทั้งคืน และมันเห็นผลทั้งสองฝ่าย คุณเหนื่อย ส่วนดวงดาวก็ยังตื่นไม่เต็มที่' },
      { when: flag('sharedShard'), en: 'The young pine by the gate is holding back the light. Nobody standing in its shade has started to smile.', th: 'ต้นสนหนุ่มข้างประตูกำลังกั้นแสงเอาไว้ ไม่มีใครที่ยืนใต้ร่มของมันเริ่มยิ้ม' },
      { when: flag('heardTenYears'), en: 'Ten years, the woman at the inn had said. And ten before that.', th: 'สิบปี หญิงที่โรงเตี๊ยมเคยพูด และสิบปีก่อนหน้านั้น' }
    ] }),
  scene('ch4_crossroads', 4, ['The Bell Tower', 'หอระฆัง'], 'dm', ['village_star', 'aether_sparks', 'tension'],
    ['The crack is wider than when you left. There is still time, but you can count it.', 'รอยแตกกว้างกว่าตอนที่คุณจากไป ยังพอมีเวลา แต่นับได้แล้ว'],
    [
      go('c_cross_hall', ['Search the Elder\'s house', 'ค้นบ้านของผู้เฒ่า'], 'ch4_hall', undefined, { requiredCondition: s => !s.visitedNodes.includes('ch4_hall') }),
      go('c_cross_well', ['Go down the well', 'ลงไปในบ่อน้ำ'], 'ch4_well'),
      go('c_cross_back', ['Not yet: go back to prepare', 'ยังก่อน: กลับไปเตรียมตัว'], 'village_hub')
    ]),
  scene('ch4_evacuation', 4, ['The Smiling People', 'ผู้คนที่ยิ้มอยู่'], 'dm', ['village_star', 'aether_sparks', 'tension'],
    ['Most of Eldermoor follows you out to the pines, carrying children and chickens. But six people will not move. They stand in a ring around the well with light behind their eyes, smiling, and when you reach for one of them, all six turn their heads.',
      'ชาวเอลเดอร์มัวร์ส่วนใหญ่ตามคุณออกไปถึงแนวสน หอบทั้งเด็กทั้งไก่ แต่มีหกคนที่ไม่ยอมขยับ พวกเขายืนล้อมบ่อน้ำ มีแสงอยู่หลังดวงตา ยิ้มอยู่ และเมื่อคุณเอื้อมมือไปหาคนหนึ่ง ทั้งหกก็หันหน้ามาพร้อมกัน'],
    [
      roll('c_evac_names', ['Call each of them by name', 'เรียกชื่อพวกเขาทีละคน'], 'wis', 13, 'ch4_hall', 'ch4_evac_fight', {
        success: beat(['You learned these names over many small errands. One by one the smiles go out, and frightened, ordinary faces come back.', 'คุณจำชื่อเหล่านี้ได้จากธุระเล็กๆ น้อยๆ มากมาย รอยยิ้มดับลงทีละคน แล้วใบหน้าธรรมดาที่ตื่นกลัวก็กลับมา'], { xp: 120, rep: { village: 20 }, flags: { sixSaved: true } }),
        failure: beat(['You get one name wrong. The light notices.', 'คุณเรียกผิดไปหนึ่งชื่อ แสงนั้นรู้ตัว'])
      }),
      fight('c_evac_force', ['Knock them down before they reach the children', 'ล้มพวกเขาก่อนจะไปถึงเด็กๆ'], ['hollow_villager', 'hollow_villager'], 'ch4_hall', { effects: { relation: { boran: -8 }, flags: { struckVillagers: true } } }),
      go('c_evac_rope', ['Leave the guild knights to hold them', 'ให้อัศวินกิลด์ตรึงพวกเขาไว้'], 'ch4_hall', beat(['Six knights, six villagers, six very careful bear hugs.', 'อัศวินหกคน ชาวบ้านหกคน และการกอดรัดอย่างระมัดระวังหกครั้ง'], { rep: { guild: 5 }, flags: { sixSaved: true } }),
        { requiredCondition: flag('allyGuild') })
    ]),
  scene('ch4_evac_fight', 4, ['Too Many Hands', 'มือมากเกินไป'], 'dm', ['village_star', 'aether_sparks', 'combat'],
    ['They come at you slowly, still smiling, and very strong.', 'พวกเขาเดินเข้ามาหาคุณช้าๆ ยังคงยิ้มอยู่ และแข็งแรงมาก'],
    [fight('c_evac_fight_go', ['Hold them back', 'ต้านพวกเขาไว้'], ['hollow_villager', 'hollow_villager'], 'ch4_hall', { opening: 'ambushed', escort: 'hollow_villager' }),
      go('c_evac_let_go', ['Step aside and let them walk into the well', 'หลีกทาง ปล่อยให้พวกเขาเดินลงบ่อไป'], 'ch4_hall', beat(['You do not hear them land.', 'คุณไม่ได้ยินเสียงพวกเขาตกถึงก้น'], { corruption: 8, rep: { village: -25 }, relation: { all: -15 }, flags: { sixLost: true } }))]),

  scene('ch4_hall', 4, ['The Ledger', 'สมุดบัญชี'], 'dm', ['elder_hall', 'darkness', 'mystery'],
    ['One chair. One cup. Behind the bookcase, a room with no dust in it, and a ledger as thick as a doorstep.\n\nForty entries, ten years apart. A name, an age, and in the last column the same word each time, in the same handwriting, for four hundred years: "Willing." Nobody in Eldermoor has ever asked how old the Elder is. It strikes you now that you never did either.\n\nThe first line reads "Corin, 24." The thirty-seventh, "Ysolde, 17." The fortieth, "Linna, 22." A forty-first has been started. There is only a first letter, and it is an O.',
      'เก้าอี้ตัวเดียว ถ้วยใบเดียว หลังชั้นหนังสือมีห้องที่ไม่มีฝุ่นสักเม็ด กับสมุดบัญชีเล่มหนาเท่าธรณีประตู\n\nสี่สิบรายการ ห่างกันสิบปี ชื่อ อายุ และช่องสุดท้ายเป็นคำเดียวกันทุกครั้ง ด้วยลายมือเดียวกันตลอดสี่ร้อยปี: "เต็มใจ" ไม่เคยมีใครในเอลเดอร์มัวร์ถามว่าผู้เฒ่าอายุเท่าไร และคุณเพิ่งนึกได้ว่าคุณเองก็ไม่เคยถาม\n\nบรรทัดแรกเขียนว่า "โคริน, 24" บรรทัดที่สามสิบเจ็ด "อิโซลเดอ, 17" บรรทัดที่สี่สิบ "ลินนา, 22" บรรทัดที่สี่สิบเอ็ดเริ่มเขียนไว้แล้ว มีเพียงตัวอักษรแรก คือตัว อ.'],
    [
      go('c_hall_take', ['Take the ledger with you', 'เก็บสมุดบัญชีติดตัวไป'], 'ch4_well', beat(['It is heavier than any book should be.', 'มันหนักกว่าที่หนังสือเล่มไหนควรจะหนัก'], { xp: 60, flags: { hasLedger: true, suspectElder: true } })),
      go('c_hall_read_out', ['Read the names aloud to the village', 'อ่านรายชื่อให้คนทั้งหมู่บ้านฟัง'], 'ch4_well', beat(['Nobody interrupts. At the thirty-fifth name an old woman puts down her basket. "That was my sister," she says. "I had a sister." Then they start lighting lanterns, one for each name, and set them around the well.', 'ไม่มีใครขัดจังหวะ พอถึงชื่อที่สามสิบห้า หญิงชราคนหนึ่งวางตะกร้าลง "นั่นพี่สาวข้า" นางพูด "ข้าเคยมีพี่สาว" แล้วพวกเขาก็เริ่มจุดตะเกียง หนึ่งดวงต่อหนึ่งชื่อ วางล้อมรอบบ่อน้ำ'], { rep: { village: 15 }, corruption: -6, flags: { hasLedger: true, villageKnows: true } })),
      go('c_hall_burn', ['Burn it: they should not have to know', 'เผามันทิ้ง: พวกเขาไม่จำเป็นต้องรู้'], 'ch4_well', beat(['Four hundred years take about a minute to burn. The village will keep loving the man who fed it.', 'สี่ร้อยปีใช้เวลาไหม้ราวหนึ่งนาที หมู่บ้านจะยังรักชายผู้ป้อนพวกเขาให้มันต่อไป'], { relation: { mira: 5, aria: -12 }, flags: { ledgerBurned: true, suspectElder: true } }))
    ], { echoes: [
      { when: flag('sawWilling'), en: 'You have seen that word in that hand before, at the top of a page under Linna\'s pillow. He taught them to write it.', th: 'คุณเคยเห็นคำนี้ในลายมือนี้มาก่อน บนหัวกระดาษใต้หมอนของลินนา เขาเป็นคนสอนให้พวกเขาเขียนมัน' },
      { when: flag('corinTomb'), en: 'Corin, 24. His coffin is still empty.', th: 'โคริน อายุ 24 โลงของเขายังว่างเปล่า' },
      { when: flag('toldLinna'), en: 'Linna. You told her mother everything, and it did not stay. You read the line twice, for both of you.', th: 'ลินนา คุณเล่าทุกอย่างให้แม่ของนางฟังแล้ว แต่มันไม่อยู่ในความทรงจำ คุณอ่านบรรทัดนั้นสองรอบ แทนคนสองคน' },
      { when: flag('motive_sibling'), en: 'You find the line without looking for it. Nine years ago... no. There is no entry for nine years ago. It is written in the margin, in smaller letters, beside the thirty-ninth: a name you have not said aloud since you were young. "Came asking after the other girl. Willing."', th: 'คุณหาบรรทัดนั้นเจอโดยไม่ต้องหา เมื่อเก้าปีก่อน... ไม่ใช่ ไม่มีรายการของเก้าปีก่อน มันเขียนไว้ตรงขอบกระดาษ ตัวเล็กกว่า ข้างบรรทัดที่สามสิบเก้า เป็นชื่อที่คุณไม่ได้เอ่ยมาตั้งแต่ยังเด็ก "มาถามหาเด็กสาวอีกคน เต็มใจ"' },
      { when: flag('heardLinna'), en: 'Linna. The one who walked in smiling.', th: 'ลินนา คนที่เดินเข้าไปพร้อมรอยยิ้ม' },
      { when: all(tomasFriend, any(withParty('tomas'), flag('tomasWounded'))), en: 'Tomas reads over your shoulder. "I saw him," he says quietly. "The night before they vanished. He was at the altar, holding Linna\'s hand. I told myself that he was praying."', th: 'โทมัสอ่านข้ามไหล่คุณ "ข้าเห็นเขา" เขาพูดเบาๆ "คืนก่อนที่พวกนั้นจะหายไป เขาอยู่ที่แท่นบูชา จับมือลินนาอยู่ ข้าบอกตัวเองว่าเขากำลังสวดมนต์"' },
      { when: flag('malakorTruth'), en: 'Ysolde. Malakor\'s sister.', th: 'อิโซลเดอ น้องสาวของมาลาคอร์' },
      { when: any(flag('sawNames'), flag('sawTally')), en: 'You have seen this count before, scratched into stone by someone who wanted it to be found.', th: 'คุณเคยเห็นการนับนี้มาก่อน มันถูกขีดไว้บนหินโดยใครบางคนที่อยากให้มีคนพบ' }
    ] }),

  scene('ch4_well', 4, ['Beneath the Well', 'ใต้บ่อน้ำ'], 'dm', ['starwell', 'aether_sparks', 'tension'],
    ['The well is not a well. Below the waterline a stair winds down through rock that has been polished by centuries of feet, all of them going one way. The light at the bottom swells and fades like breathing.\n\nThree of the smiling ones stand on the last landing. Behind them is a door made of roots, and it is closing.',
      'บ่อน้ำนี้ไม่ใช่บ่อน้ำ ใต้ระดับน้ำมีบันไดเวียนลงไปในหินที่ถูกขัดจนเรียบด้วยเท้าของผู้คนนับร้อยปี ทุกคู่เดินไปทางเดียว แสงที่ก้นบ่อสว่างแล้วหรี่เหมือนลมหายใจ\n\nผู้ที่ยิ้มอยู่สามคนยืนบนชานพักสุดท้าย ข้างหลังพวกเขาคือประตูที่ทำจากรากไม้ และมันกำลังจะปิด'],
    [
      go('c_well_corin', ['Call the name: "Corin of the well!"', 'เรียกนามนั้น: "โครินแห่งบ่อน้ำ!"'], 'ch4_elder', beat(['He steps out of the light as if he had been waiting around the corner. The smiling ones move aside for him: they knew him, once. "Go on," he says. "I want a word with the old man too."', 'เขาก้าวออกจากแสงราวกับยืนรออยู่ตรงหัวมุม เหล่าผู้ที่ยิ้มอยู่หลีกทางให้ พวกเขาเคยรู้จักเขา "ไปต่อเถิด" เขากล่าว "ข้าก็มีเรื่องอยากคุยกับตาแก่นั่นเหมือนกัน"'], { xp: 80, relation: { all: 5 }, flags: { corinAtWell: true, sixSaved: true } }), { requiredCondition: flag('wardenFreed') }),
      go('c_well_golem', ['Send the Runegolem ahead to hold the door', 'ส่งโกเลมศิลาไปค้ำประตูไว้'], 'ch4_elder', beat(['It wedges itself into the doorway and does not move again, not even when the roots begin to grow through it.', 'มันเบียดตัวเข้าไปในช่องประตูแล้วไม่ขยับอีกเลย แม้เมื่อรากไม้เริ่มงอกทะลุตัวมัน'], { flags: { golemHoldsDoor: true } }), { requiredCondition: flag('golemAlly') }),
      go('c_well_drake', ['Whistle, and hope that she remembers your scent', 'ผิวปาก และหวังว่านางยังจำกลิ่นคุณได้'], 'ch4_elder', beat(['The wind arrives first. The frost drake folds herself into the shaft like a cat into a jar and carries you all to the bottom. You arrive rested, and rather cold.', 'สายลมมาก่อน แล้วเดรคเหมันต์ก็พับตัวลงมาในปล่องบ่อเหมือนแมวลงโหล พาทุกคนลงถึงก้น คุณมาถึงโดยไม่เหนื่อย และหนาวพอสมควร'], { fullRest: true, relation: { lyra: 15, all: 5 }, flags: { drakeAtWell: true } }), { requiredCondition: flag('drakeFriend') }),
      go('c_well_guild', ['Give the guild knights the signal', 'ส่งสัญญาณให้อัศวินกิลด์'], 'ch4_elder', beat(['Valdis herself comes down the rope first. Her knights carry the smiling ones up to the light one by one, gently, like furniture.', 'วัลดิสไต่เชือกลงมาเป็นคนแรกด้วยตัวเอง เหล่าอัศวินแบกคนที่ยิ้มอยู่ขึ้นไปทีละคน เบามือเหมือนยกของแตกง่าย'], { hp: 10, rep: { guild: 10 }, items: { greater_health_potion: 2 }, flags: { sixSaved: true, guildAtWell: true } }), { requiredCondition: any(flag('allyGuild'), flag('heartSealed'), rep('guild', 40)) }),
      go('c_well_syndicate', ['Use the Syndicate\'s blasting powder on the roots', 'ใช้ดินระเบิดของสมาคมเงามืดกับรากไม้'], 'ch4_elder', beat(['There is no more door. There is also rather less stair. The people on the landing were standing too close.', 'ไม่มีประตูแล้ว บันไดก็เหลือน้อยลงด้วย คนที่อยู่บนชานพักยืนใกล้เกินไป'], { hp: -6, corruption: 4, rep: { village: -10 }, relation: { boran: -10 }, flags: { sixLost: true, plannedAttack: true } }), { requiredCondition: any(flag('allySyndicate'), rep('outlaws', 30)) }),
      go('c_well_roland', ['Take the passage that Roland found, behind the wall', 'ใช้ทางลับหลังกำแพงที่โรแลนด์เคยพบ'], 'ch4_elder', beat(['Roland pushes a stone that looks like all the others. "He stopped here," he says. "One stone short. He must have listened at the wall, and heard that there was nobody left to fetch."', 'โรแลนด์ดันหินก้อนหนึ่งที่ดูเหมือนก้อนอื่นทุกประการ "เขาหยุดตรงนี้" โรแลนด์ว่า "อีกแค่หินก้อนเดียว เขาคงแนบหูฟังกำแพง แล้วรู้ว่าไม่เหลือใครให้มารับแล้ว"'], { hp: 6, relation: { roland: 12 }, flags: { plannedAttack: true } }), { requiredCondition: flag('knowsWellPassage') }),
      roll('c_well_sneak', ['Slip past along the wet wall', 'แนบผนังเปียกลื่นแล้วเลี่ยงผ่านไป'], 'dex', 14, 'ch4_elder', 'ch4_well_caught', {
        success: beat(['They smile straight past you. You squeeze through the roots just before they shut.', 'พวกเขายิ้มมองทะลุคุณไป คุณเบียดผ่านรากไม้ก่อนมันจะปิดพอดี'], { xp: 80 }),
        failure: beat(['Wet stone, one loose boot.', 'หินเปียก กับรองเท้าที่ผูกไม่แน่นข้างหนึ่ง'])
      }),
      fight('c_well_fight', ['Force your way through', 'ฝ่าเข้าไปตรงๆ'], ['hollow_villager', 'hollow_villager'], 'ch4_elder', { escort: 'hollow_villager', effects: { flags: { struckVillagers: true } } })
    ]),
  scene('ch4_well_caught', 4, ['Three Smiles', 'สามรอยยิ้ม'], 'dm', ['starwell', 'aether_sparks', 'combat'],
    ['A hand closes on your collar. It is warm, and it is not letting go.', 'มือข้างหนึ่งคว้าคอเสื้อคุณ มันอุ่น และมันไม่ยอมปล่อย'],
    [fight('c_caught_fight', ['Break free and fight', 'ดิ้นหลุดแล้วสู้'], ['hollow_villager', 'hollow_villager'], 'ch4_elder', { opening: 'ambushed', escort: 'hollow_villager' }),
      go('c_caught_cloak', ['Leave your cloak in its hand and dive for the door', 'ทิ้งเสื้อคลุมไว้ในมือมันแล้วพุ่งเข้าประตู'], 'ch4_elder', beat(['The roots close on your ankle and take some skin as a toll.', 'รากไม้งับข้อเท้าคุณ และเก็บค่าผ่านทางเป็นหนังไปส่วนหนึ่ง'], { hp: -12 }))]),

  scene('ch4_elder', 4, ['Willing', 'เต็มใจ'], 'elder', ['starwell', 'aether_sparks', 'boss'],
    ['Elder Oakhaven is sitting on the bottom step with his shoes off and his feet in the light.\n\n"I was twenty-six when it fell," he says without turning around. "It was crying. Do you know what it does when it cries? The sky opens, like today. A town called Vaern was gone in one night. So I walked down here and asked what it wanted. It wanted company. It eats who you are, you see: your name, your mother\'s voice. Everyone on this hill forgets you too. Then it sleeps, for ten years."\n\n"Then Malakor began to drain it, and ten years were not enough any more. So I sent you to fetch its pieces. I thought, if it were whole, it might be full at last. But the moment you touched its heart, it woke."\n\nHe moves his feet in the light. "Forty people. Against everyone who has ever been born on this hill. I have done that sum every single night. Now tell me, hero. Which figure is wrong?"',
      'ผู้เฒ่าโอ๊คฮาเวนนั่งอยู่บนบันไดขั้นล่างสุด ถอดรองเท้าไว้ข้างตัว เท้าแช่อยู่ในแสง\n\n"ตอนมันตกลงมา ข้าอายุยี่สิบหก" เขาพูดโดยไม่หันมา "มันร้องไห้ เจ้ารู้ไหมว่าเวลามันร้องไห้เกิดอะไรขึ้น ท้องฟ้าจะแตกออกแบบวันนี้ เมืองชื่อเวิร์นหายไปในคืนเดียว ข้าจึงเดินลงมาถามว่ามันต้องการอะไร มันต้องการเพื่อน มันกินตัวตนของเจ้า ทั้งชื่อ ทั้งเสียงของแม่ แล้วทุกคนบนเนินนี้ก็จะลืมเจ้าไปด้วย จากนั้นมันก็หลับไปสิบปี"\n\n"พอมาลาคอร์เริ่มดูดมัน สิบปีก็ไม่พออีกต่อไป ข้าเลยส่งเจ้าไปเก็บชิ้นส่วนของมันกลับมา ข้าคิดว่าถ้ามันครบ มันอาจจะอิ่มเสียที แต่พอเจ้าแตะหัวใจของมัน มันก็ตื่น"\n\nเขาขยับเท้าในแสง "สี่สิบคน แลกกับทุกคนที่เคยเกิดบนเนินเขานี้ ข้าบวกเลขข้อนี้ทุกคืน ไหนบอกข้าที ท่านวีรบุรุษ ตัวเลขไหนผิด"'],
    [
      roll('c_elder_ledger', ['Open the ledger and read him the last column', 'เปิดสมุดบัญชีแล้วอ่านช่องสุดท้ายให้เขาฟัง'], 'cha', 11, 'ch4_elder_yields', 'ch4_elder_refuses', {
        success: beat(['"Willing," you read. "Was Ysolde? She was seventeen." He is silent for so long that the light at his feet dims.', '"เต็มใจ" คุณอ่าน "อิโซลเดอเต็มใจหรือ นางอายุสิบเจ็ด" เขาเงียบไปนานจนแสงแทบเท้าหรี่ลง'], { xp: 200, flags: { elderYielded: true } }),
        failure: beat(['"I wrote that word forty times," he says. "Do you think that you can make it hurt more?"', '"ข้าเขียนคำนั้นสี่สิบครั้ง" เขากล่าว "เจ้าคิดว่าจะทำให้มันเจ็บกว่านี้ได้หรือ"'])
      }, { requiredCondition: flag('hasLedger') }),
      roll('c_elder_appeal', ['"The wrong figure is you. You never once put your own name on it."', '"ตัวเลขที่ผิดคือตัวท่าน ท่านไม่เคยใส่ชื่อตัวเองลงไปเลย"'], 'cha', 15, 'ch4_elder_yields', 'ch4_elder_refuses', {
        success: beat(['He laughs, once, and it breaks in the middle. "I started to," he says. "This morning."', 'เขาหัวเราะครั้งหนึ่ง แล้วเสียงก็ขาดกลางคัน "ข้าเริ่มเขียนแล้ว" เขากล่าว "เมื่อเช้านี้เอง"'], { xp: 180, flags: { elderYielded: true } }),
        failure: beat(['"I am the only one who can hold it," he says, and he believes it.', '"ข้าคือคนเดียวที่ปลอบมันได้" เขากล่าว และเขาเชื่อเช่นนั้นจริงๆ'], { hp: -4 })
      }),
      fight('c_elder_fight', ['"All of them." Draw your weapon', '"ผิดทุกตัว" ชักอาวุธออกมา'], ['root_elder'], 'ch4_elder_falls', { escort: 'hollow_villager', enemyHpPct: elderHp }),
      go('c_elder_offer', ['Take off your own shoes and sit down in his place', 'ถอดรองเท้าของคุณแล้วนั่งลงแทนที่เขา'], 'ch4_elder_yields', beat(['"You would," he says slowly. "You actually would." He looks at his own feet in the light as if he were seeing them for the first time. But the star has already heard your offer.', '"เจ้ายอมจริงๆ" เขาพูดช้าๆ "เจ้ายอมจริงๆ ด้วย" เขามองเท้าของตัวเองในแสงราวกับเพิ่งเคยเห็น แต่ดวงดาวได้ยินข้อเสนอของคุณไปแล้ว'], { hp: -10, xp: 150, relation: { all: -8 }, flags: { elderYielded: true, selfOffered: true } })),
      go('c_elder_side', ['"None of them." Help him find the forty-first', '"ไม่ผิดเลยสักตัว" ช่วยเขาหาคนที่สี่สิบเอ็ด'], 'ending_oath', beat(['He closes his eyes in relief. He has been alone with that sum for a very long time.', 'เขาหลับตาลงอย่างโล่งใจ เขาอยู่กับเลขข้อนั้นเพียงลำพังมานานเหลือเกิน'], { relation: { all: -40 } }))
    ], { echoes: [
      { when: flag('sawShepherd'), en: 'He still holds the staff like a shepherd. "You have seen the picture," he says. "I was good-looking, was I not?"', th: 'เขายังจับไม้เท้าแบบคนเลี้ยงแกะ "เจ้าเห็นภาพนั้นแล้วสินะ" เขาว่า "ตอนนั้นข้าหน้าตาดีใช่ไหมล่ะ"' },
      { when: flag('heardElderSing'), en: '"I know you listened, that night by the well," he says. "Nobody had ever heard me sing. Apart from it."', th: '"ข้ารู้ว่าเจ้าแอบฟังอยู่ข้างบ่อคืนนั้น" เขาว่า "ไม่เคยมีใครได้ยินข้าร้องเพลงเลย นอกจากมัน"' },
      { when: flag('shardGiven'), en: 'The splinter you gave him is on the step, wrapped in his scarf. It has gone out.', th: 'เศษผลึกที่คุณให้เขาวางอยู่บนขั้นบันได ห่อด้วยผ้าพันคอ มันดับไปแล้ว' },
      { when: flag('malakorAtWell'), en: 'Malakor has come down behind you. The two old men look at each other. "You stopped one stone short," says the Elder. "I heard you digging. I sat here every night and hoped you would get through."', th: 'มาลาคอร์ลงมายืนอยู่ข้างหลังคุณ ชายชราสองคนมองหน้ากัน "เจ้าหยุดก่อนถึงหินก้อนสุดท้าย" ผู้เฒ่าว่า "ข้าได้ยินเสียงเจ้าขุด ข้านั่งอยู่ตรงนี้ทุกคืน หวังให้เจ้าทะลุมาได้"' },
      { when: flag('promisedHeart'), en: '"You gave me your word about the Heart," he adds. "I gave mine forty times. I do not blame you."', th: '"เจ้าเคยรับปากข้าเรื่องหัวใจดวงนั้น" เขาเสริม "ข้าเองก็เคยรับปากคนอื่นมาสี่สิบครั้ง ข้าไม่โทษเจ้าหรอก"' },
      { when: flag('elderPressed'), en: '"You asked me at the feast," he adds. "I nearly told you. I have thought about that a great deal."', th: '"เจ้าเคยถามข้าในงานเลี้ยง" เขาเสริม "ข้าเกือบบอกเจ้าแล้ว ข้าคิดถึงเรื่องนั้นอยู่บ่อยๆ"' },
      { when: flag('corinAtWell'), en: '"Hello, Oakhaven," says Corin. The old man\'s shoulders drop. "Ten years, you told me."', th: '"สวัสดี โอ๊คฮาเวน" โครินกล่าว ไหล่ของชายชราทรุดลง "ท่านบอกข้าว่าสิบปี"' },
      { when: flag('villageKnows'), en: 'From far above, very faintly, you can hear people reading names.', th: 'จากข้างบนไกลลิบ คุณได้ยินเสียงผู้คนอ่านรายชื่อแว่วลงมาแผ่วเบา' },
      { when: flag('heartGiven'), en: 'The Astral Heart lies beside him, and it is empty. "Thank you for that," he says. "It bought us an hour."', th: 'หัวใจดาราจักรวางอยู่ข้างเขา และมันว่างเปล่า "ขอบใจสำหรับสิ่งนั้น" เขากล่าว "มันซื้อเวลาให้เราได้หนึ่งชั่วโมง"' },
      { when: any(flag('malakorFree'), flag('malakorJailed')), en: '"You met my apprentice. Clever boy. He asked the right question, and he hated the answer."', th: '"เจ้าได้พบศิษย์ของข้าแล้ว เด็กฉลาด เขาถามคำถามที่ถูก แต่เกลียดคำตอบ"' }
    ] }),
  scene('ch4_elder_refuses', 4, ['The Roots Rise', 'รากไม้ลุกขึ้น'], 'elder', ['starwell', 'darkness', 'boss'],
    ['He puts his shoes back on, neatly, one after the other. When he stands up, the roots stand up with him.\n\n"I am so tired of being right," he says.', 'เขาสวมรองเท้ากลับทีละข้างอย่างเรียบร้อย เมื่อเขาลุกขึ้น รากไม้ก็ลุกขึ้นตาม\n\n"ข้าเหนื่อยเหลือเกินกับการเป็นฝ่ายถูก" เขากล่าว'],
    [fight('c_refuses_elder_fight', ['Fight the Elder', 'สู้กับผู้เฒ่า'], ['root_elder'], 'ch4_elder_falls', { escort: 'hollow_villager', opening: 'ambushed', enemyHpPct: elderHp }),
      fight('c_refuses_elder_roots', ['Cut the roots, not the man', 'ฟันรากไม้ ไม่ใช่ตัวคน'], ['root_elder'], 'ch4_elder_yields', { escort: 'hollow_villager', enemyHpPct: s => elderHp(s) + 0.15, effects: { relation: { boran: 10, aria: 6 }, flags: { elderYielded: true, cutTheRoots: true } } })]),
  scene('ch4_elder_yields', 4, ['The Forty-First Name', 'ชื่อที่สี่สิบเอ็ด'], 'elder', ['starwell', 'aether_sparks', 'mystery'],
    ['"Then do it better than I did," says the old man, and moves aside.\n\nThe light at the bottom of the stair opens like an eye. It has understood that nobody is coming to keep it company this time.',
      '"ถ้าอย่างนั้นก็ทำให้ดีกว่าข้าเถิด" ชายชรากล่าว แล้วขยับหลีกทาง\n\nแสงที่ก้นบันไดเปิดออกเหมือนดวงตา มันเข้าใจแล้วว่าครั้งนี้จะไม่มีใครลงมาเป็นเพื่อน'],
    [
      go('c_yield_ask', ['Ask him how it falls asleep', 'ถามเขาว่ามันหลับอย่างไร'], 'ch4_before', beat(['"I sing," he says, embarrassed. "Badly." He teaches you the tune. It is the same note the forest hummed.', '"ข้าร้องเพลงให้มันฟัง" เขาตอบอย่างขัดเขิน "ร้องไม่เก่งหรอก" เขาสอนทำนองให้คุณ มันคือเสียงเดียวกับที่ป่าเคยฮัม'], { mp: 10, flags: { knowsLullaby: true, plannedAttack: true } })),
      go('c_yield_send', ['Send him up to face the village', 'ส่งเขาขึ้นไปเผชิญหน้ากับคนทั้งหมู่บ้าน'], 'ch4_before', beat(['It takes him a long time to climb the stairs. He stops on every step that had a name.', 'เขาใช้เวลานานกว่าจะปีนบันไดขึ้นไป เขาหยุดบนทุกขั้นที่เคยมีชื่อ'], { rep: { village: 10 }, flags: { elderFacedVillage: true } }))
    ]),
  scene('ch4_elder_falls', 4, ['No One Left to Sing', 'ไม่เหลือใครขับกล่อม'], 'dm', ['starwell', 'darkness', 'tension'],
    ['The roots let go of him all at once. Without them he weighs almost nothing.\n\n"It will be frightened," he says. "Somebody ought to..." And then he is only an old man who died on a stair.\n\nBelow him, the light opens like an eye.',
      'รากไม้ปล่อยร่างเขาพร้อมกันทั้งหมด เมื่อไม่มีมัน เขาแทบไม่มีน้ำหนักเลย\n\n"มันจะกลัว" เขากล่าว "ต้องมีใครสักคน..." แล้วเขาก็เป็นเพียงชายชราที่ตายบนขั้นบันได\n\nข้างล่างเขา แสงเปิดออกเหมือนดวงตา'],
    [
      go('c_falls_close', ['Close his eyes before you go on', 'ปิดตาให้เขาก่อนไปต่อ'], 'ch4_before', beat(['It does not make him right. You do it anyway.', 'มันไม่ได้ทำให้เขาเป็นฝ่ายถูก แต่คุณก็ทำอยู่ดี'], { relation: { boran: 8, all: 4 }, corruption: -4, flags: { elderDied: true, honouredElder: true } })),
      go('c_falls_staff', ['Break his spare staff across your knee and take the crystal from it', 'หักไม้เท้าสำรองของเขา แล้วแกะผลึกออกมา'], 'ch4_before', beat(['Four hundred years of borrowed strength, about the size of a walnut.', 'พลังที่ยืมมาสี่ร้อยปี ขนาดเท่าลูกวอลนัท'], { mp: 20, hp: 10, corruption: 6, flags: { elderDied: true, tookElderCrystal: true } }))
    ]),
  scene('ch4_before', 4, ['One Breath Before', 'ก่อนลมหายใจสุดท้าย'], 'dm', ['starwell', 'aether_sparks', 'mystery'],
    ['There is one landing left. You stop on it, because everyone stops there. The wall is covered in handprints.\n\nYour companions look at you. This is the last quiet minute there is.', 'เหลือชานพักอีกเพียงหนึ่ง คุณหยุดอยู่ตรงนั้น เพราะทุกคนที่ลงมาก็หยุดตรงนั้น บนผนังเต็มไปด้วยรอยฝ่ามือ\n\nเพื่อนร่วมทางมองมาที่คุณ นี่คือนาทีเงียบสงบสุดท้ายที่เหลืออยู่'],
    [
      go('c_before_thank', ['Tell each of them what they mean to you', 'บอกทุกคนว่าพวกเขามีความหมายกับคุณอย่างไร'], 'ch4_star_wakes', beat(['It comes out clumsy, and nobody minds.', 'คำพูดออกมาเงอะงะ แต่ไม่มีใครถือสา'], { fullRest: true, relation: { all: 20 }, flags: { saidGoodbye: true } }), { requiredCondition: s => s.party.length > 0 }),
      go('c_before_plan', ['Go over the plan once more', 'ทบทวนแผนอีกรอบ'], 'ch4_star_wakes', beat(['Who goes left. Who goes right. Who drags whom out if it goes wrong.', 'ใครไปซ้าย ใครไปขวา ใครลากใครออกมาถ้าทุกอย่างพัง'], { flags: { plannedAttack: true }, items: { greater_health_potion: 2, greater_mana_potion: 1 } })),
      go('c_before_alone', ['Put your hand on the wall, over the smallest handprint', 'วางมือบนผนัง ทาบทับรอยฝ่ามือที่เล็กที่สุด'], 'ch4_star_wakes', beat(['For a moment you remember someone else\'s mother. Then you know exactly what you are here for.', 'ชั่วขณะหนึ่ง คุณจำแม่ของคนอื่นได้ แล้วคุณก็รู้ชัดว่ามาที่นี่เพื่ออะไร'], { skillPoints: 1, mp: 15, flags: { touchedHands: true } }))
    ], { echoes: [
      { when: flag('lastFeast'), en: 'Somebody hums a line of the song from the inn. Everybody knows how it goes now.', th: 'มีคนฮัมเพลงจากโรงเตี๊ยมขึ้นมาท่อนหนึ่ง ตอนนี้ทุกคนร้องได้แล้ว' },
      { when: flag('confessedPact'), en: 'They have seen the ring on your wrist, and they came anyway.', th: 'พวกเขาเคยเห็นวงสีดำที่ข้อมือคุณแล้ว และพวกเขาก็ยังมา' },
      { when: flag('guildAtWell'), en: 'Valdis checks your buckles for you, as if you were a recruit. "Come back up," she says. That is an order.', th: 'วัลดิสตรวจหัวเข็มขัดให้คุณเหมือนคุณเป็นทหารใหม่ "กลับขึ้นมาให้ได้" เธอพูด นั่นคือคำสั่ง' }
    ] }),
  scene('ch4_star_wakes', 4, ['The Starving Star', 'ดวงดาวผู้หิวโหย'], 'star', ['starwell', 'aether_sparks', 'boss'],
    ['It is the size of a house and it is sobbing. Every sob pulls at you, at your name, at the first face you ever saw.\n\nIt speaks with forty voices at once. "STAY," it says. "STAY. STAY. STAY."', 'มันใหญ่เท่าบ้านทั้งหลัง และมันกำลังสะอื้น ทุกเสียงสะอื้นดึงบางสิ่งจากคุณ ทั้งชื่อ ทั้งใบหน้าแรกที่คุณเคยเห็นในชีวิต\n\nมันพูดด้วยสี่สิบเสียงพร้อมกัน "อยู่ด้วยกัน" มันว่า "อยู่ด้วยกัน อยู่ด้วยกัน อยู่ด้วยกัน"'],
    [
      fight('c_star_fight', ['Hold on to your name and fight', 'ยึดชื่อของตัวเองไว้ให้มั่นแล้วสู้'], ['starving_star'], 'ch4_last_choice', { escort: 'hollow_villager', enemyHpPct: starHp }),
      fight('c_star_lullaby', ['Sing the Elder\'s lullaby while the others close in', 'ร้องเพลงกล่อมของผู้เฒ่า ขณะที่คนอื่นล้อมเข้าไป'], ['starving_star'], 'ch4_last_choice',
        { escort: 'hollow_villager', opening: 'advantage', requiredCondition: any(flag('knowsLullaby'), flag('sangToStar')), enemyHpPct: s => starHp(s) - 0.05, ...beat(['The sobbing slows. One huge eye turns to you, puzzled.', 'เสียงสะอื้นช้าลง ดวงตามหึมาหันมาหาคุณอย่างฉงน'], { flags: { sangAtEnd: true } }) }),
      go('c_star_home', ['Hold out the shard and the Heart: "These are yours."', 'ยื่นเศษผลึกและหัวใจดาราจักรออกไป: "ของพวกนี้เป็นของเจ้า"'], 'ch4_last_choice', beat(['The sobbing stops. In the silence you can hear water dripping, forty steps up.', 'เสียงสะอื้นหยุดลง ในความเงียบ คุณได้ยินเสียงน้ำหยดอยู่เหนือขึ้นไปสี่สิบขั้น'], { xp: 400, flags: { starCalmed: true } }), { lockedReason: missingForSky })
    ], { echoes: [
      { when: flag('freedCrumb'), en: 'Something as small as a sparrow is flying in circles around your head. The star sees it. For one breath it forgets to cry.', th: 'มีบางอย่างตัวเท่านกกระจอกบินวนรอบหัวคุณ ดวงดาวเห็นมัน และลืมร้องไห้ไปหนึ่งลมหายใจ' },
      { when: flag('ateCrumb'), en: 'It is staring at your stomach. It knows what you ate.', th: 'มันจ้องมาที่ท้องของคุณ มันรู้ว่าคุณกินอะไรเข้าไป' },
      { when: flag('heartSealed'), en: 'Valdis comes down the last steps two at a time with an iron box under her arm. "Tenth key," she says. "Quickly." The Heart inside is beating so hard that the box hums.', th: 'วัลดิสวิ่งลงบันไดช่วงสุดท้ายมาพร้อมกล่องเหล็กใต้แขน "กุญแจดอกที่สิบ" เธอว่า "เร็วเข้า" หัวใจข้างในเต้นแรงจนกล่องสั่นหึ่งๆ' },
      { when: flag('sealHome'), en: 'It is stronger than it should be, and calmer. Some of its own blood ran home to it not long ago.', th: 'มันแข็งแรงกว่าที่ควร และสงบกว่าที่ควรด้วย เพราะเลือดส่วนหนึ่งของมันเพิ่งไหลกลับบ้านเมื่อไม่นานมานี้' },
      { when: any(flag('sealSyndicate'), flag('soldTubes')), en: 'There are small round scars all over it, exactly as wide as a glass tube.', th: 'ทั่วตัวมันมีแผลเป็นวงกลมเล็กๆ ขนาดเท่าปากหลอดแก้วพอดี' },
      { when: flag('motive_sibling'), en: 'One of the forty voices is younger than the others, and it is not saying what they are saying. It is humming the tune your mother used to hum.', th: 'หนึ่งในสี่สิบเสียงนั้นอ่อนเยาว์กว่าเสียงอื่น และไม่ได้พูดเหมือนเสียงอื่น มันกำลังฮัมเพลงที่แม่ของคุณเคยฮัม' },
      { when: flag('sisterRibbon'), en: 'You tie the green ribbon around your wrist. The humming stops, as if somebody had looked up.', th: 'คุณผูกริบบิ้นสีเขียวไว้ที่ข้อมือ เสียงฮัมหยุดลง ราวกับมีใครเงยหน้าขึ้นมา' },
      { when: flag('motive_oath'), en: 'You think of a friend who promised to come home. You decide to keep the promise for both of you.', th: 'คุณนึกถึงเพื่อนที่สัญญาว่าจะกลับบ้าน คุณตัดสินใจจะรักษาสัญญานั้นแทนทั้งสองคน' },
      { when: flag('motive_star'), en: 'It is the light from your dreams. You always thought that it was calling you. It was only calling.', th: 'มันคือแสงในความฝันของคุณ คุณคิดมาตลอดว่ามันเรียกหาคุณ ที่จริงมันแค่ร้องเรียก' },
      { when: flag('keptShard'), en: 'The shard at your chest pulls toward it like a dog that has seen its owner.', th: 'เศษผลึกแนบอกคุณดึงเข้าหามัน เหมือนสุนัขที่เห็นเจ้าของ' },
      { when: flag('heartCarried'), en: 'The Heart in your pack is beating so hard that it hurts.', th: 'หัวใจดาราจักรในย่ามเต้นแรงจนเจ็บ' },
      { when: flag('drakeAtWell'), en: 'Frost spreads over the steps behind you. She is not leaving either.', th: 'น้ำแข็งแผ่คลุมขั้นบันไดข้างหลังคุณ นางก็ไม่ไปไหนเช่นกัน' },
      { when: flag('tookElderCrystal'), en: 'The walnut-sized crystal in your pocket whispers forty words for "please".', th: 'ผลึกขนาดลูกวอลนัทในกระเป๋ากระซิบคำว่า "ได้โปรด" สี่สิบแบบ' },
      { when: flag('starSawYou'), en: 'It knows you. It has known you since the first night in the rain.', th: 'มันรู้จักคุณ มันรู้จักคุณมาตั้งแต่คืนแรกกลางสายฝน' },
      { when: flag('selfOffered'), en: '"YOU SAID YOU WOULD," say the forty voices, full of hope.', th: '"เจ้าบอกว่าจะอยู่" ทั้งสี่สิบเสียงเอ่ยอย่างเปี่ยมความหวัง' },
      { when: flag('heartAbsorbed'), en: 'The heart in your chest answers it, louder than your own voice.', th: 'หัวใจในอกคุณตอบมัน ดังกว่าเสียงของคุณเอง' }
    ] }),
  scene('ch4_last_choice', 4, ['What Will You Do With a Star?', 'เจ้าจะทำอย่างไรกับดวงดาว'], 'star', ['starwell', 'aether_sparks', 'mystery'],
    ['It is small now. It fits in the space between your two hands, and it is shivering.\n\nAbove you the crack in the sky waits, wide open. Everyone who has ever stood here had only one idea of what to do. You have more than one.', 'ตอนนี้มันตัวเล็กนิดเดียว พอดีกับช่องว่างระหว่างสองมือของคุณ และมันกำลังตัวสั่น\n\nเหนือขึ้นไป รอยแตกบนฟ้ายังเปิดรออยู่ ทุกคนที่เคยยืนตรงนี้คิดออกเพียงทางเดียว แต่คุณมีมากกว่าหนึ่งทาง'],
    [
      go('c_end_dawn', ['End it. Let there be no more stars under wells', 'จบมันเสีย ให้ไม่มีดวงดาวใต้บ่อน้ำอีกต่อไป'], 'ending_dawn', beat(['You make it quick. That is the only kindness you have left.', 'คุณทำให้มันจบลงโดยเร็ว นั่นคือความเมตตาอย่างเดียวที่คุณเหลืออยู่'], { corruption: -60 })),
      go('c_end_sky', ['Give back its pieces and lift it toward the crack', 'คืนชิ้นส่วนให้มัน แล้วชูมันขึ้นไปหารอยแตกบนฟ้า'], 'ending_sky', beat(['"Go home," you tell it.', '"กลับบ้านเถิด" คุณบอกมัน'], { corruption: -40, removeItems: ['aether_crystal_shard'] }), { lockedReason: missingForSky }),
      go('c_end_warden', ['Sit down beside it. "I will stay."', 'นั่งลงข้างมัน "ข้าจะอยู่ด้วย"'], 'ending_warden', beat(['It stops shivering.', 'มันหยุดสั่น'], { relation: { all: 10 } })),
      go('c_end_power', ['Close your hands around it, and swallow', 'กำมือรวบมันไว้ แล้วกลืนลงไป'], 'ending_power', beat(['It is not even hot.', 'มันไม่ร้อนเลยด้วยซ้ำ'], { corruption: 60, relation: { all: -30 } })),
      go('c_end_oath', ['Sing it to sleep, and pick up the ledger', 'กล่อมมันให้หลับ แล้วหยิบสมุดบัญชีขึ้นมา'], 'ending_oath', beat(['Ten years. Something will turn up in ten years.', 'สิบปี สิบปีคงมีทางออกโผล่มาเอง'], { corruption: -10 })),
      go('c_end_void', ['Look at the black ring on your wrist, and call Malakor', 'มองวงสีดำที่ข้อมือ แล้วเรียกมาลาคอร์'], 'ending_void', beat(['He is already there. He has been there the whole time.', 'เขาอยู่ที่นั่นแล้ว เขาอยู่ที่นั่นมาตลอด'], { corruption: 50, relation: { all: -30 } }), { requiredCondition: flag('pactMalakor') })
    ], { echoes: [
      { when: flag('martaSpoke'), en: '"Linna?" says Marta behind you. One of the forty voices laughs in its sleep.', th: '"ลินนา?" มาร์ธาเรียกอยู่ข้างหลังคุณ หนึ่งในสี่สิบเสียงหัวเราะออกมาทั้งที่ยังหลับ' },
      { when: flag('starTruth'), en: 'You know how it works now. Every piece of itself, and somebody willing to let go.', th: 'ตอนนี้คุณรู้แล้วว่าต้องทำอย่างไร ชิ้นส่วนที่ครบทุกชิ้น และใครสักคนที่ยอมปล่อยมือ' },
      { when: flag('starCalmed'), en: 'You did not strike it once. It keeps looking at your hands as if it were waiting for the trick.', th: 'คุณไม่ได้ทำร้ายมันเลยสักครั้ง มันคอยมองมือคุณ ราวกับรอดูว่าจะมีเล่ห์กลอะไร' },
      { when: flag('sangAtEnd'), en: 'It is trying to hum the tune back to you.', th: 'มันกำลังพยายามฮัมทำนองนั้นกลับมาให้คุณ' },
      { when: flag('saidGoodbye'), en: 'Nobody behind you says anything. They have already said it.', th: 'ไม่มีใครข้างหลังคุณพูดอะไร พวกเขาพูดกันไปหมดแล้ว' },
      { when: flag('touchedHands'), en: 'The smallest handprint on the wall was the size of a child\'s. You have not stopped thinking about it.', th: 'รอยฝ่ามือที่เล็กที่สุดบนผนังมีขนาดเท่ามือเด็ก คุณยังคิดถึงมันไม่หยุด' }
    ] }),
  ending('dawn', ['Dawn Without Magic', 'รุ่งอรุณไร้มนตรา'], ['dawn_valley', 'clear', 'victory'],
    ['The crack in the sky closes with a sound like a held breath let go.\n\nAll over Aetheria the blue lamps go out. Staffs become sticks. In the mage towers people stand in the dark and wait for a light that does not come. In Eldermoor, for the first time in four hundred years, the sun comes up over a village that owes nothing to anyone.\n\nYou climb forty steps, and there are people waiting at the top.',
      'รอยแตกบนฟ้าปิดลง เสียงเหมือนลมหายใจที่กลั้นไว้นานถูกปล่อยออก\n\nทั่วทั้งเอเธอร์เรีย ตะเกียงสีครามดับลง ไม้เท้าเวทกลายเป็นไม้ธรรมดา ในหอคอยจอมเวท ผู้คนยืนรอแสงที่ไม่มีวันมา แต่ในเอลเดอร์มัวร์ เป็นครั้งแรกในรอบสี่ร้อยปี ที่ดวงอาทิตย์ขึ้นเหนือหมู่บ้านซึ่งไม่ติดหนี้ใครเลย\n\nคุณปีนบันไดสี่สิบขั้นขึ้นไป และมีผู้คนรออยู่ข้างบน']),
  ending('sky', ['A New Star', 'ดาวดวงใหม่'], ['dawn_valley', 'aether_sparks', 'victory'],
    ['It rises slowly at first, the way a child walks away from you while still holding your hand. Then it remembers how.\n\nForty lights go up with it, one after another, each a little different. People on the hill swear that they recognised some of them. The crack in the sky draws shut behind the last one like a curtain.\n\nThat night there is a star over Eldermoor that is on no map. It blinks, twice, and you wave.',
      'ตอนแรกมันลอยขึ้นช้าๆ เหมือนเด็กที่เดินห่างออกไปแต่ยังจับมือคุณไว้ แล้วมันก็จำได้ว่าต้องทำอย่างไร\n\nแสงอีกสี่สิบดวงลอยตามขึ้นไปทีละดวง แต่ละดวงต่างกันเล็กน้อย คนบนเนินเขาสาบานว่าจำบางดวงได้ รอยแตกบนฟ้าค่อยๆ ปิดตามหลังดวงสุดท้ายเหมือนม่าน\n\nคืนนั้น เหนือเอลเดอร์มัวร์มีดาวดวงหนึ่งที่ไม่อยู่ในแผนที่ใด มันกะพริบสองครั้ง แล้วคุณก็โบกมือให้'], 'star'),
  ending('warden', ['The One Who Stayed', 'ผู้ที่อยู่ต่อ'], ['starwell', 'aether_sparks', 'mystery'],
    ['You tell it stories. That turns out to be the trick, and nobody had ever tried it: it does not need to eat your memories if you share them.\n\nIt likes the one about the milestone, and the one about Barnaby\'s eggs. You do not grow old down there. Every evening somebody lowers a basket on a rope, with bread and a letter in it.\n\nOnce in a while, when it is asleep, you climb up to look at the sunrise. You always go back.',
      'คุณเล่าเรื่องให้มันฟัง ที่แท้นั่นคือคำตอบ และไม่มีใครเคยลอง มันไม่จำเป็นต้องกินความทรงจำของคุณ หากคุณแบ่งให้มัน\n\nมันชอบเรื่องหลักหิน และเรื่องไข่ของบาร์นาบี ข้างล่างนั้นคุณไม่แก่ลง ทุกเย็นมีคนหย่อนตะกร้าลงมาตามเชือก ในนั้นมีขนมปังกับจดหมายหนึ่งฉบับ\n\nนานๆ ครั้ง ตอนที่มันหลับ คุณจะปีนขึ้นไปดูพระอาทิตย์ขึ้น แล้วคุณก็กลับลงมาเสมอ']),
  ending('power', ['The New God', 'เทพองค์ใหม่'], ['void_throne', 'aether_sparks', 'boss'],
    ['You can hear everyone. You can hear the grass. You close the sky with one hand, because it was annoying you.\n\nYou come up out of the well without using the stairs, and the whole village kneels. It takes you a while to notice that you cannot remember any of their names. It takes you longer to notice that you are hungry.',
      'คุณได้ยินทุกคน คุณได้ยินแม้แต่เสียงหญ้า คุณปิดรอยแตกบนฟ้าด้วยมือเดียว เพราะมันน่ารำคาญ\n\nคุณลอยขึ้นจากบ่อโดยไม่ใช้บันได และคนทั้งหมู่บ้านก็คุกเข่าลง คุณใช้เวลาครู่หนึ่งกว่าจะสังเกตว่าจำชื่อใครไม่ได้เลย และใช้เวลานานกว่านั้นกว่าจะสังเกตว่า คุณหิว']),
  ending('oath', ['The Forty-First Notch', 'รอยบากที่สี่สิบเอ็ด'], ['elder_hall', 'darkness', 'mystery'],
    ['The sky closes. The bell stops. Eldermoor has a good harvest, and then nine more.\n\nYou live in the house with one chair. People bring you bread and ask your advice. You have become very good at remembering who is lonely, who is kind, and who would never say no.\n\nOn a rainy evening a stranger walks through the wooden gate. "Praise the stars," you hear yourself say. "An adventurer."',
      'ท้องฟ้าปิดลง ระฆังหยุดดัง เอลเดอร์มัวร์เก็บเกี่ยวได้ดี และดีต่อไปอีกเก้าปี\n\nคุณอยู่ในบ้านที่มีเก้าอี้ตัวเดียว ผู้คนนำขนมปังมาให้และมาขอคำปรึกษา คุณเก่งขึ้นมากในการจำว่าใครเหงา ใครใจดี และใครเป็นคนที่ไม่เคยปฏิเสธ\n\nเย็นวันหนึ่งที่ฝนตก คนแปลกหน้าเดินผ่านประตูไม้เข้ามา "ขอบคุณดวงดารา" คุณได้ยินตัวเองพูด "นักผจญภัยมาถึงแล้ว"'], 'elder'),
  ending('void', ['The Open Door', 'ประตูที่เปิดออก'], ['void_throne', 'darkness', 'boss'],
    ['"One door," says Malakor. "As agreed." He takes the star out of your hands almost tenderly, and steps with it into the crack.\n\nHe keeps his word. Nobody is ever chosen again. Nobody is ever hungry, or cold, or afraid. There is no morning any more, but there is nobody left who minds.\n\nThe last thing you hear is his voice, quite close and very kind: "You see? Nobody has to be alone."',
      '"ประตูหนึ่งบาน" มาลาคอร์กล่าว "ตามที่ตกลงกัน" เขารับดวงดาวจากมือคุณอย่างเกือบจะอ่อนโยน แล้วก้าวพร้อมมันเข้าไปในรอยแตก\n\nเขารักษาคำพูด ไม่มีใครถูกเลือกอีกเลย ไม่มีใครหิว หนาว หรือหวาดกลัวอีก ไม่มียามเช้าอีกแล้วเช่นกัน แต่ก็ไม่เหลือใครที่จะเสียดายมัน\n\nสิ่งสุดท้ายที่คุณได้ยินคือเสียงของเขา ใกล้มากและอ่อนโยนมาก "เห็นไหม ไม่มีใครต้องอยู่คนเดียวแล้ว"'], 'malakor')
];
