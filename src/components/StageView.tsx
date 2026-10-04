/**
 * Chronicles of Aetheria - Stage View (Data-driven Stage Architecture)
 * Universal Stage Runner component supporting 100+ stages without individual React components.
 * Fully medieval pixel art styled with wood plaque, iron rivets, parchment, and pixel icons.
 */

import React from 'react';
import { GameSaveData, Language } from '../types/game';
import { StageDefinition, StageChoice, StageType } from '../types/stage';
import { DETAILED_WORLD_REGIONS } from '../data/worldLocations';
import { soundManager } from '../audio/audioManager';
import { handleModalWheel } from '../utils/scrollHelper';
import { 
  Compass, 
  Map, 
  Dices, 
  Swords, 
  Sparkles, 
  Shield, 
  HelpCircle, 
  ArrowRight, 
  AlertTriangle,
  Users,
  Search,
  BookOpen,
  Crown
} from 'lucide-react';

interface StageViewProps {
  stage: StageDefinition;
  gameState: GameSaveData;
  language: Language;
  onSelectChoice: (stage: StageDefinition, choice: StageChoice) => void;
  onOpenMap: () => void;
  isProcessing: boolean;
}

export const StageView: React.FC<StageViewProps> = ({
  stage,
  gameState,
  language,
  onSelectChoice,
  onOpenMap,
  isProcessing
}) => {
  const isTh = language === 'th';
  const regionDef = DETAILED_WORLD_REGIONS[stage.regionId];
  const regionName = regionDef ? (isTh ? regionDef.nameTh : regionDef.nameEn) : stage.regionId;
  const locationDef = regionDef?.locations.find(l => l.id === stage.locationId);
  const locationName = locationDef ? (isTh ? locationDef.nameTh : locationDef.nameEn) : stage.locationId;

  // Render stage type badge styling
  const renderStageTypeBadge = (type: StageType) => {
    switch (type) {
      case 'combat':
      case 'boss':
        return (
          <span className="flex items-center gap-1 px-2 py-0.5 bg-red-950 border border-red-600 text-red-300 font-pixel text-[10px] uppercase shadow">
            <Swords className="w-3 h-3 text-red-400" />
            <span>{type === 'boss' ? (isTh ? 'บอสประจำแดน' : 'BOSS TRIAL') : (isTh ? 'การต่อสู้' : 'COMBAT')}</span>
          </span>
        );
      case 'investigation':
        return (
          <span className="flex items-center gap-1 px-2 py-0.5 bg-cyan-950 border border-cyan-500 text-cyan-300 font-pixel text-[10px] uppercase shadow">
            <Search className="w-3 h-3 text-cyan-400" />
            <span>{isTh ? 'สืบสวนหาเบาะแส' : 'INVESTIGATION'}</span>
          </span>
        );
      case 'social':
      case 'faction':
        return (
          <span className="flex items-center gap-1 px-2 py-0.5 bg-amber-950 border border-amber-500 text-amber-300 font-pixel text-[10px] uppercase shadow">
            <Users className="w-3 h-3 text-amber-400" />
            <span>{type === 'faction' ? (isTh ? 'การทูตและฝ่าย' : 'FACTION') : (isTh ? 'การเจรจา' : 'SOCIAL')}</span>
          </span>
        );
      case 'puzzle':
        return (
          <span className="flex items-center gap-1 px-2 py-0.5 bg-indigo-950 border border-indigo-500 text-indigo-300 font-pixel text-[10px] uppercase shadow">
            <Sparkles className="w-3 h-3 text-indigo-400" />
            <span>{isTh ? 'ปริศนาโบราณ' : 'PUZZLE'}</span>
          </span>
        );
      case 'dungeon':
        return (
          <span className="flex items-center gap-1 px-2 py-0.5 bg-stone-900 border border-stone-600 text-stone-300 font-pixel text-[10px] uppercase shadow">
            <Shield className="w-3 h-3 text-stone-400" />
            <span>{isTh ? 'ดันเจี้ยนใต้พิภพ' : 'DUNGEON'}</span>
          </span>
        );
      case 'camp':
        return (
          <span className="flex items-center gap-1 px-2 py-0.5 bg-emerald-950 border border-emerald-500 text-emerald-300 font-pixel text-[10px] uppercase shadow">
            <span>⛺</span>
            <span>{isTh ? 'จุดพักผ่อน' : 'CAMP & REST'}</span>
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1 px-2 py-0.5 bg-amber-900/60 border border-amber-600 text-amber-200 font-pixel text-[10px] uppercase shadow">
            <Compass className="w-3 h-3 text-amber-400" />
            <span>{isTh ? 'สำรวจเรื่องราว' : 'EXPLORATION'}</span>
          </span>
        );
    }
  };

  // Find relevant companion perceptions for companions present in party
  const activeCompanionComment = stage.companionPerceptions?.find(cp => 
    gameState.party.some(c => c.id === cp.companionId)
  );
  const companionData = activeCompanionComment 
    ? gameState.party.find(c => c.id === activeCompanionComment.companionId) 
    : null;

  return (
    <div 
      onWheel={handleModalWheel}
      className="relative z-10 w-full max-w-4xl mx-auto flex flex-col gap-4 py-4 px-3 sm:px-6 select-none"
    >
      {/* 1. Header Plaque: Region, Location, Stage Type, and World Map shortcut */}
      <div className="pixel-box-wood flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 relative border-2 border-[#120803] shadow-xl">
        <div className="pixel-rivet absolute -top-1 -left-1" />
        <div className="pixel-rivet absolute -top-1 -right-1" />
        <div className="pixel-rivet absolute -bottom-1 -left-1" />
        <div className="pixel-rivet absolute -bottom-1 -right-1" />

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs text-amber-300 font-pixel font-bold">
            <Compass className="w-4 h-4 text-amber-400 animate-spin-slow" />
            <span className="uppercase">{regionName}</span>
            <span className="text-amber-600">▸</span>
            <span className="text-stone-200 font-medium">{locationName}</span>
          </div>
          {renderStageTypeBadge(stage.stageType)}
        </div>

        <button
          onClick={() => {
            soundManager.playClick();
            onOpenMap();
          }}
          className="pixel-btn-wood flex items-center gap-1.5 px-3 py-1 text-xs text-amber-300 border border-amber-600/80 hover:text-white transition font-pixel cursor-pointer"
        >
          <Map className="w-3.5 h-3.5 text-amber-400" />
          <span>{isTh ? 'เปิดแผนที่โลก' : 'World Map'}</span>
        </button>
      </div>

      {/* 2. Main Narrative & Speaker Parchment Box */}
      <div className="pixel-box-parchment p-5 sm:p-7 relative border-4 border-[#3d1d0c] shadow-2xl flex flex-col gap-4">
        {/* Stage Title */}
        <div className="border-b-2 border-[#452814]/30 pb-2.5 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{stage.speakerPortrait || '📜'}</span>
            <div>
              <span className="text-[10px] font-pixel text-[#5c3a1e] font-bold uppercase tracking-widest block">
                ✦ {stage.speakerEn ? (isTh ? stage.speakerTh : stage.speakerEn) : (isTh ? 'ผู้ดำเนินเรื่องราว' : 'DUNGEON MASTER')} ✦
              </span>
              <h2 className="text-lg sm:text-xl font-black text-[#2b170c] font-['Cinzel',serif] tracking-wide">
                {isTh ? stage.titleTh : stage.titleEn}
              </h2>
            </div>
          </div>
        </div>

        {/* Tactical Objectives Banner (if present) */}
        {stage.objectivesEn && stage.objectivesEn.length > 0 && (
          <div className="bg-[#120803]/10 p-2.5 border border-[#452814]/40 flex flex-col gap-1 text-xs">
            <span className="text-[10px] font-pixel font-bold text-[#6d3c13] uppercase tracking-wider">
              {isTh ? 'เป้าหมายสถานการณ์:' : 'STAGE OBJECTIVES:'}
            </span>
            {(isTh ? stage.objectivesTh || stage.objectivesEn : stage.objectivesEn).map((obj, idx) => (
              <div key={idx} className="flex items-center gap-2 text-stone-800 font-sans">
                <span className="text-amber-700 font-pixel text-xs">◆</span>
                <span>{obj}</span>
              </div>
            ))}
          </div>
        )}

        {/* Narrative Description */}
        <p className="text-sm sm:text-base text-[#1f1208] leading-relaxed font-['Noto_Sans_Thai',sans-serif] whitespace-pre-line font-medium">
          {isTh ? stage.descriptionTh : stage.descriptionEn}
        </p>

        {/* Companion Perception Advice Banner (if companion present in party) */}
        {activeCompanionComment && companionData && (
          <div className="bg-[#1a0e07] border-2 border-amber-600/80 p-3 text-xs text-stone-200 flex items-start gap-3 shadow-md animate-fade-in">
            <span className="text-2xl shrink-0 mt-0.5">{companionData.portrait || '👤'}</span>
            <div className="flex-1">
              <span className="font-pixel text-[11px] text-amber-400 font-bold block mb-0.5">
                ✦ {companionData.name} ({isTh ? 'คำแนะนำจากเพื่อนร่วมทีม' : 'Companion Insight'}):
              </span>
              <p className="italic text-stone-300 font-serif leading-relaxed">
                "{isTh ? activeCompanionComment.commentTh : activeCompanionComment.commentEn}"
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 3. Action Choices Section */}
      <div className="flex flex-col gap-2.5 pt-1">
        <span className="font-pixel text-xs text-amber-300 uppercase tracking-widest font-bold px-1 flex items-center gap-1.5">
          <span>⚔️</span>
          <span>{isTh ? 'เลือกการกระทำ / ตัดสินใจเชิงยุทธวิธี:' : 'CHOOSE YOUR ACTION / TACTICAL DECISION:'}</span>
        </span>

        <div className="grid grid-cols-1 gap-2.5">
          {stage.availableChoices.map((choice) => {
            // Check condition restrictions
            const isConditionMet = !choice.requiredConditions || choice.requiredConditions(gameState);
            const isCompanionMet = !choice.requiredCompanionId || gameState.party.some(c => c.id === choice.requiredCompanionId);
            const isClassMet = !choice.requiredClass || gameState.player.classId === choice.requiredClass;
            const isFactionMet = !choice.requiredFaction || (gameState.reputation[choice.requiredFaction.factionId] ?? 0) >= choice.requiredFaction.minRep;
            const isItemMet = !choice.requiredItem || gameState.inventory.some(i => i.id === choice.requiredItem && (i.quantity ?? 1) > 0);

            const isAllowed = isConditionMet && isCompanionMet && isClassMet && isFactionMet && isItemMet;

            // If not met, gray out or show lock badge
            return (
              <button
                key={choice.id}
                disabled={!isAllowed || isProcessing}
                onClick={() => {
                  soundManager.playClick();
                  onSelectChoice(stage, choice);
                }}
                className={`w-full text-left p-3.5 sm:p-4 border-2 transition-all relative overflow-hidden flex flex-col gap-1.5 cursor-pointer shadow-lg ${
                  isAllowed
                    ? 'bg-[#180e07] hover:bg-[#2c1509] border-[#452814] hover:border-amber-400 text-stone-100'
                    : 'bg-[#120803] border-stone-800 text-stone-500 opacity-60 cursor-not-allowed'
                }`}
              >
                {/* Header line of choice: Icon + Tag badges */}
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{choice.icon || (choice.diceCheck ? '🎲' : '▸')}</span>
                    {choice.tag && (
                      <span className={`px-2 py-0.5 text-[10px] font-pixel font-bold uppercase border ${
                        choice.diceCheck
                          ? 'bg-amber-950/80 border-amber-500 text-amber-300'
                          : 'bg-stone-900 border-stone-700 text-stone-300'
                      }`}>
                        {choice.tag}
                      </span>
                    )}
                    {choice.requiredCompanionId && (
                      <span className="px-2 py-0.5 bg-indigo-950 border border-indigo-500 text-indigo-300 font-pixel text-[10px]">
                        COMPANION
                      </span>
                    )}
                  </div>

                  {choice.failForward && (
                    <span className="text-[10px] text-emerald-400 font-pixel flex items-center gap-1">
                      <span>✓</span>
                      <span>{isTh ? 'มีทางไปต่อเสมอ (Fail-Forward)' : 'Fail-Forward'}</span>
                    </span>
                  )}
                </div>

                {/* Choice Text */}
                <span className="text-xs sm:text-sm font-bold text-amber-100 font-pixel group-hover:text-amber-300">
                  {isTh ? choice.textTh : choice.textEn}
                </span>

                {/* Optional Choice Description */}
                {(choice.descriptionEn || choice.descriptionTh) && (
                  <p className="text-xs text-stone-400 font-sans">
                    {isTh ? choice.descriptionTh : choice.descriptionEn}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
