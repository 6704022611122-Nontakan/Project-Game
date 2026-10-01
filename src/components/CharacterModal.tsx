import React from 'react';
import { PlayerStats, Language } from '../types/game';
import { DiceEngine } from '../engine/diceEngine';
import { translations } from '../localization/translations';
import { soundManager } from '../audio/audioManager';
import { X, User, Shield, Swords, Sparkles, Award } from 'lucide-react';
import { PixelCharacterRenderer } from './PixelCharacterRenderer';

interface CharacterModalProps {
  player: PlayerStats;
  language: Language;
  onClose: () => void;
}

export const CharacterModal: React.FC<CharacterModalProps> = ({ player, language, onClose }) => {
  const t = translations[language];

  const abilities = [
    { key: 'str' as const, name: t.abilityStr, score: player.abilities.str, icon: '💪' },
    { key: 'dex' as const, name: t.abilityDex, score: player.abilities.dex, icon: '🏃' },
    { key: 'con' as const, name: t.abilityCon, score: player.abilities.con, icon: '🛡️' },
    { key: 'int' as const, name: t.abilityInt, score: player.abilities.int, icon: '🧠' },
    { key: 'wis' as const, name: t.abilityWis, score: player.abilities.wis, icon: '👁️' },
    { key: 'cha' as const, name: t.abilityCha, score: player.abilities.cha, icon: '👑' }
  ];

  const playerAC = 10 + DiceEngine.getAbilityModifier(player.abilities.dex) + (player.equippedArmor?.defBonus || player.def);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-2xl bg-slate-950 rounded-2xl border border-amber-700/50 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-900/80">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-amber-400" />
            <h2 className="text-base sm:text-lg font-bold text-amber-200 font-['Cinzel',serif]">
              {t.character}
            </h2>
          </div>
          <button
            onClick={() => { soundManager.playClick(); onClose(); }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 flex flex-col gap-5 overflow-y-auto">
          {/* Identity Card */}
          <div className="flex items-center gap-4 bg-slate-900/80 p-4 rounded-xl border border-slate-800">
            <div className="w-16 h-20 bg-stone-900 border-2 border-amber-900 flex items-center justify-center overflow-hidden shadow-inner">
              {player.pixelConfig ? (
                <PixelCharacterRenderer config={player.pixelConfig} size={54} animate={true} />
              ) : (
                <span className="text-3xl">{player.portrait || '⚔️'}</span>
              )}
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-100 font-['Cinzel',serif]">{player.name}</h3>
              <div className="text-xs text-amber-300 capitalize font-medium">
                {player.raceId} • {player.classId} • Level {player.level}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                XP: {player.xp} / {player.nextXp}
              </div>
            </div>
          </div>

          {/* Vitals & Combat Rating */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800 text-center">
              <span className="text-[11px] text-slate-400 block">{t.hp}</span>
              <span className="text-base font-bold text-red-400 font-mono">{player.hp}/{player.maxHp}</span>
            </div>
            <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800 text-center">
              <span className="text-[11px] text-slate-400 block">{t.mp}</span>
              <span className="text-base font-bold text-cyan-400 font-mono">{player.mp}/{player.maxMp}</span>
            </div>
            <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800 text-center">
              <span className="text-[11px] text-slate-400 block">{t.atk}</span>
              <span className="text-base font-bold text-amber-400 font-mono">
                {player.atk + (player.equippedWeapon?.atkBonus || 0)}
              </span>
            </div>
            <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800 text-center">
              <span className="text-[11px] text-slate-400 block">{t.ac}</span>
              <span className="text-base font-bold text-blue-400 font-mono">{playerAC}</span>
            </div>
          </div>

          {/* D20 Ability Scores Grid */}
          <div>
            <div className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2 font-['Cinzel',serif]">
              {language === 'th' ? 'ค่าสถานะหลัก (D20 Attributes)' : 'D20 Ability Scores'}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {abilities.map(ab => {
                const mod = DiceEngine.getAbilityModifier(ab.score);
                const modStr = DiceEngine.formatModifier(mod);
                return (
                  <div key={ab.key} className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-slate-300 font-medium flex items-center gap-1">
                        <span>{ab.icon}</span>
                        <span>{ab.name}</span>
                      </span>
                      <span className="text-lg font-bold text-slate-100 font-mono mt-0.5 block">{ab.score}</span>
                    </div>
                    <div className="px-2.5 py-1 rounded bg-slate-950 border border-amber-600/40 text-amber-300 font-bold font-mono text-sm">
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
