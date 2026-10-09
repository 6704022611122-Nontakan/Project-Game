import React, { useState } from 'react';
import { PlayerStats, Companion, Language, FormationRow, AIMode, Item } from '../types/game';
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
  Eye,
  Backpack,
  LifeBuoy
} from 'lucide-react';
import { PixelCharacterRenderer } from './PixelCharacterRenderer';
import { PixelItemRenderer } from './PixelItemRenderer';
import { DiceEngine } from '../engine/diceEngine';
import { handleModalWheel } from '../utils/scrollHelper';
import { CompanionIntelligenceEngine } from '../engine/companionIntelligenceEngine';
import { CombatRoleEngine } from '../engine/combatRoleEngine';
import { COMPANION_TEMPLATES } from '../data/companions';

interface PartyModalProps {
  player: PlayerStats;
  party: Companion[];
  language: Language;
  inventory?: Item[];
  onClose: () => void;
  onUpdateFormation: (characterId: string, formation: FormationRow) => void;
  onUpdateAIMode: (companionId: string, mode: AIMode) => void;
  onDismissCompanion: (companionId: string) => void;
  onOpenInventoryForMember?: (characterId: string) => void;
  onReviveCompanion?: (companionId: string) => void;
}

export const PartyModal: React.FC<PartyModalProps> = ({
  player,
  party,
  language,
  inventory = [],
  onClose,
  onUpdateFormation,
  onUpdateAIMode,
  onDismissCompanion,
  onOpenInventoryForMember,
  onReviveCompanion
}) => {
  const t = translations[language];
  const [selectedMemberId, setSelectedMemberId] = useState<string>('player');

  const allMembers = [player, ...party];
  const selectedMember = allMembers.find(m => m.id === selectedMemberId) || player;
  const isCompanion = selectedMember.id !== 'player';
  const selectedCompanion = isCompanion ? (selectedMember as Companion) : null;

  const hasReviveItem = inventory.some(i => i.revivesDowned && (i.quantity || 1) > 0);

  const getRelationshipBadge = (score: number) => {
    if (score >= 75) return { label: language === 'th' ? 'ภักดีสูงสุด (Loyal)' : 'Loyal', color: 'text-amber-300 border-amber-500 bg-amber-950/60' };
    if (score >= 40) return { label: language === 'th' ? 'สนิทสนม (Close)' : 'Close', color: 'text-emerald-300 border-emerald-500 bg-emerald-950/60' };
    if (score >= 10) return { label: language === 'th' ? 'เป็นมิตร (Friendly)' : 'Friendly', color: 'text-cyan-300 border-cyan-500 bg-cyan-950/60' };
    if (score >= -20) return { label: language === 'th' ? 'เป็นกลาง (Neutral)' : 'Neutral', color: 'text-slate-300 border-slate-600 bg-slate-900/60' };
    if (score >= -60) return { label: language === 'th' ? 'ระแวง (Distrustful)' : 'Distrustful', color: 'text-orange-300 border-orange-500 bg-orange-950/60' };
    return { label: language === 'th' ? 'เป็นปรปักษ์ (Hostile)' : 'Hostile', color: 'text-red-400 border-red-500 bg-red-950/60' };
  };

  const memberAbilities = [
    { key: 'str', label: 'STR', val: selectedMember.abilities?.str || 10 },
    { key: 'dex', label: 'DEX', val: selectedMember.abilities?.dex || 10 },
    { key: 'con', label: 'CON', val: selectedMember.abilities?.con || 10 },
    { key: 'int', label: 'INT', val: selectedMember.abilities?.int || 10 },
    { key: 'wis', label: 'WIS', val: selectedMember.abilities?.wis || 10 },
    { key: 'cha', label: 'CHA', val: selectedMember.abilities?.cha || 10 }
  ];

  return (
    <div 
      onWheel={handleModalWheel}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/85 backdrop-blur-sm animate-fade-in overflow-y-auto"
    >
      <div className="w-full max-w-5xl pixel-box-wood border-4 border-[#120803] shadow-2xl flex flex-col max-h-[92vh] overflow-hidden my-auto relative text-stone-200">
        {/* Pixel Iron Corner Rivets */}
        <div className="pixel-rivet absolute top-2 left-2 z-20" />
        <div className="pixel-rivet absolute top-2 right-2 z-20" />
        <div className="pixel-rivet absolute bottom-2 left-2 z-20" />
        <div className="pixel-rivet absolute bottom-2 right-2 z-20" />

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b-2 border-[#452814] bg-[#1a0f07] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#120803] border-2 border-amber-600/80 flex items-center justify-center text-amber-300 shadow">
              <Users className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-amber-200 font-pixel tracking-wider">
                {t.partyTitle}
              </h2>
              <span className="text-[10px] sm:text-[11px] text-stone-400 font-pixel">
                {language === 'th' ? 'จัดการตำแหน่งแถวรบ อุปกรณ์สวมใส่ พฤติกรรม AI และสเตตัสเพื่อนร่วมทาง' : 'Manage tactical formations, companion equipment, AI behaviors, and stats'}
              </span>
            </div>
          </div>
          <button
            onClick={() => { soundManager.playClick(); onClose(); }}
            className="p-1.5 bg-[#120803] border-2 border-[#452814] hover:border-red-500 text-stone-400 hover:text-red-400 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Party Role Composition Banner */}
        {(() => {
          const comp = CombatRoleEngine.evaluatePartyRoleComposition(allMembers);
          return (
            <div className="px-4 py-2 bg-[#120803] border-b-2 border-[#452814] flex flex-wrap items-center justify-between gap-2 text-xs font-pixel">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-amber-400 font-bold">🛡️ {language === 'th' ? 'องค์ประกอบปาร์ตี้:' : 'Role Composition:'}</span>
                <span className="text-stone-300 font-mono text-[11px]">{language === 'th' ? comp.summaryTh : comp.summaryEn}</span>
              </div>
              {comp.activeSynergies.length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-cyan-300 text-[10px] font-bold">✨ {language === 'th' ? 'ซินเนอร์จี้:' : 'Synergies:'}</span>
                  {comp.activeSynergies.map(syn => (
                    <span key={syn.id} className="px-2 py-0.5 bg-amber-950/80 border border-amber-600/60 text-amber-200 text-[10px] font-mono shadow" title={language === 'th' ? syn.descriptionTh : syn.descriptionEn}>
                      {language === 'th' ? syn.nameTh : syn.nameEn}
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })()}

        {/* Modal Body: Left 5 Slots + Right Inspector */}
        <div className="flex-1 min-h-0 flex flex-col md:grid md:grid-cols-3 overflow-y-auto md:overflow-hidden touch-scroll overscroll-contain">
          {/* Left: 5 Character Slots */}
          <div className="md:col-span-1 p-3.5 sm:p-4 bg-[#140b06] border-r-2 border-[#452814] flex flex-col gap-2.5 overflow-visible md:overflow-y-auto md:max-h-full min-h-0 touch-scroll">
            <div className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-1 font-pixel">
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
                    className={`p-2.5 border-2 text-left transition flex items-center justify-between gap-2.5 relative cursor-pointer ${
                      isSelected
                        ? 'bg-[#2b170c] border-amber-400 shadow-md'
                        : 'bg-[#180e07] border-[#452814] hover:border-stone-500 text-stone-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 bg-[#0d0703] border-2 border-[#5c371d] flex items-center justify-center shrink-0 overflow-hidden shadow-inner">
                        {member.pixelConfig ? (
                          <PixelCharacterRenderer config={member.pixelConfig} size={36} animate={false} />
                        ) : (
                          <span className="text-xl">{member.portrait}</span>
                        )}
                      </div>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-xs sm:text-sm text-stone-100 font-pixel truncate max-w-[110px]">
                            {member.name}
                          </span>
                          {member.id === 'player' ? (
                            <span className="text-[8px] px-1 bg-amber-950 text-amber-200 border border-amber-600 font-pixel">LEADER</span>
                          ) : member.isDowned ? (
                            <span className="text-[8px] px-1 bg-red-950 text-red-300 border border-red-600 font-pixel animate-pulse">DOWN</span>
                          ) : null}
                        </div>
                        <div className="text-[10px] text-stone-400 font-pixel capitalize">
                          {member.raceId} • {member.classId} • Lv.{member.level}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="text-[9px] px-1.5 py-0.2 bg-[#0d0703] border border-[#5c371d] text-cyan-300 font-mono uppercase font-bold">
                        {member.formation}
                      </span>
                      <div className="w-16 bg-[#0d0703] h-2 border border-black overflow-hidden">
                        <div 
                          className={`h-full transition-all ${member.isDowned ? 'bg-red-800' : 'bg-red-600'}`} 
                          style={{ width: `${hpPercent}%` }} 
                        />
                      </div>
                    </div>
                  </button>
                );
              } else {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="p-3 border-2 border-dashed border-[#452814] bg-[#100703] text-stone-500 text-xs font-pixel flex items-center justify-center gap-2"
                  >
                    <HelpCircle className="w-4 h-4 opacity-50" />
                    <span>{language === 'th' ? `ตำแหน่งที่ ${idx + 1} (ว่าง)` : `Slot ${idx + 1} (Empty)`}</span>
                  </div>
                );
              }
            })}
          </div>

          {/* Right: Selected Member Inspector & Tactical Formations */}
          <div className="md:col-span-2 p-4 sm:p-5 bg-[#180e07] flex flex-col justify-between overflow-visible md:overflow-y-auto md:max-h-full min-h-0 gap-4 touch-scroll">
            <div className="flex flex-col gap-4">
              {/* Member Card Top */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#452814] pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 bg-[#0f0703] border-2 border-amber-600/80 flex items-center justify-center shadow-inner overflow-hidden shrink-0">
                    {selectedMember.pixelConfig ? (
                      <PixelCharacterRenderer config={selectedMember.pixelConfig} size={58} animate={true} />
                    ) : (
                      <span className="text-3xl">{selectedMember.portrait}</span>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base sm:text-lg font-bold text-amber-200 font-pixel">
                        {selectedMember.name}
                      </h3>
                      <span className="text-xs px-2 py-0.5 bg-[#26140a] border border-[#5c371d] text-amber-300 font-pixel font-bold">
                        Lv.{selectedMember.level}
                      </span>
                      {selectedMember.isDowned && (
                        <span className="text-xs px-2 py-0.5 bg-red-950 border border-red-600 text-red-300 font-pixel font-bold animate-pulse">
                          {language === 'th' ? 'หมดสติ' : 'Downed'}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-stone-400 capitalize mt-0.5 font-pixel">
                      {selectedMember.raceId} • {selectedMember.classId}
                    </div>
                  </div>
                </div>

                {/* Relationship meter and Mood if Companion */}
                {selectedCompanion && (
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-[10px] text-stone-400 uppercase tracking-wider font-pixel">
                      {t.relationship}
                    </span>
                    <div className="flex items-center gap-1.5 flex-wrap justify-end">
                      {/* Mood Indicator */}
                      <span className="text-[10px] px-2 py-0.5 border border-amber-600/70 bg-[#120803] text-amber-300 font-pixel flex items-center gap-1">
                        <span>{selectedCompanion.currentMood === 'devoted' ? '🛡️' : selectedCompanion.currentMood === 'inspired' ? '✨' : selectedCompanion.currentMood === 'frustrated' ? '💢' : selectedCompanion.currentMood === 'tense' ? '⚡' : selectedCompanion.currentMood === 'thoughtful' ? '📜' : '😊'}</span>
                        <span>{selectedCompanion.currentMood ? (language === 'th' ? (selectedCompanion.currentMood === 'devoted' ? 'ภักดี' : selectedCompanion.currentMood === 'inspired' ? 'ฮึกเหิม' : selectedCompanion.currentMood === 'frustrated' ? 'หงุดหงิด' : selectedCompanion.currentMood === 'tense' ? 'ตึงเครียด' : selectedCompanion.currentMood === 'thoughtful' ? 'ครุ่นคิด' : 'สบายใจ') : selectedCompanion.currentMood) : (language === 'th' ? 'สบายใจ' : 'Content')}</span>
                      </span>
                      <span className={`text-xs px-2.5 py-0.5 border font-pixel font-bold ${CompanionIntelligenceEngine.getRelationshipBadge(selectedCompanion.relationship, language).color}`}>
                        {CompanionIntelligenceEngine.getRelationshipBadge(selectedCompanion.relationship, language).label} ({selectedCompanion.relationship > 0 ? `+${selectedCompanion.relationship}` : selectedCompanion.relationship})
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Combat Role Card */}
              {(() => {
                const role = CombatRoleEngine.resolveCharacterRole(selectedMember);
                const roleDef = CombatRoleEngine.ROLE_DEFINITIONS[role];
                return (
                  <div className="p-3 bg-[#120803] border-2 border-[#452814] flex flex-col gap-1.5 shadow-inner">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-base">{roleDef.icon}</span>
                        <span className="text-xs font-pixel font-bold uppercase tracking-wider" style={{ color: roleDef.themeColor }}>
                          {language === 'th' ? roleDef.nameTh : roleDef.nameEn}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-stone-400 uppercase">
                        {language === 'th' ? `ตำแหน่งแนะนำ: แถว${roleDef.preferredFormation === 'front' ? 'หน้า' : roleDef.preferredFormation === 'middle' ? 'กลาง' : 'หลัง'}` : `Formation: ${roleDef.preferredFormation}`}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-300 font-serif leading-snug">
                      {language === 'th' ? roleDef.descriptionTh : roleDef.descriptionEn}
                    </p>
                    <div className="text-[10px] font-mono text-amber-300/90 bg-[#1c0e07] p-1.5 border border-[#452814]/70">
                      <strong className="text-amber-400 font-pixel">{language === 'th' ? 'ยุทธวิธี: ' : 'Tactical Priority: '}</strong>
                      {language === 'th' ? roleDef.tacticalPriorityTh : roleDef.tacticalPriorityEn}
                    </div>
                  </div>
                );
              })()}

              {/* Vitals & Combat Scores */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-pixel">
                <div className="bg-[#120803] p-2.5 border-2 border-[#452814] text-center">
                  <span className="text-[10px] text-stone-400 block">{t.hp}</span>
                  <span className="text-sm font-bold text-red-400 font-mono">{selectedMember.hp}/{selectedMember.maxHp}</span>
                </div>
                <div className="bg-[#120803] p-2.5 border-2 border-[#452814] text-center">
                  <span className="text-[10px] text-stone-400 block">{t.mp}</span>
                  <span className="text-sm font-bold text-cyan-400 font-mono">{selectedMember.mp}/{selectedMember.maxMp}</span>
                </div>
                <div className="bg-[#120803] p-2.5 border-2 border-[#452814] text-center">
                  <span className="text-[10px] text-stone-400 block">{t.atk}</span>
                  <span className="text-sm font-bold text-amber-400 font-mono">
                    {selectedMember.atk + (selectedMember.equippedWeapon?.atkBonus || 0)}
                  </span>
                </div>
                <div className="bg-[#120803] p-2.5 border-2 border-[#452814] text-center">
                  <span className="text-[10px] text-stone-400 block">{t.ac}</span>
                  <span className="text-sm font-bold text-blue-400 font-mono">
                    {selectedMember.ac + (selectedMember.equippedArmor?.acBonus || selectedMember.equippedArmor?.defBonus || 0)}
                  </span>
                </div>
              </div>

              {/* D20 Core Attributes */}
              <div className="bg-[#120803] p-3 border-2 border-[#452814]">
                <div className="text-[10px] font-bold text-amber-400 uppercase tracking-wider mb-2 font-pixel">
                  ✦ {language === 'th' ? 'ค่าสถานะหลักทั้งหก (D20 Attributes):' : 'Core Attributes (D20):'}
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
                  {memberAbilities.map(ab => {
                    const mod = DiceEngine.getAbilityModifier(ab.val);
                    return (
                      <div key={ab.key} className="bg-[#1a0f07] p-1.5 border border-[#452814]">
                        <span className="text-[10px] text-stone-400 block font-pixel">{ab.label}</span>
                        <span className="text-xs font-bold text-stone-100 font-mono">{ab.val}</span>
                        <span className="text-[10px] text-amber-300 font-mono font-bold block">
                          {mod >= 0 ? `+${mod}` : mod}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Companion Equipment Showcase & Quick Management */}
              <div className="bg-[#120803] p-3.5 border-2 border-[#452814] flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-400 uppercase tracking-wider font-pixel flex items-center gap-1.5">
                    <Swords className="w-3.5 h-3.5 text-amber-400" />
                    <span>{language === 'th' ? 'อุปกรณ์ที่สวมใส่:' : 'Equipped Gear:'}</span>
                  </span>
                  {onOpenInventoryForMember && (
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.playClick();
                        onOpenInventoryForMember(selectedMember.id);
                      }}
                      className="px-2.5 py-1 bg-[#2b170c] hover:bg-[#452814] border border-amber-600 text-amber-200 text-[10px] font-pixel flex items-center gap-1 cursor-pointer"
                    >
                      <Backpack className="w-3 h-3 text-amber-300" />
                      <span>{language === 'th' ? 'เปิดคลังเปลี่ยนอุปกรณ์' : 'Manage Gear'}</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  {/* Weapon Slot */}
                  <div className="p-2 bg-[#1a0f07] border border-[#452814] flex items-center gap-2">
                    <div className="w-8 h-8 bg-[#0a0502] border border-[#3b200e] flex items-center justify-center shrink-0">
                      {selectedMember.equippedWeapon ? (
                        <PixelItemRenderer itemId={selectedMember.equippedWeapon.id} size={24} />
                      ) : (
                        <span className="text-stone-600 text-xs">⚔️</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[9px] text-stone-400 font-pixel">Weapon</div>
                      <div className="text-[10px] font-medium text-amber-100 truncate font-['Noto_Sans_Thai',sans-serif]">
                        {selectedMember.equippedWeapon
                          ? (language === 'th' ? selectedMember.equippedWeapon.nameFallbackTh : selectedMember.equippedWeapon.nameFallbackEn)
                          : (language === 'th' ? 'มือเปล่า' : 'None')}
                      </div>
                    </div>
                  </div>

                  {/* Armor Slot */}
                  <div className="p-2 bg-[#1a0f07] border border-[#452814] flex items-center gap-2">
                    <div className="w-8 h-8 bg-[#0a0502] border border-[#3b200e] flex items-center justify-center shrink-0">
                      {selectedMember.equippedArmor ? (
                        <PixelItemRenderer itemId={selectedMember.equippedArmor.id} size={24} />
                      ) : (
                        <span className="text-stone-600 text-xs">🛡️</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[9px] text-stone-400 font-pixel">Armor</div>
                      <div className="text-[10px] font-medium text-amber-100 truncate font-['Noto_Sans_Thai',sans-serif]">
                        {selectedMember.equippedArmor
                          ? (language === 'th' ? selectedMember.equippedArmor.nameFallbackTh : selectedMember.equippedArmor.nameFallbackEn)
                          : (language === 'th' ? 'ไม่มีเกราะ' : 'None')}
                      </div>
                    </div>
                  </div>

                  {/* Accessory Slot */}
                  <div className="p-2 bg-[#1a0f07] border border-[#452814] flex items-center gap-2">
                    <div className="w-8 h-8 bg-[#0a0502] border border-[#3b200e] flex items-center justify-center shrink-0">
                      {selectedMember.equippedAccessory ? (
                        <PixelItemRenderer itemId={selectedMember.equippedAccessory.id} size={24} />
                      ) : (
                        <span className="text-stone-600 text-xs">✨</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[9px] text-stone-400 font-pixel">Relic</div>
                      <div className="text-[10px] font-medium text-amber-100 truncate font-['Noto_Sans_Thai',sans-serif]">
                        {selectedMember.equippedAccessory
                          ? (language === 'th' ? selectedMember.equippedAccessory.nameFallbackTh : selectedMember.equippedAccessory.nameFallbackEn)
                          : (language === 'th' ? 'ไม่มีเครื่องประดับ' : 'None')}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tactical Formation Selector */}
              <div>
                <label className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2 flex items-center gap-1.5 font-pixel">
                  <Shield className="w-4 h-4 text-amber-300" />
                  <span>{t.formation}</span>
                </label>
                <div className="grid grid-cols-3 gap-2 font-pixel">
                  {(['front', 'middle', 'back'] as FormationRow[]).map(row => (
                    <button
                      key={row}
                      onClick={() => {
                        soundManager.playClick();
                        onUpdateFormation(selectedMember.id, row);
                      }}
                      className={`py-2 px-3 border-2 text-xs font-bold capitalize transition cursor-pointer ${
                        selectedMember.formation === row
                          ? 'bg-[#45200b] border-amber-400 text-amber-200 shadow'
                          : 'bg-[#120803] border-[#452814] text-stone-400 hover:text-white'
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
                  <label className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2 flex items-center gap-1.5 font-pixel">
                    <BrainCircuit className="w-4 h-4 text-indigo-300" />
                    <span>{t.aiBehavior}</span>
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-pixel">
                    {(['balanced', 'aggressive', 'defensive', 'support'] as AIMode[]).map(mode => (
                      <button
                        key={mode}
                        onClick={() => {
                          soundManager.playClick();
                          onUpdateAIMode(selectedCompanion.id, mode);
                        }}
                        className={`py-2 px-2.5 border-2 text-[10px] font-bold capitalize transition cursor-pointer ${
                          selectedCompanion.aiMode === mode
                            ? 'bg-[#2e1065] border-indigo-400 text-indigo-200 shadow'
                            : 'bg-[#120803] border-[#452814] text-stone-400 hover:text-white'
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
                <div className="bg-[#120803] p-4 border-2 border-[#452814] flex flex-col gap-2.5 text-xs">
                  <div>
                    <span className="text-amber-400 font-bold uppercase tracking-wider block mb-1 font-pixel">
                      {language === 'th' ? 'อุปนิสัยและบุคลิกภาพ:' : 'Personality & Temperament:'}
                    </span>
                    <p className="text-stone-300 leading-relaxed font-['Noto_Sans_Thai',sans-serif]">
                      {language === 'th' ? selectedCompanion.personalityTh : selectedCompanion.personalityEn}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px] pt-1.5 border-t border-[#3b200e] font-pixel">
                    <div>
                      <span className="text-emerald-400 font-bold">{language === 'th' ? 'สิ่งที่ชอบ:' : 'Likes:'}</span>{' '}
                      <span className="text-stone-300 font-normal">{language === 'th' ? selectedCompanion.likesTh : selectedCompanion.likesEn}</span>
                    </div>
                    <div>
                      <span className="text-red-400 font-bold">{language === 'th' ? 'สิ่งที่ไม่ชอบ:' : 'Dislikes:'}</span>{' '}
                      <span className="text-stone-300 font-normal">{language === 'th' ? selectedCompanion.dislikesTh : selectedCompanion.dislikesEn}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Phase 5: Core Identity, Synergies & Memories */}
              {selectedCompanion && (() => {
                const compTemplate = COMPANION_TEMPLATES[selectedCompanion.id];
                const motivation = language === 'th'
                  ? (selectedCompanion.motivationTh || compTemplate?.motivationTh || compTemplate?.goalTh)
                  : (selectedCompanion.motivationEn || compTemplate?.motivationEn || compTemplate?.goalEn);
                const signatureTrait = language === 'th'
                  ? (selectedCompanion.signatureTraitTh || compTemplate?.signatureTraitTh)
                  : (selectedCompanion.signatureTraitEn || compTemplate?.signatureTraitEn);
                const narrativeRole = language === 'th'
                  ? (selectedCompanion.narrativeRoleTh || compTemplate?.narrativeRoleTh)
                  : (selectedCompanion.narrativeRoleEn || compTemplate?.narrativeRoleEn);
                const rivalId = selectedCompanion.rivalId || compTemplate?.rivalId;
                const synergyPartnerId = selectedCompanion.synergyPartnerId || compTemplate?.synergyPartnerId;
                const rivalCompanion = rivalId ? COMPANION_TEMPLATES[rivalId] : null;
                const synergyCompanion = synergyPartnerId ? COMPANION_TEMPLATES[synergyPartnerId] : null;
                const isSynergyActive = party.some(c => c.id === synergyPartnerId && !c.isDowned);
                const companionMemories = Array.isArray(selectedCompanion.memories) ? selectedCompanion.memories : [];

                return (
                  <div className="flex flex-col gap-3">
                    {/* Identity & Role Box */}
                    <div className="bg-[#120803] p-4 border-2 border-[#452814] flex flex-col gap-2.5 text-xs">
                      <span className="text-amber-400 font-bold uppercase tracking-wider font-pixel flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                        <span>{language === 'th' ? 'ข้อมูลตัวตนหลัก (Core Identity):' : 'Core Identity & Calling:'}</span>
                      </span>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                        {narrativeRole && (
                          <div className="p-2 bg-[#1a0f07] border border-[#3b200e]">
                            <span className="text-amber-400 font-pixel font-bold block">{language === 'th' ? 'บทบาทในทีม:' : 'Narrative Role:'}</span>
                            <span className="text-stone-200">{narrativeRole}</span>
                          </div>
                        )}
                        {signatureTrait && (
                          <div className="p-2 bg-[#1a0f07] border border-[#3b200e]">
                            <span className="text-amber-400 font-pixel font-bold block">{language === 'th' ? 'ลักษณะเด่นประจำตัว:' : 'Signature Trait:'}</span>
                            <span className="text-stone-200">{signatureTrait}</span>
                          </div>
                        )}
                      </div>

                      {motivation && (
                        <div className="p-2 bg-[#1a0f07] border border-[#3b200e] text-[11px]">
                          <span className="text-amber-400 font-pixel font-bold block">{language === 'th' ? 'แรงผลักดันและเป้าหมาย:' : 'Core Motivation:'}</span>
                          <span className="text-stone-200 font-['Noto_Sans_Thai',sans-serif]">{motivation}</span>
                        </div>
                      )}

                      {/* Synergy and Rivalry tags */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] pt-1">
                        {synergyCompanion && (
                          <div className={`p-2 border flex items-center justify-between gap-1.5 ${
                            isSynergyActive ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200' : 'bg-[#180e07] border-[#3b200e] text-stone-400'
                          }`}>
                            <div>
                              <span className="font-pixel font-bold block text-[10px] uppercase">
                                🔗 {language === 'th' ? 'คู่หูประสานพลัง (Synergy):' : 'Synergy Partner:'}
                              </span>
                              <span className="text-xs font-bold text-amber-200">{synergyCompanion.name}</span>
                            </div>
                            <span className="text-[10px] font-pixel px-1.5 py-0.5 border uppercase">
                              {isSynergyActive ? (language === 'th' ? 'พร้อมใช้งาน' : 'ACTIVE') : (language === 'th' ? 'ไม่อยู่ในปาร์ตี้' : 'IN RESERVE')}
                            </span>
                          </div>
                        )}

                        {rivalCompanion && (
                          <div className="p-2 bg-[#180e07] border border-orange-900/60 text-orange-200 flex items-center justify-between gap-1.5">
                            <div>
                              <span className="font-pixel font-bold block text-[10px] uppercase text-orange-400">
                                ⚡ {language === 'th' ? 'คู่ปรับทางอุดมการณ์ (Rival):' : 'Ideological Rival:'}
                              </span>
                              <span className="text-xs font-bold text-amber-200">{rivalCompanion.name}</span>
                            </div>
                            <span className="text-[10px] font-pixel text-stone-400">
                              {language === 'th' ? 'ความเห็นต่าง' : 'Tension'}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Companion Memory Log */}
                    <div className="bg-[#120803] p-4 border-2 border-[#452814] flex flex-col gap-2 text-xs">
                      <div className="flex items-center justify-between border-b border-[#3b200e] pb-1.5">
                        <span className="text-amber-400 font-bold uppercase tracking-wider font-pixel flex items-center gap-1.5">
                          <span>🧠</span>
                          <span>{language === 'th' ? 'บันทึกความทรงจำของสหาย (Memory Log):' : 'Companion Memory Log:'}</span>
                        </span>
                        <span className="text-[10px] text-stone-400 font-pixel">
                          {companionMemories.length} {language === 'th' ? 'เหตุการณ์' : 'events'}
                        </span>
                      </div>

                      {companionMemories.length === 0 ? (
                        <div className="py-3 text-center text-stone-500 italic text-[11px]">
                          {language === 'th' ? 'ยังไม่มีความทรงจำสำคัญร่วมกับคุณ ร่วมผจญภัยและตัดสินใจเรื่องราวเพื่อสร้างสายสัมพันธ์' : 'No major memories yet. Journey together and make choices to build unforgettable memories.'}
                        </div>
                      ) : (
                        <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
                          {companionMemories.slice(0, 5).map(mem => (
                            <div key={mem.id} className="p-2 bg-[#1a0f07] border border-[#3b200e] flex flex-col gap-0.5 text-[11px]">
                              <div className="flex items-center justify-between">
                                <span className="font-pixel font-bold text-amber-200">
                                  {language === 'th' ? mem.titleTh : mem.titleEn}
                                </span>
                                <span className={`font-pixel text-[10px] font-bold px-1.5 py-0.2 border ${
                                  mem.approvalDelta > 0
                                    ? 'bg-emerald-950 border-emerald-500 text-emerald-300'
                                    : mem.approvalDelta < 0
                                      ? 'bg-red-950 border-red-500 text-red-300'
                                      : 'bg-stone-900 border-stone-600 text-stone-300'
                                }`}>
                                  {mem.approvalDelta > 0 ? `+${mem.approvalDelta}` : mem.approvalDelta}
                                </span>
                              </div>
                              <p className="text-stone-300 font-['Noto_Sans_Thai',sans-serif] leading-tight">
                                {language === 'th' ? mem.descriptionTh : mem.descriptionEn}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Bottom Actions */}
            <div className="pt-2 border-t-2 border-[#452814] flex items-center justify-between gap-2 flex-wrap">
              {selectedCompanion?.isDowned && onReviveCompanion && (
                <button
                  type="button"
                  disabled={!hasReviveItem}
                  onClick={() => {
                    soundManager.playLevelUp();
                    onReviveCompanion(selectedCompanion.id);
                  }}
                  className={`px-3.5 py-2 text-xs font-bold font-pixel flex items-center gap-1.5 transition ${
                    hasReviveItem
                      ? 'pixel-btn-gold text-stone-950 cursor-pointer'
                      : 'bg-[#120803] border border-[#452814] text-stone-500 cursor-not-allowed'
                  }`}
                >
                  <LifeBuoy className="w-4 h-4 text-amber-300" />
                  <span>
                    {hasReviveItem
                      ? (language === 'th' ? 'ชุบชีวิตสหาย (ใช้ขนนกฟีนิกซ์/โอสถ)' : 'Revive with Phoenix Feather')
                      : (language === 'th' ? 'ต้องการไอเทมชุบชีวิตในหีบ' : 'Requires Revive Item in Bag')}
                  </span>
                </button>
              )}

              {selectedCompanion && (
                <button
                  onClick={() => {
                    if (confirm(language === 'th' ? `ต้องการให้ ${selectedCompanion.name} ออกจากปาร์ตี้หรือไม่?` : `Dismiss ${selectedCompanion.name} from active party?`)) {
                      onDismissCompanion(selectedCompanion.id);
                    }
                  }}
                  className="px-4 py-2 bg-gradient-to-b from-[#581515] to-[#2c0707] hover:from-[#731919] hover:to-[#3b0909] border-2 border-[#7f1d1d] text-red-200 text-xs font-pixel font-bold transition ml-auto cursor-pointer"
                >
                  {language === 'th' ? 'ออกจากปาร์ตี้ (Dismiss Member)' : 'Dismiss Companion'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
