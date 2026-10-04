import React from 'react';
import { Language } from '../types/game';
import { soundManager } from '../audio/audioManager';
import { Home, Save, AlertTriangle, ArrowLeft, LogOut } from 'lucide-react';

interface ReturnToMainMenuModalProps {
  isOpen: boolean;
  language: Language;
  onCancel: () => void;
  onSaveAndReturn: () => void;
  onReturnWithoutSaving: () => void;
}

export const ReturnToMainMenuModal: React.FC<ReturnToMainMenuModalProps> = ({
  isOpen,
  language,
  onCancel,
  onSaveAndReturn,
  onReturnWithoutSaving
}) => {
  if (!isOpen) return null;
  const isTh = language === 'th';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-sm animate-fade-in select-none">
      <div className="w-full max-w-md pixel-box-wood p-5 sm:p-7 relative flex flex-col gap-4 border-4 border-[#120803] shadow-2xl overflow-hidden">
        {/* Metal Rivets */}
        <div className="pixel-rivet absolute top-2 left-2" />
        <div className="pixel-rivet absolute top-2 right-2" />
        <div className="pixel-rivet absolute bottom-2 left-2" />
        <div className="pixel-rivet absolute bottom-2 right-2" />

        {/* Header */}
        <div className="flex items-center gap-3 border-b-2 border-[#452814] pb-3">
          <div className="w-12 h-12 bg-amber-950/80 border-2 border-amber-600/80 flex items-center justify-center text-2xl shadow-inner shrink-0">
            <Home className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <span className="font-pixel text-[10px] text-amber-400 font-bold uppercase tracking-wider block">
              ✦ SYSTEM NAVIGATION ✦
            </span>
            <h3 className="font-pixel text-base sm:text-lg text-amber-200 font-bold tracking-wide">
              {isTh ? 'กลับสู่หน้าจอหลัก' : 'RETURN TO MAIN MENU'}
            </h3>
          </div>
        </div>

        {/* Warning Body */}
        <div className="p-3.5 pixel-box-parchment flex items-start gap-3 shadow-inner">
          <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="text-xs text-[#2b180d] font-['Noto_Sans_Thai',sans-serif] leading-relaxed">
            <p className="font-bold mb-1">
              {isTh
                ? 'กลับสู่เมนูหลักหรือไม่? ความคืบหน้าที่ไม่ได้บันทึกอาจสูญหาย'
                : 'Return to Main Menu? Any unsaved progress will be lost.'}
            </p>
            <p className="text-[11px] text-[#5c3b1e]">
              {isTh
                ? 'ท่านสามารถเลือกบันทึกข้อมูลก่อนกลับ หรือย้อนกลับสู่เมนูหลักทันที'
                : 'You can save your current adventure now, or return immediately without saving.'}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2.5 mt-2 font-pixel text-xs">
          {/* 1. Continue (Cancel) */}
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onCancel();
            }}
            className="pixel-btn-wood py-3 px-4 flex items-center justify-center gap-2 text-stone-200 hover:text-white uppercase tracking-wider"
          >
            <ArrowLeft className="w-4 h-4 text-stone-400" />
            <span>{isTh ? 'เล่นเกมต่อ (ยกเลิก)' : 'CONTINUE PLAYING (CANCEL)'}</span>
          </button>

          {/* 2. Save & Main Menu */}
          <button
            type="button"
            onClick={() => {
              soundManager.playLevelUp();
              onSaveAndReturn();
            }}
            className="pixel-btn-gold py-3 px-4 flex items-center justify-center gap-2 text-stone-950 font-bold uppercase tracking-wider shadow-lg"
          >
            <Save className="w-4 h-4 text-stone-950" />
            <span>{isTh ? '💾 บันทึกและกลับเมนูหลัก' : '💾 SAVE & MAIN MENU'}</span>
          </button>

          {/* 3. Main Menu Without Saving */}
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onReturnWithoutSaving();
            }}
            className="pixel-btn py-2.5 px-4 bg-stone-900 hover:bg-stone-800 border-2 border-stone-700 text-stone-400 hover:text-red-300 flex items-center justify-center gap-2 uppercase tracking-wider"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{isTh ? 'กลับเมนูหลักโดยไม่บันทึก' : 'MAIN MENU WITHOUT SAVING'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
