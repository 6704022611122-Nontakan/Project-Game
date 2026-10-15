/**
 * Chronicles of Aetheria - Enhanced World Map & Living Realm Atlas
 * Phase 7: Living World Simulation, Exploration Fog of War, Faction Politics,
 * Investigation Notebook & Multi-stage World Event Chains.
 */

import React, { useState } from 'react';
import { Language, GameSaveData } from '../types/game';
import { 
  DETAILED_WORLD_REGIONS, 
  getDynamicRegionStatus, 
  isRegionUnlocked, 
  isSubLocationUnlocked 
} from '../data/worldLocations';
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
  Skull,
  Search,
  BookOpen,
  FileText,
  Activity,
  Layers,
  HelpCircle,
  Eye,
  Crosshair
} from 'lucide-react';

interface WorldMapModalProps {
  gameState: GameSaveData;
  language: Language;
  onClose: () => void;
  onTravelToRegion: (regionId: string) => void;
  onSelectStage?: (stageId: string) => void;
  onDeduceMystery?: (mysteryId: string, deductionId: string) => void;
}

export const WorldMapModal: React.FC<WorldMapModalProps> = ({
  gameState,
  language,
  onClose,
  onTravelToRegion,
  onSelectStage,
  onDeduceMystery
}) => {
  const isTh = language === 'th';
  const t = translations[language];
  const [selectedRegionId, setSelectedRegionId] = useState<string>('eldermoor');
  const [activeTab, setActiveTab] = useState<'map' | 'factions' | 'investigation' | 'events'>('map');
  const [selectedMysteryId, setSelectedMysteryId] = useState<string | null>(null);

  const ws = WorldStateEngine.ensureWorldState(gameState);
  const selectedRegion = DETAILED_WORLD_REGIONS[selectedRegionId] || DETAILED_WORLD_REGIONS.eldermoor;
  const regionStatus = getDynamicRegionStatus(selectedRegion.id, ws);
  const regionUnlocked = isRegionUnlocked(selectedRegion.id, gameState);
  const areaDanger = WorldStateEngine.getAreaDanger(selectedRegion.id, ws, gameState.reputation);
  const factionPerks = WorldStateEngine.getFactionPerks(gameState.reputation);

  const expState = ws.explorationState!;
  const journal = ws.investigationJournal!;
  const eventChains = ws.worldEventChains || [];
  const factionDiplomacy = ws.factionDiplomacy || {};

  // Active world events in current selected region
  const regionActiveEvents = ws.activeEvents.filter(e => e.affectedRegionId === selectedRegion.id && e.active);
  const regionActiveChains = eventChains.filter(c => c.affectedRegionId === selectedRegion.id && c.status === 'active');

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

  const renderRelationBadge = (relation: string) => {
    switch (relation) {
      case 'allied':
        return <span className="px-1.5 py-0.5 bg-cyan-950 border border-cyan-500 text-cyan-300 font-pixel text-[9px] uppercase">{isTh ? 'พันธมิตร' : 'ALLIED'}</span>;
      case 'friendly':
        return <span className="px-1.5 py-0.5 bg-emerald-950 border border-emerald-500 text-emerald-300 font-pixel text-[9px] uppercase">{isTh ? 'เป็นมิตร' : 'FRIENDLY'}</span>;
      case 'neutral':
        return <span className="px-1.5 py-0.5 bg-stone-900 border border-stone-600 text-stone-300 font-pixel text-[9px] uppercase">{isTh ? 'เป็นกลาง' : 'NEUTRAL'}</span>;
      case 'strained':
        return <span className="px-1.5 py-0.5 bg-amber-950 border border-amber-600 text-amber-300 font-pixel text-[9px] uppercase">{isTh ? 'ตึงเครียด' : 'STRAINED'}</span>;
      case 'hostile':
      case 'at_war':
        return <span className="px-1.5 py-0.5 bg-red-950 border border-red-600 text-red-300 font-pixel text-[9px] uppercase animate-pulse">{isTh ? 'ศัตรู/สงคราม' : 'HOSTILE / WAR'}</span>;
      default:
        return null;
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
        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b-2 border-[#452814] bg-[#1a0f07] shrink-0 flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#120803] border-2 border-amber-600/80 flex items-center justify-center shadow">
              <Map className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <span className="font-pixel text-[10px] text-amber-400 font-bold uppercase tracking-widest block">
                ✦ CHRONICLES OF AETHERIA ✦
              </span>
              <h2 className="text-sm sm:text-base font-bold text-amber-200 font-pixel">
                {isTh ? 'แผนที่ภูมิศาสตร์ & โลกที่มีชีวิต' : 'LIVING REALM ATLAS & EXPLORATION'}
              </h2>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-1 ml-1 sm:ml-4 bg-[#120803] p-1 border border-[#452814] flex-wrap">
              <button
                onClick={() => { soundManager.playClick(); setActiveTab('map'); }}
                className={`px-2 py-1 text-xs font-bold font-pixel transition cursor-pointer border ${
                  activeTab === 'map' ? 'bg-[#45200b] border-amber-400 text-amber-200 shadow' : 'border-transparent text-stone-400 hover:text-white'
                }`}
              >
                🗺️ {isTh ? 'แผนที่ & หมอกสำรวจ' : 'Map & Fog'}
              </button>
              <button
                onClick={() => { soundManager.playClick(); setActiveTab('factions'); }}
                className={`px-2 py-1 text-xs font-bold font-pixel transition cursor-pointer border ${
                  activeTab === 'factions' ? 'bg-[#45200b] border-amber-400 text-amber-200 shadow' : 'border-transparent text-stone-400 hover:text-white'
                }`}
              >
                🚩 {isTh ? 'การเมือง & ฝ่าย' : 'Faction Politics'}
              </button>
              <button
                onClick={() => { soundManager.playClick(); setActiveTab('investigation'); }}
                className={`px-2 py-1 text-xs font-bold font-pixel transition cursor-pointer border ${
                  activeTab === 'investigation' ? 'bg-[#45200b] border-amber-400 text-amber-200 shadow' : 'border-transparent text-stone-400 hover:text-white'
                }`}
              >
                🔍 {isTh ? 'สมุดสืบสวน & เบาะแส' : 'Investigation'}
              </button>
              <button
                onClick={() => { soundManager.playClick(); setActiveTab('events'); }}
                className={`px-2 py-1 text-xs font-bold font-pixel transition cursor-pointer border ${
                  activeTab === 'events' ? 'bg-[#45200b] border-amber-400 text-amber-200 shadow' : 'border-transparent text-stone-400 hover:text-white'
                }`}
              >
                ⚡ {isTh ? 'วิกฤตโลก' : 'World Crises'}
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

        {/* Continental World State Ribbon */}
        <div className="px-5 py-1.5 bg-[#120703] border-b border-[#3b1d0d] flex items-center justify-between text-[11px] font-pixel text-amber-200/90 shrink-0 flex-wrap gap-2">
          <div className="flex items-center gap-4 flex-wrap">
            <span className="flex items-center gap-1">
              <span>☣️</span>
              <span>{isTh ? 'ความเสื่อมทราม:' : 'Corruption:'}</span>
              <strong className={ws.corruptionLevel > 50 ? 'text-red-400' : 'text-emerald-400'}>
                {ws.corruptionLevel}%
              </strong>
            </span>
            <span className="flex items-center gap-1">
              <span>💎</span>
              <span>{isTh ? 'เรโซแนนซ์เอเธอร์:' : 'Aether Resonance:'}</span>
              <strong className="text-cyan-300">{ws.aetherResonance}%</strong>
            </span>
            <span className="flex items-center gap-1">
              <span>⚡</span>
              <span>{isTh ? 'แรงกดดันโลก (Pressure):' : 'World Pressure:'}</span>
              <strong className={(ws.worldPressure || 0) > 50 ? 'text-amber-400' : 'text-stone-300'}>
                {ws.worldPressure ?? 35}%
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-stone-400">
              {isTh ? 'สถานะหมู่บ้านหลัก:' : 'Eldermoor Status:'}
            </span>
            {renderStatusBadge(ws.villageStatus)}
          </div>
        </div>

        {/* Main Body View */}
        <div className="flex-1 p-3 sm:p-5 overflow-y-auto bg-[#140b06] touch-scroll">
          {activeTab === 'map' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-full">
              {/* Interactive Visual Map Canvas (7 cols) */}
              <div className="lg:col-span-7 relative min-h-[400px] bg-[#080d1a] border-2 border-[#452814] p-4 overflow-hidden flex items-center justify-center shadow-inner">
                {/* Vintage map grid lines */}
                <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />

                {/* Compass rose */}
                <div className="absolute top-3 right-3 opacity-25 pointer-events-none">
                  <Compass className="w-20 h-20 text-amber-500 animate-spin-slow" />
                </div>

                {/* Region Nodes */}
                {Object.values(DETAILED_WORLD_REGIONS).map(region => {
                  const isUnlocked = isRegionUnlocked(region.id, gameState);
                  const isSelected = selectedRegion.id === region.id;
                  const expPct = expState.regionExplorationPct[region.id] || 0;
                  const hasActiveEvents = ws.activeEvents.some(e => e.affectedRegionId === region.id && e.active);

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
                        {hasActiveEvents && (
                          <div className="absolute -bottom-1 -right-1 bg-red-950/90 border border-red-500 rounded p-0.5 animate-pulse text-[10px]">
                            ⚠️
                          </div>
                        )}
                      </div>
                      <span className="text-[10px] font-bold font-pixel whitespace-nowrap px-1.5 py-0.5 bg-black/90 border border-[#452814] text-stone-200">
                        {isTh ? region.nameTh : region.nameEn}
                      </span>
                      {isUnlocked && (
                        <span className="text-[8px] font-pixel px-1 bg-stone-900 border border-stone-700 text-cyan-300">
                          {expPct}% {isTh ? 'สำรวจ' : 'explored'}
                        </span>
                      )}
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
                      
                      {/* Danger Level & Hazard Surge */}
                      <div className="flex items-center gap-2 text-xs text-amber-400 mt-1 font-pixel flex-wrap">
                        <span>{t.dangerLevel}:</span>
                        <span className="font-mono font-bold text-red-400">
                          {'★'.repeat(areaDanger.effectiveThreat)}
                          {'☆'.repeat(Math.max(0, 5 - areaDanger.effectiveThreat))}
                        </span>
                        {areaDanger.effectiveThreat > areaDanger.baseThreat && (
                          <span className="px-1.5 py-0.2 bg-red-950 border border-red-600 text-red-300 text-[9px] uppercase animate-pulse">
                            +{areaDanger.effectiveThreat - areaDanger.baseThreat} {isTh ? 'วิกฤตพุ่งสูง' : 'SURGE'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-stone-300 leading-relaxed font-['Noto_Sans_Thai',sans-serif]">
                    {isTh ? selectedRegion.descTh : selectedRegion.descEn}
                  </p>

                  {/* Dynamic Tactical Hazard Box */}
                  <div className={`p-2.5 border text-[11px] font-sans flex items-start gap-2 ${
                    areaDanger.effectiveThreat > areaDanger.baseThreat 
                      ? 'bg-red-950/40 border-red-700/70 text-red-200' 
                      : 'bg-[#100703] border-[#3d1d0c] text-amber-300'
                  }`}>
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div className="flex flex-col">
                      <span className="font-bold font-pixel text-[10px] uppercase text-amber-400">
                        {isTh ? 'สภาวะพื้นที่และอันตราย:' : 'REGIONAL HAZARD & MODIFIERS:'}
                      </span>
                      <span>{isTh ? areaDanger.dangerModifierDescTh : areaDanger.dangerModifierDescEn}</span>
                    </div>
                  </div>

                  {/* Active World Events in Region */}
                  {regionActiveEvents.length > 0 && (
                    <div className="p-2 bg-purple-950/60 border border-purple-500 text-[11px] text-purple-200 flex flex-col gap-1">
                      <span className="font-pixel text-[10px] text-purple-300 font-bold uppercase flex items-center gap-1">
                        <span>⚡</span>
                        <span>{isTh ? 'เหตุการณ์วิกฤตที่กำลังดำเนินอยู่:' : 'ACTIVE CRISIS IN REGION:'}</span>
                      </span>
                      {regionActiveEvents.map(ev => (
                        <div key={ev.id} className="text-stone-300 text-[10px]">
                          <strong>{isTh ? ev.titleTh : ev.titleEn}:</strong> {isTh ? ev.descTh : ev.descEn}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Sub-Locations with Fog of War */}
                  <div className="flex flex-col gap-1.5 pt-1">
                    <div className="flex items-center justify-between">
                      <span className="font-pixel text-[11px] text-amber-400 uppercase tracking-wider font-bold">
                        {isTh ? 'สถานที่และจุดสนใจ (FOG OF WAR):' : 'LOCATIONS & POINTS OF INTEREST:'}
                      </span>
                      <span className="text-[10px] font-pixel text-cyan-300">
                        {expState.regionExplorationPct[selectedRegion.id] || 0}% {isTh ? 'สำรวจแล้ว' : 'MAPPED'}
                      </span>
                    </div>

                    <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto pr-1">
                      {selectedRegion.locations.map(loc => {
                        const isLocUnlocked = isSubLocationUnlocked(loc, gameState, ws);
                        const fogState = expState.fogOfWar[loc.id] || (isLocUnlocked ? 'explored' : 'hidden');

                        if (fogState === 'hidden') {
                          return (
                            <div 
                              key={loc.id}
                              className="p-2 border bg-[#0d0602] border-stone-850 opacity-50 flex items-center justify-between gap-2"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="text-lg shrink-0 opacity-40">🌫️</span>
                                <div className="min-w-0">
                                  <span className="font-pixel text-xs text-stone-500 block">
                                    {isTh ? '??? หมอกบดบังพื้นที่' : '??? Shrouded in Fog'}
                                  </span>
                                  <span className="text-[9px] text-stone-600 block truncate">
                                    {isTh ? 'ยังไม่ค้นพบ (หาฟังข่าวลือในโรงเตี๊ยมหรือสำรวจเส้นทาง)' : 'Undiscovered (Hear rumors or explore nearby trails)'}
                                  </span>
                                </div>
                              </div>
                              <span className="px-1.5 py-0.5 bg-stone-900 border border-stone-800 text-stone-600 font-pixel text-[9px] shrink-0">
                                {isTh ? 'หมอกคลุม' : 'Fog'}
                              </span>
                            </div>
                          );
                        }

                        if (fogState === 'rumored') {
                          return (
                            <div 
                              key={loc.id}
                              className="p-2 border bg-amber-950/20 border-amber-800/60 flex items-center justify-between gap-2"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="text-lg shrink-0">📜</span>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-pixel text-xs text-amber-200 block truncate">
                                      {isTh ? loc.nameTh : loc.nameEn}
                                    </span>
                                    <span className="px-1 py-0.2 bg-amber-950 border border-amber-600 text-amber-300 font-pixel text-[9px]">
                                      {isTh ? 'มีข่าวลือ' : 'Rumor'}
                                    </span>
                                  </div>
                                  <span className="text-[10px] text-amber-300/80 truncate block">
                                    {isTh ? loc.descTh : loc.descEn}
                                  </span>
                                </div>
                              </div>

                              {onSelectStage && loc.stageIds.length > 0 && regionUnlocked && (
                                <button
                                  onClick={() => {
                                    soundManager.playClick();
                                    onSelectStage(loc.stageIds[0]);
                                    onClose();
                                  }}
                                  className="px-2 py-1 pixel-btn-wood text-[10px] text-amber-300 border border-amber-600 font-pixel shrink-0 hover:text-white cursor-pointer"
                                >
                                  {isTh ? 'สำรวจ' : 'Explore'}
                                </button>
                              )}
                            </div>
                          );
                        }

                        // Explored
                        return (
                          <div 
                            key={loc.id}
                            className="p-2 border bg-[#120803] border-[#452814] flex items-center justify-between gap-2"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="text-lg shrink-0">{loc.icon}</span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-pixel text-xs text-stone-200 block truncate">
                                    {isTh ? loc.nameTh : loc.nameEn}
                                  </span>
                                  <span className="px-1 py-0.2 bg-emerald-950 border border-emerald-600 text-emerald-300 font-pixel text-[8px]">
                                    ✓
                                  </span>
                                </div>
                                <span className="text-[10px] text-stone-400 truncate block">
                                  {isTh ? loc.descTh : loc.descEn}
                                </span>
                              </div>
                            </div>

                            {onSelectStage && loc.stageIds.length > 0 && regionUnlocked && (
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
          )}

          {activeTab === 'factions' && (
            /* Factions & Living Politics Tab */
            <div className="flex flex-col gap-4">
              {/* Guild Rank & Perks Banner */}
              <div className="p-4 bg-[#180e07] border-2 border-[#452814] flex items-center justify-between shadow-lg flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-[#120803] border-2 border-amber-500/50 flex items-center justify-center text-2xl">
                    <Award className="w-6 h-6 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-amber-200 font-pixel">
                      {t.guildRank}: <span className="uppercase text-amber-400">{gameState.guildRank}</span>
                    </h3>
                    <p className="text-xs text-stone-400 font-['Noto_Sans_Thai',sans-serif]">
                      {isTh ? 'ความสัมพันธ์กับแต่ละฝ่ายจะเปลี่ยนแปลงราคาสินค้า การลอบโจมตี และการเข้าถึงตลาดมืด' : 'Faction standings alter trade pricing, guard hospitality, contraband access, and ambush risks.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {factionPerks.villageSuppliesDiscountPct > 0 && (
                    <span className="px-2 py-1 bg-emerald-950 border border-emerald-500 text-emerald-300 font-pixel text-[10px]">
                      🏷️ -{factionPerks.villageSuppliesDiscountPct}% {isTh ? 'ลดราคาร้านค้าหมู่บ้าน' : 'Village Discount'}
                    </span>
                  )}
                  {factionPerks.guildTrainingDiscountPct > 0 && (
                    <span className="px-2 py-1 bg-blue-950 border border-blue-500 text-blue-300 font-pixel text-[10px]">
                      ⚔️ -{factionPerks.guildTrainingDiscountPct}% {isTh ? 'ลดค่าฝึกวิชากิลด์' : 'Guild Training'}
                    </span>
                  )}
                  {factionPerks.syndicateBlackMarketUnlocked && (
                    <span className="px-2 py-1 bg-purple-950 border border-purple-500 text-purple-300 font-pixel text-[10px]">
                      🗡️ {isTh ? 'เปิดตลาดมืดสมาคม' : 'Black Market Open'}
                    </span>
                  )}
                  {factionPerks.syndicateAmbushRiskPct > 0 && (
                    <span className="px-2 py-1 bg-red-950 border border-red-500 text-red-300 font-pixel text-[10px] animate-pulse">
                      ⚠️ {factionPerks.syndicateAmbushRiskPct}% {isTh ? 'เสี่ยงถูกซุ่มโจมตี' : 'Ambush Risk'}
                    </span>
                  )}
                </div>
              </div>

              {/* Factions Politics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {Object.values(FACTIONS).map(faction => {
                  const score = gameState.reputation[faction.reputationKey] || 0;
                  const diplomacy = factionDiplomacy[faction.id];
                  const relation = diplomacy ? diplomacy.relation : (score >= 20 ? 'friendly' : score < -10 ? 'hostile' : 'neutral');
                  const power = diplomacy ? diplomacy.power : 50;
                  const tension = diplomacy ? diplomacy.tension : 20;

                  return (
                    <div key={faction.id} className="p-4 bg-[#180e07] border-2 border-[#452814] flex flex-col gap-2.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{faction.icon}</span>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-xs sm:text-sm font-bold text-amber-200 font-pixel">
                                {isTh ? faction.nameTh : faction.nameEn}
                              </h4>
                              {renderRelationBadge(relation)}
                            </div>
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

                      {/* Territorial Power & Tension Meters */}
                      <div className="grid grid-cols-2 gap-2 pt-1 border-t border-[#3b1d0c] text-[10px] font-pixel">
                        <div>
                          <span className="text-stone-400 block mb-0.5">{isTh ? 'อิทธิพลในทวีป:' : 'Continental Power:'}</span>
                          <div className="w-full h-2 bg-[#120803] border border-stone-700 overflow-hidden">
                            <div className="h-full bg-amber-500" style={{ width: `${power}%` }} />
                          </div>
                          <span className="text-amber-300 text-[9px]">{power}%</span>
                        </div>
                        <div>
                          <span className="text-stone-400 block mb-0.5">{isTh ? 'ระดับความตึงเครียด:' : 'Border Tension:'}</span>
                          <div className="w-full h-2 bg-[#120803] border border-stone-700 overflow-hidden">
                            <div className={`h-full ${tension > 60 ? 'bg-red-500' : 'bg-cyan-500'}`} style={{ width: `${tension}%` }} />
                          </div>
                          <span className={`${tension > 60 ? 'text-red-400' : 'text-cyan-300'} text-[9px]`}>{tension}%</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'investigation' && (
            /* Investigation Notebook & Clues Tab */
            <div className="flex flex-col gap-4">
              <div className="p-4 bg-[#180e07] border-2 border-[#452814] flex items-center justify-between shadow-lg flex-wrap gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#120803] border-2 border-cyan-500/50 flex items-center justify-center text-xl">
                    <Search className="w-5 h-5 text-cyan-300" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-amber-200 font-pixel">
                      {isTh ? 'สมุดบันทึกการสืบสวน & หลักฐาน' : 'INVESTIGATION NOTEBOOK & CLUES'}
                    </h3>
                    <p className="text-xs text-stone-400 font-['Noto_Sans_Thai',sans-serif]">
                      {isTh ? 'รวบรวมเบาะแสจากสิ่งแวดล้อม พยาน และข่าวลือ เพื่ออนุมานคลี่คลายคดีปริศนา' : 'Synthesize physical evidence, documents, and rumors to deduce solutions and resolve mysteries.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs font-pixel">
                  <span className="px-2 py-1 bg-[#120803] border border-cyan-600 text-cyan-300">
                    🔍 {Object.keys(journal.clues).length} {isTh ? 'เบาะแสที่พบ' : 'Clues Found'}
                  </span>
                </div>
              </div>

              {/* Mysteries List */}
              <div className="flex flex-col gap-3">
                {Object.values(journal.mysteries).map(mystery => {
                  const isResolved = mystery.status === 'resolved';
                  const isDeduced = mystery.status === 'deduced';
                  const discoveredCount = mystery.discoveredClueIds.length;

                  return (
                    <div 
                      key={mystery.id}
                      className={`p-4 border-2 transition-all ${
                        isResolved 
                          ? 'bg-emerald-950/20 border-emerald-700/60' 
                          : isDeduced 
                          ? 'bg-cyan-950/30 border-cyan-500' 
                          : 'bg-[#180e07] border-[#452814]'
                      }`}
                    >
                      <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{isResolved ? '✅' : isDeduced ? '💡' : '🔍'}</span>
                          <h4 className="text-sm font-bold text-amber-200 font-pixel">
                            {isTh ? mystery.titleTh : mystery.titleEn}
                          </h4>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-pixel text-stone-400">
                            {discoveredCount}/{mystery.totalClues} {isTh ? 'เบาะแส' : 'Clues'}
                          </span>
                          <span className={`px-2 py-0.5 font-pixel text-[9px] uppercase border ${
                            isResolved ? 'bg-emerald-950 text-emerald-300 border-emerald-500' :
                            isDeduced ? 'bg-cyan-950 text-cyan-300 border-cyan-500 animate-pulse' :
                            'bg-stone-900 text-stone-400 border-stone-700'
                          }`}>
                            {isResolved ? (isTh ? 'คลี่คลายแล้ว' : 'RESOLVED') :
                             isDeduced ? (isTh ? 'พร้อมอนุมานผล' : 'DEDUCTION READY') :
                             (isTh ? 'กำลังสืบสวน' : 'INVESTIGATING')}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-stone-300 leading-relaxed font-['Noto_Sans_Thai',sans-serif] mb-3">
                        {isTh ? mystery.descTh : mystery.descEn}
                      </p>

                      {/* Discovered Clues Grid */}
                      <div className="flex flex-col gap-1.5 pt-2 border-t border-[#3b1d0c]">
                        <span className="font-pixel text-[10px] text-amber-400 uppercase tracking-wider block">
                          {isTh ? 'เบาะแสและหลักฐานที่พบ:' : 'EVIDENCE & TESTIMONIES:'}
                        </span>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {mystery.discoveredClueIds.map(clueId => {
                            const clue = journal.clues[clueId];
                            if (!clue) return null;
                            return (
                              <div key={clue.id} className="p-2 bg-[#120803] border border-[#452814] flex items-start gap-2">
                                <span className="text-base shrink-0">{clue.icon || '📜'}</span>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1">
                                    <span className="font-pixel text-[11px] text-amber-200 truncate block">
                                      {isTh ? clue.titleTh : clue.titleEn}
                                    </span>
                                    <span className="px-1 py-0.2 bg-stone-900 border border-stone-700 text-stone-400 font-pixel text-[8px] uppercase">
                                      {clue.category}
                                    </span>
                                  </div>
                                  <span className="text-[10px] text-stone-300 leading-tight block mt-0.5">
                                    {isTh ? clue.descTh : clue.descEn}
                                  </span>
                                </div>
                              </div>
                            );
                          })}

                          {discoveredCount < mystery.totalClues && (
                            <div className="p-2 bg-[#0d0602] border border-stone-850 opacity-60 flex items-center gap-2">
                              <HelpCircle className="w-4 h-4 text-stone-500" />
                              <span className="font-pixel text-[10px] text-stone-500">
                                {isTh ? `??? เบาะแสยังไม่ถูกค้นพบ (${mystery.totalClues - discoveredCount} รายการ)` : `??? Missing evidence (${mystery.totalClues - discoveredCount} remaining)`}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Deductions Section */}
                      {!isResolved && mystery.possibleDeductions.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-[#452814] flex flex-col gap-2">
                          <span className="font-pixel text-[11px] text-cyan-300 uppercase tracking-wider flex items-center gap-1">
                            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                            <span>{isTh ? 'แนวทางอนุมานและแก้ปัญหา (Deductions):' : 'AVAILABLE DEDUCTIONS:'}</span>
                          </span>

                          <div className="flex flex-col gap-2">
                            {mystery.possibleDeductions.map(deduction => {
                              const canExecute = deduction.requiredClueIds.every(cid => mystery.discoveredClueIds.includes(cid));
                              return (
                                <div 
                                  key={deduction.id}
                                  className={`p-2.5 border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                                    canExecute ? 'bg-[#201207] border-amber-500/80 shadow' : 'bg-[#0d0602] border-stone-850 opacity-50'
                                  }`}
                                >
                                  <div className="flex flex-col">
                                    <div className="flex items-center gap-1.5">
                                      <span className="font-pixel text-xs font-bold text-amber-200">
                                        {isTh ? deduction.titleTh : deduction.titleEn}
                                      </span>
                                      <span className="text-[9px] font-pixel text-emerald-400">
                                        +{deduction.rewardXp} XP {deduction.rewardGold ? `• +${deduction.rewardGold} Gold` : ''}
                                      </span>
                                    </div>
                                    <span className="text-[10px] text-stone-300 font-sans mt-0.5">
                                      {isTh ? deduction.descTh : deduction.descEn}
                                    </span>
                                  </div>

                                  {canExecute && onDeduceMystery && (
                                    <button
                                      onClick={() => {
                                        soundManager.playClick();
                                        onDeduceMystery(mystery.id, deduction.id);
                                      }}
                                      className="px-3 py-1.5 pixel-btn-gold text-stone-950 font-bold font-pixel text-[10px] shrink-0 cursor-pointer uppercase shadow"
                                    >
                                      {isTh ? 'อนุมานผลลัพธ์นี้' : 'Deduce & Resolve'}
                                    </button>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Resolved Outcome Display */}
                      {isResolved && mystery.chosenDeductionId && (
                        <div className="mt-3 p-2.5 bg-emerald-950/40 border border-emerald-600 text-emerald-200 text-xs flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <div>
                            <strong className="block font-pixel text-[10px] uppercase text-emerald-300">
                              {isTh ? 'คดีคลี่คลายอย่างสมบูรณ์:' : 'MYSTERY RESOLVED:'}
                            </strong>
                            <span>
                              {mystery.possibleDeductions.find(d => d.id === mystery.chosenDeductionId)?.consequenceEn || 'Consequence successfully established.'}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'events' && (
            /* Multi-stage World Events & Crises Tab */
            <div className="flex flex-col gap-4">
              <div className="p-4 bg-[#180e07] border-2 border-[#452814] flex items-center justify-between shadow-lg flex-wrap gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#120803] border-2 border-red-500/50 flex items-center justify-center text-xl">
                    <Activity className="w-5 h-5 text-red-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-amber-200 font-pixel">
                      {isTh ? 'วิกฤตการณ์โลกและเหตุการณ์ต่อเนื่อง' : 'CONTINENTAL CRISES & EVENT CHAINS'}
                    </h3>
                    <p className="text-xs text-stone-400 font-['Noto_Sans_Thai',sans-serif]">
                      {isTh ? 'เหตุการณ์วิกฤตระดับทวีปจะส่งผลกระทบต่อความยากในการสำรวจและความดุร้ายของศัตรู' : 'Living event chains evolve dynamically, altering regional encounter stats and world pressure.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-2 py-1 bg-[#120803] border border-red-600 text-red-300 font-pixel text-xs">
                    ⚡ {isTh ? 'ระดับวิกฤตทวีป:' : 'World Pressure:'} {ws.worldPressure ?? 35}%
                  </span>
                </div>
              </div>

              {/* Event Chains */}
              <div className="flex flex-col gap-3">
                {eventChains.map(chain => {
                  const currentStep = chain.steps[chain.currentStepIndex] || chain.steps[0];
                  return (
                    <div key={chain.id} className="p-4 bg-[#180e07] border-2 border-[#452814] flex flex-col gap-3">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">⚡</span>
                          <h4 className="text-sm font-bold text-amber-200 font-pixel">
                            {isTh ? chain.titleTh : chain.titleEn}
                          </h4>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 bg-red-950 border border-red-500 text-red-300 font-pixel text-[9px] uppercase">
                            {chain.currentSeverity.toUpperCase()}
                          </span>
                          <span className="text-[10px] font-pixel text-stone-400">
                            {isTh ? `ขั้นที่ ${chain.currentStepIndex + 1}/${chain.totalSteps}` : `Step ${chain.currentStepIndex + 1}/${chain.totalSteps}`}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-stone-300 leading-relaxed font-['Noto_Sans_Thai',sans-serif]">
                        {isTh ? chain.descTh : chain.descEn}
                      </p>

                      {/* Steps Progress */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-[#3b1d0c]">
                        {chain.steps.map((step, idx) => {
                          const isDone = idx < chain.currentStepIndex;
                          const isCurrent = idx === chain.currentStepIndex;
                          return (
                            <div 
                              key={step.stepIndex}
                              className={`p-2.5 border flex flex-col gap-1 ${
                                isCurrent 
                                  ? 'bg-[#2b170c] border-amber-500 shadow' 
                                  : isDone 
                                  ? 'bg-[#100703] border-emerald-800/60 opacity-80' 
                                  : 'bg-[#0a0502] border-stone-850 opacity-40'
                              }`}
                            >
                              <div className="flex items-center justify-between text-[10px] font-pixel">
                                <span className={isCurrent ? 'text-amber-300 font-bold' : isDone ? 'text-emerald-400' : 'text-stone-500'}>
                                  {isTh ? `ขั้นตอนที่ ${idx + 1}` : `Stage ${idx + 1}`}
                                </span>
                                {isDone && <span className="text-emerald-400">✓</span>}
                                {isCurrent && <span className="text-amber-400 animate-pulse">●</span>}
                              </div>
                              <span className="font-pixel text-[11px] text-stone-200 block truncate">
                                {isTh ? step.titleTh : step.titleEn}
                              </span>
                              <span className="text-[10px] text-stone-400 line-clamp-2">
                                {isTh ? step.descTh : step.descEn}
                              </span>
                            </div>
                          );
                        })}
                      </div>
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
