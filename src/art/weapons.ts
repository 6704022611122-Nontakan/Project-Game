/** Every weapon is drawn once here, so what hangs in the shop is what a hero carries. */

import { mat, P, Sculpt } from './sculpt';
import { mix, shade } from './surface';

export type WeaponKind = 'sword' | 'greatsword' | 'rapier' | 'daggers' | 'hammer' | 'axe' | 'greataxe' | 'halberd' | 'spear' | 'bow' | 'staff' | 'wand' | 'flail' | 'ladle' | 'torch' | 'claws' | 'lute' | 'scythe' | 'crook' | 'crossbow' | 'mace' | 'katana' | 'whip' | 'trident' | 'gauntlets' | 'tome' | 'bare';
export interface WeaponLook {
  kind: WeaponKind;
  /** Metal, handle, accent. */
  a: string; b: string; c: string;
  glow?: string;
  /** Staff heads and blade shapes. */
  top?: 'orb' | 'star' | 'thorn' | 'lantern' | 'crystal' | 'moon' | 'skull';
  edge?: 'saw' | 'wave' | 'broken';
}

const W = (kind: WeaponKind, a: string, b: string, c: string, rest: Partial<WeaponLook> = {}): WeaponLook => ({ kind, a, b, c, ...rest });

export const WEAPON_LOOKS: Record<string, WeaponLook> = {
  iron_sword: W('sword', '#a9b4c4', '#6b3f22', '#b8863a'), steel_claymore: W('greatsword', '#b9c6d6', '#4a2c1c', '#8a97a8'),
  silver_rapier: W('rapier', '#dfe7f2', '#3a3f66', '#d9b45a'), war_hammer: W('hammer', '#7f8896', '#5a3a22', '#b8863a'),
  recurve_bow: W('bow', '#e8dcc0', '#8a5228', '#c9a15a'), apprentice_staff: W('staff', '#b8863a', '#6f4526', '#5ab8e8', { top: 'orb' }),
  arcane_wand: W('wand', '#cdb4f0', '#4a2f5a', '#b46af0', { glow: '#c88aff', top: 'star' }), rogue_daggers: W('daggers', '#b4bfce', '#3a2a22', '#8a97a8'),
  daggers_eclipse: W('daggers', '#5a4a86', '#1c1428', '#f0a83a', { glow: '#a86aff', edge: 'wave' }), holy_flail: W('flail', '#e8cf7a', '#7a5230', '#fff2b0', { glow: '#ffe68a' }),
  aether_blade: W('sword', '#7ed0f2', '#27406e', '#e6f6ff', { glow: '#6adcff' }), sunforged_halberd: W('halberd', '#f2b84a', '#7a3520', '#ff7a2a', { glow: '#ffb03a' }),
  wolfbite_axe: W('axe', '#d9d2c0', '#5a3a26', '#8f2f2a', { edge: 'saw' }), frost_spear: W('spear', '#a6e4f6', '#4a5f80', '#e8fbff', { glow: '#8ae6ff' }),
  storm_bow: W('bow', '#fff2a0', '#3f5a92', '#ffe04a', { glow: '#ffe66a' }), mothers_ladle: W('ladle', '#c9ced8', '#8a5a34', '#e8dcc0'),
  wellkeepers_blade: W('greatsword', '#4c5a72', '#1c1a2a', '#6af0c8', { glow: '#4ae0b8', edge: 'broken' }), starlit_staff: W('staff', '#c9d6f6', '#33406e', '#bfeaff', { glow: '#9ae6ff', top: 'star' }),
  // Taken from monsters
  troll_maul: W('hammer', '#8a9a7a', '#6a4a30', '#c8ccd4'), basilisk_fang: W('daggers', '#c8d84a', '#4a6a2a', '#e0b02a', { glow: '#b8f04a', edge: 'wave' }),
  cinder_flail: W('flail', '#7a3a2a', '#3a2020', '#ff7a1e', { glow: '#ff8a2a' }), gravebinder: W('staff', '#a8b0a0', '#2a2420', '#7af08a', { glow: '#7af08a', top: 'skull' }),
  captains_sabre: W('sword', '#c8b896', '#5a2a2a', '#c9a14a', { edge: 'wave' }), marrow_bow: W('bow', '#c8f0a0', '#e0d6bc', '#6a3a2a', { glow: '#b0f07a' }),
  voidpiercer: W('spear', '#b86af0', '#241430', '#ffb0ff', { glow: '#d86aff' }), sacrificial_knife: W('daggers', '#d8dce4', '#5a1c3a', '#d84aff', { edge: 'wave' }),
  fallen_star_blade: W('greatsword', '#dcefff', '#2a2a66', '#8ae0ff', { glow: '#a8f0ff' }), royal_sceptre: W('wand', '#f0c84a', '#7a3a8a', '#f08aff', { glow: '#f0a0ff' }), colossus_core: W('hammer', '#6a6080', '#2a2434', '#c06aff', { glow: '#c86aff' }),
  hunters_crossbow: W('crossbow', '#d8d8e0', '#5a3a26', '#9aa4b4'), duelist_sabre: W('rapier', '#e8eef8', '#7a2430', '#f0c84a'), moon_scythe: W('scythe', '#c8d8f0', '#33304a', '#a8c8ff', { glow: '#a8c8ff' }), druid_crook: W('crook', '#8a7a4a', '#7a5a34', '#7ad05a'),
  // The armoury
  flanged_mace: W('mace', '#a8b2c0', '#5a3a26', '#c9a14a'), iron_knuckles: W('gauntlets', '#98a2b0', '#5a4030', '#d0d8e0'), woodcutters_axe: W('greataxe', '#aab4c0', '#8a5a34', '#6a4a30'), fishers_trident: W('trident', '#b0b8b0', '#7a6a4a', '#5a8a9a'),
  drovers_whip: W('whip', '#8a5a34', '#4a2f1e', '#c9a06a'), field_grimoire: W('tome', '#e8dcc0', '#7a3a2a', '#d9a441', { glow: '#ffd890' }),
  moonlit_katana: W('katana', '#dfe8f8', '#2a3052', '#c8d0e8', { glow: '#c8d8ff' }), glass_rapier: W('rapier', '#c8f4ff', '#8ab8c8', '#ffffff', { glow: '#d8faff' }), repeating_crossbow: W('crossbow', '#c8ccd4', '#6a3a26', '#d9a441'),
  storm_fists: W('gauntlets', '#5a8ae0', '#2a3052', '#ffe66a', { glow: '#8ab8ff' }), twin_fangs: W('daggers', '#f0e6cc', '#6a2430', '#e04a5a', { glow: '#ff6a7a', edge: 'wave' }), border_glaive: W('halberd', '#c0ccd8', '#3a5a4a', '#c94a3a'), tomb_greatsword: W('greatsword', '#8a9a98', '#3a3a34', '#a8b89a', { edge: 'broken' }),
  ember_katana: W('katana', '#ff9a4a', '#2a1a1a', '#ffd86a', { glow: '#ff7a2a' }), serpent_whip: W('whip', '#5aa84a', '#2a4a2a', '#c8f05a', { glow: '#8af04a' }), tide_trident: W('trident', '#7ad0e8', '#2a4a6a', '#e8fbff', { glow: '#6ad8ff' }), bonfire_wand: W('wand', '#8a4a2a', '#5a2a1a', '#ff9a2a', { glow: '#ff9a3a' }),
  headsman: W('greataxe', '#6a6a78', '#2a1c1c', '#a82a2a', { glow: '#c83a3a' }), book_of_names: W('tome', '#fff8e0', '#6a1f2a', '#f0c84a', { glow: '#ffe68a' }), dawn_lance: W('spear', '#fff0b0', '#c89a4a', '#ffb84a', { glow: '#ffe08a' }),
  torch: W('torch', '#4a4a56', '#7a4a28', '#ff9a2a', { glow: '#ffb03a' })
};

/** What somebody holds when they carry nothing with a look of its own. */
export const HELD_LOOKS: Record<string, WeaponLook> = {
  sword_shield: WEAPON_LOOKS.iron_sword, torch: WEAPON_LOOKS.torch, bow: WEAPON_LOOKS.recurve_bow, dagger: WEAPON_LOOKS.rogue_daggers,
  staff_aether: W('staff', '#b8863a', '#6f4526', '#4ac8f8', { glow: '#6adcff', top: 'orb' }), battleaxe: W('greataxe', '#aab4c2', '#5a3a26', '#b8863a')
};

/** Draws from the grip at (x, y) toward angle a. k scales it: 1 suits a hero's hand. */
export function drawWeapon(s: Sculpt, l: WeaponLook, x: number, y: number, a: number, k = 1) {
  if (l.kind === 'bare') return;
  const c = Math.cos(a), n = Math.sin(a);
  const T = (u: number, v: number): P => [x + (u * c - v * n) * k, y + (u * n + v * c) * k];
  const m = mat(l.a, 'metal'), h = mat(l.b), acc = mat(l.c, 'metal');
  const rod = (u0: number, u1: number, r: number, stuff = h) => { const p = T(u0, 0), q = T(u1, 0); s.tube([[p[0], p[1], Math.max(0.7, r * k)], [q[0], q[1], Math.max(0.7, r * k)]], stuff); };
  const flat = (pts: P[], stuff = m, bevel = 1.6, bias = 0) => s.plate(pts.map(p => T(p[0], p[1])), stuff, Math.max(1, bevel * k), [0, 0], bias);
  const orb = (u: number, v: number, r: number, stuff = acc) => { const p = T(u, v); s.ball(p[0], p[1], Math.max(0.9, r * k), Math.max(0.9, r * k), stuff); };
  const spark = (u: number, v: number, color: string) => { const p = T(u, v); s.dot(p[0], p[1], color, true); };
  const seam = (u0: number, u1: number, v = 0, color?: string) => { const p = T(u0, v), q = T(u1, v); if (color) s.line(p[0], p[1], q[0], q[1], color, true); else s.crease(p[0], p[1], q[0], q[1], -2); };
  const light = (u: number, r: number, alpha = 0.32) => { if (l.glow) { const p = T(u, 0); s.halo(p[0], p[1], r * k, l.glow, alpha); } };

  if (l.kind === 'sword' || l.kind === 'greatsword' || l.kind === 'rapier') {
    const big = l.kind === 'greatsword', thin = l.kind === 'rapier', len = big ? 34 : thin ? 27 : 24, half = big ? 3.6 : thin ? 1.1 : 2.5;
    light(len * 0.55, len * 0.5);
    rod(big ? -9 : -5, 2, 1.5); orb(big ? -10 : -6, 0, 2);
    const tip: P[] = l.edge === 'broken' ? [[len - 3, half], [len - 1, half * 0.2], [len - 6, -half * 0.2], [len + 2, -half]] : [[len - 3 - half, half], [len + 1, 0], [len - 3 - half, -half]];
    flat([[3, -half], [3, half], ...tip], m, half);
    if (l.edge === 'wave') for (let i = 0; i < 4; i++) orb(8 + i * 5, i % 2 ? half : -half, 1);
    if (!thin) seam(5, len - 7, 0, l.glow ? mix(l.glow, '#ffffff', 0.35) : undefined);
    if (big) flat([[1, -8], [4, -7], [4, 7], [1, 8]], acc, 1.4); else if (thin) { orb(2, 0, 3.4); orb(2, 1, 1.6, h); } else flat([[1, -5.5], [3.6, -4.6], [3.6, 4.6], [1, 5.5]], acc, 1.3);
    if (l.glow) { spark(2, 0, '#ffffff'); spark(len - 4, 0, '#ffffff'); }
  } else if (l.kind === 'daggers') {
    light(10, 9);
    rod(-3, 2, 1.4); flat([[1, -3.6], [2.8, -3], [2.8, 3], [1, 3.6]], acc, 1.2);
    flat(l.edge === 'wave' ? [[3, -1.8], [3, 1.8], [7, 3], [11, 0.8], [16, 1], [12, -1.6], [8, -0.6]] : [[3, -2], [3, 2], [11, 2], [16, 0], [11, -2]], m, 1.8);
    if (l.glow) seam(4, 12, 0, l.glow);
  } else if (l.kind === 'hammer') {
    light(21, 12);
    rod(-9, 24, 1.5); rod(-6, -1, 1.9, mat(shade(l.b, -0.25)));
    flat([[16, -8], [26, -8], [27, -5], [27, 5], [26, 8], [16, 8], [15, 5], [15, -5]], m, 2.4); flat([[15, -9.5], [27, -9.5], [27, -6.5], [15, -6.5]], acc, 1); flat([[15, 6.5], [27, 6.5], [27, 9.5], [15, 9.5]], acc, 1);
    orb(21, 0, 2.2);
    if (l.glow) spark(21, 0, '#ffffff');
  } else if (l.kind === 'axe' || l.kind === 'greataxe') {
    const g = l.kind === 'greataxe', u = g ? 24 : 18;
    light(u, 13);
    rod(g ? -10 : -5, u + 3, 1.5); rod(-3, 2, 1.8, mat(shade(l.b, -0.25)));
    const head = (d: number): P[] => l.edge === 'saw'
      ? [[u - 3, 0], [u - 6, d * 6], [u - 4, d * 7], [u - 3, d * 9.5], [u - 1, d * 7.6], [u + 1, d * 9.8], [u + 3, d * 7.4], [u + 5, d * 8.6], [u + 5, d * 5], [u + 2, 0]]
      : [[u - 3, 0], [u - 4, d * 4], [u - 8, d * 8], [u - 3, d * 9.6], [u + 3, d * 9.6], [u + 8, d * 7.5], [u + 3, d * 4], [u + 2, 0]];
    flat(head(1), m, 2.2); if (g) flat(head(-1), m, 2.2); else flat([[u - 2, -1], [u - 1, -5], [u + 1, -5], [u + 1, -1]], acc, 1);
    orb(u - 0.5, 0, 2.1);
    if (l.glow) { spark(u, 6, l.glow); spark(u, -6, l.glow); spark(u, 0, '#ffffff'); }
  } else if (l.kind === 'halberd' || l.kind === 'spear' || l.kind === 'scythe') {
    light(28, 12);
    rod(-14, 26, 1.3);
    if (l.kind === 'spear') { flat([[24, -1.4], [27, -4], [38, 0], [27, 4], [24, 1.4]], m, 2); seam(27, 34, 0, l.glow); orb(23, 0, 2.1); }
    else if (l.kind === 'scythe') { flat([[24, 2], [28, 1], [29, -5], [25, -13], [17, -19], [22, -11], [24, -4]], m, 1.8); orb(25, 0, 2); }
    else { flat([[25, -1.4], [37, 0], [25, 1.4]], m, 1.4); flat([[17, 0], [16, 5], [13, 9], [20, 10.5], [26, 8], [24, 4], [24, 0]], m, 2.2); flat([[18, 0], [19, -7], [22, -5], [23, 0]], m, 1.6); orb(21, 0, 1.9); }
    if (l.glow) spark(21, 0, '#ffffff');
  } else if (l.kind === 'bow') {
    light(0, 16, 0.24);
    // Bows stand across the aim line: v runs along the limbs
    const pt = (u: number, v: number, r: number): [number, number, number] => { const p = T(u, v); return [p[0], p[1], Math.max(0.75, r * k)]; };
    const A = T(-5.5, -17.5), B = T(-5.5, 17.5), G = T(-6, 0);
    s.line(A[0], A[1], G[0], G[1], mix(l.a, '#ffffff', 0.3), true); s.line(G[0], G[1], B[0], B[1], mix(l.a, '#ffffff', 0.3), true);
    s.tube([pt(-6, -18, 0.8), pt(-3, -17, 1.1), pt(1.5, -11, 1.6), pt(3, -4, 2), pt(3, 4, 2), pt(1.5, 11, 1.6), pt(-3, 17, 1.1), pt(-6, 18, 0.8)], h);
    s.tube([pt(3, -2.5, 2.2), pt(3, 2.5, 2.2)], acc);
    if (l.glow) { spark(1, -11, l.glow); spark(1, 11, l.glow); }
  } else if (l.kind === 'staff' || l.kind === 'crook') {
    const top = l.top || 'orb';
    light(25, 11, 0.4);
    rod(-15, 21, 1.4); rod(-2, 2, 1.8, mat(shade(l.b, -0.28)));
    if (l.kind === 'crook') s.tube([[...T(20, 0), 1.6 * k], [...T(27, 1), 1.6 * k], [...T(31, 5), 1.5 * k], [...T(28, 9), 1.4 * k], [...T(24, 8), 1.2 * k]] as any, h);
    else if (top === 'star') { flat([[25, -8], [27, -2.4], [34, 0], [27, 2.4], [25, 8], [23, 2.4], [18, 0], [23, -2.4]], acc, 1.8); spark(25, 0, '#ffffff'); spark(26, 0, '#ffffff'); spark(24, 0, '#ffffff'); }
    else if (top === 'moon') { flat([[19, 1], [22, 7], [29, 8], [34, 3], [29, 5], [25, 3], [24, -1], [27, -5], [21, -4]], acc, 1.8); orb(28, 0, 1.6, mat('#ffffff')); }
    else if (top === 'thorn') { [[-1, 7], [1, 8]].forEach(([d, r]) => s.tube([[...T(18, 0), 1.5 * k], [...T(22, d * 5), 1.3 * k], [...T(27, d * r * 0.8), 1.1 * k], [...T(31, d * 2), 0.7 * k]] as any, h)); orb(26, 0, 3.2); spark(25, -1, '#ffffff'); }
    else if (top === 'crystal') { flat([[19, -3], [23, -4.6], [33, 0], [23, 4.6], [19, 3]], acc, 2.4); flat([[19, -3], [24, -8], [22, -3]], acc, 1.2); flat([[19, 3], [24, 8], [22, 3]], acc, 1.2); spark(26, 0, '#ffffff'); }
    else if (top === 'lantern') { rod(20, 24, 1.2, m); flat([[23, -4.5], [25, -5], [33, -4], [35, 0], [33, 4], [25, 5], [23, 4.5]], m, 1.4); flat([[25.5, -3], [32, -2.6], [32, 2.6], [25.5, 3]], mat(l.c), 3, 1.2); spark(28, 0, '#ffffff'); spark(29, 0, '#fff6c0'); }
    else if (top === 'skull') { orb(25, 0, 4.4, mat('#e0d6bc')); spark(25, -1.6, l.glow || '#ff5a4a'); spark(25, 1.6, l.glow || '#ff5a4a'); }
    else { flat([[19, -3.4], [22, -4.6], [22, 4.6], [19, 3.4]], m, 1.2); orb(26, 0, 4.6); spark(27, -1.5, '#ffffff'); spark(28, -1, '#ffffff'); }
  } else if (l.kind === 'wand') {
    light(15, 9, 0.4); rod(-4, 11, 1.2); rod(-4, -1, 1.7, acc);
    flat([[14, -4.6], [15.4, -1.4], [19, 0], [15.4, 1.4], [14, 4.6], [12.6, 1.4], [10, 0], [12.6, -1.4]], acc, 1.6); spark(14, 0, '#ffffff');
  } else if (l.kind === 'flail') {
    light(17, 11); rod(-5, 11, 1.5); orb(11, 0, 1.8);
    [[13, 1], [15, 3], [17, 4]].forEach(([u, v]) => orb(u, v, 0.9, m)); orb(20, 7, 4.4, m);
    [[20, 13], [26, 7], [14, 9], [24, 11.5], [24.5, 2.5], [16, 2.8]].forEach(([u, v]) => orb(u, v, 1.1, m));
    if (l.glow) spark(20, 6, '#ffffff');
  } else if (l.kind === 'ladle') { rod(-6, 16, 1.2); s.tube([[...T(16, 0), 1.2 * k], [...T(19, 2), 1.3 * k]] as any, m); orb(21, 5, 5, m); orb(20.4, 3.4, 3.2, mat('#4a5262')); }
  else if (l.kind === 'torch') {
    rod(-6, 11, 1.6); flat([[9, -3], [14, -3.6], [14, 3.6], [9, 3]], m, 1.2);
    const p = T(19, 0); s.halo(p[0], p[1], 13 * k, l.glow || '#ffb03a', 0.42);
    flat([[13, -3.6], [17, -4.6], [21, -2.4], [27, 0.6], [22, 2.6], [18, 4.4], [13, 3.4]], mat('#ff6a1e'), 1.6); flat([[13.5, -2], [17, -2.6], [22, 0.4], [17, 2.4], [13.5, 2]], mat('#ffd24a'), 1.6, 0.6); spark(15, 0, '#fff8d8'); spark(16, 0, '#fff8d8');
  } else if (l.kind === 'claws') { orb(2, 0, 3.4, h); [-2.6, 0, 2.6].forEach(v => flat([[3, v - 1], [3, v + 1], [14, v * 1.5]], m, 1)); }
  else if (l.kind === 'mace') { light(18, 11); rod(-7, 16, 1.5); rod(-5, -1, 1.8, mat(shade(l.b, -0.25))); orb(18, 0, 4, m); [-1, 0, 1].forEach(v => flat([[13, v * 4.6 - 1], [15, v * 6.4 - 1.2], [20, v * 6.4 - 1], [23, v * 4 - 0.8], [23, v * 4 + 0.8], [20, v * 6.4 + 1], [15, v * 6.4 + 1.2], [13, v * 4.6 + 1]], m, 1)); orb(24, 0, 1.6); }
  else if (l.kind === 'katana') {
    light(15, 13); rod(-8, 1, 1.5); [-6, -3, 0].forEach(u => orb(u, 0, 0.9)); flat([[1, -3.6], [2.6, -3.8], [2.6, 3.8], [1, 3.6]], acc, 1);
    flat([[3, 1.6], [12, 2.4], [21, 1.2], [29, -3.4], [22, -1.8], [12, -0.8], [3, -1.4]], m, 1.4); seam(5, 14, 1.2, l.glow ? mix(l.glow, '#ffffff', 0.4) : undefined); if (l.glow) spark(27, -2.4, '#ffffff');
  } else if (l.kind === 'whip') {
    rod(-5, 5, 1.5); orb(-6, 0, 1.8); orb(5, 0, 1.6);
    const curl: P[] = [[6, 0], [11, -5], [17, -7], [23, -4], [26, 2], [23, 8], [17, 9], [15, 5], [19, 3]];
    if (l.glow) light(20, 11); s.tube(curl.map(([u, v], i) => [...T(u, v), Math.max(0.7, (1.9 - i * 0.16) * k)]) as any, m); curl.slice(1, -1).forEach(([u, v]) => orb(u, v, 0.7)); if (l.glow) spark(19, 3, '#ffffff');
  } else if (l.kind === 'trident') {
    light(28, 12); rod(-14, 24, 1.3); orb(23, 0, 2.1); flat([[23, -6.4], [25, -6.4], [25, 6.4], [23, 6.4]], m, 1);
    [-1, 0, 1].forEach(d => { const v = d * 5.6, tip = d ? 35 : 38; flat([[24, v - 1], [tip - 5, v - 0.9], [tip - 5, v - 2], [tip, v], [tip - 5, v + 2], [tip - 5, v + 0.9], [24, v + 1]], m, 1); }); if (l.glow) { spark(37, 0, '#ffffff'); spark(34, 5.6, l.glow); spark(34, -5.6, l.glow); }
  } else if (l.kind === 'crossbow') {
    light(10, 13, 0.24); rod(-7, 15, 1.9); flat([[-9, -1], [-4, -2], [-4, 3.4], [-9, 5]], h, 1.4); flat([[1, 2], [3, 2], [2, 6]], acc, 0.8);
    s.tube([[...T(8, -12), 0.9 * k], [...T(12, -8), 1.4 * k], [...T(14, 0), 1.8 * k], [...T(12, 8), 1.4 * k], [...T(8, 12), 0.9 * k]] as any, m); const A = T(8, -12), B = T(8, 12), C = T(1, 0); s.line(A[0], A[1], C[0], C[1], '#efe6cf', true); s.line(B[0], B[1], C[0], C[1], '#efe6cf', true);
    const p = T(2, -1), q = T(19, -1); s.line(p[0], p[1], q[0], q[1], '#d8c8a0', true); flat([[17, -3], [22, -1], [17, 1]], acc, 0.8);
  } else if (l.kind === 'gauntlets') { if (l.glow) light(2, 9, 0.45); orb(1, 0, 4.2, m); flat([[-5, -3.2], [-1, -3.8], [-1, 3.8], [-5, 3.2]], h, 1); [-2.6, 0, 2.6].forEach(v => orb(4.4, v, 1.5)); if (l.glow) { spark(5, 0, '#ffffff'); spark(4, 3, l.glow); } }
  else if (l.kind === 'tome') {
    if (l.glow) light(6, 13, 0.45); flat([[1, -9], [12, -8], [12, 8], [1, 9]], h, 1.4); flat([[2, -8], [11, -7], [11, -0.4], [2, -0.6]], m, 1.4); flat([[2, 0.6], [11, 0.4], [11, 7], [2, 8]], m, 1.4);
    [-6, -4, -2.4, 2.4, 4, 6].forEach(v => { const p = T(4, v), q = T(9, v); s.line(p[0], p[1], q[0], q[1], shade(l.a, -0.35)); }); orb(1, -9, 1.2); orb(1, 9, 1.2); if (l.glow) { spark(14, -4, l.glow); spark(16, 1, '#ffffff'); spark(14, 5, l.glow); }
  }
  else if (l.kind === 'lute') { rod(2, 20, 1.2); orb(-2, 0, 6.4, h); orb(-1, 0, 2, mat('#1c120c')); flat([[18, -2.4], [23, -2.8], [23, 2.8], [18, 2.4]], acc, 1); const p = T(-6, 0.4), q = T(20, 0.4); s.line(p[0], p[1], q[0], q[1], '#f2e6c4', true); }
}

export type ShieldLook = { shape: 'round' | 'kite' | 'tower'; a: string; b: string; c: string; spikes?: boolean; glow?: string };
export const SHIELD_LOOKS: Record<string, ShieldLook> = {
  oak_round: { shape: 'round', a: '#7a5a3a', b: '#9a6a3c', c: '#c0c8d0' }, sun_shield: { shape: 'round', a: '#f0c850', b: '#c84a2a', c: '#fff0a0', glow: '#ffd86a' },
  iron_buckler: { shape: 'round', a: '#8a94a4', b: '#6b4226', c: '#c9a15a' }, kite_shield: { shape: 'kite', a: '#aeb9c9', b: '#2f55a0', c: '#e8c45a' },
  tower_bulwark: { shape: 'tower', a: '#7f8896', b: '#7a2a2a', c: '#d9a441' }, spiked_targe: { shape: 'round', a: '#6a717e', b: '#4a2c1c', c: '#e0e6ee', spikes: true },
  mimic_shield: { shape: 'tower', a: '#e0a840', b: '#9a5f30', c: '#e8607a', spikes: true }, warden_wall: { shape: 'tower', a: '#56627e', b: '#2f2a56', c: '#6af0e0', glow: '#6af0e0' },
  mirror_shield: { shape: 'kite', a: '#e8f4ff', b: '#9ad0f0', c: '#ffffff', glow: '#c8f0ff' }
};
export const BARE_HANDS: WeaponLook = { kind: 'bare', a: '#000000', b: '#000000', c: '#000000' };
export const PLAIN_SHIELD: ShieldLook = { shape: 'kite', a: '#aeb9c9', b: '#8a3a30', c: '#d9a441' };

export function drawShield(s: Sculpt, l: ShieldLook, x: number, y: number, k = 1) {
  const m = mat(l.a, 'metal'), f = mat(l.b), g = mat(l.c, 'metal');
  if (l.glow) s.halo(x, y, 14 * k, l.glow, 0.3);
  if (l.shape === 'round') {
    s.ball(x, y, 8.6 * k, 9.4 * k, m); s.ball(x, y, 6.8 * k, 7.6 * k, f); s.crease(x - 5 * k, y - 3 * k, x + 5 * k, y - 3 * k); s.crease(x - 5 * k, y + 3 * k, x + 5 * k, y + 3 * k);
    if (l.spikes) [[-6, -6], [6, -6], [-6, 6], [6, 6]].forEach(([a, b]) => s.ball(x + a * k, y + b * k, 1.3, 1.3, g));
    s.ball(x, y, 2.8 * k, 2.8 * k, g);
  } else {
    const o: P[] = l.shape === 'kite' ? [[-8, -10], [0, -12], [8, -10], [8, 0], [5, 7], [0, 13], [-5, 7], [-8, 0]] : [[-8.5, -13], [0, -15], [8.5, -13], [8.5, 12], [0, 15], [-8.5, 12]];
    s.plate(o.map(([a, b]) => [x + a * k, y + b * k]), m, 2);
    s.plate(o.map(([a, b]) => [x + a * k * 0.76, y + b * k * 0.78]), f, 1.6);
    s.plate([[-1.2, -9], [1.2, -9], [1.2, 8], [-1.2, 8]].map(([a, b]) => [x + a * k, y + b * k]), g, 0.8); s.plate([[-5.4, -4], [5.4, -4], [5.4, -1.8], [-5.4, -1.8]].map(([a, b]) => [x + a * k, y + b * k]), g, 0.8);
    s.ball(x, y - 3 * k, 2.2 * k, 2.2 * k, g);
  }
}

/** Held at a distance: these send something across the field instead of the hero. */
export const SHOTS: Partial<Record<WeaponKind, 'arrow' | 'bolt' | 'orb'>> = { bow: 'arrow', crossbow: 'bolt', staff: 'orb', wand: 'orb', tome: 'orb', crook: 'orb', lute: 'orb' };
export const lookOf = (id?: string): WeaponLook | undefined => WEAPON_LOOKS[(id || '').split('+')[0]];
