/** The story has to hold together: goals follow each other, facts agree, and saves from the older story still open. */

import { readFileSync } from 'fs';
import { STORY_GRAPH } from '../src/data/storyGraph';
import { storyJournal } from '../src/data/storyJournal';
import { hasShard } from '../src/data/storyKit';
import { applyConsequence } from '../src/engine/consequences';
import { GameSaveData } from '../src/types/game';

let failures = 0;
const check = (ok: boolean, message: string) => { if (!ok) { failures++; console.error(`❌ ${message}`); } };
const save = (flags: Record<string, unknown> = {}, visited: string[] = []) => ({
  player: { gold: 100, hp: 20, maxHp: 20, mp: 10, maxMp: 10, xp: 0 }, party: [], waitingCompanions: [], inventory: [], quests: {}, consumedChoiceIds: [],
  storyFlags: flags, visitedNodes: visited, reputation: { village: 0, guild: 0, outlaws: 0 }, guildRank: 'novice', unlockedLocations: []
}) as unknown as GameSaveData;
const open = (node: string, s: GameSaveData) => STORY_GRAPH[node].choices.filter(c => (!c.requiredCondition || c.requiredCondition(s)) && !c.lockedReason?.(s));
const story = (s: GameSaveData) => open('village_hub', s).filter(c => c.group === 'story');

// ------------------------------------------------ 1. The square always offers the next step of the story, and only that
const steps: [string, GameSaveData, string][] = [
  ['before the forest', save({}, ['elder_quest_accepted', 'ch1_empty_houses']), 'forest_entrance'],
  ['after chapter 1', save({ chapter1Cleared: true }), 'ch2_citadel_expedition_start'],
  ['after chapter 2', save({ chapter1Cleared: true, chapter2Cleared: true }), 'ch3_opening'],
  ['after the night walk', save({ chapter1Cleared: true, chapter2Cleared: true }, ['ch3_opening']), 'toxic_cavern_entrance'],
  ['after chapter 3', save({ chapter1Cleared: true, chapter2Cleared: true, chapter3Cleared: true }, ['ch3_opening']), 'ch4_sky_breaks'],
  ['in the finale', save({ chapter1Cleared: true, chapter2Cleared: true, chapter3Cleared: true }, ['ch3_opening', 'ch4_sky_breaks']), 'ch4_crossroads']
];
const goals = new Set<string>();
for (const [when, s, next] of steps) {
  check(story(s).length === 1 && story(s)[0].nextNodeId === next, `${when}: the square offers ${story(s).map(c => c.nextNodeId).join(', ') || 'nothing'} instead of ${next}`);
  goals.add(storyJournal(s, 'th').goal);
}
check(goals.size === steps.length, 'two steps of the story show the same goal');
check(story(save({ chapter1Cleared: true, chapter2Cleared: true, chapter3Cleared: true, storyEnded: true }, ['ch4_sky_breaks'])).length === 0, 'the story is offered again after the ending');
check(STORY_GRAPH.village_hub.choices.every(c => !!c.group), 'a choice in the square has no heading');

// ------------------------------------------------ 2. Every road into chapter 3 says who Mal'Zul is and why to look for him
for (const [name, flags] of Object.entries({ letter: { lichLetter: true }, none: {}, pact: { pactMalakor: true }, freed: { malakorFree: true } })) {
  const told = (STORY_GRAPH.ch3_opening.echoes || []).filter(e => e.when(save(flags)) && /มัลซูล/.test(e.th) && /Mal'Zul/.test(e.en)).length;
  check(told === 1, `chapter 3 (${name}): the reason to look for Mal'Zul is given ${told} times`);
}

// ------------------------------------------------ 3. The shard: who has it, and how it comes back
let s = applyConsequence(save(), STORY_GRAPH.boss_victory_scene.choices.find(c => c.id === 'c_sell_shard')!.effects!, 'th').state;
check(!hasShard(s), 'a sold shard is still counted');
const crown = open('ch2_study', s).find(c => c.id === 'c_study_crown');
check(!!crown, 'the sold shard is not in the crown');
if (crown) { s = applyConsequence(s, crown.effects!, 'th').state; check(hasShard(s) && s.inventory.some(i => i.id === 'aether_crystal_shard'), 'the shard did not come back from the crown'); }
check(!open('ch2_study', save()).some(c => c.id === 'c_study_crown'), 'a shard that was never sold can be found in the crown');

// ------------------------------------------------ 4. Facts that used to disagree (see STORY_BIBLE.md)
const files = ['storyGraph', 'storyDecisions', 'storyFinale', 'storyChapters', 'stages', 'epilogue', 'codex', 'worldLocations'].map(f => readFileSync(`src/data/${f}.ts`, 'utf8')).join('\n');
const wrong: [RegExp, string][] = [
  [/เก้าร้อยปี|[Nn]ine hundred years/, 'Astralis fell four hundred years ago, not nine hundred'],
  [/ฟาร์มของ|เควสต์มหากาพย์|\[Major Quest\]/, 'a choice talks like a menu'],
  [/มุ่งหน้าขึ้นเหนือสู่ป่า|north (in)?to Aetherwood/, 'the forest is in the east'],
  [/infinite_dungeon|inf_floor/, 'the endless dungeon is gone'],
  [/อัครสาวกลัทธิ มาลาคอร์/, 'Malakor is in the citadel, not on the map']
];
wrong.forEach(([pattern, why]) => check(!pattern.test(files), why));

// ------------------------------------------------ 5. Scenes that no longer exist send older saves back to the square
const saves = readFileSync('src/engine/saveSystem.ts', 'utf8');
check(/village_hub/.test(saves) && !STORY_GRAPH.infinite_dungeon_entry && !STORY_GRAPH.broken_seal_arcane_success, 'removed scenes are still reachable or have no fallback');

if (failures) { console.error(`${failures} problems`); process.exit(1); }
console.log('✅ test_story_sense passed');
