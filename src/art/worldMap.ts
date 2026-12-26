/** The illustrated map of Aetheria, 320 x 220. Region positions match worldLocations.ts. */

import { Surface, mix, seeded, shade } from './surface';

export const MAP_W = 320;
export const MAP_H = 220;

interface Place { x: number; y: number; ground: string }
export const MAP_PLACES: Record<string, Place> = {
  eldermoor: { x: 92, y: 158, ground: '#7a9a4a' },
  aetherwood: { x: 162, y: 130, ground: '#3f7040' },
  guild_outpost: { x: 64, y: 96, ground: '#93a05a' },
  black_hollow: { x: 244, y: 172, ground: '#6b5c50' },
  ancient_ruins: { x: 206, y: 66, ground: '#b09a62' },
  sunken_dungeon: { x: 118, y: 40, ground: '#c9d8e4' },
  corrupted_scar: { x: 268, y: 102, ground: '#5c3f6c' }
};

export const MAP_ROADS: [string, string, [number, number][]][] = [
  ['eldermoor', 'aetherwood', [[118, 156], [138, 140]]],
  ['eldermoor', 'guild_outpost', [[80, 138], [62, 118]]],
  ['guild_outpost', 'sunken_dungeon', [[70, 72], [92, 54]]],
  ['aetherwood', 'black_hollow', [[190, 146], [214, 168]]],
  ['aetherwood', 'ancient_ruins', [[176, 106], [188, 84]]],
  ['ancient_ruins', 'corrupted_scar', [[236, 70], [258, 84]]],
  ['ancient_ruins', 'sunken_dungeon', [[172, 46], [146, 38]]]
];

const field = (seed: number) => {
  const r = seeded(seed), v = Array.from({ length: 4096 }, r);
  const at = (x: number, y: number) => v[((y & 63) * 64 + (x & 63))];
  return (x: number, y: number) => {
    const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), w = g * g * (3 - 2 * g);
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - w) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * w;
  };
};

const LANDMARK: Record<string, (s: Surface, x: number, y: number) => void> = {
  eldermoor: (s, x, y) => { s.cottage(x - 22, y + 2, 17, 17, { chimney: true }); s.cottage(x + 7, y + 1, 16, 15, { roof: '#6a3526' }); s.cottage(x - 7, y + 9, 18, 19, { roof: '#7a4a2a' }); for (let i = -28; i < 30; i += 4) s.rect(x + i, y + 10 + Math.abs(i) * -0.12, 2, 4, '#5a3f28'); },
  aetherwood: (s, x, y) => { const r = seeded(5); for (let i = 0; i < 18; i++) { const px = x + (r() - 0.5) * 58; s.pine(px, y - 6 + i * 1.1, 17 + r() * 8, '#1f4a30', '#3f7f4c'); } s.crystal(x + 2, y + 10, 9, 24, '#4fd0f4'); s.glow(x + 2, y, 20, '#2f8fb8', 0.7); },
  guild_outpost: (s, x, y) => { s.bricks(x - 15, y - 14, 30, 22, '#9a9486', 6, 4, 2); [-18, 11].forEach(d => { s.bricks(x + d, y - 24, 8, 32, '#aaa494', 4, 4, 5); for (let i = 0; i < 8; i += 3) s.rect(x + d + i, y - 27, 2, 3, '#aaa494'); }); s.rect(x - 4, y - 4, 8, 12, '#3a2415'); s.rect(x, y - 36, 1, 22, '#4a3524'); s.poly([[x + 1, y - 36], [x + 13, y - 32], [x + 1, y - 27]], '#2f5fae'); },
  black_hollow: (s, x, y) => { s.peaks(y + 10, 0, 0, 1, '#000000', '#000000'); [[-22, 26, 13], [18, 30, 14], [-4, 36, 16]].forEach(([d, h, w]) => { s.poly([[x + d - w, y + 10], [x + d, y + 10 - h], [x + d + w, y + 10]], '#3c3236'); s.poly([[x + d - w, y + 10], [x + d, y + 10 - h], [x + d + 1, y + 10]], '#6a5a58'); }); s.disc(x - 3, y + 6, 7, '#0d090c'); s.rect(x - 10, y + 6, 15, 6, '#0d090c'); s.px(x - 6, y + 4, '#ff5a4a'); s.px(x - 1, y + 4, '#ff5a4a'); },
  ancient_ruins: (s, x, y) => { [[-20, 22], [-9, 30], [4, 18], [16, 27]].forEach(([d, h]) => s.column(x + d, y + 8 - h, y + 8, 6, '#d8c89c')); s.rect(x - 22, y - 25, 18, 4, '#cbb988'); s.rect(x - 26, y + 8, 52, 4, '#a8966c'); s.rect(x - 26, y + 8, 52, 1, '#efe0b4'); },
  sunken_dungeon: (s, x, y) => { s.poly([[x - 38, y + 12], [x - 14, y - 26], [x + 4, y + 12]], '#6f86a4'); s.poly([[x - 38, y + 12], [x - 14, y - 26], [x - 15, y + 12]], '#a8bed6'); s.poly([[x - 22, y - 13], [x - 14, y - 26], [x - 7, y - 11], [x - 13, y - 14]], '#ffffff'); s.poly([[x + 2, y + 12], [x + 24, y - 18], [x + 42, y + 12]], '#6f86a4'); s.poly([[x + 2, y + 12], [x + 24, y - 18], [x + 23, y + 12]], '#a8bed6'); s.poly([[x + 17, y - 8], [x + 24, y - 18], [x + 30, y - 8], [x + 25, y - 10]], '#ffffff'); s.bricks(x - 6, y - 12, 18, 24, '#5a789e', 5, 4, 3); s.poly([[x - 8, y - 12], [x + 3, y - 26], [x + 14, y - 12]], '#3a5276'); s.rect(x, y + 1, 6, 11, '#0a1424'); s.disc(x + 3, y - 6, 2, '#8beaff'); },
  corrupted_scar: (s, x, y) => { s.glow(x, y, 34, '#7a2fa0', 0.8); s.crystal(x - 13, y + 10, 9, 24, '#8a3ab8', -5); s.crystal(x + 12, y + 10, 10, 28, '#7a2fa8', 6); s.crystal(x, y + 12, 13, 38, '#b04ae0'); for (let i = 0; i < 6; i++) { let a = x + (i - 3) * 7, b = y + 12; for (let k = 0; k < 14; k++) { a += Math.sin(i * 3 + k) * 1.4; b += 1; s.px(a, b, k % 3 ? '#e07aff' : '#ffd0ff'); } } }
};

export function paintMap(s: Surface, corruption: number) {
  const n = field(11), m = field(29);
  const places = Object.entries(MAP_PLACES);
  const blight = MAP_PLACES.corrupted_scar, reach = 24 + corruption * 1.15;
  const land = (x: number, y: number) => {
    const dx = (x - 162) / 156, dy = (y - 108) / 106;
    return 1 - (dx * dx + dy * dy) + (n(x / 26, y / 26) - 0.5) * 0.75 + (m(x / 9, y / 9) - 0.5) * 0.2;
  };
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
    const v = land(x, y);
    let c: string;
    if (v < 0.16) c = v < -0.05 ? '#16324e' : v < 0.07 ? '#1f4767' : '#2f6684';
    else if (v < 0.2) c = '#d8c48a';
    else {
      let best = 1e9, ground = '#7a9a4a';
      const wx = x + (n(x / 12, y / 12) - 0.5) * 34, wy = y + (m(x / 12, y / 12) - 0.5) * 34;
      for (const [, p] of places) { const d = Math.hypot(wx - p.x, wy - p.y); if (d < best) { best = d; ground = p.ground; } }
      c = shade(ground, (n(x / 5, y / 5) - 0.5) * 0.24 + (m(x / 2.4, y / 2.4) - 0.5) * 0.1);
      const d = Math.hypot(x - blight.x, y - blight.y) + (n(x / 8, y / 8) - 0.5) * 34;
      if (d < reach) c = mix(c, '#4a2860', Math.min(0.85, (1 - d / reach) * 1.5));
    }
    s.px(x, y, c);
  }
  const r = seeded(60);
  for (let i = 0; i < 70; i++) { const x = r() * MAP_W, y = r() * MAP_H; if (land(x, y) < 0) s.rect(x, y, 4 + r() * 5, 1, '#2c5878'); }

  // River from the northern snows to the sea
  let rx = 132, ry = 60;
  while (ry < 214 && land(rx, ry) > 0.12) { rx += Math.sin(ry / 9) * 1.1 - 0.12; ry += 1; s.rect(rx, ry, 3, 1, '#2f7a9e'); s.px(rx, ry, '#7ac4dc'); }

  // Loose trees and hills between the landmarks
  const open = (x: number, y: number) => land(x, y) > 0.27 && places.every(([, p]) => Math.hypot(x - p.x, y - p.y) > 30);
  const props: [number, number, number][] = [];
  for (let i = 0; i < 420; i++) { const x = r() * MAP_W, y = 14 + r() * (MAP_H - 20); if (open(x, y)) props.push([x, y, r()]); }
  props.sort((a, b) => a[1] - b[1]).forEach(([x, y, k]) => {
    const snowy = y < 62 && x < 190, blighted = Math.hypot(x - blight.x, y - blight.y) < reach;
    if (k < 0.16) { const h = 8 + k * 40; s.poly([[x - h, y], [x, y - h], [x + h, y]], snowy ? '#7f94ae' : '#7a7258'); s.poly([[x - h, y], [x, y - h], [x + 1, y]], snowy ? '#c4d4e4' : '#a89e78'); if (snowy) s.poly([[x - 3, y - h + 4], [x, y - h], [x + 3, y - h + 4]], '#ffffff'); }
    else if (k < 0.6) s.pine(x, y, 8 + k * 7, blighted ? '#2c1c3a' : snowy ? '#38536a' : '#2f5a34', blighted ? '#5a3a78' : snowy ? '#dfeaf4' : '#5a8a48');
  });

  MAP_ROADS.forEach(([a, b, mid]) => {
    const pts: [number, number][] = [[MAP_PLACES[a].x, MAP_PLACES[a].y + 10], ...mid, [MAP_PLACES[b].x, MAP_PLACES[b].y + 10]];
    pts.slice(1).forEach((q, i) => { const p = pts[i], len = Math.hypot(q[0] - p[0], q[1] - p[1]); for (let k = 0; k < len; k++) { const t = k / len; if (k % 5 < 3) { s.rect(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t + 1, 2, 1, '#4a3420'); s.rect(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, 2, 1, '#f0dcaa'); } } });
  });
  places.sort((a, b) => a[1].y - b[1].y).forEach(([id, p]) => LANDMARK[id](s, p.x, p.y));

  // Compass and frame
  s.disc(294, 196, 13, '#2a1c11'); s.disc(294, 196, 11, '#d8c08a'); s.poly([[294, 186], [297, 196], [291, 196]], '#a83a2a'); s.poly([[294, 206], [297, 196], [291, 196]], '#3a2a1c');
  [[0, 0, MAP_W, 3], [0, MAP_H - 3, MAP_W, 3], [0, 0, 3, MAP_H], [MAP_W - 3, 0, 3, MAP_H]].forEach(([x, y, w, h]) => s.rect(x, y, w, h, '#3a2415'));
}
