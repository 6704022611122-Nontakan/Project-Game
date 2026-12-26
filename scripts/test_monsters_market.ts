/** Monster moves, traits and phases; drops, personal weapons, sets, shops and hunts. */
import assert from 'node:assert/strict';
import { ENEMY_TEMPLATES } from '../src/data/enemies';
import { COMPANY, ELITES, kindOf, MONSTER_TRAITS, MOVES, PHASES, TRAITS_OF } from '../src/data/monsterMoves';
import { DROPS, LOOT_ITEMS, SETS } from '../src/data/monsterLoot';
import { RECIPES, LOOT_BASES } from '../src/data/itemsExtra';
import { HEIRLOOMS, heirId } from '../src/data/heirlooms';
import { HUNTING_GROUNDS, ShopId, SHOPS } from '../src/data/shops';
import { findItem, GAME_ITEMS } from '../src/data/items';
import { COMPANION_TEMPLATES } from '../src/data/companions';
import { CLASSES } from '../src/data/classes';
import { CREATURES, lookOf } from '../src/art/monsters';
import { hasArt } from '../src/art/itemArt';
import { HEIRLOOM_LOOKS } from '../src/art/heirloomLooks';
import { Battle } from '../src/engine/battle';
import { CombatEngine } from '../src/engine/combatEngine';
import { aftermath, chooseMove, playMove, prepareFoe, toInterrupt } from '../src/engine/monsterTurn';
import { buy, buyBack, claimHunt, forge, giveTo, haggle, have, heirStatus, huntParty, huntsOf, knownTier, marketOf, offerFor, openBox, recordKills, sell, shelves, wake } from '../src/engine/market';
import { effectiveAC, wound } from '../src/engine/rules';
import { powerOf } from '../src/engine/powers';
import { recruit, syncTeam } from '../src/engine/company';
import { newRealm } from '../src/engine/realmState';
import { Enemy, GameSaveData, PlayerStats } from '../src/types/game';

let n = 0;
const ok = (v: unknown, m: string) => { assert.ok(v, m); n++; };
const eq = (a: unknown, b: unknown, m: string) => { assert.deepEqual(a, b, m); n++; };
const copy = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
const hero = (over: Partial<PlayerStats> = {}): PlayerStats => ({ id: 'player', name: 'Hero', raceId: 'human', classId: 'fighter', level: 1, hp: 60, maxHp: 60, mp: 20, maxMp: 20, atk: 6, def: 2, ac: 14, xp: 0, nextXp: 100, gold: 500, guarding: false, isDowned: false, statusEffects: [], equipment: {}, formation: 'front', portrait: 'x', abilities: { str: 14, dex: 12, con: 12, int: 10, wis: 10, cha: 12 }, ...over } as PlayerStats);
const foe = (id: string, over: Partial<Enemy> = {}): Enemy => prepareFoe({ ...copy(ENEMY_TEMPLATES[id]), id: `${id}_ab12c`, maxBreak: 20, breakMeter: 20, ...over });
const save = (over: Partial<GameSaveData> = {}): GameSaveData => ({ version: 3, player: hero(), party: [], waitingCompanions: [], inventory: [], quests: {}, reputation: {}, storyFlags: {}, realm: newRealm(), campaignSeed: 77, ...over } as unknown as GameSaveData);

// ---- data
for (const id of Object.keys(ENEMY_TEMPLATES)) {
  ok(MOVES[id]?.length, `${id} has moves`); ok(CREATURES[id], `${id} has its own sprite`); eq(kindOf(`${id}_x7f2a`), id, `${id} kind`); eq(lookOf({ id: `${id}_x7f2a`, behaviorType: 'boss' }), id, `${id} look`);
  ok(DROPS[id], `${id} drops`); ok(COMPANY[id], `${id} company`);
  for (const m of MOVES[id]) { ok(m.name[1] && m.tell[1] && m.icon && m.do.length, `${id}/${m.id} text`); for (const x of m.do) if ('summon' in x) ok(ENEMY_TEMPLATES[x.summon.id], `${id} calls ${x.summon.id}`); }
  ok(MOVES[id].some(m => !m.when && !m.cd), `${id} always has something to do`);
  (TRAITS_OF[id] || []).forEach(t => ok(MONSTER_TRAITS[t], `${id} trait ${t}`)); COMPANY[id].forEach(c => ok(ENEMY_TEMPLATES[c], `${id} with ${c}`));
}
Object.keys(PHASES).forEach(id => ok(ENEMY_TEMPLATES[id].isBoss, `${id} has phases and is a boss`));
Object.entries(DROPS).forEach(([id, d]) => { ok(GAME_ITEMS[d.part]?.type === 'material', `${id} part`); (d.prize || []).forEach(p => ok(GAME_ITEMS[p], `${id} prize ${p}`)); });
Object.values(GAME_ITEMS).forEach(i => ok(hasArt(i.id), `${i.id} has an icon`));
RECIPES.forEach(r => { ok(GAME_ITEMS[r.makes], r.id); Object.keys(r.needs).forEach(m => ok(GAME_ITEMS[m], `${r.id} needs ${m}`)); });
LOOT_BASES.flatMap(b => b[1]).forEach(id => ok(GAME_ITEMS[id], id));
LOOT_ITEMS.forEach(i => ok(Object.values(DROPS).some(d => d.part === i.id || d.prize?.includes(i.id)) || Object.values(SHOPS).some(s => [...s.always, ...s.rotating.flatMap(x => x.ids), ...(s.barter || []).map(b => b.id)].includes(i.id)), `${i.id} can be found somewhere`));
Object.values(SHOPS).forEach(s => { [...s.always, ...s.rotating.flatMap(x => x.ids)].forEach(id => ok(GAME_ITEMS[id], `${s.name[0]} ${id}`)); (s.barter || []).forEach(b => { ok(GAME_ITEMS[b.id], b.id); Object.keys(b.parts).forEach(p => ok(Object.values(DROPS).some(d => d.part === p) || p === 'moonherb', `${p} drops`)); }); });
HUNTING_GROUNDS.forEach(g => [...g.kinds, ...(g.boss ? [g.boss.id] : [])].forEach(k => ok(ENEMY_TEMPLATES[k], `${g.id} ${k}`)));
Object.entries(SETS).forEach(([id, s]) => s.pieces.forEach(p => { ok(GAME_ITEMS[p]?.setId === id, `${p} in ${id}`); }));
[...Object.keys(COMPANION_TEMPLATES), ...Object.keys(CLASSES)].forEach(who => {
  ok(HEIRLOOMS[who], `${who} has a weapon`);
  for (let f = 1; f <= 4; f++) { const i = GAME_ITEMS[heirId(who, f)]; ok(i && HEIRLOOM_LOOKS[i.id] && findItem(i.id), `${who} form ${f}`); if (f > 1) ok((i.atkBonus || 0) > (GAME_ITEMS[heirId(who, f - 1)].atkBonus || 0), `${who} form ${f} is stronger`); }
  HEIRLOOMS[who].forms.forEach(f => Object.keys(f.needs).forEach(id => ok(Object.values(DROPS).some(d => d.part === id) || id === 'moonherb', `${who} needs ${id}, which drops`)));
});

// ---- wind-ups, guarding and breaking them
{
  const troll = foe('cave_troll', { hp: 500, maxHp: 500 }), h = hero({ hp: 400, maxHp: 400, guarding: true, ac: 1 });
  troll.currentIntent = { actionType: 'special', moveId: 'overhead', targetName: 'Hero', icon: '', dangerLevel: 'critical', telegraphEn: '', telegraphTh: '' };
  playMove(troll, [h], [troll]);
  ok(troll.charging && h.hp === 400, 'a wind-up only warns'); eq(toInterrupt(troll), 100, 'a fifth of its HP breaks it');
  const kept = copy(troll), before = h.hp; for (let i = 0; i < 40 && h.hp === before; i++) { Object.assign(troll, copy(kept)); playMove(troll, [h], [troll]); }
  ok(h.hp < before && (troll.breakMeter ?? 20) < 20, 'taking it on a raised shield hurts its poise'); ok(!troll.charging, 'and then it is over');
  const t2 = copy(kept); t2.hp -= 100; const hp = h.hp; playMove(t2, [h], [t2]); ok(h.hp === hp && !t2.charging, 'enough damage breaks the move');
  const t3 = copy(kept); t3.isBroken = true; aftermath([t3], [h]); ok(!t3.charging, 'so does staggering it');
}
// ---- traits
{
  const h = hero(), bones = foe('skeleton_warrior'); bones.hp = 0; bones.lastHit = 'physical'; aftermath([bones], [h]); ok(bones.hp > 0, 'bones get up once'); bones.hp = 0; aftermath([bones], [h]); eq(bones.hp, 0, 'but only once');
  const holy = foe('skeleton_warrior'); holy.hp = 0; holy.lastHit = 'holy'; aftermath([holy], [h]); eq(holy.hp, 0, 'holy keeps them down');
  const goo = foe('cavern_slime'); goo.hp = 5; goo.lastHit = 'physical'; eq(aftermath([goo], [h]).summoned.length, 1, 'slimes split'); eq(aftermath([goo], [h]).summoned.length, 0, 'once');
  const fried = foe('cavern_slime'); fried.hp = 5; fried.lastHit = 'fire'; eq(aftermath([fried], [h]).summoned.length, 0, 'fire stops it');
  const golem = foe('stone_golem', { resistances: [] }), soft = foe('stone_golem', { resistances: [], isBroken: true }); ok(wound(golem, 40).dealt === 26, 'shells take less from weapons'); eq(wound(soft, 40).dealt, 60, 'a broken shell does not'); eq(wound(foe('stone_golem'), 40, 'fire').dealt, 40, 'spells pass');
  const bird = foe('screech_harpy'); ok(effectiveAC(bird) === bird.ac + 3, 'flying is hard to hit'); bird.statusEffects = [{ type: 'slowed', duration: 2, power: 0 }]; ok(effectiveAC(bird) === bird.ac - 2, 'until it is brought down');
  const walled = foe('shadow_wolf', { barrier: 10 }); walled.barrier = 10; const w = wound(walled, 14); eq([w.dealt, w.soaked, walled.barrier], [4, 10, 0], 'barriers go first');
  const imp = foe('treasure_imp'), rich = hero({ gold: 100 }); imp.currentIntent = { ...chooseMove(imp, [rich], [imp])!, moveId: 'grab' }; for (let i = 0; i < 20 && !imp.stolen; i++) playMove(imp, [rich], [imp]); ok(imp.stolen && rich.gold < 100, 'imps steal'); const took = imp.stolen!; imp.hp = 0; aftermath([imp], [rich]); eq(rich.gold, 100 + took, 'and pay back double');
  const gone = foe('treasure_imp'); gone.currentIntent = { ...chooseMove(gone, [rich], [gone])!, moveId: 'leave' }; playMove(gone, [rich], [gone]); ok(gone.escaped && gone.hp === 0, 'or get away');
  const b = new Battle(hero(), [], [], [gone]); eq(b.collectRewards().xp, 0, 'nothing for one that got away');
  const boss = foe('malakor_void_seeker'); boss.hp = Math.floor(boss.maxHp * 0.6); const p = aftermath([boss], [h]); eq(boss.bossPhase, 2, 'phase two'); ok(p.summoned.length === 1 && p.logs.length, 'with company'); boss.hp = 10; aftermath([boss], [h]); eq(boss.bossPhase, 3, 'phase three'); aftermath([boss], [h]); eq(boss.bossPhase, 3, 'and no further');
  const wisp = foe('lantern_wisp'), near = hero({ hp: 50 }); wisp.hp = 0; aftermath([wisp], [near]); ok(near.hp < 50, 'wisps burst'); aftermath([wisp], [near]); const hp = near.hp; aftermath([wisp], [near]); eq(near.hp, hp, 'once');
  Object.keys(ELITES).forEach(e => { const x = prepareFoe({ ...copy(ENEMY_TEMPLATES.shadow_wolf), id: 'shadow_wolf_q' }, e); ok(x.maxHp > 18 && x.nameTh.includes(ELITES[e].name[1]) && x.gold > 12, `elite ${e}`); });
}
// ---- every creature can fight to the end of a battle
for (const id of Object.keys(ENEMY_TEMPLATES)) for (let k = 0; k < 6; k++) {
  const party = ['aria', 'kael'].map(x => copy(COMPANION_TEMPLATES[x])), b = new Battle(hero({ hp: 200, maxHp: 200, atk: 12 }), party, [], CombatEngine.generateEncounterMob(ENEMY_TEMPLATES[id], hero({ level: 4 }), party));
  for (let t = 0; t < 900 && !b.outcome; t++) { const { entry } = b.next(); if (!entry.isPlayer) { b.autoTurn(); continue; } const s = CombatEngine.executePlayerTurnStart(b.player, b.party); if (s.reason === 'downed') { b.deathSave(); continue; } const target = b.enemies.find(e => e.hp > 0); if (!s.isTurnSkipped && target) CombatEngine.executePlayerAttack(b.player, target); b.aftermath(); ok(b.enemies.filter(e => e.hp > 0).length <= 5, 'never more than five'); }
  ok(b.outcome, `${id} fight ends`); b.enemies.forEach(e => ok(Number.isFinite(e.hp) && e.hp >= 0, `${id} hp`));
}
// ---- personal weapons
{
  let s = recruit(save(), 'aria'); const a = s.party[0];
  eq([a.equippedWeapon?.id, a.atk], ['heir_aria_1', COMPANION_TEMPLATES.aria.atk], 'she comes with hers, and it adds nothing twice'); eq(syncTeam(s).party[0].atk, a.atk, 'however often it is checked');
  const old = save({ party: [{ ...copy(COMPANION_TEMPLATES.mira), equippedWeapon: GAME_ITEMS.iron_sword }] as any }); const m = syncTeam(old); ok(have(m.inventory, 'heir_mira_1') === 1 && m.party[0].equippedWeapon?.id === 'iron_sword', 'old saves get it in the bag');
  ok(!heirStatus(s, 'aria')!.ready, 'waking takes work');
  s = { ...s, player: hero({ level: 8, gold: 5000 }), party: [{ ...a, bond: 4 }], inventory: ['iron_scrap', 'wolf_fang', 'wisp_light', 'ancient_bone', 'warden_shard', 'crystal_dust', 'star_metal'].map(id => ({ ...GAME_ITEMS[id], quantity: 20 })) };
  s = forge(s, 'aria', 'weapon'); eq(s.party[0].equippedWeapon?.forgeLevel, 1, 'companions can use the forge'); const at = s.party[0].atk;
  for (let f = 2; f <= 4; f++) { s = wake(s, 'aria'); eq(s.party[0].equippedWeapon?.id, `heir_aria_${f}`, `form ${f}`); }
  eq([s.party[0].atk - at, s.party[0].equippedWeapon?.forgeLevel], [6, 1], 'numbers follow, and the + stays'); eq(wake(s, 'aria'), s, 'four forms and no more');
  s = wake(s, 'player'); eq(s.player.equippedWeapon?.id, 'heir_fighter_1', 'the hero gets one too'); s = giveTo(s, 'player', { ...GAME_ITEMS.iron_sword }); eq(s.player.equippedWeapon?.id, 'heir_fighter_1', 'nothing is given that is not owned');
  const c = s.party[0], e = foe('stone_golem', { hp: 900, maxHp: 900 }), logs: any[] = []; for (let i = 0; i < 3; i++) CombatEngine.weaponHit(c, e, 5, logs); ok(logs.some(l => l.textTh.includes('โล่ทั้งสิบสอง')), 'the third hit lets go'); eq(c.spent?.charge, 0, 'and starts over');
}
// ---- sets
{ const h = hero(); h.equippedWeapon = GAME_ITEMS.wolfbite_axe; h.equippedArmor = GAME_ITEMS.wolfhide; eq(powerOf(h).hit, 1, 'two pieces'); h.equippedAccessory = GAME_ITEMS.bloodfang_cloak; ok((powerOf(h).lifesteal || 0) >= 6, 'three pieces'); }
// ---- shops
for (const shop of Object.keys(SHOPS) as ShopId[]) for (let day = 1; day < 25; day++) for (const level of [1, 5, 9]) {
  const s = save({ player: hero({ level, gold: 9999 }), realm: { ...newRealm(), day } }), o = shelves(s, shop);
  eq(o.map(x => x.key), shelves(s, shop).map(x => x.key), 'the same all day'); o.forEach(x => ok(x.item && (x.barter || x.price > 0) && !x.item.ownerId, `${shop} ${x.key}`)); eq(new Set(o.map(x => x.key)).size, o.length, 'no doubles');
  for (const x of o.filter(y => !y.barter)) { const b = buy(s, shop, x.key), i = b.inventory.find(y => y.id === x.item.id)!; ok(i && b.player.gold === 9999 - x.price, `bought ${x.key}`); ok(offerFor(shop, i) < x.price, `${shop}: ${x.item.id} cannot be sold straight back at a profit (${offerFor(shop, i)} for ${x.price})`); }
}
{
  const s = save({ player: hero({ gold: 900 }) }), limited = shelves(s, 'smith').find(o => o.key.includes(':'))!, b = buy(s, 'smith', limited.key);
  ok(!shelves(b, 'smith').find(o => o.key === limited.key)!.left, 'one of each'); eq(buy(b, 'smith', limited.key), b, 'sold is sold'); eq(buy(save({ player: hero({ gold: 0 }) }), 'smith', limited.key).inventory.length, 0, 'no credit');
  const h = haggle(s, 'smith', 20); eq(h.pct, -25, 'natural 20'); eq(haggle(h.state, 'smith', 1).state, h.state, 'one try a day'); ok(shelves(h.state, 'smith')[0].price < shelves(s, 'smith')[0].price, 'and it counts');
  // Even the best price, everywhere, never turns into a money machine
  const best = { ...save({ player: hero({ level: 9, gold: 99999 }), reputation: { village: 60, guild: 60, outlaws: 60 } }) };
  for (const from of Object.keys(SHOPS) as ShopId[]) { const cheap = haggle(best, from, 20).state; for (const o of shelves(cheap, from)) if (!o.barter && !o.deal) for (const to of Object.keys(SHOPS) as ShopId[]) if (o.item.type !== 'material') ok(offerFor(to, o.item) <= o.price, `${o.item.id} from ${from} to ${to}: ${o.price} → ${offerFor(to, o.item)}`); }
  const loot = save({ inventory: [{ ...GAME_ITEMS.wolf_fang, quantity: 3 }] }), sold = sell(loot, 'lodge', loot.inventory[0], 2); eq([have(sold.inventory, 'wolf_fang'), sold.player.gold], [1, 514], 'sell two'); const back = buyBack(sold, 0); eq([have(back.inventory, 'wolf_fang'), back.player.gold, marketOf(back).buyback.length], [3, 500, 0], 'and change your mind');
  eq(sell(save({ inventory: [GAME_ITEMS.heir_aria_1] }), 'smith', GAME_ITEMS.heir_aria_1, 1).inventory.length, 1, 'nobody buys a personal weapon');
  const trade = save({ inventory: [{ ...GAME_ITEMS.wolf_fang, quantity: 6 }, { ...GAME_ITEMS.moonherb, quantity: 2 }] }), t = buy(trade, 'lodge', 'b:wolfhide'); eq(t.inventory.map(i => i.id), ['wolfhide'], 'parts for a coat');
  for (let i = 0; i < 300; i++) ok(findItem(openBox(5).id), 'boxes hold real things');
}
// ---- hunts
{
  let s = save({ player: hero({ level: 5 }) }); const list = huntsOf(s).list; eq(list.length, 3, 'three contracts'); eq(huntsOf(s).list, list, 'that stay put');
  const c = list[0]; s = recordKills(s, Array.from({ length: c.need }, (_, i) => ({ id: `${c.kind}_a${i}bcd` }))); eq(s.bestiary![c.kind], c.need, 'kills are written down'); const g = s.player.gold; s = claimHunt(s, c.id); eq(s.player.gold, g + c.gold, 'and paid'); eq(claimHunt(s, c.id), s, 'once');
  eq(recordKills(s, [{ id: 'treasure_imp_abcde', escaped: true }]).bestiary!.treasure_imp, undefined, 'one that got away does not count'); eq([0, 3, 10, 25].map(knownTier), [0, 1, 2, 3], 'tiers');
  HUNTING_GROUNDS.forEach(ground => { for (let i = 0; i < 200; i++) { const p = huntParty(ground, 9, 1 + (i % 5), i % 2 ? [ground.kinds[0]] : []); ok(p.length >= 1 && p.length <= 4 && p.every(k => ENEMY_TEMPLATES[k]), ground.id); } });
}
console.log(`MONSTERS & MARKET: ${n} checks passed`);
