import React, { useState } from 'react';
import { Language } from '../types/game';
import { CODEX_ENTRIES } from '../data/codex';
import { soundManager } from '../audio/audioManager';
import { BookOpen, X, Users, Skull, MapPin, Sparkles, Lock } from 'lucide-react';

interface CodexModalProps {
  unlockedIds: string[];
  language: Language;
  onClose: () => void;
}

export const CodexModal: React.FC<CodexModalProps> = ({
  unlockedIds,
  language,
  onClose
}) => {
  const [activeCategory, setActiveCategory] = useState<'all' | 'characters' | 'enemies' | 'locations' | 'lore'>('all');
  const [selectedEntryId, setSelectedEntryId] = useState<string>('codex_aria');

  const allEntries = Object.values(CODEX_ENTRIES);
  const filteredEntries = activeCategory === 'all' 
    ? allEntries 
    : allEntries.filter(e => e.category === activeCategory);

  const selectedEntry = CODEX_ENTRIES[selectedEntryId] || filteredEntries[0] || allEntries[0];
  const isSelectedUnlocked = selectedEntry ? (unlockedIds.includes(selectedEntry.id) || selectedEntry.unlocked) : false;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md animate-fade-in select-none">
      <div className="w-full max-w-5xl bg-gradient-to-b from-[#1c120c] via-[#100a06] to-[#080503] rounded-3xl border-2 border-amber-600/60 shadow-[0_0_80px_rgba(245,158,11,0.3)] flex flex-col max-h-[90vh] overflow-hidden relative">
        {/* Header - Carved Medieval Wood & Iron */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-amber-900/50 bg-black/50 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-950 border border-amber-600/50 flex items-center justify-center text-amber-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-amber-200 font-['Cinzel',serif] tracking-wider">
                {language === 'th' ? 'สารานุกรมแห่งเอเธอร์เรีย (Codex)' : 'The Codex of Aetheria'}
              </h2>
              <span className="text-[11px] text-amber-400/70 font-['Noto_Sans_Thai',sans-serif]">
                {language === 'th' ? 'บันทึกการเดินทาง ตำนาน และสิ่งมีชีวิต' : 'Adventurer\'s Compendium of Lore & Discoveries'}
              </span>
            </div>
          </div>

          <button
            onClick={() => { soundManager.playClick(); onClose(); }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-2 px-6 py-2.5 bg-slate-950/60 border-b border-amber-900/30 overflow-x-auto text-xs">
          {[
            { id: 'all', labelEn: 'All Records', labelTh: 'ทั้งหมด', icon: <Sparkles className="w-3.5 h-3.5" /> },
            { id: 'characters', labelEn: 'Companions & Heroes', labelTh: 'สหายและตัวละคร', icon: <Users className="w-3.5 h-3.5" /> },
            { id: 'enemies', labelEn: 'Beasts & Horrors', labelTh: 'อสูรและมอนสเตอร์', icon: <Skull className="w-3.5 h-3.5" /> },
            { id: 'locations', labelEn: 'Realms & Ruins', labelTh: 'สถานที่และซากโบราณ', icon: <MapPin className="w-3.5 h-3.5" /> },
            { id: 'lore', labelEn: 'Ancient Lore', labelTh: 'ตำนานโบราณ', icon: <BookOpen className="w-3.5 h-3.5" /> }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => { soundManager.playClick(); setActiveCategory(tab.id as any); }}
              className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 font-bold transition font-['Cinzel',serif] whitespace-nowrap ${
                activeCategory === tab.id
                  ? 'bg-amber-950 border-amber-500 text-amber-200 shadow-[0_0_10px_#f59e0b]'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
              }`}
            >
              {tab.icon}
              <span>{language === 'th' ? tab.labelTh : tab.labelEn}</span>
            </button>
          ))}
        </div>

        {/* Main Content: Left List + Right Parchment Reading Panel */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 overflow-hidden">
          {/* Left: Entry Cards List */}
          <div className="p-4 bg-black/40 border-r border-amber-900/30 overflow-y-auto flex flex-col gap-2">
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
          <div className="md:col-span-2 p-6 sm:p-8 bg-[#150f0a] flex flex-col justify-between overflow-y-auto relative">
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
      </div>
    </div>
  );
};
