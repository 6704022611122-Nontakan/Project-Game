/**
 * How each companion is met, how they are won back, and the story each of them
 * is carrying. meet_* is the first meeting, again_* the second chance, pq_*
 * their personal quest.
 */

import { Consequence, GameSaveData, StoryChoice, StoryNode } from '../types/game';
import { Check, all, any, beat, chapter1Done, chapter2Done, fight, flag, go, has, needs, not, notRecruited, roll, scene, seen, tomasFriend } from './storyKit';
import { BOND_NEEDS, COMPANION_IDS, COMPANION_NAMES as NAMES, CompanionId } from './companyPowers';

type Text = [en: string, th: string];

export const isLead = (id: string): Check => s => s.company?.people?.[id]?.status === 'lead' && notRecruited(id)(s);
const isMissed = (id: string): Check => s => s.company?.people?.[id]?.status === 'missed' && notRecruited(id)(s);
const gold = (n: number) => needs(s => s.player.gold >= n, `Needs ${n} gold`, `ต้องมีเงิน ${n}G`);
const day = (n: number): Check => s => (s.realm?.day ?? 1) >= n;

/** How somebody gets into the story: what is heard about them, how long they stay, and what happens if nobody comes. */
export interface Lead { id: CompanionId; from: Check; days: number; icon: string; where: Text; heard: Text; gone: Text }
export const LEADS: Lead[] = [
  { id: 'boran', from: day(2), days: 6, icon: '🕯️', where: ['A roadside shrine', 'ศาลหินริมทาง'],
    heard: ['A dwarf has been sitting in the rain by the broken shrine for two days. He is arguing with it.', 'มีคนแคระนั่งตากฝนอยู่ข้างศาลหินที่พังมาสองวันแล้ว เขากำลังเถียงกับมัน'],
    gone: ['The dwarf at the shrine has gone. The candle he left is still burning, somehow.', 'คนแคระที่ศาลหินจากไปแล้ว เทียนที่เขาทิ้งไว้ยังติดอยู่ ไม่รู้ได้อย่างไร'] },
  { id: 'grok', from: day(3), days: 6, icon: '🪤', where: ['The travelling show', 'คณะแสดงเร่'],
    heard: ['A travelling show has pitched outside the gate. They have something big in a cage.', 'คณะแสดงเร่มาตั้งเต็นท์นอกประตูเมือง พวกเขามีอะไรตัวใหญ่อยู่ในกรง'],
    gone: ['The show has moved on, one cage short. The bars were bent outwards.', 'คณะแสดงเร่ย้ายไปแล้ว กรงหายไปหนึ่งใบ ลูกกรงถูกง้างจากข้างใน'] },
  { id: 'roland', from: day(4), days: 5, icon: '🔦', where: ['The old mine', 'เหมืองเก่า'],
    heard: ['A young torchbearer is standing at the mouth of the old mine, asking everyone who passes for help.', 'คนถือคบเพลิงหนุ่มยืนอยู่หน้าเหมืองเก่า ขอความช่วยเหลือจากทุกคนที่เดินผ่าน'],
    gone: ['Nobody stopped, so the torchbearer went into the old mine by himself.', 'ไม่มีใครหยุดช่วย คนถือคบเพลิงเลยลงเหมืองเก่าไปคนเดียว'] },
  { id: 'lyra', from: all(chapter1Done, day(4)), days: 5, icon: '🧹', where: ['The village square', 'ลานหมู่บ้าน'],
    heard: ['There is a crowd in the lower square, with torches, around a woman in a very large hat.', 'มีคนถือคบเพลิงมุงกันที่ลานล่าง ล้อมผู้หญิงคนหนึ่งที่สวมหมวกใบใหญ่มาก'],
    gone: ['The lower square is frozen solid. The woman in the hat walked out through the middle of it.', 'ลานล่างกลายเป็นน้ำแข็งทั้งลาน ผู้หญิงสวมหมวกเดินออกไปตรงกลางนั่นเอง'] },
  { id: 'eldor', from: any(chapter2Done, all(chapter1Done, day(8))), days: 6, icon: '⏳', where: ['The well, at night', 'บ่อน้ำยามค่ำคืน'],
    heard: ['An old man sits by the well every night and greets people by names that they have not told him.', 'ชายชรานั่งข้างบ่อน้ำทุกคืน และทักทายผู้คนด้วยชื่อที่พวกเขายังไม่เคยบอก'],
    gone: ['The old man by the well left a note: "Not this time, then. See you."', 'ชายชราข้างบ่อน้ำทิ้งกระดาษไว้ใบหนึ่ง "งั้นก็ไม่ใช่ครั้งนี้ แล้วเจอกัน"'] }
];

const BACK = 'companion_muster';
const joins = (id: CompanionId, text: Text, relation: number, effects: Consequence = {}) => beat(text, { ...effects, recruit: { id, relation } });
const loses = (id: CompanionId, text: Text, effects: Consequence = {}) => beat(text, { ...effects, leaves: id });

// ------------------------------------------------------------------ First meetings
export const MEET_SCENES: StoryNode[] = [
  scene('meet_boran', 1, ['The Shrine That Would Not Stay Lit', 'ศาลหินที่จุดไฟไม่ติด'], 'boran', ['forest_mist', 'rain', 'mystery'],
    ['The dwarf does not look round. His beard is a waterfall. In front of him is a roadside shrine split down the middle, and one candle, which goes out as you watch. He lights it again. It goes out.\n\n"There\'s something in the stone that doesn\'t care for prayer," he says. "I\'ll not leave the folk who built this in the dark. Walk on if ye like. Everybody does."',
      'คนแคระไม่ได้หันมามอง น้ำฝนไหลลงมาตามเคราเหมือนน้ำตก ตรงหน้าเขาคือศาลหินริมทางที่แตกเป็นสองซีก กับเทียนหนึ่งเล่มซึ่งดับลงต่อหน้าคุณ เขาจุดใหม่ มันก็ดับอีก\n\n"มีบางอย่างในหินที่ไม่ชอบคำสวด" เขาว่า "ข้าไม่ทิ้งคนที่สร้างที่นี่ไว้ในความมืดหรอก จะเดินต่อก็ตามใจ ใครๆ ก็ทำแบบนั้น"'],
    [
      fight('c_boran_guard', ['"Then pray. I will watch your back." Draw your weapon', '"งั้นท่านก็สวดไป ข้าจะระวังหลังให้" ชักอาวุธออกมา'], ['faceless_knight'], BACK, { after: { success: joins('boran', ['It comes out of the crack in the stone, and you put it back in pieces. Behind you the prayer never once stops. When you turn round, the candle is burning. "Boran," he says, holding out a hand like a spade. "Where are we going?"', 'มันคลานออกมาจากรอยแตกของหิน และคุณส่งมันกลับเข้าไปเป็นชิ้นๆ ข้างหลังคุณ เสียงสวดไม่เคยหยุดเลยสักคำ เมื่อหันกลับไป เทียนก็ติดแล้ว "โบราน" เขาบอกพลางยื่นมือที่ใหญ่เหมือนพลั่วมาให้ "แล้วเราจะไปไหนกัน"'], 20, { rep: { village: 4 }, time: 1 }) } }),
      roll('c_boran_hands', ['Kneel in the mud and shelter the flame with your hands', 'คุกเข่าลงในโคลน แล้วเอามือกำบังเปลวไฟไว้'], 'con', 12, BACK, BACK, {
        success: joins('boran', ['You kneel until your knees are gone. Some time before dawn, the thing in the stone gives up. "Stubborn," says the dwarf, with the greatest respect.', 'คุณคุกเข่าจนไม่รู้สึกถึงเข่าตัวเอง ก่อนรุ่งสางสักพัก สิ่งที่อยู่ในหินก็ยอมแพ้ "ดื้อจริง" คนแคระพูด ด้วยความนับถืออย่างที่สุด'], 25, { xp: 40, time: 2 }),
        failure: joins('boran', ['The flame goes out and takes some of your skin with it. He wraps your hands himself, swearing at himself, not at you. "Daft. Kind and daft. Somebody has to come along and look after ye."', 'ไฟดับ และเอาหนังมือคุณไปด้วยบางส่วน เขาพันแผลให้คุณเอง บ่นด่าตัวเอง ไม่ใช่คุณ "ทึ่ม ใจดีแล้วก็ทึ่ม ต้องมีใครสักคนไปคอยดูแลเจ้าแล้วล่ะ"'], 10, { hp: -7, time: 2 })
      }, { once: true }),
      go('c_boran_holy', ['Pour holy water into the crack', 'รินน้ำมนต์ลงในรอยแตก'], BACK, joins('boran', ['The stone hisses, shudders and closes like a healed cut. He stares at the empty bottle. "Ye carry that about? On PURPOSE?" He is already packing.', 'หินส่งเสียงฟู่ สั่นสะท้าน แล้วปิดสนิทเหมือนแผลที่หายดี เขาจ้องขวดเปล่า "เจ้าพกของแบบนี้ไปไหนมาไหน ตั้งใจพกงั้นเรอะ" เขาเก็บของเสร็จแล้ว'], 30, { removeItems: ['holy_water'], rep: { village: 6 } }), { lockedReason: needs(has('holy_water'), 'Needs Holy Water', 'ต้องมีน้ำมนต์') }),
      go('c_boran_walk', ['"It is a stone in the rain, friend. Come inside."', '"มันก็แค่ก้อนหินกลางฝน สหาย เข้าไปในร่มเถอะ"'], BACK, loses('boran', ['"Aye. That\'s what everybody says it is." He lights the candle again. He does not look up when you leave.', '"เออ ใครๆ ก็บอกว่ามันเป็นแค่นั้น" เขาจุดเทียนอีกครั้ง และไม่ได้เงยหน้ามองตอนคุณเดินจากไป']))
    ]),

  scene('meet_grok', 1, ['Three Coppers a Throw', 'ปาละสามเหรียญทองแดง'], 'grok', ['merchant_stall', 'clear', 'tension'],
    ['The cage is too small. The half-orc inside sits with his knees by his ears. A painted sign above him has one word on it, and people pay three coppers to throw an apple at him.\n\nHe catches every apple. He eats them, thoughtfully, core and all.\n\n"Eighty gold and he\'s yours," says the showman. "Mind your fingers."\n\nThe half-orc looks at you. "Grok not hungry any more," he says. "Grok only polite."',
      'กรงเล็กเกินไป ลูกครึ่งออร์คข้างในต้องนั่งงอเข่าจนชิดหู ป้ายทาสีเหนือหัวเขามีคำอยู่คำเดียว และผู้คนจ่ายสามเหรียญทองแดงเพื่อปาแอปเปิลใส่เขา\n\nเขารับแอปเปิลได้ทุกลูก แล้วกินอย่างครุ่นคิด ทั้งแกน\n\n"แปดสิบทองแล้วเอาไปเลย" เจ้าของคณะบอก "ระวังนิ้วด้วยล่ะ"\n\nลูกครึ่งออร์คมองคุณ "กร็อกไม่หิวแล้ว" เขาบอก "กร็อกแค่มีมารยาท"'],
    [
      go('c_grok_buy', ['Pay the eighty gold, and hand him the key', 'จ่ายแปดสิบทอง แล้วยื่นกุญแจให้เขา'], BACK, joins('grok', ['He looks at the key. He looks at you. "You not buy Grok," he says slowly. "You buy KEY. Grok see difference." He closes the cage door politely behind him.', 'เขามองกุญแจ แล้วมองคุณ "เจ้าไม่ได้ซื้อกร็อก" เขาพูดช้าๆ "เจ้าซื้อกุญแจ กร็อกเห็นความต่าง" เขาปิดประตูกรงตามหลังอย่างสุภาพ'], 18, { gold: -80 }), { lockedReason: gold(80) }),
      roll('c_grok_bend', ['Take hold of the bars and pull', 'จับลูกกรงแล้วง้าง'], 'str', 14, BACK, BACK, {
        success: joins('grok', ['The bars scream and open like a curtain. The square is silent. Grok climbs out, stretches for the first time in four months, and lifts you off the ground.', 'ลูกกรงส่งเสียงกรีดร้องและแหวกออกเหมือนม่าน ทั้งลานเงียบกริบ กร็อกปีนออกมา ยืดตัวเป็นครั้งแรกในสี่เดือน แล้วอุ้มคุณลอยจากพื้น'], 28, { rep: { village: 6, guild: -3 }, xp: 50 }),
        failure: joins('grok', ['You pull until you see stars. Nothing moves. Grok watches with great interest, reaches past you and bends them himself. "Grok could always do," he explains. "Nowhere to go before."', 'คุณดึงจนตาลาย ไม่มีอะไรขยับ กร็อกดูอย่างสนใจ แล้วเอื้อมมาง้างมันเอง "กร็อกทำได้ตลอด" เขาอธิบาย "แค่เมื่อก่อนไม่มีที่ไป"'], 15, { hp: -4, rep: { guild: -3 } })
      }, { once: true }),
      fight('c_grok_fight', ['"Open it." Step up to the showman\'s guards', '"เปิดซะ" เดินเข้าหายามของคณะ'], ['bandit_scout', 'bandit_scout'], BACK, { after: { success: joins('grok', ['The show is over. Children who had been throwing apples hand their last ones over, one each, very carefully. "Thank you," says Grok, to every single one.', 'การแสดงจบลงแล้ว เด็กๆ ที่เคยปาแอปเปิลยื่นลูกสุดท้ายให้เขาทีละคนอย่างระมัดระวัง "ขอบใจ" กร็อกบอกทุกคน ทีละคน'], 25, { rep: { village: 3, outlaws: -6 } }) } }),
      go('c_grok_apple', ['Pay three coppers and throw an apple', 'จ่ายสามเหรียญทองแดงแล้วปาแอปเปิล'], BACK, loses('grok', ['He catches it. He looks at it for a long time, and this one he does not eat.', 'เขารับมันไว้ มองมันอยู่นาน และลูกนี้เขาไม่ได้กิน'], { gold: -1, flags: { grokApple: true } }))
    ]),

  scene('meet_roland', 1, ['One Hour of Light', 'แสงเหลือหนึ่งชั่วโมง'], 'roland', ['night_dungeon', 'darkness', 'tension'],
    ['"Please," says the boy at the mouth of the mine. He has said it so often that it has worn smooth. "Three days ago, eight of us went down. I carry the light. They sent me up for oil, and the tunnel fell in behind me."\n\nHe lifts his torch and looks at what is left of it.\n\n"I have got about an hour. After that I do not know how to find them. Nobody goes in without a light. That is the one thing I know."',
      '"ขอร้องละครับ" เด็กหนุ่มหน้าเหมืองพูด เขาพูดคำนี้มาจนมันสึกเรียบ "สามวันก่อนพวกเราลงไปแปดคน ผมเป็นคนถือไฟ พวกเขาให้ผมขึ้นมาเอาน้ำมัน แล้วอุโมงค์ก็ถล่มลงข้างหลังผม"\n\nเขาชูคบเพลิงขึ้น มองส่วนที่เหลือของมัน\n\n"เหลืออีกราวหนึ่งชั่วโมง หลังจากนั้นผมไม่รู้จะหาพวกเขายังไง ห้ามใครเข้าไปโดยไม่มีไฟ นั่นเป็นเรื่องเดียวที่ผมรู้"'],
    [
      fight('c_roland_down', ['Take the torch from his shaking hand, and go down first', 'รับคบเพลิงจากมือที่สั่นของเขา แล้วลงไปก่อน'], ['cavern_slime', 'cavern_slime'], BACK, { after: { success: joins('roland', ['Behind the rockfall somebody is knocking: three, then a pause, then three. You dig out five of the eight. Roland counts them again and again. Then he picks up your pack without being asked.', 'หลังกองหินมีคนเคาะ สามครั้ง เว้น แล้วก็อีกสามครั้ง คุณขุดช่วยออกมาได้ห้าจากแปดคน โรแลนด์นับซ้ำแล้วซ้ำเล่า แล้วเขาก็แบกเป้ของคุณขึ้นโดยไม่ต้องบอก'], 26, { rep: { village: 8 }, flags: { minersFound: 5 }, time: 1 }) } }),
      roll('c_roland_chalk', ['Follow the chalk marks on the walls to another way in', 'ตามรอยชอล์กบนผนังไปหาทางเข้าอื่น'], 'int', 13, BACK, BACK, {
        success: joins('roland', ['The marks lead to an air shaft that nobody remembered. All eight come up, blinking, one after another. Roland holds the torch over the hole until the last one is out, and only then does he cry.', 'รอยชอล์กพาไปถึงปล่องลมที่ไม่มีใครจำได้ ทั้งแปดคนปีนขึ้นมาทีละคน กะพริบตาสู้แสง โรแลนด์ชูไฟเหนือปล่องจนคนสุดท้ายขึ้นมาได้ แล้วถึงค่อยร้องไห้'], 32, { rep: { village: 14 }, xp: 80, flags: { minersFound: 8 }, time: 1 }),
        failure: joins('roland', ['The marks go round in a circle. When the torch dies you have found one lantern, one boot and one man. "One," says Roland in the dark. "One is not none." He holds on to your sleeve all the way out.', 'รอยชอล์กวนเป็นวงกลม ตอนที่คบเพลิงดับ คุณพบตะเกียงหนึ่งดวง รองเท้าหนึ่งข้าง และชายหนึ่งคน "หนึ่งคน" โรแลนด์พูดในความมืด "หนึ่งก็ไม่ใช่ศูนย์" เขาจับแขนเสื้อคุณไว้ตลอดทางออก'], 14, { hp: -5, flags: { minersFound: 1 }, time: 2 })
      }, { once: true }),
      go('c_roland_torches', ['Give him two torches, and wish him luck', 'ให้คบเพลิงเขาสองอัน แล้วอวยพรให้โชคดี'], BACK, loses('roland', ['He thanks you as if you had given him a horse. You hear him whistling as he goes in, to keep himself company.', 'เขาขอบคุณราวกับคุณให้ม้าเขาทั้งตัว คุณได้ยินเขาผิวปากเป็นเพื่อนตัวเองขณะเดินเข้าไป'], { removeItems: ['torch', 'torch'], rep: { village: 2 }, flags: { rolandTorches: true } }), { lockedReason: needs(s => (s.inventory.find(i => i.id === 'torch')?.quantity || 0) >= 2, 'Needs 2 torches', 'ต้องมีคบเพลิง 2 อัน') }),
      go('c_roland_truth', ['"Three days without air. I am sorry. They are gone."', '"สามวันโดยไม่มีอากาศ เสียใจด้วย พวกเขาไม่อยู่แล้ว"'], BACK, loses('roland', ['"You might be right," he says. He looks at the torch. "But I am the light. If I go home, then they are certainly in the dark." He goes in.', '"คุณอาจพูดถูกครับ" เขาว่า แล้วมองคบเพลิง "แต่ผมคือแสงของพวกเขา ถ้าผมกลับบ้าน พวกเขาจะอยู่ในความมืดแน่นอน" แล้วเขาก็เดินเข้าไป'], { xp: 10 }))
    ]),

  scene('meet_lyra', 1, ['A Stake in the Square', 'หลักประหารกลางลาน'], 'lyra', ['eldermoor_village', 'mist', 'tension'],
    ['They have tied her to the maypole, because they do not own a stake. The woman in the enormous hat looks bored. The rope round her wrists is already white with frost, and you are the only one who has noticed.\n\n"She soured the milk!" somebody shouts. "She looked at my goat!"\n\n"It was a very good goat," says the witch. She sees you and raises an eyebrow. "Are you here to throw something, or to be interesting?"',
      'พวกเขามัดเธอไว้กับเสาประจำงานเทศกาล เพราะไม่มีหลักประหารเป็นของตัวเอง ผู้หญิงสวมหมวกใบมหึมาดูเบื่อหน่าย เชือกที่ข้อมือเธอมีน้ำแข็งเกาะจนขาวแล้ว และมีคุณคนเดียวที่สังเกตเห็น\n\n"นางทำให้นมบูด!" ใครคนหนึ่งตะโกน "นางมองแพะข้า!"\n\n"มันเป็นแพะที่ดีมาก" แม่มดตอบ เธอเห็นคุณและเลิกคิ้ว "เจ้ามาเพื่อปาของใส่ข้า หรือมาทำตัวน่าสนใจ"'],
    [
      roll('c_lyra_speak', ['Climb on a barrel and talk the crowd down', 'ปีนขึ้นถังแล้วพูดให้ฝูงชนใจเย็นลง'], 'cha', 13, BACK, BACK, {
        success: joins('lyra', ['By the end somebody is apologising to the goat. The witch steps out of the ropes, which break like icicles. "That was very nearly moving," she says. "I am coming with you. I want to see you do it again."', 'พูดจบก็มีคนขอโทษแพะ แม่มดก้าวออกจากเชือกซึ่งแตกหักเหมือนแท่งน้ำแข็ง "เกือบจะซึ้งแล้วเชียว" เธอว่า "ข้าจะไปกับเจ้า ข้าอยากเห็นเจ้าทำแบบนี้อีก"'], 22, { rep: { village: 6 }, xp: 50 }),
        failure: joins('lyra', ['You are hit by a turnip in the second sentence. "That was dreadful," says the witch, walking out of her ropes and taking your arm. "Truly the worst speech I have ever heard. Nobody has ever made one for me before."', 'คุณโดนหัวไชเท้าปาใส่ตั้งแต่ประโยคที่สอง "แย่มาก" แม่มดพูด พลางเดินออกจากเชือกมาคล้องแขนคุณ "เป็นคำปราศรัยที่แย่ที่สุดที่ข้าเคยฟัง ไม่เคยมีใครพูดเพื่อข้ามาก่อน"'], 20, { hp: -3, rep: { village: -6 } })
      }, { once: true }),
      roll('c_lyra_proof', ['Show them what is really in the milk', 'พิสูจน์ให้ดูว่าจริงๆ แล้วมีอะไรอยู่ในนม'], 'int', 13, BACK, BACK, {
        success: joins('lyra', ['Crystal dust, from the well. You let everyone taste it. It goes very quiet, and several people look towards the Elder\'s house. "Oh, I LIKE you," says the witch.', 'ผงคริสตัลจากบ่อน้ำ คุณให้ทุกคนลองชิม ทั้งลานเงียบลง หลายคนหันไปมองบ้านผู้เฒ่า "โอ๊ย ข้าชอบเจ้า" แม่มดพูด'], 24, { rep: { village: 10 }, items: { crystal_dust: 1 }, flags: { suspectElder: true } }),
        failure: joins('lyra', ['You hold up the jug, sniff it and sneeze into it. In the silence the witch starts laughing, and she cannot stop, and nobody is able to burn a person who is laughing like that.', 'คุณยกเหยือกขึ้นดม แล้วจามใส่มัน ท่ามกลางความเงียบ แม่มดเริ่มหัวเราะและหยุดไม่ได้ ไม่มีใครเผาคนที่หัวเราะแบบนั้นลงหรอก'], 16, { rep: { village: -2 } })
      }, { once: true }),
      go('c_lyra_run', ['Cut the rope, grab her hand and run', 'ตัดเชือก คว้ามือเธอ แล้ววิ่ง'], BACK, joins('lyra', ['"I was about to do something terribly clever," she pants, two fields later, holding on to her hat. She is grinning. "This was better."', '"ข้ากำลังจะทำอะไรฉลาดสุดๆ อยู่แล้วเชียว" เธอหอบ หลังวิ่งข้ามไร่มาสองแปลง มือจับหมวกไว้ เธอยิ้มกว้าง "แต่แบบนี้ดีกว่า"'], 30, { rep: { village: -10, outlaws: 4 } })),
      go('c_lyra_leave', ['"This is village business." Walk on', '"นี่เป็นเรื่องของหมู่บ้าน" เดินผ่านไป'], BACK, loses('lyra', ['"Not interesting, then," you hear behind you, and the temperature drops. There is a noise like a lake deciding to be a floor.', '"งั้นก็ไม่น่าสนใจ" คุณได้ยินเสียงข้างหลัง แล้วอากาศก็เย็นลง มีเสียงเหมือนทะเลสาบตัดสินใจจะเป็นพื้น'], { rep: { village: 3 }, corruption: 1 }))
    ]),

  scene('meet_eldor', 2, ['The Fourth First Meeting', 'การพบกันครั้งแรกครั้งที่สี่'], 'eldor', ['village_star', 'clear', 'mystery'],
    ['"There you are," says the old man by the well, and moves over to make room. There is a cracked hourglass in his lap. The sand is running, slowly, upwards.\n\n"This is where we meet for the first time. It is the fourth time that we have done it. The first time you were very rude. The second time you brought soup." He peers at your hands. "No soup. Well, well. What will it be this time?"',
      '"มาแล้วรึ" ชายชราข้างบ่อน้ำพูด แล้วขยับที่ให้นั่ง บนตักเขามีนาฬิกาทรายที่มีรอยร้าว ทรายข้างในกำลังไหลช้าๆ ขึ้นด้านบน\n\n"ตรงนี้แหละที่เราพบกันครั้งแรก นี่เป็นครั้งที่สี่แล้วที่เราพบกันครั้งแรก ครั้งแรกสุดเจ้าหยาบคายมาก ครั้งที่สองเจ้าเอาซุปมาด้วย" เขาชะเง้อมองมือคุณ "ไม่มีซุป เอาเถอะ แล้วครั้งนี้จะเป็นแบบไหนล่ะ"'],
    [
      roll('c_eldor_ask', ['"What did I ask you the other times?"', '"ครั้งก่อนๆ ข้าถามอะไรท่าน"'], 'wis', 14, BACK, BACK, {
        success: joins('eldor', ['His whole face changes. "Never that," he says. "You have never asked me THAT." He stands up so fast that he forgets his stick. "Come on, come on, before I know what happens next!"', 'สีหน้าเขาเปลี่ยนไปทันที "ไม่เคยถามข้อนี้" เขาพูด "เจ้าไม่เคยถามข้อนี้เลย!" เขาลุกพรวดจนลืมไม้เท้า "ไปกันเร็ว เร็วเข้า ก่อนที่ข้าจะรู้ว่าอะไรจะเกิดต่อ!"'], 24, { skillPoints: 1 }),
        failure: joins('eldor', ['"That," he says sadly. "You always ask that." He explains, at length. When he has finished it is tomorrow evening. "I shall come along anyway. I like the walk."', '"ข้อนี้อีกแล้ว" เขาพูดเศร้าๆ "เจ้าถามทุกครั้ง" เขาอธิบายยาวเหยียด พอจบก็เย็นวันพรุ่งนี้แล้ว "ข้าไปด้วยอยู่ดี ข้าชอบเดินเล่น"'], 8, { time: 4 })
      }, { once: true }),
      go('c_eldor_soup', ['Offer him something to eat', 'แบ่งของกินให้เขา'], BACK, joins('eldor', ['"Better than the soup," he decides, with his mouth full. He puts the hourglass in his bag, wrapped in a sock, and follows you as if that had been settled years ago.', '"อร่อยกว่าซุป" เขาตัดสินทั้งที่ยังเคี้ยวอยู่ เขาเอาถุงเท้าห่อนาฬิกาทรายใส่ย่าม แล้วเดินตามคุณมา เหมือนเรื่องนี้ตกลงกันไว้หลายปีก่อน'], 18, { removeItems: ['trail_rations'] }), { lockedReason: needs(has('trail_rations'), 'Needs Trail Rations', 'ต้องมีเสบียงเดินทาง') }),
      go('c_eldor_end', ['"How does it end?"', '"มันจบอย่างไร"'], BACK, joins('eldor', ['He tells you. You will not remember it in the morning, only that you woke up knowing one thing more than before, and that he was sitting there, watching you kindly.', 'เขาเล่าให้ฟัง ตอนเช้าคุณจะจำไม่ได้ จำได้แค่ว่าคุณตื่นมาพร้อมรู้อะไรเพิ่มขึ้นหนึ่งอย่าง และเขานั่งอยู่ตรงนั้น มองคุณอย่างเมตตา'], 5, { xp: 120, corruption: 2, flags: { eldorTold: true } })),
      go('c_eldor_rude', ['"I do not know you, old man."', '"ข้าไม่รู้จักท่าน ตาเฒ่า"'], BACK, loses('eldor', ['"Ah," he says. "It is that one again." He turns the hourglass over, and he is not there.', '"อ้อ" เขาว่า "ครั้งนี้เป็นแบบนั้นอีกแล้ว" เขาพลิกนาฬิกาทราย แล้วเขาก็ไม่อยู่ตรงนั้น'], { mp: 6 }))
    ])
];

// ------------------------------------------------------------------ Second chances
interface Again { id: CompanionId; when: Check; look: [StoryNode['background'], StoryNode['weather'], StoryNode['bgmMood']]; name: Text; text: Text; talk: Text; yes: Text; no: Text; other: StoryChoice }
const AGAIN: Again[] = [
  { id: 'aria', when: any(isMissed('aria'), all(seen('elder_quest_accepted'), notRecruited('aria'))), look: ['eldermoor_village', 'mist', 'peaceful'],
    name: ['The Woman at the Gate', 'ผู้หญิงที่ประตูเมือง'],
    text: ['Aria has been guarding the gate alone. There are new scratches on the shield, and she has not told anybody about them. "You again," she says. It is not unfriendly. It is not friendly either.', 'อาเรียเฝ้าประตูอยู่คนเดียว บนโล่มีรอยขีดข่วนใหม่ และเธอไม่ได้บอกใคร "เจ้าอีกแล้ว" เธอพูด ไม่ได้ไม่เป็นมิตร แต่ก็ไม่ได้เป็นมิตร'],
    talk: ['"I was wrong to leave you here. Come with us."', '"ข้าผิดเองที่ทิ้งเจ้าไว้ตรงนี้ ไปกับพวกเราเถอะ"'],
    yes: ['She looks at the gate, then at you. "Say that again," she says. You do. She gets her pack.', 'เธอมองประตู แล้วมองคุณ "พูดอีกที" เธอว่า คุณพูดอีกครั้ง เธอจึงไปหยิบเป้'], no: ['"That sounded rehearsed," says Aria. "Come back when it is not."', '"ฟังเหมือนซ้อมมา" อาเรียบอก "ไว้พูดจากใจได้เมื่อไรค่อยมาใหม่"'],
    other: fight('c_again_aria_watch', ['Stand the night watch with her', 'ยืนเฝ้ายามกลางคืนกับเธอ'], ['shadow_wolf', 'shadow_wolf'], BACK, { after: { success: joins('aria', ['At dawn there are two of you leaning on the same shield. "All right," she says. "All right."', 'รุ่งเช้า คุณสองคนพิงโล่ใบเดียวกันอยู่ "ก็ได้" เธอบอก "ก็ได้"'], 25, { rep: { village: 6 }, time: 2 }) } }) },
  { id: 'kael', when: isMissed('kael'), look: ['forest_mist', 'aether_sparks', 'mystery'],
    name: ['An Unanswered Letter', 'จดหมายที่ไม่มีคนตอบ'],
    text: ['Kael has set up his instruments in the wood, out of the wind. There is a letter to you on the table, crossed out eleven times. He puts a book on top of it. "I was not expecting visitors."', 'เคลตั้งเครื่องมือของเขาอยู่ในป่าตรงที่ไม่มีลม บนโต๊ะมีจดหมายถึงคุณที่ถูกขีดฆ่าสิบเอ็ดครั้ง เขาเอาหนังสือวางทับ "ข้าไม่ได้คาดว่าจะมีแขก"'],
    talk: ['"What was the twelfth version going to say?"', '"ฉบับที่สิบสองจะเขียนว่าอะไร"'],
    yes: ['"...That the data is worse without you," he admits, and begins packing the lenses.', '"...ว่าข้อมูลแย่ลงเมื่อไม่มีท่าน" เขายอมรับ แล้วเริ่มเก็บเลนส์'], no: ['"Something ruder," he says, and shows you out of the clearing.', '"อะไรที่หยาบกว่านี้" เขาตอบ แล้วเชิญคุณออกจากลาน'],
    other: go('c_again_kael_dust', ['Give him crystal dust for his work', 'ให้ผงคริสตัลไปใช้ทำงาน'], BACK, joins('kael', ['He weighs it, writes the number down, and then looks at you properly. "You remembered the grain size," he says.', 'เขาชั่ง จดตัวเลข แล้วมองหน้าคุณจริงๆ จังๆ "ท่านจำขนาดเม็ดได้ด้วย" เขาพูด'], 18, { removeItems: ['crystal_dust'] }), { lockedReason: needs(has('crystal_dust'), 'Needs Crystal Dust', 'ต้องมีผงคริสตัล') }) },
  { id: 'mira', when: isMissed('mira'), look: ['tavern_warm', 'clear', 'peaceful'],
    name: ['Wanted: Small, Red Hair', 'ประกาศจับ: ตัวเล็ก ผมแดง'],
    text: ['Mira is sitting under her own wanted poster, eating somebody else\'s dinner. "Oh, look," she says to the chicken leg. "It\'s my old boss."', 'มิร่านั่งกินมื้อเย็นของคนอื่นอยู่ใต้ประกาศจับของตัวเอง "อุ๊ย ดูสิ" เธอพูดกับน่องไก่ "หัวหน้าเก่าฉันนี่นา"'],
    talk: ['"The new thief is terrible. She keeps the receipts."', '"หัวขโมยคนใหม่ห่วยมาก เก็บใบเสร็จไว้หมดเลย"'],
    yes: ['She chokes on the chicken. "There isn\'t a new thief," she says, wiping her eyes. "Is there? There isn\'t. Fine. FINE."', 'เธอสำลักไก่ "ไม่มีคนใหม่หรอก" เธอเช็ดน้ำตา "มีเหรอ ไม่มีหรอก ก็ได้ ก็ได้!"'], no: ['"Good for her," says Mira. She does not look up again.', '"ดีแล้วนี่" มิร่าตอบ แล้วไม่เงยหน้าขึ้นอีกเลย'],
    other: go('c_again_mira_poster', ['Pay off the bounty on the poster (60 gold)', 'จ่ายค่าหัวตามประกาศให้หมด (60 ทอง)'], BACK, joins('mira', ['She takes the poster down herself and folds it into a small square. "Nobody ever bought me BACK before," she says.', 'เธอปลดประกาศลงเอง แล้วพับเป็นสี่เหลี่ยมเล็กๆ "ไม่เคยมีใครไถ่ตัวฉันคืนมาก่อน" เธอว่า'], 22, { gold: -60 }), { lockedReason: gold(60) }) },
  { id: 'tomas', when: all(tomasFriend, notRecruited('tomas'), any(isMissed('tomas'), chapter1Done)), look: ['forest_mist', 'clear', 'peaceful'],
    name: ['The Man Who Whistles', 'ชายผู้ผิวปาก'],
    text: ['You hear him before you see him: seven short tunes, one after another, and a silence after each. Tomas is mending his bow at the edge of the trees. "I thought you would be further away by now," he says.', 'คุณได้ยินเสียงก่อนเห็นตัว ทำนองสั้นๆ เจ็ดเพลง ทีละเพลง และความเงียบหลังแต่ละเพลง โทมัสนั่งซ่อมคันธนูอยู่ชายป่า "ข้านึกว่าท่านจะไปไกลกว่านี้แล้ว" เขาพูด'],
    talk: ['"We keep walking into things. We need your eyes."', '"พวกเราเดินชนนู่นชนนี่ตลอด เราต้องการสายตาของเจ้า"'],
    yes: ['He almost smiles. "I know. I have been following you. You are very loud."', 'เขาเกือบจะยิ้ม "ข้ารู้ ข้าเดินตามพวกท่านอยู่ เสียงดังมาก"'], no: ['"The village needs eyes as well," he says, and looks at his hands. "Ask me again another day."', '"หมู่บ้านก็ต้องการคนเฝ้ามองเหมือนกัน" เขาพูดพลางมองมือตัวเอง "ไว้วันอื่นลองถามข้าใหม่"'],
    other: go('c_again_tomas_help', ['Sit down and help him string the bow', 'นั่งลงช่วยเขาขึงสายธนู'], BACK, joins('tomas', ['It takes both of you all morning. When it is done he stands up and walks beside you, and nobody says anything about it.', 'ใช้เวลาทั้งเช้าสองคนช่วยกัน พอเสร็จเขาก็ลุกขึ้นเดินข้างคุณ โดยไม่มีใครพูดถึงมัน'], 20, { time: 2 })) },
  { id: 'boran', when: isMissed('boran'), look: ['tavern_warm', 'rain', 'peaceful'],
    name: ['The Dwarf in the Corner', 'คนแคระที่มุมร้าน'],
    text: ['He is in the darkest corner of the inn with two cups in front of him, one of them full. "They said a stone\'s a stone," Boran tells the full one. "Maybe they\'re right. I\'m only wet and old."', 'เขานั่งอยู่มุมมืดที่สุดของโรงเตี๊ยม ตรงหน้ามีแก้วสองใบ ใบหนึ่งยังเต็มอยู่ "เขาว่าหินก็คือหิน" โบรานพูดกับแก้วใบที่เต็ม "อาจจะถูกก็ได้ ข้าก็แค่แก่และเปียก"'],
    talk: ['"The candle is still burning. I went back to look."', '"เทียนยังติดอยู่ ข้ากลับไปดูมา"'],
    yes: ['He puts both hands flat on the table. "Is it, now," he says, and his voice cracks down the middle. "Is it, now."', 'เขาวางฝ่ามือสองข้างลงบนโต๊ะ "จริงเรอะ" เขาพูด เสียงแตกกลางคำ "จริงเรอะ"'], no: ['"Ye never went," says Boran. "Ye\'ve no mud on your boots."', '"เจ้าไม่ได้ไป" โบรานตอบ "รองเท้าเจ้าไม่มีโคลน"'],
    other: go('c_again_boran_round', ['Buy a round for him and the full cup (30 gold)', 'เลี้ยงเหล้าเขาและแก้วใบที่เต็ม (30 ทอง)'], BACK, joins('boran', ['You raise your cup to the one that is full. He stares at you. "His name\'s Durin," he says, and by the third round you know everything about him.', 'คุณชูแก้วให้กับแก้วใบที่เต็ม เขาจ้องคุณ "มันชื่อดูริน" เขาบอก และพอถึงรอบที่สาม คุณก็รู้เรื่องของดูรินหมดแล้ว'], 24, { gold: -30, time: 1 }), { lockedReason: gold(30) }) },
  { id: 'lyra', when: isMissed('lyra'), look: ['snow_pass', 'clear', 'mystery'],
    name: ['A Cottage With No Door', 'กระท่อมที่ไม่มีประตู'],
    text: ['There is a cottage of ice on the hill, and it has no door. The witch leans out of the only window. "Oh, it is the one who walked on," she says. "Do go on. You were so good at it."', 'บนเนินเขามีกระท่อมน้ำแข็งที่ไม่มีประตู แม่มดชะโงกออกมาจากหน้าต่างบานเดียว "อ้อ คนที่เดินผ่านไปนี่เอง" เธอว่า "เชิญเดินต่อเลย เจ้าถนัดนี่"'],
    talk: ['"I came to be interesting. I am late."', '"ข้ามาทำตัวน่าสนใจ มาช้าไปหน่อย"'],
    yes: ['She tries hard not to laugh. The cottage gives her away: a door appears.', 'เธอพยายามกลั้นหัวเราะ แต่กระท่อมทรยศเธอ ประตูโผล่ขึ้นมาบานหนึ่ง'], no: ['A snowball the size of your head arrives, beautifully aimed.', 'ก้อนหิมะขนาดเท่าหัวคุณลอยมา เล็งได้งดงามมาก'],
    other: go('c_again_lyra_herb', ['Leave moonherb on the windowsill and wait', 'วางสมุนไพรจันทร์ไว้ริมหน้าต่างแล้วรอ'], BACK, joins('lyra', ['A hand takes the herb. After a while the hand comes back out and pats your head, once. "Wipe your feet," says the witch.', 'มือข้างหนึ่งยื่นมาหยิบสมุนไพรไป สักพักมือนั้นก็ยื่นออกมาลูบหัวคุณหนึ่งที "เช็ดเท้าด้วย" แม่มดบอก'], 20, { removeItems: ['moonherb'], time: 1 }), { lockedReason: needs(has('moonherb'), 'Needs Moonherb', 'ต้องมีสมุนไพรจันทร์') }) },
  { id: 'eldor', when: isMissed('eldor'), look: ['village_star', 'mist', 'mystery'],
    name: ['The Fifth First Meeting', 'การพบกันครั้งแรกครั้งที่ห้า'],
    text: ['"There you are," says the old man by the well. He sounds tired. "This is where we meet for the first time. Fifth try." The crack in the hourglass is longer than it was.', '"มาแล้วรึ" ชายชราข้างบ่อน้ำพูด น้ำเสียงเหนื่อยล้า "ตรงนี้แหละที่เราพบกันครั้งแรก รอบที่ห้า" รอยร้าวบนนาฬิกาทรายยาวกว่าเดิม'],
    talk: ['"I am sorry about last time."', '"เรื่องครั้งก่อน ข้าขอโทษ"'],
    yes: ['He stares. "You remember?" You do. He takes your arm as though it might not be there tomorrow.', 'เขาจ้องหน้าคุณ "เจ้าจำได้รึ" คุณจำได้ เขาคว้าแขนคุณไว้ ราวกับพรุ่งนี้มันอาจไม่อยู่ตรงนี้'], no: ['"You always say that," he says, kindly. "Come back tomorrow. I will have forgotten that you did."', '"เจ้าพูดแบบนี้ทุกครั้ง" เขาตอบอย่างใจดี "พรุ่งนี้มาใหม่สิ ข้าจะลืมว่าเจ้ามาแล้ว"'],
    other: go('c_again_eldor_sand', ['Give him some of your own time: sit with him until he speaks', 'มอบเวลาของคุณให้เขา นั่งด้วยกันจนกว่าเขาจะพูด'], BACK, joins('eldor', ['It takes a day and a night. "Nobody ever stays for the boring part," says Eldor at last, and gets up.', 'ใช้เวลาหนึ่งวันกับหนึ่งคืน "ไม่เคยมีใครอยู่จนจบช่วงน่าเบื่อเลย" เอลดอร์พูดในที่สุด แล้วลุกขึ้น'], 26, { time: 4 })) },
  { id: 'grok', when: isMissed('grok'), look: ['forest_mist', 'clear', 'tension'],
    name: ['Grok\'s Bridge', 'สะพานของกร็อก'],
    text: ['A half-orc is sitting on the bridge with his axe across his knees. He has made it very clean. "Grok know you," he says. "You from the day with cage."', 'ลูกครึ่งออร์คนั่งอยู่บนสะพาน ขวานพาดอยู่บนเข่า เขากวาดสะพานจนสะอาดมาก "กร็อกจำเจ้าได้" เขาพูด "เจ้าคนวันที่มีกรง"'],
    talk: ['"I should have opened it."', '"ข้าน่าจะเปิดมัน"'],
    yes: ['He thinks about it for as long as it takes a leaf to float under the bridge. "Yes," he says. "Next cage, you open. Grok come help."', 'เขาคิดนานเท่ากับใบไม้หนึ่งใบลอยผ่านใต้สะพาน "ใช่" เขาตอบ "กรงหน้า เจ้าเปิดนะ กร็อกไปช่วย"'], no: ['"Yes," says Grok, and does not move.', '"ใช่" กร็อกตอบ แล้วไม่ขยับไปไหน'],
    other: fight('c_again_grok_troll', ['Something large is climbing up behind him. Shout!', 'มีตัวอะไรใหญ่ๆ กำลังปีนขึ้นมาข้างหลังเขา ตะโกนเตือน!'], ['cave_troll'], BACK, { after: { success: joins('grok', ['You are both lying on the bridge, out of breath. "You shout," Grok says to the sky. "You could be quiet, and you shout." He helps you up.', 'คุณสองคนนอนหอบอยู่บนสะพาน "เจ้าตะโกน" กร็อกพูดกับท้องฟ้า "เจ้าเงียบก็ได้ แต่เจ้าตะโกน" เขาฉุดคุณลุกขึ้น'], 26, { time: 1 }) } }) },
  { id: 'roland', when: isMissed('roland'), look: ['night_dungeon', 'darkness', 'mystery'],
    name: ['A Light in the Mine', 'แสงไฟในเหมือง'],
    text: ['There is a glow far down the old mine, and it is moving. Roland has been in there ever since. He has burned his boots, his coat and the handle of his spade. "I have got as far as the second gallery," he says, as if you had only been gone five minutes.', 'ลึกลงไปในเหมืองเก่ามีแสงเรืองๆ และมันกำลังเคลื่อนไหว โรแลนด์อยู่ในนั้นมาตลอด เขาเผารองเท้า เสื้อคลุม และด้ามพลั่วไปแล้ว "ผมมาถึงอุโมงค์ที่สองแล้วครับ" เขาบอก ราวกับคุณเพิ่งหายไปห้านาที'],
    talk: ['"Come up, Roland. We will look again together."', '"ขึ้นมาเถอะโรแลนด์ แล้วเราค่อยมาหาด้วยกันใหม่"'],
    yes: ['"Together," he says, testing whether it holds his weight. It does. He is asleep before you reach the daylight.', '"ด้วยกัน" เขาลองพูด เหมือนทดสอบว่ามันรับน้ำหนักไหวไหม มันไหว เขาหลับไปก่อนถึงแสงตะวัน'], no: ['"Just one more turning," says Roland. He has been saying that for days.', '"ขออีกแค่โค้งเดียวครับ" โรแลนด์ตอบ เขาพูดแบบนี้มาหลายวันแล้ว'],
    other: go('c_again_roland_torch', ['Light a fresh torch and walk down to him', 'จุดคบเพลิงใหม่แล้วเดินลงไปหาเขา'], BACK, joins('roland', ['He stares at the new flame, then at you behind it. "Somebody came," he tells the dark. "I told you that somebody would."', 'เขาจ้องเปลวไฟใหม่ แล้วจ้องคุณที่อยู่ข้างหลังมัน "มีคนมาแล้ว" เขาบอกความมืด "ผมบอกแล้วว่าต้องมีคนมา"'], 28, { removeItems: ['torch'], time: 1 }), { lockedReason: needs(has('torch'), 'Needs a torch', 'ต้องมีคบเพลิง') }) }
];

export const AGAIN_SCENES: StoryNode[] = AGAIN.map(a => scene(`again_${a.id}`, 1, a.name, a.id, a.look, a.text, [
  roll(`c_again_${a.id}_talk`, a.talk, 'cha', 13, BACK, BACK, { success: joins(a.id, a.yes, 15), failure: beat(a.no, { time: 1 }) }),
  a.other,
  go(`c_again_${a.id}_back`, ['Leave them be', 'ปล่อยไว้ก่อน'], BACK)
], a.id === 'grok' ? { echoes: [{ when: flag('grokApple'), en: 'He takes a wrinkled apple out of his pocket and gives it back to you.', th: 'เขาหยิบแอปเปิลเหี่ยวๆ ออกมาจากกระเป๋า แล้วคืนให้คุณ' }] }
  : a.id === 'roland' ? { echoes: [{ when: flag('rolandTorches'), en: 'Both of the torches you gave him lasted a whole day each. He tells you exactly how far that was.', th: 'คบเพลิงสองอันที่คุณให้อยู่ได้อันละวันเต็มๆ เขาบอกได้เลยว่ามันพาเขาไปไกลแค่ไหน' }] } : {}));

// ------------------------------------------------------------------ Personal quests
/** Close enough, and walking with the hero. */
export const questReady = (id: CompanionId): Check => s => s.party.some(c => c.id === id && (c.bond || 0) === 2 && c.relationship >= BOND_NEEDS[2] && !c.isDowned);

const ends = (who: CompanionId, ending: string, text: Text, effects: Consequence = {}) => beat(text, { xp: 180, ...effects, personalQuest: { who, ending } });

interface Quest {
  id: CompanionId; look: [StoryNode['background'], StoryNode['weather'], StoryNode['bgmMood']]; ask: Text; name: Text; text: Text; tries: StoryChoice[];
  endName: Text; endText: Text; ends: StoryChoice[];
}
const HUB = 'village_hub';
const QUESTS: Quest[] = [
  { id: 'aria', look: ['lich_crypt', 'darkness', 'tension'], ask: ['Go with Aria to the crypt under Black Hollow', 'ไปสุสานใต้แบล็คฮอลโลว์กับอาเรีย'],
    name: ['The Last Roll Call', 'การขานชื่อครั้งสุดท้าย'],
    text: ['They are standing in ranks. Sixty suits of armour, in the dark, still facing the way that the enemy came. In front of them the commander holds what is left of the Silver Standard.\n\nAria stops breathing for a moment. "They never got the order to stand down," she says. "Nobody was left to give it."',
      'พวกเขายืนเข้าแถวอยู่ เกราะหกสิบชุดในความมืด ยังคงหันหน้าไปทางที่ศัตรูบุกมา ด้านหน้าสุด ท่านนายพลถือสิ่งที่เหลืออยู่ของธงเงิน\n\nอาเรียหยุดหายใจไปชั่วขณะ "พวกเขาไม่เคยได้รับคำสั่งให้พัก" เธอพูด "ไม่เหลือใครอยู่สั่ง"'],
    tries: [
      fight('c_pq_aria_fight', ['Break through the front rank to the standard', 'ฝ่าแถวหน้าไปให้ถึงธง'], ['skeleton_warrior', 'skeleton_warrior', 'faceless_knight'], 'pq_aria_end'),
      roll('c_pq_aria_call', ['Call the roll. She knows all sixty names', 'ขานชื่อ เธอจำได้ครบทั้งหกสิบชื่อ'], 'cha', 14, 'pq_aria_end', 'pq_aria_end', {
        success: beat(['Sixty times Aria reads a name, and sixty times a gauntlet strikes a breastplate. The rank opens to let her through.', 'อาเรียขานชื่อหกสิบครั้ง และหกสิบครั้งที่ถุงมือเกราะกระทบอก แถวเปิดทางให้เธอเดินผ่าน'], { xp: 80 }),
        failure: beat(['Her voice breaks at the nineteenth name. The front rank lowers its spears, and you go through them the hard way.', 'เสียงเธอขาดที่ชื่อที่สิบเก้า แถวหน้าลดหอกลง และคุณต้องฝ่าเข้าไปด้วยวิธีที่ยากกว่า'], { hp: -14 }) }) ],
    endName: ['Stand Down', 'เลิกแถว'],
    endText: ['The commander holds out the standard. It weighs almost nothing. All sixty of them are waiting.\n\n"I could take it home," Aria says. "Raise the Vanguard again. Or I could give it back to them, and go home myself." She looks at you. She is truly asking.',
      'ท่านนายพลยื่นธงมาให้ มันแทบไม่มีน้ำหนัก ทั้งหกสิบคนกำลังรอ\n\n"ข้าจะเอามันกลับบ้านก็ได้" อาเรียพูด "ตั้งกองแวนการ์ดขึ้นมาใหม่ หรือจะคืนให้พวกเขา แล้วข้ากลับบ้านเองก็ได้" เธอมองคุณ เธอถามจริงๆ'],
    ends: [
      go('c_pq_aria_home', ['"Take it home. There should be sixty-one."', '"เอามันกลับบ้าน ควรจะมีคนที่หกสิบเอ็ด"'], HUB, ends('aria', 'home', ['She ties the standard to her shield. Behind you, in the dark, sixty voices give one cheer, and then it is quiet.', 'เธอผูกธงไว้กับโล่ ข้างหลังคุณในความมืด เสียงหกสิบเสียงโห่ร้องพร้อมกันหนึ่งครั้ง แล้วทุกอย่างก็เงียบลง'], { rep: { guild: 10 } })),
      go('c_pq_aria_rest', ['"Give it back. You are allowed to be off duty."', '"คืนให้พวกเขา เจ้ามีสิทธิ์เลิกเวรได้แล้ว"'], HUB, ends('aria', 'rest', ['"Vanguard," says Aria, in a voice that fills the crypt. "Dismissed." The armour falls with a sound like rain. She walks out into the sun and does not know what to do with her hands.', '"แวนการ์ด" อาเรียพูดด้วยเสียงที่ก้องทั้งสุสาน "เลิกแถว" เกราะทั้งหมดร่วงลงเสียงเหมือนฝนตก เธอเดินออกไปกลางแดด และไม่รู้ว่าจะเอามือไปไว้ไหน'], { fullRest: true })) ] },

  { id: 'kael', look: ['starwell', 'aether_sparks', 'mystery'], ask: ['Go with Kael to the sunken library', 'ไปห้องสมุดใต้พิภพกับเคล'],
    name: ['Overdue', 'หนังสือเกินกำหนดคืน'],
    text: ['The library sank forty years ago, and the shelves are still in order. At the desk sits a translucent woman with a stamp. "Swiftwind," she says without looking up. "You are thirty-one years late."\n\n"My old teacher," Kael whispers. He has gone grey. "She signed my expulsion. I never knew that she had died."',
      'ห้องสมุดจมลงใต้ดินเมื่อสี่สิบปีก่อน แต่ชั้นหนังสือยังเรียงเป็นระเบียบ ที่โต๊ะมีหญิงร่างโปร่งแสงนั่งถือตราประทับ "สวิฟต์วินด์" เธอพูดโดยไม่เงยหน้า "เธอคืนหนังสือช้าไปสามสิบเอ็ดปี"\n\n"อาจารย์เก่าของข้า" เคลกระซิบ หน้าซีดเผือด "นางเป็นคนเซ็นคำสั่งไล่ข้าออก ข้าไม่เคยรู้ว่านางตายแล้ว"'],
    tries: [
      roll('c_pq_kael_argue', ['Help him defend his thesis, thirty-one years late', 'ช่วยเขาสอบป้องกันวิทยานิพนธ์ ช้าไปสามสิบเอ็ดปี'], 'int', 14, 'pq_kael_end', 'pq_kael_end', {
        success: beat(['She asks nine questions. He answers eight. "Nobody has ever answered the ninth," she says. "That is why I ask it." She stamps the page.', 'เธอถามเก้าข้อ เขาตอบได้แปด "ไม่เคยมีใครตอบข้อที่เก้าได้" เธอบอก "ข้าถึงได้ถาม" เธอประทับตราลงบนหน้ากระดาษ'], { xp: 80 }),
        failure: beat(['He loses his place in the third answer and she stamps the floor instead. The floor is not a floor for a little while.', 'เขาหลงประเด็นในคำตอบที่สาม เธอจึงประทับตราลงบนพื้นแทน และพื้นก็ไม่ใช่พื้นไปพักหนึ่ง'], { hp: -10, mp: -4 }) }),
      fight('c_pq_kael_cult', ['Somebody else is in the stacks. Stop the cultists tearing out pages', 'มีคนอื่นอยู่หลังชั้นหนังสือ หยุดพวกลัทธิที่กำลังฉีกหน้ากระดาษ'], ['cultist_infiltrator', 'cultist_infiltrator'], 'pq_kael_end') ],
    endName: ['The Starlight Page', 'หน้ากระดาษแสงดาว'],
    endText: ['There it is: his handwriting, thirty-one years younger, and the question that he asked a star. Under it, in handwriting that is nobody\'s, the star has answered.\n\nKael has his hand over the answer. "It would work," he says. "I would only need to finish the last line. I would very much like you to tell me what to do, so that I can disagree with you."',
      'มันอยู่ตรงนั้น ลายมือของเขาเมื่อสามสิบเอ็ดปีก่อน กับคำถามที่เขาถามดวงดาว ข้างใต้มีลายมือที่ไม่ใช่ของใคร ดวงดาวได้ตอบไว้แล้ว\n\nเคลเอามือปิดคำตอบไว้ "มันจะได้ผล" เขาพูด "ข้าแค่ต้องเขียนบรรทัดสุดท้ายให้จบ ข้าอยากให้ท่านบอกจริงๆ ว่าควรทำอย่างไร ข้าจะได้เถียง"'],
    ends: [
      go('c_pq_kael_burn', ['"Burn it. You are more than one page."', '"เผามันซะ ท่านเป็นมากกว่ากระดาษหน้าเดียว"'], HUB, ends('kael', 'burn', ['He argues for an hour. Then he holds the page to the candle himself. "That was a very good argument that I made," he says, watching it curl. "I am glad that I lost."', 'เขาเถียงอยู่หนึ่งชั่วโมง แล้วเอากระดาษจ่อเทียนด้วยมือตัวเอง "เหตุผลของข้าดีมากเลยนะ" เขาว่า พลางมองมันม้วนงอ "ดีใจที่ข้าแพ้"'], { corruption: -3 })),
      go('c_pq_kael_finish', ['"Finish it. We will be standing right here."', '"เขียนให้จบ พวกเราจะยืนอยู่ตรงนี้"'], HUB, ends('kael', 'finish', ['The last line writes itself. For a moment every word in the library is legible, all at once, and then Kael closes the book. His eyes are a slightly different colour. "Oh," he says. "It was asking ME."', 'บรรทัดสุดท้ายเขียนตัวมันเอง ชั่วขณะหนึ่งทุกคำในห้องสมุดอ่านออกพร้อมกัน แล้วเคลก็ปิดหนังสือ ดวงตาเขาเปลี่ยนสีไปนิดหนึ่ง "อ้อ" เขาพูด "มันต่างหากที่ถามข้า"'], { corruption: 3 })) ] },

  { id: 'mira', look: ['guild_hall', 'darkness', 'mystery'], ask: ['Break into the Baron\'s counting room with Mira', 'แอบเข้าห้องนับเงินของบารอนกับมิร่า'],
    name: ['The Baron\'s Counting Room', 'ห้องนับเงินของบารอน'],
    text: ['"Six months I was under this floor," Mira whispers. "I know every board." She steps on four of them without a sound, and then stops.\n\nThe vault door is in front of you. So is a man with his back to you, humming, counting. He has not turned round yet.',
      '"ฉันอยู่ใต้พื้นนี้หกเดือน" มิร่ากระซิบ "รู้จักไม้กระดานทุกแผ่น" เธอก้าวเหยียบสี่แผ่นโดยไม่มีเสียง แล้วหยุดกึก\n\nประตูห้องนิรภัยอยู่ตรงหน้า และมีชายคนหนึ่งยืนหันหลังให้ ฮัมเพลงพลางนับเงิน เขายังไม่ได้หันมา'],
    tries: [
      roll('c_pq_mira_sneak', ['Go past him, one board at a time', 'ย่องผ่านเขาไปทีละแผ่น'], 'dex', 14, 'pq_mira_end', 'pq_mira_end', {
        success: beat(['He hums the whole of "The Miller\'s Third Wife". You cross the room on the chorus.', 'เขาฮัมเพลง "เมียคนที่สามของคนโม่แป้ง" จนจบ คุณข้ามห้องได้ตอนท่อนฮุก'], { xp: 80 }),
        failure: beat(['The ninth board has been replaced. He turns round, and there is a dart in your arm before he has finished being surprised. Mira hits him with a ledger.', 'แผ่นที่เก้าถูกเปลี่ยนใหม่ เขาหันมา และมีลูกดอกปักแขนคุณก่อนที่เขาจะตกใจเสร็จ มิร่าฟาดเขาด้วยสมุดบัญชี'], { hp: -10 }) }),
      fight('c_pq_mira_fight', ['Let Mira say hello to the man she remembers', 'ให้มิร่าทักทายคนที่เธอจำได้ดี'], ['shadow_assassin', 'bandit_scout'], 'pq_mira_end'),
      go('c_pq_mira_favor', ['Walk in through the front door: the Baron owes you', 'เดินเข้าทางประตูหน้า บารอนติดหนี้คุณอยู่'], 'pq_mira_end', beat(['"Take what is hers," says a voice from behind a curtain. "Count the rest, if you like. I shall know."', '"เอาของของนางไป" เสียงหนึ่งดังจากหลังม่าน "ที่เหลือจะนับก็เชิญ ข้ารู้อยู่แล้ว"'], { rep: { outlaws: -5 } }), { requiredCondition: s => (s.reputation.outlaws || 0) >= 25 }) ],
    endName: ['The Smallest Thing in the Vault', 'ของชิ้นเล็กที่สุดในห้องนิรภัย'],
    endText: ['It is on the lowest shelf, with a price tag on it: a tin pendant worth perhaps four coppers. Mira holds it against her mouth for a second.\n\nThen she looks up at the rest of the shelves. All of them. "Boss," she says, very quietly. "Nineteen kids. Do you know what nineteen kids EAT?"',
      'มันอยู่บนชั้นล่างสุด มีป้ายราคาติดอยู่ จี้ดีบุกที่ราคาคงไม่เกินสี่เหรียญทองแดง มิร่าแนบมันกับริมฝีปากแวบหนึ่ง\n\nแล้วเธอก็เงยมองชั้นอื่นๆ ทุกชั้น "หัวหน้า" เธอพูดเบามาก "เด็กสิบเก้าคน รู้ไหมว่าเด็กสิบเก้าคนกินเยอะแค่ไหน"'],
    ends: [
      go('c_pq_mira_pendant', ['"You have what is yours. Let us go, before he counts."', '"เจ้าได้ของของเจ้าแล้ว ไปกันเถอะ ก่อนเขาจะนับ"'], HUB, ends('mira', 'pendant', ['She leaves four coppers where it was. "I PAID for it," she tells everyone for a week. "I have never paid for anything in my life!"', 'เธอวางเหรียญทองแดงสี่เหรียญไว้แทนที่มัน "ฉันจ่ายเงินซื้อมา" เธอบอกทุกคนอยู่ทั้งสัปดาห์ "ทั้งชีวิตไม่เคยจ่ายค่าอะไรเลยนะ!"'], { rep: { outlaws: 4 } })),
      go('c_pq_mira_vault', ['"All of it. I will hold the sack."', '"เอาให้หมด ข้าถือกระสอบให้"'], HUB, ends('mira', 'vault', ['It takes three trips and one very surprised donkey. In the south, nineteen children get shoes on the same day. Nobody there can read the thank-you note from the Baron, which is just as well.', 'ต้องขนสามรอบ กับลาที่ตกใจมากหนึ่งตัว ทางใต้ เด็กสิบเก้าคนได้รองเท้าใหม่ในวันเดียวกัน จดหมายจากบารอนไม่มีใครที่นั่นอ่านออก ซึ่งก็ดีแล้ว'], { gold: 120, rep: { outlaws: -20, village: 6 } })) ] },

  { id: 'tomas', look: ['forest_mist', 'mist', 'tension'], ask: ['Follow Tomas into Whispering Grove', 'ตามโทมัสเข้าไปในป่ากระซิบ'],
    name: ['The Eighth of the Cutting Party', 'คนที่แปดของคณะตัดไม้'],
    text: ['Seven saws are leaning against seven trees, just as they were left. Tomas does not look at them. He looks at the wolf.\n\nIt is as big as a cart. It has been waiting. "It killed all of them and then it looked at me," says Tomas. "And it went away. Everyone asks how I lived. I do not know. I have never known."',
      'เลื่อยเจ็ดอันพิงต้นไม้เจ็ดต้น เหมือนตอนที่ถูกทิ้งไว้ โทมัสไม่ได้มองมัน เขามองหมาป่า\n\nมันตัวใหญ่เท่าเกวียน และมันรออยู่ "มันฆ่าทุกคน แล้วมันก็มองข้า" โทมัสพูด "แล้วก็เดินจากไป ทุกคนถามว่าข้ารอดมาได้อย่างไร ข้าไม่รู้ ไม่เคยรู้เลย"'],
    tries: [
      fight('c_pq_tomas_fight', ['Notch your arrows together', 'พาดศรขึ้นสายไปพร้อมกัน'], ['bloodfang_alpha', 'shadow_wolf'], 'pq_tomas_end'),
      roll('c_pq_tomas_look', ['Tell him to lower the bow, and look at what the wolf is guarding', 'บอกให้เขาลดธนู แล้วดูว่าหมาป่ากำลังเฝ้าอะไร'], 'wis', 14, 'pq_tomas_end', 'pq_tomas_end', {
        success: beat(['Behind it is a den, and the trees around the den are the ones that were marked for cutting. All seven of them. Tomas\' tree had not been marked yet.', 'ข้างหลังมันคือรัง และต้นไม้รอบรังคือต้นที่ถูกทำเครื่องหมายไว้ให้ตัด ครบทั้งเจ็ดต้น ต้นของโทมัสยังไม่ได้ทำเครื่องหมาย'], { xp: 80 }),
        failure: beat(['The wolf reaches you before the thought does. Tomas puts an arrow in the ground between its paws, and it stops, and all three of you stand there breathing.', 'หมาป่าถึงตัวคุณก่อนที่ความคิดจะมาถึง โทมัสยิงศรปักพื้นตรงหว่างเท้ามัน มันหยุด แล้วทั้งสามก็ยืนหายใจกันอยู่ตรงนั้น'], { hp: -13 }) }) ],
    endName: ['The Last Arrow', 'ศรดอกสุดท้าย'],
    endText: ['The wolf is lying down now. It is old, and it is very tired. It looks at Tomas exactly as it did that day.\n\nHe has one arrow left on the string. "Tell me what my brother would want," he says. "You never met him. You might be the only one who can say."',
      'หมาป่านอนลงแล้ว มันแก่ และเหนื่อยมาก มันมองโทมัสเหมือนวันนั้นไม่มีผิด\n\nบนสายธนูเหลือศรดอกเดียว "บอกข้าทีว่าพี่ชายข้าอยากให้ทำอย่างไร" เขาพูด "ท่านไม่เคยเจอเขา บางทีท่านอาจเป็นคนเดียวที่ตอบได้"'],
    ends: [
      go('c_pq_tomas_spare', ['"He would want you to come home."', '"เขาคงอยากให้เจ้ากลับบ้าน"'], HUB, ends('tomas', 'spare', ['Tomas unstrings the bow. That night he whistles seven tunes, and after the last of them something in the forest answers, very low. He never whistles for them again. He does not need to.', 'โทมัสปลดสายธนู คืนนั้นเขาผิวเจ็ดเพลง และหลังเพลงสุดท้าย บางสิ่งในป่าตอบกลับมา เสียงต่ำมาก เขาไม่เคยผิวหาพวกนั้นอีก ไม่จำเป็นแล้ว'], { rep: { village: 4 } })),
      go('c_pq_tomas_slay', ['"He would want it finished."', '"เขาคงอยากให้มันจบ"'], HUB, ends('tomas', 'slay', ['It is a clean shot. He sits beside it until it is cold, because nobody did that for the others. Then he takes the seven saws home to seven doors.', 'เป็นการยิงที่สะอาด เขานั่งอยู่ข้างมันจนตัวมันเย็น เพราะไม่มีใครทำแบบนั้นให้คนอื่นๆ แล้วเขาก็เอาเลื่อยเจ็ดอันกลับไปคืนเจ็ดบ้าน'], { rep: { village: 12 }, items: { wolf_fang: 3 } })) ] },

  { id: 'boran', look: ['citadel_hall', 'darkness', 'mystery'], ask: ['Go down to the dwarven chapel with Boran', 'ลงไปวิหารคนแคระกับโบราน'],
    name: ['The Cold Hearth', 'เตาไฟที่เย็นลง'],
    text: ['The chapel hearth has burned for nine hundred years, and it is out. In front of it stands a dwarf made of cinders, with a pick in his hand, still digging at the floor.\n\n"Durin," says Boran. The thing stops. It turns its head with a noise like gravel. "Bor," it says. "I\'ve nearly got it. Hold the lamp higher."',
      'เตาไฟของวิหารลุกมาเก้าร้อยปี และตอนนี้มันดับแล้ว ตรงหน้าเตามีคนแคระที่ร่างเป็นเถ้าถ่านยืนถืออีเต้อ ยังคงขุดพื้นอยู่\n\n"ดูริน" โบรานพูด ร่างนั้นหยุด หันหัวมาเสียงเหมือนกรวดบด "พี่บอร์" มันตอบ "เกือบได้แล้ว ยกตะเกียงสูงอีกหน่อย"'],
    tries: [
      fight('c_pq_boran_fiend', ['Something is wearing him. Drive it out', 'มีบางอย่างสิงเขาอยู่ ขับไล่มันออกไป'], ['magma_fiend'], 'pq_boran_end'),
      roll('c_pq_boran_lamp', ['Hold the lamp higher', 'ยกตะเกียงให้สูงขึ้น'], 'con', 14, 'pq_boran_end', 'pq_boran_end', {
        success: beat(['You hold it for three hours. The brothers talk about the weather, and about their mother, and about nothing. The thing underneath gets bored and lets go.', 'คุณยกไว้สามชั่วโมง สองพี่น้องคุยกันเรื่องอากาศ เรื่องแม่ และเรื่องไม่เป็นเรื่อง สิ่งที่อยู่ข้างใต้เบื่อ แล้วก็ปล่อยมือ'], { xp: 80, time: 1 }),
        failure: beat(['Your arm gives way. In the dark, what comes at you is not Durin at all, and Boran\'s hammer has to answer it.', 'แขนคุณหมดแรง ในความมืด สิ่งที่พุ่งเข้ามาไม่ใช่ดูรินเลย และค้อนของโบรานต้องเป็นคนตอบ'], { hp: -14 }) }) ],
    endName: ['Nine Hundred Years', 'เก้าร้อยปี'],
    endText: ['The cinders are only cinders now, in the shape of a brother, and the hearth is waiting. There is enough of him left for one of two things.\n\n"I could light the fire with him," says Boran. "He\'d burn here for good, keep folk warm. Or I could put him in the hammer, and never put him down again." His beard is wet. "Say something, for pity\'s sake."',
      'ตอนนี้เถ้าถ่านก็เป็นแค่เถ้าถ่านในรูปร่างของน้องชาย และเตาไฟกำลังรออยู่ เขาเหลือพอสำหรับทำได้อย่างเดียวจากสองอย่าง\n\n"ข้าจะเอามันจุดเตาก็ได้" โบรานพูด "มันจะลุกอยู่ที่นี่ตลอดไป ให้คนได้ผิงไฟ หรือจะใส่มันไว้ในค้อน แล้วไม่วางมันลงอีกเลย" เคราเขาเปียก "พูดอะไรสักอย่างเถอะ ขอร้อง"'],
    ends: [
      go('c_pq_boran_forgive', ['"Light the fire. Let him keep people warm."', '"จุดไฟเถอะ ให้เขาได้ทำให้ผู้คนอบอุ่น"'], HUB, ends('boran', 'forgive', ['It catches at the first spark, as if it had been wanting to. The whole mountain hums. "HA!" says Boran, crying and laughing. "He always did show off."', 'มันติดตั้งแต่ประกายแรก เหมือนรออยู่แล้ว ทั้งภูเขาสั่นครางเบาๆ "ฮ่า!" โบรานร้องไห้ปนหัวเราะ "มันชอบอวดแบบนี้ตลอด"'], { rep: { village: 6 }, fullRest: true })),
      go('c_pq_boran_hammer', ['"Take him with you. He has been alone long enough."', '"พาเขาไปด้วย เขาอยู่คนเดียวมานานพอแล้ว"'], HUB, ends('boran', 'hammer', ['The hammer comes out of the ashes warm, and it stays warm. Boran talks to it when he thinks that nobody is listening. Now and then it is right about the weather.', 'ค้อนออกมาจากกองเถ้าด้วยความอุ่น และอุ่นอยู่แบบนั้น โบรานคุยกับมันเวลาคิดว่าไม่มีใครฟัง บางครั้งมันก็ทายอากาศถูก'], { items: { iron_scrap: 3 } })) ] },

  { id: 'lyra', look: ['snow_pass', 'clear', 'mystery'], ask: ['Climb to the frostbloom cave with Lyra', 'ปีนขึ้นถ้ำดอกน้ำแข็งกับไลรา'],
    name: ['Somewhere Snow Remembers', 'ที่ซึ่งหิมะยังจำได้'],
    text: ['"This is it," says Lyra. "This is where I was lost." The cave is blue inside, and the frostblooms grow in a ring, as if something very large had once lain curled around them.\n\nSomething very large still does. One silver eye opens.',
      '"ตรงนี้แหละ" ไลราพูด "ตรงนี้ที่ข้าเคยหลงทาง" ข้างในถ้ำเป็นสีฟ้า ดอกน้ำแข็งขึ้นเป็นวงกลม ราวกับเคยมีบางสิ่งตัวใหญ่มากนอนขดล้อมรอบมันไว้\n\nบางสิ่งตัวใหญ่มากยังนอนอยู่ตรงนั้น ดวงตาสีเงินข้างหนึ่งลืมขึ้น'],
    tries: [
      roll('c_pq_lyra_hat', ['Tell Lyra to take off her hat', 'บอกให้ไลราถอดหมวก'], 'wis', 13, 'pq_lyra_end', 'pq_lyra_end', {
        success: beat(['The dragon breathes in. It knows its own hair. It puts its enormous head down in the snow beside her, exactly as you would for a child of six.', 'มังกรสูดหายใจเข้า มันจำเส้นผมของตัวเองได้ มันวางหัวมหึมาลงบนหิมะข้างเธอ เหมือนที่ทำกับเด็กหกขวบ'], { xp: 80 }),
        failure: beat(['The wind takes the hat before she can. By the time you have caught it you are both half frozen, and the dragon is making a noise that might be laughter.', 'ลมพัดหมวกไปก่อนที่เธอจะทันถอด กว่าจะคว้ามันได้คุณสองคนก็แทบแข็งตาย และมังกรส่งเสียงที่อาจเป็นเสียงหัวเราะ'], { hp: -9 }) }),
      fight('c_pq_lyra_spiders', ['Spiders are climbing in after the flowers. Get between them', 'แมงมุมกำลังไต่เข้ามาหาดอกไม้ เข้าไปขวางไว้'], ['frost_spider', 'frost_spider'], 'pq_lyra_end') ],
    endName: ['One Flower', 'ดอกไม้ดอกเดียว'],
    endText: ['There is enough frostbloom for one elixir. In a village beyond the pass, thirty people have been coughing up frost for a year. They think that Lyra ran away. She went to find this.\n\n"Or I drink it," she says lightly. "And winter does what I tell it, for ever. I could cure them all myself, eventually. Probably." She is not looking at you.',
      'ดอกน้ำแข็งพอทำน้ำยาได้ขวดเดียว ในหมู่บ้านหลังช่องเขา คนสามสิบคนไอเป็นน้ำแข็งมาหนึ่งปีแล้ว พวกเขาคิดว่าไลราหนีไป ความจริงเธอออกมาตามหาสิ่งนี้\n\n"หรือข้าจะดื่มเองก็ได้" เธอพูดเหมือนไม่ใส่ใจ "แล้วฤดูหนาวก็จะเชื่อฟังข้าตลอดไป สักวันข้าก็รักษาพวกเขาทุกคนได้เอง คงจะนะ" เธอไม่ได้มองหน้าคุณ'],
    ends: [
      go('c_pq_lyra_share', ['"Take it to them. I will come with you."', '"เอาไปให้พวกเขา ข้าจะไปด้วย"'], HUB, ends('lyra', 'share', ['Thirty spoonfuls. An old woman holds Lyra\'s face in both hands and says that she has got thin. Lyra is rude to nobody for the rest of the day.', 'สามสิบช้อน หญิงชราคนหนึ่งประคองหน้าไลราด้วยสองมือ แล้วบอกว่าเธอผอมลง ตลอดทั้งวันไลราไม่ได้หยาบคายกับใครเลย'], { rep: { village: 10 }, time: 2 })),
      go('c_pq_lyra_keep', ['"Drink it. Nobody else could carry it."', '"ดื่มมันเถอะ ไม่มีใครอื่นแบกรับมันได้"'], HUB, ends('lyra', 'keep', ['Snow falls upwards. When it stops, Lyra opens her hand and there is a very small blizzard in it, asleep. She sends it over the pass that night to sit with thirty people and take the cold away, one by one. It takes her all winter.', 'หิมะตกขึ้นฟ้า เมื่อมันหยุด ไลราแบมือออก มีพายุหิมะลูกจิ๋วหลับอยู่ในนั้น คืนนั้นเธอส่งมันข้ามช่องเขาไปอยู่กับคนสามสิบคน ดูดความหนาวออกมาทีละคน ใช้เวลาทั้งฤดูหนาว'], { items: { frost_flask: 2 } })) ] },

  { id: 'eldor', look: ['starwell', 'aether_sparks', 'mystery'], ask: ['Go with Eldor to the terrace where time leaks', 'ไประเบียงที่เวลารั่วไหลกับเอลดอร์'],
    name: ['The Terrace of Late Afternoons', 'ระเบียงแห่งบ่ายแก่ๆ'],
    text: ['It is always about four o\'clock here. Quartz grows out of the flagstones, and inside every crystal somebody very small is walking about: Eldor, over and over again, at every age, looking for something.\n\n"Do mind your step," says the Eldor beside you. "I get terribly cross when I am trodden on."',
      'ที่นี่เป็นเวลาราวสี่โมงเย็นเสมอ ผลึกควอตซ์งอกขึ้นจากแผ่นหิน และในผลึกทุกก้อนมีคนตัวจิ๋วเดินไปมา เอลดอร์ ซ้ำแล้วซ้ำเล่า ในทุกช่วงวัย กำลังตามหาอะไรบางอย่าง\n\n"ระวังก้าวด้วยนะ" เอลดอร์ที่อยู่ข้างคุณบอก "ข้าโมโหมากเวลาถูกเหยียบ"'],
    tries: [
      roll('c_pq_eldor_find', ['Find the one crystal where he is standing still', 'หาผลึกก้อนเดียวที่เขายืนนิ่ง'], 'int', 14, 'pq_eldor_end', 'pq_eldor_end', {
        success: beat(['It is a small one, near the edge. In it a young man sits beside a bed, holding somebody\'s hand, and he does not get up.', 'เป็นก้อนเล็กๆ ใกล้ขอบระเบียง ข้างในมีชายหนุ่มนั่งอยู่ข้างเตียง กุมมือใครบางคนไว้ และเขาไม่ลุกไปไหน'], { xp: 80 }),
        failure: beat(['You pick the wrong one, and you are nine years old for a very confusing quarter of an hour.', 'คุณเลือกผิดก้อน แล้วคุณก็กลายเป็นเด็กเก้าขวบอยู่สิบห้านาทีที่สับสนมาก'], { hp: -6, mp: -6 }) }),
      fight('c_pq_eldor_golem', ['The terrace has a caretaker, and he has seen you', 'ระเบียงนี้มีผู้ดูแล และเขาเห็นคุณแล้ว'], ['stone_golem'], 'pq_eldor_end') ],
    endName: ['What the Hourglass Was For', 'นาฬิกาทรายมีไว้เพื่ออะไร'],
    endText: ['"Her name was Imre," says Eldor. "It was a Tuesday. I have gone back for that Tuesday four hundred times, and I have never once been able to change it." He holds out the cracked hourglass and a handful of bright new sand.\n\n"I can mend it. Or I can let it run out, for once, and find out what happens on Wednesday."',
      '"นางชื่ออิมเร" เอลดอร์พูด "วันนั้นเป็นวันอังคาร ข้าย้อนกลับไปหาวันอังคารนั้นสี่ร้อยครั้ง และไม่เคยเปลี่ยนมันได้เลยสักครั้ง" เขายื่นนาฬิกาทรายที่ร้าว กับทรายใหม่สว่างใสหนึ่งกำมือ\n\n"ข้าซ่อมมันได้ หรือจะปล่อยให้มันไหลจนหมดสักครั้ง แล้วดูว่าวันพุธจะเป็นอย่างไร"'],
    ends: [
      go('c_pq_eldor_mend', ['"Mend it. Someone may need another chance."', '"ซ่อมมันเถอะ อาจมีใครต้องการโอกาสอีกครั้ง"'], HUB, ends('eldor', 'mend', ['The crack closes. He turns it over once, for practice, and you have the conversation again. It is slightly better the second time.', 'รอยร้าวปิดสนิท เขาลองพลิกมันหนึ่งครั้ง แล้วคุณก็คุยเรื่องเดิมกันใหม่ ครั้งที่สองดีขึ้นนิดหน่อย'], { skillPoints: 1 })),
      go('c_pq_eldor_let', ['"Let us go and see Wednesday."', '"ไปดูวันพุธกันเถอะ"'], HUB, ends('eldor', 'let', ['The last grain falls. Nothing ends. A bird sings that he has never heard before. "Well!" says Eldor, and he has to sit down. "Well! Is it like this EVERY week?"', 'ทรายเม็ดสุดท้ายร่วงลง ไม่มีอะไรจบลง มีนกร้องเสียงที่เขาไม่เคยได้ยินมาก่อน "แหม!" เอลดอร์ว่า แล้วต้องนั่งลง "แหม! มันเป็นแบบนี้ทุกสัปดาห์เลยรึ"'], { time: 4, fullRest: true })) ] },

  { id: 'grok', look: ['snow_pass', 'clear', 'tension'], ask: ['Climb to the Ancestor Crag with Grok', 'ปีนผาบรรพชนกับกร็อก'],
    name: ['The Ancestor Boar', 'หมูป่าบรรพชน'],
    text: ['"Every orc come here one time," says Grok. "Fight Great Boar. Win, get name. Grok never come, because Grok only half." He looks at the cave, and he makes himself look at it. "Which half go in?"\n\nInside, something snorts, and small stones roll down the mountain.',
      '"ออร์คทุกตัวต้องมาที่นี่หนึ่งครั้ง" กร็อกพูด "สู้กับหมูป่าใหญ่ ชนะแล้วได้ชื่อ กร็อกไม่เคยมา เพราะกร็อกเป็นแค่ครึ่งเดียว" เขามองถ้ำ และบังคับตัวเองให้มอง "ครึ่งไหนต้องเข้าไป"\n\nข้างใน มีบางอย่างพ่นลมหายใจ แล้วก้อนหินเล็กๆ ก็กลิ้งลงจากภูเขา'],
    tries: [
      fight('c_pq_grok_fight', ['"Both halves. And us."', '"ทั้งสองครึ่ง แล้วก็พวกเราด้วย"'], ['cave_troll', 'bloodfang_alpha'], 'pq_grok_end'),
      roll('c_pq_grok_cheer', ['Let him go in alone, and shout for him until your voice gives out', 'ให้เขาเข้าไปคนเดียว แล้วตะโกนเชียร์จนเสียงแหบ'], 'cha', 13, 'pq_grok_end', 'pq_grok_end', {
        success: beat(['You shout his name until the mountain shouts it too. He says afterwards that from inside it sounded like a very large family.', 'คุณตะโกนชื่อเขาจนภูเขาตะโกนตาม เขาบอกทีหลังว่าได้ยินจากข้างใน เหมือนครอบครัวที่ใหญ่มาก'], { xp: 80 }),
        failure: beat(['Your voice goes after ten minutes. After eleven you run in anyway, and get in the way, and he is delighted.', 'เสียงคุณหมดหลังผ่านไปสิบนาที นาทีที่สิบเอ็ดคุณก็วิ่งเข้าไปอยู่ดี ไปขวางทางเขา และเขาดีใจมาก'], { hp: -12 }) }) ],
    endName: ['A Very Small Snort', 'เสียงฟึดฟัดเล็กๆ'],
    endText: ['The Great Boar is beaten, and it knows it. It lowers its head and offers the tusk, as it has to a hundred orcs. Behind it, something the size of a loaf of bread is hiding very badly.\n\n"Orc take tusk," says Grok. "Then boar die. Is how it go." The loaf of bread squeaks. Grok looks at you in despair.',
      'หมูป่าใหญ่แพ้แล้ว และมันรู้ตัว มันก้มหัวลงยื่นเขี้ยวให้ เหมือนที่เคยทำกับออร์คมาร้อยตัว ข้างหลังมัน มีอะไรขนาดเท่าขนมปังหนึ่งก้อนแอบอยู่ แอบได้แย่มาก\n\n"ออร์คเอาเขี้ยว" กร็อกพูด "แล้วหมูป่าก็ตาย มันเป็นแบบนั้น" ขนมปังส่งเสียงอี๊ด กร็อกมองคุณอย่างสิ้นหวัง'],
    ends: [
      go('c_pq_grok_cub', ['"Then you can be the first who does not."', '"งั้นเจ้าก็เป็นคนแรกที่ไม่ทำ"'], HUB, ends('grok', 'cub', ['Grok scratches the Great Boar behind the ear. He comes down the mountain with a piglet asleep in his helmet. "Boar give name anyway," he says. "Name is GROK. Same name. Better now."', 'กร็อกเกาหลังหูให้หมูป่าใหญ่ แล้วเดินลงเขาพร้อมลูกหมูหลับอยู่ในหมวกเกราะ "หมูป่าให้ชื่ออยู่ดี" เขาบอก "ชื่อ กร็อก ชื่อเดิม แต่ดีกว่าเดิม"'], { rep: { village: 5 } })),
      go('c_pq_grok_tusk', ['"Take it. You earned the name."', '"รับไว้ เจ้าคู่ควรกับชื่อนั้น"'], HUB, ends('grok', 'tusk', ['He does it quickly, and says something in Orcish that he will not translate. The loaf of bread goes to live with the sheep in Eldermoor. Grok visits it every week, wearing the tusk, and apologises.', 'เขาทำอย่างรวดเร็ว และพูดภาษาออร์คประโยคหนึ่งที่เขาไม่ยอมแปล ขนมปังก้อนนั้นไปอยู่กับฝูงแกะที่เอลเดอร์มัวร์ กร็อกไปเยี่ยมทุกสัปดาห์โดยสวมเขี้ยวไว้ แล้วขอโทษมัน'], { items: { wolf_fang: 2 }, rep: { guild: 6 } })) ] },

  { id: 'roland', look: ['toxic_cavern', 'darkness', 'mystery'], ask: ['Go down the drowned tunnels with Roland', 'ลงอุโมงค์น้ำท่วมกับโรแลนด์'],
    name: ['Three Beacons', 'ประภาคารสามดวง'],
    text: ['"There are three beacons down here," says Roland. "They used to light the whole river, underground, so that people could go home that way. My mother kept the third one." He swallows. "One night it went out. She went to see why."\n\nThe water is black, and it is perfectly still. The first two beacons take a flame easily. The third is a long way in.',
      '"ข้างล่างนี้มีประภาคารสามดวงครับ" โรแลนด์เล่า "เคยส่องทั้งสายน้ำใต้ดิน ให้คนเดินทางกลับบ้านทางนี้ได้ แม่ผมเฝ้าดวงที่สาม" เขากลืนน้ำลาย "คืนหนึ่งมันดับ แม่ออกไปดูว่าทำไม"\n\nน้ำดำสนิทและนิ่งราวกระจก สองดวงแรกจุดติดง่ายดาย ดวงที่สามอยู่ลึกเข้าไปอีกไกล'],
    tries: [
      roll('c_pq_roland_swim', ['Swim ahead with the rope, and trust his light', 'ว่ายนำไปพร้อมเชือก แล้วเชื่อใจแสงของเขา'], 'str', 13, 'pq_roland_end', 'pq_roland_end', {
        success: beat(['Whenever you come up for air, the light is exactly where he said it would be.', 'ทุกครั้งที่คุณโผล่ขึ้นมาหายใจ แสงอยู่ตรงที่เขาบอกไว้พอดี'], { xp: 80 }),
        failure: beat(['The current takes you round a corner where there is no light at all. Then there is: he has jumped in, torch held over his head, unable to swim a stroke.', 'กระแสน้ำพัดคุณเลี้ยวไปตรงที่ไม่มีแสงเลย แล้วก็มีแสง เขากระโดดลงมา ชูคบเพลิงเหนือหัว ทั้งที่ว่ายน้ำไม่เป็น'], { hp: -10 }) }),
      fight('c_pq_roland_spider', ['Something eats light down here. Go and find it', 'ข้างล่างนี้มีบางอย่างกินแสง ไปหามันให้เจอ'], ['crystal_spider', 'cavern_slime'], 'pq_roland_end') ],
    endName: ['The Third Beacon', 'ประภาคารดวงที่สาม'],
    endText: ['There is a chair beside the third beacon, and somebody sat in it until the end. She had burned the table, and the shelves, and the door. In her lap is a map, nearly finished.\n\n"She did not leave it," says Roland. "She was keeping it lit." He has the map in one hand and the torch in the other. He has oil for one more flame. "If I light this, I cannot carry it. If I carry it, then this stays dark."',
      'ข้างประภาคารดวงที่สามมีเก้าอี้ และมีคนนั่งอยู่จนวาระสุดท้าย เธอเผาโต๊ะ ชั้นวางของ และประตูไปแล้ว บนตักมีแผนที่ที่เกือบเสร็จ\n\n"แม่ไม่ได้ทิ้งมันไป" โรแลนด์พูด "แม่คอยจุดมันไว้" มือหนึ่งเขาถือแผนที่ อีกมือถือคบเพลิง น้ำมันเหลือสำหรับไฟอีกดวงเดียว "ถ้าผมจุดดวงนี้ ผมก็เอามันไปด้วยไม่ได้ ถ้าผมเอาไปด้วย ตรงนี้ก็จะมืดต่อไป"'],
    ends: [
      go('c_pq_roland_map', ['"Carry it. Finish her map."', '"เอาไปด้วย แล้ววาดแผนที่ของแม่ให้เสร็จ"'], HUB, ends('roland', 'map', ['He draws the last line on the way out, and signs it with two names. Every road you take afterwards is on it, somehow, even the ones that are not underground.', 'เขาวาดเส้นสุดท้ายระหว่างทางออก แล้วเซ็นชื่อสองชื่อ หลังจากนั้นทุกเส้นทางที่คุณเดินก็อยู่ในแผนที่นั้น ไม่รู้ทำไม แม้แต่ทางที่ไม่ได้อยู่ใต้ดิน'], { items: { torch: 2 } })),
      go('c_pq_roland_beacon', ['"Light it. Somebody may be trying to get home."', '"จุดมันเถอะ อาจมีใครกำลังหาทางกลับบ้าน"'], HUB, ends('roland', 'beacon', ['You walk back in the dark, holding on to each other, laughing. Behind you the whole river is gold. In the morning the first boat in eleven years comes out of the hill, and the people in it are astonished.', 'คุณเดินกลับในความมืด เกาะกันไว้แล้วหัวเราะ ข้างหลังสายน้ำทั้งสายเป็นสีทอง ตอนเช้า เรือลำแรกในรอบสิบเอ็ดปีลอยออกมาจากภูเขา คนบนเรือตกตะลึง'], { rep: { village: 10 } })) ] }
];

export const QUEST_SCENES: StoryNode[] = QUESTS.flatMap(q => [
  scene(`pq_${q.id}`, 2, q.name, q.id, q.look, q.text, q.tries),
  scene(`pq_${q.id}_end`, 2, q.endName, q.id, q.look, q.endText, q.ends)
]);

// ------------------------------------------------------------------ The long table at the inn: the way to all of the above

export const MUSTER_CHOICES: StoryChoice[] = [
  ...QUESTS.map(q => go(`c_ask_pq_${q.id}`, [`[${NAMES[q.id][0]}'s story] ${q.ask[0]}`, `[เรื่องของ${NAMES[q.id][1]}] ${q.ask[1]}`], `pq_${q.id}`, undefined, { requiredCondition: questReady(q.id) })),
  ...LEADS.map(l => go(`c_lead_${l.id}`, [`${l.icon} ${l.where[0]}: ${l.heard[0]}`, `${l.icon} ${l.where[1]}: ${l.heard[1]}`], `meet_${l.id}`, undefined, { requiredCondition: isLead(l.id) })),
  ...AGAIN.map(a => go(`c_find_${a.id}`, [`Look for ${NAMES[a.id][0]} again`, `ออกไปตามหา${NAMES[a.id][1]}อีกครั้ง`], `again_${a.id}`, undefined, { requiredCondition: a.when })),
  go('c_muster_leave', ['Head back to the village square', 'กลับออกไปที่ลานหมู่บ้าน'], HUB)
];

/** Everybody has something to say when nobody new is around. */
export const MUSTER_ECHOES: StoryNode['echoes'] = [
  { when: s => LEADS.some(l => isLead(l.id)(s)), en: 'Tonight there is talk of a stranger.', th: 'คืนนี้มีคนพูดถึงคนแปลกหน้า' },
  { when: s => !LEADS.some(l => isLead(l.id)(s)) && COMPANION_IDS.some(id => notRecruited(id)(s)), en: 'Nobody has heard of anyone new. Give it a day or two.', th: 'ยังไม่มีใครได้ยินข่าวคนหน้าใหม่ ลองรออีกสักวันสองวัน' },
  { when: s => COMPANION_IDS.some(id => questReady(id)(s)), en: 'One of your own has been waiting for you to sit down. They have something to ask.', th: 'คนของคุณคนหนึ่งรอให้คุณนั่งลงอยู่ เขามีเรื่องอยากขอ' }
];

export type { GameSaveData };
