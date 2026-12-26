import React from 'react';
import { SpriteImage } from '../art/sprites';

/** Shows a baked figure: two frames that breathe, or the attack frame, which reaches past its box. */
export const LiveSprite: React.FC<{ img: SpriteImage; act?: boolean; still?: boolean; flip?: boolean; delay?: number; style?: React.CSSProperties; className?: string }> = ({ img, act, still, flip, delay = 0, style, className = '' }) => (
  <span aria-hidden="true" className={`relative block w-full h-full ${className}`} style={{ scale: flip ? '-1 1' : '1 1', ...style }}>
    {act ? <img src={img.act} alt="" draggable={false} className="pixelated absolute left-0 bottom-0 max-w-none h-full" style={{ width: `${(img.actW / img.w) * 100}%` }} /> : (
      <>
        <img src={img.url} alt="" draggable={false} className={`pixelated absolute inset-0 max-w-none w-full h-full ${still ? '' : 'sprite-a'}`} style={{ animationDelay: `${delay}ms` }} />
        {!still && <img src={img.idle} alt="" draggable={false} className="pixelated absolute inset-0 max-w-none w-full h-full sprite-b" style={{ animationDelay: `${delay}ms` }} />}
      </>
    )}
  </span>
);
