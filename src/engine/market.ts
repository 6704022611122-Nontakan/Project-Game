/** Shops, hunts and personal weapons. Shelves are worked out from the day, so nothing about them needs saving but what was bought. */

import { Companion, GameSaveData, HuntContract, Item, MarketState, PlayerStats } from '../types/game';
import { findItem, GAME_ITEMS } from '../data/items';
import { enchantRandomly } from '../data/itemsExtra';
import { DROPS } from '../data/monsterLoot';
import { ENEMY_TEMPLATES } from '../data/enemies';
import { COMMISSION, heirId, heirOf, HEIRLOOMS, HeirloomForm } from '../data/heirlooms';
import { kindOf } from '../data/monsterMoves';
import { HUNTING_GROUNDS, HuntingGround, ShopId, SHOPS } from '../data/shops';
import { priceFactor } from './realm';
import { addToBag, changeGear, gearSlot, mod, takeFromBag } from './rules';
import { syncTeam } from './company';

const rng = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const today = (s: GameSaveData): number => s.realm?.day || 1;
const seedOf = (s: GameSaveData, salt: string) => { let h = (s.campaignSeed || 1234) + today(s) * 7919; for (const c of salt) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h | 0; };
export const have = (bag: Item[], id: string): number => bag.filter(i => i.id === id).reduce((n, i) => n + (i.quantity || 1), 0);

export const marketOf = (s: GameSaveData): MarketState => (s.market && s.market.day === today(s) ? s.market : { day: today(s), sold: {}, haggle: {}, buyback: s.market?.buyback || [] });

export interface Offer { item: Item; price: number; left: boolean; deal?: boolean; key: string; barter?: Record<string, number> }

const discountOf = (s: GameSaveData, shop: ShopId): number => {
  const rep = s.reputation?.[SHOPS[shop].faction] || 0;
  return rep >= 40 ? 0.85 : rep >= 20 ? 0.9 : rep <= -20 ? 1.2 : 1;
};
export function priceAt(s: GameSaveData, shop: ShopId, item: Item, deal = false): number {
  return Math.max(1, Math.round(item.price * discountOf(s, shop) * priceFactor(s) * (1 + (marketOf(s).haggle[shop] || 0) / 100) * (deal ? 0.7 : 1)));
}

/** What is on the shelves today. */
export function shelves(s: GameSaveData, shop: ShopId): Offer[] {
  const def = SHOPS[shop], r = rng(seedOf(s, shop)), level = s.player.level, sold = marketOf(s).sold[shop] || [];
  const pool = def.rotating.filter(x => level >= x.level && (!x.rep || (s.reputation?.[x.rep[0]] || 0) >= x.rep[1])).flatMap(x => x.ids).filter(id => GAME_ITEMS[id]);
  const picks: Item[] = [];
  const left = [...new Set(pool)];
  while (picks.length < def.slots && left.length) picks.push(GAME_ITEMS[left.splice(Math.floor(r() * left.length), 1)[0]]);
  for (let i = 0; i < def.enchanted; i++) { const base = pool.filter(id => ['weapon', 'armor', 'shield', 'helmet', 'boots', 'ring', 'accessory'].includes(GAME_ITEMS[id].type) && ['common', 'uncommon', 'rare'].includes(GAME_ITEMS[id].rarity)); if (base.length) picks.push(enchantRandomly(GAME_ITEMS[base[Math.floor(r() * base.length)]], level + 2, r)); }
  const deal = picks.length ? picks[Math.floor(r() * picks.length)].id : '';
  return [
    ...def.always.filter(id => GAME_ITEMS[id]).map(id => ({ item: GAME_ITEMS[id], price: priceAt(s, shop, GAME_ITEMS[id]), left: true, key: id })),
    ...picks.map((item, i) => ({ item, price: priceAt(s, shop, item, item.id === deal), left: !sold.includes(`${i}:${item.id}`), deal: item.id === deal, key: `${i}:${item.id}` })),
    ...(def.barter || []).filter(b => level >= b.level).map(b => ({ item: GAME_ITEMS[b.id], price: 0, left: !sold.includes(`b:${b.id}`), key: `b:${b.id}`, barter: b.parts }))
  ];
}

export function buy(s: GameSaveData, shop: ShopId, key: string, count = 1): GameSaveData {
  const o = shelves(s, shop).find(x => x.key === key);
  if (!o || !o.left) return s;
  const single = key.includes(':'), n = single ? 1 : Math.max(1, count), cost = o.price * n;
  if (s.player.gold < cost || Object.entries(o.barter || {}).some(([id, k]) => have(s.inventory, id) < k)) return s;
  let inventory = s.inventory;
  Object.entries(o.barter || {}).forEach(([id, k]) => { for (let i = 0; i < k; i++) inventory = takeFromBag(inventory, id); });
  inventory = addToBag(inventory, findItem(o.item.id) || o.item, n);
  const m = marketOf(s);
  return { ...s, player: { ...s.player, gold: s.player.gold - cost }, inventory, market: { ...m, sold: single ? { ...m.sold, [shop]: [...(m.sold[shop] || []), key] } : m.sold } };
}

/** Half price anywhere; hunters pay well for parts, and a keeper pays more for their own trade. */
export function offerFor(shop: ShopId, i: Item): number {
  if (i.type === 'quest' || i.ownerId) return 0;
  const base = findItem(i.id)?.price ?? i.price;
  return Math.max(1, Math.floor(base * (SHOPS[shop].likes.includes(i.type) ? (i.type === 'material' ? 0.9 : 0.6) : 0.45) + (i.forgeLevel || 0) * 20));
}
export function sell(s: GameSaveData, shop: ShopId, item: Item, count: number): GameSaveData {
  const each = offerFor(shop, item);
  let inventory = s.inventory, n = 0;
  while (n < count && each > 0 && inventory.some(i => i.id === item.id)) { inventory = takeFromBag(inventory, item.id, item); n++; }
  if (!n) return s;
  const m = marketOf(s);
  return { ...s, inventory, player: { ...s.player, gold: s.player.gold + each * n }, market: { ...m, buyback: [{ ...item, quantity: n, price: each }, ...m.buyback].slice(0, 6) } };
}
export function buyBack(s: GameSaveData, index: number): GameSaveData {
  const m = marketOf(s), i = m.buyback[index];
  if (!i || s.player.gold < i.price * (i.quantity || 1)) return s;
  const { quantity = 1, ...one } = i;
  return { ...s, inventory: addToBag(s.inventory, { ...one, price: findItem(i.id)?.price ?? i.price } as Item, quantity), player: { ...s.player, gold: s.player.gold - i.price * quantity }, market: { ...m, buyback: m.buyback.filter((_, k) => k !== index) } };
}

/** One try a day at each counter. The die is rolled by the caller. */
export function haggle(s: GameSaveData, shop: ShopId, die: number): { state: GameSaveData; total: number; dc: number; pct: number } {
  const dc = SHOPS[shop].dc, total = die + mod(s.player.abilities.cha) + ((s.reputation?.[SHOPS[shop].faction] || 0) >= 20 ? 2 : 0);
  const pct = die === 20 ? -25 : die === 1 ? 10 : total >= dc + 5 ? -18 : total >= dc ? -12 : 4;
  const m = marketOf(s);
  return { state: m.haggle[shop] !== undefined ? s : { ...s, market: { ...m, haggle: { ...m.haggle, [shop]: pct } } }, total, dc, pct };
}

/** What falls out of a mystery box. */
export function openBox(level: number, random: () => number = Math.random): Item {
  const r = random(), pool = Object.values(GAME_ITEMS).filter(i => !i.ownerId && i.type !== 'quest' && i.id !== 'mystery_box');
  const want = r < 0.03 ? ['legendary'] : r < 0.15 ? ['epic'] : r < 0.5 ? ['rare'] : ['uncommon'];
  const fit = pool.filter(i => want.includes(i.rarity)), got = fit[Math.floor(random() * fit.length)];
  return want[0] === 'uncommon' ? enchantRandomly(got, level + 3, random) : got;
}

// ---------------------------------------------------------------- the forge

export const forgeCost = (i?: Item): { gold: number; scrap: number } => ({ gold: 45 + ((i?.forgeLevel || 0) + 1) * 30, scrap: Math.floor(((i?.forgeLevel || 0) + 1) / 2) });
type Hero = PlayerStats | Companion;
const change = (s: GameSaveData, who: string, fn: (h: Hero) => Hero): GameSaveData => who === 'player' ? { ...s, player: fn(s.player) as PlayerStats } : { ...s, party: s.party.map(c => (c.id === who ? fn(c) as Companion : c)), waitingCompanions: s.waitingCompanions.map(c => (c.id === who ? fn(c) as Companion : c)) };

export function forge(s: GameSaveData, who: string, slot: 'weapon' | 'armor' | 'shield'): GameSaveData {
  const h = who === 'player' ? s.player : s.party.find(c => c.id === who), worn = slot === 'weapon' ? h?.equippedWeapon : slot === 'armor' ? h?.equippedArmor : h?.equipment?.offHand;
  if (!h || !worn || (worn.forgeLevel || 0) >= 5) return s;
  const cost = forgeCost(worn), level = (worn.forgeLevel || 0) + 1, base = findItem(worn.id) || worn;
  if (s.player.gold < cost.gold || have(s.inventory, 'iron_scrap') < cost.scrap) return s;
  let inventory = s.inventory; for (let i = 0; i < cost.scrap; i++) inventory = takeFromBag(inventory, 'iron_scrap');
  const made: Item = { ...worn, forgeLevel: level, ...(slot === 'weapon' ? { atkBonus: (worn.atkBonus || 0) + 1 } : { defBonus: (worn.defBonus || 0) + 1 }), nameFallbackEn: `${base.nameFallbackEn} +${level}`, nameFallbackTh: `${base.nameFallbackTh.replace(/\s*\([^)]*\)/, '')} +${level}` };
  return change({ ...s, inventory, player: { ...s.player, gold: s.player.gold - cost.gold } }, who, x => changeGear(x, slot, made).hero);
}

export interface HeirStatus { who: string; key: string; form: number; item?: Item; next?: Item; step?: HeirloomForm; canPay: boolean; ready: boolean; bondShort: boolean; levelShort: boolean; worn: boolean }
/** Where somebody's own weapon stands, and what the next form asks for. */
export function heirStatus(s: GameSaveData, who: string): HeirStatus | null {
  const h: Hero | undefined = who === 'player' ? s.player : [...s.party, ...s.waitingCompanions].find(c => c.id === who), key = who === 'player' ? s.player.classId : who;
  if (!h || !HEIRLOOMS[key]) return null;
  const everywhere = [h.equippedWeapon, ...s.inventory, s.player.equippedWeapon, ...s.party.map(c => c.equippedWeapon), ...s.waitingCompanions.map(c => c.equippedWeapon)].filter((i): i is Item => heirOf(i?.id)?.[0] === key);
  const item = everywhere.sort((a, b) => heirOf(b.id)![1] - heirOf(a.id)![1])[0], form = item ? heirOf(item.id)![1] : 0;
  const step: HeirloomForm | undefined = form === 0 ? { ...COMMISSION, bond: 0, line: ['', ''] } : HEIRLOOMS[key].forms[form - 1];
  const bondShort = !!step && who !== 'player' && ((h as Companion).bond || 0) < step.bond, levelShort = !!step && s.player.level < step.level;
  const canPay = !!step && s.player.gold >= step.gold && Object.entries(step.needs).every(([id, n]) => have(s.inventory, id) >= n);
  return { who, key, form, item, next: step && GAME_ITEMS[heirId(key, form + 1)], step, canPay, bondShort, levelShort, ready: canPay && !bondShort && !levelShort, worn: heirOf(h.equippedWeapon?.id)?.[0] === key };
}

/** Pays, and swaps the weapon for its next form wherever it is. What was forged on stays on. */
export function wake(s: GameSaveData, who: string): GameSaveData {
  const st = heirStatus(s, who);
  if (!st?.ready || !st.step || !st.next) return s;
  let inventory = s.inventory;
  Object.entries(st.step.needs).forEach(([id, n]) => { for (let i = 0; i < n; i++) inventory = takeFromBag(inventory, id); });
  let out: GameSaveData = { ...s, inventory, player: { ...s.player, gold: s.player.gold - st.step.gold } };
  const plus = st.item?.forgeLevel || 0, next: Item = plus ? { ...st.next, forgeLevel: plus, atkBonus: (st.next.atkBonus || 0) + plus, nameFallbackEn: `${st.next.nameFallbackEn} +${plus}`, nameFallbackTh: `${st.next.nameFallbackTh} +${plus}` } : st.next;
  if (st.item && !st.worn) out.inventory = takeFromBag(out.inventory, st.item.id);
  let off: (Item | undefined)[] = [];
  out = change(out, who, h => { const c = changeGear(h, 'weapon', next); off = [st.worn ? undefined : c.removed, c.alsoRemoved]; return c.hero; });
  off.forEach(i => { if (i) out.inventory = addToBag(out.inventory, i); });
  return syncTeam(out);
}

// ---------------------------------------------------------------- hunts

export const TIERS = [3, 10, 25];
export const knownTier = (kills = 0): number => TIERS.filter(t => kills >= t).length;
/** Kinds worth posting for at this level. */
const huntable = (level: number) => HUNTING_GROUNDS.filter(g => level >= g.level).flatMap(g => g.kinds);

export function huntsOf(s: GameSaveData): { day: number; list: HuntContract[]; done: number } {
  const old = s.hunts;
  if (old && today(s) - old.day < 3 && old.list.length) return old;
  const r = rng(seedOf(s, 'hunts')), kinds = [...new Set(huntable(s.player.level))], list: HuntContract[] = (old?.list || []).filter(h => h.got >= h.need);
  while (list.length < 3 && kinds.length) {
    const kind = kinds.splice(Math.floor(r() * kinds.length), 1)[0], tpl = ENEMY_TEMPLATES[kind];
    if (list.some(h => h.kind === kind)) continue;
    const need = tpl.maxHp > 45 ? 1 + Math.floor(r() * 2) : 2 + Math.floor(r() * 3), prize = DROPS[kind]?.prize;
    list.push({ id: `${kind}_${today(s)}`, kind, need, got: 0, gold: Math.round(need * (tpl.gold + tpl.xp * 0.5) + 15), item: r() < 0.3 && prize ? prize[0] : r() < 0.5 ? 'mystery_box' : DROPS[kind]?.part });
  }
  return { day: today(s), list, done: old?.done || 0 };
}
/** Notes down everything that fell in a fight. */
export function recordKills(s: GameSaveData, slain: { id: string; escaped?: boolean }[]): GameSaveData {
  const bestiary = { ...(s.bestiary || {}) }, hunts = huntsOf(s);
  const kinds = slain.filter(e => !e.escaped).map(e => kindOf(e.id));
  kinds.forEach(k => { bestiary[k] = (bestiary[k] || 0) + 1; });
  return { ...s, bestiary, hunts: { ...hunts, list: hunts.list.map(h => ({ ...h, got: Math.min(h.need, h.got + kinds.filter(k => k === h.kind).length) })) } };
}
export function claimHunt(s: GameSaveData, id: string): GameSaveData {
  const hunts = huntsOf(s), h = hunts.list.find(x => x.id === id);
  if (!h || h.got < h.need) return s;
  const prize = h.item ? findItem(h.item) : undefined;
  return { ...s, player: { ...s.player, gold: s.player.gold + h.gold }, inventory: prize ? addToBag(s.inventory, prize) : s.inventory, reputation: { ...s.reputation, guild: (s.reputation?.guild || 0) + 3 }, hunts: { ...hunts, done: hunts.done + 1, list: hunts.list.filter(x => x.id !== id) } };
}

/** Who you run into when you go looking. */
export function huntParty(ground: HuntingGround, level: number, size: number, wanted: string[] = [], random: () => number = Math.random): string[] {
  const r = random();
  if (r < 0.07) return ['treasure_imp'];
  if (ground.boss && level >= ground.boss.level && r < 0.15) return [ground.boss.id];
  const asked = ground.kinds.filter(k => wanted.includes(k)), pick = () => (asked.length && random() < 0.65 ? asked : ground.kinds)[Math.floor(random() * (asked.length && asked.length < 1 ? 1 : (asked.length ? asked.length : ground.kinds.length)))] || ground.kinds[0];
  const lead = pick(), n = Math.max(1, Math.min(4, size));
  return [lead, ...Array.from({ length: n - 1 }, () => pick())];
}

/** Hands something from the bag to somebody and puts what they wore back in it. */
export function giveTo(s: GameSaveData, who: string, item: Item): GameSaveData {
  const slot = gearSlot(item);
  if (!slot || !s.inventory.some(i => i.id === item.id)) return s;
  let inventory = takeFromBag(s.inventory, item.id, item), off: (Item | undefined)[] = [];
  const out = change(s, who, h => { const c = changeGear(h, slot, item); off = [c.removed, c.alsoRemoved]; return c.hero; });
  off.forEach(i => { if (i) inventory = addToBag(inventory, i); });
  return syncTeam({ ...out, inventory });
}
