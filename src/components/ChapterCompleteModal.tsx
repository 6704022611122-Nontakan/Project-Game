import React from 'react';
import { PlayerStats, Language } from '../types/game';
import { translations } from '../localization/translations';
import { soundManager } from '../audio/audioManager';
import { Trophy, Sparkles, Award, ArrowRight, Swords, Compass } from 'lucide-react';
import { PixelCharacterRenderer } from './PixelCharacterRenderer';

interface ChapterCompleteModalProps {
  player: PlayerStats;
  language: Language;
  onContinue: () => void;
  onStartChapter2?: () => void;
}

export const ChapterCompleteModal: React.FC<ChapterCompleteModalProps> = ({
  player,
  language,
  onContinue,
  onStartChapter2
}) => {
  const t = translations[language];
  const isTh = language === 'th';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md animate-fade-in select-none">
      <div className="w-full max-w-xl pixel-panel bg-stone-950 p-6 sm:p-8 shadow-[0_0_80px_rgba(0,0,0,0.9)] flex flex-col items-center gap-6 text-center border-4 border-amber-900 relative overflow-hidden">
        {/* Decorative Gold Header Bar */}
        <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-700" />

        {/* Pixel Character Victory Pose */}
        <div className="p-3 bg-stone-900 border-2 border-amber-900 flex items-center justify-center">
          {player.pixelConfig ? (
            <PixelCharacterRenderer
              config={player.pixelConfig}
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
            {isTh ? '✦ ภารกิจบทที่ 1 เสร็จสิ้นบริบูรณ์ ✦' : '✦ CHAPTER 1 CONQUERED ✦'}
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-amber-200 font-['Cinzel',serif] tracking-wider">
            {t.chapterClear}
          </h2>
          <p className="text-xs sm:text-sm text-stone-300 mt-2 max-w-md leading-relaxed font-['Noto_Sans_Thai',sans-serif]">
            {isTh
              ? 'คุณได้กอบกู้เอลเดอร์มัวร์ ช่วยเหลือชาวบ้าน และค้นพบความลับเบื้องหลังคริสตัลเอเธอร์ชิ้นแรก ทว่าคลื่นพลังดึกดำบรรพ์กำลังสั่นสะเทือนขึ้นสู่ปราการใต้พิภพซันเคนซิทาเดล!'
              : 'You have purified Aetherwood, rescued the villagers, and claimed the first shard! But the resonant hum calls you north toward the Sunken Citadel of Astralis!'}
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
            <span className="text-stone-400 font-pixel block text-[10px]">AETHER SHARD</span>
            <span className="text-sm font-bold text-cyan-300 font-pixel">1 Fragment</span>
          </div>
        </div>

        {/* Action Buttons: Choose Chapter 2 or Village/Expedition */}
        <div className="w-full flex flex-col gap-2.5">
          {onStartChapter2 && (
            <button
              onClick={() => { soundManager.playLevelUp(); onStartChapter2(); }}
              className="pixel-btn w-full py-3.5 px-6 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 hover:from-amber-400 hover:to-amber-600 text-stone-950 font-bold text-xs sm:text-sm tracking-wider flex items-center justify-center gap-2 font-pixel uppercase border-2 border-black shadow-lg"
            >
              <Swords className="w-5 h-5 text-stone-950" />
              <span>{isTh ? '▶ เข้าสู่บทที่ 2: ปราการใต้พิภพซันเคน (CHAPTER 2)' : '▶ BEGIN CHAPTER 2: THE SUNKEN CITADEL'}</span>
            </button>
          )}

          <button
            onClick={() => { soundManager.playClick(); onContinue(); }}
            className="pixel-btn w-full py-3 px-6 bg-stone-900 hover:bg-stone-800 text-stone-200 font-bold text-xs tracking-wider flex items-center justify-center gap-2 font-pixel uppercase border-2 border-black"
          >
            <Compass className="w-4 h-4 text-amber-400" />
            <span>{isTh ? 'สำรวจหมู่บ้าน & ลุยดันเจี้ยนกิลด์ไร้ที่สิ้นสุด' : 'RETURN TO VILLAGE & EXPEDITIONS'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
