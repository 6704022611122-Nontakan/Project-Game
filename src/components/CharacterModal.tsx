import { BACKGROUND_POWERS, FOLK_POWERS, TEMPERS } from '../data/origins';
import { SPECIALISATIONS } from '../data/skillTreesExtra';
import { describePower, powerOf } from '../engine/powers';
import React, { useState } from 'react';
import { PlayerStats, Companion, Language } from '../types/game';
import { DiceEngine } from '../engine/diceEngine';
import { translations } from '../localization/translations';
import { soundManager } from '../audio/audioManager';
import { X, User, Shield, Swords, Sparkles, Award, Zap, Compass, Flag, BookOpen, UserCheck } from 'lucide-react';
import { PixelCharacterRenderer } from './PixelCharacterRenderer';
import { dressed } from '../art/dress';
import { PixelItemRenderer } from './PixelItemRenderer';
import { BACKGROUNDS } from '../data/backgrounds';
import { RACES } from '../data/races';
import { FACTIONS } from '../data/factions';
import { handleModalWheel } from '../utils/scrollHelper';

interface CharacterModalProps {
  player: PlayerStats;
  party?: Companion[];
  language: Language;
  initialCharacterId?: string;
  reputation?: Record<string, number>;
  onOpenSkillTree?: () => void;
  onClose: () => void;
}

export const CharacterModal: React.FC<CharacterModalProps> = ({
  player,
  party = [],
  language,
  initialCharacterId = 'player',
  reputation = {},
  onOpenSkillTree,
  onClose
}) => {
  const isTh = language === 'th';
  const t = translations[language];

  const [selectedCharId, setSelectedCharId] = useState<string>(initialCharacterId);
  const [activeTooltipKey, setActiveTooltipKey] = useState<string | null>(null);

  const characterList = [
    { id: 'player', name: player.name, portrait: player.portrait, classId: player.classId, level: player.level, char: player },
    ...party.map(c => ({ id: c.id, name: c.name, portrait: c.portrait, classId: c.classId, level: c.level, char: c }))
  ];

  const activeCharEntry = characterList.find(c => c.id === selectedCharId) || characterList[0];
  const activeChar = activeCharEntry.char;
  const isCompanion = activeCharEntry.id !== 'player';

  const bgDef = activeChar.backgroundId ? BACKGROUNDS[activeChar.backgroundId] : undefined;
  const raceDef = activeChar.raceId ? RACES[activeChar.raceId] : undefined;

  const abilities = [
    { key: 'str' as const, name: t.abilityStr, score: activeChar.abilities?.str || 10, icon: '💪' },
    { key: 'dex' as const, name: t.abilityDex, score: activeChar.abilities?.dex || 10, icon: '🏃' },
    { key: 'con' as const, name: t.abilityCon, score: activeChar.abilities?.con || 10, icon: '🛡️' },
    { key: 'int' as const, name: t.abilityInt, score: activeChar.abilities?.int || 10, icon: '🧠' },
    { key: 'wis' as const, name: t.abilityWis, score: activeChar.abilities?.wis || 10, icon: '👁️' },
    { key: 'cha' as const, name: t.abilityCha, score: activeChar.abilities?.cha || 10, icon: '👑' }
  ];

  const dexMod = DiceEngine.getAbilityModifier(activeChar.abilities?.dex || 10);
  const baseAC = 10 + dexMod;
  const charAC = activeChar.ac || (baseAC + (activeChar.equippedArmor?.acBonus || activeChar.equippedArmor?.defBonus || 0));
  const initiative = DiceEngine.formatModifier(dexMod);

  const getReputationStanding = (score: number) => {
    if (score >= 40) return { titleEn: 'Exalted Hero', titleTh: 'วีรบุรุษผู้ยิ่งใหญ่', color: 'text-amber-400', perkEn: '25% Discount + Guild Honor', perkTh: 'ลดราคาสินค้า 25% + เกียรติยศกิลด์' };
    if (score >= 20) return { titleEn: 'Honored Ally', titleTh: 'พันธมิตรผู้ทรงเกียรติ', color: 'text-emerald-400', perkEn: '15% Merchant Discount', perkTh: 'ลดราคาสินค้า 15%' };
    if (score >= 5) return { titleEn: 'Friendly', titleTh: 'เป็นมิตร', color: 'text-cyan-400', perkEn: '5% Discount', perkTh: 'ลดราคาสินค้า 5%' };
    if (score >= -5) return { titleEn: 'Neutral', titleTh: 'เป็นกลาง', color: 'text-stone-300', perkEn: 'Standard Prices', perkTh: 'ราคามาตรฐาน' };
    if (score >= -20) return { titleEn: 'Suspicious', titleTh: 'เคลือบแคลงสงสัย', color: 'text-orange-400', perkEn: '+15% Price Penalty', perkTh: 'ราคาสินค้าแพงขึ้น 15%' };
    return { titleEn: 'Hostile Nemesis', titleTh: 'ศัตรูคู่อาฆาต', color: 'text-red-500', perkEn: 'Attacks on Sight / Trade Refused', perkTh: 'ปฏิเสธการค้าขาย / พร้อมโจมตี' };
  };

  return (
    <div 
      onWheel={handleModalWheel}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/85 backdrop-blur-sm animate-fade-in overflow-y-auto"
    >
      <div className="w-full max-w-2xl pixel-box-wood p-4 sm:p-7 relative flex flex-col gap-3 sm:gap-4 border-4 border-[#120803] shadow-2xl max-h-[92vh] overflow-hidden my-auto">
        {/* Metal Rivets */}
        <div className="pixel-rivet absolute top-2 left-2" />
        <div className="pixel-rivet absolute top-2 right-2" />
        <div className="pixel-rivet absolute bottom-2 left-2" />
        <div className="pixel-rivet absolute bottom-2 right-2" />

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b-2 border-[#452814] pb-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <User className="w-5 h-5 text-amber-400" />
            <h2 className="text-base sm:text-xl font-bold text-amber-100 font-['Cinzel',serif] tracking-wider">
              {isTh ? 'แผ่นป้ายข้อมูลตัวละคร & สหาย (CHARACTER RECORD)' : 'HERO & COMPANION RECORD'}
            </h2>
          </div>
          <button
            onClick={() => { soundManager.playClick(); onClose(); }}
            className="p-1.5 bg-stone-900 border border-stone-700 text-stone-300 hover:text-white hover:border-red-400 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Character Switcher Tabs */}
        {characterList.length > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-[#3b200e] shrink-0 touch-scroll">
            <span className="text-[10px] font-pixel text-amber-400/80 uppercase tracking-wider mr-1 shrink-0">
              {isTh ? 'ดูข้อมูล:' : 'Inspect:'}
            </span>
            {characterList.map(c => {
              const isSelected = c.id === selectedCharId;
              return (
                <button
                  key={c.id}
                  onClick={() => { soundManager.playClick(); setSelectedCharId(c.id); }}
                  className={`px-3 py-1 text-xs font-pixel flex items-center gap-1.5 border transition shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-amber-800 text-amber-100 border-amber-400 shadow-md font-bold'
                      : 'bg-[#180e07] text-stone-400 border-[#452814] hover:text-stone-200 hover:border-amber-600'
                  }`}
                >
                  <span>{c.portrait}</span>
                  <span>{c.name.split(' ')[0]}</span>
                  <span className="text-[9px] opacity-75 font-mono">Lv.{c.level}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Content Body */}
        <div className="flex-1 min-h-0 overflow-y-auto pr-1 flex flex-col gap-4 touch-scroll overscroll-contain">
          {/* Profile Card with Parchment Background */}
          <div className="pixel-box-parchment p-3.5 flex items-center gap-4 shadow-inner">
            <div className="w-16 h-20 bg-stone-950 border-2 border-[#5c3a1e] flex items-center justify-center overflow-hidden shadow shrink-0">
              {activeChar.pixelConfig ? (
                <PixelCharacterRenderer config={dressed(activeChar)} size={64} animate={true} />
              ) : (
                <span className="text-3xl">{activeChar.portrait || '⚔️'}</span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-bold text-[#2b180d] font-['Cinzel',serif] truncate">{activeChar.name}</h3>
              <div className="text-xs text-amber-900 capitalize font-bold font-pixel">
                {activeChar.raceId} • {activeChar.classId} • Level {activeChar.level}
              </div>
              <div className="text-[11px] text-[#5c3b1e] mt-0.5 font-mono">
                XP: {activeChar.xp} / {activeChar.nextXp} ({(activeChar.nextXp - activeChar.xp)} to next level)
              </div>
              {!isCompanion && (
                <div className="text-[11px] text-amber-950 font-bold font-mono mt-0.5">
                  🪙 Purse: {player.gold} Gold • ⚡ Skill Points: {player.skillPoints ?? 1}
                </div>
              )}
            </div>

            {/* Quick Skill Tree Launcher Button (for Hero) */}
            {!isCompanion && onOpenSkillTree && (
              <button
                onClick={() => { soundManager.playClick(); onOpenSkillTree(); }}
                className="pixel-btn-gold px-3 py-2 flex flex-col items-center gap-1 text-[10px] font-pixel uppercase tracking-wider cursor-pointer shrink-0"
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
              <span className="text-sm font-bold text-red-400 font-mono">{activeChar.hp}/{activeChar.maxHp}</span>
            </div>
            <div className="bg-[#180e07] p-2.5 border-2 border-[#452814] text-center">
              <span className="text-[10px] text-stone-400 block">{t.mp}</span>
              <span className="text-sm font-bold text-cyan-400 font-mono">{activeChar.mp}/{activeChar.maxMp}</span>
            </div>
            <div className="bg-[#180e07] p-2.5 border-2 border-[#452814] text-center">
              <span className="text-[10px] text-stone-400 block">{t.atk}</span>
              <span className="text-sm font-bold text-amber-400 font-mono">
                {activeChar.atk}
              </span>
            </div>
            <div className="bg-[#180e07] p-2.5 border-2 border-[#452814] text-center">
              <span className="text-[10px] text-stone-400 block">{t.ac}</span>
              <span className="text-sm font-bold text-blue-400 font-mono">{charAC}</span>
            </div>
          </div>

          {/* Tabletop Combat Modifiers (Initiative, Crit, Equipment Bonus) */}
          <div className="grid grid-cols-3 gap-2 font-pixel text-[11px] bg-[#140b06] p-2.5 border border-[#452814]">
            <div className="text-center">
              <span className="text-stone-400 text-[10px] block">{isTh ? 'ความเร็วออกเทิร์น (Initiative)' : 'Initiative'}</span>
              <span className="text-amber-300 font-mono font-bold">{initiative}</span>
            </div>
            <div className="text-center border-x border-[#3b200e]">
              <span className="text-stone-400 text-[10px] block">{isTh ? 'อาวุธสวมใส่' : 'Equipped Weapon'}</span>
              <span className="text-amber-200 font-mono truncate block px-1">
                {activeChar.equippedWeapon ? (isTh ? activeChar.equippedWeapon.nameFallbackTh : activeChar.equippedWeapon.nameFallbackEn) : (isTh ? 'มือเปล่า' : 'Unarmed')}
              </span>
            </div>
            <div className="text-center">
              <span className="text-stone-400 text-[10px] block">{isTh ? 'เกราะสวมใส่' : 'Equipped Armor'}</span>
              <span className="text-blue-300 font-mono truncate block px-1">
                {activeChar.equippedArmor ? (isTh ? activeChar.equippedArmor.nameFallbackTh : activeChar.equippedArmor.nameFallbackEn) : (isTh ? 'ไม่มีเกราะ' : 'Unarmored')}
              </span>
            </div>
          </div>

          {/* D20 Ability Scores Grid with Interactive Pixel Tooltips */}
          <div className="relative">
            <div className="flex items-center justify-between mb-2">
              <div className="text-xs font-bold text-amber-400 uppercase tracking-wider font-pixel">
                {isTh ? '✦ ค่าสถานะหลักทั้งหก (D20 Core Attributes) ✦' : '✦ D20 CORE ATTRIBUTES ✦'}
              </div>
              <span className="text-[10px] text-stone-400 font-pixel">
                {isTh ? 'ℹ️ แตะหรือชี้เพื่อดูคำอธิบาย' : 'ℹ️ Hover/tap for details'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {abilities.map(ab => {
                const mod = DiceEngine.getAbilityModifier(ab.score);
                const modStr = DiceEngine.formatModifier(mod);
                const isTooltipOpen = activeTooltipKey === ab.key;

                const attrDesc = {
                  str: {
                    title: isTh ? 'พละกำลังกาย (STR)' : 'Strength (STR)',
                    desc: isTh 
                      ? 'เพิ่มพลังโจมตีกายภาพประชิด (Melee ATK), การงัดแงะพังประตู, การยกหินสิ่งกีดขวาง, และขยายความจุน้ำหนักสัมภาระ' 
                      : 'Increases melee physical damage, forcing heavy doors, breaking obstacles, and carrying capacity.'
                  },
                  dex: {
                    title: isTh ? 'ความว่องไว (DEX)' : 'Dexterity (DEX)',
                    desc: isTh 
                      ? 'เพิ่มความแม่นยำอาวุธระยะไกล/มีด, โบนัสเกราะป้องกัน (AC), ลำดับออกเทิร์น (Initiative), และการลอบเร้น' 
                      : 'Governs ranged/finesse attacks, Armor Class (AC), turn initiative priority, and stealth.'
                  },
                  con: {
                    title: isTh ? 'ความทรหด (CON)' : 'Constitution (CON)',
                    desc: isTh 
                      ? 'กำหนดแต้มเลือดสูงสุด (Max HP), อัตราฟื้นเลือดตอนพักแคมป์, และความต้านทานพิษและสถานะมึนงง' 
                      : 'Determines Max HP pool, rest HP recovery rate, and resistance against poisons and stuns.'
                  },
                  int: {
                    title: isTh ? 'สติปัญญา (INT)' : 'Intelligence (INT)',
                    desc: isTh 
                      ? 'เพิ่มความรุนแรงเวทมนตร์ลึกลับ (Arcane Spells), แต้มมานาสูงสุด (Max MP), และการแกะรอยอักขระโบราณ' 
                      : 'Governs Arcane spell power, Maximum MP pool, and deciphering ancient runes and forgotten lore.'
                  },
                  wis: {
                    title: isTh ? 'ปัญญาญาณ (WIS)' : 'Wisdom (WIS)',
                    desc: isTh 
                      ? 'เพิ่มพลังเวทศักดิ์สิทธิ์และการฟื้นฟู (Healing Spells), สัมผัสตรวจจับกับดักซ่อนเร้น (Perception), และต้านจิตใจ' 
                      : 'Governs Divine & healing spells, perception of hidden traps, and mental saving throws.'
                  },
                  cha: {
                    title: isTh ? 'เสน่ห์และบุคลิก (CHA)' : 'Charisma (CHA)',
                    desc: isTh 
                      ? 'มอบส่วนลดราคาซื้อขายในร้านค้า, การเจรจาต่อรอง/ข่มขู่ในบทสนทนา, และพลังคอมโบประสานปาร์ตี้' 
                      : 'Provides merchant shop purchase discounts, dialogue persuasion/negotiations, and party synergy bonus.'
                  }
                }[ab.key];

                return (
                  <div 
                    key={ab.key} 
                    className="relative"
                    onMouseEnter={() => setActiveTooltipKey(ab.key)}
                    onMouseLeave={() => setActiveTooltipKey(null)}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.playClick();
                        setActiveTooltipKey(isTooltipOpen ? null : ab.key);
                      }}
                      className={`w-full bg-[#180e07] p-2.5 border-2 text-left flex items-center justify-between transition cursor-pointer ${
                        isTooltipOpen ? 'border-amber-400 bg-[#2b170c]' : 'border-[#452814] hover:border-amber-600/70'
                      }`}
                    >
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
                    </button>

                    {/* Non-blocking Medieval Pixel Tooltip popup */}
                    {isTooltipOpen && (
                      <div 
                        className="absolute bottom-full left-0 right-0 sm:left-auto sm:w-64 mb-2 z-40 pixel-box-wood p-3 border-2 border-amber-500 shadow-2xl animate-fade-in pointer-events-auto"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="pixel-rivet absolute top-1 left-1" />
                        <div className="pixel-rivet absolute top-1 right-1" />
                        <div className="flex items-center justify-between pb-1 border-b border-[#5c371d] mb-1.5">
                          <span className="font-pixel text-[11px] font-bold text-amber-300 flex items-center gap-1">
                            <span>{ab.icon}</span>
                            <span>{attrDesc.title}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => setActiveTooltipKey(null)}
                            className="text-stone-400 hover:text-white text-xs px-1 font-mono"
                          >
                            ✕
                          </button>
                        </div>
                        <p className="text-[10px] text-stone-200 font-['Noto_Sans_Thai',sans-serif] leading-relaxed">
                          {attrDesc.desc}
                        </p>
                        <div className="mt-1 pt-1 border-t border-[#3b200e] text-[9px] text-amber-400 font-mono">
                          {isTh ? `คะแนนปัจจุบัน: ${ab.score} | โบนัสทดสอบ: ${modStr}` : `Current Score: ${ab.score} | Check Modifier: ${modStr}`}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section: Character Identity (Race & Background Heritage) */}
          <div className="flex flex-col gap-2 pt-2 border-t-2 border-[#452814]">
            <div className="text-xs font-bold text-amber-400 uppercase tracking-wider font-pixel flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              <span>{isTh ? '✦ อัตลักษณ์และภูมิหลังตัวละคร (Heritage & Identity) ✦' : '✦ HERITAGE & BACKGROUND IDENTITY ✦'}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* Race Heritage */}
              <div className="bg-[#180e07] p-3 border-2 border-[#452814] flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-amber-200 font-pixel text-xs font-bold flex items-center gap-1">
                    <span>{raceDef?.icon || '👤'}</span>
                    <span>{isTh ? `เผ่าพันธุ์: ${raceDef?.nameTh || activeChar.raceId}` : `Race: ${raceDef?.nameEn || activeChar.raceId}`}</span>
                  </span>
                </div>
                <div className="text-[11px] text-amber-400/90 font-pixel">
                  ★ {isTh ? raceDef?.traitNameTh : raceDef?.traitNameEn}
                </div>
                <div className="text-sm text-stone-200 leading-relaxed font-['Noto_Sans_Thai',sans-serif]">
                  {describePower(FOLK_POWERS[activeChar.raceId], language).join(' • ')}
                </div>
              </div>

              {/* Background Trait & Lore */}
              <div className="bg-[#180e07] p-3 border-2 border-[#452814] flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-amber-200 font-pixel text-xs font-bold flex items-center gap-1">
                    <span>{bgDef?.icon || '📜'}</span>
                    <span>{isTh ? `ภูมิหลัง: ${bgDef?.nameTh || activeChar.backgroundId || 'Adventurer'}` : `Background: ${bgDef?.nameEn || activeChar.backgroundId || 'Adventurer'}`}</span>
                  </span>
                </div>
                <div className="text-[11px] text-amber-400/90 font-pixel">
                  ★ {isTh ? bgDef?.traitNameTh : bgDef?.traitNameEn}
                </div>
                <div className="text-sm text-stone-200 leading-relaxed font-['Noto_Sans_Thai',sans-serif]">
                  {activeChar.backgroundId ? describePower(BACKGROUND_POWERS[activeChar.backgroundId]?.power, language).join(' • ') : ''}
                </div>
                {bgDef?.uniqueKnowledgeEn && (
                  <div className="mt-1 pt-1 border-t border-[#3b200e] text-[9px] text-emerald-300 font-mono">
                    💡 {isTh ? bgDef.uniqueKnowledgeTh : bgDef.uniqueKnowledgeEn}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Everything that is switched on right now, and where it comes from */}
          <section className="flex flex-col gap-2 pt-3 border-t-2 border-[#452814]">
            <h3 className="text-sm font-bold text-amber-300">{isTh ? 'ผลที่ทำงานอยู่ทั้งหมด' : 'Everything working for you'}</h3>
            <p className="text-sm text-stone-300">
              {[TEMPERS.find(x => x.id === activeChar.temperId), SPECIALISATIONS.find(x => x.id === activeChar.specialisationId)].filter(Boolean).map(x => `${x!.icon} ${x!.name[isTh ? 1 : 0]}`).join('  •  ')}
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-sm text-emerald-200">
              {describePower(powerOf(activeChar), language).map(l => <li key={l}>• {l}</li>)}
            </ul>
            {(activeChar.boons || []).map(b => <p key={b.id} className="text-sm text-amber-100">{b.icon} {isTh ? b.nameTh : b.nameEn}</p>)}
          </section>

          {/* Section: Factions & Diplomatic Standing */}
          <div className="flex flex-col gap-2 pt-2 border-t-2 border-[#452814]">
            <div className="text-xs font-bold text-amber-400 uppercase tracking-wider font-pixel flex items-center gap-1.5">
              <Flag className="w-3.5 h-3.5" />
              <span>{isTh ? '✦ ความสัมพันธ์และชื่อเสียงในฝ่ายต่างๆ (Faction Standing) ✦' : '✦ CONTINENTAL FACTION REPUTATION ✦'}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {Object.values(FACTIONS).map(fac => {
                const repKey = fac.reputationKey || fac.id;
                const score = reputation[repKey] ?? 0;
                const standing = getReputationStanding(score);
                const percent = Math.max(0, Math.min(100, Math.round(((score + 50) / 100) * 100)));

                return (
                  <div key={fac.id} className="bg-[#140b06] p-2.5 border border-[#452814] flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs font-pixel">
                      <span className="text-amber-200 flex items-center gap-1">
                        <span>{fac.icon}</span>
                        <span>{isTh ? fac.nameTh : fac.nameEn}</span>
                      </span>
                      <span className={`font-bold ${standing.color}`}>
                        {isTh ? standing.titleTh : standing.titleEn} ({score > 0 ? `+${score}` : score})
                      </span>
                    </div>

                    <div className="w-full bg-stone-900 h-1.5 border border-stone-800">
                      <div
                        className={`h-full transition-all duration-300 ${
                          score >= 20 ? 'bg-emerald-500' : score >= 0 ? 'bg-amber-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[9px] font-mono text-stone-400">
                      <span>{isTh ? fac.leaderTh : fac.leaderEn}</span>
                      <span className="text-amber-300/80">{isTh ? standing.perkTh : standing.perkEn}</span>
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
