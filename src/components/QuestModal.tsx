import React from 'react';
import { GameSaveData, Quest, Language } from '../types/game';
import { storyJournal } from '../data/storyJournal';
import { translations } from '../localization/translations';
import { soundManager } from '../audio/audioManager';
import { X, Scroll, CheckCircle2, Clock, Award, Sparkles } from 'lucide-react';
import { handleModalWheel } from '../utils/scrollHelper';

interface QuestModalProps {
  gameState: GameSaveData;
  quests: Record<string, Quest>;
  language: Language;
  onClose: () => void;
}

export const QuestModal: React.FC<QuestModalProps> = ({ gameState, quests, language, onClose }) => {
  const t = translations[language];
  const isTh = language === 'th';
  const journal = storyJournal(gameState, isTh ? 'th' : 'en');
  // The main story is told by the journal above; the list shows everything else that has been started.
  const questList = Object.values(quests).filter(q => !q.isMainQuest && q.status !== 'not_started');
  const sections: [string, string[]][] = [
    [isTh ? 'เรื่องที่ผ่านมา' : 'So far', journal.past],
    [isTh ? 'เบาะแสที่รู้แล้ว' : 'What you have noticed', journal.clues],
    [isTh ? 'เรื่องที่ยังค้างอยู่' : 'Left undone', journal.loose]
  ];

  return (
    <div 
      onWheel={handleModalWheel}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/85 backdrop-blur-sm animate-fade-in overflow-y-auto select-none"
    >
      <div className="w-full max-w-3xl pixel-box-wood border-4 border-[#120803] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden my-auto relative text-stone-200">
        {/* Pixel Corner Rivets */}
        <div className="pixel-rivet absolute top-2 left-2 z-20" />
        <div className="pixel-rivet absolute top-2 right-2 z-20" />
        <div className="pixel-rivet absolute bottom-2 left-2 z-20" />
        <div className="pixel-rivet absolute bottom-2 right-2 z-20" />

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b-2 border-[#452814] bg-[#1a0f07] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-[#120803] border-2 border-amber-600/80 flex items-center justify-center shadow">
              <Scroll className="w-4 h-4 text-amber-300" />
            </div>
            <h2 className="text-base sm:text-lg font-bold text-amber-200 font-pixel">
              {t.quests}
            </h2>
          </div>
          <button
            onClick={() => { soundManager.playClick(); onClose(); }}
            className="p-1.5 bg-[#120803] border-2 border-[#452814] hover:border-red-500 text-stone-400 hover:text-red-400 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quest List */}
        <div className="p-4 sm:p-6 flex-1 min-h-0 overflow-y-auto flex flex-col gap-4 touch-scroll overscroll-contain bg-[#140b06]">
          <section data-journal className="p-4 sm:p-5 bg-[#1a0f07] border-2 border-amber-500/80 flex flex-col gap-4 text-sm leading-relaxed font-['Noto_Sans_Thai',sans-serif]">
            <p className="text-base text-amber-100"><span className="font-bold text-amber-400">{isTh ? 'ตอนนี้: ' : 'Now: '}</span>{journal.goal}</p>
            {sections.filter(([, lines]) => lines.length).map(([title, lines]) => (
              <div key={title}>
                <h3 className="font-bold text-amber-300 mb-1.5">{title}</h3>
                <ul className="flex flex-col gap-1.5 text-stone-200">
                  {lines.map(l => <li key={l} className="pl-3 border-l-2 border-[#5c371d]">{l}</li>)}
                </ul>
              </div>
            ))}
          </section>
          {(
            questList.map(quest => {
              const title = language === 'th' ? quest.titleTh : quest.titleEn;
              const desc = language === 'th' ? quest.descTh : quest.descEn;
              const objectives = language === 'th' ? quest.objectivesTh : quest.objectivesEn;
              const isCompleted = quest.status === 'completed';
              const isActive = quest.status === 'active';

              return (
                <div
                  key={quest.id}
                  className={`p-4 sm:p-5 border-2 flex flex-col gap-3 transition ${
                    isCompleted 
                      ? 'bg-[#121915] border-emerald-800/60 text-stone-400'
                      : isActive
                      ? 'bg-[#1a0f07] border-amber-500/80 text-stone-200 shadow-md'
                      : 'bg-[#120803] border-[#3b200e] text-stone-500'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{quest.isMainQuest ? '⭐' : '📜'}</span>
                      <h3 className="text-sm sm:text-base font-bold text-amber-100 font-pixel">
                        {title}
                      </h3>
                    </div>

                    <span className={`text-[10px] font-bold px-2 py-0.5 border font-pixel flex items-center gap-1 ${
                      isCompleted 
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-500'
                        : isActive
                        ? 'bg-amber-950 text-amber-300 border-amber-500'
                        : 'bg-stone-900 text-stone-400 border-stone-700'
                    }`}>
                      {isCompleted ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                      <span>
                        {isCompleted ? t.questStatusCompleted : isActive ? t.questStatusActive : t.questStatusNotStarted}
                      </span>
                    </span>
                  </div>

                  <p className="text-xs text-stone-300 leading-relaxed font-['Noto_Sans_Thai',sans-serif]">
                    {desc}
                  </p>

                  {/* Multi-Stage & Approach Info */}
                  {quest.stages && quest.stages.length > 0 && (
                    <div className="bg-[#120803] p-3 border border-[#452814] flex flex-col gap-2">
                      <div className="flex items-center justify-between text-[11px] font-bold">
                        <span className="text-amber-400 uppercase tracking-wider font-pixel text-[10px]">
                          {language === 'th' ? `ลำดับขั้นที่ ${quest.currentStage || 1} จาก ${quest.stages.length}` : `Stage ${quest.currentStage || 1} of ${quest.stages.length}`}
                        </span>
                        {quest.outcome && (
                          <span className={`px-2 py-0.5 border text-[9px] uppercase font-bold font-pixel ${
                            quest.outcome === 'triumph' ? 'bg-emerald-950 text-emerald-300 border-emerald-500' :
                            quest.outcome === 'partial_success' ? 'bg-amber-950 text-amber-300 border-amber-500' :
                            quest.outcome === 'compromised' ? 'bg-purple-950 text-purple-300 border-purple-500' :
                            'bg-red-950 text-red-300 border-red-500'
                          }`}>
                            {quest.outcome.replace('_', ' ')}
                          </span>
                        )}
                      </div>

                      {/* Current Stage Details */}
                      {(() => {
                        const currentStageIdx = Math.max(0, (quest.currentStage || 1) - 1);
                        const curStage = quest.stages[currentStageIdx];
                        if (!curStage) return null;
                        return (
                          <div className="flex flex-col gap-1.5 text-xs text-stone-300">
                            <div className="font-semibold text-amber-200 font-pixel text-[11px]">
                              {language === 'th' ? curStage.titleTh : curStage.titleEn}
                            </div>
                            <div className="text-[11px] text-stone-400 font-['Noto_Sans_Thai',sans-serif]">
                              {language === 'th' ? curStage.descriptionTh : curStage.descriptionEn}
                            </div>
                            {curStage.approaches && curStage.approaches.length > 0 && (
                              <div className="mt-1 flex flex-wrap gap-1.5">
                                <span className="text-[9px] text-stone-400 uppercase tracking-wider font-bold w-full font-pixel">
                                  {language === 'th' ? 'กลยุทธ์และแนวทางที่รองรับ:' : 'Available Approaches:'}
                                </span>
                                {curStage.approaches.map(app => (
                                  <span key={app.id} className="text-[9px] px-2 py-0.5 bg-[#1c0f07] border border-[#5c371d] text-amber-200 font-pixel flex items-center gap-1">
                                    <span>{app.tag || '⚔️'}</span>
                                    <span>{language === 'th' ? app.nameTh : app.nameEn}</span>
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {/* Chosen Branch & Persistent Consequence */}
                  {quest.consequenceEn && (
                    <div className="bg-[#26140a] p-2.5 border border-[#5c371d] text-xs flex flex-col gap-1">
                      {quest.consequenceEn && (
                        <div className="text-[11px] text-amber-200/90 italic font-['Noto_Sans_Thai',sans-serif]">
                          📜 {language === 'th' ? quest.consequenceTh : quest.consequenceEn}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Objectives */}
                  <div className="bg-[#120803] p-3 border border-[#452814] flex flex-col gap-1.5">
                    <div className="text-[10px] uppercase tracking-wider text-amber-400 font-bold font-pixel">
                      {t.objectives}:
                    </div>
                    {objectives.map((obj, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs">
                        <span className={isCompleted ? 'text-emerald-400 font-bold' : 'text-stone-500 font-mono'}>
                          {isCompleted ? '✓' : '○'}
                        </span>
                        <span className={isCompleted ? "line-through text-stone-500 font-sans" : "text-stone-200 font-sans"}>
                          {obj}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Rewards Footer */}
                  <div className="flex items-center justify-between text-xs text-amber-300 pt-1 font-pixel">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-amber-400" />
                        <span>{quest.rewardGold} Gold</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                        <span>{quest.rewardXp} XP</span>
                      </div>
                    </div>
                    {quest.factionAlignments && quest.factionAlignments.length > 0 && (
                      <div className="flex items-center gap-2 text-[10px] text-emerald-400 font-pixel">
                        {quest.factionAlignments.map(fa => (
                          <span key={fa.factionId} className="px-1.5 py-0.5 bg-emerald-950 border border-emerald-800">
                            {fa.factionId}: +{fa.change} Rep
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
