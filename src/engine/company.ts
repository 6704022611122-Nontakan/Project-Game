/** The company: who is in it, how close they are, and what that is worth. Pure functions on the save. */

import { Companion, CompanyState, GameSaveData, PlayerStats } from '../types/game';
import { COMPANION_TEMPLATES } from '../data/companions';
import { BOND_NEEDS, CompanionId, LOVED_GIFTS, PAIRS, PERKS, RENOWN_STEPS } from '../data/companyPowers';
import { TALKS } from '../data/companyTalks';
import { SPECIALISATIONS } from '../data/skillTreesExtra';
import { GAME_ITEMS } from '../data/items';
import { addToBag, gainXp, takeFromBag } from './rules';
import { syncPowers } from './powers';

export const MAX_COMPANIONS = 4;

export const newCompany = (): CompanyState => ({ name: '', crest: '🐺', perks: [], pacts: [], people: {}, missions: [], deeds: 0, away: [] });
export const companyOf = (s: GameSaveData): CompanyState => ({ ...newCompany(), ...(s.company || {}) });
export const withCompany = (s: GameSaveData, change: Partial<CompanyState>): GameSaveData => ({ ...s, company: { ...companyOf(s), ...change } });

export const everyone = (s: GameSaveData): Companion[] => [...s.party, ...s.waitingCompanions];
export const isAway = (s: GameSaveData, id: string): boolean => companyOf(s).missions.some(m => m.who.includes(id));
const today = (s: GameSaveData) => s.realm?.day ?? 1;

const isTeamTrait = (id: string) => id.startsWith('pair_') || id.startsWith('pact_') || id.startsWith('perk_');

/** Pairs that are standing next to each other right now. */
export const activePairs = (party: { id: string }[], pacts: string[] = []) =>
  PAIRS.filter(p => p.who.every(id => party.some(c => c.id === id)) && (!p.pact || pacts.includes(p.id)));

/**
 * Everybody comes with their own weapon. The template's numbers already include a plain
 * one, so it is swapped in without touching the totals; if somebody was already given
 * another weapon, theirs waits in the bag.
 */
function handOver(s: GameSaveData): GameSaveData {
  const spare: string[] = [];
  const arm = (c: Companion): Companion => {
    const own = GAME_ITEMS[`heir_${c.id}_1`];
    if (c.armed || !own) return c;
    if (c.equippedWeapon) { spare.push(own.id); return { ...c, armed: true }; }
    return { ...c, armed: true, equippedWeapon: own, equippedArmor: c.equippedArmor || c.equipment?.chest, equipment: { ...c.equipment, mainHand: own } };
  };
  if (everyone(s).every(c => c.armed)) return s;
  const party = s.party.map(arm), waitingCompanions = s.waitingCompanions.map(arm);
  return { ...s, party, waitingCompanions, inventory: spare.reduce((bag, id) => addToBag(bag, GAME_ITEMS[id]), s.inventory || []) };
}

/** Pair bonuses and company perks depend on who is here, so they are worked out again after every change. */
export function syncTeam(save: GameSaveData): GameSaveData {
  const s = handOver(save);
  const { perks, pacts } = companyOf(s), pairs = activePairs(s.party, pacts);
  const dress = <T extends PlayerStats | Companion>(h: T, team: string[]): T => {
    const traits = [...(h.traits || []).filter(id => !isTeamTrait(id)), ...team];
    return traits.join() === (h.traits || []).join() ? h : syncPowers({ ...h, traits });
  };
  return {
    ...s,
    player: dress(s.player, perks),
    party: s.party.map(c => dress(c, [...perks, ...pairs.filter(p => p.who.includes(c.id as CompanionId)).map(p => p.id)])),
    waitingCompanions: s.waitingCompanions.map(c => dress(c, perks))
  };
}

/** Joins at the hero's level. Old friends come back exactly as they left. With four already along, they wait at the inn. */
export function recruit(s: GameSaveData, id: string, relation = 0): GameSaveData {
  const template = COMPANION_TEMPLATES[id], company = companyOf(s);
  if (!template || everyone(s).some(c => c.id === id)) return s;
  const old = company.away.find(c => c.id === id);
  let c: Companion = { ...JSON.parse(JSON.stringify(old || template)), isRecruited: true };
  c.relationship = Math.max(-100, Math.min(100, (old ? Math.max(10, c.relationship) : c.relationship) + relation));
  c.approvalRating = c.relationship;
  while (c.level < s.player.level) c = gainXp(c, c.nextXp - c.xp).hero;
  c = syncPowers({ ...c, hp: c.maxHp, mp: c.maxMp, isDowned: false });
  const people = { ...company.people };
  delete people[id];
  const isFull = s.party.length >= MAX_COMPANIONS;
  return syncTeam(withCompany({
    ...s,
    party: isFull ? s.party : [...s.party, c],
    waitingCompanions: isFull ? [...s.waitingCompanions, c] : s.waitingCompanions
  }, { people, away: company.away.filter(x => x.id !== id) }));
}

/** Out of the company, or lost before ever joining. Either way they can be found again. */
export function walkAway(s: GameSaveData, id: string): GameSaveData {
  const company = companyOf(s), who = everyone(s).find(c => c.id === id);
  return syncTeam(withCompany({
    ...s, party: s.party.filter(c => c.id !== id), waitingCompanions: s.waitingCompanions.filter(c => c.id !== id)
  }, {
    people: { ...company.people, [id]: { status: 'missed', day: today(s) } },
    away: who ? [...company.away.filter(c => c.id !== id), who] : company.away,
    missions: company.missions.map(m => ({ ...m, who: m.who.filter(x => x !== id) })).filter(m => m.who.length)
  }));
}

export function moveToParty(s: GameSaveData, id: string): GameSaveData {
  const c = s.waitingCompanions.find(x => x.id === id);
  if (!c || s.party.length >= MAX_COMPANIONS || isAway(s, id)) return s;
  return syncTeam({ ...s, party: [...s.party, c], waitingCompanions: s.waitingCompanions.filter(x => x.id !== id) });
}

export function moveToInn(s: GameSaveData, id: string): GameSaveData {
  const c = s.party.find(x => x.id === id);
  return c ? syncTeam({ ...s, party: s.party.filter(x => x.id !== id), waitingCompanions: [...s.waitingCompanions, c] }) : s;
}

export const changePerson = (s: GameSaveData, id: string, change: (c: Companion) => Companion): GameSaveData => ({
  ...s, party: s.party.map(c => (c.id === id ? change(c) : c)), waitingCompanions: s.waitingCompanions.map(c => (c.id === id ? change(c) : c))
});

/** The next step of a friendship, and whether it can happen now. */
export function nextBond(c: Companion): { step: number; kind: 'talk' | 'quest'; talk: number; needs: number; ready: boolean } | null {
  const bond = c.bond || 0;
  if (bond >= BOND_NEEDS.length) return null;
  const needs = BOND_NEEDS[bond];
  return { step: bond + 1, kind: bond === 2 ? 'quest' : 'talk', talk: bond === 3 ? 2 : bond, needs, ready: c.relationship >= needs };
}

/** Steps 1 and 3 change the companion; step 2 teaches the hero something. */
export function deepenBond(s: GameSaveData, id: string): GameSaveData {
  const c = everyone(s).find(x => x.id === id);
  if (!c) return s;
  const bond = Math.min(4, (c.bond || 0) + 1);
  let out = changePerson(s, id, x => syncPowers({ ...x, bond, traits: bond === 1 ? [...new Set([...(x.traits || []), `bond_${id}`])] : x.traits }));
  if (bond === 2) out = { ...out, player: syncPowers({ ...out.player, traits: [...new Set([...(out.player.traits || []), `taught_${id}`])] }) };
  return out;
}

export function finishPersonalQuest(s: GameSaveData, id: string, ending: string): GameSaveData {
  const c = everyone(s).find(x => x.id === id);
  if (!c || (c.traits || []).some(t => t.startsWith(`pq_${id}`))) return s;
  const out = changePerson(s, id, x => syncPowers({ ...x, bond: Math.max(3, x.bond || 0), relationship: Math.min(100, x.relationship + 15), traits: [...(x.traits || []), `pq_${id}_${ending}`] }));
  const quest = s.quests[c.personalQuestId];
  return quest ? { ...out, quests: { ...out.quests, [quest.id]: { ...quest, status: 'completed', completedObjectives: quest.objectivesEn.map((_, i) => i) } } } : out;
}

export const hasTalkedToday = (s: GameSaveData, c: Companion): boolean => c.talkDay === today(s);

/** One real conversation a day. The reply decides how much closer it brings you; the step itself is taken either way. */
export function talk(s: GameSaveData, id: string, reply: number): GameSaveData {
  const c = everyone(s).find(x => x.id === id), next = c && nextBond(c);
  const said = c && next?.kind === 'talk' ? TALKS[id as CompanionId]?.[next.talk]?.replies[reply] : undefined;
  if (!c || !said || !next!.ready || hasTalkedToday(s, c)) return s;
  return deepenBond(changePerson(s, id, x => ({ ...x, talkDay: today(s), relationship: Math.min(100, x.relationship + said.relation) })), id);
}

/** One present a day: something they love, or anything they can use. */
export function giveGift(s: GameSaveData, id: string, itemId: string): { state: GameSaveData; gained: number } {
  const c = everyone(s).find(x => x.id === id), item = s.inventory.find(i => i.id === itemId);
  if (!c || !item || c.giftDay === today(s)) return { state: s, gained: 0 };
  const gained = LOVED_GIFTS[id as CompanionId]?.includes(itemId) ? 8 : 3;
  return { gained, state: { ...changePerson(s, id, x => ({ ...x, giftDay: today(s), relationship: Math.min(100, x.relationship + gained) })), inventory: takeFromBag(s.inventory, itemId) } };
}

/** At level 3 a companion picks a path too, with the hero's advice. */
export function choosePath(s: GameSaveData, id: string, pathId: string): GameSaveData {
  const path = SPECIALISATIONS.find(p => p.id === pathId);
  return changePerson(s, id, c => (c.level >= 3 && !c.specialisationId && path?.classId === c.classId ? syncPowers({ ...c, specialisationId: pathId }) : c));
}

export const personalEnding = (c: Companion): string | undefined => (c.traits || []).find(t => t.startsWith(`pq_${c.id}_`))?.split('_')[2];

/** What people have heard about you. */
export function renown(s: GameSaveData): number {
  const outcomes = Object.values(s.realm?.outcomes || {});
  const chapters = ['chapter1Cleared', 'chapter2Cleared', 'chapter3Cleared'].filter((f, i) =>
    s.storyFlags[f] || s.visitedNodes.includes(['chapter_1_complete', 'ch2_citadel_cleansed', 'lich_crypt_victory'][i])).length;
  return outcomes.filter(o => o === 'won').length * 2 + outcomes.filter(o => o === 'mixed').length + chapters * 3 +
    everyone(s).filter(personalEnding).length * 3 + everyone(s).length + companyOf(s).deeds;
}
export const renownRank = (s: GameSaveData): number => RENOWN_STEPS.filter(n => renown(s) >= n).length - 1;
export const openPerks = (s: GameSaveData): number => Math.max(0, renownRank(s) - companyOf(s).perks.length);

export function choosePerk(s: GameSaveData, id: string): GameSaveData {
  const { perks } = companyOf(s);
  if (openPerks(s) <= 0 || perks.includes(id) || !PERKS.some(p => p.id === id)) return s;
  return syncTeam(withCompany(s, { perks: [...perks, id] }));
}
