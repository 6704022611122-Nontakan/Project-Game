/** Checks for the D&D rules pass: story links, character maths, gear, combat and saves. */
import assert from 'node:assert/strict';
import { STORY_GRAPH } from '../src/data/storyGraph';
import { STAGE_REGISTRY } from '../src/data/stages';
import { ENEMY_TEMPLATES } from '../src/data/enemies';
import { COMPANION_TEMPLATES } from '../src/data/companions';
import { GAME_ITEMS } from '../src/data/items';
import { BACKGROUNDS } from '../src/data/backgrounds';
import { CLASSES } from '../src/data/classes';
import { CLASS_SKILL_TREES, getPlayerActiveSkills, knownSkillIds } from '../src/data/skillTrees';
import { Battle } from '../src/engine/battle';
import { CombatEngine } from '../src/engine/combatEngine';
import { SaveSystem } from '../src/engine/saveSystem';
import {
  CLASS_RULES, POINT_BUY_BUDGET, addToBag, changeGear, effectiveAC, gainXp, pointBuySpent, startingStats, takeFromBag
} from '../src/engine/rules';
import { ExpandedClassId, PlayerStats, Skill } from '../src/types/game';

let count = 0;
const check = (name: string, fn: () => void) => { fn(); count += 1; console.log(`  ✅ ${name}`); };
const classIds = Object.keys(CLASS_RULES) as ExpandedClassId[];
const human = { str: 1, dex: 1, con: 1, int: 1, wis: 1, cha: 1 };

function hero(classId: ExpandedClassId, over: Partial<PlayerStats> = {}): PlayerStats {
  const def = CLASSES[classId];
  const weapon = GAME_ITEMS[def.startingWeaponId];
  const st = startingStats(def, 'human', CLASS_RULES[classId].scores, human, weapon);
  return {
    id: 'player', name: 'Hero', raceId: 'human', classId, level: 1, hp: st.maxHp, mp: st.maxMp, ...st,
    xp: 0, nextXp: 100, gold: 50, guarding: false, isDowned: false, statusEffects: [], equipment: {},
    equippedWeapon: weapon, formation: 'front', portrait: '⚔️', ...over
  } as PlayerStats;
}
const ally = (id: string) => JSON.parse(JSON.stringify(COMPANION_TEMPLATES[id]));
const foe = (id: string, over = {}) => ({ ...JSON.parse(JSON.stringify(ENEMY_TEMPLATES[id])), ...over });

check('every story and stage link, enemy, item and companion exists', () => {
  const place = (id?: string) => !id || !!STORY_GRAPH[id] || !!STAGE_REGISTRY[id];
  for (const node of Object.values(STORY_GRAPH)) {
    assert.ok(node.choices.length > 0, `${node.id} has no choices`);
    for (const c of node.choices) {
      assert.ok(place(c.nextNodeId), `${node.id} -> ${c.nextNodeId}`);
      if (c.rollRequest) for (const [k, v] of Object.entries(c.rollRequest)) if (k.endsWith('NodeId')) assert.ok(place(v as string), `${c.id} ${k}`);
      for (const e of [c.combatEnemyId, ...(c.combatEnemyIds || [])]) assert.ok(!e || ENEMY_TEMPLATES[e], `${c.id} enemy ${e}`);
      if (c.companionRecruitId) assert.ok(COMPANION_TEMPLATES[c.companionRecruitId]);
    }
  }
  for (const stage of Object.values(STAGE_REGISTRY)) for (const c of stage.availableChoices) {
    for (const o of [c.successOutcome, c.failureOutcome]) {
      if (!o) continue;
      assert.ok(o.narrativeTh && o.narrativeEn, `${c.id} has no outcome text`);
      assert.ok(place(o.nextStageId) && place(o.storyNodeId), c.id);
      for (const e of [o.combatEncounter?.enemyId, ...(o.combatEncounter?.enemyIds || [])]) assert.ok(!e || ENEMY_TEMPLATES[e], `${c.id} enemy ${e}`);
      for (const i of o.rewards?.items || []) assert.ok(GAME_ITEMS[i], `${c.id} item ${i}`);
    }
  }
  for (const b of Object.values(BACKGROUNDS)) assert.ok(!b.startingItemId || GAME_ITEMS[b.startingItemId], `${b.id} item`);
  for (const e of Object.values(ENEMY_TEMPLATES)) for (const l of e.lootTable) assert.ok(GAME_ITEMS[l.itemId], `${e.id} loot ${l.itemId}`);
});

check('every companion can be recruited', () => {
  const offered = new Set(Object.values(STORY_GRAPH).flatMap(n => n.choices.flatMap(c => [c.companionRecruitId, c.effects?.recruit?.id, c.after?.success?.effects?.recruit?.id])));
  for (const id of Object.keys(COMPANION_TEMPLATES)) assert.ok(offered.has(id), id);
});

check('suggested scores are a legal 27-point buy with the class ability on top', () => {
  for (const id of classIds) {
    const { scores, attack } = CLASS_RULES[id];
    assert.equal(pointBuySpent(scores), POINT_BUY_BUDGET, id);
    assert.equal(Math.max(scores[attack], scores[CLASS_RULES[id].casting]), 15, id);
  }
});

check('gear bonuses always come off with the gear', () => {
  const start = hero('fighter');
  const plate = GAME_ITEMS.dwarven_plate;
  const on = changeGear(start, 'armor', plate).hero;
  assert.ok(on.ac > start.ac && on.def > start.def);
  const off = changeGear(on, 'armor').hero;
  assert.deepEqual([off.atk, off.def, off.ac], [start.atk, start.def, start.ac]);
  const forged = { ...plate, defBonus: 8, forgeLevel: 1 };
  const bag = addToBag([{ ...plate, quantity: 1 }], forged);
  assert.equal(bag.length, 2, 'forged gear must not stack with plain gear');
  assert.equal(takeFromBag(bag, plate.id, forged)[0].forgeLevel, undefined);
});

check('one big XP reward can grant several levels', () => {
  const { hero: h, levels } = gainXp(hero('fighter'), 400);
  assert.equal(levels, 2);
  assert.equal(h.level, 3);
  assert.equal(h.xp, 150);
});

check('learning a skill keeps the starting skills', () => {
  for (const id of classIds) {
    const known = knownSkillIds({ classId: id });
    assert.ok(known.length > 0);
    const next = CLASS_SKILL_TREES[id].find(n => !known.includes(n.id) && !n.passive);
    if (next) assert.equal(getPlayerActiveSkills(id, [...known, next.id]).length, known.length + 1);
  }
});

check('healing and shield skills never hurt an enemy', () => {
  for (const id of classIds) for (const skill of CLASS_SKILL_TREES[id].filter(n => !n.passive) as Skill[]) {
    if (!['self', 'single_ally', 'all_allies'].includes(skill.targetType)) continue;
    const h = hero(id, { mp: 50, maxMp: 50, hp: 5 });
    const e = foe('shadow_wolf');
    const friend = ally('aria'); friend.hp = 10;
    CombatEngine.executePlayerSkill(h, e, skill, [friend]);
    assert.equal(e.hp, e.maxHp, skill.id);
    assert.ok(h.hp > 5 || friend.hp > 10 || effectiveAC(h) > h.ac || !!skill.inspire, skill.id);
  }
});

check('weakness and immunity change damage', () => {
  const burst = CLASS_SKILL_TREES.wizard.find(s => s.id === 'wizard_fire_burst')!;
  const avg = (enemy: string) => {
    let sum = 0;
    for (let i = 0; i < 300; i++) {
      const e = foe(enemy, { hp: 999, maxHp: 999, def: 0, atk: 6, weaknesses: ENEMY_TEMPLATES[enemy].weaknesses });
      CombatEngine.executePlayerAoeSkill(hero('wizard', { mp: 99 }), [e], burst, []);
      sum += 999 - e.hp;
    }
    return sum / 300;
  };
  assert.equal(avg('magma_fiend'), 0);
  assert.ok(avg('cave_troll') > avg('screech_harpy') * 1.2);
});

check('every enemy in a round can hurt the hero', () => {
  const b = new Battle(hero('wizard', { hp: 500, maxHp: 500, ac: 1, def: 0 }), [], [], [foe('shadow_wolf', { id: 'shadow_wolf_a' }), foe('shadow_wolf', { id: 'shadow_wolf_b' })]);
  const hurtBy = new Set<string>();
  for (let i = 0; i < 60; i++) {
    const { entry } = b.next();
    const before = b.player.hp;
    b.autoTurn();
    if (entry.isEnemy && b.player.hp < before) hurtBy.add(entry.id);
  }
  assert.equal(hurtBy.size, 2);
});

check('turns follow initiative and everyone acts once per round', () => {
  const b = new Battle(hero('fighter'), [ally('aria'), ally('kael')], [], [foe('goblin_hunter'), foe('bone_archer')]);
  const totals = b.order.map(o => o.total);
  assert.deepEqual(totals, [...totals].sort((x, y) => y - x));
  const acted = b.order.map(() => b.next().entry.id);
  assert.equal(new Set(acted).size, b.order.length);
});

check('three failed death saves end the fight, three successes wake the hero', () => {
  let died = 0, woke = 0;
  for (let i = 0; i < 400; i++) {
    const b = new Battle(hero('rogue', { hp: 0 }), [ally('aria')], [], [foe('shadow_wolf')]);
    for (let n = 0; n < 6 && b.player.isDowned && !b.heroDied; n++) b.deathSave();
    if (b.heroDied) { died += 1; assert.equal(b.outcome, 'defeat'); } else { woke += 1; assert.ok(b.player.hp >= 1); }
  }
  assert.ok(died > 80 && woke > 150, `died ${died}, woke ${woke}`);
});

check('forged gear survives save and load', () => {
  const store = new Map<string, string>();
  (globalThis as any).localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v), removeItem: (k: string) => store.delete(k) };
  const sword = { ...GAME_ITEMS.iron_sword, forgeLevel: 2, atkBonus: 4, nameFallbackEn: 'Sword +2', nameFallbackTh: 'ดาบ +2' };
  const player = changeGear(hero('fighter'), 'weapon', sword).hero;
  SaveSystem.saveGame({ version: 3, rulesVersion: 2, player, party: [], waitingCompanions: [], inventory: [], quests: {}, currentNodeId: 'village_hub', visitedNodes: [], consumedChoiceIds: [], storyFlags: {} } as any);
  const loaded = SaveSystem.loadGame()!;
  assert.equal(loaded.player.equippedWeapon?.atkBonus, 4);
  assert.equal(loaded.player.atk, player.atk);
});

check('party of heroes usually beats the story bosses, but not for free', () => {
  const winRate = (level: number, ids: string[], foes: string[]) => {
    let wins = 0;
    for (let i = 0; i < 60; i++) {
      const up = <T extends { level: number; nextXp: number; xp: number }>(h: T): T => {
        let x: any = h;
        while (x.level < level) x = gainXp(x, x.nextXp - x.xp).hero;
        return x;
      };
      const h = up(hero('fighter'));
      const party = ids.map(id => up(ally(id)));
      const b = new Battle(h, party, [], CombatEngine.generateEncounterMob(foe(foes[0]), h, party, foes.length > 1 ? foes : undefined));
      for (let t = 0; t < 600 && !b.outcome; t++) {
        const { entry } = b.next();
        if (!entry.isPlayer) { b.autoTurn(); continue; }
        const s = CombatEngine.executePlayerTurnStart(b.player, b.party);
        if (s.reason === 'downed') b.deathSave();
        else if (!s.isTurnSkipped) CombatEngine.executePlayerAttack(b.player, b.enemies.find(e => e.hp > 0)!);
        b.aftermath();
      }
      assert.ok(b.outcome, 'fight never ended');
      if (b.outcome === 'victory') wins += 1;
    }
    return wins / 60;
  };
  assert.ok(winRate(2, ['aria', 'kael'], ['hollow_warden']) > 0.5);
  // This hero only swings a sword: no skills, no guarding against the big moves, no potions
  assert.ok(winRate(4, ['aria', 'kael', 'mira', 'boran'], ['malakor_void_seeker']) > 0.3);
});

console.log(`\nD&D RULES: ${count} checks passed`);
