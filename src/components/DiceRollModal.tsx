import React, { useState, useEffect } from 'react';
import { nameOf } from '../data/companyPowers';
import { Portrait } from './Portrait';
import { dressed } from '../art/dress';
import { Companion, DiceRollRequest, DiceRollResult, Language, PlayerStats } from '../types/game';
import { DiceEngine } from '../engine/diceEngine';
import { isProficient, proficiencyBonus } from '../engine/rules';
import { powerOf } from '../engine/powers';
import { translations } from '../localization/translations';
import { soundManager } from '../audio/audioManager';
import { Dices, Sparkles, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';

interface DiceRollModalProps {
  request: DiceRollRequest;
  hero: PlayerStats;
  language: Language;
  /** Companions who could make this roll instead. */
  team?: Companion[];
  onRollComplete: (result: DiceRollResult, rollerId: string) => void;
}

export const DiceRollModal: React.FC<DiceRollModalProps> = ({
  request,
  hero: leader,
  language,
  team = [],
  onRollComplete
}) => {
  const t = translations[language];
  const [isRolling, setIsRolling] = useState(false);
  const [displayNumber, setDisplayNumber] = useState<number | null>(null);
  const [result, setResult] = useState<DiceRollResult | null>(null);

  const [rollerId, setRollerId] = useState('player');
  const hero = team.find(c => c.id === rollerId) || leader;
  const isHalflingLucky = hero.raceId === 'halfling' || !!powerOf(hero).lucky;
  const bonusOf = (h: PlayerStats | Companion) => DiceEngine.getAbilityModifier(h.abilities[request.abilityKey] || 10) +
    (isProficient(h.classId, request.abilityKey) ? proficiencyBonus(h.level) : 0) + (powerOf(h).checks?.[request.abilityKey] || 0);

  const abilityScore = hero.abilities[request.abilityKey] || 10;
  const proficiency = isProficient(hero.classId, request.abilityKey) ? proficiencyBonus(hero.level) : 0;
  const abilityMod = DiceEngine.getAbilityModifier(abilityScore);
  const extra = powerOf(hero).checks?.[request.abilityKey] || 0;
  const modString = DiceEngine.formatModifier(abilityMod + proficiency + extra);

  const abilityName = {
    str: t.abilityStr,
    dex: t.abilityDex,
    con: t.abilityCon,
    int: t.abilityInt,
    wis: t.abilityWis,
    cha: t.abilityCha
  }[request.abilityKey];

  const handleRoll = () => {
    if (isRolling || result) return;
    setIsRolling(true);
    soundManager.playDiceRoll();

    // Tumbling animation effect
    let count = 0;
    const interval = setInterval(() => {
      setDisplayNumber(Math.floor(Math.random() * 20) + 1);
      count++;
      if (count > 12) {
        clearInterval(interval);
        const finalResult = DiceEngine.rollD20(abilityScore, request.dc, {
          advantage: request.advantage,
          disadvantage: request.disadvantage,
          proficiencyBonus: proficiency + extra,
          isHalflingLucky
        });
        setDisplayNumber(finalResult.chosenRoll);
        setResult(finalResult);
        setIsRolling(false);

        if (finalResult.isCritSuccess) {
          soundManager.playCriticalHit();
        } else if (finalResult.isCritFailure) {
          soundManager.playCriticalFailure();
        } else if (finalResult.success) {
          soundManager.playAttack();
        } else {
          soundManager.playClick();
        }
      }
    }, 60);
  };

  return (
    <div className="fixed inset-0 z-50 flex overflow-y-auto p-4 bg-black/85 backdrop-blur-sm animate-fade-in select-none">
      <div className="m-auto w-full max-w-md pixel-box-wood border-4 border-[#120803] p-5 sm:p-6 shadow-2xl flex flex-col items-center gap-4 text-center relative overflow-hidden">
        {/* Four Medieval Iron Corner Rivets */}
        <div className="pixel-rivet absolute top-2 left-2" />
        <div className="pixel-rivet absolute top-2 right-2" />
        <div className="pixel-rivet absolute bottom-2 left-2" />
        <div className="pixel-rivet absolute bottom-2 right-2" />

        {/* Top Header & Reason */}
        <div className="flex flex-col items-center gap-1 w-full border-b-2 border-[#452814] pb-3">
          <div className="flex items-center justify-center gap-2">
            <span className="text-amber-400 font-pixel text-xs flex items-center gap-1.5 font-bold uppercase tracking-widest">
              <Dices className="w-4 h-4 text-amber-300" />
              {language === 'th' ? 'การทดสอบทักษะ D20' : 'D20 ABILITY CHECK'}
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-amber-100 font-serif mt-0.5">
            {language === 'th' ? request.reasonTh : request.reasonEn}
          </h3>

          {/* D&D Ability Check Plaque: Ability vs DC Target */}
          <div className="flex items-center justify-center gap-2 mt-1.5 flex-wrap">
            <span className="px-2.5 py-1 bg-[#1a0f07] border border-[#5c371d] text-amber-200 font-pixel text-xs font-bold shadow">
              {abilityName} ({modString})
            </span>
            <span className="text-stone-400 font-pixel text-[10px]">VS</span>
            <span className="px-2.5 py-1 bg-[#260e0a] border border-[#7f1d1d] text-red-200 font-pixel text-xs font-bold shadow">
              {t.dcTarget}: <strong className="text-red-400 font-mono text-sm">{request.dc}</strong>
            </span>
          </div>
        </div>

        {team.length > 0 && !result && (
          <div className="w-full flex flex-col gap-1.5">
            <p className="text-sm text-stone-200">{language === 'th' ? 'ให้ใครทอย' : 'Who makes the roll?'}</p>
            <div className="flex flex-wrap justify-center gap-1.5">
              {[leader, ...team].map(h => (
                <button key={h.id} type="button" disabled={isRolling} aria-pressed={hero.id === h.id} data-roller={h.id} onClick={() => { soundManager.playClick(); setRollerId(h.id); }}
                  className={`flex items-center gap-1.5 pr-2.5 border-2 text-sm cursor-pointer ${hero.id === h.id ? 'border-amber-300 bg-[#4a2509] text-amber-50' : 'border-[#452814] bg-[#170c06] text-stone-200'}`}>
                  <Portrait config={dressed(h)} fallback={h.portrait} size={34} />{h.id === 'player' ? h.name : nameOf(h.id)[language === 'th' ? 1 : 0]} <b className="tabular-nums">{DiceEngine.formatModifier(bonusOf(h))}</b>
                </button>
              ))}
            </div>
          </div>
        )}

        <p className="text-xs text-stone-300">
          {language === 'th' ? 'โบนัส' : 'Bonus'}: {DiceEngine.formatModifier(abilityMod)} {request.abilityKey.toUpperCase()}
          {proficiency > 0
            ? ` ${DiceEngine.formatModifier(proficiency)} ${language === 'th' ? 'ความชำนาญของอาชีพ' : 'class proficiency'}`
            : ` (${language === 'th' ? 'อาชีพนี้ไม่ชำนาญด้านนี้' : 'not proficient'})`}
          {extra !== 0 && ` ${DiceEngine.formatModifier(extra)} ${language === 'th' ? 'ของสวมใส่และตัวตน' : 'gear and character'}`}
          {' • '}
          {language === 'th' ? 'ต้องทอยได้' : 'You need'} {Math.max(2, Math.min(20, request.dc - abilityMod - proficiency - extra))}{language === 'th' ? ' ขึ้นไป' : ' or more'}
        </p>

        {/* Advantage / Disadvantage Notice */}
        {request.advantage && (
          <div className="text-[10px] px-3 py-1 font-pixel bg-[#052e16] border border-emerald-500 text-emerald-300 font-bold shadow uppercase tracking-wider animate-pulse">
            ⚖️ {t.advantage} (+ โอกาสดีขึ้น)
          </div>
        )}
        {request.disadvantage && (
          <div className="text-[10px] px-3 py-1 font-pixel bg-[#450a0a] border border-red-500 text-red-300 font-bold shadow uppercase tracking-wider animate-pulse">
            ⚠️ {t.disadvantage} (- เสียเปรียบ)
          </div>
        )}

        {/* Environmental Lighting & Racial Trait Influences */}
        {(request.racialTraitNoteEn || request.environmentalModifierNoteEn || isHalflingLucky) && (
          <div className="w-full flex flex-col gap-1.5 px-2 py-1.5 bg-[#180e08] border border-[#523019] text-left text-xs font-sans">
            {/* Racial Trait Badge */}
            {(language === 'th' ? request.racialTraitNoteTh : request.racialTraitNoteEn) && (
              <div className="flex items-start gap-1.5 text-amber-300">
                <span className="font-pixel text-[10px] bg-amber-950/80 px-1.5 py-0.5 border border-amber-600/70 shrink-0 text-amber-200">
                  {language === 'th' ? 'เผ่าพันธุ์' : 'RACE'}
                </span>
                <span className="text-[11px] leading-tight">
                  {language === 'th' ? request.racialTraitNoteTh : request.racialTraitNoteEn}
                </span>
              </div>
            )}

            {/* Environmental / Light Source Badge */}
            {(language === 'th' ? request.environmentalModifierNoteTh : request.environmentalModifierNoteEn) && (
              <div className="flex items-start gap-1.5 text-sky-200">
                <span className="font-pixel text-[10px] bg-sky-950/80 px-1.5 py-0.5 border border-sky-600/70 shrink-0 text-sky-300">
                  {language === 'th' ? 'สภาพแวดล้อม' : 'ENV'}
                </span>
                <span className="text-[11px] leading-tight">
                  {language === 'th' ? request.environmentalModifierNoteTh : request.environmentalModifierNoteEn}
                </span>
              </div>
            )}

            {/* Halfling Lucky Trait */}
            {isHalflingLucky && (
              <div className="flex items-center gap-1.5 text-emerald-300">
                <span className="font-pixel text-[10px] bg-emerald-950/80 px-1.5 py-0.5 border border-emerald-600/70 shrink-0 text-emerald-200">
                  🍀 LUCKY
                </span>
                <span className="text-[11px] leading-tight">
                  {language === 'th' ? 'พรสวรรค์ฮาล์ฟลิง: รีโรลหากทอยได้ 1 อัตโนมัติ' : 'Halfling Lucky: Automatically rerolls natural 1s'}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Custom Pixel-Art D20 Die Display */}
        <div className="relative my-2 flex flex-col items-center">
          <div 
            onClick={!result && !isRolling ? handleRoll : undefined}
            className={`w-32 h-32 flex flex-col items-center justify-center relative cursor-pointer select-none transition-all duration-200 ${
              isRolling ? 'scale-105' : 'hover:scale-105 active:scale-95'
            }`}
            title={!result && !isRolling ? (language === 'th' ? 'คลิกเพื่อทอยลูกเต๋า' : 'Click to roll die') : undefined}
          >
            {/* Pixelated D20 SVG Die Frame with Facets */}
            <svg
              viewBox="0 0 64 64"
              className={`w-full h-full pixelated drop-shadow-[0_8px_16px_rgba(0,0,0,0.8)] ${
                isRolling ? 'animate-spin-slow' : ''
              }`}
              style={{ shapeRendering: 'crispEdges' }}
            >
              {/* Die Outer Hexagonal Silhouette */}
              <polygon
                points="32,4 58,18 58,46 32,60 6,46 6,18"
                fill={
                  result?.isCritSuccess ? '#b45309' :
                  result?.isCritFailure ? '#7f1d1d' :
                  result?.success ? '#1e3a8a' :
                  result && !result.success ? '#292524' :
                  isRolling ? '#92400e' : '#451a03'
                }
                stroke="#0f0804"
                strokeWidth="2"
              />

              {/* Top Facet */}
              <polygon
                points="32,4 58,18 32,24"
                fill={
                  result?.isCritSuccess ? '#f59e0b' :
                  result?.isCritFailure ? '#b91c1c' :
                  result?.success ? '#3b82f6' :
                  result && !result.success ? '#44403c' :
                  '#78350f'
                }
              />
              <polygon
                points="32,4 6,18 32,24"
                fill={
                  result?.isCritSuccess ? '#d97706' :
                  result?.isCritFailure ? '#991b1b' :
                  result?.success ? '#2563eb' :
                  result && !result.success ? '#3b3836' :
                  '#5c2b09'
                }
              />

              {/* Center Triangular Front Facet */}
              <polygon
                points="16,36 48,36 32,24"
                fill={
                  result?.isCritSuccess ? '#fef08a' :
                  result?.isCritFailure ? '#ef4444' :
                  result?.success ? '#60a5fa' :
                  result && !result.success ? '#57534e' :
                  '#9a460b'
                }
              />

              {/* Lower Triangular Center Facet */}
              <polygon
                points="16,36 48,36 32,54"
                fill={
                  result?.isCritSuccess ? '#fbbf24' :
                  result?.isCritFailure ? '#dc2626' :
                  result?.success ? '#1d4ed8' :
                  result && !result.success ? '#292524' :
                  '#6b2f07'
                }
              />

              {/* Left & Right Flank Facets */}
              <polygon
                points="6,18 16,36 6,46"
                fill={
                  result?.isCritSuccess ? '#b45309' :
                  result?.isCritFailure ? '#7f1d1d' :
                  result?.success ? '#1e40af' :
                  result && !result.success ? '#1c1917' :
                  '#3f1b04'
                }
              />
              <polygon
                points="58,18 48,36 58,46"
                fill={
                  result?.isCritSuccess ? '#d97706' :
                  result?.isCritFailure ? '#991b1b' :
                  result?.success ? '#2563eb' :
                  result && !result.success ? '#292524' :
                  '#542506'
                }
              />

              {/* Bottom Triangular Facet */}
              <polygon
                points="16,36 32,54 6,46"
                fill={
                  result?.isCritSuccess ? '#78350f' :
                  result?.isCritFailure ? '#450a0a' :
                  result?.success ? '#172554' :
                  result && !result.success ? '#0c0a09' :
                  '#290f02'
                }
              />
              <polygon
                points="48,36 32,54 58,46"
                fill={
                  result?.isCritSuccess ? '#92400e' :
                  result?.isCritFailure ? '#7f1d1d' :
                  result?.success ? '#1e3a8a' :
                  result && !result.success ? '#1c1917' :
                  '#381503'
                }
              />
            </svg>

            {/* Die Number Display */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className={`font-pixel font-bold text-4xl drop-shadow-[0_2px_0_#000] ${
                result?.isCritSuccess ? 'text-[#0f0804] animate-pulse text-5xl font-black' :
                result?.isCritFailure ? 'text-white animate-bounce text-5xl font-black' :
                result?.success ? 'text-white' :
                result && !result.success ? 'text-stone-300' :
                'text-amber-200'
              }`}>
                {displayNumber !== null ? displayNumber : '20'}
              </span>
            </div>
          </div>

          {!result && !isRolling && (
            <div className="mt-1">
              <span className="px-2.5 py-0.5 bg-[#422006] text-amber-200 text-[10px] font-pixel border border-amber-600 animate-bounce block">
                {language === 'th' ? '✦ แตะที่ลูกเต๋าเพื่อทอย ✦' : '✦ CLICK DIE TO ROLL ✦'}
              </span>
            </div>
          )}
        </div>

        {/* Calculation Math Breakdown */}
        {result && (
          <div className="w-full bg-[#180e07] p-3 border-2 border-[#452814] text-sm flex flex-col gap-1.5 animate-fade-in relative">
            <div className="flex items-center justify-between text-xs text-stone-300 border-b border-[#3b200e] pb-1 font-mono">
              <span className="font-pixel text-[10px] text-amber-400">
                d20 [{result.chosenRoll}] + Mod [{result.abilityBonus}]
              </span>
              <span className="text-amber-200 font-pixel font-bold text-xs">
                = {result.total} vs DC {result.dc}
              </span>
            </div>

            <div className="flex flex-col items-center justify-center gap-1 mt-1">
              {result.isCritSuccess ? (
                <div className="text-amber-300 font-bold flex items-center gap-1.5 text-xs sm:text-sm font-pixel animate-pulse bg-amber-950/80 px-3 py-1 border border-amber-400 w-full justify-center">
                  <Sparkles className="w-4 h-4 text-amber-300 animate-spin-slow" />
                  <span>{language === 'th' ? '✦ ความสำเร็จระดับวิกฤต (CRITICAL SUCCESS NAT 20)! ✦' : '✦ CRITICAL SUCCESS (NAT 20)! ✦'}</span>
                </div>
              ) : result.isCritFailure ? (
                <div className="text-red-300 font-bold flex items-center gap-1.5 text-xs sm:text-sm font-pixel animate-pulse bg-red-950/80 px-3 py-1 border border-red-500 w-full justify-center">
                  <AlertTriangle className="w-4 h-4 text-red-400" />
                  <span>{language === 'th' ? '☠ ความล้มเหลวร้ายแรง (CRITICAL FAILURE NAT 1)! ☠' : '☠ CRITICAL FAILURE (NAT 1)! ☠'}</span>
                </div>
              ) : result.degreeOfSuccess === 'exceptional_success' ? (
                <div className="text-cyan-300 font-bold flex items-center gap-1.5 text-xs sm:text-sm font-pixel bg-cyan-950/80 px-3 py-1 border border-cyan-400 w-full justify-center">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <span>{language === 'th' ? '✦ ยอดเยี่ยมเหนือความคาดหมาย (EXCEPTIONAL +10)! ✦' : '✦ EXCEPTIONAL SUCCESS (+10)! ✦'}</span>
                </div>
              ) : result.degreeOfSuccess === 'strong_success' ? (
                <div className="text-emerald-300 font-bold flex items-center gap-1.5 text-xs sm:text-sm font-pixel bg-emerald-950/80 px-3 py-1 border border-emerald-400 w-full justify-center">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>{language === 'th' ? '✦ ผ่านได้อย่างงดงาม (STRONG +5)! ✦' : '✦ STRONG SUCCESS (+5)! ✦'}</span>
                </div>
              ) : result.success ? (
                <div className="text-emerald-300 font-bold flex items-center gap-1.5 text-xs sm:text-sm font-pixel bg-emerald-950/80 px-3 py-1 border border-emerald-500 w-full justify-center">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>{language === 'th' ? 'ผ่านการทดสอบ (SUCCESS)' : 'SUCCESS'}</span>
                </div>
              ) : (
                <div className="text-stone-300 font-bold flex items-center gap-1.5 text-xs sm:text-sm font-pixel bg-stone-900 px-3 py-1 border border-stone-600 w-full justify-center">
                  <XCircle className="w-4 h-4 text-red-400" />
                  <span>{language === 'th' ? 'ไม่ผ่านเกณฑ์ (เกิดผลกระทบแทรกซ้อน)' : 'FAILURE (Complication Occurs)'}</span>
                </div>
              )}

              <span className="text-[10px] text-amber-200/90 font-mono mt-0.5">
                {result.chosenRoll === 20 ? (language === 'th' ? 'แต้มเต๋าสูงสุด! ปลดล็อคข้อมูลลับและรางวัลพิเศษ' : 'Natural 20 unlocks the highest rewards & lore!') :
                 result.chosenRoll === 1 ? (language === 'th' ? 'ความล้มเหลวแบบ Fail-Forward: เรื่องราวดำเนินต่อไปพร้อมอุปสรรคใหม่' : 'Fail-Forward: The story continues with new complications!') :
                 result.total >= result.dc + 10 ? (language === 'th' ? 'แต้มสูงมาก ปลดล็อคข้อมูลลึกซึ้งและรางวัลเสริม' : 'High roll unlocks deeper insight and bonus outcome!') :
                 result.total >= result.dc + 5 ? (language === 'th' ? 'แต้มผ่านเกณฑ์อย่างสบาย มอบผลลัพธ์ที่ดีขึ้น' : 'Clean success provides advantageous conditions!') :
                 result.success ? (language === 'th' ? 'บรรลุเป้าหมายตามเกณฑ์ความท้าทาย' : 'Met the challenge DC threshold!') :
                 (language === 'th' ? 'ล้มเหลวแบบไม่ตัน: เรื่องราวยังดำเนินต่อพร้อมผลกระทบใหม่' : 'Fail-forward: Narrative advances with complications!')}
              </span>
            </div>
          </div>
        )}

        {/* Bottom Action Button */}
        <div className="w-full pt-1">
          {!result ? (
            <button
              disabled={isRolling}
              onClick={handleRoll}
              className="w-full pixel-btn-gold py-3 text-xs sm:text-sm font-pixel font-bold tracking-wider uppercase cursor-pointer"
            >
              {isRolling ? t.rolling : t.rollD20}
            </button>
          ) : (
            <button
              onClick={() => {
                soundManager.playClick();
                onRollComplete(result, hero.id);
              }}
              className="w-full pixel-btn-gold py-3 text-xs sm:text-sm font-pixel font-bold tracking-wider uppercase cursor-pointer flex items-center justify-center gap-2"
            >
              <span>{t.continueNarrative}</span>
              <span>➔</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
