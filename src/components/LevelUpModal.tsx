import React, { useState } from 'react';
import { PlayerStats, Language, AbilityScores } from '../types/game';
import { soundManager } from '../audio/audioManager';
import { DiceEngine } from '../engine/diceEngine';
import { Sparkles, Trophy, Shield, Swords, Zap, Check, ArrowRight } from 'lucide-react';

interface LevelUpModalProps {
  player: PlayerStats;
  oldLevel: number;
  newLevel: number;
  language: Language;
  onApplyReward: (choice: {
    type: 'ability' | 'skill_point' | 'max_vitals';
    abilityKey?: keyof AbilityScores;
  }) => void;
}

export const LevelUpModal: React.FC<LevelUpModalProps> = ({
  player,
  oldLevel,
  newLevel,
  language,
  onApplyReward
}) => {
  const isTh = language === 'th';
  const [selectedReward, setSelectedReward] = useState<'ability' | 'skill_point' | 'max_vitals'>('ability');
  const [selectedAbility, setSelectedAbility] = useState<keyof AbilityScores>('str');

  const abilities: { key: keyof AbilityScores; nameEn: string; nameTh: string; descEn: string; descTh: string; icon: string }[] = [
    { key: 'str', nameEn: 'Strength (STR)', nameTh: 'พละกำลัง (STR)', descEn: '+Heavy weapon dmg, Athletics', descTh: 'เพิ่มพลังโจมตีกายภาพและความแข็งแกร่ง', icon: '💪' },
    { key: 'dex', nameEn: 'Dexterity (DEX)', nameTh: 'ความคล่องแคล่ว (DEX)', descEn: '+Accuracy, Dodge, Initiative', descTh: 'เพิ่มความแม่นยำ การหลบหลีก และความเร็วออกเทิร์น', icon: '🏃' },
    { key: 'con', nameEn: 'Constitution (CON)', nameTh: 'ความอดทน (CON)', descEn: '+HP pool, physical resistance', descTh: 'เพิ่มพลังชีวิตสูงสุดและความทนทาน', icon: '🛡️' },
    { key: 'int', nameEn: 'Intelligence (INT)', nameTh: 'สติปัญญา (INT)', descEn: '+Spell power, Investigation', descTh: 'เพิ่มพลังเวทมนตร์และการสืบสวน', icon: '🧠' },
    { key: 'wis', nameEn: 'Wisdom (WIS)', nameTh: 'ปรีชาญาณ (WIS)', descEn: '+Perception, Insight, Healing', descTh: 'เพิ่มพลังเยียวยาและการสังเกตการณ์', icon: '👁️' },
    { key: 'cha', nameEn: 'Charisma (CHA)', nameTh: 'เสน่ห์บารมี (CHA)', descEn: '+Persuasion, Intimidation, Leadership', descTh: 'เพิ่มการเจรจา การโน้มน้าวใจ และความเป็นผู้นำ', icon: '👑' }
  ];

  const handleConfirm = () => {
    soundManager.playLevelUp();
    if (selectedReward === 'ability') {
      onApplyReward({ type: 'ability', abilityKey: selectedAbility });
    } else {
      onApplyReward({ type: selectedReward });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md animate-fade-in select-none">
      <div className="w-full max-w-xl pixel-box-wood p-6 sm:p-8 relative flex flex-col items-center gap-5 border-4 border-[#120803] shadow-[0_0_60px_rgba(245,158,11,0.35)] text-center">
        {/* Metal Corner Rivets */}
        <div className="pixel-rivet absolute top-2 left-2" />
        <div className="pixel-rivet absolute top-2 right-2" />
        <div className="pixel-rivet absolute bottom-2 left-2" />
        <div className="pixel-rivet absolute bottom-2 right-2" />

        {/* Level Up Golden Header Crest */}
        <div className="flex flex-col items-center gap-1.5 animate-bounce-slow">
          <div className="w-16 h-16 bg-[#140b06] border-2 border-amber-400 flex items-center justify-center text-4xl shadow-2xl">
            🏆
          </div>
          <span className="font-pixel text-[11px] text-amber-400 font-bold uppercase tracking-widest mt-1">
            ✦ CHRONICLES OF AETHERIA ✦
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-amber-200 font-['Cinzel',serif] tracking-wider drop-shadow-[0_4px_0_#1c0f05]">
            LEVEL UP!
          </h1>
          <div className="flex items-center gap-3 font-pixel text-sm text-amber-300 font-bold">
            <span className="px-3 py-1 bg-stone-900 border border-stone-700">LEVEL {oldLevel}</span>
            <ArrowRight className="w-4 h-4 text-amber-400" />
            <span className="px-3 py-1 bg-amber-600 border border-amber-300 text-stone-950">LEVEL {newLevel}</span>
          </div>
        </div>

        {/* Milestone Note */}
        <p className="text-xs text-stone-300 font-['Noto_Sans_Thai',sans-serif] max-w-md">
          {isTh
            ? 'การเดินทางและความยากลำบากขัดเกลาจิตวิญญาณของท่าน! เลือกรางวัลการเติบโตที่ต้องการพัฒนาในระดับนี้:'
            : 'Hardship and trial have tempered your martial soul! Choose your progression milestone for this level:'}
        </p>

        {/* 3 Meaningful Reward Choices */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
          {/* Choice 1: +1 Ability Score Point */}
          <div
            onClick={() => { soundManager.playClick(); setSelectedReward('ability'); }}
            className={`p-3 border-2 flex flex-col items-center justify-between gap-2 cursor-pointer transition ${
              selectedReward === 'ability'
                ? 'bg-[#3b200e] border-amber-400 shadow-md scale-105'
                : 'bg-[#180e07] border-[#452814] hover:border-amber-600/70'
            }`}
          >
            <div className="w-10 h-10 bg-[#0c0603] border border-amber-600/60 flex items-center justify-center text-2xl">
              📈
            </div>
            <div className="font-pixel text-xs font-bold text-amber-100">
              {isTh ? '+1 ค่าสถานะหลัก' : '+1 Ability Score'}
            </div>
            <div className="text-[10px] text-stone-400 font-['Noto_Sans_Thai',sans-serif] line-clamp-2">
              {isTh ? 'เพิ่มคะแนน STR, DEX, CON, INT, WIS หรือ CHA' : 'Increase any primary D20 attribute'}
            </div>
            <div className="w-4 h-4 rounded-full border border-amber-400 flex items-center justify-center mt-1">
              {selectedReward === 'ability' && <div className="w-2 h-2 rounded-full bg-amber-400" />}
            </div>
          </div>

          {/* Choice 2: +1 Skill Tree Point */}
          <div
            onClick={() => { soundManager.playClick(); setSelectedReward('skill_point'); }}
            className={`p-3 border-2 flex flex-col items-center justify-between gap-2 cursor-pointer transition ${
              selectedReward === 'skill_point'
                ? 'bg-[#3b200e] border-amber-400 shadow-md scale-105'
                : 'bg-[#180e07] border-[#452814] hover:border-amber-600/70'
            }`}
          >
            <div className="w-10 h-10 bg-[#0c0603] border border-amber-600/60 flex items-center justify-center text-2xl">
              ⚡
            </div>
            <div className="font-pixel text-xs font-bold text-amber-100">
              {isTh ? '+1 แต้มสกิล (Tree)' : '+1 Skill Point'}
            </div>
            <div className="text-[10px] text-stone-400 font-['Noto_Sans_Thai',sans-serif] line-clamp-2">
              {isTh ? 'ปลดล็อคสกิลใหม่หรืออัปเกรดขั้นในผังทักษะ' : 'Spend on Skill Tree to unlock or upgrade arts'}
            </div>
            <div className="w-4 h-4 rounded-full border border-amber-400 flex items-center justify-center mt-1">
              {selectedReward === 'skill_point' && <div className="w-2 h-2 rounded-full bg-amber-400" />}
            </div>
          </div>

          {/* Choice 3: Vitals Fortification (+HP & +MP Pool) */}
          <div
            onClick={() => { soundManager.playClick(); setSelectedReward('max_vitals'); }}
            className={`p-3 border-2 flex flex-col items-center justify-between gap-2 cursor-pointer transition ${
              selectedReward === 'max_vitals'
                ? 'bg-[#3b200e] border-amber-400 shadow-md scale-105'
                : 'bg-[#180e07] border-[#452814] hover:border-amber-600/70'
            }`}
          >
            <div className="w-10 h-10 bg-[#0c0603] border border-amber-600/60 flex items-center justify-center text-2xl">
              💖
            </div>
            <div className="font-pixel text-xs font-bold text-amber-100">
              {isTh ? 'เสริมพลังกายใจ' : 'Fortify Vitals'}
            </div>
            <div className="text-[10px] text-stone-400 font-['Noto_Sans_Thai',sans-serif] line-clamp-2">
              {isTh ? 'เพิ่มพลังชีวิต +10 HP สูงสุด และมานา +6 MP ทันที' : '+10 Max HP pool and +6 Max MP capacity'}
            </div>
            <div className="w-4 h-4 rounded-full border border-amber-400 flex items-center justify-center mt-1">
              {selectedReward === 'max_vitals' && <div className="w-2 h-2 rounded-full bg-amber-400" />}
            </div>
          </div>
        </div>

        {/* Sub-Selection: If Ability Score is chosen, show the 6 D&D Ability Buttons */}
        {selectedReward === 'ability' && (
          <div className="w-full pixel-box-parchment p-3.5 flex flex-col gap-2.5 shadow-inner">
            <span className="font-pixel text-xs text-amber-950 font-bold uppercase tracking-wider block">
              {isTh ? '✦ เลือกสถานะหลักที่ต้องการเพิ่ม +1:' : '✦ Select Attribute to Increase (+1):'}
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {abilities.map((ab) => {
                const currentScore = player.abilities[ab.key];
                const currentMod = DiceEngine.getAbilityModifier(currentScore);
                const nextMod = DiceEngine.getAbilityModifier(currentScore + 1);
                const isSelected = selectedAbility === ab.key;

                return (
                  <button
                    key={ab.key}
                    type="button"
                    onClick={() => { soundManager.playClick(); setSelectedAbility(ab.key); }}
                    className={`p-2 border text-left transition flex flex-col justify-between ${
                      isSelected
                        ? 'bg-amber-900 border-amber-950 text-amber-100 shadow-md font-bold'
                        : 'bg-[#d8c7a3] border-[#a8936a] text-[#2b180d] hover:bg-[#c9b790]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-pixel">
                      <span>{ab.icon} {isTh ? ab.nameTh : ab.nameEn}</span>
                      <span className="font-mono text-sm">{currentScore} → <strong className="text-emerald-400">{currentScore + 1}</strong></span>
                    </div>
                    <div className="text-[10px] text-[#4a2e16] font-mono mt-0.5">
                      Mod: {DiceEngine.formatModifier(currentMod)} → {DiceEngine.formatModifier(nextMod)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Confirmation Button */}
        <div className="w-full mt-2">
          <button
            onClick={handleConfirm}
            className="w-full pixel-btn-gold py-3.5 px-6 flex items-center justify-center gap-3 text-sm font-pixel uppercase tracking-widest"
          >
            <Sparkles className="w-5 h-5 text-amber-300" />
            <span>{isTh ? 'ยืนยันรางวัลการอัปเลเวล' : 'ACCEPT LEVEL MILESTONE'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
