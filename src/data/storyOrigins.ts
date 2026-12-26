/**
 * Where a hero's story begins. Folk decides the country, temperament decides which of its two places;
 * every road then meets at the last campfire before Eldermoor.
 */

import { GameSaveData, RaceId, SceneBackgroundType, StoryChoice, StoryNode } from '../types/game';
import { all, any, beat, Check, fight, flag, go, not, roll, scene } from './storyKit';

type Text = [en: string, th: string];

/** People who meet trouble head on start in one place, people who watch first in the other. */
const BOLD = ['brave', 'cunning', 'stubborn', 'hotblooded'];
export type Side = 'bold' | 'quiet';
export const sideOf = (temperId?: string): Side => (temperId && !BOLD.includes(temperId) ? 'quiet' : 'bold');
export const originNodeId = (raceId: RaceId, temperId?: string) => `origin_${raceId}_${sideOf(temperId)}`;

const folk = (id: RaceId): Check => s => s.player.raceId === id;
const temper = (id: string): Check => (s: GameSaveData) => s.player.temperId === id;

const skip = (raceId: RaceId, side: Side) => go(`c_origin_skip_${raceId}_${side}`, ['(Skip the journey: go straight to Eldermoor)', '(ข้ามการเดินทาง ไปที่เอลเดอร์มัวร์เลย)'], 'intro_arrival');

const start = (raceId: RaceId, side: Side, name: Text, look: [SceneBackgroundType, StoryNode['weather'], StoryNode['bgmMood']], text: Text, choices: StoryChoice[]): StoryNode =>
  scene(`origin_${raceId}_${side}`, 1, name, 'dm', look, text, [...choices, skip(raceId, side)]);

const road = (raceId: RaceId) => `origin_road_${raceId}`;

export const ORIGIN_SCENES: StoryNode[] = [
  // ------------------------------------------------ Human
  start('human', 'bold', ['The Toll Bridge', 'สะพานเก็บค่าผ่านทาง'], ['toll_bridge', 'mist', 'tension'],
    ['You have guarded this bridge for a whole summer, and today is your last day. Your pay is short by half. The sergeant says that it is a tax. He is wearing new boots.\n\nBehind him a man in a hood is walking a covered cart across without paying anything at all.',
      'คุณเฝ้าสะพานนี้มาตลอดฤดูร้อน วันนี้เป็นวันสุดท้าย ค่าจ้างหายไปครึ่งหนึ่ง นายกองบอกว่าเป็นภาษี เขาใส่รองเท้าคู่ใหม่\n\nข้างหลังเขา ชายสวมฮู้ดกำลังลากเกวียนมีผ้าคลุมข้ามสะพานไปโดยไม่จ่ายสักเหรียญ'],
    [
      fight('c_human_bold_cart', ['Stop the cart, as you were paid to do', 'หยุดเกวียนคันนั้น ตามที่ถูกจ้างมา'], ['bandit_scout'], road('human'), { enemyHpPct: 0.7,
        after: { success: beat(['Under the cover is a crate of empty glass tubes, packed in straw for a long trip north. The driver\'s purse makes up your wages.', 'ใต้ผ้าคลุมมีลังหลอดแก้วเปล่า ห่อฟางไว้เตรียมส่งขึ้นเหนือ ถุงเงินของคนขับชดเชยค่าจ้างคุณได้พอดี'], { gold: 30, xp: 15 }) } }),
      roll('c_human_bold_pay', ['Look at the sergeant\'s boots until he gets uncomfortable', 'จ้องรองเท้านายกองจนเขาอึดอัด'], 'cha', 11, road('human'), road('human'), {
        success: beat(['He pays you. Then he pays you a little more, so that you will stop.', 'เขาจ่ายให้ แล้วจ่ายเพิ่มอีกนิดเพื่อให้คุณเลิกจ้อง'], { gold: 45 }),
        failure: beat(['He looks at yours. He has you thrown off the bridge, but not into the deep part.', 'เขามองรองเท้าคุณกลับ แล้วสั่งโยนคุณลงจากสะพาน แต่ก็เลือกตรงน้ำตื้นให้'], { hp: -3, xp: 10 }) })
    ]),
  start('human', 'quiet', ['The Bean Field', 'ไร่ถั่วริมแม่น้ำ'], ['bean_field', 'clear', 'mystery'],
    ['The beans came up in one night, all of them, as high as your waist. The neighbours call it a blessing. You have been awake since, because the leaves glow a little when nobody is talking.\n\nThe stream that waters your field comes down from the highlands. From Eldermoor.',
      'ถั่วทั้งไร่งอกขึ้นมาในคืนเดียว สูงถึงเอว เพื่อนบ้านบอกว่าเป็นพร แต่คุณนอนไม่หลับมาตั้งแต่คืนนั้น เพราะเวลาไม่มีใครพูด ใบมันจะเรืองแสงนิดๆ\n\nลำธารที่รดไร่ของคุณไหลลงมาจากที่ราบสูง จากเอลเดอร์มัวร์'],
    [
      go('c_human_quiet_eat', ['Cook a pot of them. Somebody has to find out', 'ต้มกินหนึ่งหม้อ ต้องมีใครสักคนลอง'], road('human'),
        beat(['They are delicious. That night you forget the name of your dog until morning.', 'อร่อยมาก แต่คืนนั้นคุณลืมชื่อหมาของตัวเองไปจนถึงเช้า'], { fullRest: true, xp: 10, corruption: 2 })),
      go('c_human_quiet_burn', ['Cut down the crop and burn it', 'ถางทั้งไร่แล้วเผาทิ้ง'], road('human'),
        beat(['It costs you the winter. Your neighbours do not understand, but one of them packs you food for the road.', 'มันแลกกับเสบียงทั้งหน้าหนาว เพื่อนบ้านไม่เข้าใจ แต่มีคนหนึ่งห่อข้าวให้คุณติดตัวไป'], { corruption: -3, items: { trail_rations: 2 } }))
    ]),
  scene('origin_road_human', 1, ['The Crossroads Inn', 'โรงเตี๊ยมตรงสี่แยก'], 'dm', ['tavern_warm', 'clear', 'peaceful'],
    ['The inn at the crossroads has a wall for notices: a lost cow, a cheap plough, a wedding. In the middle, in a careful old hand: "People missing. Eldermoor. Will pay."\n\nYou are not the only one reading it. A cook, a pedlar and a girl of about ten all look at you, as if you had already said yes.',
      'โรงเตี๊ยมตรงสี่แยกมีผนังไว้ติดประกาศ วัวหาย คันไถราคาถูก งานแต่งงาน และตรงกลาง ด้วยลายมือคนแก่ที่บรรจงเขียน "คนหาย หมู่บ้านเอลเดอร์มัวร์ มีค่าจ้าง"\n\nคุณไม่ได้อ่านอยู่คนเดียว แม่ครัว พ่อค้าเร่ และเด็กผู้หญิงวัยราวสิบขวบมองมาที่คุณ เหมือนคุณตอบตกลงไปแล้ว'],
    [
      go('c_road_human_take', ['Tear the page down, so that nobody younger does', 'ฉีกประกาศลงมา จะได้ไม่มีใครที่เด็กกว่านี้รับไป'], 'origin_campfire',
        beat(['The girl looks disappointed. The cook gives you a loaf and will not take money.', 'เด็กหญิงทำหน้าผิดหวัง ส่วนแม่ครัวยื่นขนมปังให้และไม่ยอมรับเงิน'], { rep: { village: 5 }, items: { trail_rations: 1 } })),
      go('c_road_human_ask', ['Ask the pedlar what he knows about Eldermoor', 'ถามพ่อค้าเร่ว่ารู้อะไรเกี่ยวกับเอลเดอร์มัวร์บ้าง'], 'origin_campfire',
        beat(['"Good harvests. Every year. My grandfather sold there, and he said the same about the same Elder." He frowns, as if he had never done that sum before.', '"เก็บเกี่ยวดีทุกปี ปู่ข้าเคยขึ้นไปขายของ ก็พูดแบบเดียวกัน ถึงผู้เฒ่าคนเดียวกัน" เขาขมวดคิ้ว เหมือนเพิ่งเคยคิดเรื่องนี้เป็นครั้งแรก'], { xp: 25, flags: { heardTenYears: true } }))
    ]),

  // ------------------------------------------------ Elf
  start('elf', 'bold', ['The Border Watch', 'เวรยามชายป่า'], ['forest_mist', 'mist', 'tension'],
    ['For sixty years you have stood watch in these branches, and the trees have told you who was coming. This morning they stopped in the middle of a word.\n\nAt the edge of the wood stands a deer with crystal growing out of its antlers. It is walking in a straight line, west, through a thorn bush.',
      'คุณยืนเวรบนกิ่งไม้เหล่านี้มาหกสิบปี และต้นไม้ก็คอยบอกเสมอว่าใครกำลังมา เช้านี้มันเงียบไปกลางคำ\n\nที่ชายป่ามีกวางตัวหนึ่ง ผลึกงอกออกมาจากเขา มันกำลังเดินเป็นเส้นตรงไปทางตะวันตก ทะลุพุ่มหนามไปเฉยๆ'],
    [
      roll('c_elf_bold_deer', ['Catch the deer and break the crystal off', 'จับกวางไว้แล้วหักผลึกออก'], 'dex', 12, road('elf'), road('elf'), {
        success: beat(['It shakes its head, sees you, and runs like any other deer. The crystal is still pointing west in your hand.', 'มันสะบัดหัว เห็นคุณ แล้ววิ่งหนีเหมือนกวางธรรมดา ผลึกในมือคุณยังชี้ไปทางตะวันตก'], { xp: 25, corruption: -2 }),
        failure: beat(['It drags you through the thorn bush, and goes on walking.', 'มันลากคุณทะลุพุ่มหนามไปด้วย แล้วเดินต่อ'], { hp: -4, xp: 10 }) }),
      go('c_elf_bold_follow', ['Leave your post, and follow it', 'ทิ้งเวรยาม แล้วเดินตามมันไป'], road('elf'),
        beat(['In sixty years you have never left your branch. Nobody calls you back. You wish that they had.', 'หกสิบปีที่ผ่านมาคุณไม่เคยลงจากกิ่งนี้ ไม่มีใครเรียกคุณกลับ คุณแอบหวังให้มีสักคน'], { xp: 15, mp: 4 }))
    ]),
  start('elf', 'quiet', ['The Mirror Pool', 'สระกระจกดาว'], ['crystal_grove', 'aether_sparks', 'mystery'],
    ['Your people keep a pool that shows the sky as it used to be. Every night one of you counts the stars in it, and every night there is one more in the water than there is overhead.\n\nTonight the extra star is blinking.',
      'ชนเผ่าของคุณดูแลสระน้ำที่สะท้อนท้องฟ้าในอดีต ทุกคืนต้องมีคนหนึ่งนับดาวในน้ำ และทุกคืน ดาวในน้ำจะมากกว่าดาวบนฟ้าหนึ่งดวง\n\nคืนนี้ ดาวดวงที่เกินมานั้นกำลังกะพริบ'],
    [
      go('c_elf_quiet_touch', ['Put your hand in the water, where the star is', 'จุ่มมือลงไปตรงที่ดาวอยู่'], road('elf'),
        beat(['It is warm. Something small takes hold of your finger, and then lets go.', 'มันอุ่น มีบางอย่างเล็กๆ จับนิ้วคุณไว้ แล้วก็ปล่อย'], { mp: 6, corruption: 3, flags: { starSawYou: true } })),
      roll('c_elf_quiet_chart', ['Work out where on the ground it would have to be', 'คำนวณว่ามันต้องอยู่ตรงไหนบนพื้นดิน'], 'int', 12, road('elf'), road('elf'), {
        success: beat(['Not in the sky at all. Under a hill, four days to the west. You check it three times.', 'มันไม่ได้อยู่บนฟ้าเลย มันอยู่ใต้เนินเขา ห่างไปทางตะวันตกสี่วัน คุณตรวจซ้ำสามรอบ'], { xp: 35 }),
        failure: beat(['Your sums say that it is under a hill, which is absurd. You go to look anyway.', 'ผลออกมาว่ามันอยู่ใต้เนินเขา ซึ่งเหลวไหลมาก แต่คุณก็ออกไปดูอยู่ดี'], { xp: 15 }) })
    ]),
  scene('origin_road_elf', 1, ['The Far Side of Aetherwood', 'อีกฟากของป่าเอเธอร์วู้ด'], 'dm', ['forest_mist', 'aether_sparks', 'mystery'],
    ['Your road goes around the old forest, because no elf goes through it. There is a line of stones along its edge. Your people set them there, and none of the songs say why.\n\nOne of the stones has fallen over. A page is caught against it, blown there from some village wall: "People missing. Eldermoor. Will pay."',
      'เส้นทางของคุณอ้อมป่าเก่าไป เพราะไม่มีเอลฟ์คนไหนเดินผ่านเข้าไปข้างใน ตามชายป่ามีแนวหินตั้งเรียงอยู่ คนของคุณเป็นผู้ตั้งไว้ แต่ไม่มีเพลงบทไหนบอกว่าทำไม\n\nหินก้อนหนึ่งล้มลงแล้ว มีกระดาษปลิวมาติดอยู่ คงมาจากผนังหมู่บ้านไหนสักแห่ง "คนหาย หมู่บ้านเอลเดอร์มัวร์ มีค่าจ้าง"'],
    [
      go('c_road_elf_stone', ['Set the stone upright again', 'ตั้งหินกลับขึ้นมา'], 'origin_campfire',
        beat(['It takes all afternoon. When it stands, one tree behind you clears its throat, and says thank you.', 'ใช้เวลาทั้งบ่าย พอหินตั้งตรง ต้นไม้ต้นหนึ่งข้างหลังก็กระแอม แล้วกล่าวขอบใจ'], { corruption: -4, xp: 20 })),
      go('c_road_elf_read', ['Read what is carved on its underside', 'อ่านรอยสลักที่ก้นหิน'], 'origin_campfire',
        beat(['"We saw them pull it down. We said nothing. Keep out." It is an apology that somebody hid.', '"พวกเราเห็นตอนที่เขาดึงมันลงมา แต่ไม่ได้พูดอะไร ห้ามเข้า" มันคือคำขอโทษที่มีคนเอาไปซ่อน'], { xp: 35, corruption: 1 }))
    ]),

  // ------------------------------------------------ Dwarf
  start('dwarf', 'bold', ['Tunnel Nine', 'อุโมงค์ที่เก้า'], ['mine_tunnel', 'darkness', 'tension'],
    ['Tunnel Nine has just come down on your crew. Everyone is alive and everyone is shouting. Through the dust, where your last swing landed, there is a thread of blue light in the rock.\n\nIt is not ore. It is running, like water, toward the south.',
      'อุโมงค์ที่เก้าเพิ่งถล่มใส่ทีมของคุณ ทุกคนยังมีชีวิต และทุกคนกำลังตะโกน ท่ามกลางฝุ่น ตรงที่คุณเหวี่ยงจอบครั้งสุดท้าย มีเส้นแสงสีครามอยู่ในหิน\n\nมันไม่ใช่แร่ มันกำลังไหลเหมือนน้ำ ลงไปทางใต้'],
    [
      roll('c_dwarf_bold_dig', ['Dig your crew out first', 'ขุดช่วยคนในทีมออกมาก่อน'], 'str', 11, road('dwarf'), road('dwarf'), {
        success: beat(['Seven out of seven. The oldest one hits you on the back so hard that you count again to be sure.', 'ครบเจ็ดคน คนแก่สุดตบหลังคุณแรงจนต้องนับใหม่อีกรอบเพื่อความแน่ใจ'], { xp: 25, items: { health_potion: 1 } }),
        failure: beat(['Seven out of seven, and one bad shoulder. It is yours.', 'ครบเจ็ดคน กับไหล่เคล็ดหนึ่งข้าง ซึ่งเป็นของคุณ'], { hp: -4, xp: 15 }) }),
      go('c_dwarf_bold_vein', ['Break off a piece of the blue rock before the dust settles', 'กะเทาะหินสีครามเก็บไว้ก่อนฝุ่นจะจาง'], road('dwarf'),
        beat(['By the time you turn around, the others have dug themselves out. Nobody says anything about it. The rock is worth 50 gold.', 'พอหันกลับมา คนอื่นก็ขุดตัวเองออกมากันหมดแล้ว ไม่มีใครพูดอะไร หินก้อนนั้นขายได้ 50G'], { gold: 50, corruption: 2 }))
    ]),
  start('dwarf', 'quiet', ['The Hall of Orders', 'โถงบัญชีงานช่าง'], ['elder_hall', 'clear', 'mystery'],
    ['Every job that your clan ever took is written down in this hall, and every line is crossed out when it has been paid. You keep the books. There is one line, four hundred years old, that has never been crossed out.\n\n"Three winches. Chain, two miles. For the observatory at Astralis." This morning the ink was wet.',
      'งานทุกชิ้นที่ตระกูลของคุณเคยรับ จดไว้ในโถงนี้ จ่ายเงินครบเมื่อไรก็ขีดฆ่าหนึ่งบรรทัด คุณเป็นคนดูแลบัญชี มีอยู่บรรทัดเดียว อายุสี่ร้อยปี ที่ไม่เคยถูกขีดฆ่า\n\n"กว้านสามตัว โซ่ยาวสองไมล์ ส่งหอดูดาวแอสตราลิส" เช้านี้หมึกบรรทัดนั้นยังเปียกอยู่'],
    [
      go('c_dwarf_quiet_debt', ['A debt is a debt. Go and collect it', 'หนี้ก็คือหนี้ ออกไปทวง'], road('dwarf'),
        beat(['The clan votes you 40 gold for expenses. They want receipts.', 'ตระกูลลงมติให้ค่าเดินทาง 40G และขอใบเสร็จด้วย'], { gold: 40, xp: 10 })),
      go('c_dwarf_quiet_ask', ['Ask the oldest smith what the winches were for', 'ถามช่างตีเหล็กที่แก่ที่สุดว่ากว้านพวกนั้นเอาไว้ทำอะไร'], road('dwarf'),
        beat(['"Lifting," he says. You wait. "Down," he says, and will not talk about it any more.', '"เอาไว้ยก" เขาตอบ คุณรอฟังต่อ "ยกลง" เขาว่า แล้วก็ไม่ยอมพูดเรื่องนี้อีก'], { xp: 35 }))
    ]),
  scene('origin_road_dwarf', 1, ['The Upper Road', 'ถนนข้างบน'], 'dm', ['burned_road', 'rain', 'peaceful'],
    ['There is too much sky up here. You walk with your hood up so that you do not have to see all of it. After two days you find a post with a page nailed to it: "People missing. Eldermoor. Will pay."\n\nIt has been nailed up badly. The nail is one of your clan\'s. It is very old.',
      'ข้างบนนี้ท้องฟ้ามันเยอะเกินไป คุณเดินคลุมฮู้ดเพื่อจะได้ไม่ต้องเห็นมันทั้งหมด เดินมาสองวันก็เจอเสาต้นหนึ่งตอกประกาศไว้ "คนหาย หมู่บ้านเอลเดอร์มัวร์ มีค่าจ้าง"\n\nคนตอกฝีมือแย่มาก แต่ตะปูเป็นของตระกูลคุณเอง และมันเก่ามาก'],
    [
      go('c_road_dwarf_nail', ['Pull it out, straighten it, and nail it back properly', 'ถอนออกมาดัดให้ตรง แล้วตอกกลับให้ถูกวิธี'], 'origin_campfire',
        beat(['A shepherd has been watching. "Nobody ever fixes anything on this road," he says, and shares his cheese.', 'คนเลี้ยงแกะยืนดูอยู่ "ไม่เคยมีใครซ่อมอะไรบนถนนนี้เลย" เขาว่า แล้วแบ่งเนยแข็งให้'], { hp: 4, rep: { village: 6 }, items: { trail_rations: 1 } })),
      go('c_road_dwarf_keep', ['Keep the nail. It has come a long way from home', 'เก็บตะปูไว้ มันมาไกลจากบ้านเหมือนกัน'], 'origin_campfire',
        beat(['The head is stamped with a little winch. You had thought that mark was only a story.', 'หัวตะปูตอกตรารูปกว้านเล็กๆ คุณเคยคิดว่าตรานี้เป็นแค่เรื่องเล่า'], { xp: 25 }))
    ]),

  // ------------------------------------------------ Halfling
  start('halfling', 'bold', ['Inside a Barrel', 'ในถังไม้'], ['camp_night', 'darkness', 'tension'],
    ['You got into the barrel to borrow some cheese, and then the cart started moving. That was yesterday. The men on the cart have not said one honest word since.\n\n"Twenty tubes at the next stop," one of them says, right above your head. "And no peeking. The last one who peeked went for a walk in the woods, smiling."',
      'คุณมุดเข้าถังเพื่อจะยืมเนยแข็งนิดหน่อย แล้วเกวียนก็เริ่มเคลื่อน นั่นคือเมื่อวาน ตั้งแต่นั้นมาคนบนเกวียนไม่ได้พูดเรื่องสุจริตเลยสักคำ\n\n"จุดหน้ารับหลอดแก้วยี่สิบหลอด" คนหนึ่งพูดอยู่เหนือหัวคุณพอดี "แล้วห้ามแอบดู คนที่แอบดูคราวก่อน เดินยิ้มเข้าป่าไปเลย"'],
    [
      roll('c_halfling_bold_slip', ['Slip out while they water the horses, with their dinner', 'ย่องออกไปตอนพวกเขาให้น้ำม้า พร้อมอาหารเย็นของพวกเขา'], 'dex', 11, road('halfling'), road('halfling'), {
        success: beat(['You also get the cheese.', 'ได้เนยแข็งมาด้วย'], { items: { trail_rations: 2 }, xp: 20 }),
        failure: beat(['You are thrown a surprising distance. The cheese comes after you.', 'คุณถูกโยนไปไกลจนน่าทึ่ง เนยแข็งลอยตามมาทีหลัง'], { hp: -3, items: { trail_rations: 1 } }) }),
      go('c_halfling_bold_ghost', ['Moan from inside the barrel, in a dead man\'s voice', 'ร้องครางจากในถังด้วยเสียงคนตาย'], road('halfling'),
        beat(['They leave the cart, the horses and one boot. The horses are glad to be rid of them. You find 35 gold in the boot.', 'พวกเขาทิ้งทั้งเกวียน ทั้งม้า และรองเท้าหนึ่งข้าง ม้าดูโล่งใจมาก ในรองเท้ามีเงิน 35G'], { gold: 35, xp: 15 }))
    ]),
  start('halfling', 'quiet', ['Your Grandmother\'s Kitchen', 'ครัวของคุณย่า'], ['cottage', 'clear', 'peaceful'],
    ['There are thirty people at your grandmother\'s birthday, and she has laid thirty-one places. "Who is that one for?" you ask her.\n\nShe looks at the plate for a long time. "I lived in the highlands when I was small," she says. "I always lay one more. I do not remember why." It is the first time you have ever seen her frightened.',
      'งานวันเกิดคุณย่ามีคนมาสามสิบคน แต่ท่านจัดจานไว้สามสิบเอ็ดใบ "ใบนั้นของใครเหรอย่า" คุณถาม\n\nท่านมองจานใบนั้นอยู่นาน "ตอนเด็กๆ ย่าเคยอยู่บนที่ราบสูง" ท่านว่า "ย่าจัดเกินไว้ใบหนึ่งเสมอ แต่จำไม่ได้แล้วว่าทำไม" นี่เป็นครั้งแรกที่คุณเห็นท่านกลัว'],
    [
      go('c_halfling_quiet_promise', ['Promise her that you will find out', 'สัญญากับท่านว่าจะไปหาคำตอบมาให้'], road('halfling'),
        beat(['She packs you enough food for four people, which in this family is a snack.', 'ท่านห่ออาหารให้พอสำหรับสี่คน ซึ่งในตระกูลนี้เรียกว่าของว่าง'], { items: { trail_rations: 3 } })),
      go('c_halfling_quiet_box', ['Look in the box of old things under her bed', 'เปิดดูกล่องของเก่าใต้เตียงท่าน'], road('halfling'),
        beat(['A drawing by a child: two girls holding hands beside a well. The name under one of them has been rubbed out by nobody. It has simply faded.', 'มีภาพวาดฝีมือเด็ก เด็กหญิงสองคนจับมือกันอยู่ข้างบ่อน้ำ ชื่อใต้ภาพคนหนึ่งหายไป ไม่ได้มีใครลบ มันแค่เลือนไปเอง'], { xp: 35 }))
    ]),
  scene('origin_road_halfling', 1, ['Market Day', 'วันตลาดนัด'], 'dm', ['merchant_stall', 'clear', 'peaceful'],
    ['A market town, knee-deep in legs. Somebody has pasted a page to the pie stall: "People missing. Eldermoor. Will pay." Everyone who reads it says what a shame it is, and buys a pie.\n\nThe pie seller catches you reading. "You are not going?" he says. "Someone your size?"',
      'เมืองตลาดนัด มองไปทางไหนก็เจอแต่ขาคน มีประกาศแปะอยู่บนแผงขายพาย "คนหาย หมู่บ้านเอลเดอร์มัวร์ มีค่าจ้าง" ทุกคนที่อ่านต่างบอกว่าน่าเสียดาย แล้วก็ซื้อพาย\n\nคนขายพายเห็นคุณอ่านอยู่ "จะไปเรอะ" เขาว่า "ตัวแค่นี้เนี่ยนะ"'],
    [
      go('c_road_halfling_bet', ['Bet him 20 gold that you will be back', 'พนันกับเขา 20G ว่าคุณจะกลับมา'], 'origin_campfire',
        beat(['He pays in advance. He says that he would rather lose the money.', 'เขาจ่ายล่วงหน้าเลย เขาบอกว่ายอมเสียเงินดีกว่า'], { gold: 20, xp: 10 })),
      go('c_road_halfling_pie', ['Buy a pie, and ask who else took the page', 'ซื้อพาย แล้วถามว่ามีใครรับงานไปบ้างหรือยัง'], 'origin_campfire',
        beat(['"A big girl in armour, yesterday. Did not eat a thing. You look after her, somebody should." The pie is excellent.', '"เมื่อวานมีแม่สาวตัวโตใส่เกราะ ไม่กินอะไรเลย ฝากดูแลหน่อยสิ ควรมีคนดูแลนะ" พายอร่อยมาก'], { gold: -3, fullRest: true, xp: 20 }))
    ]),

  // ------------------------------------------------ Orc
  start('orc', 'bold', ['The Ring of Spears', 'วงหอก'], ['camp_night', 'clear', 'combat'],
    ['You are standing in the ring because you told the chief that he was wrong. The whole band is watching. His champion is a head taller than you, and he has been drinking something for courage, which is flattering.\n\n"Take it back," says the chief, "or take a spear."',
      'คุณยืนอยู่กลางวงเพราะไปบอกหัวหน้าเผ่าว่าเขาคิดผิด คนทั้งกองกำลังดูอยู่ นักรบเอกของเขาสูงกว่าคุณหนึ่งช่วงหัว และเพิ่งดื่มเหล้าปลุกใจมา ซึ่งถือว่าให้เกียรติกันมาก\n\n"ถอนคำพูด" หัวหน้าว่า "ไม่งั้นก็หยิบหอก"'],
    [
      roll('c_orc_bold_fight', ['Take the spear', 'หยิบหอก'], 'str', 12, road('orc'), road('orc'), {
        success: beat(['He lies on the ground and laughs. "He was wrong, though," the champion says to the chief. You have to leave anyway. They give you a good send-off.', 'เขานอนหัวเราะอยู่กับพื้น "แต่ท่านคิดผิดจริงๆ นะ" นักรบเอกบอกหัวหน้า คุณต้องออกจากเผ่าอยู่ดี แต่ทุกคนเลี้ยงส่งอย่างดี'], { xp: 30, items: { health_potion: 1 } }),
        failure: beat(['You wake up with a lump on your head and your pack beside you. Somebody has put a blanket over you. They will never admit it.', 'คุณตื่นมาพร้อมหัวโน ย่ามวางอยู่ข้างตัว มีคนห่มผ้าให้ด้วย พวกเขาจะไม่มีวันยอมรับหรอก'], { hp: -5, xp: 20 }) }),
      go('c_orc_bold_walk', ['Put the spear down in front of him, and walk out of the ring', 'วางหอกลงตรงหน้าเขา แล้วเดินออกจากวง'], road('orc'),
        beat(['Nobody has ever done that. The spears move apart, one after another, and it gets very quiet. Four of the young ones nod to you.', 'ไม่เคยมีใครทำแบบนั้น หอกแยกออกทีละเล่ม ทุกอย่างเงียบลง เด็กหนุ่มสี่คนพยักหน้าให้คุณ'], { xp: 20, mp: 4 }))
    ]),
  start('orc', 'quiet', ['The Goat Slopes', 'ลานแพะบนไหล่เขา'], ['snow_pass', 'clear', 'peaceful'],
    ['You keep goats on the south face of Ironpeak. It is not what your cousins do, and they mention it. This morning a frost drake flew over the herd, low enough to touch, and did not take a single goat.\n\nShe was not hunting. She was getting away from something. Behind her, over the lake, the sky was the wrong blue.',
      'คุณเลี้ยงแพะอยู่บนไหล่เขาด้านใต้ของไอรอนพีค ญาติๆ ไม่มีใครทำอาชีพนี้ และชอบพูดถึงมันบ่อยๆ เช้านี้เดรคเหมันต์บินต่ำผ่านฝูงแพะจนเกือบแตะได้ แต่ไม่คว้าไปสักตัว\n\nนางไม่ได้กำลังล่า นางกำลังหนีอะไรบางอย่าง ข้างหลังนาง เหนือทะเลสาบ ท้องฟ้าเป็นสีครามที่ผิดปกติ'],
    [
      go('c_orc_quiet_goats', ['Take the herd down to your cousins before you do anything else', 'ต้อนฝูงแพะลงไปฝากญาติก่อนทำอย่างอื่น'], road('orc'),
        beat(['They complain for an hour. Then they learn all of the goats\' names. They give you a coat.', 'พวกเขาบ่นอยู่หนึ่งชั่วโมง แล้วก็จำชื่อแพะได้ครบทุกตัว และยกเสื้อกันหนาวให้คุณ'], { fullRest: true, xp: 15 })),
      go('c_orc_quiet_climb', ['Climb up for a better look at the lake', 'ปีนขึ้นไปดูทะเลสาบให้ชัดๆ'], road('orc'),
        beat(['There are people down there, in black hoods, carrying boxes into the drowned citadel. You counted forty. You did not see one come out.', 'ข้างล่างมีคนสวมฮู้ดดำแบกลังเข้าไปในปราการจม คุณนับได้สี่สิบคน และไม่เห็นใครกลับออกมาเลย'], { hp: -2, xp: 35 }))
    ]),
  scene('origin_road_orc', 1, ['The Village That Shut Its Doors', 'หมู่บ้านที่ปิดประตูใส่'], 'dm', ['eldermoor_village', 'mist', 'tension'],
    ['A little village on the south road. When you walk in, every door closes, one after another, politely. Only the notice board stays: "People missing. Eldermoor. Will pay."\n\nA small boy is looking at you around the edge of the well. "Are you going to eat us?" he says. He seems to be hoping for something exciting.',
      'หมู่บ้านเล็กๆ บนถนนสายใต้ พอคุณเดินเข้าไป ประตูก็ปิดลงทีละบานอย่างสุภาพ เหลือแต่ป้ายประกาศ "คนหาย หมู่บ้านเอลเดอร์มัวร์ มีค่าจ้าง"\n\nเด็กชายตัวเล็กๆ โผล่หน้าออกมาจากขอบบ่อ "ท่านจะกินพวกเราไหม" เขาถาม น้ำเสียงเหมือนหวังให้มีเรื่องน่าตื่นเต้น'],
    [
      go('c_road_orc_boy', ['"Not today. I have had goat."', '"วันนี้ไม่ล่ะ กินแพะมาแล้ว"'], 'origin_campfire',
        beat(['He laughs so loudly that three doors open. An old woman comes out with soup, and pretends that she was coming out anyway.', 'เขาหัวเราะเสียงดังจนประตูเปิดออกมาสามบาน หญิงชราคนหนึ่งยกซุปออกมา แล้วทำเป็นว่ากะจะออกมาอยู่แล้ว'], { rep: { village: 8 }, hp: 4 })),
      go('c_road_orc_pass', ['Take the page and leave them in peace', 'หยิบประกาศแล้วเดินผ่านไปเงียบๆ'], 'origin_campfire',
        beat(['You leave a coin for the page. By evening they will be telling people that they fought you off.', 'คุณวางเหรียญทิ้งไว้เป็นค่ากระดาษ พอตกเย็นพวกเขาคงเล่ากันว่าไล่คุณไปได้'], { gold: -1, xp: 25 }))
    ]),

  // ------------------------------------------------ Tiefling
  start('tiefling', 'bold', ['An Alley in Black Hollow', 'ตรอกในแบล็คฮอลโลว์'], ['back_alley', 'rain', 'tension'],
    ['Something was stolen in Black Hollow last night. You have horns, so it was you. You were in fact asleep, for once.\n\nOne of the Baron\'s men is standing at the end of the alley with a rope. "Nothing personal," he says. "They need somebody by breakfast."',
      'เมื่อคืนมีของหายในแบล็คฮอลโลว์ คุณมีเขา ฉะนั้นก็ต้องเป็นคุณ ทั้งที่ความจริงคุณนอนอยู่ ซึ่งนานๆ จะเกิดขึ้นที\n\nคนของบารอนยืนถือเชือกอยู่ปากตรอก "ไม่ได้มีอะไรส่วนตัวนะ" เขาว่า "แค่ต้องได้ตัวใครสักคนก่อนมื้อเช้า"'],
    [
      fight('c_tiefling_bold_fight', ['Ruin his breakfast', 'ทำลายมื้อเช้าของเขา'], ['bandit_scout'], road('tiefling'), { enemyHpPct: 0.7,
        after: { success: beat(['He was the thief. It is all in his pockets. You leave him tied up with his own rope, and keep a finder\'s fee.', 'หัวขโมยคือเขาเอง ของอยู่ในกระเป๋าครบ คุณมัดเขาไว้ด้วยเชือกของเขา แล้วหักค่าเหนื่อยไว้นิดหน่อย'], { gold: 40, xp: 15 }) } }),
      roll('c_tiefling_bold_roof', ['Go up the drainpipe and over the roofs', 'ปีนท่อน้ำขึ้นไปหนีทางหลังคา'], 'dex', 11, road('tiefling'), road('tiefling'), {
        success: beat(['From up there you can see the whole city, and it is beautiful as long as nobody is looking at you.', 'จากบนนั้นมองเห็นทั้งเมือง มันสวยดี ตราบใดที่ไม่มีใครมองคุณกลับ'], { xp: 25, rep: { outlaws: 5 } }),
        failure: beat(['The drainpipe is not attached to anything. You are now very fast and slightly bent.', 'ท่อน้ำไม่ได้ยึดกับอะไรเลย ตอนนี้คุณวิ่งเร็วมาก และตัวงอนิดหน่อย'], { hp: -4, xp: 15 }) })
    ]),
  start('tiefling', 'quiet', ['The Candle House', 'บ้านเทียน'], ['candle_house', 'clear', 'mystery'],
    ['The sisters of the Candle House took you in when nobody else would, and never once asked about the horns. You trim the wicks. There are two hundred candles, and tonight all of the flames are leaning the same way.\n\nThere is no wind. They are leaning toward the highlands, like people listening.',
      'พี่น้องนักบวชแห่งบ้านเทียนรับคุณไว้ตอนที่ไม่มีใครเอา และไม่เคยถามเรื่องเขาเลยสักครั้ง หน้าที่ของคุณคือตัดไส้เทียน ที่นี่มีเทียนสองร้อยเล่ม และคืนนี้เปลวไฟทุกดวงเอนไปทางเดียวกัน\n\nไม่มีลม มันเอนไปทางที่ราบสูง เหมือนคนที่กำลังเงี่ยหูฟัง'],
    [
      go('c_tiefling_quiet_candle', ['Take one candle, and follow the flame', 'หยิบเทียนมาหนึ่งเล่ม แล้วเดินตามเปลวไฟ'], road('tiefling'),
        beat(['The eldest sister ties a scarf around your neck. "Come back and tell us what it heard," she says.', 'นักบวชที่แก่ที่สุดผูกผ้าพันคอให้ "กลับมาเล่าด้วยนะว่ามันได้ยินอะไร" ท่านว่า'], { items: { torch: 1 }, corruption: -2, hp: 4 })),
      go('c_tiefling_quiet_listen', ['Blow them all out, and listen in the dark', 'เป่าเทียนดับให้หมด แล้วฟังในความมืด'], road('tiefling'),
        beat(['A child is crying, a very long way down. Your blood knows that sound. It has always been told that it was a threat.', 'มีเสียงเด็กร้องไห้ ลึกลงไปไกลมาก สายเลือดของคุณรู้จักเสียงนี้ มันถูกสอนมาตลอดว่าเสียงนั้นคือคำขู่'], { mp: 5, xp: 20, corruption: 2 }))
    ]),
  scene('origin_road_tiefling', 1, ['The Friendly Stranger', 'คนแปลกหน้าที่แสนดี'], 'dm', ['tavern_warm', 'clear', 'mystery'],
    ['It is an ordinary roadside inn, and the innkeeper has given you the table by the back door. A man in a black hood sits down opposite, and smiles. People do not often do that.\n\n"You know what it is to be picked out," he says. "Our Master is making a world where nobody is chosen for anything." He leaves a page on the table: "People missing. Eldermoor. Will pay." On the back he has written: "Ask them why."',
      'โรงเตี๊ยมริมทางธรรมดาๆ เจ้าของร้านจัดให้คุณนั่งโต๊ะข้างประตูหลัง ชายสวมฮู้ดดำมานั่งลงฝั่งตรงข้ามแล้วยิ้มให้ ซึ่งไม่ค่อยมีใครทำ\n\n"เจ้ารู้ดีว่าการถูกเลือกออกมามันเป็นอย่างไร" เขาพูด "ท่านอาจารย์ของเรากำลังสร้างโลกที่จะไม่มีใครถูกเลือกอีก" เขาวางกระดาษไว้บนโต๊ะ "คนหาย หมู่บ้านเอลเดอร์มัวร์ มีค่าจ้าง" ด้านหลังเขาเขียนไว้ว่า "ถามพวกเขาสิว่าทำไม"'],
    [
      go('c_road_tiefling_talk', ['Let him finish. It is a good speech', 'ฟังเขาพูดจนจบ เขาพูดดีทีเดียว'], 'origin_campfire',
        beat(['He had a sister, he says. He cannot quite remember her face. When he gets up to go, he pays for your supper.', 'เขาบอกว่าเคยมีน้องสาว แต่จำหน้าเธอได้ไม่ชัดแล้ว ตอนลุกไป เขาจ่ายค่าอาหารเย็นให้คุณด้วย'], { rep: { cult: 10 }, xp: 25, hp: 4 })),
      go('c_road_tiefling_refuse', ['"People who say \'our Master\' are always choosing somebody."', '"คนที่พูดคำว่า ท่านอาจารย์ มักกำลังเลือกใครอยู่เสมอ"'], 'origin_campfire',
        beat(['The smile goes. So does he. The innkeeper has been listening, and moves you to the table by the fire.', 'รอยยิ้มหายไป แล้วเขาก็หายไปด้วย เจ้าของร้านแอบฟังอยู่ เธอย้ายคุณมานั่งโต๊ะข้างเตาไฟ'], { rep: { cult: -10, village: 5 }, xp: 15 }))
    ]),

  // ------------------------------------------------ Dragonborn
  start('dragonborn', 'bold', ['The Oath Gate', 'ประตูคำสาบาน'], ['citadel', 'clear', 'tension'],
    ['On the day you come of age you stand before the gate and swear to guard something. The others have already sworn: a king, a bridge, a mother. The old captain lowers his spear. "And you?"\n\nYou open your mouth, and nothing comes out. There is nothing here that needs you. Far off, over the highlands, a blue light goes on and off.',
      'วันที่บรรลุนิติภาวะ คุณต้องยืนหน้าประตูแล้วสาบานว่าจะปกป้องอะไรสักอย่าง คนอื่นสาบานไปหมดแล้ว กษัตริย์ สะพาน แม่ของตัวเอง นายกองเฒ่าลดหอกลง "แล้วเจ้าล่ะ"\n\nคุณอ้าปาก แต่ไม่มีเสียงออกมา ที่นี่ไม่มีอะไรต้องการคุณเลย ไกลออกไปเหนือที่ราบสูง แสงสีครามสว่างแล้วดับ'],
    [
      go('c_dragon_bold_swear', ['Point at the light: "That."', 'ชี้ไปที่แสงนั้น "สิ่งนั้น"'], road('dragonborn'),
        beat(['There is some laughter. The captain does not laugh. "Then go and find out what you have sworn to," he says, and gives you his own flask.', 'มีเสียงหัวเราะบ้าง แต่นายกองไม่หัวเราะ "งั้นก็ไปดูเสียว่าเจ้าสาบานไว้กับอะไร" เขาว่า แล้วยื่นขวดยาของตัวเองให้'], { items: { health_potion: 1 }, xp: 20 })),
      roll('c_dragon_bold_roar', ['Say nothing, and breathe fire at the gate', 'ไม่พูดอะไร แล้วพ่นไฟใส่ประตู'], 'str', 12, road('dragonborn'), road('dragonborn'), {
        success: beat(['It has stood for nine centuries, and now it has your mark on it. They will argue for years about what you swore.', 'ประตูตั้งมาเก้าศตวรรษ และตอนนี้มีรอยของคุณอยู่บนนั้น พวกเขาจะเถียงกันอีกหลายปีว่าคุณสาบานว่าอะไร'], { xp: 35 }),
        failure: beat(['You cough. A little smoke comes out. Somebody coughs back, kindly.', 'คุณไอ มีควันออกมานิดหน่อย มีคนไอตอบกลับมาอย่างมีน้ำใจ'], { hp: -2, xp: 15 }) })
    ]),
  start('dragonborn', 'quiet', ['The Hall of Eggs', 'โถงฟักไข่'], ['egg_hall', 'clear', 'peaceful'],
    ['Somebody has to sit with the eggs at night, and sing. It is the oldest job your people have, and tonight it is yours. The song is about a night when the sky was caught in a net.\n\nHalfway through the third verse, something joins in. It is not one of the eggs. It is coming up through the floor.',
      'ต้องมีคนนั่งเฝ้าไข่ตอนกลางคืนแล้วร้องเพลงให้มันฟัง นี่เป็นงานที่เก่าแก่ที่สุดของเผ่าคุณ และคืนนี้เป็นเวรของคุณ เพลงเล่าถึงคืนที่ท้องฟ้าถูกตาข่ายจับไว้\n\nกลางท่อนที่สาม มีบางอย่างร้องคลอตาม มันไม่ใช่ไข่ เสียงนั้นดังขึ้นมาจากใต้พื้น'],
    [
      go('c_dragon_quiet_sing', ['Sing it to the end, more softly', 'ร้องต่อจนจบ ให้เบาลงอีก'], road('dragonborn'),
        beat(['The other voice gets quieter too, and then it is only breathing. All of the eggs are warm.', 'เสียงนั้นเบาลงตาม จนเหลือแค่เสียงหายใจ ไข่ทุกใบอุ่น'], { mp: 6, corruption: -3, flags: { sangToStar: true } })),
      go('c_dragon_quiet_elder', ['Wake the egg-warden, and ask what the last verse means', 'ปลุกผู้ดูแลไข่ แล้วถามว่าท่อนสุดท้ายหมายความว่าอะไร'], road('dragonborn'),
        beat(['"That we saw it, and flew away," she says. "We only sing it to those who cannot answer yet." She tells you which way to go.', '"หมายความว่าพวกเราเห็น แล้วบินหนี" นางตอบ "เราร้องให้ฟังแค่คนที่ยังตอบอะไรไม่ได้" แล้วนางก็บอกทางให้คุณ'], { xp: 35 }))
    ]),
  scene('origin_road_dragonborn', 1, ['The Burned Milestones', 'หลักหินไหม้ไฟ'], 'dm', ['burned_road', 'clear', 'mystery'],
    ['The road to the highlands is marked with stones, and every one of them is scorched on the same side: the side that faces the hills. It happened long ago, and all at once. Your people have stories about fires like that. They end with "and then we left".\n\nOn the last stone somebody has pasted a page: "People missing. Eldermoor. Will pay."',
      'ถนนขึ้นที่ราบสูงมีหลักหินเรียงราย ทุกก้อนมีรอยไหม้อยู่ด้านเดียวกัน คือด้านที่หันเข้าหาเนินเขา มันเกิดขึ้นนานมาแล้ว และเกิดพร้อมกันหมด เผ่าของคุณมีเรื่องเล่าเกี่ยวกับไฟแบบนี้ ทุกเรื่องจบด้วยคำว่า "แล้วพวกเราก็จากมา"\n\nบนหลักหินก้อนสุดท้ายมีกระดาษแปะไว้ "คนหาย หมู่บ้านเอลเดอร์มัวร์ มีค่าจ้าง"'],
    [
      go('c_road_dragon_oath', ['Lay your hand on the burned side, and promise not to fly away', 'วางมือบนด้านที่ไหม้ แล้วสัญญาว่าจะไม่บินหนี'], 'origin_campfire',
        beat(['You cannot fly in any case. It still feels like a real promise.', 'ถึงอย่างไรคุณก็บินไม่ได้อยู่แล้ว แต่มันก็ยังรู้สึกเหมือนคำสัญญาจริงๆ'], { xp: 20, hp: 4 })),
      go('c_road_dragon_soot', ['Scrape off some of the soot, and taste it', 'ขูดเขม่ามาชิมดู'], 'origin_campfire',
        beat(['It is not wood and not oil. It tastes like the air before a storm, and like being very small.', 'ไม่ใช่ไม้ ไม่ใช่น้ำมัน รสมันเหมือนอากาศก่อนพายุ และเหมือนความรู้สึกตอนที่ยังตัวเล็กมากๆ'], { mp: 5, corruption: 2, xp: 10 }))
    ]),

  // ------------------------------------------------ All roads meet
  scene('origin_campfire', 1, ['The Last Campfire', 'กองไฟคืนสุดท้าย'], 'dm', ['camp_night', 'clear', 'peaceful'],
    ['One more night before Eldermoor. You make a fire under a rock where a great many people have made fires before, and have left their names, and hearts, and rude drawings.\n\nSomething is moving about beyond the light. It might only be the wind.',
      'อีกคืนเดียวก็ถึงเอลเดอร์มัวร์ คุณก่อไฟใต้ชะง่อนหินที่มีคนเคยมาก่อไฟไว้มากมาย พวกเขาทิ้งทั้งชื่อ รูปหัวใจ และรูปทะลึ่งๆ ไว้บนหิน\n\nมีบางอย่างขยับอยู่นอกวงแสง อาจเป็นแค่ลมก็ได้'],
    [
      { ...go('c_camp_brave', ['[Brave] Walk out to meet it', '[กล้าหาญ] เดินออกไปหามัน'], 'intro_arrival', beat(['It is a lost sheep. It is very pleased to see you, and so is its owner in the morning.', 'แกะหลงทางตัวหนึ่ง มันดีใจมากที่เจอคุณ และตอนเช้าเจ้าของมันก็ดีใจเหมือนกัน'], { gold: 15, rep: { village: 6 }, xp: 10 })), requiredCondition: temper('brave') },
      { ...go('c_camp_careful', ['[Careful] String your cups on a thread around the camp', '[รอบคอบ] ร้อยถ้วยเข้ากับเชือกแล้วขึงรอบที่พัก'], 'intro_arrival', beat(['They ring once, at three in the morning. In the mud are footprints that stop exactly where the thread begins.', 'ตอนตีสาม ถ้วยดังกริ๊งหนึ่งครั้ง ในโคลนมีรอยเท้าที่มาหยุดตรงหน้าเชือกพอดี'], { xp: 30, fullRest: true })), requiredCondition: temper('careful') },
      { ...go('c_camp_kind', ['[Kind] Leave half of your supper at the edge of the light', '[ใจดี] แบ่งอาหารครึ่งหนึ่งไปวางไว้ริมวงแสง'], 'intro_arrival', beat(['In the morning the plate is clean, and there is a sprig of feverleaf on it.', 'เช้าขึ้น จานสะอาดเกลี้ยง และมีใบแก้พิษวางไว้ให้หนึ่งกิ่ง'], { items: { antidote: 1 }, corruption: -2 })), requiredCondition: temper('kind') },
      { ...go('c_camp_cunning', ['[Cunning] Put your hat on a stick, and hide behind the rock', '[เจ้าเล่ห์] เอาหมวกเสียบไม้หลอกไว้ แล้วไปซ่อนหลังหิน'], 'intro_arrival', beat(['A pickpocket creeps up and robs the stick. You rob the pickpocket.', 'นักล้วงกระเป๋าย่องมาปล้นไม้ คุณเลยปล้นนักล้วงกระเป๋า'], { gold: 30, rep: { outlaws: 3 } })), requiredCondition: temper('cunning') },
      { ...go('c_camp_stubborn', ['[Stubborn] It is your fire. Stay exactly where you are', '[หัวแข็ง] นี่กองไฟของคุณ นั่งอยู่ตรงนี้แหละ'], 'intro_arrival', beat(['Whatever it is, it gives up at about four. You do not. You have never given up at four in your life.', 'ไม่ว่ามันคืออะไร มันยอมแพ้ไปตอนราวตีสี่ แต่คุณไม่ ทั้งชีวิตคุณไม่เคยยอมแพ้ตอนตีสี่'], { xp: 35, hp: -1 })), requiredCondition: temper('stubborn') },
      { ...go('c_camp_curious', ['[Curious] Read every name on the rock', '[ช่างสงสัย] ไล่อ่านทุกชื่อบนหิน'], 'intro_arrival', beat(['Hundreds. Every so often there is a pair of names with a heart around them, where one of the two has simply faded away.', 'มีเป็นร้อยชื่อ บางจุดเป็นชื่อคู่มีรูปหัวใจล้อม แต่ชื่อหนึ่งในสองกลับเลือนหายไปเฉยๆ'], { xp: 40, mp: 2 })), requiredCondition: temper('curious') },
      { ...go('c_camp_hotblooded', ['[Hot-blooded] Throw a burning log at it', '[เลือดร้อน] ปาฟืนติดไฟใส่มัน'], 'intro_arrival', beat(['It was the wind. The bush was innocent. You spend an hour putting it out, and then sleep like a stone.', 'มันคือลมจริงๆ พุ่มไม้ไม่ได้ทำอะไรผิด คุณดับไฟอยู่หนึ่งชั่วโมง แล้วหลับเป็นตาย'], { hp: -1, xp: 25, items: { torch: 1 } })), requiredCondition: temper('hotblooded') },
      { ...go('c_camp_dreamer', ['[Dreamer] Close your eyes, and hum along with it', '[ช่างฝัน] หลับตาแล้วฮัมเพลงไปกับมัน'], 'intro_arrival', beat(['You dream that you are holding somebody\'s hand, and that the hand is very small and as bright as a lamp.', 'คุณฝันว่ากำลังจูงมือใครบางคน มือนั้นเล็กนิดเดียว และสว่างเหมือนตะเกียง'], { mp: 8, corruption: 2 })), requiredCondition: temper('dreamer') },
      go('c_camp_sleep', ['Sleep. Tomorrow will be long enough', 'นอน พรุ่งนี้คงเหนื่อยพออยู่แล้ว'], 'intro_arrival', beat(['You sleep well. It is the last time that you will be able to say so without thinking about it.', 'คุณหลับสบาย เป็นครั้งสุดท้ายที่จะพูดแบบนี้ได้โดยไม่ต้องคิด'], { fullRest: true })),
      go('c_camp_name', ['Scratch your own name on the rock', 'ขีดชื่อตัวเองลงบนหิน'], 'intro_arrival', beat(['It looks good there. You press a little harder than you need to.', 'ดูเข้าท่าดี คุณกดแรงกว่าที่จำเป็นไปนิดหน่อย'], { xp: 15, flags: { nameOnRock: true } }))
    ])
];

/** Where the hero came from matters again later: one door per folk that nobody else can open. */
export const ORIGIN_CHOICES: Record<string, StoryChoice[]> = {
  crystal_grove_approach: [
    go('c_folk_elf', ['[Elf] Ask the old trees to let go', '[เอลฟ์] ขอให้ต้นไม้เก่าแก่ช่วยคลายราก'], 'villagers_freed_success', beat(['Nobody has spoken to these trees since your people set the stones. They are stiff, and ashamed, and they pull. The vines come apart like wet paper.', 'ไม่มีใครพูดกับต้นไม้พวกนี้เลยตั้งแต่คนของคุณตั้งแนวหินไว้ พวกมันแข็งทื่อ ละอายใจ และช่วยกันดึง เถาวัลย์ขาดเหมือนกระดาษเปียก'], { xp: 60, corruption: -4, mp: -8, flags: { villagersSaved: 3 } }), { requiredCondition: folk('elf') })
  ],
  ch2_mountain_pass: [
    go('c_folk_orc', ['[Orc] Take the goat path. Nobody else believes that it is a path', '[ออร์ค] ใช้ทางแพะเดิน ไม่มีใครอื่นเชื่อว่ามันเป็นทาง'], 'ch2_citadel_exterior', beat(['You walk along the cliff as if it were a street. The drake looks down at you, recognises the smell of goat, and goes back to sleep.', 'คุณเดินเลียบผาเหมือนเดินเล่นในเมือง เดรคก้มมองลงมา จำกลิ่นแพะได้ แล้วก็กลับไปนอนต่อ'], { xp: 90, relation: { grok: 8, all: 2 } }), { requiredCondition: folk('orc') })
  ],
  ch2_cultist_encounter: [
    go('c_folk_tiefling', ['[Tiefling] Push back your hood: "One of you once bought me supper."', '[ทีฟลิง] เปิดฮู้ดออก "คนของพวกเจ้าเคยเลี้ยงข้าวเย็นข้า"'], 'ch2_cultist_truth', beat(['"The one by the back door," somebody says. "I told you that they would come." They make room for you in the circle.', '"คนที่นั่งโต๊ะข้างประตูหลัง" มีคนพูดขึ้น "ข้าบอกแล้วว่าเขาจะมา" แล้วพวกเขาก็ขยับที่ให้คุณในวง'], { xp: 80, rep: { cult: 5 } }), { requiredCondition: folk('tiefling') })
  ],
  under_stair_1: [
    go('c_folk_dwarf', ['[Dwarf] Find your clan\'s mark on the winch, and pull out the first pin', '[คนแคระ] หาตราตระกูลบนกว้าน แล้วถอนสลักตัวแรก'], 'under_stair_2', beat(['A little winch, stamped in the iron. Your people made this, and were never paid, and never asked what it was for. The great wheel comes to rest. In your head you cross out a line.', 'ตรารูปกว้านเล็กๆ ตอกอยู่บนเหล็ก คนของคุณเป็นคนสร้างมัน ไม่เคยได้ค่าจ้าง และไม่เคยถามว่ามันใช้ทำอะไร ล้อใหญ่หยุดหมุน คุณขีดฆ่าบรรทัดนั้นในใจ'], { xp: 110, gold: 60, relation: { boran: 10 } }), { requiredCondition: folk('dwarf') })
  ],
  lich_crypt_gates: [
    go('c_folk_dragonborn', ['[Dragonborn] "My people saw your nets. We have a song about it."', '[ดรากอนบอร์น] "เผ่าของข้าเห็นตาข่ายของท่าน เรามีเพลงเล่าถึงมัน"'], 'ch3_lich_bargain', beat(['The blue fires in his skull go very small. "Sing it," says Mal\'Zul. You do. He asks for the last verse twice.', 'ไฟสีครามในกะโหลกเขาหรี่ลงจนเล็กนิดเดียว "ร้องให้ข้าฟัง" มัลซูลว่า คุณร้อง เขาขอฟังท่อนสุดท้ายสองรอบ'], { xp: 120, corruption: -3 }), { requiredCondition: folk('dragonborn') })
  ],
  ch4_evacuation: [
    go('c_folk_human', ['[Human] Shout what every mother shouts: "Supper is on the table!"', '[มนุษย์] ตะโกนแบบที่แม่ทุกคนตะโกน "ข้าวเสร็จแล้ว!"'], 'ch4_hall', beat(['Six heads turn, six smiles slip, and six people say "Coming!" before they know that they are awake.', 'หกหัวหันมา หกรอยยิ้มหลุดออก และหกคนตอบว่า "ไปเดี๋ยวนี้!" ก่อนจะรู้ตัวว่าตื่นแล้ว'], { xp: 90, rep: { village: 18 }, flags: { sixSaved: true } }), { requiredCondition: folk('human') })
  ],
  ch4_well: [
    go('c_folk_halfling', ['[Halfling] Go under their elbows, and through the gap in the roots', '[ฮาล์ฟลิง] ลอดใต้ศอกพวกเขา แล้วมุดช่องระหว่างราก'], 'ch4_elder', beat(['The door was made to stop people. Nobody had thought of somebody your size. You open it for the others from the other side.', 'ประตูนี้ทำมาเพื่อกันคน แต่ไม่มีใครคิดเผื่อคนขนาดคุณ คุณเปิดให้คนอื่นจากอีกฝั่ง'], { xp: 90, relation: { mira: 10, all: 2 } }), { requiredCondition: folk('halfling') })
  ]
};

const came = (id: RaceId): Check => s => s.player.raceId === id && s.visitedNodes.includes(`origin_road_${id}`);

/** Lines that remember the first days. */
export const ORIGIN_ECHOES: Record<string, NonNullable<StoryNode['echoes']>> = {
  village_square: [
    { when: came('orc'), en: 'Somebody closes a shutter. "Leave it open," the Elder tells them, without turning round. "This one walked here to help."', th: 'มีคนปิดบานหน้าต่าง "เปิดไว้" ผู้เฒ่าสั่งโดยไม่หันไปมอง "คนนี้เดินทางมาช่วยพวกเรา"' },
    { when: came('tiefling'), en: 'A few people make the sign against evil. Aria looks at them until they stop.', th: 'มีคนสองสามคนทำมือไล่สิ่งชั่วร้าย อาเรียจ้องจนพวกเขาเลิกทำ' },
    { when: came('halfling'), en: 'The well in the middle of the square is the one that your people sing skipping songs about. You had thought that it was made up.', th: 'บ่อน้ำกลางลานเหมือนกับบ่อในเพลงกระโดดเชือกของบ้านคุณ คุณนึกว่ามันเป็นแค่เรื่องแต่ง' }
  ],
  broken_seal_entrance: [{ when: folk('dwarf'), en: 'You know these locks. Your clan sold them to anybody who paid, and to one customer who did not.', th: 'คุณรู้จักกลอนพวกนี้ ตระกูลคุณขายให้ทุกคนที่จ่ายเงิน และขายให้ลูกค้ารายหนึ่งที่ไม่เคยจ่าย' }],
  under_stair_2: [{ when: folk('elf'), en: 'In one corner of the painting, between the trees, somebody has drawn a row of small green figures, watching.', th: 'มุมหนึ่งของภาพ ระหว่างต้นไม้ มีคนวาดร่างเล็กๆ สีเขียวเรียงแถวยืนมองอยู่' }],
  ch4_before: [
    { when: flag('nameOnRock'), en: 'You think of a rock beside a campfire, and wonder if your name is still on it.', th: 'คุณนึกถึงหินข้างกองไฟก้อนนั้น และสงสัยว่าชื่อของคุณยังอยู่บนนั้นหรือเปล่า' },
    { when: came('dragonborn'), en: 'Your people saw it fall, and flew away. You are still here.', th: 'เผ่าของคุณเห็นมันตกลงมา แล้วบินหนีไป แต่คุณยังอยู่ตรงนี้' },
    { when: all(came('human'), not(any(flag('sixLost')))), en: 'You were hired by a page on a wall. Nobody would blame you for turning back. You notice that you are not going to.', th: 'คุณมาที่นี่เพราะกระดาษแผ่นหนึ่งบนผนัง ไม่มีใครว่าอะไรถ้าคุณจะหันหลังกลับ แล้วคุณก็พบว่าตัวเองไม่คิดจะทำอย่างนั้น' }
  ]
};
