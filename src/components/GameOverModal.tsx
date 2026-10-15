import React from 'react';
import { Language } from '../types/game';
import { translations } from '../localization/translations';
import { soundManager } from '../audio/audioManager';
import { Skull, RotateCcw, FolderOpen, Swords } from 'lucide-react';

interface GameOverModalProps {
  language: Language;
  onRetry: () => void;
  onRetryEncounter?: () => void;
  onRestart: () => void;
  hasSave: boolean;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  language,
  onRetry,
  onRetryEncounter,
  onRestart,
  hasSave
}) => {
  const t = translations[language];
  const isTh = language === 'th';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm animate-fade-in select-none">
      <div className="w-full max-w-md pixel-box-wood border-4 border-[#120803] p-6 sm:p-7 shadow-[0_0_60px_rgba(0,0,0,0.95)] flex flex-col items-center gap-5 text-center relative overflow-hidden">
        {/* Metal Rivets */}
        <div className="pixel-rivet absolute top-2 left-2" />
        <div className="pixel-rivet absolute top-2 right-2" />
        <div className="pixel-rivet absolute bottom-2 left-2" />
        <div className="pixel-rivet absolute bottom-2 right-2" />

        <div className="w-16 h-16 bg-[#1a0808] border-2 border-red-700 flex items-center justify-center text-4xl shadow-inner animate-pulse">
          <Skull className="w-8 h-8 text-red-500" />
        </div>

        <div>
          <span className="font-pixel text-[10px] text-red-500 font-bold uppercase tracking-widest block mb-1">
            ✦ DEFEATED IN COMBAT ✦
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-red-400 font-['Cinzel',serif] tracking-wider drop-shadow-[0_2px_0_#000]">
            {t.fallenTitle}
          </h2>
          <p className="text-xs sm:text-sm text-stone-300 mt-2 leading-relaxed font-sans">
            {t.fallenDesc}
          </p>
        </div>

        <div className="w-full flex flex-col gap-2.5 pt-2">
          {onRetryEncounter && (
            <button
              onClick={() => { soundManager.playClick(); onRetryEncounter(); }}
              className="w-full py-2.5 px-4 pixel-btn-wood text-amber-200 font-bold text-xs shadow-lg transition flex items-center justify-center gap-2 font-pixel border-2 border-amber-600/70 hover:border-amber-400"
            >
              <Swords className="w-4 h-4 text-amber-300" />
              <span>{isTh ? 'สู้ศึกนี้ใหม่อีกครั้ง (Retry Battle)' : 'Retry Encounter Battle'}</span>
            </button>
          )}

          {hasSave && (
            <button
              onClick={() => { soundManager.playClick(); onRetry(); }}
              className="w-full py-2.5 px-4 pixel-btn-red text-red-100 font-bold text-xs shadow-lg transition flex items-center justify-center gap-2 font-pixel"
            >
              <FolderOpen className="w-4 h-4 text-red-300" />
              <span>{t.tryAgainSave}</span>
            </button>
          )}

          <button
            onClick={() => { soundManager.playClick(); onRestart(); }}
            className="w-full py-2 px-4 pixel-btn-stone text-stone-300 font-bold text-xs transition flex items-center justify-center gap-2 font-pixel"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t.restartGame}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
