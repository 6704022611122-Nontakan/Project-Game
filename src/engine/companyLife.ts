/** What the company does while the days go by: strangers turn up and leave, and the reserve goes out on errands. */

import { Companion, CompanyMission, GameSaveData } from '../types/game';
import { JOBS, Job, nameOf } from '../data/companyPowers';
import { LEADS } from '../data/companyStories';
import { WORLD_EVENTS } from '../data/worldEvents';
import { findItem } from '../data/items';
import { applyConsequence } from './consequences';
import { changePerson, companyOf, everyone, isAway, withCompany } from './company';
import { addToBag, gainXp } from './rules';
import { tellNews } from './realmState';

export const EVENT_DAYS = 2;
export const MAX_MISSIONS = 2;

const peopleOf = (s: GameSaveData, who: string[]): Companion[] => s.waitingCompanions.filter(c => who.includes(c.id));

/** Percent chance that a group can end a world event without the hero. */
export function missionChance(s: GameSaveData, eventId: string, who: string[]): number {
  const team = peopleOf(s, who), now = s.realm?.active.find(a => a.id === eventId);
  if (!team.length || !now) return 0;
  const level = team.reduce((n, c) => n + c.level, 0) / team.length;
  const bonds = team.reduce((n, c) => n + (c.bond || 0), 0);
  return Math.max(10, Math.min(95, Math.round(22 + team.length * 14 + level * 4 + bonds * 3 - now.step * 8)));
}

export const canSend = (s: GameSaveData, eventId: string): boolean => {
  const def = WORLD_EVENTS.find(e => e.id === eventId);
  return !!def && !def.friendly && !def.personal && !!s.realm?.active.some(a => a.id === eventId) && !companyOf(s).missions.some(m => m.kind === 'event' && m.ref === eventId);
};

export function sendMission(s: GameSaveData, kind: CompanyMission['kind'], ref: string, who: string[]): GameSaveData {
  const company = companyOf(s), team = peopleOf(s, who).filter(c => !isAway(s, c.id) && !c.isDowned);
  if (!team.length || company.missions.length >= MAX_MISSIONS) return s;
  if (kind === 'event' ? !canSend(s, ref) : !JOBS.some(j => j.id === ref)) return s;
  const days = kind === 'event' ? EVENT_DAYS : JOBS.find(j => j.id === ref)!.days;
  return withCompany(s, { missions: [...company.missions, { kind, ref, who: team.map(c => c.id), until: (s.realm?.day ?? 1) + days }] });
}

const reward = (s: GameSaveData, who: string[], xp: number, relation: number): GameSaveData => who.reduce((out, id) => changePerson(out, id, c => {
  const grown = gainXp(c, xp).hero;
  return { ...grown, relationship: Math.min(100, grown.relationship + relation) };
}), s);

function finishJob(s: GameSaveData, job: Job['id'], team: Companion[], names: [string, string], random: () => number): GameSaveData {
  const ids = team.map(c => c.id), levels = team.reduce((n, c) => n + c.level, 0);
  if (job === 'scout') {
    const out = { ...s, realm: { ...s.realm!, active: s.realm!.active.map(a => ({ ...a, due: a.due + 1 })) } };
    return tellNews(reward(out, ids, 25, 2), '🔭', `${names[0]} bought you a day: everything that was about to get worse has not yet.`, `${names[1]}ถ่วงเวลาให้คุณได้หนึ่งวัน เรื่องที่กำลังจะแย่ลงยังไม่แย่ลง`, 'good');
  }
  if (job === 'trade') {
    const gold = 15 * team.length + 8 * levels + Math.floor(random() * 10);
    return tellNews(reward({ ...s, player: { ...s.player, gold: s.player.gold + gold } }, ids, 30, 2), '🐴', `${names[0]} brought the caravan home, and ${gold} gold with it.`, `${names[1]}พาคาราวานกลับมาถึง พร้อมเงิน ${gold} ทอง`, 'good');
  }
  if (job === 'gather') {
    let bag = s.inventory;
    const found: Record<string, number> = {};
    for (let i = 0; i < 1 + team.length * 2; i++) {
      const id = ['moonherb', 'iron_scrap', 'crystal_dust', 'moonherb', 'iron_scrap'][Math.floor(random() * 5)];
      found[id] = (found[id] || 0) + 1;
    }
    Object.entries(found).forEach(([id, n]) => { bag = addToBag(bag, findItem(id)!, n); });
    const list = (k: 'nameFallbackEn' | 'nameFallbackTh') => Object.entries(found).map(([id, n]) => `${findItem(id)![k].replace(/\s*\([^)]*\)/, '')} x${n}`).join(', ');
    return tellNews(reward({ ...s, inventory: bag }, ids, 20, 2), '🌿', `${names[0]} came back with ${list('nameFallbackEn')}.`, `${names[1]}กลับมาพร้อม ${list('nameFallbackTh')}`, 'good');
  }
  return tellNews(reward(s, ids, 70 + s.player.level * 15, 3), '🥋', `${names[0]} trained with the Guild and came back with bruises and opinions.`, `${names[1]}ฝึกกับกิลด์กลับมา พร้อมรอยช้ำและความเห็นอีกเพียบ`, 'good');
}

export function finishMissions(s: GameSaveData, random: () => number): GameSaveData {
  const day = s.realm!.day;
  let out = s;
  for (const m of companyOf(s).missions.filter(x => x.until <= day)) {
    const team = peopleOf(out, m.who), chance = m.kind === 'event' ? missionChance(out, m.ref, m.who) : 100;
    const names: [string, string] = [team.map(c => nameOf(c.id)[0]).join(', '), team.map(c => nameOf(c.id)[1]).join(' ')];
    out = withCompany(out, { missions: companyOf(out).missions.filter(x => x !== m) });
    if (!team.length) continue;
    if (m.kind === 'job') { out = withCompany(finishJob(out, m.ref as Job['id'], team, names, random), { deeds: companyOf(out).deeds + 1 }); continue; }
    const def = WORLD_EVENTS.find(e => e.id === m.ref);
    if (!def || !out.realm!.active.some(a => a.id === m.ref)) {
      out = tellNews(out, '🏠', `${names[0]} came back: it was over before they got there.`, `${names[1]}กลับมาแล้ว เรื่องจบไปก่อนที่พวกเขาจะไปถึง`, 'plain');
    } else if (random() * 100 < chance) {
      out = applyConsequence(reward(out, m.who, 90, 6), { settle: { event: m.ref, result: 'won' }, rep: { village: 6 }, gold: 20 }, out.language).state;
      out = tellNews(out, def.icon, `${def.name[0]}: ${names[0]} dealt with it, in your company's name.`, `${def.name[1]}: ${names[1]}จัดการเรียบร้อยแล้ว ในนามคณะของคุณ`, 'good', def.region);
    } else {
      out = m.who.reduce((x, id) => changePerson(x, id, c => ({ ...c, hp: Math.max(1, Math.floor(c.maxHp * 0.3)) })), reward(out, m.who, 35, -2));
      out = tellNews(out, '🩹', `${names[0]} came back hurt. ${def.name[0]} is not over.`, `${names[1]}บาดเจ็บกลับมา เรื่อง${def.name[1]}ยังไม่จบ`, 'bad', def.region);
    }
  }
  return out;
}

/** Runs once at every sunrise. */
export function companyDawn(s: GameSaveData, random: () => number): GameSaveData {
  let out = finishMissions(s, random);
  const day = out.realm!.day;
  // A night's sleep at the inn mends people
  out = { ...out, waitingCompanions: out.waitingCompanions.map(c => (isAway(out, c.id) || c.hp >= c.maxHp ? c : { ...c, isDowned: false, hp: Math.min(c.maxHp, c.hp + Math.ceil(c.maxHp / 2)) })) };
  if (out.storyFlags.storyEnded) return out;
  for (const lead of LEADS) {
    const known = companyOf(out).people[lead.id];
    if (known?.status === 'lead' && day - known.day >= lead.days) {
      out = withCompany(out, { people: { ...companyOf(out).people, [lead.id]: { status: 'missed', day } } });
      out = tellNews(out, lead.icon, lead.gone[0], lead.gone[1], 'plain');
    }
  }
  const next = LEADS.find(l => !companyOf(out).people[l.id] && !everyone(out).some(c => c.id === l.id) && l.from(out));
  if (next) {
    out = withCompany(out, { people: { ...companyOf(out).people, [next.id]: { status: 'lead', day } } });
    out = tellNews(out, next.icon, `${next.heard[0]} (Ask at the long table in the inn.)`, `${next.heard[1]} (ถามต่อได้ที่โต๊ะยาวในโรงเตี๊ยม)`, 'good');
  }
  return out;
}
