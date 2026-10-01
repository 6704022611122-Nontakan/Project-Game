import React, { useState } from 'react';
import { Language } from '../types/game';
import { translations } from '../localization/translations';
import { soundManager } from '../audio/audioManager';
import { X, Settings, Volume2, VolumeX, Globe, RotateCcw } from 'lucide-react';

interface SettingsModalProps {
  language: Language;
  onSetLanguage: (lang: Language) => void;
  onClose: () => void;
  onResetGame: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  language,
  onSetLanguage,
  onClose,
  onResetGame
}) => {
  const t = translations[language];
  const [masterVol, setMasterVol] = useState(80);
  const [musicVol, setMusicVol] = useState(50);
  const [sfxVol, setSfxVol] = useState(70);
  const [muted, setMuted] = useState(false);

  const handleMasterChange = (val: number) => {
    setMasterVol(val);
    soundManager.setVolumes(val / 100, musicVol / 100, sfxVol / 100, muted);
  };

  const handleMusicChange = (val: number) => {
    setMusicVol(val);
    soundManager.setVolumes(masterVol / 100, val / 100, sfxVol / 100, muted);
  };

  const handleSfxChange = (val: number) => {
    setSfxVol(val);
    soundManager.setVolumes(masterVol / 100, musicVol / 100, val / 100, muted);
    soundManager.playClick();
  };

  const handleMuteToggle = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    soundManager.setVolumes(masterVol / 100, musicVol / 100, sfxVol / 100, nextMuted);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-slate-950 rounded-2xl border border-amber-700/50 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-900/80">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-amber-400" />
            <h2 className="text-base sm:text-lg font-bold text-amber-200 font-['Cinzel',serif]">
              {t.settings}
            </h2>
          </div>
          <button
            onClick={() => { soundManager.playClick(); onClose(); }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Settings Form */}
        <div className="p-5 sm:p-6 flex flex-col gap-5">
          {/* Language Selector */}
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-amber-400" />
              <span>{t.language}</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => { soundManager.playClick(); onSetLanguage('th'); }}
                className={`py-2.5 rounded-xl border text-sm font-semibold transition ${
                  language === 'th'
                    ? 'bg-amber-950 border-amber-500 text-amber-200 shadow-md'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                🇹🇭 ภาษาไทย
              </button>
              <button
                onClick={() => { soundManager.playClick(); onSetLanguage('en'); }}
                className={`py-2.5 rounded-xl border text-sm font-semibold transition ${
                  language === 'en'
                    ? 'bg-amber-950 border-amber-500 text-amber-200 shadow-md'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                🇬🇧 English
              </button>
            </div>
          </div>

          {/* Audio Sliders */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider">
              <span>{language === 'th' ? 'ระดับเสียง (Audio Settings)' : 'Audio Controls'}</span>
              <button
                onClick={handleMuteToggle}
                className="text-xs flex items-center gap-1 text-amber-400 hover:text-amber-300"
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span>{muted ? (language === 'th' ? 'เปิดเสียง' : 'Unmute') : (language === 'th' ? 'ปิดเสียง' : 'Mute')}</span>
              </button>
            </div>

            {/* Master Volume */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs text-slate-300">
                <span>{t.masterVolume}</span>
                <span className="font-mono">{masterVol}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={masterVol}
                onChange={(e) => handleMasterChange(Number(e.target.value))}
                className="w-full accent-amber-500 bg-slate-800 rounded-lg cursor-pointer h-2"
              />
            </div>

            {/* Music Volume */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs text-slate-300">
                <span>{t.musicVolume}</span>
                <span className="font-mono">{musicVol}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={musicVol}
                onChange={(e) => handleMusicChange(Number(e.target.value))}
                className="w-full accent-indigo-500 bg-slate-800 rounded-lg cursor-pointer h-2"
              />
            </div>

            {/* SFX Volume */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs text-slate-300">
                <span>{t.sfxVolume}</span>
                <span className="font-mono">{sfxVol}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={sfxVol}
                onChange={(e) => handleSfxChange(Number(e.target.value))}
                className="w-full accent-amber-500 bg-slate-800 rounded-lg cursor-pointer h-2"
              />
            </div>
          </div>

          {/* Reset Game Section */}
          <div className="pt-3 border-t border-slate-800">
            <button
              onClick={() => {
                if (confirm(language === 'th' ? 'ต้องการเริ่มเล่นใหม่ตั้งแต่ต้นหรือไม่?' : 'Restart adventure from the beginning?')) {
                  onResetGame();
                }
              }}
              className="w-full py-2.5 rounded-xl bg-red-950/60 hover:bg-red-900 border border-red-800 text-red-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{language === 'th' ? 'เริ่มเล่นใหม่ทั้งหมด (Reset Adventure)' : 'Restart Adventure'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
