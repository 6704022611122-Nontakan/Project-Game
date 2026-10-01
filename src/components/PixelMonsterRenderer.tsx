import React from 'react';
import { Enemy, StatusEffect } from '../types/game';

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

  // Render 24x24 pixel grid for monsters
  const renderMonsterPixels = () => {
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

    const id = enemy.id;

    // 1. SHADOW WOLF / BLOODFANG ALPHA
    if (id === 'shadow_wolf' || id === 'bloodfang_alpha' || enemy.behaviorType === 'wolf') {
      const isAlpha = id === 'bloodfang_alpha';
      const furDark = isAlpha ? '#7f1d1d' : '#1e1b4b';
      const furMain = isAlpha ? '#dc2626' : '#312e81';
      const furLight = isAlpha ? '#ef4444' : '#4338ca';
      const eyeColor = isAlpha ? '#fef08a' : '#c084fc';
      const fangColor = '#f8fafc';

      // Paws / Feet (Rows 18-22)
      addRect(4, 19, 3, 4, furDark);
      addRect(8, 20, 3, 3, furDark);
      addRect(14, 19, 3, 4, furDark);
      addRect(18, 20, 3, 3, furDark);
      // Claws
      addRect(3, 22, 2, 1, '#64748b');
      addRect(13, 22, 2, 1, '#64748b');

      // Body (Rows 12-18)
      addRect(5, 12, 13, 7, furMain);
      addRect(7, 13, 9, 5, furLight);
      // Shadow bristle spine
      addRect(6, 10, 2, 3, furDark);
      addRect(9, 9, 2, 4, furDark);
      addRect(12, 10, 2, 3, furDark);
      addRect(15, 11, 2, 3, furDark);

      // Tail (swirling shadow)
      addRect(2, 11, 3, 5, furDark);
      addRect(1, 9, 2, 4, furMain);
      addRect(0, 7, 2, 3, furLight);

      // Head & Snout (Rows 8-15)
      addRect(14, 8, 7, 7, furMain);
      addRect(19, 11, 4, 4, furDark); // Snout
      addRect(20, 10, 3, 2, furMain);
      addRect(22, 11, 2, 1, '#0f172a'); // Nose

      // Snarling Jaws & Fangs
      addRect(19, 14, 4, 1, '#450a0a');
      addRect(20, 13, 1, 2, fangColor); // Upper fang
      addRect(22, 14, 1, 1, fangColor);

      // Ears (Rows 5-8)
      addRect(15, 5, 2, 4, furDark);
      addRect(18, 6, 2, 3, furDark);

      // Glowing Eyes
      addRect(17, 10, 2, 1, eyeColor);
      addRect(17, 9, 1, 1, '#ffffff');
    }

    // 2. GOBLIN HUNTER
    else if (id === 'goblin_hunter' || enemy.behaviorType === 'goblin') {
      const skinGreen = '#22c55e';
      const skinDark = '#15803d';
      const clothBrown = '#78350f';
      const clothDark = '#451a03';

      // Bare Feet (Rows 20-22)
      addRect(7, 20, 3, 2, skinDark);
      addRect(13, 20, 3, 2, skinDark);

      // Ragged Legs & Loincloth (Rows 16-20)
      addRect(8, 17, 2, 3, skinGreen);
      addRect(13, 17, 2, 3, skinGreen);
      addRect(6, 14, 11, 4, clothBrown);
      addRect(8, 17, 7, 2, clothDark);

      // Torso (Rows 11-15)
      addRect(7, 10, 9, 5, skinGreen);
      addRect(8, 11, 7, 3, skinDark);
      // Crossbones harness
      addRect(7, 10, 2, 4, clothDark);
      addRect(14, 10, 2, 4, clothDark);
      addRect(10, 12, 3, 1, '#e2e8f0'); // bone trinket

      // Head & Big Ears (Rows 4-10)
      addRect(8, 4, 7, 6, skinGreen);
      addRect(9, 5, 5, 4, '#4ade80');
      // Huge Pointed Goblin Ears
      addRect(4, 5, 4, 3, skinDark);
      addRect(2, 4, 3, 2, skinGreen);
      addRect(15, 5, 4, 3, skinDark);
      addRect(18, 4, 3, 2, skinGreen);

      // Big yellow eyes & wicked grin
      addRect(9, 6, 2, 2, '#fde047');
      addRect(12, 6, 2, 2, '#fde047');
      addRect(10, 6, 1, 1, '#000000');
      addRect(13, 6, 1, 1, '#000000');
      // Sharp yellow tooth
      addRect(10, 9, 3, 1, '#450a0a');
      addRect(11, 8, 1, 2, '#fef08a');

      // Barbed Jagged Bone Spear (Held weapon)
      addRect(18, 3, 1, 19, '#78350f'); // wooden shaft
      addRect(17, 1, 3, 3, '#e2e8f0'); // spearhead
      addRect(18, 0, 1, 2, '#ffffff'); // tip
      addRect(16, 2, 2, 1, '#94a3b8'); // barb
    }

    // 3. FACELESS KNIGHT
    else if (id === 'faceless_knight' || enemy.behaviorType === 'knight') {
      const ironDark = '#0f172a';
      const ironMid = '#334155';
      const ironLight = '#64748b';
      const glowRed = '#ef4444';

      // Armored Boots (Rows 19-22)
      addRect(6, 19, 4, 3, ironDark);
      addRect(13, 19, 4, 3, ironDark);

      // Greaves & Tassets (Rows 15-19)
      addRect(7, 16, 3, 3, ironMid);
      addRect(13, 16, 3, 3, ironMid);
      addRect(6, 14, 11, 3, ironDark);

      // Cuirass / Black Plate (Rows 9-14)
      addRect(5, 9, 13, 6, ironDark);
      addRect(7, 10, 9, 4, ironMid);
      addRect(6, 9, 3, 4, ironLight); // left pauldron
      addRect(14, 9, 3, 4, ironLight); // right pauldron

      // Spiked Greathelm (Rows 3-9)
      addRect(7, 3, 9, 7, ironDark);
      addRect(8, 4, 7, 5, ironMid);
      // Horns on Helm
      addRect(5, 2, 2, 3, ironLight);
      addRect(16, 2, 2, 3, ironLight);
      addRect(4, 1, 2, 2, ironMid);
      addRect(17, 1, 2, 2, ironMid);

      // Glowing Cursed Red Eye Slit inside hollow visor
      addRect(8, 6, 7, 1, '#000000');
      addRect(9, 6, 2, 1, glowRed);
      addRect(12, 6, 2, 1, glowRed);

      // Corrupted Greatsword
      addRect(19, 4, 2, 16, '#94a3b8');
      addRect(18, 14, 4, 2, '#475569'); // crossguard
      addRect(19, 16, 2, 4, '#1e1b4b'); // hilt
      addRect(19, 7, 2, 6, '#a855f7'); // purple aura
    }

    // 4. HOLLOW WARDEN (BOSS)
    else if (id === 'hollow_warden' || (enemy.isBoss && enemy.behaviorType === 'boss')) {
      const stoneMain = '#1e293b';
      const stoneDark = '#0f172a';
      const stoneLight = '#475569';
      const aetherCyan = '#06b6d4';
      const aetherGlow = '#67e8f9';

      // Heavy Stone Pillar Legs (Rows 18-22)
      addRect(5, 18, 5, 4, stoneDark);
      addRect(13, 18, 5, 4, stoneDark);
      addRect(6, 19, 3, 3, stoneMain);
      addRect(14, 19, 3, 3, stoneMain);

      // Colossal Stone Body (Rows 9-18)
      addRect(4, 9, 15, 9, stoneDark);
      addRect(6, 10, 11, 7, stoneMain);
      addRect(8, 11, 7, 5, stoneLight);

      // Massive Stone Pauldrons
      addRect(2, 7, 5, 5, stoneLight);
      addRect(16, 7, 5, 5, stoneLight);
      addRect(1, 8, 2, 3, stoneDark);
      addRect(20, 8, 2, 3, stoneDark);

      // Ancient Crown / Head (Rows 3-8)
      addRect(7, 3, 9, 6, stoneDark);
      addRect(8, 4, 7, 4, stoneMain);
      // Horned Crown Crest
      addRect(6, 1, 2, 3, stoneLight);
      addRect(10, 0, 3, 3, stoneLight);
      addRect(15, 1, 2, 3, stoneLight);

      // Glowing Aether Core & Eye Runes
      addRect(9, 12, 5, 4, aetherCyan);
      addRect(10, 13, 3, 2, aetherGlow);
      addRect(8, 6, 2, 1, aetherGlow); // Eyes
      addRect(13, 6, 2, 1, aetherGlow);

      // Floating Aether Crystal Shards
      addRect(1, 4, 2, 3, aetherCyan);
      addRect(21, 5, 2, 3, aetherCyan);
      addRect(0, 14, 2, 3, aetherCyan);
      addRect(22, 13, 2, 3, aetherCyan);
    }

    // 5. CULTIST INFILTRATOR
    else if (id === 'cultist_infiltrator' || enemy.behaviorType === 'cultist') {
      const robeDark = '#3b0764';
      const robeMain = '#581c87';
      const robeLight = '#7e22ce';
      const voidPurple = '#c084fc';

      // Robe Hem / Base (Rows 18-22)
      addRect(6, 18, 11, 4, robeDark);
      addRect(8, 19, 7, 3, robeMain);

      // Torso / Robes (Rows 10-18)
      addRect(6, 10, 11, 9, robeMain);
      addRect(8, 11, 7, 7, robeLight);
      // Golden Eclipse Amulet
      addRect(10, 12, 3, 3, '#f59e0b');
      addRect(11, 13, 1, 1, '#fde047');

      // Deep Cowled Hood (Rows 3-10)
      addRect(7, 3, 9, 8, robeDark);
      addRect(8, 4, 7, 6, robeMain);
      // Dark hollow face with piercing violet eyes
      addRect(8, 6, 7, 4, '#0f051d');
      addRect(9, 7, 1, 1, voidPurple);
      addRect(13, 7, 1, 1, voidPurple);

      // Floating Void Orb in left hand
      addRect(2, 11, 4, 4, '#2e1065');
      addRect(3, 12, 2, 2, voidPurple);
      addRect(3, 11, 2, 1, '#f3e8ff');

      // Curved Ritual Dagger in right hand
      addRect(18, 9, 2, 8, '#e2e8f0');
      addRect(17, 12, 3, 1, '#f59e0b');
    }

    // 6. FROST DRAKE
    else if (id === 'frost_drake') {
      const iceDark = '#0369a1';
      const iceMain = '#0ea5e9';
      const iceLight = '#38bdf8';
      const iceWhite = '#e0f2fe';

      // Dragon Claws (Rows 19-22)
      addRect(5, 19, 4, 3, iceDark);
      addRect(14, 19, 4, 3, iceDark);
      addRect(4, 21, 2, 1, iceWhite);
      addRect(13, 21, 2, 1, iceWhite);

      // Scaled Body (Rows 11-19)
      addRect(6, 11, 11, 8, iceDark);
      addRect(7, 12, 9, 6, iceMain);
      addRect(8, 13, 7, 4, iceLight);

      // Frost Dragon Wings (Spanned Left and Right)
      addRect(1, 6, 5, 8, iceMain);
      addRect(0, 5, 3, 4, iceLight);
      addRect(17, 6, 5, 8, iceMain);
      addRect(20, 5, 3, 4, iceLight);

      // Dragon Head & Snout (Rows 4-11)
      addRect(8, 4, 7, 7, iceMain);
      addRect(6, 7, 5, 4, iceLight); // Snout
      addRect(5, 8, 2, 2, iceDark);

      // Ice Spiked Horns
      addRect(12, 1, 2, 4, iceWhite);
      addRect(14, 2, 2, 3, iceWhite);

      // Glowing Frosted Cyan Eye
      addRect(9, 6, 2, 1, '#ffffff');

      // Frosted Tail (Curving Right)
      addRect(16, 15, 4, 3, iceDark);
      addRect(19, 13, 3, 3, iceMain);
      addRect(21, 11, 2, 3, iceWhite);
    }

    // 7. STONE GOLEM / RUNEGOLEM
    else if (id === 'stone_golem') {
      const stoneDark = '#44403c';
      const stoneMid = '#78716c';
      const stoneLight = '#a8a29e';
      const runeYellow = '#eab308';

      // Stone Pillar Legs (Rows 17-22)
      addRect(6, 17, 4, 5, stoneDark);
      addRect(13, 17, 4, 5, stoneDark);

      // Massive Block Torso (Rows 8-17)
      addRect(5, 8, 13, 9, stoneDark);
      addRect(6, 9, 11, 7, stoneMid);
      addRect(8, 10, 7, 5, stoneLight);

      // Heavy Boulder Shoulders
      addRect(3, 7, 4, 5, stoneLight);
      addRect(16, 7, 4, 5, stoneLight);

      // Head Block with Runes
      addRect(8, 3, 7, 6, stoneDark);
      addRect(9, 4, 5, 4, stoneMid);

      // Glowing Yellow Runic Eyes & Chest Rune
      addRect(9, 5, 1, 1, runeYellow);
      addRect(13, 5, 1, 1, runeYellow);
      addRect(10, 11, 3, 3, runeYellow);
      addRect(11, 10, 1, 5, '#fef08a');
    }

    // 8. MALAKOR THE VOID SEEKER (BOSS)
    else if (id === 'malakor_void_seeker') {
      const voidDark = '#1e1035';
      const voidMid = '#3b0764';
      const voidBright = '#9333ea';
      const glowNeon = '#d8b4fe';

      // Levitating Robe hem
      addRect(7, 18, 9, 4, voidDark);
      addRect(8, 19, 7, 2, voidMid);

      // Arch-Mage Robes (Rows 9-18)
      addRect(6, 9, 11, 9, voidDark);
      addRect(8, 10, 7, 7, voidMid);
      addRect(9, 11, 5, 5, voidBright);

      // Demonic Horned Cowl (Rows 1-9)
      addRect(7, 3, 9, 7, voidDark);
      addRect(8, 4, 7, 5, voidMid);
      // Upward Curved Void Horns
      addRect(5, 1, 2, 4, glowNeon);
      addRect(4, 0, 2, 2, '#ffffff');
      addRect(16, 1, 2, 4, glowNeon);
      addRect(17, 0, 2, 2, '#ffffff');

      // Piercing Eyes
      addRect(9, 6, 2, 1, glowNeon);
      addRect(12, 6, 2, 1, glowNeon);

      // Orbiting Dark Cosmic Spheres
      addRect(1, 7, 4, 4, voidBright);
      addRect(2, 8, 2, 2, '#ffffff');
      addRect(18, 12, 4, 4, voidBright);
      addRect(19, 13, 2, 2, '#ffffff');
      addRect(10, 21, 3, 3, voidMid);
    }

    // 9. DUNGEON MIMIC
    else if (id === 'dungeon_mimic') {
      const chestWood = '#78350f';
      const chestBrass = '#d97706';
      const toothWhite = '#f8fafc';
      const tonguePurple = '#a855f7';

      // Chest Base (Rows 12-21)
      addRect(4, 12, 15, 9, chestWood);
      addRect(3, 13, 1, 7, chestBrass);
      addRect(19, 13, 1, 7, chestBrass);
      addRect(4, 20, 15, 1, chestBrass);

      // Open Lid Tilted Back (Rows 4-11)
      addRect(4, 4, 15, 7, chestWood);
      addRect(4, 4, 15, 2, chestBrass);
      addRect(10, 7, 3, 2, '#fde047'); // brass lock clasp

      // Dark Interior Mouth & Sharp Teeth
      addRect(5, 11, 13, 2, '#450a0a');
      // Teeth
      addRect(5, 10, 2, 2, toothWhite);
      addRect(8, 10, 2, 2, toothWhite);
      addRect(11, 10, 2, 2, toothWhite);
      addRect(14, 10, 2, 2, toothWhite);
      addRect(6, 12, 2, 2, toothWhite);
      addRect(9, 12, 2, 2, toothWhite);
      addRect(13, 12, 2, 2, toothWhite);

      // Long Purple Serpentine Tongue
      addRect(10, 13, 3, 5, tonguePurple);
      addRect(12, 17, 3, 3, tonguePurple);
      addRect(14, 19, 2, 2, '#c084fc');

      // Creepy Red Monster Eyes on Lid
      addRect(7, 6, 2, 2, '#ef4444');
      addRect(14, 6, 2, 2, '#ef4444');
      addRect(8, 6, 1, 1, '#ffffff');
      addRect(15, 6, 1, 1, '#ffffff');
    }

    // 10. FROST SPIDER
    else if (id === 'frost_spider') {
      const spiderBody = '#0f172a';
      const spiderIce = '#38bdf8';
      const eyeCyan = '#67e8f9';

      // 8 Spidery Spiked Legs (Rows 8-22)
      // Left Legs
      addRect(1, 10, 5, 2, spiderIce);
      addRect(0, 12, 2, 8, spiderBody);
      addRect(2, 13, 4, 2, spiderIce);
      addRect(1, 15, 2, 6, spiderBody);
      addRect(3, 16, 4, 2, spiderIce);
      addRect(2, 18, 2, 4, spiderBody);
      // Right Legs
      addRect(18, 10, 5, 2, spiderIce);
      addRect(22, 12, 2, 8, spiderBody);
      addRect(18, 13, 4, 2, spiderIce);
      addRect(21, 15, 2, 6, spiderBody);
      addRect(17, 16, 4, 2, spiderIce);
      addRect(20, 18, 2, 4, spiderBody);

      // Cephalothorax & Abdomen (Rows 8-18)
      addRect(8, 6, 8, 7, spiderBody);
      addRect(7, 13, 10, 8, '#1e293b');
      addRect(9, 14, 6, 6, spiderIce); // Ice crystal pattern on abdomen

      // Cluster of 6 Glowing Cyan Eyes
      addRect(9, 8, 2, 1, eyeCyan);
      addRect(13, 8, 2, 1, eyeCyan);
      addRect(10, 10, 1, 1, eyeCyan);
      addRect(13, 10, 1, 1, eyeCyan);
      // Chelicerae & Fangs
      addRect(10, 12, 1, 2, '#ffffff');
      addRect(13, 12, 1, 2, '#ffffff');
    }

    // 11. SKELETON WARRIOR
    else if (id === 'skeleton_warrior') {
      const boneWhite = '#e2e8f0';
      const boneShadow = '#94a3b8';
      const rustyIron = '#78350f';

      // Skeletal Legs (Rows 17-22)
      addRect(7, 17, 2, 5, boneWhite);
      addRect(13, 17, 2, 5, boneWhite);
      addRect(6, 21, 3, 1, boneShadow);
      addRect(13, 21, 3, 1, boneShadow);

      // Ribcage & Pelvis (Rows 11-17)
      addRect(8, 11, 6, 6, '#0f172a');
      addRect(8, 11, 6, 1, boneWhite); // rib 1
      addRect(8, 13, 6, 1, boneWhite); // rib 2
      addRect(8, 15, 6, 1, boneWhite); // rib 3
      addRect(10, 11, 2, 6, boneWhite); // spine

      // Skull (Rows 4-10)
      addRect(8, 4, 7, 6, boneWhite);
      addRect(9, 9, 5, 2, boneShadow); // Jaw
      // Glowing Red Eye Sockets
      addRect(9, 6, 2, 2, '#000000');
      addRect(12, 6, 2, 2, '#000000');
      addRect(9, 6, 1, 1, '#ef4444');
      addRect(13, 6, 1, 1, '#ef4444');

      // Cracked Iron Shield in Left Hand
      addRect(2, 9, 5, 10, '#475569');
      addRect(3, 10, 3, 8, '#64748b');
      addRect(4, 13, 1, 2, '#f59e0b'); // boss

      // Rusted Scimitar in Right Hand
      addRect(18, 5, 2, 14, rustyIron);
      addRect(17, 13, 4, 1, '#475569'); // crossguard
    }

    // 12. SHADOW ASSASSIN
    else if (id === 'shadow_assassin') {
      const hoodDark = '#18181b';
      const clothPurple = '#581c87';
      const eyeRed = '#ef4444';

      // Boots & Legs
      addRect(7, 18, 3, 4, hoodDark);
      addRect(13, 18, 3, 4, hoodDark);
      addRect(7, 15, 9, 3, clothPurple);

      // Torso / Leather Doublet
      addRect(6, 10, 11, 6, hoodDark);
      addRect(8, 11, 7, 4, clothPurple);

      // Ninja Mask & Cowl
      addRect(7, 4, 9, 7, hoodDark);
      addRect(6, 6, 11, 2, '#b91c1c'); // Red headband
      // Piercing Red Eyes in slit
      addRect(9, 7, 2, 1, eyeRed);
      addRect(12, 7, 2, 1, eyeRed);

      // Dual Serrated Daggers
      addRect(3, 8, 2, 9, '#e2e8f0');
      addRect(18, 8, 2, 9, '#e2e8f0');
      addRect(2, 12, 4, 1, '#7f1d1d'); // poison drip
      addRect(17, 12, 4, 1, '#7f1d1d');
    }

    // 13. MAGMA FIEND
    else if (id === 'magma_fiend') {
      const moltenRed = '#dc2626';
      const magmaOrange = '#ea580c';
      const lavaYellow = '#fde047';
      const crustChar = '#292524';

      // Fiery Base / Legs
      addRect(6, 18, 4, 4, crustChar);
      addRect(13, 18, 4, 4, crustChar);
      addRect(7, 19, 2, 2, lavaYellow);
      addRect(14, 19, 2, 2, lavaYellow);

      // Molten Torso
      addRect(5, 9, 13, 9, moltenRed);
      addRect(6, 10, 11, 7, magmaOrange);
      addRect(8, 12, 7, 4, lavaYellow);
      addRect(6, 11, 3, 3, crustChar); // rocky pauldron
      addRect(14, 11, 3, 3, crustChar);

      // Fiery Head & Horns
      addRect(7, 3, 9, 7, moltenRed);
      addRect(8, 4, 7, 5, magmaOrange);
      // Flame Horns
      addRect(5, 1, 2, 3, lavaYellow);
      addRect(16, 1, 2, 3, lavaYellow);
      addRect(4, 0, 2, 2, '#ffffff');
      addRect(17, 0, 2, 2, '#ffffff');

      // Blazing Yellow Eyes & Mouth
      addRect(9, 6, 2, 1, lavaYellow);
      addRect(12, 6, 2, 1, lavaYellow);
      addRect(10, 8, 3, 1, '#ffffff');
    }

    // 14. ABYSSAL NECROMANCER
    else if (id === 'abyssal_necromancer') {
      const robeDark = '#064e3b';
      const robeLight = '#047857';
      const skullWhite = '#f1f5f9';
      const soulGreen = '#4ade80';

      // Robe Hem
      addRect(6, 18, 11, 4, robeDark);

      // Robe Body
      addRect(7, 10, 9, 9, robeDark);
      addRect(8, 11, 7, 7, robeLight);

      // Goat Horned Skull Cowl
      addRect(7, 4, 9, 7, skullWhite);
      addRect(5, 2, 3, 3, '#334155'); // left horn
      addRect(15, 2, 3, 3, '#334155'); // right horn
      // Glowing green soul eyes
      addRect(9, 7, 2, 1, soulGreen);
      addRect(12, 7, 2, 1, soulGreen);

      // Bone Staff with hovering soul flame
      addRect(19, 4, 2, 17, skullWhite);
      addRect(18, 1, 4, 4, soulGreen);
      addRect(19, 2, 2, 2, '#ffffff');
    }

    // 15. CAVERN SLIME (สไลม์กรด)
    else if (id === 'cavern_slime' || enemy.behaviorType === 'slime') {
      const slimeDark = '#15803d';
      const slimeMain = '#22c55e';
      const slimeLight = '#86efac';
      const acidBubble = '#fef08a';

      // Base puddle
      addRect(4, 18, 16, 4, slimeDark);
      addRect(5, 17, 14, 4, slimeMain);
      // Jelly Dome
      addRect(6, 12, 12, 6, slimeMain);
      addRect(8, 9, 8, 4, slimeMain);
      addRect(9, 7, 6, 3, slimeLight);
      // Highlight glow
      addRect(8, 10, 3, 2, '#ffffff');
      // Googly / Acid eyes
      addRect(8, 13, 2, 2, '#ffffff');
      addRect(13, 13, 2, 2, '#ffffff');
      add(9, 14, '#0f172a');
      add(14, 14, '#0f172a');
      // Dissolving bubbles
      add(5, 15, acidBubble);
      add(17, 16, acidBubble);
      add(11, 8, acidBubble);
    }

    // 16. BONE ARCHER (พลธนูโครงกระดูก)
    else if (id === 'bone_archer' || enemy.behaviorType === 'archer') {
      const bone = '#e2e8f0';
      const boneDark = '#64748b';
      const bowWood = '#78350f';
      const bowString = '#cbd5e1';
      const eyeRed = '#ef4444';

      // Legs
      addRect(8, 17, 2, 5, bone);
      addRect(13, 17, 2, 5, bone);
      // Ribcage
      addRect(8, 10, 7, 6, boneDark);
      addRect(9, 10, 5, 1, bone);
      addRect(9, 12, 5, 1, bone);
      addRect(9, 14, 5, 1, bone);
      // Skull
      addRect(9, 3, 6, 6, bone);
      add(10, 5, eyeRed); // glowing socket
      add(13, 5, eyeRed);
      addRect(10, 8, 4, 1, boneDark); // teeth
      // Bone Bow
      addRect(2, 4, 2, 14, bowWood);
      add(3, 4, bowString);
      add(3, 17, bowString);
      add(4, 11, bowString);
      // Arrow
      addRect(3, 11, 8, 1, '#f59e0b');
      add(2, 11, '#ffffff'); // arrowhead
    }

    // 17. CAVE TROLL (โทรลล์ถ้ำยักษ์)
    else if (id === 'cave_troll' || enemy.behaviorType === 'troll') {
      const skin = '#4d7c0f';
      const skinDark = '#365314';
      const stoneClub = '#57534e';
      const loincloth = '#78350f';

      // Massive legs
      addRect(5, 16, 5, 6, skinDark);
      addRect(13, 16, 5, 6, skinDark);
      // Loincloth
      addRect(8, 14, 7, 4, loincloth);
      // Huge hulking torso
      addRect(4, 7, 15, 8, skin);
      addRect(6, 8, 11, 6, '#65a30d');
      // Troll head & tusked jaw
      addRect(7, 2, 9, 6, skin);
      add(8, 4, '#fef08a'); // eyes
      add(13, 4, '#fef08a');
      add(8, 6, '#f8fafc'); // tusks pointing up
      add(14, 6, '#f8fafc');
      // Colossal Stone Club
      addRect(18, 3, 4, 12, stoneClub);
      addRect(19, 15, 2, 6, '#451a03'); // handle
    }

    // 18. SCREECH HARPY (ฮาร์ปี้พายุ)
    else if (id === 'screech_harpy' || enemy.behaviorType === 'harpy') {
      const featherDark = '#1e1b4b';
      const featherLight = '#3b82f6';
      const talon = '#eab308';
      const hair = '#a855f7';

      // Bird Talons
      addRect(7, 19, 3, 3, talon);
      addRect(13, 19, 3, 3, talon);
      // Feathery body
      addRect(7, 11, 9, 7, featherDark);
      addRect(8, 12, 7, 5, featherLight);
      // Wings spread
      addRect(1, 8, 6, 8, featherDark);
      addRect(2, 9, 5, 5, featherLight);
      addRect(16, 8, 6, 8, featherDark);
      addRect(16, 9, 5, 5, featherLight);
      // Harpy Head & Crown
      addRect(9, 4, 5, 6, '#fed7aa');
      addRect(8, 2, 7, 3, hair);
      add(10, 6, '#dc2626'); // red eyes
      add(12, 6, '#dc2626');
      add(11, 7, talon); // beak
    }

    // 19. ANCIENT LICH (ลิชโบราณ)
    else if (id === 'ancient_lich' || enemy.behaviorType === 'lich') {
      const cloakDark = '#311042';
      const cloakTrim = '#7e22ce';
      const skull = '#e2e8f0';
      const soulCyan = '#06b6d4';

      // Floating ragged cloak
      addRect(6, 15, 11, 7, cloakDark);
      add(5, 18, cloakDark);
      add(17, 19, cloakDark);
      addRect(7, 9, 9, 7, cloakTrim);
      // Golden phylactery chain
      addRect(8, 11, 7, 1, '#f59e0b');
      // Horned Crown Skull
      addRect(8, 3, 7, 6, skull);
      add(9, 5, soulCyan); // burning soul eyes
      add(13, 5, soulCyan);
      add(9, 4, '#ffffff');
      add(13, 4, '#ffffff');
      // Floating glowing runes
      add(3, 7, soulCyan);
      add(20, 7, soulCyan);
      add(4, 12, '#a855f7');
      add(19, 13, '#a855f7');
    }

    // 20. OBSIDIAN BASILISK (บาซิลิสก์เกล็ดดำ)
    else if (id === 'poisonous_basilisk' || enemy.behaviorType === 'basilisk') {
      const scaleDark = '#064e3b';
      const scaleLight = '#059669';
      const frill = '#10b981';
      const petrifyEye = '#a855f7';

      // Reptilian 6 legs
      addRect(3, 19, 3, 3, scaleDark);
      addRect(8, 20, 3, 2, scaleDark);
      addRect(13, 20, 3, 2, scaleDark);
      addRect(17, 19, 3, 3, scaleDark);
      // Low armored serpentine body
      addRect(4, 13, 15, 6, scaleDark);
      addRect(6, 14, 11, 4, scaleLight);
      // Spiny Crest / Frill
      add(6, 11, frill);
      add(9, 10, frill);
      add(12, 10, frill);
      add(15, 11, frill);
      // Snout & Petrifying Gaze
      addRect(16, 10, 6, 6, scaleDark);
      addRect(17, 11, 4, 4, scaleLight);
      addRect(19, 12, 2, 2, petrifyEye);
      add(20, 12, '#ffffff'); // bright glint
    }

    // Default Fallback Monster
    else {
      addRect(6, 6, 11, 12, enemy.themeColor || '#ef4444');
      addRect(8, 8, 2, 2, '#ffffff');
      addRect(13, 8, 2, 2, '#ffffff');
    }

    return pixels;
  };

  const pixels = renderMonsterPixels();

  return (
    <div 
      className={`relative flex items-center justify-center select-none ${className} ${
        animate && !isFrozen ? 'animate-bounce-slow' : ''
      } ${isHit ? 'animate-shake' : ''}`}
      style={{ width: size, height: size }}
    >
      {/* Monster SVG Canvas */}
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        className={`pixelated ${isFrozen ? 'brightness-90 contrast-125' : ''}`}
        style={{
          filter: isHit ? 'drop-shadow(0 0 12px #ef4444) brightness(1.5)' : undefined
        }}
      >
        {pixels.map((p, idx) => (
          <rect key={idx} x={p.x} y={p.y} width={1} height={1} fill={p.c} />
        ))}
      </svg>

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
