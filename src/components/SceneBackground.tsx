import React, { useMemo } from 'react';
import { SceneBackgroundType } from '../types/game';
import { paintedScene } from './PixelScene';

/** The current place, dimmed, behind the whole screen. */
export const SceneBackground: React.FC<{ type: SceneBackgroundType }> = ({ type }) => {
  const url = useMemo(() => paintedScene(type).toDataURL(), [type]);
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 bg-[#07060e]">
      <img src={url} alt="" className="pixelated w-full h-full object-cover object-bottom" style={{ filter: 'brightness(0.3) saturate(0.85)' }} />
    </div>
  );
};
