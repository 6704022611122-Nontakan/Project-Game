import React, { useState } from 'react';
import { PlayerStats, Language } from '../types/game';
import { NPC_TRAINERS, NpcTrainer, TrainingOption } from '../data/trainers';
import { soundManager } from '../audio/audioManager';
import { X, GraduationCap, CheckCircle2, Lock, Sparkles, AlertCircle } from 'lucide-react';

interface SkillTrainerModalProps {
  trainerId: string;
  player: PlayerStats;
  language: Language;
  reputation?: Record<string, number>;
  onLearnSkill: (training: TrainingOption) => boolean;
  onClose: () => void;
}

export const SkillTrainerModal: React.FC<SkillTrainerModalProps> = ({
  trainerId,
  player,
  language,
  reputation = {},
  onLearnSkill,
  onClose
}) => {
  const isTh = language === 'th';
  const guildRep = reputation.guild ?? 0;
  const isGuildDiscount = guildRep >= 20;
  const discountMultiplier = isGuildDiscount ? 0.8 : 1.0;

  const trainer: NpcTrainer = NPC_TRAINERS[trainerId] || NPC_TRAINERS.blacksmith_aldric;
  const [selectedTrainingId, setSelectedTrainingId] = useState<string>(trainer.trainings[0]?.id || '');
  const [notification, setNotification] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const selectedTraining = trainer.trainings.find(t => t.id === selectedTrainingId);
  const learnedIds = player.learnedSkillIds || [];
  const trainingDone = player.trainingCompleted || [];

  const isAlreadyLearned = selectedTraining ? (learnedIds.includes(selectedTraining.skillId) || trainingDone.includes(selectedTraining.id)) : false;
  const meetsLevel = selectedTraining ? player.level >= selectedTraining.requiredLevel : false;
  const hasPrereq = selectedTraining?.prerequisiteSkillId ? learnedIds.includes(selectedTraining.prerequisiteSkillId) : true;
  
  const effectiveCost = selectedTraining ? Math.round(selectedTraining.costGold * discountMultiplier) : 0;
  const canAfford = player.gold >= effectiveCost;

  const canLearn = selectedTraining && !isAlreadyLearned && meetsLevel && hasPrereq && canAfford;

  const handleLearn = () => {
    if (!selectedTraining) return;
    if (isAlreadyLearned) return;

    if (!meetsLevel) {
      soundManager.playClick();
      setNotification({
        text: isTh ? `เลเวลไม่เพียงพอ! ต้องการเลเวล ${selectedTraining.requiredLevel}` : `Requires Character Level ${selectedTraining.requiredLevel}!`,
        type: 'error'
      });
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    if (!hasPrereq) {
      soundManager.playClick();
      setNotification({
        text: isTh ? 'ต้องเรียนรู้ทักษะก่อนหน้าก่อนฝึกขั้นนี้!' : 'Prerequisite skill not yet mastered!',
        type: 'error'
      });
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    if (!canAfford) {
      soundManager.playClick();
      setNotification({
        text: isTh ? 'ทองไม่เพียงพอสำหรับค่าฝึกสอน!' : 'Insufficient gold for training fee!',
        type: 'error'
      });
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    const success = onLearnSkill({ ...selectedTraining, costGold: effectiveCost });
    if (success) {
      soundManager.playLevelUp();
      setNotification({
        text: isTh ? `ฝึกฝนสำเร็จ! สำเร็จวิชา ${selectedTraining.nameTh}` : `Training mastered! Learned ${selectedTraining.nameEn}`,
        type: 'success'
      });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-sm animate-fade-in select-none">
      <div className="w-full max-w-2xl pixel-box-wood p-5 sm:p-7 relative flex flex-col gap-4 max-h-[92vh] overflow-hidden border-4 border-[#120803] shadow-2xl">
        {/* Iron Corner Rivets */}
        <div className="pixel-rivet absolute top-2 left-2" />
        <div className="pixel-rivet absolute top-2 right-2" />
        <div className="pixel-rivet absolute bottom-2 left-2" />
        <div className="pixel-rivet absolute bottom-2 right-2" />

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b-2 border-[#452814] pb-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-[#140b06] border-2 border-amber-600 flex items-center justify-center text-3xl shadow-inner">
              {trainer.portrait}
            </div>
            <div>
              <span className="font-pixel text-[10px] text-amber-400 font-bold uppercase tracking-widest block">
                ✦ {isTh ? 'การฝึกฝนวิชาและเทคนิคการต่อสู้' : 'MARTIAL & ARCANE TRAINING'} ✦
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-amber-100 font-['Cinzel',serif] tracking-wider drop-shadow-[0_2px_0_#000]">
                {isTh ? trainer.nameTh : trainer.nameEn}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3 py-1.5 bg-[#140b06] border-2 border-amber-500/80 flex items-center gap-2 font-mono text-amber-300 font-bold text-sm shadow">
              <span>🪙</span>
              <span>{player.gold} G</span>
            </div>
            <button
              onClick={() => { soundManager.playClick(); onClose(); }}
              className="p-1.5 bg-stone-900 border border-stone-700 text-stone-300 hover:text-white hover:border-red-400 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Guild Training Privilege Banner */}
        {isGuildDiscount && (
          <div className="bg-indigo-950/80 border border-indigo-700/60 px-3 py-1.5 rounded-lg text-xs text-indigo-300 font-bold flex items-center justify-between shadow-sm">
            <span className="flex items-center gap-2">
              <span>🛡️</span>
              <span>{isTh ? 'ได้รับส่วนลดค่าฝึก 20% จากอภิสิทธิ์สมาชิกระดับสูงกิลด์นักผจญภัย!' : '20% Guild Fellowship Training Discount Applied!'}</span>
            </span>
            <span className="text-[10px] font-mono uppercase bg-indigo-900/60 px-2 py-0.5 rounded text-indigo-200">
              GUILD REP {guildRep}
            </span>
          </div>
        )}

        {/* Trainer Greeting Banner */}
        <div className="pixel-box-parchment p-3.5 flex items-start gap-3 shadow-inner">
          <div className="text-xs text-[#2b180d] font-['Noto_Sans_Thai',sans-serif] leading-relaxed">
            <span className="font-pixel font-bold text-amber-900 block mb-1">
              📍 {isTh ? trainer.locationTh : trainer.locationEn}
            </span>
            &ldquo;{isTh ? trainer.greetingTh : trainer.greetingEn}&rdquo;
          </div>
        </div>

        {/* Notification Alert */}
        {notification && (
          <div className={`p-2.5 flex items-center gap-2 font-pixel text-xs border ${
            notification.type === 'success'
              ? 'bg-emerald-950/90 border-emerald-500 text-emerald-200 animate-pulse'
              : 'bg-red-950/90 border-red-500 text-red-200 animate-shake'
          }`}>
            {notification.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <AlertCircle className="w-4 h-4 text-red-400" />}
            <span>{notification.text}</span>
          </div>
        )}

        {/* Training List & Details Split View */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 flex-1 overflow-y-auto">
          {/* Training Options List */}
          <div className="md:col-span-7 flex flex-col gap-2 overflow-y-auto max-h-[300px] pr-1">
            {trainer.trainings.map((opt) => {
              const isSelected = selectedTrainingId === opt.id;
              const learned = learnedIds.includes(opt.skillId) || trainingDone.includes(opt.id);
              const lvlMet = player.level >= opt.requiredLevel;
              const affordable = player.gold >= opt.costGold;

              return (
                <div
                  key={opt.id}
                  onClick={() => {
                    soundManager.playClick();
                    setSelectedTrainingId(opt.id);
                  }}
                  className={`p-2.5 border-2 flex items-center justify-between cursor-pointer transition ${
                    isSelected
                      ? 'bg-[#3b200e] border-amber-400 shadow-md translate-x-1'
                      : 'bg-[#180e07] border-[#452814] hover:border-amber-600/70 hover:bg-[#25150a]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{opt.icon}</span>
                    <div>
                      <div className="font-pixel text-xs font-bold text-amber-100 flex items-center gap-1.5">
                        <span>{isTh ? opt.nameTh : opt.nameEn}</span>
                        {learned && (
                          <span className="text-emerald-400 text-[10px]">✓</span>
                        )}
                      </div>
                      <div className="text-[10px] text-stone-400 flex items-center gap-2">
                        <span>Lv {opt.requiredLevel}</span>
                        <span>•</span>
                        <span className={opt.costGold === 0 ? 'text-emerald-400 font-bold' : affordable ? 'text-amber-300' : 'text-stone-500'}>
                          {opt.costGold === 0 ? (isTh ? 'ฟรี!' : 'FREE') : `${opt.costGold} Gold`}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    {learned ? (
                      <span className="font-pixel text-[9px] px-2 py-0.5 bg-emerald-950 border border-emerald-600 text-emerald-300">
                        {isTh ? 'สำเร็จแล้ว' : 'MASTERED'}
                      </span>
                    ) : !lvlMet ? (
                      <span className="font-pixel text-[9px] px-2 py-0.5 bg-stone-900 border border-stone-700 text-stone-500 flex items-center gap-1">
                        <Lock className="w-3 h-3" /> Lv {opt.requiredLevel}
                      </span>
                    ) : (
                      <span className="font-pixel text-[9px] px-2 py-0.5 bg-amber-950 border border-amber-600 text-amber-300">
                        {opt.costGold === 0 ? (isTh ? 'เรียนฟรี' : 'LEARN') : (isTh ? 'ฝึกวิชา' : 'TRAIN')}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Selected Technique Details & Action Card */}
          <div className="md:col-span-5 pixel-box-wood p-3.5 flex flex-col justify-between border-2 border-[#5c3a1e]">
            {selectedTraining ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3 border-b border-[#452814] pb-2">
                  <span className="text-3xl">{selectedTraining.icon}</span>
                  <div>
                    <h3 className="font-pixel text-xs font-bold text-amber-200">
                      {isTh ? selectedTraining.nameTh : selectedTraining.nameEn}
                    </h3>
                    <span className="text-[10px] text-stone-400">
                      {isTh ? `เงื่อนไข: เลเวล ${selectedTraining.requiredLevel}` : `Req: Level ${selectedTraining.requiredLevel}`}
                    </span>
                  </div>
                </div>

                <div className="pixel-box-parchment p-2.5 text-[11px] leading-relaxed text-[#2b180d]">
                  {isTh ? selectedTraining.descTh : selectedTraining.descEn}
                </div>

                {/* Status checks */}
                <div className="flex flex-col gap-1.5 text-[10px] font-pixel">
                  <div className="flex items-center justify-between text-stone-300">
                    <span>{isTh ? 'ระดับตัวละคร:' : 'Character Level:'}</span>
                    <span className={meetsLevel ? 'text-emerald-400' : 'text-red-400'}>
                      Lv {player.level} / {selectedTraining.requiredLevel} {meetsLevel ? '✓' : '✗'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-stone-300">
                    <span>{isTh ? 'ค่าวิชาฝึกสอน:' : 'Tuition Fee:'}</span>
                    <span className={selectedTraining.costGold === 0 ? 'text-emerald-400 font-bold' : canAfford ? 'text-amber-300' : 'text-red-400'}>
                      {selectedTraining.costGold === 0 ? (isTh ? 'ฟรี!' : 'FREE') : `${selectedTraining.costGold} Gold`}
                    </span>
                  </div>
                  {selectedTraining.prerequisiteSkillId && (
                    <div className="flex items-center justify-between text-stone-300">
                      <span>{isTh ? 'ทักษะบังคับก่อนหน้า:' : 'Prerequisite Skill:'}</span>
                      <span className={hasPrereq ? 'text-emerald-400' : 'text-red-400'}>
                        {hasPrereq ? '✓ ครบถ้วน' : '✗ ยังไม่ผ่าน'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-stone-500 font-pixel text-xs text-center py-10">
                {isTh ? 'เลือกวิชาที่ต้องการฝึกฝน' : 'Select a skill to inspect'}
              </div>
            )}

            {/* Learn Button */}
            <div className="mt-3">
              <button
                disabled={!canLearn}
                onClick={handleLearn}
                className={`w-full py-3 px-4 flex items-center justify-center gap-2 text-xs font-pixel uppercase tracking-wider transition ${
                  isAlreadyLearned
                    ? 'bg-emerald-950/80 border-2 border-emerald-600 text-emerald-300 cursor-default'
                    : canLearn
                    ? 'pixel-btn-gold'
                    : 'bg-stone-900 border-2 border-stone-800 text-stone-500 cursor-not-allowed'
                }`}
              >
                {isAlreadyLearned ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>{isTh ? 'สำเร็จวิชานี้แล้ว' : 'ALREADY MASTERED'}</span>
                  </>
                ) : (
                  <>
                    <GraduationCap className="w-4 h-4 text-amber-200" />
                    <span>
                      {selectedTraining?.costGold === 0 
                        ? (isTh ? 'ฝึกวิชาฟรี' : 'LEARN TECHNIQUE (FREE)') 
                        : (isTh ? `จ่ายค่าฝึก [ ${selectedTraining?.costGold} G ]` : `PAY & LEARN [ ${selectedTraining?.costGold} G ]`)}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
