import { IN_APP } from '../appMode';
import React, { useState } from 'react';
import { HeroCreator, NewGameSetup } from './HeroCreator';
import { PixelScene } from './PixelScene';
import { heroSprite } from './PixelCharacterRenderer';
import { COMPANION_TEMPLATES } from '../data/companions';
import { ENDINGS, endingsSeen } from '../data/epilogue';
import { Language, PlayerStats } from '../types/game';
import { translations } from '../localization/translations';
import { soundManager } from '../audio/audioManager';
import { SaveSystem } from '../engine/saveSystem';
import { 
  Play, 
  FolderOpen, 
  Settings, 
  Sparkles, 
  ChevronRight, 
  ChevronLeft, 
  User, 
  Users,
  Shield, 
  Swords, 
  Lock, 
  AlertTriangle,
  Flame,
  CheckCircle2,
  BookOpen,
  Dices,
  LogOut
} from 'lucide-react';

interface TitleScreenProps {
  language: Language;
  onSetLanguage: (lang: Language) => void;
  onStartGame: (player: PlayerStats, setup: NewGameSetup) => void;
  onLoadGame: () => void;
  hasSaveGame: boolean;
  onOpenSettings: () => void;
  onOpenCodex: () => void;
  onOpenOnlineParty?: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  language,
  onSetLanguage,
  onStartGame,
  onLoadGame,
  hasSaveGame,
  onOpenSettings,
  onOpenCodex,
  onOpenOnlineParty
}) => {
  const t = translations[language];
  const isTh = language === 'th';

  // Character Creation States
  const [isCreatingHero, setIsCreatingHero] = useState(false);
  const [showNewGameModal, setShowNewGameModal] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  return (
    <div className="relative h-full w-full overflow-y-auto flex p-3 sm:p-6 bg-[#05070d] text-stone-200 overflow-x-hidden select-none">
      {/* The road to Eldermoor, with the people you may meet on it */}
      <div className="fixed inset-0 z-0">
        <PixelScene type="village_star" className="w-full h-full" visibleRows={150}>
          {({ scale, ground, width }) => !isCreatingHero && width > 900 && (
            <>
              {(['aria', 'grok', 'mira', 'kael', 'lyra', 'boran'] as const).map((id, k) => {
                const s = heroSprite(COMPANION_TEMPLATES[id].pixelConfig);
                const size = Math.min(scale, 5) * 0.62;
                return (
                  <img key={id} src={s.url} alt="" draggable={false} className="pixelated absolute animate-breathe max-w-none"
                    style={{ left: `${[7, 15, 22, 78, 86, 93][k]}%`, bottom: ground - [2, 10, 0, 0, 9, 2][k] * scale, width: s.w * size, height: s.h * size, marginLeft: (-s.w * size) / 2, animationDelay: `${-k * 0.4}s`, scale: k > 2 ? '-1 1' : '1 1', filter: 'drop-shadow(0 4px 0 rgba(0,0,0,.45))' }} />
                );
              })}
            </>
          )}
        </PixelScene>
        <div className={`absolute inset-0 pointer-events-none ${isCreatingHero ? 'bg-black/75' : 'bg-gradient-to-b from-black/65 via-black/45 to-black/50'}`} />
      </div>

      {/* ================= MAIN INTERFACE CONTAINER ================= */}
      <div className="relative z-20 w-full max-w-5xl flex flex-col items-center gap-6 text-center m-auto py-6">
        {/* Language Switcher Bar with Medieval Iron Bracket Styling */}
        <div className="pixel-box-wood flex items-center gap-3 px-4 py-2 border-2 border-[#120803] shadow-2xl relative">
          <div className="pixel-rivet absolute -top-1 -left-1" />
          <div className="pixel-rivet absolute -top-1 -right-1" />
          <div className="pixel-rivet absolute -bottom-1 -left-1" />
          <div className="pixel-rivet absolute -bottom-1 -right-1" />

          <span className="text-[11px] font-pixel text-amber-300 font-bold uppercase tracking-wider">
            ⚔️ {t.language}:
          </span>
          <button
            onClick={() => { soundManager.playClick(); onSetLanguage('th'); }}
            className={`pixel-btn px-3 py-1 text-xs font-bold font-pixel transition border border-black ${
              language === 'th' ? 'bg-amber-600 text-stone-950' : 'bg-stone-900 text-stone-400 hover:text-white'
            }`}
          >
            🇹🇭 ไทย
          </button>
          <button
            onClick={() => { soundManager.playClick(); onSetLanguage('en'); }}
            className={`pixel-btn px-3 py-1 text-xs font-bold font-pixel transition border border-black ${
              language === 'en' ? 'bg-amber-600 text-stone-950' : 'bg-stone-900 text-stone-400 hover:text-white'
            }`}
          >
            🇬🇧 English
          </button>
        </div>

        {/* Medieval Title Banner with Handcrafted Pixel Lettering */}
        <div className={`flex-col items-center gap-2 max-w-2xl px-2 ${isCreatingHero ? 'hidden' : 'flex'}`}>
          {/* LARGE PIXEL-ART FANTASY TITLE LETTERING */}
          <div className="relative py-2 px-6">
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-amber-200 tracking-wider font-['Cinzel',serif] drop-shadow-[0_6px_0_#1c0f05] shadow-black">
              CHRONICLES OF AETHERIA
            </h1>
            <div className="mt-1 flex items-center justify-center gap-3">
              <span className="h-0.5 w-12 bg-amber-600" />
              <p className="font-pixel text-[11px] sm:text-xs text-amber-400 font-bold tracking-widest uppercase">
                {isTh ? '✦ มหากาพย์เกมสวมบทบาท D20 เรโทรพิกเซล ✦' : '✦ EPIC MEDIEVAL D20 PIXEL RPG ✦'}
              </p>
              <span className="h-0.5 w-12 bg-amber-600" />
            </div>
          </div>

          <p className="text-xs sm:text-sm text-stone-300 max-w-lg font-['Noto_Sans_Thai',sans-serif] leading-relaxed drop-shadow">
            {t.gameTagline}
          </p>
        </div>

        {!isCreatingHero ? (
          /* ================= MAIN TITLE MENU ================= */
          <div className="w-full max-w-md flex flex-col gap-4">
            {/* 1. [ CONTINUE ] - ONLY RENDERS IF A VALID SAVE GAME EXISTS */}
            {hasSaveGame && (
              <button
                onClick={() => { soundManager.playClick(); onLoadGame(); }}
                className="pixel-btn-gold py-4 px-6 tracking-widest flex items-center justify-center gap-3 text-sm uppercase relative overflow-hidden group"
              >
                <div className="pixel-rivet absolute top-2 left-2" />
                <div className="pixel-rivet absolute top-2 right-2" />
                <div className="pixel-rivet absolute bottom-2 left-2" />
                <div className="pixel-rivet absolute bottom-2 right-2" />
                <FolderOpen className="w-5 h-5 text-amber-200 group-hover:scale-110 transition" />
                <span className="font-bold">
                  ▶ {isTh ? 'เล่นต่อจากจุดเดิม (CONTINUE)' : 'CONTINUE ADVENTURE'}
                </span>
              </button>
            )}

            {/* 2. [ NEW GAME ] */}
            <button
              onClick={() => {
                soundManager.playClick();
                if (hasSaveGame) {
                  setShowNewGameModal(true);
                } else {
                  setIsCreatingHero(true);
                }
              }}
              className="pixel-btn-wood py-4 px-6 tracking-widest flex items-center justify-center gap-3 text-sm uppercase relative overflow-hidden group shadow-2xl"
            >
              <div className="pixel-rivet absolute top-2 left-2" />
              <div className="pixel-rivet absolute top-2 right-2" />
              <div className="pixel-rivet absolute bottom-2 left-2" />
              <div className="pixel-rivet absolute bottom-2 right-2" />
              <Swords className="w-5 h-5 text-amber-300 group-hover:scale-110 transition" />
              <span className="font-bold text-amber-100">
                ⚔️ {isTh ? 'เริ่มเกมใหม่ (NEW GAME)' : 'NEW GAME'}
              </span>
            </button>

            {/* 3. [ ONLINE CO-OP / MULTIPLAYER ] */}
            {onOpenOnlineParty && (
              <button
                onClick={() => {
                  soundManager.playClick();
                  onOpenOnlineParty();
                }}
                className="pixel-btn-wood py-3.5 px-6 tracking-widest flex items-center justify-center gap-3 text-sm uppercase relative overflow-hidden group shadow-2xl bg-gradient-to-r from-[#0f172a] via-[#1e3a8a] to-[#0f172a] border-[#38bdf8] text-blue-100 hover:from-[#1e293b] hover:to-[#2563eb] transition-all"
              >
                <div className="pixel-rivet absolute top-2 left-2" />
                <div className="pixel-rivet absolute top-2 right-2" />
                <div className="pixel-rivet absolute bottom-2 left-2" />
                <div className="pixel-rivet absolute bottom-2 right-2" />
                <Users className="w-5 h-5 text-cyan-300 group-hover:scale-110 transition animate-pulse" />
                <span className="font-bold text-cyan-200">
                  🌐 {isTh ? 'ปาร์ตี้ออนไลน์ (ONLINE CO-OP)' : 'ONLINE CO-OP PARTY'}
                </span>
                <span className="text-[10px] bg-blue-950/80 px-2 py-0.5 border border-cyan-400 font-mono text-cyan-300 ml-1">
                  2-5 PLAYERS
                </span>
              </button>
            )}

            {/* Safe New Game Confirmation Dialog */}
            {showNewGameModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in select-none">
                <div className="w-full max-w-md pixel-box-wood p-6 relative flex flex-col items-center gap-4 text-center border-4 border-[#120803] shadow-2xl">
                  <div className="pixel-rivet absolute top-2 left-2" />
                  <div className="pixel-rivet absolute top-2 right-2" />
                  <div className="pixel-rivet absolute bottom-2 left-2" />
                  <div className="pixel-rivet absolute bottom-2 right-2" />

                  <div className="w-14 h-14 bg-red-950/80 border-2 border-red-500 flex items-center justify-center text-3xl">
                    ⚠️
                  </div>

                  <h3 className="font-pixel text-base font-bold text-amber-200 uppercase tracking-wider">
                    {isTh ? 'มีข้อมูลการผจญภัยเดิมอยู่แล้ว' : 'AN ADVENTURE ALREADY EXISTS'}
                  </h3>

                  <p className="text-xs text-stone-300 font-['Noto_Sans_Thai',sans-serif] leading-relaxed">
                    {isTh
                      ? 'การเริ่มต้นการผจญภัยครั้งใหม่จะลบข้อมูลเซฟปัจจุบันของท่านอย่างถาวร (รวมถึงเลเวล, ไอเทม, ความสัมพันธ์เพื่อนร่วมทาง และความคืบหน้าของเรื่องราว)'
                      : 'Starting a new adventure will permanently delete your current save progression, party relationships, and inventory.'}
                  </p>

                  <div className="flex flex-col sm:flex-row gap-3 w-full mt-2 font-pixel text-xs">
                    <button
                      onClick={() => {
                        soundManager.playClick();
                        setShowNewGameModal(false);
                      }}
                      className="flex-1 pixel-btn-wood py-3 text-stone-300 uppercase tracking-wider"
                    >
                      {isTh ? 'ยกเลิก' : 'CANCEL'}
                    </button>
                    <button
                      onClick={() => {
                        soundManager.playLevelUp();
                        SaveSystem.deleteSave();
                        setShowNewGameModal(false);
                        setIsCreatingHero(true);
                      }}
                      className="flex-1 pixel-btn py-3 bg-red-700 hover:bg-red-600 border-2 border-red-400 text-white font-bold uppercase tracking-wider shadow-lg"
                    >
                      {isTh ? 'ลบเซฟ & เริ่มใหม่' : 'DELETE SAVE & START'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 3. [ CODEX ] & [ SETTINGS ] */}
            <div className="grid grid-cols-2 gap-3.5">
              <button
                onClick={() => { soundManager.playClick(); onOpenCodex(); }}
                className="pixel-btn-wood py-3 px-4 text-xs font-bold flex items-center justify-center gap-2 relative"
              >
                <div className="pixel-rivet absolute top-1.5 left-1.5" />
                <div className="pixel-rivet absolute top-1.5 right-1.5" />
                <div className="pixel-rivet absolute bottom-1.5 left-1.5" />
                <div className="pixel-rivet absolute bottom-1.5 right-1.5" />
                <BookOpen className="w-4 h-4 text-amber-400" />
                <span>{isTh ? 'สารานุกรม' : 'CODEX'}</span>
              </button>

              <button
                onClick={() => { soundManager.playClick(); onOpenSettings(); }}
                className="pixel-btn-wood py-3 px-4 text-xs font-bold flex items-center justify-center gap-2 relative"
              >
                <div className="pixel-rivet absolute top-1.5 left-1.5" />
                <div className="pixel-rivet absolute top-1.5 right-1.5" />
                <div className="pixel-rivet absolute bottom-1.5 left-1.5" />
                <div className="pixel-rivet absolute bottom-1.5 right-1.5" />
                <Settings className="w-4 h-4 text-amber-400" />
                <span>{isTh ? 'ตั้งค่า' : 'SETTINGS'}</span>
              </button>
            </div>

            {/* Exit Game Button */}
            {!IN_APP && <button
              onClick={() => {
                soundManager.playClick();
                setShowExitConfirm(true);
              }}
              className="pixel-btn py-2.5 px-4 bg-stone-950/70 hover:bg-stone-900 border border-stone-800 text-stone-400 hover:text-red-300 text-xs font-pixel flex items-center justify-center gap-2 transition"
            >
              <LogOut className="w-3.5 h-3.5 text-stone-500" />
              <span>{isTh ? 'ออกจากเกม (EXIT GAME)' : 'EXIT GAME'}</span>
            </button>}

            {/* Safe In-Game Exit Notice Modal */}
            {showExitConfirm && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in select-none">
                <div className="w-full max-w-md pixel-box-wood p-6 relative flex flex-col items-center gap-4 text-center border-4 border-[#120803] shadow-2xl">
                  <div className="pixel-rivet absolute top-2 left-2" />
                  <div className="pixel-rivet absolute top-2 right-2" />
                  <div className="pixel-rivet absolute bottom-2 left-2" />
                  <div className="pixel-rivet absolute bottom-2 right-2" />

                  <div className="w-12 h-12 bg-stone-900 border-2 border-amber-600 flex items-center justify-center text-2xl shadow">
                    <LogOut className="w-6 h-6 text-amber-400" />
                  </div>

                  <div>
                    <h3 className="font-pixel text-base sm:text-lg text-amber-200 font-bold mb-1">
                      {isTh ? 'ปิดเกม / ออกจากเกม' : 'EXIT CHRONICLES OF AETHERIA'}
                    </h3>
                    <p className="text-xs text-stone-300 font-['Noto_Sans_Thai',sans-serif] leading-relaxed">
                      {isTh
                        ? 'ข้อมูลความคืบหน้าของท่านปลอดภัยแล้ว หากต้องการออกจากเกม กรุณาปิดแท็บหรือหน้าต่างเบราว์เซอร์นี้'
                        : 'Your progress is safely stored. To exit the game completely, please close this browser tab or window.'}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      soundManager.playClick();
                      setShowExitConfirm(false);
                      try {
                        window.close();
                      } catch {}
                    }}
                    className="pixel-btn-gold py-2.5 px-6 text-xs font-bold uppercase tracking-wider"
                  >
                    {isTh ? 'รับทราบ / ปิดหน้าต่างนี้' : 'UNDERSTOOD / CLOSE'}
                  </button>
                </div>
              </div>
            )}

            {endingsSeen().length > 0 && (
              <p className="text-sm text-amber-100 drop-shadow-[0_2px_0_#000]">
                {isTh ? 'ฉากจบที่พบแล้ว' : 'Endings found'} {endingsSeen().length}/{Object.keys(ENDINGS).length}: {endingsSeen().map(e => ENDINGS[e]?.icon).join(' ')}
              </p>
            )}
          </div>
        ) : (
          <HeroCreator language={language} onCancel={() => setIsCreatingHero(false)} onStart={onStartGame} />
        )}
      </div>
    </div>
  );
};
