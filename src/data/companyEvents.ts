/** Trouble inside the company: quarrels between two of its people, and the day somebody has had enough. Same shape as any world event. */

import { StoryChoice } from '../types/game';
import type { WorldEventDef } from './worldEvents';
import { Check, all, beat, go, needs, roll, withParty } from './storyKit';
import { COMPANION_IDS, CompanionId, PAIRS, nameOf } from './companyPowers';

type Text = [en: string, th: string];

const act = (id: string, text: Text, result: ReturnType<typeof beat>, extra: Partial<StoryChoice> = {}): StoryChoice => ({ ...go(id, text, '', result, extra), nextNodeId: undefined });
const gold = (n: number) => needs(s => s.player.gold >= n, `Needs ${n} gold`, `ต้องมีเงิน ${n}G`);

interface Row { a: CompanionId; b: CompanionId; name: Text; start: Text; worse: Text; sideA: [Text, Text]; sideB: [Text, Text]; peace: [Text, Text, Text]; end: Text }
const ROWS: Row[] = [
  { a: 'aria', b: 'mira', name: ['The missing silver', 'เครื่องเงินที่หายไป'],
    start: ['A farmer who gave you a bed says that his spoons are gone. Aria is looking at Mira. Mira is looking at the ceiling.', 'ชาวไร่ที่ให้คุณนอนพักบอกว่าช้อนเงินหายไป อาเรียมองมิร่า ส่วนมิร่ามองเพดาน'],
    worse: ['They are not speaking. They are not speaking very loudly.', 'พวกเธอไม่คุยกัน และไม่คุยกันเสียงดังมาก'],
    sideA: [['"Mira, give the spoons back."', '"มิร่า คืนช้อนเขาไป"'], ['She does. There are more spoons than there were. She does not joke for two days.', 'เธอคืนให้ มีช้อนมากกว่าที่หายไปเสียอีก แล้วเธอก็ไม่เล่นมุกไปสองวัน']],
    sideB: [['"Aria, you did not even ask her."', '"อาเรีย เจ้าไม่ได้ถามนางเลยด้วยซ้ำ"'], ['Aria goes red. The spoons turn up in the farmer\'s own boot. She apologises like somebody pulling out an arrow.', 'อาเรียหน้าแดง ช้อนไปโผล่ในรองเท้าบูตของชาวไร่เอง เธอขอโทษเหมือนคนกำลังถอนลูกศรออกจากตัว']],
    peace: [['Send the two of them to find out together', 'ให้สองคนไปสืบด้วยกัน'], ['It was the farmer\'s goose. They come back at midnight, filthy, finishing each other\'s sentences.', 'ตัวการคือห่านของชาวไร่ พวกเธอกลับมาเที่ยงคืน มอมแมม และพูดต่อประโยคกันได้'], ['They come back separately. The goose is never mentioned.', 'พวกเธอกลับมาคนละเวลา และไม่มีใครพูดถึงห่าน']],
    end: ['It was never settled. Both of them noticed that you said nothing.', 'เรื่องไม่เคยจบ และทั้งคู่สังเกตเห็นว่าคุณไม่พูดอะไรเลย'] },
  { a: 'kael', b: 'grok', name: ['The book in the stew', 'หนังสือในหม้อสตูว์'],
    start: ['Grok used a book to prop up the pot. The pot fell in the book, or the other way round. Kael has gone completely white.', 'กร็อกเอาหนังสือรองหม้อ แล้วหม้อก็ตกใส่หนังสือ หรือกลับกัน เคลหน้าซีดขาวไปทั้งหน้า'],
    worse: ['Kael is drying the pages one at a time. Grok watches from behind a tree that is much thinner than he is.', 'เคลกำลังตากหนังสือทีละหน้า กร็อกแอบดูจากหลังต้นไม้ที่เล็กกว่าตัวเขามาก'],
    sideA: [['"Grok, that book was three hundred years old."', '"กร็อก หนังสือเล่มนั้นอายุสามร้อยปีนะ"'], ['"Grok sorry to book," he says to the book. He does not cook for a while, and everyone is hungrier for it.', '"กร็อกขอโทษหนังสือ" เขาพูดกับหนังสือ แล้วก็ไม่ทำอาหารไปพักใหญ่ ทุกคนหิวกันหมด']],
    sideB: [['"Kael, he was making YOUR dinner."', '"เคล เขากำลังทำมื้อเย็นให้ท่านอยู่นะ"'], ['Kael opens his mouth, and shuts it, and eats the stew. It tastes of footnotes.', 'เคลอ้าปาก หุบปาก แล้วกินสตูว์ มันมีรสชาติของเชิงอรรถ']],
    peace: [['Ask Kael to read the wet pages aloud', 'ขอให้เคลอ่านหน้าที่เปียกให้ฟัง'], ['It is a story about a giant. Grok asks what every word looks like. By the third evening he can write his name.', 'มันเป็นเรื่องของยักษ์ กร็อกถามว่าแต่ละคำหน้าตาเป็นอย่างไร คืนที่สามเขาเขียนชื่อตัวเองได้'], ['It is a treatise on drains. Nobody is comforted.', 'มันเป็นตำราเรื่องท่อระบายน้ำ ไม่มีใครรู้สึกดีขึ้น']],
    end: ['Kael buys a lock for his satchel. Grok sees him do it.', 'เคลซื้อแม่กุญแจมาล็อกย่าม และกร็อกเห็นตอนเขาซื้อ'] },
  { a: 'boran', b: 'lyra', name: ['Grace before supper', 'บทสวดก่อนมื้อเย็น'],
    start: ['Boran said a blessing over supper. Lyra said a hex over it, "for balance". Nobody will eat the supper.', 'โบรานสวดให้พรมื้อเย็น ไลราร่ายคำสาปใส่ "เพื่อความสมดุล" ตอนนี้ไม่มีใครกล้ากินมื้อเย็น'],
    worse: ['The supper has begun to glow. They blame each other for the colour.', 'มื้อเย็นเริ่มเรืองแสง พวกเขาโทษกันเรื่องสีของมัน'],
    sideA: [['"Lyra, not in the food."', '"ไลรา ไม่เอาในอาหาร"'], ['"Fine," she says, and hexes only his spoon. It is a smaller war.', '"ก็ได้" เธอตอบ แล้วสาปแค่ช้อนของเขา สงครามเลยเล็กลง']],
    sideB: [['"Boran, she was only teasing you."', '"โบราน นางแค่แหย่ท่านเล่น"'], ['"I KNOW she was," he growls. "That\'s how it starts." But he eats it. His beard is blue until Thursday.', '"ข้ารู้ว่านางแหย่" เขาคำราม "มันเริ่มแบบนี้ทั้งนั้น" แต่เขาก็กิน เคราเขาเป็นสีฟ้าไปถึงวันพฤหัส']],
    peace: [['Eat the whole pot yourself, looking at both of them', 'กินให้หมดหม้อคนเดียว พลางจ้องหน้าทั้งคู่'], ['You feel wonderful. You also float slightly. They sit up all night together, arguing about whose fault that is, and by morning they are friends.', 'คุณรู้สึกวิเศษมาก และลอยนิดหน่อย พวกเขานั่งเถียงกันทั้งคืนว่าเป็นความผิดใคร พอเช้าก็เป็นเพื่อนกันแล้ว'], ['You are extremely ill. They are both very sorry, separately.', 'คุณป่วยหนักมาก พวกเขาเสียใจทั้งคู่ แต่แยกกันเสียใจ']],
    end: ['They eat at separate fires now, and you have to choose where to sit.', 'ตอนนี้พวกเขากินข้าวคนละกองไฟ และคุณต้องเลือกว่าจะนั่งกองไหน'] },
  { a: 'roland', b: 'mira', name: ['Too much light', 'สว่างเกินไป'],
    start: ['Mira was behind the guard. Roland, who was worried about her, held up the torch. The guard turned round.', 'มิร่ากำลังย่องอยู่หลังยาม โรแลนด์เป็นห่วงเลยชูคบเพลิงให้ ยามจึงหันมา'],
    worse: ['Mira has hidden all eleven torches. Roland has not slept.', 'มิร่าซ่อนคบเพลิงทั้งสิบเอ็ดอัน โรแลนด์ไม่ได้นอนเลย'],
    sideA: [['"Mira, he was looking out for you."', '"มิร่า เขาเป็นห่วงเจ้านะ"'], ['"I KNOW," says Mira. "That\'s the problem! Nobody does that!" She gives back ten of them.', '"ฉันรู้!" มิร่าว่า "นั่นแหละปัญหา! ไม่เคยมีใครทำ!" เธอคืนให้สิบอัน']],
    sideB: [['"Roland, sometimes help means dark."', '"โรแลนด์ บางครั้งการช่วยคือความมืด"'], ['He writes it down. It takes him a long time to finish the sentence.', 'เขาจดไว้ และใช้เวลานานกว่าจะเขียนประโยคนั้นจบ']],
    peace: [['Have them invent a signal', 'ให้พวกเขาคิดสัญญาณกัน'], ['Torch up: run. Torch down: I am here. Torch round in a circle: I have found cheese. They use the third one most.', 'ชูไฟขึ้น แปลว่าหนี ลดไฟลง แปลว่าฉันอยู่นี่ หมุนไฟเป็นวงกลม แปลว่าเจอชีส พวกเขาใช้อันที่สามบ่อยที่สุด'], ['The signal for "all clear" and the signal for "fire" turn out to be the same signal.', 'ปรากฏว่าสัญญาณ "ปลอดภัย" กับสัญญาณ "ไฟไหม้" เป็นสัญญาณเดียวกัน']],
    end: ['She walks ahead without him. He walks with the light pointed at the ground.', 'เธอเดินนำไปโดยไม่รอ ส่วนเขาเดินโดยส่องไฟลงพื้น'] }
];

const rowEvents: WorldEventDef[] = ROWS.map(r => {
  const id = `row_${r.a}_${r.b}`, pact = PAIRS.find(p => p.pact && p.who.includes(r.a) && p.who.includes(r.b))!.id;
  const done = (result: 'won' | 'mixed' | 'lost') => ({ settle: { event: id, result } });
  return {
    id, icon: '💢', name: r.name, region: 'eldermoor', fromDay: 3, personal: true, when: all(withParty(r.a), withParty(r.b)),
    steps: [{ title: r.name, text: r.start, days: 2 }, { title: ['Still not talking', 'ยังไม่ยอมคุยกัน'], text: r.worse, days: 2, effects: { relation: { [r.a]: -3, [r.b]: -3 } } }],
    ignored: { text: r.end, effects: { relation: { [r.a]: -8, [r.b]: -8 } } },
    options: [
      act(`w_${id}_a`, r.sideA[0], beat(r.sideA[1], { ...done('mixed'), relation: { [r.a]: 8, [r.b]: -9 } })),
      act(`w_${id}_b`, r.sideB[0], beat(r.sideB[1], { ...done('mixed'), relation: { [r.a]: -9, [r.b]: 8 } })),
      roll(`w_${id}_peace`, r.peace[0], r.a === 'boran' ? 'con' : 'cha', 13, '', '', {
        success: beat(r.peace[1], { ...done('won'), relation: { [r.a]: 9, [r.b]: 9 }, pact }), failure: beat(r.peace[2], { ...done('mixed'), relation: { [r.a]: -2, [r.b]: -2 } })
      })
    ]
  };
});

const LEAVING: Record<CompanionId, Text> = {
  aria: ['Aria has polished her shield and folded her blanket. "I followed you because I thought that you were better than this," she says.', 'อาเรียขัดโล่และพับผ้าห่มเรียบร้อย "ข้าตามเจ้ามาเพราะคิดว่าเจ้าดีกว่านี้" เธอพูด'],
  kael: ['Kael has torn your portrait out of the notebook. He has not thrown it away, but he has torn it out.', 'เคลฉีกรูปวาดของคุณออกจากสมุด เขายังไม่ได้ทิ้ง แต่ฉีกออกมาแล้ว'],
  mira: ['Mira has paid you back every coin that she owes you. It is the most frightening thing she has ever done.', 'มิร่าคืนเงินทุกเหรียญที่ยืมคุณไป มันเป็นสิ่งที่น่ากลัวที่สุดที่เธอเคยทำ'],
  tomas: ['Tomas has stopped whistling.', 'โทมัสเลิกผิวปากแล้ว'],
  boran: ['There is one cup on the stone. Boran is drinking alone, with his back to the fire.', 'บนก้อนหินมีแก้วใบเดียว โบรานนั่งดื่มคนเดียว หันหลังให้กองไฟ'],
  lyra: ['Lyra is being extremely polite to you.', 'ไลรากำลังสุภาพกับคุณอย่างที่สุด'],
  eldor: ['Eldor has the hourglass in his hand. "I think that I shall try this again from the beginning," he says.', 'เอลดอร์ถือนาฬิกาทรายไว้ในมือ "ข้าว่าจะลองใหม่ตั้งแต่ต้น" เขาพูด'],
  grok: ['Grok counts his pebbles. He counts them again without yours.', 'กร็อกนับก้อนกรวด แล้วนับใหม่อีกรอบ โดยไม่มีก้อนของคุณ'],
  roland: ['Roland has left the spare torch on your pack, very neatly. He has kept none for himself.', 'โรแลนด์วางคบเพลิงสำรองไว้บนเป้คุณอย่างเรียบร้อย ไม่ได้เก็บไว้ให้ตัวเองสักอัน']
};
const isFedUp = (id: CompanionId): Check => s => s.party.some(c => c.id === id && c.relationship <= 0);

const leaveEvents: WorldEventDef[] = COMPANION_IDS.map(id => {
  const event = `leave_${id}`, [en, th] = nameOf(id);
  return {
    id: event, icon: '🎒', name: [`${en} is packing`, `${th}กำลังเก็บของ`], region: 'eldermoor', fromDay: 1, again: 5, personal: true, when: isFedUp(id),
    steps: [{ title: [`${en} is packing`, `${th}กำลังเก็บของ`], text: LEAVING[id], days: 2 }],
    ignored: { text: [`${en} left before sunrise. The place by the fire is still warm.`, `${th}จากไปก่อนฟ้าสาง ที่นั่งข้างกองไฟยังอุ่นอยู่`], effects: { leaves: id } },
    options: [
      roll(`w_${event}_sorry`, ['Say that you were wrong, and say exactly how', 'ยอมรับว่าผิด และบอกให้ชัดว่าผิดตรงไหน'], 'cha', 12, '', '', {
        success: beat([`The pack goes back down on the ground. "All right," says ${en}. "One more time."`, `เป้ถูกวางลงกับพื้น "ก็ได้" ${th}พูด "อีกครั้งหนึ่ง"`], { settle: { event, result: 'won' }, relation: { [id]: 25 } }),
        failure: beat([`${en} listens to the end, which is worse. The pack stays on.`, `${th}ฟังจนจบ ซึ่งยิ่งแย่กว่า แล้วก็ไม่ยอมวางเป้`], { relation: { [id]: 3 } })
      }),
      act(`w_${event}_wages`, ['Pay what you owe, and something on top (50 gold)', 'จ่ายสิ่งที่ค้างอยู่ พร้อมเพิ่มให้อีก (50 ทอง)'], beat([`It is not about the money. But somebody counted, and it was you. ${en} stays.`, `มันไม่ใช่เรื่องเงิน แต่มีคนนั่งนับให้ และคนนั้นคือคุณ ${th}อยู่ต่อ`], { settle: { event, result: 'mixed' }, gold: -50, relation: { [id]: 12 } }), { lockedReason: gold(50) }),
      act(`w_${event}_go`, ['Let them go, and carry the pack as far as the gate', 'ปล่อยให้ไป และช่วยถือเป้ไปส่งถึงประตู'], beat([`You walk to the gate without talking. ${en} looks back once.`, `คุณเดินไปถึงประตูโดยไม่พูดอะไร ${th}หันกลับมามองครั้งหนึ่ง`], { settle: { event, result: 'lost' }, leaves: id }))
    ]
  };
});

export const COMPANY_EVENTS: WorldEventDef[] = [...rowEvents, ...leaveEvents];
