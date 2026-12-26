import React from 'react';
import { PixelCharacterConfig } from '../types/game';
import { HERO_H, HERO_W, paintHero } from '../art/figures';
import { bakeFigure } from '../art/sprites';

interface PixelCharacterRendererProps {
  config?: PixelCharacterConfig;
  size?: number; // Rendered display size in pixels (e.g. 64, 96, 128, 160)
  animate?: boolean;
  action?: 'idle' | 'attack' | 'guard' | 'hit' | 'cast';
  className?: string;
}

const DEFAULT_CONFIG: PixelCharacterConfig = {
  presetId: 'knight', hairStyle: 'short', hairColor: '#b45309', skinTone: '#fed7aa',
  headwear: 'knight_helm', outfit: 'plate_armor', heldItem: 'sword_shield'
};

export const heroSprite = (config: PixelCharacterConfig = DEFAULT_CONFIG) =>
  bakeFigure(`hero:${JSON.stringify(config)}`, HERO_W, HERO_H, (s, pose) => paintHero(s, config, pose), '#a8c0ff');

const ACTION: Record<string, string> = {
  attack: 'translate-x-3 transition-transform duration-100',
  hit: '-translate-x-2 brightness-150 transition-all duration-75',
  guard: 'scale-95 brightness-90',
  cast: '-translate-y-2'
};

export const PixelCharacterRenderer: React.FC<PixelCharacterRendererProps> = ({
  config, size = 120, animate = true, action = 'idle', className = ''
}) => {
  const sprite = heroSprite(config);
  return (
    <div className={`relative inline-flex items-end justify-center select-none ${className}`} style={{ width: size, height: size * 1.3 }}>
      <img
        src={sprite.url}
        alt=""
        draggable={false}
        className={`pixelated max-w-full max-h-full ${animate ? 'animate-breathe' : ''} ${ACTION[action] || ''}`}
        style={{ height: '100%', objectFit: 'contain' }}
      />
    </div>
  );
};
