/**
 * Chronicles of Aetheria - Enhanced World Map Modal
 * Interactive Medieval Cartography connecting Regions, Sub-locations, Threat Levels,
 * Factions, Active Quests, and Direct Stage Exploration.
 */

import React, { useState } from 'react';
import { Language, GuildRank, GameSaveData } from '../types/game';
import { DETAILED_WORLD_REGIONS, DetailedWorldRegion, getDynamicRegionStatus, isRegionUnlocked, isSubLocationUnlocked } from '../data/worldLocations';
import { FACTIONS } from '../data/factions';
import { translations } from '../localization/translations';
import { soundManager } from '../audio/audioManager';
import { WorldStateEngine } from '../engine/worldStateEngine';
import { handleModalWheel } from '../utils/scrollHelper';
import { 
  Map, 
  X, 
  Compass, 
  Shield, 
  Award, 
  Flag, 
  MapPin, 
  AlertTriangle,
  Lock,
  Sparkles,
  ArrowRight,
  Flame,
  CheckCircle2,
  Skull
} from 'lucide-react';

interface WorldMapModalProps {
  gameState: GameSaveData;
  language: Language;
  onClose: () => void;
  onTravelToRegion: (regionId: string) => void;
  onSelectStage?: (stageId: string) => void;
}

export const WorldMapModal: React.FC<WorldMapModalProps> = ({
  gameState,
  language,
  onClose,
  onTravelToRegion,
  onSelectStage
}) => {
  const isTh = language === 'th';
  const t = translations[language];
  const [selectedRegionId, setSelectedRegionId] = useState<string>('eldermoor');
  const [activeTab, setActiveTab] = useState<'map' | 'factions'>('map');

  const ws = WorldStateEngine.ensureWorldState(gameState);
  const selectedRegion = DETAILED_WORLD_REGIONS[selectedRegionId] || DETAILED_WORLD_REGIONS.eldermoor;
  const regionStatus = getDynamicRegionStatus(selectedRegion.id, ws);
  const regionUnlocked = isRegionUnlocked(selectedRegion.id, gameState);

  // Filter quests associated with this region
  const activeQuests = Object.values(gameState.quests || {}).filter(q => q.status === 'active');

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'prospering':
      case 'purified':
        return (
          <span className="px-2 py-0.5 bg-emerald-950 border border-emerald-500 text-emerald-300 font-pixel text-[10px] uppercase shadow">
            {isTh ? '✓ รุ่งเรือง/บริสุทธิ์' : '✓ PROSPERING'}
          </span>
        );
      case 'threatened':
        return (
          <span className="px-2 py-0.5 bg-amber-950 border border-amber-500 text-amber-300 font-pixel text-[10px] uppercase shadow">
            {isTh ? '⚠️ ตกอยู่ใต้ภัยคุกคาม' : '⚠️ THREATENED'}
          </span>
        );
      case 'corrupted':
        return (
          <span className="px-2 py-0.5 bg-purple-950 border border-purple-500 text-purple-300 font-pixel text-[10px] uppercase shadow animate-pulse">
            {isTh ? '☣️ แปดเปื้อนผลึกมืด' : '☣️ CORRUPTED'}
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 bg-stone-900 border border-stone-600 text-stone-300 font-pixel text-[10px] uppercase shadow">
            {isTh ? 'สงบสุข' : 'PEACEFUL'}
          </span>
        );
    }
  };

  return (
    <div 
      onWheel={handleModalWheel}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-black/85 backdrop-blur-sm animate-fade-in select-none"
    >
      <div className="w-full max-w-5xl pixel-box-wood border-4 border-[#120803] shadow-2xl flex flex-col max-h-[92vh] overflow-hidden relative text-stone-200">
        {/* Pixel Corner Rivets */}
        <div className="pixel-rivet absolute top-2 left-2 z-20" />
        <div className="pixel-rivet absolute top-2 right-2 z-20" />
        <div className="pixel-rivet absolute bottom-2 left-2 z-20" />
        <div className="pixel-rivet absolute bottom-2 right-2 z-20" />

        {/* Header Bar */}
        <div className="flex items-center justify-between px-5 py-3 border-b-2 border-[#452814] bg-[#1a0f07] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#120803] border-2 border-amber-600/80 flex items-center justify-center shadow">
              <Map className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <span className="font-pixel text-[10px] text-amber-400 font-bold uppercase tracking-widest block">
                ✦ CHRONICLES OF AETHERIA ✦
              </span>
              <h2 className="text-base sm:text-lg font-bold text-amber-200 font-pixel">
                {isTh ? 'แผนที่ภูมิศาสตร์ทวีปเอเธอร์เรีย' : 'AETHERIAN REALM ATLAS'}
              </h2>
            </div>

            {/* Sub-tabs: Map vs Factions */}
            <div className="flex items-center gap-1.5 ml-2 sm:ml-4 bg-[#120803] p-1 border border-[#452814]">
              <button
                onClick={() => { soundManager.playClick(); setActiveTab('map'); }}
                className={`px-2.5 py-1 text-xs font-bold font-pixel transition cursor-pointer border ${
                  activeTab === 'map' ? 'bg-[#45200b] border-amber-400 text-amber-200 shadow' : 'border-transparent text-stone-400 hover:text-white'
                }`}
              >
                🗺️ {isTh ? 'แผนที่โลก' : 'World Map'}
              </button>
              <button
                onClick={() => { soundManager.playClick(); setActiveTab('factions'); }}
                className={`px-2.5 py-1 text-xs font-bold font-pixel transition cursor-pointer border ${
                  activeTab === 'factions' ? 'bg-[#45200b] border-amber-400 text-amber-200 shadow' : 'border-transparent text-stone-400 hover:text-white'
                }`}
              >
                🚩 {t.factions}
              </button>
            </div>
          </div>

          <button
            onClick={() => { soundManager.playClick(); onClose(); }}
            className="p-1.5 bg-[#120803] border-2 border-[#452814] hover:border-red-500 text-stone-400 hover:text-red-400 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Global World State Ribbon */}
        <div className="px-5 py-1.5 bg-[#120703] border-b border-[#3b1d0d] flex items-center justify-between text-[11px] font-pixel text-amber-200/90 shrink-0 flex-wrap gap-2">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <span>☣️</span>
              <span>{isTh ? 'ความเสื่อมทรามโลก:' : 'World Corruption:'}</span>
              <strong className={ws.corruptionLevel > 50 ? 'text-red-400' : 'text-emerald-400'}>
                {ws.corruptionLevel}%
              </strong>
            </span>
            <span className="flex items-center gap-1">
              <span>💎</span>
              <span>{isTh ? 'พลังเรโซแนนซ์เอเธอร์:' : 'Aether Resonance:'}</span>
              <strong className="text-cyan-300">{ws.aetherResonance}%</strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-stone-400">
              {isTh ? 'สถานะหมู่บ้านหลัก:' : 'Eldermoor Status:'}
            </span>
            {renderStatusBadge(ws.villageStatus)}
          </div>
        </div>

        {/* Main Body */}
        <div className="flex-1 p-3 sm:p-5 overflow-y-auto bg-[#140b06] touch-scroll">
          {activeTab === 'map' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-full">
              {/* Interactive Visual Map Canvas (7 cols) */}
              <div className="lg:col-span-7 relative min-h-[380px] bg-[#080d1a] border-2 border-[#452814] p-4 overflow-hidden flex items-center justify-center shadow-inner">
                {/* Vintage map grid lines */}
                <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />

                {/* Parchment compass rose */}
                <div className="absolute top-3 right-3 opacity-25 pointer-events-none">
                  <Compass className="w-20 h-20 text-amber-500 animate-spin-slow" />
                </div>

                {/* Region Nodes */}
                {Object.values(DETAILED_WORLD_REGIONS).map(region => {
                  const isUnlocked = isRegionUnlocked(region.id, gameState);
                  const isSelected = selectedRegion.id === region.id;

                  return (
                    <button
                      key={region.id}
                      onClick={() => {
                        soundManager.playClick();
                        setSelectedRegionId(region.id);
                      }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 p-2 border-2 transition-all duration-200 flex flex-col items-center gap-1 group shadow-2xl cursor-pointer ${
                        isSelected
                          ? 'border-amber-400 ring-2 ring-amber-400/50 scale-110 z-30 bg-[#2b170c]'
                          : 'hover:scale-105 z-10 bg-[#120803]'
                      } ${
                        isUnlocked
                          ? 'text-stone-100'
                          : 'border-stone-800 text-stone-500 opacity-60'
                      }`}
                      style={{
                        left: `${region.coordinates.x}%`,
                        top: `${region.coordinates.y}%`,
                        borderColor: isSelected ? '#f59e0b' : region.color
                      }}
                    >
                      <div className="relative">
                        <span className="text-2xl">{region.icon}</span>
                        {!isUnlocked && (
                          <div className="absolute -top-1 -right-1 bg-black/80 rounded p-0.5 text-stone-400">
                            <Lock className="w-3 h-3 text-amber-500" />
                          </div>
                        )}
                      </div>
                      <span className="text-[10px] font-bold font-pixel whitespace-nowrap px-1.5 py-0.5 bg-black/90 border border-[#452814] text-stone-200">
                        {isTh ? region.nameTh : region.nameEn}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Selected Region Detailed Inspector (5 cols) */}
              <div className="lg:col-span-5 p-4 sm:p-5 bg-[#180e07] border-2 border-[#452814] flex flex-col justify-between gap-4">
                <div className="flex flex-col gap-3">
                  {/* Region Header */}
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-14 h-14 border-2 flex items-center justify-center text-3xl shadow-lg shrink-0"
                      style={{ borderColor: selectedRegion.color, backgroundColor: `${selectedRegion.color}22` }}
                    >
                      {selectedRegion.icon}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-bold text-amber-200 font-pixel">
                          {isTh ? selectedRegion.nameTh : selectedRegion.nameEn}
                        </h3>
                        {renderStatusBadge(regionStatus)}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-amber-400 mt-1 font-pixel">
                        <span>{t.dangerLevel}:</span>
                        <span className="font-mono font-bold text-red-400">
                          {'★'.repeat(selectedRegion.threatLevel)}
                          {'☆'.repeat(5 - selectedRegion.threatLevel)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-stone-300 leading-relaxed font-['Noto_Sans_Thai',sans-serif]">
                    {isTh ? selectedRegion.descTh : selectedRegion.descEn}
                  </p>

                  {/* Travel Hazard Note */}
                  <div className="p-2 bg-[#100703] border border-[#3d1d0c] text-[11px] text-amber-300 font-sans flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                    <span>{isTh ? selectedRegion.travelHazardDescTh : selectedRegion.travelHazardDescEn}</span>
                  </div>

                  {/* Sub-Locations Grid */}
                  <div className="flex flex-col gap-1.5 pt-1">
                    <span className="font-pixel text-[11px] text-amber-400 uppercase tracking-wider font-bold">
                      {isTh ? 'สถานที่และจุดสนใจในพื้นที่:' : 'LOCATIONS & POINTS OF INTEREST:'}
                    </span>
                    <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto pr-1">
                      {selectedRegion.locations.map(loc => {
                        const isLocUnlocked = isSubLocationUnlocked(loc, gameState, ws);
                        return (
                          <div 
                            key={loc.id}
                            className={`p-2 border flex items-center justify-between gap-2 ${
                              isLocUnlocked
                                ? 'bg-[#120803] border-[#452814]'
                                : 'bg-[#0d0602] border-stone-850 opacity-60'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="text-lg shrink-0">{loc.icon}</span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-pixel text-xs text-stone-200 block truncate">
                                    {isTh ? loc.nameTh : loc.nameEn}
                                  </span>
                                  {!isLocUnlocked && (
                                    <span className="px-1 py-0.2 bg-stone-900 border border-stone-700 text-stone-400 font-pixel text-[9px] uppercase">
                                      🔒 {isTh ? 'ปิดล็อค' : 'Locked'}
                                    </span>
                                  )}
                                </div>
                                <span className="text-[10px] text-stone-400 truncate block">
                                  {isTh ? loc.descTh : loc.descEn}
                                </span>
                              </div>
                            </div>

                            {onSelectStage && loc.stageIds.length > 0 && regionUnlocked && (
                              isLocUnlocked ? (
                                <button
                                  onClick={() => {
                                    soundManager.playClick();
                                    onSelectStage(loc.stageIds[0]);
                                    onClose();
                                  }}
                                  className="px-2 py-1 pixel-btn-wood text-[10px] text-amber-300 border border-amber-600 font-pixel shrink-0 hover:text-white cursor-pointer"
                                >
                                  {isTh ? 'สำรวจ' : 'Enter'}
                                </button>
                              ) : (
                                <div className="px-1.5 py-0.5 bg-stone-900 border border-stone-800 text-stone-500 font-pixel text-[9px] shrink-0">
                                  {loc.isSecret ? (isTh ? 'ทางลับ' : 'Secret') : (isTh ? 'เงื่อนไข' : 'Locked')}
                                </div>
                              )
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Bottom Action: Travel Button */}
                <div className="pt-3 border-t-2 border-[#452814]">
                  {regionUnlocked ? (
                    <button
                      onClick={() => {
                        soundManager.playClick();
                        onTravelToRegion(selectedRegion.id);
                        onClose();
                      }}
                      className="w-full py-3 px-4 pixel-btn-gold text-stone-950 font-bold text-xs shadow-md transition flex items-center justify-center gap-2 font-pixel uppercase cursor-pointer"
                    >
                      <MapPin className="w-4 h-4" />
                      <span>{isTh ? `เดินทางสู่ ${selectedRegion.nameTh}` : `Travel to ${selectedRegion.nameEn}`}</span>
                    </button>
                  ) : (
                    <div className="w-full py-2.5 px-4 bg-stone-900 border border-stone-800 text-stone-500 font-pixel text-xs text-center flex items-center justify-center gap-2">
                      <Lock className="w-4 h-4 text-amber-600" />
                      <span>{isTh ? 'ยังไม่ปลดล็อกดินแดนนี้ (ต้องผ่านเนื้อเรื่อง/ค้นพบทางลัด)' : 'Region Locked (Requires story progress/shortcut)'}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* Factions & Guild Standings Tab */
            <div className="flex flex-col gap-4">
              {/* Guild Rank Banner */}
              <div className="p-4 bg-[#180e07] border-2 border-[#452814] flex items-center justify-between shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-[#120803] border-2 border-amber-500/50 flex items-center justify-center text-2xl">
                    <Award className="w-6 h-6 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-amber-200 font-pixel">
                      {t.guildRank}: <span className="uppercase text-amber-400">{gameState.guildRank}</span>
                    </h3>
                    <p className="text-xs text-stone-400 font-['Noto_Sans_Thai',sans-serif]">
                      {isTh ? 'ทำภารกิจและสำรวจดินแดนเพื่อเลื่อนขั้นในกิลด์นักผจญภัย' : 'Complete bounties and contracts to ascend through guild ranks.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Factions Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {Object.values(FACTIONS).map(faction => {
                  const score = gameState.reputation[faction.reputationKey] || 0;
                  return (
                    <div key={faction.id} className="p-4 bg-[#180e07] border-2 border-[#452814] flex flex-col gap-2.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{faction.icon}</span>
                          <div>
                            <h4 className="text-xs sm:text-sm font-bold text-amber-200 font-pixel">
                              {isTh ? faction.nameTh : faction.nameEn}
                            </h4>
                            <span className="text-[10px] text-stone-400 font-pixel">
                              {isTh ? `ผู้นำ: ${faction.leaderTh}` : `Leader: ${faction.leaderEn}`}
                            </span>
                          </div>
                        </div>

                        <span className={`text-[10px] font-bold px-2 py-0.5 border font-pixel ${
                          score >= 40 ? 'bg-emerald-950 text-emerald-300 border-emerald-500' :
                          score >= 0 ? 'bg-[#120803] text-stone-300 border-[#452814]' :
                          'bg-red-950 text-red-300 border-red-500'
                        }`}>
                          {score >= 0 ? `+${score}` : score}
                        </span>
                      </div>

                      <p className="text-xs text-stone-300 leading-relaxed font-['Noto_Sans_Thai',sans-serif]">
                        {isTh ? faction.descTh : faction.descEn}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
