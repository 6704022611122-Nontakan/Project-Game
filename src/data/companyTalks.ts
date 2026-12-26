/**
 * The three real conversations each companion will have with the hero by the
 * fire. The first two come with trust; the third only after their own story.
 */

import { CompanionId } from './companyPowers';

type Text = [en: string, th: string];
export interface TalkReply { say: Text; answer: Text; relation: number }
export interface Talk { title: Text; text: Text; replies: TalkReply[] }

const reply = (say: Text, answer: Text, relation: number): TalkReply => ({ say, answer, relation });

export const TALKS: Record<CompanionId, [Talk, Talk, Talk]> = {
  aria: [
    {
      title: ['The scrap of cloth', 'เศษผ้าผืนนั้น'],
      text: ['Aria is mending something small and grey, and hides it when you sit down. Then she sighs and shows you. "It was a flag. There were sixty of us under it."', 'อาเรียกำลังเย็บผ้าสีเทาชิ้นเล็ก และซ่อนมันเมื่อคุณนั่งลง แล้วเธอก็ถอนหายใจและยื่นให้ดู "มันเคยเป็นธง พวกเรายืนอยู่ใต้มันหกสิบคน"'],
      replies: [
        reply(['"What were they like?"', '"พวกเขาเป็นคนแบบไหน"'], ['Nobody has asked her that before. She talks until the fire is low, and she laughs twice.', 'ไม่เคยมีใครถามเธอแบบนี้ เธอเล่าจนกองไฟมอด และหัวเราะสองครั้ง'], 10),
        reply(['"You should let it go."', '"เจ้าควรปล่อยวางได้แล้ว"'], ['"Yes," she says politely, and folds it away. The needle was still in it.', '"ค่ะ" เธอตอบอย่างสุภาพแล้วพับเก็บ ทั้งที่เข็มยังปักคาอยู่'], 3)
      ]
    },
    {
      title: ['The arrow', 'ลูกศรดอกนั้น'],
      text: ['"It was meant for me," Aria says to the fire. "The commander saw it first. I have tried to be worth it every day since. I do not think I am getting any closer."', '"มันเล็งมาที่ข้า" อาเรียพูดกับกองไฟ "ท่านนายพลเห็นก่อน ข้าพยายามทำตัวให้คุ้มค่ากับมันทุกวันตั้งแต่นั้น แต่ไม่เคยรู้สึกว่าใกล้เข้าไปเลย"'],
      replies: [
        reply(['"It was a gift, not a loan."', '"นั่นคือของขวัญ ไม่ใช่หนี้"'], ['She is quiet for a long time. The next morning she shows you how to stand so that nobody can move you.', 'เธอเงียบไปนาน เช้าวันต่อมา เธอสอนวิธียืนที่ไม่มีใครผลักคุณล้มได้'], 10),
        reply(['"Then we keep going until you are."', '"งั้นเราก็เดินต่อไปจนกว่าจะถึง"'], ['"We," she repeats, as if checking the word for damage. The next morning she teaches you her stance.', '"เรา" เธอพูดทวน เหมือนตรวจดูว่าคำนั้นมีรอยร้าวไหม เช้าวันต่อมาเธอสอนท่ายืนของเธอให้'], 8)
      ]
    },
    {
      title: ['Off duty', 'นอกเวลาเวร'],
      text: ['Aria has taken her armour off. All of it. You had not known she owned a jumper. "I slept eight hours," she says, slightly alarmed.', 'อาเรียถอดเกราะออกหมดทุกชิ้น คุณเพิ่งรู้ว่าเธอมีเสื้อไหมพรมด้วย "ข้านอนไปแปดชั่วโมง" เธอบอก ด้วยน้ำเสียงตกใจนิดๆ'],
      replies: [
        reply(['Make room beside you, and say nothing', 'ขยับที่ให้เธอนั่ง โดยไม่พูดอะไร'], ['She falls asleep again on your shoulder, sword out of reach, for the first time in nine years.', 'เธอหลับไปอีกครั้งบนไหล่คุณ โดยดาบอยู่ไกลเกินมือเอื้อม เป็นครั้งแรกในรอบเก้าปี'], 12),
        reply(['"Nice jumper."', '"เสื้อสวยดี"'], ['"It has ducks on it," she says, with enormous dignity.', '"มันมีลายเป็ด" เธอตอบอย่างมีศักดิ์ศรีสุดขีด'], 10)
      ]
    }
  ],
  kael: [
    {
      title: ['The empty page', 'หน้าที่ว่างเปล่า'],
      text: ['Kael turns his notebook past one page quickly, every time. Tonight you see that it is blank, with a date at the top. "The day I was expelled," he says. "I could not think what to write."', 'เคลพลิกสมุดข้ามหน้าหนึ่งอย่างรวดเร็วทุกครั้ง คืนนี้คุณเห็นว่ามันว่างเปล่า มีเพียงวันที่อยู่ด้านบน "วันที่ข้าถูกไล่ออก" เขาบอก "ข้าคิดไม่ออกว่าจะเขียนอะไร"'],
      replies: [
        reply(['"What did you do?"', '"ท่านทำอะไรลงไป"'], ['"I asked a star a question. The Spires felt that this was rude." He is watching you closely. You do not laugh. He relaxes.', '"ข้าถามคำถามกับดวงดาว หอคอยเห็นว่าเสียมารยาท" เขาจ้องคุณเขม็ง คุณไม่หัวเราะ เขาจึงผ่อนคลายลง'], 10),
        reply(['"Write: finally, some peace."', '"เขียนว่า ในที่สุดก็ได้อยู่เงียบๆ"'], ['He actually writes it. "That is not accurate," he says. "But I like it better."', 'เขาเขียนลงไปจริงๆ "มันไม่ตรงกับความจริง" เขาว่า "แต่ข้าชอบแบบนี้มากกว่า"'], 8)
      ]
    },
    {
      title: ['A hundred and eighteen years', 'หนึ่งร้อยสิบแปดปี'],
      text: ['"I have outlived four sets of friends," Kael says. "One learns not to memorise the faces. Yours, irritatingly, I have drawn eleven times." He holds the notebook a little open.', '"ข้าอยู่นานกว่าเพื่อนมาแล้วสี่รุ่น" เคลพูด "เราเรียนรู้ที่จะไม่จำใบหน้า แต่ของท่าน น่ารำคาญจริง ข้าวาดไปแล้วสิบเอ็ดครั้ง" เขาเปิดสมุดให้ดูนิดหนึ่ง'],
      replies: [
        reply(['"You made my nose too big."', '"จมูกข้าไม่ได้ใหญ่ขนาดนั้น"'], ['"I am a scientist," he says, and laughs until he has to put his glasses down. He teaches you his shorthand that night.', '"ข้าเป็นนักวิชาการ" เขาตอบ แล้วหัวเราะจนต้องวางแว่น คืนนั้นเขาสอนชวเลขของเขาให้คุณ'], 9),
        reply(['"Then draw everyone. I will remember them with you."', '"งั้นวาดทุกคนเลย ข้าจะช่วยท่านจำ"'], ['He draws until morning. In exchange he gives you his shorthand, which nobody else alive can read.', 'เขาวาดจนถึงเช้า และแลกด้วยชวเลขของเขา ซึ่งไม่มีคนเป็นคนไหนอ่านออก'], 11)
      ]
    },
    {
      title: ['The next question', 'คำถามต่อไป'],
      text: ['Kael sits with his back to the stars, which you have never seen him do. "I find," he says, "that I would rather know what you are all having for breakfast."', 'เคลนั่งหันหลังให้ดวงดาว ซึ่งคุณไม่เคยเห็นมาก่อน "ข้าพบว่า" เขาพูด "ข้าอยากรู้มากกว่าว่าพรุ่งนี้พวกท่านจะกินอะไรกันเป็นมื้อเช้า"'],
      replies: [
        reply(['"Eggs."', '"ไข่"'], ['He writes it down, dates it, and underlines it twice.', 'เขาจดลงสมุด ลงวันที่ แล้วขีดเส้นใต้สองเส้น'], 12),
        reply(['"Are you all right?"', '"ท่านสบายดีหรือเปล่า"'], ['"For the first time since the Spires," he says, surprised by it, "I believe that I am."', '"ครั้งแรกตั้งแต่ออกจากหอคอย" เขาตอบ แปลกใจกับมันเอง "ข้าคิดว่าใช่"'], 11)
      ]
    }
  ],
  mira: [
    {
      title: ['Midnight inventory', 'ตรวจของยามดึก'],
      text: ['Mira is counting coins into two piles. One is much bigger, and she is wrapping that one in plain paper. "It\'s nothing, boss. Tax," she says. "I pay a tax."', 'มิร่ากำลังนับเหรียญแบ่งเป็นสองกอง กองหนึ่งใหญ่กว่ามาก และเธอกำลังห่อกองนั้นด้วยกระดาษธรรมดา "ไม่มีอะไรหรอกหัวหน้า ภาษีน่ะ" เธอว่า "ฉันจ่ายภาษี"'],
      replies: [
        reply(['Add ten coins to the bigger pile without a word', 'วางเหรียญเพิ่มสิบเหรียญในกองใหญ่โดยไม่พูดอะไร'], ['She stares. "There\'s a house in the south," she says at last. "Nineteen kids. Don\'t you dare tell Aria I\'m nice."', 'เธอจ้องหน้าคุณ "มีบ้านหลังหนึ่งทางใต้" เธอยอมพูดในที่สุด "เด็กสิบเก้าคน ห้ามบอกอาเรียเด็ดขาดว่าฉันเป็นคนดี"'], 12),
        reply(['"Whose money was it?"', '"นั่นเงินของใคร"'], ['"Someone who had four carriages. Now he has four carriages and a funny story."', '"ของคนที่มีรถม้าสี่คัน ตอนนี้เขามีรถม้าสี่คันกับเรื่องเล่าตลกๆ หนึ่งเรื่อง"'], 5)
      ]
    },
    {
      title: ['No ceiling', 'ไม่มีเพดาน'],
      text: ['She never sleeps in the tent. "Six months in the Baron\'s cellar," Mira says, looking up. "You could hear people walk over you. So now I like it when there\'s nothing up there."', 'เธอไม่เคยนอนในเต็นท์ "หกเดือนในห้องใต้ดินของบารอน" มิร่าพูดพลางมองขึ้นฟ้า "ได้ยินเสียงคนเดินอยู่บนหัวตลอด ตอนนี้ฉันเลยชอบเวลาที่ข้างบนไม่มีอะไรเลย"'],
      replies: [
        reply(['Drag your blanket outside too', 'ลากผ้าห่มออกมานอนข้างนอกด้วย'], ['"You\'ll be cold, idiot." She shows you a lock trick to stay awake, and then another, until it is morning.', '"เดี๋ยวก็หนาวหรอก ทึ่มเอ๊ย" เธอสอนกลสะเดาะกุญแจให้แก้ง่วง แล้วก็อีกอัน จนเช้า'], 12),
        reply(['"We could pay him a visit."', '"เราไปเยี่ยมเขากันหน่อยดีไหม"'], ['Her grin comes up slowly, like a sunrise with teeth. "Oh, boss. First let me teach you how to use your fingers."', 'รอยยิ้มของเธอค่อยๆ ผุดขึ้นเหมือนพระอาทิตย์ที่มีเขี้ยว "โอ๊ย หัวหน้า งั้นก่อนอื่นให้ฉันสอนใช้นิ้วก่อน"'], 10)
      ]
    },
    {
      title: ['The job interview', 'สัมภาษณ์งาน'],
      text: ['Mira drops your coin purse in your lap. You had not noticed it was gone. "Checking," she says. "I took it an hour ago. And I got all the way to the gate, and it turned out I didn\'t want to go."', 'มิร่าโยนถุงเงินลงบนตักคุณ คุณไม่ทันรู้ตัวว่ามันหาย "แค่เช็กดู" เธอว่า "ฉันหยิบไปชั่วโมงก่อน เดินไปถึงประตูแล้วด้วย แล้วก็พบว่าฉันไม่อยากไป"'],
      replies: [
        reply(['Hand it back. "Hang on to it for me."', 'ยื่นคืนให้ "ฝากไว้กับเจ้านั่นแหละ"'], ['She does not have a joke ready. It is the first time.', 'เธอไม่มีมุกเตรียมไว้ เป็นครั้งแรกเลย'], 14),
        reply(['Count it', 'นับเงิน'], ['There are three more coins in it than there were. "Interest," she says, very red.', 'มีเหรียญเพิ่มมาสามเหรียญ "ดอกเบี้ย" เธอบอก หน้าแดงแจ๋'], 10)
      ]
    }
  ],
  tomas: [
    {
      title: ['Seven whistles', 'เสียงผิวปากเจ็ดแบบ'],
      text: ['Tomas whistles seven short tunes into the dark, one after another, and waits. "One for each of the cutting party," he says. "In case someone is only lost."', 'โทมัสผิวปากเพลงสั้นๆ เจ็ดเพลงใส่ความมืด ทีละเพลงแล้วรอ "คนละเพลง สำหรับคณะตัดไม้" เขาบอก "เผื่อว่าใครสักคนแค่หลงทาง"'],
      replies: [
        reply(['Ask him to teach you one', 'ขอให้เขาสอนสักเพลง'], ['He gives you his brother\'s. You whistle it badly. He says that his brother did too.', 'เขาสอนเพลงของพี่ชายให้ คุณผิวเพี้ยน เขาบอกว่าพี่ชายก็เพี้ยนแบบนี้'], 12),
        reply(['"Tomas. It has been a year."', '"โทมัส มันผ่านไปหนึ่งปีแล้ว"'], ['"I know how long it has been," he says gently. The next night he whistles more quietly.', '"ข้ารู้ว่านานแค่ไหน" เขาตอบอย่างอ่อนโยน คืนต่อมาเขาผิวเบาลง'], 3)
      ]
    },
    {
      title: ['What he saw at the altar', 'สิ่งที่เขาเห็นที่แท่นบูชา'],
      text: ['"I should have said this in the ravine," says Tomas. "Before the four went missing, I saw the Elder walk to the altar at night. He was carrying a book. He was crying. I told nobody, because who would I tell?"', '"ข้าควรบอกตั้งแต่ในหุบเหว" โทมัสพูด "ก่อนที่สี่คนนั้นจะหายไป ข้าเห็นผู้เฒ่าเดินไปที่แท่นบูชากลางดึก เขาถือสมุดเล่มหนึ่ง และร้องไห้ ข้าไม่ได้บอกใคร เพราะจะไปบอกใครได้"'],
      replies: [
        reply(['"You told me. That counts."', '"เจ้าบอกข้าแล้ว นั่นก็นับ"'], ['He lets out a breath he has been holding for a year. In the morning he shows you how he looks at a forest.', 'เขาถอนลมหายใจที่กลั้นมาหนึ่งปี ตอนเช้าเขาสอนวิธีที่เขามองป่าให้คุณ'], 11),
        reply(['"You should have said so sooner."', '"เจ้าน่าจะบอกให้เร็วกว่านี้"'], ['"Yes," he says. That is all. But he teaches you how to watch, so that there are two of you.', '"ใช่" เขาตอบแค่นั้น แต่เขาสอนวิธีเฝ้ามองให้คุณ จะได้มีสองคน'], 5)
      ]
    },
    {
      title: ['The eighth tune', 'เพลงที่แปด'],
      text: ['Tonight he whistles only once. It is a tune that you do not know. "That one is yours," he says. "I made it up. If we are ever separated, I will do that until you answer."', 'คืนนี้เขาผิวเพียงครั้งเดียว เป็นเพลงที่คุณไม่รู้จัก "เพลงนั้นของท่าน" เขาบอก "ข้าแต่งเอง ถ้าเราพลัดกันเมื่อไร ข้าจะผิวไปเรื่อยๆ จนกว่าท่านจะตอบ"'],
      replies: [
        reply(['Whistle it back', 'ผิวปากตอบ'], ['Something out in the dark whistles it too. "Mockingbird," says Tomas, after a very long moment.', 'บางอย่างในความมืดผิวตอบมาด้วย "นกม็อกกิ้งเบิร์ด" โทมัสบอก หลังจากเงียบไปนานมาก'], 13),
        reply(['"I will answer. Always."', '"ข้าจะตอบ เสมอ"'], ['He nods, and that settles it, the way it does with Tomas.', 'เขาพยักหน้า แล้วเรื่องก็จบแค่นั้น แบบที่เป็นกับโทมัสเสมอ'], 12)
      ]
    }
  ],
  boran: [
    {
      title: ['Two cups', 'แก้วสองใบ'],
      text: ['Boran always pours two ales and drinks one. Tonight you ask. "The other is Durin\'s," he says. "My brother. He takes his time over it, these days."', 'โบรานรินเบียร์สองแก้วเสมอแต่ดื่มแค่แก้วเดียว คืนนี้คุณถาม "อีกแก้วของดูริน" เขาตอบ "น้องชายข้า ช่วงนี้มันดื่มช้าหน่อย"'],
      replies: [
        reply(['Raise your own cup to the second one', 'ยกแก้วของคุณชนกับแก้วใบที่สอง'], ['Boran\'s beard trembles. Then he laughs loud enough to wake the owls. "He\'d have liked ye. He\'d have robbed ye at dice."', 'เคราของโบรานสั่น แล้วเขาก็หัวเราะดังจนนกฮูกตื่น "มันต้องชอบเจ้าแน่ แล้วก็โกงเจ้าตอนทอยเต๋าด้วย"'], 12),
        reply(['"What happened to him?"', '"เกิดอะไรขึ้นกับเขา"'], ['"I dug something up," says Boran, and the fire has to do the talking after that.', '"ข้าขุดอะไรบางอย่างขึ้นมา" โบรานตอบ หลังจากนั้นก็มีแต่เสียงกองไฟ'], 7)
      ]
    },
    {
      title: ['The god of stubborn things', 'เทพแห่งของดื้อด้าน'],
      text: ['"Folk think a priest is sure," Boran says. "I\'ve not been sure since the mine. I say the words anyway, every night, like knocking on a door. One day somebody\'ll shout at me to stop."', '"คนคิดว่านักบวชต้องมั่นใจ" โบรานว่า "ข้าไม่เคยมั่นใจอีกเลยตั้งแต่เรื่องในเหมือง แต่ข้าก็สวดทุกคืน เหมือนเคาะประตู สักวันต้องมีใครตะโกนบอกให้หยุด"'],
      replies: [
        reply(['Knock with him tonight', 'สวดไปกับเขาคืนนี้'], ['You do not know the words. It turns out that he has been making half of them up. He teaches you how not to stop.', 'คุณไม่รู้บทสวด ปรากฏว่าเขาแต่งเองไปครึ่งหนึ่ง เขาสอนวิธีที่จะไม่หยุดให้คุณ'], 12),
        reply(['"Perhaps nobody is home."', '"บางทีอาจไม่มีใครอยู่บ้าน"'], ['"Aye, perhaps. But I\'m a dwarf, lad. I\'ll wait." He seems pleased that you said it aloud.', '"เออ ก็อาจใช่ แต่ข้าเป็นคนแคระนะ ข้ารอได้" เขาดูพอใจที่คุณพูดออกมาตรงๆ'], 8)
      ]
    },
    {
      title: ['One cup', 'แก้วใบเดียว'],
      text: ['There is one ale on the stone tonight. Boran pushes it to you. "He finished his," he says. "So this one\'s yours. That\'s how it works. I\'ve decided."', 'คืนนี้บนก้อนหินมีเบียร์แก้วเดียว โบรานเลื่อนมันมาให้คุณ "มันดื่มแก้วของมันหมดแล้ว" เขาบอก "แก้วนี้เลยเป็นของเจ้า มันเป็นแบบนี้แหละ ข้าตัดสินใจแล้ว"'],
      replies: [
        reply(['Drink it. All of it.', 'ดื่มให้หมดแก้ว'], ['"HA!" he roars, and somewhere in the hills it sounds as if something shouted back.', '"ฮ่า!" เขาคำราม และที่ไหนสักแห่งในหุบเขา เหมือนมีใครตะโกนตอบ'], 13),
        reply(['Pour half back into his cup', 'รินครึ่งหนึ่งคืนใส่แก้วเขา'], ['He looks at it for a while. "Aye," he says. "That\'s better, that is."', 'เขามองมันอยู่พักหนึ่ง "เออ" เขาว่า "แบบนี้ดีกว่าจริงๆ"'], 13)
      ]
    }
  ],
  lyra: [
    {
      title: ['Things in jars', 'ของในขวดโหล'],
      text: ['"Go on, ask," says Lyra, holding a jar of something that blinks. "Everyone wants to ask whether I eat children. I do not. They are sticky."', '"ถามมาเถอะ" ไลราพูด ในมือมีขวดโหลที่ข้างในกะพริบตาได้ "ใครๆ ก็อยากถามว่าข้ากินเด็กไหม ข้าไม่กิน พวกเขาเหนียวจะตาย"'],
      replies: [
        reply(['"Does it have a name?"', '"มันมีชื่อไหม"'], ['She holds the jar closer to herself. "...Gerald," she admits.', 'เธอกอดขวดโหลแน่นขึ้น "...เจอรัลด์" เธอยอมรับ'], 12),
        reply(['"What do you eat?"', '"แล้วเจ้ากินอะไร"'], ['"Porridge," she says, disappointed in you and in herself.', '"โจ๊ก" เธอตอบ ผิดหวังทั้งในตัวคุณและตัวเอง'], 8)
      ]
    },
    {
      title: ['The hat', 'หมวกใบนั้น'],
      text: ['Lyra takes off the hat for the first time. Silver hair is woven into the brim. "I was six and lost in the snow. A dragon curled round me until morning. Then it left. I have been a little rude to everyone since, in case they do too."', 'ไลราถอดหมวกเป็นครั้งแรก มีเส้นผมสีเงินถักอยู่ที่ขอบหมวก "ตอนหกขวบข้าหลงอยู่กลางหิมะ มังกรตัวหนึ่งขดตัวล้อมข้าไว้จนเช้า แล้วมันก็จากไป ตั้งแต่นั้นข้าเลยหยาบคายกับทุกคนนิดหน่อย เผื่อว่าพวกเขาจะไปเหมือนกัน"'],
      replies: [
        reply(['"Be as rude as you like. I am still here."', '"จะหยาบคายแค่ไหนก็ได้ ข้ายังอยู่ตรงนี้"'], ['"Your boots are ugly," she says, in a very small voice. Later she teaches you how to wait for the right moment.', '"รองเท้าเจ้าน่าเกลียด" เธอพูดเสียงเบามาก หลังจากนั้นเธอสอนวิธีรอจังหวะที่ใช่ให้คุณ'], 13),
        reply(['"Did it have a name?"', '"มันมีชื่อไหม"'], ['"You always ask that," she says. "Nobody else ever asks that." She teaches you something in return.', '"เจ้าถามแบบนี้ตลอด" เธอว่า "ไม่เห็นมีใครเคยถามเลย" แล้วเธอก็สอนบางอย่างเป็นการตอบแทน'], 11)
      ]
    },
    {
      title: ['Gerald approves', 'เจอรัลด์เห็นชอบ'],
      text: ['The jar is on your pillow with a ribbon round it. Lyra is pretending to read. "He wanted to stay with you tonight," she says. "He does not usually like people. Do not make it strange."', 'ขวดโหลวางอยู่บนหมอนคุณ ผูกริบบิ้นไว้ ไลราทำเป็นอ่านหนังสือ "คืนนี้มันอยากอยู่กับเจ้า" เธอบอก "ปกติมันไม่ชอบใคร อย่าทำให้มันแปลกๆ ล่ะ"'],
      replies: [
        reply(['Say goodnight to Gerald, seriously', 'บอกราตรีสวัสดิ์เจอรัลด์อย่างจริงจัง'], ['The book is upside down. She is smiling behind it.', 'หนังสือกลับหัวอยู่ เธอยิ้มอยู่ข้างหลังมัน'], 13),
        reply(['"Is this your way of saying something?"', '"นี่คือวิธีบอกอะไรบางอย่างของเจ้าหรือเปล่า"'], ['"NO," says Lyra, and freezes your water jug by accident.', '"ไม่ใช่!" ไลราตอบ แล้วเผลอแช่แข็งเหยือกน้ำของคุณ'], 11)
      ]
    }
  ],
  eldor: [
    {
      title: ['Déjà vu', 'เหมือนเคยเจอ'],
      text: ['"You are about to ask about the hourglass," says Eldor. "Last time you asked about my knees." He looks at you, hopeful. "It really is worth asking about my knees."', '"เจ้ากำลังจะถามเรื่องนาฬิกาทราย" เอลดอร์พูด "ครั้งก่อนเจ้าถามเรื่องเข่าข้า" เขามองคุณอย่างมีความหวัง "เรื่องเข่าน่ะน่าถามจริงๆ นะ"'],
      replies: [
        reply(['"How are your knees?"', '"เข่าเป็นอย่างไรบ้าง"'], ['"Terrible!" he cries, delighted, and tells you about them for an hour. It is the best evening he has had in several lifetimes.', '"แย่มาก!" เขาร้องอย่างดีใจ แล้วเล่าให้ฟังหนึ่งชั่วโมง เป็นค่ำคืนที่ดีที่สุดของเขาในหลายชั่วชีวิต'], 12),
        reply(['"What about the hourglass?"', '"แล้วนาฬิกาทรายล่ะ"'], ['"Predictable," he sighs, but he lets you hold it. The sand is warm.', '"เดาได้เลย" เขาถอนหายใจ แต่ก็ยอมให้คุณถือ ทรายข้างในอุ่น'], 7)
      ]
    },
    {
      title: ['The one he does not mention', 'ครั้งที่เขาไม่พูดถึง'],
      text: ['"There was a time that we lost," Eldor says. "I turned it over at once. I did not even take my hat off. And there you were again at the well, being rude to me. I have never been so happy to be insulted."', '"มีครั้งหนึ่งที่เราแพ้" เอลดอร์พูด "ข้าพลิกนาฬิกาทันที ยังไม่ทันถอดหมวกด้วยซ้ำ แล้วเจ้าก็ยืนอยู่ที่บ่อน้ำอีกครั้ง พูดจาหยาบคายใส่ข้า ข้าไม่เคยดีใจที่ถูกด่าขนาดนั้นมาก่อน"'],
      replies: [
        reply(['"How many times have you done this alone?"', '"ท่านทำแบบนี้คนเดียวมากี่ครั้งแล้ว"'], ['He counts on his fingers, runs out, and puts his hands in his sleeves. "Not alone this time," he says, and teaches you to look twice.', 'เขานับนิ้ว นิ้วไม่พอ จึงเก็บมือเข้าแขนเสื้อ "ครั้งนี้ไม่ได้อยู่คนเดียว" เขาว่า แล้วสอนให้คุณมองซ้ำ'], 13),
        reply(['"What did we do wrong?"', '"เราพลาดตรงไหน"'], ['"You went in without breakfast." He may be joking. He teaches you to look twice at things.', '"เจ้าบุกเข้าไปโดยไม่กินมื้อเช้า" เขาอาจล้อเล่น เขาสอนให้คุณมองทุกอย่างซ้ำสองครั้ง'], 8)
      ]
    },
    {
      title: ['Something new', 'เรื่องใหม่'],
      text: ['Eldor has been staring at you all evening. "I do not know what you are going to say," he whispers. "I have no idea. This has never happened before. Say something. Anything!"', 'เอลดอร์จ้องคุณมาทั้งคืน "ข้าไม่รู้ว่าเจ้าจะพูดอะไร" เขากระซิบ "ไม่รู้เลย เรื่องนี้ไม่เคยเกิดขึ้นมาก่อน พูดอะไรสักอย่างสิ อะไรก็ได้!"'],
      replies: [
        reply(['"Turnip."', '"หัวไชเท้า"'], ['He weeps with joy. He writes it on his sleeve.', 'เขาน้ำตาไหลด้วยความปลื้ม แล้วจดลงบนแขนเสื้อ'], 14),
        reply(['"Good night, Eldor."', '"ราตรีสวัสดิ์ เอลดอร์"'], ['"Good night," he says, trying it out. "And then tomorrow! Imagine!"', '"ราตรีสวัสดิ์" เขาลองพูดตาม "แล้วก็พรุ่งนี้! คิดดูสิ!"'], 12)
      ]
    }
  ],
  grok: [
    {
      title: ['Grok counts', 'กร็อกนับเลข'],
      text: ['Grok lays pebbles in a row. "One, you. Two, Grok. Three, sleepy one..." He gets to the end and starts again. "Grok count friends. Every night. In case number go down."', 'กร็อกวางก้อนกรวดเรียงกัน "หนึ่ง เจ้า สอง กร็อก สาม คนง่วง..." เขานับจนหมดแล้วเริ่มใหม่ "กร็อกนับเพื่อน ทุกคืน เผื่อเลขมันลดลง"'],
      replies: [
        reply(['Count with him', 'นับไปกับเขา'], ['The number is the same. He pats the last pebble. "Good night, good number."', 'ตัวเลขเท่าเดิม เขาตบก้อนสุดท้ายเบาๆ "ราตรีสวัสดิ์ เลขดี"'], 12),
        reply(['"It will not go down while I am here."', '"ตราบใดที่ข้าอยู่ มันจะไม่ลด"'], ['He thinks about it, and gives you a pebble. It is his second-best one.', 'เขาคิดอยู่พักหนึ่ง แล้วยื่นก้อนกรวดให้ มันเป็นก้อนที่ดีที่สุดอันดับสองของเขา'], 11)
      ]
    },
    {
      title: ['The word on the cage', 'คำบนกรง'],
      text: ['"Sign on cage," says Grok. "Everyone read it and laugh. Grok not read. Grok ask what it say, they laugh more." He looks at you. "You read. What it say?" It said BEAST.', '"ป้ายบนกรง" กร็อกพูด "ทุกคนอ่านแล้วหัวเราะ กร็อกอ่านไม่ออก กร็อกถามว่าเขียนว่าอะไร พวกมันยิ่งหัวเราะ" เขามองคุณ "เจ้าอ่านออก มันเขียนว่าอะไร" มันเขียนว่า สัตว์ร้าย'],
      replies: [
        reply(['Tell him the truth', 'บอกความจริง'], ['He nods slowly. "Wrong word," he says. "They need better teacher." In the morning he cooks for everyone. There is a great deal of it.', 'เขาพยักหน้าช้าๆ "เขียนผิด" เขาว่า "พวกมันต้องหาครูใหม่" ตอนเช้าเขาทำอาหารให้ทุกคน เยอะมาก'], 13),
        reply(['"It said GROK, spelled badly."', '"มันเขียนว่า กร็อก แต่สะกดผิด"'], ['He looks at you for a long time. He knows. "You good friend," he says. "Bad liar." In the morning there is breakfast, and there is a great deal of it.', 'เขามองคุณอยู่นาน เขารู้ "เจ้าเพื่อนดี" เขาบอก "โกหกไม่เก่ง" ตอนเช้ามีมื้อเช้า และเยอะมาก'], 11)
      ]
    },
    {
      title: ['Grok wrote it', 'กร็อกเขียนเอง'],
      text: ['There is a sign on the tent, in enormous letters. It says GROK HOUSE. FRENDS OK. He stands beside it, trying to look as if he had just happened to be passing.', 'มีป้ายติดอยู่ที่เต็นท์ ตัวอักษรใหญ่มหึมา เขียนว่า บ้านกร็อก เพือนเข้าได้ เขายืนอยู่ข้างๆ ทำเป็นเดินผ่านมาพอดี'],
      replies: [
        reply(['Knock before going in', 'เคาะก่อนเข้าไป'], ['"YES," he shouts, overjoyed, from directly beside you.', '"เข้ามา!" เขาตะโกนอย่างดีใจ จากตรงข้างตัวคุณนั่นเอง'], 14),
        reply(['"This is the best sign I have ever read."', '"นี่เป็นป้ายที่ดีที่สุดที่ข้าเคยอ่าน"'], ['"Grok know," he says. He carries it with him from then on.', '"กร็อกรู้" เขาตอบ และตั้งแต่นั้นก็แบกมันไปด้วยทุกที่'], 13)
      ]
    }
  ],
  roland: [
    {
      title: ['The spare', 'อันสำรอง'],
      text: ['Roland has eleven torches laid out by length. "One is always the spare," he explains. "You never light the spare. If you have lit the spare, then it was not the spare, and you did not have one."', 'โรแลนด์วางคบเพลิงสิบเอ็ดอันเรียงตามความยาว "ต้องมีอันสำรองหนึ่งอันเสมอครับ" เขาอธิบาย "ห้ามจุดอันสำรอง ถ้าจุดไปแล้ว แปลว่ามันไม่ใช่อันสำรอง และคุณไม่มีอันสำรอง"'],
      replies: [
        reply(['Carry one for him', 'ช่วยเขาถือหนึ่งอัน'], ['He shows you how to hold it so that the light falls on other people\'s feet, not your own.', 'เขาสอนวิธีถือให้แสงตกที่เท้าของคนอื่น ไม่ใช่เท้าตัวเอง'], 11),
        reply(['"Who taught you that?"', '"ใครสอนเจ้า"'], ['"Nobody," says Roland. "That is how I know."', '"ไม่มีใครครับ" โรแลนด์ตอบ "ผมถึงได้รู้"'], 8)
      ]
    },
    {
      title: ['Afraid of the dark', 'กลัวความมืด'],
      text: ['"May I tell you something stupid?" Roland asks. "I am terrified of the dark. I always was. I thought: if I carry the light, then at least I know where it is."', '"ผมขอพูดอะไรโง่ๆ หน่อยได้ไหมครับ" โรแลนด์ถาม "ผมกลัวความมืดมาก กลัวมาตลอด ผมเลยคิดว่าถ้าผมเป็นคนถือไฟ อย่างน้อยผมก็รู้ว่ามันอยู่ตรงไหน"'],
      replies: [
        reply(['"That is the bravest thing I have heard all year."', '"นั่นเป็นเรื่องกล้าหาญที่สุดที่ข้าได้ยินมาทั้งปี"'], ['He goes scarlet up to his ears, and he gives you the spare. The actual spare.', 'เขาหน้าแดงไปถึงหู แล้วยื่นอันสำรองให้คุณ อันสำรองจริงๆ'], 13),
        reply(['Put your own fear on the table too', 'เล่าความกลัวของคุณบ้าง'], ['He listens as if you had handed him something made of glass. Then he gives you the spare.', 'เขาฟังราวกับคุณยื่นของที่ทำจากแก้วให้ แล้วเขาก็ให้อันสำรองกับคุณ'], 12)
      ]
    },
    {
      title: ['Lights out', 'ดับไฟ'],
      text: ['Roland puts out the last torch himself. It is completely dark. You hear him breathe in, and out. "...It is quite nice, actually," he says, amazed. "You can hear everybody."', 'โรแลนด์ดับคบเพลิงอันสุดท้ายด้วยมือตัวเอง มืดสนิท คุณได้ยินเขาหายใจเข้า แล้วออก "...จริงๆ มันก็ดีเหมือนกันนะครับ" เขาพูดอย่างทึ่ง "ได้ยินเสียงทุกคนเลย"'],
      replies: [
        reply(['"We are all still here."', '"เรายังอยู่กันครบ"'], ['"I know," says the dark, smiling.', '"ผมรู้ครับ" ความมืดตอบ ด้วยน้ำเสียงที่กำลังยิ้ม'], 13),
        reply(['Say "boo"', 'แกล้งทำเสียงผี'], ['He screams. Then everybody is laughing, and he is laughing hardest of all.', 'เขากรีดร้อง แล้วทุกคนก็หัวเราะ และเขาหัวเราะดังที่สุด'], 11)
      ]
    }
  ]
};
