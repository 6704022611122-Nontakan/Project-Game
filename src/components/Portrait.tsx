import React from 'react';
import { PixelCharacterConfig } from '../types/game';
import { CastMember, castFor } from '../art/cast';
import { faceOf, portraitUrl } from '../art/portraits';
import { monsterSprite } from './PixelMonsterRenderer';

interface PortraitProps {
  /** Look someone up by the name shown in the story… */
  speaker?: string;
  /** …or draw this character. */
  config?: PixelCharacterConfig;
  fallback?: string;
  size?: number;
  className?: string;
}

export const Portrait: React.FC<PortraitProps> = ({ speaker, config, fallback = '📜', size = 96, className = '' }) => {
  const member: CastMember | null = config ? { config, face: faceOf(config) } : castFor(speaker);
  const src = member?.face ? portraitUrl(member.face) : member?.monster ? monsterSprite(member.monster).url : null;
  return (
    <div
      className={`shrink-0 bg-[#140d18] border-2 border-[#8a5a2c] shadow-[inset_0_0_0_2px_#1a0f08] flex items-center justify-center overflow-hidden ${className}`}
      style={{ width: size, height: size }}
    >
      {src
        ? <img src={src} alt="" draggable={false} className="pixelated w-full h-full object-contain" />
        : <span style={{ fontSize: size * 0.5 }}>{fallback}</span>}
    </div>
  );
};
