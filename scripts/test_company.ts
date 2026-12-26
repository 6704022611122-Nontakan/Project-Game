/** The company: everybody can be met, won, lost, found again and befriended, and every promise about teamwork is kept in battle. */

import { COMPANION_TEMPLATES } from '../src/data/companions';
import { COMPANION_IDS, CompanionId, JOBS, LOVED_GIFTS, PAIRS, PERKS, SIGNATURES, TRAITS } from '../src/data/companyPowers';
import { TALKS } from '../src/data/companyTalks';
import { AGAIN_SCENES, LEADS, MEET_SCENES, QUEST_SCENES, questReady } from '../src/data/companyStories';
import { COMPANY_EVENTS } from '../src/data/companyEvents';
import { STORY_GRAPH } from '../src/data/storyGraph';
import { SPECIALISATIONS } from '../src/data/skillTreesExtra';
import { ENEMY_TEMPLATES } from '../src/data/enemies';
import { GAME_ITEMS } from '../src/data/items';
import { epilogueSlides } from '../src/data/epilogue';
import { applyConsequence } from '../src/engine/consequences';
import { Battle } from '../src/engine/battle';
import {
  activePairs, changePerson, choosePath, choosePerk, companyOf, deepenBond, everyone, giveGift, isAway, moveToInn, moveToParty, nextBond, openPerks, personalEnding, recruit, renown, talk, walkAway
} from '../src/engine/company';
import { missionChance, sendMission } from '../src/engine/companyLife';
import { describePower, powerOf } from '../src/engine/powers';
import { passTime } from '../src/engine/realm';
import { newRealm } from '../src/engine/realmState';
import { Enemy, GameSaveData, StoryChoice, TeamOrder } from '../src/types/game';

let failures = 0, checks = 0;
const check = (ok: boolean, message: string) => { checks++; if (!ok) { failures++; console.error(`❌ ${message}`); } };
const fresh = (): GameSaveData => ({
  version: 3, timestamp: 0, language: 'th',
  player: { id: 'player', name: 'ทดสอบ', raceId: 'human', classId: 'fighter', level: 3, hp: 60, maxHp: 60, mp: 20, maxMp: 20, atk: 8, def: 3, ac: 15, xp: 0, nextXp: 100, abilities: { str: 14, dex: 14, con: 14, int: 14, wis: 14, cha: 14 }, guarding: false, isDowned: false, statusEffects: [], equipment: {}, formation: 'front', portrait: '', gold: 500 },
  party: [], waitingCompanions: [], inventory: [{ ...GAME_ITEMS.dwarven_stout_ale, quantity: 5 }, { ...GAME_ITEMS.antidote, quantity: 5 }], quests: {}, currentNodeId: 'village_hub', visitedNodes: [], consumedChoiceIds: [], storyFlags: {},
  reputation: { village: 20, guild: 10, outlaws: 0, cult: -40 }, guildRank: 'novice', unlockedLocations: [], unlockedCodexIds: [], campConversationIndex: 0, realm: newRealm()
} as unknown as GameSaveData);
const withTeam = (...ids: string[]) => ids.reduce((s, id) => recruit(s, id, 30), fresh());
const get = (s: GameSaveData, id: string) => everyone(s).find(c => c.id === id)!;

// ------------------------------------------------ 1. Meeting people
{
  let s = fresh(); s.storyFlags = { chapter1Cleared: true, chapter2Cleared: true };
  const heard = new Set<string>(), gone = new Set<string>();
  for (let i = 0; i < 160; i++) {
    s = passTime(s, 1, i / 160);
    Object.entries(companyOf(s).people).forEach(([id, p]) => (p.status === 'lead' ? heard : gone).add(id));
  }
  LEADS.forEach(l => { check(heard.has(l.id), `${l.id}: nobody ever hears about them`); check(gone.has(l.id), `${l.id}: waits for ever`); check(!!STORY_GRAPH[`meet_${l.id}`], `${l.id}: no meeting scene`); });
}
for (const id of COMPANION_IDS) {
  check(!!COMPANION_TEMPLATES[id], `${id}: unknown`);
  const beats = (c: StoryChoice) => [c.effects, c.after?.success?.effects, c.after?.failure?.effects];
  const ways = [...MEET_SCENES, ...Object.values(STORY_GRAPH)].filter((n, i, a) => a.indexOf(n) === i && !n.id.startsWith('again_')).flatMap(n => n.choices).filter(c => c.companionRecruitId === id || beats(c).some(f => f?.recruit?.id === id));
  check(ways.length >= (id === 'tomas' ? 1 : 2), `${id}: only ${ways.length} way(s) to join at first`);
  const again = AGAIN_SCENES.find(n => n.id === `again_${id}`);
  check(!!again && again.choices.filter(c => beats(c).some(f => f?.recruit?.id === id)).length >= 2, `${id}: no real second chance`);
}

// ------------------------------------------------ 2. Joining, resting, leaving, coming back
{
  let s = withTeam('aria', 'kael', 'mira', 'boran', 'grok');
  check(s.party.length === 4 && s.waitingCompanions.length === 1, 'the fifth companion should wait at the inn');
  check(s.party.every(c => c.level === s.player.level), 'new people should join at the hero\'s level');
  check(recruit(s, 'aria', 0) === s, 'nobody can join twice');
  s = moveToInn(s, 'aria'); s = moveToParty(s, 'grok');
  check(!s.party.some(c => c.id === 'aria') && s.party.some(c => c.id === 'grok'), 'swapping people does not work');
  s = deepenBond(changePerson(s, 'grok', c => ({ ...c, relationship: 5 })), 'grok');
  s = walkAway(s, 'grok');
  check(!get(s, 'grok') && companyOf(s).people.grok?.status === 'missed', 'somebody who left is still here');
  check(STORY_GRAPH.companion_muster.choices.some(c => c.id === 'c_find_grok' && c.requiredCondition!(s)), 'somebody who left cannot be looked for');
  s = recruit(s, 'grok', 20);
  check(get(s, 'grok')?.bond === 1 && get(s, 'grok').relationship >= 25, 'an old friend came back a stranger');
}

// ------------------------------------------------ 3. The whole friendship, for everyone
for (const id of COMPANION_IDS) {
  let s = withTeam(id);
  for (let step = 1; step <= 4; step++) {
    const next = nextBond(get(s, id))!;
    check(next.step === step, `${id}: step ${step} expected, got ${next.step}`);
    s = changePerson(s, id, c => ({ ...c, relationship: next.needs - 1 }));
    check(!nextBond(get(s, id))!.ready, `${id}: step ${step} opens too early`);
    s = changePerson(s, id, c => ({ ...c, relationship: next.needs }));
    if (next.kind === 'talk') {
      const t = TALKS[id][next.talk], before = powerOf(step === 2 ? s.player : get(s, id));
      check(t.replies.length >= 2 && new Set(t.replies.map(r => r.relation)).size + new Set(t.replies.map(r => r.answer[0])).size > 2, `${id}: talk ${next.talk} has no real choice`);
      s = talk(s, id, 0);
      check(get(s, id).bond === step, `${id}: talk ${next.talk} did not bring them closer`);
      if (step <= 2) check(JSON.stringify(before) !== JSON.stringify(powerOf(step === 2 ? s.player : get(s, id))), `${id}: step ${step} changes nothing`);
      check(talk(s, id, 0) === s, `${id}: can talk twice in one day`);
      s = passTime(s, 4, 0.5);
      if (!get(s, id)) s = recruit(s, id, 30);
    } else {
      check(questReady(id)(s), `${id}: their own story does not open`);
      const [open, end] = [`pq_${id}`, `pq_${id}_end`].map(n => STORY_GRAPH[n]);
      check(open.choices.every(c => (c.rollRequest?.onSuccessNodeId || c.nextNodeId) === end.id), `${id}: a way through their story leads elsewhere`);
      check(end.choices.length === 2, `${id}: their story needs two endings`);
      const [a, b] = end.choices.map(c => applyConsequence(s, c.effects!, 'th').state);
      check(!!personalEnding(get(a, id)) && personalEnding(get(a, id)) !== personalEnding(get(b, id)), `${id}: both endings are the same`);
      check(JSON.stringify(powerOf(get(a, id))) !== JSON.stringify(powerOf(get(b, id))), `${id}: both endings give the same power`);
      const tale = (x: GameSaveData) => epilogueSlides(x, 'dawn', 'th').map(e => e.text).join();
      check(tale(a) !== tale(b), `${id}: the epilogue does not remember how it ended`);
      s = a;
    }
  }
  check(nextBond(get(s, id)) === null, `${id}: friendship never ends`);
  LOVED_GIFTS[id].forEach(g => check(!!GAME_ITEMS[g], `${id}: loves an unknown item ${g}`));
}
{
  const s = withTeam('boran'), loved = giveGift(s, 'boran', 'dwarven_stout_ale'), other = giveGift(s, 'boran', 'antidote');
  check(loved.gained > other.gained && other.gained > 0, 'favourite gifts should mean more');
  check(giveGift(loved.state, 'boran', 'antidote').gained === 0, 'one gift a day');
  const path = SPECIALISATIONS.find(p => p.classId === 'cleric')!, led = choosePath(s, 'boran', path.id);
  check(get(led, 'boran').specialisationId === path.id && JSON.stringify(powerOf(get(led, 'boran'))) !== JSON.stringify(powerOf(get(s, 'boran'))), 'a companion\'s path does nothing');
}

// ------------------------------------------------ 4. Pairs, peace, perks and errands
for (const p of PAIRS) {
  let s = withTeam(...p.who);
  if (p.pact) {
    check(activePairs(s.party).every(x => x.id !== p.id), `${p.id}: works before they made peace`);
    const row = COMPANY_EVENTS.find(e => e.options.some(o => o.after?.success?.effects?.pact === p.id));
    check(!!row, `${p.id}: no quarrel leads to it`);
    s = applyConsequence(s, { pact: p.id }, 'th').state;
  }
  check(p.who.every(id => get(s, id).traits?.includes(p.id)), `${p.id}: pair has no effect`);
  check(!get(moveToInn(s, p.who[0]), p.who[1]).traits?.includes(p.id), `${p.id}: still works alone`);
}
Object.entries(TRAITS).forEach(([id, t]) => (['en', 'th'] as const).forEach(l => check(describePower(t.power, l).length > 0, `${id}: a trait nobody can read`)));
{
  let s = withTeam('aria', 'kael', 'mira', 'boran', 'grok', 'roland');
  check(openPerks(s) === 1 && renown(s) === 6, `renown ${renown(s)} and ${openPerks(s)} perks for six members`);
  const hp = s.player.maxHp; s = choosePerk(s, 'perk_hearty');
  check(s.player.maxHp > hp && everyone(s).every(c => c.traits?.includes('perk_hearty')) && openPerks(s) === 0, 'a custom must help everyone, once');
  check(get(recruit(s, 'lyra', 0), 'lyra').traits!.includes('perk_hearty'), 'newcomers miss the company customs');
  check(PERKS.length >= 8, 'too few customs');
  for (const j of JOBS) {
    let out = sendMission(s, 'job', j.id, ['grok', 'roland']);
    check(isAway(out, 'grok') && moveToParty(out, 'grok') === out, `${j.id}: people can be in two places`);
    out.realm!.active = [{ id: 'wolves', step: 0, since: 1, due: 50 }];
    const before = JSON.stringify([out.player.gold, out.inventory, out.realm!.active[0].due, get(out, 'grok').xp, get(out, 'grok').level]);
    out = passTime(out, 4 * j.days + 1, 0.3);
    check(!isAway(out, 'grok') && before !== JSON.stringify([out.player.gold, out.inventory, out.realm!.active.find(a => a.id === 'wolves')?.due, get(out, 'grok').xp, get(out, 'grok').level]), `${j.id}: errand gives nothing`);
  }
  let won = 0, lost = 0;
  for (let i = 0; i < 120; i++) {
    const at: GameSaveData = { ...s, realm: { ...newRealm(), active: [{ id: 'wolves', step: 0, since: 1, due: 60 }] } };
    const out = passTime(sendMission(at, 'event', 'wolves', ['grok', 'roland']), 9, i / 120);
    if (out.realm!.outcomes.wolves === 'won') won++; else lost++;
  }
  check(won > 20 && lost > 10, `errands to events: ${won} won, ${lost} lost`);
  const at: GameSaveData = { ...s, realm: { ...newRealm(), active: [{ id: 'wolves', step: 0, since: 1, due: 60 }] } };
  check(missionChance(at, 'wolves', ['grok', 'roland']) > missionChance(at, 'wolves', ['grok']), 'two people should have a better chance than one');
}
{ // Somebody who is treated badly packs, and goes if nobody says anything
  let s = changePerson(withTeam('lyra'), 'lyra', c => ({ ...c, relationship: -10 })), packed = false;
  for (let i = 0; i < 120 && get(s, 'lyra'); i++) { s = passTime(s, 1, i / 120); packed = packed || s.realm!.active.some(a => a.id === 'leave_lyra'); }
  check(packed && !get(s, 'lyra'), 'an unhappy companion stays for ever');
}

// ------------------------------------------------ 5. In battle
const wolf = (id: string, hp = 400): Enemy => ({ ...JSON.parse(JSON.stringify(ENEMY_TEMPLATES.shadow_wolf)), id, hp, maxHp: hp, statusEffects: [] });
const quiet = console.warn; console.warn = () => {};
for (const id of COMPANION_IDS) {
  const s = withTeam(id), b0 = new Battle(s.player, s.party, [], [wolf('a'), wolf('b')]);
  check(b0.signatureOf(id) === null, `${id}: signature move before any friendship`);
  let worked = 0;
  for (let i = 0; i < 100; i++) {
    const t = changePerson(s, id, c => ({ ...c, bond: 1 })), b = new Battle({ ...t.player, hp: 20 }, t.party.map(c => ({ ...c, hp: 10 })), [], [wolf('a'), wolf('b')]);
    const before = JSON.stringify([b.enemies.map(e => e.hp), b.player.hp, b.player.statusEffects.length]), mp = b.party[0].mp;
    const res = b.signature(id, 'a');
    check(!!res && res.logEntries.length > 1 && b.party[0].mp === mp, `${id}: signature move failed or cost MP`);
    if (before !== JSON.stringify([b.enemies.map(e => e.hp), b.player.hp, b.player.statusEffects.length])) worked++;
    check(b.signature(id, 'a') === null, `${id}: signature move twice in a battle`);
  }
  check(worked >= 50, `${id}: signature move did something only ${worked} of 100 times`);
}
{
  const s = changePerson(changePerson(withTeam('aria', 'grok'), 'aria', c => ({ ...c, bond: 1 })), 'grok', c => ({ ...c, bond: 4 }));
  const b = new Battle(s.player, s.party, [], [wolf('a')]);
  b.signature('aria', 'a');
  check(b.signatureOf('grok')!.blocked === 'round', 'two signature moves in one round');
  check(b.signatureOf('grok')!.skill.baseDamageMultiplier! > SIGNATURES.grok.baseDamageMultiplier!, 'family should hit harder than friends');
}
/** Plays companion turns only, so the order is the one thing that differs. */
const drill = (order: TeamOrder, ids: string[], turns = 60) => {
  const out = { a: 0, b: 0, mp: 0, guards: 0 };
  for (let run = 0; run < 40; run++) {
    const s = withTeam(...ids), b = new Battle({ ...s.player, hp: 30 }, s.party, [], [wolf('a', 9000), wolf('b', 8999)]);
    b.teamOrder = order; b.focusId = 'a';
    for (let i = 0; i < turns / 10; i++) { const { entry } = b.next(); if (entry.isCompanion) b.autoTurn(); if (b.player.statusEffects.some(e => e.type === 'guard')) out.guards++; }
    out.a += 9000 - b.enemies[0].hp; out.b += 8999 - b.enemies[1].hp; out.mp += b.party.reduce((n, c) => n + c.maxMp - c.mp, 0);
  }
  return out;
};
check(drill('focus', ['grok', 'mira', 'kael']).b === 0, '"Focus" hits somebody else');
check(drill('save', ['kael', 'boran', 'lyra']).mp === 0, '"Save MP" spends MP');
check(drill('protect', ['grok', 'mira']).guards > drill('free', ['grok', 'mira']).guards, '"Cover" covers nobody');
{ const free = drill('free', ['aria', 'boran', 'grok'], 200), out = drill('allout', ['aria', 'boran', 'grok'], 200); check(out.a + out.b > (free.a + free.b) * 1.1, `"All out" ${out.a + out.b} is no better than usual ${free.a + free.b}`); }
console.warn = quiet;

// ------------------------------------------------ 6. Old saves and texts
check(companyOf({ ...fresh(), company: undefined }).missions.length === 0, 'an old save has no company');
[...MEET_SCENES, ...AGAIN_SCENES, ...QUEST_SCENES].forEach(n => check(STORY_GRAPH[n.id]?.narrationTh.length > 40 && n.choices.length >= 2, `${n.id}: empty scene`));
void (0 as unknown as CompanionId);

console.log(failures ? `${failures} of ${checks} checks failed` : `✅ ${checks} checks: the company works`);
process.exit(failures ? 1 : 0);
