/** Small pure changes to the realm calendar, free of any other engine. */

import { Consequence, GameSaveData, RealmNews, RealmState } from '../types/game';
import { syncPowers } from './powers';

export const newRealm = (): RealmState => ({ day: 1, part: 2, weather: 'rain', active: [], ended: {}, outcomes: {}, news: [], rivals: { fame: 0 }, prices: [] });

export function tellNews(s: GameSaveData, icon: string, en: string, th: string, tone: RealmNews['tone'], region?: string): GameSaveData {
  const realm = s.realm || newRealm();
  const key = `${realm.day}-${realm.news.length ? Number(realm.news[0].key.split('-')[1]) + 1 : 0}`;
  return { ...s, realm: { ...realm, news: [{ key, day: realm.day, icon, en, th, tone, region }, ...realm.news].slice(0, 60) } };
}

/** The calendar side of a Consequence: closing events, blessings and prices. */
export function applyRealm(s: GameSaveData, fx: Consequence): GameSaveData {
  let out = s;
  const realm = () => out.realm || newRealm();
  if (fx.settle) {
    const { event, result } = fx.settle;
    out = { ...out, realm: { ...realm(), active: realm().active.filter(a => a.id !== event), ended: { ...realm().ended, [event]: realm().day }, outcomes: { ...realm().outcomes, [event]: result } } };
  }
  if (fx.price) out = { ...out, realm: { ...realm(), prices: [...realm().prices.filter(p => p.id !== fx.price!.id), { id: fx.price.id, pct: fx.price.pct, untilDay: realm().day + fx.price.days }] } };
  if (fx.boon) {
    const b = fx.boon;
    const boon = { id: b.id, nameEn: b.name[0], nameTh: b.name[1], icon: b.icon, untilDay: realm().day + b.days, power: b.power };
    const bless = <T extends GameSaveData['player'] | GameSaveData['party'][number]>(h: T): T => syncPowers({ ...h, boons: [...(h.boons || []).filter(x => x.id !== b.id), boon] });
    out = { ...out, player: bless(out.player), party: out.party.map(bless) };
  }
  return out;
}
