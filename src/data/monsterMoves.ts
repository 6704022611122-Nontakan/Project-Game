/**
 * What each creature can do. A move is a list of plain effects that engine/monsterTurn.ts
 * plays; a trait is a habit that is always on, and always comes with a way to beat it.
 */

import { AbilityScores, ElementalType, StatusEffectType } from '../types/game';

export type Text = [en: string, th: string];
export interface Inflict { type: StatusEffectType; chance: number; turns: number; power?: number; save: keyof AbilityScores }
export type Effect =
  | { hit: { dice: [count: number, sides: number]; mult: number; at: 'target' | 'all' | 'back' | 'weak' | 'two'; times?: number; element?: ElementalType; save?: keyof AbilityScores; inflict?: Inflict; drain?: number; adv?: boolean } }
  | { barrier: number } | { heal: { pct: number; who: 'self' | 'ally' | 'all' } } | { summon: { id: string; count?: number; hp: number } }
  | { enrage: { who: 'self' | 'all'; power: number; turns: number } } | { steal: number } | { drainMp: number } | { stance: 'counter' | 'vanish' } | { flee: true } | { bleedSelf: number } | { guard: true };

export interface Move {
  id: string; name: Text; tell: Text; icon: string; danger: 'normal' | 'high' | 'critical';
  /** Turns to wait before it can be used again. */
  cd?: number; weight?: number;
  /** Shown one turn, unleashed the next. Enough damage in between breaks it. */
  windup?: boolean;
  when?: 'hurt' | 'allies' | 'room' | 'wounded_ally' | 'phase2' | 'phase3' | 'late' | 'rich' | 'first';
  do: Effect[];
}

const hit = (count: number, sides: number, mult: number, at: 'target' | 'all' | 'back' | 'weak' | 'two' = 'target', rest: object = {}): Effect => ({ hit: { dice: [count, sides], mult, at, ...rest } });
const inf = (type: StatusEffectType, chance: number, turns: number, save: keyof AbilityScores, power = 0): Inflict => ({ type, chance, turns, save, power });
const mv = (id: string, name: Text, tell: Text, icon: string, danger: Move['danger'], effects: Effect[], rest: Partial<Move> = {}): Move => ({ id, name, tell, icon, danger, do: effects, ...rest });

const HORN = mv('horn', ['War Horn', 'เป่าเขาเรียกพวก'], ['Reaching for a horn to call more goblins', 'กำลังคว้าเขาสัตว์มาเป่าเรียกพวก'], '📯', 'high', [{ summon: { id: 'goblin_skirmisher', hp: 0.5 } }], { when: 'room', cd: 6 });
const WEB = mv('web', ['Web', 'พ่นใย'], ['Drawing out a rope of web', 'กำลังชักใยเส้นหนา'], '🕸️', 'normal', [hit(1, 4, 0.4, 'target', { save: 'dex', inflict: inf('slowed', 1, 2, 'str') })], { cd: 3 });

export const MOVES: Record<string, Move[]> = {
  shadow_wolf: [
    mv('bite', ['Hamstring', 'งับเอ็นขา'], ['Circling toward whoever looks weakest', 'เดินวนเข้าหาคนที่ดูอ่อนแรงที่สุด'], '🐺', 'normal', [hit(1, 6, 1, 'weak', { inflict: inf('bleeding', 0.4, 3, 'con', 2) })], { weight: 3 }),
    mv('howl', ['Howl', 'หอนเรียกฝูง'], ['Lifting its head to howl: the pack will hit harder', 'เงยหน้าเตรียมหอน ฝูงจะกัดแรงขึ้น'], '🌕', 'high', [{ enrage: { who: 'all', power: 3, turns: 2 } }], { when: 'allies', cd: 4 })
  ],
  bloodfang_alpha: [
    mv('savage', ['Savage', 'ขย้ำซ้ำ'], ['Baring its teeth for two quick bites', 'แยกเขี้ยวเตรียมงับสองครั้งติด'], '🩸', 'high', [hit(1, 6, 0.7, 'weak', { times: 2, inflict: inf('bleeding', 0.4, 3, 'con', 3) })], { weight: 3 }),
    mv('call', ['Call the Pack', 'เรียกฝูง'], ['Calling something out of the trees', 'กำลังเรียกบางอย่างออกมาจากพงไม้'], '🌕', 'high', [{ summon: { id: 'shadow_wolf', hp: 0.7 } }], { when: 'room', cd: 5 }),
    mv('pounce', ['Throat Pounce', 'กระโจนใส่คอหอย'], ['Crouching low and going very still…', 'หมอบต่ำและนิ่งสนิท…'], '💥', 'critical', [hit(3, 6, 1.1, 'weak', { inflict: inf('bleeding', 1, 3, 'con', 4) })], { windup: true, cd: 4 })
  ],
  frost_drake: [
    mv('claws', ['Claw and Bite', 'ตะปบแล้วงับ'], ['Shifting its weight to strike twice', 'ถ่ายน้ำหนักเตรียมโจมตีสองครั้ง'], '🐉', 'normal', [hit(1, 6, 0.7, 'target', { times: 2 })], { weight: 3 }),
    mv('gust', ['Wing Gust', 'กระพือปีก'], ['Spreading its wings toward the back row', 'กางปีกหันไปทางแถวหลัง'], '🌬️', 'high', [hit(1, 8, 0.6, 'back', { save: 'str', inflict: inf('slowed', 0.6, 2, 'con') })], { cd: 3 }),
    mv('breath', ['Frost Breath', 'ลมหายใจเหมันต์'], ['Drawing one long, freezing breath…', 'สูดลมหายใจเย็นเฉียบเข้าไปยาวๆ…'], '❄️', 'critical', [hit(2, 8, 0.9, 'all', { element: 'ice', save: 'dex', inflict: inf('frozen', 0.35, 1, 'con') })], { windup: true, cd: 4 })
  ],
  goblin_hunter: [
    mv('arrow', ['Poisoned Arrow', 'ลูกศรอาบพิษ'], ['Dipping an arrow, eyes on your back row', 'จุ่มลูกศรในขวด ตามองแถวหลัง'], '🏹', 'normal', [hit(1, 6, 1, 'back', { inflict: inf('poison', 0.6, 3, 'con', 2) })], { weight: 3 }),
    mv('snare', ['Snare', 'กับดักบ่วง'], ['Laying a snare on the ground', 'กำลังวางบ่วงบนพื้น'], '🪤', 'normal', [hit(1, 4, 0.6, 'target', { save: 'dex', inflict: inf('slowed', 1, 3, 'dex') })], { cd: 3 }), { ...HORN, when: 'hurt' }
  ],
  goblin_skirmisher: [
    mv('stab', ['Dirty Stab', 'แทงใต้เข็มขัด'], ['Grinning at your knees', 'ยิ้มมองหัวเข่าของคุณ'], '👺', 'normal', [hit(1, 6, 1)], { weight: 3 }),
    mv('purse', ['Cut the Purse', 'ตัดถุงเงิน'], ['Eyeing your purse. It will give the gold back when beaten', 'จ้องถุงเงินของคุณ ถ้าปราบได้จะได้ทองคืน'], '💰', 'normal', [hit(1, 4, 0.5), { steal: 8 }], { cd: 4, when: 'rich' })
  ],
  faceless_knight: [
    mv('cleave', ['Cleave', 'ฟันกวาด'], ['Swinging wide enough for two', 'ง้างดาบกว้างพอสำหรับสองคน'], '⚔️', 'normal', [hit(1, 8, 0.8, 'two')], { weight: 3 }),
    mv('counter', ['Mirror Guard', 'ท่าสวนดาบ'], ['Lowering its blade: weapon hits will be thrown back. Use skills or wait', 'ลดดาบลงรอ ใครฟันจะโดนสวน ให้ใช้สกิลหรือรอ'], '🪞', 'high', [{ stance: 'counter' }], { cd: 4 }),
    mv('sentence', ['Sentence', 'คำพิพากษา'], ['Raising the sword straight up, saying a name nobody can hear…', 'ชูดาบขึ้นตรง เอ่ยชื่อที่ไม่มีใครได้ยิน…'], '💥', 'critical', [hit(3, 6, 1.3)], { windup: true, cd: 4 })
  ],
  living_armor: [
    mv('swing', ['Hollow Swing', 'ฟันกลวง'], ['The sword moves before the arm does', 'ดาบขยับก่อนแขน'], '⚔️', 'normal', [hit(1, 8, 1)], { weight: 3 }),
    mv('counter', ['Mirror Guard', 'ท่าสวนดาบ'], ['Standing perfectly still: weapon hits will be thrown back', 'ยืนนิ่งสนิท ใครฟันจะโดนสวน'], '🪞', 'high', [{ stance: 'counter' }, { barrier: 0.12 }], { cd: 3 }),
    mv('rattle', ['Come Apart', 'แยกร่าง'], ['Every plate is starting to spin…', 'แผ่นเกราะทุกชิ้นเริ่มหมุน…'], '🌀', 'critical', [hit(2, 6, 0.9, 'all', { save: 'dex' })], { windup: true, cd: 4 })
  ],
  hollow_warden: [
    mv('sweep', ['Halberd Sweep', 'กวาดง้าว'], ['Setting its feet for a wide sweep', 'ตั้งเท้าเตรียมกวาดง้าววงกว้าง'], '⚔️', 'normal', [hit(1, 8, 0.9, 'two', { inflict: inf('stunned', 0.2, 1, 'con') })], { weight: 3 }),
    mv('oath', ['Remember the Oath', 'รำลึกคำสัตย์'], ['Light is closing over the cracks in its armor', 'แสงกำลังปิดรอยร้าวบนเกราะ'], '🛡️', 'high', [{ barrier: 0.1 }], { cd: 5 }),
    mv('judge', ['Judgement', 'พิพากษา'], ['Planting the halberd. The whole hall is humming…', 'ปักง้าวลงพื้น ทั้งโถงเริ่มสั่นครวญ…'], '☠️', 'critical', [hit(2, 8, 0.9, 'all', { element: 'holy', save: 'con' })], { windup: true, cd: 3 }),
    mv('plea', ['"Leave, please"', '"ไปซะ ขอร้อง"'], ['Reaching out an open hand', 'ยื่นมือเปล่าออกมา'], '🔮', 'high', [hit(1, 8, 0.8, 'target', { element: 'dark', save: 'wis', inflict: inf('feared', 0.7, 2, 'wis') })], { when: 'phase2', cd: 2, weight: 2 })
  ],
  cultist_infiltrator: [
    mv('bolt', ['Dark Bolt', 'ศรมืด'], ['Whispering at one of you', 'กระซิบใส่คนหนึ่งในพวกคุณ'], '🔮', 'normal', [hit(1, 8, 0.8, 'target', { element: 'dark', save: 'wis', inflict: inf('cursed', 0.4, 2, 'wis') })], { weight: 3 }),
    mv('rite', ['Blood Rite', 'พิธีโลหิต'], ['Cutting a palm to feed the others', 'กรีดฝ่ามือเพื่อเสริมพลังให้พวก'], '🩸', 'high', [{ bleedSelf: 0.12 }, { heal: { pct: 0.22, who: 'ally' } }, { enrage: { who: 'all', power: 2, turns: 2 } }], { when: 'allies', cd: 4 }),
    mv('knife', ['Ritual Knife', 'มีดบูชายัญ'], ['Stepping in close, knife low', 'ขยับเข้ามาใกล้ มีดถือต่ำ'], '🗡️', 'normal', [hit(1, 6, 1.1, 'target', { drain: 40 })], { cd: 2 })
  ],
  stone_golem: [
    mv('fist', ['Stone Fist', 'หมัดศิลา'], ['One arm is grinding upward', 'แขนข้างหนึ่งค่อยๆ ยกขึ้น'], '👊', 'normal', [hit(1, 8, 1)], { weight: 3 }),
    mv('harden', ['Harden', 'แข็งตัว'], ['Pulling loose stones back into itself', 'ดูดก้อนหินรอบตัวกลับเข้าร่าง'], '🧱', 'normal', [{ barrier: 0.2 }], { cd: 4 }),
    mv('slam', ['Ground Slam', 'ทุบแผ่นดิน'], ['Both fists are up. The floor will not like this…', 'ชูหมัดทั้งสองข้าง พื้นคงไม่รอด…'], '💥', 'critical', [hit(2, 6, 0.9, 'all', { save: 'dex', inflict: inf('stunned', 0.4, 1, 'str') })], { windup: true, cd: 4 })
  ],
  corrupted_aether_colossus: [
    mv('crush', ['Crush', 'บดขยี้'], ['Leaning over the front row', 'โน้มตัวลงมาเหนือแถวหน้า'], '👊', 'normal', [hit(1, 10, 1)], { weight: 3 }),
    mv('shards', ['Crystal Rain', 'ฝนคริสตัล'], ['The crystals on its back are cracking loose', 'คริสตัลบนหลังเริ่มแตกหลุด'], '💎', 'high', [hit(1, 8, 0.6, 'all', { save: 'dex' })], { cd: 3 }),
    mv('beam', ['Core Beam', 'ลำแสงแกนกลาง'], ['The core in its chest is getting brighter…', 'แกนกลางอกสว่างขึ้นเรื่อยๆ…'], '☠️', 'critical', [hit(3, 8, 1.1, 'two', { element: 'lightning', save: 'dex', inflict: inf('shocked', 1, 2, 'con') })], { windup: true, cd: 3 })
  ],
  malakor_void_seeker: [
    mv('lance', ['Void Lance', 'หอกความว่างเปล่า'], ['Pointing his staff at one of you', 'ชี้คทามาที่คนหนึ่งในพวกคุณ'], '🔮', 'normal', [hit(1, 10, 0.8, 'target', { element: 'dark', save: 'dex', inflict: inf('cursed', 0.4, 2, 'wis') })], { weight: 3 }),
    mv('still', ['Stillness', 'หยุดนิ่ง'], ['Counting under his breath', 'นับเลขเบาๆ อยู่ในลำคอ'], '❄️', 'high', [hit(1, 8, 0.6, 'target', { element: 'ice', save: 'con', inflict: inf('frozen', 0.5, 1, 'con') })], { cd: 4 }),
    mv('siphon', ['Siphon', 'ดูดมนตรา'], ['Drinking the light around your casters', 'ดื่มแสงรอบตัวผู้ร่ายเวทของคุณ'], '🌀', 'high', [{ drainMp: 3 }, { barrier: 0.05 }], { when: 'phase2', cd: 4 }),
    mv('servants', ['Faithful Hands', 'มือผู้ศรัทธา'], ['Snapping his fingers', 'ดีดนิ้ว'], '📯', 'high', [{ summon: { id: 'cultist_infiltrator', hp: 0.4 } }], { when: 'phase2', cd: 7 }),
    mv('collapse', ['Collapse', 'ยุบสลาย'], ['Folding the air into a black point…', 'พับอากาศจนเหลือเพียงจุดดำ…'], '☠️', 'critical', [hit(2, 6, 0.7, 'all', { element: 'dark', save: 'con' })], { windup: true, cd: 4 })
  ],
  dungeon_mimic: [
    mv('lash', ['Tongue Lash', 'ตวัดลิ้น'], ['The tongue is tasting the air', 'ลิ้นกำลังชิมอากาศ'], '👅', 'normal', [hit(1, 8, 0.9, 'back', { inflict: inf('slowed', 0.6, 2, 'str') })], { weight: 3 }),
    mv('spit', ['Coin Spit', 'พ่นเหรียญ'], ['Rattling like a shaken purse', 'ส่งเสียงกรุ๊งกริ๊งเหมือนถุงเงิน'], '🪙', 'high', [hit(1, 6, 0.6, 'all', { save: 'dex' })], { cd: 3 }),
    mv('swallow', ['Swallow', 'กลืนทั้งตัว'], ['Opening much wider than a chest should…', 'อ้าปากกว้างกว่าที่หีบควรจะทำได้…'], '💥', 'critical', [hit(3, 6, 1.2, 'target', { drain: 60, inflict: inf('stunned', 0.6, 1, 'str') })], { windup: true, cd: 4 })
  ],
  frost_spider: [mv('bite', ['Cold Fangs', 'เขี้ยวเย็น'], ['Fangs clicking', 'เขี้ยวกระทบกันดังกริ๊ก'], '🕷️', 'normal', [hit(1, 6, 1, 'target', { inflict: inf('poison', 0.6, 3, 'con', 3) })], { weight: 3 }), WEB,
    mv('cocoon', ['Cocoon', 'ห่อรังไหม'], ['Wrapping something. It is going to be one of you…', 'กำลังห่อบางอย่าง และมันจะเป็นคนใดคนหนึ่งในพวกคุณ…'], '🕸️', 'critical', [hit(2, 6, 0.8, 'weak', { save: 'dex', inflict: inf('frozen', 0.8, 1, 'str') })], { windup: true, cd: 5 })],
  crystal_spider: [mv('bite', ['Glass Fangs', 'เขี้ยวแก้ว'], ['Light is running down its fangs', 'แสงไหลลงมาตามเขี้ยว'], '🕷️', 'normal', [hit(1, 6, 1, 'target', { inflict: inf('bleeding', 0.6, 3, 'con', 3) })], { weight: 3 }), WEB,
    mv('prism', ['Prism', 'ปริซึม'], ['Turning its back to the light: weapon hits will be thrown back', 'หันหลังรับแสง ใครฟันจะโดนสะท้อน'], '💎', 'high', [{ stance: 'counter' }], { cd: 4 })],
  skeleton_warrior: [
    mv('hack', ['Hack', 'สับ'], ['Raising a notched sword', 'ยกดาบบิ่นขึ้น'], '⚔️', 'normal', [hit(1, 6, 1)], { weight: 3 }),
    mv('wall', ['Shield Wall', 'กำแพงโล่'], ['Locking its shield. The next hit will do less', 'ตั้งโล่แน่น การโจมตีถัดไปจะเบาลง'], '🛡️', 'normal', [{ guard: true }], { cd: 3 }),
    mv('bash', ['Bone Bash', 'กระแทกกระดูก'], ['Leading with the shield', 'เอาโล่นำหน้า'], '💢', 'high', [hit(1, 6, 0.8, 'target', { inflict: inf('stunned', 0.4, 1, 'con') })], { cd: 3 })
  ],
  bone_archer: [
    mv('shot', ['Bone Arrow', 'ลูกศรกระดูก'], ['Picking somebody in the back row', 'เล็งคนในแถวหลัง'], '🏹', 'normal', [hit(1, 6, 1, 'back', { inflict: inf('bleeding', 0.4, 3, 'con', 2) })], { weight: 3 }),
    mv('volley', ['Volley', 'ห่าลูกศร'], ['Fitting three arrows at once', 'พาดลูกศรสามดอกพร้อมกัน'], '🌧️', 'high', [hit(1, 6, 0.5, 'all')], { cd: 3 }),
    mv('aim', ['Take Aim', 'เล็งนิ่ง'], ['Not breathing. It does not need to…', 'กลั้นหายใจ ทั้งที่มันไม่ต้องหายใจ…'], '🎯', 'critical', [hit(3, 6, 1.1, 'back', { adv: true })], { windup: true, cd: 4 })
  ],
  shadow_assassin: [
    mv('fangs', ['Twin Fangs', 'เขี้ยวคู่'], ['Both knives, one target', 'มีดสองเล่ม เป้าหมายเดียว'], '🗡️', 'high', [hit(1, 4, 0.7, 'weak', { times: 2, inflict: inf('poison', 0.5, 3, 'con', 3) })], { weight: 3 }),
    mv('vanish', ['Vanish', 'หายตัว'], ['Fading out. Very hard to hit until it strikes. Area skills still find it', 'กำลังจางหาย โจมตีโดนยากจนกว่ามันจะลงมือ แต่สกิลหมู่ยังโดน'], '👤', 'high', [{ stance: 'vanish' }], { cd: 3 }),
    mv('execute', ['Kiss Goodnight', 'จูบราตรีสวัสดิ์'], ['You have lost sight of it completely…', 'คุณมองไม่เห็นมันอีกแล้ว…'], '💥', 'critical', [hit(3, 6, 1.1, 'weak', { adv: true })], { windup: true, cd: 5 })
  ],
  bandit_scout: [
    mv('slash', ['Slash', 'ฟันเฉียง'], ['Stepping in with a crooked blade', 'ก้าวเข้ามาพร้อมดาบบิดเบี้ยว'], '🗡️', 'normal', [hit(1, 6, 1)], { weight: 3 }),
    mv('sand', ['Pocket Sand', 'ปาทรายใส่ตา'], ['One hand is in his pocket', 'มือข้างหนึ่งล้วงกระเป๋า'], '💨', 'normal', [hit(1, 2, 0.2, 'target', { save: 'dex', inflict: inf('feared', 1, 1, 'con') })], { cd: 3 }),
    mv('purse', ['Your Money', 'เอาเงินมา'], ['Eyeing your purse. Beat him to get it back', 'จ้องถุงเงินของคุณ ปราบได้จะได้ทองคืน'], '💰', 'normal', [hit(1, 4, 0.5), { steal: 14 }], { cd: 4, when: 'rich' })
  ],
  magma_fiend: [
    mv('claw', ['Molten Claw', 'กรงเล็บหลอมเหลว'], ['Dripping on the floor. The floor is losing', 'หยดลงพื้น และพื้นกำลังแพ้'], '🔥', 'normal', [hit(1, 8, 0.9, 'target', { element: 'fire', inflict: inf('burning', 0.6, 3, 'dex', 3) })], { weight: 3 }),
    mv('stoke', ['Stoke', 'โหมไฟ'], ['Breathing in, getting hotter', 'สูดลมหายใจ ร้อนขึ้นเรื่อยๆ'], '♨️', 'high', [{ enrage: { who: 'self', power: 4, turns: 3 } }], { cd: 4 }),
    mv('erupt', ['Eruption', 'ปะทุ'], ['The cracks are turning white…', 'รอยแตกเริ่มเป็นสีขาว…'], '🌋', 'critical', [hit(2, 8, 0.9, 'all', { element: 'fire', save: 'dex', inflict: inf('burning', 1, 3, 'dex', 3) })], { windup: true, cd: 4 })
  ],
  abyssal_necromancer: [
    mv('drain', ['Soul Drain', 'ดูดวิญญาณ'], ['Beckoning at somebody\'s shadow', 'กวักมือเรียกเงาของใครบางคน'], '🔮', 'normal', [hit(1, 8, 0.8, 'target', { element: 'dark', save: 'con', drain: 60 })], { weight: 3 }),
    mv('raise', ['Raise the Dead', 'ปลุกศพ'], ['The ground is moving', 'พื้นดินกำลังขยับ'], '💀', 'high', [{ summon: { id: 'skeleton_warrior', hp: 0.6 } }], { when: 'room', cd: 4, weight: 2 }),
    mv('mend', ['Stitch', 'เย็บศพ'], ['Threading a bone needle for its ally', 'ร้อยด้ายเข็มกระดูกให้พวก'], '🪡', 'normal', [{ heal: { pct: 0.35, who: 'ally' } }], { when: 'wounded_ally', cd: 2, weight: 2 })
  ],
  ancient_lich: [
    mv('finger', ['Withering Touch', 'สัมผัสเหี่ยวเฉา'], ['One long finger is choosing', 'นิ้วยาวข้างหนึ่งกำลังเลือก'], '🔮', 'normal', [hit(2, 6, 0.8, 'target', { element: 'dark', save: 'con', inflict: inf('cursed', 0.5, 3, 'wis') })], { weight: 3 }),
    mv('raise', ['My Old Guard', 'องครักษ์เก่าของข้า'], ['Calling a name four hundred years old', 'เรียกชื่อที่เก่าสี่ร้อยปี'], '💀', 'high', [{ summon: { id: 'skeleton_warrior', hp: 0.7 } }], { when: 'room', cd: 4 }),
    mv('burn', ['Mana Burn', 'เผามานา'], ['Your magic is starting to itch', 'เวทในตัวคุณเริ่มคัน'], '🌀', 'high', [{ drainMp: 5 }, hit(1, 6, 0.5, 'all', { element: 'dark', save: 'int' })], { cd: 3 }),
    mv('death', ['Word of Ending', 'ถ้อยคำสุดท้าย'], ['Opening a book to its last page…', 'เปิดหนังสือไปที่หน้าสุดท้าย…'], '☠️', 'critical', [hit(4, 6, 1.1, 'target', { element: 'dark', save: 'con' })], { windup: true, cd: 3 })
  ],
  cavern_slime: [
    mv('acid', ['Acid Slap', 'ตบกรด'], ['Wobbling with intent', 'กระเพื่อมอย่างมีเจตนา'], '🧫', 'normal', [hit(1, 6, 1, 'target', { inflict: inf('corrosion', 0.6, 3, 'con', 2) })], { weight: 3 }),
    mv('engulf', ['Engulf', 'กลืนห่อ'], ['Spreading out along the floor…', 'แผ่ตัวออกไปตามพื้น…'], '🫧', 'high', [hit(2, 6, 0.8, 'target', { save: 'dex', inflict: inf('slowed', 1, 2, 'str') })], { windup: true, cd: 4 })
  ],
  gelatin_king: [
    mv('slap', ['Royal Slap', 'ตบหลวง'], ['Preparing a royal slap', 'เตรียมตบด้วยพระหัตถ์'], '🧫', 'normal', [hit(1, 8, 0.7, 'two', { inflict: inf('corrosion', 0.4, 2, 'con', 2) })], { weight: 3 }),
    mv('decree', ['Royal Decree', 'ราชโองการ'], ['Part of the king is becoming a subject', 'ส่วนหนึ่งของราชากำลังกลายเป็นข้าราชบริพาร'], '👑', 'high', [{ summon: { id: 'cavern_slime', hp: 0.5 } }], { when: 'room', cd: 5 }),
    mv('flop', ['Belly Flop', 'ทิ้งพุง'], ['The king has left the ground…', 'องค์ราชาลอยพ้นพื้นแล้ว…'], '💥', 'critical', [hit(2, 6, 0.8, 'all', { save: 'dex' })], { windup: true, cd: 4 })
  ],
  screech_harpy: [
    mv('dive', ['Dive', 'โฉบ'], ['Climbing to dive at the back row', 'บินสูงเตรียมโฉบใส่แถวหลัง'], '🦅', 'normal', [hit(1, 8, 0.9, 'back')], { weight: 3 }),
    mv('screech', ['Screech', 'กรีดร้อง'], ['Taking a deep breath. Cover your ears', 'สูดลมหายใจลึก อุดหูไว้'], '🔊', 'high', [hit(1, 6, 0.5, 'all', { save: 'wis', inflict: inf('feared', 0.6, 2, 'wis') })], { cd: 3 }),
    mv('carry', ['Carry Off', 'คาบขึ้นฟ้า'], ['Talons open, circling one of you…', 'กางกรงเล็บ บินวนเหนือคนหนึ่ง…'], '💥', 'critical', [hit(3, 6, 1, 'weak', { inflict: inf('stunned', 0.7, 1, 'str') })], { windup: true, cd: 5 })
  ],
  cave_troll: [
    mv('smash', ['Club', 'หวดกระบอง'], ['Scratching its head with the club', 'เอากระบองเกาหัว'], '🏏', 'normal', [hit(1, 8, 1)], { weight: 3 }),
    mv('rock', ['Throw Rock', 'ขว้างหิน'], ['Has found a rock it likes', 'เจอก้อนหินที่ถูกใจ'], '🪨', 'normal', [hit(1, 8, 0.8, 'back')], { cd: 2 }),
    mv('overhead', ['Overhead Smash', 'ทุบเต็มแรง'], ['Club all the way up. This will take it a moment…', 'ชูกระบองสุดแขน คงใช้เวลาสักครู่…'], '💥', 'critical', [hit(3, 8, 1.2, 'target', { inflict: inf('stunned', 0.6, 1, 'con') })], { windup: true, cd: 3 })
  ],
  poisonous_basilisk: [
    mv('bite', ['Venom Bite', 'กัดพิษ'], ['Tasting the air with a long tongue', 'แลบลิ้นยาวชิมอากาศ'], '🐍', 'normal', [hit(1, 8, 0.9, 'target', { inflict: inf('poison', 0.7, 3, 'con', 4) })], { weight: 3 }),
    mv('tail', ['Tail Sweep', 'กวาดหาง'], ['The tail is still. The rest of it is not', 'หางนิ่ง แต่ตัวไม่นิ่ง'], '🌀', 'normal', [hit(1, 6, 0.7, 'two')], { cd: 3 }),
    mv('gaze', ['Stone Gaze', 'จ้องให้เป็นหิน'], ['Its third eyelid is opening. Do not look…', 'เปลือกตาชั้นที่สามกำลังเปิด อย่ามอง…'], '👁️', 'critical', [hit(1, 6, 0.4, 'all', { save: 'con', inflict: inf('frozen', 0.6, 1, 'con') })], { windup: true, cd: 4 })
  ],
  hollow_villager: [
    mv('swing', ['Old Habit', 'ความเคยชิน'], ['Swinging as if cutting wheat', 'เหวี่ยงเคียวเหมือนเกี่ยวข้าว'], '🌾', 'normal', [hit(1, 6, 1)], { weight: 3 }),
    mv('ask', ['"Have you seen her?"', '"เห็นเธอบ้างไหม"'], ['Asking you something', 'กำลังถามอะไรบางอย่างกับคุณ'], '😢', 'high', [hit(1, 6, 0.6, 'target', { save: 'cha', inflict: inf('cursed', 0.6, 2, 'cha') })], { cd: 2 })
  ],
  root_elder: [
    mv('lash', ['Root Lash', 'ฟาดราก'], ['Two roots are lifting out of the ground', 'รากสองเส้นกำลังโผล่พ้นดิน'], '🌿', 'normal', [hit(1, 8, 0.9, 'two')], { weight: 3 }),
    mv('cage', ['Root Cage', 'กรงราก'], ['The ground is closing around your feet', 'พื้นดินกำลังรัดรอบเท้าคุณ'], '🪤', 'high', [hit(1, 6, 0.35, 'all', { save: 'str', inflict: inf('slowed', 1, 2, 'str') })], { cd: 4 }),
    mv('sapling', ['Sapling', 'หน่ออ่อน'], ['Something is growing very quickly', 'มีบางอย่างกำลังโตเร็วมาก'], '🌱', 'high', [{ summon: { id: 'moss_shambler', hp: 0.3 } }], { when: 'phase2', cd: 7 }),
    mv('crown', ['Fall of the Crown', 'เรือนยอดถล่ม'], ['The whole canopy is leaning over you…', 'เรือนยอดทั้งต้นกำลังเอนลงมา…'], '☠️', 'critical', [hit(2, 6, 0.8, 'all', { save: 'dex' })], { windup: true, cd: 4 })
  ],
  starving_star: [
    mv('ray', ['Hungry Ray', 'รังสีหิวโหย'], ['The eye has settled on one of you', 'ดวงตาหยุดมองที่คนหนึ่ง'], '🌟', 'normal', [hit(2, 6, 0.9, 'target', { element: 'holy', save: 'dex', drain: 30 })], { weight: 3 }),
    mv('eat', ['Eat the Light', 'กินแสง'], ['Every torch is leaning toward it', 'เปลวคบทุกอันเอนเข้าหามัน'], '🌀', 'high', [{ drainMp: 5 }, { heal: { pct: 0.05, who: 'self' } }], { cd: 3 }),
    mv('gravity', ['Gravity', 'แรงดึงดูด'], ['You feel heavier', 'คุณรู้สึกตัวหนักขึ้น'], '🪐', 'high', [hit(1, 8, 0.6, 'all', { save: 'str', inflict: inf('slowed', 0.8, 2, 'str') })], { when: 'phase2', cd: 3 }),
    mv('sparks', ['Shed Sparks', 'สลัดประกาย'], ['Small lights are falling off it', 'แสงดวงเล็กร่วงหล่นจากตัวมัน'], '✨', 'high', [{ summon: { id: 'lantern_wisp', hp: 0.8 } }], { when: 'phase3', cd: 4 }),
    mv('nova', ['Nova', 'โนวา'], ['It has stopped blinking…', 'มันหยุดกะพริบแล้ว…'], '☠️', 'critical', [hit(4, 6, 0.9, 'all', { element: 'holy', save: 'con' })], { windup: true, cd: 3 })
  ],
  moss_shambler: [
    mv('thump', ['Thump', 'ทุบตุบ'], ['Leaning on one of you, slowly', 'ค่อยๆ เอนตัวทับคนหนึ่ง'], '🌿', 'normal', [hit(1, 8, 0.9)], { weight: 3 }),
    mv('spores', ['Spore Cloud', 'เมฆสปอร์'], ['The mushrooms on its back are puffing up', 'เห็ดบนหลังเริ่มพองตัว'], '🍄', 'high', [hit(1, 4, 0.4, 'all', { save: 'con', inflict: inf('poison', 0.6, 3, 'con', 2) })], { cd: 3 }),
    mv('hug', ['Hug', 'กอด'], ['Opening its arms. It is not a friendly gesture…', 'อ้าแขนออก แต่ไม่ใช่ท่าทางเป็นมิตร…'], '🤗', 'critical', [hit(3, 6, 0.9, 'target', { drain: 80, inflict: inf('slowed', 1, 2, 'str') })], { windup: true, cd: 4 })
  ],
  lantern_wisp: [
    mv('lure', ['Lure', 'ล่อให้หลง'], ['Drifting just out of reach', 'ลอยอยู่แค่เอื้อมไม่ถึง'], '🏮', 'normal', [hit(1, 6, 0.8, 'target', { element: 'holy', save: 'wis', inflict: inf('cursed', 0.5, 2, 'wis') })], { weight: 3 }),
    mv('flicker', ['Flicker', 'วูบหาย'], ['Going out like a candle: hard to hit until it returns', 'ดับวูบเหมือนเทียน โจมตีโดนยากจนกว่าจะกลับมา'], '👤', 'normal', [{ stance: 'vanish' }], { cd: 3 })
  ],
  cave_bats: [
    mv('swarm', ['Swarm', 'รุมกัด'], ['Splitting up to bite three times', 'แยกกันกัดสามครั้ง'], '🦇', 'normal', [hit(1, 4, 0.4, 'target', { times: 3, drain: 40 })], { weight: 3 }),
    mv('shriek', ['Shriek', 'หวีดเสียงแหลม'], ['All three mouths are open', 'อ้าปากพร้อมกันทั้งสามตัว'], '🔊', 'high', [hit(1, 4, 0.4, 'all', { save: 'con', inflict: inf('stunned', 0.25, 1, 'con') })], { cd: 3 })
  ],
  ice_wraith: [
    mv('touch', ['Cold Touch', 'สัมผัสเย็น'], ['Reaching for somebody\'s chest', 'เอื้อมมือไปที่อกของใครบางคน'], '❄️', 'normal', [hit(1, 8, 0.8, 'target', { element: 'ice', save: 'con', inflict: inf('frozen', 0.3, 1, 'con') })], { weight: 3 }),
    mv('ward', ['Ice Ward', 'เกราะน้ำแข็ง'], ['Frost is knitting over its allies', 'น้ำแข็งกำลังถักทอคลุมร่าง'], '🧊', 'normal', [{ barrier: 0.2 }], { cd: 4 }),
    mv('blizzard', ['Blizzard', 'พายุหิมะ'], ['The wind has stopped completely…', 'ลมหยุดนิ่งสนิท…'], '🌨️', 'critical', [hit(2, 8, 0.7, 'all', { element: 'ice', save: 'con', inflict: inf('slowed', 1, 2, 'con') })], { windup: true, cd: 4 })
  ],
  treasure_imp: [
    mv('grab', ['Grab and Giggle', 'ฉกแล้วหัวเราะ'], ['Fingers wiggling at your purse', 'กระดิกนิ้วใส่ถุงเงินของคุณ'], '💰', 'normal', [hit(1, 4, 0.4), { steal: 20 }], { weight: 3 }),
    mv('coins', ['Coin Shower', 'โปรยเหรียญ'], ['Winding up with a fistful of coins', 'กำเหรียญเต็มมือเตรียมปา'], '🪙', 'normal', [hit(1, 6, 0.6, 'all', { save: 'dex' })], { cd: 2 }),
    mv('leave', ['Leave', 'เผ่นหนี'], ['Tying up the sack. It leaves next turn!', 'กำลังมัดปากถุง เทิร์นหน้ามันจะหนี!'], '🚪', 'critical', [{ flee: true }], { when: 'late', cd: 1, weight: 99 })
  ]
};

export interface Trait { icon: string; name: Text; what: Text; beat: Text }
export const MONSTER_TRAITS: Record<string, Trait> = {
  pack: { icon: '🐾', name: ['Pack hunter', 'ล่าเป็นฝูง'], what: ['Attacks with advantage while another enemy stands', 'โจมตีแบบได้เปรียบตราบใดที่ยังมีพวก'], beat: ['Thin the pack first', 'ลดจำนวนฝูงก่อน'] },
  split: { icon: '🫧', name: ['Splits', 'แยกร่าง'], what: ['Splits in two when badly hurt', 'แยกเป็นสองเมื่อเจ็บหนัก'], beat: ['Hurt it with fire or lightning and it cannot', 'ใช้ไฟหรือสายฟ้า มันจะแยกไม่ได้'] },
  undying: { icon: '💀', name: ['Gets back up', 'ลุกขึ้นมาใหม่'], what: ['Stands up again once after falling', 'ล้มแล้วลุกได้อีกหนึ่งครั้ง'], beat: ['Finish it with holy or fire', 'ปิดฉากด้วยแสงศักดิ์สิทธิ์หรือไฟ'] },
  shell: { icon: '🧱', name: ['Hard shell', 'เปลือกแข็ง'], what: ['Weapons do 35% less', 'อาวุธทำดาเมจได้น้อยลง 35%'], beat: ['Break its poise, or use skills', 'ทำให้เสียหลัก หรือใช้สกิล'] },
  flying: { icon: '🪽', name: ['Flying', 'บินอยู่'], what: ['+3 AC while in the air', 'AC +3 ขณะอยู่บนอากาศ'], beat: ['Slow, freeze or stagger it to bring it down', 'ทำให้ช้า แช่แข็ง หรือเสียหลัก มันจะร่วงลงมา'] },
  regrow: { icon: '💚', name: ['Regrows', 'งอกใหม่'], what: ['Heals 7% every turn', 'ฟื้น HP 7% ทุกเทิร์น'], beat: ['Burning or acid stops it', 'ไฟเผาหรือกรดกัดหยุดการฟื้นได้'] },
  burst: { icon: '💣', name: ['Bursts', 'ระเบิดตัว'], what: ['Explodes on your front row when it dies', 'ตายแล้วระเบิดใส่แถวหน้า'], beat: ['Finish it while it is frozen or staggered', 'ปิดฉากตอนมันถูกแช่แข็งหรือเสียหลัก'] },
  thief: { icon: '💰', name: ['Thief', 'หัวขโมย'], what: ['Runs away with your gold after a few turns', 'ผ่านไปไม่กี่เทิร์นจะหนีไปพร้อมทองของคุณ'], beat: ['Beat it in time for double', 'ปราบให้ทันจะได้คืนสองเท่า'] },
  leader: { icon: '👑', name: ['Leader', 'จ่าฝูง'], what: ['Others hit harder while it lives', 'ตัวอื่นตีแรงขึ้นตราบใดที่มันยังอยู่'], beat: ['When it falls, the rest lose their nerve', 'เมื่อมันล้ม ตัวอื่นจะเสียขวัญ'] },
  frenzy: { icon: '😡', name: ['Frenzy', 'คลุ้มคลั่ง'], what: ['+3 damage below half HP', 'ดาเมจ +3 เมื่อ HP ต่ำกว่าครึ่ง'], beat: ['Guard, or finish it fast', 'ตั้งการ์ด หรือปิดฉากให้เร็ว'] }
};

export const TRAITS_OF: Record<string, string[]> = {
  shadow_wolf: ['pack'], bloodfang_alpha: ['leader', 'frenzy'], frost_drake: ['flying'], stone_golem: ['shell'], corrupted_aether_colossus: ['shell'], living_armor: ['shell'], faceless_knight: [],
  skeleton_warrior: ['undying'], bone_archer: ['undying'], cavern_slime: ['split'], gelatin_king: ['split'], magma_fiend: ['burst', 'frenzy'], lantern_wisp: ['burst'], screech_harpy: ['flying'], cave_bats: ['flying'],
  cave_troll: ['regrow'], moss_shambler: ['regrow'], root_elder: ['regrow'], treasure_imp: ['thief'], cultist_infiltrator: ['pack'], ice_wraith: ['shell'], shadow_assassin: ['frenzy'], poisonous_basilisk: ['frenzy'], abyssal_necromancer: ['leader']
};

/** What a boss does when its HP drops past a line. */
export interface Phase { at: number; line: Text; do: Effect[]; gain?: string[] }
export const PHASES: Record<string, Phase[]> = {
  hollow_warden: [{ at: 0.5, line: ['"I… can still hear them. Keep going. Do not stop now."', '"ข้า… ยังได้ยินพวกเขาอยู่ สู้ต่อไป อย่าหยุดตอนนี้"'], do: [{ barrier: 0.1 }, { enrage: { who: 'self', power: 1, turns: 9 } }] }],
  malakor_void_seeker: [
    { at: 0.66, line: ['"You think this is the hard part?"', '"คิดว่านี่คือช่วงยากแล้วหรือ"'], do: [{ summon: { id: 'cultist_infiltrator', hp: 0.4 } }] },
    { at: 0.33, line: ['His shadow stands up on its own.', 'เงาของเขาลุกขึ้นยืนเอง'], do: [{ barrier: 0.08 }, { enrage: { who: 'self', power: 2, turns: 9 } }] }
  ],
  ancient_lich: [{ at: 0.5, line: ['"I had almost forgotten what being afraid was like. Thank you."', '"ข้าเกือบลืมไปแล้วว่าความกลัวเป็นอย่างไร ขอบใจ"'], do: [{ barrier: 0.16 }, { summon: { id: 'bone_archer', hp: 0.6 } }] }],
  corrupted_aether_colossus: [{ at: 0.45, line: ['The shell cracks open. The core is bare: weapons bite now.', 'เปลือกแตกออก แกนกลางเปลือยเปล่า อาวุธฟันเข้าแล้ว'], do: [{ enrage: { who: 'self', power: 4, turns: 9 } }], gain: ['-shell'] }],
  root_elder: [{ at: 0.5, line: ['The leaves turn the color of old blood.', 'ใบไม้เปลี่ยนเป็นสีเลือดเก่า'], do: [{ summon: { id: 'moss_shambler', hp: 0.35 } }] }],
  starving_star: [
    { at: 0.66, line: ['The sky leans closer to watch.', 'ท้องฟ้าโน้มลงมาดู'], do: [{ barrier: 0.1 }, { drainMp: 3 }] },
    { at: 0.33, line: ['It is not angry. It is starving, and you are warm.', 'มันไม่ได้โกรธ มันแค่หิว และคุณตัวอุ่น'], do: [{ summon: { id: 'lantern_wisp', count: 2, hp: 0.7 } }, { enrage: { who: 'self', power: 3, turns: 9 } }], gain: ['frenzy'] }
  ],
  gelatin_king: [{ at: 0.4, line: ['The crown sinks. The king is taking this personally.', 'มงกุฎจมลง องค์ราชาเริ่มถือสาเป็นเรื่องส่วนตัว'], do: [{ summon: { id: 'cavern_slime', count: 2, hp: 0.4 } }] }]
};

export interface Elite { name: Text; icon: string; hp: number; atk: number; ac?: number; barrier?: number; traits?: string[]; inflict?: Inflict; drain?: number }
export const ELITES: Record<string, Elite> = {
  burning: { name: ['Burning', 'เพลิงคลั่ง'], icon: '🔥', hp: 1.3, atk: 1.1, inflict: inf('burning', 0.6, 2, 'dex', 3) },
  swift: { name: ['Swift', 'สายลม'], icon: '💨', hp: 1.15, atk: 1.1, ac: 2 },
  ironclad: { name: ['Ironclad', 'เกราะเหล็ก'], icon: '🛡️', hp: 1.15, atk: 1, barrier: 0.35 },
  bloodless: { name: ['Vampiric', 'กระหายเลือด'], icon: '🩸', hp: 1.25, atk: 1.05, drain: 50 },
  chosen: { name: ['Chosen', 'ผู้ถูกเลือก'], icon: '👑', hp: 1.35, atk: 1.05, traits: ['leader'] },
  venomous: { name: ['Venomous', 'พิษร้าย'], icon: '🧪', hp: 1.25, atk: 1.05, inflict: inf('poison', 0.7, 3, 'con', 3) }
};

/** Who turns up beside whom when a fight needs more bodies. */
export const COMPANY: Record<string, string[]> = {
  shadow_wolf: ['shadow_wolf'], bloodfang_alpha: ['shadow_wolf'], frost_drake: ['ice_wraith', 'frost_spider'], goblin_hunter: ['goblin_skirmisher'], goblin_skirmisher: ['goblin_skirmisher', 'goblin_hunter'], bandit_scout: ['bandit_scout', 'goblin_skirmisher'],
  faceless_knight: ['skeleton_warrior', 'bone_archer'], living_armor: ['skeleton_warrior', 'lantern_wisp'], hollow_warden: ['lantern_wisp', 'faceless_knight'], cultist_infiltrator: ['cultist_infiltrator', 'shadow_assassin'], stone_golem: ['crystal_spider', 'cavern_slime'], corrupted_aether_colossus: ['crystal_spider', 'lantern_wisp'],
  malakor_void_seeker: ['cultist_infiltrator', 'shadow_assassin'], dungeon_mimic: ['cave_bats', 'cavern_slime'], frost_spider: ['frost_spider', 'ice_wraith'], crystal_spider: ['crystal_spider', 'lantern_wisp'], skeleton_warrior: ['bone_archer', 'skeleton_warrior'], bone_archer: ['skeleton_warrior'], shadow_assassin: ['cultist_infiltrator', 'bandit_scout'],
  magma_fiend: ['cave_bats', 'cavern_slime'], abyssal_necromancer: ['skeleton_warrior', 'bone_archer'], ancient_lich: ['skeleton_warrior', 'bone_archer'], cavern_slime: ['cavern_slime', 'cave_bats'], gelatin_king: ['cavern_slime'], screech_harpy: ['screech_harpy', 'cave_bats'], cave_troll: ['goblin_hunter', 'goblin_skirmisher'],
  poisonous_basilisk: ['cavern_slime', 'cave_bats'], hollow_villager: ['hollow_villager'], root_elder: ['moss_shambler'], starving_star: ['lantern_wisp'], moss_shambler: ['lantern_wisp', 'shadow_wolf'], lantern_wisp: ['lantern_wisp', 'moss_shambler'], cave_bats: ['cave_bats', 'cavern_slime'], ice_wraith: ['frost_spider', 'ice_wraith'], treasure_imp: []
};

/** "shadow_wolf_x7f2a" → "shadow_wolf". */
export const kindOf = (id: string): string => (MOVES[id] ? id : Object.keys(MOVES).find(k => id.startsWith(`${k}_`)) || id);
