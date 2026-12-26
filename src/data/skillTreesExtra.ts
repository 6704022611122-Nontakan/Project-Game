/**
 * The second half of every class: passive talents, specialisations and the
 * techniques that make classes play differently. Merged into CLASS_SKILL_TREES.
 */

import { ExpandedClassId, Power, Skill } from '../types/game';
import type { SkillTreeNode } from './skillTrees';

type Text = [en: string, th: string];
type C = ExpandedClassId;

/** Passive talents by skill id. Each rank applies the power once. */
export const PASSIVE_POWERS: Record<string, Power> = {};

const base = (id: string, classId: C, icon: string, name: Text, desc: Text) => ({
  id, nameKey: id, nameFallbackEn: name[0], nameFallbackTh: name[1], descKey: id, descFallbackEn: desc[0], descFallbackTh: desc[1],
  icon, classRequirement: classId
});

const passive = (classId: C, branch: string, tier: number, level: number, id: string, icon: string, name: Text, desc: Text, power: Power, pre?: string, ranks = 3): SkillTreeNode => {
  PASSIVE_POWERS[`${classId}_${id}`] = power;
  return { ...base(`${classId}_${id}`, classId, icon, name, desc), mpCost: 0, targetType: 'self', requiredLevel: level, branch, tier, skillPointCost: 1, maxRank: ranks, prerequisiteSkillId: pre && `${classId}_${pre}`, passive: true };
};

type Move = Partial<Skill> & { mp: number };
const move = (classId: C, branch: string, tier: number, level: number, id: string, icon: string, name: Text, desc: Text, { mp, ...rest }: Move, pre?: string, cost = 1): SkillTreeNode => ({
  ...base(`${classId}_${id}`, classId, icon, name, desc), targetType: 'single_enemy', ...rest, mpCost: mp,
  requiredLevel: level, branch, tier, skillPointCost: cost, maxRank: 3, damageMultiplierPerRank: rest.baseDamageMultiplier ? 0.2 : undefined,
  healPerRank: rest.healAmount ? 5 : undefined, prerequisiteSkillId: pre && `${classId}_${pre}`
});

export const EXTRA_NODES: Record<C, SkillTreeNode[]> = {
  fighter: [
    passive('fighter', 'Weapon Mastery', 3, 5, 'edge', '🗡️', ['Razor Edge', 'คมที่ลับไม่หยุด'], ['Every rank widens the range you crit on.', 'ทุกขั้นขยายช่วงที่ตีคริติคอล'], { crit: 1 }, 'crushing_blow', 2),
    passive('fighter', 'Shield Mastery', 3, 4, 'bulwark', '🧱', ['Living Wall', 'กำแพงมีชีวิต'], ['Armour becomes part of how you breathe.', 'เกราะกลายเป็นส่วนหนึ่งของลมหายใจ'], { ac: 1, toughness: 1 }, 'shield_wall', 2),
    move('fighter', 'Shield Mastery', 4, 7, 'last_line', '🚩', ['Hold the Line!', 'ยืนหยัดไว้!'], ['The whole party guards, recovers and shakes off bad conditions.', 'ทั้งปาร์ตี้ตั้งการ์ด ฟื้นตัว และสลัดสถานะผิดปกติ'], { mp: 7, targetType: 'all_allies', healAmount: 16, cleanse: true, shield: true }, 'bulwark', 2),
    move('fighter', 'Bladework', 3, 6, 'finish', '⚰️', ['Coup de Grâce', 'ปลิดชีพ'], ['Double damage to an enemy below a third of its HP.', 'ดาเมจสองเท่าใส่ศัตรูที่ HP ต่ำกว่า 1 ใน 3'], { mp: 4, baseDamageMultiplier: 1.7, finisher: 100 }, 'whirlwind')
  ],
  barbarian: [
    passive('barbarian', 'Primal Fury', 1, 1, 'thick_skin', '🐻', ['Thick Skin', 'หนังหนา'], ['More of you to hit, and it hurts you less.', 'มีเนื้อให้ตีมากขึ้น และเจ็บน้อยลง'], { maxHp: 6, toughness: 1 }),
    passive('barbarian', 'Primal Fury', 2, 3, 'blood_rage', '🩸', ['Blood Rage', 'คลั่งโลหิต'], ['Your blows feed you.', 'การฟาดฟันหล่อเลี้ยงคุณ'], { lifesteal: 8, weaponPct: 6 }, 'thick_skin'),
    move('barbarian', 'Primal Fury', 3, 5, 'frenzy', '🌋', ['Frenzy', 'บ้าคลั่ง'], ['Three wild swings, each rolled separately.', 'ฟาดมั่วสามครั้ง ทอยแยกกันทุกครั้ง'], { mp: 5, baseDamageMultiplier: 0.85, hits: 3 }, 'blood_rage', 2),
    move('barbarian', 'Warcry', 1, 2, 'roar', '📣', ['Terrifying Roar', 'คำรามสะท้านขวัญ'], ['Frightens every enemy that fails its save: they attack with disadvantage.', 'ศัตรูทุกตัวที่ต้านทานไม่ได้จะหวาดกลัว โจมตีแบบเสียเปรียบ'], { mp: 3, targetType: 'all_enemies', baseDamageMultiplier: 0.4, inflictsStatus: 'feared', statusDuration: 3 }),
    move('barbarian', 'Warcry', 2, 4, 'warcry', '🥁', ['Ancestral Warcry', 'เสียงเรียกบรรพชน'], ['The whole party deals +4 damage for 3 turns.', 'ทั้งปาร์ตี้ทำดาเมจ +4 นาน 3 เทิร์น'], { mp: 4, targetType: 'all_allies', inspire: 4 }, 'roar')
  ],
  paladin: [
    passive('paladin', 'Oath', 1, 1, 'aura', '🌟', ['Aura of Protection', 'รัศมีคุ้มครอง'], ['Your conviction steadies you against magic.', 'ความเชื่อมั่นช่วยให้คุณต้านเวทได้ดีขึ้น'], { saves: 1, maxHp: 3 }),
    move('paladin', 'Oath', 2, 2, 'lay_hands', '🤲', ['Lay on Hands', 'วางหัตถ์รักษา'], ['Heals whoever is hurt worst and clears their bad conditions.', 'รักษาคนที่บาดเจ็บหนักที่สุดและล้างสถานะผิดปกติ'], { mp: 3, targetType: 'single_ally', healAmount: 24, cleanse: true }, 'aura'),
    move('paladin', 'Oath', 3, 5, 'sanctuary', '⛪', ['Sanctuary', 'เขตศักดิ์สิทธิ์'], ['The whole party guards behind a wall of light.', 'ทั้งปาร์ตี้ตั้งการ์ดหลังกำแพงแสง'], { mp: 5, targetType: 'all_allies' }, 'lay_hands'),
    move('paladin', 'Judgement', 1, 3, 'brand', '🎯', ['Brand of Judgement', 'ตราพิพากษา'], ['Marks the target: everyone deals 25% more damage to it.', 'ตีตราเป้าหมาย ทุกคนทำดาเมจใส่มันเพิ่ม 25%'], { mp: 3, baseDamageMultiplier: 1.3, element: 'holy', inflictsStatus: 'marked', statusDuration: 3 }),
    move('paladin', 'Judgement', 2, 6, 'verdict', '⚖️', ['Final Verdict', 'คำพิพากษาสุดท้าย'], ['60% more damage to a marked, cursed or burning enemy.', 'ดาเมจเพิ่ม 60% ใส่ศัตรูที่โดนตรา คำสาป หรือไฟเผา'], { mp: 6, baseDamageMultiplier: 2.4, element: 'holy', comboOn: { status: ['marked', 'cursed', 'burning'], pct: 60 } }, 'brand', 2)
  ],
  ranger: [
    passive('ranger', 'Hunter', 1, 1, 'steady_hand', '🪶', ['Steady Hand', 'มือนิ่ง'], ['Your arrows go where you look.', 'ลูกธนูไปตามที่ตามอง'], { hit: 1, damage: 1 }),
    move('ranger', 'Hunter', 2, 2, 'mark', '🎯', ["Hunter's Mark", 'ตราของนักล่า'], ['Marks the target: everyone deals 25% more damage to it.', 'หมายหัวเป้าหมาย ทุกคนทำดาเมจใส่มันเพิ่ม 25%'], { mp: 2, baseDamageMultiplier: 1, inflictsStatus: 'marked', statusDuration: 4 }, 'steady_hand'),
    move('ranger', 'Hunter', 3, 5, 'heartseeker', '💘', ['Heartseeker', 'ศรเสียบหัวใจ'], ['70% more damage to a marked, bleeding or slowed enemy.', 'ดาเมจเพิ่ม 70% ใส่ศัตรูที่โดนตรา เลือดไหล หรือเชื่องช้า'], { mp: 5, baseDamageMultiplier: 2.1, comboOn: { status: ['marked', 'bleeding', 'slowed'], pct: 70 } }, 'mark', 2),
    move('ranger', 'Wilds', 1, 2, 'snare', '🪤', ['Snare Trap', 'กับดักบ่วง'], ['Slows the target: its AC drops by 2.', 'ทำให้เป้าหมายเชื่องช้า AC ลดลง 2'], { mp: 2, baseDamageMultiplier: 1.1, inflictsStatus: 'slowed', statusDuration: 3 }),
    passive('ranger', 'Wilds', 2, 4, 'forager', '🌿', ['Life of the Wilds', 'ชีวิตกลางป่า'], ['The forest looks after you.', 'ผืนป่าคอยดูแลคุณ'], { regen: 1, maxHp: 4 }, 'snare')
  ],
  rogue: [
    passive('rogue', 'Assassination', 1, 1, 'keen_eye', '👁️', ['Keen Eye', 'ตาไว'], ['You see the gap in the armour before it opens.', 'คุณเห็นช่องโหว่ของเกราะก่อนที่มันจะเปิด'], { crit: 1 }, undefined, 2),
    move('rogue', 'Assassination', 2, 3, 'flurry', '🌪️', ['Flurry of Knives', 'พายุมีด'], ['Two quick cuts, each rolled separately.', 'ฟันเร็วสองครั้ง ทอยแยกกัน'], { mp: 3, baseDamageMultiplier: 1.15, hits: 2 }, 'keen_eye'),
    move('rogue', 'Venomcraft', 3, 5, 'rupture', '☣️', ['Rupture', 'พิษแตกตัว'], ['80% more damage to a poisoned or bleeding enemy.', 'ดาเมจเพิ่ม 80% ใส่ศัตรูที่ติดพิษหรือเลือดไหล'], { mp: 4, baseDamageMultiplier: 1.7, comboOn: { status: ['poison', 'bleeding'], pct: 80 } }, 'poison_strike'),
    move('rogue', 'Trickery', 1, 2, 'smoke', '💨', ['Smoke Screen', 'ม่านควัน'], ['The party is hard to hit until your next turn.', 'ทั้งปาร์ตี้โดนตีได้ยากจนถึงเทิร์นหน้าของคุณ'], { mp: 3, targetType: 'all_allies' }),
    passive('rogue', 'Trickery', 2, 3, 'light_fingers', '🪙', ['Light Fingers', 'มือเบา'], ['You always leave a battle richer.', 'คุณออกจากการต่อสู้พร้อมเงินที่มากขึ้นเสมอ'], { goldPct: 20, initiative: 1 }, 'smoke', 2)
  ],
  cleric: [
    passive('cleric', 'Grace', 1, 1, 'devotion', '📿', ['Devotion', 'ศรัทธามั่นคง'], ['Your prayers reach further.', 'คำภาวนาของคุณไปได้ไกลขึ้น'], { healPct: 15, maxMp: 2 }),
    move('cleric', 'Grace', 2, 3, 'purify', '💧', ['Purify', 'ชำระล้าง'], ['Clears every bad condition from the party and heals a little.', 'ล้างสถานะผิดปกติของทั้งปาร์ตี้ และรักษาเล็กน้อย'], { mp: 4, targetType: 'all_allies', healAmount: 8, cleanse: true }, 'devotion'),
    passive('cleric', 'Grace', 3, 5, 'wellspring', '⛲', ['Wellspring', 'บ่อแห่งพร'], ['Mana returns every turn.', 'มานาไหลกลับมาทุกเทิร์น'], { mpRegen: 1 }, 'purify', 2),
    move('cleric', 'Wrath', 1, 2, 'censure', '🔔', ['Censure', 'ตำหนิบาป'], ['Marks the target with holy light: everyone deals 25% more damage to it.', 'ตีตราเป้าหมายด้วยแสงศักดิ์สิทธิ์ ทุกคนทำดาเมจใส่มันเพิ่ม 25%'], { mp: 3, baseDamageMultiplier: 1.2, element: 'holy', inflictsStatus: 'marked', statusDuration: 3 }),
    move('cleric', 'Wrath', 2, 6, 'sunfall', '🌞', ['Sunfall', 'ตะวันร่วง'], ['Holy fire on every enemy.', 'ไฟศักดิ์สิทธิ์ใส่ศัตรูทุกตัว'], { mp: 7, targetType: 'all_enemies', baseDamageMultiplier: 2, element: 'holy', inflictsStatus: 'burning', statusDuration: 3 }, 'censure', 2)
  ],
  wizard: [
    move('wizard', 'Storm', 1, 1, 'spark', '⚡', ['Chain Spark', 'ประกายสายฟ้า'], ['Shocks the target: its AC drops by 2.', 'ทำให้เป้าหมายไฟช็อต AC ลดลง 2'], { mp: 2, baseDamageMultiplier: 1.6, element: 'lightning', inflictsStatus: 'shocked', statusDuration: 2 }),
    move('wizard', 'Storm', 2, 4, 'storm', '🌩️', ['Thunderstorm', 'พายุอัสนี'], ['Lightning on every enemy. 50% more to slowed or shocked ones.', 'สายฟ้าใส่ศัตรูทุกตัว เพิ่ม 50% ใส่ตัวที่เชื่องช้าหรือไฟช็อต'], { mp: 6, targetType: 'all_enemies', baseDamageMultiplier: 1.6, element: 'lightning', comboOn: { status: ['shocked', 'slowed'], pct: 50 } }, 'spark'),
    passive('wizard', 'Arcana', 1, 1, 'study', '📚', ['Deep Study', 'ศึกษาลึกซึ้ง'], ['You waste less of every spell.', 'คุณเสียพลังเปล่าน้อยลงในทุกเวท'], { maxMp: 4, skillPct: 4 }),
    passive('wizard', 'Arcana', 2, 4, 'economy', '♾️', ['Spell Economy', 'ประหยัดมนตรา'], ['All skills cost less.', 'ทุกสกิลใช้มานาน้อยลง'], { mpSave: 1 }, 'study', 1),
    move('wizard', 'Arcana', 3, 6, 'barrier', '🔷', ['Prismatic Barrier', 'ม่านปริซึม'], ['The party guards and you recover 6 MP.', 'ทั้งปาร์ตี้ตั้งการ์ด และคุณฟื้น 6 MP'], { mp: 4, targetType: 'all_allies', restoreMp: 6, shield: true }, 'economy')
  ],
  warlock: [
    passive('warlock', 'Pact', 1, 1, 'bargain', '📜', ['Better Bargain', 'ต่อรองเก่งขึ้น'], ['Your patron gives a little more each time.', 'ผู้ให้พลังยอมให้มากขึ้นทีละนิด'], { maxMp: 3, skillPct: 5 }),
    move('warlock', 'Pact', 2, 2, 'siphon', '🦇', ['Soul Siphon', 'สูบวิญญาณ'], ['Half of the damage comes back to you as HP.', 'ดาเมจครึ่งหนึ่งกลับมาเป็น HP ของคุณ'], { mp: 3, baseDamageMultiplier: 1.5, element: 'dark', drain: 50 }, 'bargain'),
    passive('warlock', 'Pact', 3, 5, 'hunger', '🕳️', ['Patient Hunger', 'ความหิวที่อดทน'], ['Mana seeps back every turn.', 'มานาซึมกลับมาทุกเทิร์น'], { mpRegen: 1, lifesteal: 5 }, 'siphon', 2),
    move('warlock', 'Hexes', 1, 1, 'hex', '🧿', ['Hex', 'สาปแช่ง'], ['Curses the target: it attacks with disadvantage.', 'สาปเป้าหมาย มันจะโจมตีแบบเสียเปรียบ'], { mp: 2, baseDamageMultiplier: 1.1, element: 'dark', inflictsStatus: 'cursed', statusDuration: 3 }),
    move('warlock', 'Hexes', 2, 4, 'reap', '💀', ['Reap the Cursed', 'เก็บเกี่ยวคำสาป'], ['90% more damage to a cursed or frightened enemy.', 'ดาเมจเพิ่ม 90% ใส่ศัตรูที่ติดคำสาปหรือหวาดกลัว'], { mp: 5, baseDamageMultiplier: 1.8, element: 'dark', comboOn: { status: ['cursed', 'feared'], pct: 90 } }, 'hex', 2)
  ],
  bard: [
    move('bard', 'Ballads', 1, 1, 'anthem', '🎺', ['Rising Anthem', 'เพลงปลุกใจ'], ['The whole party deals +3 damage for 3 turns.', 'ทั้งปาร์ตี้ทำดาเมจ +3 นาน 3 เทิร์น'], { mp: 3, targetType: 'all_allies', inspire: 3 }),
    move('bard', 'Ballads', 2, 2, 'refrain', '🎶', ['Soothing Refrain', 'ท่อนสร้อยปลอบใจ'], ['Heals the whole party.', 'รักษาทั้งปาร์ตี้'], { mp: 4, targetType: 'all_allies', healAmount: 13 }, 'anthem'),
    move('bard', 'Ballads', 3, 6, 'encore', '🌈', ['Encore!', 'อังกอร์!'], ['Heals, inspires (+5) and clears bad conditions, all at once.', 'รักษา ปลุกใจ (+5) และล้างสถานะผิดปกติในคราวเดียว'], { mp: 8, targetType: 'all_allies', healAmount: 18, inspire: 5, cleanse: true }, 'refrain', 2),
    move('bard', 'Satire', 1, 2, 'mockery', '🃏', ['Vicious Mockery', 'ถ้อยคำเชือดเฉือน'], ['Curses the target with embarrassment: it attacks with disadvantage.', 'ทำให้เป้าหมายอับอายเหมือนโดนสาป โจมตีแบบเสียเปรียบ'], { mp: 2, baseDamageMultiplier: 1.2, inflictsStatus: 'cursed', statusDuration: 2 }),
    passive('bard', 'Satire', 2, 3, 'silver_tongue', '👅', ['Silver Tongue', 'ลิ้นทอง'], ['Doors open. Prices drop. Guards look away.', 'ประตูเปิด ราคาลด ยามหันไปทางอื่น'], { checks: { cha: 1 }, goldPct: 10 }, 'mockery', 2)
  ]
};

export interface Specialisation { id: string; classId: C; icon: string; name: Text; text: Text; power: Power; skill: SkillTreeNode }

const path = (classId: C, id: string, icon: string, name: Text, text: Text, power: Power, skillIcon: string, skillName: Text, skillText: Text, m: Move): Specialisation => ({
  id: `${classId}_path_${id}`, classId, icon, name, text, power,
  skill: { ...move(classId, 'Specialisation', 5, 3, `path_${id}`, skillIcon, skillName, skillText, m), skillPointCost: 0 }
});

/** Chosen once, at level 3. */
export const SPECIALISATIONS: Specialisation[] = [
  path('fighter', 'champion', '🏆', ['Champion', 'แชมเปียน'], ['Simple, clean, lethal.', 'เรียบง่าย หมดจด และถึงตาย'], { crit: 1, weaponPct: 12 }, '💫', ['Perfect Strike', 'ดาบสมบูรณ์แบบ'], ['Two precise blows, each rolled separately.', 'สองดาบแม่นยำ ทอยแยกกัน'], { mp: 4, baseDamageMultiplier: 1.4, hits: 2 }),
  path('fighter', 'warden', '🏯', ['Warden', 'ผู้พิทักษ์'], ['Nobody behind you gets hurt.', 'ไม่มีใครข้างหลังคุณบาดเจ็บ'], { maxHp: 12, toughness: 2, guard: 2 }, '🛡️', ['Shelter', 'กำบัง'], ['Everyone guards and recovers HP.', 'ทุกคนตั้งการ์ดและฟื้น HP'], { mp: 4, targetType: 'all_allies', healAmount: 12, shield: true }),
  path('barbarian', 'berserker', '🪓', ['Berserker', 'เบอร์เซิร์กเกอร์'], ['The closer to death, the better the party.', 'ยิ่งใกล้ตาย ยิ่งสนุก'], { weaponPct: 20, lifesteal: 8, ac: -1 }, '🔥', ['Reckless Onslaught', 'บุกไม่คิดชีวิต'], ['Three furious blows.', 'ฟาดบ้าคลั่งสามครั้ง'], { mp: 5, baseDamageMultiplier: 1, hits: 3 }),
  path('barbarian', 'totem', '🐺', ['Totem Bearer', 'ผู้แบกโทเท็ม'], ['The beasts walk with you.', 'เหล่าสัตว์เดินไปกับคุณ'], { regen: 2, maxHp: 10, resist: ['feared'] }, '🐻', ['Spirit of the Bear', 'วิญญาณหมี'], ['Heals and inspires the party.', 'รักษาและปลุกใจปาร์ตี้'], { mp: 5, targetType: 'all_allies', healAmount: 14, inspire: 3 }),
  path('paladin', 'devotion', '☀️', ['Oath of Devotion', 'คำสาบานแห่งศรัทธา'], ['You carry the light for people who dropped theirs.', 'คุณถือแสงไว้แทนคนที่ทำมันหล่น'], { healPct: 25, saves: 1, maxMp: 4 }, '🕯️', ['Radiant Mercy', 'เมตตาเรืองรอง'], ['Heals the whole party and clears bad conditions.', 'รักษาทั้งปาร์ตี้และล้างสถานะผิดปกติ'], { mp: 6, targetType: 'all_allies', healAmount: 18, cleanse: true }),
  path('paladin', 'vengeance', '⚔️', ['Oath of Vengeance', 'คำสาบานแห่งการล้างแค้น'], ['Some debts are collected.', 'หนี้บางอย่างต้องทวง'], { bossPct: 20, hit: 1 }, '🌩️', ['Relentless Smite', 'ฟาดไม่ปรานี'], ['60% more damage to a marked, cursed or burning enemy.', 'ดาเมจเพิ่ม 60% ใส่ศัตรูที่โดนตรา คำสาป หรือไฟเผา'], { mp: 5, baseDamageMultiplier: 2.1, element: 'holy', comboOn: { status: ['marked', 'cursed', 'burning'], pct: 60 } }),
  path('ranger', 'sharpshooter', '🎯', ['Sharpshooter', 'นักแม่นธนู'], ['One arrow, one ending.', 'หนึ่งศร หนึ่งจุดจบ'], { crit: 1, hit: 1, firstStrike: true }, '🏹', ['Killing Shot', 'ศรสังหาร'], ['Double damage below a third HP.', 'ดาเมจสองเท่าเมื่อ HP ต่ำกว่า 1 ใน 3'], { mp: 4, baseDamageMultiplier: 1.9, finisher: 100 }),
  path('ranger', 'beastmaster', '🦅', ['Beast Friend', 'สหายสัตว์ป่า'], ['Something with teeth answers when you whistle.', 'บางสิ่งที่มีเขี้ยวตอบรับเสียงผิวปาก'], { regen: 1, initiative: 2, checks: { wis: 2 } }, '🐺', ['Call the Pack', 'เรียกฝูง'], ['The pack bites three times and makes the target bleed.', 'ฝูงสัตว์กัดสามครั้งและทำให้เลือดไหล'], { mp: 4, baseDamageMultiplier: 0.8, hits: 3, inflictsStatus: 'bleeding', statusDuration: 3 }),
  path('rogue', 'assassin', '🌑', ['Assassin', 'มือสังหาร'], ['Over before it starts.', 'จบก่อนจะเริ่ม'], { firstStrike: true, crit: 1, execute: 20 }, '🗡️', ['Death from the Dark', 'มรณะจากเงามืด'], ['Double damage below a third HP.', 'ดาเมจสองเท่าเมื่อ HP ต่ำกว่า 1 ใน 3'], { mp: 4, baseDamageMultiplier: 2.1, finisher: 100 }),
  path('rogue', 'swindler', '🎲', ['Swindler', 'นักต้มตุ๋น'], ['Luck is a skill. So is cheating.', 'โชคคือทักษะ การโกงก็เช่นกัน'], { lucky: true, goldPct: 30, checks: { cha: 2 } }, '🃏', ['Stacked Deck', 'ไพ่ที่จัดไว้'], ['Three trick shots that mark the target.', 'ลูกไม้สามดอกพร้อมตีตราเป้าหมาย'], { mp: 4, baseDamageMultiplier: 0.8, hits: 3, inflictsStatus: 'marked', statusDuration: 3 }),
  path('cleric', 'life', '💚', ['Life Domain', 'วิถีแห่งชีวิต'], ['Not today. Not anyone.', 'ไม่ใช่วันนี้ และไม่ใช่ใครทั้งนั้น'], { healPct: 35, maxMp: 4 }, '🌸', ['Bloom', 'เบ่งบาน'], ['A great wave of healing for everyone.', 'คลื่นรักษาครั้งใหญ่ให้ทุกคน'], { mp: 7, targetType: 'all_allies', healAmount: 28, cleanse: true }),
  path('cleric', 'war', '🔨', ['War Domain', 'วิถีแห่งสงคราม'], ['A prayer with a handle.', 'คำภาวนาที่มีด้ามจับ'], { weaponPct: 15, ac: 1, burst: [{ element: 'holy', die: 6 }] }, '⚡', ['Hammer of Dawn', 'ค้อนรุ่งอรุณ'], ['Holy damage that burns.', 'ดาเมจศักดิ์สิทธิ์ที่แผดเผา'], { mp: 4, baseDamageMultiplier: 2, element: 'holy', inflictsStatus: 'burning', statusDuration: 3 }),
  path('wizard', 'evoker', '☄️', ['Evoker', 'จอมเวททำลายล้าง'], ['Why aim?', 'เล็งทำไม'], { skillPct: 18 }, '☄️', ['Meteor', 'อุกกาบาต'], ['Fire and stone on every enemy.', 'ไฟและหินใส่ศัตรูทุกตัว'], { mp: 8, targetType: 'all_enemies', baseDamageMultiplier: 2.4, element: 'fire', inflictsStatus: 'burning', statusDuration: 3 }),
  path('wizard', 'chronomancer', '⏳', ['Chronomancer', 'จอมเวทกาลเวลา'], ['You have already read this sentence.', 'คุณเคยอ่านประโยคนี้แล้ว'], { initiative: 5, mpRegen: 1, saves: 1 }, '🕰️', ['Stop the Clock', 'หยุดนาฬิกา'], ['Freezes the target if it fails its save.', 'แช่แข็งเป้าหมายหากต้านทานไม่ได้'], { mp: 5, baseDamageMultiplier: 1.5, element: 'ice', inflictsStatus: 'frozen', statusDuration: 1 }),
  path('warlock', 'fiend', '😈', ['Pact of the Fiend', 'พันธสัญญาปีศาจ'], ['It keeps you alive. It is investing.', 'มันรักษาชีวิตคุณไว้ เพราะมันลงทุนไปแล้ว'], { lifesteal: 10, lastStand: true, maxHp: 6 }, '🔥', ['Hellfire', 'ไฟนรก'], ['Burns every enemy.', 'เผาศัตรูทุกตัว'], { mp: 6, targetType: 'all_enemies', baseDamageMultiplier: 1.8, element: 'fire', inflictsStatus: 'burning', statusDuration: 3 }),
  path('warlock', 'voidspeaker', '🌌', ['Voidspeaker', 'ผู้พูดกับความว่างเปล่า'], ['The quiet talks back.', 'ความเงียบพูดตอบ'], { skillPct: 12, checks: { int: 1, cha: 1 }, resist: ['cursed'] }, '🕳️', ['Unmake', 'ลบให้หายไป'], ['Heals you for 60% of the damage.', 'ฟื้น HP ให้คุณ 60% ของดาเมจ'], { mp: 5, baseDamageMultiplier: 2, element: 'dark', drain: 60 }),
  path('bard', 'valor', '🎖️', ['College of Valour', 'สำนักวีรชน'], ['You write the song while it is happening.', 'คุณแต่งเพลงขณะที่เรื่องกำลังเกิด'], { ac: 1, damage: 2, maxHp: 6 }, '🥁', ['Battle Hymn', 'เพลงศึก'], ['The party deals +6 damage for 3 turns.', 'ทั้งปาร์ตี้ทำดาเมจ +6 นาน 3 เทิร์น'], { mp: 5, targetType: 'all_allies', inspire: 6 }),
  path('bard', 'whispers', '🎭', ['College of Whispers', 'สำนักเสียงกระซิบ'], ['Everyone has a song they would pay you not to sing.', 'ทุกคนมีเพลงที่ยอมจ่ายเพื่อให้คุณไม่ร้อง'], { skillPct: 10, checks: { cha: 2 } }, '👁️‍🗨️', ['Known Secret', 'ความลับที่รู้กัน'], ['Frightens every enemy.', 'ทำให้ศัตรูทุกตัวหวาดกลัว'], { mp: 4, targetType: 'all_enemies', baseDamageMultiplier: 1.1, inflictsStatus: 'feared', statusDuration: 3 })
];

/** Dragonborn breath: learned at birth. */
export const FOLK_SKILLS: Record<string, SkillTreeNode> = {
  dragonborn: { ...move('fighter', 'Heritage', 1, 1, 'breath', '🐲', ['Dragon Breath', 'ลมหายใจมังกร'], ['Fire over every enemy.', 'พ่นไฟใส่ศัตรูทุกตัว'], { mp: 4, targetType: 'all_enemies', baseDamageMultiplier: 1.3, element: 'fire', inflictsStatus: 'burning', statusDuration: 2 }), id: 'folk_dragon_breath', classRequirement: undefined }
};

export const BONUS_SKILLS: SkillTreeNode[] = [...SPECIALISATIONS.map(s => s.skill), ...Object.values(FOLK_SKILLS)];

export const BRANCH_NAMES: Record<string, string> = {
  'Weapon Mastery': 'เชี่ยวชาญอาวุธ', 'Shield Mastery': 'เชี่ยวชาญโล่', Bladework: 'เพลงดาบ', 'Primal Fury': 'โทสะดึกดำบรรพ์', Warcry: 'เสียงศึก', Oath: 'คำสาบาน', Judgement: 'พิพากษา',
  Hunter: 'นักล่า', Wilds: 'พงไพร', Assassination: 'มือสังหาร', Venomcraft: 'พิษ', Pyromancy: 'เวทไฟ', Cryomancy: 'เวทน้ำแข็ง', Archery: 'การยิงธนู', Radiance: 'แสงศักดิ์สิทธิ์', Restoration: 'การเยียวยา', 'Holy Retribution': 'ทัณฑ์สวรรค์', 'Eldritch Invocations': 'มนตร์ต้องห้าม', Songcraft: 'เพลงมนตรา', Trickery: 'เล่ห์กล', Grace: 'พระคุณ', Wrath: 'พิโรธ', Storm: 'พายุ', Arcana: 'ศาสตร์ลึกลับ',
  Pact: 'พันธสัญญา', Hexes: 'คำสาป', Ballads: 'บทเพลง', Satire: 'เสียดสี', Specialisation: 'สายเฉพาะทาง', Heritage: 'สายเลือด'
};

/** Learned from the start on top of the class's first technique, so nobody begins with a single trick. */
export const EXTRA_STARTERS: Partial<Record<C, string[]>> = {
  barbarian: ['barbarian_roar'], paladin: ['paladin_lay_hands'], ranger: ['ranger_snare'], warlock: ['warlock_hex'], bard: ['bard_anthem']
};
