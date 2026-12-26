/** The story as the hero knows it: what to do next, what has happened, and what does not add up yet. */

import { GameSaveData } from '../types/game';
import { pastLoose } from './storyBackgrounds';
import { all, any, chapter1Done, chapter2Done, chapter3Done, Check, flag, not, notRecruited, seen, tomasFriend } from './storyKit';

type Text = [en: string, th: string];
interface Line { when: Check; text: Text }

const line = (when: Check, en: string, th: string): Line => ({ when, text: [en, th] });

/** First match is the current goal. */
const GOALS: Line[] = [
  line(flag('storyEnded'), 'The story is over. Eldermoor is still here, and so is the rest of the realm.', 'เรื่องราวจบลงแล้ว แต่เอลเดอร์มัวร์กับดินแดนที่เหลือยังอยู่'),
  line(seen('ch4_elder'), 'Reach the star at the bottom of the well, and decide what becomes of it.', 'ลงไปหาดวงดาวที่ก้นบ่อ แล้วตัดสินว่าจะทำอย่างไรกับมัน'),
  line(seen('ch4_sky_breaks'), 'Go down the old well after Elder Oakhaven, before the crack in the sky opens all the way.', 'ตามผู้เฒ่าโอ๊คฮาเวนลงไปในบ่อน้ำเก่า ก่อนที่รอยแตกบนฟ้าจะเปิดออกจนสุด'),
  line(chapter3Done, 'The bell is ringing by itself. Follow it to the square.', 'ระฆังกำลังดังเอง ตามเสียงมันไปที่ลานหมู่บ้าน'),
  line(seen('ch3_opening'), 'Go down the old mine and find Mal\'Zul, the astronomer who pulled the star down.', 'ลงไปในเหมืองเก่า ตามหามัลซูล นักดาราศาสตร์ที่ดึงดวงดาวลงมา'),
  line(chapter2Done, 'You are home. Get some sleep.', 'คุณกลับถึงบ้านแล้ว เข้านอนเถอะ'),
  line(seen('ch2_mountain_pass'), 'Reach the sunken citadel and stop Malakor from drinking the Astral Heart.', 'ไปให้ถึงปราการจม แล้วหยุดมาลาคอร์ไม่ให้ดูดหัวใจดาราจักร'),
  line(chapter1Done, 'Go to the council about the blue light over the northern mountains.', 'ไปที่สภาหมู่บ้าน เรื่องแสงสีครามเหนือภูเขาทางเหนือ'),
  line(seen('crystal_grove_approach'), 'Free the villagers from the altar, and face the Hollow Warden.', 'ช่วยชาวบ้านออกจากแท่นบูชา แล้วเผชิญหน้ากับผู้พิทักษ์กลวงเปล่า'),
  line(seen('elder_quest_accepted'), 'Find the four people who walked into Aetherwood. The forest is out of the east gate.', 'ตามหาคนสี่คนที่เดินเข้าป่าเอเธอร์วู้ด ป่าอยู่ทางประตูตะวันออก'),
  line(() => true, 'Get to Eldermoor, and find out who put up the notice.', 'ไปให้ถึงเอลเดอร์มัวร์ แล้วหาว่าใครเป็นคนติดประกาศ')
];

const PAST: Line[] = [
  line(s => s.visitedNodes.some(n => n.startsWith('origin_') && n !== 'origin_campfire') && !!s.player.raceId, 'You left home and followed a notice to the highlands.', 'คุณออกจากบ้านเกิด แล้วตามประกาศแผ่นหนึ่งขึ้นมายังที่ราบสูง'),
  line(seen('village_square'), 'You came to Eldermoor to answer a notice. Four people had followed a blue light into the forest.', 'คุณมาเอลเดอร์มัวร์เพราะประกาศแผ่นหนึ่ง มีคนสี่คนเดินตามแสงสีครามเข้าป่าไป'),
  line(all(chapter1Done, flag('wardenFreed')), 'The Hollow Warden was a knight called Corin. You ended his watch without killing him.', 'ผู้พิทักษ์กลวงเปล่าคืออัศวินชื่อโคริน คุณยุติเวรยามของเขาโดยไม่ต้องฆ่า'),
  line(all(chapter1Done, not(flag('wardenFreed'))), 'You brought down the Hollow Warden at the altar in the forest.', 'คุณล้มผู้พิทักษ์กลวงเปล่าลงได้ที่แท่นบูชาในป่า'),
  line(s => chapter1Done(s) && s.storyFlags.villagersSaved === 3, 'Three of the four came home.', 'กลับบ้านมาได้สามคนจากสี่คน'),
  line(s => chapter1Done(s) && s.storyFlags.villagersSaved === 2, 'Two of the four came home. Else the baker did not.', 'กลับบ้านมาได้สองคนจากสี่คน เอลเซ คนทำขนมปัง ไม่ได้กลับ'),
  line(s => chapter1Done(s) && s.storyFlags.villagersSaved === 1, 'One of the four came home.', 'กลับบ้านมาได้คนเดียวจากสี่คน'),
  line(flag('pactMalakor'), 'In the sunken citadel you took Malakor\'s hand. He still has the Astral Heart, and you have a black ring on your wrist.', 'ที่ปราการจม คุณจับมือกับมาลาคอร์ หัวใจดาราจักรยังอยู่กับเขา และคุณมีวงสีดำที่ข้อมือ'),
  line(all(chapter2Done, any(flag('malakorFree'), flag('malakorJailed'))), 'You talked Malakor down from his throne.', 'คุณเกลี้ยกล่อมให้มาลาคอร์ลงจากบัลลังก์ได้'),
  line(all(chapter2Done, not(any(flag('malakorFree'), flag('malakorJailed'), flag('pactMalakor')))), 'You defeated Malakor, and he died in the citadel.', 'คุณเอาชนะมาลาคอร์ และเขาตายในปราการ'),
  line(flag('heartCarried'), 'You carry the Astral Heart yourself.', 'คุณพกหัวใจดาราจักรไว้เอง'),
  line(flag('heartSealed'), 'The Astral Heart is locked in the Guild\'s vault.', 'หัวใจดาราจักรอยู่ในห้องนิรภัยของกิลด์'),
  line(flag('heartGiven'), 'You gave the Astral Heart to the Elder.', 'คุณมอบหัวใจดาราจักรให้ผู้เฒ่า'),
  line(flag('heartAbsorbed'), 'The Astral Heart is beating in your own chest.', 'หัวใจดาราจักรกำลังเต้นอยู่ในอกของคุณเอง'),
  line(all(chapter3Done, flag('lichAtRest')), 'Mal\'Zul put his ring back on, and rested.', 'มัลซูลสวมแหวนของเขาอีกครั้ง แล้วก็ได้พัก'),
  line(all(chapter3Done, flag('lichBargain')), 'You paid Mal\'Zul a year of your life for the truth.', 'คุณจ่ายชีวิตหนึ่งปีให้มัลซูล แลกกับความจริง'),
  line(all(chapter3Done, not(any(flag('lichAtRest'), flag('lichBargain')))), 'You ended Mal\'Zul in his crypt under the old mine.', 'คุณจบเรื่องของมัลซูลในสุสานใต้เหมืองเก่า')
];

const CLUES: Line[] = [
  line(any(flag('sawTally'), flag('sawNames')), 'Somebody has been counting: forty marks, ten years apart.', 'มีใครบางคนคอยนับอยู่ สี่สิบขีด ห่างกันขีดละสิบปี'),
  line(flag('heardTenYears'), 'At the inn they say that this happens every ten years.', 'คนในโรงเตี๊ยมเล่าว่าเรื่องแบบนี้เกิดขึ้นทุกสิบปี'),
  line(flag('sensedAetherPulse'), 'The hum in the forest can be heard under the village square too.', 'เสียงครางในป่า ได้ยินที่ใต้ลานหมู่บ้านด้วย'),
  line(flag('martaFriend'), 'The Elder had tea with Linna every evening of the month before she vanished.', 'ผู้เฒ่าไปดื่มชากับลินนาทุกเย็น ตลอดเดือนก่อนที่นางจะหายไป'),
  line(flag('sawWilling'), 'Linna had been practising how to write one word: "Willing".', 'ลินนาหัดเขียนคำอยู่คำเดียว "เต็มใจ"'),
  line(any(flag('fourthWalkedCalmly'), flag('heardLinna')), 'Three people walked in their sleep. The fourth, Linna, went awake, and calmly.', 'สามคนเดินละเมอไป แต่คนที่สี่ ลินนา ไปทั้งที่ตื่นอยู่ และไปอย่างสงบ'),
  line(all(seen('ch1_linna_door'), not(flag('hasLedger'))), 'Everyone in the village has forgotten Linna. Even her mother.', 'ทุกคนในหมู่บ้านลืมลินนาไปแล้ว แม้แต่แม่ของนางเอง'),
  line(flag('askedKeeper'), 'The Warden was a knight once. "He volunteered," the Elder said.', 'ผู้พิทักษ์เคยเป็นอัศวิน "เขาอาสา" ผู้เฒ่าบอก'),
  line(flag('wardenTruth'), 'Corin said that he guards people from "what the crystal is a piece of".', 'โครินบอกว่าเขาคอยกันผู้คนจาก "สิ่งที่คริสตัลเป็นเศษเสี้ยวของมัน"'),
  line(flag('corinTomb'), 'Corin was the first Wellkeeper. He lived four hundred years ago, and his coffin is empty.', 'โครินคือผู้เฝ้าบ่อคนแรก เขาอยู่เมื่อสี่ร้อยปีก่อน และโลงของเขาว่างเปล่า'),
  line(flag('heardCrystal'), 'The crystal is not a stone. It is a piece of something young, and it wants to go home.', 'คริสตัลไม่ใช่หิน มันเป็นชิ้นส่วนของบางสิ่งที่ยังเยาว์ และมันอยากกลับบ้าน'),
  line(flag('cultNames'), 'Malakor\'s followers all come from Eldermoor, and all of them lost somebody there.', 'สาวกของมาลาคอร์มาจากเอลเดอร์มัวร์ทั้งหมด และทุกคนเคยเสียใครสักคนไปที่นั่น'),
  line(flag('feverLie'), 'The Elder says that Malakor\'s sister died of a fever. He is lying.', 'ผู้เฒ่าบอกว่าน้องสาวของมาลาคอร์ตายเพราะไข้ เขาโกหก'),
  line(flag('malakorTruth'), 'Malakor\'s sister Ysolde was "chosen for the well", thirty years ago.', 'อิโซลเดอ น้องสาวของมาลาคอร์ ถูก "เลือกลงบ่อ" เมื่อสามสิบปีก่อน'),
  line(flag('readStarChart'), 'The citadel gate carries a map of one star falling onto the hill where Eldermoor now stands.', 'ประตูปราการเป็นแผนที่ของดาวดวงหนึ่ง ที่ร่วงลงบนเนินซึ่งตอนนี้คือเอลเดอร์มัวร์'),
  line(flag('lichLetter'), 'Mal\'Zul once wrote to the Elder: "What you are singing to is not a demon." The letter is four hundred years old.', 'มัลซูลเคยเขียนถึงผู้เฒ่าว่า "สิ่งที่ท่านร้องเพลงกล่อมอยู่ไม่ใช่ปีศาจ" จดหมายฉบับนั้นอายุสี่ร้อยปี'),
  line(seen('under_stair_2'), 'The star did not fall. The people of Astralis caught it in a net, to use as a lamp.', 'ดวงดาวไม่ได้ร่วงลงมาเอง ชาวแอสตราลิสใช้ตาข่ายจับมันลงมาทำตะเกียง'),
  line(flag('sawShepherd'), 'A young shepherd walked down into the light, the night that it landed. He holds his staff just like the Elder does.', 'คืนที่มันตกลงมา มีหนุ่มเลี้ยงแกะเดินลงไปหาแสง เขาจับไม้เท้าเหมือนผู้เฒ่าไม่มีผิด'),
  line(flag('heardElderSing'), 'Before dawn the Elder sits on the rim of the old well, and sings into it.', 'ก่อนฟ้าสาง ผู้เฒ่านั่งอยู่บนขอบบ่อน้ำเก่า แล้วร้องเพลงลงไป'),
  line(flag('elderForbade'), 'The Elder does not want you to meet Mal\'Zul.', 'ผู้เฒ่าไม่อยากให้คุณได้เจอมัลซูล'),
  line(flag('starTruth'), 'It is an infant star. It eats memories. With all of its pieces, it could be sent home.', 'มันคือดวงดาวทารก มันกินความทรงจำ และถ้ามีชิ้นส่วนครบ มันก็กลับบ้านได้'),
  line(flag('hasLedger'), 'The ledger: forty names in four hundred years, all in the Elder\'s handwriting.', 'สมุดบัญชี สี่สิบชื่อในสี่ร้อยปี ทั้งหมดเป็นลายมือของผู้เฒ่า')
];

const LOOSE_ENDS: Line[] = [
  line(all(not(chapter1Done), seen('elder_quest_accepted'), not(seen('ch1_empty_houses'))), 'Four houses behind the chapel stand open.', 'บ้านสี่หลังหลังโบสถ์ยังเปิดประตูทิ้งไว้'),
  line(all(seen('take_cargo_crate'), s => s.inventory.some(i => i.id === 'barnaby_cargo')), 'You still have Barnaby\'s crate.', 'หีบของบาร์นาบียังอยู่กับคุณ'),
  line(all(chapter1Done, tomasFriend, notRecruited('tomas'), seen('rescue_guard_success')), 'Tomas is back in Eldermoor, looking for something useful to do.', 'โทมัสกลับมาอยู่ที่เอลเดอร์มัวร์ และกำลังหาอะไรที่มีประโยชน์ทำ'),
  line(all(chapter1Done, s => !['guild', 'syndicate', 'village'].some(x => seen(`broken_seal_resolve_${x}`)(s)), not(flag('sealHome'))), 'Light is leaking out of a vault under the old observatory. The Guild will pay.', 'มีแสงรั่วออกจากห้องใต้หอดูดาวเก่า กิลด์มีค่าจ้างให้'),
  line(all(chapter1Done, not(any(seen('dungeon_crypt_success'), seen('dungeon_crypt_fail_forward')))), 'Something has moved inside the knights\' crypt behind the hill.', 'มีบางอย่างขยับในสุสานอัศวินหลังเนินเขา'),
  line(all(chapter2Done, not(flag('pactMalakor')), not(seen('under_stair_3'))), 'A stairway opened under the citadel. You have not seen the bottom of it.', 'มีบันไดเปิดออกใต้ปราการ คุณยังไม่ได้ลงไปถึงก้น')
];

const pick = (lines: Line[], s: GameSaveData, th: boolean) => lines.filter(l => l.when(s)).map(l => l.text[th ? 1 : 0]);

export function storyJournal(s: GameSaveData, language: 'en' | 'th') {
  const th = language === 'th';
  return {
    goal: pick(GOALS, s, th)[0],
    past: pick(PAST, s, th),
    clues: pick(CLUES, s, th),
    loose: s.storyFlags.storyEnded ? [] : [...[pastLoose(s)].flatMap(x => (x ? [`${x[th ? 1 : 0]}${th ? '' : '.'}`] : [])), ...pick(LOOSE_ENDS, s, th)]
  };
}
