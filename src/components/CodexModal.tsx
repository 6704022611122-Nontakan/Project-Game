import React, { useState } from 'react';
import { Language, WorldState } from '../types/game';
import { CODEX_ENTRIES } from '../data/codex';
import { FACTIONS } from '../data/factions';
import { soundManager } from '../audio/audioManager';
import { BookOpen, X, Users, Skull, MapPin, Sparkles, Lock, Flag, Globe, Shield, HeartPulse, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { handleModalWheel } from '../utils/scrollHelper';

interface CodexModalProps {
  unlockedIds: string[];
  language: Language;
  worldState?: WorldState;
  reputation?: Record<string, number>;
  onClose: () => void;
}

export const CodexModal: React.FC<CodexModalProps> = ({
  unlockedIds,
  language,
  worldState,
  reputation = {},
  onClose
}) => {
  const [activeCategory, setActiveCategory] = useState<'all' | 'characters' | 'enemies' | 'locations' | 'factions' | 'lore' | 'world_state'>('all');
  const [selectedEntryId, setSelectedEntryId] = useState<string>('codex_aria');

  const allEntries = Object.values(CODEX_ENTRIES);
  const filteredEntries = activeCategory === 'all' 
    ? allEntries 
    : activeCategory === 'world_state'
    ? []
    : allEntries.filter(e => e.category === activeCategory);

  const selectedEntry = CODEX_ENTRIES[selectedEntryId] || filteredEntries[0] || allEntries[0];
  const isSelectedUnlocked = selectedEntry ? (unlockedIds.includes(selectedEntry.id) || selectedEntry.unlocked) : false;

  return (
    <div 
      onWheel={handleModalWheel}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/90 backdrop-blur-md animate-fade-in overflow-y-auto select-none"
    >
      <div className="w-full max-w-5xl pixel-box-wood border-4 border-[#120803] shadow-2xl flex flex-col max-h-[92vh] overflow-hidden relative my-auto text-stone-200">
        {/* Pixel Iron Corner Rivets */}
        <div className="pixel-rivet absolute top-2 left-2 z-20" />
        <div className="pixel-rivet absolute top-2 right-2 z-20" />
        <div className="pixel-rivet absolute bottom-2 left-2 z-20" />
        <div className="pixel-rivet absolute bottom-2 right-2 z-20" />

        {/* Header - Carved Medieval Wood & Iron */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 sm:py-4 border-b-2 border-[#452814] bg-[#1a0f07] relative z-10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#120803] border-2 border-amber-600/80 flex items-center justify-center text-amber-400 shadow">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-amber-200 font-pixel tracking-wider">
                {language === 'th' ? 'สารานุกรมแห่งเอเธอร์เรีย (Codex)' : 'The Codex of Aetheria'}
              </h2>
              <span className="text-[10px] sm:text-[11px] text-stone-400 font-pixel">
                {language === 'th' ? 'บันทึกการเดินทาง ตำนาน และสิ่งมีชีวิต' : 'Adventurer\'s Compendium of Lore & Discoveries'}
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

        {/* Category Tabs */}
        <div className="flex items-center gap-2 px-4 sm:px-6 py-2.5 bg-[#140b06] border-b-2 border-[#452814] overflow-x-auto text-xs shrink-0 touch-scroll">
          {[
            { id: 'all', labelEn: 'All Records', labelTh: 'ทั้งหมด', icon: <Sparkles className="w-3.5 h-3.5" /> },
            { id: 'world_state', labelEn: 'World State & Realm', labelTh: 'สถานะโลกและผลลัพธ์', icon: <Globe className="w-3.5 h-3.5 text-cyan-400" /> },
            { id: 'characters', labelEn: 'Companions & Heroes', labelTh: 'สหายและตัวละคร', icon: <Users className="w-3.5 h-3.5" /> },
            { id: 'enemies', labelEn: 'Beasts & Horrors', labelTh: 'อสูรและมอนสเตอร์', icon: <Skull className="w-3.5 h-3.5" /> },
            { id: 'locations', labelEn: 'Realms & Ruins', labelTh: 'สถานที่และซากโบราณ', icon: <MapPin className="w-3.5 h-3.5" /> },
            { id: 'factions', labelEn: 'Factions & Orders', labelTh: 'ภาคีและกลุ่มอำนาจ', icon: <Flag className="w-3.5 h-3.5" /> },
            { id: 'lore', labelEn: 'Ancient Lore', labelTh: 'ตำนานโบราณ', icon: <BookOpen className="w-3.5 h-3.5" /> }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => { soundManager.playClick(); setActiveCategory(tab.id as any); }}
              className={`px-3 py-1.5 border-2 flex items-center gap-1.5 font-bold transition font-pixel text-[11px] whitespace-nowrap cursor-pointer ${
                activeCategory === tab.id
                  ? 'bg-[#45200b] border-amber-400 text-amber-200 shadow'
                  : 'bg-[#120803] border-[#3b200e] text-stone-400 hover:text-white hover:border-[#5c371d]'
              }`}
            >
              {tab.icon}
              <span>{language === 'th' ? tab.labelTh : tab.labelEn}</span>
            </button>
          ))}
        </div>

        {/* Main Content: Left List + Right Parchment Reading Panel OR World State View */}
        {activeCategory === 'world_state' ? (
          <div className="flex-1 min-h-0 p-4 sm:p-7 bg-[#130d09] overflow-y-auto flex flex-col gap-6 text-slate-200 touch-scroll overscroll-contain">
            {/* World Vitals Header */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-950/70 p-4 rounded-2xl border border-amber-800/40 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider text-slate-400 font-bold font-mono">
                    {language === 'th' ? 'สถานะหมู่บ้านเอลเดอร์มัวร์' : 'Eldermoor Village Status'}
                  </span>
                  <span className="text-lg">🏡</span>
                </div>
                <div className="text-lg font-bold text-amber-300 font-['Cinzel',serif] capitalize">
                  {worldState?.villageStatus || 'threatened'}
                </div>
                <div className="text-xs text-slate-400">
                  {worldState?.villageStatus === 'saved'
                    ? (language === 'th' ? 'ชาวบ้านปลอดภัย ร้านค้าเปิดทำการเต็มที่ และยกย่องปาร์ตี้ของคุณ' : 'Villagers are safe, trade routes secured, and shops celebrate the heroes.')
                    : (language === 'th' ? 'ตกอยู่ในอันตรายจากหมอกสีครามและอสูรกลายพันธุ์' : 'Under impending peril from Aetherwood blights and missing scouts.')}
                </div>
              </div>

              <div className="bg-slate-950/70 p-4 rounded-2xl border border-purple-900/50 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider text-purple-300 font-bold font-mono">
                    {language === 'th' ? 'ระดับมลทินเอเธอร์ (Corruption)' : 'Aether Corruption'}
                  </span>
                  <AlertTriangle className="w-4 h-4 text-purple-400" />
                </div>
                <div className="text-lg font-bold text-purple-300 font-mono">
                  {worldState?.corruptionLevel ?? 35} / 100
                </div>
                <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-purple-950">
                  <div 
                    className="bg-gradient-to-r from-purple-500 to-red-500 h-full transition-all"
                    style={{ width: `${worldState?.corruptionLevel ?? 35}%` }}
                  />
                </div>
              </div>

              <div className="bg-slate-950/70 p-4 rounded-2xl border border-cyan-900/50 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider text-cyan-300 font-bold font-mono">
                    {language === 'th' ? 'ความสั่นพ้องเอเธอร์บริสุทธิ์' : 'Pure Aether Resonance'}
                  </span>
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                </div>
                <div className="text-lg font-bold text-cyan-300 font-mono">
                  {worldState?.aetherResonance ?? 45} / 100
                </div>
                <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-cyan-950">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-cyan-400 h-full transition-all"
                    style={{ width: `${worldState?.aetherResonance ?? 45}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Faction Standing & Real-World Perks */}
            <div className="bg-slate-950/60 p-5 rounded-2xl border border-amber-900/30 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-bold text-amber-200 font-['Cinzel',serif] uppercase tracking-wider">
                  {language === 'th' ? 'ความสัมพันธ์และอิทธิพลของฝ่ายต่างๆ (Faction Diplomacy)' : 'Faction Standing & Gameplay Consequences'}
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {Object.entries(FACTIONS).map(([key, f]) => {
                  const repValue = reputation[f.reputationKey] ?? 0;
                  const isHostile = repValue < -10;
                  const isAllied = repValue >= 20;

                  return (
                    <div key={key} className={`p-3.5 rounded-xl border flex flex-col gap-2 ${
                      isAllied ? 'bg-emerald-950/30 border-emerald-700/50' :
                      isHostile ? 'bg-red-950/30 border-red-700/50' :
                      'bg-slate-900/50 border-slate-800'
                    }`}>
                      <div className="flex items-center justify-between">
                        <span className="text-xl">{f.icon}</span>
                        <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-full border ${
                          repValue > 0 ? 'bg-emerald-950 text-emerald-300 border-emerald-600' :
                          repValue < 0 ? 'bg-red-950 text-red-300 border-red-600' :
                          'bg-slate-900 text-slate-400 border-slate-700'
                        }`}>
                          {repValue > 0 ? `+${repValue}` : repValue}
                        </span>
                      </div>
                      <div className="font-bold text-xs text-slate-100 font-['Cinzel',serif]">
                        {language === 'th' ? f.nameTh : f.nameEn}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {isAllied ? (
                          <span className="text-emerald-300">
                            {language === 'th' ? 'พันธมิตรระดับสูง: ปลดล็อกของพิเศษและส่วนลด' : 'Allied: Elite equipment & training unlocked'}
                          </span>
                        ) : isHostile ? (
                          <span className="text-red-400">
                            {language === 'th' ? 'ศัตรูคู่อาฆาต: เสี่ยงถูกซุ่มโจมตีและเพิ่มราคาสินค้า' : 'Hostile: Ambush risks & price penalties'}
                          </span>
                        ) : (
                          <span>{language === 'th' ? 'สถานะเป็นกลาง' : 'Neutral standing'}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Persistent Legacy Decisions & Consequences */}
            {worldState?.playerDecisions && worldState.playerDecisions.length > 0 && (
              <div className="bg-slate-950/60 p-5 rounded-2xl border border-amber-900/30 flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-sm font-bold text-amber-200 font-['Cinzel',serif] uppercase tracking-wider">
                    {language === 'th' ? 'รอยจารึกการตัดสินใจของปาร์ตี้ (Legacy Chronicle)' : 'Historical Choices & Realized Consequences'}
                  </h3>
                </div>
                <div className="flex flex-col gap-2.5">
                  {worldState.playerDecisions.map(dec => (
                    <div key={dec.id} className="p-3 bg-slate-900/80 rounded-xl border border-slate-800 flex flex-col gap-1 text-xs">
                      <div className="flex items-center justify-between text-amber-300 font-bold font-['Cinzel',serif]">
                        <span>{language === 'th' ? dec.titleTh : dec.titleEn}</span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {new Date(dec.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="text-slate-300">
                        <span className="text-indigo-300 font-semibold">{language === 'th' ? 'ทางเลือก: ' : 'Chosen: '}</span>
                        {language === 'th' ? dec.choiceTh : dec.choiceEn}
                      </div>
                      <div className="text-emerald-300/90 italic text-[11px]">
                        ✦ {language === 'th' ? dec.consequenceTh : dec.consequenceEn}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
        <div className="flex-1 min-h-0 flex flex-col md:grid md:grid-cols-3 overflow-y-auto md:overflow-hidden touch-scroll overscroll-contain">
          {/* Left: Entry Cards List */}
          <div className="p-4 bg-black/40 border-r border-amber-900/30 overflow-visible md:overflow-y-auto flex flex-col gap-2 md:max-h-full shrink-0 md:shrink md:min-h-0 touch-scroll">
            {filteredEntries.map(entry => {
              const isUnlocked = unlockedIds.includes(entry.id) || entry.unlocked;
              const isSelected = selectedEntry?.id === entry.id;

              return (
                <button
                  key={entry.id}
                  disabled={!isUnlocked}
                  onClick={() => { soundManager.playClick(); setSelectedEntryId(entry.id); }}
                  className={`p-3 rounded-xl border text-left transition flex items-center gap-3 ${
                    isSelected
                      ? 'bg-gradient-to-r from-amber-950 to-slate-900 border-amber-400 ring-2 ring-amber-400/30 text-amber-100 shadow-md'
                      : isUnlocked
                      ? 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
                      : 'bg-slate-950/40 border-slate-900 text-slate-600 cursor-not-allowed opacity-50'
                  }`}
                >
                  <div className="w-10 h-10 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center text-xl shrink-0">
                    {isUnlocked ? entry.icon : <Lock className="w-4 h-4 text-slate-600" />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-xs truncate">
                      {isUnlocked 
                        ? (language === 'th' ? entry.titleTh : entry.titleEn) 
                        : (language === 'th' ? '??? บันทึกที่ยังถูกปิดผนึก' : '??? Locked Discovery')}
                    </div>
                    <div className="text-[10px] text-slate-500 capitalize">
                      {entry.category}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Parchment Style Reading View */}
          <div className="md:col-span-2 p-6 sm:p-8 bg-[#150f0a] flex flex-col justify-between overflow-visible md:overflow-y-auto md:max-h-full shrink-0 md:shrink md:min-h-0 relative touch-scroll">
            {selectedEntry && isSelectedUnlocked ? (
              <div className="flex flex-col gap-4 text-left">
                {/* Entry Header */}
                <div className="flex items-center gap-4 border-b border-amber-900/40 pb-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-600 via-amber-800 to-slate-950 border-2 border-amber-500/60 flex items-center justify-center text-3xl shadow-[0_0_20px_rgba(245,158,11,0.2)]">
                    {selectedEntry.icon}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-amber-200 font-['Cinzel',serif]">
                      {language === 'th' ? selectedEntry.titleTh : selectedEntry.titleEn}
                    </h3>
                    <div className="text-xs text-amber-400 font-medium mt-0.5">
                      {language === 'th' ? selectedEntry.subtitleTh : selectedEntry.subtitleEn}
                    </div>
                    <span className="inline-block mt-1 text-[10px] px-2 py-0.5 rounded-full bg-amber-950 border border-amber-700/60 text-amber-300 uppercase tracking-widest font-mono">
                      {selectedEntry.category}
                    </span>
                  </div>
                </div>

                {/* Entry Reading Body */}
                <div className="bg-[#1e150e]/80 p-5 rounded-2xl border border-amber-900/40 shadow-inner">
                  <p className="text-sm sm:text-base text-amber-100/90 leading-relaxed font-['Noto_Sans_Thai',sans-serif]">
                    {language === 'th' ? selectedEntry.descTh : selectedEntry.descEn}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-500 gap-3 py-16">
                <Lock className="w-12 h-12 text-amber-700/50 animate-pulse" />
                <span className="text-sm font-['Cinzel',serif] text-amber-300/60">
                  {language === 'th' ? 'ออกสำรวจดินแดนเพื่อปลดล็อกบันทึกนี้' : 'Explore Aetheria to reveal this chronicle.'}
                </span>
              </div>
            )}

            {/* Ancient Seal Watermark */}
            <div className="pt-6 border-t border-amber-900/20 flex items-center justify-between text-[11px] text-amber-500/40 font-mono">
              <span>CHRONICLES OF AETHERIA • COMPENDIUM</span>
              <span>✦ LORE VERIFIED ✦</span>
            </div>
          </div>
        </div>
        )}
      </div>
    </div>
  );
};
