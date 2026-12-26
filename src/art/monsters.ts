/** Every creature in Aetheria, sculpted facing right. Ground is three pixels above the bottom edge. */

import { Knot, Mat, mat, P, Pose, Sculpt } from './sculpt';
import { drawShield, drawWeapon, WeaponLook } from './weapons';

type Paint = (s: Sculpt, p: Pose, G: number) => void;
export interface Creature { w: number; h: number; paint: Paint; /** Nudge right, for tails and wings that reach behind. */ dx?: number }

const dark = '#0c0812', bone = '#e6dcc0';
const eyes = (s: Sculpt, pts: P[], c: string, core = '#ffffff', n = 1) => pts.forEach(([x, y]) => { s.halo(x + 1, y, 3 + n * 2, c, 0.5); s.box(x, y, 1 + n, n + 1, c, true); s.dot(x + n, y, core, true); if (n > 1) s.dot(x + n, y + 1, core, true); });
const spikes = (s: Sculpt, pts: [number, number, number, number][], m: Mat, w = 2.4) => pts.forEach(([x, y, dx, dy]) => { const l = Math.hypot(dx, dy) || 1, px = (-dy / l) * w, py = (dx / l) * w; s.plate([[x - px, y - py], [x + dx, y + dy], [x + px, y + py]], m, 1.2); });
const claws = (s: Sculpt, x: number, y: number, c = '#e6dcc0') => [0, 2, 4].forEach(i => { s.dot(x + i, y, c); s.dot(x + i + 1, y + 1, c); });
const sword = (a: string, b: string, c: string, glow?: string): WeaponLook => ({ kind: 'sword', a, b, c, glow });

/** Four-legged hunters: wolves and drakes share a skeleton. */
const beast = (o: { fur: string; belly: string; eye: string; big?: number; wild?: boolean; ice?: boolean }): Creature => ({
  dx: 5, w: o.big ? 90 : 76, h: o.big ? 60 : 50, paint: (s, { bob, act }, G) => {
    const k = o.big || 1, f = mat(o.fur, o.ice ? 'scale' : 'fur'), b = mat(o.belly, 'fur'), claw = '#e8e2d0';
    const X = (x: number) => 4 + x * k, y0 = G - 40 * k + bob, Y = (y: number) => y0 + y * k + (act ? -1 : 0);
    const leg = (x: number, near: boolean, fwd: number) => {
      const v = near ? 0 : -0.35, fx = X(x + fwd);
      s.tube([[X(x), Y(24), 4.4 * k], [X(x - 1.6 + fwd * 0.3), Y(31), 2.9 * k], [fx - 0.5, G - 3, 1.9 * k]], f, v); s.plate([[fx - 2.6, G - 3.5], [fx + 2.4, G - 3.5], [fx + 5, G], [fx - 2.8, G]], f, 1.2, [0, 0], v); if (near) s.dots([[fx + 3, G], [fx + 5, G]], claw);
    };
    leg(16, false, 3 - act * 6); leg(42, false, 2 + act * 8);
    s.tube([[X(12), Y(18), 3 * k], [X(5), Y(18 - bob), 4.6 * k], [X(0), Y(22 - bob * 2), 3.6 * k], [X(-3), Y(28), 0.8]], f, -0.1); s.tube([[X(1), Y(23 - bob * 2), 2 * k], [X(-3), Y(28), 0.6]], b);
    s.tube([[X(14), Y(21), 7.4 * k], [X(26), Y(21), 6.8 * k], [X(38 + act * 2), Y(19.5), 9 * k]], f);
    s.tube([[X(20), Y(26), 2.6 * k], [X(34), Y(27), 3.4 * k]], b, -0.1);
    leg(12, true, -1 - act * 5); leg(37, true, 3 + act * 7);
    const hx = X(50 + act * 5), hy = Y(11 + act * 3);
    s.tube([[X(41), Y(17), 7.4 * k], [hx - 2 * k, hy + 1, 5.6 * k]], f, 0.05);
    const mane = mat(o.ice ? '#d8f4ff' : o.fur, o.ice ? 'metal' : 'plain');
    spikes(s, [[X(29), Y(13), -7 * k, -3 * k], [X(33), Y(11), -8 * k, -4 * k], [X(37), Y(9), -8 * k, -6 * k], [X(41), Y(7), -7 * k, -7 * k], [X(45), Y(5), -6 * k, -7 * k]], mane, 3.4 * k); spikes(s, [[X(34), Y(22), -3 * k, 8 * k], [X(39), Y(23), -2 * k, 8 * k], [X(44), Y(20), -1 * k, 8 * k]], b, 2.8 * k);
    // Jaw first, so the muzzle closes over it
    const gape = 1 + act * 3;
    s.tube([[hx + 1, hy + 4 * k, 2.6 * k], [hx + 10 * k, hy + (5 + gape) * k, 1.3 * k]], b, -0.1);
    if (act) s.plate([[hx + 3 * k, hy + 3 * k], [hx + 12 * k, hy + 3 * k], [hx + 10 * k, hy + 7 * k]], mat('#8a1a2a'), 1);
    s.ball(hx, hy, 6.4 * k, 5.6 * k, f); s.tube([[hx + 3 * k, hy + 1 * k, 4 * k], [hx + 10 * k, hy + 2 * k, 2.6 * k]], f, 0.08);
    s.ball(hx + 11.6 * k, hy + 0.6 * k, 1.5 * k, 1.3 * k, mat('#1c1420'));
    for (let i = 0; i < 3; i++) { s.dot(hx + (6 + i * 2.6) * k, hy + 4.6 * k, '#fffaf0'); if (act || o.wild) s.dot(hx + (6 + i * 2.6) * k, hy + 5.6 * k, '#fffaf0'); }
    s.plate([[hx - 6 * k, hy - 1 * k], [hx - 7 * k, hy - 13 * k], [hx + 0.4 * k, hy - 5 * k]], f, 1.6); s.plate([[hx - 5 * k, hy - 3 * k], [hx - 6 * k, hy - 10 * k], [hx - 1.6 * k, hy - 5 * k]], b, 1, [0, 0], -0.3); s.plate([[hx - 1, hy - 4 * k], [hx + 2 * k, hy - 12 * k], [hx + 4.6 * k, hy - 3 * k]], f, 1.4, [0, 0], -0.1); s.ball(hx - 1 * k, hy + 3.4 * k, 3.4 * k, 2.4 * k, b);
    eyes(s, [[hx + 2.4 * k, hy - 2 * k]], o.eye, '#ffffff', 2); s.line(hx + 1, hy - 3 * k, hx + 6 * k, hy - 2 * k, f.ramp[0]);
    if (o.wild) { s.crease(X(20), Y(17), X(26), Y(23), 2); s.crease(X(22), Y(16), X(28), Y(22), 2); }
  }
});

/** Upright bodies: goblins, cultists, walking dead. */
interface Man {
  skin: Mat; coat: Mat; legs: Mat; feet?: Mat; k?: number; robe?: boolean; thin?: boolean; hunch?: number; weapon?: WeaponLook; wk?: number; rest?: number; strike?: number; two?: boolean; off?: WeaponLook;
  back?: (a: Joints) => void; chest?: (a: Joints) => void; head: (a: Joints) => void; front?: (a: Joints) => void;
}
interface Joints { s: Sculpt; hx: number; hy: number; cx: number; top: number; hip: number; G: number; far: P; near: P; k: number; act: number; bob: number }
const man = (w: number, h: number, o: Man, cx0 = w * 0.42): Creature => ({
  w, h, paint: (s, { bob, act }, G) => {
    const k = o.k || 1, lean = act * 4 * k, cx = cx0, hip = G - 17 * k, top = G - 34 * k + bob, hun = (o.hunch || 0) * k;
    const sw = (o.thin ? 5.6 : 7.6) * k, r = (o.thin ? 1.7 : 2.8) * k;
    const far: P = act ? [cx + (18 + hun * 0.3) * 1 + 8 * (k - 1) + lean * 0.4, top + 5 * k] : [cx + sw + 7 * k + hun * 0.6, top + 12 * k];
    const near: P = o.two ? [far[0] - 7 * k, far[1] + 4 * k] : act ? [cx - sw - 5 * k, top + 9 * k] : [cx - sw - 2 * k + hun * 0.4, top + 13 * k];
    const J: Joints = { s, hx: cx + 2 * k + hun + lean * 1.3, hy: top - 7 * k + hun * 0.55, cx, top, hip, G, far, near, k, act, bob };
    o.back?.(J);
    const limb = (a: P, b: P, near2: boolean) => { const mx = (a[0] + b[0]) / 2 + (near2 ? -2 : 1) * k, my = (a[1] + b[1]) / 2 + 2 * k; s.tube([[a[0], a[1], r + 0.5], [mx, my, r], [b[0], b[1], o.robe ? r + 1.4 * k : r - 0.3]], o.robe ? o.coat : o.skin, near2 ? 0 : -0.3); s.ball(b[0], b[1], 2 * k, 2 * k, o.skin, 0, near2 ? 0 : -0.15); };
    if (!o.robe || act) [[3, 6 + act * 5, false], [-3, -4 - act * 3, true]].forEach(([a, f, n]) => {
      const x = cx + (a as number) * k, fx = cx + (f as number) * k, v = n ? 0 : -0.3;
      s.tube([[x, hip, r + 0.8 * k], [(x + fx) / 2 + 1 * k, (hip + G) / 2, r + 0.2], [fx, G - 3 * k, r - 0.2]], o.legs, v); s.plate([[fx - 2.4 * k, G - 4 * k], [fx + 2.4 * k, G - 4 * k], [fx + 5.4 * k, G], [fx - 2.8 * k, G]], o.feet || o.legs, 1.3, [0, 0], v);
    });
    if (o.weapon) drawWeapon(s, o.weapon, far[0], far[1], act ? (o.strike ?? 0.05) : (o.rest ?? -1.1), o.wk || 0.86 * k);
    limb([cx + sw - 1 + lean, top + 3 * k], far, false);
    if (o.robe) s.drape([[cx - sw + lean + hun * 0.5, top], [cx + sw + lean + hun * 0.5, top], [cx + sw * 0.8 + lean * 0.5, top + 10 * k], [cx + 10 * k + act * 3, G - 1], [cx + 5 * k, G - 3], [cx, G], [cx - 5 * k, G - 2], [cx - 10 * k, G], [cx - sw * 0.8, top + 10 * k]], o.coat, 3);
    else s.plate([[cx - sw + lean + hun * 0.5, top], [cx + sw + lean + hun * 0.5, top], [cx + sw * 0.72 + lean * 0.4, top + 9 * k], [cx + sw * 0.8, hip + 2 * k], [cx - sw * 0.8, hip + 2 * k], [cx - sw * 0.74 + lean * 0.3, top + 9 * k]], o.coat, 4 * k);
    o.chest?.(J);
    s.tube([[cx + 1 + lean + hun * 0.5, top + 1, 2.2 * k], [J.hx - 1, J.hy + 5 * k, 2.2 * k]], o.skin, -0.4);
    o.head(J);
    limb([cx - sw + 1 + lean + hun * 0.4, top + 3 * k], near, true);
    if (o.off) drawWeapon(s, o.off, near[0], near[1], act ? 2.5 : 1, 0.8 * k);
    o.front?.(J);
  }
});

const goblinHead = (skin: Mat, eye: string, hat?: (j: Joints) => void) => (j: Joints) => {
  const { s, hx: x, hy: y, k, act } = j;
  s.plate([[x - 5 * k, y - 2 * k], [x - 17 * k, y - 8 * k], [x - 12 * k, y + 1], [x - 5 * k, y + 4 * k]], skin, 1.6); s.crease(x - 6 * k, y, x - 13 * k, y - 4 * k, -1);
  s.ball(x, y, 8 * k, 7 * k, skin); s.plate([[x + 5 * k, y - 2 * k], [x + 14 * k, y - 8 * k], [x + 6 * k, y + 3 * k]], skin, 1.2, [0, 0], -0.2);
  s.plate([[x + 3 * k, y - 1], [x + 12 * k, y + 2.6 * k], [x + 5 * k, y + 4 * k]], skin, 1.6, [0, -0.1]);
  eyes(s, [[x + 1, y - 1.6 * k], [x + 6 * k, y - 1.6 * k]], eye, dark); s.crease(x - 1, y - 3 * k, x + 3, y - 2 * k, -2);
  s.box(x, y + 4.4 * k, 5 * k, act ? 2 : 1, '#3a0f16'); s.dots([[x + 1, y + 3.6 * k], [x + 4, y + 3.6 * k]], '#fbf4dc'); hat?.(j);
};
const skull = (s: Sculpt, x: number, y: number, k: number, eye: string, act = 0, m = mat(bone)) => {
  s.ball(x, y - 1, 7.4 * k, 7 * k, m); s.plate([[x - 3 * k, y + 3 * k], [x + 6.6 * k, y + 3 * k], [x + 5.6 * k, y + 8 * k + act * 2], [x - 1.4 * k, y + 8 * k + act * 2]], m, 1.6, [0, 0], -0.1);
  s.cut(0, 0, 0); s.box(x - 0.6, y - 1.6 * k, 3 * k, 3 * k, dark); s.box(x + 4 * k, y - 1.6 * k, 2.4 * k, 3 * k, dark); eyes(s, [[x + 0.6, y], [x + 5 * k, y]], eye);
  s.dots([[x + 3.4 * k, y + 2.6 * k], [x + 3.4 * k, y + 3.4 * k]], dark); for (let i = 0; i < 4; i++) s.dot(x + i * 1.8 * k, y + 5.4 * k, dark); if (act) s.box(x, y + 6 * k, 5 * k, 2, dark);
};
const hood = (s: Sculpt, x: number, y: number, k: number, m: Mat, eye: string, face = dark) => {
  s.plate([[x - 9 * k, y + 9 * k], [x - 10 * k, y - 2 * k], [x - 6 * k, y - 10 * k], [x + 1 * k, y - 14 * k], [x + 7 * k, y - 8 * k], [x + 9 * k, y + 1 * k], [x + 7 * k, y + 9 * k]], m, 3);
  s.plate([[x - 2.4 * k, y + 6 * k], [x - 3 * k, y - 2 * k], [x + 2 * k, y - 6.6 * k], [x + 7 * k, y - 2 * k], [x + 6 * k, y + 6 * k]], mat(face), 1.4, [0, 0], -0.5); eyes(s, [[x + 0.6 * k, y], [x + 4.6 * k, y]], eye);
};
const wingsOf = (s: Sculpt, x: number, y: number, k: number, m: Mat, bobY: number, side: number, bias = 0, feather = false) => {
  const T = (a: number, b: number): P => [x + a * side * k, y + b * k - bobY];
  if (feather) { for (let i = 5; i >= 0; i--) s.plate([T(2 + i * 3, -6 - i * 1.4), T(7 + i * 3.4, -8 - i * 1.6), T(10 + i * 3.6, 6 + (5 - i) * 2.6 - i * 2), T(5 + i * 3.2, 5 + (5 - i) * 2.4 - i)], m, 1.4, [0, 0], bias - (i % 2) * 0.2); s.tube([[...T(0, 0), 3 * k], [...T(11, -10), 2.6 * k], [...T(24, -13), 1.2 * k]] as Knot[], m, bias + 0.1); return; }
  s.drape([T(0, 0), T(9, -15), T(25, -20), T(27, -4), T(21, -8), T(19, 5), T(13, -1), T(10, 10), T(5, 4)], m, 2, bias); s.tube([[...T(0, 0), 2 * k], [...T(9, -15), 1.8 * k], [...T(25, -20), 1 * k]] as Knot[], m, bias + 0.15); s.tube([[...T(9, -15), 1.1 * k], [...T(19, 4), 0.8]] as Knot[], m, bias); s.tube([[...T(9, -15), 1.1 * k], [...T(10, 9), 0.8]] as Knot[], m, bias);
};

const spider = (body: string, leg: string, glow: string): Creature => ({
  w: 72, h: 46, paint: (s, { bob, act }, G) => {
    const b = mat(body, 'fur'), l = mat(leg), cx = 32 + act * 3, y = G - 17 + bob, c = mat(glow, 'metal');
    const legs = (near: boolean) => [[-13, -30], [-5, -17], [6, 19 + act * 5], [12, 31 + act * 4]].forEach(([a, f], i) => { const v = near ? 0 : -0.4, o = near ? 0 : 3, up = act && i > 1 ? 9 : 0; s.tube([[cx + a * 0.6, y + 2, 1.7], [cx + (a + f) / 2 + o + (i < 2 ? -4 : 4), y - 9 - (near ? 0 : 4) - up * 0.4, 1.5], [cx + f + o, G - (near ? 0 : 3) - up, 0.7]], l, v); });
    legs(false); s.halo(cx - 12, y - 6, 12, glow, 0.3);
    s.ball(cx - 12, y - 6, 13, 11, b); [[-17, -11], [-10, -13], [-19, -4], [-8, -5]].forEach(([a, d], i) => s.plate([[cx + a - 2.6, y + d + 2], [cx + a - 1, y + d - 5 - (i % 2) * 3], [cx + a + 2.6, y + d + 1]], c, 1.2));
    s.ball(cx + 2, y, 7.4, 6, b); s.ball(cx + 10, y + 1, 5.6, 5, b);
    legs(true); s.tube([[cx + 13, y + 4, 1.6], [cx + 16, y + 9 + act, 0.9]], mat('#e6dcc0')); s.tube([[cx + 10, y + 5, 1.6], [cx + 11, y + 10 + act, 0.9]], mat('#e6dcc0'));
    eyes(s, [[cx + 11, y - 1], [cx + 14, y + 1]], glow); s.dots([[cx + 9, y - 3], [cx + 13, y - 3], [cx + 9, y + 2]], glow, true);
  }
});

const slime = (c: string, core: string, w: number, h: number, crown = false): Creature => ({
  w, h, paint: (s, { bob, act }, G) => {
    const m = mat(c, 'slime'), cx = w * 0.46 + act * 5, rx = w * 0.36 + bob * 1.4 - act, ry = h * (crown ? 0.34 : 0.38) - bob * 1.4 + act * 3, y = G - ry + 1;
    s.ball(cx, G - 2, rx + 4, 3.6, m, 0, -0.4); s.ball(cx, y, rx, ry, m); s.box(0, G + 1, 0, 0, c);
    s.ball(cx - rx * 0.3, y + ry * 0.25, rx * 0.26, ry * 0.26, mat(core)); [[0.42, 0.4], [-0.6, -0.05], [0.12, 0.62]].forEach(([a, b]) => { s.dot(cx + rx * a, y + ry * b, mat(c).ramp[5]); s.dot(cx + rx * a + 1, y + ry * b, mat(c).ramp[5]); });
    s.plate([[cx - rx * 0.62, y - ry * 0.48], [cx - rx * 0.2, y - ry * 0.76], [cx - rx * 0.28, y - ry * 0.52], [cx - rx * 0.6, y - ry * 0.24]], mat('#ffffff'), 0.8);
    const ex = cx + rx * 0.24, ey = y - ry * 0.08; [[0, 0], [rx * 0.42, 0]].forEach(([a]) => { s.box(ex + a, ey, 3, 4, dark); s.dot(ex + a, ey, '#ffffff', true); });
    s.box(ex + 1, ey + 6, rx * 0.36, act ? 4 : 1, dark); if (act) s.box(ex + 2, ey + 8, rx * 0.25, 1, core);
    if (crown) { const g = mat('#f0b83a', 'metal'); s.plate([[cx - 9, y - ry + 3], [cx - 11, y - ry - 8], [cx - 5, y - ry - 3], [cx, y - ry - 11], [cx + 5, y - ry - 3], [cx + 11, y - ry - 8], [cx + 9, y - ry + 3]], g, 1.6); s.ball(cx, y - ry, 1.8, 1.8, mat('#e0405a')); drawWeapon(s, sword('#a9b4c4', '#6b3f22', '#b8863a'), cx - rx * 0.4, y + 4, -2.1, 0.55); }
  }
});

const knight = (steel: string, cape: string, eye: string, empty = false): Creature => {
  const m = mat(steel, 'metal'), c = mat(cape, 'cloth');
  return man(66, 72, {
    skin: m, coat: m, legs: m, k: 1.12, weapon: { kind: 'greatsword', a: '#8a94aa', b: '#2a1c24', c: steel, glow: empty ? eye : undefined }, wk: 0.86, two: false,
    back: j => j.s.drape([[j.cx - 8, j.top], [j.cx + 6, j.top], [j.cx + 2, G0(j) - 5], [j.cx - 8, G0(j) - 9], [j.cx - 12 - j.act * 4, G0(j) - 2 - j.bob], [j.cx - 17 - j.act * 5, G0(j) - 9]], c, 3, -0.1),
    chest: j => { j.s.crease(j.cx + 2, j.top + 2, j.cx + 2, j.top + 12, -2); j.s.crease(j.cx - 6, j.top + 10, j.cx + 8, j.top + 10, -2); j.s.plate([[j.cx - 8, j.hip - 3], [j.cx + 8, j.hip - 3], [j.cx + 11, j.hip + 7], [j.cx + 2, j.hip + 4], [j.cx - 11, j.hip + 7]], m, 1.8); j.s.ball(j.cx + 8 + j.act * 4, j.top + 2, 5.4, 4.6, m, 0, -0.2); if (empty) { j.s.halo(j.cx + 2, j.top + 6, 8, eye, 0.5); j.s.dots([[j.cx + 1, j.top + 5], [j.cx + 2, j.top + 6], [j.cx + 3, j.top + 5]], eye, true); } },
    head: ({ s, hx: x, hy: y, act }) => {
      s.tube([[x, y - 9, 2], [x - 7, y - 14, 3], [x - 13 - act * 3, y - 9, 2.4], [x - 15 - act * 3, y - 2, 0.8]], mat(cape, 'fur'));
      s.plate([[x - 8.6, y + 7], [x - 9, y - 4], [x - 5, y - 10], [x + 1, y - 11.6], [x + 7, y - 8.6], [x + 9.6, y - 1], [x + 7.6, y + 8], [x + 1, y + 10]], m, 4);
      s.box(x - 1, y - 2, 10, 3, dark); s.box(x + 3, y - 2, 2, 9, dark); eyes(s, [[x + 1, y - 1], [x + 6, y - 1]], eye); spikes(s, [[x - 5, y - 8, -3, -7], [x + 5, y - 8, 4, -7]], m, 1.8);
    },
    front: j => { j.s.ball(j.cx - 8 + j.act * 3, j.top + 2, 6, 5, m); j.s.crease(j.cx - 12 + j.act * 3, j.top + 4, j.cx - 4 + j.act * 3, j.top + 4, -2); spikes(j.s, [[j.cx - 11, j.top - 1, -4, -5]], m, 1.6); }
  });
};
const G0 = (j: Joints) => j.G;

const golem = (rock: string, glow: string, k: number, w: number, h: number, crystals = false): Creature => ({
  w, h, paint: (s, { bob, act }, G) => {
    const m = mat(rock, 'stone'), d = mat(rock, 'stone'), cx = w * 0.43, X = (x: number) => cx + x * k, top = G - 46 * k + bob, Y = (y: number) => top + y * k, g = mat(glow, 'metal'), lx = act * 5 * k;
    s.halo(X(1), Y(17), 15 * k, glow, 0.3);
    s.plate([[X(3), Y(32)], [X(12), Y(32)], [X(14), G], [X(2), G]], d, 3 * k, [0, 0], -0.35);
    // Far arm swings the blow
    const fx = act ? X(31) : X(21), fy = act ? Y(20) : Y(33);
    s.tube([[X(13) + lx, Y(9), 5 * k], [(X(16) + fx) / 2, (Y(14) + fy) / 2, 4.6 * k]], d, -0.3); s.plate([[fx - 7 * k, fy - 6 * k], [fx + 5 * k, fy - 7 * k], [fx + 8 * k, fy], [fx + 5 * k, fy + 8 * k], [fx - 6 * k, fy + 7 * k]], d, 3 * k, [0, 0], -0.2);
    s.plate([[X(-13), Y(31)], [X(-2), Y(31)], [X(0), G], [X(-15), G]], m, 3 * k);
    s.plate([[X(-15) + lx, Y(4)], [X(-7) + lx, Y(-1)], [X(9) + lx, Y(-1)], [X(16) + lx, Y(5)], [X(14) + lx, Y(18)], [X(10), Y(34)], [X(-10), Y(34)], [X(-15) + lx * 0.6, Y(18)]], m, 6 * k);
    [[-9, 6, -3, 13], [-3, 13, -7, 22], [6, 4, 9, 12], [9, 12, 5, 22], [5, 22, 7, 30], [-7, 22, -3, 30]].forEach(([a, b, c, e]) => s.line(X(a) + lx, Y(b), X(c) + lx, Y(e), glow, true));
    s.ball(X(1) + lx, Y(16), 5 * k, 5 * k, g); s.dots([[X(0) + lx, Y(15)], [X(1) + lx, Y(15)], [X(0) + lx, Y(16)]], '#ffffff', true);
    const hx = X(5) + lx * 1.4, hy = Y(-4);
    s.plate([[hx - 8 * k, hy + 6 * k], [hx - 8 * k, hy - 5 * k], [hx - 2 * k, hy - 9 * k], [hx + 7 * k, hy - 6 * k], [hx + 9 * k, hy + 2 * k], [hx + 5 * k, hy + 8 * k], [hx - 4 * k, hy + 8 * k]], m, 3 * k); s.box(hx - 1, hy - 2 * k, 9 * k, 3 * k, dark); eyes(s, [[hx + 1, hy - 1 * k], [hx + 5 * k, hy - 1 * k]], glow, '#ffffff', k > 1.2 ? 2 : 1);
    if (crystals) ([[-13, 2, -7, -13], [-7, -1, -3, -17], [13, 3, 6, -12], [-15, 10, -9, -5]] as [number, number, number, number][]).forEach(([a, b, c, e]) => spikes(s, [[X(a) + lx, Y(b), c * k, e * k]], g, 3 * k));
    else { s.ball(X(-9) + lx, Y(1), 5 * k, 2.4 * k, mat('#5a8a3a', 'fur')); s.ball(X(10) + lx, Y(2), 3.6 * k, 1.8 * k, mat('#5a8a3a', 'fur')); }
    const nx = act ? X(-22) : X(-19), ny = act ? Y(26) : Y(34);
    s.ball(X(-14) + lx, Y(6), 7.4 * k, 6.4 * k, m); s.tube([[X(-16) + lx, Y(10), 5 * k], [nx, ny - 5 * k, 5 * k]], m); s.plate([[nx - 8 * k, ny - 6 * k], [nx + 5 * k, ny - 7 * k], [nx + 7 * k, ny + 5 * k], [nx + 2 * k, ny + 9 * k], [nx - 7 * k, ny + 7 * k]], m, 3 * k);
    s.crease(nx - 2 * k, ny + 2 * k, nx - 2 * k, ny + 7 * k, -2); s.crease(nx + 2 * k, ny + 2 * k, nx + 2 * k, ny + 7 * k, -2);
  }
});

const lich = (o: { robe: string; trim: string; eye: string; w: number; h: number; k: number; crown?: boolean; staff: WeaponLook; tatters?: string }): Creature => {
  const r = mat(o.robe, 'cloth'), t = mat(o.trim, 'metal');
  return man(o.w, o.h, {
    skin: mat(bone), coat: r, legs: r, k: o.k, robe: true, thin: true, weapon: o.staff, rest: -1.45, strike: -0.7, wk: 0.95 * o.k,
    back: j => { j.s.halo(j.hx, j.hy, 20 * o.k, o.eye, 0.22); j.s.drape([[j.cx - 8 * o.k, j.top], [j.cx + 7 * o.k, j.top], [j.cx + 11 * o.k, j.G - 6], [j.cx - 4 * o.k, j.G - 4], [j.cx - 12 * o.k, j.G - 9], [j.cx - 18 * o.k - j.act * 4, j.G - 2 - j.bob]], mat(o.tatters || o.robe, 'cloth'), 4, -0.35); },
    chest: j => { const { s, cx, top, k, G } = j; s.plate([[cx - 1 * k, top + 2 * k], [cx + 3 * k, top + 2 * k], [cx + 5 * k, G - 4], [cx - 2 * k, G - 3]], t, 1, [0, 0], -0.15); for (let i = 0; i < 3; i++) s.line(cx - 5 * k + j.act * 3, top + (3 + i * 3) * k, cx + 6 * k + j.act * 3, top + (3.6 + i * 3) * k, bone); s.plate([[cx - 7 * k, top + 13 * k], [cx + 7 * k, top + 13 * k], [cx + 7 * k, top + 16 * k], [cx - 7 * k, top + 16 * k]], t, 1); },
    head: ({ s, hx: x, hy: y, k, act }) => {
      s.plate([[x - 10 * k, y + 11 * k], [x - 11 * k, y - 4 * k], [x - 4 * k, y - 12 * k], [x + 5 * k, y - 11 * k], [x + 9 * k, y - 3 * k], [x + 4 * k, y - 5 * k], [x - 3 * k, y - 4 * k], [x - 4 * k, y + 9 * k]], r, 2);
      skull(s, x + 0.6, y, 0.92 * k, o.eye, act);
      if (o.crown) { s.plate([[x - 9 * k, y - 5 * k], [x - 11 * k, y - 15 * k], [x - 5 * k, y - 9 * k], [x - 2 * k, y - 18 * k], [x + 2 * k, y - 9 * k], [x + 7 * k, y - 16 * k], [x + 9 * k, y - 5 * k]], t, 1.6); s.ball(x + 1 * k, y - 7 * k, 1.8 * k, 1.8 * k, mat(o.eye)); }
    },
    front: j => { spikes(j.s, [[j.cx - 8 * o.k, j.top + 1, -6 * o.k, -7 * o.k], [j.cx - 5 * o.k, j.top - 1, -2 * o.k, -8 * o.k]], t, 2 * o.k); claws(j.s, j.near[0], j.near[1] + 1); if (j.act) { j.s.halo(j.near[0], j.near[1], 9, o.eye, 0.5); j.s.ball(j.near[0], j.near[1], 3, 3, mat(o.eye)); } }
  });
};

export const CREATURES: Record<string, Creature> = {
  shadow_wolf: beast({ fur: '#4a4288', belly: '#8a80c0', eye: '#d88aff' }),
  bloodfang_alpha: beast({ fur: '#a03038', belly: '#e0a080', eye: '#ffe04a', big: 1.24, wild: true }),
  frost_drake: {
    dx: 10, w: 104, h: 70, paint: (s, { bob, act }, G) => {
      const m = mat('#4f9ec4', 'scale'), b = mat('#d0ecf4'), w = mat('#3a72a8', 'cloth'), ice = mat('#d8f6ff', 'metal'), y = G - 26 + bob;
      wingsOf(s, 34, y - 6, 1.05, w, act * 6 + bob * 2, 1, -0.35);
      s.tube([[24, y + 4, 6], [12, y + 10, 4.4], [5, y + 14, 2.8], [2, y + 6, 1.2], [6, y + 1, 0.7]], m, -0.1); spikes(s, [[14, y + 5, -3, -6], [7, y + 11, -5, -4]], ice, 1.8);
      s.tube([[28, y + 8, 5], [32, y + 17, 3.6], [36, G - 2, 2.6]], m, -0.35); s.tube([[46, y + 8, 4.6], [50, y + 17, 3], [53 + act * 4, G - 2, 2.4]], m, -0.35);
      s.tube([[24, y + 4, 9], [36, y + 3, 10], [46, y + 1, 9]], m); s.tube([[28, y + 11, 3], [44, y + 9, 4]], b, -0.05);
      const hx = 66 + act * 6, hy = y - 16 + act * 9;
      s.tube([[48, y - 2, 7], [54, y - 11, 5.4], [hx - 4, hy + 1, 4.6]], m); s.tube([[52, y + 2, 2.4], [58, y - 7, 2.2]], b);
      spikes(s, [[24, y - 5, -4, -8], [32, y - 7, -4, -9], [40, y - 8, -4, -9], [48, y - 9, -5, -7], [53, y - 15, -5, -5]], ice, 2.6);
      s.tube([[20, y + 8, 6], [23, y + 18, 4], [20, G - 2, 3]], m); s.tube([[42, y + 7, 5.4], [40, y + 17, 3.6], [43 + act * 5, G - 2, 2.8]], m); claws(s, 20, G - 1); claws(s, 43 + act * 5, G - 1);
      s.tube([[hx, hy + 4, 2.4], [hx + 11, hy + 6 + act * 4, 1.4]], b, -0.1); s.ball(hx, hy, 6.4, 5.4, m); s.tube([[hx + 3, hy + 1, 4], [hx + 13, hy + 2, 2.6]], m, 0.06); s.tube([[hx - 3, hy - 3, 2], [hx - 10, hy - 9, 1.4], [hx - 13, hy - 9, 0.6]], ice); s.tube([[hx + 1, hy - 4, 1.8], [hx - 3, hy - 11, 0.7]], ice);
      eyes(s, [[hx + 2, hy - 2]], '#ffe88a', dark, 2); s.dot(hx + 14, hy + 1, dark); for (let i = 0; i < 3; i++) s.dot(hx + 6 + i * 3, hy + 5, '#ffffff');
      if (act) { s.halo(hx + 20, hy + 6, 9, '#a8f0ff', 0.6); [[16, 5], [19, 3], [20, 8], [23, 6], [25, 3]].forEach(([a, d]) => s.dot(hx + a, hy + d, '#ffffff', true)); }
      wingsOf(s, 30, y - 4, 1.15, w, act * 8 + bob * 3, -1);
    }
  },
  goblin_hunter: (() => { const sk = mat('#6fa844', 'skin'), lea = mat('#7a4e2e'); return man(56, 50, { skin: sk, coat: lea, legs: sk, k: 0.9, hunch: 4, weapon: { kind: 'bow', a: '#d8ccb0', b: '#6a4426', c: '#a03a2a' }, rest: -0.4, strike: -0.1, wk: 0.72, two: true, chest: j => { j.s.line(j.cx - 5, j.top + 2, j.cx + 6, j.top + 12, '#3a2416'); [[-2, 5], [1, 8]].forEach(([a, b]) => j.s.dot(j.cx + a, j.top + b, bone)); }, back: j => { j.s.tube([[j.cx - 6, j.top + 12, 2.6], [j.cx - 10, j.top - 2, 2.8]], mat('#5a3420')); [[-12, -9], [-10, -10], [-8, -9]].forEach(([a, b]) => { j.s.line(j.cx + a + 1, j.top - 2, j.cx + a, j.top + b, '#d8c8a0'); j.s.dot(j.cx + a, j.top + b, '#d84a3a'); }); }, head: goblinHead(sk, '#ffe04a', ({ s, hx: x, hy: y }) => { s.plate([[x - 8, y - 2], [x - 5, y - 8], [x + 3, y - 9], [x + 8, y - 4], [x, y - 5]], mat('#a03a2a', 'cloth'), 1.6); s.tube([[x - 6, y - 5, 1.6], [x - 12, y - 1, 1]], mat('#a03a2a')); }) }); })(),
  goblin_skirmisher: (() => { const sk = mat('#8ab84a', 'skin'), r = mat('#8a6a4a', 'cloth'); return man(58, 52, { skin: sk, coat: r, legs: sk, k: 0.84, hunch: 4, weapon: { kind: 'axe', a: '#9aa2ae', b: '#5a3a22', c: '#7a5a3a' }, wk: 0.8, head: goblinHead(sk, '#ff8a3a', ({ s, hx: x, hy: y }) => { s.ball(x - 1, y - 5, 7.4, 4, mat('#8a7a6a', 'metal')); spikes(s, [[x - 1, y - 8, 0, -6]], mat('#8a7a6a', 'metal'), 1.6); }), front: j => drawShield(j.s, { shape: 'round', a: '#7a5232', b: '#a8764a', c: '#9aa2ae' }, j.near[0], j.near[1], 0.68) }); })(),
  faceless_knight: knight('#6f7a96', '#5a2438', '#ff5a5a'),
  living_armor: knight('#b08a4a', '#2a3a6a', '#6adcff', true),
  hollow_warden: {
    w: 96, h: 106, paint: (s, p, G) => {
      const m = mat('#56627e', 'metal'), g = mat('#c9a14a', 'metal'), glow = '#6af0e0', c = mat('#2f2a56', 'cloth'), k = 1.75;
      man(96, 106, {
        skin: m, coat: m, legs: m, k, weapon: { kind: 'halberd', a: '#7a8ab0', b: '#2a2430', c: '#6af0e0', glow }, wk: 1.42, rest: -1.42, strike: -0.1,
        back: j => { s.halo(j.cx, j.top + 16, 34, glow, 0.14); s.drape([[j.cx - 13, j.top], [j.cx + 10, j.top], [j.cx + 8, G - 7], [j.cx - 4, G - 12], [j.cx - 13, G - 4], [j.cx - 21, G - 14], [j.cx - 27 - j.act * 6, G - 3 - j.bob]], c, 4, -0.1); },
        chest: j => { const lx = j.act * 6; s.plate([[j.cx - 11 + lx, j.top + 2], [j.cx + 13 + lx, j.top + 2], [j.cx + 8 + lx, j.top + 16], [j.cx - 6 + lx, j.top + 16]], m, 3); s.plate([[j.cx - 14, j.hip - 5], [j.cx + 14, j.hip - 5], [j.cx + 19, j.hip + 13], [j.cx + 7, j.hip + 8], [j.cx + 1, j.hip + 15], [j.cx - 6, j.hip + 8], [j.cx - 18, j.hip + 13]], m, 2.4); s.plate([[j.cx - 13, j.hip - 7], [j.cx + 13, j.hip - 7], [j.cx + 13, j.hip - 3], [j.cx - 13, j.hip - 3]], g, 1.2); s.cut(0, 0, 0); s.ball(j.cx + 2 + lx, j.top + 9, 5.4, 6, mat('#0c0a18')); s.halo(j.cx + 2 + lx, j.top + 9, 11, glow, 0.6); [[0, -3], [1, -1], [-1, 0], [1, 1], [0, 3], [2, 0], [0, 0], [-2, 2]].forEach(([a, b]) => s.dot(j.cx + 2 + lx + a, j.top + 9 + b, glow, true)); s.ball(j.cx + 13 + lx, j.top + 3, 9, 7.4, m, 0, -0.25); s.crease(j.cx + 7 + lx, j.top + 7, j.cx + 20 + lx, j.top + 7, -2); },
        head: ({ hx: x, hy: y }) => { s.plate([[x - 12, y + 12], [x - 13, y - 6], [x - 7, y - 15], [x + 2, y - 18], [x + 10, y - 13], [x + 14, y - 1], [x + 11, y + 11], [x + 2, y + 15]], m, 5.4); s.box(x - 1, y - 3, 14, 4, dark); s.box(x + 5, y - 3, 3, 13, dark); eyes(s, [[x + 2, y - 2], [x + 9, y - 2]], glow, '#ffffff', 2); s.dots([[x + 2, y - 1], [x + 9, y - 1]], glow, true); s.tube([[x - 8, y - 11, 3], [x - 17, y - 17, 2.6], [x - 18, y - 27, 1]], g); s.tube([[x + 7, y - 13, 3], [x + 15, y - 20, 2.4], [x + 14, y - 29, 1]], g); s.plate([[x - 1, y - 17], [x + 4, y - 25], [x + 6, y - 15]], g, 1.4); s.crease(x + 6, y - 14, x + 6, y - 5, 2); },
        front: j => { const lx = j.act * 5; s.ball(j.cx - 13 + lx, j.top + 3, 10.4, 8.4, m); s.crease(j.cx - 21 + lx, j.top + 7, j.cx - 5 + lx, j.top + 7, -2); s.crease(j.cx - 20 + lx, j.top + 4, j.cx - 6 + lx, j.top + 3, -1); spikes(s, [[j.cx - 18 + lx, j.top - 2, -7, -9], [j.cx - 12 + lx, j.top - 5, -3, -10]], g, 2.4); s.ball(j.near[0], j.near[1], 5, 5, m); }
      }, 40).paint(s, p, G);
    }
  },
  cultist_infiltrator: (() => { const r = mat('#6a2f7a', 'cloth'), t = mat('#e0b04a', 'metal'); return man(58, 60, { skin: mat('#c0a0b0', 'skin'), coat: r, legs: r, robe: true, weapon: { kind: 'daggers', a: '#c8d0dc', b: '#3a1c2a', c: '#e0b04a', edge: 'wave' }, wk: 0.95, rest: -0.9, chest: j => { j.s.plate([[j.cx, j.top + 3], [j.cx + 3, j.top + 3], [j.cx + 5, j.G - 3], [j.cx, j.G - 3]], t, 1, [0, 0], -0.2); j.s.ball(j.cx + 2 + j.act * 3, j.top + 7, 2.6, 2.6, mat('#d84aff')); }, head: ({ s, hx: x, hy: y }) => { hood(s, x, y, 0.98, r, '#f07aff'); s.crease(x - 7, y - 3, x - 2, y - 10, 1); }, front: j => { j.s.tube([[j.near[0], j.near[1] + 2, 0.8], [j.near[0], j.near[1] + 8, 0.8]], t); j.s.ball(j.near[0], j.near[1] + 9, 2.4, 2.4, mat('#d84aff')); j.s.halo(j.near[0], j.near[1] + 9, 7, '#d84aff', 0.4); } }); })(),
  hollow_villager: (() => { const sk = mat('#b8c4c8', 'skin'), sh = mat('#7a8a7a', 'cloth'); return man(56, 58, { skin: sk, coat: sh, legs: mat('#5a4a44', 'cloth'), hunch: 3, weapon: { kind: 'scythe', a: '#8a929e', b: '#6a4a30', c: '#8a929e' }, wk: 0.72, rest: -1.3, chest: j => { j.s.plate([[j.cx - 4, j.top + 6], [j.cx + 5, j.top + 6], [j.cx + 6, j.hip + 8], [j.cx - 5, j.hip + 8]], mat('#c8bca0', 'cloth'), 1); }, head: ({ s, hx: x, hy: y, act }) => { s.ball(x, y, 7.6, 8, sk); s.plate([[x - 8, y], [x - 7, y - 7], [x, y - 10], [x + 6, y - 8], [x + 8, y - 3], [x, y - 5], [x - 4, y + 3]], mat('#5a4636', 'fur'), 2); s.box(x, y - 1, 3, 3, dark); s.box(x + 5, y - 1, 2, 3, dark); eyes(s, [[x + 1, y], [x + 5, y]], '#8af0ff'); s.box(x + 1, y + 4, 4, 1 + act * 2, dark); s.line(x + 2, y + 2, x + 1, y + 7, '#8af0ff', true); } }); })(),
  stone_golem: golem('#7f8a80', '#ffb04a', 1, 76, 66),
  corrupted_aether_colossus: golem('#5c5470', '#c06aff', 1.55, 108, 104, true),
  malakor_void_seeker: {
    w: 92, h: 98, paint: (s, p, G) => {
      const r = mat('#3a1f5a', 'cloth'), inner = mat('#8a2a6a', 'cloth'), g = mat('#e0b04a', 'metal'), sk = mat('#b09ac0', 'skin'), k = 1.6, eye = '#ff6af0';
      man(92, 98, {
        skin: sk, coat: r, legs: r, robe: true, k, weapon: { kind: 'staff', a: '#e0b04a', b: '#241430', c: '#c86aff', glow: '#d88aff', top: 'moon' }, wk: 1.5, rest: -1.45, strike: -0.6,
        back: j => { s.halo(j.hx, j.hy + 6, 34, '#a04aff', 0.18); s.drape([[j.cx - 12, j.top - 2], [j.cx + 11, j.top - 2], [j.cx + 20, G - 12], [j.cx + 12, G - 4], [j.cx - 6, G - 6], [j.cx - 16, G - 1], [j.cx - 24, G - 10], [j.cx - 32 - j.act * 5, G - 3 - j.bob]], inner, 5, -0.25); s.plate([[j.hx - 13, j.top + 4], [j.hx - 20, j.top - 16], [j.hx - 9, j.top - 9], [j.hx + 9, j.top - 9], [j.hx + 17, j.top - 14], [j.hx + 11, j.top + 4]], inner, 2.4); },
        chest: j => { const lx = j.act * 5; s.plate([[j.cx - 1, j.top + 4], [j.cx + 4, j.top + 4], [j.cx + 9, G - 4], [j.cx - 3, G - 2]], g, 1.2, [0, 0], -0.2); s.plate([[j.cx - 11 + lx, j.top - 1], [j.cx + 12 + lx, j.top - 1], [j.cx + 2 + lx, j.top + 14]], g, 1.4); s.plate([[j.cx - 8 + lx, j.top], [j.cx + 9 + lx, j.top], [j.cx + 2 + lx, j.top + 10]], r, 1.6); s.ball(j.cx + 2 + lx, j.top + 13, 3.4, 3.4, mat('#d86aff')); s.halo(j.cx + 2 + lx, j.top + 13, 9, '#d86aff', 0.5); s.plate([[j.cx - 11, j.top + 21], [j.cx + 11, j.top + 21], [j.cx + 11, j.top + 25], [j.cx - 11, j.top + 25]], g, 1.2); },
        head: ({ hx: x, hy: y, act }) => { s.plate([[x - 13, y + 10], [x - 14, y - 6], [x - 8, y - 14], [x - 2, y - 8], [x - 6, y + 8]], mat('#1c1026', 'fur'), 2); s.ball(x, y, 11, 12, sk); s.plate([[x - 5, y + 5], [x + 10, y + 5], [x + 7, y + 13], [x + 3, y + 16], [x - 2, y + 12]], sk, 3); s.plate([[x - 12, y + 2], [x - 12, y - 8], [x - 5, y - 15], [x + 5, y - 15], [x + 12, y - 7], [x + 7, y - 8], [x + 3, y - 5], [x - 3, y - 8], [x - 7, y]], mat('#1c1026', 'fur'), 2.6); eyes(s, [[x + 1, y - 1], [x + 8, y - 1]], eye, '#ffffff', 2); s.line(x, y - 3, x + 4, y - 2, dark); s.line(x + 7, y - 2, x + 11, y - 3, dark); s.line(x + 9, y + 1, x + 7, y + 8, eye, true); s.box(x + 3, y + 8, 5, 1 + act * 2, '#2a0a1a'); s.plate([[x + 2, y + 13], [x + 7, y + 13], [x + 5, y + 20]], mat('#1c1026', 'fur'), 1.2); [-1, 1].forEach(d => s.tube([[x + d * 7, y - 10, 3], [x + d * 15, y - 16, 2.6], [x + d * 14, y - 26, 1]], mat('#4a3a56', 'metal'))); },
        front: j => { s.ball(j.cx - 12 + j.act * 5, j.top + 2, 8, 6, g); spikes(s, [[j.cx - 17 + j.act * 5, j.top, -7, -7], [j.cx - 12 + j.act * 5, j.top - 3, -3, -9]], g, 2); s.halo(j.near[0], j.near[1], 13, eye, 0.5); s.ball(j.near[0] - 1, j.near[1] - 2, 5, 5, mat('#d04aff')); s.dots([[j.near[0] - 2, j.near[1] - 4], [j.near[0] - 1, j.near[1] - 4]], '#ffffff', true); }
      }, 40).paint(s, p, G);
    }
  },
  dungeon_mimic: {
    w: 60, h: 52, paint: (s, { bob, act }, G) => {
      const wood = mat('#9a5f30', 'bark'), iron = mat('#e0a840', 'metal'), gum = mat('#c03a5a'), open = 12 + act * 7 + bob;
      s.plate([[8, G - 20], [48, G - 20], [46, G - 34], [12, G - 34]], mat('#3a0a1c'), 2, [0, 0], -0.3); s.plate([[10, G - 21], [44, G - 21], [41, G - 27], [14, G - 27]], gum, 2);
      s.tube([[27, G - 22, 4], [38, G - 25, 4], [48 + act * 8, G - 20, 3.4], [52 + act * 10, G - 12 + act * 4, 2.6]], mat('#e8607a'));
      const Y = G - 21 - open; s.plate([[5, Y + 2], [9, Y - 9], [20, Y - 13], [40, Y - 13], [50, Y - 8], [53, Y + 2]], wood, 3); s.plate([[4, Y + 1], [54, Y + 1], [54, Y + 5], [4, Y + 5]], iron, 1.2); [14, 42].forEach(x => s.plate([[x, Y + 2], [x, Y - 11], [x + 4, Y - 12], [x + 4, Y + 2]], iron, 1)); for (let i = 0; i < 9; i++) s.plate([[6 + i * 5.2, Y + 5], [10 + i * 5.2, Y + 5], [8 + i * 5.2, Y + 11 - (i % 2) * 2]], mat('#fff6dc'), 1);
      s.ball(20, Y - 2, 4.6, 4.6, mat('#fff4c0')); s.ball(37, Y - 2, 4, 4, mat('#fff4c0')); s.box(20, Y - 4, 2, 5, dark); s.box(37, Y - 4, 2, 5, dark); s.halo(20, Y - 2, 8, '#ffe04a', 0.35); s.halo(37, Y - 2, 8, '#ffe04a', 0.35);
      s.plate([[5, G - 19], [53, G - 19], [50, G], [8, G]], wood, 3); s.plate([[4, G - 21], [54, G - 21], [54, G - 17], [4, G - 17]], iron, 1.2); [13, 42].forEach(x => s.plate([[x, G - 19], [x + 4, G - 19], [x + 4, G], [x, G]], iron, 1)); for (let i = 0; i < 9; i++) s.plate([[7 + i * 5, G - 20], [11 + i * 5, G - 20], [9 + i * 5, G - 26 + (i % 2) * 2]], mat('#fff6dc'), 1); s.ball(29.5, G - 12, 4, 4.6, iron); s.box(29, G - 13, 2, 4, dark);
    }
  },
  frost_spider: spider('#5a86b0', '#3a5a86', '#a8f0ff'), crystal_spider: spider('#4a3a7a', '#2f2a5a', '#5af0e0'),
  skeleton_warrior: (() => { const b = mat(bone), a = mat('#8a6a4a', 'metal'); return man(60, 60, { skin: b, coat: b, legs: b, thin: true, weapon: { kind: 'sword', a: '#a89a86', b: '#4a3020', c: '#8a6a4a' }, chest: j => { const { s, cx, top, hip } = j, l = j.act * 3; s.plate([[cx - 5 + l, top + 2], [cx + 6 + l, top + 2], [cx + 4, hip - 1], [cx - 4, hip - 1]], mat('#1c1620'), 1, [0, 0], -0.5); s.tube([[cx + 1 + l, top, 1.3], [cx, hip, 1.5]], b); for (let i = 0; i < 4; i++) s.tube([[cx - 5.6 + l * (1 - i * 0.2), top + 2 + i * 3, 0.9], [cx + 1 + l * (1 - i * 0.2), top + 3.4 + i * 3, 1], [cx + 7 - i * 0.6 + l * (1 - i * 0.2), top + 2 + i * 3, 0.9]], b); s.plate([[cx - 5, hip - 1], [cx + 6, hip - 1], [cx + 4, hip + 5], [cx, hip + 3], [cx - 4, hip + 6]], mat('#6a2a2a', 'cloth'), 1.2); s.ball(cx + 7 + l, top + 1, 4, 3.2, a, 0, -0.2); }, head: ({ s, hx: x, hy: y, act }) => { skull(s, x, y, 0.95, '#ff8a4a', act); s.plate([[x - 8, y - 3], [x - 6, y - 9], [x, y - 11], [x + 6, y - 9], [x + 8, y - 4], [x, y - 5.4]], a, 1.8); }, front: j => { drawShield(j.s, { shape: 'round', a: '#8a6a4a', b: '#5a3a2a', c: '#b8a890' }, j.near[0], j.near[1] - 1, 0.8); j.s.ball(j.cx - 6 + j.act * 3, j.top + 1, 4.2, 3.4, a); } }); })(),
  bone_archer: (() => { const b = mat('#d8d2c4'), c = mat('#3f5a4a', 'cloth'); return man(58, 60, { skin: b, coat: c, legs: b, thin: true, weapon: { kind: 'bow', a: '#c8f0a0', b: '#d8ccb0', c: '#5a3a2a', glow: '#b0f07a' }, rest: -0.3, strike: -0.1, two: true, wk: 0.9, chest: j => { for (let i = 0; i < 3; i++) j.s.line(j.cx - 2 + j.act * 3, j.top + 3 + i * 3, j.cx + 5 + j.act * 3, j.top + 3 + i * 3, bone); }, back: j => { j.s.drape([[j.cx - 6, j.top], [j.cx + 5, j.top], [j.cx, j.G - 10], [j.cx - 8, j.G - 5], [j.cx - 13, j.G - 13 - j.bob]], c, 3, -0.3); }, head: ({ s, hx: x, hy: y, act }) => { skull(s, x, y, 0.92, '#b8ff7a', act, b); s.plate([[x - 9, y + 8], [x - 10, y - 4], [x - 4, y - 11], [x + 4, y - 11], [x + 8, y - 4], [x + 3, y - 5], [x - 3, y - 4], [x - 4, y + 7]], c, 2); } }); })(),
  shadow_assassin: (() => { const c = mat('#3f3a5c', 'cloth'); return man(60, 58, { skin: c, coat: c, legs: c, thin: true, hunch: 3, weapon: { kind: 'daggers', a: '#a8b4d0', b: '#181420', c: '#8a5af0', glow: '#a86aff' }, off: { kind: 'daggers', a: '#a8b4d0', b: '#181420', c: '#8a5af0', glow: '#a86aff' }, rest: -0.5, wk: 1, back: j => { j.s.tube([[j.hx - 4, j.hy + 6, 2], [j.hx - 13, j.hy + 5 - j.bob, 2.4], [j.hx - 21 - j.act * 3, j.hy + 9 + j.bob * 2, 1.4]], mat('#a02a4a', 'cloth')); }, chest: j => { j.s.line(j.cx - 4 + j.act * 3, j.top + 1, j.cx + 4, j.hip - 2, '#8a5af0'); j.s.plate([[j.cx - 5, j.hip - 2], [j.cx + 5, j.hip - 2], [j.cx + 5, j.hip + 1], [j.cx - 5, j.hip + 1]], mat('#a02a4a'), 0.8); }, head: ({ s, hx: x, hy: y }) => { hood(s, x, y, 0.85, c, '#e08aff'); s.plate([[x - 4, y + 2], [x + 7, y + 2], [x + 5, y + 8], [x - 3, y + 8]], mat('#a02a4a', 'cloth'), 1.2); } }); })(),
  bandit_scout: (() => { const sk = mat('#d8a078', 'skin'), l = mat('#7a5a38'); return man(58, 60, { skin: sk, coat: l, legs: mat('#4a4238', 'cloth'), feet: mat('#3a2a1e'), weapon: { kind: 'sword', a: '#aab2be', b: '#4a2c1c', c: '#8a6a3a', edge: 'wave' }, wk: 0.76, chest: j => { j.s.line(j.cx - 6, j.top + 1, j.cx + 6, j.hip - 2, '#3a2416'); j.s.plate([[j.cx - 6, j.hip - 2], [j.cx + 6, j.hip - 2], [j.cx + 7, j.hip + 4], [j.cx - 7, j.hip + 4]], mat('#5a3c24'), 1.4); }, head: ({ s, hx: x, hy: y }) => { s.ball(x, y, 7.6, 8, sk); s.box(x, y - 1, 2, 3, '#ffffff'); s.box(x + 5, y - 1, 2, 3, '#ffffff'); s.box(x + 1, y - 1, 1, 2, dark); s.box(x + 6, y - 1, 1, 2, dark); s.plate([[x - 6, y + 2], [x + 8, y + 2], [x + 6, y + 9], [x + 1, y + 11], [x - 5, y + 8]], mat('#b03a34', 'cloth'), 1.8); s.plate([[x - 9, y + 1], [x - 8, y - 7], [x - 1, y - 11], [x + 6, y - 9], [x + 9, y - 3], [x + 2, y - 4], [x - 4, y - 2]], mat('#5a6a44', 'cloth'), 2); } }); })(),
  magma_fiend: {
    w: 74, h: 80, paint: (s, { bob, act }, G) => {
      const m = mat('#5a2a24', 'stone'), hot = mat('#ff7a1e'), y = G - 44 + bob, x = 32, l = act * 5; s.halo(x, y + 18, 30, '#ff6a1e', 0.22);
      [[x + 8, x + 12 + l, -0.3], [x - 8, x - 11, 0]].forEach(([a, f, v]) => { s.tube([[a, y + 27, 6], [f, y + 36, 5], [f, G - 3, 4.4]], m, v); s.plate([[f - 6, G - 5], [f + 4, G - 5], [f + 8, G], [f - 7, G]], m, 1.6, [0, 0], v); });
      const fx = act ? x + 33 : x + 23, fy = act ? y + 13 : y + 26; s.tube([[x + 13 + l, y + 8, 6], [x + 20 + l, y + 17, 5], [fx, fy, 5.4]], m, -0.25); claws(s, fx + 1, fy + 4, '#ffd24a');
      s.plate([[x - 16 + l, y + 4], [x - 8 + l, y - 2], [x + 10 + l, y - 2], [x + 17 + l, y + 5], [x + 13 + l, y + 18], [x + 10, y + 31], [x - 10, y + 31], [x - 14 + l, y + 18]], m, 7); s.plate([[x - 7 + l, y + 9], [x + 9 + l, y + 9], [x + 6, y + 27], [x - 5, y + 27]], hot, 3); [[-6, 13, 8, 13], [-6, 18, 7, 18], [-5, 23, 6, 23], [1, 9, 1, 27]].forEach(([a, b, c, d]) => s.crease(x + a + l * 0.6, y + b, x + c + l * 0.6, y + d, -3)); [[-13, 5, -10, 14], [12, 5, 14, 13], [-9, G - y - 14, -12, G - y - 6]].forEach(([a, b, c, d]) => s.line(x + a + l, y + b, x + c + l, y + d, '#ffb03a', true));
      const hx = x + 4 + l * 1.4, hy = y - 7; [-1, 1].forEach(d => s.tube([[hx + d * 6, hy - 4, 3], [hx + d * 13, hy - 8, 2.6], [hx + d * 13, hy - 17, 1]], mat('#3a2024'))); s.ball(hx, hy, 9, 8, m); s.plate([[hx - 5, hy + 3], [hx + 10, hy + 3], [hx + 8, hy + 10 + act * 2], [hx - 2, hy + 10 + act * 2]], m, 2); eyes(s, [[hx + 1, hy - 1], [hx + 6, hy - 1]], '#ffe04a', '#ffffff', 2); s.box(hx - 1, hy + 4, 9, 2 + act * 2, '#ffd24a', true); [0, 3, 6].forEach(i => s.dot(hx + i, hy + 4, '#5a1a10'));
      for (let i = 0; i < 5; i++) s.plate([[hx - 8 + i * 3.4, hy - 5], [hx - 7 + i * 3.6 - act * 3, hy - 13 - (i % 2) * 4 - bob * 2], [hx - 4 + i * 3.4, hy - 6]], i % 2 ? hot : mat('#ffc83a'), 1.2);
      const nx = act ? x - 24 : x - 21, ny = act ? y + 18 : y + 27; s.ball(x - 14 + l, y + 6, 7.4, 6.4, m); s.tube([[x - 16 + l, y + 9, 5.6], [x - 21, y + 18, 5], [nx, ny, 5.8]], m); s.line(x - 18, y + 14, x - 21, y + 23, '#ffb03a', true); claws(s, nx - 3, ny + 5, '#ffd24a');
    }
  },
  abyssal_necromancer: lich({ robe: '#2f4a44', trim: '#a8b0a0', eye: '#7af08a', w: 62, h: 66, k: 1.06, staff: { kind: 'staff', a: '#a8b0a0', b: '#2a2420', c: '#7af08a', glow: '#7af08a', top: 'skull' } }),
  ancient_lich: lich({ robe: '#4a2a5a', trim: '#e0b84a', eye: '#6ae0ff', w: 94, h: 104, k: 1.66, crown: true, staff: { kind: 'staff', a: '#e0b84a', b: '#2a1c2c', c: '#6ae0ff', glow: '#6ae0ff', top: 'crystal' }, tatters: '#8a2a3a' }),
  cavern_slime: slime('#5ac05a', '#d8ffb0', 54, 40), gelatin_king: slime('#c05ad0', '#ffd8ff', 88, 76, true),
  cave_troll: {
    w: 84, h: 76, paint: (s, { bob, act }, G) => {
      const m = mat('#7f9a86', 'skin'), h = mat('#5a4a36', 'fur'), y = G - 50 + bob, x = 34, l = act * 6;
      s.tube([[x + 8, y + 32, 7], [x + 13 + l * 0.6, y + 41, 5.6], [x + 12 + l, G - 3, 5]], m, -0.3); s.plate([[x + 6 + l, G - 5], [x + 17 + l, G - 5], [x + 21 + l, G], [x + 5 + l, G]], m, 1.8, [0, 0], -0.3);
      const fx = act ? x + 32 : x + 25, fy = act ? y + 18 : y + 32; const a = act ? 0.25 : -1.25; const c = Math.cos(a), n = Math.sin(a);
      s.tube([[fx - c * 6, fy - n * 6, 2.6], [fx + c * 12, fy + n * 12, 4.4], [fx + c * 27, fy + n * 27, 6.6]], mat('#7a5232', 'bark')); [[15, 5], [21, -6], [24, 6]].forEach(([u, v]) => spikes(s, [[fx + c * u - n * v, fy + n * u + c * v, -n * v * 0.8, c * v * 0.8]], mat('#c8ccd4', 'metal'), 1.8));
      s.tube([[x + 14 + l, y + 9, 7], [x + 21 + l * 0.6, y + 20, 6], [fx, fy, 5]], m, -0.2);
      s.tube([[x - 8, y + 32, 8], [x - 12, y + 41, 6], [x - 11, G - 3, 5.4]], m); s.plate([[x - 18, G - 5], [x - 6, G - 5], [x - 2, G], [x - 19, G]], m, 1.8);
      s.ball(x + l * 0.8, y + 10, 18, 12, m); s.ball(x + 1 + l * 0.3, y + 24, 15, 13, m); s.ball(x + 3 + l * 0.3, y + 25, 9, 9, mat('#c0c8a0', 'skin')); s.dot(x + 5, y + 27, '#4a4a36'); s.plate([[x - 14, y + 32], [x + 15, y + 32], [x + 13, y + 42], [x + 4, y + 39], [x - 2, y + 44], [x - 13, y + 41]], h, 1.8);
      const hx = x + 14 + l * 1.4, hy = y + 1; s.ball(hx, hy, 9, 8, m); s.plate([[hx - 5, hy + 1], [hx + 10, hy + 1], [hx + 11, hy + 8], [hx + 4, hy + 12], [hx - 4, hy + 9]], m, 3); s.ball(hx + 9, hy + 2, 3.6, 2.8, m); eyes(s, [[hx + 2, hy - 2], [hx + 7, hy - 3]], '#ffd24a', dark, 2); s.crease(hx, hy - 5, hx + 9, hy - 5, -2); s.box(hx, hy + 6, 9, 1 + act * 2, '#2a1418'); spikes(s, [[hx + 1, hy + 7, -0.6, -5], [hx + 8, hy + 7, 1, -5]], mat('#fff4d8'), 1.4); s.plate([[hx - 6, hy - 3], [hx - 15, hy - 5], [hx - 6, hy + 3]], m, 1.4); s.plate([[hx - 9, hy - 2], [hx - 9, hy - 8], [hx - 2, hy - 12], [hx + 3, hy - 8]], h, 1.6);
      const nx = act ? x - 24 : x - 21, ny = act ? y + 26 : y + 34; s.ball(x - 14 + l * 0.8, y + 8, 9, 8, m); s.tube([[x - 17 + l * 0.6, y + 11, 7], [x - 23, y + 22, 6], [nx, ny, 5.6]], m); claws(s, nx - 2, ny + 5, '#d8d0b0');
    }
  },
  screech_harpy: {
    dx: 3, w: 86, h: 76, paint: (s, { bob, act }, G) => {
      const sk = mat('#e0b490', 'skin'), f = mat('#8a4a6a'), g = mat('#d8a04a'), y = G - 44 + bob * 3 + act * 4, x = 36 + act * 3;
      wingsOf(s, x + 3, y + 6, 1.05, f, act * 8 - bob * 5, 1, -0.3, true);
      for (let i = 0; i < 3; i++) s.plate([[x - 4, y + 20], [x - 14 - i * 2, y + 28 + i * 3], [x - 9 + i * 2, y + 32 + i], [x, y + 24]], f, 1.2, [0, 0], -0.1 * i);
      [[x + 4, x + 10 + act * 10, -0.2], [x - 1, x + 3 + act * 10, 0]].forEach(([a, b, v]) => { s.tube([[a, y + 22, 4.6], [a + 2, y + 29, 3]], f, v); s.tube([[a + 2, y + 29, 1.4], [b, y + 36 - act * 5, 1.3]], g, v); [[4, 1], [3, 4], [-3, 3]].forEach(([c, d]) => s.tube([[b, y + 36 - act * 5, 1.1], [b + c, y + 36 + d - act * 5, 0.8]], g, v)); });
      s.plate([[x - 5, y + 5], [x + 7, y + 5], [x + 5, y + 13], [x + 7, y + 23], [x - 5, y + 23], [x - 4, y + 13]], sk, 4); s.plate([[x - 6, y + 7], [x + 8, y + 7], [x + 6, y + 14], [x - 4, y + 14]], f, 2.4); s.plate([[x - 5, y + 18], [x + 7, y + 18], [x + 9, y + 26], [x - 6, y + 26]], f, 2);
      const hx = x + 4, hy = y - 4; s.tube([[hx - 3, hy - 3, 6], [hx - 12, hy, 4.6], [hx - 18, hy + 9 + bob, 1.4]], mat('#3a2f56', 'fur')); s.ball(hx, hy, 6.8, 7.2, sk); s.plate([[hx - 7, hy + 1], [hx - 7, hy - 6], [hx, hy - 10], [hx + 6, hy - 7], [hx + 7, hy - 3], [hx, hy - 4]], mat('#3a2f56', 'fur'), 1.8); eyes(s, [[hx + 1, hy - 1], [hx + 5, hy - 1]], '#ffe04a', dark); s.box(hx + 2, hy + 3, 3, 1 + act * 3, '#4a0f1c'); s.plate([[hx - 6, hy - 7], [hx - 9, hy - 16], [hx - 2, hy - 9]], f, 1.2);
      wingsOf(s, x - 3, y + 7, 1.15, f, act * 10 - bob * 6, -1, 0, true);
    }
  },
  poisonous_basilisk: {
    dx: 3, w: 92, h: 60, paint: (s, { bob, act }, G) => {
      const m = mat('#6a9a3a', 'scale'), b = mat('#e0d890'), y = G - 18 + bob, spine = mat('#c84a3a');
      s.tube([[20, y + 3, 6.4], [10, y + 8, 4.6], [4, y + 6, 3], [3, y - 3, 1.8], [8, y - 7, 0.8]], m, -0.1);
      [[24, 20], [36, 36], [49, 54 + act * 4]].forEach(([a, f]) => s.tube([[a + 4, y + 3, 4], [f + 8, y + 6, 2.8], [f + 7, G - 1, 2]], m, -0.4));
      s.tube([[18, y + 2, 7.4], [32, y, 9], [48, y, 8]], m); s.tube([[22, y + 8, 2.6], [46, y + 7, 3]], b, -0.1);
      const hx = 64 + act * 7, hy = y - 13 + act * 9; s.tube([[49, y - 2, 7], [56, y - 8, 5.8], [hx - 3, hy + 1, 5.2]], m);
      spikes(s, [[18, y - 4, -3, -8], [25, y - 7, -3, -10], [32, y - 8, -2, -11], [39, y - 8, -2, -10], [46, y - 7, -3, -9], [52, y - 11, -5, -8], [57, y - 17, -6, -6]], spine, 2.6);
      [[22, 16], [35, 32], [48, 48 + act * 6]].forEach(([a, f]) => { s.tube([[a, y + 4, 4.6], [f + 1, y + 9, 3.2], [f + 2, G - 1, 2.2]], m); claws(s, f + 1, G - 1); });
      s.tube([[hx, hy + 4, 2.8], [hx + 12, hy + 6 + act * 5, 1.5]], b, -0.05); if (act) { s.plate([[hx + 3, hy + 4], [hx + 13, hy + 4], [hx + 11, hy + 9]], mat('#8a1a2a'), 1); s.halo(hx + 17, hy + 6, 8, '#b8f04a', 0.5); }
      s.ball(hx, hy, 7.4, 6.4, m); s.tube([[hx + 3, hy + 1, 4.6], [hx + 13, hy + 2, 3]], m, 0.06); s.plate([[hx - 4, hy - 4], [hx - 7, hy - 13], [hx - 1, hy - 9], [hx + 2, hy - 14], [hx + 4, hy - 5]], spine, 1.4);
      s.ball(hx + 3, hy - 2, 3, 2.8, mat('#ffe04a')); s.halo(hx + 3, hy - 2, 8, '#ffe04a', 0.45); s.box(hx + 3, hy - 4, 1, 5, dark); for (let i = 0; i < 4; i++) s.dot(hx + 5 + i * 2.6, hy + 5, '#fffaf0'); s.dots([[hx + 16, hy + 7], [hx + 16, hy + 9]], '#b8f04a', true);
    }
  },
  root_elder: {
    w: 104, h: 104, paint: (s, { bob, act }, G) => {
      const m = mat('#7a5a3a', 'bark'), leaf = mat('#5a8f3a', 'fur'), old = mat('#a8963a', 'fur'), x = 46, y = G - 70 + bob, l = act * 6, glow = '#c8ff5a';
      [[-6, -34], [4, 30 + act * 3], [-12, -20], [10, 17], [0, 4]].forEach(([a, f], i) => s.tube([[x + a, G - 22, 7], [x + (a + f) / 2, G - 11 - (i % 2) * 3, 5], [x + f, G - 2, 1.6]], m, i < 2 ? -0.3 : -0.1));
      const fx = act ? x + 45 : x + 32, fy = act ? y + 24 : y + 40; s.tube([[x + 14 + l, y + 22, 6.4], [x + 26 + l, y + 24, 5], [fx, fy, 3.6]], m, -0.25); [[8, -4], [9, 2], [6, 7], [0, 9]].forEach(([a, b]) => s.tube([[fx, fy, 2], [fx + a, fy + b, 0.8]], m, -0.15)); s.ball(x + 24 + l, y + 18, 7, 4.4, leaf, 0, -0.2);
      s.tube([[x - 1, G - 12, 16], [x + l * 0.5, y + 36, 14], [x + l, y + 18, 16]], m); [[-8, 10, -6, 52], [6, 34, 8, 54], [-1, 40, -2, 58]].forEach(([a, b, c, d]) => s.crease(x + a + l * 0.6, y + b, x + c, y + d, -2));
      ([[-10, 6, -22, -14], [-3, 4, -6, -26], [5, 4, 12, -24], [11, 7, 25, -12]] as number[][]).forEach(([a, b, c, d]) => { s.tube([[x + a + l, y + b + 6, 4], [x + (a + c) / 2 + l, y + (b + d) / 2, 3], [x + c + l, y + d + 6, 1.2]], m); });
      [[-23, -4, 12, 8, 0], [-10, -15, 13, 9, 0.05], [8, -17, 14, 9.6, 0], [25, -5, 11, 8, -0.2], [-1, -6, 12, 7, -0.25]].forEach(([a, b, c, d, v], i) => s.ball(x + a + l + bob, y + b + 5, c, d, i === 3 ? old : leaf, 0, v));
      s.plate([[x - 6 + l, y + 19], [x + 3 + l, y + 22], [x + 1 + l, y + 27], [x - 5 + l, y + 25]], mat('#1c120c'), 1, [0, 0], -0.4); s.plate([[x + 8 + l, y + 22], [x + 16 + l, y + 18], [x + 15 + l, y + 24], [x + 10 + l, y + 27]], mat('#1c120c'), 1, [0, 0], -0.4); [[-2, 23], [12, 22.6]].forEach(([a, b]) => { s.halo(x + a + l, y + b, 8, glow, 0.5); s.box(x + a + l, y + b, 2, 2, glow, true); s.dot(x + a + l, y + b, '#ffffff', true); });
      s.plate([[x - 3 + l, y + 34], [x + 3 + l, y + 32], [x + 8 + l, y + 34], [x + 14 + l, y + 32], [x + 12 + l, y + 39 + act * 4], [x + 5 + l, y + 42 + act * 5], [x - 1 + l, y + 39 + act * 3]], mat('#1c120c'), 1, [0, 0], -0.4); s.plate([[x + 3 + l, y + 26], [x + 8 + l, y + 26], [x + 11 + l, y + 33], [x + 2 + l, y + 33]], m, 2); s.drape([[x - 4 + l, y + 42], [x + 14 + l, y + 42], [x + 11 + l, y + 57], [x + 5 + l, y + 66], [x, y + 56]], mat('#8a9a5a', 'fur'), 3);
      const nx = act ? x - 34 : x - 31, ny = act ? y + 34 : y + 44; s.tube([[x - 14 + l, y + 22, 7.4], [x - 27 + l * 0.4, y + 28, 6], [nx, ny, 4.4]], m); [[-7, 6], [-3, 10], [3, 10], [7, 6]].forEach(([a, b]) => s.tube([[nx, ny, 2.4], [nx + a, ny + b, 0.9]], m)); s.ball(x - 20 + l * 0.6, y + 20, 8, 5, leaf); [[-26, 0], [6, -22], [20, -8]].forEach(([a, b]) => s.ball(x + a + l, y + b, 1.6, 1.6, mat('#e0603a')));
    }
  },
  starving_star: {
    w: 104, h: 106, paint: (s, { bob, act }, G) => {
      const v = mat('#241f56'), pale = mat('#c8f0ff', 'metal'), x = 50 + act * 5, y = 50 + bob * 2, c = '#a8f0ff'; s.halo(x, y, 48, '#5a7aff', 0.16); s.halo(x, y, 32, '#8ae0ff', 0.24);
      for (let i = 0; i < 9; i++) { const a = 0.35 + i * 0.31, L = 34 + (i % 3) * 7, w = Math.sin(i * 2 + bob * 1.4) * 5; s.tube([[x + Math.cos(a) * 14, y + Math.sin(a) * 14, 5], [x + Math.cos(a) * 25 + w, y + Math.sin(a) * 27, 3.4], [x + Math.cos(a) * L * 0.86 - w + (act && i < 4 ? 9 : 0), Math.min(G - 1, y + Math.sin(a) * L * 1.25), 1]], v, i % 2 ? -0.25 : 0); }
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2, L = i % 2 ? 31 : 44; s.plate([[x + Math.cos(a - 0.24) * 19, y + Math.sin(a - 0.24) * 19], [x + Math.cos(a) * L, y + Math.sin(a) * L], [x + Math.cos(a + 0.24) * 19, y + Math.sin(a + 0.24) * 19]], pale, 2.4, [0, 0], i > 1 && i < 5 ? -0.35 : 0); }
      s.ball(x, y, 24, 24, v); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 5 + ((i * 7) % 17); s.dot(x + Math.cos(a) * r, y + Math.sin(a) * r, i % 4 ? '#7a8af0' : '#ffffff', true); }
      s.ball(x + 4, y - 3, 12.6, 11, mat('#f4fbff')); s.ball(x + 7, y - 3, 7, 8, mat('#3a7ae0')); s.ball(x + 8, y - 3, 3.6, 6, mat('#0c0a24'), 0, -0.5); s.dots([[x + 4, y - 7], [x + 5, y - 7], [x + 4, y - 6]], '#ffffff', true); s.halo(x + 6, y - 3, 14, c, 0.3);
      s.plate([[x - 13, y + 11], [x - 3, y + 13], [x + 7, y + 13], [x + 17, y + 9], [x + 11, y + 18 + act * 4], [x + 1, y + 21 + act * 4], [x - 8, y + 17]], mat('#0c0a24'), 1, [0, 0], -0.5); for (let i = 0; i < 6; i++) s.plate([[x - 11 + i * 4.6, y + 12], [x - 7.4 + i * 4.6, y + 13], [x - 9 + i * 4.6, y + 17]], pale, 0.9);
      [[-32, -26], [34, -30], [-38, 12], [38, 16], [-20, -40]].forEach(([a, b], i) => { s.plate([[x + a - 2, y + b], [x + a, y + b - 4 - (i % 2)], [x + a + 2, y + b], [x + a, y + b + 4]], pale, 1); });
    }
  },
  moss_shambler: {
    w: 72, h: 66, paint: (s, { bob, act }, G) => {
      const m = mat('#5f8a3f', 'fur'), d = mat('#3a5a30', 'fur'), w = mat('#6a4a30', 'bark'), x = 32 + act * 3, y = G - 30 + bob; s.tube([[x + 6, y + 14, 6], [x + 9 + act * 5, G - 2, 5]], w, -0.3); const fx = act ? x + 30 : x + 20; s.tube([[x + 12, y - 4, 6], [x + 20 + act * 5, y + 6, 5], [fx, y + (act ? 6 : 21), 4.4]], d, -0.1); claws(s, fx, y + (act ? 9 : 25), '#8a6a44'); s.tube([[x - 7, y + 14, 6.4], [x - 9, G - 2, 5.4]], w); s.ball(x, y, 19, 19, m); s.ball(x + 5, y - 12, 13, 11, m); s.ball(x - 9, y - 9, 11, 10, d, 0, 0.1);
      s.plate([[x + 1, y - 14], [x + 16, y - 14], [x + 14, y - 5], [x + 3, y - 5]], mat('#1a2414'), 1.4, [0, 0], -0.4); eyes(s, [[x + 5, y - 10], [x + 11, y - 10]], '#ffe88a'); s.box(x + 2, y + 2, 13, 2 + act * 3, '#1a2414'); [[-12, -20, '#e06a4a'], [-2, -24, '#f0e0c0'], [14, -20, '#e06a4a']].forEach(([a, b, c]) => { s.tube([[x + (a as number), y + (b as number) + 5, 1.6], [x + (a as number), y + (b as number), 1.4]], mat('#f0e6d0')); s.plate([[x + (a as number) - 5, y + (b as number) + 1], [x + (a as number) - 2, y + (b as number) - 4], [x + (a as number) + 2, y + (b as number) - 4], [x + (a as number) + 5, y + (b as number) + 1]], mat(c as string), 1.6); s.dot(x + (a as number) - 1, y + (b as number) - 2, '#fff4e0'); });
      const nx = act ? x - 21 : x - 18; s.tube([[x - 13, y - 4, 6.4], [x - 20, y + 8, 5.4], [nx, y + 21, 4.8]], m); claws(s, nx - 2, y + 25, '#8a6a44'); [[-8, 6], [4, 10], [-3, 14]].forEach(([a, b]) => s.tube([[x + a, y + b, 1], [x + a + 1, y + b + 6, 0.7]], mat('#8ac05a')));
    }
  },
  lantern_wisp: {
    w: 46, h: 58, paint: (s, { bob, act }, G) => {
      const x = 21 + act * 4, y = G - 32 + bob * 2, m = mat('#4a4a60', 'metal'), f = mat('#6af0c0'), h = mat('#d8fff0'); s.halo(x, y, 21, '#6af0c0', 0.3);
      s.tube([[x, y + 9, 6], [x - 4, y + 17, 4], [x + 1 - bob, y + 24, 1.6], [x - 3, y + 28, 0.6]], f, 0.1); s.tube([[x - 8, y + 2, 2], [x - 14, y + 8 + bob, 1]], f); s.tube([[x + 9, y + 2, 2], [x + 15 + act * 5, y + 5 - act * 5, 1]], f);
      s.ball(x, y, 9, 10, f); s.ball(x, y + 1, 6, 7, h); s.box(x, y - 2, 2, 5, '#0a3a34'); s.box(x + 4, y - 2, 2, 5, '#0a3a34'); if (act) s.box(x + 1, y + 5, 4, 3, '#0a3a34'); [-9, 0, 9].forEach(a => s.tube([[x + a, y - 9, 1], [x + a * 1.1, y, 1], [x + a, y + 9, 1]], m)); s.plate([[x - 11, y - 9], [x - 5, y - 15], [x + 5, y - 15], [x + 11, y - 9]], m, 1.8); s.plate([[x - 10, y + 9], [x + 10, y + 9], [x + 8, y + 12], [x - 8, y + 12]], m, 1.2); s.tube([[x - 3, y - 16, 1], [x, y - 20, 1], [x + 3, y - 16, 1]], m);
    }
  },
  cave_bats: {
    w: 66, h: 58, paint: (s, { bob, act }, G) => {
      ([[44, G - 40, 0.62, 1], [18, G - 34, 0.72, 0], [34 + act * 6, G - 19, 0.9, 1]] as number[][]).forEach(([x, y, k, o]) => { const f = o ? bob : 1 - bob, m = mat('#6a4a6a', 'fur'), w = mat('#8a3a56', 'cloth'); y += f * 3; wingsOf(s, x + 2, y, 0.68 * k, w, (f ? 0 : 5) + act * 3, 1, -0.2); wingsOf(s, x - 2, y, 0.68 * k, w, (f ? 0 : 5) + act * 3, -1); s.ball(x, y + 1, 7 * k, 7.6 * k, m); s.plate([[x - 5 * k, y - 4 * k], [x - 6 * k, y - 13 * k], [x, y - 6 * k]], m, 1); s.plate([[x + 1, y - 5 * k], [x + 6 * k, y - 13 * k], [x + 6 * k, y - 3 * k]], m, 1); eyes(s, [[x + 1, y - 1], [x + 4 * k, y - 1]], '#ff5a4a'); s.dots([[x + 1, y + 4 * k], [x + 4 * k, y + 4 * k]], '#ffffff'); });
    }
  },
  ice_wraith: {
    w: 74, h: 76, paint: (s, { bob, act }, G) => {
      const r = mat('#7ab0d8', 'cloth'), ice = mat('#e0f8ff', 'metal'), x = 30, y = G - 44 + bob * 2, l = act * 5; s.halo(x + l, y + 8, 26, '#8ae0ff', 0.25); s.drape([[x - 9 + l, y], [x + 10 + l, y], [x + 13 + l * 0.6, y + 20], [x + 9, y + 34], [x + 5, y + 27], [x, y + 40 + bob], [x - 5, y + 29], [x - 12, y + 38 - bob], [x - 12, y + 18]], r, 4);
      const fx = act ? x + 31 : x + 21, fy = act ? y + 8 : y + 17; s.tube([[x + 8 + l, y + 4, 4], [x + 15 + l, y + 12, 4.4], [fx - 2, fy, 5]], r, -0.2); spikes(s, [[fx, fy - 3, 10, -4], [fx + 1, fy, 12, 0], [fx, fy + 3, 9, 5]], ice, 1.6); const hx = x + 3 + l * 1.3, hy = y - 6; hood(s, hx, hy, 0.98, r, '#ffffff', '#10203a'); spikes(s, [[hx - 7, hy - 6, -5, -9], [hx - 1, hy - 11, -2, -10], [hx + 5, hy - 8, 5, -8]], ice, 2.2);
      const nx = act ? x - 18 : x - 15, ny = y + 17; s.tube([[x - 9 + l, y + 4, 4.4], [x - 15, y + 11, 4.6], [nx, ny, 5]], r); spikes(s, [[nx - 3, ny + 3, -5, 9], [nx, ny + 4, -1, 11], [nx + 3, ny + 3, 4, 9]], ice, 1.6); s.ball(x + 1 + l, y + 7, 2.8, 2.8, ice);
    }
  },
  treasure_imp: {
    w: 56, h: 52, paint: (s, { bob, act }, G) => {
      const m = mat('#e0a83a', 'skin'), sack = mat('#8a5a34', 'cloth'), x = 28 + act * 4, y = G - 22 + bob; s.halo(x - 8, y - 6, 17, '#ffe04a', 0.22); s.ball(x - 11, y - 7, 12.6, 12, sack); s.crease(x - 18, y - 12, x - 10, y - 16, 1); s.plate([[x - 14, y - 17], [x - 8, y - 23], [x - 4, y - 16]], sack, 1.4); [[-9, -22], [-5, -20], [-12, -20], [-2, -17]].forEach(([a, b]) => s.ball(x + a, y + b, 2.2, 2.2, mat('#ffd24a', 'metal'))); s.tube([[x - 5, y + 9, 1.4], [x - 13, y + 14, 1.2], [x - 17, y + 8, 0.7]], m);
      [[x + 4, x + 9 + act * 4, -0.25], [x - 2, x - 4 - act * 3, 0]].forEach(([a, f, v]) => { s.tube([[a, y + 9, 2.8], [f, G - 2, 1.8]], m, v); s.plate([[f - 2, G - 2.4], [f + 5, G - 1], [f + 5, G], [f - 2, G]], m, 1, [0, 0], v); }); s.ball(x, y + 4, 6.6, 7.6, m); s.ball(x + 2, y + 6, 4, 4.6, mat('#f8e0a0')); s.tube([[x + 5, y + 1, 2], [x + 13 + act * 4, y + 4 - act * 4, 1.6]], m, -0.1);
      const hx = x + 3, hy = y - 8; s.plate([[hx - 5, hy - 1], [hx - 14, hy - 5], [hx - 5, hy + 4]], m, 1.2); s.ball(hx, hy, 7.4, 6.8, m); s.plate([[hx + 6, hy - 1], [hx + 13, hy - 6], [hx + 6, hy + 3]], m, 1, [0, 0], -0.2); [-1, 1].forEach(d => s.tube([[hx + d * 4, hy - 5, 1.6], [hx + d * 6, hy - 11, 0.7]], mat('#5a2a2a'))); s.box(hx + 1, hy - 3, 2, 4, dark); s.box(hx + 5, hy - 3, 2, 4, dark); s.dots([[hx + 1, hy - 3], [hx + 5, hy - 3]], '#ffffff', true); s.line(hx, hy + 3, hx + 6, hy + 2, '#5a1a1a'); s.dots([[hx + 1, hy + 4], [hx + 4, hy + 4]], '#ffffff'); s.tube([[x - 5, y, 2.2], [x - 10, y - 8, 2]], m);
    }
  }
};

const BY_BEHAVIOR: Record<string, string> = { wolf: 'shadow_wolf', goblin: 'goblin_hunter', knight: 'faceless_knight', boss: 'hollow_warden', cultist: 'cultist_infiltrator', slime: 'cavern_slime', archer: 'bone_archer', troll: 'cave_troll', harpy: 'screech_harpy', lich: 'ancient_lich', basilisk: 'poisonous_basilisk', bandit: 'bandit_scout' };

/** Battle copies carry a random suffix, e.g. shadow_wolf_x7f2a. */
export const lookOf = (e: { id: string; behaviorType: string }): string => Object.keys(CREATURES).find(k => e.id === k || e.id.startsWith(k + '_')) || BY_BEHAVIOR[e.behaviorType] || 'shadow_wolf';
