/** Shared conditions and small builders for writing story scenes. */

import { Consequence, GameSaveData, SceneBackgroundType, StoryBeat, StoryChoice, StoryNode } from '../types/game';

export type Check = (s: GameSaveData) => boolean;

// A locked choice stays visible with the reason, so players know what to aim for.
export const seen = (id: string): Check => s => s.visitedNodes.includes(id);
export const flag = (name: string): Check => s => !!s.storyFlags[name];
export const not = (check: Check): Check => s => !check(s);
export const any = (...checks: Check[]): Check => s => checks.some(c => c(s));
export const all = (...checks: Check[]): Check => s => checks.every(c => c(s));
export const has = (itemId: string): Check => s => s.inventory.some(i => i.id === itemId);
export const rep = (faction: string, min: number): Check => s => (s.reputation[faction] || 0) >= min;
export const withParty = (id: string): Check => s => s.party.some(c => c.id === id);

export const chapter1Done = any(seen('chapter_1_complete'), seen('boss_victory_scene'), flag('chapter1Cleared'));
export const chapter2Done = any(seen('ch2_citadel_cleansed'), flag('chapter2Cleared'));
export const chapter3Done = any(seen('lich_crypt_victory'), flag('chapter3Cleared'));

export const needs = (ok: Check, en: string, th: string) => (s: GameSaveData) => (ok(s) ? null : { en, th });

export const notRecruited = (id: string): Check => s => ![...s.party, ...s.waitingCompanions].some(c => c.id === id);

/** Knows that the crystals are pieces of one living star. */
export const knowsStar = any(flag('starTruth'), s =>
  ['heardCrystal', 'readStarChart', 'malakorTruth', 'wardenTruth', 'hasLedger', 'corinTomb', 'lichLetter', 'sawShepherd', 'heardElderSing'].filter(f => s.storyFlags[f]).length >= 2);
export const hasShard = not(any(flag('shardSold'), flag('shardGiven')));
export const hasHeart = not(any(flag('heartCracked'), flag('heartGiven'), flag('heartAbsorbed'), flag('pactMalakor')));
/** Tomas is alive and still a friend. */
export const tomasFriend = not(flag('abandonedTomas'));

type Text = [en: string, th: string];
type Extra = Partial<StoryChoice>;

export const beat = (text: Text, effects?: Consequence): StoryBeat => ({ outcomeEn: text[0], outcomeTh: text[1], effects });

export const go = (id: string, text: Text, nextNodeId: string, result?: StoryBeat, extra: Extra = {}): StoryChoice =>
  ({ id, textEn: text[0], textTh: text[1], type: 'narrative', nextNodeId, ...result, ...extra });

export const fight = (id: string, text: Text, combatEnemyIds: string[], nextNodeId: string, extra: Extra = {}): StoryChoice =>
  ({ id, textEn: text[0], textTh: text[1], type: 'combat', combatEnemyId: combatEnemyIds[0], combatEnemyIds, nextNodeId, ...extra });

const ABILITY: Record<string, Text> = {
  str: ['Strength', 'พละกำลัง'], dex: ['Dexterity', 'ความคล่องแคล่ว'], con: ['Constitution', 'ความทนทาน'],
  int: ['Intelligence', 'สติปัญญา'], wis: ['Wisdom', 'ปัญญาญาณ'], cha: ['Charisma', 'เสน่ห์']
};

export const roll = (
  id: string, text: Text, ability: 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha', dc: number,
  onSuccessNodeId: string, onFailureNodeId: string, after?: StoryChoice['after'], extra: Extra = {}
): StoryChoice => ({
  id, textEn: `[${ABILITY[ability][0]}] ${text[0]}`, textTh: `[${ABILITY[ability][1]}] ${text[1]}`, type: 'roll', tag: `[${ability.toUpperCase()} DC ${dc}]`,
  rollRequest: { id: `roll_${id}`, reasonEn: text[0], reasonTh: text[1], abilityKey: ability, dc, onSuccessNodeId, onFailureNodeId },
  after, ...extra
});

const SPEAKERS: Record<string, [string, string, string]> = {
  dm: ['Dungeon Master', 'ผู้ดำเนินเรื่องราว', '📜'],
  elder: ['Elder Oakhaven', 'ผู้เฒ่าโอ๊คฮาเวน', '🧙‍♂️'],
  barnaby: ['Barnaby the Merchant', 'พ่อค้าบาร์นาบี', '💰'],
  marta: ['Marta', 'มาร์ธา', '👵'],
  tomas: ['Tomas', 'โทมัส', '🏹'],
  aria: ['Aria', 'อาเรีย', '🛡️'], kael: ['Kaelen Swiftwind', 'เคลเลน สวิฟต์วินด์', '🔮'], mira: ['Mira Shadowfoot', 'มิร่า ชาโดว์ฟุต', '🗡️'],
  boran: ['Boran Stoneheart', 'โบราน สโตนฮาร์ต', '🧔'], lyra: ['Lyra the Scarlet Witch', 'ไลรา แม่มดชาด', '🧙‍♀️'], eldor: ['Eldor', 'เอลดอร์', '⏳'],
  grok: ['Grok', 'กร็อก', '🪓'], roland: ['Roland', 'โรแลนด์', '🔥'],
  warden: ['The Hollow Warden', 'ผู้พิทักษ์กลวงเปล่า', '👑'],
  malakor: ['Arch-Mage Malakor', 'มหาจอมเวทมาลาคอร์', '☠️'],
  lich: ["Mal'Zul the Lich", 'มัลซูล ลิชคิง', '💀'],
  star: ['The Starving Star', 'ดวงดาวผู้หิวโหย', '🌟']
};

export const scene = (
  id: string, chapter: number, name: Text, speaker: keyof typeof SPEAKERS,
  look: [SceneBackgroundType, StoryNode['weather'], StoryNode['bgmMood']], text: Text, choices: StoryChoice[], extra: Partial<StoryNode> = {}
): StoryNode => ({
  id, act: Math.min(chapter, 4), chapter, sceneNameEn: name[0], sceneNameTh: name[1],
  speakerEn: SPEAKERS[speaker][0], speakerTh: SPEAKERS[speaker][1], speakerPortrait: SPEAKERS[speaker][2],
  narrationEn: text[0], narrationTh: text[1], background: look[0], weather: look[1], bgmMood: look[2], choices, ...extra
});

/** Bosses that stand alone are tuned for a full party: a small band meets a weaker one, a big band meets company. */
export const forBand = (hp: (s: GameSaveData) => number) => (s: GameSaveData) => hp(s) * ([0.4, 0.6, 0.85][s.party.length] ?? 1);
