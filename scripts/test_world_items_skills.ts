/** The world moves by itself, and every item, skill and character option does what its text says. */

import { GAME_ITEMS, findItem } from '../src/data/items';
import { EXTRA_ITEMS, RECIPES, enchantRandomly, LOOT_BASES } from '../src/data/itemsExtra';
import { CLASSES } from '../src/data/classes';
import { RACES } from '../src/data/races';
import { BACKGROUNDS } from '../src/data/backgrounds';
import { CLASS_SKILL_TREES, getPlayerActiveSkills, knownSkillIds } from '../src/data/skillTrees';
import { BRANCH_NAMES, FOLK_SKILLS, PASSIVE_POWERS, SPECIALISATIONS } from '../src/data/skillTreesExtra';
import { BACKGROUND_POWERS, DIFFICULTIES, FOLK_POWERS, KITS, MOTIVES, TEMPERS } from '../src/data/origins';
import { ENEMY_TEMPLATES } from '../src/data/enemies';
import { WORLD_EVENTS } from '../src/data/worldEvents';
import { CombatEngine } from '../src/engine/combatEngine';
import { describePower, powerOf, syncPowers } from '../src/engine/powers';
import { CLASS_RULES, GEAR_SLOTS, changeGear, gearIn, gearSlot, startingStats } from '../src/engine/rules';
import { applyConsequence } from '../src/engine/consequences';
import { passTime, priceFactor } from '../src/engine/realm';
import { newRealm } from '../src/engine/realmState';
import { ExpandedClassId, GameSaveData, Item, PlayerStats, Power, RaceId, StoryChoice } from '../src/types/game';

let failures = 0, checks = 0;
const check = (ok: boolean, message: string) => { checks++; if (!ok) { failures++; console.error(`❌ ${message}`); } };

const makeHero = (classId: ExpandedClassId = 'fighter', raceId: RaceId = 'human', extra: Partial<PlayerStats> = {}): PlayerStats => {
  const cls = CLASSES[classId], weapon = GAME_ITEMS[cls.startingWeaponId], armor = GAME_ITEMS[cls.startingArmorId];
  const s = startingStats(cls, raceId, CLASS_RULES[classId].scores, RACES[raceId].abilityBonuses, weapon);
  return syncPowers<PlayerStats>({
    id: 'player', name: 'Test', raceId, classId, level: 1, hp: s.maxHp, maxHp: s.maxHp, mp: s.maxMp, maxMp: s.maxMp, atk: s.atk, def: s.def, ac: s.ac,
    skillPoints: 1, skillRanks: {}, learnedSkillIds: knownSkillIds({ classId }), xp: 0, nextXp: 100, gold: 500, abilities: s.abilities, guarding: false, isDowned: false,
    statusEffects: [], equipment: { mainHand: weapon, chest: armor }, equippedWeapon: weapon, equippedArmor: armor, formation: 'front', portrait: '', ...extra
  } as PlayerStats);
};
const makeState = (flags: Record<string, unknown> = {}): GameSaveData => ({
  version: 3, timestamp: 0, language: 'th', player: makeHero(), party: [], inventory: [{ ...GAME_ITEMS.health_potion, quantity: 2 }], currentNodeId: 'village_hub', currentAct: 1, currentChapter: 1,
  storyFlags: flags, waitingCompanions: [], quests: {}, visitedNodes: [], consumedChoiceIds: [], reputation: { village: 20, guild: 10, outlaws: 0, cult: -40 },
  guildRank: 'novice', unlockedLocations: [], unlockedCodexIds: [], campConversationIndex: 0, realm: newRealm()
} as unknown as GameSaveData);

// ------------------------------------------------ 1. Standing still for 60 days
const seenEvents = new Set<string>(), results = new Set<string>();
for (let run = 0; run < 12; run++) {
  let s = makeState(MOTIVES[run % MOTIVES.length].start.flags || {}), most = 0, steps = 0;
  const before = JSON.stringify([s.player.gold, s.reputation]);
  for (let i = 0; i < 240; i++) {
    const was = new Map(s.realm!.active.map(a => [a.id, a.step]));
    s = passTime(s, 1, run * 1000 + i);
    s.realm!.active.forEach(a => { seenEvents.add(a.id); if (was.has(a.id) && a.step > was.get(a.id)!) steps++; });
    most = Math.max(most, s.realm!.active.length);
  }
  Object.values(s.realm!.outcomes).forEach(o => results.add(o));
  check(s.realm!.day >= 60, `run ${run}: the calendar stopped at day ${s.realm!.day}`);
  check(s.realm!.news.length > 5, `run ${run}: no news`);
  check(steps > 0, `run ${run}: nothing got worse when ignored`);
  check(Object.keys(s.realm!.outcomes).length >= 3, `run ${run}: only ${Object.keys(s.realm!.outcomes).length} events ended by themselves`);
  check(most <= 4, `run ${run}: ${most} events at the same time`);
  check(before !== JSON.stringify([s.player.gold, s.reputation]), `run ${run}: sixty days changed nothing`);
  check(s.player.hp > 0 && s.player.gold >= 0 && Number.isFinite(s.player.gold), `run ${run}: the hero was broken by waiting`);
}
check(results.has('ignored') && results.has('rivals'), `endings without the hero seen: ${[...results]}`);
WORLD_EVENTS.filter(e => !e.when).forEach(e => check(seenEvents.has(e.id), `event ${e.id} never happened in 720 days`));
check(JSON.stringify(passTime(makeState(), 40, 7).realm) === JSON.stringify(passTime(makeState(), 40, 7).realm), 'the same seed gives two different worlds');

// ------------------------------------------------ 2. Every event can be settled, each option differently
for (const e of WORLD_EVENTS) {
  check(e.steps.length > 0 && e.options.length >= 2, `${e.id}: needs steps and at least two options`);
  const settles = (c: StoryChoice) => [c.effects, c.after?.success?.effects, c.after?.failure?.effects].filter(fx => fx?.settle);
  check(e.options.some(c => settles(c).length > 0), `${e.id}: nothing the hero does can end it`);
  const keys = new Set<string>();
  for (const c of e.options) {
    const k = JSON.stringify([c.effects, c.after?.success?.effects, c.after?.failure?.effects, c.combatEnemyIds]);
    check(!keys.has(k), `${e.id}/${c.id}: same result as another option`); keys.add(k);
    (c.combatEnemyIds || []).forEach(id => check(!!ENEMY_TEMPLATES[id], `${e.id}/${c.id}: unknown enemy ${id}`));
    for (const beat of [c, c.after?.success, c.after?.failure]) {
      if (!beat?.effects) continue;
      check(!!beat.outcomeEn && !!beat.outcomeTh, `${e.id}/${c.id}: result without text`);
      Object.keys(beat.effects.items || {}).forEach(id => check(!!GAME_ITEMS[id], `${e.id}/${c.id}: unknown item ${id}`));
      const s = makeState(); s.player = { ...s.player, gold: 9999 };
      s.realm = { ...s.realm!, active: [{ id: e.id, step: 0, since: 1, due: 5 }] };
      const after = applyConsequence(s, beat.effects, 'th').state;
      if (beat.effects.settle) check(!after.realm!.active.some(a => a.id === e.id) && !!after.realm!.outcomes[e.id], `${e.id}/${c.id}: was settled but is still running`);
    }
  }
}
{
  const s = makeState(); s.realm = { ...s.realm!, prices: [{ id: 'x', pct: 20, untilDay: 3 }] };
  check(Math.abs(priceFactor(s) - 1.2) < 1e-9 && priceFactor(passTime(s, 16, 3)) !== 1.2, 'a price change does not end');
}

// ------------------------------------------------ 3. Items
for (const i of Object.values(GAME_ITEMS)) {
  check(!!i.nameFallbackEn && !!i.nameFallbackTh && !!i.descFallbackEn && !!i.descFallbackTh, `${i.id}: missing text`);
  if (i.power) (['en', 'th'] as const).forEach(l => check(describePower(i.power, l).length > 0, `${i.id}: has a power that is never described`));
  if (gearSlot(i)) check(!!(i.power || i.atkBonus || i.defBonus || i.acBonus), `${i.id}: gear that does nothing`);
}
const slots = new Set(Object.values(GAME_ITEMS).map(gearSlot).filter(Boolean));
check(GEAR_SLOTS.every(s => slots.has(s)), `slots with nothing to wear: ${GEAR_SLOTS.filter(s => !slots.has(s))}`);
for (const slot of GEAR_SLOTS) {
  const it = Object.values(GAME_ITEMS).find(i => gearSlot(i) === slot)!;
  const on = changeGear(makeHero(), slot, it) as any, hero = on.hero ?? on.updated ?? on;
  check(gearIn(hero, slot)?.id === it.id, `${slot}: ${it.id} could not be worn`);
}
{
  const h = makeHero(), twice = syncPowers(syncPowers(h));
  check(h.maxHp === twice.maxHp && h.ac === twice.ac && h.maxMp === twice.maxMp, 'bonuses are added again on every sync');
}
let enchantedCount = 0;
for (let n = 0; n < 400; n++) {
  const pool = LOOT_BASES[n % LOOT_BASES.length][1], it = enchantRandomly(GAME_ITEMS[pool[n % pool.length]], n % 6);
  if (it.id.includes('+')) { enchantedCount++; check(JSON.stringify(findItem(it.id)) === JSON.stringify(it), `${it.id}: comes back different from a save`); }
}
check(enchantedCount > 50, `only ${enchantedCount} of 400 finds were enchanted`);
for (const r of RECIPES) check(!!GAME_ITEMS[r.makes] && Object.keys(r.needs).every(id => GAME_ITEMS[id]?.type === 'material'), `${r.id}: impossible recipe`);
for (const it of Object.values(EXTRA_ITEMS).filter(i => i.battleUse)) {
  const p = makeHero(), foes = [0, 1].map(n => ({ ...ENEMY_TEMPLATES.shadow_wolf, id: `e${n}`, hp: 200, maxHp: 200, statusEffects: [] })) as any[];
  p.hp = 1;
  const res = CombatEngine.executeBattleItem(p, [], foes, foes[0], it.id, [{ ...it, quantity: 2 }]) as any;
  const mob = (res.updatedEnemies || foes) as any[], me = res.updatedPlayer || p;
  if (it.battleUse!.target === 'party') check(me.hp > 1 && me.statusEffects.length > 0, `${it.id}: did not protect`);
  else check(mob.filter(e => e.hp < 200).length === (it.battleUse!.target === 'enemies' ? 2 : 1), `${it.id}: hit ${mob.filter(e => e.hp < 200).length} enemies`);
}

// ------------------------------------------------ 4. Skills and paths
for (const [classId, nodes] of Object.entries(CLASS_SKILL_TREES)) {
  check(new Set(nodes.map(n => n.id)).size === nodes.length, `${classId}: duplicate skills`);
  check(SPECIALISATIONS.filter(s => s.classId === classId).length === 2, `${classId}: needs two paths`);
  nodes.forEach(n => {
    check(!!BRANCH_NAMES[n.branch], `${classId}: branch "${n.branch}" has no Thai name`);
    check(!n.prerequisiteSkillId || nodes.some(x => x.id === n.prerequisiteSkillId), `${n.id}: needs a missing skill`);
    if (n.passive) {
      const h = makeHero(classId as ExpandedClassId), l = { ...h, learnedSkillIds: [...h.learnedSkillIds!, n.id] };
      check(JSON.stringify(powerOf(l)) !== JSON.stringify(powerOf(h)), `${n.id}: passive changes nothing`);
      check(describePower(PASSIVE_POWERS[n.id], 'th').length > 0, `${n.id}: passive without text`);
      check(!getPlayerActiveSkills(h.classId, l.learnedSkillIds, {}).some(s => s.id === n.id), `${n.id}: passive offered as an action`);
    }
  });
}
for (const s of SPECIALISATIONS) {
  const h = makeHero(s.classId), learned = { ...h, specialisationId: s.id, learnedSkillIds: [...h.learnedSkillIds!, s.skill.id] };
  check(JSON.stringify(powerOf(learned)) !== JSON.stringify(powerOf(h)), `${s.id}: path changes nothing`);
  check(getPlayerActiveSkills(h.classId, learned.learnedSkillIds, {}).some(x => x.id === s.skill.id), `${s.id}: its skill cannot be used`);
}

// ------------------------------------------------ 5. Every hero the creator can make
const usable = (p: Power | undefined, name: string) => check(!!p && describePower(p, 'th').length > 0, `${name}: no effect`);
Object.keys(RACES).forEach(r => usable(FOLK_POWERS[r as RaceId], `folk ${r}`));
Object.keys(BACKGROUNDS).forEach(b => usable(BACKGROUND_POWERS[b as keyof typeof BACKGROUND_POWERS]?.power, `past ${b}`));
TEMPERS.forEach(t => usable(t.power, `temper ${t.id}`));
for (const r of Object.keys(RACES) as RaceId[]) for (const c of Object.keys(CLASSES) as ExpandedClassId[]) {
  const h = makeHero(c, r, { temperId: 'brave' } as Partial<PlayerStats>);
  check(h.maxHp >= 8 && h.ac >= 10 && h.maxMp > 0 && Number.isFinite(h.atk), `${r} ${c}: broken numbers hp ${h.maxHp} ac ${h.ac} mp ${h.maxMp}`);
  check(getPlayerActiveSkills(c, h.learnedSkillIds, {}).length > 0, `${r} ${c}: starts without a skill`);
}
Object.values(FOLK_SKILLS).forEach(f => check(getPlayerActiveSkills('fighter', [...knownSkillIds({ classId: 'fighter' }), f.id], {}).some(s => s.id === f.id), `${f.id}: folk skill cannot be used`));
KITS.forEach(k => Object.keys(k.items).forEach(id => check(!!GAME_ITEMS[id], `kit ${k.id}: unknown item ${id}`)));
check(DIFFICULTIES.story.hp < DIFFICULTIES.normal.hp && DIFFICULTIES.normal.hp < DIFFICULTIES.hard.hp, 'difficulty does not change enemies');

console.log(failures ? `${failures} of ${checks} checks failed` : `✅ ${checks} checks: world, items, skills and heroes all work`);
process.exit(failures ? 1 : 0);
