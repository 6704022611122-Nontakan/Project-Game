/** Face portraits at 64 x 64, painted from a short description of the person. */

import { PixelCharacterConfig } from '../types/game';
import { Surface, mix, shade } from './surface';
import { ARMOR_LOOKS, ArmorStyle } from './figures';
import { CHARM_LOOKS, Hat, HAT_LOOKS } from './worn';

export interface Face {
  skin: string;
  hair: PixelCharacterConfig['hairStyle'];
  hairColor: string;
  hat?: PixelCharacterConfig['headwear'] | 'hood' | 'cap' | 'steel' | 'circlet';
  hatColor?: string;
  /** What a steel helmet carries. */
  crest?: 'plume' | 'horns' | 'wings';
  /** Colours of real clothes, in place of the outfit's own. */
  cloth?: string;
  cape?: string;
  outfit: PixelCharacterConfig['outfit'] | 'rags' | 'velvet';
  eyes?: string;
  feature?: PixelCharacterConfig['feature'];
  soft?: boolean;
  old?: boolean;
  scar?: boolean;
  glow?: boolean;
  back?: string;
}

const CLOTH: Record<Face['outfit'], string> = {
  plate_armor: '#74839a', tunic_green: '#2f7d46', mage_robe: '#2b468f', leather_doublet: '#7a4a28',
  barbarian_fur: '#6b4a30', rags: '#4a4440', velvet: '#5c1f3f'
};

export function paintPortrait(s: Surface, f: Face) {
  const cx = 32, skin = f.skin, eyes = f.eyes || '#3a5a8a', cloth = f.cloth || CLOTH[f.outfit];
  const back = f.back || '#26304c';
  s.sky([shade(back, -0.55), back, shade(back, -0.35)], 0, 64);
  s.glow(22, 20, 34, shade(back, 0.35), 0.8);

  // Hair behind the head
  const hair = f.hairColor, hairD = shade(hair, -0.35), hairL = shade(hair, 0.28);
  if (f.hair === 'ponytail' || (f.soft && f.hair !== 'bald')) {
    for (let y = 16; y < 54; y++) { const k = (y - 16) / 38, half = 16 + Math.sin(k * 3) * 2.5; s.rect(cx - half, y, half * 2, 1, hairD); s.rect(cx - half, y, 3, 1, hair); }
  }
  if (f.hair === 'wild') for (let i = 0; i < 13; i++) { const a = Math.PI + (i / 12) * Math.PI; s.poly([[cx + Math.cos(a - 0.2) * 13, 26 + Math.sin(a - 0.2) * 13], [cx + Math.cos(a) * (20 + (i % 3) * 3), 26 + Math.sin(a) * (20 + (i % 3) * 3)], [cx + Math.cos(a + 0.2) * 13, 26 + Math.sin(a + 0.2) * 13]], i < 6 ? hair : hairD); }

  // Shoulders
  for (let y = 50; y < 64; y++) { const half = 13 + (y - 50) * 1.25 + (f.outfit === 'plate_armor' ? 4 : 0); s.rect(cx - half, y, half * 2, 1, cloth); s.rect(cx - half, y, half * 0.6, 1, shade(cloth, 0.16)); s.rect(cx + half * 0.45, y, half * 0.55, 1, shade(cloth, -0.25)); }
  if (f.cape) for (let y = 49; y < 64; y++) { const half = 15 + (y - 49) * 1.5; s.rect(cx - half, y, 9, 1, f.cape); s.rect(cx + half - 9, y, 9, 1, shade(f.cape, -0.25)); if (y < 53) s.rect(cx - half, y, half * 2, 1, shade(f.cape, 0.12)); }
  s.rect(cx - 6, 42, 12, 11, shade(skin, -0.28)); s.rect(cx - 6, 42, 4, 11, shade(skin, -0.12));
  if (f.outfit === 'plate_armor') { [14, 50].forEach(x => { s.disc(x, 56, 8, shade(cloth, x < 32 ? 0.18 : -0.18)); s.disc(x - 2, 54, 3, shade(cloth, x < 32 ? 0.5 : 0.1)); s.disc(x, 56, 1, '#d9a441'); }); s.rect(cx - 9, 50, 18, 3, shade(cloth, 0.3)); s.rect(cx - 1, 53, 3, 11, shade(cloth, -0.35)); }
  else if (f.outfit === 'mage_robe' || f.outfit === 'velvet') { s.poly([[cx - 10, 50], [cx, 62], [cx + 10, 50], [cx + 14, 50], [cx, 64], [cx - 14, 50]], '#d9a441'); s.disc(cx, 61, 2, f.outfit === 'velvet' ? '#e04a5a' : '#7de8ff'); }
  else if (f.outfit === 'barbarian_fur') for (let i = 0; i < 40; i++) s.rect(8 + ((i * 17) % 48), 50 + ((i * 7) % 7), 2, 3, i % 2 ? '#8a6544' : '#4a3220');
  else { s.poly([[cx - 9, 50], [cx, 60], [cx + 9, 50]], shade(cloth, -0.35)); s.rect(cx - 1, 58, 2, 6, shade(cloth, -0.5)); }

  // Head
  const half = (y: number) => {
    if (y < 24) return 12.5 * Math.sqrt(Math.max(0, 1 - ((24 - y) / 13) ** 2));
    if (y < 36) return 12.5 - (y - 24) * 0.06;
    return Math.max(f.soft ? 3.5 : 5, 11.8 - ((y - 36) / 10) ** 1.5 * (f.soft ? 8.6 : 6.6));
  };
  // Ears
  const ear = f.feature === 'elf' ? 9 : 4;
  s.poly([[cx - 12, 28], [cx - 12 - ear, 28 - ear * 0.7], [cx - 11, 35]], shade(skin, 0.05)); s.poly([[cx + 12, 28], [cx + 12 + ear, 28 - ear * 0.7], [cx + 11, 35]], shade(skin, -0.3));
  for (let y = 11; y <= 46; y++) {
    const h = half(y);
    s.rect(cx - h, y, h * 2, 1, skin);
    s.rect(cx - h, y, Math.max(1, h * 0.35), 1, shade(skin, 0.1));
    s.rect(cx + h * 0.5, y, h * 0.5, 1, shade(skin, -0.15));
    s.rect(cx + h - 2, y, 2, 1, shade(skin, -0.32));
  }
  s.rect(cx - 5, 45, 10, 2, shade(skin, -0.25));
  if (f.feature === 'scales') for (let i = 0; i < 26; i++) { const x = 22 + ((i * 11) % 21), y = 16 + ((i * 7) % 26); s.rect(x, y, 2, 1, shade(skin, i % 2 ? 0.25 : -0.3)); }

  // Eyes, brows, nose, mouth
  const brow = f.hair === 'bald' ? shade(skin, -0.5) : f.old ? '#e2e8f0' : hairD;
  [[cx - 9, 1], [cx + 3, -1]].forEach(([x, dir]) => {
    s.rect(x, 28, 6, 1, '#1c1420'); s.rect(x, 29, 6, 3, '#f2f0ea'); s.rect(x + 2, 29, 3, 3, eyes); s.rect(x + 3, 29, 1, 3, shade(eyes, -0.6)); s.px(x + 2, 29, '#ffffff');
    s.rect(x, 32, 6, 1, shade(skin, -0.3));
    if (f.soft) { s.px(dir > 0 ? x - 1 : x + 6, 27, '#1c1420'); s.px(dir > 0 ? x - 1 : x + 6, 28, '#1c1420'); }
    s.rect(x - (dir > 0 ? 1 : 0), f.soft ? 25 : 24, 7, f.soft ? 1 : 2, brow);
    if (f.glow) s.glow(x + 3, 30, 5, eyes, 0.5);
  });
  s.rect(cx + 1, 31, 1, 5, shade(skin, -0.22)); s.rect(cx - 2, 36, 4, 1, shade(skin, -0.32)); s.rect(cx - 1, 34, 1, 2, shade(skin, 0.22));
  s.rect(cx - 4, 40, 8, 1, f.soft ? '#a2444a' : shade(skin, -0.5)); s.rect(cx - 3, 41, 6, 1, f.soft ? '#c8666a' : shade(skin, -0.12));
  if (f.soft) { s.rect(cx - 10, 35, 4, 2, mix(skin, '#e8706a', 0.32)); s.rect(cx + 6, 35, 4, 2, mix(skin, '#e8706a', 0.28)); }
  if (f.old) { [[-10, 34], [6, 34]].forEach(([dx, y]) => { s.rect(cx + dx, y, 4, 1, shade(skin, -0.2)); }); s.rect(cx - 5, 18, 10, 1, shade(skin, -0.14)); s.rect(cx - 4, 21, 8, 1, shade(skin, -0.14)); }
  if (f.scar) { s.poly([[cx + 5, 22], [cx + 7, 22], [cx + 9, 38], [cx + 8, 38]], mix(skin, '#a03a3a', 0.55)); }
  if (f.feature === 'tusks') { s.rect(cx - 5, 37, 2, 4, '#f4eed8'); s.rect(cx + 4, 37, 2, 4, '#d8cfae'); }

  // Beards
  if (f.hair === 'beard_long' || f.hair === 'beard_braided') {
    const long = f.hair === 'beard_long';
    for (let y = 36; y < (long ? 62 : 56); y++) { const k = (y - 36) / 24, h = Math.min(half(Math.min(y, 40)) + 0.5, 12 - k * (long ? 8 : 4)); s.rect(cx - h, y, h * 2, 1, hair); s.rect(cx - h, y, h * 0.6, 1, hairL); s.rect(cx + h * 0.4, y, h * 0.6, 1, hairD); }
    s.rect(cx - 6, 37, 12, 3, hairL); s.rect(cx - 3, 40, 6, 1, '#7a3a3a');
    for (let x = -8; x < 9; x += 4) s.rect(cx + x, 43, 1, long ? 14 : 8, hairD);
    if (!long) [-6, 4].forEach(x => { s.rect(cx + x, 50, 4, 10, hair); s.rect(cx + x, 54, 4, 2, '#d9a441'); });
    s.rect(cx - 12, 28, 2, 10, hair); s.rect(cx + 10, 28, 2, 10, hairD);
  }

  // Hair on top
  if (f.hair !== 'bald' && f.hat !== 'knight_helm' && f.hat !== 'steel') {
    for (let y = 8; y < 21; y++) { const h = 13.8 * Math.sqrt(Math.max(0, 1 - ((22 - y) / 15) ** 2)); s.rect(cx - h, y, h * 2, 1, hair); s.rect(cx - h, y, h * 0.7, 1, hairL); s.rect(cx + h * 0.4, y, h * 0.6, 1, hairD); }
    for (let i = 0; i < 9; i++) { const x = cx - 13 + i * 3, d = f.hair === 'wild' ? 3 + (i % 3) * 2 : f.soft ? 6 - Math.abs(i - 3) : 2 + (i % 2) * 2; s.poly([[x, 20], [x + 4, 20], [x + 1, 21 + d]], i < 4 ? hair : hairD); }
    s.rect(cx - 14, 19, 3, f.soft ? 22 : 10, hair); s.rect(cx + 11, 19, 3, f.soft ? 22 : 10, hairD);
    for (let i = 0; i < 5; i++) s.rect(cx - 8 + i * 4, 10 + (i % 2), 1, 7, i < 2 ? shade(hair, 0.45) : hairD);
  }

  // Headgear
  if (f.feature === 'horns') { s.poly([[cx - 11, 17], [cx - 6, 13], [cx - 14, 1], [cx - 18, 3]], '#6a5160'); s.poly([[cx + 11, 17], [cx + 6, 13], [cx + 14, 1], [cx + 18, 3]], '#3f2f3a'); }
  if (f.hat === 'steel') {
    const m = f.hatColor || '#9aa6b8';
    if (f.crest === 'wings') [-1, 1].forEach(d => [0, 1, 2].forEach(i => s.poly([[cx + d * 12, 20 - i * 3], [cx + d * (20 + i * 3), 12 - i * 4], [cx + d * (19 + i * 2), 3 - i * 3], [cx + d * 12, 12 - i * 2]], shade('#f0f2fb', d < 0 ? -i * 0.06 : -0.14 - i * 0.06))));
    if (f.crest === 'horns') [-1, 1].forEach(d => { s.poly([[cx + d * 11, 18], [cx + d * 11, 11], [cx + d * 20, 9], [cx + d * 22, 14]], d < 0 ? '#efe0ba' : '#c8b88a'); s.poly([[cx + d * 17, 12], [cx + d * 23, 13], [cx + d * 23, 0]], d < 0 ? '#f6ecd0' : '#d8c89a'); });
    if (f.crest === 'plume') for (let i = 0; i < 16; i++) s.rect(cx - 12 + i, 1 + Math.abs(i - 6) * 0.35, 3, 7 - i * 0.2, i % 2 ? '#3ac8a0' : '#1f8a70');
    for (let y = 5; y < 22; y++) { const h = 15 * Math.sqrt(Math.max(0, 1 - ((22 - y) / 17) ** 2)); s.rect(cx - h, y, h * 2, 1, m); s.rect(cx - h, y, h * 0.6, 1, shade(m, 0.35)); s.rect(cx + h * 0.4, y, h * 0.6, 1, shade(m, -0.3)); }
    s.rect(cx - 15, 19, 30, 3, f.crest === 'horns' ? '#8a5a34' : f.crest ? '#d9a441' : shade(m, -0.35)); s.rect(cx - 15, 22, 3, 12, m); s.rect(cx + 12, 22, 3, 12, shade(m, -0.35));
    if (f.crest === 'wings') { s.disc(cx, 14, 2, '#7ad8ff'); s.px(cx - 1, 13, '#ffffff'); }
  } else if (f.hat === 'circlet') {
    s.rect(cx - 14, 17, 28, 2, '#d9a441'); s.rect(cx - 14, 17, 28, 1, '#ffe08a'); s.poly([[cx, 11], [cx + 4, 17], [cx, 23], [cx - 4, 17]], f.hatColor || '#5ab0ff'); s.rect(cx - 1, 14, 1, 3, '#ffffff'); s.glow(cx, 17, 8, f.hatColor || '#5ab0ff', 0.4);
  } else if (f.hat === 'knight_helm') {
    const m = '#8593a8';
    for (let y = 6; y < 27; y++) { const h = 15 * Math.sqrt(Math.max(0, 1 - ((22 - Math.min(y, 22)) / 17) ** 2)); s.rect(cx - h, y, h * 2, 1, m); s.rect(cx - h, y, h * 0.6, 1, shade(m, 0.35)); s.rect(cx + h * 0.4, y, h * 0.6, 1, shade(m, -0.3)); }
    s.rect(cx - 15, 25, 30, 2, '#d9a441'); s.rect(cx - 2, 8, 4, 22, shade(m, -0.2)); s.rect(cx - 15, 27, 4, 16, m); s.rect(cx + 11, 27, 4, 16, shade(m, -0.35));
    for (let i = 0; i < 16; i++) s.rect(cx - 3 + i, 1 + Math.abs(i - 6) * 0.35, 3, 7 - i * 0.2, i % 2 ? '#c8323a' : '#8f1f2a');
  } else if (f.hat === 'mage_hat' || f.hat === 'witch_hat') {
    const c = f.hat === 'mage_hat' ? '#2b4fa8' : '#6a1f4a';
    s.poly([[cx - 13, 17], [cx + 13, 17], [cx + 9, 2], [cx + 14, -4], [cx - 1, -3]], c); s.poly([[cx - 13, 17], [cx - 3, 17], [cx + 1, -3], [cx - 1, -3]], shade(c, 0.25)); s.rect(cx - 13, 14, 26, 3, '#d9a441');
    for (let i = 0; i < 5; i++) { const w = 24 - Math.abs(i - 2) * 3; s.rect(cx - w, 16 + i, w * 2, 1, i < 2 ? shade(c, 0.15) : shade(c, -0.3)); }
  } else if (f.hat === 'ranger_hood' || f.hat === 'hood') {
    const c = f.hatColor || (f.hat === 'hood' ? '#2a2433' : '#2d6b3f');
    for (let y = 3; y < 54; y++) { const o = 18 * Math.sqrt(Math.max(0, 1 - ((24 - Math.min(y, 24)) / 22) ** 2)) + Math.max(0, y - 40) * 0.5, inner = y < 17 ? 0 : Math.min(12, (y - 16) * 2.2); if (inner === 0) { s.rect(cx - o, y, o * 2, 1, c); s.rect(cx - o, y, o * 0.5, 1, shade(c, 0.2)); } else { s.rect(cx - o, y, o - inner, 1, shade(c, 0.12)); s.rect(cx + inner, y, o - inner, 1, shade(c, -0.3)); } }
  } else if (f.hat === 'crown') {
    const c = f.hatColor || '#d9a441';
    s.rect(cx - 13, 14, 26, 5, c); s.rect(cx - 13, 14, 26, 1, shade(c, 0.4)); [-12, -5, 2, 9].forEach((x, i) => { s.poly([[cx + x, 14], [cx + x + 4, 14], [cx + x + 2, 6]], shade(c, 0.1)); s.disc(cx + x + 2, 16, 1, i % 2 ? '#4aa8e8' : '#d83a4a'); });
  } else if (f.hat === 'cap') {
    s.poly([[cx - 14, 18], [cx - 11, 7], [cx + 8, 5], [cx + 16, 12], [cx + 13, 18]], f.hatColor || '#8a3a2a'); s.rect(cx - 14, 16, 28, 3, shade(f.hatColor || '#8a3a2a', -0.35)); s.poly([[cx + 8, 10], [cx + 20, 0], [cx + 14, 12]], '#f0e8d0');
  }
}

const HATS: Record<Hat, Partial<Face>> = {
  none: {}, knight_helm: {}, mage_hat: {}, witch_hat: {}, ranger_hood: {}, crown: {}, circlet: { hat: 'circlet' }, jelly: { hat: 'crown' }, feather: { hat: 'cap' },
  cap: { hat: 'steel' }, horned: { hat: 'steel', hatColor: '#8a8f9c', crest: 'horns' }, winged: { hat: 'steel', hatColor: '#c0ccdc', crest: 'wings' }, corin: { hat: 'steel', hatColor: '#566684', crest: 'plume' }
};
const OUTFIT_OF: Record<ArmorStyle, Face['outfit']> = { plate: 'plate_armor', mail: 'tunic_green', scale: 'plate_armor', leather: 'leather_doublet', tunic: 'tunic_green', robe: 'mage_robe', fur: 'barbarian_fur' };
/** A dressed character (art/dress.ts) is painted in what they are wearing. */
const wornFace = (c: PixelCharacterConfig): Partial<Face> => {
  const hat = c.helmetId ? HAT_LOOKS[c.helmetId] : undefined, coat = c.armorId ? ARMOR_LOOKS[c.armorId] : undefined, charm = c.charmId ? CHARM_LOOKS[c.charmId] : undefined;
  return { ...(hat ? { hat: hat.hat as Face['hat'], hatColor: hat.color, ...HATS[hat.hat] } : {}), ...(coat ? { cloth: coat.a, outfit: OUTFIT_OF[coat.style] } : {}), ...(charm?.at === 'back' ? { cape: charm.a } : {}) };
};

export const faceOf = (c: PixelCharacterConfig): Face => ({
  skin: c.skinTone, hair: c.hairStyle, hairColor: c.hairColor, hat: c.headwear, outfit: c.outfit,
  eyes: c.eyes, feature: c.feature, soft: c.soft, old: c.presetId === 'sage' || (c.presetId === 'wizard' && c.hairStyle === 'beard_long'),
  ...wornFace(c)
});

const cache = new Map<string, string>();
export function portraitUrl(face: Face): string {
  const key = JSON.stringify(face);
  let url = cache.get(key);
  if (!url) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    paintPortrait(new Surface(canvas.getContext('2d')!, 64, 64), face);
    url = canvas.toDataURL();
    cache.set(key, url);
  }
  return url;
}
