import React from 'react';

interface PixelItemRendererProps {
  itemId: string;
  size?: number;
  className?: string;
  type?: string;
}

export const PixelItemRenderer: React.FC<PixelItemRendererProps> = ({
  itemId,
  size = 32,
  className = '',
  type = 'consumable'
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

  const id = itemId.toLowerCase();

  // 1. TAVERN DRINKS & ALES
  if (id.includes('ale') || id.includes('beer') || id.includes('mead')) {
    // Wooden / Stoneware beer mug with frothy white foam
    const woodDark = '#78350f';
    const woodLight = '#b45309';
    const metalBand = '#64748b';
    const foam = '#fef08a';
    const foamWhite = '#ffffff';

    // Foam top overflow
    addRect(5, 3, 6, 2, foamWhite);
    addRect(4, 4, 8, 2, foam);
    add(3, 5, foamWhite);
    add(12, 5, foamWhite);
    add(4, 6, foamWhite); // drip

    // Mug body (16x16)
    addRect(4, 5, 8, 8, woodLight);
    // Dark shading
    addRect(4, 5, 2, 8, woodDark);
    addRect(10, 5, 2, 8, woodDark);
    // Metal hoops
    addRect(4, 7, 8, 1, metalBand);
    addRect(4, 11, 8, 1, metalBand);

    // Mug handle
    addRect(12, 6, 2, 6, woodDark);
    addRect(11, 7, 1, 4, '#0f172a'); // hole in handle
    // Base
    addRect(5, 13, 6, 1, woodDark);
  }
  // 2. WINE / BRANDY
  else if (id.includes('wine') || id.includes('brandy') || id.includes('whiskey')) {
    const glassDark = '#1e1b4b';
    const glassLight = id.includes('wine') ? '#701a75' : '#7c2d12';
    const liquid = id.includes('wine') ? '#d946ef' : '#ea580c';
    const cork = '#d97706';

    // Cork
    addRect(7, 2, 2, 2, cork);
    // Neck
    addRect(7, 4, 2, 3, glassDark);
    // Bottle Shoulder & Body
    addRect(5, 7, 6, 7, glassDark);
    addRect(6, 8, 4, 5, liquid);
    add(6, 9, '#ffffff'); // glint
    add(7, 9, '#ffffff');
    // Base
    addRect(5, 14, 6, 1, '#09090b');
  }
  // 3. ROASTED BOAR / MEAT / STEW
  else if (id.includes('boar') || id.includes('meat') || id.includes('roast') || id.includes('stew')) {
    if (id.includes('stew')) {
      // Steaming earthen bowl
      const bowlDark = '#451a03';
      const bowlLight = '#78350f';
      const broth = '#b45309';
      const veggie1 = '#22c55e';
      const veggie2 = '#ef4444';
      const steam = '#94a3b8';

      // Steam wisps
      add(6, 2, steam);
      add(7, 1, steam);
      add(9, 2, steam);
      add(10, 3, steam);

      // Bowl rim
      addRect(3, 5, 10, 2, bowlDark);
      addRect(4, 5, 8, 2, broth);
      add(5, 6, veggie1);
      add(8, 6, veggie2);
      add(7, 5, '#fed7aa'); // potato/meat chunk

      // Bowl body
      addRect(4, 7, 8, 4, bowlLight);
      addRect(5, 11, 6, 2, bowlDark);
      addRect(6, 13, 4, 1, bowlDark);
    } else {
      // Roasted drumstick / boar leg on bone
      const bone = '#f8fafc';
      const meatDark = '#7f1d1d';
      const meatLight = '#b91c1c';
      const meatGlaze = '#f97316';

      // White bone end
      addRect(2, 12, 3, 2, bone);
      add(2, 11, bone);
      add(2, 14, bone);

      // Meat body
      addRect(5, 6, 7, 7, meatLight);
      addRect(6, 4, 6, 4, meatLight);
      addRect(8, 3, 4, 4, meatDark);
      addRect(9, 7, 4, 4, meatDark);
      // Glaze highlight
      addRect(7, 5, 3, 2, meatGlaze);
      add(8, 6, '#ffffff');
    }
  }
  // 4. POTIONS (Health, Mana, Antidote, Greater)
  else if (id.includes('potion') || id.includes('antidote') || id.includes('elixir')) {
    const isMana = id.includes('mana');
    const isAnti = id.includes('antidote');
    const isGreater = id.includes('greater');

    const liqColor = isMana ? '#0284c7' : isAnti ? '#16a34a' : isGreater ? '#9333ea' : '#dc2626';
    const liqGlint = isMana ? '#38bdf8' : isAnti ? '#4ade80' : isGreater ? '#c084fc' : '#f87171';
    const cork = '#d97706';
    const glass = '#cbd5e1';

    // Cork
    addRect(7, 2, 2, 2, cork);
    // Neck
    addRect(7, 4, 2, 2, glass);
    // Flask body
    addRect(5, 6, 6, 2, glass);
    addRect(4, 8, 8, 5, glass);
    // Liquid inside
    addRect(5, 8, 6, 4, liqColor);
    addRect(4, 9, 8, 3, liqColor);
    // Highlight glint
    add(6, 9, '#ffffff');
    add(6, 10, liqGlint);
    // Base
    addRect(5, 13, 6, 1, glass);
  }
  // 5. WEAPONS - SWORDS, AXES, DAGGERS, BOWS, STAFFS
  else if (id.includes('blade') || id.includes('sword')) {
    // Diagonal Knight Sword
    const blade = '#e2e8f0';
    const bladeEdge = '#ffffff';
    const hilt = '#b45309';
    const pommel = '#f59e0b';
    const glow = id.includes('aether') ? '#38bdf8' : null;

    // Tip
    add(13, 2, bladeEdge);
    add(12, 3, blade);
    // Blade body
    for (let i = 0; i < 7; i++) {
      add(12 - i, 3 + i, blade);
      add(13 - i, 2 + i, bladeEdge);
      if (glow) add(11 - i, 4 + i, glow);
    }
    // Guard
    add(5, 9, hilt);
    add(6, 10, hilt);
    add(4, 11, pommel);
    add(7, 8, pommel);
    // Grip
    add(4, 11, hilt);
    add(3, 12, hilt);
    // Pommel
    add(2, 13, pommel);
  }
  else if (id.includes('dagger')) {
    // Twin Dagger
    const steel = '#94a3b8';
    add(11, 4, '#ffffff');
    add(10, 5, steel);
    add(9, 6, steel);
    add(8, 7, steel);
    add(7, 8, '#78350f'); // guard
    add(8, 8, '#b45309');
    add(6, 9, '#78350f');
    add(5, 10, '#f59e0b');
  }
  else if (id.includes('bow')) {
    // Forest Bow
    const wood = '#78350f';
    const string = '#f8fafc';
    addRect(4, 3, 2, 3, wood);
    add(3, 6, wood);
    add(3, 7, wood);
    add(3, 8, wood);
    add(3, 9, wood);
    addRect(4, 10, 2, 3, wood);
    // Bowstring
    add(6, 3, string);
    add(6, 6, string);
    add(6, 7, string);
    add(6, 8, string);
    add(6, 9, string);
    add(6, 12, string);
  }
  else if (id.includes('staff')) {
    // Wizard Staff with glowing gem orb
    const wood = '#451a03';
    const orb = '#38bdf8';
    addRect(11, 2, 3, 3, orb);
    add(12, 3, '#ffffff');
    // Shaft
    for (let i = 0; i < 9; i++) {
      add(11 - i, 5 + i, wood);
    }
  }
  // 6. ARMOR & SHIELDS
  else if (id.includes('mail') || id.includes('armor') || id.includes('plate')) {
    const metal = '#64748b';
    const bright = '#94a3b8';
    const gold = '#f59e0b';
    // Chestplate
    addRect(5, 3, 6, 2, metal);
    addRect(4, 5, 8, 7, metal);
    addRect(6, 5, 4, 6, bright);
    add(7, 6, gold);
    add(8, 6, gold);
    addRect(5, 12, 6, 2, metal);
  }
  else if (id.includes('shield')) {
    const wood = '#78350f';
    const rim = '#94a3b8';
    const boss = '#f59e0b';
    addRect(4, 3, 8, 2, rim);
    addRect(3, 5, 10, 6, wood);
    addRect(4, 11, 8, 3, wood);
    addRect(6, 14, 4, 1, rim);
    // Center boss
    addRect(7, 7, 2, 2, boss);
  }
  // 7. CRYSTALS & GEMS & QUEST
  else if (id.includes('crystal') || id.includes('shard')) {
    const crystal = '#06b6d4';
    const glow = '#67e8f9';
    add(8, 2, glow);
    addRect(7, 3, 3, 2, crystal);
    addRect(6, 5, 5, 5, crystal);
    addRect(7, 10, 3, 3, crystal);
    add(8, 13, crystal);
    // Shimmer
    add(7, 6, '#ffffff');
    add(8, 6, '#ffffff');
  }
  // 8. RINGS & ACCESSORIES
  else if (id.includes('ring')) {
    const gold = '#f59e0b';
    const ruby = '#ef4444';
    addRect(7, 4, 2, 2, ruby);
    add(7, 4, '#ffffff');
    addRect(6, 6, 4, 1, gold);
    addRect(5, 7, 2, 3, gold);
    addRect(9, 7, 2, 3, gold);
    addRect(6, 10, 4, 1, gold);
  }
  // 9. DEFAULT COIN / POUCH
  else {
    const pouch = '#b45309';
    const tie = '#dc2626';
    const gold = '#f59e0b';
    addRect(7, 3, 2, 2, tie);
    addRect(5, 5, 6, 7, pouch);
    addRect(6, 6, 4, 5, gold);
    add(7, 8, '#ffffff');
  }

  return (
    <div
      className={`inline-flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 16 16"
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
