import React from 'react';
import { PixelCharacterConfig } from '../types/game';

interface PixelCharacterRendererProps {
  config?: PixelCharacterConfig;
  size?: number; // Rendered display size in pixels (e.g. 64, 96, 128, 160)
  animate?: boolean;
  action?: 'idle' | 'attack' | 'guard' | 'hit' | 'cast';
  className?: string;
}

export const PixelCharacterRenderer: React.FC<PixelCharacterRendererProps> = ({
  config,
  size = 120,
  animate = true,
  action = 'idle',
  className = ''
}) => {
  // Fallback default if not specified
  const cfg: PixelCharacterConfig = config || {
    presetId: 'knight',
    hairStyle: 'short',
    hairColor: '#b45309',
    skinTone: '#fed7aa',
    headwear: 'knight_helm',
    outfit: 'plate_armor',
    heldItem: 'sword_shield'
  };

  // 16x24 Pixel Grid coordinates
  // Each pixel coordinate is a rect at x, y with w=1, h=1
  const renderCharacterPixels = () => {
    const pixels: { x: number; y: number; c: string }[] = [];
    const addPixel = (x: number, y: number, color: string) => {
      pixels.push({ x, y, c: color });
    };

    const addRect = (x: number, y: number, w: number, h: number, color: string) => {
      for (let dx = 0; dx < w; dx++) {
        for (let dy = 0; dy < h; dy++) {
          pixels.push({ x: x + dx, y: y + dy, c: color });
        }
      }
    };

    const { presetId, skinTone, hairColor, headwear, outfit, heldItem, hairStyle } = cfg;

    // Palette shades
    const skinDark = adjustBrightness(skinTone, -25);
    const skinHighlight = adjustBrightness(skinTone, 20);
    const hairDark = adjustBrightness(hairColor, -30);
    const eyeColor = '#1e1b18';

    // ==========================================
    // 1. FEET & BOOTS (Rows 20-23)
    // ==========================================
    const bootColor = outfit === 'plate_armor' ? '#334155' : '#451a03';
    const bootDark = outfit === 'plate_armor' ? '#1e293b' : '#290e02';

    // Left Boot
    addRect(5, 20, 3, 3, bootColor);
    addRect(4, 22, 4, 1, bootDark);
    // Right Boot
    addRect(9, 20, 3, 3, bootColor);
    addRect(9, 22, 4, 1, bootDark);

    // ==========================================
    // 2. LEGS & PANTS (Rows 17-19)
    // ==========================================
    const pantsColor = outfit === 'plate_armor' ? '#475569' : (outfit === 'tunic_green' ? '#27272a' : '#522e11');
    addRect(5, 17, 3, 3, pantsColor);
    addRect(9, 17, 3, 3, pantsColor);

    // ==========================================
    // 3. TORSO / BODY (Rows 11-17)
    // ==========================================
    if (outfit === 'plate_armor') {
      // Steel Cuirass with rivets & belt
      addRect(5, 11, 7, 5, '#64748b'); // main plate
      addRect(6, 12, 5, 3, '#94a3b8'); // chest shine
      addRect(5, 16, 7, 1, '#b45309'); // bronze belt
      addRect(8, 16, 1, 1, '#fde047'); // gold buckle
      addRect(4, 11, 2, 3, '#475569'); // left pauldron
      addRect(11, 11, 2, 3, '#475569'); // right pauldron
    } else if (outfit === 'tunic_green') {
      // Green Adventurer Tunic (Like Link / Explorer)
      addRect(5, 11, 7, 5, '#15803d'); // green tunic
      addRect(6, 12, 5, 3, '#22c55e'); // tunic light
      addRect(5, 15, 7, 2, '#78350f'); // leather belt
      addRect(8, 15, 1, 2, '#f59e0b'); // gold buckle
      addRect(4, 11, 2, 3, '#166534'); // sleeves
      addRect(11, 11, 2, 3, '#166534');
    } else if (outfit === 'mage_robe') {
      // Arcane Robe (Deep Blue or Dark Plum)
      const robeColor = presetId === 'witch' ? '#581c87' : '#1e3a8a';
      const robeTrim = '#f59e0b';
      addRect(5, 11, 7, 8, robeColor);
      addRect(8, 11, 1, 8, robeTrim); // vertical gold trim
      addRect(5, 16, 7, 1, robeTrim); // belt
      addRect(4, 11, 2, 4, robeColor); // sleeves
      addRect(11, 11, 2, 4, robeColor);
    } else if (outfit === 'barbarian_fur') {
      // Bare chest with cross harness & fur
      addRect(5, 11, 7, 5, skinTone);
      addRect(5, 11, 2, 4, '#78350f'); // shoulder straps
      addRect(10, 11, 2, 4, '#78350f');
      addRect(7, 13, 3, 2, skinDark); // chest muscles
      addRect(5, 15, 7, 2, '#b45309'); // fur loincloth
    } else {
      // Leather Doublet (Rogue)
      addRect(5, 11, 7, 5, '#78350f');
      addRect(6, 12, 5, 3, '#92400e');
      addRect(5, 15, 7, 1, '#18181b'); // black belt
      addRect(8, 15, 1, 1, '#e2e8f0'); // silver buckle
    }

    // Hands
    addRect(3, 14, 2, 2, skinTone);
    addRect(12, 14, 2, 2, skinTone);

    // ==========================================
    // 4. HEAD & FACE (Rows 4-10)
    // ==========================================
    // Base Face Shape
    addRect(6, 5, 5, 6, skinTone);
    addRect(5, 6, 1, 4, skinTone); // left cheek
    addRect(11, 6, 1, 4, skinTone); // right cheek

    // Goblin / Orc Pointed Ears
    if (presetId === 'goblin') {
      addRect(3, 6, 2, 2, skinDark);
      addRect(2, 5, 2, 2, skinTone);
      addRect(12, 6, 2, 2, skinDark);
      addRect(13, 5, 2, 2, skinTone);
    }

    // Eyes
    addRect(7, 7, 1, 2, eyeColor);
    addRect(9, 7, 1, 2, eyeColor);

    // Nose & Blush
    addRect(8, 8, 1, 1, skinDark);
    addRect(6, 8, 1, 1, '#f87171');
    addRect(10, 8, 1, 1, '#f87171');

    // ==========================================
    // 5. HAIR & BEARD
    // ==========================================
    if (hairStyle === 'beard_long' || presetId === 'wizard' || presetId === 'sage') {
      // Long White / Grey Wizard Beard
      const bColor = '#f1f5f9';
      const bDark = '#cbd5e1';
      addRect(6, 9, 5, 5, bColor);
      addRect(7, 13, 3, 2, bDark);
      addRect(8, 14, 1, 2, bDark);
      // Eyebrows
      addRect(6, 6, 2, 1, bColor);
      addRect(9, 6, 2, 1, bColor);
    } else if (hairStyle === 'beard_braided' || presetId === 'dwarf') {
      // Dwarf Braided Red Beard
      addRect(5, 9, 7, 5, hairColor);
      addRect(6, 13, 5, 3, hairDark);
      addRect(7, 15, 3, 2, hairColor);
      // Metal braid clips
      addRect(6, 14, 1, 1, '#f59e0b');
      addRect(10, 14, 1, 1, '#f59e0b');
    } else if (hairStyle === 'ponytail') {
      // Brown Ponytail
      addRect(5, 4, 7, 3, hairColor);
      addRect(4, 5, 2, 5, hairColor);
      addRect(3, 7, 2, 4, hairDark); // ponytail tie
    } else if (hairStyle === 'wild') {
      // Wild Spiky Hair
      addRect(5, 3, 7, 3, hairColor);
      addRect(4, 4, 2, 4, hairColor);
      addRect(11, 4, 2, 4, hairColor);
      addRect(6, 2, 5, 2, hairDark);
    } else if (hairStyle === 'short') {
      // Classic Blonde / Brown adventurer hair
      addRect(5, 3, 7, 3, hairColor);
      addRect(5, 5, 1, 3, hairDark);
      addRect(11, 5, 1, 3, hairDark);
      addRect(7, 4, 3, 2, hairColor);
    }

    // ==========================================
    // 6. HEADWEAR & HATS
    // ==========================================
    if (headwear === 'knight_helm' || presetId === 'knight') {
      // Steel Greathelm covering face
      addRect(5, 3, 7, 7, '#64748b'); // helm base
      addRect(6, 4, 5, 5, '#94a3b8'); // helm shine
      // T-shaped black visor slit
      addRect(6, 6, 5, 1, '#0f172a');
      addRect(8, 6, 1, 4, '#0f172a');
      // Red Feather Plume Crest on top
      addRect(7, 0, 3, 3, '#dc2626');
      addRect(6, 1, 2, 2, '#ef4444');
      addRect(5, 2, 2, 2, '#b91c1c');
    } else if (headwear === 'mage_hat' || presetId === 'wizard') {
      // Pointy Blue Wizard Hat
      const hatBlue = '#1e3a8a';
      const hatTrim = '#3b82f6';
      addRect(4, 4, 9, 2, hatBlue); // wide brim
      addRect(5, 2, 7, 2, hatTrim);
      addRect(6, 0, 5, 2, hatBlue);
      addRect(7, -1, 3, 2, '#60a5fa');
      addRect(8, -2, 2, 2, '#2563eb');
    } else if (headwear === 'witch_hat' || presetId === 'witch') {
      // Pointy Red/Plum Witch Hat with buckle
      const hatRed = '#991b1b';
      addRect(4, 4, 9, 2, hatRed); // brim
      addRect(5, 2, 7, 2, '#b91c1c');
      addRect(6, 0, 5, 2, hatRed);
      addRect(7, -2, 3, 2, '#7f1d1d');
      // Gold hatband buckle
      addRect(5, 3, 7, 1, '#f59e0b');
      addRect(8, 3, 1, 1, '#fef08a');
    } else if (headwear === 'ranger_hood' || presetId === 'ranger') {
      // Forest Green Archer Hood
      addRect(4, 3, 9, 5, '#166534');
      addRect(5, 2, 7, 2, '#15803d');
      addRect(5, 5, 1, 4, '#14532d');
      addRect(11, 5, 1, 4, '#14532d');
    } else if (headwear === 'crown') {
      // Gold Royal Circlet
      addRect(5, 3, 7, 2, '#f59e0b');
      addRect(6, 2, 1, 2, '#fef08a');
      addRect(8, 1, 1, 3, '#fef08a');
      addRect(10, 2, 1, 2, '#fef08a');
      addRect(8, 3, 1, 1, '#dc2626'); // Ruby gem
    }

    // ==========================================
    // 7. WEAPON / HELD ITEM
    // ==========================================
    if (heldItem === 'sword_shield' || presetId === 'knight') {
      // Left Hand: Bronze & Oak Shield
      addRect(12, 12, 4, 7, '#78350f'); // wood body
      addRect(13, 11, 3, 1, '#b45309'); // bronze rim
      addRect(13, 18, 3, 1, '#b45309');
      addRect(14, 13, 1, 5, '#fde047'); // gold center cross

      // Right Hand: Steel Longsword
      addRect(2, 10, 1, 7, '#e2e8f0'); // blade
      addRect(1, 13, 3, 1, '#94a3b8'); // crossguard
      addRect(2, 14, 1, 2, '#78350f'); // hilt
      addRect(2, 16, 1, 1, '#f59e0b'); // pommel
    } else if (heldItem === 'torch' || presetId === 'torchbearer') {
      // Flaming Torch in Hand
      addRect(13, 10, 2, 8, '#78350f'); // wooden stick
      addRect(13, 7, 2, 3, '#1c1917'); // iron bracket
      // Pixel Fire
      addRect(13, 4, 3, 3, '#ea580c'); // orange base
      addRect(14, 3, 2, 3, '#f59e0b'); // yellow core
      addRect(14, 1, 1, 2, '#ef4444'); // flame tip
      addRect(15, 2, 1, 2, '#fde047'); // spark
    } else if (heldItem === 'bow' || presetId === 'ranger') {
      // Wooden Recurve Bow & Arrow
      addRect(13, 9, 1, 10, '#92400e'); // bow stave
      addRect(14, 8, 1, 2, '#78350f'); // top tip
      addRect(14, 18, 1, 2, '#78350f'); // bottom tip
      addRect(12, 9, 1, 10, '#f8fafc'); // bowstring
      // Notched Arrow
      addRect(9, 13, 5, 1, '#451a03'); // shaft
      addRect(14, 13, 1, 1, '#cbd5e1'); // arrowhead
    } else if (heldItem === 'staff_aether' || presetId === 'wizard' || presetId === 'sage') {
      // Wizard Crystal Staff
      addRect(13, 7, 2, 14, '#78350f'); // carved staff
      addRect(13, 5, 2, 2, '#b45309'); // bronze mount
      // Glowing Aether Orb
      addRect(12, 2, 4, 3, '#38bdf8'); // sky blue orb
      addRect(13, 1, 2, 1, '#bae6fd'); // core shine
      addRect(13, 3, 2, 1, '#0284c7');
    } else if (heldItem === 'battleaxe' || presetId === 'dwarf') {
      // Heavy Double-Bitted Dwarven Battleaxe
      addRect(2, 7, 2, 14, '#78350f'); // axe haft
      addRect(1, 8, 1, 4, '#94a3b8'); // left blade
      addRect(0, 9, 1, 2, '#f8fafc'); // sharp edge
      addRect(4, 8, 1, 4, '#94a3b8'); // right blade
      addRect(5, 9, 1, 2, '#f8fafc');
    } else if (heldItem === 'dagger' || presetId === 'rogue') {
      // Stiletto Dagger
      addRect(2, 12, 2, 5, '#e2e8f0'); // silver blade
      addRect(1, 14, 4, 1, '#475569'); // guard
      addRect(2, 15, 2, 2, '#78350f'); // grip
    }

    return pixels;
  };

  const pixels = renderCharacterPixels();

  // Animation transforms
  const actionClass = 
    action === 'attack' ? 'translate-x-3 transition-transform duration-100' :
    action === 'hit' ? '-translate-x-2 brightness-150 transition-all duration-75' :
    action === 'guard' ? 'scale-95 brightness-90' :
    action === 'cast' ? '-translate-y-2' : '';

  return (
    <div 
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size * 1.3 }}
    >
      <svg
        viewBox="0 -3 17 28"
        className={`w-full h-full pixelated ${animate ? 'animate-bounce-slow' : ''} ${actionClass}`}
        style={{ shapeRendering: 'crispEdges' }}
      >
        {/* Soft Pixel Drop Shadow */}
        <ellipse cx="8.5" cy="23.5" rx="5" ry="1.5" fill="rgba(0,0,0,0.4)" />

        {/* Character Pixels */}
        {pixels.map((p, idx) => (
          <rect
            key={idx}
            x={p.x}
            y={p.y}
            width="1"
            height="1"
            fill={p.c}
          />
        ))}
      </svg>
    </div>
  );
};

// Helper function to shift brightness
function adjustBrightness(hex: string, percent: number): string {
  if (!hex || !hex.startsWith('#')) return hex || '#000000';
  let num = parseInt(hex.replace('#', ''), 16);
  if (isNaN(num)) return hex;
  let r = (num >> 16) + percent;
  let g = ((num >> 8) & 0x00ff) + percent;
  let b = (num & 0x0000ff) + percent;
  r = Math.min(255, Math.max(0, r));
  g = Math.min(255, Math.max(0, g));
  b = Math.min(255, Math.max(0, b));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}
