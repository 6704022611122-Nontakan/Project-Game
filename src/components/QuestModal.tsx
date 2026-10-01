import React from 'react';
import { Quest, Language } from '../types/game';
import { translations } from '../localization/translations';
import { soundManager } from '../audio/audioManager';
import { X, Scroll, CheckCircle2, Clock, Award, Sparkles } from 'lucide-react';

interface QuestModalProps {
  quests: Record<string, Quest>;
  language: Language;
  onClose: () => void;
}

export const QuestModal: React.FC<QuestModalProps> = ({ quests, language, onClose }) => {
  const t = translations[language];
  const questList = Object.values(quests);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-3xl bg-slate-950 rounded-2xl border border-amber-700/50 shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-900/80">
          <div className="flex items-center gap-2">
            <Scroll className="w-5 h-5 text-indigo-400" />
            <h2 className="text-base sm:text-lg font-bold text-amber-200 font-['Cinzel',serif]">
              {t.quests}
            </h2>
          </div>
          <button
            onClick={() => { soundManager.playClick(); onClose(); }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quest List */}
        <div className="p-4 sm:p-6 flex flex-col gap-4 overflow-y-auto">
          {questList.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-sm">
              {language === 'th' ? 'ยังไม่มีภารกิจในขณะนี้' : 'No active quests in your journal.'}
            </div>
          ) : (
            questList.map(quest => {
              const title = language === 'th' ? quest.titleTh : quest.titleEn;
              const desc = language === 'th' ? quest.descTh : quest.descEn;
              const objectives = language === 'th' ? quest.objectivesTh : quest.objectivesEn;
              const isCompleted = quest.status === 'completed';
              const isActive = quest.status === 'active';

              return (
                <div
                  key={quest.id}
                  className={`p-4 sm:p-5 rounded-xl border flex flex-col gap-3 transition ${
                    isCompleted 
                      ? 'bg-slate-900/40 border-emerald-800/40 text-slate-400'
                      : isActive
                      ? 'bg-slate-900/80 border-amber-600/50 text-slate-200 shadow-md'
                      : 'bg-slate-900/20 border-slate-800 text-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{quest.isMainQuest ? '⭐' : '📜'}</span>
                      <h3 className="text-sm sm:text-base font-bold text-slate-100 font-['Cinzel',serif]">
                        {title}
                      </h3>
                    </div>

                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border flex items-center gap-1 ${
                      isCompleted 
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-600'
                        : isActive
                        ? 'bg-amber-950 text-amber-300 border-amber-600'
                        : 'bg-slate-900 text-slate-400 border-slate-700'
                    }`}>
                      {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                      <span>
                        {isCompleted ? t.questStatusCompleted : isActive ? t.questStatusActive : t.questStatusNotStarted}
                      </span>
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed font-['Noto_Sans_Thai',sans-serif]">
                    {desc}
                  </p>

                  {/* Objectives */}
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex flex-col gap-1.5">
                    <div className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                      {t.objectives}:
                    </div>
                    {objectives.map((obj, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs">
                        <span className={isCompleted ? 'text-emerald-400' : 'text-slate-500'}>
                          {isCompleted ? '✓' : '○'}
                        </span>
                        <span className={isCompleted ? 'line-through text-slate-500' : 'text-slate-200'}>
                          {obj}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Rewards Footer */}
                  <div className="flex items-center gap-4 text-xs text-amber-300 pt-1 font-mono">
                    <div className="flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 text-amber-400" />
                      <span>{quest.rewardGold} Gold</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                      <span>{quest.rewardXp} XP</span>
                    </div>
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
