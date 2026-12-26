import { IN_APP } from '../appMode';
import React, { useState } from 'react';
import { Language } from '../types/game';
import { translations } from '../localization/translations';
import { soundManager } from '../audio/audioManager';
import { SaveSystem } from '../engine/saveSystem';
import { X, Volume2, VolumeX, Monitor, Keyboard, Database, LogOut, Check, AlertTriangle, Trash2 } from 'lucide-react';

interface SettingsModalProps {
  language: Language;
  onSetLanguage: (lang: Language) => void;
  onClose: () => void;
  onResetGame: () => void;
  onReturnToMainMenu?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  language,
  onSetLanguage,
  onClose,
  onResetGame,
  onReturnToMainMenu
}) => {
  const isTh = language === 'th';
  const t = translations[language];

  const [activeTab, setActiveTab] = useState<'audio' | 'graphics' | 'controls' | 'save' | 'exit'>('audio');
  const [masterVol, setMasterVol] = useState(80);
  const [musicVol, setMusicVol] = useState(50);
  const [sfxVol, setSfxVol] = useState(70);
  const [muted, setMuted] = useState(false);
  const [scanlines, setScanlines] = useState(true);

  // Safe 2-step save deletion state
  const [deleteConfirmStep, setDeleteConfirmStep] = useState<0 | 1 | 2>(0);
  const [exitNotice, setExitNotice] = useState<string | null>(null);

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

  const handleExitGame = () => {
    soundManager.playClick();
    try {
      window.close();
      // If still open after 300ms, browser blocked it
      setTimeout(() => {
        setExitNotice(
          isTh
            ? 'เบราว์เซอร์ของคุณไม่อนุญาตให้ระบบปิดหน้าต่างนี้โดยอัตโนมัติ กรุณาปิดแท็บหรือหน้าต่างเบราว์เซอร์นี้ด้วยตนเอง'
            : 'Your browser does not allow the game to close this window automatically. Please close this tab/window manually.'
        );
      }, 300);
    } catch {
      setExitNotice(
        isTh
          ? 'เบราว์เซอร์ของคุณไม่อนุญาตให้ระบบปิดหน้าต่างนี้โดยอัตโนมัติ กรุณาปิดแท็บหรือหน้าต่างเบราว์เซอร์นี้ด้วยตนเอง'
          : 'Your browser does not allow the game to close this window automatically. Please close this tab/window manually.'
      );
    }
  };

  const handleDeleteSaveConfirmed = () => {
    soundManager.playCriticalFailure();
    SaveSystem.deleteSave();
    setDeleteConfirmStep(0);
    onResetGame();
  };

  const hasSave = SaveSystem.hasSaveGame();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/85 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-xl pixel-box-wood p-4 sm:p-7 relative flex flex-col gap-3 sm:gap-4 border-4 border-[#120803] shadow-2xl overflow-hidden max-h-[92vh]">
        {/* Metal Rivets */}
        <div className="pixel-rivet absolute top-2 left-2" />
        <div className="pixel-rivet absolute top-2 right-2" />
        <div className="pixel-rivet absolute bottom-2 left-2" />
        <div className="pixel-rivet absolute bottom-2 right-2" />

        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#452814] pb-3 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-2xl">⚙️</span>
            <div>
              <span className="font-pixel text-[10px] text-amber-400 font-bold uppercase tracking-widest block">
                ✦ CHRONICLES OF AETHERIA ✦
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-amber-100 font-['Cinzel',serif] tracking-wider">
                {isTh ? 'ตั้งค่าระบบเกม (SETTINGS)' : 'GAME SETTINGS'}
              </h2>
            </div>
          </div>
          <button
            onClick={() => { soundManager.playClick(); onClose(); }}
            className="p-1.5 bg-stone-900 border border-stone-700 text-stone-300 hover:text-white hover:border-red-400 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 5 Distinct Settings Tabs */}
        <div className="grid grid-cols-5 gap-1.5 border-b border-[#3b200e] pb-2 text-[10px] font-pixel font-bold shrink-0 touch-scroll">
          <button
            onClick={() => { soundManager.playClick(); setActiveTab('audio'); }}
            className={`py-2 px-1 text-center border transition ${
              activeTab === 'audio'
                ? 'bg-amber-700 text-amber-100 border-amber-300 shadow'
                : 'bg-[#180e07] text-stone-400 border-[#452814] hover:text-stone-200'
            }`}
          >
            🔊 AUDIO
          </button>
          <button
            onClick={() => { soundManager.playClick(); setActiveTab('graphics'); }}
            className={`py-2 px-1 text-center border transition ${
              activeTab === 'graphics'
                ? 'bg-amber-700 text-amber-100 border-amber-300 shadow'
                : 'bg-[#180e07] text-stone-400 border-[#452814] hover:text-stone-200'
            }`}
          >
            🖥️ GRAPHICS
          </button>
          <button
            onClick={() => { soundManager.playClick(); setActiveTab('controls'); }}
            className={`py-2 px-1 text-center border transition ${
              activeTab === 'controls'
                ? 'bg-amber-700 text-amber-100 border-amber-300 shadow'
                : 'bg-[#180e07] text-stone-400 border-[#452814] hover:text-stone-200'
            }`}
          >
            ⌨️ CONTROLS
          </button>
          <button
            onClick={() => { soundManager.playClick(); setActiveTab('save'); }}
            className={`py-2 px-1 text-center border transition ${
              activeTab === 'save'
                ? 'bg-amber-700 text-amber-100 border-amber-300 shadow'
                : 'bg-[#180e07] text-stone-400 border-[#452814] hover:text-stone-200'
            }`}
          >
            💾 SAVE
          </button>
          <button
            onClick={() => { soundManager.playClick(); setActiveTab('exit'); }}
            className={`py-2 px-1 text-center border transition ${
              activeTab === 'exit'
                ? 'bg-red-800 text-red-100 border-red-400 shadow'
                : 'bg-[#180e07] text-red-400 border-[#452814] hover:text-red-200'
            }`}
          >
            🚪 EXIT
          </button>
        </div>

        {/* Tab 1: AUDIO */}
        {activeTab === 'audio' && (
          <div className="flex-1 min-h-0 flex flex-col gap-4 py-2 overflow-y-auto touch-scroll overscroll-contain">
            <div className="flex items-center justify-between font-pixel text-xs text-amber-300">
              <span>{isTh ? 'ระบบเสียงรอบทิศทาง' : 'Sound Atmosphere'}</span>
              <button
                onClick={handleMuteToggle}
                className="px-2.5 py-1 bg-stone-900 border border-stone-700 text-amber-300 hover:border-amber-400 flex items-center gap-1.5"
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span>{muted ? (isTh ? 'เปิดเสียง' : 'Unmute') : (isTh ? 'ปิดเสียง' : 'Mute')}</span>
              </button>
            </div>

            <div className="flex flex-col gap-3 font-pixel text-xs">
              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-stone-300">
                  <span>{t.masterVolume}</span>
                  <span className="font-mono text-amber-400">{masterVol}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={masterVol}
                  onChange={(e) => handleMasterChange(Number(e.target.value))}
                  className="w-full accent-amber-500 bg-stone-900 rounded-lg cursor-pointer h-2"
                />
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-stone-300">
                  <span>{t.musicVolume}</span>
                  <span className="font-mono text-cyan-400">{musicVol}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={musicVol}
                  onChange={(e) => handleMusicChange(Number(e.target.value))}
                  className="w-full accent-cyan-500 bg-stone-900 rounded-lg cursor-pointer h-2"
                />
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-stone-300">
                  <span>{t.sfxVolume}</span>
                  <span className="font-mono text-emerald-400">{sfxVol}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={sfxVol}
                  onChange={(e) => handleSfxChange(Number(e.target.value))}
                  className="w-full accent-emerald-500 bg-stone-900 rounded-lg cursor-pointer h-2"
                />
              </div>
            </div>

            {/* Language Switch */}
            <div className="pt-3 border-t border-[#3b200e] flex items-center justify-between font-pixel text-xs">
              <span className="text-stone-300">{isTh ? 'ภาษาเกม:' : 'Game Language:'}</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => { soundManager.playClick(); onSetLanguage('th'); }}
                  className={`px-3 py-1 border ${language === 'th' ? 'bg-amber-600 text-stone-950 font-bold border-amber-300' : 'bg-stone-900 text-stone-400 border-stone-700'}`}
                >
                  🇹🇭 ไทย
                </button>
                <button
                  onClick={() => { soundManager.playClick(); onSetLanguage('en'); }}
                  className={`px-3 py-1 border ${language === 'en' ? 'bg-amber-600 text-stone-950 font-bold border-amber-300' : 'bg-stone-900 text-stone-400 border-stone-700'}`}
                >
                  🇬🇧 English
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: GRAPHICS */}
        {activeTab === 'graphics' && (
          <div className="flex-1 min-h-0 flex flex-col gap-4 py-2 font-pixel text-xs overflow-y-auto touch-scroll overscroll-contain">
            <div className="pixel-box-parchment p-3 text-[#2b180d] leading-relaxed">
              {isTh
                ? 'ปรับแต่งบรรยากาศภาพย้อนยุค 16-Bit / 32-Bit Medieval Pixel Art'
                : 'Customize the retro 16-bit / 32-bit medieval pixel aesthetic and visual effects.'}
            </div>

            <div className="flex items-center justify-between p-3 bg-[#180e07] border border-[#452814]">
              <div>
                <div className="font-bold text-amber-200">
                  {isTh ? 'เส้นสแกนหลอดภาพแก้ว (CRT Scanlines)' : 'CRT Pixel Scanline Filter'}
                </div>
                <div className="text-[10px] text-stone-400 font-['Noto_Sans_Thai',sans-serif]">
                  {isTh ? 'เพิ่มเส้นตารางจอโทรทัศน์โบราณให้อารมณ์เกมยุคทอง' : 'Overlay subtle retro scanline texture'}
                </div>
              </div>
              <button
                onClick={() => {
                  soundManager.playClick();
                  setScanlines(!scanlines);
                }}
                className={`px-3 py-1.5 border font-bold ${
                  scanlines
                    ? 'bg-emerald-900 border-emerald-500 text-emerald-200'
                    : 'bg-stone-900 border-stone-700 text-stone-500'
                }`}
              >
                {scanlines ? (isTh ? 'เปิดใช้งาน' : 'ENABLED') : (isTh ? 'ปิดใช้งาน' : 'DISABLED')}
              </button>
            </div>

            <div className="flex items-center justify-between p-3 bg-[#180e07] border border-[#452814]">
              <div>
                <div className="font-bold text-amber-200">
                  {isTh ? 'ความคมชัดของพิกเซล (Crisp Pixel-Art Edges)' : 'Crisp Pixel Rendering'}
                </div>
                <div className="text-[10px] text-stone-400 font-['Noto_Sans_Thai',sans-serif]">
                  {isTh ? 'คงความคมชัดแบบพิกเซลแท้ ไม่เบลอขอบ' : 'Nearest-neighbor sampling with zero anti-aliased blur'}
                </div>
              </div>
              <span className="px-2.5 py-1 bg-emerald-950 border border-emerald-500 text-emerald-300 text-[10px]">
                ACTIVE
              </span>
            </div>
          </div>
        )}

        {/* Tab 3: CONTROLS */}
        {activeTab === 'controls' && (
          <div className="flex-1 min-h-0 flex flex-col gap-3 py-2 font-pixel text-xs overflow-y-auto touch-scroll overscroll-contain">
            <div className="text-amber-300 font-bold uppercase mb-1">
              ✦ {isTh ? 'ปุ่มควบคุมและคีย์ลัดบนคีย์บอร์ด' : 'Keyboard Shortcuts & Bindings'}:
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="p-2 bg-[#180e07] border border-[#452814] flex justify-between items-center">
                <span className="text-stone-400">{isTh ? 'เลือกตัวเลือกเนื้อเรื่อง:' : 'Select Choices:'}</span>
                <span className="px-2 py-0.5 bg-stone-900 border border-stone-700 text-amber-300 font-mono">1, 2, 3, 4</span>
              </div>
              <div className="p-2 bg-[#180e07] border border-[#452814] flex justify-between items-center">
                <span className="text-stone-400">{isTh ? 'ทอยลูกเต๋า D20:' : 'Roll D20 Die:'}</span>
                <span className="px-2 py-0.5 bg-stone-900 border border-stone-700 text-amber-300 font-mono">SPACEBAR</span>
              </div>
              <div className="p-2 bg-[#180e07] border border-[#452814] flex justify-between items-center">
                <span className="text-stone-400">{isTh ? 'กระเป๋าสัมภาระ:' : 'Inventory Bag:'}</span>
                <span className="px-2 py-0.5 bg-stone-900 border border-stone-700 text-amber-300 font-mono">I</span>
              </div>
              <div className="p-2 bg-[#180e07] border border-[#452814] flex justify-between items-center">
                <span className="text-stone-400">{isTh ? 'แผนที่โลก:' : 'World Map:'}</span>
                <span className="px-2 py-0.5 bg-stone-900 border border-stone-700 text-amber-300 font-mono">M</span>
              </div>
              <div className="p-2 bg-[#180e07] border border-[#452814] flex justify-between items-center">
                <span className="text-stone-400">{isTh ? 'ข้อมูลตัวละคร:' : 'Character Sheet:'}</span>
                <span className="px-2 py-0.5 bg-stone-900 border border-stone-700 text-amber-300 font-mono">C</span>
              </div>
              <div className="p-2 bg-[#180e07] border border-[#452814] flex justify-between items-center">
                <span className="text-stone-400">{isTh ? 'ปิดหน้าต่าง / ถอยกลับ:' : 'Close / Cancel:'}</span>
                <span className="px-2 py-0.5 bg-stone-900 border border-stone-700 text-amber-300 font-mono">ESC</span>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: SAVE MANAGEMENT */}
        {activeTab === 'save' && (
          <div className="flex-1 min-h-0 flex flex-col gap-4 py-2 font-pixel text-xs overflow-y-auto touch-scroll overscroll-contain">
            <div className="p-3 bg-[#180e07] border border-[#452814] flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-amber-300 font-bold">{isTh ? 'สถานะไฟล์เซฟปัจจุบัน:' : 'Current Save State:'}</span>
                <span className={hasSave ? 'text-emerald-400' : 'text-stone-500'}>
                  {hasSave ? (isTh ? '✓ พบข้อมูลการผจญภัย' : '✓ Active Adventure Found') : (isTh ? 'ไม่มีไฟล์เซฟ' : 'No Save Data')}
                </span>
              </div>
              <div className="text-[10px] text-stone-400 font-['Noto_Sans_Thai',sans-serif]">
                {isTh
                  ? 'ระบบบันทึกข้อมูลการตัดสินใจ, ความสัมพันธ์เพื่อนร่วมทาง, ค่าชื่อเสียงกิลด์ และคลังไอเทมลงใน Local Storage โดยอัตโนมัติ'
                  : 'Automated persistent progression tracking character stats, narrative branches, party bonds, and world states.'}
              </div>
            </div>

            {/* Safe 2-Step Save Deletion */}
            <div className="p-3 bg-red-950/40 border border-red-800/80 flex flex-col gap-3">
              <div className="flex items-center gap-2 text-red-300 font-bold">
                <AlertTriangle className="w-4 h-4 text-red-400" />
                <span>{isTh ? 'ลบข้อมูลการผจญภัย (DELETE SAVE DATA)' : 'DANGER ZONE: DELETE ADVENTURE'}</span>
              </div>

              {deleteConfirmStep === 0 && (
                <button
                  disabled={!hasSave}
                  onClick={() => { soundManager.playClick(); setDeleteConfirmStep(1); }}
                  className="pixel-btn py-2.5 px-4 bg-red-950 hover:bg-red-900 border border-red-600 text-red-200 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>{isTh ? 'ลบไฟล์เซฟทั้งหมด' : 'DELETE CURRENT SAVE'}</span>
                </button>
              )}

              {deleteConfirmStep === 1 && (
                <div className="p-3 bg-red-950 border-2 border-red-500 flex flex-col gap-3 text-center animate-shake">
                  <p className="text-red-200 text-xs">
                    {isTh
                      ? '⚠️ คำเตือน: ข้อมูลการผจญภัยทั้งหมดจะถูกลบอย่างถาวรและไม่สามารถกู้คืนได้ ต้องการดำเนินการต่อหรือไม่?'
                      : '⚠️ WARNING: All adventure progress will be permanently erased and cannot be restored. Proceed?'}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setDeleteConfirmStep(0)}
                      className="pixel-btn py-2 bg-stone-900 border border-stone-600 text-stone-300"
                    >
                      {isTh ? 'ยกเลิก' : 'CANCEL'}
                    </button>
                    <button
                      onClick={() => setDeleteConfirmStep(2)}
                      className="pixel-btn py-2 bg-red-700 hover:bg-red-600 border border-red-400 text-white font-bold"
                    >
                      {isTh ? 'ใช่, ฉันแน่ใจ' : 'YES, CONTINUE'}
                    </button>
                  </div>
                </div>
              )}

              {deleteConfirmStep === 2 && (
                <div className="p-3 bg-red-900 border-4 border-red-400 flex flex-col gap-3 text-center">
                  <p className="text-white font-bold text-xs uppercase tracking-wider">
                    {isTh
                      ? '☠ ยืนยันขั้นเด็ดขาด: ลบความคืบหน้าทั้งหมดเดี๋ยวนี้'
                      : '☠ FINAL CONFIRMATION: PERMANENTLY ERASE SAVE'}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setDeleteConfirmStep(0)}
                      className="pixel-btn py-2 bg-stone-950 border border-stone-600 text-stone-300"
                    >
                      {isTh ? 'ยกเลิก' : 'CANCEL'}
                    </button>
                    <button
                      onClick={handleDeleteSaveConfirmed}
                      className="pixel-btn py-2 bg-red-600 hover:bg-red-500 border-2 border-white text-white font-black"
                    >
                      {isTh ? 'ลบเซฟทันที!' : 'CONFIRM DELETE!'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 5: EXIT GAME */}
        {activeTab === 'exit' && (
          <div className="flex-1 min-h-0 flex flex-col gap-4 py-2 font-pixel text-xs text-center overflow-y-auto touch-scroll overscroll-contain">
            <div className="pixel-box-parchment p-4 text-[#2b180d] leading-relaxed text-center">
              <span className="font-bold text-base block mb-1">
                {isTh ? 'ต้องการออกจากเกมหรือไม่?' : 'Quit Chronicles of Aetheria?'}
              </span>
              <p className="text-[11px] font-['Noto_Sans_Thai',sans-serif]">
                {isTh
                  ? 'ระบบได้ทำการบันทึกข้อมูลล่าสุดของท่านเรียบร้อยแล้ว ท่านสามารถกลับมาเล่นต่อจากจุดเดิมได้ทุกเมื่อ'
                  : 'Your latest progress is safely stored. You may continue your adventure anytime.'}
              </p>
            </div>

            {exitNotice && (
              <div className="p-3 bg-amber-950/90 border border-amber-500 text-amber-200 text-xs font-['Noto_Sans_Thai',sans-serif] leading-relaxed animate-pulse">
                {exitNotice}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 justify-center mt-2">
              <button
                onClick={() => { soundManager.playClick(); onClose(); }}
                className="pixel-btn-wood py-3 px-5 text-xs uppercase tracking-wider"
              >
                {isTh ? 'กลับเข้าสู่เกม' : 'RETURN TO GAME'}
              </button>

              {onReturnToMainMenu && (
                <button
                  onClick={() => {
                    soundManager.playClick();
                    onClose();
                    onReturnToMainMenu();
                  }}
                  className="pixel-btn-gold py-3 px-5 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2"
                >
                  <span>🏠</span>
                  <span>{isTh ? 'บันทึก & กลับสู่หน้าจอหลัก' : 'SAVE & MAIN MENU'}</span>
                </button>
              )}

              {!IN_APP && <button
                onClick={handleExitGame}
                className="pixel-btn py-3 px-5 bg-red-900 hover:bg-red-800 border-2 border-red-500 text-red-100 font-bold flex items-center justify-center gap-2 uppercase tracking-wider"
              >
                <LogOut className="w-4 h-4" />
                <span>{isTh ? 'ปิดเกม (EXIT)' : 'CLOSE (EXIT)'}</span>
              </button>}
            </div>
          </div>
        )}

        {/* Universal Footer Action Bar */}
        {onReturnToMainMenu && activeTab !== 'exit' && (
          <div className="pt-2 border-t border-[#3b200e] flex items-center justify-between shrink-0 font-pixel text-xs">
            <span className="text-stone-400 text-[10px]">
              {isTh ? 'ต้องการพักการผจญภัย?' : 'Want to pause adventure?'}
            </span>
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                onClose();
                onReturnToMainMenu();
              }}
              className="pixel-btn-gold py-1.5 px-3 text-[10px] font-bold flex items-center gap-1.5 shadow"
            >
              <span>🏠</span>
              <span>{isTh ? 'กลับเมนูหลัก' : 'Main Menu'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
