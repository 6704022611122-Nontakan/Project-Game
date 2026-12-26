/**
 * Things that happen whether or not the hero is watching. Every event begins,
 * gets worse step by step on its own dates, and ends: solved by the player,
 * by a rival company, or by nobody.
 */

import { Consequence, GameSaveData, StoryBeat, StoryChoice } from '../types/game';
import { COMPANY_EVENTS } from './companyEvents';
import { Check, all, any, beat, chapter1Done, chapter2Done, fight, flag, go, needs, not, rep, roll } from './storyKit';

type Text = [en: string, th: string];

export interface WorldEventStep { title: Text; text: Text; days: number; effects?: Consequence }
export interface WorldEventDef {
  id: string; icon: string; name: Text; region: string;
  fromDay: number; when?: Check;
  /** Days before it can happen again; once only when missing. */
  again?: number;
  /** A chance rather than a danger: it simply passes. */
  friendly?: boolean;
  /** Belongs to the hero's own past: no rival can solve it. */
  personal?: boolean;
  steps: WorldEventStep[];
  ignored: { text: Text; effects?: Consequence };
  rivals?: Text;
  options: StoryChoice[];
}

export const RIVALS = { name: ['The Silver Five', 'คณะดาบเงินทั้งห้า'] as Text, chance: 0.3 };

const won = (event: string, text: Text, effects: Consequence = {}): StoryBeat => beat(text, { ...effects, settle: { event, result: 'won' } });
const mixed = (event: string, text: Text, effects: Consequence = {}): StoryBeat => beat(text, { ...effects, settle: { event, result: 'mixed' } });
const lost = (event: string, text: Text, effects: Consequence = {}): StoryBeat => beat(text, { ...effects, settle: { event, result: 'lost' } });
const act = (id: string, text: Text, result: StoryBeat, extra: Partial<StoryChoice> = {}): StoryChoice => ({ ...go(id, text, '', result, extra), nextNodeId: undefined });
const test = (id: string, text: Text, ability: Parameters<typeof roll>[2], dc: number, success: StoryBeat, failure: StoryBeat, extra: Partial<StoryChoice> = {}): StoryChoice =>
  roll(id, text, ability, dc, '', '', { success, failure }, extra);
const battle = (id: string, text: Text, enemies: string[], success: StoryBeat, extra: Partial<StoryChoice> = {}): StoryChoice =>
  ({ ...fight(id, text, enemies, '', { ...extra, after: { success } }), nextNodeId: undefined });

const gold = (n: number) => needs(s => s.player.gold >= n, `Needs ${n} gold`, `ต้องมีเงิน ${n}G`);
const item = (id: string, en: string, th: string, n = 1) => needs(s => (s.inventory.find(i => i.id === id)?.quantity || 0) >= n, `Needs ${n} x ${en}`, `ต้องมี${th} ${n} ชิ้น`);

export const WORLD_EVENTS: WorldEventDef[] = [
  {
    id: 'wolves', icon: '🐺', name: ['Wolves at the farms', 'หมาป่าบุกไร่'], region: 'eldermoor', fromDay: 2, again: 14,
    steps: [
      { title: ['Sheep gone', 'แกะหายไป'], text: ['Three farms lost sheep in one night. The tracks glitter.', 'ไร่สามแห่งเสียแกะในคืนเดียว รอยเท้าเป็นประกายระยิบ'], days: 2 },
      { title: ['A farmhand is missing', 'คนงานไร่หายตัว'], text: ['They found his lantern, still lit.', 'พบเพียงตะเกียงของเขา ยังจุดอยู่'], days: 2, effects: { rep: { village: -3 } } },
      { title: ['They are inside the fence', 'พวกมันอยู่ในรั้วแล้ว'], text: ['Nobody goes out after dark now, not even to the well.', 'ไม่มีใครออกจากบ้านหลังมืดแล้ว แม้แต่จะไปบ่อน้ำ'], days: 2, effects: { price: { id: 'wolves', pct: 10, days: 5 } } }
    ],
    ignored: { text: ['The wolves took what they wanted and left. Eleven sheep, two dogs, one man.', 'หมาป่าเอาสิ่งที่ต้องการแล้วจากไป แกะสิบเอ็ดตัว สุนัขสองตัว และชายหนึ่งคน'], effects: { rep: { village: -10 } } },
    options: [
      battle('w_wolves_hunt', ['Wait in the sheepfold with drawn blades', 'ชักอาวุธรอในคอกแกะ'], ['shadow_wolf', 'shadow_wolf'], won('wolves', ['By dawn the fold smells of cold iron, and the farmhand is home with a story nobody believes.', 'รุ่งเช้าคอกแกะมีกลิ่นเหล็กเย็น และคนงานไร่กลับถึงบ้านพร้อมเรื่องเล่าที่ไม่มีใครเชื่อ'], { rep: { village: 12 }, items: { wolf_fang: 2 }, time: 2 })),
      test('w_wolves_lead', ['Find the pack leader and lead them away', 'ตามหาจ่าฝูงแล้วพาพวกมันไปที่อื่น'], 'wis', 13, won('wolves', ['You walk ahead of them all night. At the ridge the old one looks back once.', 'คุณเดินนำพวกมันทั้งคืน ที่สันเขา ตัวแก่หันกลับมามองครั้งหนึ่ง'], { rep: { village: 8 }, xp: 90, relation: { grok: 10, tomas: 6 }, boon: { id: 'pack', name: ['Friend of the Pack', 'มิตรของฝูง'], icon: '🐺', days: 5, power: { initiative: 3, regen: 1 } }, time: 3 }), mixed('wolves', ['They follow you, faster than you had planned.', 'พวกมันตามคุณมา เร็วกว่าที่วางแผนไว้'], { hp: -8, rep: { village: 4 }, time: 3 })),
      act('w_wolves_pay', ['Hire guild watchmen for the farms', 'จ้างยามของกิลด์มาเฝ้าไร่'], won('wolves', ['Six bored men with crossbows solve it in an evening.', 'ชายเบื่อโลกหกคนกับหน้าไม้จัดการเสร็จในเย็นเดียว'], { gold: -45, rep: { village: 5, guild: 5 }, time: 1 }), { lockedReason: gold(45) })
    ]
  },
  {
    id: 'fever', icon: '🤒', name: ['The blue fever', 'ไข้สีคราม'], region: 'eldermoor', fromDay: 3, again: 18,
    steps: [
      { title: ['A cough in the lower street', 'เสียงไอบนถนนล่าง'], text: ['Morwenna has put a cloth over her door. The sick see blue lights.', 'มอร์เวนนาแขวนผ้าปิดประตูบ้าน คนป่วยมองเห็นแสงสีคราม'], days: 2 },
      { title: ['The inn is full of beds', 'โรงเตี๊ยมเต็มไปด้วยเตียงคนไข้'], text: ['Twelve sick, then nineteen. Someone has written dates on the wall.', 'ป่วยสิบสองคน แล้วก็สิบเก้า มีคนเขียนวันที่ไว้บนผนัง'], days: 2, effects: { price: { id: 'fever', pct: 15, days: 6 } } },
      { title: ['Three small graves', 'หลุมศพเล็กสามหลุม'], text: ['The bell rings once for each.', 'ระฆังดังหลุมละหนึ่งครั้ง'], days: 2, effects: { rep: { village: -6 } } }
    ],
    ignored: { text: ['The fever burned itself out. Nine names were added to the wall of the chapel.', 'ไข้สงบลงเอง มีชื่อเพิ่มบนผนังโบสถ์เก้าชื่อ'], effects: { rep: { village: -14 }, flags: { feverTook: true } } },
    rivals: ['The Silver Five rode through the night with a cart of medicine. The village is singing about them.', 'คณะดาบเงินควบม้าทั้งคืนพร้อมรถบรรทุกยา คนทั้งหมู่บ้านร้องเพลงถึงพวกเขา'],
    options: [
      act('w_fever_antidote', ['Hand over two antidotes for the children', 'มอบยาแก้พิษสองขวดให้เด็กๆ'], won('fever', ['It works on the first child within the hour. The mother kisses your sleeve.', 'เด็กคนแรกดีขึ้นภายในชั่วโมงเดียว แม่ของเขาจูบแขนเสื้อคุณ'], { removeItems: ['antidote', 'antidote'], rep: { village: 14 }, relation: { boran: 8, aria: 5 }, time: 1 }), { lockedReason: item('antidote', 'Antidote', 'ยาแก้พิษ', 2) }),
      test('w_fever_nurse', ['Stay and nurse the sick yourself', 'อยู่ดูแลคนป่วยด้วยตัวเอง'], 'wis', 14, won('fever', ['Two nights without sleep. On the third morning nobody coughs.', 'สองคืนไม่ได้นอน เช้าวันที่สามไม่มีใครไออีก'], { rep: { village: 18 }, xp: 120, relation: { all: 5 }, time: 8 }), mixed('fever', ['Most of them live. You do not feel well yourself.', 'ส่วนใหญ่รอด ตัวคุณเองก็รู้สึกไม่ค่อยดี'], { hp: -12, rep: { village: 6 }, time: 8 })),
      test('w_fever_well', ['Find out what is in the water', 'สืบว่ามีอะไรอยู่ในน้ำ'], 'int', 14, won('fever', ['Crystal silt, coming up from far below the well. You block the seam, and you write down how deep it was.', 'ตะกอนคริสตัลลอยขึ้นมาจากลึกใต้บ่อ คุณอุดรอยแยกไว้ และจดความลึกของมันลงสมุด'], { rep: { village: 10 }, items: { crystal_dust: 3 }, flags: { suspectElder: true }, time: 3 }), beat(['The water looks like water. The Elder asks, kindly, that you stop digging there.', 'น้ำก็ดูเหมือนน้ำ ผู้เฒ่าขอร้องอย่างสุภาพว่าอย่าขุดตรงนั้นอีก'], { rep: { village: -3 }, time: 3 }))
    ]
  },
  {
    id: 'toll', icon: '🪧', name: ['The toll road', 'ถนนเก็บส่วย'], region: 'guild_outpost', fromDay: 4, again: 16,
    steps: [
      { title: ['A rope across the road', 'เชือกขวางถนน'], text: ['Ten gold a head, five for a horse. They give receipts.', 'หัวละสิบทอง ม้าตัวละห้า มีใบเสร็จให้ด้วย'], days: 3 },
      { title: ['A wagon burns', 'เกวียนถูกเผา'], text: ['The driver would not pay. The traders are taking the long way round.', 'คนขับไม่ยอมจ่าย พ่อค้าเริ่มอ้อมไปทางไกล'], days: 3, effects: { price: { id: 'toll', pct: 20, days: 8 } } },
      { title: ['Empty shelves', 'ชั้นวางของว่างเปล่า'], text: ['No salt, no lamp oil, no nails.', 'ไม่มีเกลือ ไม่มีน้ำมันตะเกียง ไม่มีตะปู'], days: 3, effects: { rep: { village: -4, outlaws: 4 } } }
    ],
    ignored: { text: ['The bandits got rich, got bored, and moved south. Prices have not come down with them.', 'กองโจรรวย เบื่อ แล้วย้ายลงใต้ แต่ราคาของไม่ได้ลงตาม'], effects: { price: { id: 'toll', pct: 15, days: 10 }, rep: { guild: -4 } } },
    options: [
      battle('w_toll_fight', ['Cut the rope', 'ตัดเชือกเสีย'], ['bandit_scout', 'bandit_scout', 'goblin_hunter'], won('toll', ['You keep one receipt as a souvenir.', 'คุณเก็บใบเสร็จไว้เป็นที่ระลึกหนึ่งใบ'], { rep: { guild: 8, village: 6, outlaws: -8 }, gold: 60, price: { id: 'toll', pct: -10, days: 4 }, time: 3 })),
      act('w_toll_syndicate', ['Have a word with the Baron: they are in his territory', 'ไปคุยกับบารอน: พวกนั้นล้ำเขตเขา'], won('toll', ['By morning there is no rope, no camp, and no question you would like to ask.', 'พอเช้ามา ไม่มีเชือก ไม่มีค่าย และไม่มีคำถามไหนที่คุณอยากถาม'], { rep: { outlaws: 8, guild: -4 }, time: 2 }), { lockedReason: needs(rep('outlaws', 10), 'Needs 10 reputation with the Syndicate', 'ต้องมีชื่อเสียงกับสมาคมเงามืด 10') }),
      test('w_toll_hire', ['Offer them honest work as road guards', 'เสนองานสุจริตให้เป็นยามเฝ้าถนน'], 'cha', 14, won('toll', ['They already have the uniforms, more or less. They keep giving receipts.', 'เครื่องแบบก็มีอยู่แล้วคร่าวๆ พวกเขายังออกใบเสร็จให้เหมือนเดิม'], { gold: -30, rep: { village: 10, guild: 6, outlaws: 4 }, relation: { mira: 8 }, time: 3 }), beat(['They laugh for quite a long time, and then charge you ten gold.', 'พวกเขาหัวเราะกันอยู่นาน แล้วก็เก็บเงินคุณสิบทอง'], { gold: -10, time: 2 }))
    ]
  },
  {
    id: 'mine', icon: '⛏️', name: ['The mine at Black Hollow', 'เหมืองที่หุบผาเงาทมิฬ'], region: 'black_hollow', fromDay: 5, again: 25, when: chapter1Done,
    steps: [
      { title: ['The mine has fallen in', 'เหมืองถล่ม'], text: ['Seven miners are alive behind the rock. They are knocking.', 'คนงานเจ็ดคนยังมีชีวิตอยู่หลังกองหิน พวกเขากำลังเคาะ'], days: 1 },
      { title: ['The knocking is slower', 'เสียงเคาะช้าลง'], text: ['Someone counts it out loud all night.', 'มีคนนั่งนับเสียงดังๆ ตลอดคืน'], days: 1 }
    ],
    ignored: { text: ['The knocking stopped on the third morning.', 'เสียงเคาะหยุดลงในเช้าวันที่สาม'], effects: { rep: { village: -8, guild: -6 }, relation: { boran: -8 }, flags: { minersLost: true } } },
    options: [
      test('w_mine_dig', ['Dig, all night if you must', 'ขุด ขุดทั้งคืนถ้าจำเป็น'], 'str', 14, won('mine', ['Seven go in, seven come out. One of them has not let go of your hand.', 'เข้าไปเจ็ด ออกมาเจ็ด หนึ่งในนั้นยังไม่ยอมปล่อยมือคุณ'], { rep: { village: 14, guild: 8 }, items: { iron_scrap: 4 }, xp: 110, relation: { boran: 10 }, time: 3 }), mixed('mine', ['You reach four of them.', 'คุณไปถึงตัวสี่คน'], { hp: -10, rep: { village: 4 }, time: 4 })),
      act('w_mine_blast', ['Open it with two fire flasks', 'เปิดทางด้วยขวดเพลิงสองขวด'], won('mine', ['The whole valley hears it. All seven come out deaf and delighted.', 'ได้ยินกันทั้งหุบเขา ทั้งเจ็ดคนออกมาหูดับและดีใจสุดขีด'], { removeItems: ['fire_flask', 'fire_flask'], rep: { village: 10, guild: 10 }, xp: 80, time: 2 }), { lockedReason: item('fire_flask', 'Fire Flask', 'ขวดเพลิง', 2) }),
      act('w_mine_pay', ['Pay every idle hand in the valley to dig', 'จ้างทุกมือที่ว่างในหุบเขามาช่วยขุด'], won('mine', ['Eighty people with buckets. It takes one afternoon.', 'แปดสิบคนกับถังน้ำ ใช้เวลาบ่ายเดียว'], { gold: -80, rep: { village: 16, guild: 4 }, time: 2 }), { lockedReason: gold(80) })
    ]
  },
  {
    id: 'war', icon: '🗡️', name: ['Guild against Syndicate', 'ศึกกิลด์กับสมาคมเงามืด'], region: 'guild_outpost', fromDay: 7, again: 30, when: chapter1Done,
    steps: [
      { title: ['Posters torn down', 'ประกาศถูกฉีกทิ้ง'], text: ['A guild clerk was found tied to his own notice board. Politely.', 'เสมียนกิลด์ถูกพบมัดติดกับป้ายประกาศของตัวเอง อย่างสุภาพ'], days: 3 },
      { title: ['Knives in the market', 'มีดในตลาด'], text: ['Both sides are asking people where they stand.', 'ทั้งสองฝ่ายเริ่มถามผู้คนว่าอยู่ข้างไหน'], days: 3, effects: { price: { id: 'war', pct: 12, days: 6 } } },
      { title: ['The bridge is held', 'สะพานถูกยึด'], text: ['Forty swords on each end. Somebody has brought a drum.', 'ดาบสี่สิบเล่มที่ปลายสะพานแต่ละฝั่ง มีคนเอากลองมาด้วย'], days: 2 }
    ],
    ignored: { text: ['They fought on the bridge at dawn. Both sides say that they won.', 'พวกเขาปะทะกันบนสะพานตอนรุ่งสาง ทั้งสองฝ่ายบอกว่าตัวเองชนะ'], effects: { rep: { guild: -6, outlaws: -6 }, price: { id: 'war', pct: 15, days: 8 }, corruption: 2 } },
    options: [
      battle('w_war_guild', ['Stand with the Guild', 'ยืนข้างกิลด์'], ['bandit_scout', 'faceless_knight'], won('war', ['Valdis buys the first round, and the second.', 'วัลดิสเลี้ยงรอบแรก แล้วก็รอบที่สอง'], { rep: { guild: 20, outlaws: -22 }, gold: 80, relation: { aria: 8, mira: -6 }, flags: { warGuild: true }, time: 2 })),
      battle('w_war_syndicate', ['Stand with the Syndicate', 'ยืนข้างสมาคมเงามืด'], ['faceless_knight', 'faceless_knight'], won('war', ['The Baron never forgets a favour. That is not entirely good news.', 'บารอนไม่เคยลืมบุญคุณ ซึ่งไม่ใช่ข่าวดีเสียทีเดียว'], { rep: { outlaws: 22, guild: -22 }, gold: 180, relation: { mira: 8, aria: -10 }, flags: { warSyndicate: true }, time: 2 })),
      test('w_war_peace', ['Walk to the middle of the bridge and sit down', 'เดินไปกลางสะพานแล้วนั่งลง'], 'cha', 15, won('war', ['It takes six hours, one shared pipe, and a very bad joke. The drum is now used for weddings.', 'ใช้เวลาหกชั่วโมง ยาสูบหนึ่งกล้อง และมุกตลกแย่ๆ หนึ่งมุก ตอนนี้กลองใบนั้นใช้ตีในงานแต่งงาน'], { rep: { guild: 10, outlaws: 10, village: 8 }, xp: 200, relation: { all: 5 }, flags: { bridgePeace: true }, time: 3 }), mixed('war', ['Both sides agree on one thing: that you should move.', 'ทั้งสองฝ่ายเห็นตรงกันเรื่องเดียว คือคุณควรลุกไป'], { hp: -10, rep: { village: 4 }, time: 2 }))
    ]
  },
  {
    id: 'starfall', icon: '☄️', name: ['Something fell at the ruins', 'มีบางสิ่งตกที่ซากโบราณ'], region: 'ancient_ruins', fromDay: 6, again: 28, when: chapter1Done,
    steps: [
      { title: ['A light in the east', 'แสงทางทิศตะวันออก'], text: ['It fell without a sound. The grass around it is standing up.', 'มันตกลงมาอย่างไร้เสียง หญ้ารอบๆ ตั้งชี้ฟ้า'], days: 2 },
      { title: ['Men in black cloaks on the road', 'คนชุดคลุมดำบนถนน'], text: ['They carry long tongs and an empty chest.', 'พวกเขาถือคีมยาวกับหีบเปล่า'], days: 2 }
    ],
    ignored: { text: ['The cult carried it off, singing.', 'ลัทธินำมันไปแล้ว พร้อมเสียงเพลง'], effects: { corruption: 7, rep: { cult: 5 } } },
    options: [
      test('w_star_study', ['Study it before you touch it', 'ศึกษามันก่อนแตะต้อง'], 'int', 14, won('starfall', ['It is a tear, more or less. It cools into two ingots of star metal.', 'จะว่าไปมันคือหยดน้ำตา มันเย็นตัวลงเป็นโลหะดาวสองก้อน'], { items: { star_metal: 2 }, xp: 120, flags: { heardCrystal: true }, relation: { kael: 10, eldor: 8 }, time: 5 }), mixed('starfall', ['You touch it a little early.', 'คุณแตะมันเร็วไปนิด'], { hp: -9, mp: 10, items: { star_metal: 1 }, time: 5 })),
      battle('w_star_cult', ['Wait for the cloaks and take the chest as well', 'ดักรอพวกชุดคลุม แล้วเอาหีบมาด้วย'], ['cultist_infiltrator', 'cultist_infiltrator'], won('starfall', ['The chest was not entirely empty.', 'หีบไม่ได้ว่างเปล่าเสียทีเดียว'], { items: { star_metal: 1, scroll_storm: 1 }, gold: 70, rep: { cult: -10 }, time: 5 })),
      act('w_star_bury', ['Bury it, and tell nobody where', 'ฝังมันไว้ และไม่บอกใครว่าตรงไหน'], won('starfall', ['The grass lies down again.', 'หญ้าเอนตัวลงเหมือนเดิม'], { corruption: -8, relation: { boran: 6 }, time: 5 }))
    ]
  },
  {
    id: 'refugees', icon: '🛒', name: ['People on the road', 'ผู้คนบนถนน'], region: 'eldermoor', fromDay: 5, again: 24,
    steps: [
      { title: ['Forty strangers at the gate', 'คนแปลกหน้าสี่สิบคนที่หน้าประตู'], text: ['Their town is under water. The Elder is counting blankets.', 'เมืองของพวกเขาจมน้ำ ผู้เฒ่ากำลังนับผ้าห่ม'], days: 3 },
      { title: ['The gate stays shut', 'ประตูยังปิดอยู่'], text: ['They have made a camp against the outside of the fence. It is raining.', 'พวกเขาตั้งเพิงพิงรั้วด้านนอก ฝนกำลังตก'], days: 2, effects: { rep: { village: -2 } } }
    ],
    ignored: { text: ['One morning the camp was gone. Nobody saw which way they went.', 'เช้าวันหนึ่งเพิงพักหายไปหมด ไม่มีใครเห็นว่าพวกเขาไปทางไหน'], effects: { flags: { refugeesGone: true } } },
    rivals: ['The Silver Five led the strangers to a valley of their own. They named it after the wrong hero.', 'คณะดาบเงินพาคนแปลกหน้าไปหุบเขาแห่งใหม่ และตั้งชื่อตามวีรบุรุษผิดคน'],
    options: [
      act('w_ref_feed', ['Share out three packs of rations', 'แบ่งเสบียงสามห่อให้พวกเขา'], won('refugees', ['An old man gives you the only thing he saved from the flood. It is a ladle.', 'ชายชรามอบสิ่งเดียวที่เขาคว้ามาจากน้ำท่วมให้คุณ มันคือทัพพี'], { removeItems: ['trail_rations', 'trail_rations', 'trail_rations'], items: { mothers_ladle: 1 }, rep: { village: 6 }, relation: { all: 5 }, flags: { refugeesHome: true }, time: 1 }), { lockedReason: item('trail_rations', 'Trail Rations', 'เสบียงเดินทาง', 3) }),
      test('w_ref_speak', ['Talk the village into opening the gate', 'เกลี้ยกล่อมหมู่บ้านให้เปิดประตู'], 'cha', 13, won('refugees', ['By spring there are eleven new roofs and a cheese nobody had tasted before.', 'พอถึงฤดูใบไม้ผลิ มีหลังคาใหม่สิบเอ็ดหลังกับชีสที่ไม่มีใครเคยชิม'], { rep: { village: 10 }, price: { id: 'refugees', pct: -10, days: 12 }, flags: { refugeesHome: true }, time: 1 }), beat(['"And feed them with what?" It is a fair question.', '"แล้วจะเอาอะไรเลี้ยงพวกเขา" เป็นคำถามที่มีเหตุผล'], { rep: { village: -3 }, time: 1 })),
      act('w_ref_away', ['Tell them there is work at the Guild outpost', 'บอกพวกเขาว่าที่ค่ายกิลด์มีงานให้ทำ'], mixed('refugees', ['It is true, mostly. They thank you, and pick up their children.', 'ส่วนใหญ่ก็จริง พวกเขาขอบคุณคุณแล้วอุ้มเด็กขึ้น'], { rep: { guild: 4 }, relation: { boran: -4 }, time: 1 }))
    ]
  },
  {
    id: 'fair', icon: '🎪', name: ['The travelling fair', 'คาราวานงานวัด'], region: 'eldermoor', fromDay: 3, again: 12, friendly: true,
    steps: [{ title: ['Painted wagons in the square', 'เกวียนสีสดในลานหมู่บ้าน'], text: ['Everything is cheaper for three days, and there is a bear who can count.', 'ทุกอย่างถูกลงสามวัน และมีหมีที่นับเลขได้'], days: 3, effects: { price: { id: 'fair', pct: -20, days: 3 } } }],
    ignored: { text: ['The fair packed up before dawn. The bear waved.', 'คาราวานเก็บของก่อนรุ่งสาง หมีโบกมือลา'] },
    options: [
      test('w_fair_arm', ['Wrestle the strongman', 'ปล้ำแขนกับจอมพลัง'], 'str', 13, won('fair', ['He asks for a rematch, then for your autograph.', 'เขาขอแข่งใหม่ แล้วก็ขอลายเซ็น'], { gold: 70, rep: { village: 4 }, time: 1 }), lost('fair', ['He is very nice about it.', 'เขาใจดีกับคุณมาก'], { gold: -10, hp: -2, time: 1 })),
      test('w_fair_cards', ['Play cards with the fortune teller', 'เล่นไพ่กับหมอดู'], 'cha', 13, won('fair', ['She lets you keep one card. It is the Star.', 'เธอให้คุณเก็บไพ่ไว้หนึ่งใบ มันคือไพ่ดวงดาว'], { items: { lucky_charm: 1 }, boon: { id: 'fortune', name: ['Good Fortune', 'โชคเข้าข้าง'], icon: '🃏', days: 4, power: { lucky: true, crit: 1 } }, time: 1 }), lost('fair', ['She knew that you would lose. That was the reading.', 'เธอรู้อยู่แล้วว่าคุณจะแพ้ นั่นแหละคือคำทำนาย'], { gold: -25, time: 1 })),
      act('w_fair_dance', ['Dance until the lamps go out', 'เต้นรำจนตะเกียงดับ'], won('fair', ['Everyone sleeps badly and wakes up happy.', 'ทุกคนนอนไม่ค่อยหลับ แต่ตื่นมาอย่างมีความสุข'], { relation: { all: 8 }, rep: { village: 3 }, boon: { id: 'dance', name: ['Light Feet', 'เท้าเบา'], icon: '💃', days: 3, power: { initiative: 2, saves: 1 } }, time: 2 }))
    ]
  },
  {
    id: 'harvest', icon: '🌾', name: ['Harvest home', 'งานเก็บเกี่ยว'], region: 'eldermoor', fromDay: 9, again: 20, friendly: true,
    steps: [{ title: ['All hands to the fields', 'ลงแขกเกี่ยวข้าว'], text: ['Rain is coming, and the barley will not wait.', 'ฝนกำลังมา และข้าวบาร์เลย์ไม่รอใคร'], days: 2 }],
    ignored: { text: ['Half of the barley was saved. It will be a thin winter, but a winter.', 'เก็บบาร์เลย์ได้ครึ่งหนึ่ง หน้าหนาวนี้จะผอมหน่อย แต่ก็ยังผ่านไปได้'], effects: { price: { id: 'harvest', pct: 5, days: 6 } } },
    options: [
      act('w_harvest_help', ['Take a sickle and join the line', 'หยิบเคียวแล้วเข้าแถว'], won('harvest', ['Your back will remember this longer than any battle.', 'หลังของคุณจะจำเรื่องนี้ได้นานกว่าศึกไหนๆ'], { rep: { village: 10 }, items: { trail_rations: 3 }, price: { id: 'harvest', pct: -10, days: 8 }, time: 3 })),
      test('w_harvest_contest', ['Enter the barrel race', 'ลงแข่งกลิ้งถังเบียร์'], 'dex', 13, won('harvest', ['First prize is a pig. You give it back. It follows you anyway, as far as the bridge.', 'รางวัลที่หนึ่งคือหมู คุณคืนมันไป แต่มันก็เดินตามคุณอยู่ดีจนถึงสะพาน'], { rep: { village: 6 }, items: { roasted_boar_platter: 1 }, xp: 50, time: 2 }), lost('harvest', ['The barrel wins.', 'ถังชนะ'], { hp: -3, rep: { village: 3 }, time: 2 }))
    ]
  },
  {
    id: 'blight', icon: '🟣', name: ['The Scar is growing', 'รอยแผลกำลังขยาย'], region: 'corrupted_scar', fromDay: 8, again: 15, when: all(chapter1Done, s => (s.worldState?.corruptionLevel ?? 0) >= 35),
    steps: [
      { title: ['Purple frost on the wheat', 'น้ำค้างแข็งสีม่วงบนต้นข้าว'], text: ['It does not melt at noon.', 'มันไม่ละลายแม้ตอนเที่ยง'], days: 3, effects: { corruption: 2 } },
      { title: ['A tree with teeth', 'ต้นไม้ที่มีฟัน'], text: ['The foresters have stopped going in.', 'คนตัดไม้ไม่กล้าเข้าไปแล้ว'], days: 3, effects: { corruption: 4 } },
      { title: ['Something large is walking', 'มีบางสิ่งขนาดใหญ่กำลังเดิน'], text: ['You can feel it through the soles of your boots.', 'คุณรู้สึกถึงมันได้ผ่านพื้นรองเท้า'], days: 3, effects: { corruption: 5 } }
    ],
    ignored: { text: ['The Scar swallowed another valley. The maps have been redrawn.', 'รอยแผลกลืนหุบเขาไปอีกหนึ่งแห่ง แผนที่ต้องวาดใหม่'], effects: { corruption: 8, rep: { village: -5 } } },
    options: [
      battle('w_blight_fight', ['Bring the walking thing down', 'ล้มสิ่งที่กำลังเดินนั้น'], ['corrupted_aether_colossus'], won('blight', ['It takes a long time to finish falling.', 'มันใช้เวลานานกว่าจะล้มลงจนสุด'], { corruption: -14, items: { star_metal: 1, crystal_dust: 3 }, rep: { guild: 10, village: 8 }, time: 5 })),
      test('w_blight_ritual', ['Hold a cleansing vigil at its edge', 'ตั้งพิธีชำระที่ขอบรอยแผล'], 'wis', 15, won('blight', ['You sing until your voice goes. By morning there is one green thing in the purple, and it is spreading too.', 'คุณร้องเพลงจนเสียงหาย พอเช้ามามีสีเขียวหนึ่งจุดท่ามกลางสีม่วง และมันก็กำลังขยายเช่นกัน'], { corruption: -12, xp: 130, relation: { boran: 10, lyra: 5 }, time: 5 }), mixed('blight', ['It listens. Then it asks for something back.', 'มันฟัง แล้วก็ขอบางอย่างกลับคืน'], { corruption: -4, mp: -10, hp: -8, time: 5 })),
      act('w_blight_shard', ['Bury star metal at the edge', 'ฝังโลหะดาวไว้ที่ขอบ'], won('blight', ['The frost draws back from it like a tide.', 'น้ำค้างแข็งถอยห่างจากมันเหมือนน้ำลง'], { removeItems: ['star_metal'], corruption: -18, time: 5 }), { lockedReason: item('star_metal', 'Star Metal', 'โลหะดาว') })
    ]
  },
  {
    id: 'child', icon: '🧒', name: ['Pim is missing', 'พิมหายไป'], region: 'aetherwood', fromDay: 4,
    steps: [
      { title: ['A six-year-old and a kite', 'เด็กหกขวบกับว่าวหนึ่งตัว'], text: ['The kite was seen over Aetherwood at sunset. Pim was not.', 'มีคนเห็นว่าวเหนือป่าเอเธอร์วู้ดตอนตะวันตก แต่ไม่เห็นพิม'], days: 1 },
      { title: ['A second night', 'คืนที่สอง'], text: ['Her father has gone in after her with a bread knife.', 'พ่อของเธอตามเข้าไปพร้อมมีดหั่นขนมปัง'], days: 1 }
    ],
    ignored: { text: ['They found the kite. Her father still sets three plates.', 'พวกเขาพบว่าวแล้ว พ่อของเธอยังวางจานสามใบทุกมื้อ'], effects: { rep: { village: -12 }, relation: { all: -4 }, flags: { pimLost: true } } },
    rivals: ['The Silver Five came out of the wood at dawn with a girl asleep on one shield.', 'คณะดาบเงินเดินออกจากป่าตอนรุ่งสาง มีเด็กหญิงหลับอยู่บนโล่'],
    options: [
      test('w_child_track', ['Follow the small footprints', 'ตามรอยเท้าเล็กๆ'], 'wis', 13, won('child', ['She is up a tree, teaching a shadow wolf to sit.', 'เธออยู่บนต้นไม้ กำลังสอนหมาป่าเงาให้นั่ง'], { rep: { village: 18 }, xp: 90, relation: { all: 5 }, flags: { pimSafe: true }, time: 2 }), beat(['You find where she slept. The leaves are still warm.', 'คุณพบจุดที่เธอนอน ใบไม้ยังอุ่นอยู่'], { time: 2, xp: 20 })),
      act('w_child_light', ['Light a torch on the hill and keep it burning until she sees it', 'จุดคบเพลิงบนเนิน และเลี้ยงไฟไว้จนกว่าเธอจะเห็น'], won('child', ['She comes walking out at four in the morning, cross that nobody saved her any supper.', 'เธอเดินออกมาตอนตีสี่ หงุดหงิดที่ไม่มีใครเก็บข้าวเย็นไว้ให้'], { removeItems: ['torch'], rep: { village: 14 }, relation: { roland: 12, all: 3 }, flags: { pimSafe: true }, time: 3 }), { lockedReason: item('torch', 'Torch', 'คบเพลิง') })
    ]
  },
  {
    id: 'duel', icon: '🥈', name: ['The Silver Five want a word', 'คณะดาบเงินขอคุยด้วย'], region: 'guild_outpost', fromDay: 8, when: s => (s.realm?.rivals.fame || 0) >= 1 || !!s.storyFlags.motive_fame, personal: true,
    steps: [{ title: ['A glove on your table', 'ถุงมือบนโต๊ะของคุณ'], text: ['"We keep arriving where you should have been," says Seren, their captain. "Shall we find out who is better?"', '"พวกเรามักไปถึงที่ที่ท่านควรจะอยู่" เซเรน หัวหน้าคณะกล่าว "มาดูกันไหมว่าใครเก่งกว่า"'], days: 4 }],
    ignored: { text: ['The Silver Five tell the story of the empty chair in every tavern on the road.', 'คณะดาบเงินเล่าเรื่องเก้าอี้ว่างในทุกโรงเตี๊ยมริมทาง'], effects: { rep: { guild: -8 } } },
    options: [
      battle('w_duel_fight', ['Accept the duel', 'รับคำท้า'], ['faceless_knight', 'bone_archer'], won('duel', ['Seren laughs, flat on her back. "Good. I was getting bored." She gives you her own ring.', 'เซเรนนอนหงายหัวเราะ "ดี ข้าเริ่มเบื่ออยู่พอดี" เธอถอดแหวนของตัวเองให้คุณ'], { items: { blood_garnet: 1 }, rep: { guild: 12 }, flags: { rivalsBeaten: true }, time: 1 })),
      test('w_duel_ally', ['"There is enough trouble for both of us. Split the map?"', '"เรื่องเดือดร้อนมีพอสำหรับเราทั้งคู่ แบ่งแผนที่กันไหม"'], 'cha', 13, won('duel', ['She thinks about it for exactly one drink. "You take the north."', 'เธอคิดเป็นเวลาหนึ่งแก้วพอดี "ท่านเอาทางเหนือไป"'], { rep: { guild: 10, village: 5 }, xp: 100, flags: { rivalsAllied: true }, time: 1 }), lost('duel', ['"Afraid, then." She leaves the glove.', '"กลัวสินะ" เธอทิ้งถุงมือไว้'], { rep: { guild: -4 }, time: 1 }))
    ]
  },
  // ------------------------------------------------ The hero's own past
  {
    id: 'collectors', icon: '📕', name: ['The debt', 'หนี้ก้อนนั้น'], region: 'eldermoor', fromDay: 4, when: flag('motive_debt'), personal: true,
    steps: [
      { title: ['A letter with no stamp', 'จดหมายไม่ติดตรา'], text: ['"150, plus interest, plus the cost of finding you. 200 by the end of the week. Warmly, B.H."', '"150 บวกดอกเบี้ย บวกค่าตามหาตัวคุณ รวม 200 ภายในสัปดาห์นี้ ด้วยความนับถือ บ.ฮ."'], days: 3 },
      { title: ['Two men who never sit down', 'ชายสองคนที่ไม่เคยนั่ง'], text: ['They are polite to everyone. They know where you sleep.', 'พวกเขาสุภาพกับทุกคน และรู้ว่าคุณนอนที่ไหน'], days: 3 }
    ],
    ignored: { text: ['You wake up on the floor. Your purse is lighter, and there is a receipt pinned to your coat.', 'คุณตื่นมาบนพื้น ถุงเงินเบาลง และมีใบเสร็จกลัดอยู่บนเสื้อ'], effects: { gold: -200, hp: -15, rep: { outlaws: -10 } } },
    options: [
      act('w_debt_pay', ['Pay all of it', 'จ่ายให้หมด'], won('collectors', ['They count it twice, thank you, and give back the coat they took as security in another town.', 'พวกเขานับสองรอบ ขอบคุณ แล้วคืนเสื้อที่ยึดเป็นประกันไว้ในอีกเมืองหนึ่ง'], { gold: -200, rep: { outlaws: 12 }, items: { ember_cloak: 1 }, flags: { debtPaid: true } }), { lockedReason: gold(200) }),
      battle('w_debt_fight', ['Pay them in steel', 'จ่ายด้วยเหล็กกล้า'], ['bandit_scout', 'shadow_assassin'], won('collectors', ['Word travels: you are expensive to collect from.', 'ข่าวแพร่ออกไปว่า การทวงหนี้จากคุณนั้นแพง'], { rep: { outlaws: -20, guild: 5 }, xp: 60 })),
      test('w_debt_talk', ['Offer the Baron a favour instead', 'เสนอทำงานให้บารอนแทน'], 'cha', 14, won('collectors', ['"A favour," says the taller one, writing it down. "He likes those better anyway."', '"งานหนึ่งชิ้น" คนตัวสูงจดลงสมุด "ท่านชอบแบบนั้นมากกว่าอยู่แล้ว"'], { rep: { outlaws: 15 }, flags: { owesBaron: true } }), beat(['The interest goes up while you are still talking.', 'ดอกเบี้ยเพิ่มขึ้นขณะที่คุณยังพูดไม่จบ'], { gold: -30 }))
    ]
  },
  {
    id: 'ribbon', icon: '🎀', name: ['Your sister\'s ribbon', 'ริบบิ้นของน้องสาว'], region: 'eldermoor', fromDay: 5, when: flag('motive_sibling'), personal: true,
    steps: [
      { title: ['A child is wearing it', 'มีเด็กผูกมันอยู่'], text: ['Green, with one corner burnt. You burnt it, when you were nine.', 'สีเขียว มุมหนึ่งไหม้ คุณเป็นคนทำไหม้ตอนเก้าขวบ'], days: 5 }
    ],
    ignored: { text: ['The child\'s family moved away. The ribbon went with them.', 'ครอบครัวของเด็กย้ายไปแล้ว ริบบิ้นก็ไปด้วย'], effects: { flags: { ribbonLost: true } } },
    options: [
      test('w_ribbon_ask', ['Kneel down and ask her where she found it', 'คุกเข่าลงถามเธอว่าได้มันมาจากไหน'], 'cha', 11, won('ribbon', ['"The Elder gave it to me. He has a whole drawer." She unties it and gives it to you, because of your face.', '"ท่านผู้เฒ่าให้หนูค่ะ ท่านมีทั้งลิ้นชักเลย" เธอแกะมันออกแล้วยื่นให้คุณ เพราะสีหน้าของคุณ'], { xp: 80, flags: { sisterRibbon: true, suspectElder: true }, relation: { all: 5 }, time: 1 }), mixed('ribbon', ['She runs. But she looked at the Elder\'s house before she did.', 'เธอวิ่งหนีไป แต่ก่อนวิ่ง เธอหันไปมองบ้านผู้เฒ่า'], { flags: { suspectElder: true }, time: 1 })),
      act('w_ribbon_leave', ['Let her keep it. It looks right on her', 'ปล่อยให้เธอเก็บไว้ มันเหมาะกับเธอ'], won('ribbon', ['You tell her that it is lucky. It is the first thing about your sister you have said aloud in nine years.', 'คุณบอกเธอว่ามันนำโชค นั่นเป็นเรื่องแรกเกี่ยวกับน้องสาวที่คุณพูดออกมาในรอบเก้าปี'], { rep: { village: 6 }, boon: { id: 'peace', name: ['A Lighter Heart', 'ใจที่เบาลง'], icon: '🎀', days: 8, power: { maxHp: 8, saves: 1 } } }))
    ]
  },
  {
    id: 'memorial', icon: '🕯️', name: ['A name on the Guild wall', 'ชื่อบนกำแพงกิลด์'], region: 'guild_outpost', fromDay: 6, when: all(flag('motive_oath'), chapter1Done), personal: true,
    steps: [{ title: ['Valdis is carving names', 'วัลดิสกำลังสลักชื่อ'], text: ['She has reached your friend. She asks how it is spelled, and what to put under it.', 'เธอสลักมาถึงชื่อเพื่อนของคุณแล้ว เธอถามว่าสะกดอย่างไร และจะเขียนอะไรไว้ข้างใต้'], days: 6 }],
    ignored: { text: ['She guessed. It is spelled wrong, forever, in stone.', 'เธอต้องเดาเอง มันสะกดผิดอยู่บนหินไปตลอดกาล'], effects: { rep: { guild: -4 } } },
    options: [
      act('w_mem_true', ['"They were afraid, and they went anyway."', '"เขากลัว แต่เขาก็ไป"'], won('memorial', ['She carves it without looking up. It takes her a while to see the stone clearly.', 'เธอสลักโดยไม่เงยหน้า กว่าจะมองหินชัดก็ใช้เวลาอยู่พักหนึ่ง'], { rep: { guild: 10 }, xp: 60, boon: { id: 'oath', name: ['Oath Remembered', 'คำสาบานที่ถูกจดจำ'], icon: '🕯️', days: 10, power: { saves: 1, bossPct: 10 } }, flags: { oathCarved: true }, time: 2 })),
      act('w_mem_grand', ['"The bravest sword in the north."', '"ดาบที่กล้าหาญที่สุดในแดนเหนือ"'], won('memorial', ['It is a good line. People will touch it for luck. It is not true, and only you know that.', 'มันเป็นประโยคที่ดี ผู้คนจะมาแตะเพื่อเอาโชค มันไม่จริง และมีแต่คุณที่รู้'], { rep: { guild: 16, village: 4 }, time: 2 }))
    ]
  },
  {
    id: 'dream', icon: '🌠', name: ['The same dream again', 'ฝันเดิมอีกแล้ว'], region: 'aetherwood', fromDay: 3, when: any(flag('motive_star'), flag('starSawYou')), personal: true,
    steps: [{ title: ['It says your name', 'มันเรียกชื่อคุณ'], text: ['You wake up standing, with your hand on the door.', 'คุณตื่นขึ้นมาในท่ายืน มือจับลูกบิดประตูอยู่'], days: 4 }],
    ignored: { text: ['You tie your ankle to the bed. It works. You miss the music.', 'คุณผูกข้อเท้าไว้กับเตียง มันได้ผล แต่คุณคิดถึงเสียงดนตรี'], effects: { mp: -4 } },
    options: [
      act('w_dream_follow', ['Do not wake up. Follow it', 'อย่าตื่น ตามมันไป'], won('dream', ['Down, and down, on worn steps. Something enormous is trying to be quiet so that it does not scare you.', 'ลงไป ลงไป บนบันไดที่สึกกร่อน มีบางสิ่งมหึมาพยายามเงียบเพื่อไม่ให้คุณกลัว'], { mp: 12, corruption: 4, flags: { heardCrystal: true, sangToStar: true }, boon: { id: 'starlight', name: ['Starlit', 'อาบแสงดาว'], icon: '🌠', days: 6, power: { skillPct: 12, mpRegen: 1 } } })),
      test('w_dream_ask', ['Ask it what it wants', 'ถามมันว่าต้องการอะไร'], 'wis', 13, won('dream', ['"HOME," it says, very small.', '"บ้าน" มันตอบ เสียงเล็กมาก'], { xp: 90, flags: { heardCrystal: true } }), mixed('dream', ['It answers in a language made of falling. You wake with a nosebleed.', 'มันตอบด้วยภาษาที่ทำจากการร่วงหล่น คุณตื่นมาพร้อมเลือดกำเดา'], { hp: -6, mp: 6 })),
      act('w_dream_refuse', ['Stay awake until it stops', 'ฝืนตื่นไว้จนกว่ามันจะหยุด'], won('dream', ['It takes three nights. The silence afterwards is worse.', 'ใช้เวลาสามคืน ความเงียบหลังจากนั้นแย่กว่า'], { corruption: -5, hp: -5, time: 4 }))
    ]
  },
  ...COMPANY_EVENTS
];

/** Small news for days when nothing is on fire. Some of it changes things a little. */
export const AMBIENT_NEWS: { icon: string; text: Text; region?: string; when?: Check; effects?: Consequence }[] = [
  { icon: '🐓', text: ['Barnaby\'s rooster has started crowing at midnight. Barnaby blames the moon.', 'ไก่ของบาร์นาบีเริ่มขันตอนเที่ยงคืน บาร์นาบีโทษพระจันทร์'] },
  { icon: '💍', text: ['The miller\'s daughter and the gatekeeper are engaged. Everyone knew except the miller.', 'ลูกสาวคนโม่แป้งหมั้นกับยามเฝ้าประตูแล้ว ทุกคนรู้ยกเว้นคนโม่แป้ง'] },
  { icon: '🍺', text: ['The inn has a new ale. It is called Regret, and it is very popular.', 'โรงเตี๊ยมมีเบียร์ตัวใหม่ชื่อ "เสียใจภายหลัง" ขายดีมาก'] },
  { icon: '🧵', text: ['A tailor from the coast has set up in the square. Cloaks are in fashion again.', 'ช่างตัดเสื้อจากชายทะเลมาเปิดร้านในลานหมู่บ้าน ผ้าคลุมกลับมาเป็นที่นิยม'], effects: { price: { id: 'tailor', pct: -5, days: 3 } } },
  { icon: '🎣', text: ['Someone caught a fish with a crystal eye. They let it go.', 'มีคนตกปลาที่มีตาเป็นคริสตัลได้ แล้วก็ปล่อยมันไป'] },
  { icon: '📯', text: ['The Guild posted six new contracts. The Silver Five took five of them.', 'กิลด์ติดประกาศงานใหม่หกงาน คณะดาบเงินรับไปห้า'], when: chapter1Done, region: 'guild_outpost' },
  { icon: '⚒️', text: ['Aldric broke his best hammer and swore for an hour. Prices at the forge are up.', 'อัลดริกทำค้อนตัวโปรดหัก และสบถอยู่หนึ่งชั่วโมง ราคาที่โรงตีเหล็กขึ้น'], effects: { price: { id: 'hammer', pct: 5, days: 3 } } },
  { icon: '🌧️', text: ['The stream has risen again. The lower path is mud.', 'ลำธารเอ่อขึ้นอีกแล้ว ทางเดินล่างกลายเป็นโคลน'] },
  { icon: '🦉', text: ['Owls have been seen in daylight over Aetherwood, all flying west.', 'มีคนเห็นนกฮูกบินกลางวันเหนือป่าเอเธอร์วู้ด บินไปทางตะวันตกทั้งหมด'], region: 'aetherwood' },
  { icon: '🔔', text: ['The chapel bell rang once at noon. Nobody was in the tower.', 'ระฆังโบสถ์ดังหนึ่งครั้งตอนเที่ยง ไม่มีใครอยู่บนหอ'], when: chapter2Done },
  { icon: '🪦', text: ['Fresh flowers on Else\'s grave again. Her husband says that it was not him.', 'มีดอกไม้สดบนหลุมศพของเอลเซอีกแล้ว สามีเธอบอกว่าไม่ใช่เขา'], when: s => s.storyFlags.villagersSaved === 2 },
  { icon: '🏹', text: ['Tomas won the archery prize, sitting down.', 'โทมัสชนะการแข่งยิงธนู ในท่านั่ง'], when: any(flag('tomasWounded'), flag('abandonedTomas')) },
  { icon: '🌲', text: ['The pine by the gate has grown another arm\'s length overnight.', 'ต้นสนข้างประตูสูงขึ้นอีกหนึ่งช่วงแขนในคืนเดียว'], when: flag('sharedShard') },
  { icon: '🧀', text: ['The newcomers have opened a cheese stall. There is a queue.', 'ชาวบ้านใหม่เปิดแผงขายชีส มีคนต่อแถวยาว'], when: flag('refugeesHome'), effects: { price: { id: 'cheese', pct: -5, days: 4 } } },
  { icon: '🪁', text: ['Pim has built a bigger kite.', 'พิมทำว่าวตัวใหญ่กว่าเดิม'], when: flag('pimSafe') },
  { icon: '🐉', text: ['A shepherd swears that a white shadow kept the wolves off his flock all night.', 'คนเลี้ยงแกะสาบานว่ามีเงาสีขาวคอยกันหมาป่าให้ฝูงแกะของเขาทั้งคืน'], when: flag('drakeFriend') },
  { icon: '🕯️', text: ['Candles are lit in the hills. The cult is counting its members again.', 'มีเทียนจุดอยู่บนเนินเขา ลัทธิกำลังนับจำนวนคนอีกครั้ง'], when: not(flag('sparedCultists')), effects: { corruption: 1 } },
  { icon: '🥇', text: ['Children are playing "heroes" in the square. Two of them are arguing over who gets to be you.', 'เด็กๆ เล่นเป็นวีรบุรุษอยู่ในลาน สองคนเถียงกันว่าใครจะได้เป็นคุณ'], when: rep('village', 40) },
  { icon: '😒', text: ['A bucket of water missed you by a hand. "Sorry," says the window, and shuts.', 'ถังน้ำพลาดคุณไปหนึ่งฝ่ามือ "โทษที" หน้าต่างพูด แล้วก็ปิดลง'], when: s => (s.reputation.village || 0) < 5 },
  { icon: '📜', text: ['A scholar in the south has proved that stars cannot fall. He is very upset.', 'ปราชญ์ทางใต้พิสูจน์ได้ว่าดวงดาวไม่มีวันร่วงหล่น เขาหงุดหงิดมาก'] }
];

export const eventCount = (s: GameSaveData, ...kinds: string[]): number =>
  Object.values(s.realm?.outcomes || {}).filter(o => kinds.includes(o)).length;

