/** What is worn must be seen: every piece has its own look, can be found somewhere, and can change hands in the middle of a fight. */

import { readFileSync } from 'fs';
import { dressed } from '../src/art/dress';
import { ARMOR_LOOKS, HERO_H, HERO_W, paintHero } from '../src/art/figures';
import { hasArt } from '../src/art/itemArt';
import { HEIRLOOM_LOOKS } from '../src/art/heirloomLooks';
import { Sculpt } from '../src/art/sculpt';
import { SHIELD_LOOKS, WEAPON_LOOKS } from '../src/art/weapons';
import { BOOT_LOOKS, CHARM_LOOKS, HAT_LOOKS, RING_LOOKS } from '../src/art/worn';
import { BACKGROUNDS } from '../src/data/backgrounds';
import { COMPANION_TEMPLATES } from '../src/data/companions';
import { GAME_ITEMS } from '../src/data/items';
import { ARMORY_ITEMS } from '../src/data/itemsArmory';
import { DROPS } from '../src/data/monsterLoot';
import { SHOPS } from '../src/data/shops';
import { PASTS, pastFate, pastLoose, pastNode } from '../src/data/storyBackgrounds';
import { STORY_GRAPH } from '../src/data/storyGraph';
import { applyConsequence } from '../src/engine/consequences';
import { changeGear, gearSlot } from '../src/engine/rules';
import { BackgroundId, GameSaveData, Item, PixelCharacterConfig, PlayerStats } from '../src/types/game';

let failures = 0;
const check = (ok: boolean, message: string) => { if (!ok) { failures++; console.error(`❌ ${message}`); } };

const look: PixelCharacterConfig = { presetId: 'knight', hairStyle: 'short', hairColor: '#b45309', skinTone: '#e8b088', headwear: 'none', outfit: 'leather_doublet', heldItem: 'sword_shield' };
const hero = (): PlayerStats => ({
  id: 'player', name: 'Test', raceId: 'human', classId: 'fighter', level: 5, hp: 40, maxHp: 40, mp: 10, maxMp: 10, atk: 6, def: 3, ac: 14, xp: 0, nextXp: 100, abilities: { str: 14, dex: 14, con: 14, int: 14, wis: 14, cha: 14 },
  guarding: false, isDowned: false, statusEffects: [], equipment: {}, formation: 'front', portrait: '🧑', gold: 80, pixelConfig: look
}) as unknown as PlayerStats;
const picture = (h: PlayerStats): string => { const s = new Sculpt(HERO_W, HERO_H); paintHero(s, dressed(h)!, { bob: 0, act: 0 }); return JSON.stringify(s, (_, v) => (ArrayBuffer.isView(v) ? Array.from(v as unknown as number[]) : v)); };

// ------------------------------------------------ 1. Every piece changes the picture, and no two of a kind look the same
const LOOKS: Record<string, object[]> = { weapon: [WEAPON_LOOKS, HEIRLOOM_LOOKS], shield: [SHIELD_LOOKS], armor: [ARMOR_LOOKS], helmet: [HAT_LOOKS], boots: [BOOT_LOOKS], accessory: [CHARM_LOOKS], ring: [RING_LOOKS] };
const bare = picture(hero()), shown = new Map<string, string>();
let worn = 0;
for (const item of Object.values(GAME_ITEMS)) {
  const slot = gearSlot(item);
  if (!slot) continue;
  worn++;
  check(LOOKS[item.type]?.some(t => item.id in t), `${item.id}: nothing to draw it with`);
  check(hasArt(item.id), `${item.id}: no picture in the bag`);
  // The starting armour of a class is the outfit chosen in the creator
  if (item.id === 'steel_mail') continue;
  const p = picture(changeGear(hero(), slot, item).hero), key = `${item.type}:${p}`;
  check(p !== bare, `${item.id}: wearing it changes nothing on screen`);
  check(!shown.has(key), `${item.id}: looks exactly like ${shown.get(key)}`);
  shown.set(key, item.id);
}
const forged = (n: number, id = 'iron_sword'): Item => ({ ...GAME_ITEMS[id], id, forgeLevel: n });
const plain = picture(changeGear(hero(), 'weapon', forged(0)).hero);
check(picture(changeGear(hero(), 'weapon', forged(3)).hero) !== plain, 'a forged weapon looks like a plain one');
check(picture(changeGear(hero(), 'weapon', forged(0, 'iron_sword')).hero) === plain, 'the same gear gives two pictures');
check(dressed(changeGear(hero(), 'weapon', { ...GAME_ITEMS.iron_sword, id: 'iron_sword+fiery' }).hero)!.weaponGlow !== undefined, 'an enchanted blade does not glow');
check(Object.entries(COMPANION_TEMPLATES).every(([id, c]) => id === c.id && dressed(c)?.armorId === undefined), 'a companion does not start in their own clothes');

// ------------------------------------------------ 2. Everything new can be found
const sources = JSON.stringify([SHOPS, DROPS, PASTS]);
ARMORY_ITEMS.forEach(i => {
  check(sources.includes(`"${i.id}"`), `${i.id}: cannot be found anywhere`);
  check(!!i.nameFallbackTh && !!i.descFallbackTh && !!i.descFallbackEn, `${i.id}: missing words`);
});
for (const id of [...sources.matchAll(/"items":\{([^}]*)\}/g)].flatMap(m => [...m[1].matchAll(/"([a-z_]+)":/g)].map(x => x[1]))) check(!!GAME_ITEMS[id], `a quest gives ${id}, which does not exist`);

// ------------------------------------------------ 3. Changing weapons back and forth leaves the numbers as they were
let h = changeGear(hero(), 'weapon', GAME_ITEMS.iron_sword).hero;
h = changeGear(h, 'shield', GAME_ITEMS.oak_round).hero;
const before = [h.atk, h.def, h.ac, h.maxHp, h.maxMp].join();
const two = changeGear(h, 'weapon', GAME_ITEMS.tide_trident);
check(two.alsoRemoved?.id === 'oak_round' && two.removed?.id === 'iron_sword', 'a two-handed weapon does not put the shield away');
check(dressed(two.hero)!.weaponId === 'tide_trident' && dressed(two.hero)!.shieldId === 'none', 'the hand still shows the old gear');
let back = changeGear(two.hero, 'weapon', GAME_ITEMS.iron_sword).hero;
back = changeGear(back, 'shield', GAME_ITEMS.oak_round).hero;
check([back.atk, back.def, back.ac, back.maxHp, back.maxMp].join() === before, 'changing weapons back and forth changes the hero');
check(dressed(changeGear(back, 'weapon').hero)!.weaponId === 'none', 'an empty hand still holds a weapon');
check(/swapped \|\|/.test(readFileSync('src/hooks/useCombat.ts', 'utf8')), 'weapons can be changed without end in one turn');

// ------------------------------------------------ 4. Every background has its own story, in two parts, and the second remembers the first
const marks = new Set<string>();
const hub = (s: GameSaveData) => STORY_GRAPH.village_hub.choices.filter(c => /^c_past_/.test(c.id) && (!c.requiredCondition || c.requiredCondition(s)));
for (const id of Object.keys(BACKGROUNDS) as BackgroundId[]) {
  const p = PASTS[id];
  check(!!p, `${id}: no story`);
  if (!p) continue;
  check(!marks.has(p.mark), `${id}: shares a flag`); marks.add(p.mark);
  const save = (flags: Record<string, boolean>, visited: string[]): GameSaveData => ({ player: { ...hero(), backgroundId: id }, party: [], waitingCompanions: [], inventory: [], quests: {}, consumedChoiceIds: [], storyFlags: flags, visitedNodes: visited, reputation: {}, unlockedLocations: [], guildRank: 'novice' }) as unknown as GameSaveData;
  check(hub(save({}, [])).length === 0, `${id}: opens before chapter 1 is over`);
  const one = save({ chapter1Cleared: true }, []);
  check(hub(one).length === 1 && hub(one)[0].nextNodeId === pastNode(id, 1), `${id}: the first part does not open`);
  check(!!pastLoose(one), `${id}: not in the journal`);
  check(hub(save({ chapter1Cleared: true }, [pastNode(id, 1)])).length === 0, `${id}: the second part does not wait`);
  const s2 = applyConsequence(save({ chapter1Cleared: true, chapter2Cleared: true }, [pastNode(id, 1)]), STORY_GRAPH[pastNode(id, 1)].choices[0].effects!, 'th').state;
  check(hub(s2).length === 1 && hub(s2)[0].nextNodeId === pastNode(id, 2), `${id}: the second part does not open`);
  check(!!STORY_GRAPH[pastNode(id, 2)].retold!.find(r => r.when(s2)), `${id}: the second part has forgotten the first`);
  check(hub(save({ chapter1Cleared: true, chapter2Cleared: true }, [pastNode(id, 1), pastNode(id, 2)])).length === 0, `${id}: the story starts again`);
  check(!!pastFate(save({}, [pastNode(id, 2)])), `${id}: nothing in the epilogue`);
}
const thai = [PASTS].flatMap(p => JSON.stringify(p));
check(!/undefined|null/.test(thai.join('')), 'a story has a hole in it');

console.log(`${worn} pieces of gear drawn, ${ARMORY_ITEMS.length} new, ${marks.size} backgrounds`);
if (failures) { console.error(`${failures} problems`); process.exit(1); }
console.log('✅ test_worn_gear passed');
