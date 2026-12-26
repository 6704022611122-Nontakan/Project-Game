import React, { useEffect, useMemo, useState } from 'react';
import { GameSaveData, Language } from '../types/game';
import { ENDINGS, endingsSeen, epilogueSlides, recordEnding } from '../data/epilogue';
import { EndingId } from '../data/storyFinale';
import { soundManager } from '../audio/audioManager';
import { PixelScene } from './PixelScene';
import { Portrait } from './Portrait';

interface EpilogueScreenProps {
  gameState: GameSaveData;
  language: Language;
  /** Back to the last choice, to try another way. */
  onRechoose: () => void;
  onKeepPlaying: () => void;
  onTitle: () => void;
}

export const EpilogueScreen: React.FC<EpilogueScreenProps> = ({ gameState, language, onRechoose, onKeepPlaying, onTitle }) => {
  const th = language === 'th';
  const id = (gameState.storyFlags.ending as EndingId) || 'dawn';
  const slides = useMemo(() => epilogueSlides(gameState, id, language), [gameState, id, language]);
  const [index, setIndex] = useState(0);
  const isLast = index >= slides.length;
  const slide = slides[index];

  useEffect(() => { recordEnding(id); soundManager.playBgmMood(id === 'power' || id === 'void' || id === 'oath' ? 'mystery' : 'victory'); }, [id]);

  const found = new Set([...endingsSeen(), id]);
  const next = () => { soundManager.playClick(); setIndex(i => i + 1); };

  return (
    <div data-epilogue={id} className="relative z-10 min-h-dvh w-full max-w-4xl mx-auto flex flex-col gap-4 p-3 sm:p-6">
      <PixelScene type={ENDINGS[id].background} className="w-full h-[clamp(180px,38vh,360px)] border-4 border-[#2a180c]">
        {() => (
          <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/85 to-transparent text-center">
            <h1 className="text-2xl sm:text-3xl font-bold text-amber-100">{ENDINGS[id].icon} {th ? ENDINGS[id].th : ENDINGS[id].en}</h1>
          </div>
        )}
      </PixelScene>

      {!isLast ? (
        <div className="pixel-box-wood border-4 border-[#140b05] p-5 sm:p-6 flex flex-col gap-5">
          <div key={index} className="flex flex-col sm:flex-row gap-4 items-start animate-fade-in">
            <Portrait speaker={slide.speaker} fallback={slide.icon} size={96} />
            <div className="flex flex-col gap-2">
              <h2 className="text-lg font-bold text-amber-300">{slide.title}</h2>
              <p className="text-base sm:text-lg leading-relaxed text-amber-50">{slide.text}</p>
            </div>
          </div>
          <div className="flex items-center justify-between gap-3">
            <button type="button" onClick={() => { soundManager.playClick(); setIndex(slides.length); }} className="text-sm text-stone-300 underline cursor-pointer py-2">{th ? 'ข้ามไปหน้าสรุป' : 'Skip to summary'}</button>
            <span className="text-sm text-stone-400 tabular-nums">{index + 1} / {slides.length}</span>
            <button type="button" autoFocus onClick={next} className="pixel-btn-gold px-6 py-3 font-bold text-sm text-stone-950 cursor-pointer">{th ? 'ต่อไป' : 'Next'}</button>
          </div>
        </div>
      ) : (
        <div className="pixel-box-wood border-4 border-[#140b05] p-5 sm:p-6 flex flex-col gap-5 animate-fade-in">
          <div>
            <h2 className="text-lg font-bold text-amber-300 mb-2">{gameState.player.name}</h2>
            <p className="text-sm text-amber-50">
              {th ? 'เลเวล' : 'Level'} {gameState.player.level} • {gameState.player.gold}G • {th ? 'ตัดสินใจไป' : 'Decisions made'} {gameState.worldState?.playerDecisions.length ?? 0} • {th ? 'ความเสื่อมทรามของโลก' : 'World corruption'} {gameState.worldState?.corruptionLevel ?? 0}%
            </p>
          </div>
          <div>
            <h2 className="text-lg font-bold text-amber-300 mb-2">{th ? 'ฉากจบที่พบแล้ว' : 'Endings found'} {found.size}/{Object.keys(ENDINGS).length}</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(Object.keys(ENDINGS) as EndingId[]).map(e => (
                <li key={e} className={`p-3 border-2 text-sm ${found.has(e) ? 'border-amber-600 text-amber-50 bg-[#2a1609]' : 'border-stone-700 text-stone-300 bg-black/40'}`}>
                  {found.has(e) ? <b>{ENDINGS[e].icon} {th ? ENDINGS[e].th : ENDINGS[e].en}</b> : <>🔒 {th ? ENDINGS[e].hintTh : ENDINGS[e].hintEn}</>}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <button type="button" onClick={onRechoose} className="pixel-btn-gold flex-1 py-3 font-bold text-sm text-stone-950 cursor-pointer">{th ? 'กลับไปเลือกอีกครั้ง' : 'Choose again'}</button>
            <button type="button" onClick={onKeepPlaying} className="pixel-btn-wood flex-1 py-3 text-sm text-amber-100 cursor-pointer">{th ? 'เล่นต่อในหมู่บ้าน' : 'Keep playing in the village'}</button>
            <button type="button" onClick={onTitle} className="pixel-btn-wood flex-1 py-3 text-sm text-amber-100 cursor-pointer">{th ? 'กลับหน้าแรก' : 'Title screen'}</button>
          </div>
        </div>
      )}
    </div>
  );
};
