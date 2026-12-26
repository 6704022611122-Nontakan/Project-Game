/**
 * Sculpts pixel-art figures out of simple solids. Each solid is lit from the upper
 * left and snapped to a six-tone, hue-shifted palette, then the whole figure gets
 * contact shadows, a rim light and a tinted outline.
 */

import { hex, mix, rgb, seeded } from './surface';

export interface Mat { ramp: string[]; kind: 'plain' | 'metal' | 'fur' | 'stone' | 'cloth' | 'slime' | 'scale' | 'bark' | 'skin' }
export type P = [x: number, y: number];
export type Knot = [x: number, y: number, r: number];
/** What the figure is doing in this frame: bob moves the body, act is the attack pose. */
export interface Pose { bob: number; act: number }

const toHsl = (c: string) => {
  const [r, g, b] = hex(c).map(v => v / 255), hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo, l = (hi + lo) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  const h = d === 0 ? 0 : hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
};
const fromHsl = (h: number, s: number, l: number) => {
  h = ((h % 360) + 360) % 360; s = Math.max(0, Math.min(1, s)); l = Math.max(0, Math.min(1, l));
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return rgb((r + m) * 255, (g + m) * 255, (b + m) * 255);
};
/** Moves a hue the short way round toward another. */
const lean = (h: number, to: number, by: number) => { const d = ((to - h + 540) % 360) - 180; return h + Math.sign(d) * Math.min(Math.abs(d), by); };

const mats = new Map<string, Mat>();
/** Shadows lean violet, lights lean warm: that is what makes a ramp look painted. */
export function mat(color: string, kind: Mat['kind'] = 'plain'): Mat {
  const key = color + kind, hit = mats.get(key);
  if (hit) return hit;
  const [h, s, l] = toHsl(color), wide = kind === 'metal' ? 1.3 : kind === 'cloth' ? 0.95 : 1.08;
  const ramp = [-0.3, -0.2, -0.1, 0, 0.12, 0.26].map((d, i) => {
    const dl = d * wide * (d < 0 ? 0.45 + l * 1.1 : 1.15 - l * 0.55);
    return i < 3 ? fromHsl(lean(h, 262, (3 - i) * 9), s * (1 + (3 - i) * 0.05), l + dl) : fromHsl(lean(h, 52, (i - 3) * 8), s * (1 - (i - 3) * 0.06), l + dl);
  });
  if (kind === 'skin') [-0.24, -0.15, -0.07, 0, 0.04, 0.08].forEach((d, i) => { ramp[i] = fromHsl(i < 3 ? lean(h, 352, (3 - i) * 6) : lean(h, 45, (i - 3) * 4), s * (i < 3 ? 0.92 : 1), l + d * (0.55 + l * 0.5)); });
  const made: Mat = { ramp, kind };
  mats.set(key, made);
  return made;
}

const LX = -0.5, LY = -0.66, LZ = 0.56;

export class Sculpt {
  readonly col: (string | null)[];
  private part: Int16Array;
  private tone: Int8Array;
  private stuff: (Mat | null)[];
  private lit: Uint8Array;
  private seq = 0;
  private halos: { x: number; y: number; r: number; c: string; a: number }[] = [];
  private noise: Float32Array;
  ox = 0; oy = 0;

  constructor(readonly w: number, readonly h: number, readonly rim = '#8fb4ff', seed = 7) {
    const n = w * h, r = seeded(seed);
    this.col = Array(n).fill(null); this.stuff = Array(n).fill(null);
    this.part = new Int16Array(n); this.tone = new Int8Array(n); this.lit = new Uint8Array(n);
    this.noise = Float32Array.from({ length: n }, r);
  }

  /** Everything drawn inside is moved by this much. */
  shift(dx: number, dy: number, draw: () => void) { this.ox += dx; this.oy += dy; draw(); this.ox -= dx; this.oy -= dy; }

  private plot(x: number, y: number, m: Mat, nx: number, ny: number, nz: number, bias = 0) {
    if (x < 1 || y < 1 || x >= this.w - 1 || y >= this.h - 1) return;
    const i = y * this.w + x, n = this.noise[i];
    let v = nx * LX + ny * LY + nz * LZ;
    if (m.kind === 'metal') v = v * 1.25 - 0.08 + (v > 0.88 ? 0.4 : 0) + (v < -0.25 ? 0.22 : 0);
    else if (m.kind === 'fur') v += (((x * 3 + y * 7) % 5 === 0 ? 0.3 : 0) + (n - 0.5) * 0.36);
    else if (m.kind === 'stone') v += (n - 0.5) * 0.4 + ((x + y * 3) % 11 === 0 ? -0.35 : 0);
    else if (m.kind === 'bark') v += Math.sin(x * 1.7 + Math.sin(y * 0.4) * 2) * 0.32 + (n - 0.5) * 0.2;
    else if (m.kind === 'scale') v += ((x + (y % 4 < 2 ? 0 : 2)) % 4 === 0 ? -0.24 : y % 2 ? 0.1 : 0);
    else if (m.kind === 'slime') v = v * 0.75 + (ny > 0.25 ? 0.42 : 0);
    const t = Math.max(0, Math.min(5, Math.round((v + bias + 0.62) * 3.3)));
    this.stuff[i] = m; this.tone[i] = t; this.col[i] = m.ramp[t]; this.part[i] = this.seq; this.lit[i] = 0;
  }

  /** Egg shape, optionally turned. */
  ball(cx: number, cy: number, rx: number, ry: number, m: Mat, turn = 0, bias = 0) {
    this.seq++; cx += this.ox; cy += this.oy;
    const c = Math.cos(turn), s = Math.sin(turn), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (-dx * s + dy * c) / ry, d = u * u + v * v;
      if (d > 1) continue;
      this.plot(x, y, m, u * c - v * s, u * s + v * c, Math.sqrt(1 - d), bias);
    }
  }

  /** A rounded tube through the knots: limbs, tails, horns, roots. */
  tube(knots: Knot[], m: Mat, bias = 0) {
    this.seq++;
    const k = knots.map(([x, y, r]) => [x + this.ox, y + this.oy, r] as Knot);
    const lo = (i: 0 | 1) => Math.floor(Math.min(...k.map(p => p[i] - p[2]))) - 1, hi = (i: 0 | 1) => Math.ceil(Math.max(...k.map(p => p[i] + p[2]))) + 1;
    for (let y = lo(1); y <= hi(1); y++) for (let x = lo(0); x <= hi(0); x++) {
      let best = 9, nx = 0, ny = 0;
      for (let i = 0; i + 1 < k.length; i++) {
        const [ax, ay, ar] = k[i], [bx, by, br] = k[i + 1], vx = bx - ax, vy = by - ay;
        const t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1)));
        const r = Math.max(0.5, ar + (br - ar) * t), dx = x - ax - vx * t, dy = y - ay - vy * t, d = Math.hypot(dx, dy) / r;
        if (d < best) { best = d; nx = dx / r; ny = dy / r; }
      }
      if (best <= 1) this.plot(x, y, m, nx, ny, Math.sqrt(1 - best * best), bias);
    }
  }

  /** A flat plate with a bevelled edge. Tilt leans the face toward or away from the light. */
  plate(points: P[], m: Mat, bevel = 1.6, tilt: P = [0, 0], bias = 0) {
    this.seq++;
    const p = points.map(([x, y]) => [x + this.ox, y + this.oy] as P);
    const xs = p.map(a => a[0]), ys = p.map(a => a[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
      let inside = false, best = 99, nx = 0, ny = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const [ax, ay] = p[i], [bx, by] = p[j], vx = bx - ax, vy = by - ay;
        if (ay > y !== by > y && x < (vx * (y - ay)) / vy + ax) inside = !inside;
        const t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1)));
        const dx = ax + vx * t - x, dy = ay + vy * t - y, d = Math.hypot(dx, dy);
        if (d < best) { best = d; nx = dx / (d || 1); ny = dy / (d || 1); }
      }
      if (!inside && best > 0.55) continue;
      const k = inside && bevel > 0 ? Math.max(0, 1 - best / bevel) * 0.75 : 0;
      this.plot(x, y, m, nx * k + tilt[0], ny * k + tilt[1], Math.sqrt(Math.max(0.1, 1 - k * k)), bias);
    }
  }

  /** Membrane or cloth with folds that run along its length. */
  drape(points: P[], m: Mat, folds = 4, bias = 0) {
    const before = this.seq;
    this.plate(points, m, 1.4, [0, 0], bias);
    const xs = points.map(a => a[0] + this.ox), lo = Math.min(...xs), wide = Math.max(...xs) - lo || 1;
    for (let i = 0; i < this.col.length; i++) if (this.part[i] === before + 1 && this.stuff[i] === m) {
      const x = i % this.w, y = Math.floor(i / this.w), f = Math.sin(((x - lo) / wide) * folds * Math.PI * 2 + y * 0.09);
      this.set(i, this.tone[i] + (f > 0.45 ? 1 : f < -0.4 ? -1 : 0));
    }
  }

  private set(i: number, t: number) { const m = this.stuff[i]; if (!m) return; this.tone[i] = Math.max(0, Math.min(5, t)); this.col[i] = m.ramp[this.tone[i]]; }

  /** One painted pixel. A glowing one is left alone by shadow and rim light. */
  dot(x: number, y: number, c: string, glow = false) {
    x = Math.round(x + this.ox); y = Math.round(y + this.oy);
    if (x < 1 || y < 1 || x >= this.w - 1 || y >= this.h - 1) return;
    const i = y * this.w + x;
    this.col[i] = c; this.stuff[i] = null; this.lit[i] = glow ? 1 : 2;
  }
  dots(list: P[], c: string, glow = false) { list.forEach(([x, y]) => this.dot(x, y, c, glow)); }
  box(x: number, y: number, w: number, h: number, c: string, glow = false) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.dot(x + i, y + j, c, glow); }
  line(x0: number, y0: number, x1: number, y1: number, c: string, glow = false) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) this.dot(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, c, glow);
  }
  /** Darker or lighter stroke in whatever is already there. */
  crease(x0: number, y0: number, x1: number, y1: number, by = -1) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / n + this.ox), y = Math.round(y0 + ((y1 - y0) * i) / n + this.oy);
      if (x > 0 && y > 0 && x < this.w && y < this.h) this.set(y * this.w + x, this.tone[y * this.w + x] + by);
    }
  }
  /** Soft light behind and around the figure. */
  halo(x: number, y: number, r: number, c: string, a = 0.3) { this.halos.push({ x: x + this.ox, y: y + this.oy, r, c, a }); }
  /** Punches a hole. */
  cut(cx: number, cy: number, r: number) {
    cx += this.ox; cy += this.oy;
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if (Math.hypot(x - cx, y - cy) <= r && x >= 0 && y >= 0 && x < this.w && y < this.h) this.col[y * this.w + x] = null;
  }

  bake(): HTMLCanvasElement {
    const { w, h, col, part, stuff, tone, lit } = this;
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    for (const o of this.halos) for (let k = 4; k > 0; k--) {
      const r = (o.r * k) / 4;
      ctx.globalAlpha = o.a / 2.6; ctx.fillStyle = o.c;
      for (let y = Math.ceil(-r); y <= r; y++) { const half = Math.floor(Math.sqrt(r * r - y * y)); ctx.fillRect(Math.round(o.x) - half, Math.round(o.y) + y, half * 2 + 1, 1); }
    }
    ctx.globalAlpha = 1;
    const out = [...col], at = (x: number, y: number) => (x < 0 || y < 0 || x >= w || y >= h ? null : col[y * w + x]);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!col[i]) {
        const near = [i - w, i + w, i - 1, i + 1].filter((j, k) => (k === 0 ? y > 0 : k === 1 ? y < h - 1 : k === 2 ? x > 0 : x < w - 1) && col[j]);
        if (near.length) out[i] = mix(stuff[near[0]]?.ramp[0] || col[near[0]]!, '#07050d', lit[near[0]] === 1 ? 0.55 : 0.72);
        continue;
      }
      const m = stuff[i];
      if (!m) continue;
      let t = tone[i];
      // Whatever sits in front drops a shadow down and to the right
      const front = (dx: number, dy: number) => { const X = x + dx, Y = y + dy; return X >= 0 && Y >= 0 && X < w && Y < h && !!col[Y * w + X] && part[Y * w + X] > part[i]; };
      if (front(0, -1) || front(-1, 0)) t -= 2; else if (front(-1, -2) || front(0, -2)) t -= 1;
      else if (front(1, 0) || front(0, 1)) t -= 1;
      if (y > h * 0.82) t -= y > h * 0.92 && (x + y) % 2 ? 1 : 0;
      let c = m.ramp[Math.max(0, Math.min(5, t))];
      if (!at(x + 1, y) && at(x - 1, y) && y < h * 0.9) c = mix(c, this.rim, 0.34);
      out[i] = c;
    }
    for (let i = 0; i < out.length; i++) if (out[i]) { ctx.fillStyle = out[i]!; ctx.fillRect(i % w, Math.floor(i / w), 1, 1); }
    return canvas;
  }
}
