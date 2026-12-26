/**
 * What being a company is worth: bonds, lessons, finished personal quests,
 * pairs who fight well together, company perks, signature moves and jobs.
 * Everything here is a Power, so the text on screen is always what happens.
 */

import { GameSaveData, Power, Skill } from '../types/game';

type Text = [en: string, th: string];
export interface Trait { icon: string; name: Text; power: Power }

export const COMPANION_IDS = ['aria', 'kael', 'mira', 'tomas', 'boran', 'lyra', 'eldor', 'grok', 'roland'] as const;
export type CompanionId = (typeof COMPANION_IDS)[number];

/** What everybody calls them. */
export const COMPANION_NAMES: Record<CompanionId, Text> = {
  aria: ['Aria', 'อาเรีย'], kael: ['Kael', 'เคล'], mira: ['Mira', 'มิร่า'], tomas: ['Tomas', 'โทมัส'], boran: ['Boran', 'โบราน'],
  lyra: ['Lyra', 'ไลรา'], eldor: ['Eldor', 'เอลดอร์'], grok: ['Grok', 'กร็อก'], roland: ['Roland', 'โรแลนด์']
};
export const nameOf = (id: string): Text => COMPANION_NAMES[id as CompanionId] || [id, id];

/** Relationship each bond step asks for. Steps 1, 2 and 4 are talks by the fire; step 3 is their personal quest. */
export const BOND_NEEDS = [25, 40, 50, 70];
export const BOND_NAMES: Text[] = [['Travelling together', 'เพิ่งร่วมทาง'], ['Comrade', 'เพื่อนร่วมทาง'], ['Friend', 'เพื่อน'], ['Trusted with everything', 'เพื่อนตาย'], ['Family', 'ครอบครัว']];

/** Bond 1: what they do better because they trust you. */
const BOND: Record<CompanionId, Trait> = {
  aria: { icon: '🛡️', name: ['Shield Between', 'โล่ที่คั่นกลาง'], power: { ac: 1, toughness: 1 } },
  kael: { icon: '❄️', name: ['Annotated Spells', 'คาถาฉบับแก้ไข'], power: { maxMp: 6, skillPct: 10 } },
  mira: { icon: '🗡️', name: ['Nothing to Prove', 'ไม่ต้องพิสูจน์อะไร'], power: { crit: 1 } },
  tomas: { icon: '🏹', name: ['Steady Hands', 'มือที่นิ่งขึ้น'], power: { hit: 1, initiative: 2 } },
  boran: { icon: '🍺', name: ['A Louder Prayer', 'คำสวดที่ดังขึ้น'], power: { healPct: 20, maxHp: 6 } },
  lyra: { icon: '🔮', name: ['Hexes With Feeling', 'คำสาปที่มีหัวใจ'], power: { skillPct: 15 } },
  eldor: { icon: '⏳', name: ['Borrowed Minute', 'หนึ่งนาทีที่ยืมมา'], power: { maxMp: 6, mpRegen: 1 } },
  grok: { icon: '🪓', name: ['For Friend', 'เพื่อเพื่อน'], power: { damage: 2, maxHp: 4 } },
  roland: { icon: '🔥', name: ['Light Held High', 'ชูไฟให้สูง'], power: { toughness: 1, initiative: 2 } }
};

/** Bond 2: what they teach the hero, for good. */
const TAUGHT: Record<CompanionId, Trait> = {
  aria: { icon: '🛡️', name: ['Aria\'s Stance', 'ท่ายืนของอาเรีย'], power: { guard: 2 } },
  kael: { icon: '📘', name: ['Kael\'s Shorthand', 'ชวเลขของเคล'], power: { mpSave: 1 } },
  mira: { icon: '🪙', name: ['Mira\'s Fingers', 'นิ้วของมิร่า'], power: { checks: { dex: 2 } } },
  tomas: { icon: '🌲', name: ['Tomas\' Eyes', 'สายตาของโทมัส'], power: { initiative: 2, checks: { wis: 1 } } },
  boran: { icon: '⚒️', name: ['Boran\'s Stubbornness', 'ความดื้อของโบราน'], power: { saves: 1, maxHp: 4 } },
  lyra: { icon: '🕯️', name: ['Lyra\'s Patience', 'ความใจเย็นของไลรา'], power: { execute: 10 } },
  eldor: { icon: '⏳', name: ['Eldor\'s Second Look', 'การมองซ้ำของเอลดอร์'], power: { lucky: true } },
  grok: { icon: '💪', name: ['Grok\'s Breakfast', 'มื้อเช้าของกร็อก'], power: { damage: 1 } },
  roland: { icon: '🔦', name: ['Roland\'s Spare Torch', 'คบเพลิงสำรองของโรแลนด์'], power: { darkvision: true, maxHp: 3 } }
};

/** Bond 3: how their own story ended. Two endings each. */
const QUEST: Record<string, Trait> = {
  aria_home: { icon: '🚩', name: ['Standard Bearer', 'ผู้ถือธง'], power: { ac: 1, saves: 1, maxHp: 8 } },
  aria_rest: { icon: '🕊️', name: ['Relieved of Duty', 'ปลดเวรแล้ว'], power: { lastStand: true, damage: 1 } },
  kael_burn: { icon: '🔥', name: ['Free of the Page', 'พ้นจากหน้ากระดาษ'], power: { maxMp: 8, mpRegen: 1 } },
  kael_finish: { icon: '🌠', name: ['Starlight Formula', 'สูตรแสงดาว'], power: { skillPct: 25, maxHp: -4 } },
  mira_pendant: { icon: '📿', name: ['Grandmother\'s Pendant', 'จี้ของคุณยาย'], power: { crit: 1, toughness: 1 } },
  mira_vault: { icon: '💰', name: ['The Big One', 'งานใหญ่'], power: { damage: 3 } },
  tomas_spare: { icon: '🐺', name: ['Walks With the Pack', 'เดินไปกับฝูง'], power: { regen: 2, hit: 1 } },
  tomas_slay: { icon: '🏹', name: ['The Last Arrow', 'ศรดอกสุดท้าย'], power: { damage: 3 } },
  boran_forgive: { icon: '🕯️', name: ['Hearthkeeper', 'ผู้เฝ้าเตาไฟ'], power: { healPct: 30, maxHp: 6 } },
  boran_hammer: { icon: '🔨', name: ['Ancestor\'s Hammer', 'ค้อนบรรพชน'], power: { damage: 2, burst: [{ element: 'holy', die: 4 }] } },
  lyra_share: { icon: '🌸', name: ['Frostbloom Heart', 'หัวใจดอกน้ำแข็ง'], power: { maxHp: 10, regen: 1 } },
  lyra_keep: { icon: '🧊', name: ['Eternal Frost', 'น้ำแข็งนิรันดร์'], power: { skillPct: 25 } },
  eldor_mend: { icon: '⌛', name: ['Mended Hourglass', 'นาฬิกาทรายที่ซ่อมแล้ว'], power: { maxMp: 8, initiative: 4 } },
  eldor_let: { icon: '🌅', name: ['One Tuesday at a Time', 'ทีละวันอังคาร'], power: { maxHp: 10, saves: 2 } },
  grok_cub: { icon: '🐗', name: ['Cub Uncle', 'ลุงของลูกหมู'], power: { regen: 2, maxHp: 8 } },
  grok_tusk: { icon: '🦷', name: ['Ancestor\'s Tusk', 'เขี้ยวบรรพชน'], power: { damage: 2, crit: 1 } },
  roland_map: { icon: '🗺️', name: ['Knows the Way', 'รู้ทาง'], power: { initiative: 3, toughness: 1 } },
  roland_beacon: { icon: '🏮', name: ['Never Goes Out', 'ไม่มีวันดับ'], power: { lastStand: true, maxHp: 8 } }
};

/** Two people who are better side by side. Pacts only exist once a quarrel has been settled. */
export interface PairBond { id: string; who: [CompanionId, CompanionId]; icon: string; name: Text; power: Power; pact?: boolean }
export const PAIRS: PairBond[] = [
  { id: 'pair_aria_kael', who: ['aria', 'kael'], icon: '❄️', name: ['Aegis of Frost', 'ปราการเหมันต์'], power: { ac: 1, toughness: 1 } },
  { id: 'pair_mira_tomas', who: ['mira', 'tomas'], icon: '🌲', name: ['Shadow Snare', 'กับดักเงา'], power: { crit: 1 } },
  { id: 'pair_boran_grok', who: ['boran', 'grok'], icon: '🔨', name: ['Uncle and Nephew', 'ลุงกับหลาน'], power: { damage: 2 } },
  { id: 'pair_lyra_eldor', who: ['lyra', 'eldor'], icon: '⏳', name: ['Slow Hex', 'คำสาปเนิ่นช้า'], power: { skillPct: 12 } },
  { id: 'pair_roland_tomas', who: ['roland', 'tomas'], icon: '🔥', name: ['Trailblazers', 'สองผู้เบิกทาง'], power: { initiative: 3, saves: 1 } },
  { id: 'pair_aria_boran', who: ['aria', 'boran'], icon: '⚒️', name: ['Iron Bastion', 'ปราการเหล็กกล้า'], power: { ac: 1, maxHp: 4 } },
  { id: 'pair_kael_mira', who: ['kael', 'mira'], icon: '💨', name: ['Smoke and Mirrors', 'ควันกับกระจก'], power: { hit: 1, firstStrike: true } },
  { id: 'pact_aria_mira', who: ['aria', 'mira'], icon: '🤝', name: ['Knight and Thief', 'อัศวินกับหัวขโมย'], power: { damage: 1, crit: 1 }, pact: true },
  { id: 'pact_kael_grok', who: ['kael', 'grok'], icon: '📖', name: ['Grok Learns to Read', 'กร็อกหัดอ่านหนังสือ'], power: { maxHp: 6, hit: 1 }, pact: true },
  { id: 'pact_boran_lyra', who: ['boran', 'lyra'], icon: '🍵', name: ['Agree to Disagree', 'เห็นต่างแต่นั่งด้วยกัน'], power: { healPct: 15, skillPct: 10 }, pact: true },
  { id: 'pact_roland_mira', who: ['roland', 'mira'], icon: '🕯️', name: ['Light and Shadow', 'แสงกับเงา'], power: { hit: 1, toughness: 1 }, pact: true }
];

/** Chosen by the player each time the company becomes better known. Everyone gets them. */
export interface Perk extends Trait { id: string; text: Text }
export const PERKS: Perk[] = [
  { id: 'perk_shieldwall', icon: '🛡️', name: ['Shield Wall', 'กำแพงโล่'], text: ['You drilled it in the rain until nobody had to shout.', 'ฝึกกันกลางฝนจนไม่ต้องตะโกนบอกกัน'], power: { ac: 1, guard: 1 } },
  { id: 'perk_hearty', icon: '🍲', name: ['Good Cook', 'พ่อครัวฝีมือดี'], text: ['Nobody will say who made the first stew. The second was better.', 'ไม่มีใครยอมบอกว่าใครทำสตูว์หม้อแรก หม้อที่สองอร่อยกว่า'], power: { maxHp: 6 } },
  { id: 'perk_drill', icon: '🎯', name: ['Morning Drill', 'ฝึกยามเช้า'], text: ['An hour before sunrise. Everyone hates it. It works.', 'หนึ่งชั่วโมงก่อนฟ้าสาง ทุกคนเกลียดมัน แต่มันได้ผล'], power: { hit: 1, initiative: 2 } },
  { id: 'perk_purse', icon: '🪙', name: ['Common Purse', 'ถุงเงินกลาง'], text: ['One bag, one book, no arguments. Few arguments.', 'ถุงเดียว บัญชีเดียว ไม่มีเถียงกัน เถียงกันน้อยลง'], power: { goldPct: 20 } },
  { id: 'perk_medic', icon: '🩹', name: ['Field Hospital', 'หน่วยพยาบาลสนาม'], text: ['Clean bandages, boiled water and a list on the lid.', 'ผ้าพันแผลสะอาด น้ำต้มสุก และรายการติดไว้บนฝากล่อง'], power: { regen: 1, healPct: 15 } },
  { id: 'perk_library', icon: '📚', name: ['Travelling Library', 'ห้องสมุดเคลื่อนที่'], text: ['Eleven books. Somebody has drawn a moustache on a saint.', 'หนังสือสิบเอ็ดเล่ม มีคนวาดหนวดให้นักบุญ'], power: { maxMp: 5, skillPct: 5 } },
  { id: 'perk_finish', icon: '⚔️', name: ['Finish Together', 'ปิดฉากด้วยกัน'], text: ['Nobody fights the last one alone.', 'ไม่มีใครสู้ตัวสุดท้ายคนเดียว'], power: { execute: 15 } },
  { id: 'perk_stories', icon: '🔥', name: ['Stories by the Fire', 'เรื่องเล่ารอบกองไฟ'], text: ['Every fight is told twice: once as it was, once as it should have been.', 'ทุกการต่อสู้ถูกเล่าสองครั้ง ครั้งหนึ่งตามจริง อีกครั้งตามที่ควรเป็น'], power: { xpPct: 15, saves: 1 } }
];

export const TRAITS: Record<string, Trait> = {
  ...Object.fromEntries(COMPANION_IDS.flatMap(id => [[`bond_${id}`, BOND[id]], [`taught_${id}`, TAUGHT[id]]])),
  ...Object.fromEntries(Object.entries(QUEST).map(([k, v]) => [`pq_${k}`, v])),
  ...Object.fromEntries(PAIRS.map(p => [p.id, p])),
  ...Object.fromEntries(PERKS.map(p => [p.id, p]))
};

/** Renown needed for each company rank; each rank after the first gives one perk. */
export const RENOWN_STEPS = [0, 5, 10, 16, 24];
export const RENOWN_NAMES: Text[] = [['Unknown', 'คณะไร้ชื่อ'], ['Heard Of', 'พอมีคนรู้จัก'], ['Respected', 'เป็นที่นับถือ'], ['Renowned', 'เลื่องชื่อ'], ['Legendary', 'ตำนาน']];
export const CRESTS = ['🐺', '🦅', '🐉', '🌙', '⚔️', '🌲', '🔥', '👑', '🦊', '⭐'];

const move = (id: string, icon: string, name: Text, desc: Text, skill: Partial<Skill> & Pick<Skill, 'targetType'>): Skill => ({
  id: `sig_${id}`, nameKey: '', descKey: '', nameFallbackEn: name[0], nameFallbackTh: name[1], descFallbackEn: desc[0], descFallbackTh: desc[1],
  icon, mpCost: 0, requiredLevel: 1, ...skill
});

/** One move each, once a battle, on the hero's word. Open from bond 1, half as strong again at bond 4. */
export const SIGNATURES: Record<CompanionId, Skill> = {
  aria: move('aria', '🛡️', ['Vanguard, To Me!', 'แวนการ์ด มาหาข้า!'], ['Everyone goes on guard and recovers some HP.', 'ทุกคนตั้งการ์ดและฟื้น HP เล็กน้อย'], { targetType: 'all_allies', shield: true, healAmount: 6 }),
  kael: move('kael', '❄️', ['Winter, Abridged', 'ฤดูหนาวฉบับย่อ'], ['Ice on every enemy, and most of them freeze.', 'น้ำแข็งใส่ศัตรูทุกตัว ส่วนใหญ่จะถูกแช่แข็ง'], { targetType: 'all_enemies', element: 'ice', baseDamageMultiplier: 0.9, inflictsStatus: 'frozen', statusDuration: 1, statusChance: 0.6 }),
  mira: move('mira', '🗡️', ['Three Knives, One Breath', 'สามมีดหนึ่งลมหายใจ'], ['Strikes three times and leaves the target bleeding.', 'แทงสามครั้ง และทำให้เป้าหมายเลือดไหล'], { targetType: 'single_enemy', baseDamageMultiplier: 0.9, hits: 3, inflictsStatus: 'bleeding', statusDuration: 3, statusChance: 1 }),
  tomas: move('tomas', '🎯', ['That One', 'ตัวนั้นแหละ'], ['A heavy shot that marks the target: everyone hurts it more.', 'ยิงหนักและติดตราเป้า ทุกคนทำดาเมจใส่มันแรงขึ้น'], { targetType: 'single_enemy', baseDamageMultiplier: 1.6, inflictsStatus: 'marked', statusDuration: 3, statusChance: 1 }),
  boran: move('boran', '🍺', ['Round on the House', 'รอบนี้ข้าเลี้ยง'], ['Heals everyone and washes away bad conditions.', 'รักษาทุกคนและล้างสถานะผิดปกติ'], { targetType: 'all_allies', healAmount: 14, cleanse: true }),
  lyra: move('lyra', '🕯️', ['Everybody Say Goodnight', 'ทุกคน ราตรีสวัสดิ์'], ['Darkness on every enemy, with a curse in it.', 'ความมืดใส่ศัตรูทุกตัว พร้อมคำสาป'], { targetType: 'all_enemies', element: 'dark', baseDamageMultiplier: 1, inflictsStatus: 'cursed', statusDuration: 3, statusChance: 0.8 }),
  eldor: move('eldor', '⏳', ['Not Yet', 'ยังไม่ใช่ตอนนี้'], ['Time stumbles: enemies are hurt, and some lose a turn.', 'เวลาสะดุด ศัตรูบาดเจ็บ และบางตัวเสียเทิร์น'], { targetType: 'all_enemies', element: 'lightning', baseDamageMultiplier: 0.7, inflictsStatus: 'stunned', statusDuration: 1, statusChance: 0.5 }),
  grok: move('grok', '🪓', ['Grok Say No', 'กร็อกบอกว่าไม่'], ['One enormous blow that can stun.', 'ฟาดครั้งเดียวสุดแรง อาจทำให้มึนงง'], { targetType: 'single_enemy', baseDamageMultiplier: 2.4, inflictsStatus: 'stunned', statusDuration: 1, statusChance: 0.5 }),
  roland: move('roland', '🔥', ['The Light Is Still On', 'ไฟยังไม่ดับ'], ['The whole party deals more damage for 3 turns and recovers a little.', 'ทั้งปาร์ตี้ทำดาเมจเพิ่ม 3 เทิร์นและฟื้น HP เล็กน้อย'], { targetType: 'all_allies', inspire: 4, healAmount: 5 })
};

/** Things people waiting at the inn can be sent to do. */
export interface Job { id: 'scout' | 'trade' | 'gather' | 'train'; icon: string; name: Text; text: Text; days: number }
export const JOBS: Job[] = [
  { id: 'scout', icon: '🔭', name: ['Hold the line', 'ถ่วงเวลาให้'], text: ['Every trouble in the realm gives you one more day.', 'เหตุการณ์ทุกเรื่องที่กำลังเกิดยืดออกไปอีก 1 วัน'], days: 1 },
  { id: 'trade', icon: '🐴', name: ['Caravan guard', 'คุ้มกันคาราวาน'], text: ['Brings back gold; more people and higher levels bring more.', 'ได้ทองกลับมา ไปหลายคนหรือเลเวลสูงยิ่งได้มาก'], days: 2 },
  { id: 'gather', icon: '🌿', name: ['Gather materials', 'หาวัตถุดิบ'], text: ['Brings back crafting materials.', 'ได้วัตถุดิบสำหรับสร้างของ'], days: 1 },
  { id: 'train', icon: '🥋', name: ['Train with the Guild', 'ฝึกกับกิลด์'], text: ['Everyone who goes earns XP.', 'ทุกคนที่ไปได้ XP'], days: 2 }
];

/** What each person likes to be given. Anything else they can use is a polite thank-you. */
export const LOVED_GIFTS: Record<CompanionId, string[]> = {
  aria: ['health_potion', 'healing_bandages', 'iron_scrap'], kael: ['crystal_dust', 'mana_potion', 'moonherb'], mira: ['honey_mead', 'fire_flask', 'wolf_fang'],
  tomas: ['trail_rations', 'wolf_fang', 'healing_bandages'], boran: ['dwarven_stout_ale', 'holy_water', 'iron_scrap'], lyra: ['moonherb', 'frost_flask', 'acid_flask'],
  eldor: ['moonlit_elven_wine', 'crystal_dust', 'moonherb'], grok: ['roasted_boar_platter', 'trail_rations', 'wolf_fang'], roland: ['torch', 'fire_flask', 'trail_rations']
};

export type { GameSaveData };
