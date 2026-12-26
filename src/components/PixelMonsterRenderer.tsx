import React from 'react';
import { Enemy } from '../types/game';
import { CREATURES, lookOf } from '../art/monsters';
import { bakeFigure } from '../art/sprites';

export const monsterSprite = (enemy: { id: string; behaviorType: string }) => {
  const look = lookOf(enemy), c = CREATURES[look];
  return bakeFigure(`monster:${look}`, c.w, c.h, (s, pose) => s.shift(c.dx || 0, 0, () => c.paint(s, pose, c.h - 3)), '#a8c0ff');
};

interface PixelMonsterRendererProps {
  enemy: Enemy;
  size?: number;
  animate?: boolean;
  isHit?: boolean;
  className?: string;
}

export const PixelMonsterRenderer: React.FC<PixelMonsterRendererProps> = ({
  enemy,
  size = 140,
  animate = true,
  isHit = false,
  className = ''
}) => {
  const isFrozen = enemy.statusEffects.some(s => s.type === 'frozen');
  const isSlowed = enemy.statusEffects.some(s => s.type === 'slowed');
  const isStunned = enemy.statusEffects.some(s => s.type === 'stunned');
  const isBurning = enemy.statusEffects.some(s => s.type === 'burning');
  const isPoisoned = enemy.statusEffects.some(s => s.type === 'poison');
  const isBleeding = enemy.statusEffects.some(s => s.type === 'bleeding');

  const sprite = monsterSprite(enemy);

  return (
    <div 
      className={`relative flex items-center justify-center select-none ${className} ${
        animate && !isFrozen ? 'animate-breathe' : ''
      } ${isHit ? 'animate-shake' : ''}`}
      style={{ width: size, height: size }}
    >
      <img
        src={sprite.url}
        alt=""
        draggable={false}
        className={`pixelated ${isFrozen ? 'brightness-90 contrast-125' : ''}`}
        style={{ width: size, height: size, objectFit: 'contain', filter: isHit ? 'drop-shadow(0 0 12px #ef4444) brightness(1.5)' : undefined }}
      />

      {/* STATUS OVERLAY: FROZEN (แช่แข็ง) */}
      {isFrozen && (
        <div className="absolute inset-0 border-2 border-cyan-400 bg-cyan-400/25 rounded-xl backdrop-blur-[1px] flex items-center justify-center animate-pulse pointer-events-none">
          <div className="text-2xl drop-shadow-[0_0_8px_#38bdf8]">❄️</div>
          <span className="absolute bottom-1 px-1.5 py-0.2 bg-cyan-950/90 text-cyan-200 border border-cyan-400 text-[9px] font-bold rounded font-mono">
            FROZEN
          </span>
        </div>
      )}

      {/* STATUS OVERLAY: SLOWED (สถานะหนืด) */}
      {isSlowed && !isFrozen && (
        <div className="absolute inset-0 border border-amber-500/80 bg-amber-500/15 rounded-xl pointer-events-none flex items-center justify-center">
          <div className="absolute top-1 right-1 text-base animate-bounce">🐌</div>
          <span className="absolute bottom-1 px-1.5 py-0.2 bg-amber-950/90 text-amber-200 border border-amber-500 text-[9px] font-bold rounded font-mono">
            SLOWED
          </span>
        </div>
      )}

      {/* STATUS OVERLAY: STUNNED (มึนงง) */}
      {isStunned && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 flex items-center gap-1 pointer-events-none animate-spin-slow">
          <span className="text-yellow-400 text-xs">⭐</span>
          <span className="text-yellow-300 text-sm">💫</span>
          <span className="text-yellow-400 text-xs">⭐</span>
        </div>
      )}

      {/* STATUS OVERLAY: BURNING (เผาไหม้) */}
      {isBurning && (
        <div className="absolute -bottom-1 inset-x-2 flex justify-between pointer-events-none text-xs animate-pulse">
          <span>🔥</span>
          <span>🔥</span>
          <span>🔥</span>
        </div>
      )}

      {/* STATUS OVERLAY: POISONED (ติดพิษ) */}
      {isPoisoned && (
        <div className="absolute top-0 right-1 pointer-events-none text-xs animate-bounce">
          <span>🧪</span>
        </div>
      )}

      {/* STATUS OVERLAY: BLEEDING (เลือดไหล) */}
      {isBleeding && (
        <div className="absolute bottom-2 left-1 pointer-events-none text-xs animate-pulse">
          <span>🩸</span>
        </div>
      )}
    </div>
  );
};
