import React, { useState } from 'react';
import { ExpandedClassId, RaceId, BackgroundId, Language, PlayerStats, PixelCharacterConfig } from '../types/game';
import { RACES } from '../data/races';
import { CLASSES } from '../data/classes';
import { BACKGROUNDS } from '../data/backgrounds';
import { GAME_ITEMS } from '../data/items';
import { translations } from '../localization/translations';
import { soundManager } from '../audio/audioManager';
import { SaveSystem } from '../engine/saveSystem';
import { PixelCharacterRenderer } from './PixelCharacterRenderer';
import { PixelCharacterCustomizer, PRESET_OPTIONS } from './PixelCharacterCustomizer';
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
  onStartGame: (player: PlayerStats) => void;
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
  const [creationStep, setCreationStep] = useState<'race' | 'class' | 'background' | 'visuals' | 'summary'>('race');
  const [selectedRace, setSelectedRace] = useState<RaceId>('human');
  const [selectedClass, setSelectedClass] = useState<ExpandedClassId>('fighter');
  const [selectedBackground, setSelectedBackground] = useState<BackgroundId>('soldier');
  const [playerName, setPlayerName] = useState('Valen');

  const raceDef = RACES[selectedRace];
  const classDef = CLASSES[selectedClass];
  const bgDef = BACKGROUNDS[selectedBackground];

  // Pixel Art Customizer State
  const [pixelConfig, setPixelConfig] = useState<PixelCharacterConfig>(
    raceDef.defaultPixelConfig || {
      presetId: 'knight',
      hairStyle: 'short',
      hairColor: '#b45309',
      skinTone: '#fed7aa',
      headwear: 'knight_helm',
      outfit: 'plate_armor',
      heldItem: 'sword_shield'
    }
  );

  // When race changes, enforce D&D class & background restrictions & load racial pixel archetype
  const handleSelectRace = (newRace: RaceId) => {
    soundManager.playClick();
    setSelectedRace(newRace);
    const targetRaceDef = RACES[newRace];

    // If current class is forbidden for this new race, auto-select first allowed class
    if (!targetRaceDef.allowedClasses.includes(selectedClass)) {
      setSelectedClass(targetRaceDef.allowedClasses[0]);
    }

    // If current background is forbidden for this new race, auto-select first allowed background
    if (!targetRaceDef.allowedBackgrounds.includes(selectedBackground)) {
      setSelectedBackground(targetRaceDef.allowedBackgrounds[0]);
    }

    // Switch default pixel sprite
    if (targetRaceDef.defaultPixelConfig) {
      setPixelConfig(targetRaceDef.defaultPixelConfig);
    }
  };

  const RANDOM_HERO_NAMES = [
    'Aethelred', 'Garrick', 'Valeria', 'Corvus', 'Rowan', 'Kaelen', 'Brynn', 'Dorin', 'Seraphina', 'Theron', 'Elowen', 'Boran', 'Althea', 'Morrigan'
  ];

  const handleRandomizeHeroName = () => {
    soundManager.playDiceRoll();
    const name = RANDOM_HERO_NAMES[Math.floor(Math.random() * RANDOM_HERO_NAMES.length)];
    setPlayerName(name);
  };

  // Compute D&D stats
  const baseScores = { str: 14, dex: 12, con: 14, int: 10, wis: 10, cha: 10 };
  const finalAbilities = {
    str: baseScores.str + (raceDef.abilityBonuses.str || 0),
    dex: baseScores.dex + (raceDef.abilityBonuses.dex || 0),
    con: baseScores.con + (raceDef.abilityBonuses.con || 0),
    int: baseScores.int + (raceDef.abilityBonuses.int || 0),
    wis: baseScores.wis + (raceDef.abilityBonuses.wis || 0),
    cha: baseScores.cha + (raceDef.abilityBonuses.cha || 0)
  };

  const handleConfirmHero = () => {
    soundManager.playLevelUp();
    const name = playerName.trim() || (isTh ? 'วาเลน' : 'Valen');

    const startingWeapon = GAME_ITEMS[classDef.startingWeaponId] || GAME_ITEMS.iron_sword;
    const startingArmor = GAME_ITEMS[classDef.startingArmorId] || GAME_ITEMS.leather_armor;

    const startingAetherResonance = selectedRace === 'elf' ? 25 
      : (selectedRace === 'dragonborn' ? 20 
      : (selectedRace === 'tiefling' ? 18 : 10));

    const hero: PlayerStats = {
      id: 'player',
      name,
      raceId: selectedRace,
      classId: selectedClass,
      backgroundId: selectedBackground,
      level: 1,
      hp: classDef.baseHp,
      maxHp: classDef.baseHp,
      mp: classDef.baseMp,
      maxMp: classDef.baseMp,
      atk: classDef.baseAtk,
      def: classDef.baseDef,
      ac: classDef.baseAc + (selectedRace === 'dwarf' || selectedRace === 'dragonborn' ? 1 : 0),
      xp: 0,
      nextXp: 100,
      gold: 30 + bgDef.startingBonusGold,
      abilities: finalAbilities,
      guarding: false,
      isDowned: false,
      statusEffects: [],
      equipment: {
        mainHand: startingWeapon,
        chest: startingArmor
      },
      equippedWeapon: startingWeapon,
      equippedArmor: startingArmor,
      formation: classDef.preferredFormation,
      portrait: raceDef.icon,
      pixelConfig: pixelConfig,
      aetherResonance: startingAetherResonance,
      backgroundPassiveId: selectedBackground,
      uniqueKnowledge: [
        isTh ? (bgDef.uniqueKnowledgeTh || '') : (bgDef.uniqueKnowledgeEn || '')
      ]
    };

    onStartGame(hero);
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-3 sm:p-6 bg-[#05070d] text-stone-200 overflow-x-hidden select-none">
      {/* ================= MEDIEVAL PIXEL ART CASTLE NIGHT ENVIRONMENT ================= */}
      {/* 1. Dark Night Sky Gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#04060c] via-[#0b101e] to-[#16120e] pointer-events-none" />

      {/* 2. Pixel Full Moon with Crater Details & Halo Glow */}
      <div className="absolute top-8 right-12 sm:right-28 pointer-events-none select-none z-0">
        <div className="relative w-20 h-20 sm:w-28 sm:h-28 bg-[#fef08a] rounded-none shadow-[0_0_60px_#fde047] pixelated border-4 border-[#ca8a04]">
          {/* Craters */}
          <div className="absolute top-3 left-4 w-4 h-4 bg-[#eab308]/60" />
          <div className="absolute top-8 left-10 w-6 h-6 bg-[#eab308]/60" />
          <div className="absolute bottom-4 left-5 w-5 h-3 bg-[#eab308]/50" />
          <div className="absolute top-5 right-4 w-3 h-5 bg-[#ca8a04]/40" />
        </div>
      </div>

      {/* 3. Pixel Clouds Drifting */}
      <div className="absolute top-14 inset-x-0 h-16 pointer-events-none overflow-hidden opacity-30 z-0">
        <div className="animate-cloud-slow flex gap-64">
          <div className="w-48 h-8 bg-[#334155] rounded-none relative">
            <div className="absolute -top-4 left-6 w-24 h-4 bg-[#334155]" />
            <div className="absolute -top-7 left-12 w-16 h-3 bg-[#475569]" />
          </div>
          <div className="w-64 h-10 bg-[#1e293b] rounded-none relative">
            <div className="absolute -top-5 left-10 w-32 h-5 bg-[#334155]" />
          </div>
        </div>
      </div>

      <div className="absolute top-28 inset-x-0 h-12 pointer-events-none overflow-hidden opacity-20 z-0">
        <div className="animate-cloud-fast flex gap-80">
          <div className="w-56 h-6 bg-[#475569] rounded-none relative">
            <div className="absolute -top-3 left-8 w-20 h-3 bg-[#64748b]" />
          </div>
        </div>
      </div>

      {/* 4. Flying Pixel Bats */}
      <div className="absolute top-20 left-10 pointer-events-none z-0 animate-bat">
        <div className="flex items-center gap-1 text-xs text-amber-200/80 font-pixel scale-125">
          <span>▲▼▲</span>
        </div>
      </div>
      <div className="absolute top-32 left-1/3 pointer-events-none z-0 animate-bat" style={{ animationDelay: '-8s' }}>
        <div className="flex items-center gap-1 text-[10px] text-stone-400 font-pixel">
          <span>▲▼▲</span>
        </div>
      </div>

      {/* 5. Distant Mountain Silhouette */}
      <div className="absolute bottom-28 inset-x-0 h-44 flex items-end justify-between pointer-events-none opacity-40 z-0">
        <div className="w-0 h-0 border-l-[160px] border-l-transparent border-r-[160px] border-r-transparent border-b-[200px] border-b-[#0c1220]" />
        <div className="w-0 h-0 border-l-[220px] border-l-transparent border-r-[220px] border-r-transparent border-b-[260px] border-b-[#070b14]" />
        <div className="w-0 h-0 border-l-[180px] border-l-transparent border-r-[180px] border-r-transparent border-b-[220px] border-b-[#0c1220]" />
      </div>

      {/* 6. Distant Forest Pine Tree Line */}
      <div className="absolute bottom-20 inset-x-0 h-24 flex items-end justify-around pointer-events-none opacity-50 z-0">
        {[...Array(24)].map((_, i) => (
          <div
            key={i}
            className="w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-b-[40px] border-b-[#06180f]"
            style={{ marginBottom: `${(i % 5) * 4}px` }}
          />
        ))}
      </div>

      {/* 7. Foreground Pixel Castle Ramparts, Towers & Lit Arched Windows */}
      <div className="absolute bottom-0 inset-x-0 h-32 bg-[#120e0a] border-t-4 border-[#332214] pointer-events-none flex justify-between items-end px-4 sm:px-12 z-0">
        {/* Left Watchtower */}
        <div className="w-20 sm:w-28 h-40 bg-[#1c140d] border-x-4 border-t-4 border-[#382312] relative flex flex-col items-center">
          {/* Battlements / Crenellations */}
          <div className="absolute -top-3 inset-x-0 flex justify-between px-1">
            <div className="w-4 h-3 bg-[#382312]" />
            <div className="w-4 h-3 bg-[#382312]" />
            <div className="w-4 h-3 bg-[#382312]" />
          </div>
          {/* Glowing Torchlit Arched Window */}
          <div className="mt-8 w-5 h-10 bg-amber-400 border-2 border-black rounded-t-lg shadow-[0_0_15px_#f59e0b] animate-pulse" />
          {/* Waving Castle Pennant Banner */}
          <div className="absolute -top-12 left-2 w-1.5 h-10 bg-stone-700">
            <div className="w-7 h-4 bg-red-800 border border-black shadow" />
          </div>
        </div>

        {/* Center Castle Gatehouse with Portcullis */}
        <div className="hidden sm:flex flex-col items-center">
          <div className="w-36 h-24 bg-[#18110b] border-x-4 border-t-4 border-[#382312] relative flex items-end justify-center">
            {/* Crenellations */}
            <div className="absolute -top-3 inset-x-0 flex justify-between px-1">
              <div className="w-5 h-3 bg-[#382312]" />
              <div className="w-5 h-3 bg-[#382312]" />
              <div className="w-5 h-3 bg-[#382312]" />
              <div className="w-5 h-3 bg-[#382312]" />
            </div>
            {/* Iron Portcullis Gate */}
            <div className="w-16 h-20 bg-stone-950 border-x-2 border-t-2 border-stone-800 rounded-t-xl relative flex justify-around p-1 shadow-inner">
              <div className="w-1 h-full bg-stone-700" />
              <div className="w-1 h-full bg-stone-700" />
              <div className="w-1 h-full bg-stone-700" />
            </div>
          </div>
        </div>

        {/* Right Watchtower */}
        <div className="w-20 sm:w-28 h-40 bg-[#1c140d] border-x-4 border-t-4 border-[#382312] relative flex flex-col items-center">
          <div className="absolute -top-3 inset-x-0 flex justify-between px-1">
            <div className="w-4 h-3 bg-[#382312]" />
            <div className="w-4 h-3 bg-[#382312]" />
            <div className="w-4 h-3 bg-[#382312]" />
          </div>
          <div className="mt-8 w-5 h-10 bg-amber-400 border-2 border-black rounded-t-lg shadow-[0_0_15px_#f59e0b] animate-pulse" />
          <div className="absolute -top-12 right-2 w-1.5 h-10 bg-stone-700">
            <div className="w-7 h-4 bg-amber-700 border border-black shadow" />
          </div>
        </div>
      </div>

      {/* 8. Retro CRT Pixel Scanlines Overlay */}
      <div className="absolute inset-0 pixel-scanlines opacity-50 pointer-events-none z-10" />

      {/* 9. Atmospheric Medieval Castle Torch Pillars (Left & Right) with animated sparks */}
      <div className="hidden xl:flex fixed left-8 top-1/2 -translate-y-1/2 flex-col items-center gap-3 z-20 pointer-events-none">
        <div className="animate-torch text-4xl select-none">🔥</div>
        <div className="w-7 h-56 bg-stone-900 border-4 border-amber-950 pixel-panel shadow-2xl flex flex-col items-center justify-around py-4">
          <div className="w-4 h-2 bg-amber-800 border border-black" />
          <div className="w-4 h-2 bg-amber-800 border border-black" />
          <div className="w-4 h-2 bg-amber-800 border border-black" />
          <div className="w-4 h-2 bg-amber-800 border border-black" />
        </div>
      </div>

      <div className="hidden xl:flex fixed right-8 top-1/2 -translate-y-1/2 flex-col items-center gap-3 z-20 pointer-events-none">
        <div className="animate-torch text-4xl select-none">🔥</div>
        <div className="w-7 h-56 bg-stone-900 border-4 border-amber-950 pixel-panel shadow-2xl flex flex-col items-center justify-around py-4">
          <div className="w-4 h-2 bg-amber-800 border border-black" />
          <div className="w-4 h-2 bg-amber-800 border border-black" />
          <div className="w-4 h-2 bg-amber-800 border border-black" />
          <div className="w-4 h-2 bg-amber-800 border border-black" />
        </div>
      </div>

      {/* ================= MAIN INTERFACE CONTAINER ================= */}
      <div className="relative z-20 w-full max-w-4xl flex flex-col items-center gap-6 text-center my-6">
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
        <div className="flex flex-col items-center gap-2 max-w-2xl px-2">
          {/* Heraldic Pixel Crest Emblem */}
          <div className="relative mb-2">
            <div className="pixel-panel-gold w-20 h-20 bg-gradient-to-br from-amber-700 via-amber-900 to-stone-950 flex items-center justify-center text-4xl shadow-2xl border-2 border-black">
              🛡️
            </div>
            <div className="absolute -bottom-2 -right-2 text-2xl animate-torch">
              ✨
            </div>
          </div>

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
            <button
              onClick={() => {
                soundManager.playClick();
                setShowExitConfirm(true);
              }}
              className="pixel-btn py-2.5 px-4 bg-stone-950/70 hover:bg-stone-900 border border-stone-800 text-stone-400 hover:text-red-300 text-xs font-pixel flex items-center justify-center gap-2 transition"
            >
              <LogOut className="w-3.5 h-3.5 text-stone-500" />
              <span>{isTh ? 'ออกจากเกม (EXIT GAME)' : 'EXIT GAME'}</span>
            </button>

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

            {/* 9 PIXEL CHARACTERS GUILD ROSTER PLAQUE */}
            <div className="mt-4 p-4 pixel-box-wood relative">
              <div className="pixel-rivet absolute top-2 left-2" />
              <div className="pixel-rivet absolute top-2 right-2" />
              <div className="pixel-rivet absolute bottom-2 left-2" />
              <div className="pixel-rivet absolute bottom-2 right-2" />

              <span className="font-pixel text-[10px] text-amber-300 font-bold uppercase tracking-widest block mb-3">
                {isTh ? '✦ ทำเนียบวีรบุรุษพิกเซลอาร์ตเรโทร (9 CLASSIC HEROES) ✦' : '✦ 9 CLASSIC PIXEL HERO ARCHETYPES ✦'}
              </span>
              <div className="flex items-center justify-center gap-2.5 flex-wrap">
                {PRESET_OPTIONS.map((p) => (
                  <div
                    key={p.id}
                    title={isTh ? p.nameTh : p.nameEn}
                    className="p-1.5 bg-[#140b06] border-2 border-[#452814] hover:border-amber-400 transition-all hover:scale-110 cursor-pointer shadow-md"
                    onClick={() => {
                      soundManager.playClick();
                      setPixelConfig({
                        presetId: p.id as any,
                        headwear: p.head as any,
                        outfit: p.outfit as any,
                        heldItem: p.held as any,
                        hairStyle: p.hair as any,
                        skinTone: p.skin,
                        hairColor: p.hairC
                      });
                      setIsCreatingHero(true);
                      setCreationStep('visuals');
                    }}
                  >
                    <PixelCharacterRenderer
                      config={{
                        presetId: p.id as any,
                        headwear: p.head as any,
                        outfit: p.outfit as any,
                        heldItem: p.held as any,
                        hairStyle: p.hair as any,
                        skinTone: p.skin,
                        hairColor: p.hairC
                      }}
                      size={44}
                      animate={false}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* ================= 5-STEP D&D CHARACTER CREATION PANEL ================= */
          <div className="w-full pixel-box-wood p-5 sm:p-7 shadow-2xl flex flex-col gap-6 text-left animate-fade-in border-4 border-[#120803] relative">
            <div className="pixel-rivet absolute top-3 left-3" />
            <div className="pixel-rivet absolute top-3 right-3" />
            <div className="pixel-rivet absolute bottom-3 left-3" />
            <div className="pixel-rivet absolute bottom-3 right-3" />

            {/* Step Navigation Bar */}
            <div className="flex items-center justify-between border-b-2 border-stone-800 pb-3 overflow-x-auto">
              <div className="flex items-center gap-2 sm:gap-3 text-xs font-pixel whitespace-nowrap">
                <button
                  onClick={() => setCreationStep('race')}
                  className={`pb-1 px-1 border-b-2 transition ${creationStep === 'race' ? 'border-amber-400 text-amber-300 font-bold' : 'border-transparent text-stone-500'}`}
                >
                  1. {isTh ? 'เผ่าพันธุ์ (Race)' : 'Race'}
                </button>
                <button
                  onClick={() => setCreationStep('class')}
                  className={`pb-1 px-1 border-b-2 transition ${creationStep === 'class' ? 'border-amber-400 text-amber-300 font-bold' : 'border-transparent text-stone-500'}`}
                >
                  2. {isTh ? 'สายอาชีพ (Class)' : 'Class'}
                </button>
                <button
                  onClick={() => setCreationStep('background')}
                  className={`pb-1 px-1 border-b-2 transition ${creationStep === 'background' ? 'border-amber-400 text-amber-300 font-bold' : 'border-transparent text-stone-500'}`}
                >
                  3. {isTh ? 'ภูมิหลัง (Background)' : 'Background'}
                </button>
                <button
                  onClick={() => setCreationStep('visuals')}
                  className={`pb-1 px-1 border-b-2 transition ${creationStep === 'visuals' ? 'border-amber-400 text-amber-300 font-bold' : 'border-transparent text-stone-500'}`}
                >
                  4. {isTh ? 'ตกแต่งพิกเซล (Pixel Model)' : 'Pixel Model'}
                </button>
                <button
                  onClick={() => setCreationStep('summary')}
                  className={`pb-1 px-1 border-b-2 transition ${creationStep === 'summary' ? 'border-amber-400 text-amber-300 font-bold' : 'border-transparent text-stone-500'}`}
                >
                  5. {isTh ? 'ยืนยัน (Embark)' : 'Embark'}
                </button>
              </div>

              <button
                onClick={() => setIsCreatingHero(false)}
                className="pixel-btn text-xs px-2.5 py-1 bg-stone-900 text-stone-400 hover:text-white border border-stone-700 ml-2 font-pixel"
              >
                ✕ {isTh ? 'ยกเลิก' : 'Cancel'}
              </button>
            </div>

            {/* STEP 1: RACE SELECTION */}
            {creationStep === 'race' && (
              <div className="flex flex-col gap-4">
                <div className="font-pixel text-xs text-amber-400 uppercase tracking-wider">
                  {t.chooseRace}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {Object.values(RACES).map((race) => {
                    const isSelected = selectedRace === race.id;
                    return (
                      <button
                        key={race.id}
                        type="button"
                        onClick={() => handleSelectRace(race.id)}
                        className={`pixel-btn p-3 border-2 text-left transition flex flex-col gap-1.5 ${
                          isSelected
                            ? 'bg-amber-950/90 border-amber-400 text-amber-100 ring-2 ring-amber-400/50'
                            : 'bg-stone-900/80 border-stone-800 text-stone-400 hover:border-stone-600'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-2xl">{race.icon}</span>
                          {isSelected && <span className="text-xs text-amber-400 font-pixel">ACTIVE</span>}
                        </div>
                        <span className="text-xs font-bold font-pixel">{isTh ? race.nameTh : race.nameEn}</span>
                        <span className="text-[10px] text-stone-400 line-clamp-2">
                          {isTh ? race.descTh : race.descEn}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Race Lore & D&D Traits Card */}
                <div className="p-4 pixel-panel bg-stone-900 border-2 border-stone-800 text-xs">
                  <div className="text-amber-300 font-bold mb-1 font-pixel text-xs">
                    ✦ {isTh ? raceDef.traitNameTh : raceDef.traitNameEn}
                  </div>
                  <p className="text-stone-300 leading-relaxed font-['Noto_Sans_Thai',sans-serif]">
                    {isTh ? raceDef.traitDescTh : raceDef.traitDescEn}
                  </p>
                  <p className="text-[11px] text-stone-400 italic mt-2 border-t border-stone-800 pt-2">
                    "{isTh ? raceDef.loreTh : raceDef.loreEn}"
                  </p>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => { soundManager.playClick(); setCreationStep('class'); }}
                    className="pixel-btn py-2.5 px-6 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs uppercase flex items-center gap-2 font-pixel border-2 border-black"
                  >
                    <span>{isTh ? 'ต่อไป: เลือกสายอาชีพ (Class)' : 'Next: Choose Class'}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: CLASS SELECTION (With D&D Lore Restrictions!) */}
            {creationStep === 'class' && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="font-pixel text-xs text-amber-400 uppercase tracking-wider">
                    {t.chooseClass}
                  </div>
                  <div className="text-[11px] text-stone-400 font-['Noto_Sans_Thai',sans-serif]">
                    {isTh ? `เผ่าที่เลือก: ${raceDef.nameTh}` : `Race: ${raceDef.nameEn}`}
                  </div>
                </div>

                {/* D&D Race Compatibility Notice */}
                <div className="p-3 bg-amber-950/40 border-l-4 border-amber-500 text-xs text-amber-200">
                  <div className="font-bold flex items-center gap-1.5 mb-1 font-pixel text-[11px]">
                    <Shield className="w-4 h-4 text-amber-400" />
                    <span>{isTh ? 'กฎข้อจำกัดสายอาชีพตามตำนาน D&D (D&D Lore Compatibility):' : 'D&D 5e Race-Class Compatibility Rules:'}</span>
                  </div>
                  <p className="text-[11px] text-stone-300 leading-relaxed">
                    {isTh
                      ? `เผ่า ${raceDef.nameTh} มีความถนัดและสรีระเฉพาะตัว สายอาชีพที่ไม่เหมาะสมตามกฎ D&D จะถูกล็อค 🔒 พร้อมคำอธิบายเหตุผลจากตำนาน`
                      : `${raceDef.nameEn} biology and culture dictates certain classes are locked 🔒 according to authentic D&D tabletop lore.`}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {Object.values(CLASSES).map((cls) => {
                    const isAllowed = raceDef.allowedClasses.includes(cls.id);
                    const isRecommended = raceDef.recommendedClasses.includes(cls.id);
                    const forbiddenRule = raceDef.forbiddenClasses?.find(f => f.classId === cls.id);
                    const isSelected = selectedClass === cls.id;

                    if (!isAllowed) {
                      // FORBIDDEN CLASS CARD (LOCKED WITH D&D LORE REASON)
                      return (
                        <div
                          key={cls.id}
                          className="p-3 bg-stone-950/80 border-2 border-red-950/80 rounded-none opacity-60 flex flex-col gap-1.5 cursor-not-allowed select-none"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xl grayscale">{cls.icon}</span>
                            <span className="px-1.5 py-0.5 rounded bg-red-950/80 text-red-400 text-[10px] font-pixel flex items-center gap-1">
                              <Lock className="w-3 h-3 text-red-400" />
                              <span>{isTh ? 'ไม่เหมาะกับเผ่า' : 'Incompatible'}</span>
                            </span>
                          </div>
                          <span className="text-xs font-bold text-stone-500 line-through">
                            {isTh ? cls.nameTh : cls.nameEn}
                          </span>
                          <span className="text-[10px] text-red-300/80 italic leading-snug">
                            {isTh ? forbiddenRule?.reasonTh : forbiddenRule?.reasonEn}
                          </span>
                        </div>
                      );
                    }

                    // ALLOWED CLASS CARD
                    return (
                      <button
                        key={cls.id}
                        type="button"
                        onClick={() => { soundManager.playClick(); setSelectedClass(cls.id); }}
                        className={`pixel-btn p-3 border-2 text-left transition flex flex-col gap-1.5 ${
                          isSelected
                            ? 'bg-amber-950/90 border-amber-400 text-amber-100 ring-2 ring-amber-400/50'
                            : 'bg-stone-900/80 border-stone-800 text-stone-300 hover:border-amber-600'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-2xl">{cls.icon}</span>
                          {isRecommended && (
                            <span className="px-1.5 py-0.5 bg-emerald-950 border border-emerald-600 text-emerald-300 text-[9px] font-pixel">
                              ★ {isTh ? 'แนะนำ' : 'Recommended'}
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-bold font-pixel">{isTh ? cls.nameTh : cls.nameEn}</span>
                        <span className="text-[10px] text-stone-400 line-clamp-2">
                          {isTh ? cls.roleTh : cls.roleEn}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Class Skills Preview */}
                <div className="p-3.5 pixel-panel bg-stone-900 border-2 border-stone-800 text-xs">
                  <div className="text-amber-300 font-bold mb-2 font-pixel text-xs">
                    ✦ {isTh ? `สกิลเริ่มต้นของสายอาชีพ ${classDef.nameTh}:` : `Starting Skills for ${classDef.nameEn}:`}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {classDef.classSkills.map((sk) => (
                      <div key={sk.id} className="p-2 bg-stone-950 border border-stone-800 flex items-center gap-2">
                        <span className="text-lg">{sk.icon}</span>
                        <div>
                          <div className="font-bold text-stone-200">{isTh ? sk.nameFallbackTh : sk.nameFallbackEn}</div>
                          <div className="text-[10px] text-stone-400">{isTh ? sk.descFallbackTh : sk.descFallbackEn}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between pt-2">
                  <button
                    onClick={() => setCreationStep('race')}
                    className="pixel-btn py-2.5 px-4 bg-stone-900 text-stone-400 text-xs font-pixel border-2 border-black"
                  >
                    {isTh ? 'ย้อนกลับ' : 'Back'}
                  </button>
                  <button
                    onClick={() => { soundManager.playClick(); setCreationStep('background'); }}
                    className="pixel-btn py-2.5 px-6 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs uppercase flex items-center gap-2 font-pixel border-2 border-black"
                  >
                    <span>{isTh ? 'ต่อไป: เลือกภูมิหลัง' : 'Next: Background'}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: BACKGROUND SELECTION (LOCKED BY RACE IN D&D LORE) */}
            {creationStep === 'background' && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="font-pixel text-xs text-amber-400 uppercase tracking-wider">
                    {t.chooseBackground}
                  </div>
                  <span className="text-[11px] text-amber-300 font-mono">
                    {isTh ? `เผ่า ${raceDef.nameTh}` : `Race: ${raceDef.nameEn}`}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {Object.values(BACKGROUNDS).map((bg) => {
                    const isAllowed = raceDef.allowedBackgrounds.includes(bg.id);
                    const isRecommended = raceDef.recommendedBackgrounds?.includes(bg.id);
                    const forbiddenRule = raceDef.forbiddenBackgrounds?.find(f => f.backgroundId === bg.id);
                    const isSelected = selectedBackground === bg.id;

                    if (!isAllowed) {
                      return (
                        <div
                          key={bg.id}
                          className="p-3 border-2 border-stone-800 bg-stone-950/70 text-stone-600 rounded-none relative flex flex-col gap-1 cursor-not-allowed opacity-60"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-2xl grayscale">{bg.icon}</span>
                            <span className="flex items-center gap-0.5 px-1 py-0.2 bg-red-950/80 border border-red-800 text-red-400 text-[9px] font-pixel">
                              <Lock className="w-2.5 h-2.5" />
                              <span>{isTh ? 'ไม่เหมาะกับเผ่า' : 'Incompatible'}</span>
                            </span>
                          </div>
                          <span className="text-xs font-bold text-stone-500 line-through">
                            {isTh ? bg.nameTh : bg.nameEn}
                          </span>
                          <span className="text-[9px] text-red-300/80 italic leading-snug">
                            {isTh ? forbiddenRule?.reasonTh : forbiddenRule?.reasonEn}
                          </span>
                        </div>
                      );
                    }

                    return (
                      <button
                        key={bg.id}
                        type="button"
                        onClick={() => { soundManager.playClick(); setSelectedBackground(bg.id); }}
                        className={`pixel-btn p-3 border-2 text-left transition flex flex-col gap-1.5 ${
                          isSelected
                            ? 'bg-amber-950/90 border-amber-400 ring-2 ring-amber-400/50 text-amber-100'
                            : 'bg-stone-900/80 border-stone-800 text-stone-400 hover:border-amber-600'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-2xl">{bg.icon}</span>
                          {isRecommended && (
                            <span className="px-1.5 py-0.5 bg-emerald-950 border border-emerald-600 text-emerald-300 text-[9px] font-pixel">
                              ★ {isTh ? 'แนะนำ' : 'Recommended'}
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-bold font-pixel">{isTh ? bg.nameTh : bg.nameEn}</span>
                        <span className="text-[10px] text-stone-400 line-clamp-2">
                          {isTh ? bg.descTh : bg.descEn}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="p-3.5 pixel-panel bg-stone-900 border-2 border-stone-800 text-xs">
                  <div className="text-amber-300 font-bold mb-1 font-pixel text-xs">
                    ✦ {isTh ? bgDef.traitNameTh : bgDef.traitNameEn} (+{bgDef.startingBonusGold} Bonus Gold)
                  </div>
                  <p className="text-stone-300 leading-relaxed font-['Noto_Sans_Thai',sans-serif]">
                    {isTh ? bgDef.traitDescTh : bgDef.traitDescEn}
                  </p>
                </div>

                <div className="flex justify-between pt-2">
                  <button
                    onClick={() => setCreationStep('class')}
                    className="pixel-btn py-2.5 px-4 bg-stone-900 text-stone-400 text-xs font-pixel border-2 border-black"
                  >
                    {isTh ? 'ย้อนกลับ' : 'Back'}
                  </button>
                  <button
                    onClick={() => { soundManager.playClick(); setCreationStep('visuals'); }}
                    className="pixel-btn py-2.5 px-6 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs uppercase flex items-center gap-2 font-pixel border-2 border-black"
                  >
                    <span>{isTh ? 'ต่อไป: ตกแต่งโมเดลพิกเซล' : 'Next: Pixel Model'}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: PIXEL CHARACTER VISUAL CUSTOMIZER */}
            {creationStep === 'visuals' && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="font-pixel text-xs text-amber-400 uppercase tracking-wider">
                    {isTh ? '4. ตกแต่งโมเดลตัวละครสไตล์ PIXEL ART (16-BIT RETRO)' : '4. CUSTOMIZE PIXEL ART MODEL'}
                  </div>
                  <span className="text-xs text-stone-400 font-['Noto_Sans_Thai',sans-serif]">
                    {isTh ? 'อิงจากชุดสติกเกอร์ 9 ต้นแบบคลาสสิก' : 'Inspired by 9 Classic Pixel Archetypes'}
                  </span>
                </div>

                {/* Pixel Customizer Component with class weapon lock */}
                <PixelCharacterCustomizer
                  config={pixelConfig}
                  onChange={setPixelConfig}
                  language={language}
                  classId={selectedClass}
                />

                <div className="flex justify-between pt-3 border-t-2 border-stone-800">
                  <button
                    onClick={() => setCreationStep('background')}
                    className="pixel-btn py-2.5 px-4 bg-stone-900 text-stone-400 text-xs font-pixel border-2 border-black"
                  >
                    {isTh ? 'ย้อนกลับ' : 'Back'}
                  </button>
                  <button
                    onClick={() => { soundManager.playClick(); setCreationStep('summary'); }}
                    className="pixel-btn py-2.5 px-6 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs uppercase flex items-center gap-2 font-pixel border-2 border-black"
                  >
                    <span>{isTh ? 'ต่อไป: ตรวจสอบและยืนยัน' : 'Next: Final Summary'}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 5: FINAL SUMMARY & EMBARK */}
            {creationStep === 'summary' && (
              <div className="flex flex-col gap-5">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                  {/* Hero Pixel Preview Badge */}
                  <div className="md:col-span-4 flex flex-col items-center justify-center p-4 pixel-panel bg-stone-900 border-2 border-amber-900 text-center">
                    <PixelCharacterRenderer
                      config={pixelConfig}
                      size={110}
                      animate={true}
                    />
                    <div className="mt-2 font-pixel text-xs text-amber-300 font-bold">
                      {isTh ? raceDef.nameTh : raceDef.nameEn} • {isTh ? classDef.nameTh : classDef.nameEn}
                    </div>
                  </div>

                  {/* Character Name & Key Stats */}
                  <div className="md:col-span-8 space-y-4">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between">
                        <label className="font-pixel text-xs text-amber-400 uppercase tracking-wider">
                          {t.enterName}
                        </label>
                        <button
                          type="button"
                          onClick={handleRandomizeHeroName}
                          className="flex items-center gap-1 text-[11px] text-amber-300 hover:text-amber-100 font-pixel underline"
                        >
                          <Dices className="w-3.5 h-3.5 text-amber-400" />
                          <span>{isTh ? 'สุ่มชื่อฮีโร่' : 'Randomize Name'}</span>
                        </button>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={playerName}
                          onChange={(e) => setPlayerName(e.target.value)}
                          placeholder={t.namePlaceholder}
                          className="flex-1 bg-stone-900 border-2 border-amber-900/80 px-4 py-2.5 text-sm text-amber-200 font-bold font-pixel focus:outline-none focus:border-amber-400"
                        />
                        <button
                          type="button"
                          onClick={handleRandomizeHeroName}
                          className="pixel-btn px-3 py-2 bg-amber-800 hover:bg-amber-700 text-amber-100 border-2 border-black flex items-center justify-center shrink-0"
                          title={isTh ? 'สุ่มชื่อฮีโร่' : 'Randomize Hero Name'}
                        >
                          <Dices className="w-4 h-4 text-amber-300" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-2 text-center p-3 pixel-panel bg-stone-900 border border-stone-800">
                      <div>
                        <span className="text-[10px] text-stone-400 font-pixel block">{t.hp}</span>
                        <span className="text-sm font-bold text-red-400 font-pixel">{classDef.baseHp}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-stone-400 font-pixel block">{t.mp}</span>
                        <span className="text-sm font-bold text-cyan-400 font-pixel">{classDef.baseMp}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-stone-400 font-pixel block">{t.atk}</span>
                        <span className="text-sm font-bold text-amber-400 font-pixel">{classDef.baseAtk}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-stone-400 font-pixel block">{t.ac}</span>
                        <span className="text-sm font-bold text-blue-400 font-pixel">{classDef.baseAc}</span>
                      </div>
                    </div>

                    {/* D20 Ability Scores */}
                    <div className="grid grid-cols-6 gap-2 text-center text-xs">
                      {Object.entries(finalAbilities).map(([stat, val]) => (
                        <div key={stat} className="p-1.5 bg-stone-950 border border-stone-800">
                          <span className="text-[9px] text-stone-400 uppercase font-pixel block">{stat}</span>
                          <span className="text-xs font-bold text-stone-100 font-pixel">{val}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex justify-between pt-3 border-t-2 border-stone-800">
                  <button
                    onClick={() => setCreationStep('visuals')}
                    className="pixel-btn py-2.5 px-4 bg-stone-900 text-stone-400 text-xs font-pixel border-2 border-black"
                  >
                    {isTh ? 'ย้อนกลับ' : 'Back'}
                  </button>
                  <button
                    onClick={handleConfirmHero}
                    className="pixel-btn py-3.5 px-8 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 hover:from-amber-400 hover:to-amber-600 text-stone-950 font-bold text-sm shadow-[0_0_30px_rgba(245,158,11,0.6)] flex items-center gap-3 font-pixel uppercase border-2 border-black"
                  >
                    <Sparkles className="w-5 h-5 text-stone-950" />
                    <span>{t.confirmHero}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
