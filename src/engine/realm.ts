/**
 * The realm's clock. Days pass when the hero travels, rests or simply stands
 * around; events begin, worsen and end on their own, and somebody else may
 * deal with them first.
 */

import { Consequence, GameSaveData, Item, RealmNews, RealmState, Weather } from '../types/game';
import { AMBIENT_NEWS, RIVALS, WORLD_EVENTS, WorldEventDef } from '../data/worldEvents';
import { applyConsequence } from './consequences';
import { gainXp } from './rules';
import { newRealm, tellNews } from './realmState';
import { syncPowers } from './powers';
import { isAway } from './company';
import { companyDawn } from './companyLife';

export const PART_NAMES: [string, string, string][] = [['🌅', 'Morning', 'เช้า'], ['☀️', 'Noon', 'กลางวัน'], ['🌇', 'Evening', 'เย็น'], ['🌙', 'Night', 'กลางคืน']];
export const WEATHER_NAMES: Record<Weather, [string, string, string]> = {
  clear: ['🌤️', 'Clear', 'ฟ้าโปร่ง'], rain: ['🌧️', 'Rain', 'ฝนตก'], mist: ['🌫️', 'Mist', 'หมอกลง'], aether_sparks: ['✨', 'Aether motes', 'ละอองเอเธอร์'], darkness: ['🌑', 'Overcast', 'ฟ้ามืดครึ้ม']
};

export const eventDef = (id: string): WorldEventDef | undefined => WORLD_EVENTS.find(e => e.id === id);
export const priceFactor = (s: GameSaveData): number =>
  Math.max(0.5, 1 + (s.realm?.prices || []).reduce((sum, p) => sum + p.pct, 0) / 100);
/** Regions where trouble has made every enemy bolder. */
export const isTroubled = (s: GameSaveData, regionId: string): boolean =>
  (s.realm?.active || []).some(a => { const d = eventDef(a.id); return d?.region === regionId && !d.friendly; });

const mulberry = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const withRealm = (s: GameSaveData, change: Partial<RealmState>): GameSaveData => ({ ...s, realm: { ...(s.realm || newRealm()), ...change } });

function apply(s: GameSaveData, fx: Consequence | undefined): GameSaveData {
  return fx ? applyConsequence(s, fx, s.language).state : s;
}

/** Moves one running event forward: worse, solved by the rivals, or over. */
function escalate(s: GameSaveData, id: string, random: () => number): GameSaveData {
  const def = eventDef(id), realm = s.realm!, now = realm.active.find(a => a.id === id);
  if (!def || !now) return withRealm(s, { active: realm.active.filter(a => a.id !== id) });
  const next = now.step + 1;
  const isLast = next >= def.steps.length;

  if (isLast && !def.friendly && !def.personal && random() < RIVALS.chance + realm.rivals.fame * 0.03) {
    let done = withRealm(s, {
      active: realm.active.filter(a => a.id !== id), ended: { ...realm.ended, [id]: realm.day },
      outcomes: { ...realm.outcomes, [id]: 'rivals' }, rivals: { fame: realm.rivals.fame + 1 }
    });
    done = tellNews(done, '🥈', def.rivals?.[0] || `${RIVALS.name[0]} dealt with it before you did: ${def.name[0]}`, def.rivals?.[1] || `${RIVALS.name[1]}จัดการไปก่อนคุณ: ${def.name[1]}`, 'plain', def.region);
    return apply(done, { rep: { guild: -2 } });
  }
  if (isLast) {
    let done = withRealm(s, {
      active: realm.active.filter(a => a.id !== id), ended: { ...realm.ended, [id]: realm.day }, outcomes: { ...realm.outcomes, [id]: 'ignored' }
    });
    done = tellNews(done, def.icon, def.ignored.text[0], def.ignored.text[1], def.friendly ? 'plain' : 'bad', def.region);
    return apply(done, def.ignored.effects);
  }
  const step = def.steps[next];
  let worse = withRealm(s, { active: realm.active.map(a => (a.id === id ? { ...a, step: next, due: realm.day + step.days } : a)) });
  worse = tellNews(worse, def.icon, `${step.title[0]}: ${step.text[0]}`, `${step.title[1]}: ${step.text[1]}`, def.friendly ? 'good' : 'bad', def.region);
  return apply(worse, step.effects);
}

function begin(s: GameSaveData, def: WorldEventDef): GameSaveData {
  const realm = s.realm!, step = def.steps[0];
  let out = withRealm(s, { active: [...realm.active, { id: def.id, step: 0, since: realm.day, due: realm.day + step.days }] });
  out = tellNews(out, def.icon, `${step.title[0]}: ${step.text[0]}`, `${step.title[1]}: ${step.text[1]}`, def.friendly ? 'good' : 'bad', def.region);
  return apply(out, step.effects);
}

function dawn(s: GameSaveData, random: () => number): GameSaveData {
  let out = withRealm(s, { day: s.realm!.day + 1, part: 0 });
  const day = out.realm!.day;
  const roll = random();
  out = withRealm(out, {
    weather: roll < 0.5 ? 'clear' : roll < 0.72 ? 'rain' : roll < 0.88 ? 'mist' : roll < 0.95 ? 'darkness' : 'aether_sparks',
    prices: out.realm!.prices.filter(p => p.untilDay >= day)
  });

  // Blessings wear off
  const fade = <T extends GameSaveData['player'] | GameSaveData['party'][number]>(h: T): T =>
    (h.boons?.some(b => b.untilDay < day) ? syncPowers({ ...h, boons: h.boons.filter(b => b.untilDay >= day) }) : h);
  out = { ...out, player: fade(out.player), party: out.party.map(fade) };

  // Friends at the inn do not just sit there
  if (day % 2 === 0) out = { ...out, waitingCompanions: out.waitingCompanions.map(c => (!isAway(out, c.id) && c.level < out.player.level ? gainXp(c, 40).hero : c)) };

  out = companyDawn(out, random);

  // The wound in the world spreads a little unless somebody planted something in it
  const corruption = out.worldState?.corruptionLevel ?? 35;
  if (day % 3 === 0 && corruption < 60 && !out.storyFlags.storyEnded) out = apply(out, { corruption: out.storyFlags.sharedShard ? -1 : 1 });

  for (const a of [...out.realm!.active]) if (a.due <= day) out = escalate(out, a.id, random);

  const quiet = out.realm!.active.length === 0;
  if (!out.storyFlags.storyEnded && out.realm!.active.length < 3 && random() < (quiet ? 0.75 : 0.35)) {
    const ready = WORLD_EVENTS.filter(e =>
      day >= e.fromDay && !out.realm!.active.some(a => a.id === e.id) && (!e.when || e.when(out)) &&
      (out.realm!.ended[e.id] === undefined || (e.again !== undefined && day - out.realm!.ended[e.id] >= e.again)));
    // Personal matters come first, then anything that has not happened yet
    const pool = ready.some(e => e.personal) ? ready.filter(e => e.personal) : ready.some(e => out.realm!.ended[e.id] === undefined) ? ready.filter(e => out.realm!.ended[e.id] === undefined) : ready;
    if (pool.length) out = begin(out, pool[Math.floor(random() * pool.length)]);
  } else if (random() < 0.6) {
    const told = new Set(out.realm!.news.slice(0, 14).map(n => n.en));
    const pool = AMBIENT_NEWS.filter(n => (!n.when || n.when(out)) && !told.has(n.text[0]));
    const pick = pool[Math.floor(random() * pool.length)];
    if (pick) out = apply(tellNews(out, pick.icon, pick.text[0], pick.text[1], 'plain', pick.region), pick.effects);
  }
  return out;
}

/** Lets quarters of a day go by. The seed keeps one tick the same however often React replays it. */
export function passTime(s: GameSaveData, parts: number, seed: number): GameSaveData {
  const random = mulberry(Math.floor(seed * 4294967296));
  let out: GameSaveData = s.realm ? s : { ...s, realm: newRealm() };
  for (let i = 0; i < parts; i++) out = out.realm!.part >= 3 ? dawn(out, random) : withRealm(out, { part: out.realm!.part + 1 });
  return out;
}

export const partsUntilMorning = (s: GameSaveData): number => 4 - (s.realm?.part ?? 0);

export type { RealmNews, Item };
