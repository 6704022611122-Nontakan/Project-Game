import React, { useState } from 'react';
import { PlayerStats, Companion, Language, FormationRow, AIMode } from '../types/game';
import { translations } from '../localization/translations';
import { soundManager } from '../audio/audioManager';
import { 
  Users, 
  X, 
  Shield, 
  Swords, 
  Heart, 
  Droplet, 
  HeartHandshake, 
  Sparkles, 
  ShieldAlert, 
  HelpCircle,
  UserCheck,
  BrainCircuit,
  Eye
} from 'lucide-react';
import { PixelCharacterRenderer } from './PixelCharacterRenderer';

interface PartyModalProps {
  player: PlayerStats;
  party: Companion[];
  language: Language;
  onClose: () => void;
  onUpdateFormation: (characterId: string, formation: FormationRow) => void;
  onUpdateAIMode: (companionId: string, mode: AIMode) => void;
  onDismissCompanion: (companionId: string) => void;
}

export const PartyModal: React.FC<PartyModalProps> = ({
  player,
  party,
  language,
  onClose,
  onUpdateFormation,
  onUpdateAIMode,
  onDismissCompanion
}) => {
  const t = translations[language];
  const [selectedMemberId, setSelectedMemberId] = useState<string>('player');

  const allMembers = [player, ...party];
  const selectedMember = allMembers.find(m => m.id === selectedMemberId) || player;
  const isCompanion = selectedMember.id !== 'player';
  const selectedCompanion = isCompanion ? (selectedMember as Companion) : null;

  const getRelationshipBadge = (score: number) => {
    if (score >= 75) return { label: language === 'th' ? 'ภักดีสูงสุด (Loyal)' : 'Loyal', color: 'text-amber-300 border-amber-500 bg-amber-950/60' };
    if (score >= 40) return { label: language === 'th' ? 'สนิทสนม (Close)' : 'Close', color: 'text-emerald-300 border-emerald-500 bg-emerald-950/60' };
    if (score >= 10) return { label: language === 'th' ? 'เป็นมิตร (Friendly)' : 'Friendly', color: 'text-cyan-300 border-cyan-500 bg-cyan-950/60' };
    if (score >= -20) return { label: language === 'th' ? 'เป็นกลาง (Neutral)' : 'Neutral', color: 'text-slate-300 border-slate-600 bg-slate-900/60' };
    if (score >= -60) return { label: language === 'th' ? 'ระแวง (Distrustful)' : 'Distrustful', color: 'text-orange-300 border-orange-500 bg-orange-950/60' };
    return { label: language === 'th' ? 'เป็นปรปักษ์ (Hostile)' : 'Hostile', color: 'text-red-400 border-red-500 bg-red-950/60' };
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-sm animate-fade-in select-none">
      <div className="w-full max-w-5xl bg-slate-950 rounded-2xl border-2 border-amber-600/50 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-900/80">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-amber-400" />
            <h2 className="text-base sm:text-lg font-bold text-amber-200 font-['Cinzel',serif]">
              {t.partyTitle}
            </h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-amber-300 font-mono border border-slate-700">
              {allMembers.length} / 5 {t.partySize}
            </span>
          </div>
          <button
            onClick={() => { soundManager.playClick(); onClose(); }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body: Left 5 Slots + Right Inspector */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 overflow-hidden">
          {/* Left: 5 Character Slots */}
          <div className="md:col-span-1 p-4 bg-slate-950 border-r border-slate-800 flex flex-col gap-2.5 overflow-y-auto">
            <div className="text-xs font-bold text-amber-400/90 uppercase tracking-wider mb-1 font-['Cinzel',serif]">
              {language === 'th' ? 'สมาชิกในทีม (5 ตำแหน่ง)' : 'Party Lineup (5 Slots)'}
            </div>

            {/* Render 5 Slots */}
            {[0, 1, 2, 3, 4].map(idx => {
              const member = allMembers[idx];
              const isSelected = member && member.id === selectedMemberId;

              if (member) {
                const hpPercent = Math.max(0, Math.min(100, Math.round((member.hp / member.maxHp) * 100)));
                return (
                  <button
                    key={member.id}
                    onClick={() => { soundManager.playClick(); setSelectedMemberId(member.id); }}
                    className={`p-3 rounded-xl border text-left transition flex items-center justify-between gap-2.5 relative ${
                      isSelected
                        ? 'bg-gradient-to-r from-amber-950 to-slate-900 border-amber-400 ring-2 ring-amber-400/30 shadow-lg'
                        : 'bg-slate-900/70 border-slate-800 hover:border-slate-600 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-slate-950 border border-slate-700 flex items-center justify-center shrink-0 overflow-hidden">
                        {member.pixelConfig ? (
                          <PixelCharacterRenderer config={member.pixelConfig} size={36} animate={false} />
                        ) : (
                          <span className="text-xl">{member.portrait}</span>
                        )}
                      </div>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-xs sm:text-sm text-slate-100 truncate max-w-[120px]">
                            {member.name}
                          </span>
                          {member.id === 'player' && (
                            <span className="text-[9px] px-1 rounded bg-amber-900 text-amber-200 border border-amber-600">LEADER</span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 capitalize">
                          {member.raceId} • {member.classId}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 border border-slate-700 text-cyan-300 font-mono uppercase">
                        {member.formation}
                      </span>
                      <div className="w-16 bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-800">
                        <div className="h-full bg-red-500 rounded-full" style={{ width: `${hpPercent}%` }} />
                      </div>
                    </div>
                  </button>
                );
              } else {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="p-3 rounded-xl border-2 border-dashed border-slate-800/80 bg-slate-950/40 text-slate-600 text-xs flex items-center justify-center gap-2"
                  >
                    <HelpCircle className="w-4 h-4 opacity-50" />
                    <span>{language === 'th' ? `ตำแหน่งที่ ${idx + 1} (ว่าง)` : `Slot ${idx + 1} (Empty)`}</span>
                  </div>
                );
              }
            })}
          </div>

          {/* Right: Selected Member Inspector & Tactical Formations */}
          <div className="md:col-span-2 p-5 bg-slate-900/60 flex flex-col justify-between overflow-y-auto gap-4">
            <div className="flex flex-col gap-4">
              {/* Member Card Top */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-amber-500/50 flex items-center justify-center shadow-md overflow-hidden shrink-0">
                    {selectedMember.pixelConfig ? (
                      <PixelCharacterRenderer config={selectedMember.pixelConfig} size={58} animate={true} />
                    ) : (
                      <span className="text-3xl">{selectedMember.portrait}</span>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base sm:text-lg font-bold text-slate-100 font-['Cinzel',serif]">
                        {selectedMember.name}
                      </h3>
                      <span className="text-xs px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-amber-300 font-mono">
                        Lv.{selectedMember.level}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 capitalize mt-0.5">
                      {selectedMember.raceId} • {selectedMember.classId}
                    </div>
                  </div>
                </div>

                {/* Relationship meter if Companion */}
                {selectedCompanion && (
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider mb-1">
                      {t.relationship}
                    </span>
                    <span className={`text-xs px-2.5 py-0.5 rounded-full border font-bold ${getRelationshipBadge(selectedCompanion.relationship).color}`}>
                      {getRelationshipBadge(selectedCompanion.relationship).label} ({selectedCompanion.relationship > 0 ? `+${selectedCompanion.relationship}` : selectedCompanion.relationship})
                    </span>
                  </div>
                )}
              </div>

              {/* Vitals & Combat Scores */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-center">
                  <span className="text-[11px] text-slate-400 block">{t.hp}</span>
                  <span className="text-sm font-bold text-red-400 font-mono">{selectedMember.hp}/{selectedMember.maxHp}</span>
                </div>
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-center">
                  <span className="text-[11px] text-slate-400 block">{t.mp}</span>
                  <span className="text-sm font-bold text-cyan-400 font-mono">{selectedMember.mp}/{selectedMember.maxMp}</span>
                </div>
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-center">
                  <span className="text-[11px] text-slate-400 block">{t.atk}</span>
                  <span className="text-sm font-bold text-amber-400 font-mono">{selectedMember.atk}</span>
                </div>
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-center">
                  <span className="text-[11px] text-slate-400 block">{t.ac}</span>
                  <span className="text-sm font-bold text-blue-400 font-mono">{selectedMember.ac}</span>
                </div>
              </div>

              {/* Tactical Formation Selector */}
              <div>
                <label className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2 flex items-center gap-1.5 font-['Cinzel',serif]">
                  <Shield className="w-4 h-4" />
                  <span>{t.formation}</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['front', 'middle', 'back'] as FormationRow[]).map(row => (
                    <button
                      key={row}
                      onClick={() => {
                        soundManager.playClick();
                        onUpdateFormation(selectedMember.id, row);
                      }}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold capitalize transition ${
                        selectedMember.formation === row
                          ? 'bg-amber-950 border-amber-500 text-amber-200 shadow'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {row === 'front' ? t.formationFront : row === 'middle' ? t.formationMid : t.formationBack}
                    </button>
                  ))}
                </div>
              </div>

              {/* AI Combat Behavior Mode (Companions only) */}
              {selectedCompanion && (
                <div>
                  <label className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2 flex items-center gap-1.5 font-['Cinzel',serif]">
                    <BrainCircuit className="w-4 h-4" />
                    <span>{t.aiBehavior}</span>
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(['balanced', 'aggressive', 'defensive', 'support'] as AIMode[]).map(mode => (
                      <button
                        key={mode}
                        onClick={() => {
                          soundManager.playClick();
                          onUpdateAIMode(selectedCompanion.id, mode);
                        }}
                        className={`py-2 px-2.5 rounded-xl border text-[11px] font-bold capitalize transition ${
                          selectedCompanion.aiMode === mode
                            ? 'bg-indigo-950 border-indigo-500 text-indigo-200 shadow'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {mode === 'balanced' ? t.aiBalanced : mode === 'aggressive' ? t.aiAggressive : mode === 'defensive' ? t.aiDefensive : t.aiSupport}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Personality, Likes, Dislikes & Lore */}
              {selectedCompanion && (
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col gap-2.5 text-xs">
                  <div>
                    <span className="text-amber-400 font-bold uppercase tracking-wider block mb-1">
                      {language === 'th' ? 'อุปนิสัยและบุคลิกภาพ:' : 'Personality & Temperament:'}
                    </span>
                    <p className="text-slate-300 leading-relaxed font-['Noto_Sans_Thai',sans-serif]">
                      {language === 'th' ? selectedCompanion.personalityTh : selectedCompanion.personalityEn}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-slate-900">
                    <div>
                      <span className="text-emerald-400 font-bold">{language === 'th' ? 'สิ่งที่ชอบ:' : 'Likes:'}</span>{' '}
                      <span className="text-slate-300">{language === 'th' ? selectedCompanion.likesTh : selectedCompanion.likesEn}</span>
                    </div>
                    <div>
                      <span className="text-red-400 font-bold">{language === 'th' ? 'สิ่งที่ไม่ชอบ:' : 'Dislikes:'}</span>{' '}
                      <span className="text-slate-300">{language === 'th' ? selectedCompanion.dislikesTh : selectedCompanion.dislikesEn}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Actions */}
            {selectedCompanion && (
              <div className="pt-2 border-t border-slate-800 flex justify-end">
                <button
                  onClick={() => {
                    if (confirm(language === 'th' ? `ต้องการให้ ${selectedCompanion.name} ออกจากปาร์ตี้หรือไม่?` : `Dismiss ${selectedCompanion.name} from active party?`)) {
                      onDismissCompanion(selectedCompanion.id);
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-red-950/60 hover:bg-red-900 border border-red-800 text-red-200 text-xs font-semibold transition"
                >
                  {language === 'th' ? 'ออกจากปาร์ตี้ (Dismiss Member)' : 'Dismiss Companion'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
