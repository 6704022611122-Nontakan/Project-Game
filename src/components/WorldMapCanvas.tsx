import React, { useEffect, useRef } from 'react';
import { GameSaveData, Language } from '../types/game';
import { DETAILED_WORLD_REGIONS, isRegionUnlocked } from '../data/worldLocations';
import { eventDef } from '../engine/realm';
import { MAP_H, MAP_PLACES, MAP_W, paintMap } from '../art/worldMap';
import { Surface } from '../art/surface';
import { soundManager } from '../audio/audioManager';
import { heroSprite } from './PixelCharacterRenderer';

interface WorldMapCanvasProps {
  gameState: GameSaveData;
  language: Language;
  selectedId: string;
  currentId: string;
  corruption: number;
  exploredPct: Record<string, number>;
  troubled: Set<string>;
  onSelect: (id: string) => void;
}

/** The painted continent. Unknown regions sit under cloud until they open up. */
export const WorldMapCanvas: React.FC<WorldMapCanvasProps> = ({ gameState, language, selectedId, currentId, corruption, exploredPct, troubled, onSelect }) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const isTh = language === 'th';
  const unlocked = Object.keys(MAP_PLACES).filter(id => isRegionUnlocked(id, gameState)).join();

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    const s = new Surface(ctx, MAP_W, MAP_H);
    paintMap(s, corruption);
    Object.entries(MAP_PLACES).filter(([id]) => !unlocked.split(',').includes(id)).forEach(([, p], k) => {
      for (let i = 0; i < 26; i++) {
        const a = i * 2.4 + k, d = (i / 26) * 36;
        ctx.globalAlpha = 0.5;
        s.disc(Math.round(p.x + Math.cos(a) * d * 1.15), Math.round(p.y - 4 + Math.sin(a) * d * 0.75), 8 - Math.floor(i / 6), i % 3 ? '#8a90a8' : '#c4c8d8');
      }
      ctx.globalAlpha = 1;
    });
  }, [corruption, unlocked]);

  /** What the realm is busy with there right now. */
  const happening = (id: string) => (gameState.realm?.active || []).map(a => eventDef(a.id)).filter(d => d?.region === id).map(d => d!.icon);

  const here = MAP_PLACES[currentId] || MAP_PLACES.eldermoor;
  const hero = heroSprite(gameState.player.pixelConfig);

  return (
    <div className="relative w-full" style={{ aspectRatio: `${MAP_W} / ${MAP_H}` }}>
      <canvas ref={canvas} width={MAP_W} height={MAP_H} aria-hidden="true" className="pixelated absolute inset-0 w-full h-full" />
      {Object.entries(MAP_PLACES).map(([id, p]) => {
        const region = DETAILED_WORLD_REGIONS[id];
        if (!region) return null;
        const open = unlocked.split(',').includes(id), selected = id === selectedId;
        const name = (isTh ? region.nameTh : region.nameEn).replace(/\s*\([^)]*\)/, '');
        return (
          <button
            key={id}
            type="button"
            aria-pressed={selected}
            onClick={() => { soundManager.playClick(); onSelect(id); }}
            className="absolute -translate-x-1/2 flex flex-col items-center justify-end cursor-pointer group"
            style={{ left: `${(p.x / MAP_W) * 100}%`, top: `${((p.y - 34) / MAP_H) * 100}%`, width: '27%', height: '29%' }}
          >
            <span className={`text-[10px] sm:text-xs leading-tight px-1.5 py-0.5 border-2 text-center ${selected ? 'bg-amber-300 text-stone-950 border-stone-950 font-bold' : open ? 'bg-[#1a0f08]/90 text-amber-50 border-[#8a5a2c] group-hover:border-amber-300' : 'bg-[#1a1a24]/90 text-stone-400 border-stone-600'}`}>
              {!open && '🔒 '}{open && troubled.has(id) && '⚠️ '}{name}{happening(id).map(i => ` ${i}`)}
              {open && <span className={`block text-[10px] ${selected ? 'text-stone-800' : 'text-cyan-300'}`}>{exploredPct[id] || 0}%</span>}
            </span>
          </button>
        );
      })}
      <img
        src={hero.url} alt={isTh ? 'ตำแหน่งของคุณ' : 'You are here'}
        className="pixelated absolute animate-bounce-slow pointer-events-none"
        style={{ left: `${((here.x + 26) / MAP_W) * 100}%`, top: `${((here.y - 22) / MAP_H) * 100}%`, width: '6.5%' }}
      />
    </div>
  );
};
