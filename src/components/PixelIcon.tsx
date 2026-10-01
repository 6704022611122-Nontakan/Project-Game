import React from 'react';

export type PixelIconType = 
  | 'attack'
  | 'guard'
  | 'spell'
  | 'skill'
  | 'item'
  | 'synergy'
  | 'flee'
  | 'tavern'
  | 'camp'
  | 'dice'
  | 'heart'
  | 'skull'
  | 'coin'
  | 'star'
  | 'map';

interface PixelIconProps {
  name: PixelIconType;
  size?: number;
  className?: string;
}

export const PixelIcon: React.FC<PixelIconProps> = ({
  name,
  size = 20,
  className = ''
}) => {
  const pixels: { x: number; y: number; c: string }[] = [];

  const add = (x: number, y: number, color: string) => {
    pixels.push({ x, y, c: color });
  };

  const addRect = (x: number, y: number, w: number, h: number, color: string) => {
    for (let dx = 0; dx < w; dx++) {
      for (let dy = 0; dy < h; dy++) {
        pixels.push({ x: x + dx, y: y + dy, c: color });
      }
    }
  };

  switch (name) {
    case 'attack': {
      // Crossed swords
      const steel = '#f1f5f9';
      const steelDark = '#94a3b8';
      const gold = '#f59e0b';
      // Sword 1 (\)
      add(2, 2, steel);
      add(3, 3, steel);
      add(4, 4, steel);
      add(5, 5, steel);
      add(6, 6, steel);
      add(7, 7, steel);
      add(8, 8, steel);
      add(9, 9, steel);
      add(10, 10, steelDark);
      add(9, 11, gold); // crossguard
      add(11, 9, gold);
      add(11, 11, '#78350f'); // grip
      add(12, 12, gold); // pommel

      // Sword 2 (/)
      add(12, 2, steel);
      add(11, 3, steel);
      add(10, 4, steel);
      add(9, 5, steel);
      add(8, 6, steel);
      add(7, 7, steelDark);
      add(6, 8, steel);
      add(5, 9, steel);
      add(4, 10, steelDark);
      add(3, 9, gold);
      add(5, 11, gold);
      add(3, 11, '#78350f');
      add(2, 12, gold);
      break;
    }

    case 'guard': {
      // Iron Shield
      const metal = '#64748b';
      const highlight = '#94a3b8';
      const gold = '#f59e0b';
      addRect(4, 2, 7, 2, metal);
      addRect(3, 4, 9, 5, highlight);
      addRect(4, 9, 7, 3, metal);
      addRect(5, 12, 5, 2, metal);
      add(7, 14, metal);
      // Gold cross in center
      addRect(6, 4, 3, 7, gold);
      addRect(4, 6, 7, 3, gold);
      add(7, 7, '#ffffff');
      break;
    }

    case 'spell': {
      // Fireball / Arcane blast
      const red = '#dc2626';
      const orange = '#ea580c';
      const yellow = '#facc15';
      const white = '#ffffff';
      addRect(5, 4, 5, 6, red);
      addRect(6, 5, 3, 4, orange);
      addRect(7, 6, 2, 2, yellow);
      add(7, 7, white);
      // Sparks
      add(3, 3, orange);
      add(11, 3, orange);
      add(4, 11, red);
      add(10, 11, red);
      add(7, 2, yellow);
      add(7, 12, orange);
      break;
    }

    case 'skill': {
      // Lightning bolt
      const yellow = '#facc15';
      const white = '#ffffff';
      add(8, 2, yellow);
      add(7, 3, yellow);
      add(7, 4, yellow);
      add(6, 5, white);
      add(6, 6, yellow);
      addRect(5, 7, 6, 1, yellow); // horizontal zag
      add(7, 8, white);
      add(7, 9, yellow);
      add(6, 10, yellow);
      add(6, 11, yellow);
      add(5, 12, white);
      add(5, 13, yellow);
      break;
    }

    case 'item': {
      // Potion flask
      const red = '#ef4444';
      const cork = '#d97706';
      const glass = '#cbd5e1';
      addRect(6, 2, 3, 2, cork);
      addRect(6, 4, 3, 2, glass);
      addRect(4, 6, 7, 6, red);
      addRect(5, 12, 5, 2, glass);
      add(5, 7, '#ffffff');
      add(5, 8, '#ffffff');
      break;
    }

    case 'synergy': {
      // Twin stars
      const star1 = '#f59e0b';
      const star2 = '#38bdf8';
      // Star 1
      add(5, 4, star1);
      addRect(4, 5, 3, 1, star1);
      add(5, 6, star1);
      add(5, 5, '#ffffff');
      // Star 2
      add(10, 8, star2);
      addRect(9, 9, 3, 1, star2);
      add(10, 10, star2);
      add(10, 9, '#ffffff');
      break;
    }

    case 'flee': {
      // Winged boot / swift feet
      const boot = '#78350f';
      const wing = '#38bdf8';
      addRect(4, 8, 3, 4, boot);
      addRect(7, 10, 5, 2, boot);
      add(11, 11, '#b45309');
      // Wing
      add(3, 6, wing);
      add(4, 5, wing);
      add(5, 5, wing);
      add(6, 6, wing);
      add(3, 7, '#ffffff');
      break;
    }

    case 'tavern': {
      // Beer mug with foamy head
      const foam = '#ffffff';
      const wood = '#b45309';
      addRect(5, 3, 5, 2, foam);
      addRect(4, 5, 6, 7, wood);
      addRect(10, 6, 2, 5, wood); // handle
      add(9, 7, '#0f172a');
      add(9, 8, '#0f172a');
      add(9, 9, '#0f172a');
      add(5, 5, '#fef08a');
      break;
    }

    case 'camp': {
      // Campfire
      const fire = '#f97316';
      const yellow = '#facc15';
      const wood = '#451a03';
      add(7, 4, yellow);
      addRect(6, 5, 3, 3, fire);
      add(7, 6, '#ffffff');
      addRect(4, 9, 7, 2, wood);
      addRect(3, 10, 9, 2, wood);
      break;
    }

    case 'dice': {
      // D20 polygon
      const die = '#6366f1';
      const edge = '#a5b4fc';
      addRect(5, 3, 5, 2, edge);
      addRect(4, 5, 7, 5, die);
      addRect(5, 10, 5, 2, edge);
      add(7, 7, '#ffffff');
      break;
    }

    case 'heart': {
      // Red Heart
      const red = '#ef4444';
      const darkRed = '#991b1b';
      addRect(3, 4, 4, 3, red);
      addRect(8, 4, 4, 3, red);
      addRect(2, 6, 11, 3, red);
      addRect(3, 9, 9, 2, red);
      addRect(5, 11, 5, 2, darkRed);
      add(7, 13, darkRed);
      add(4, 5, '#ffffff'); // glint
      break;
    }

    case 'skull': {
      // Skull
      const bone = '#f8fafc';
      const dark = '#0f172a';
      addRect(4, 3, 7, 6, bone);
      add(5, 5, dark); // eye
      add(8, 5, dark); // eye
      add(7, 7, dark); // nose
      addRect(5, 9, 5, 2, bone);
      add(6, 10, dark); // teeth gap
      add(8, 10, dark);
      break;
    }

    case 'coin': {
      // Gold Coin
      const gold = '#eab308';
      const light = '#fef08a';
      const dark = '#a16207';
      addRect(5, 4, 5, 7, gold);
      addRect(4, 5, 7, 5, gold);
      add(6, 6, light);
      add(6, 7, light);
      add(8, 8, dark);
      break;
    }

    default: {
      addRect(4, 4, 7, 7, '#f59e0b');
      break;
    }
  }

  return (
    <div
      className={`inline-flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 15 15"
        width={size}
        height={size}
        className="shape-rendering-crisp"
        style={{ imageRendering: 'pixelated' }}
      >
        {pixels.map((p, idx) => (
          <rect
            key={idx}
            x={p.x}
            y={p.y}
            width={1}
            height={1}
            fill={p.c}
          />
        ))}
      </svg>
    </div>
  );
};
