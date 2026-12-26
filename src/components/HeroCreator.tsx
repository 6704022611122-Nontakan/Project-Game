import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AbilityScores, BackgroundId, ExpandedClassId, Language, PixelCharacterConfig, PlayerStats, Power, RaceId } from '../types/game';
import { CLASSES } from '../data/classes';
import { RACES } from '../data/races';
import { BACKGROUNDS } from '../data/backgrounds';
import { GAME_ITEMS } from '../data/items';
import { CLASS_SKILL_TREES, knownSkillIds } from '../data/skillTrees';
import { FOLK_SKILLS, SPECIALISATIONS } from '../data/skillTreesExtra';
import { BACKGROUND_POWERS, DIFFICULTIES, Difficulty, FOLK_POWERS, KITS, MOTIVES, TEMPERS } from '../data/origins';
import { ORIGIN_SCENES, originNodeId } from '../data/storyOrigins';
import { ABILITY_KEYS, CLASS_RULES, POINT_BUY_BUDGET, canLower, canRaise, changeGear, isProficient, pointBuySpent, startingStats } from '../engine/rules';
import { dressed } from '../art/dress';
import { describePower, syncPowers } from '../engine/powers';
import { DiceEngine } from '../engine/diceEngine';
import { soundManager } from '../audio/audioManager';
import { PixelCharacterCustomizer, PRESET_OPTIONS } from './PixelCharacterCustomizer';
import { PixelCharacterRenderer } from './PixelCharacterRenderer';
import { Portrait } from './Portrait';

export interface NewGameSetup { kitId: string; motiveId: string; difficulty: Difficulty }

interface HeroCreatorProps {
  language: Language;
  onCancel: () => void;
  onStart: (hero: PlayerStats, setup: NewGameSetup) => void;
}

const CLASS_LOOK: Record<ExpandedClassId, string> = {
  fighter: 'knight', paladin: 'knight', barbarian: 'dwarf', ranger: 'ranger', rogue: 'rogue', wizard: 'wizard', warlock: 'witch', cleric: 'sage', bard: 'torchbearer'
};
const ABILITY_NAMES: Record<keyof AbilityScores, [string, string]> = {
  str: ['Strength', 'พละกำลัง'], dex: ['Dexterity', 'คล่องตัว'], con: ['Constitution', 'ความอึด'], int: ['Intelligence', 'ปัญญา'], wis: ['Wisdom', 'ปรีชาญาณ'], cha: ['Charisma', 'เสน่ห์']
};
const NAMES = ['Valen', 'Garrick', 'Valeria', 'Corvus', 'Rowan', 'Brynn', 'Dorin', 'Seraphina', 'Theron', 'Elowen', 'Althea', 'Morrigan', 'Isen', 'Petra', 'Oswin', 'Nerys'];
const STEPS: [string, string][] = [['Folk', 'เผ่า'], ['Class', 'อาชีพ'], ['Abilities', 'ค่าพลัง'], ['Past', 'อดีต'], ['Heart', 'ตัวตน'], ['Start', 'เริ่มต้น'], ['Look', 'หน้าตา']];

const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];
const plain = (name: string) => name.replace(/\s*\([^)]*\)/, '');

/** 4d6, drop the lowest, six times. */
const rollScores = () => Array.from({ length: 6 }, () => {
  const d = Array.from({ length: 4 }, () => DiceEngine.rollDie(6)).sort((a, b) => b - a);
  return d[0] + d[1] + d[2];
}).sort((a, b) => b - a);

/** The best roll goes where the class wants it. */
const assign = (rolls: number[], classId: ExpandedClassId): AbilityScores => {
  const want = CLASS_RULES[classId].scores;
  const order = [...ABILITY_KEYS].sort((a, b) => want[b] - want[a]);
  return Object.fromEntries(order.map((k, i) => [k, rolls[i]])) as unknown as AbilityScores;
};

const Perks: React.FC<{ power?: Power; language: Language }> = ({ power, language }) => (
  <ul className="flex flex-col gap-0.5 text-sm text-emerald-200">
    {describePower(power, language).map(l => <li key={l}>• {l}</li>)}
  </ul>
);

const Card: React.FC<{ chosen: boolean; onClick: () => void; icon: React.ReactNode; title: string; note?: string; children?: React.ReactNode }> = ({ chosen, onClick, icon, title, note, children }) => (
  <button type="button" aria-pressed={chosen} onClick={() => { soundManager.playClick(); onClick(); }}
    className={`text-left p-3 border-2 flex gap-3 items-start cursor-pointer ${chosen ? 'bg-[#4a2509] border-amber-300 text-amber-50' : 'bg-[#170c06] border-[#452814] text-stone-200 hover:border-amber-600'}`}>
    <span className="text-2xl shrink-0">{icon}</span>
    <span className="min-w-0 flex flex-col gap-1">
      <span className="text-sm font-bold">{title}</span>
      {note && <span className="text-xs text-stone-300 leading-relaxed">{note}</span>}
      {children}
    </span>
  </button>
);

const CHOSEN: Record<string, string> = { sword_shield: 'iron_sword', bow: 'recurve_bow', dagger: 'rogue_daggers', staff_aether: 'apprentice_staff', battleaxe: 'woodcutters_axe' };

export const HeroCreator: React.FC<HeroCreatorProps> = ({ language, onCancel, onStart }) => {
  const th = language === 'th', k = th ? 1 : 0;
  const [step, setStep] = useState(0);
  const [raceId, setRaceId] = useState<RaceId>('human');
  const [classId, setClassId] = useState<ExpandedClassId>('fighter');
  const [backgroundId, setBackgroundId] = useState<BackgroundId>('farmer');
  const [temperId, setTemperId] = useState('brave');
  const [motiveId, setMotiveId] = useState('sibling');
  const [kitId, setKitId] = useState('fighter');
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const [name, setName] = useState('Valen');
  const [bought, setBought] = useState<AbilityScores>(CLASS_RULES.fighter.scores);
  const [rolls, setRolls] = useState<number[] | null>(null);
  const [rollsLeft, setRollsLeft] = useState(3);
  const [swap, setSwap] = useState<keyof AbilityScores | null>(null);
  const [showAll, setShowAll] = useState(false);

  // A new step starts at its top
  const panel = useRef<HTMLDivElement>(null), isFirst = useRef(true);
  useEffect(() => { if (isFirst.current) isFirst.current = false; else panel.current?.scrollIntoView({ block: 'start' }); }, [step]);

  const dress = (race: RaceId, cls: ExpandedClassId, from: PixelCharacterConfig): PixelCharacterConfig => {
    const look = PRESET_OPTIONS.find(o => o.id === CLASS_LOOK[cls]) || PRESET_OPTIONS[0];
    const folk = RACES[race].defaultPixelConfig;
    return { ...from, feature: folk?.feature, skinTone: folk?.skinTone || from.skinTone, presetId: look.id as PixelCharacterConfig['presetId'], heldItem: look.held as PixelCharacterConfig['heldItem'], headwear: look.head as PixelCharacterConfig['headwear'], outfit: look.outfit as PixelCharacterConfig['outfit'] };
  };
  const [look, setLook] = useState<PixelCharacterConfig>(() => dress('human', 'fighter', RACES.human.defaultPixelConfig || {
    presetId: 'knight', hairStyle: 'short', hairColor: '#b45309', skinTone: '#fed7aa', headwear: 'none', outfit: 'plate_armor', heldItem: 'sword_shield'
  }));

  const race = RACES[raceId], cls = CLASSES[classId], past = BACKGROUNDS[backgroundId];
  // The weapon chosen on the looks page is the one really carried; the usual one for the class otherwise
  const usual = PRESET_OPTIONS.find(o => o.id === CLASS_LOOK[classId])?.held;
  const weapon = GAME_ITEMS[(look.heldItem !== usual && CHOSEN[look.heldItem]) || cls.startingWeaponId] || GAME_ITEMS.iron_sword;

  const chooseRace = (id: RaceId) => { setRaceId(id); setLook(l => dress(id, classId, { ...l, ...RACES[id].defaultPixelConfig })); };
  const chooseClass = (id: ExpandedClassId) => { setClassId(id); setBought(rolls ? assign(rolls, id) : CLASS_RULES[id].scores); setLook(l => dress(raceId, id, l)); };

  const hero = useMemo<PlayerStats>(() => {
    const stats = startingStats(cls, raceId, bought, race.abilityBonuses, weapon);
    const armor = GAME_ITEMS[cls.startingArmorId] || GAME_ITEMS.leather_armor;
    // Whoever is drawn with a shield owns one
    const armed = (h: PlayerStats) => (look.heldItem === 'sword_shield' && !weapon.twoHanded ? changeGear(h, 'shield', GAME_ITEMS.oak_round).hero : h);
    return armed(syncPowers<PlayerStats>({
      id: 'player', name: name.trim() || (th ? 'วาเลน' : 'Valen'), raceId, classId, backgroundId, temperId, level: 1,
      hp: stats.maxHp, maxHp: stats.maxHp, mp: stats.maxMp, maxMp: stats.maxMp, atk: stats.atk, def: stats.def, ac: stats.ac,
      skillPoints: 1, skillRanks: {}, trainingCompleted: [],
      learnedSkillIds: [...knownSkillIds({ classId }), ...(FOLK_SKILLS[raceId] ? [FOLK_SKILLS[raceId].id] : [])],
      xp: 0, nextXp: 100, gold: 30 + past.startingBonusGold + (raceId === 'human' ? 10 : 0), abilities: stats.abilities,
      guarding: false, isDowned: false, statusEffects: [], equipment: { mainHand: weapon, chest: armor }, equippedWeapon: weapon, equippedArmor: armor,
      formation: cls.preferredFormation, portrait: race.icon, pixelConfig: look, aetherResonance: 10, uniqueKnowledge: [(th ? past.uniqueKnowledgeTh : past.uniqueKnowledgeEn) || '']
    }));
  }, [raceId, classId, backgroundId, temperId, bought, look, name, th]);

  const surprise = () => {
    soundManager.playDiceRoll();
    const r = pick(Object.keys(RACES) as RaceId[]), c = pick(Object.keys(CLASSES) as ExpandedClassId[]);
    setRaceId(r); setClassId(c); setRolls(null); setBought(CLASS_RULES[c].scores); setBackgroundId(pick(Object.keys(BACKGROUNDS) as BackgroundId[]));
    setTemperId(pick(TEMPERS).id); setMotiveId(pick(MOTIVES).id); setKitId(pick(KITS).id); setName(pick(NAMES));
    setLook(dress(r, c, {
      ...(RACES[r].defaultPixelConfig || look), soft: Math.random() < 0.5, hairStyle: pick(['short', 'ponytail', 'wild', 'beard_long', 'bald'] as const),
      hairColor: pick(['#b45309', '#fef08a', '#dc2626', '#1c1917', '#f1f5f9', '#78350f']), eyes: pick(['#6a4a2a', '#4a7a9a', '#3a8a5a', '#8a6ac8'])
    }));
    setStep(6);
  };

  const roll = () => {
    if (rollsLeft <= 0) return;
    soundManager.playDiceRoll();
    const next = rollScores();
    setRolls(next); setRollsLeft(n => n - 1); setBought(assign(next, classId)); setSwap(null);
  };
  const tapRolled = (key: keyof AbilityScores) => {
    soundManager.playClick();
    if (!swap) { setSwap(key); return; }
    setBought(b => ({ ...b, [swap]: b[key], [key]: b[swap] }));
    setSwap(null);
  };

  const starters = CLASS_SKILL_TREES[classId].filter(n => hero.learnedSkillIds!.includes(n.id));
  const pasts = Object.values(BACKGROUNDS).filter(b => showAll || race.recommendedBackgrounds.includes(b.id) || b.id === backgroundId);
  const kit = KITS.find(x => x.id === kitId)!;
  const isLast = step === STEPS.length - 1;
  const begin = () => { soundManager.playLevelUp(); onStart(hero, { kitId, motiveId, difficulty }); };

  return (
    <div ref={panel} className="w-full pixel-box-wood border-4 border-[#120803] p-4 sm:p-6 shadow-2xl flex flex-col gap-5 text-left animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-amber-100">{th ? 'สร้างตัวละคร' : 'Create your hero'}</h2>
        <div className="flex gap-2">
          <button type="button" onClick={surprise} className="pixel-btn-wood px-3 py-2 text-sm text-amber-100 cursor-pointer">🎲 {th ? 'สุ่มทั้งตัว' : 'Surprise me'}</button>
          <button type="button" onClick={() => { soundManager.playClick(); onCancel(); }} className="pixel-btn-wood px-3 py-2 text-sm text-stone-200 cursor-pointer">{th ? 'ยกเลิก' : 'Cancel'}</button>
        </div>
      </div>

      <nav className="grid grid-cols-4 sm:grid-cols-7 gap-1.5" aria-label={th ? 'ขั้นตอน' : 'Steps'}>
        {STEPS.map((s, i) => (
          <button key={s[0]} type="button" aria-current={step === i ? 'step' : undefined} onClick={() => { soundManager.playClick(); setStep(i); }}
            className={`py-2 text-sm border-b-4 cursor-pointer ${step === i ? 'border-amber-300 text-amber-100 font-bold bg-[#3a1f0e]' : 'border-[#452814] text-stone-300 hover:text-amber-100'}`}>{s[k]}</button>
        ))}
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_250px] gap-5 items-start">
        <div className="min-w-0 flex flex-col gap-4 order-2 lg:order-1">
          {step === 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {Object.values(RACES).map(r => (
                <Card key={r.id} chosen={raceId === r.id} onClick={() => chooseRace(r.id)} icon={r.icon} title={plain(th ? r.nameTh : r.nameEn)}
                  note={Object.entries(r.abilityBonuses).map(([a, n]) => `${a.toUpperCase()} +${n}`).join('  ')}>
                  <Perks power={FOLK_POWERS[r.id]} language={language} />
                  {FOLK_SKILLS[r.id] && <span className="text-sm text-orange-200">{FOLK_SKILLS[r.id].icon} {th ? `สกิลติดตัว: ${FOLK_SKILLS[r.id].nameFallbackTh}` : `Born with: ${FOLK_SKILLS[r.id].nameFallbackEn}`}</span>}
                </Card>
              ))}
            </div>
          )}

          {step === 1 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {Object.values(CLASSES).map(c => (
                  <Card key={c.id} chosen={classId === c.id} onClick={() => chooseClass(c.id)} icon={c.icon} title={plain(th ? c.nameTh : c.nameEn)} note={th ? c.roleTh : c.roleEn}>
                    {race.recommendedClasses.includes(c.id) && <span className="text-xs text-emerald-300">★ {th ? `เข้ากับเผ่า${plain(race.nameTh)}` : `Suits a ${plain(race.nameEn)}`}</span>}
                  </Card>
                ))}
              </div>
              <div className="p-4 bg-[#120904] border-2 border-[#452814] flex flex-col gap-4">
                <div>
                  <h3 className="text-sm font-bold text-amber-300 mb-2">{th ? 'สกิลเริ่มต้น' : 'You start with'}</h3>
                  <ul className="grid sm:grid-cols-2 gap-2">{starters.map(s => <li key={s.id} className="text-sm text-stone-200">{s.icon} <b className="text-amber-50">{plain(th ? s.nameFallbackTh : s.nameFallbackEn)}</b> {th ? s.descFallbackTh : s.descFallbackEn}</li>)}</ul>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-amber-300 mb-2">{th ? 'เลเวล 3 เลือกเส้นทางได้หนึ่งสาย' : 'At level 3 you choose one path'}</h3>
                  <ul className="grid sm:grid-cols-2 gap-2">{SPECIALISATIONS.filter(s => s.classId === classId).map(s => <li key={s.id} className="text-sm text-stone-200">{s.icon} <b className="text-amber-50">{s.name[k]}</b> {s.text[k]}<Perks power={s.power} language={language} /></li>)}</ul>
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" aria-pressed={!rolls} onClick={() => { soundManager.playClick(); setRolls(null); setSwap(null); setBought(CLASS_RULES[classId].scores); }}
                  className={`px-3 py-2 border-2 text-sm cursor-pointer ${!rolls ? 'bg-amber-600 border-amber-300 text-stone-950 font-bold' : 'bg-[#170c06] border-[#452814] text-stone-200'}`}>{th ? 'แบ่งแต้มเอง' : 'Point buy'}</button>
                <button type="button" disabled={rollsLeft === 0} onClick={roll}
                  className={`px-3 py-2 border-2 text-sm cursor-pointer disabled:cursor-not-allowed ${rolls ? 'bg-amber-600 border-amber-300 text-stone-950 font-bold' : 'bg-[#170c06] border-[#452814] text-stone-200'}`}>🎲 {th ? `ทอยลูกเต๋า (เหลือ ${rollsLeft} ครั้ง)` : `Roll 4d6 (${rollsLeft} left)`}</button>
                {!rolls && <span className="text-sm text-amber-200 ml-auto">{th ? 'แต้มเหลือ' : 'Points left'} <b>{POINT_BUY_BUDGET - pointBuySpent(bought)}</b></span>}
              </div>
              <p className="text-sm text-stone-300">{rolls
                ? (th ? 'แตะสองค่าเพื่อสลับกัน การทอยอาจดีหรือแย่กว่าแบ่งแต้ม' : 'Tap two scores to swap them. Dice can be kinder or crueller than point buy.')
                : (th ? 'ค่าเริ่มต้นจัดให้เหมาะกับอาชีพแล้ว ปรับเองได้' : 'Already set to suit your class. Adjust it if you like.')}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ABILITY_KEYS.map(key => {
                  const total = hero.abilities[key], step1 = (d: number) => { soundManager.playClick(); setBought(b => ({ ...b, [key]: b[key] + d })); };
                  const body = (
                    <>
                      <span className="min-w-0">
                        <span className="block text-sm font-bold text-amber-50">{key.toUpperCase()} <span className="font-normal text-stone-300">{ABILITY_NAMES[key][k]}</span></span>
                        <span className="block text-xs text-stone-300">{race.abilityBonuses[key] ? `${th ? 'เผ่า' : 'Folk'} +${race.abilityBonuses[key]} ` : ''}{isProficient(classId, key) && <span className="text-emerald-300">★ {th ? 'ชำนาญ' : 'Proficient'}</span>}</span>
                      </span>
                      <span className="flex items-center gap-2 shrink-0">
                        {!rolls && <button type="button" aria-label={`${key} -1`} disabled={!canLower(bought, key)} onClick={() => step1(-1)} className="w-9 h-9 bg-stone-950 border-2 border-stone-600 text-lg text-stone-50 disabled:opacity-30 cursor-pointer">−</button>}
                        <span className="w-14 text-center"><span className="block text-lg font-bold text-stone-50 tabular-nums">{total}</span><span className="block text-xs text-amber-200 tabular-nums">{DiceEngine.formatModifier(DiceEngine.getAbilityModifier(total))}</span></span>
                        {!rolls && <button type="button" aria-label={`${key} +1`} disabled={!canRaise(bought, key)} onClick={() => step1(1)} className="w-9 h-9 bg-stone-950 border-2 border-stone-600 text-lg text-stone-50 disabled:opacity-30 cursor-pointer">+</button>}
                      </span>
                    </>
                  );
                  const box = `flex items-center justify-between gap-3 p-3 border-2 text-left ${swap === key ? 'border-amber-300 bg-[#4a2509]' : 'border-[#452814] bg-[#170c06]'}`;
                  return rolls ? <button key={key} type="button" onClick={() => tapRolled(key)} className={`${box} cursor-pointer`}>{body}</button> : <div key={key} className={box}>{body}</div>;
                })}
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {pasts.map(b => (
                  <Card key={b.id} chosen={backgroundId === b.id} onClick={() => setBackgroundId(b.id)} icon={b.icon} title={plain(th ? b.nameTh : b.nameEn)} note={th ? b.descTh : b.descEn}>
                    <Perks power={BACKGROUND_POWERS[b.id]?.power} language={language} />
                    <span className="text-xs text-amber-200">🪙 +{b.startingBonusGold}{b.startingItemId && GAME_ITEMS[b.startingItemId] ? `  ${GAME_ITEMS[b.startingItemId].icon} ${plain(th ? GAME_ITEMS[b.startingItemId].nameFallbackTh : GAME_ITEMS[b.startingItemId].nameFallbackEn)}` : ''}</span>
                  </Card>
                ))}
              </div>
              {!showAll && <button type="button" onClick={() => { soundManager.playClick(); setShowAll(true); }} className="pixel-btn-wood py-2.5 text-sm text-amber-100 cursor-pointer">{th ? `ดูอดีตทั้งหมด (${Object.keys(BACKGROUNDS).length} แบบ)` : `Show all ${Object.keys(BACKGROUNDS).length} pasts`}</button>}
            </>
          )}

          {step === 4 && (
            <>
              <h3 className="text-base font-bold text-amber-300">{th ? 'คุณเป็นคนแบบไหน' : 'What are you like?'}</h3>
              <p className="text-sm text-stone-300">{th ? 'เผ่ากับนิสัยเป็นตัวกำหนดว่าเรื่องของคุณเริ่มที่ไหน' : 'Your folk and temperament decide where your story begins.'}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {TEMPERS.map(t => <Card key={t.id} chosen={temperId === t.id} onClick={() => setTemperId(t.id)} icon={t.icon} title={t.name[k]} note={t.text[k]}><Perks power={t.power} language={language} /></Card>)}
              </div>
              <h3 className="text-base font-bold text-amber-300">{th ? 'ทำไมคุณถึงมาเอลเดอร์มัวร์' : 'Why did you come to Eldermoor?'}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {MOTIVES.map(m => <Card key={m.id} chosen={motiveId === m.id} onClick={() => setMotiveId(m.id)} icon={m.icon} title={m.name[k]} note={m.text[k]}><span className="text-sm text-cyan-200">{m.later[k]}</span></Card>)}
              </div>
            </>
          )}

          {step === 5 && (
            <>
              <h3 className="text-base font-bold text-amber-300">{th ? 'ในย่ามของคุณ' : 'In your bag'}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {KITS.map(x => (
                  <Card key={x.id} chosen={kitId === x.id} onClick={() => setKitId(x.id)} icon={x.icon} title={x.name[k]} note={x.text[k]}>
                    <span className="text-xs text-amber-100 leading-relaxed">{Object.entries(x.items).map(([id, n]) => `${GAME_ITEMS[id].icon} ${plain(th ? GAME_ITEMS[id].nameFallbackTh : GAME_ITEMS[id].nameFallbackEn)}${n > 1 ? ` x${n}` : ''}`).join(', ')}</span>
                  </Card>
                ))}
              </div>
              <h3 className="text-base font-bold text-amber-300">{th ? 'ความยาก' : 'Difficulty'}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(Object.keys(DIFFICULTIES) as Difficulty[]).map(d => <Card key={d} chosen={difficulty === d} onClick={() => setDifficulty(d)} icon={DIFFICULTIES[d].icon} title={DIFFICULTIES[d].name[k]} note={DIFFICULTIES[d].text[k]} />)}
              </div>
            </>
          )}

          {step === 6 && <PixelCharacterCustomizer config={look} shown={dressed(hero)} onChange={setLook} language={language} classId={classId} />}
        </div>

        <aside className="order-1 lg:order-2 lg:sticky lg:top-0 p-4 bg-[#120904] border-2 border-[#5c371d] flex lg:flex-col gap-4 items-center lg:items-stretch">
          <div className="flex items-end justify-center gap-2 shrink-0">
            <Portrait config={dressed(hero)} size={96} />
            <span className="hidden sm:block"><PixelCharacterRenderer config={dressed(hero)} size={78} animate /></span>
          </div>
          <div className="min-w-0 flex-1 flex flex-col gap-2">
            <div className="flex gap-1.5">
              <input value={name} maxLength={20} onChange={e => setName(e.target.value)} aria-label={th ? 'ชื่อตัวละคร' : 'Hero name'}
                className="min-w-0 flex-1 bg-[#0a0502] border-2 border-[#5c371d] px-2 py-1.5 text-base text-amber-50 focus:border-amber-300 outline-none" />
              <button type="button" aria-label={th ? 'สุ่มชื่อ' : 'Random name'} onClick={() => { soundManager.playClick(); setName(pick(NAMES)); }} className="px-2 border-2 border-[#5c371d] cursor-pointer">🎲</button>
            </div>
            <p className="text-sm text-stone-200 leading-relaxed">{plain(th ? race.nameTh : race.nameEn)} {plain(th ? cls.nameTh : cls.nameEn)}<br />{plain(th ? past.nameTh : past.nameEn)}, {TEMPERS.find(t => t.id === temperId)!.name[k]}</p>
            <p data-origin className="text-sm text-cyan-200 leading-relaxed">📍 {th ? 'เริ่มเรื่องที่' : 'Story begins at'}: {(o => (th ? o.sceneNameTh : o.sceneNameEn))(ORIGIN_SCENES.find(o => o.id === originNodeId(raceId, temperId))!)}</p>
            <dl className="grid grid-cols-4 lg:grid-cols-2 gap-x-3 gap-y-1 text-sm">
              {([['HP', hero.maxHp], ['MP', hero.maxMp], ['AC', hero.ac], ['ATK', hero.atk]] as const).map(([l, v]) => (
                <div key={l} className="flex justify-between gap-1"><dt className="text-stone-400">{l}</dt><dd className="font-bold text-amber-50 tabular-nums">{v}</dd></div>
              ))}
            </dl>
            <p className="hidden lg:block text-sm text-stone-300">🪙 {hero.gold + kit.gold + (motiveId === 'debt' ? 150 : 0)}</p>
          </div>
        </aside>
      </div>

      <div className="flex items-center justify-between gap-3">
        <button type="button" disabled={step === 0} onClick={() => { soundManager.playClick(); setStep(s => s - 1); }} className="pixel-btn-wood px-4 py-3 text-sm text-stone-100 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">{th ? 'ย้อนกลับ' : 'Back'}</button>
        <button type="button" onClick={isLast ? begin : () => { soundManager.playClick(); setStep(s => s + 1); }} className="pixel-btn-gold px-6 py-3 text-sm font-bold text-stone-950 cursor-pointer">
          {isLast ? (th ? 'ออกเดินทาง' : 'Set out') : `${th ? 'ต่อไป' : 'Next'}: ${STEPS[step + 1][k]}`}
        </button>
      </div>
    </div>
  );
};
