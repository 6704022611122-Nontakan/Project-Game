import React from 'react';
import { PlayerStats, Language } from '../types/game';
import { translations } from '../localization/translations';
import { soundManager } from '../audio/audioManager';
import { Trophy, Sparkles, Award, ArrowRight, Compass } from 'lucide-react';
import { PixelCharacterRenderer } from './PixelCharacterRenderer';
import { dressed } from '../art/dress';

interface ChapterCompleteModalProps {
  player: PlayerStats;
  language: Language;
  onContinue: () => void;
  /** How many of the four villagers came home. */
  saved: number;
}

export const ChapterCompleteModal: React.FC<ChapterCompleteModalProps> = ({
  player,
  language,
  onContinue,
  saved
}) => {
  const t = translations[language];
  const isTh = language === 'th';

  return (
    <div data-chapter="1" className="fixed inset-0 z-50 flex overflow-y-auto p-3 sm:p-6 bg-black/90 backdrop-blur-md animate-fade-in select-none">
      <div className="m-auto w-full max-w-xl pixel-panel bg-stone-950 p-6 sm:p-8 shadow-[0_0_80px_rgba(0,0,0,0.9)] flex flex-col items-center gap-6 text-center border-4 border-amber-900 relative overflow-hidden">
        {/* Decorative Gold Header Bar */}
        <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-700" />

        {/* Pixel Character Victory Pose */}
        <div className="p-3 bg-stone-900 border-2 border-amber-900 flex items-center justify-center">
          {player.pixelConfig ? (
            <PixelCharacterRenderer
              config={dressed(player)}
              size={90}
              animate={true}
            />
          ) : (
            <div className="w-16 h-16 rounded-none bg-amber-900 flex items-center justify-center text-4xl">
              🏆
            </div>
          )}
        </div>

        <div>
          <span className="font-pixel text-[11px] uppercase tracking-widest text-amber-400 font-bold block mb-1">
            {isTh ? '✦ จบบทที่ 1 ✦' : '✦ END OF CHAPTER 1 ✦'}
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-amber-200 font-['Cinzel',serif] tracking-wider">
            {t.chapterClear}
          </h2>
          <p className="text-xs sm:text-sm text-stone-300 mt-2 max-w-md leading-relaxed font-['Noto_Sans_Thai',sans-serif]">
            {isTh
              ? `${saved} จาก 4 คนที่เดินเข้าป่าได้กลับบ้าน ป่าเอเธอร์วู้ดเงียบสงบแล้ว และคืนนี้ทั้งหมู่บ้านร้องเพลงให้คุณ`
              : `${saved} of the four people who walked into the forest are home. Aetherwood is quiet, and tonight the whole village is singing for you.`}
          </p>
        </div>

        {/* Hero Achievements Snapshot */}
        <div className="w-full grid grid-cols-3 gap-2.5 bg-stone-900 p-3.5 pixel-panel border border-stone-800 text-xs">
          <div className="text-center">
            <span className="text-stone-400 font-pixel block text-[10px]">{t.level}</span>
            <span className="text-sm font-bold text-amber-300 font-pixel">Lv.{player.level}</span>
          </div>
          <div className="text-center">
            <span className="text-stone-400 font-pixel block text-[10px]">{t.gold}</span>
            <span className="text-sm font-bold text-yellow-400 font-pixel">{player.gold} G</span>
          </div>
          <div className="text-center">
            <span className="text-stone-400 font-pixel block text-[10px]">{isTh ? 'ช่วยกลับมาได้' : 'BROUGHT HOME'}</span>
            <span className="text-sm font-bold text-cyan-300 font-pixel">{saved} / 4</span>
          </div>
        </div>

        {/* Action Buttons: the night after the feast */}
        <div className="w-full flex flex-col gap-2.5">
          <button
            onClick={() => { soundManager.playClick(); onContinue(); }}
            className="pixel-btn w-full py-3 px-6 bg-stone-900 hover:bg-stone-800 text-stone-200 font-bold text-xs tracking-wider flex items-center justify-center gap-2 font-pixel uppercase border-2 border-black"
          >
            <Compass className="w-4 h-4 text-amber-400" />
            <span>{isTh ? 'เดินกลับที่พักหลังงานเลี้ยง' : 'WALK HOME AFTER THE FEAST'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
