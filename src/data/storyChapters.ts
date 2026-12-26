/**
 * Scenes that tie the chapters together: why each road leads to the next, and what happened to Linna.
 * The facts behind the story are written down in STORY_BIBLE.md; check it before adding to this file.
 */

import { GameSaveData, StoryChoice, StoryNode } from '../types/game';
import { all, any, beat, chapter1Done, chapter2Done, chapter3Done, fight, flag, go, needs, not, roll, scene, seen } from './storyKit';

const alone = not(flag('pactMalakor'));

/** The realm opens up once the forest is quiet. */
export const afterChapter1 = (s: GameSaveData): Partial<GameSaveData> => ({
  guildRank: s.guildRank === 'novice' ? 'bronze' : s.guildRank,
  unlockedLocations: [...new Set([...s.unlockedLocations, 'black_hollow', 'ironpeak'])],
  storyFlags: { ...s.storyFlags, guildOutpostUnlocked: true }
});

export const CHAPTER_SCENES: StoryNode[] = [
  // ------------------------------------------------ Chapter 1: four doors
  scene('ch1_empty_houses', 1, ['Four Open Doors', 'ประตูสี่บานที่เปิดทิ้งไว้'], 'marta', ['cottage', 'clear', 'mystery'],
    ['Three of the houses look as if somebody got up in the middle of something. A pot burned black on the stove. One shoe on the doorstep. A blanket trailing as far as the road.\n\nThe fourth is different. The bed is made. The plates are washed. A white-haired woman sits at the table with two bowls in front of her. "Linna, my daughter," says Marta. "She hugged me before bed that night. She held on longer than she usually does."',
      'สามหลังแรกเหมือนมีคนลุกออกไปกลางคัน หม้อไหม้ดำคาเตา รองเท้าข้างเดียวตกอยู่ตรงธรณี ผ้าห่มลากยาวไปถึงถนน\n\nหลังที่สี่ไม่เหมือนกัน เตียงปูตึง จานล้างแล้ว หญิงผมขาวนั่งอยู่ที่โต๊ะ ตรงหน้ามีชามสองใบ "ลินนา ลูกสาวข้า" มาร์ธาบอก "คืนนั้นนางกอดข้าก่อนเข้านอน กอดนานกว่าทุกคืน"'],
    [
      go('c_houses_sit', ['Sit down, and eat from the second bowl', 'นั่งลงกินข้าวกับนาง'], 'village_hub',
        beat(['Marta talks, because somebody is listening. The Elder came to tea with Linna every evening last month. "Such a kind man," she says. "He never used to visit."', 'มาร์ธาเล่าไปเรื่อยๆ เพราะมีคนฟัง ตลอดเดือนที่แล้วผู้เฒ่ามาดื่มชากับลินนาทุกเย็น "ใจดีเหลือเกิน" นางว่า "แต่ก่อนเขาไม่เคยมาหรอก"'], { hp: 8, rep: { village: 5 }, flags: { martaFriend: true, suspectElder: true } })),
      roll('c_houses_search', ['Search Linna\'s room while Marta makes the tea', 'ค้นห้องลินนาระหว่างที่มาร์ธาต้มชา'], 'int', 12, 'village_hub', 'village_hub', {
        success: beat(['Under the pillow is a sheet of practice writing. One word, over and over: "Willing". The first line is in an old man\'s hand. The rest are copies.', 'ใต้หมอนมีกระดาษหัดเขียนหนึ่งแผ่น คำเดียวซ้ำๆ ว่า "เต็มใจ" บรรทัดแรกเป็นลายมือคนแก่ บรรทัดที่เหลือคือคนหัดเขียนตาม'], { xp: 40, flags: { sawWilling: true, suspectElder: true } }),
        failure: beat(['Marta is standing in the doorway with two cups. She does not say anything. She folds the blanket again, exactly as it was.', 'มาร์ธายืนถือถ้วยสองใบอยู่ตรงประตู นางไม่พูดอะไร แค่พับผ้าห่มกลับให้เหมือนเดิมทุกรอย'], { rep: { village: -4 } })
      }),
      go('c_houses_track', ['Follow the footprints from all four doors, straight to the forest', 'ตามรอยเท้าจากประตูทั้งสี่บานตรงไปถึงป่า'], 'forest_entrance',
        beat(['Three of them walked like sleepers, bumping into fences. The fourth set starts at the tidy house. She wore good boots, and she never once stumbled.', 'สามคนเดินเหมือนคนละเมอ ชนรั้วไปตลอดทาง ส่วนรอยที่สี่เริ่มจากบ้านที่เรียบร้อย นางใส่รองเท้าคู่ดี และไม่สะดุดเลยสักก้าว'], { xp: 25, flags: { fourthWalkedCalmly: true, rushedForest: true } }))
    ], { echoes: [
      { when: flag('motive_sibling'), en: '"They are so kind here," your sister wrote, nine years ago. You had forgotten that line until now.', th: '"ที่นี่ผู้คนใจดีเหลือเกิน" น้องสาวคุณเขียนไว้เมื่อเก้าปีก่อน คุณลืมประโยคนั้นไปแล้วจนถึงตอนนี้' }
    ] }),

  scene('ch1_linna_door', 1, ['The Second Bowl', 'ชามใบที่สอง'], 'marta', ['eldermoor_village', 'mist', 'mystery'],
    ['It is late, and you can still hear the fiddle. A white-haired woman stands in the last doorway of the street, watching the road that everybody has already come home along.\n\n"You brought them back," says Marta. "I am so glad. I was only waiting for..." She frowns. "How silly. I have forgotten who I was waiting for."\n\nOn the table behind her there are two bowls.',
      'ดึกแล้ว แต่ยังได้ยินเสียงซอแว่วมา หญิงผมขาวยืนอยู่ที่ประตูบ้านหลังสุดท้าย มองถนนที่ทุกคนเดินกลับบ้านกันหมดแล้ว\n\n"ท่านพาทุกคนกลับมา" มาร์ธาพูด "ข้าดีใจจริงๆ ข้าแค่ยืนรอ..." นางขมวดคิ้ว "ตลกจัง ข้าลืมไปแล้วว่ารอใคร"\n\nบนโต๊ะข้างหลังนางมีชามวางอยู่สองใบ'],
    [
      go('c_linna_name', ['Carve the name LINNA into her doorframe, deep', 'สลักชื่อ "ลินนา" ลงบนวงกบประตูให้ลึก'], 'village_hub',
        beat(['She runs a finger along the letters. Tears come first. The reason comes a moment later. "Every morning," says Marta. "I will read it every morning."', 'นางไล้นิ้วไปตามตัวอักษร น้ำตามาก่อน เหตุผลตามมาทีหลัง "ทุกเช้า" มาร์ธาบอก "ข้าจะอ่านมันทุกเช้า"'], { rep: { village: 8 }, relation: { all: 4 }, flags: { wroteLinna: true } })),
      go('c_linna_tell', ['Sit with her, and tell her everything that you saw in the grove', 'นั่งเป็นเพื่อน แล้วเล่าทุกอย่างที่เห็นในลานผลึก'], 'village_hub',
        beat(['She holds your hand until it gets light. By breakfast she remembers only that somebody sat with her, and that they were kind.', 'นางกุมมือคุณไว้จนฟ้าสาง พอถึงมื้อเช้า นางจำได้แค่ว่ามีคนมานั่งเป็นเพื่อน และเขาใจดี'], { xp: 60, corruption: -3, flags: { toldLinna: true } })),
      go('c_linna_leave', ['"Nobody. Go to bed, it is cold."', '"ไม่ได้รอใครหรอก เข้านอนเถิด อากาศหนาว"'], 'village_hub',
        beat(['She nods and puts the second bowl away in the cupboard. Hers is the first window to go dark.', 'นางพยักหน้า แล้วเก็บชามใบที่สองเข้าตู้ บ้านของนางดับไฟเป็นหลังแรก'], { fullRest: true, corruption: 3, flags: { liedLinna: true } }))
    ], { echoes: [
      { when: flag('martaFriend'), en: 'You have eaten from that bowl. You know whose it is.', th: 'คุณเคยกินข้าวจากชามใบนั้น คุณรู้ว่ามันเป็นของใคร' },
      { when: any(flag('heardLinna'), flag('fourthWalkedCalmly')), en: 'Four people went into the forest. All evening, nobody has said the fourth name. They were not avoiding it. It is simply gone.', th: 'มีคนเข้าป่าไปสี่คน ทั้งคืนไม่มีใครเอ่ยชื่อคนที่สี่เลย พวกเขาไม่ได้เลี่ยง ชื่อนั้นแค่หายไปแล้ว' }
    ], onEnter: afterChapter1 }),

  // ------------------------------------------------ Chapter 2: the man the Elder knew
  scene('ch2_elder_answers', 2, ['"He Was a Boy From Here"', '"เขาเป็นเด็กของที่นี่"'], 'elder', ['elder_hall', 'darkness', 'mystery'],
    ['"He was a boy from here," the Elder says slowly. "The cleverest I ever taught. His sister died of a fever, thirty years ago, while he was away. He never forgave anyone for it. Grief can do that."\n\nHe looks at his hands. "Bring the Heart to me. Do not let anybody else hold it. That is all I ask of you."',
      '"เขาเป็นเด็กของที่นี่" ผู้เฒ่าพูดช้าๆ "ฉลาดที่สุดเท่าที่ข้าเคยสอนมา น้องสาวเขาตายเพราะไข้เมื่อสามสิบปีก่อน ตอนที่เขาไม่อยู่ เขาไม่เคยยกโทษให้ใครเลย ความโศกทำกับคนได้ถึงขนาดนั้น"\n\nเขามองมือตัวเอง "นำหัวใจดาราจักรมาให้ข้า อย่าให้ใครอื่นถือมัน ข้าขอเจ้าแค่เรื่องเดียว"'],
    [
      go('c_answers_promise', ['Give him your word', 'รับปากเขา'], 'ch2_citadel_expedition_start',
        beat(['He is so relieved that he pays you in advance.', 'เขาโล่งใจเสียจนจ่ายเงินให้คุณล่วงหน้า'], { gold: 80, rep: { village: 5 }, flags: { promisedHeart: true } })),
      roll('c_answers_fever', ['"What kind of fever?"', '"ไข้อะไร"'], 'wis', 12, 'ch2_citadel_expedition_start', 'ch2_citadel_expedition_start', {
        success: beat(['"I do not remember," says the man who has just remembered the year. No healer was ever called. You are sure of it, and he can see that you are.', '"ข้าจำไม่ได้" ชายที่เพิ่งจำปีได้แม่นยำตอบ ไม่เคยมีใครตามหมอมาดูนาง คุณมั่นใจ และเขาก็เห็นว่าคุณมั่นใจ'], { xp: 50, flags: { feverLie: true, suspectElder: true } }),
        failure: beat(['"The kind that kills," he says, and the whole council looks at you as if you had spat on the floor.', '"ไข้ที่ทำให้คนตาย" เขาตอบ แล้วคนทั้งสภาก็มองคุณเหมือนคุณเพิ่งถ่มน้ำลายลงพื้น'], { rep: { village: -6 } })
      })
    ]),

  scene('ch2_study', 2, ['The Room Behind the Throne', 'ห้องหลังบัลลังก์'], 'dm', ['hidden_study', 'clear', 'mystery'],
    ['Behind the throne is the only warm room in the citadel. One bed, one lamp. The walls are covered in drawings of the same girl, and in each one her face is a little less clear than in the last.\n\nA notebook lies open on the desk. "She liked plums. She liked plums. She liked plums," down to the bottom of the page, like a man holding a door shut. Beside it lies a very old letter, sealed with a star in chains.',
      'หลังบัลลังก์มีห้องเล็กๆ ห้องเดียวในปราการที่อบอุ่น เตียงหนึ่งหลัง ตะเกียงหนึ่งดวง ผนังติดรูปวาดเด็กสาวคนเดียวกันเต็มไปหมด แต่ละรูปหน้าเลือนกว่ารูปก่อนหน้าเล็กน้อย\n\nบนโต๊ะมีสมุดกางค้างไว้ "นางชอบลูกพลัม นางชอบลูกพลัม นางชอบลูกพลัม" เขียนซ้ำจนสุดหน้า เหมือนคนที่กำลังดันประตูไม่ให้เปิด ข้างกันมีจดหมายเก่ามากฉบับหนึ่ง ตราผนึกเป็นรูปดวงดาวถูกล่ามโซ่'],
    [
      go('c_study_letter', ['Read the letter', 'อ่านจดหมาย'], 'ch2_heart_choice',
        beat(['"To the keeper of the well at Eldermoor. What you are singing to is not a demon. I know, because I am the one who pulled it down. Come to me before it wakes. Mal\'Zul, under the old mine."\n\nIt is addressed to the Elder. It is four hundred years old.', '"ถึงผู้เฝ้าบ่อแห่งเอลเดอร์มัวร์ สิ่งที่ท่านร้องเพลงกล่อมอยู่ไม่ใช่ปีศาจ ข้ารู้ เพราะข้าคือคนที่ดึงมันลงมา มาหาข้าก่อนที่มันจะตื่น ลงชื่อ มัลซูล ใต้เหมืองเก่า"\n\nจดหมายจ่าหน้าถึงผู้เฒ่า และมันเขียนเมื่อสี่ร้อยปีก่อน'], { xp: 60, flags: { lichLetter: true, suspectElder: true } })),
      go('c_study_book', ['Take the notebook. Somebody should remember her', 'เก็บสมุดไว้ ควรมีใครสักคนจำนางได้'], 'ch2_heart_choice',
        beat(['Thirty years of small things. She was afraid of geese. She sang badly. She was called Ysolde, and every ten pages he had written it again in larger letters.', 'เรื่องเล็กๆ น้อยๆ สามสิบปี นางกลัวห่าน นางร้องเพลงไม่เพราะ นางชื่ออิโซลเดอ และทุกๆ สิบหน้า เขาเขียนชื่อนั้นซ้ำด้วยตัวหนังสือที่ใหญ่ขึ้น'], { corruption: -5, relation: { boran: 8, aria: 5, eldor: 5 }, flags: { malakorBook: true, malakorTruth: true } })),
      go('c_study_rob', ['Look for the money instead', 'หาของมีค่าดีกว่า'], 'ch2_heart_choice',
        beat(['A loose floorboard, 160 gold, and a child\'s ribbon that you put back.', 'แผ่นกระดานหลวมๆ เงิน 160G และริบบิ้นเด็กผู้หญิงหนึ่งเส้น ซึ่งคุณวางคืนไว้ที่เดิม'], { gold: 160, relation: { mira: 5, aria: -4 } })),
      go('c_study_crown', ['Prise your own shard out of the crown on the desk', 'แกะเศษผลึกที่คุณเคยขายออกจากมงกุฎบนโต๊ะ'], 'ch2_heart_choice',
        beat(['So that was who the hooded buyer worked for. The shard jumps into your hand like a dog that has been left outside.', 'คนสวมฮู้ดที่ริมป่าซื้อไปให้เขานี่เอง เศษผลึกกระโดดเข้ามือคุณเหมือนหมาที่ถูกทิ้งไว้นอกบ้าน'], { items: { aether_crystal_shard: 1 }, corruption: 2, flags: { shardSold: false } }), { requiredCondition: flag('shardSold') })
    ], { echoes: [
      { when: any(flag('malakorFree'), flag('malakorJailed')), en: 'Malakor waits outside the door and will not come in. "Take what you like," he says. "I remember her now. I could not, with the Heart in the room."', th: 'มาลาคอร์ยืนรออยู่นอกประตู ไม่ยอมเข้ามา "อยากได้อะไรก็หยิบไป" เขาว่า "ตอนนี้ข้าจำนางได้แล้ว ตอนที่หัวใจดวงนั้นอยู่ ข้าจำไม่ได้"' },
      { when: flag('feverLie'), en: 'None of the drawings show her ill.', th: 'ไม่มีรูปไหนวาดตอนที่นางป่วยเลย' }
    ] }),

  // ------------------------------------------------ Below the citadel: who brought the star down
  scene('under_stair_1', 2, ['The Winding Hall', 'โถงกว้านโซ่'], 'dm', ['winch_hall', 'darkness', 'mystery'],
    ['The stairway ends in a hall of winches, each as tall as a house. Chains as thick as a horse run up through the roof, toward a sky that has not been there for four hundred years. Between them hang nets of silver wire.\n\nNobody goes fishing on top of a mountain. Two suits of armour are still turning the largest winch, and it is still turning nothing.',
      'บันไดสิ้นสุดที่โถงซึ่งเต็มไปด้วยกว้าน แต่ละตัวสูงเท่าบ้าน โซ่หนาเท่าลำตัวม้าทอดขึ้นไปทะลุเพดาน สู่ท้องฟ้าที่ไม่ได้อยู่ตรงนั้นมาสี่ร้อยปีแล้ว ระหว่างโซ่มีตาข่ายถักจากลวดเงิน\n\nไม่มีใครขึ้นมาจับปลาบนยอดเขา ชุดเกราะสองตัวยังหมุนกว้านตัวใหญ่ที่สุดอยู่ และมันก็ยังไม่ได้ดึงอะไรขึ้นมา'],
    [
      fight('c_under_fight', ['Stop the armour', 'หยุดชุดเกราะพวกนั้น'], ['living_armor', 'living_armor'], 'under_stair_2', { after: { success: beat(['Inside the breastplates are pay slips. They are four hundred years overdue.', 'ในเกราะอกมีใบค่าจ้างสอดอยู่ มันค้างจ่ายมาสี่ร้อยปีแล้ว'], { gold: 90 }) } }),
      roll('c_under_relieve', ['Bark an order: "Shift is over!"', 'ตะโกนสั่ง: "หมดกะแล้ว!"'], 'cha', 13, 'under_stair_2', 'under_stair_1_caught', {
        success: beat(['The winch stops. Both helmets turn to each other. Then they lie down side by side on the floor, and are only metal.', 'กว้านหยุดหมุน หมวกเหล็กทั้งสองหันมองกัน แล้วพวกมันก็นอนลงเคียงกันบนพื้น กลายเป็นแค่เหล็กธรรมดา'], { xp: 90, relation: { aria: 6, boran: 6 } }),
        failure: beat(['Your accent is wrong by four centuries.', 'สำเนียงคุณผิดไปสี่ร้อยปี'])
      }),
      go('c_under_golem', ['Let the Runegolem take their place at the winch', 'ให้โกเลมศิลาไปหมุนกว้านแทน'], 'under_stair_2',
        beat(['It turns the winch once, the other way. Somewhere far above, a chain goes slack for the first time.', 'มันหมุนกว้านหนึ่งรอบ แต่หมุนกลับทาง ไกลขึ้นไปข้างบน โซ่เส้นหนึ่งหย่อนลงเป็นครั้งแรก'], { xp: 70, mp: 10 }), { requiredCondition: flag('golemAlly') })
    ]),
  scene('under_stair_1_caught', 2, ['Night Shift', 'กะดึก'], 'dm', ['winch_hall', 'darkness', 'combat'],
    ['The armour lets go of the winch. It has been waiting a long time for somebody to blame.', 'ชุดเกราะปล่อยมือจากกว้าน พวกมันรอคนมารับผิดชอบเรื่องนี้มานานแล้ว'],
    [fight('c_under_caught_fight', ['Defend yourself', 'ป้องกันตัว'], ['living_armor', 'living_armor'], 'under_stair_2', { opening: 'ambushed' }),
      go('c_under_caught_net', ['Drop a silver net on them and run', 'ปล่อยตาข่ายเงินลงมาคลุมแล้ววิ่ง'], 'under_stair_2', beat(['It was made to hold something much stronger. A chain catches your shoulder on the way out.', 'มันถูกทำมาเพื่อจับสิ่งที่แข็งแรงกว่านี้มาก ระหว่างหนีมีโซ่เหวี่ยงโดนไหล่คุณ'], { hp: -9 }))]),
  scene('under_stair_2', 2, ['The Painted Wall', 'กำแพงภาพวาด'], 'dm', ['winch_hall', 'aether_sparks', 'mystery'],
    ['The next landing is one long painting. A king asks for a lamp that never goes out. A young astronomer draws a circle around a star. The nets go up. The star comes down in three pieces: the smallest into a forest, the brightest into the chains, and the largest under a green hill.\n\nThe last picture has been scraped away. At the bottom is the astronomer\'s signature: Mal\'Zul.',
      'ชานพักถัดไปคือภาพวาดยาวเหยียดภาพเดียว พระราชาขอตะเกียงที่ไม่มีวันดับ นักดาราศาสตร์หนุ่มวาดวงกลมล้อมดาวดวงหนึ่ง ตาข่ายถูกเหวี่ยงขึ้นไป แล้วดาวก็ร่วงลงมาเป็นสามชิ้น ชิ้นเล็กที่สุดตกในป่า ชิ้นที่สว่างที่สุดติดอยู่ในโซ่ ชิ้นใหญ่ที่สุดจมลงใต้เนินเขาสีเขียว\n\nภาพสุดท้ายถูกขูดทิ้ง ที่มุมล่างมีลายเซ็นของนักดาราศาสตร์: มัลซูล'],
    [
      roll('c_under_sums', ['Work through the astronomer\'s sums beside the picture', 'ไล่อ่านสมการของนักดาราศาสตร์ข้างภาพ'], 'int', 13, 'under_stair_3', 'under_stair_3', {
        success: beat(['It is all here, written backwards: how it came down, and so how it could go up. It would need every piece of itself, and somebody to let go of it.', 'ทุกอย่างอยู่ตรงนี้ แค่ต้องอ่านย้อนกลับ มันลงมาได้อย่างไร มันก็กลับขึ้นไปได้อย่างนั้น ขอเพียงมีชิ้นส่วนครบทุกชิ้น และมีใครสักคนยอมปล่อยมือ'], { xp: 120, skillPoints: 1, flags: { starTruth: true } }),
        failure: beat(['Halfway down, the numbers start to look back at you.', 'อ่านไปได้ครึ่งทาง ตัวเลขก็เริ่มมองคุณกลับ'], { corruption: 4, mp: -5 })
      }),
      go('c_under_rubbing', ['Rub charcoal over the scraped picture', 'เอาถ่านฝนลงบนภาพที่ถูกขูด'], 'under_stair_3',
        beat(['A hill, a hole full of light, and a boy of about twenty-six with a shepherd\'s staff, walking down into it. You know the way he holds that staff.', 'เนินเขา หลุมที่เต็มไปด้วยแสง และหนุ่มเลี้ยงแกะวัยราวยี่สิบหกกำลังเดินลงไปหามัน คุณเคยเห็นท่าจับไม้เท้าแบบนั้นมาก่อน'], { xp: 60, flags: { sawShepherd: true, suspectElder: true } })),
      go('c_under_silver', ['Cut down the silver nets and take them', 'ตัดตาข่ายเงินไปขาย'], 'under_stair_3',
        beat(['It takes an hour and ruins a good knife. Whatever it once held, it is worth 220 gold.', 'ใช้เวลาไปหนึ่งชั่วโมงกับมีดดีๆ หนึ่งเล่ม ไม่ว่ามันเคยจับอะไรไว้ ตอนนี้มันมีค่า 220G'], { gold: 220, relation: { mira: 6, eldor: -6 } }))
    ]),
  scene('under_stair_3', 2, ['What the Net Kept', 'สิ่งที่ยังติดตาข่าย'], 'dm', ['starwell', 'aether_sparks', 'peaceful'],
    ['One net is still full. Tangled at the bottom of it is a crumb of light no bigger than a sparrow. It has been trying to climb out for four hundred years, and it has worn a groove in the wire.\n\nIt sees you, and goes very still.',
      'มีตาข่ายผืนหนึ่งยังไม่ว่าง ก้นตาข่ายมีเศษแสงตัวเท่านกกระจอกติดอยู่ มันพยายามปีนออกมาตลอดสี่ร้อยปี จนลวดสึกเป็นร่อง\n\nพอมันเห็นคุณ มันก็นิ่งสนิท'],
    [
      go('c_crumb_free', ['Open the net', 'เปิดตาข่าย'], 'village_hub',
        beat(['It bumps against your nose, as light as a moth, and shoots away to the south. It knows exactly where it is going. Somebody down there is going to be told about you.', 'มันชนปลายจมูกคุณเบาๆ เหมือนผีเสื้อกลางคืน แล้วพุ่งไปทางใต้ มันรู้ว่าจะไปไหน และที่นั่น จะมีใครบางคนได้ฟังเรื่องของคุณ'], { corruption: -10, xp: 80, relation: { all: 4 }, flags: { freedCrumb: true } })),
      go('c_crumb_eat', ['Close your hand, and swallow it', 'กำมือ แล้วกลืนมันลงไป'], 'village_hub',
        beat(['It tastes of the first cold morning of the year. For a week you never need a lamp. At night you hear something looking for it.', 'รสมันเหมือนเช้าแรกที่อากาศหนาวของปี ตลอดสัปดาห์คุณไม่ต้องใช้ตะเกียง และทุกคืนคุณได้ยินบางสิ่งกำลังตามหามัน'], { skillPoints: 2, mp: 20, corruption: 10, relation: { boran: -6, grok: -6 }, flags: { ateCrumb: true } })),
      go('c_crumb_jar', ['Carry it home in a lantern', 'ใส่ตะเกียงกลับบ้าน'], 'village_hub',
        beat(['It gives a good light. It always leans toward the well.', 'มันให้แสงสว่างดีมาก และเอนไปทางบ่อน้ำเสมอ'], { items: { everburning_crystal: 1 }, corruption: 3 }))
    ]),

  // ------------------------------------------------ Chapter 3: the night they got up
  scene('ch3_opening', 3, ['The Night They Got Up', 'คืนที่พวกเขาลุกขึ้นเดิน'], 'dm', ['eldermoor_village', 'mist', 'mystery'],
    ['You wake because it is too quiet. In the square six people in nightshirts are standing around the old well. Their eyes are shut, and they are smiling. After a while they all turn and go home to bed. In the morning not one of them remembers it.\n\nOver the chapel roof there is a thin white scratch in the sky. It does not move with the clouds. What happened in the citadel has not put anything to sleep. Something has woken up.',
      'คุณตื่นเพราะมันเงียบเกินไป กลางลานมีคนหกคนในชุดนอนยืนล้อมบ่อน้ำเก่า หลับตา และยิ้มอยู่ ผ่านไปครู่หนึ่ง ทุกคนก็หันหลังเดินกลับไปนอน พอเช้าขึ้น ไม่มีใครจำได้เลยสักคน\n\nเหนือหลังคาโบสถ์มีรอยขีดสีขาวบางๆ บนฟ้า มันไม่ลอยไปกับเมฆ สิ่งที่เกิดขึ้นในปราการไม่ได้ทำให้อะไรหลับลงเลย มีบางอย่างตื่นขึ้นแล้วต่างหาก'],
    [
      go('c_ch3_elder', ['Ask the Elder who Mal\'Zul is', 'ไปถามผู้เฒ่าว่ามัลซูลคือใคร'], 'village_hub',
        beat(['"Do not go down that mine." It is the first time he has ever told you not to go somewhere. He says it too fast, and he says it twice.', '"อย่าลงไปในเหมืองนั่น" นี่เป็นครั้งแรกที่เขาห้ามคุณไปไหน เขาพูดเร็วเกินไป และพูดซ้ำสองรอบ'], { xp: 60, flags: { elderForbade: true, suspectElder: true } })),
      roll('c_ch3_watch', ['Hide by the well the next night, and watch', 'ซุ่มดูข้างบ่อน้ำในคืนถัดมา'], 'wis', 12, 'village_hub', 'village_hub', {
        success: beat(['An hour before dawn the Elder comes out alone, sits down on the rim, and sings into the dark. He is not a good singer. You go home knowing the tune by heart.', 'หนึ่งชั่วโมงก่อนฟ้าสาง ผู้เฒ่าออกมาคนเดียว นั่งลงบนขอบบ่อ แล้วร้องเพลงลงไปในความมืด เขาร้องไม่เก่งเลย คุณกลับบ้านพร้อมกับจำทำนองนั้นได้ขึ้นใจ'], { xp: 90, flags: { heardElderSing: true, knowsLullaby: true, suspectElder: true } }),
        failure: beat(['You wake up standing beside the well with your eyes shut. Somebody has put a blanket around you. It smells of the Elder\'s pipe.', 'คุณรู้สึกตัวอีกทีก็ยืนหลับตาอยู่ข้างบ่อน้ำ มีคนเอาผ้าห่มมาคลุมให้ มันมีกลิ่นยาสูบของผู้เฒ่า'], { corruption: 4, flags: { starSawYou: true } })
      }),
      go('c_ch3_bells', ['Tie a bell to each of the six doors, and organise a watch', 'ผูกกระดิ่งไว้ที่ประตูทั้งหกบ้าน แล้วจัดเวรเฝ้า'], 'village_hub',
        beat(['The next night, at three o\'clock, six bells ring at once. Six people wake up on their own doorsteps, very embarrassed.', 'คืนถัดมาตอนตีสาม กระดิ่งหกใบดังพร้อมกัน คนหกคนสะดุ้งตื่นอยู่หน้าประตูบ้านตัวเอง และเขินกันมาก'], { rep: { village: 15 }, relation: { aria: 6, tomas: 6 }, flags: { bellsOnDoors: true } }))
    ], { echoes: [
      { when: flag('lichLetter'), en: 'You take out the letter from Malakor\'s desk. "Come to me before it wakes." Mal\'Zul, under the old mine.', th: 'คุณหยิบจดหมายจากโต๊ะของมาลาคอร์ขึ้นมา "มาหาข้าก่อนที่มันจะตื่น" มัลซูล ใต้เหมืองเก่า' },
      { when: all(not(flag('lichLetter')), alone), en: 'Valdis comes over with an old envelope that her people found in the citadel. The seal is a star in chains. "Mal\'Zul," she says. "Court astronomer of Astralis. Buried under the old mine. The letter was addressed to your Elder."', th: 'วัลดิสเดินมาพร้อมซองจดหมายเก่าที่คนของเธอเจอในปราการ ตราผนึกเป็นรูปดวงดาวถูกล่ามโซ่ "มัลซูล" เธอบอก "นักดาราศาสตร์หลวงแห่งแอสตราลิส หลุมศพอยู่ใต้เหมืองเก่า จดหมายฉบับนี้จ่าหน้าถึงผู้เฒ่าของพวกเจ้า"' },
      { when: flag('pactMalakor'), en: 'The black ring on your wrist grows tight. "It feels me drinking," says Malakor\'s voice. "Ask the man who pulled it down. Mal\'Zul. Under the old mine."', th: 'วงสีดำที่ข้อมือคุณรัดแน่นขึ้น "มันรู้สึกตัวแล้วว่าข้ากำลังดื่ม" เสียงมาลาคอร์ดังขึ้น "ไปถามคนที่ดึงมันลงมาสิ มัลซูล ใต้เหมืองเก่า"' },
      { when: flag('sealVillage'), en: 'All six of them live on the street with the new blue fountain. They have been drinking from it.', th: 'ทั้งหกคนอยู่บนถนนสายที่มีน้ำพุสีครามแห่งใหม่ พวกเขาดื่มน้ำจากมันทุกวัน' },
      { when: flag('promisedHeart'), en: 'The Elder watched them from his window. When he saw you looking, he drew the curtain.', th: 'ผู้เฒ่ามองพวกเขาจากหน้าต่าง พอเห็นว่าคุณมองอยู่ เขาก็รูดม่านปิด' },
      { when: flag('wroteLinna'), en: 'Marta is awake too, standing in her doorway with one finger on the carved name. She is the only one on that street who did not get up smiling.', th: 'มาร์ธาก็ตื่นอยู่ นางยืนที่ประตูบ้าน นิ้วแตะอยู่บนชื่อที่สลักไว้ ทั้งถนนสายนั้น มีนางคนเดียวที่ไม่ได้ลุกขึ้นมายิ้ม' }
    ] }),

  // ------------------------------------------------ Barnaby's crate
  scene('crate_opened', 1, ['What Was in the Crate', 'ของในหีบ'], 'barnaby', ['merchant_stall', 'clear', 'tension'],
    ['The lid is already loose. Under the wool are twenty glass tubes, and in each of them a splinter of blue light is blinking.\n\nBarnaby goes the colour of cheese. "The Black Hollow people pay three times the rate," he whispers. "I was only to send it on north. I did not ask. I should have asked."',
      'ฝาหีบหลวมอยู่แล้ว ใต้ผ้าขนสัตว์มีหลอดแก้วยี่สิบหลอด แต่ละหลอดมีเศษแสงสีครามกะพริบอยู่ข้างใน\n\nบาร์นาบีหน้าซีดเป็นชีส "คนของแบล็คฮอลโลว์จ่ายค่าขนสามเท่า" เขากระซิบ "ข้าแค่ต้องส่งต่อขึ้นเหนือ ข้าไม่ได้ถาม ข้าควรจะถาม"'],
    [
      go('c_turn_in_cargo', ['Help him get rid of the tubes, and give him the rest of his goods', 'ช่วยเขาทำลายหลอดแก้ว แล้วคืนของที่เหลือให้เขา'], 'merchant_cargo_turned_in'),
      go('c_turn_in_cargo_syndicate', ['Take the tubes to the Syndicate\'s man yourself', 'เอาหลอดแก้วไปส่งให้คนของสมาคมเงามืดเอง'], 'cargo_syndicate_sold', undefined, { effects: { flags: { soldTubes: true } } }),
      go('c_turn_in_cargo_guild', ['Hand the crate over to the Guild as evidence', 'ส่งหีบทั้งใบให้กิลด์เป็นหลักฐาน'], 'cargo_guild_turned_in')
    ])
];

/** Choices these chapters add to scenes that are written elsewhere. */
export const CHAPTER_CHOICES: Record<string, StoryChoice[]> = {
  dungeon_crypt_success: [
    go('c_crypt_coffin', ['Read the name on the empty coffin', 'อ่านชื่อบนโลงที่ว่างเปล่า'], 'guild_outpost_arrival',
      beat(['"Corin, first of the Wellkeepers, 24 years old. He went down so that nobody else would have to." The date is four hundred years ago. The coffin has never been used.', '"โคริน ผู้เฝ้าบ่อคนแรก อายุ 24 เขาลงไปเพื่อให้คนอื่นไม่ต้องลง" วันที่คือเมื่อสี่ร้อยปีก่อน โลงนี้ไม่เคยถูกใช้'], { xp: 60, flags: { corinTomb: true } }))
  ],
  ch2_citadel_expedition_start: [
    go('c_ch2_who', ['"You know this man very well."', '"ท่านรู้จักชายคนนี้ดีเหลือเกิน"'], 'ch2_elder_answers', undefined, { requiredCondition: not(seen('ch2_elder_answers')) })
  ],
  ch2_ritual_chamber: [
    roll('c_malakor_fever', ['"He told me that she died of a fever."', '"เขาบอกข้าว่านางตายเพราะไข้"'], 'cha', 12, 'ch2_malakor_yields', 'ch2_malakor_refuses', {
      success: beat(['The spears stop in the air. "A fever," says Malakor. He starts to laugh, and then it is not laughing. "He cannot even write it down properly."', 'หอกทุกเล่มหยุดค้างกลางอากาศ "ไข้" มาลาคอร์ทวนคำ เขาเริ่มหัวเราะ แล้วมันก็ไม่ใช่เสียงหัวเราะอีกต่อไป "แม้แต่จะบอกความจริงเขาก็ยังไม่กล้า"'], { xp: 380, gold: 80, flags: { chapter2Cleared: true, astralHeartAcquired: true, malakorTruth: true } }),
      failure: beat(['"And you believed him," says Malakor.', '"แล้วเจ้าก็เชื่อ" มาลาคอร์ว่า'], { hp: -4 })
    }, { requiredCondition: all(flag('feverLie'), not(flag('malakorTruth'))) })
  ],
  broken_seal_chamber_core: [
    go('c_seal_decision_home', ['Break the rings, and let the light run home by itself', 'ทุบวงแหวน ปล่อยให้แสงไหลกลับไปหาเจ้าของ'], 'guild_outpost_arrival',
      beat(['It pours away through the rock, south and down, and it sounds like a child running. Nobody pays you for this. Valdis wants to know where the seal went.', 'แสงไหลหายไปในหิน ลงใต้และลึกลงไป เสียงเหมือนเด็กวิ่ง ไม่มีใครจ่ายเงินให้คุณเรื่องนี้ และวัลดิสอยากรู้มากว่าผนึกหายไปไหน'], { xp: 200, corruption: -10, rep: { guild: -8 }, flags: { sealHome: true } }),
      { lockedReason: needs(any(flag('heardCrystal'), flag('wardenTruth'), flag('starTruth'), flag('corinTomb'), flag('sangToStar')), 'You do not know whose light this is yet', 'คุณยังไม่รู้ว่าแสงนี้เป็นของใคร') })
  ],
  ch4_evacuation: [
    go('c_evac_bells', ['Ring the six bells you tied to their doors', 'สั่นกระดิ่งหกใบที่คุณเคยผูกไว้หน้าบ้านพวกเขา'], 'ch4_hall',
      beat(['They have woken up to that sound every night for a week. Six people blink, look down at their nightshirts, and go red.', 'พวกเขาตื่นเพราะเสียงนี้ทุกคืนมาทั้งสัปดาห์ คนหกคนกะพริบตา ก้มมองชุดนอนตัวเอง แล้วหน้าแดง'], { xp: 100, rep: { village: 15 }, relation: { all: 3 }, flags: { sixSaved: true } }), { requiredCondition: flag('bellsOnDoors') })
  ],
  ch4_well: [
    go('c_well_malakor', ['Nod to the thin man who is sitting on the rim of the well', 'พยักหน้าให้ชายผอมที่นั่งอยู่ตรงขอบบ่อ'], 'ch4_elder',
      beat(['Malakor has a green ribbon around his hand. "I dug a tunnel to this place once," he says. "I stopped one stone short." He walks up to the smiling ones and talks to them quietly until they step aside.', 'มาลาคอร์พันริบบิ้นสีเขียวไว้รอบมือ "ข้าเคยขุดอุโมงค์มาถึงที่นี่" เขาว่า "แล้วหยุดก่อนถึงแค่หินก้อนเดียว" เขาเดินไปหาเหล่าผู้ที่ยิ้มอยู่ แล้วคุยกับพวกเขาเบาๆ จนทุกคนหลีกทางให้'], { mp: 20, xp: 60, flags: { malakorAtWell: true, sixSaved: true } }), { requiredCondition: flag('malakorFree') })
  ],
  ch4_elder: [
    go('c_elder_marta', ['Step aside for Marta, who has followed you down', 'หลีกทางให้มาร์ธา ที่เดินตามคุณลงมา'], 'ch4_elder_yields',
      beat(['She does not shout. "Linna talks in her sleep," she tells him. "Did you know that?" He did not know. Forty people, and he never asked a single one of them anything.', 'นางไม่ได้ตะโกน "ลินนาชอบละเมอพูด" นางบอกเขา "ท่านรู้ไหม" เขาไม่รู้ สี่สิบคน และเขาไม่เคยถามอะไรใครสักคนเดียว'], { xp: 220, corruption: -5, flags: { elderYielded: true, martaSpoke: true } }), { requiredCondition: flag('wroteLinna') }),
    roll('c_elder_plums', ['"Ysolde liked plums. She was afraid of geese."', '"อิโซลเดอชอบลูกพลัม นางกลัวห่าน"'], 'cha', 11, 'ch4_elder_yields', 'ch4_elder_refuses', {
      success: beat(['He puts a hand over his eyes. "I used to chase the geese away for her," he says at last. "I had forgotten. I did not think that I could forget."', 'เขายกมือปิดตา "ข้าเคยไล่ห่านให้นาง" ในที่สุดเขาก็พูด "ข้าลืมไปแล้ว ข้าไม่นึกเลยว่าข้าจะลืมได้"'], { xp: 190, relation: { all: 4 }, flags: { elderYielded: true } }),
      failure: beat(['"Do not tell me about them," he says. "Please."', '"อย่าเล่าเรื่องของพวกเขาให้ข้าฟัง" เขากล่าว "ขอร้อง"'], { mp: -5 })
    }, { requiredCondition: flag('malakorBook') })
  ],
  village_hub: [
    { ...go('c_empty_houses', ['Look at the four houses that stand empty', 'ไปดูบ้านสี่หลังที่คนหายไป'], 'ch1_empty_houses'), group: 'story', requiredCondition: all(not(chapter1Done), not(seen('ch1_empty_houses')), seen('elder_quest_accepted')) },
    { ...go('c_go_under_stair', ['Go back to the stairway under the citadel: who brought the star down?', 'กลับไปที่บันไดใต้ปราการ: ใครเป็นคนดึงดาวลงมา'], 'under_stair_1'), group: 'side', requiredCondition: all(chapter2Done, alone, not(seen('under_stair_3')), not(flag('storyEnded'))) },
    { ...go('c_go_toxic_mine', ['Go down the old mine and find Mal\'Zul, who pulled the star down', 'ลงเหมืองเก่า ไปหามัลซูล ผู้ดึงดาวลงมา'], 'toxic_cavern_entrance'), group: 'story', requiredCondition: all(chapter2Done, not(chapter3Done), seen('ch3_opening')) }
  ]
};
