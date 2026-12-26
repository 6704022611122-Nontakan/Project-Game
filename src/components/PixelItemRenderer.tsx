import React from 'react';
import { bakeFigure } from '../art/sprites';
import { paintItem } from '../art/itemArt';

interface PixelItemRendererProps { itemId: string; size?: number; className?: string; type?: string }

export const PixelItemRenderer: React.FC<PixelItemRendererProps> = ({ itemId, size = 32, className = '', type = 'consumable' }) => {
  const id = itemId.split('+')[0];
  const art = bakeFigure(`item:${id}:${type}`, 34, 34, s => paintItem(s, id, type), '#b8c8f0', 0, true);
  return <img src={art.url} alt="" draggable={false} className={`pixelated select-none shrink-0 ${className}`} style={{ width: size, height: size }} />;
};
