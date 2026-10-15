/**
 * Chronicles of Aetheria - Dynamic DM Director & Encounter Modal
 * Medieval Pixel Art styled interactive interface for procedural narrative events,
 * inspectable adaptive difficulty, live weighting diagnostics, and choice resolution.
 */

import React, { useState } from 'react';
import { Language, ExpandedClassId, GameSaveData } from '../types/game';
import { DynamicDMDelivery } from '../types/dynamicDM';
import { DynamicDMEngine } from '../engine/dynamicDMEngine';
import { soundManager } from '../audio/audioManager';
import { handleModalWheel } from '../utils/scrollHelper';
import { 
  Sparkles, 
  Swords, 
  Compass, 
  ShieldAlert, 
  HelpCircle, 
  ChevronDown, 
  ChevronUp, 
  Clock, 
  Activity, 
  Award,
  AlertTriangle,
  Info,
  Dice5,
  Lock,
  X
} from 'lucide-react';

interface DynamicDMDirectorModalProps {
  isOpen: boolean;
  delivery: DynamicDMDelivery;
  language: Language;
  playerClass: ExpandedClassId;
  gameState?: GameSaveData;
  isProcessing: boolean;
  isOnlineParty?: boolean;
  isHost?: boolean;
  onSelectOption: (optionId: string) => void;
  onStartVote?: () => void;
  onClose: () => void;
}

export const DynamicDMDirectorModal: React.FC<DynamicDMDirectorModalProps> = ({
  isOpen,
  delivery,
  language,
  playerClass,
  gameState,
  isProcessing,
  isOnlineParty,
  isHost,
  onSelectOption,
  onStartVote,
  onClose
}) => {
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const isTh = language === 'th';
  const { selectedEvent, difficultyReport, allBreakdowns, seedUsed } = delivery;

  if (!isOpen || !selectedEvent) return null;

  const categoryIcons: Record<string, string> = {
    ambush: '⚔️',
    rescue: '🛡️',
    mystery: '🔮',
    merchant: '💰',
    dilemma: '⚖️',
    rare_surprise: '✨'
  };

  const categoryTitles: Record<string, { en: string; th: string }> = {
    ambush: { en: 'Hostile Ambush', th: 'การซุ่มโจมตีของศัตรู' },
    rescue: { en: 'Distress & Rescue', th: 'การช่วยเหลือผู้เดือดร้อน' },
    mystery: { en: 'Ancient Mystery', th: 'ปริศนาโบราณลี้ลับ' },
    merchant: { en: 'Exotic Caravan', th: 'พ่อค้าพเนจรต่างแดน' },
    dilemma: { en: 'Moral Dilemma', th: 'การตัดสินใจเชิงศีลธรรม' },
    rare_surprise: { en: 'Miraculous Wonder', th: 'สิ่งมหัศจรรย์ในตำนาน' }
  };

  const threatColors = {
    tranquil: 'text-emerald-300 border-emerald-500/50 bg-emerald-950/40',
    moderate: 'text-amber-300 border-amber-500/50 bg-amber-950/40',
    perilous: 'text-orange-300 border-orange-500/50 bg-orange-950/40',
    deadly: 'text-red-300 border-red-500/50 bg-red-950/40'
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-sm animate-fade-in select-none">
      <div 
        onWheel={handleModalWheel}
        className="pixel-box-wood relative w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden text-amber-100 border-4 border-amber-900/90 shadow-2xl"
      >
        {/* Rivets */}
        <div className="pixel-rivet absolute top-2 left-2" />
        <div className="pixel-rivet absolute top-2 right-2" />
        <div className="pixel-rivet absolute bottom-2 left-2" />
        <div className="pixel-rivet absolute bottom-2 right-2" />

        {/* Header Bar */}
        <div className="flex items-center justify-between px-5 py-3 border-b-2 border-stone-800 bg-gradient-to-r from-purple-950/90 via-stone-900 to-amber-950/90">
          <div className="flex items-center gap-2.5">
            <span className="text-xl">{categoryIcons[selectedEvent.category] || '🎲'}</span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-pixel text-purple-300 uppercase tracking-widest">
                  {isTh ? 'ผู้คุมเกม (Dynamic DM)' : 'Dynamic Dungeon Master'}
                </span>
                <span className={`text-[9px] font-pixel px-1.5 py-0.5 border rounded-xs uppercase ${threatColors[difficultyReport.dangerClassification]}`}>
                  {difficultyReport.dangerClassification} ({difficultyReport.finalDifficulty.toFixed(2)})
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-bold font-['Noto_Sans_Thai',sans-serif] text-amber-200">
                {isTh ? selectedEvent.titleTh : selectedEvent.titleEn}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onClose();
            }}
            className="p-1 text-stone-400 hover:text-amber-200 transition"
            title={isTh ? 'ปิดหน้าต่าง' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* Narration Parchment */}
          <div className="pixel-box-parchment p-4 sm:p-5 text-amber-950 leading-relaxed font-serif text-sm sm:text-base border-2 border-amber-800/40 relative shadow-inner">
            <p className="font-['Noto_Sans_Thai',serif]">
              {isTh ? selectedEvent.narrationTh : selectedEvent.narrationEn}
            </p>
          </div>

          {/* DM Director Diagnostics Toggle */}
          <div className="border border-purple-900/60 bg-purple-950/20 rounded p-2.5">
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                setShowDiagnostics(!showDiagnostics);
              }}
              className="w-full flex items-center justify-between text-xs font-pixel text-purple-300 hover:text-purple-200 transition"
            >
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-purple-400" />
                <span>{isTh ? 'การประเมินของผู้คุมเกม & การถ่วงน้ำหนัก (Inspect Diagnostics)' : 'DM Director Diagnostics & Weight Inspection'}</span>
              </div>
              {showDiagnostics ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showDiagnostics && (
              <div className="mt-3 pt-3 border-t border-purple-900/50 space-y-3 text-[11px] font-mono text-stone-300 animate-fade-in">
                {/* Adaptive Difficulty Breakdown */}
                <div className="bg-stone-900/80 p-2.5 rounded border border-stone-800">
                  <div className="text-[10px] uppercase font-pixel text-amber-300 mb-1.5 flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-amber-400" />
                    <span>{isTh ? 'รายงานความยากแบบปรับตัว (Adaptive Difficulty)' : 'Adaptive Difficulty Report'}</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-2 text-stone-300">
                    <div>Base: <span className="text-amber-200">{difficultyReport.baseDifficulty.toFixed(2)}</span></div>
                    <div>Party: <span className="text-amber-200">+{difficultyReport.partyPowerFactor.toFixed(2)}</span></div>
                    <div>Health: <span className={difficultyReport.healthRiskFactor < 0 ? 'text-emerald-400' : 'text-amber-200'}>{difficultyReport.healthRiskFactor.toFixed(2)}</span></div>
                    <div>Corruption: <span className="text-purple-300">+{difficultyReport.worldCorruptionFactor.toFixed(2)}</span></div>
                  </div>
                  <div className="text-[10px] text-stone-400 space-y-0.5">
                    {difficultyReport.reasons.map((r, i) => (
                      <div key={i} className="flex items-center gap-1">
                        <span className="text-amber-500">•</span>
                        <span>{r}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Party Role Composition & Synergies */}
                {delivery.context?.partyRoleComposition && (
                  <div className="bg-stone-900/80 p-2.5 rounded border border-stone-800">
                    <div className="text-[10px] uppercase font-pixel text-amber-300 mb-1 flex items-center justify-between">
                      <span>{isTh ? 'องค์ประกอบบทบาทปาร์ตี้ (Party Roles)' : 'Party Role Composition & Synergies'}</span>
                      <span className="text-stone-400 font-mono text-[9px]">
                        {delivery.context.partyRoleComposition.isBalanced ? (isTh ? 'สมดุล (Balanced)' : 'Balanced') : (isTh ? 'เฉพาะทาง (Specialized)' : 'Specialized')}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 text-[10px] font-mono text-stone-300 mb-1">
                      {Object.entries(delivery.context.partyRoleComposition.roleCounts).map(([role, count]) => (
                        <span key={role} className="px-1.5 py-0.5 bg-stone-950 border border-stone-800">
                          {role.toUpperCase()}: <strong className="text-amber-400">{String(count)}</strong>
                        </span>
                      ))}
                    </div>
                    {delivery.context.partyRoleComposition.activeSynergies.length > 0 && (
                      <div className="text-[10px] text-stone-400 font-mono">
                        <span className="text-amber-400 font-pixel">Synergies: </span>
                        {delivery.context.partyRoleComposition.activeSynergies.map((s: any) => isTh ? s.nameTh : s.nameEn).join(', ')}
                      </div>
                    )}
                  </div>
                )}

                {/* Event Candidate Weights */}
                <div className="bg-stone-900/80 p-2.5 rounded border border-stone-800 overflow-x-auto">
                  <div className="text-[10px] uppercase font-pixel text-cyan-300 mb-1.5 flex items-center justify-between">
                    <span>{isTh ? 'การถ่วงน้ำหนักเหตุการณ์ทั้งหมด (Event Weights)' : 'Candidate Pool Event Weights'}</span>
                    <span className="text-stone-500 text-[9px]">Seed: {seedUsed}</span>
                  </div>
                  <table className="w-full text-[10px] text-left">
                    <thead>
                      <tr className="border-b border-stone-800 text-stone-400">
                        <th className="py-1">Event</th>
                        <th className="py-1">Base</th>
                        <th className="py-1">Cooldown</th>
                        <th className="py-1">Modifiers</th>
                        <th className="py-1">Final</th>
                        <th className="py-1">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-850">
                      {allBreakdowns.map(b => (
                        <tr key={b.eventId} className={b.eventId === selectedEvent.id ? 'bg-purple-950/40 text-amber-200 font-bold' : ''}>
                          <td className="py-1 pr-2 truncate max-w-[130px]">{b.eventId.replace('event_', '')}</td>
                          <td className="py-1 pr-1">{b.baseWeight}</td>
                          <td className="py-1 pr-1">
                            {b.cooldownDistance ? `Dist ${b.cooldownDistance}` : 'Ready'}
                          </td>
                          <td className="py-1 pr-1 text-[9px] text-stone-400 truncate max-w-[120px]">
                            {b.modifiers.map(m => m.factor.toFixed(2) + 'x').join(', ') || '1.0x'}
                          </td>
                          <td className="py-1 pr-1 font-pixel text-cyan-300">{b.finalWeight.toFixed(1)}</td>
                          <td className="py-1">
                            {b.eligible ? (
                              <span className="text-emerald-400">Eligible</span>
                            ) : (
                              <span className="text-stone-500 truncate" title={b.ineligibleReason}>Locked</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Decision Options */}
          <div className="space-y-2 pt-1">
            <div className="text-xs font-pixel text-amber-300 uppercase tracking-wider flex items-center justify-between px-1">
              <span className="flex items-center gap-1.5">
                <Swords className="w-3.5 h-3.5 text-amber-400" />
                <span>{isTh ? 'เลือกการตอบสนองของปาร์ตี้' : 'Choose Party Action'}</span>
              </span>

              {isOnlineParty && onStartVote && isHost && (
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => {
                    soundManager.playClick();
                    onStartVote();
                  }}
                  className="px-2 py-0.5 bg-blue-900 hover:bg-blue-800 border border-cyan-400 text-cyan-200 text-[10px] font-pixel flex items-center gap-1"
                >
                  <span>🗳️</span>
                  <span>{isTh ? 'เปิดการโหวต' : 'Start Vote'}</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2">
              {selectedEvent.voteSession.options.map(option => {
                const isRecommended = option.recommendedByClass === playerClass;
                const eligibility = gameState ? DynamicDMEngine.isOptionEligible(option, gameState) : { eligible: true };
                const isLocked = !eligibility.eligible;
                const isDisabled = isProcessing || isLocked;

                return (
                  <button
                    key={option.id}
                    disabled={isDisabled}
                    onClick={() => {
                      if (isDisabled) return;
                      soundManager.playClick();
                      onSelectOption(option.id);
                    }}
                    title={isLocked ? eligibility.reason : undefined}
                    className={`pixel-btn group text-left p-3 border-2 border-black transition-all flex flex-col gap-1.5 ${
                      isLocked
                        ? 'bg-stone-950/80 text-stone-500 border-stone-850 opacity-60 cursor-not-allowed'
                        : isProcessing
                        ? 'bg-stone-900/60 text-stone-500 cursor-not-allowed'
                        : isRecommended
                        ? 'bg-gradient-to-r from-amber-950 to-stone-900 hover:from-amber-900 hover:to-stone-850 text-amber-100 border-amber-500 shadow-md'
                        : 'pixel-btn-wood text-stone-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium leading-snug font-['Noto_Sans_Thai',sans-serif] flex items-center gap-1.5">
                        {isLocked && <Lock className="w-3.5 h-3.5 text-stone-500 shrink-0" />}
                        <span>{isTh ? option.textTh : option.textEn}</span>
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {option.diceCheck && (
                          <span className="text-[9px] px-1.5 py-0.5 bg-blue-950/90 text-cyan-300 border border-cyan-700/80 font-pixel flex items-center gap-1">
                            <Dice5 className="w-3 h-3 text-cyan-400" />
                            <span>D20+{option.diceCheck.abilityKey.toUpperCase()} DC {option.diceCheck.dc}</span>
                          </span>
                        )}
                        {option.recommendedByClass && (
                          <span className="text-[9px] px-1.5 py-0.5 bg-purple-950/80 text-purple-200 border border-purple-700 font-pixel uppercase">
                            {option.recommendedByClass}
                          </span>
                        )}
                      </div>
                    </div>

                    {isLocked && eligibility.reason && (
                      <span className="text-[10px] text-red-400/90 font-mono flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3 text-red-400 shrink-0" />
                        <span>{eligibility.reason}</span>
                      </span>
                    )}

                    {option.companionDisagreement && (
                      <span className="text-[10px] text-amber-400/90 font-['Noto_Sans_Thai',sans-serif] flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3 text-amber-500 shrink-0" />
                        <span>
                          {isTh
                            ? `⚠️ สหายคัดค้าน: ${option.companionDisagreement.dialogTh}`
                            : `⚠️ Objection: "${option.companionDisagreement.dialogEn}"`}
                        </span>
                      </span>
                    )}

                    {(option.perceivedBonusEn || option.perceivedBonusTh) && (
                      <span className="text-[11px] text-amber-400/90 font-['Noto_Sans_Thai',sans-serif] flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
                        <span>{isTh ? option.perceivedBonusTh : option.perceivedBonusEn}</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
