import React, { useState, useEffect } from 'react';
import { DiceRollRequest, DiceRollResult, AbilityScores, Language } from '../types/game';
import { DiceEngine } from '../engine/diceEngine';
import { translations } from '../localization/translations';
import { soundManager } from '../audio/audioManager';
import { Dices, Sparkles, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';

interface DiceRollModalProps {
  request: DiceRollRequest;
  abilities: AbilityScores;
  language: Language;
  onRollComplete: (result: DiceRollResult) => void;
}

export const DiceRollModal: React.FC<DiceRollModalProps> = ({
  request,
  abilities,
  language,
  onRollComplete
}) => {
  const t = translations[language];
  const [isRolling, setIsRolling] = useState(false);
  const [displayNumber, setDisplayNumber] = useState<number | null>(null);
  const [result, setResult] = useState<DiceRollResult | null>(null);

  const abilityScore = abilities[request.abilityKey] || 10;
  const abilityMod = DiceEngine.getAbilityModifier(abilityScore);
  const modString = DiceEngine.formatModifier(abilityMod);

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
          proficiencyBonus: 2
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in select-none">
      <div className="w-full max-w-md bg-gradient-to-b from-slate-900 via-slate-950 to-black rounded-2xl border-2 border-amber-600/50 p-6 shadow-[0_0_50px_rgba(217,119,6,0.3)] flex flex-col items-center gap-5 text-center relative overflow-hidden">
        {/* Glow corner accent */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-amber-500 to-transparent"></div>

        {/* Title & Reason */}
        <div>
          <span className="text-xs uppercase tracking-widest text-amber-400 font-bold font-['Cinzel',serif] flex items-center justify-center gap-1.5">
            <Dices className="w-4 h-4" />
            {language === 'th' ? 'การทดสอบทักษะ D20' : 'D20 Ability Check'}
          </span>
          <h3 className="text-lg font-bold text-slate-100 mt-1">
            {language === 'th' ? request.reasonTh : request.reasonEn}
          </h3>
          <div className="text-xs text-slate-400 mt-1 flex items-center justify-center gap-2">
            <span className="text-amber-300 font-semibold">{abilityName} ({modString})</span>
            <span>•</span>
            <span>{t.dcTarget}: <strong className="text-red-400 font-mono font-bold">{request.dc}</strong></span>
          </div>
        </div>

        {/* Advantage / Disadvantage Notice */}
        {request.advantage && (
          <div className="text-xs px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500 text-emerald-300 font-medium">
            {t.advantage}
          </div>
        )}
        {request.disadvantage && (
          <div className="text-xs px-3 py-1 rounded-full bg-red-950/80 border border-red-500 text-red-300 font-medium">
            {t.disadvantage}
          </div>
        )}

        {/* Big 3D-styled D20 Die Display */}
        <div className="relative my-2">
          <div 
            onClick={!result && !isRolling ? handleRoll : undefined}
            className={`w-32 h-32 rounded-2xl flex items-center justify-center text-5xl font-black font-mono shadow-2xl transition-all duration-300 border-4 cursor-pointer select-none ${
              isRolling
                ? 'bg-amber-600/30 border-amber-400 text-amber-200 animate-spin-slow'
                : result?.isCritSuccess
                ? 'bg-gradient-to-tr from-amber-500 to-yellow-300 border-yellow-200 text-slate-950 shadow-[0_0_35px_#f59e0b] scale-105'
                : result?.isCritFailure
                ? 'bg-gradient-to-tr from-red-900 to-red-600 border-red-400 text-white shadow-[0_0_35px_#ef4444]'
                : result?.success
                ? 'bg-gradient-to-tr from-indigo-900 to-blue-600 border-cyan-400 text-cyan-100 shadow-[0_0_25px_#06b6d4]'
                : result && !result.success
                ? 'bg-slate-900 border-slate-700 text-slate-400'
                : 'bg-slate-900 border-amber-500/70 text-amber-300 hover:border-amber-400 hover:scale-105 hover:shadow-[0_0_25px_#f59e0b]'
            }`}
          >
            {displayNumber !== null ? displayNumber : '20'}
          </div>

          {!result && !isRolling && (
            <div className="absolute -bottom-2 inset-x-0 flex justify-center">
              <span className="px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 text-[10px] font-bold border border-amber-600 animate-bounce">
                {language === 'th' ? 'แตะเพื่อทอย' : 'TAP TO ROLL'}
              </span>
            </div>
          )}
        </div>

        {/* Calculation Math Breakdown */}
        {result && (
          <div className="w-full bg-slate-900/90 rounded-xl p-3 border border-slate-800 text-sm flex flex-col gap-1.5 animate-fade-in">
            <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800 pb-1 font-mono">
              <span>d20 [{result.chosenRoll}] + Mod [{result.abilityBonus}]</span>
              <span className="text-amber-300 font-bold">= {result.total} vs DC {result.dc}</span>
            </div>

            <div className="flex flex-col items-center justify-center gap-1.5 mt-1">
              {result.isCritSuccess ? (
                <div className="text-amber-300 font-bold flex items-center gap-1.5 text-sm font-pixel animate-pulse">
                  <Sparkles className="w-4 h-4 text-amber-300 animate-spin-slow" />
                  <span>{language === 'th' ? '✦ ความสำเร็จระดับวิกฤต (CRITICAL SUCCESS - NAT 20)! ✦' : '✦ CRITICAL SUCCESS (NATURAL 20)! ✦'}</span>
                </div>
              ) : result.isCritFailure ? (
                <div className="text-red-400 font-bold flex items-center gap-1.5 text-sm font-pixel animate-pulse">
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                  <span>{language === 'th' ? '☠ ความล้มเหลวร้ายแรง (CRITICAL FAILURE - NAT 1)! ☠' : '☠ CRITICAL FAILURE (NATURAL 1)! ☠'}</span>
                </div>
              ) : result.degreeOfSuccess === 'exceptional_success' ? (
                <div className="text-cyan-300 font-bold flex items-center gap-1.5 text-sm font-pixel">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <span>{language === 'th' ? '✦ ยอดเยี่ยมเหนือความคาดหมาย (EXCEPTIONAL SUCCESS +10)! ✦' : '✦ EXCEPTIONAL SUCCESS (DC +10)! ✦'}</span>
                </div>
              ) : result.degreeOfSuccess === 'strong_success' ? (
                <div className="text-emerald-300 font-bold flex items-center gap-1.5 text-sm font-pixel">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>{language === 'th' ? '✦ ผ่านได้อย่างงดงาม (STRONG SUCCESS +5)! ✦' : '✦ STRONG SUCCESS (DC +5)! ✦'}</span>
                </div>
              ) : result.success ? (
                <div className="text-emerald-400 font-bold flex items-center gap-1.5 text-sm font-pixel">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>{language === 'th' ? 'ผ่านการทดสอบ (SUCCESS)' : 'SUCCESS'}</span>
                </div>
              ) : (
                <div className="text-stone-400 font-bold flex items-center gap-1.5 text-sm font-pixel">
                  <XCircle className="w-4 h-4 text-stone-500" />
                  <span>{language === 'th' ? 'ไม่ผ่านเกณฑ์ (เกิดผลกระทบแทรกซ้อน)' : 'FAILURE (Complication Occurs)'}</span>
                </div>
              )}
              <span className="text-[10px] text-amber-200/80 font-mono">
                {result.chosenRoll === 20 ? (language === 'th' ? 'โบนัสพิเศษปลดล็อคผลลัพธ์ระดับสูงสุด!' : 'Critical success unlocks the highest tier rewards!') :
                 result.chosenRoll === 1 ? (language === 'th' ? 'ความล้มเหลวขับเคลื่อนเนื้อเรื่องไปสู่ทางเลือกใหม่' : 'Complications propel the narrative forward!') :
                 result.total >= result.dc + 10 ? (language === 'th' ? 'แต้มสูงมาก ปลดล็อคข้อมูลลับและรางวัลเสริม!' : 'High roll unlocks secrets and bonus opportunities!') :
                 result.total >= result.dc + 5 ? (language === 'th' ? 'แต้มสูงกว่าเกณฑ์ มอบผลลัพธ์ที่ดีขึ้น!' : 'Above DC provides favorable terms and insight!') :
                 result.success ? (language === 'th' ? 'บรรลุเป้าหมายตามเกณฑ์' : 'Met the challenge threshold') :
                 (language === 'th' ? 'ล้มเหลวแบบ Fail-Forward: เรื่องราวยังคงดำเนินต่อไป' : 'Fail-Forward: The journey continues with new complications')}
              </span>
            </div>
          </div>
        )}

        {/* Bottom Action Button */}
        {!result ? (
          <button
            disabled={isRolling}
            onClick={handleRoll}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-600 to-amber-800 hover:from-amber-500 hover:to-amber-700 disabled:opacity-50 text-slate-950 font-bold text-base shadow-lg transition tracking-wide uppercase font-['Cinzel',serif]"
          >
            {isRolling ? t.rolling : t.rollD20}
          </button>
        ) : (
          <button
            onClick={() => {
              soundManager.playClick();
              onRollComplete(result);
            }}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-slate-950 font-bold text-base shadow-lg transition tracking-wide uppercase font-['Cinzel',serif]"
          >
            {t.continueNarrative} →
          </button>
        )}
      </div>
    </div>
  );
};
