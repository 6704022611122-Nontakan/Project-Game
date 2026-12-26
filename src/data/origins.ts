/** Who the hero was before the road: folk, background, temperament, motive and starting kit. */

import { BackgroundId, Consequence, Power, RaceId } from '../types/game';

type Text = [en: string, th: string];

export const FOLK_POWERS: Record<string, Power> = {
  human: { xpPct: 10, saves: 1 },
  elf: { hit: 1, darkvision: true, checks: { wis: 1 } },
  dwarf: { maxHp: 6, darkvision: true, resist: ['poison'] },
  halfling: { lucky: true, initiative: 1 },
  orc: { lastStand: true, execute: 10, darkvision: true },
  tiefling: { resist: ['burning'], darkvision: true, skillPct: 5 },
  dragonborn: { burst: [{ element: 'fire', die: 4 }], maxHp: 2 }
};

/** What each past is good for, in numbers the game really uses. */
export const BACKGROUND_POWERS: Record<string, { power: Power }> = {
  soldier: { power: { guard: 2, checks: { str: 1 } } },
  scholar: { power: { maxMp: 4, checks: { int: 2 } } },
  criminal: { power: { crit: 1, checks: { dex: 1 } } },
  noble: { power: { checks: { cha: 2 }, goldPct: 10 } },
  outlander: { power: { regen: 1, checks: { con: 1, wis: 1 } } },
  acolyte: { power: { healPct: 20, checks: { wis: 1 } } },
  merchant: { power: { goldPct: 25, checks: { cha: 1 } } },
  hunter: { power: { hit: 1, checks: { wis: 1 } } },
  farmer: { power: { maxHp: 6, checks: { con: 1 } } },
  forest_guardian: { power: { regen: 1, resist: ['poison'], checks: { wis: 1 } } },
  arcane_scholar: { power: { skillPct: 10, checks: { int: 1 } } },
  ancient_noble: { power: { maxMp: 3, saves: 1, checks: { cha: 1 } } },
  clan_smith: { power: { damage: 1, toughness: 1 } },
  miner: { power: { breaker: 3, darkvision: true, checks: { str: 1 } } },
  clan_warrior: { power: { damage: 1, guard: 1, checks: { str: 1 } } },
  exile: { power: { saves: 1, execute: 10 } },
  traveler: { power: { initiative: 2, checks: { wis: 1 } } },
  scout: { power: { initiative: 2, firstStrike: true } },
  warband: { power: { weaponPct: 10 } },
  mercenary: { power: { goldPct: 15, damage: 1 } },
  outcast: { power: { crit: 1, checks: { cha: 1 } } },
  occult_scholar: { power: { skillPct: 8, resist: ['cursed'] } },
  cult_escapee: { power: { resist: ['cursed'], checks: { int: 1, wis: 1 } } },
  wanderer: { power: { secondWind: true, checks: { dex: 1 } } },
  guardian: { power: { toughness: 1, guard: 1 } },
  draconic_scholar: { power: { skillPct: 5, maxMp: 3, checks: { int: 1 } } },
  noble_bloodline: { power: { saves: 1, checks: { cha: 1, str: 1 } } }
};

export interface Temper { id: string; icon: string; name: Text; text: Text; power: Power }

/** Every temperament gives something and costs something. */
export const TEMPERS: Temper[] = [
  { id: 'brave', icon: '🦁', name: ['Brave', 'กล้าหาญ'], text: ['You step forward before you have thought about it.', 'คุณก้าวออกไปก่อนที่จะทันได้คิด'], power: { damage: 2, resist: ['feared'], ac: -1 } },
  { id: 'careful', icon: '🦉', name: ['Careful', 'รอบคอบ'], text: ['You check every rope twice, and you are usually the last to move.', 'คุณตรวจเชือกทุกเส้นสองรอบ และมักเป็นคนสุดท้ายที่ขยับ'], power: { ac: 1, saves: 1, initiative: -2 } },
  { id: 'kind', icon: '🕊️', name: ['Kind', 'ใจดี'], text: ['Strangers tell you their troubles. You find it hard to finish a fight.', 'คนแปลกหน้าเล่าเรื่องทุกข์ใจให้คุณฟัง และคุณลงมือปิดฉากใครได้ยาก'], power: { healPct: 25, checks: { cha: 1, wis: 1 }, crit: 0, damage: -1 } },
  { id: 'cunning', icon: '🦊', name: ['Cunning', 'เจ้าเล่ห์'], text: ['There is always another door. You are not built for a siege.', 'มันมีประตูอีกบานเสมอ แต่ร่างกายคุณไม่ได้สร้างมาเพื่อยืนรับ'], power: { crit: 1, checks: { dex: 1 }, maxHp: -4 } },
  { id: 'stubborn', icon: '🐂', name: ['Stubborn', 'หัวแข็ง'], text: ['You have never lost an argument. You have been asked to leave many.', 'คุณไม่เคยแพ้การโต้เถียง แต่ถูกเชิญออกมาหลายครั้ง'], power: { maxHp: 8, checks: { con: 1, cha: -2 } } },
  { id: 'curious', icon: '🔍', name: ['Curious', 'ช่างสงสัย'], text: ['You open things. Sometimes things open you.', 'คุณชอบเปิดดูของ บางครั้งของก็เปิดคุณกลับ'], power: { xpPct: 15, checks: { int: 1 }, saves: -1 } },
  { id: 'hotblooded', icon: '🔥', name: ['Hot-blooded', 'เลือดร้อน'], text: ['You hit harder when you are losing, so you lose more often.', 'คุณตีแรงขึ้นเมื่อเสียเปรียบ คุณจึงเสียเปรียบบ่อย'], power: { weaponPct: 18, checks: { wis: -2 } } },
  { id: 'dreamer', icon: '🌙', name: ['Dreamer', 'ช่างฝัน'], text: ['You hear music in quiet rooms. The star will like you.', 'คุณได้ยินดนตรีในห้องเงียบ ดวงดาวจะชอบคุณ'], power: { maxMp: 6, skillPct: 8, initiative: -1, checks: { str: -1 } } }
];

export interface Motive { id: string; icon: string; name: Text; text: Text; later: Text; start: Consequence }

/** Why the hero came to Eldermoor. Each one comes back later in the story and in the world. */
export const MOTIVES: Motive[] = [
  { id: 'sibling', icon: '🎀', name: ['Looking for my sister', 'ตามหาน้องสาว'], text: ['She walked into the highlands nine years ago and sent one letter: "They are so kind here."', 'เธอเดินเข้าที่ราบสูงเมื่อเก้าปีก่อน และส่งจดหมายมาหนึ่งฉบับ "ที่นี่ผู้คนใจดีเหลือเกิน"'], later: ['The answer is written down somewhere in Eldermoor.', 'คำตอบถูกเขียนไว้ที่ไหนสักแห่งในเอลเดอร์มัวร์'], start: { items: { lucky_charm: 1 }, flags: { motive_sibling: true } } },
  { id: 'debt', icon: '💰', name: ['Running from a debt', 'หนีหนี้'], text: ['You took 150 gold from the Black Hollow Syndicate and did not mean to stay long.', 'คุณยืมเงิน 150G จากสมาคมเงามืด และไม่ได้คิดจะอยู่ที่ไหนนาน'], later: ['The collectors keep a calendar.', 'คนทวงหนี้มีปฏิทินของตัวเอง'], start: { gold: 150, flags: { motive_debt: true } } },
  { id: 'oath', icon: '🛡️', name: ['Sworn to a dead friend', 'คำสาบานต่อเพื่อนที่จากไป'], text: ['You promised to finish what they started, and to come home afterwards. In that order.', 'คุณสัญญาว่าจะทำสิ่งที่เขาเริ่มไว้ให้จบ แล้วค่อยกลับบ้าน ตามลำดับนั้น'], later: ['The Guild remembers the name you carry.', 'กิลด์จำชื่อที่คุณพกติดตัวได้'], start: { rep: { guild: 10 }, items: { ring_of_oath: 1 }, flags: { motive_oath: true } } },
  { id: 'star', icon: '🌠', name: ['Following a falling star', 'ตามรอยดาวตก'], text: ['You have dreamed of the same light every night since you were a child. It is getting louder.', 'คุณฝันเห็นแสงเดิมทุกคืนตั้งแต่เด็ก และมันดังขึ้นเรื่อยๆ'], later: ['It already knows you.', 'มันรู้จักคุณอยู่แล้ว'], start: { skillPoints: 1, corruption: 3, flags: { motive_star: true, starSawYou: true } } },
  { id: 'fame', icon: '👑', name: ['To be remembered', 'อยากให้คนจดจำ'], text: ['Somebody is going to be in the songs. It may as well be you.', 'ต้องมีสักคนอยู่ในบทเพลง ทำไมจะเป็นคุณไม่ได้'], later: ['You are not the only one with that plan.', 'คุณไม่ใช่คนเดียวที่คิดแบบนี้'], start: { rep: { village: 5, guild: 5 }, flags: { motive_fame: true } } }
];

export interface Kit { id: string; icon: string; name: Text; text: Text; items: Record<string, number>; gold: number }

export const KITS: Kit[] = [
  { id: 'fighter', icon: '⚔️', name: ['Ready for trouble', 'พร้อมลุย'], text: ['A helmet, firebombs and bandages.', 'หมวกเหล็ก ระเบิดเพลิง และผ้าพันแผล'], items: { iron_cap: 1, fire_flask: 2, healing_bandages: 2, health_potion: 2, trail_rations: 1 }, gold: 0 },
  { id: 'explorer', icon: '🧭', name: ['Ready for the road', 'พร้อมเดินทาง'], text: ['Good boots, a torch and plenty of food.', 'รองเท้าดีๆ คบเพลิง และเสบียงเต็มย่าม'], items: { road_boots: 1, torch: 2, trail_rations: 4, antidote: 1, health_potion: 2 }, gold: 0 },
  { id: 'arcanist', icon: '🔮', name: ['Ready to learn', 'พร้อมเรียนรู้'], text: ['A ring, scrolls and mana.', 'แหวนเวท ม้วนคาถา และน้ำยามานา'], items: { ring_of_focus: 1, scroll_fireball: 1, scroll_shelter: 1, mana_potion: 3, trail_rations: 1 }, gold: 0 },
  { id: 'purse', icon: '👛', name: ['Ready to buy', 'พร้อมจ่าย'], text: ['Almost nothing in the bag. 90 extra gold in the purse.', 'ในย่ามแทบไม่มีอะไร แต่มีเงินเพิ่มอีก 90G'], items: { health_potion: 1, trail_rations: 1 }, gold: 90 }
];

export type Difficulty = 'story' | 'normal' | 'hard';
/** Enemy health and attack; bad events come at the same speed for everyone. */
export const DIFFICULTIES: Record<Difficulty, { icon: string; name: Text; text: Text; hp: number; atk: number; reward: number }> = {
  story: { icon: '📖', name: ['Story', 'เน้นเนื้อเรื่อง'], text: ['Enemies are weaker. For those who want to see what happens.', 'ศัตรูอ่อนลง สำหรับคนที่อยากรู้เรื่องราว'], hp: 0.7, atk: 0.75, reward: 1 },
  normal: { icon: '⚔️', name: ['Adventurer', 'นักผจญภัย'], text: ['The balance the game was built around.', 'สมดุลที่เกมออกแบบไว้'], hp: 1, atk: 1, reward: 1 },
  hard: { icon: '💀', name: ['Legend', 'ตำนาน'], text: ['Enemies are tougher and hit harder. 25% more gold and XP.', 'ศัตรูอึดและตีแรงขึ้น ได้ทองและ XP เพิ่ม 25%'], hp: 1.35, atk: 1.2, reward: 1.25 }
};

export const DEFAULT_BACKGROUND: Record<RaceId, BackgroundId> = {
  human: 'farmer', elf: 'forest_guardian', dwarf: 'clan_smith', halfling: 'traveler', orc: 'warband', tiefling: 'outcast', dragonborn: 'guardian'
};
