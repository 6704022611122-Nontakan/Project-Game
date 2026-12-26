import React, { useState } from 'react';
import { PART_NAMES, eventDef } from '../engine/realm';
import { RealmState } from '../types/game';
import { Portrait } from './Portrait';
import { dressed } from '../art/dress';
import { PlayerStats, Language, Companion } from '../types/game';
import { translations } from '../localization/translations';
import { 
  Backpack, 
  Scroll, 
  Settings, 
  Wrench, 
  Coins, 
  Users, 
  Flame, 
  Map, 
  BookOpen, 
  Menu, 
  X, 
  Save, 
  Home
} from 'lucide-react';
import { soundManager } from '../audio/audioManager';
import { PixelCharacterRenderer } from './PixelCharacterRenderer';

interface HeaderHUDProps {
  realm?: RealmState;
  onOpenRealm?: () => void;
  player: PlayerStats;
  party: Companion[];
  language: Language;
  onOpenInventory: () => void;
  onOpenQuests: () => void;
  onOpenCharacter: () => void;
  onOpenParty: () => void;
  onOpenCamp: () => void;
  onOpenMap: () => void;
  onOpenSettings: () => void;
  onOpenDebug?: () => void;
  onSaveGame: () => void;
  onToggleLanguage: () => void;
  onOpenCodex?: () => void;
  onOpenTavern?: () => void;
  onOpenSkillTree?: () => void;
  onOpenPotionShop?: () => void;
  onOpenTrainer?: () => void;
  onOpenEquipmentShop?: () => void;
  onOpenOnlineParty?: () => void;
  onReturnToMainMenu?: () => void;
  isOnlineParty?: boolean;
  onlinePlayerCount?: number;
  locationName: string;
}

export const HeaderHUD: React.FC<HeaderHUDProps> = ({
  player,
  party,
  language,
  onOpenInventory,
  onOpenQuests,
  onOpenCharacter,
  onOpenParty,
  onOpenCamp,
  onOpenMap,
  realm,
  onOpenRealm,
  onOpenSettings,
  onOpenDebug,
  onSaveGame,
  onToggleLanguage,
  onOpenCodex,
  onOpenTavern,
  onOpenSkillTree,
  onOpenPotionShop,
  onOpenTrainer,
  onOpenEquipmentShop,
  onOpenOnlineParty,
  onReturnToMainMenu,
  isOnlineParty,
  onlinePlayerCount,
  locationName
}) => {
  const t = translations[language];
  const isTh = language === 'th';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const hpPercent = Math.max(0, Math.min(100, Math.round((player.hp / player.maxHp) * 100)));
  const mpPercent = Math.max(0, Math.min(100, Math.round((player.mp / player.maxMp) * 100)));
  const totalPartyMembers = 1 + party.length;

  return (
    <header className="relative z-30 bg-[#140b05] border-b-4 border-[#331c0d] text-stone-200 px-2 sm:px-4 py-2 shadow-2xl select-none">
      {/* Wood grain pattern overlay */}
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[linear-gradient(to_bottom,#2d150a_2px,transparent_2px)] bg-[size:100%_8px]" />

      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 relative z-10">
        {/* Left: Player Profile & Touch-friendly Vitals */}
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
          <button 
            onClick={() => { soundManager.playClick(); onOpenCharacter(); }}
            className="pixel-btn-wood shrink-0 flex items-center gap-1 sm:gap-2 px-1.5 sm:px-3 py-1 transition text-left cursor-pointer active:scale-95"
            title={t.character}
          >
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-[#0d0703] border-2 border-[#5c371d] flex items-center justify-center overflow-hidden shadow-inner shrink-0">
              {player.pixelConfig ? (
                <Portrait config={dressed(player)} size={40} />
              ) : (
                <span className="text-lg font-bold">{player.portrait || '⚔️'}</span>
              )}
            </div>
            <div>
              <div className="flex items-center gap-1">
                <span className="font-bold text-[11px] sm:text-xs font-pixel text-amber-200 truncate hidden sm:inline sm:max-w-[120px]">{player.name}</span>
                <span className="hidden sm:inline text-[9px] px-1 py-0.2 bg-[#422006] text-amber-300 font-pixel border border-[#78350f]">
                  Lv.{player.level}
                </span>
              </div>
              <div className="text-[9px] text-stone-400 capitalize font-pixel hidden sm:block">
                {player.raceId} • {player.classId}
              </div>
            </div>
          </button>

          {/* Stepped Pixel HP & MP Gauges */}
          <div className="flex flex-col gap-1 w-[92px] sm:w-[140px] shrink-0">
            {/* HP */}
            <div className="flex items-center gap-1 text-[10px] sm:text-xs font-semibold">
              <span className="text-[10px]">❤️</span>
              <div className="flex-1 bg-[#1a0808] h-3 sm:h-3.5 border border-black relative overflow-hidden">
                <div 
                  className="h-full bg-[#dc2626] transition-all duration-200 border-r-2 border-white/50"
                  style={{ width: `${hpPercent}%` }}
                />
              </div>
              <span className="font-pixel text-[9px] sm:text-[10px] text-red-300 shrink-0 w-10 sm:w-12 text-right">
                {player.hp}/{player.maxHp}
              </span>
            </div>

            {/* MP */}
            <div className="flex items-center gap-1 text-[10px] sm:text-xs font-semibold">
              <span className="text-[10px]">💧</span>
              <div className="flex-1 bg-[#09152e] h-2.5 sm:h-3 border border-black relative overflow-hidden">
                <div 
                  className="h-full bg-[#0284c7] transition-all duration-200 border-r-2 border-white/50"
                  style={{ width: `${mpPercent}%` }}
                />
              </div>
              <span className="font-pixel text-[9px] sm:text-[10px] text-cyan-300 shrink-0 w-10 sm:w-12 text-right">
                {player.mp}/{player.maxMp}
              </span>
            </div>
          </div>

        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-1 shrink-0">
          {/* Gold */}
          <div className="flex items-center gap-1 text-[11px] sm:text-xs text-amber-300 font-pixel px-1 sm:px-2 py-1 bg-[#1f130a] border border-[#5c371d] shadow shrink-0">
            <Coins className="w-3 h-3 text-yellow-400" />
            <span className="font-bold">{player.gold}G</span>
          </div>
        {/* The world's calendar: a red dot means something is going wrong */}
        {realm && onOpenRealm && (
          <button type="button" onClick={() => { soundManager.playClick(); onOpenRealm(); }} data-realm
            aria-label={isTh ? 'ข่าวสารโลก' : 'World news'}
            className={`relative shrink-0 flex items-center gap-1 px-2 py-0.5 sm:py-1.5 border-2 text-xs cursor-pointer justify-center ${realm.active.some(a => !eventDef(a.id)?.friendly) ? 'bg-red-950 border-red-500 text-red-100' : realm.active.length ? 'bg-emerald-950 border-emerald-600 text-emerald-100' : 'bg-[#1a0f07] border-[#5c371d] text-amber-100'}`}>
            <span>{PART_NAMES[realm.part][0]}</span>
            <span className="whitespace-nowrap">{isTh ? 'วัน' : 'Day'} {realm.day}</span>
            {realm.active.length > 0 && <span className="min-w-4 px-1 bg-amber-300 text-stone-950 font-bold text-center">{realm.active.length}</span>}
          </button>
        )}
        </div>

        {/* Center: Location Badge (Desktop/Tablet) */}
        <div className="hidden 2xl:flex items-center gap-2 px-3 py-1 bg-[#1a0f07] border-2 border-[#452712] text-xs shadow-md">
          <span className="w-2 h-2 bg-amber-400 animate-pulse border border-black" />
          <span className="text-stone-400 font-pixel text-[10px] uppercase">{t.location}:</span>
          <span className="font-pixel text-[11px] font-bold text-amber-200 tracking-wide truncate max-w-[160px]">{locationName}</span>
        </div>

        {/* Desktop Controls Row */}
        <div className="hidden md:flex items-center gap-1.5">
          {/* Party Roster */}
          <button
            onClick={() => { soundManager.playClick(); onOpenParty(); }}
            className="pixel-btn-wood flex items-center gap-1 px-2.5 py-1.5 text-xs text-amber-200 shadow cursor-pointer"
            title={t.party}
          >
            <Users className="w-4 h-4 text-amber-400" />
            <span className="font-bold font-pixel text-[10px]">{totalPartyMembers}/5</span>
          </button>

          {/* Online Co-op */}
          {onOpenOnlineParty && (
            <button
              onClick={() => { soundManager.playClick(); onOpenOnlineParty(); }}
              className={`pixel-btn-wood flex items-center gap-1 px-2.5 py-1.5 text-xs shadow cursor-pointer ${isOnlineParty ? 'border-cyan-400 text-cyan-200 bg-blue-950/70' : 'text-stone-300'}`}
              title={isTh ? 'ปาร์ตี้ออนไลน์ (Online Party)' : 'Online Co-op Party'}
            >
              <Users className={`w-4 h-4 ${isOnlineParty ? 'text-cyan-300 animate-pulse' : 'text-stone-400'}`} />
              <span className="font-pixel text-[10px]">{isTh ? 'ออนไลน์' : 'Online'}</span>
            </button>
          )}

          {/* Camp */}
          <button
            onClick={() => { soundManager.playClick(); onOpenCamp(); }}
            className="pixel-btn-wood flex items-center gap-1 px-2.5 py-1.5 text-xs text-orange-200 cursor-pointer"
            title={t.camp}
          >
            <Flame className="w-4 h-4 text-orange-400" />
            <span className="font-pixel text-[10px]">{t.camp}</span>
          </button>

          {/* World Map */}
          <button
            onClick={() => { soundManager.playClick(); onOpenMap(); }}
            className="pixel-btn-wood p-2 text-cyan-200 cursor-pointer"
            title={t.worldMap}
          >
            <Map className="w-4 h-4 text-cyan-400" />
          </button>

          {/* Inventory */}
          <button
            onClick={() => { soundManager.playClick(); onOpenInventory(); }}
            className="pixel-btn-wood p-2 text-amber-300 cursor-pointer"
            title={t.inventory}
          >
            <Backpack className="w-4 h-4 text-amber-400" />
          </button>

          {/* Quests */}
          <button
            onClick={() => { soundManager.playClick(); onOpenQuests(); }}
            className="pixel-btn-wood p-2 text-indigo-300 cursor-pointer"
            title={t.quests}
          >
            <Scroll className="w-4 h-4 text-indigo-400" />
          </button>

          {/* Codex */}
          {onOpenCodex && (
            <button
              onClick={() => { soundManager.playClick(); onOpenCodex(); }}
              className="pixel-btn-wood p-2 text-amber-300 cursor-pointer"
              title={isTh ? 'สารานุกรม' : 'Codex'}
            >
              <BookOpen className="w-4 h-4 text-amber-400" />
            </button>
          )}

          {/* Save Game */}
          <button
            onClick={() => { soundManager.playClick(); onSaveGame(); }}
            className="pixel-btn-wood p-2 text-emerald-300 cursor-pointer"
            title={t.saveGame}
          >
            <Save className="w-4 h-4 text-emerald-400" />
          </button>

          {/* Language Switch */}
          <button
            onClick={() => { soundManager.playClick(); onToggleLanguage(); }}
            className="pixel-btn-wood px-2 py-1.5 text-[10px] font-bold text-amber-300 font-pixel cursor-pointer"
            title="Toggle Language / เปลี่ยนภาษา"
          >
            {language === 'th' ? '🇹🇭 ไทย' : '🇬🇧 EN'}
          </button>

          {/* Settings Modal (Contains Main Menu Exit) */}
          <button
            onClick={() => { soundManager.playClick(); onOpenSettings(); }}
            className="pixel-btn-wood p-2 text-stone-300 cursor-pointer"
            title={t.settings}
          >
            <Settings className="w-4 h-4 text-stone-400" />
          </button>

          {/* Debug */}
          {onOpenDebug && <button
            onClick={() => { soundManager.playClick(); onOpenDebug(); }}
            className="pixel-btn-wood p-2 text-yellow-400 cursor-pointer"
            title={t.debug}
          >
            <Wrench className="w-4 h-4 text-yellow-400" />
          </button>}
        </div>

        {/* Mobile Header: Compact Quick Menu Toggle */}
        <div className="flex md:hidden items-center gap-1.5">
          <button
            onClick={() => { soundManager.playClick(); onOpenInventory(); }}
            className="pixel-btn-wood p-2 text-amber-300 cursor-pointer"
            title={t.inventory}
            aria-label="Inventory"
          >
            <Backpack className="w-4 h-4 text-amber-400" />
          </button>

          <button
            onClick={() => { soundManager.playClick(); onOpenCamp(); }}
            className="pixel-btn-wood p-2 text-orange-300 cursor-pointer"
            title={t.camp}
            aria-label="Camp"
          >
            <Flame className="w-4 h-4 text-orange-400" />
          </button>

          <button
            onClick={() => { soundManager.playClick(); setMobileMenuOpen(!mobileMenuOpen); }}
            className={`pixel-btn p-2 border-2 text-xs font-pixel flex items-center justify-center cursor-pointer transition ${
              mobileMenuOpen ? 'bg-amber-600 text-stone-950 border-amber-300' : 'bg-stone-900 text-amber-300 border-amber-600'
            }`}
            aria-label="Menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu (Expandable with large touch targets) */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-2 pt-2 border-t-2 border-[#331c0d] bg-[#120803] p-3 flex flex-col gap-2 text-xs font-pixel shadow-2xl animate-fade-in">
          <div className="text-[10px] text-amber-400 font-bold mb-1 flex items-center justify-between">
            <span>📍 {locationName}</span>
            <span>{isTh ? 'เมนูปาร์ตี้ & ระบบ' : 'Party & System'}</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => { soundManager.playClick(); onOpenCharacter(); setMobileMenuOpen(false); }}
              className="pixel-btn-wood py-2.5 px-3 flex items-center gap-2 text-left"
            >
              <span>👤</span>
              <span>{t.character}</span>
            </button>

            <button
              onClick={() => { soundManager.playClick(); onOpenParty(); setMobileMenuOpen(false); }}
              className="pixel-btn-wood py-2.5 px-3 flex items-center gap-2 text-left"
            >
              <Users className="w-4 h-4 text-amber-400" />
              <span>{t.party} ({totalPartyMembers}/5)</span>
            </button>

            <button
              onClick={() => { soundManager.playClick(); onOpenQuests(); setMobileMenuOpen(false); }}
              className="pixel-btn-wood py-2.5 px-3 flex items-center gap-2 text-left"
            >
              <Scroll className="w-4 h-4 text-indigo-400" />
              <span>{t.quests}</span>
            </button>

            <button
              onClick={() => { soundManager.playClick(); onOpenMap(); setMobileMenuOpen(false); }}
              className="pixel-btn-wood py-2.5 px-3 flex items-center gap-2 text-left"
            >
              <Map className="w-4 h-4 text-cyan-400" />
              <span>{t.worldMap}</span>
            </button>

            {onOpenOnlineParty && (
              <button
                onClick={() => { soundManager.playClick(); onOpenOnlineParty(); setMobileMenuOpen(false); }}
                className="pixel-btn-wood py-2.5 px-3 flex items-center gap-2 text-left text-cyan-300"
              >
                <span>🌐</span>
                <span>{isTh ? 'ปาร์ตี้ออนไลน์' : 'Online Co-op'}</span>
              </button>
            )}

            {onOpenCodex && (
              <button
                onClick={() => { soundManager.playClick(); onOpenCodex(); setMobileMenuOpen(false); }}
                className="pixel-btn-wood py-2.5 px-3 flex items-center gap-2 text-left text-amber-300"
              >
                <BookOpen className="w-4 h-4 text-amber-400" />
                <span>{isTh ? 'สารานุกรม' : 'Codex'}</span>
              </button>
            )}

            <button
              onClick={() => { soundManager.playClick(); onSaveGame(); }}
              className="pixel-btn-wood py-2.5 px-3 flex items-center gap-2 text-left text-emerald-300"
            >
              <Save className="w-4 h-4 text-emerald-400" />
              <span>{t.saveGame}</span>
            </button>

            <button
              onClick={() => { soundManager.playClick(); onToggleLanguage(); }}
              className="pixel-btn-wood py-2.5 px-3 flex items-center gap-2 text-left text-amber-200"
            >
              <span>🌐</span>
              <span>{language === 'th' ? '🇹🇭 ไทย' : '🇬🇧 English'}</span>
            </button>

            <button
              onClick={() => { soundManager.playClick(); onOpenSettings(); setMobileMenuOpen(false); }}
              className="pixel-btn-wood py-2.5 px-3 flex items-center gap-2 text-left text-stone-300"
            >
              <Settings className="w-4 h-4 text-stone-400" />
              <span>{t.settings}</span>
            </button>

            {onReturnToMainMenu && (
              <button
                onClick={() => {
                  soundManager.playClick();
                  setMobileMenuOpen(false);
                  onReturnToMainMenu();
                }}
                className="pixel-btn-gold py-2.5 px-3 flex items-center gap-2 text-left font-bold"
              >
                <Home className="w-4 h-4 text-amber-300" />
                <span>{isTh ? 'กลับสู่หน้าหลัก' : 'Main Menu'}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
