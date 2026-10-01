import React from 'react';
import { Language } from '../types/game';
import { translations } from '../localization/translations';
import { soundManager } from '../audio/audioManager';
import { Skull, RotateCcw, FolderOpen } from 'lucide-react';

interface GameOverModalProps {
  language: Language;
  onRetry: () => void;
  onRestart: () => void;
  hasSave: boolean;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  language,
  onRetry,
  onRestart,
  hasSave
}) => {
  const t = translations[language];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md animate-fade-in select-none">
      <div className="w-full max-w-md bg-gradient-to-b from-red-950 via-slate-950 to-black rounded-2xl border-2 border-red-700/60 p-7 shadow-[0_0_60px_rgba(220,38,38,0.4)] flex flex-col items-center gap-5 text-center">
        <div className="w-20 h-20 rounded-full bg-red-950/80 border-2 border-red-500 flex items-center justify-center text-4xl shadow-inner animate-pulse">
          <Skull className="w-10 h-10 text-red-500" />
        </div>

        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-red-400 font-['Cinzel',serif] tracking-wider">
            {t.fallenTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-2 leading-relaxed font-['Noto_Sans_Thai',sans-serif]">
            {t.fallenDesc}
          </p>
        </div>

        <div className="w-full flex flex-col gap-2.5 pt-3">
          {hasSave && (
            <button
              onClick={() => { soundManager.playClick(); onRetry(); }}
              className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-red-700 to-red-900 hover:from-red-600 hover:to-red-800 text-white font-bold text-sm shadow-lg transition flex items-center justify-center gap-2 font-['Cinzel',serif]"
            >
              <FolderOpen className="w-4 h-4" />
              <span>{t.tryAgainSave}</span>
            </button>
          )}

          <button
            onClick={() => { soundManager.playClick(); onRestart(); }}
            className="w-full py-2.5 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-semibold text-xs transition flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t.restartGame}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
