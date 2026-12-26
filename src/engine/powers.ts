/**
 * Powers: everything that makes a hero better than their plain numbers.
 * Gear, passive skills, specialisations, folk, background, temperament and
 * blessings all describe themselves with the same Power shape, so a promise in
 * an item's text and its effect in battle can never drift apart.
 */

import { ElementalType, Item, Language, Power } from '../types/game';
import { FOLK_POWERS, BACKGROUND_POWERS } from '../data/origins';
import { TEMPERS } from '../data/origins';
import { TRAITS } from '../data/companyPowers';
import { setPowers } from '../data/monsterLoot';
import { PASSIVE_POWERS, SPECIALISATIONS } from '../data/skillTreesExtra';

type AnyHero = {
  id?: string; raceId?: string; backgroundId?: string; temperId?: string; specialisationId?: string;
  learnedSkillIds?: string[]; skillRanks?: Record<string, number>; equipment?: object;
  equippedWeapon?: Item; equippedArmor?: Item; equippedAccessory?: Item; boons?: { power: Power }[]; traits?: string[];
};

const NUMBERS = [
  'maxHp', 'maxMp', 'ac', 'hit', 'damage', 'crit', 'lifesteal', 'regen', 'mpRegen', 'thorns', 'skillPct', 'weaponPct', 'healPct',
  'mpSave', 'initiative', 'saves', 'execute', 'breaker', 'goldPct', 'xpPct', 'guard', 'bossPct', 'toughness'
] as const;
const FLAGS = ['lastStand', 'firstStrike', 'lucky', 'secondWind', 'darkvision', 'steady'] as const;

export function addPowers(list: (Power | undefined)[]): Power {
  const sum: Power = {};
  for (const p of list) {
    if (!p) continue;
    for (const k of NUMBERS) if (p[k]) sum[k] = (sum[k] || 0) + p[k]!;
    for (const k of FLAGS) if (p[k]) sum[k] = true;
    if (p.charge) sum.charge = p.charge;
    if (p.checks) sum.checks = Object.fromEntries(['str', 'dex', 'con', 'int', 'wis', 'cha'].map(k =>
      [k, ((sum.checks as any)?.[k] || 0) + ((p.checks as any)[k] || 0)]).filter(([, v]) => v)) as Power['checks'];
    if (p.burst) sum.burst = [...(sum.burst || []), ...p.burst];
    if (p.inflict) sum.inflict = [...(sum.inflict || []), ...p.inflict];
    if (p.resist) sum.resist = [...new Set([...(sum.resist || []), ...p.resist])];
  }
  return sum;
}

/** Everything worn, once each, whichever slot it sits in. */
export function wornItems(hero: AnyHero): Item[] {
  const slots = { ...(hero.equipment || {}) } as Record<string, Item | undefined>;
  slots.mainHand = hero.equippedWeapon; slots.chest = hero.equippedArmor; slots.accessory = hero.equippedAccessory;
  return Object.values(slots).filter((i): i is Item => !!i);
}

export function powerOf(hero: AnyHero): Power {
  return addPowers([
    ...wornItems(hero).map(i => i.power),
    ...setPowers(wornItems(hero).map(i => i.id.split('+')[0])),
    ...(hero.learnedSkillIds || []).flatMap(id => (PASSIVE_POWERS[id] ? Array(hero.skillRanks?.[id] || 1).fill(PASSIVE_POWERS[id]) : [])),
    hero.specialisationId ? SPECIALISATIONS.find(s => s.id === hero.specialisationId)?.power : undefined,
    hero.raceId ? FOLK_POWERS[hero.raceId] : undefined,
    hero.backgroundId ? BACKGROUND_POWERS[hero.backgroundId]?.power : undefined,
    hero.temperId ? TEMPERS.find(t => t.id === hero.temperId)?.power : undefined,
    ...(hero.traits || []).map(id => TRAITS[id]?.power),
    ...(hero.boons || []).map(b => b.power)
  ]);
}

/**
 * Max HP, max MP and AC live on the character sheet, so they are written there.
 * What was written last time is remembered, which makes this safe to call after
 * any change and any number of times.
 */
export function syncPowers<T extends AnyHero & { maxHp: number; hp: number; maxMp: number; mp: number; ac: number; appliedPower?: { maxHp: number; maxMp: number; ac: number } }>(hero: T): T {
  const p = powerOf(hero), was = hero.appliedPower || { maxHp: 0, maxMp: 0, ac: 0 };
  const now = { maxHp: p.maxHp || 0, maxMp: p.maxMp || 0, ac: p.ac || 0 };
  const dHp = now.maxHp - was.maxHp, dMp = now.maxMp - was.maxMp, dAc = now.ac - was.ac;
  if (!dHp && !dMp && !dAc && hero.appliedPower) return hero;
  const maxHp = Math.max(1, hero.maxHp + dHp), maxMp = Math.max(0, hero.maxMp + dMp);
  return {
    ...hero, maxHp, maxMp, ac: hero.ac + dAc, appliedPower: now,
    hp: hero.hp <= 0 ? hero.hp : Math.max(1, Math.min(maxHp, hero.hp + Math.max(0, dHp))),
    mp: Math.max(0, Math.min(maxMp, hero.mp + Math.max(0, dMp)))
  };
}

const ELEMENT: Record<ElementalType, [string, string]> = {
  fire: ['fire', 'ไฟ'], ice: ['ice', 'น้ำแข็ง'], lightning: ['lightning', 'สายฟ้า'], holy: ['holy', 'ศักดิ์สิทธิ์'],
  dark: ['dark', 'ความมืด'], poison: ['poison', 'พิษ'], physical: ['physical', 'กายภาพ']
};
const STATUS: Record<string, [string, string]> = {
  burning: ['burn', 'ไฟเผา'], poison: ['poison', 'พิษ'], bleeding: ['bleed', 'เลือดไหล'], slowed: ['slow', 'เชื่องช้า'], frozen: ['freeze', 'แช่แข็ง'],
  stunned: ['stun', 'มึนงง'], cursed: ['curse', 'คำสาป'], feared: ['fear', 'หวาดกลัว'], shocked: ['shock', 'ไฟช็อต'], corrosion: ['corrode', 'กรดกัด'], marked: ['mark', 'ตราเป้า']
};
const CHECK: Record<string, string> = { str: 'STR', dex: 'DEX', con: 'CON', int: 'INT', wis: 'WIS', cha: 'CHA' };

/** Plain sentences for a Power, straight from the numbers the engine uses. */
export function describePower(p: Power | undefined, language: Language): string[] {
  if (!p) return [];
  const th = language === 'th', out: string[] = [];
  const s = (n: number) => (n > 0 ? `+${n}` : `${n}`);
  const line = (v: number | undefined, en: (n: string) => string, thai: (n: string) => string) => { if (v) out.push(th ? thai(s(v)) : en(s(v))); };
  line(p.maxHp, n => `${n} max HP`, n => `HP สูงสุด ${n}`);
  line(p.maxMp, n => `${n} max MP`, n => `MP สูงสุด ${n}`);
  line(p.ac, n => `${n} AC`, n => `AC ${n}`);
  line(p.hit, n => `${n} to hit`, n => `ความแม่นยำ ${n}`);
  line(p.damage, n => `${n} damage`, n => `ดาเมจ ${n}`);
  line(p.weaponPct, n => `${n}% weapon damage`, n => `ดาเมจอาวุธ ${n}%`);
  line(p.skillPct, n => `${n}% skill damage`, n => `ดาเมจสกิล ${n}%`);
  line(p.bossPct, n => `${n}% damage to bosses`, n => `ดาเมจใส่บอส ${n}%`);
  line(p.healPct, n => `${n}% healing done`, n => `พลังรักษา ${n}%`);
  if (p.crit) out.push(th ? `คริติคอลเมื่อทอยได้ ${20 - p.crit}-20` : `Critical hits on ${20 - p.crit}-20`);
  if (p.lifesteal) out.push(th ? `ดูดเลือด ${p.lifesteal}% ของดาเมจอาวุธ` : `Heals you for ${p.lifesteal}% of weapon damage`);
  if (p.execute) out.push(th ? `ดาเมจ +${p.execute}% ใส่ศัตรูที่ HP ต่ำกว่า 1 ใน 3` : `+${p.execute}% damage to enemies below a third of their HP`);
  if (p.regen) out.push(th ? `ฟื้น ${p.regen} HP ทุกเทิร์น` : `Regain ${p.regen} HP each turn`);
  if (p.mpRegen) out.push(th ? `ฟื้น ${p.mpRegen} MP ทุกเทิร์น` : `Regain ${p.mpRegen} MP each turn`);
  if (p.mpSave) out.push(th ? `สกิลใช้ MP น้อยลง ${p.mpSave} (ขั้นต่ำ 1)` : `Skills cost ${p.mpSave} less MP (minimum 1)`);
  if (p.thorns) out.push(th ? `สะท้อน ${p.thorns} ดาเมจใส่ผู้โจมตีระยะประชิด` : `Attackers take ${p.thorns} damage`);
  if (p.toughness) out.push(th ? `รับดาเมจน้อยลง ${p.toughness} ทุกครั้ง` : `Take ${p.toughness} less damage from every hit`);
  if (p.guard) out.push(th ? `AC เพิ่มอีก ${p.guard} ขณะตั้งการ์ด` : `+${p.guard} AC while guarding`);
  if (p.breaker) out.push(th ? `ทำลายสมดุลศัตรูเพิ่ม ${p.breaker}` : `+${p.breaker} break damage`);
  line(p.initiative, n => `${n} initiative`, n => `ลำดับเทิร์น ${n}`);
  line(p.saves, n => `${n} to all saving throws`, n => `ทอยต้านทานทุกแบบ ${n}`);
  line(p.goldPct, n => `${n}% gold from battles`, n => `ทองจากการต่อสู้ ${n}%`);
  line(p.xpPct, n => `${n}% XP from battles`, n => `XP จากการต่อสู้ ${n}%`);
  Object.entries(p.checks || {}).forEach(([k, v]) => line(v, n => `${n} to ${CHECK[k]} checks`, n => `ทอย ${CHECK[k]} ${n}`));
  p.burst?.forEach(b => out.push(th ? `โจมตีอาวุธเพิ่มดาเมจ${ELEMENT[b.element][1]} 1d${b.die}` : `Weapon hits add 1d${b.die} ${ELEMENT[b.element][0]} damage`));
  p.inflict?.forEach(i => out.push(th ? `โจมตีอาวุธมีโอกาส ${Math.round(i.chance * 100)}% ทำให้ติด${STATUS[i.type]?.[1] || i.type}` : `Weapon hits have a ${Math.round(i.chance * 100)}% chance to ${STATUS[i.type]?.[0] || i.type}`));
  p.resist?.forEach(r => out.push(th ? `ต้านทาน${STATUS[r]?.[1] || r}เสมอ` : `Immune to ${STATUS[r]?.[0] || r}`));
  if (p.charge) {
    const c = p.charge, extra = [c.heal && (th ? `ปาร์ตี้ฟื้น ${c.heal} HP` : `the party heals ${c.heal}`), c.guard && `AC +${c.guard}`, c.inflict && (th ? `ทำให้ติด${STATUS[c.inflict]?.[1]}` : `${STATUS[c.inflict]?.[0]}`)].filter(Boolean).join(', ');
    out.push(th ? `ทุก ${c.every} ครั้งที่โจมตีโดน: "${c.nameTh}" ดาเมจ${ELEMENT[c.element][1]} ${c.dice}d${c.die}${c.all ? ' ใส่ศัตรูทุกตัว' : ''}${extra ? ` และ ${extra}` : ''}` : `Every ${c.every} hits: "${c.nameEn}", ${c.dice}d${c.die} ${ELEMENT[c.element][0]} damage${c.all ? ' to every enemy' : ''}${extra ? `, ${extra}` : ''}`);
  }
  if (p.lucky) out.push(th ? 'ทอยได้ 1 ให้ทอยใหม่หนึ่งครั้ง' : 'Reroll natural 1s once');
  if (p.lastStand) out.push(th ? 'ล้มครั้งแรกในการต่อสู้ ให้เหลือ 1 HP แทน' : 'The first time you would fall in a battle, stay at 1 HP');
  if (p.firstStrike) out.push(th ? 'โจมตีครั้งแรกในการต่อสู้ได้เปรียบ' : 'Your first attack in a battle has advantage');
  if (p.secondWind) out.push(th ? 'พักสั้นฟื้น HP เต็ม' : 'Short rests restore all of your HP');
  if (p.darkvision) out.push(th ? 'มองเห็นในความมืด' : 'You can see in the dark');
  if (p.steady) out.push(th ? 'พิษและความกลัวไม่ทำให้โจมตีเสียเปรียบ' : 'Poison and fear never give you disadvantage');
  return out;
}
