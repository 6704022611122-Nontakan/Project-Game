import React from 'react';
import { PlayerStats, Language, Companion } from '../types/game';
import { translations } from '../localization/translations';
import { 
  Backpack, 
  Scroll, 
  User, 
  Save, 
  Settings, 
  Wrench, 
  Coins, 
  Sparkles,
  Heart,
  Droplet,
  Users,
  Flame,
  Map,
  BookOpen
} from 'lucide-react';
import { soundManager } from '../audio/audioManager';
import { PixelCharacterRenderer } from './PixelCharacterRenderer';

interface HeaderHUDProps {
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
  onOpenDebug: () => void;
  onSaveGame: () => void;
  onToggleLanguage: () => void;
  onOpenCodex?: () => void;
  onOpenTavern?: () => void;
  onOpenSkillTree?: () => void;
  onOpenPotionShop?: () => void;
  onOpenTrainer?: () => void;
  onOpenEquipmentShop?: () => void;
  onOpenOnlineParty?: () => void;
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
  isOnlineParty,
  onlinePlayerCount,
  locationName
}) => {
  const t = translations[language];

  const hpPercent = Math.max(0, Math.min(100, Math.round((player.hp / player.maxHp) * 100)));
  const mpPercent = Math.max(0, Math.min(100, Math.round((player.mp / player.maxMp) * 100)));
  const xpPercent = Math.max(0, Math.min(100, Math.round((player.xp / player.nextXp) * 100)));
  const totalPartyMembers = 1 + party.length;

  return (
    <header className="relative z-20 bg-[#140b05] border-b-4 border-[#331c0d] text-stone-200 px-3 py-2 shadow-2xl select-none">
      {/* Wood grain pattern overlay */}
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[linear-gradient(to_bottom,#2d150a_2px,transparent_2px)] bg-[size:100%_8px]" />

      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 relative z-10">
        {/* Left: Player Profile & Quick Stats */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => { soundManager.playClick(); onOpenCharacter(); }}
            className="pixel-btn-wood flex items-center gap-2.5 px-3 py-1.5 transition text-left"
            title={t.character}
          >
            <div className="w-10 h-10 bg-[#0d0703] border-2 border-[#5c371d] flex items-center justify-center overflow-hidden shadow-inner shrink-0">
              {player.pixelConfig ? (
                <PixelCharacterRenderer config={player.pixelConfig} size={36} animate={false} />
              ) : (
                <span className="text-xl font-bold">{player.portrait || '⚔️'}</span>
              )}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-xs font-pixel text-amber-200 truncate max-w-[110px]">{player.name}</span>
                <span className="text-[9px] px-1 py-0.2 bg-[#422006] text-amber-300 font-pixel border border-[#78350f]">
                  Lv.{player.level}
                </span>
              </div>
              <div className="text-[10px] text-stone-400 capitalize font-pixel flex items-center gap-1 mt-0.5">
                <span>{player.raceId} • {player.classId}</span>
              </div>
            </div>
          </button>

          {/* Vitals: Stepped Pixel HP & MP Gauges */}
          <div className="flex flex-col gap-1.5 min-w-[130px] sm:min-w-[160px]">
            {/* HP */}
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              <span className="text-xs">❤️</span>
              <div className="flex-1 bg-[#1a0808] h-3.5 border-2 border-black relative overflow-hidden">
                <div 
                  className="h-full bg-[#dc2626] transition-all duration-200 border-r-2 border-white/50"
                  style={{ width: `${hpPercent}%` }}
                />
                {/* Pixel bar notches */}
                <div className="absolute inset-0 opacity-30 bg-[linear-gradient(90deg,transparent_10px,#000_10px,#000_12px)] bg-[size:12px_100%] pointer-events-none" />
              </div>
              <span className="font-pixel text-[10px] text-red-300 shrink-0 w-12 text-right">
                {player.hp}/{player.maxHp}
              </span>
            </div>

            {/* MP */}
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              <span className="text-xs">💧</span>
              <div className="flex-1 bg-[#09152e] h-3 border-2 border-black relative overflow-hidden">
                <div 
                  className="h-full bg-[#0284c7] transition-all duration-200 border-r-2 border-white/50"
                  style={{ width: `${mpPercent}%` }}
                />
                <div className="absolute inset-0 opacity-30 bg-[linear-gradient(90deg,transparent_10px,#000_10px,#000_12px)] bg-[size:12px_100%] pointer-events-none" />
              </div>
              <span className="font-pixel text-[10px] text-cyan-300 shrink-0 w-12 text-right">
                {player.mp}/{player.maxMp}
              </span>
            </div>
          </div>

          {/* Gold */}
          <div className="hidden md:flex items-center gap-1.5 text-xs text-amber-300 font-pixel px-2.5 py-1 bg-[#1f130a] border-2 border-[#5c371d] shadow">
            <Coins className="w-3.5 h-3.5 text-yellow-400" />
            <span className="font-bold">{player.gold} G</span>
          </div>
        </div>

        {/* Center: Carved Wooden Plaque Location Badge */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1 bg-[#1a0f07] border-2 border-[#452712] text-xs shadow-md">
          <span className="w-2 h-2 bg-amber-400 animate-pulse border border-black" />
          <span className="text-stone-400 font-pixel text-[10px] uppercase">{t.location}:</span>
          <span className="font-pixel text-[11px] font-bold text-amber-200 tracking-wide">{locationName}</span>
        </div>

        {/* Right: Quick Action Controls - Medieval Wood & Iron Buttons */}
        <div className="flex items-center gap-1.5">
          {/* Party Button */}
          <button
            onClick={() => { soundManager.playClick(); onOpenParty(); }}
            className="pixel-btn-wood flex items-center gap-1 px-2.5 py-1.5 text-xs text-amber-200 shadow"
            title={t.party}
          >
            <Users className="w-4 h-4 text-amber-400" />
            <span className="font-bold font-pixel text-[10px]">{totalPartyMembers}/5</span>
          </button>

          {/* Camp Button */}
          <button
            onClick={() => { soundManager.playClick(); onOpenCamp(); }}
            className="pixel-btn-wood flex items-center gap-1 px-2.5 py-1.5 text-xs text-orange-200"
            title={t.camp}
          >
            <Flame className="w-4 h-4 text-orange-400" />
            <span className="hidden sm:inline font-pixel text-[10px]">{t.camp}</span>
          </button>

          {/* Tavern Food & Drink Menu Button */}
          {onOpenTavern && (
            <button
              onClick={() => { soundManager.playClick(); onOpenTavern(); }}
              className="pixel-btn-gold flex items-center gap-1 px-2.5 py-1.5 text-xs text-amber-100 shadow"
              title={language === 'th' ? 'ร้านเหล้าและอาหาร (Tavern & Inn)' : 'Tavern Food & Drink'}
            >
              <span className="text-sm">🍺</span>
              <span className="hidden sm:inline font-pixel text-[10px]">{language === 'th' ? 'โรงเตี๊ยม' : 'Tavern'}</span>
            </button>
          )}

          {/* Skill Tree Button */}
          {onOpenSkillTree && (
            <button
              onClick={() => { soundManager.playClick(); onOpenSkillTree(); }}
              className="pixel-btn-wood flex items-center gap-1 px-2.5 py-1.5 text-xs text-yellow-300 shadow"
              title={language === 'th' ? 'ผังทักษะอาชีพ (Skill Tree)' : 'Class Skill Tree'}
            >
              <span className="text-sm">⚡</span>
              <span className="hidden md:inline font-pixel text-[10px]">{language === 'th' ? 'สกิล' : 'Skills'}</span>
            </button>
          )}

          {/* Potion Shop Button */}
          {onOpenPotionShop && (
            <button
              onClick={() => { soundManager.playClick(); onOpenPotionShop(); }}
              className="pixel-btn-wood flex items-center gap-1 px-2.5 py-1.5 text-xs text-emerald-300 shadow"
              title={language === 'th' ? 'ร้านยาปรุงสมุนไพร (Apothecary)' : 'Potion Shop'}
            >
              <span className="text-sm">⚗️</span>
              <span className="hidden lg:inline font-pixel text-[10px]">{language === 'th' ? 'ร้านยา' : 'Potions'}</span>
            </button>
          )}

          {/* Equipment Armory & Forge Button */}
          {onOpenEquipmentShop && (
            <button
              onClick={() => { soundManager.playClick(); onOpenEquipmentShop(); }}
              className="pixel-btn-wood flex items-center gap-1 px-2.5 py-1.5 text-xs text-amber-300 shadow"
              title={language === 'th' ? 'โรงตีเหล็กและคลังแสง (Armory & Forge)' : 'Armory & Forge'}
            >
              <span className="text-sm">⚒️</span>
              <span className="hidden lg:inline font-pixel text-[10px]">{language === 'th' ? 'คลังแสง' : 'Armory'}</span>
            </button>
          )}

          {/* Online Co-op Party Button */}
          {onOpenOnlineParty && (
            <button
              onClick={() => { soundManager.playClick(); onOpenOnlineParty(); }}
              className={`pixel-btn-wood flex items-center gap-1 px-2.5 py-1.5 text-xs shadow ${isOnlineParty ? 'border-cyan-400 text-cyan-200 bg-blue-950/70' : 'text-stone-300'}`}
              title={language === 'th' ? 'ปาร์ตี้ออนไลน์ (Online Co-op Party)' : 'Online Co-op Party'}
            >
              <Users className={`w-4 h-4 ${isOnlineParty ? 'text-cyan-300 animate-pulse' : 'text-stone-400'}`} />
              <span className="hidden xl:inline font-pixel text-[10px]">
                {language === 'th' ? 'ปาร์ตี้' : 'Party'}
              </span>
              {isOnlineParty && onlinePlayerCount && onlinePlayerCount > 1 && (
                <span className="px-1 bg-cyan-900 border border-cyan-400 text-cyan-200 text-[9px] font-mono">
                  {onlinePlayerCount}
                </span>
              )}
            </button>
          )}

          {/* World Map Button */}
          <button
            onClick={() => { soundManager.playClick(); onOpenMap(); }}
            className="pixel-btn-wood p-1.5 text-cyan-200"
            title={t.worldMap}
          >
            <Map className="w-4 h-4 text-cyan-400" />
          </button>

          {/* Inventory */}
          <button
            onClick={() => { soundManager.playClick(); onOpenInventory(); }}
            className="pixel-btn-wood p-1.5 text-amber-300"
            title={t.inventory}
          >
            <Backpack className="w-4 h-4 text-amber-400" />
          </button>

          {/* Quests */}
          <button
            onClick={() => { soundManager.playClick(); onOpenQuests(); }}
            className="pixel-btn-wood p-1.5 text-indigo-300"
            title={t.quests}
          >
            <Scroll className="w-4 h-4 text-indigo-400" />
          </button>

          {/* Codex Lore */}
          {onOpenCodex && (
            <button
              onClick={() => { soundManager.playClick(); onOpenCodex(); }}
              className="pixel-btn-wood p-1.5 text-amber-300"
              title={language === 'th' ? 'สารานุกรม (Codex)' : 'Codex Lore'}
            >
              <BookOpen className="w-4 h-4 text-amber-400" />
            </button>
          )}

          {/* Save Game */}
          <button
            onClick={() => { soundManager.playClick(); onSaveGame(); }}
            className="pixel-btn-wood p-1.5 text-emerald-300"
            title={t.saveGame}
          >
            <Save className="w-4 h-4 text-emerald-400" />
          </button>

          {/* Language Switch */}
          <button
            onClick={() => { soundManager.playClick(); onToggleLanguage(); }}
            className="pixel-btn-wood px-2 py-1.5 text-[10px] font-bold text-amber-300 font-pixel"
            title="Toggle Language / เปลี่ยนภาษา"
          >
            {language === 'th' ? '🇹🇭 ไทย' : '🇬🇧 EN'}
          </button>

          <button
            onClick={() => { soundManager.playClick(); onOpenSettings(); }}
            className="pixel-btn-wood p-1.5 text-stone-300"
            title={t.settings}
          >
            <Settings className="w-4 h-4 text-stone-400" />
          </button>

          <button
            onClick={() => { soundManager.playClick(); onOpenDebug(); }}
            className="pixel-btn-wood p-1.5 text-yellow-400"
            title={t.debug}
          >
            <Wrench className="w-4 h-4 text-yellow-400" />
          </button>
        </div>
      </div>
    </header>
  );
};
