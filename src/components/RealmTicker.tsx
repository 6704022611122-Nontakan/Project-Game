import React, { useEffect, useRef, useState } from 'react';
import { GameSaveData, Language, RealmNews } from '../types/game';

/** News breaks in at the corner of the screen and leaves by itself. */
export const RealmTicker: React.FC<{ gameState: GameSaveData; language: Language; isQuiet: boolean; onOpen: () => void }> = ({ gameState, language, isQuiet, onOpen }) => {
  const [shown, setShown] = useState<RealmNews[]>([]);
  const last = useRef<string | null>(null);
  const news = gameState.realm?.news || [];
  const newest = news[0]?.key || '';

  useEffect(() => {
    if (last.current === null || !newest) { last.current = newest; return; }
    if (newest === last.current) return;
    const cut = news.findIndex(n => n.key === last.current);
    const fresh = (cut === -1 ? news.slice(0, 1) : news.slice(0, cut)).slice(0, 2);
    last.current = newest;
    setShown(fresh);
    const t = setTimeout(() => setShown([]), 9000);
    return () => clearTimeout(t);
  }, [newest]);

  if (isQuiet || shown.length === 0) return null;
  return (
    <button type="button" onClick={() => { setShown([]); onOpen(); }} aria-live="polite"
      className="fixed right-2 bottom-2 sm:right-4 sm:bottom-4 z-30 w-[min(92vw,380px)] text-left cursor-pointer animate-fade-in">
      <span className="block bg-[#efe0bd] text-[#2b170c] border-4 border-[#5a3517] shadow-2xl px-4 py-3">
        <span className="block text-xs text-[#6d4420] mb-1">{language === 'th' ? `ข่าววันที่ ${gameState.realm!.day}` : `News, day ${gameState.realm!.day}`}</span>
        {shown.map(n => <span key={n.key} className="block text-sm leading-relaxed">{n.icon} {language === 'th' ? n.th : n.en}</span>)}
      </span>
    </button>
  );
};
