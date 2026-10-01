import React, { useState } from 'react';
import { PlayerStats, Companion, Language } from '../types/game';
import { translations } from '../localization/translations';
import { soundManager } from '../audio/audioManager';
import { Flame, X, MessageSquare, Moon, Sparkles, HeartHandshake } from 'lucide-react';

interface CampModalProps {
  player: PlayerStats;
  party: Companion[];
  language: Language;
  onClose: () => void;
  onLongRest: () => void;
  onCompanionChat: (companionId: string, replyType: 'supportive' | 'curious' | 'stern') => void;
}

export const CampModal: React.FC<CampModalProps> = ({
  player,
  party,
  language,
  onClose,
  onLongRest,
  onCompanionChat
}) => {
  const t = translations[language];
  const [selectedCompanionId, setSelectedCompanionId] = useState<string | null>(party[0]?.id || null);
  const [hasRested, setHasRested] = useState(false);

  const activeCompanion = party.find(c => c.id === selectedCompanionId) || party[0];

  const handleRest = () => {
    soundManager.playHeal();
    onLongRest();
    setHasRested(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md animate-fade-in select-none">
      <div className="w-full max-w-4xl bg-gradient-to-b from-[#1c120c] via-[#100a06] to-[#080503] rounded-3xl border-2 border-amber-600/50 shadow-[0_0_60px_rgba(245,158,11,0.25)] flex flex-col max-h-[90vh] overflow-hidden relative">
        {/* Ember particle glow overlay */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-amber-600/15 rounded-full blur-3xl pointer-events-none"></div>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-amber-900/40 bg-black/40 relative z-10">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-500 animate-pulse" />
            <h2 className="text-base sm:text-lg font-bold text-amber-200 font-['Cinzel',serif]">
              {t.campTitle}
            </h2>
          </div>
          <button
            onClick={() => { soundManager.playClick(); onClose(); }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Campfire Visual Stage & Banter */}
        <div className="p-6 flex flex-col gap-6 overflow-y-auto relative z-10 flex-1">
          {/* Campfire Centerpiece */}
          <div className="flex flex-col items-center justify-center py-4 text-center">
            <div className="relative mb-3">
              <div className="w-24 h-24 rounded-full bg-gradient-to-t from-amber-600 via-orange-500 to-yellow-300 flex items-center justify-center text-5xl shadow-[0_0_50px_#f59e0b] border-2 border-yellow-200 animate-pulse">
                🔥
              </div>
              <div className="absolute -inset-4 border border-amber-500/20 rounded-full animate-ping pointer-events-none"></div>
            </div>
            <h3 className="text-lg font-bold text-amber-100 font-['Cinzel',serif]">
              {language === 'th' ? 'กองไฟใต้แสงค่ำคืนแห่งเอเธอร์เรีย' : 'Night Hearthfire of Aetheria'}
            </h3>
            <p className="text-xs text-amber-200/70 max-w-md mt-1 font-['Noto_Sans_Thai',sans-serif]">
              {t.campDesc}
            </p>
          </div>

          {/* Long Rest Action */}
          <div className="bg-slate-950/80 p-4 rounded-2xl border border-amber-700/40 flex flex-wrap items-center justify-between gap-3 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-indigo-950 border border-indigo-600/50 flex items-center justify-center text-2xl">
                <Moon className="w-6 h-6 text-indigo-300" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-indigo-200 font-['Cinzel',serif]">
                  {t.restCampfire}
                </h4>
                <span className="text-xs text-slate-400 font-['Noto_Sans_Thai',sans-serif]">
                  {language === 'th' ? 'ฟื้นฟู HP/MP ของทุกคนในปาร์ตี้จนเต็ม 100%' : 'Recovers full vitality and mana for all party members.'}
                </span>
              </div>
            </div>

            <button
              disabled={hasRested}
              onClick={handleRest}
              className={`py-2.5 px-5 rounded-xl font-bold text-xs shadow-md transition flex items-center gap-1.5 ${
                hasRested
                  ? 'bg-slate-900 border border-slate-700 text-slate-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-slate-950 shadow-[0_0_15px_#f59e0b]'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>{hasRested ? (language === 'th' ? 'พักแรมเรียบร้อยแล้ว ✓' : 'Rested Successfully ✓') : (language === 'th' ? 'เริ่มพักแรมยาว' : 'Take Long Rest')}</span>
            </button>
          </div>

          {/* Companion Banter & Conversations */}
          {party.length > 0 && activeCompanion && (
            <div className="bg-slate-950/85 p-5 rounded-2xl border border-amber-800/40 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider font-['Cinzel',serif]">
                  <MessageSquare className="w-4 h-4 text-amber-500" />
                  <span>{t.talkToCompanions}</span>
                </div>

                {/* Companion Selector Tabs */}
                <div className="flex items-center gap-1.5">
                  {party.map(comp => (
                    <button
                      key={comp.id}
                      onClick={() => { soundManager.playClick(); setSelectedCompanionId(comp.id); }}
                      className={`px-3 py-1 rounded-lg border text-xs font-bold transition flex items-center gap-1.5 ${
                        activeCompanion.id === comp.id
                          ? 'bg-amber-950 border-amber-500 text-amber-200'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <span>{comp.portrait}</span>
                      <span className="hidden sm:inline">{comp.name.split(' ')[0]}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Companion Dialogue Box */}
              <div className="flex items-start gap-3.5 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                <div className="w-12 h-12 rounded-xl bg-slate-950 border border-amber-600/40 flex items-center justify-center text-2xl shrink-0">
                  {activeCompanion.portrait}
                </div>
                <div className="flex-1">
                  <div className="text-xs font-bold text-amber-300 font-['Cinzel',serif]">
                    {activeCompanion.name}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed mt-1 italic font-['Noto_Sans_Thai',sans-serif]">
                    {activeCompanion.id === 'aria' && (
                      language === 'th'
                        ? '"กองไฟคืนนี้ชวนให้นึกถึงค่ำคืนก่อนศึกใหญ่... ขอบคุณที่เปิดโอกาสให้ข้าต่อสู้เคียงข้างท่าน ข้าจะไม่ทำให้ปาร์ตี้ของเราต้องผิดหวัง"'
                        : '"The fire tonight reminds me of the eve of battle... Thank you for allowing me to hold the shield at your side. I will not fail our party."'
                    )}
                    {activeCompanion.id === 'kael' && (
                      language === 'th'
                        ? '"เปลวไฟนี้มีกระแสเอเธอร์สีครามเจือปนจางๆ ผลึกคริสตัลในป่าเอเธอร์วู้ดกำลังสื่อสารกับบางสิ่งลึกขึ้นไปทางเหนือ ข้ากำลังถอดรหัสบันทึกโบราณอยู่"'
                        : '"This hearthfire carries a faint cerulean harmonic. The crystal in Aetherwood resonates with something further north. I am currently deciphering the ancient grimoire."'
                    )}
                    {activeCompanion.id === 'mira' && (
                      language === 'th'
                        ? '"ฮ่า! ย่างเนื้อกระต่ายได้อร่อยดีนี่นา หัวหน้า! เดินทางกับท่านสนุกกว่าวิ่งหนียามในเมืองหลวงเยอะเลย คืนนี้ข้าจะช่วยเฝ้ายามรอบค่ายให้เอง!"'
                        : '"Ha! Roast rabbit turns out mighty fine, boss! Traveling with you is far better than dodging watchmen in the south. I\'ll take the midnight watch around camp!"'
                    )}
                    {activeCompanion.id === 'tomas' && (
                      language === 'th'
                        ? '"ถ้าท่านไม่มาช่วยข้าไว้จากซากเกวียน ป่านนี้ข้าคงกลายเป็นอาหารหมาป่าเงาไปแล้ว... ข้าสาบานว่าจะใช้คันธนูนี้ปกป้องท่านจนสุดลมหายใจ"'
                        : '"Had you not pried that broken wagon beam off me, I would be wolf feed by now... I pledge my bow to protect our banner to my dying breath."'
                    )}
                  </p>
                </div>
              </div>

              {/* Player Reply Choices to Companion */}
              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                <button
                  onClick={() => { soundManager.playClick(); onCompanionChat(activeCompanion.id, 'supportive'); }}
                  className="flex-1 py-2 px-3 rounded-xl bg-slate-900 hover:bg-amber-950/80 border border-slate-700 hover:border-amber-500 text-slate-200 text-xs text-left transition flex items-center gap-1.5"
                >
                  <HeartHandshake className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{language === 'th' ? '"เราคือสหายร่วมเป็นร่วมตาย ข้าไว้ใจเจ้า"' : '"We are comrades through blood and fire. I trust you."'}</span>
                </button>
                <button
                  onClick={() => { soundManager.playClick(); onCompanionChat(activeCompanion.id, 'curious'); }}
                  className="flex-1 py-2 px-3 rounded-xl bg-slate-900 hover:bg-indigo-950/80 border border-slate-700 hover:border-indigo-500 text-slate-200 text-xs text-left transition flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span>{language === 'th' ? '"เล่าเรื่องราวอดีตของเจ้าให้ข้าฟังเพิ่มเติมหน่อย"' : '"Tell me more of your past and what drives you."'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
