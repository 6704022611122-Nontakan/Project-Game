import React from 'react';
import { PlayerStats, Language } from '../types/game';
import { DiceEngine } from '../engine/diceEngine';
import { translations } from '../localization/translations';
import { soundManager } from '../audio/audioManager';
import { X, User, Shield, Swords, Sparkles, Award, Zap, Compass } from 'lucide-react';
import { PixelCharacterRenderer } from './PixelCharacterRenderer';

interface CharacterModalProps {
  player: PlayerStats;
  language: Language;
  onOpenSkillTree?: () => void;
  onClose: () => void;
}

export const CharacterModal: React.FC<CharacterModalProps> = ({
  player,
  language,
  onOpenSkillTree,
  onClose
}) => {
  const isTh = language === 'th';
  const t = translations[language];

  const abilities = [
    { key: 'str' as const, name: t.abilityStr, score: player.abilities.str, icon: '💪' },
    { key: 'dex' as const, name: t.abilityDex, score: player.abilities.dex, icon: '🏃' },
    { key: 'con' as const, name: t.abilityCon, score: player.abilities.con, icon: '🛡️' },
    { key: 'int' as const, name: t.abilityInt, score: player.abilities.int, icon: '🧠' },
    { key: 'wis' as const, name: t.abilityWis, score: player.abilities.wis, icon: '👁️' },
    { key: 'cha' as const, name: t.abilityCha, score: player.abilities.cha, icon: '👑' }
  ];

  const dexMod = DiceEngine.getAbilityModifier(player.abilities.dex);
  const playerAC = 10 + dexMod + (player.equippedArmor?.defBonus || player.def);
  const initiative = DiceEngine.formatModifier(dexMod);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-sm animate-fade-in select-none">
      <div className="w-full max-w-2xl pixel-box-wood p-5 sm:p-7 relative flex flex-col gap-4 border-4 border-[#120803] shadow-2xl max-h-[92vh] overflow-hidden">
        {/* Metal Rivets */}
        <div className="pixel-rivet absolute top-2 left-2" />
        <div className="pixel-rivet absolute top-2 right-2" />
        <div className="pixel-rivet absolute bottom-2 left-2" />
        <div className="pixel-rivet absolute bottom-2 right-2" />

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b-2 border-[#452814] pb-3">
          <div className="flex items-center gap-2.5">
            <User className="w-5 h-5 text-amber-400" />
            <h2 className="text-base sm:text-xl font-bold text-amber-100 font-['Cinzel',serif] tracking-wider">
              {isTh ? 'แผ่นป้ายข้อมูลตัวละคร (CHARACTER RECORD)' : 'HERO CHARACTER RECORD'}
            </h2>
          </div>
          <button
            onClick={() => { soundManager.playClick(); onClose(); }}
            className="p-1.5 bg-stone-900 border border-stone-700 text-stone-300 hover:text-white hover:border-red-400 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex flex-col gap-4 overflow-y-auto pr-1">
          {/* Hero Profile Card with Parchment Background */}
          <div className="pixel-box-parchment p-3.5 flex items-center gap-4 shadow-inner">
            <div className="w-16 h-20 bg-stone-950 border-2 border-[#5c3a1e] flex items-center justify-center overflow-hidden shadow">
              {player.pixelConfig ? (
                <PixelCharacterRenderer config={player.pixelConfig} size={54} animate={true} />
              ) : (
                <span className="text-3xl">{player.portrait || '⚔️'}</span>
              )}
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-[#2b180d] font-['Cinzel',serif]">{player.name}</h3>
              <div className="text-xs text-amber-900 capitalize font-bold font-pixel">
                {player.raceId} • {player.classId} • Level {player.level}
              </div>
              <div className="text-[11px] text-[#5c3b1e] mt-0.5 font-mono">
                XP: {player.xp} / {player.nextXp} ({(player.nextXp - player.xp)} to next level)
              </div>
              <div className="text-[11px] text-amber-950 font-bold font-mono mt-0.5">
                🪙 Purse: {player.gold} Gold • ⚡ Skill Points: {player.skillPoints ?? 1}
              </div>
            </div>

            {/* Quick Skill Tree Launcher Button */}
            {onOpenSkillTree && (
              <button
                onClick={() => { soundManager.playClick(); onOpenSkillTree(); }}
                className="pixel-btn-gold px-3 py-2 flex flex-col items-center gap-1 text-[10px] font-pixel uppercase tracking-wider"
              >
                <Zap className="w-4 h-4 text-amber-300 animate-pulse" />
                <span>{isTh ? 'ผังทักษะ' : 'SKILL TREE'}</span>
              </button>
            )}
          </div>

          {/* Vitals & Combat Rating (4 Gauges) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-pixel">
            <div className="bg-[#180e07] p-2.5 border-2 border-[#452814] text-center">
              <span className="text-[10px] text-stone-400 block">{t.hp}</span>
              <span className="text-sm font-bold text-red-400 font-mono">{player.hp}/{player.maxHp}</span>
            </div>
            <div className="bg-[#180e07] p-2.5 border-2 border-[#452814] text-center">
              <span className="text-[10px] text-stone-400 block">{t.mp}</span>
              <span className="text-sm font-bold text-cyan-400 font-mono">{player.mp}/{player.maxMp}</span>
            </div>
            <div className="bg-[#180e07] p-2.5 border-2 border-[#452814] text-center">
              <span className="text-[10px] text-stone-400 block">{t.atk}</span>
              <span className="text-sm font-bold text-amber-400 font-mono">
                {player.atk + (player.equippedWeapon?.atkBonus || 0)}
              </span>
            </div>
            <div className="bg-[#180e07] p-2.5 border-2 border-[#452814] text-center">
              <span className="text-[10px] text-stone-400 block">{t.ac}</span>
              <span className="text-sm font-bold text-blue-400 font-mono">{playerAC}</span>
            </div>
          </div>

          {/* Tabletop Combat Modifiers (Initiative, Crit, Resistance) */}
          <div className="grid grid-cols-3 gap-2 font-pixel text-[11px] bg-[#140b06] p-2.5 border border-[#452814]">
            <div className="text-center">
              <span className="text-stone-400 text-[10px] block">{isTh ? 'ความเร็วออกเทิร์น (Initiative)' : 'Initiative'}</span>
              <span className="text-amber-300 font-mono font-bold">{initiative}</span>
            </div>
            <div className="text-center border-x border-[#3b200e]">
              <span className="text-stone-400 text-[10px] block">{isTh ? 'โอกาสคริติคอล' : 'Crit Chance'}</span>
              <span className="text-yellow-300 font-mono font-bold">5% (Nat 20)</span>
            </div>
            <div className="text-center">
              <span className="text-stone-400 text-[10px] block">{isTh ? 'ความต้านทาน' : 'Resistances'}</span>
              <span className="text-emerald-400 font-mono font-bold">Normal</span>
            </div>
          </div>

          {/* D20 Ability Scores Grid */}
          <div>
            <div className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2 font-pixel">
              {isTh ? '✦ ค่าสถานะหลักทั้งหก (D20 Core Attributes) ✦' : '✦ D20 CORE ATTRIBUTES ✦'}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {abilities.map(ab => {
                const mod = DiceEngine.getAbilityModifier(ab.score);
                const modStr = DiceEngine.formatModifier(mod);
                return (
                  <div key={ab.key} className="bg-[#180e07] p-2.5 border-2 border-[#452814] flex items-center justify-between">
                    <div>
                      <span className="text-xs text-stone-300 font-medium flex items-center gap-1 font-pixel">
                        <span>{ab.icon}</span>
                        <span>{ab.name}</span>
                      </span>
                      <span className="text-base font-bold text-stone-100 font-mono mt-0.5 block">{ab.score}</span>
                    </div>
                    <div className="px-2 py-0.5 bg-[#0c0603] border border-amber-600/70 text-amber-300 font-bold font-mono text-xs">
                      {modStr}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
