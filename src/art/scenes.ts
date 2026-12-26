/**
 * The game's locations, painted in code at 320 x 180. `paint` draws the still
 * picture once; `fx` lists what moves in it.
 */

import { SceneBackgroundType } from '../types/game';
import { Surface, mix, seeded, shade } from './surface';

export const SCENE_W = 320;
export const SCENE_H = 180;

export type Fx =
  | { kind: 'rain' } | { kind: 'snow'; heavy?: boolean } | { kind: 'fog'; color: string; y?: number }
  | { kind: 'motes'; color: string; count?: number; up?: boolean }
  | { kind: 'embers'; x: number; y: number }
  | { kind: 'fire'; x: number; y: number; size: number }
  | { kind: 'twinkle'; y1: number }
  | { kind: 'pulse'; x: number; y: number; r: number; color: string }
  | { kind: 'water'; y0: number; y1: number; color: string }
  | { kind: 'smoke'; x: number; y: number }
  | { kind: 'drip'; color: string }
  | { kind: 'lightning' };

export interface SceneDef { paint: (s: Surface) => void; fx: Fx[]; /** Where feet stand. */ ground: number }

const stars = (s: Surface, count: number, y1: number, seed = 9) => {
  const r = seeded(seed);
  for (let i = 0; i < count; i++) {
    const x = r() * SCENE_W, y = r() * y1, b = r();
    s.px(x, y, b > 0.8 ? '#ffffff' : b > 0.4 ? '#9fb4d8' : '#5a6a92');
    if (b > 0.95) { s.px(x - 1, y, '#7f93bd'); s.px(x + 1, y, '#7f93bd'); s.px(x, y - 1, '#7f93bd'); s.px(x, y + 1, '#7f93bd'); }
  }
};

const moon = (s: Surface, x: number, y: number, r: number, c = '#f3ecd2') => {
  s.glow(x, y, r * 4, mix(c, '#26305c', 0.72), 0.55);
  s.glow(x, y, r * 2.2, mix(c, '#26305c', 0.5), 0.6);
  s.disc(x, y, r, c);
  s.disc(x - r * 0.3, y + r * 0.2, Math.floor(r * 0.25), shade(c, -0.14));
  s.disc(x + r * 0.35, y - r * 0.35, Math.floor(r * 0.18), shade(c, -0.12));
};

const road = (s: Surface, y0: number, c: string, center = 160, spread = 95) => {
  for (let y = y0; y < SCENE_H; y++) {
    const k = (y - y0) / (SCENE_H - y0), half = 7 + k * spread, cx = center + Math.sin(k * 2.4) * 14;
    s.rect(cx - half, y, half * 2, 1, shade(c, -0.18 + k * 0.14));
    s.rect(cx - half, y, 2, 1, shade(c, -0.4));
    s.rect(cx + half - 2, y, 2, 1, shade(c, -0.4));
  }
  s.scatter(y0 + 4, SCENE_H, 120, [shade(c, 0.12), shade(c, -0.3)], 77, 5);
};

const torch = (s: Surface, x: number, y: number) => {
  s.glow(x, y - 6, 46, '#7a3b12', 0.5);
  s.glow(x, y - 6, 24, '#b45f1c', 0.55);
  s.rect(x - 1, y - 2, 3, 11, '#3a2415');
  s.rect(x - 2, y - 3, 5, 2, '#8a8078');
};

const flagstones = (s: Surface, y0: number, c: string, seed = 21) => {
  const r = seeded(seed);
  for (let row = 0, y = y0; y < SCENE_H; row++) {
    const hh = 4 + row * 2.4, ww = 22 + row * 9;
    for (let x = -((row * 13) % ww); x < SCENE_W; x += ww) {
      const cc = shade(c, (r() - 0.6) * 0.24);
      s.rect(x, y, ww - 1, hh - 1, cc);
      s.rect(x, y, ww - 1, 1, shade(cc, 0.1));
      if (r() < 0.2) s.rect(x + r() * ww * 0.6, y + hh / 2, ww * 0.25, 1, shade(cc, -0.4));
    }
    y += hh;
  }
};

const vault = (s: Surface, c: string, seed: number, wallBottom = 128) => {
  s.bricks(0, 0, SCENE_W, wallBottom, c, 18, 8, seed);
  // Darker toward the ceiling and the corners
  for (let y = 0; y < 70; y++) for (let x = 0; x < SCENE_W; x++) {
    if ((1 - y / 70) * 0.85 + Math.abs(x - 160) / 520 > ((x * 7 + y * 13) % 16) / 16 + 0.28) s.px(x, y, shade(c, -0.86));
  }
};

const arch = (s: Surface, cx: number, bottom: number, w: number, h: number, stone: string, inside: string) => {
  for (let y = 0; y < h; y++) {
    const k = y < w / 2 ? Math.sqrt(1 - Math.pow(1 - y / (w / 2), 2)) : 1;
    const half = (w / 2) * k;
    s.rect(cx - half - 5, bottom - h + y, half * 2 + 10, 1, y % 6 === 0 ? shade(stone, -0.3) : stone);
    s.rect(cx - half, bottom - h + y, half * 2, 1, inside);
  }
};

const village = (s: Surface, o: { sky: string[]; night: boolean; lit: boolean; star?: boolean }) => {
  s.sky(o.sky, 0, 118);
  if (o.night) { stars(s, 70, 70); moon(s, 258, 30, 11); }
  s.peaks(116, 70, 5, 12, mix('#26304e', o.sky[1], 0.35), mix('#3a4870', o.sky[2] || o.sky[1], 0.4), mix('#dfe8f5', o.sky[1], o.night ? 0.45 : 0.15));
  s.hills(118, 22, 46, 31, mix('#1c2f33', o.sky[1], 0.25));
  const r = seeded(6);
  for (let i = 0; i < 26; i++) s.pine(r() * SCENE_W, 114 + r() * 6, 14 + r() * 12, '#12231f', '#1d3a30');
  s.hills(136, 6, 60, 8, '#2c4030', '#4d6b46');
  s.scatter(134, SCENE_H, 260, ['#3a5439', '#23352a', '#56764a'], 14, 3);
  road(s, 130, '#6d5a45');
  s.cottage(8, 142, 62, 58, { lit: o.lit, chimney: true });
  s.cottage(84, 134, 40, 38, { lit: o.lit, wall: '#75583d', roof: '#3f4a3b' });
  s.cottage(206, 134, 44, 42, { lit: o.lit, wall: '#5c4a40', roof: '#4b3a55', chimney: true });
  s.cottage(254, 143, 60, 62, { lit: o.lit, wall: '#7a5a3c', roof: '#6a3526', chimney: true });
  // The old well at the heart of the village
  s.rect(147, 128, 26, 11, '#6b7280'); s.bricks(147, 129, 26, 10, '#7d8592', 7, 4, 4);
  s.rect(148, 107, 2, 22, '#4a3222'); s.rect(170, 107, 2, 22, '#4a3222');
  s.poly([[143, 110], [160, 98], [177, 110]], '#5b3a28'); s.rect(143, 109, 34, 2, '#3a2418');
  if (o.star) { s.glow(160, 118, 60, '#2c7fb8', 0.7); s.glow(160, 122, 26, '#8be9ff', 0.8); s.rect(157, 0, 6, 124, '#bff4ff'); s.rect(154, 0, 3, 124, '#58c5ea'); s.rect(163, 0, 3, 124, '#58c5ea'); }
};

const cave = (s: Surface, rock: string, floor: string, seed: number) => {
  s.sky([shade(rock, -0.75), shade(rock, -0.45), shade(rock, -0.6)], 0, SCENE_H);
  s.hills(110, 34, 38, seed, shade(rock, -0.35), shade(rock, -0.15));
  const r = seeded(seed + 2);
  for (let i = 0; i < 34; i++) {
    const x = r() * SCENE_W, h = 10 + r() * 46, w = 3 + r() * 9;
    s.poly([[x - w, 0], [x + w, 0], [x + r() * 2, h]], shade(rock, -0.25 - r() * 0.3));
    s.poly([[x - w, 0], [x - w * 0.2, 0], [x, h]], shade(rock, -0.08));
  }
  s.hills(142, 7, 44, seed + 5, floor, shade(floor, 0.25));
  s.scatter(142, SCENE_H, 220, [shade(floor, 0.15), shade(floor, -0.3)], seed + 9, 6);
};

export const SCENES: Record<SceneBackgroundType, SceneDef> = {
  ruins_rain: {
    ground: 158,
    fx: [{ kind: 'rain' }, { kind: 'fog', color: '#5b6b86', y: 128 }],
    paint: s => {
      s.sky(['#0d1424', '#1c2740', '#3a4660', '#6a6a78'], 0, 120);
      s.glow(238, 104, 70, '#a7825f', 0.45, 0.4);
      s.peaks(122, 54, 4, 40, '#1c2438', '#2b3650');
      s.hills(124, 16, 52, 3, '#1f2b33');
      const r = seeded(4);
      for (let i = 0; i < 30; i++) s.pine(190 + r() * 130, 124 + r() * 8, 16 + r() * 22, '#0f1d1d', '#1a302c');
      s.glow(286, 102, 30, '#2f8fb8', 0.65);
      // Far lights of the village behind its palisade
      for (let i = 0; i < 5; i++) { s.cottage(104 + i * 15, 124, 12, 13, { lit: true, wall: '#4b382b', roof: '#33241d' }); }
      for (let x = 96; x < 186; x += 4) { s.rect(x, 116, 3, 12, '#3b2b20'); s.px(x + 1, 115, '#3b2b20'); }
      s.hills(138, 7, 60, 15, '#2a352c', '#3f5140');
      s.scatter(136, SCENE_H, 240, ['#36452f', '#1d271f', '#4b5e3e'], 5, 3);
      road(s, 128, '#54493d', 150);
      // The milestone
      s.poly([[40, 160], [38, 122], [46, 112], [60, 111], [68, 120], [70, 160]], '#5d6470');
      s.poly([[40, 160], [38, 122], [46, 112], [50, 113], [49, 160]], '#7b8390');
      for (let i = 0; i < 4; i++) s.rect(47, 124 + i * 5, 14 - (i % 2) * 4, 2, '#3b414d');
      [[53, 142], [57, 140], [61, 142]].forEach(([x, y]) => s.poly([[x, y], [x + 2, y], [x - 3, y + 14]], '#262b36'));
      s.oak(292, 160, 92, '#15161c', undefined, undefined, 12);
    }
  },

  eldermoor_village: {
    ground: 158,
    fx: [{ kind: 'twinkle', y1: 60 }, { kind: 'smoke', x: 53, y: 82 }, { kind: 'smoke', x: 298, y: 78 }, { kind: 'motes', color: '#ffd98a', count: 10 }],
    paint: s => village(s, { sky: ['#141a3a', '#2b2f5e', '#6a4a72', '#d98a5c'], night: true, lit: true })
  },

  tavern_warm: {
    ground: 160,
    fx: [{ kind: 'fire', x: 236, y: 134, size: 13 }, { kind: 'embers', x: 236, y: 122 }, { kind: 'motes', color: '#ffc66b', count: 14 }],
    paint: s => {
      s.planks(0, 0, SCENE_W, 132, '#4a2e1c', 16, 5);
      for (let y = 0; y < 132; y++) for (let x = 0; x < SCENE_W; x++) if (Math.hypot(x - 236, (y - 116) * 1.2) / 260 > ((x * 5 + y * 11) % 16) / 16 + 0.18) s.px(x, y, '#20120b');
      s.glow(236, 118, 120, '#8a4a1c', 0.45);
      for (let i = 0; i < 6; i++) { s.rect(i * 60 - 6, 0, 12, 24, '#2b190e'); s.rect(i * 60 - 6, 0, 3, 24, '#3d2616'); }
      s.rect(0, 20, SCENE_W, 8, '#2b190e'); s.rect(0, 20, SCENE_W, 2, '#4d301b');
      // Hearth
      s.bricks(200, 28, 72, 106, '#6d6660', 13, 7, 8);
      s.rect(194, 78, 84, 7, '#3a2415'); s.rect(194, 78, 84, 2, '#6a4527');
      s.rect(212, 94, 48, 40, '#120a07'); s.glow(236, 128, 30, '#d9651c', 0.8);
      s.rect(218, 130, 36, 4, '#3b2314'); s.rect(222, 127, 28, 4, '#54331d');
      [206, 226, 262].forEach((x, i) => { s.rect(x, 70, 6, 8, ['#8fa3ad', '#b78a3a', '#8fa3ad'][i]); s.rect(x + 1, 68, 4, 2, '#d8dde0'); });
      // Shelves of bottles
      for (let row = 0; row < 3; row++) {
        s.rect(20, 52 + row * 24, 104, 3, '#2a180d'); s.rect(20, 52 + row * 24, 104, 1, '#7a5230');
        const r = seeded(row + 30);
        for (let x = 24; x < 118; x += 8) { const c = ['#3f7d5c', '#8a2f35', '#c18a35', '#3c5d8a', '#7a4a8c'][Math.floor(r() * 5)], h = 8 + r() * 6; s.rect(x, 52 + row * 24 - h, 5, h, c); s.rect(x, 52 + row * 24 - h, 1, h, shade(c, 0.4)); s.rect(x + 1, 49 + row * 24 - h, 3, 3, shade(c, -0.2)); }
      }
      // Window on the night
      s.rect(142, 42, 38, 42, '#2a180d'); s.sky(['#121a38', '#2c3768'], 45, 81, 145, 177); s.rect(160, 45, 2, 36, '#2a180d'); s.rect(145, 62, 32, 2, '#2a180d'); s.disc(152, 52, 3, '#efe7c8');
      s.planks(0, 132, SCENE_W, 48, '#5a3a22', 30, 11);
      for (let y = 138; y < SCENE_H; y += 9) s.rect(0, y, SCENE_W, 1, '#2f1c10');
      s.glow(236, 146, 90, '#b0672c', 0.4, 0.35);
      // Bar and table
      s.rect(0, 118, 118, 30, '#3a2415'); s.planks(0, 122, 118, 26, '#4d3019', 13, 9); s.rect(0, 114, 124, 6, '#7a5130'); s.rect(0, 114, 124, 1, '#a9764a');
      [[20, 104], [52, 104], [92, 104]].forEach(([x, y]) => { s.rect(x, y, 8, 10, '#8a6a3a'); s.rect(x, y, 2, 10, '#c79a58'); s.rect(x, y - 2, 8, 3, '#f2ead2'); s.rect(x + 8, y + 2, 3, 5, '#8a6a3a'); });
      s.rect(150, 152, 6, 20, '#2f1c10'); s.rect(134, 146, 40, 6, '#6b4527'); s.rect(134, 146, 40, 1, '#a06d42'); s.rect(152, 138, 3, 8, '#efe6cf'); s.px(153, 136, '#ffcf6b');
    }
  },

  elder_hall: {
    ground: 160,
    fx: [{ kind: 'fire', x: 60, y: 84, size: 5 }, { kind: 'fire', x: 260, y: 84, size: 5 }, { kind: 'motes', color: '#ffe2a0', count: 16 }],
    paint: s => {
      s.planks(0, 0, SCENE_W, 130, '#3d3226', 20, 2);
      for (let y = 0; y < 60; y++) for (let x = 0; x < SCENE_W; x++) if ((1 - y / 60) > ((x * 7 + y * 5) % 16) / 16) s.px(x, y, '#130e0a');
      s.poly([[0, 34], [160, 2], [320, 34], [320, 42], [160, 10], [0, 42]], '#2a1c11');
      // Stained glass of the fallen star
      s.disc(160, 62, 31, '#1b120b'); s.disc(160, 62, 28, '#27407a');
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; s.poly([[160, 62], [160 + Math.cos(a - 0.13) * 27, 62 + Math.sin(a - 0.13) * 27], [160 + Math.cos(a + 0.13) * 27, 62 + Math.sin(a + 0.13) * 27]], i % 2 ? '#d9a441' : '#6fc6e8'); }
      s.disc(160, 62, 9, '#eaf8ff'); s.disc(160, 62, 5, '#8be0ff');
      for (let i = 0; i < 40; i++) s.rect(140 - i * 0.5 + 20 - 14, 92 + i * 1.6, 28 + i, 1, i % 2 ? '#4a4334' : '#433a2d');
      [[22, '#7a2b2b'], [282, '#2b4a7a']].forEach(([x, c]) => { s.rect(x as number, 34, 18, 62, c as string); s.rect(x as number, 34, 4, 62, shade(c as string, 0.18)); s.poly([[x as number, 96], [(x as number) + 18, 96], [(x as number) + 9, 104]], c as string); s.disc((x as number) + 9, 62, 4, '#d9a441'); });
      torch(s, 60, 90); torch(s, 260, 90);
      s.planks(0, 130, SCENE_W, 50, '#4b3827', 34, 6); for (let y = 137; y < 180; y += 10) s.rect(0, y, SCENE_W, 1, '#271b12');
      s.poly([[118, 180], [142, 130], [178, 130], [202, 180]], '#6a2a2a'); s.poly([[124, 180], [146, 130], [174, 130], [196, 180]], '#7d3434');
      s.rect(128, 116, 64, 5, '#7a5230'); s.rect(128, 116, 64, 1, '#b08050'); s.rect(132, 121, 5, 14, '#3a2415'); s.rect(183, 121, 5, 14, '#3a2415');
      s.rect(142, 111, 16, 5, '#e8dcb8'); s.rect(142, 111, 16, 1, '#fffbe8'); s.rect(166, 107, 4, 9, '#efe6cf'); s.px(168, 105, '#ffcf6b');
      for (let i = 0; i < 2; i++) for (let k = 0; k < 3; k++) { const x = i ? 246 : 64, r = seeded(k + i * 5); s.rect(x - 14, 108 + k * 9, 32, 9, '#24170e'); for (let b = 0; b < 30; b += 4) s.rect(x - 13 + b, 109 + k * 9, 3, 7, ['#7a3b2b', '#2f5a56', '#8a6a2f', '#46407a'][Math.floor(r() * 4)]); }
    }
  },

  /** One small room: Marta's table with two bowls. */
  cottage: {
    ground: 162,
    fx: [{ kind: 'fire', x: 52, y: 128, size: 9 }, { kind: 'motes', color: '#ffd9a0', count: 10 }],
    paint: s => {
      s.planks(0, 0, SCENE_W, 134, '#5b4632', 26, 11);
      for (let y = 0; y < 44; y++) for (let x = 0; x < SCENE_W; x++) if ((1 - y / 44) > ((x * 7 + y * 5) % 16) / 16) s.px(x, y, '#1a130d');
      [0, 106, 212, 312].forEach(x => { s.rect(x, 0, 8, 134, '#3a2817'); s.rect(x, 0, 2, 134, '#6b4b2c'); });
      s.rect(0, 24, SCENE_W, 7, '#3a2817'); s.rect(0, 24, SCENE_W, 1, '#7a5735');
      // Hearth
      s.rect(20, 66, 66, 70, '#6a6460'); s.rect(20, 0, 66, 66, '#57524f'); s.rect(16, 62, 74, 7, '#8a6238'); s.rect(16, 62, 74, 1, '#c08f58');
      const r = seeded(5); for (let i = 0; i < 46; i++) { const x = 20 + Math.floor(r() * 58), y = Math.floor(r() * 132); if (y < 60 || y > 70) { s.rect(x, y, 7, 4, r() > 0.5 ? '#7a7470' : '#4c4745'); s.rect(x, y, 7, 1, '#8d8782'); } }
      s.rect(34, 92, 38, 44, '#120b08'); s.rect(38, 132, 30, 4, '#3a2415'); s.glow(52, 118, 46, '#ff9a3c', 0.45);
      s.rect(28, 54, 6, 8, '#7a8f9a'); s.rect(42, 52, 5, 10, '#a8603a'); s.disc(70, 57, 5, '#c9b48a');
      // Window onto the night, curtains
      s.rect(132, 42, 56, 46, '#3a2817'); s.rect(135, 45, 50, 40, '#1b2748'); s.rect(135, 70, 50, 15, '#22335a'); [[144, 52], [170, 49], [178, 60], [152, 63]].forEach(([x, y]) => s.px(x, y, '#dfe9ff'));
      s.rect(159, 45, 2, 40, '#3a2817'); s.rect(135, 64, 50, 2, '#3a2817');
      s.poly([[131, 40], [146, 40], [137, 90], [131, 90]], '#8a3b3b'); s.poly([[189, 40], [174, 40], [183, 90], [189, 90]], '#8a3b3b'); s.rect(128, 38, 64, 3, '#7a5230');
      // A bed nobody has slept in
      s.rect(228, 96, 78, 40, '#4a2f1b'); s.rect(228, 84, 5, 54, '#6b4527'); s.rect(303, 74, 6, 64, '#6b4527'); s.rect(232, 98, 72, 20, '#d8cdb4'); s.rect(232, 104, 56, 24, '#3f6a78'); s.rect(232, 104, 56, 2, '#5f93a2');
      for (let i = 0; i < 6; i++) s.rect(236 + i * 9, 108, 4, 18, '#4f7f8e'); s.rect(288, 92, 15, 9, '#f2ead6');
      // Floor and rug
      s.planks(0, 134, SCENE_W, 46, '#6a4c31', 38, 8); for (let y = 142; y < 180; y += 10) s.rect(0, y, SCENE_W, 1, '#39281a');
      s.poly([[106, 176], [122, 152], [208, 152], [224, 176]], '#7a3f37'); s.poly([[112, 173], [126, 155], [204, 155], [218, 173]], '#96594b');
      // The table: two bowls
      s.rect(124, 118, 80, 5, '#8a5f39'); s.rect(124, 118, 80, 1, '#c79a63'); [128, 196].forEach(x => { s.rect(x, 123, 5, 34, '#52351f'); s.rect(x, 123, 1, 34, '#7a5230'); });
      [140, 176].forEach(x => { s.rect(x, 112, 14, 3, '#e8dfc8'); s.rect(x + 2, 115, 10, 3, '#b9ab8c'); s.rect(x + 2, 112, 10, 1, '#8a5a32'); });
      s.rect(162, 107, 3, 11, '#efe6cf'); s.px(163, 105, '#ffcf6b'); s.px(163, 104, '#fff3c0');
    }
  },

  /** The only warm room in the citadel: drawings of one face, fading. */
  hidden_study: {
    ground: 162,
    fx: [{ kind: 'fire', x: 236, y: 96, size: 3 }, { kind: 'motes', color: '#b9a8ff', count: 14 }],
    paint: s => {
      s.rect(0, 0, SCENE_W, 136, '#232a3a');
      const r = seeded(9);
      for (let y = 0; y < 136; y += 12) for (let x = (y / 12) % 2 ? -10 : 0; x < SCENE_W; x += 22) { const c = shade('#2c3548', (r() - 0.5) * 0.16); s.rect(x, y, 21, 11, c); s.rect(x, y, 21, 1, shade(c, 0.12)); }
      s.glow(236, 92, 90, '#ffb35c', 0.34);
      // The same girl, again and again; each sheet a little paler
      for (let i = 0; i < 17; i++) {
        const x = 20 + (i % 9) * 24 + Math.floor(r() * 6), y = 33 + Math.floor(i / 9) * 27 + Math.floor(r() * 4), fade = i / 17;
        s.rect(x, y, 17, 23, '#0f1420'); s.rect(x, y, 16, 22, shade('#d9cba6', -fade * 0.12)); s.px(x + 8, y, '#a33');
        const ink = shade('#4a3528', fade * 0.5);
        s.disc(x + 8, y + 9, 4, shade('#e9b98f', fade * 0.12)); s.rect(x + 4, y + 4, 9, 3, ink); s.rect(x + 3, y + 5, 2, 9, ink); s.rect(x + 12, y + 5, 2, 9, ink);
        if (fade < 0.7) { s.px(x + 7, y + 9, '#2a1c14'); s.px(x + 10, y + 9, '#2a1c14'); } if (fade < 0.45) s.rect(x + 7, y + 11, 3, 1, '#a0503c');
        s.rect(x + 5, y + 15, 7, 5, shade('#3f7a5a', fade * 0.4));
      }
      // Bed
      s.rect(16, 112, 74, 28, '#2b1d14'); s.rect(16, 92, 5, 48, '#4a3020'); s.rect(20, 106, 68, 16, '#8b8f9e'); s.rect(38, 108, 50, 18, '#4a3a68'); s.rect(38, 108, 50, 2, '#6a578e'); s.rect(22, 102, 14, 8, '#cfd3de');
      // Desk with the lamp, the notebook and the letter
      s.rect(190, 112, 104, 6, '#6b4527'); s.rect(190, 112, 104, 1, '#a87345'); [194, 284].forEach(x => s.rect(x, 118, 6, 40, '#402818')); s.rect(250, 118, 34, 22, '#4f331f'); s.rect(264, 127, 6, 2, '#c9a45a');
      s.rect(232, 98, 9, 14, '#8a6a2a'); s.rect(233, 90, 7, 10, '#ffd98a'); s.rect(231, 88, 11, 2, '#8a6a2a');
      s.poly([[200, 111], [203, 106], [214, 108], [225, 106], [228, 111]], '#efe6cf'); s.rect(214, 107, 1, 4, '#b8a988'); for (let i = 0; i < 4; i++) { s.rect(204, 107 + i, 8, 1, i % 2 ? '#efe6cf' : '#8a7a62'); }
      s.rect(256, 107, 18, 5, '#d8c79c'); s.disc(265, 109, 2, '#a83238');
      // A ribbon on a nail
      s.rect(300, 60, 2, 3, '#c9a45a'); s.rect(299, 63, 2, 20, '#3f9a68'); s.rect(303, 63, 2, 16, '#2f7a50');
      s.planks(0, 136, SCENE_W, 44, '#3a2f35', 40, 4); for (let y = 144; y < 180; y += 10) s.rect(0, y, SCENE_W, 1, '#1d171c');
      s.poly([[108, 178], [122, 150], [206, 150], [220, 178]], '#2f2850'); s.poly([[116, 174], [127, 153], [201, 153], [212, 174]], '#3d3468');
    }
  },

  /** Under the citadel: the winches and nets that brought the star down. */
  winch_hall: {
    ground: 160,
    fx: [{ kind: 'motes', color: '#bfe6ff', count: 22, up: true }, { kind: 'pulse', x: 160, y: 150, r: 40, color: '#5fb6e8' }],
    paint: s => {
      s.sky(['#070a14', '#0d1424', '#16233a', '#22405a'], 0, 140);
      const r = seeded(31);
      [14, 78, 226, 290].forEach((x, i) => { s.rect(x, 0, 18, 146, i % 3 ? '#1a2436' : '#202c42'); s.rect(x, 0, 2, 146, '#34486a'); s.rect(x + 15, 0, 3, 146, '#0c1220'); });
      s.glow(160, 20, 70, '#9fdcff', 0.4);
      // Chains running up to a sky that is not there any more
      [[118, 104], [160, 160], [206, 218]].forEach(([low, high]) => { for (let i = 0; i < 22; i++) { const k = i / 21, x = low + (high - low) * k, y = 118 - k * 122; s.rect(x - 3, y, 7, 4, i % 2 ? '#5c6a80' : '#3f4b60'); s.rect(x - 3, y, 7, 1, '#93a6c2'); s.rect(x - 1, y + 1, 3, 2, '#141b2a'); } });
      // Silver nets
      for (let n = 0; n < 2; n++) { const x0 = n ? 216 : 34; for (let i = 0; i <= 8; i++) for (let j = 0; j <= 9; j++) { const x = x0 + i * 9, y = 26 + j * 8 + Math.sin(i / 8 * Math.PI) * 16; s.px(x, y, '#e6f2ff'); for (let k = 1; k < 8; k += 2) { s.px(x + k, y + k, '#7f95b0'); s.px(x + 9 - k, y + k, '#64788f'); } } }
      // The great winch
      s.rect(116, 108, 90, 7, '#4a3320'); s.disc(160, 112, 27, '#2a1c11'); s.disc(160, 112, 24, '#6b4a2c'); s.disc(160, 112, 16, '#4a3320'); s.disc(160, 112, 6, '#a9b6c8');
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; for (let k = 8; k < 32; k++) s.rect(160 + Math.cos(a) * k, 112 + Math.sin(a) * k, 2, 2, k > 26 ? '#c08f58' : '#8a6238'); }
      [108, 206].forEach(x => { s.poly([[x, 146], [x + 5, 92], [x + 9, 92], [x + 14, 146]], '#3a2817'); s.rect(x + 5, 92, 1, 54, '#7a5735'); });
      s.rect(0, 142, SCENE_W, 38, '#1a2434'); for (let y = 142; y < 180; y += 9) for (let x = (y % 2) * 14 - 14; x < SCENE_W; x += 30) { const c = shade('#253247', (r() - 0.5) * 0.18); s.rect(x, y, 29, 8, c); s.rect(x, y, 29, 1, shade(c, 0.12)); }
      for (let i = 0; i < 26; i++) s.rect(r() * SCENE_W, 148 + r() * 30, 2 + r() * 5, 1, '#6f86a4');
    }
  },

  // ------------------------------------------------ Where heroes come from
  toll_bridge: {
    ground: 156,
    fx: [{ kind: 'fog', color: '#cfe0ea', y: 150 }, { kind: 'fire', x: 262, y: 84, size: 4 }],
    paint: s => {
      s.sky(['#5a86b4', '#8fb4cc', '#d8d6c0', '#f0dcae'], 0, 104);
      s.hills(92, 16, 70, 3, '#7f9aa8'); s.hills(104, 12, 44, 8, '#5f8468');
      const r = seeded(12); for (let i = 0; i < 16; i++) s.pine(r() * SCENE_W, 116, 18 + r() * 18, '#33543f', '#4b7455');
      s.rect(0, 114, SCENE_W, 66, '#2f6080'); for (let i = 0; i < 150; i++) s.rect(r() * SCENE_W, 116 + r() * 62, 4 + r() * 12, 1, r() > 0.6 ? '#8fc4d8' : r() > 0.4 ? '#4a86a4' : '#234c68');
      // Two arches of old stone, and the deck
      s.rect(0, 136, SCENE_W, 40, '#7d766c'); [82, 206].forEach(x => { s.disc(x, 184, 34, '#3f3a36'); s.disc(x, 186, 31, '#234c68'); });
      for (let y = 138; y < 176; y += 8) for (let x = (y % 16) - 8; x < SCENE_W; x += 18) { const d = Math.min(Math.hypot(x + 8 - 82, y - 184), Math.hypot(x + 8 - 206, y - 184)); if (d > 38) { const c = shade('#8b8478', (r() - 0.5) * 0.2); s.rect(x, y, 17, 7, c); s.rect(x, y, 17, 1, shade(c, 0.16)); } }
      s.rect(0, 128, SCENE_W, 12, '#a39a8a'); for (let x = 0; x < SCENE_W; x += 13) { s.rect(x, 129, 12, 10, shade('#a89f8e', (r() - 0.5) * 0.16)); } s.rect(0, 140, SCENE_W, 2, '#55504a');
      // Toll hut and barrier
      s.rect(234, 74, 54, 56, '#6d4c2f'); for (let x = 234; x < 288; x += 8) s.rect(x, 74, 1, 56, '#4a3220'); s.poly([[226, 76], [261, 48], [296, 76]], '#7e3b2f'); s.poly([[232, 74], [261, 51], [290, 74]], '#9a4b3a');
      s.rect(242, 88, 14, 14, '#ffd98a'); s.rect(248, 88, 1, 14, '#4a3220'); s.rect(242, 94, 14, 1, '#4a3220'); s.rect(268, 94, 14, 36, '#3d2919'); s.px(279, 112, '#d9b35a');
      s.rect(222, 92, 5, 38, '#4a3220'); for (let i = 0; i < 84; i++) s.rect(222 - i, 94 - Math.floor(i / 6), 1, 4, Math.floor(i / 9) % 2 ? '#c94a3a' : '#efe6d0');
      // The covered cart
      s.rect(158, 112, 42, 12, '#5a3c22'); s.poly([[156, 112], [160, 92], [198, 92], [202, 112]], '#b8a888'); s.poly([[160, 92], [198, 92], [199, 96], [159, 96]], '#d6c8a8'); [168, 190].forEach(x => { s.disc(x, 125, 7, '#2f1f12'); s.disc(x, 125, 5, '#7a5230'); s.disc(x, 125, 1, '#2f1f12'); });
    }
  },
  bean_field: {
    ground: 160,
    fx: [{ kind: 'motes', color: '#a8f4ff', count: 26, up: true }, { kind: 'pulse', x: 226, y: 120, r: 46, color: '#58c8d8' }],
    paint: s => {
      s.sky(['#141a3a', '#2a3563', '#4f5a86', '#8b7f94'], 0, 112); const r = seeded(21);
      for (let i = 0; i < 50; i++) s.px(r() * SCENE_W, r() * 70, '#dfe9ff'); s.disc(52, 34, 11, '#f2ead0'); s.disc(56, 31, 10, '#2a3563');
      s.hills(104, 16, 60, 5, '#2b3a52'); s.hills(116, 8, 40, 8, '#24423c');
      s.rect(24, 86, 58, 38, '#5a4634'); s.poly([[16, 88], [53, 62], [90, 88]], '#4a3a26'); for (let i = 0; i < 12; i++) s.rect(22 + i * 5.4, 80 + (i % 3) * 2, 4, 2, '#7a6238'); s.rect(34, 98, 11, 10, '#ffcf7a'); s.rect(39, 98, 1, 10, '#3a2a1a'); s.rect(60, 100, 12, 24, '#33241a');
      s.rect(0, 124, SCENE_W, 56, '#33281e'); s.scatter(124, SCENE_H, 240, ['#3f3225', '#281e16', '#4d3d2c'], 4, 2);
      // Bean rows, taller than they should be, with light in the leaves
      for (let row = 0; row < 4; row++) for (let x = 104 + row * 5; x < 316; x += 15) {
        const y = 126 + row * 15, h = 32 + r() * 14; if (row > 1 && x < 150) continue;
        s.rect(x, y - h, 1, h, '#8a6a3c'); for (let k = 3; k < h; k += 4) { const side = k % 8 < 4 ? -1 : 1, c = ['#2f7a5a', '#3f9a68', '#58c8a0', '#9af0e0'][Math.floor(r() * 4)]; s.rect(x + side * 3 - 1, y - k, 5, 3, c); s.px(x + side * 4, y - k, shade(c, 0.25)); } }
      s.poly([[0, 180], [0, 158], [96, 142], [120, 146], [46, 180]], '#2a5878'); for (let i = 0; i < 24; i++) { const k = r(); s.rect(k * 84, 172 - k * 24 + r() * 8, 7, 1, '#7ad8e8'); }
    }
  },
  mine_tunnel: {
    ground: 160,
    fx: [{ kind: 'fire', x: 70, y: 74, size: 4 }, { kind: 'motes', color: '#c8b8a0', count: 30 }, { kind: 'pulse', x: 244, y: 104, r: 34, color: '#4ab8f0' }],
    paint: s => {
      s.rect(0, 0, SCENE_W, SCENE_H, '#231c1a'); const r = seeded(33);
      for (let i = 0; i < 420; i++) { const c = shade('#3a302b', (r() - 0.5) * 0.3), x = r() * SCENE_W, y = r() * 150, w = 6 + r() * 14; s.rect(x, y, w, 4 + r() * 6, c); s.rect(x, y, w, 1, shade(c, 0.14)); }
      s.poly([[96, 148], [108, 58], [140, 40], [184, 42], [212, 62], [222, 148]], '#0d0a0a'); s.poly([[120, 148], [128, 76], [148, 60], [178, 62], [194, 78], [200, 148]], '#060505');
      // Props; one has given way
      [[92, 0], [214, 0]].forEach(([x]) => { s.rect(x, 44, 11, 106, '#6b4a2c'); s.rect(x, 44, 2, 106, '#946b40'); }); s.rect(82, 36, 154, 11, '#7a5432'); s.rect(82, 36, 154, 2, '#a87a48'); s.poly([[156, 46], [166, 46], [206, 146], [194, 148]], '#5a3d24');
      // The fall
      for (let i = 0; i < 70; i++) { const x = 128 + r() * 104, y = 150 - r() * Math.max(6, 46 - Math.abs(x - 186) * 0.7), w = 7 + r() * 13, c = shade('#5a4c44', (r() - 0.5) * 0.3); s.rect(x, y, w, w * 0.7, c); s.rect(x, y, w, 1, shade(c, 0.2)); }
      // Light, running through the rock like water
      s.glow(246, 104, 60, '#4ab8f0', 0.42); let y = 62; for (let x = 226; x < SCENE_W; x++) { y += Math.sin(x * 0.21) * 0.9 + 0.7; s.rect(x, y, 2, 5, '#2f7ac0'); s.rect(x, y + 1, 2, 2, '#c8f4ff'); }
      s.disc(70, 84, 4, '#3a2a1a'); s.glow(70, 78, 52, '#ffb05a', 0.4);
      s.rect(0, 148, SCENE_W, 32, '#40352e'); s.scatter(148, SCENE_H, 180, ['#574840', '#2b231f', '#6a5a50'], 5, 3); for (let x = -8; x < SCENE_W; x += 18) s.rect(x, 163, 8, 12, '#4a3320'); s.rect(0, 164, SCENE_W, 2, '#8a8f98'); s.rect(0, 172, SCENE_W, 2, '#8a8f98');
      s.rect(28, 142, 38, 18, '#5a5f68'); s.rect(28, 142, 38, 2, '#8a919c'); s.poly([[30, 142], [38, 132], [56, 134], [64, 142]], '#6a5a50'); [36, 58].forEach(x => { s.disc(x, 163, 4, '#22242a'); s.disc(x, 163, 2, '#8a919c'); });
    }
  },
  back_alley: {
    ground: 162,
    fx: [{ kind: 'fire', x: 204, y: 66, size: 3 }, { kind: 'fog', color: '#5a5470', y: 150 }],
    paint: s => {
      s.sky(['#0c0c18', '#1a1a30', '#2c2a48', '#4a3f5c'], 0, 130); const r = seeded(8);
      for (let i = 0; i < 9; i++) { const x = 104 + i * 13, h = 28 + r() * 34; s.rect(x, 126 - h, 15, h + 10, '#1d1b2c'); s.poly([[x - 1, 126 - h], [x + 7, 114 - h], [x + 16, 126 - h]], '#151322'); if (r() > 0.4) s.rect(x + 5, 134 - h, 3, 4, '#d8a24a'); }
      const wall = (pts: [number, number][], from: number, to: number, base: string) => { s.poly(pts, base); for (let i = 0; i < 230; i++) { const x = from + r() * (to - from), y = r() * 156; s.rect(x, y, 8, 4, shade(base, (r() - 0.5) * 0.22)); } };
      wall([[0, 0], [98, 0], [98, 128], [70, 156], [0, 170]], 0, 90, '#3a3042'); wall([[222, 0], [320, 0], [320, 170], [250, 156], [222, 128]], 224, 312, '#33303f');
      [[14, 26], [54, 20], [250, 22], [286, 40]].forEach(([x, y], i) => { s.rect(x, y, 20, 26, '#17131f'); s.rect(x + 2, y + 2, 16, 22, i === 1 ? '#e0a850' : '#232036'); s.rect(x + 9, y + 2, 2, 22, '#17131f'); s.rect(x - 2, y + 26, 24, 3, '#54465c'); });
      s.rect(84, 4, 4, 138, '#5a6270'); s.rect(84, 4, 1, 138, '#8a94a4'); [30, 74, 112].forEach(y => s.rect(82, y, 8, 3, '#3a404c'));
      for (let x = 92; x < 230; x++) { const y = 34 + Math.sin((x - 92) / 138 * Math.PI) * 13; s.px(x, y, '#8a8094'); } [[118, '#7a3b4a'], [146, '#c8bda8'], [176, '#3f6a78']].forEach(([x, c]) => { s.rect(x as number, 46, 16, 20, c as string); s.rect(x as number, 46, 16, 2, shade(c as string, 0.2)); });
      s.rect(203, 50, 2, 10, '#2a2430'); s.rect(200, 60, 9, 11, '#5a4a2a'); s.rect(202, 62, 5, 7, '#ffd98a'); s.glow(204, 66, 48, '#ffb35c', 0.4);
      s.poly([[0, 180], [0, 168], [94, 130], [226, 130], [320, 168], [320, 180]], '#2e2a3a'); for (let i = 0; i < 180; i++) { const y = 132 + r() * 46, w = (y - 128) * 0.28 + 3; s.rect(r() * SCENE_W, y, w, 2, shade('#403a50', (r() - 0.5) * 0.24)); }
      [[168, 162], [118, 172]].forEach(([x, y]) => { s.rect(x, y, 34, 4, '#566088'); s.rect(x + 6, y + 1, 12, 1, '#c8b070'); });
      [[18, 128], [40, 134], [278, 132]].forEach(([x, y]) => { s.rect(x, y, 20, 24, '#6b4a2c'); s.rect(x, y, 20, 2, '#9a7044'); s.rect(x, y + 6, 20, 2, '#3a2817'); s.rect(x, y + 17, 20, 2, '#3a2817'); });
    }
  },
  candle_house: {
    ground: 162,
    fx: [{ kind: 'motes', color: '#ffd98a', count: 34, up: true }],
    paint: s => {
      s.rect(0, 0, SCENE_W, 138, '#2a2230'); const r = seeded(14);
      for (let y = 0; y < 138; y += 11) for (let x = (y / 11) % 2 ? -12 : 0; x < SCENE_W; x += 24) { const c = shade('#382e3e', (r() - 0.5) * 0.18); s.rect(x, y, 23, 10, c); s.rect(x, y, 23, 1, shade(c, 0.1)); }
      s.glow(160, 92, 150, '#ffa84a', 0.36);
      // Tall window toward the hills
      s.rect(134, 12, 52, 84, '#1a1420'); s.disc(160, 26, 24, '#1a1420'); s.rect(138, 26, 44, 68, '#1c2a4e'); s.disc(160, 28, 20, '#1c2a4e'); s.poly([[138, 94], [138, 80], [152, 70], [168, 80], [182, 72], [182, 94]], '#15203c'); s.rect(170, 74, 2, 2, '#9ff0ff'); s.glow(171, 74, 13, '#6fd8ff', 0.6); s.rect(159, 8, 2, 86, '#1a1420'); s.rect(138, 50, 44, 2, '#1a1420');
      // Two hundred flames, all leaning one way
      const candle = (x: number, y: number, h: number) => { s.rect(x, y - h, 3, h, '#efe2c4'); s.rect(x, y - h, 1, h, '#fff8e4'); s.px(x + 1, y - h - 1, '#4a3a2a'); s.rect(x + 1, y - h - 3, 2, 2, '#ff9a3c'); s.rect(x + 2, y - h - 5, 2, 2, '#ffd36b'); s.px(x + 4, y - h - 6, '#fff6cf'); };
      [[48, 20, 116], [70, 20, 112], [94, 14, 122], [48, 204, 302], [70, 206, 302], [94, 198, 306]].forEach(([y, a, b]) => { s.rect(a - 4, y, b - a + 10, 4, '#5a3f28'); s.rect(a - 4, y, b - a + 10, 1, '#8a6440'); for (let x = a; x < b; x += 7) candle(x, y, 5 + Math.floor(r() * 8)); });
      s.rect(118, 116, 84, 7, '#6b4a2c'); s.rect(118, 116, 84, 1, '#a87a48'); s.rect(124, 123, 72, 20, '#4a3220'); for (let x = 122; x < 198; x += 6) candle(x, 116, 6 + Math.floor(r() * 11));
      s.rect(0, 138, SCENE_W, 42, '#4a3a3c'); for (let y = 138; y < 180; y += 10) for (let x = (y % 20) ? -10 : 0; x < SCENE_W; x += 26) s.rect(x, y, 25, 9, shade('#584648', (r() - 0.5) * 0.16));
      s.poly([[128, 180], [142, 142], [178, 142], [192, 180]], '#7a4a2a'); s.poly([[134, 180], [146, 142], [174, 142], [186, 180]], '#96603a'); for (let i = 0; i < 14; i++) candle(20 + r() * 90, 160 + r() * 16, 4 + Math.floor(r() * 5)); for (let i = 0; i < 12; i++) candle(210 + r() * 96, 160 + r() * 16, 4 + Math.floor(r() * 5));
    }
  },
  egg_hall: {
    ground: 162,
    fx: [{ kind: 'motes', color: '#ffb070', count: 24, up: true }, { kind: 'pulse', x: 160, y: 154, r: 34, color: '#5fc8f0' }],
    paint: s => {
      s.rect(0, 0, SCENE_W, 146, '#2c1a18'); const r = seeded(27);
      for (let i = 0; i < 380; i++) { const c = shade('#46291f', (r() - 0.5) * 0.3), x = r() * SCENE_W, y = r() * 144, w = 8 + r() * 14; s.rect(x, y, w, 5 + r() * 6, c); s.rect(x, y, w, 1, shade(c, 0.13)); }
      s.glow(160, 132, 150, '#ff8a3c', 0.34);
      // Ribs of the hall
      [30, 92, 228, 290].forEach(x => { const lean = (160 - x) * 0.32; for (let y = 0; y < 146; y++) { const k = 1 - y / 146; s.rect(x + lean * k * k - 5, y, 11, 1, '#6b4636'); s.rect(x + lean * k * k - 5, y, 2, 1, '#a5705a'); } });
      // The oldest song, scratched on the wall: a net, and one star
      s.disc(160, 46, 27, '#1e1110'); for (let i = -4; i <= 4; i++) for (let k = -24; k <= 24; k++) { if (Math.hypot(i * 6, k) < 25) { s.px(160 + i * 6 + k * 0.2, 46 + k, '#a5705a'); s.px(160 + k, 46 + i * 6 + k * 0.2, '#a5705a'); } } s.disc(160, 46, 5, '#ffe0a0'); s.disc(160, 46, 2, '#fffbe8');
      s.rect(0, 144, SCENE_W, 36, '#4f3026'); s.scatter(144, SCENE_H, 220, ['#6b4434', '#3a221a', '#835642'], 5, 2);
      const egg = (x: number, y: number, c: string) => { s.poly([[x - 17, y + 3], [x - 11, y - 3], [x + 11, y - 3], [x + 17, y + 3], [x + 11, y + 9], [x - 11, y + 9]], '#7a5a34'); for (let i = 0; i < 16; i++) s.rect(x - 15 + r() * 28, y - 2 + r() * 10, 6, 1, i % 2 ? '#b8925a' : '#5a4024');
        for (let k = -11; k <= 9; k++) { const w = Math.sqrt(1 - ((k + 1) / 11) ** 2 || 0) * (k < 0 ? 7 : 8.5); if (w > 0) { s.rect(x - w, y - 7 + k, w * 2, 1, c); s.rect(x + w * 0.35, y - 7 + k, w * 0.65, 1, shade(c, -0.18)); } } s.rect(x - 4, y - 14, 2, 4, shade(c, 0.42)); for (let i = 0; i < 7; i++) s.rect(x - 5 + r() * 9, y - 13 + r() * 14, 2, 1, shade(c, -0.3)); };
      [[38, 150, '#b8483a'], [78, 158, '#c8963a'], [206, 152, '#4f8a6a'], [244, 160, '#7a5aa8'], [284, 150, '#4a78a8'], [140, 150, '#c86a3a']].forEach(([x, y, c]) => egg(x as number, y as number, c as string));
      [[150, 172], [176, 166], [164, 178]].forEach(([x, y]) => { s.rect(x, y, 16, 1, '#5fc8f0'); s.rect(x + 5, y - 1, 8, 1, '#c8f4ff'); });
    }
  },
  /** A road that was scorched from one side, all at once. */
  burned_road: {
    ground: 160,
    fx: [{ kind: 'pulse', x: 222, y: 78, r: 22, color: '#7ad0f0' }, { kind: 'motes', color: '#e8d8b8', count: 12 }],
    paint: s => {
      s.sky(['#33497a', '#6f7fa4', '#c99a8c', '#f2c896'], 0, 112); const r = seeded(41);
      s.hills(96, 30, 74, 6, '#5c5c7c'); s.hills(106, 18, 52, 2, '#4a5468'); s.glow(222, 80, 34, '#8fe0ff', 0.55); s.rect(221, 78, 2, 2, '#e8fbff');
      s.hills(122, 9, 46, 7, '#5b6448'); s.rect(0, 124, SCENE_W, 56, '#6b6a48'); s.scatter(124, SCENE_H, 300, ['#7d7a52', '#565638', '#948c5c', '#45452f'], 3, 2);
      road(s, 124, '#8d7a5c', 206, 74);
      // Stones, black on the side that faces the hills
      [[34, 172, 40], [96, 156, 29], [142, 144, 20], [172, 136, 14], [276, 168, 36]].forEach(([x, y, h]) => { const w = h * 0.52; s.poly([[x - w / 2, y], [x - w / 2, y - h * 0.8], [x - w / 4, y - h], [x + w / 4, y - h], [x + w / 2, y - h * 0.8], [x + w / 2, y]], '#9a948a'); s.rect(x - w / 2, y - h * 0.8, 2, h * 0.8, '#c0b9ac');
        const dir = x < 222 ? 1 : -1; for (let k = 0; k < h * 5; k++) { const d = r() * r() * w * 0.75; s.rect(x + dir * (w / 2 - d) - 1, y - r() * h * 0.92, 2, 2, r() > 0.3 ? '#1f1a1c' : '#3f3436'); } s.rect(x - w / 2 - 2, y, w + 4, 2, '#45452f'); });
      s.rect(28, 144, 12, 14, '#efe2c0'); s.rect(30, 147, 8, 1, '#6a5a44'); s.rect(30, 150, 8, 1, '#6a5a44'); s.rect(30, 153, 5, 1, '#6a5a44');
      for (let i = 0; i < 5; i++) { const x = 60 + i * 58, h = 16 + r() * 14, y = 130; s.rect(x, y - h, 2, h, '#2a2224'); s.rect(x - 5, y - h * 0.7, 6, 1, '#2a2224'); s.rect(x + 1, y - h * 0.5, 6, 1, '#2a2224'); s.rect(x + 6, y - h * 0.5 - 4, 1, 4, '#2a2224'); }
    }
  },

  forest_mist: {
    ground: 158,
    fx: [{ kind: 'fog', color: '#6fa08c', y: 120 }, { kind: 'motes', color: '#9ff0c8', count: 18 }, { kind: 'pulse', x: 214, y: 92, r: 30, color: '#4fc6dc' }],
    paint: s => {
      s.sky(['#081512', '#123028', '#2c5a4a', '#5d8f78'], 0, 130);
      s.glow(214, 92, 74, '#6fb9a6', 0.5);
      const r = seeded(17);
      for (let i = 0; i < 24; i++) s.pine(r() * SCENE_W, 126 + r() * 4, 46 + r() * 36, '#28503f', '#326350');
      s.hills(132, 8, 50, 4, '#1a3a2d');
      for (let i = 0; i < 16; i++) s.pine(r() * SCENE_W, 134 + r() * 5, 66 + r() * 40, '#173428', '#20463a');
      s.hills(146, 8, 44, 9, '#13281d', '#2c4d33');
      s.scatter(144, SCENE_H, 280, ['#234030', '#0d1d15', '#3a6340', '#507a4a'], 3, 3);
      road(s, 140, '#3b3a2a', 176, 74);
      const trunk = (x: number, w: number) => { for (let i = 0; i < w; i++) s.rect(x + i, 0, 1, 166 + Math.sin(i) * 3, shade('#1d1712', 0.16 - Math.abs(i / w - 0.25) * 0.5)); for (let k = 0; k < 30; k++) s.rect(x + r() * w, r() * 160, 1, 5 + r() * 9, '#0c0907'); s.poly([[x - 8, 172], [x, 150], [x + w, 150], [x + w + 10, 172]], '#17110d'); for (let k = 0; k < 14; k++) s.rect(x + r() * w * 0.4, 90 + r() * 70, 3, 1, '#3f6a3c'); };
      trunk(18, 22); trunk(284, 26);
      for (let i = 0; i < 9; i++) { const x = 60 + r() * 220, y = 152 + r() * 18; s.rect(x, y, 1, 3, '#d8d0b0'); s.rect(x - 1, y - 2, 4, 2, '#5fd6c8'); }
    }
  },

  crystal_grove: {
    ground: 160,
    fx: [{ kind: 'pulse', x: 160, y: 74, r: 48, color: '#7de8ff' }, { kind: 'motes', color: '#b6f5ff', count: 34, up: true }],
    paint: s => {
      s.sky(['#060a1e', '#0e1f44', '#1a4a78', '#2f86a8'], 0, 132);
      stars(s, 50, 50, 3);
      const r = seeded(8);
      for (let i = 0; i < 26; i++) s.pine(r() * SCENE_W, 130, 40 + r() * 44, '#0c1c30', '#132c46');
      s.glow(160, 78, 92, '#2b8bb8', 0.6);
      [[36, 134, 14, 52, -5], [62, 136, 10, 34, 5], [262, 136, 12, 40, -4], [290, 134, 16, 60, 6]].forEach(([x, b, w, h, l]) => s.crystal(x, b, w, h, '#2f9cc8', l));
      s.hills(140, 5, 70, 12, '#16293a', '#2f5a72');
      flagstones(s, 142, '#33506a', 5);
      // Standing stones
      [[92, 40], [116, 30], [204, 30], [228, 40]].forEach(([x, h]) => { s.poly([[x - 6, 144], [x - 5, 144 - h], [x + 4, 142 - h], [x + 6, 144]], '#2c3f56'); s.poly([[x - 6, 144], [x - 5, 144 - h], [x - 1, 143 - h], [x - 1, 144]], '#48688a'); s.rect(x - 2, 150 - h, 3, 5, '#8beaff'); });
      s.poly([[126, 150], [134, 138], [186, 138], [194, 150]], '#48617c'); s.poly([[134, 138], [140, 131], [180, 131], [186, 138]], '#5f7c9a'); s.rect(134, 138, 52, 1, '#9cc4e0');
      s.crystal(160, 122, 34, 88, '#38bdf0');
      s.crystal(140, 128, 10, 30, '#2f9cc8', -5); s.crystal(181, 128, 9, 26, '#2f9cc8', 5);
      // Veins of corruption
      for (let i = 0; i < 5; i++) { let x = 150 + i * 5, y = 118; for (let k = 0; k < 34; k++) { x += (r() - 0.5) * 2.4; y -= 1; s.px(x, y, '#12081f'); } }
    }
  },

  ancient_altar: {
    ground: 160,
    fx: [{ kind: 'motes', color: '#fff0b8', count: 30, up: true }, { kind: 'pulse', x: 160, y: 96, r: 26, color: '#ffe9a0' }],
    paint: s => {
      s.sky(['#3a5a8c', '#7a92b8', '#e0b48c', '#ffe0a0'], 0, 130);
      s.glow(160, 112, 110, '#fff0c0', 0.65, 0.7); s.disc(160, 116, 14, '#fffbe4');
      s.peaks(130, 44, 5, 21, '#6a6a90', '#8c86a8', '#f7ead8');
      const r = seeded(19);
      for (let i = 0; i < 24; i++) { const x = r() * SCENE_W; if (Math.abs(x - 160) > 50) s.pine(x, 134, 30 + r() * 34, '#2f4a3c', '#6a8a58'); }
      s.hills(142, 5, 60, 6, '#4f6a44', '#a8b86a');
      s.scatter(140, SCENE_H, 320, ['#6a8a50', '#3d5638', '#d8c878', '#f0e0a0'], 13, 3);
      flagstones(s, 150, '#a89a80', 9);
      s.column(66, 60, 150, 15, '#b8a88c'); s.column(240, 78, 150, 15, '#b8a88c');
      s.poly([[238, 78], [257, 78], [250, 68], [244, 72]], '#b8a88c');
      s.poly([[122, 158], [130, 142], [190, 142], [198, 158]], '#9a8c74'); s.poly([[130, 142], [136, 134], [184, 134], [190, 142]], '#cbbb9a'); s.rect(130, 142, 60, 1, '#fff2cc');
      s.crystal(160, 116, 12, 30, '#6fd0f0');
    }
  },

  boss_arena: {
    ground: 160,
    fx: [{ kind: 'embers', x: 60, y: 160 }, { kind: 'embers', x: 260, y: 160 }, { kind: 'pulse', x: 160, y: 62, r: 40, color: '#c23a3a' }, { kind: 'fog', color: '#6a1f2a', y: 130 }],
    paint: s => {
      s.sky(['#0b0408', '#260a12', '#5c1620', '#a83a28'], 0, 132);
      moon(s, 160, 58, 24, '#c8483a'); s.disc(166, 54, 21, '#1a070c');
      s.peaks(134, 72, 6, 33, '#16070c', '#2e0f16');
      const r = seeded(23);
      for (let i = 0; i < 13; i++) { const x = r() * SCENE_W, h = 30 + r() * 62; if (Math.abs(x - 160) < 34) continue; s.poly([[x - 7, 146], [x + (r() - 0.5) * 16, 146 - h], [x + 7, 146]], '#1b0b12'); s.poly([[x - 7, 146], [x + (r() - 0.5) * 8, 146 - h], [x - 1, 146]], '#4a1a22'); }
      flagstones(s, 142, '#3a2329', 31);
      for (let i = 0; i < 6; i++) { let x = 60 + i * 40, y = 146; for (let k = 0; k < 34; k++) { x += (r() - 0.4) * 5; y += 1; s.rect(x, y, 2, 1, k % 3 ? '#e0592a' : '#ffb14a'); } }
    }
  },

  night_dungeon: {
    ground: 160,
    fx: [{ kind: 'fire', x: 62, y: 72, size: 5 }, { kind: 'fire', x: 258, y: 72, size: 5 }, { kind: 'drip', color: '#7ba7c4' }, { kind: 'fog', color: '#3f5566', y: 138 }],
    paint: s => {
      vault(s, '#46505f', 9);
      torch(s, 62, 78); torch(s, 258, 78);
      arch(s, 160, 134, 70, 92, '#5f6a7a', '#07090f');
      for (let i = 0; i < 9; i++) s.rect(130 + i * 7.5, 46 + Math.abs(i - 4) * 3, 2, 88, '#2c333f');
      s.rect(126, 88, 68, 3, '#2c333f');
      s.column(98, 18, 138, 17, '#6d7888'); s.column(205, 18, 138, 17, '#6d7888');
      flagstones(s, 132, '#3f4957', 12);
      s.glow(62, 150, 46, '#7a4a20', 0.35, 0.35); s.glow(258, 150, 46, '#7a4a20', 0.35, 0.35);
      [[24, 156], [292, 150]].forEach(([x, y]) => { s.disc(x, y, 5, '#d8d2bd'); s.rect(x - 3, y, 2, 2, '#1a1a20'); s.rect(x + 1, y, 2, 2, '#1a1a20'); s.rect(x - 2, y + 4, 5, 2, '#b8b19a'); });
      const r = seeded(5); for (let i = 0; i < 40; i++) { const x = r() * SCENE_W; s.rect(x, 124 + r() * 12, 2 + r() * 4, 1, '#4d7a55'); }
    }
  },

  camp_night: {
    ground: 158,
    fx: [{ kind: 'twinkle', y1: 90 }, { kind: 'fire', x: 160, y: 156, size: 10 }, { kind: 'embers', x: 160, y: 146 }],
    paint: s => {
      s.sky(['#060a1c', '#101a3a', '#1f2f56'], 0, 130); stars(s, 130, 100, 2); moon(s, 60, 34, 9);
      const r = seeded(44); for (let i = 0; i < 28; i++) s.pine(r() * SCENE_W, 134, 40 + r() * 40, '#0a1520', '#11222e');
      s.hills(142, 6, 60, 6, '#1a2a24', '#2c4236'); s.scatter(142, SCENE_H, 200, ['#22362b', '#101c17'], 6, 3);
      s.glow(160, 154, 90, '#8a4a1c', 0.55, 0.4);
      s.poly([[232, 156], [262, 112], [294, 156]], '#7a5a3a'); s.poly([[232, 156], [262, 112], [258, 156]], '#a07a4c'); s.poly([[252, 156], [262, 122], [268, 156]], '#1a100a');
      s.rect(148, 156, 24, 3, '#3a2415'); s.rect(152, 154, 16, 3, '#54331d'); [[142, 158], [178, 158], [150, 161], [170, 161]].forEach(([x, y]) => s.disc(x, y, 3, '#5d6470'));
    }
  },

  snow_pass: {
    ground: 158,
    fx: [{ kind: 'snow', heavy: true }, { kind: 'fog', color: '#c8d8ec', y: 126 }],
    paint: s => {
      s.sky(['#26344f', '#4a6286', '#8aa4c0', '#c8d6e2'], 0, 132);
      s.peaks(128, 104, 3, 5, '#3f5273', '#6d86a8', '#eef5fb'); s.peaks(138, 74, 5, 9, '#33455f', '#5a7393', '#f7fbff');
      s.hills(148, 12, 60, 3, '#c4d4e4', '#ffffff'); s.scatter(146, SCENE_H, 180, ['#ffffff', '#a4b8ce', '#dce8f2'], 3, 8);
      const r = seeded(9); for (let i = 0; i < 7; i++) { const x = r() < 0.5 ? r() * 90 : 230 + r() * 90; s.pine(x, 154 + r() * 8, 38 + r() * 26, '#22384a', '#dfeaf4'); }
      s.poly([[0, 180], [0, 112], [26, 120], [40, 148], [54, 180]], '#3c4a5e'); s.poly([[0, 118], [0, 108], [28, 118], [22, 124]], '#f4f9fd');
      s.rect(120, 132, 2, 26, '#4a3524'); s.poly([[122, 133], [140, 137], [122, 143]], '#8a3030');
    }
  },

  citadel: {
    ground: 160,
    fx: [{ kind: 'water', y0: 136, y1: 154, color: '#7fe4ff' }, { kind: 'motes', color: '#a6ecff', count: 24, up: true }, { kind: 'pulse', x: 160, y: 60, r: 30, color: '#8be9ff' }],
    paint: s => {
      cave(s, '#3a5476', '#2f4258', 14);
      s.glow(160, 80, 110, '#2b6a9a', 0.55);
      const tower = (x: number, w: number, top: number, c: string) => { s.bricks(x, top, w, 142 - top, c, 9, 5, x); s.rect(x, top, 3, 142 - top, shade(c, 0.22)); for (let i = -2; i < w + 2; i += 6) s.rect(x + i, top - 5, 4, 6, c); for (let y = top + 10; y < 132; y += 16) { s.rect(x + w / 2 - 1, y, 3, 7, '#8beaff'); } };
      tower(64, 22, 66, '#3e5676'); tower(234, 22, 66, '#3e5676'); tower(94, 26, 48, '#4a658a'); tower(200, 26, 48, '#4a658a'); tower(136, 48, 28, '#5a789e');
      s.poly([[132, 28], [160, 2], [188, 28]], '#3a5276'); s.poly([[132, 28], [160, 2], [156, 28]], '#6e8fb8'); s.disc(160, 48, 9, '#dffaff'); s.disc(160, 48, 6, '#6fd8f8');
      arch(s, 160, 142, 24, 42, '#7a98bc', '#0a1424');
      s.sky(['#1d4666', '#0f2a44'], 136, 156); s.poly([[140, 180], [150, 138], [170, 138], [180, 180]], '#6a7f98'); s.rect(150, 138, 20, 1, '#cfe6f6');
      s.poly([[0, 180], [0, 152], [138, 156], [130, 180]], '#33475f'); s.poly([[320, 180], [320, 152], [182, 156], [190, 180]], '#33475f'); s.scatter(156, SCENE_H, 90, ['#4c6684', '#22344a'], 8, 6);
    }
  },

  citadel_hall: {
    ground: 160,
    fx: [{ kind: 'water', y0: 140, y1: 180, color: '#86e6ff' }, { kind: 'motes', color: '#c0f4ff', count: 20 }, { kind: 'twinkle', y1: 40 }],
    paint: s => {
      s.sky(['#071022', '#10264a', '#1f4a74'], 0, 140); stars(s, 60, 60, 12);
      s.bricks(0, 56, SCENE_W, 82, '#2f4a6c', 22, 10, 6); s.glow(160, 100, 100, '#3f8cba', 0.4);
      arch(s, 160, 138, 56, 74, '#5a7ea6', '#081428'); s.disc(160, 92, 12, '#134066'); s.disc(160, 92, 8, '#7be4ff'); s.disc(160, 92, 4, '#ffffff');
      [[16, 20], [70, 15], [235, 15], [284, 20]].forEach(([x, w]) => s.column(x, 6, 142, w, '#7c9cc0'));
      flagstones(s, 138, '#34597c', 3);
    }
  },

  toxic_cavern: {
    ground: 158,
    fx: [{ kind: 'drip', color: '#a6f04a' }, { kind: 'fog', color: '#5a8a2a', y: 128 }, { kind: 'water', y0: 158, y1: 180, color: '#d2ff7a' }, { kind: 'motes', color: '#c4f56a', count: 18, up: true }],
    paint: s => {
      cave(s, '#4a5a3a', '#3a452c', 27); s.glow(220, 120, 80, '#5f8f2a', 0.5); s.glow(60, 140, 60, '#5f8f2a', 0.45);
      const r = seeded(3); for (let i = 0; i < 14; i++) { const x = r() * SCENE_W, h = 12 + r() * 30; s.rect(x, 0, 2, h, '#8fd63a'); s.disc(x + 1, h, 2, '#c4f56a'); }
      s.poly([[196, 180], [206, 154], [286, 156], [310, 180]], '#7cc832'); s.poly([[204, 180], [212, 157], [280, 159], [296, 180]], '#a8ec4c');
      for (let i = 0; i < 10; i++) { const x = 20 + r() * 150, y = 150 + r() * 12; s.rect(x, y - 6, 2, 6, '#cfc8a8'); s.disc(x + 1, y - 8, 4, i % 2 ? '#7a4a9a' : '#4a9a7a'); s.px(x, y - 10, '#efe6ff'); }
      s.rect(112, 146, 26, 12, '#4a3524'); s.rect(110, 144, 30, 3, '#6a4e34'); s.disc(117, 159, 3, '#22262c'); s.disc(133, 159, 3, '#22262c');
    }
  },

  lich_crypt: {
    ground: 160,
    fx: [{ kind: 'fire', x: 82, y: 98, size: 4 }, { kind: 'fire', x: 238, y: 98, size: 4 }, { kind: 'pulse', x: 160, y: 70, r: 40, color: '#5af0c8' }, { kind: 'snow' }],
    paint: s => {
      vault(s, '#3a3550', 15); s.glow(160, 80, 96, '#1f7a70', 0.5);
      arch(s, 160, 138, 84, 112, '#544d72', '#0a0a18');
      for (let i = 0; i < 9; i++) s.poly([[128 + i * 8, 62], [131 + i * 8, 44 + Math.abs(i - 4) * 4], [134 + i * 8, 62]], '#c8d0dc');
      s.rect(134, 62, 52, 60, '#23203a'); s.rect(134, 62, 4, 60, '#4b4470'); s.rect(128, 112, 64, 10, '#38335a'); s.rect(128, 112, 64, 1, '#8a82b8'); s.rect(142, 70, 36, 42, '#5a1f3a');
      [[82, 104], [238, 104]].forEach(([x, y]) => { s.rect(x - 2, y, 5, 34, '#8a8fa0'); s.disc(x, y - 2, 4, '#c8ccd8'); s.glow(x, y - 8, 30, '#2f8f80', 0.5); });
      s.column(30, 10, 140, 18, '#5c5678'); s.column(272, 10, 140, 18, '#5c5678');
      flagstones(s, 136, '#37334c', 8);
      for (let k = 0; k < 7; k++) { const x = 12 + k * 48, y = 158 + (k % 3) * 6; if (k === 3) continue; s.disc(x, y, 4, '#cfcbbb'); s.rect(x - 2, y, 1, 2, '#16141f'); s.rect(x + 1, y, 1, 2, '#16141f'); s.rect(x + 5, y + 3, 9, 1, '#cfcbbb'); }
    }
  },

  merchant_stall: {
    ground: 160,
    fx: [{ kind: 'fire', x: 160, y: 62, size: 4 }, { kind: 'motes', color: '#ffd98a', count: 14 }],
    paint: s => {
      s.planks(0, 0, SCENE_W, 134, '#5a4029', 18, 8); s.glow(160, 66, 130, '#a8703a', 0.45);
      s.rect(0, 16, SCENE_W, 7, '#2f1f13'); s.rect(159, 23, 2, 30, '#22262c'); s.rect(154, 53, 12, 14, '#3a2f26'); s.rect(156, 55, 8, 10, '#ffcf6b');
      const r = seeded(18);
      [36, 62, 88].forEach((y, row) => [14, 214].forEach(x0 => { s.rect(x0, y + 18, 92, 3, '#2f1f13'); s.rect(x0, y + 18, 92, 1, '#8a623c'); for (let x = x0 + 3; x < x0 + 86; x += 11) { const k = Math.floor(r() * 4), c = ['#b8433a', '#3a7ab8', '#4a9a5c', '#d0a03a', '#8a5ab0'][Math.floor(r() * 5)]; if (k === 0) { s.disc(x + 4, y + 13, 4, c); s.rect(x + 3, y + 5, 3, 5, '#d8e4ea'); s.px(x + 2, y + 11, '#fff'); } else if (k === 1) { s.rect(x, y + 8, 9, 10, c); s.rect(x, y + 8, 2, 10, shade(c, 0.3)); } else if (k === 2) { s.rect(x + 1, y + 10, 8, 8, '#a87a4a'); s.rect(x + 1, y + 13, 8, 1, '#5a3a20'); } else { s.rect(x + 3, y + 2, 2, 16, '#c8ced6'); s.rect(x, y + 13, 8, 2, '#8a623c'); } } }));
      s.planks(0, 134, SCENE_W, 46, '#4a3422', 32, 9);
      s.rect(66, 118, 188, 34, '#3f2a19'); s.planks(66, 124, 188, 28, '#6b4a2c', 17, 3); s.rect(60, 113, 200, 7, '#9a6c42'); s.rect(60, 113, 200, 1, '#d8a670');
      s.rect(84, 101, 14, 12, '#a87a4a'); s.rect(84, 101, 14, 2, '#d0a068'); s.rect(208, 107, 18, 6, '#e8dcb8'); [[180, 110], [184, 111], [188, 110], [184, 108]].forEach(([x, y]) => s.rect(x, y, 4, 2, '#f0c040'));
      [[18, 150], [288, 152]].forEach(([x, y]) => { s.disc(x, y, 12, '#6b4a2c'); s.rect(x - 12, y - 4, 24, 2, '#8a8f98'); s.rect(x - 12, y + 4, 24, 2, '#8a8f98'); });
    }
  },

  guild_hall: {
    ground: 160,
    fx: [{ kind: 'fire', x: 40, y: 70, size: 5 }, { kind: 'fire', x: 280, y: 70, size: 5 }, { kind: 'motes', color: '#ffe0a0', count: 14 }],
    paint: s => {
      s.bricks(0, 0, SCENE_W, 134, '#6a6258', 20, 9, 7); s.glow(160, 80, 130, '#8a6a3c', 0.35); torch(s, 40, 76); torch(s, 280, 76);
      s.rect(0, 0, SCENE_W, 12, '#2f2118'); for (let i = 0; i < 8; i++) s.rect(i * 44, 0, 10, 20, '#3a2a1e');
      // Notice board
      s.rect(108, 34, 104, 70, '#3a2415'); s.rect(112, 38, 96, 62, '#7a5532');
      const r = seeded(66); for (let i = 0; i < 13; i++) { const x = 116 + r() * 78, y = 41 + r() * 42, w = 10 + r() * 8, h = 11 + r() * 8; s.rect(x + 1, y + 1, w, h, '#4a321c'); s.rect(x, y, w, h, r() < 0.3 ? '#e8c89a' : '#efe4c4'); for (let l = 3; l < h - 2; l += 2) s.rect(x + 2, y + l, w - 5 - r() * 3, 1, '#8a7a5c'); s.px(x + w / 2, y + 1, '#c23a3a'); }
      [[66, '#2b4a7a'], [234, '#2b4a7a']].forEach(([x, c]) => { s.rect(x as number, 26, 22, 66, c as string); s.poly([[x as number, 92], [(x as number) + 22, 92], [(x as number) + 11, 101]], c as string); s.poly([[(x as number) + 11, 40], [(x as number) + 18, 46], [(x as number) + 16, 62], [(x as number) + 11, 68], [(x as number) + 6, 62], [(x as number) + 4, 46]], '#e0b04a'); s.rect((x as number) + 10, 46, 2, 16, '#2b4a7a'); });
      flagstones(s, 134, '#5d564c', 2);
      s.rect(6, 104, 3, 40, '#3a2415'); [10, 18, 26].forEach(x => { s.rect(x, 96, 2, 46, '#c8ced6'); s.rect(x - 2, 128, 6, 2, '#a87a3a'); }); s.rect(4, 120, 32, 4, '#4a321c');
      s.rect(262, 126, 52, 6, '#7a5532'); s.rect(266, 132, 5, 18, '#3a2415'); s.rect(304, 132, 5, 18, '#3a2415'); s.rect(270, 121, 28, 5, '#e8dcb8'); s.rect(282, 122, 8, 1, '#c23a3a');
    }
  },

  village_star: {
    ground: 158,
    fx: [{ kind: 'pulse', x: 160, y: 110, r: 54, color: '#9ff2ff' }, { kind: 'motes', color: '#d0fbff', count: 44, up: true }, { kind: 'lightning' }],
    paint: s => village(s, { sky: ['#0a0a24', '#1c1848', '#3a2f7a', '#5f6ab8'], night: true, lit: false, star: true })
  },

  starwell: {
    ground: 160,
    fx: [{ kind: 'pulse', x: 160, y: 78, r: 60, color: '#e0fbff' }, { kind: 'motes', color: '#ffffff', count: 40, up: true }, { kind: 'water', y0: 148, y1: 180, color: '#b8f4ff' }],
    paint: s => {
      s.sky(['#05030f', '#140f3a', '#2a3a86', '#4aa0d0'], 0, 150);
      const r = seeded(71);
      for (let i = 0; i < 26; i++) { let x = r() * SCENE_W, y = 0; const c = i % 3 ? '#1a1430' : '#2c2248'; for (let k = 0; k < 60 + r() * 60; k++) { x += (r() - 0.5) * 3 + (160 - x) * 0.006; y += 1; s.rect(x, y, 4 - k / 40, 1, c); } }
      s.glow(160, 78, 100, '#4ab8e0', 0.65); s.glow(160, 78, 54, '#bff6ff', 0.75);
      // The Star Heart, bound in roots
      for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + 0.2, l = i % 2 ? 44 : 30; s.poly([[160 + Math.cos(a - 0.25) * 13, 78 + Math.sin(a - 0.25) * 13], [160 + Math.cos(a) * l, 78 + Math.sin(a) * l], [160 + Math.cos(a + 0.25) * 13, 78 + Math.sin(a + 0.25) * 13]], i % 2 ? '#8be9ff' : '#d8fbff'); }
      s.disc(160, 78, 17, '#f4ffff'); s.disc(160, 78, 11, '#ffffff');
      for (let i = 0; i < 9; i++) { let x = 20 + i * 35, y = 156; const dx = (160 - x) / 70; for (let k = 0; k < 62; k++) { x += dx + (r() - 0.5) * 1.6; y -= 1; s.rect(x, y, 4 - k / 22, 1, i % 2 ? '#241a3c' : '#3a2c58'); } }
      s.hills(156, 6, 50, 3, '#221b3a', '#7ad0ee'); s.sky(['#2c6a9a', '#122a50'], 160, SCENE_H);
    }
  },

  void_throne: {
    ground: 160,
    fx: [{ kind: 'pulse', x: 160, y: 58, r: 46, color: '#b05af0' }, { kind: 'motes', color: '#d8a0ff', count: 34, up: true }, { kind: 'lightning' }],
    paint: s => {
      s.sky(['#05020c', '#1a0a34', '#3c1666', '#7a2f9a'], 0, 136); stars(s, 90, 100, 18);
      s.glow(160, 58, 80, '#8a3ac8', 0.6); s.disc(160, 58, 28, '#e0b0ff'); s.disc(160, 58, 25, '#07020f');
      s.crystal(160, 94, 20, 56, '#48c0f0');
      [[24, 20], [76, 15], [229, 15], [276, 20]].forEach(([x, w], i) => s.column(x, 14 + (i % 2) * 20, 144, w, '#4a3a72'));
      flagstones(s, 138, '#33265a', 19);
      s.poly([[118, 156], [130, 140], [190, 140], [202, 156]], '#4a3a78'); s.rect(130, 140, 60, 1, '#c8a0f0');
      const r = seeded(2); for (let i = 0; i < 12; i++) { const x = r() * SCENE_W, y = 20 + r() * 80; s.poly([[x, y], [x + 7, y + 3], [x + 5, y + 9], [x - 2, y + 7]], '#2c1f4c'); s.rect(x, y, 5, 1, '#7a5ab0'); }
    }
  },

  dawn_valley: {
    ground: 158,
    fx: [{ kind: 'motes', color: '#fff3c0', count: 26, up: true }, { kind: 'smoke', x: 53, y: 82 }],
    paint: s => { village(s, { sky: ['#4a78b8', '#9ab8d8', '#f4c89a', '#ffe8b0'], night: false, lit: false }); s.scatter(146, SCENE_H, 160, ['#e8d05a', '#e88a9a', '#ffffff', '#9ad06a'], 41, 2); }
  }
};

// ---------------------------------------------------------------- motion

const hash = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

export function drawFx(s: Surface, fx: Fx[], t: number) {
  const { ctx, w, h } = s;
  for (const f of fx) {
    switch (f.kind) {
      case 'rain':
        for (let i = 0; i < 90; i++) { const sp = 150 + hash(i) * 90, y = (hash(i + 50) * h + t * sp) % (h + 14) - 14, x = (hash(i + 9) * (w + 40) - y * 0.18 + 40) % (w + 20); s.rect(x, y, 1, 5 + hash(i) * 4, i % 3 ? '#6f86ad' : '#a9bdd8'); }
        for (let i = 0; i < 14; i++) { const k = (t * 3 + hash(i)) % 1; if (k < 0.4) s.rect(hash(i + Math.floor(t * 3 + hash(i)) * 7) * w, 150 + hash(i + 3) * 28, 3, 1, '#a9bdd8'); }
        break;
      case 'snow':
        for (let i = 0; i < (f.heavy ? 130 : 46); i++) { const sp = 14 + hash(i) * 26, y = (hash(i + 40) * h + t * sp) % h, x = (hash(i) * w + Math.sin(t * 0.9 + i) * 8 - (f.heavy ? t * 34 : 0)) % w; s.rect((x + w) % w, y, i % 6 === 0 ? 2 : 1, i % 6 === 0 ? 2 : 1, i % 2 ? '#ffffff' : '#cfe0f0'); }
        break;
      case 'fog':
        ctx.globalAlpha = 0.16;
        for (let i = 0; i < 9; i++) { const x = ((hash(i) * (w + 160) + t * (4 + hash(i + 2) * 6)) % (w + 160)) - 80, y = (f.y ?? 120) + hash(i + 5) * 34, len = 70 + hash(i + 8) * 70; for (let k = 0; k < 6; k++) s.rect(x + k * 5, y + k * 2 - 6, len - k * 10, 3, f.color); }
        ctx.globalAlpha = 1;
        break;
      case 'motes':
        for (let i = 0; i < (f.count ?? 20); i++) { const life = (t * (0.08 + hash(i) * 0.1) + hash(i + 11)) % 1, x = hash(i + 3) * w + Math.sin(t * 0.7 + i * 2) * 9, y = f.up ? h - life * h : 40 + hash(i + 6) * 120 + Math.sin(t * 0.5 + i) * 7; if (Math.sin(life * Math.PI) > 0.35 + hash(i + 1) * 0.3) s.rect(x, y, i % 7 === 0 ? 2 : 1, i % 7 === 0 ? 2 : 1, f.color); }
        break;
      case 'embers':
        for (let i = 0; i < 16; i++) { const life = (t * (0.3 + hash(i) * 0.4) + hash(i + 7)) % 1; if (life < 0.92) s.rect(f.x + (hash(i + 2) - 0.5) * 34 + Math.sin(t * 2 + i) * 5 * life, f.y - life * (60 + hash(i) * 50), 1, 1, life < 0.4 ? '#ffe08a' : life < 0.7 ? '#ff9a3c' : '#a83a1c'); }
        break;
      case 'fire': {
        const frame = Math.floor(t * 9);
        for (let x = -f.size; x <= f.size; x++) {
          const k = 1 - Math.abs(x) / (f.size + 1), top = k * f.size * (1.3 + hash(frame * 13 + x) * 1.1);
          s.rect(f.x + x, f.y - top, 1, top, '#d9481c'); s.rect(f.x + x, f.y - top * 0.68, 1, top * 0.68, '#ff9a2c'); if (k > 0.35) s.rect(f.x + x, f.y - top * 0.38, 1, top * 0.38, '#ffe890');
        }
        break;
      }
      case 'twinkle':
        for (let i = 0; i < 14; i++) if (Math.sin(t * (1 + hash(i)) + i * 4) > 0.75) { const x = hash(i + 20) * w, y = hash(i + 33) * f.y1; s.px(x, y, '#ffffff'); s.px(x + 1, y, '#8ea4cc'); s.px(x - 1, y, '#8ea4cc'); s.px(x, y - 1, '#8ea4cc'); s.px(x, y + 1, '#8ea4cc'); }
        break;
      case 'pulse': {
        const k = 0.5 + 0.5 * Math.sin(t * 1.7);
        ctx.globalAlpha = 0.35 + k * 0.4; s.glow(f.x, f.y, f.r * (0.85 + k * 0.25), f.color, 0.8); ctx.globalAlpha = 1;
        break;
      }
      case 'water':
        ctx.globalAlpha = 0.45;
        for (let i = 0; i < 26; i++) { const y = f.y0 + hash(i) * (f.y1 - f.y0), x = hash(i + 4) * w + Math.sin(t * 0.8 + i) * 10; if (Math.sin(t * 1.4 + i * 3) > 0) s.rect(x, y, 6 + hash(i + 2) * 16, 1, f.color); }
        ctx.globalAlpha = 1;
        break;
      case 'smoke':
        for (let i = 0; i < 9; i++) { const life = (t * 0.16 + i / 9) % 1; ctx.globalAlpha = 0.32 * (1 - life); s.disc(f.x + Math.sin(t * 0.6 + i) * 3 + life * 14, f.y - life * 46, Math.round(2 + life * 6), '#a8acc0'); }
        ctx.globalAlpha = 1;
        break;
      case 'drip':
        for (let i = 0; i < 9; i++) { const k = (t * (0.5 + hash(i) * 0.4) + hash(i + 5)) % 1.6; if (k < 1) s.rect(12 + hash(i + 12) * (w - 24), 16 + k * k * 138, 1, 3, f.color); }
        break;
      case 'lightning':
        if (hash(Math.floor(t * 2.2)) > 0.93) { let x = hash(Math.floor(t * 2.2) + 1) * w; for (let y = 0; y < 100; y += 3) { x += (hash(y + Math.floor(t * 9)) - 0.5) * 11; s.rect(x, y, 2, 3, '#ffffff'); } }
        break;
    }
  }
}
