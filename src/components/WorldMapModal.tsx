import React, { useState } from 'react';
import { Language, GuildRank } from '../types/game';
import { WORLD_REGIONS, FACTIONS, WorldRegion } from '../data/factions';
import { translations } from '../localization/translations';
import { soundManager } from '../audio/audioManager';
import { Map, X, Compass, Shield, Award, Flag, MapPin, AlertCircle } from 'lucide-react';

interface WorldMapModalProps {
  unlockedLocations: string[];
  reputation: Record<string, number>;
  guildRank: GuildRank;
  language: Language;
  onClose: () => void;
  onTravelToRegion: (regionId: string) => void;
}

export const WorldMapModal: React.FC<WorldMapModalProps> = ({
  unlockedLocations,
  reputation,
  guildRank,
  language,
  onClose,
  onTravelToRegion
}) => {
  const t = translations[language];
  const [selectedRegionId, setSelectedRegionId] = useState<string>('eldermoor');
  const [activeTab, setActiveTab] = useState<'map' | 'factions'>('map');

  const selectedRegion = WORLD_REGIONS[selectedRegionId] || WORLD_REGIONS.eldermoor;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-sm animate-fade-in select-none">
      <div className="w-full max-w-5xl bg-slate-950 rounded-2xl border-2 border-amber-600/50 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-900/80">
          <div className="flex items-center gap-3">
            <Map className="w-5 h-5 text-amber-400" />
            <h2 className="text-base sm:text-lg font-bold text-amber-200 font-['Cinzel',serif]">
              {t.worldMapTitle}
            </h2>

            {/* Sub-tabs: Map vs Factions */}
            <div className="flex items-center gap-1 ml-4 bg-slate-950 p-1 rounded-lg border border-slate-800">
              <button
                onClick={() => setActiveTab('map')}
                className={`px-3 py-1 rounded-md text-xs font-bold transition ${
                  activeTab === 'map' ? 'bg-amber-700 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                🗺️ {language === 'th' ? 'แผนที่' : 'Map'}
              </button>
              <button
                onClick={() => setActiveTab('factions')}
                className={`px-3 py-1 rounded-md text-xs font-bold transition ${
                  activeTab === 'factions' ? 'bg-amber-700 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                🚩 {t.factions}
              </button>
            </div>
          </div>

          <button
            onClick={() => { soundManager.playClick(); onClose(); }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 p-5 overflow-y-auto">
          {activeTab === 'map' ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 h-full">
              {/* Interactive Visual Map Layout */}
              <div className="md:col-span-2 relative min-h-[340px] bg-gradient-to-br from-[#0c1424] via-[#101b2f] to-[#070d18] rounded-2xl border border-amber-900/40 p-5 overflow-hidden flex items-center justify-center shadow-inner">
                {/* Vintage map grid lines */}
                <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-40"></div>

                {/* Parchment compass rose */}
                <div className="absolute top-4 right-4 opacity-25">
                  <Compass className="w-20 h-20 text-amber-500 animate-spin-slow" />
                </div>

                {/* Region Nodes */}
                {Object.values(WORLD_REGIONS).map(region => {
                  const isUnlocked = unlockedLocations.includes(region.id) || region.unlockedByDefault;
                  const isSelected = selectedRegion.id === region.id;

                  return (
                    <button
                      key={region.id}
                      onClick={() => { soundManager.playClick(); setSelectedRegionId(region.id); }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 p-3 rounded-2xl border-2 transition-all duration-300 flex flex-col items-center gap-1 group shadow-2xl ${
                        isSelected
                          ? 'ring-4 ring-amber-400/50 scale-110 z-20'
                          : 'hover:scale-105 z-10'
                      } ${
                        isUnlocked
                          ? 'bg-slate-950/90 text-slate-100'
                          : 'bg-slate-900/60 border-slate-800 text-slate-500 opacity-60'
                      }`}
                      style={{
                        left: `${region.coordinates.x}%`,
                        top: `${region.coordinates.y}%`,
                        borderColor: isSelected ? '#f59e0b' : region.color
                      }}
                    >
                      <span className="text-2xl">{region.icon}</span>
                      <span className="text-[11px] font-bold font-['Cinzel',serif] whitespace-nowrap px-2 py-0.5 rounded bg-black/70">
                        {language === 'th' ? region.nameTh : region.nameEn}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Selected Region Detailed Inspector */}
              <div className="p-5 bg-slate-900/60 rounded-2xl border border-slate-800 flex flex-col justify-between">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-14 h-14 rounded-2xl border-2 flex items-center justify-center text-3xl shadow-lg shrink-0"
                      style={{ borderColor: selectedRegion.color, backgroundColor: `${selectedRegion.color}22` }}
                    >
                      {selectedRegion.icon}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-100 font-['Cinzel',serif]">
                        {language === 'th' ? selectedRegion.nameTh : selectedRegion.nameEn}
                      </h3>
                      <div className="flex items-center gap-1 text-xs text-amber-400 mt-0.5">
                        <span>{t.dangerLevel}:</span>
                        <span className="font-mono font-bold">
                          {'★'.repeat(selectedRegion.dangerLevel)}
                          {'☆'.repeat(5 - selectedRegion.dangerLevel)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed font-['Noto_Sans_Thai',sans-serif]">
                    {language === 'th' ? selectedRegion.descTh : selectedRegion.descEn}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-800">
                  <button
                    onClick={() => {
                      soundManager.playClick();
                      onTravelToRegion(selectedRegion.id);
                      onClose();
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-bold text-xs shadow-md transition flex items-center justify-center gap-1.5 font-['Cinzel',serif] uppercase"
                  >
                    <MapPin className="w-4 h-4" />
                    <span>{t.fastTravel}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Factions & Guild Standings */
            <div className="flex flex-col gap-5">
              {/* Guild Rank Banner */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950 via-slate-900 to-slate-950 border border-indigo-700/50 flex items-center justify-between shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-amber-600/20 border border-amber-500/50 flex items-center justify-center text-2xl">
                    <Award className="w-6 h-6 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-amber-200 font-['Cinzel',serif]">
                      {t.guildRank}: <span className="uppercase text-amber-400">{guildRank}</span>
                    </h3>
                    <p className="text-xs text-slate-400 font-['Noto_Sans_Thai',sans-serif]">
                      {language === 'th' ? 'ทำภารกิจและสำรวจดินแดนเพื่อเลื่อนขั้นในกิลด์นักผจญภัย' : 'Complete bounties and contracts to ascend through guild ranks.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Factions Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {Object.values(FACTIONS).map(faction => {
                  const score = reputation[faction.reputationKey] || 0;
                  return (
                    <div key={faction.id} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col gap-2.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{faction.icon}</span>
                          <div>
                            <h4 className="text-xs sm:text-sm font-bold text-slate-100 font-['Cinzel',serif]">
                              {language === 'th' ? faction.nameTh : faction.nameEn}
                            </h4>
                            <span className="text-[10px] text-slate-400">
                              {language === 'th' ? `ผู้นำ: ${faction.leaderTh}` : `Leader: ${faction.leaderEn}`}
                            </span>
                          </div>
                        </div>

                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                          score >= 40 ? 'bg-emerald-950 text-emerald-300 border-emerald-500' :
                          score >= 0 ? 'bg-slate-950 text-slate-300 border-slate-700' :
                          'bg-red-950 text-red-300 border-red-500'
                        }`}>
                          {score >= 0 ? `+${score}` : score}
                        </span>
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed font-['Noto_Sans_Thai',sans-serif]">
                        {language === 'th' ? faction.descTh : faction.descEn}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
