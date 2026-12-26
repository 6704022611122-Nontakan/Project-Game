/**
 * Chronicles of Aetheria - Core D&D rules
 * One place for the numbers every other system relies on: ability scores,
 * proficiency, attack bonuses, saving throws, armor class, gear and level-ups.
 */

import {
  AbilityScores,
  Companion,
  CombatLogEntry,
  ElementalType,
  Enemy,
  ExpandedClassId,
  Item,
  PlayerStats,
  RaceId,
  StatusEffect,
  StatusEffectType
} from '../types/game';
import { DiceEngine } from './diceEngine';
import { powerOf, syncPowers } from './powers';

export type AbilityKey = keyof AbilityScores;
export type Hero = PlayerStats | Companion;

export const ABILITY_KEYS: AbilityKey[] = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

/** Bumped when stored characters need converting (see SaveSystem). */
export const RULES_VERSION = 2;

// ---------------------------------------------------------------- classes

interface ClassRules {
  /** Suggested spread of the 27-point buy, before racial bonuses. */
  scores: AbilityScores;
  /** Ability used for weapon attacks. */
  attack: AbilityKey;
  /** Ability used for spells and special techniques. */
  casting: AbilityKey;
  /** Proficient abilities: ability checks and saving throws. */
  proficient: AbilityKey[];
  weaponDie: number;
  hpPerLevel: number;
  mpPerLevel: number;
}

const s = (str: number, dex: number, con: number, int: number, wis: number, cha: number): AbilityScores =>
  ({ str, dex, con, int, wis, cha });

export const CLASS_RULES: Record<ExpandedClassId, ClassRules> = {
  fighter: { scores: s(15, 13, 14, 8, 12, 10), attack: 'str', casting: 'str', proficient: ['str', 'con'], weaponDie: 10, hpPerLevel: 6, mpPerLevel: 2 },
  barbarian: { scores: s(15, 13, 14, 8, 12, 10), attack: 'str', casting: 'str', proficient: ['str', 'con'], weaponDie: 12, hpPerLevel: 7, mpPerLevel: 2 },
  paladin: { scores: s(15, 10, 13, 8, 12, 14), attack: 'str', casting: 'cha', proficient: ['str', 'cha'], weaponDie: 8, hpPerLevel: 6, mpPerLevel: 3 },
  ranger: { scores: s(12, 15, 13, 10, 14, 8), attack: 'dex', casting: 'dex', proficient: ['dex', 'wis'], weaponDie: 8, hpPerLevel: 6, mpPerLevel: 3 },
  rogue: { scores: s(10, 15, 13, 12, 8, 14), attack: 'dex', casting: 'dex', proficient: ['dex', 'cha'], weaponDie: 6, hpPerLevel: 5, mpPerLevel: 3 },
  cleric: { scores: s(14, 10, 13, 8, 15, 12), attack: 'str', casting: 'wis', proficient: ['wis', 'cha'], weaponDie: 6, hpPerLevel: 5, mpPerLevel: 4 },
  bard: { scores: s(8, 14, 13, 12, 10, 15), attack: 'dex', casting: 'cha', proficient: ['cha', 'dex'], weaponDie: 6, hpPerLevel: 5, mpPerLevel: 4 },
  wizard: { scores: s(8, 14, 13, 15, 12, 10), attack: 'int', casting: 'int', proficient: ['int', 'wis'], weaponDie: 6, hpPerLevel: 4, mpPerLevel: 5 },
  warlock: { scores: s(8, 14, 13, 12, 10, 15), attack: 'cha', casting: 'cha', proficient: ['cha', 'con'], weaponDie: 6, hpPerLevel: 5, mpPerLevel: 5 }
};

const rulesFor = (classId: ExpandedClassId): ClassRules => CLASS_RULES[classId] || CLASS_RULES.fighter;

// ---------------------------------------------------------------- point buy (27 points, 8-15)

export const POINT_BUY_BUDGET = 27;
export const POINT_BUY_MIN = 8;
export const POINT_BUY_MAX = 15;
const POINT_COST: Record<number, number> = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };

export const pointBuySpent = (scores: AbilityScores): number =>
  ABILITY_KEYS.reduce((sum, k) => sum + (POINT_COST[scores[k]] ?? 0), 0);

export const canRaise = (scores: AbilityScores, key: AbilityKey): boolean =>
  scores[key] < POINT_BUY_MAX &&
  pointBuySpent({ ...scores, [key]: scores[key] + 1 }) <= POINT_BUY_BUDGET;

export const canLower = (scores: AbilityScores, key: AbilityKey): boolean => scores[key] > POINT_BUY_MIN;

// ---------------------------------------------------------------- bonuses

export const mod = (score: number | undefined): number => DiceEngine.getAbilityModifier(score ?? 10);

export const proficiencyBonus = (level: number): number => 2 + Math.floor((Math.max(1, level) - 1) / 4);

export const isProficient = (classId: ExpandedClassId, key: AbilityKey): boolean =>
  rulesFor(classId).proficient.includes(key);

/** Bonus on an ability check or saving throw. */
export const checkBonus = (hero: Hero, key: AbilityKey): number =>
  mod(hero.abilities?.[key]) + (isProficient(hero.classId, key) ? proficiencyBonus(hero.level) : 0) + (powerOf(hero).checks?.[key] || 0);

export const saveBonus = (hero: Hero, key: AbilityKey): number => checkBonus(hero, key) + (powerOf(hero).saves || 0);

/** What a skill really costs this hero. */
export const skillCost = (hero: Hero, skill: { mpCost: number }): number =>
  Math.max(Math.min(1, skill.mpCost), skill.mpCost - (powerOf(hero).mpSave || 0));

export const attackBonus = (hero: Hero): number =>
  mod(hero.abilities?.[rulesFor(hero.classId).attack]) + proficiencyBonus(hero.level);

export const castingMod = (hero: Hero): number => mod(hero.abilities?.[rulesFor(hero.classId).casting]);

export const spellAttackBonus = (hero: Hero): number => castingMod(hero) + proficiencyBonus(hero.level);

export const spellSaveDC = (hero: Hero): number => 8 + spellAttackBonus(hero);

export const weaponDie = (hero: Hero): number => rulesFor(hero.classId).weaponDie + (hero.equippedWeapon?.twoHanded ? 2 : 0);

/** Monsters have no ability scores, so their bonuses come from attack power. */
export const enemyAttackBonus = (enemy: Enemy): number => 2 + Math.floor(enemy.atk / 2);
export const enemySaveBonus = (enemy: Enemy): number => Math.floor(enemy.atk / 3) + (enemy.isBoss ? 2 : 0);
export const enemySaveDC = (enemy: Enemy): number => 8 + 2 + Math.floor(enemy.atk / 3);

// ---------------------------------------------------------------- conditions

const has = (t: { statusEffects?: StatusEffect[] }, type: StatusEffectType): boolean =>
  (t.statusEffects || []).some(e => e.type === type);
export const hasStatus = has;

/** Poisoned, cursed, frightened or badly hurt creatures attack with disadvantage. */
export const attacksWithDisadvantage = (t: { statusEffects?: StatusEffect[] }): boolean =>
  (!('classId' in t && powerOf(t as Hero).steady) && (has(t, 'poison') || has(t, 'feared'))) || has(t, 'cursed') || has(t, 'exhausted') ||
  has(t, 'injury_fractured_arm') || has(t, 'injury_concussion');

/** Attacks against a creature that cannot defend itself have advantage. */
export const grantsAdvantage = (t: { statusEffects?: StatusEffect[]; isBroken?: boolean }): boolean =>
  !!t.isBroken || has(t, 'frozen') || has(t, 'stunned');

export const attackStatusBonus = (t: { statusEffects?: StatusEffect[] }): number =>
  (has(t, 'blessed') ? 2 : 0) + (has(t, 'inspired') ? 1 : 0) + (has(t, 'well_fed') ? 1 : 0) - (has(t, 'malnourished') ? 1 : 0);

export const damageStatusBonus = (t: { statusEffects?: StatusEffect[] }): number =>
  (t.statusEffects || []).reduce(
    (sum, e) => (e.type === 'inspired' || e.type === 'dragon_fury' ? sum + (e.power || 2) : sum), 0
  );

export const effectiveAC = (t: { ac: number; statusEffects?: StatusEffect[]; traits?: string[]; stance?: string; isBroken?: boolean }): number => {
  const guard = (t.statusEffects || []).find(e => e.type === 'guard');
  return (t.ac || 10) + (guard ? guard.power : 0) + (t.stance === 'vanish' ? 5 : 0) + (t.traits?.includes('flying') && !t.isBroken && !['slowed', 'frozen', 'stunned'].some(s => has(t, s as StatusEffectType)) ? 3 : 0) - (has(t, 'slowed') ? 2 : 0) - (has(t, 'shocked') ? 2 : 0) - (has(t, 'corrosion') ? 2 : 0);
};

const DOT: { type: StatusEffectType; icon: string; en: string; th: string }[] = [
  { type: 'burning', icon: '🔥', en: 'burning', th: 'ไฟเผาไหม้' },
  { type: 'poison', icon: '🧪', en: 'poison', th: 'พิษ' },
  { type: 'bleeding', icon: '🩸', en: 'bleeding', th: 'เลือดไหล' },
  { type: 'corrosion', icon: '🧫', en: 'acid', th: 'กรดกัดกร่อน' }
];

export const logEntry = (type: CombatLogEntry['type'], textEn: string, textTh: string): CombatLogEntry => ({
  id: Math.random().toString(36).slice(2), type, textEn, textTh, timestamp: Date.now()
});

/** Applies every damage-over-time effect once. Call at the start of the creature's turn. */
export function tickDamageOverTime(
  t: { hp: number; maxHp: number; statusEffects?: StatusEffect[] },
  nameEn: string,
  nameTh: string
): CombatLogEntry[] {
  const logs: CombatLogEntry[] = [];
  for (const dot of DOT) {
    const effect = (t.statusEffects || []).find(e => e.type === dot.type);
    if (!effect || t.hp <= 0) continue;
    const dmg = effect.power || 3;
    t.hp = Math.max(0, t.hp - dmg);
    logs.push(logEntry(
      'damage',
      `${dot.icon} ${nameEn} takes ${dmg} ${dot.en} damage (${t.hp}/${t.maxHp} HP)`,
      `${dot.icon} ${nameTh} เสีย ${dmg} HP จาก${dot.th} (เหลือ ${t.hp}/${t.maxHp} HP)`
    ));
  }
  return logs;
}

export function countDownStatuses(t: { statusEffects?: StatusEffect[] }): void {
  t.statusEffects = (t.statusEffects || [])
    .map(e => ({ ...e, duration: e.duration - 1 }))
    .filter(e => e.duration > 0);
}

// ---------------------------------------------------------------- damage types

export type ElementResult = 'normal' | 'weak' | 'resist' | 'immune';

export function elementMultiplier(enemy: Enemy, element?: ElementalType): { mult: number; result: ElementResult } {
  const type = element || 'physical';
  if (enemy.immunities?.includes(type)) return { mult: 0, result: 'immune' };
  if (enemy.weaknesses?.includes(type)) return { mult: 1.5, result: 'weak' };
  if (enemy.resistances?.includes(type)) return { mult: 0.5, result: 'resist' };
  return { mult: 1, result: 'normal' };
}

/** Every blow against a monster lands here: element, stance, shell, barrier, then HP. */
export function wound(enemy: Enemy, amount: number, element?: ElementalType): { dealt: number; soaked: number; result: ElementResult } {
  const { mult, result } = elementMultiplier(enemy, element);
  const shell = enemy.traits?.includes('shell') && !enemy.isBroken && (element || 'physical') === 'physical' ? 0.65 : 1;
  let dmg = Math.floor(amount * mult * shell * (enemy.isBroken ? 1.5 : 1) * (has(enemy, 'marked') ? 1.25 : 1) * (1 + 0.05 * (enemy.known || 0)));
  if (mult > 0) dmg = Math.max(1, dmg);
  const soaked = Math.min(enemy.barrier || 0, dmg);
  enemy.barrier = (enemy.barrier || 0) - soaked;
  enemy.hp = Math.max(0, enemy.hp - (dmg - soaked));
  enemy.lastHit = element || 'physical';
  return { dealt: dmg - soaked, soaked, result };
}

// ---------------------------------------------------------------- gear

const armorClassOf = (item?: Item): number =>
  !item ? 0 : item.type === 'armor' || item.type === 'shield' ? (item.acBonus ?? Math.ceil((item.defBonus || 0) / 2)) : (item.acBonus ?? 0);

export type GearSlot = 'weapon' | 'shield' | 'armor' | 'helmet' | 'boots' | 'ring' | 'accessory';
export const GEAR_SLOTS: GearSlot[] = ['weapon', 'shield', 'armor', 'helmet', 'boots', 'ring', 'accessory'];

const BODY: Record<GearSlot, keyof Hero['equipment']> = {
  weapon: 'mainHand', shield: 'offHand', armor: 'chest', helmet: 'head', boots: 'feet', ring: 'ring1', accessory: 'accessory'
};
/** Three slots also have a short name on the character. */
const SHORT: Partial<Record<GearSlot, 'equippedWeapon' | 'equippedArmor' | 'equippedAccessory'>> = {
  weapon: 'equippedWeapon', armor: 'equippedArmor', accessory: 'equippedAccessory'
};

export const gearSlot = (item: Item): GearSlot | null => (GEAR_SLOTS as string[]).includes(item.type) ? (item.type as GearSlot) : null;

export const gearIn = (hero: Hero, slot: GearSlot): Item | undefined => {
  const short = SHORT[slot];
  return short ? hero[short] : hero.equipment?.[BODY[slot]];
};

function applyGear<T extends Hero>(hero: T, item: Item | undefined, sign: 1 | -1): void {
  if (!item) return;
  hero.atk += sign * (item.atkBonus || 0);
  hero.def += sign * (item.defBonus || 0);
  hero.ac += sign * armorClassOf(item);
}

/**
 * Puts an item on (or takes a slot off when item is undefined) and moves the
 * bonuses with it. Returns the new character and whatever came off: a two-handed
 * weapon and a shield cannot be used together, so one pushes the other out.
 */
export function changeGear<T extends Hero>(hero: T, slotType: GearSlot, item?: Item): { hero: T; removed?: Item; alsoRemoved?: Item } {
  const next: T = { ...hero, equipment: { ...(hero.equipment || {}) } };
  const put = (slot: GearSlot, worn?: Item): Item | undefined => {
    const off = gearIn(next, slot);
    applyGear(next, off, -1);
    applyGear(next, worn, 1);
    if (SHORT[slot]) (next as any)[SHORT[slot]!] = worn;
    next.equipment[BODY[slot]] = worn;
    return off;
  };
  const removed = put(slotType, item ? { ...item, quantity: 1 } : undefined);
  let alsoRemoved: Item | undefined;
  if (item && slotType === 'weapon' && item.twoHanded) alsoRemoved = put('shield');
  if (item && slotType === 'shield' && gearIn(next, 'weapon')?.twoHanded) alsoRemoved = put('weapon');
  return { hero: syncPowers(next), removed, alsoRemoved };
}

const sameGear = (a: Item, b: Item): boolean =>
  a.id === b.id && (a.atkBonus || 0) === (b.atkBonus || 0) && (a.defBonus || 0) === (b.defBonus || 0);

/** Adds to a bag without mutating it. Forged gear never stacks with plain gear. */
export function addToBag(bag: Item[], item: Item, quantity = 1): Item[] {
  const i = bag.findIndex(x => sameGear(x, item));
  if (i === -1) return [...bag, { ...item, quantity }];
  return bag.map((x, idx) => (idx === i ? { ...x, quantity: (x.quantity || 1) + quantity } : x));
}

export function takeFromBag(bag: Item[], itemId: string, match?: Item): Item[] {
  let i = match ? bag.findIndex(x => sameGear(x, match)) : -1;
  if (i === -1) i = bag.findIndex(x => x.id === itemId);
  if (i === -1) return bag;
  return (bag[i].quantity || 1) > 1
    ? bag.map((x, idx) => (idx === i ? { ...x, quantity: (x.quantity || 1) - 1 } : x))
    : bag.filter((_, idx) => idx !== i);
}

// ---------------------------------------------------------------- character creation

export interface StartingStats { abilities: AbilityScores; maxHp: number; maxMp: number; atk: number; def: number; ac: number }

/**
 * Class base values assume the class's suggested scores, so a different
 * point-buy spread moves HP, MP and AC the way it would at the table.
 */
export function startingStats(
  classDef: { id: ExpandedClassId; baseHp: number; baseMp: number; baseAtk: number; baseDef: number; baseAc: number },
  raceId: RaceId,
  bought: AbilityScores,
  racial: Partial<AbilityScores>,
  weapon?: Item
): StartingStats {
  const rules = rulesFor(classDef.id);
  const abilities = Object.fromEntries(
    ABILITY_KEYS.map(k => [k, bought[k] + (racial[k] || 0)])
  ) as unknown as AbilityScores;
  const heavyArmor = classDef.baseAc >= 16;
  const dexShift = heavyArmor ? 0 : mod(abilities.dex) - mod(rules.scores.dex);
  const castShift = mod(abilities[rules.casting]) - mod(rules.scores[rules.casting]);
  return {
    abilities,
    maxHp: classDef.baseHp + 2 * (mod(abilities.con) - mod(rules.scores.con)),
    maxMp: Math.max(4, classDef.baseMp + 2 * castShift),
    atk: classDef.baseAtk + (weapon?.atkBonus || 0),
    def: classDef.baseDef,
    ac: classDef.baseAc + dexShift + (raceId === 'dwarf' || raceId === 'dragonborn' ? 1 : 0)
  };
}

// ---------------------------------------------------------------- levelling

export function gainXp<T extends Hero>(hero: T, amount: number): { hero: T; levels: number } {
  const next: T = { ...hero, xp: hero.xp + amount };
  let levels = 0;
  while (next.nextXp > 0 && next.xp >= next.nextXp) {
    const rules = rulesFor(next.classId);
    next.xp -= next.nextXp;
    next.nextXp = Math.floor(next.nextXp * 1.5);
    next.level += 1;
    levels += 1;
    const hpUp = Math.max(1, rules.hpPerLevel + mod(next.abilities?.con));
    next.maxHp += hpUp;
    next.maxMp += rules.mpPerLevel;
    next.atk += 1;
    if (next.level % 3 === 0) next.def += 1;
    if ('gold' in next) (next as unknown as PlayerStats).skillPoints = ((next as unknown as PlayerStats).skillPoints || 0) + 1;
    if (!next.isDowned) {
      next.hp = next.maxHp;
      next.mp = next.maxMp;
    }
  }
  return { hero: next, levels };
}

/** Full night's sleep: everything back, short-lived afflictions gone. */
export function restHero<T extends Hero>(hero: T): T {
  return {
    ...hero, hp: hero.maxHp, mp: hero.maxMp, isDowned: false, guarding: false,
    statusEffects: (hero.statusEffects || []).filter(e => e.type.startsWith('injury_') || e.type === 'well_fed'),
    deathSaves: undefined
  };
}
