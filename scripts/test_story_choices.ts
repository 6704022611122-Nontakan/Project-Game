/** Every choice must matter: no two options of a scene may lead to the same result, and every ending must be reachable. */

import { readFileSync } from 'fs';
import { STORY_GRAPH } from '../src/data/storyGraph';
import { STAGE_REGISTRY } from '../src/data/stages';
import { GAME_ITEMS } from '../src/data/items';
import { ENEMY_TEMPLATES } from '../src/data/enemies';
import { COMPANION_TEMPLATES } from '../src/data/companions';
import { ENDINGS, epilogueSlides } from '../src/data/epilogue';
import { applyConsequence } from '../src/engine/consequences';
import { changePerson, deepenBond, recruit } from '../src/engine/company';
import { passTime } from '../src/engine/realm';
import { GameSaveData, RaceId, StoryBeat, StoryChoice } from '../src/types/game';
import { RACES } from '../src/data/races';
import { BACKGROUNDS } from '../src/data/backgrounds';
import { TEMPERS } from '../src/data/origins';
import { originNodeId } from '../src/data/storyOrigins';
import { EndingId } from '../src/data/storyFinale';

let failures = 0;
const check = (ok: boolean, message: string) => { if (!ok) { failures++; console.error(`❌ ${message}`); } };

// ------------------------------------------------ 1. No two choices of a scene do the same thing
const beatKey = (b?: StoryBeat) => JSON.stringify(b?.effects || {});
const resultKey = (c: StoryChoice) => [
  c.type, c.nextNodeId, c.stageId, c.companionRecruitId, c.combatEnemyId, c.combatEnemyIds, c.opening, String(c.enemyHpPct ?? ''), beatKey(c),
  c.rollRequest && [c.rollRequest.onSuccessNodeId, c.rollRequest.onFailureNodeId, c.rollRequest.onStrongSuccessNodeId], beatKey(c.after?.success), beatKey(c.after?.failure)
].map(v => JSON.stringify(v ?? null)).join('|');

let pairs = 0;
for (const node of Object.values(STORY_GRAPH)) {
  const byResult = new Map<string, string>();
  for (const c of node.choices) {
    const key = resultKey(c);
    check(!byResult.has(key), `${node.id}: "${c.id}" gives the same result as "${byResult.get(key)}"`);
    byResult.set(key, c.id);
    pairs++;
  }
}
for (const stage of Object.values(STAGE_REGISTRY)) {
  const byResult = new Map<string, string>();
  for (const c of stage.availableChoices) {
    const { narrativeEn: a, narrativeTh: b, ...ok } = c.successOutcome;
    const key = JSON.stringify([ok, c.failureOutcome && { ...c.failureOutcome, narrativeEn: 0, narrativeTh: 0 }, c.diceCheck?.abilityKey]);
    check(!byResult.has(key), `stage ${stage.id}: "${c.id}" gives the same result as "${byResult.get(key)}"`);
    byResult.set(key, c.id);
    pairs++;
  }
}

// ------------------------------------------------ 2. Data is whole, in both languages
const flagsSet = new Set<string>();
const checkBeat = (where: string, b?: StoryBeat) => {
  if (!b) return;
  check(!!b.outcomeEn === !!b.outcomeTh, `${where}: result text exists in only one language`);
  const fx = b.effects || {};
  [...Object.keys(fx.items || {}), ...(fx.removeItems || [])].forEach(id => check(!!GAME_ITEMS[id], `${where}: unknown item ${id}`));
  Object.keys(fx.relation || {}).forEach(id => check(id === 'all' || !!COMPANION_TEMPLATES[id], `${where}: unknown companion ${id}`));
  Object.keys(fx.flags || {}).forEach(f => flagsSet.add(f));
};
for (const node of Object.values(STORY_GRAPH)) {
  check(!!node.narrationEn && !!node.narrationTh, `${node.id}: missing narration`);
  check(node.choices.length > 0, `${node.id}: no choices`);
  for (const c of node.choices) {
    const where = `${node.id}/${c.id}`;
    check(!!c.textEn && !!c.textTh, `${where}: missing text`);
    checkBeat(where, c); checkBeat(where, c.after?.success); checkBeat(where, c.after?.failure);
    [c.nextNodeId, c.rollRequest?.onSuccessNodeId, c.rollRequest?.onFailureNodeId, c.rollRequest?.onStrongSuccessNodeId]
      .forEach(id => check(!id || !!STORY_GRAPH[id] || !!STAGE_REGISTRY[id], `${where}: leads to missing scene ${id}`));
    (c.combatEnemyIds || []).forEach(id => check(!!ENEMY_TEMPLATES[id], `${where}: unknown enemy ${id}`));
  }
}

// ------------------------------------------------ 3. Random heroes play from the gate to an ending
const template = (): GameSaveData => ({
  version: 1, timestamp: 0, language: 'th',
  player: {
    id: 'player', name: 'ทดสอบ', raceId: 'human', classId: 'fighter', level: 1, hp: 30, maxHp: 30, mp: 20, maxMp: 20, atk: 6, def: 3, ac: 15, xp: 0, nextXp: 100,
    abilities: { str: 14, dex: 14, con: 14, int: 14, wis: 14, cha: 14 }, guarding: false, isDowned: false, statusEffects: [], equipment: {}, formation: 'front', portrait: '🧑', gold: 80
  },
  party: [], waitingCompanions: [], inventory: [], quests: {}, currentNodeId: 'intro_arrival', visitedNodes: ['intro_arrival'], consumedChoiceIds: [],
  storyFlags: {}, reputation: { village: 20, guild: 10, outlaws: 0, cult: -40 }, guildRank: 'novice', unlockedLocations: [], unlockedCodexIds: [], campConversationIndex: 0
} as unknown as GameSaveData);

const FOLK = Object.keys(RACES) as RaceId[], pickOne = <T>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];
for (const race of FOLK) for (const t of TEMPERS) check(!!STORY_GRAPH[originNodeId(race, t.id)], `${race}/${t.id}: no place to start`);
check(new Set(FOLK.flatMap(r => TEMPERS.map(t => originNodeId(r, t.id)))).size === FOLK.length * 2, 'two peoples share a starting place');
const PAST_LIVES = Object.values(BACKGROUNDS).map(b => b.id);
const visited = new Set<string>(), endings = new Map<string, number>(), taken = new Set<string>();
const RUNS = 9000;
for (let run = 0; run < RUNS; run++) {
  let s = template();
  s.player.raceId = pickOne(FOLK); s.player.temperId = pickOne(TEMPERS).id; s.player.backgroundId = PAST_LIVES[run % PAST_LIVES.length];
  let node = STORY_GRAPH[originNodeId(s.player.raceId, s.player.temperId)], steps = 0;
  for (; steps < 270; steps++) {
    visited.add(node.id);
    if (node.id.startsWith('ending_')) break;
    let open = node.choices.filter(c =>
      (!c.requiredCondition || c.requiredCondition(s)) && !c.lockedReason?.(s) && !s.consumedChoiceIds.includes(c.id) &&
      (c.nextNodeId || c.rollRequest || c.type === 'companion_recruit'));
      // People first, for a walker with time
    if (node.id === 'companion_muster' && open.length > 1 && Math.random() < 0.8) open = open.filter(c => c.id !== 'c_muster_leave');
    // The abyss and the shops loop back to the hub; a walker who wants to finish mostly heads for the story.
    if (node.id === 'village_hub' && Math.random() < 0.6) {
      const main = open.filter(c => /forest_gate|chapter_2|toxic|chapter_4/.test(c.id));
      if (main.length) open = [main.find(c => /chapter_4/.test(c.id)) || main.find(c => /toxic/.test(c.id)) || main[main.length - 1]];
    }
    // The old life calls once or twice in a whole game; most people would answer
    const calling = node.id === 'village_hub' ? open.filter(c => /^c_past_/.test(c.id)) : [];
    if (calling.length && Math.random() < 0.7) open = calling;
    if (open.length === 0) { check(false, `${node.id}: dead end with flags ${Object.keys(s.storyFlags).join(',')}`); break; }
    const c = open[Math.floor(Math.random() * open.length)];
    taken.add(c.id);
    const won = Math.random() < 0.6;
    for (const b of [c, won ? c.after?.success : c.after?.failure]) if (b?.effects) s = applyConsequence(s, b.effects, 'th').state;
    if (c.once || c.type === 'companion_recruit') s.consumedChoiceIds = [...s.consumedChoiceIds, c.id];
    if (c.companionRecruitId) s = recruit(s, c.companionRecruitId, 25);
    // Days go by, and people grow closer or have had enough
    if (steps % 3 === 0) s = passTime(s, 2, Math.random());
    const friend = s.party[Math.floor(Math.random() * s.party.length)];
    if (friend && (friend.bond || 0) < 2) s = deepenBond(changePerson(s, friend.id, p => ({ ...p, relationship: Math.max(55, p.relationship) })), friend.id);
    if (friend && Math.random() < 0.02) s = applyConsequence(s, { leaves: friend.id }, 'th').state;
    const nextId = c.rollRequest ? (won ? (Math.random() < 0.3 && c.rollRequest.onStrongSuccessNodeId) || c.rollRequest.onSuccessNodeId : c.rollRequest.onFailureNodeId) : c.nextNodeId;
    if (!nextId || !STORY_GRAPH[nextId]) continue;
    check(s.player.hp >= 1 && s.player.gold >= 0, `${c.id}: HP or gold below zero`);
    node = STORY_GRAPH[nextId];
    s = { ...s, currentNodeId: node.id, visitedNodes: [...new Set([...s.visitedNodes, node.id])] };
    if (node.onEnter) { const d = node.onEnter(s); s = { ...s, ...d, storyFlags: { ...s.storyFlags, ...(d.storyFlags || {}) } }; }
  }
  if (node.id.startsWith('ending_')) {
    const id = node.id.slice(7) as EndingId;
    endings.set(id, (endings.get(id) || 0) + 1);
    for (const lang of ['th', 'en'] as const) {
      const slides = epilogueSlides(s, id, lang);
      check(slides.length > 0 && slides.every(x => x.text && x.title), `ending ${id}: broken epilogue`);
    }
  }
}
Object.keys(ENDINGS).forEach(id => check((endings.get(id) || 0) > 0, `ending ${id} was never reached`));
const allScenes = Object.keys(STORY_GRAPH).filter(id => !/^ch4_crossroads/.test(id));
// The bell tower is only for players who travel away in the middle of the finale; torches, roast boar, holy water and herbs are bought.
const unseen = allScenes.filter(id => !visited.has(id));
check(unseen.length === 0, `scenes no walker reached: ${unseen.join(', ')}`);
const neverOpen = Object.values(STORY_GRAPH).filter(n => visited.has(n.id)).flatMap(n => n.choices).filter(c => (c.nextNodeId || c.rollRequest) && !taken.has(c.id) && !/c_back_to_chapter_4|c_troll_feast|c_boran_holy|c_again_lyra_herb|c_again_kael_dust/.test(c.id)).map(c => c.id);
check(neverOpen.length === 0, `choices that never opened: ${neverOpen.join(', ')}`);

// ------------------------------------------------ 4. A decision must be used somewhere later
const source = ['storyDecisions', 'companyStories', 'storyFinale', 'storyKit', 'epilogue', 'storyGraph', 'storyChapters', 'storyOrigins', 'storyBackgrounds', 'storyPasts1', 'storyPasts2', 'storyPasts3'].map(f => readFileSync(`src/data/${f}.ts`, 'utf8')).join('\n');
const unread = [...flagsSet].filter(f => !/^(defeatedBoss|astralHeartAcquired)$/.test(f) && !new RegExp(`(flag\\(|f\\(|f\\(s, |storyFlags\\.|\\[)'?${f}\\b`).test(source) && !new RegExp(`'${f}'`).test(source));
check(unread.length === 0, `flags promised as "remembered" but never read: ${unread.join(', ')}`);

console.log(`${pairs} choices compared, ${visited.size} scenes walked, endings: ${[...endings].map(([k, v]) => `${k} ${Math.round(v / RUNS * 100)}%`).join(', ')}`);
if (failures) { console.error(`${failures} problems`); process.exit(1); }
console.log('✅ test_story_choices passed');
