/**
 * Chronicles of Aetheria - Stage View (Data-driven Stage Architecture)
 * Universal Stage Runner component supporting 100+ stages without individual React components.
 * Fully medieval pixel art styled with wood plaque, iron rivets, parchment, and pixel icons.
 */

import React from 'react';
import { StoryStage } from './StoryStage';
import { Portrait } from './Portrait';
import { GameSaveData, Language } from '../types/game';
import { StageDefinition, StageChoice, StageType } from '../types/stage';
import { DETAILED_WORLD_REGIONS } from '../data/worldLocations';
import { RacialAbilityEngine } from '../engine/racialAbilityEngine';
import { CompanionIntelligenceEngine } from '../engine/companionIntelligenceEngine';
import { COMPANION_TEMPLATES } from '../data/companions';
import { CANONICAL_CLUES } from '../data/explorationData';
import { soundManager } from '../audio/audioManager';
import { handleModalWheel } from '../utils/scrollHelper';
import { WorldStateEngine } from '../engine/worldStateEngine';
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
  onReturnToVillage: () => void;
  isProcessing: boolean;
  onTriggerDynamicDMEvent?: () => void;
  onDiscoverClue?: (clueId: string) => void;
}

export const StageView: React.FC<StageViewProps> = ({
  stage,
  gameState,
  language,
  onSelectChoice,
  onOpenMap,
  onReturnToVillage,
  isProcessing,
  onTriggerDynamicDMEvent,
  onDiscoverClue
}) => {
  const isTh = language === 'th';
  const regionDef = DETAILED_WORLD_REGIONS[stage.regionId];
  const regionName = regionDef ? (isTh ? regionDef.nameTh : regionDef.nameEn) : stage.regionId;
  const locationDef = regionDef?.locations.find(l => l.id === stage.locationId);
  const locationName = locationDef ? (isTh ? locationDef.nameTh : locationDef.nameEn) : stage.locationId;
  const ws = WorldStateEngine.ensureWorldState(gameState);
  const areaDanger = WorldStateEngine.getAreaDanger(stage.regionId, ws, gameState.reputation);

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

  // Environmental lighting evaluation
  const isDarkEnv = RacialAbilityEngine.isDarkEnvironment(stage);
  const hasDarkvision = RacialAbilityEngine.hasDarkvision(gameState.player, gameState.party);
  const hasLightSource = RacialAbilityEngine.hasLightSource(gameState.inventory);

  // Contextual Party Banter
  const partyKey = gameState.party.map(c => c.id).sort().join(',');
  const ambientBanter = React.useMemo(() => {
    if (gameState.party.length < 2) return null;
    return CompanionIntelligenceEngine.getPartyBanter(
      gameState.party,
      { locationId: stage.locationId, regionId: stage.regionId, stageId: stage.id },
      language
    );
  }, [stage.id, partyKey, language]);

  const speaker1 = ambientBanter ? (COMPANION_TEMPLATES[ambientBanter.speaker1Id] || gameState.party.find(c => c.id === ambientBanter.speaker1Id)) : null;
  const speaker2 = ambientBanter ? (COMPANION_TEMPLATES[ambientBanter.speaker2Id] || gameState.party.find(c => c.id === ambientBanter.speaker2Id)) : null;

  // Environmental clues matching the current stage's locationId
  const availableCluesInLocation = Object.values(CANONICAL_CLUES).filter(c => c.locationId === stage.locationId);
  const undiscoveredClues = availableCluesInLocation.filter(c => !ws.investigationJournal?.clues?.[c.id]);

  return (
    <div 
      onWheel={handleModalWheel}
      className="relative z-10 w-full max-w-4xl mx-auto shrink-0 flex flex-col gap-3 py-2 px-1 sm:px-6 select-none"
    >
      <StoryStage
        key={stage.id}
        background={stage.background}
        speaker={stage.speakerEn}
        player={gameState.player}
        party={gameState.party}
        realm={gameState.realm}
        title={isTh ? stage.titleTh : stage.titleEn}
        subtitle={regionName}
      />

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
          {areaDanger.effectiveThreat > areaDanger.baseThreat && (
            <span className="flex items-center gap-1 px-1.5 py-0.5 bg-red-950 border border-red-500 text-red-300 font-pixel text-[9px] uppercase animate-pulse shadow">
              <AlertTriangle className="w-3 h-3 text-red-400" />
              <span>{isTh ? `วิกฤตอันตราย +${areaDanger.effectiveThreat - areaDanger.baseThreat}` : `THREAT SURGE +${areaDanger.effectiveThreat - areaDanger.baseThreat}`}</span>
            </span>
          )}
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

      {/* Environmental Lighting Banner (if dark underground environment) */}
      {isDarkEnv && (
        <div className={`p-2.5 border-2 text-xs flex items-center justify-between gap-2 shadow-md ${
          hasDarkvision
            ? 'bg-purple-950/80 border-purple-500 text-purple-200'
            : hasLightSource
              ? 'bg-amber-950/80 border-amber-500 text-amber-200'
              : 'bg-red-950/80 border-red-600 text-red-200 animate-pulse'
        }`}>
          <div className="flex items-center gap-2">
            <span className="text-lg">{hasDarkvision ? '👁️' : hasLightSource ? '🔥' : '🌑'}</span>
            <div>
              <span className="font-pixel text-[11px] font-bold block uppercase">
                {hasDarkvision
                  ? (isTh ? 'ความสามารถเผ่าพันธุ์: สายตามองในความมืด (Darkvision Active)' : 'Racial Trait: Darkvision Active')
                  : hasLightSource
                    ? (isTh ? 'อุปกรณ์ส่องสว่าง: เปลวไฟคบเพลิงขับไล่ความมืด (Light Active)' : 'Equipment: Light Source Active')
                    : (isTh ? 'สภาพแวดล้อม: ดันเจี้ยน/ถ้ำมืดสนิท (Pitch Darkness - Disadvantage)' : 'Environment: Pitch Darkness (Disadvantage without Darkvision or Torch)')}
              </span>
              <span className="text-[11px] opacity-90">
                {hasDarkvision
                  ? (isTh ? 'คุณหรือเพื่อนร่วมทีมมีสายตาพราย/ปีศาจ/คนแคระ ไม่เสียเปรียบในความมืด' : 'Your or companion racial eyesight pierces gloom without penalty.')
                  : hasLightSource
                    ? (isTh ? 'คบเพลิงหรือโคมไฟส่องทางช่วยลบล้างข้อเสียเปรียบในการทดสอบ' : 'Carried torch or lantern safely dispels darkness disadvantage.')
                    : (isTh ? 'ไม่มี Darkvision หรือคบเพลิง การตรวจการณ์และทอยเต๋าจะติด Disadvantage' : 'Lack of darkvision or torches imposes Disadvantage on perception and physical checks.')}
              </span>
            </div>
          </div>
          <span className="font-pixel text-[10px] px-2 py-0.5 border uppercase font-bold shrink-0">
            {hasDarkvision ? 'CLEAR SIGHT' : hasLightSource ? 'ILLUMINATED' : 'DISADVANTAGE'}
          </span>
        </div>
      )}

      {/* 2. Main Narrative & Speaker Parchment Box */}
      <div className="pixel-box-parchment p-5 sm:p-7 relative border-4 border-[#3d1d0c] shadow-2xl flex flex-col gap-4">
        {/* Stage Title */}
        <div className="border-b-2 border-[#452814]/30 pb-2.5 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Portrait speaker={stage.speakerEn} fallback={stage.speakerPortrait || '📜'} size={72} />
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
            <Portrait config={companionData.pixelConfig} fallback={companionData.portrait} size={56} />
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

        {/* Ambient Contextual Party Banter */}
        {ambientBanter && speaker1 && speaker2 && (
          <div className="bg-[#100803] border-2 border-indigo-700/60 p-3 rounded-lg flex flex-col gap-2 shadow-lg animate-fade-in">
            <div className="flex items-center justify-between border-b border-[#2b170c] pb-1">
              <span className="text-[10px] font-pixel text-indigo-300 font-bold uppercase flex items-center gap-1.5">
                <span>💬</span>
                <span>{isTh ? 'บทสนทนาระหว่างสหายร่วมรบ (Party Banter)' : 'Party Banter'}</span>
              </span>
              <span className="text-[9px] font-pixel text-stone-500 uppercase">Aetheria Campfire Echo</span>
            </div>
            <div className="flex flex-col gap-2 text-xs">
              <div className="flex items-start gap-2">
                <span className="font-pixel text-[11px] font-bold text-amber-300 shrink-0 flex items-center gap-1">
                  <span>{speaker1.portrait}</span>
                  <span>{speaker1.name.split(' ')[0]}:</span>
                </span>
                <span className="text-stone-200 italic font-['Noto_Sans_Thai',sans-serif]">
                  "{isTh ? ambientBanter.speaker1TextTh : ambientBanter.speaker1TextEn}"
                </span>
              </div>
              <div className="flex items-start gap-2 pl-3">
                <span className="font-pixel text-[11px] font-bold text-cyan-300 shrink-0 flex items-center gap-1">
                  <span>{speaker2.portrait}</span>
                  <span>{speaker2.name.split(' ')[0]}:</span>
                </span>
                <span className="text-stone-300 italic font-['Noto_Sans_Thai',sans-serif]">
                  "{isTh ? ambientBanter.speaker2TextTh : ambientBanter.speaker2TextEn}"
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2.5 Environmental Storytelling & Clue Investigation Leads */}
      {undiscoveredClues.length > 0 && (
        <div className="bg-[#120803] border-2 border-cyan-700/60 p-3.5 rounded-lg flex flex-col gap-2.5 shadow-lg animate-fade-in">
          <div className="flex items-center justify-between border-b border-[#2b170c] pb-1.5">
            <span className="text-[11px] font-pixel text-cyan-300 font-bold uppercase flex items-center gap-1.5">
              <Search className="w-3.5 h-3.5 text-cyan-400" />
              <span>{isTh ? 'สืบสวนสิ่งแวดล้อม & ร่องรอยหลักฐาน' : 'ENVIRONMENTAL INVESTIGATION & EVIDENCE'}</span>
            </span>
            <span className="text-[9px] font-pixel text-amber-400">
              {undiscoveredClues.length} {isTh ? 'เบาะแสที่ยังไม่ตรวจสอบ' : 'Unchecked Lead'}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {undiscoveredClues.map(clue => (
              <div key={clue.id} className="p-3 bg-[#180e07] border border-cyan-800/40 flex items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="text-xl shrink-0 mt-0.5">{clue.icon || '🔍'}</span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-pixel text-xs font-bold text-amber-200 block truncate">
                        {isTh ? clue.titleTh : clue.titleEn}
                      </span>
                      <span className="px-1.5 py-0.2 bg-stone-900 border border-stone-700 text-stone-400 font-pixel text-[8px] uppercase">
                        {clue.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-300 font-['Noto_Sans_Thai',sans-serif] line-clamp-2 mt-0.5">
                      {isTh ? clue.descTh : clue.descEn}
                    </p>
                  </div>
                </div>

                {onDiscoverClue && (
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => {
                      soundManager.playClick();
                      onDiscoverClue(clue.id);
                    }}
                    className="px-3 py-1.5 pixel-btn-wood text-[10px] text-cyan-300 border border-cyan-500 font-pixel shrink-0 hover:text-white cursor-pointer shadow flex items-center gap-1"
                  >
                    <Search className="w-3 h-3 text-cyan-400" />
                    <span>{isTh ? 'ตรวจสอบ' : 'Inspect'}</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Action Choices Section */}
      <div className="flex flex-col gap-2.5 pt-1">
        <div className="flex items-center justify-between px-1 flex-wrap gap-2">
          <span className="font-pixel text-xs text-amber-300 uppercase tracking-widest font-bold flex items-center gap-1.5">
            <span>⚔️</span>
            <span>{isTh ? 'เลือกการกระทำ / ตัดสินใจเชิงยุทธวิธี:' : 'CHOOSE YOUR ACTION / TACTICAL DECISION:'}</span>
          </span>
          {onTriggerDynamicDMEvent && (
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => {
                soundManager.playClick();
                onTriggerDynamicDMEvent();
              }}
              className="pixel-btn px-2.5 py-1 bg-gradient-to-r from-purple-950 to-indigo-950 hover:from-purple-900 hover:to-indigo-900 border border-purple-400 text-purple-200 text-[10px] font-pixel flex items-center gap-1.5 shadow"
              title={isTh ? 'ทอยเหตุการณ์แบบสุ่มจากผู้คุมเกม (Dynamic DM)' : 'Encounter Dynamic Dungeon Master Event'}
            >
              <span>🎲</span>
              <span>{isTh ? 'เหตุการณ์ Dynamic DM' : 'Dynamic DM Event'}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          {stage.availableChoices.map((choice) => {
            // Check if choice was already consumed
            if (!stage.repeatable && gameState.consumedChoiceIds?.includes(choice.id)) {
              return null;
            }

            // Check condition restrictions
            const isConditionMet = !choice.requiredConditions || choice.requiredConditions(gameState);
            const isCompanionMet = !choice.requiredCompanionId || gameState.party.some(c => c.id === choice.requiredCompanionId);
            const isClassMet = !choice.requiredClass || gameState.player.classId === choice.requiredClass;
            const isFactionMet = !choice.requiredFaction || (gameState.reputation[choice.requiredFaction.factionId] ?? 0) >= choice.requiredFaction.minRep;
            const isItemMet = !choice.requiredItem || gameState.inventory.some(i => i.id === choice.requiredItem && (i.quantity ?? 1) > 0);

            const isAllowed = isConditionMet && isCompanionMet && isClassMet && isFactionMet && isItemMet;
            const checkEval = choice.diceCheck ? RacialAbilityEngine.evaluateCheckModifiers(stage, choice.diceCheck, gameState) : null;
            const hasFailForward = Boolean(choice.failForward || choice.failureOutcome?.failForward);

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
                  <div className="flex items-center gap-2 flex-wrap">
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
                    {checkEval?.advantage && (
                      <span className="px-2 py-0.5 bg-emerald-950 border border-emerald-500 text-emerald-300 font-pixel text-[10px] uppercase font-bold animate-pulse">
                        ⚖️ {isTh ? 'ได้เปรียบ (Advantage)' : 'Advantage'}
                      </span>
                    )}
                    {checkEval?.disadvantage && (
                      <span className="px-2 py-0.5 bg-red-950 border border-red-500 text-red-300 font-pixel text-[10px] uppercase font-bold animate-pulse">
                        ⚠️ {isTh ? 'เสียเปรียบ (Disadvantage)' : 'Disadvantage'}
                      </span>
                    )}
                    {choice.requiredCompanionId && (
                      <span className="px-2 py-0.5 bg-indigo-950 border border-indigo-500 text-indigo-300 font-pixel text-[10px]">
                        COMPANION
                      </span>
                    )}
                    {choice.companionDisagreement && gameState.party.some(c => c.id === choice.companionDisagreement!.companionId) && (
                      <span className="px-2 py-0.5 bg-rose-950 border border-rose-500 text-rose-300 font-pixel text-[10px] uppercase font-bold flex items-center gap-1">
                        <span>⚠️</span>
                        <span>
                          {COMPANION_TEMPLATES[choice.companionDisagreement.companionId]?.name || choice.companionDisagreement.companionId}{' '}
                          {isTh ? 'ไม่เห็นพ้อง' : 'Objects'}
                        </span>
                      </span>
                    )}
                  </div>

                  {hasFailForward && (
                    <span className="text-[10px] text-emerald-400 font-pixel flex items-center gap-1">
                      <span>✓</span>
                      <span>{isTh ? 'มีทางไปต่อเสมอ (Fail-Forward)' : 'Fail-Forward'}</span>
                    </span>
                  )}
                </div>

                {/* Racial trait contextual cue if active on this check */}
                {checkEval && (checkEval.racialTraitNoteTh || checkEval.environmentalNoteTh) && (
                  <div className="text-[11px] text-amber-300/90 font-serif italic">
                    ✦ {isTh ? (checkEval.racialTraitNoteTh || checkEval.environmentalNoteTh) : (checkEval.racialTraitNoteEn || checkEval.environmentalNoteEn)}
                  </div>
                )}

                {/* Companion Disagreement Objection Quote */}
                {choice.companionDisagreement && gameState.party.some(c => c.id === choice.companionDisagreement!.companionId) && (
                  <div className="text-[11px] text-rose-300/90 font-serif italic border-l-2 border-rose-500/80 pl-2 bg-rose-950/30 py-0.5 rounded-r">
                    ⚠️ {COMPANION_TEMPLATES[choice.companionDisagreement.companionId]?.name || choice.companionDisagreement.companionId}: "{isTh ? choice.companionDisagreement.dialogTh : choice.companionDisagreement.dialogEn}"
                  </div>
                )}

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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          <button type="button" disabled={isProcessing} onClick={() => { soundManager.playClick(); onOpenMap(); }} className="pixel-btn-wood p-3 text-sm font-bold text-amber-100 cursor-pointer">
            🗺️ {isTh ? 'เปิดแผนที่ เดินทางไปที่อื่น' : 'Open the map and travel on'}
          </button>
          <button type="button" disabled={isProcessing} onClick={() => { soundManager.playClick(); onReturnToVillage(); }} className="pixel-btn-wood p-3 text-sm font-bold text-amber-100 cursor-pointer">
            🏘️ {isTh ? 'กลับหมู่บ้านเอลเดอร์มัวร์' : 'Return to Eldermoor'}
          </button>
        </div>
      </div>
    </div>
  );
};
