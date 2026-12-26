/** Small drawing kit for the pixel-art scenes: every call lands on whole pixels. */

export const seeded = (seed: number) => {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);

export const hex = (c: string): [number, number, number] => {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
export const rgb = (r: number, g: number, b: number) =>
  `#${[r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
export const mix = (a: string, b: string, t: number): string => {
  const x = hex(a), y = hex(b);
  return rgb(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t);
};
export const shade = (c: string, amount: number) => (amount < 0 ? mix(c, '#05060f', -amount) : mix(c, '#fff6dc', amount));

/** Smooth 1D value noise, 0..1. */
export const noise1 = (seed: number) => {
  const r = seeded(seed);
  const v = Array.from({ length: 256 }, r);
  return (x: number) => {
    const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    return v[i & 255] * (1 - u) + v[(i + 1) & 255] * u;
  };
};

export class Surface {
  constructor(readonly ctx: CanvasRenderingContext2D, readonly w: number, readonly h: number) {}

  rect(x: number, y: number, w: number, h: number, c: string) {
    this.ctx.fillStyle = c;
    this.ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  px(x: number, y: number, c: string) { this.rect(x, y, 1, 1, c); }

  /** Vertical gradient through the given colors, blended with an ordered dither. */
  sky(colors: string[], y0 = 0, y1 = this.h, x0 = 0, x1 = this.w) {
    const steps = colors.length - 1;
    for (let y = y0; y < y1; y++) {
      const p = ((y - y0) / Math.max(1, y1 - y0 - 1)) * steps;
      const i = Math.min(steps - 1, Math.floor(p));
      const f = p - i;
      this.rect(x0, y, x1 - x0, 1, colors[i]);
      this.ctx.fillStyle = colors[i + 1];
      for (let x = x0; x < x1; x++) if (f > BAYER[(y & 3) * 4 + (x & 3)]) this.ctx.fillRect(x, y, 1, 1);
    }
  }

  /** Pool of light: stepped rings added on top of what is there. */
  glow(cx: number, cy: number, r: number, c: string, strength = 1, squash = 1) {
    const { ctx } = this;
    const rings = 7;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha *= Math.min(1, strength * 0.17);
    ctx.fillStyle = c;
    for (let i = 0; i < rings; i++) {
      const rr = r * (1 - i / rings), ry = rr * squash;
      for (let y = Math.ceil(-ry); y <= ry; y++) {
        const half = Math.floor(rr * Math.sqrt(Math.max(0, 1 - (y / ry) ** 2)));
        ctx.fillRect(Math.round(cx) - half, Math.round(cy) + y, half * 2 + 1, 1);
      }
    }
    ctx.restore();
  }

  disc(cx: number, cy: number, r: number, c: string) {
    for (let y = -r; y <= r; y++) {
      const half = Math.floor(Math.sqrt(r * r - y * y));
      this.rect(cx - half, cy + y, half * 2 + 1, 1, c);
    }
  }

  poly(points: [number, number][], c: string) {
    const ys = points.map(p => p[1]);
    const top = Math.floor(Math.min(...ys)), bottom = Math.ceil(Math.max(...ys));
    for (let y = top; y <= bottom; y++) {
      const xs: number[] = [];
      points.forEach((a, i) => {
        const b = points[(i + 1) % points.length];
        if ((a[1] <= y + 0.5 && b[1] > y + 0.5) || (b[1] <= y + 0.5 && a[1] > y + 0.5)) {
          xs.push(a[0] + ((y + 0.5 - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
        }
      });
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) this.rect(Math.round(xs[i]), y, Math.max(1, Math.round(xs[i + 1]) - Math.round(xs[i])), 1, c);
    }
  }

  /** Rolling hills from the ridge line down to the bottom. Returns the ridge height at x. */
  hills(base: number, amp: number, scale: number, seed: number, c: string, rim?: string, bottom = this.h): (x: number) => number {
    const n = noise1(seed), m = noise1(seed + 7);
    const at = (x: number) => Math.round(base - n(x / scale) * amp - m(x / (scale / 3)) * amp * 0.25);
    for (let x = 0; x < this.w; x++) {
      const y = at(x);
      this.rect(x, y, 1, bottom - y, c);
      if (rim) this.px(x, y, rim);
    }
    return at;
  }

  /** Jagged mountains with a lit side and snow caps. */
  peaks(base: number, height: number, count: number, seed: number, dark: string, lit: string, snow?: string) {
    const r = seeded(seed);
    for (let i = 0; i < count; i++) {
      const cx = ((i + 0.2 + r() * 0.6) / count) * this.w;
      const ph = height * (0.6 + r() * 0.4), half = ph * (0.75 + r() * 0.4);
      for (let y = 0; y < ph; y++) {
        const spread = (y / ph) * half, jag = Math.round((r() - 0.5) * 3);
        const left = Math.round(cx - spread + jag), right = Math.round(cx + spread + jag);
        const ridge = Math.round(cx + Math.sin(y * 0.35 + i) * 2 + spread * 0.12);
        const yy = Math.round(base - ph + y);
        this.rect(left, yy, ridge - left, 1, lit);
        this.rect(ridge, yy, right - ridge, 1, dark);
        if (snow && y < ph * (0.28 + 0.06 * Math.sin(i * 3))) {
          const cut = y > ph * 0.18 && (r() < 0.45) ? 2 : 0;
          this.rect(left + cut, yy, ridge - left - cut, 1, snow);
          this.rect(ridge, yy, Math.max(0, right - ridge - 1 - cut), 1, mix(snow, dark, 0.45));
        }
      }
    }
  }

  pine(x: number, ground: number, height: number, dark: string, lit: string, trunk = '#1c120c') {
    this.rect(x - 1, ground - height * 0.18, 2, height * 0.18 + 1, trunk);
    const tiers = Math.max(3, Math.round(height / 9));
    for (let i = 0; i < tiers; i++) {
      const top = ground - height + (height * 0.84 * i) / tiers;
      const th = (height * 0.84) / tiers + 3;
      const wide = (height * 0.24 * (i + 1.2)) / tiers + 1;
      for (let y = 0; y < th; y++) {
        const half = Math.max(0.5, (y / th) * wide);
        this.rect(x - half, top + y, half * 2, 1, dark);
        this.rect(x - half, top + y, Math.max(1, half * 0.6), 1, lit);
      }
    }
  }

  /** Bare or leafy old tree. */
  oak(x: number, ground: number, h: number, bark: string, leaf?: string, leafLit?: string, seed = 1) {
    const r = seeded(seed);
    const branch = (bx: number, by: number, len: number, ang: number, thick: number) => {
      let cx = bx, cy = by;
      for (let i = 0; i < len; i++) {
        cx += Math.cos(ang); cy += Math.sin(ang);
        ang += (r() - 0.5) * 0.22;
        this.rect(cx - thick / 2, cy, Math.max(1, thick * (1 - i / len * 0.5)), 1, bark);
      }
      if (thick > 1.2) {
        branch(cx, cy, len * 0.62, ang - 0.55 - r() * 0.3, thick * 0.6);
        branch(cx, cy, len * 0.62, ang + 0.55 + r() * 0.3, thick * 0.6);
      } else if (leaf) {
        this.disc(cx, cy, 3 + Math.floor(r() * 4), leaf);
        this.disc(cx - 1, cy - 2, 2, leafLit || leaf);
      }
    };
    branch(x, ground, h * 0.45, -Math.PI / 2, Math.max(3, h / 14));
    this.rect(x - h / 18, ground - 2, h / 9 + 2, 3, bark);
  }

  bricks(x: number, y: number, w: number, h: number, base: string, bw = 12, bh = 6, seed = 3) {
    const r = seeded(seed);
    this.rect(x, y, w, h, shade(base, -0.35));
    for (let row = 0; row * bh < h; row++) {
      const off = row % 2 ? -bw / 2 : 0;
      for (let col = 0; col * bw + off < w; col++) {
        const c = shade(base, (r() - 0.55) * 0.22);
        const bx = Math.max(x, x + off + col * bw), ex = Math.min(x + w, x + off + (col + 1) * bw - 1);
        const by = y + row * bh, ey = Math.min(y + h, by + bh - 1);
        if (ex <= bx || ey <= by) continue;
        this.rect(bx, by, ex - bx, ey - by, c);
        this.rect(bx, by, ex - bx, 1, shade(c, 0.1));
      }
    }
  }

  planks(x: number, y: number, w: number, h: number, base: string, pw = 14, seed = 5) {
    const r = seeded(seed);
    for (let i = 0; i * pw < w; i++) {
      const c = shade(base, (r() - 0.5) * 0.2), px = x + i * pw, ww = Math.min(pw, x + w - px);
      this.rect(px, y, ww, h, c);
      this.rect(px + ww - 1, y, 1, h, shade(c, -0.45));
      this.rect(px, y, 1, h, shade(c, 0.07));
      for (let k = 0; k < h / 18; k++) this.rect(px + 2 + r() * (ww - 6), y + r() * h, 1, 4 + r() * 8, shade(c, -0.2));
    }
  }

  column(x: number, top: number, bottom: number, w: number, base: string) {
    for (let i = 0; i < w; i++) {
      const u = i / (w - 1);
      this.rect(x + i, top, 1, bottom - top, shade(base, 0.22 - Math.abs(u - 0.28) * 0.95 + (i % 4 === 3 ? -0.12 : 0)));
    }
    [[top, 4], [bottom - 5, 5]].forEach(([y, hh]) => {
      this.rect(x - 3, y, w + 6, hh, base);
      this.rect(x - 3, y, w + 6, 1, shade(base, 0.25));
      this.rect(x - 3, y + hh - 1, w + 6, 1, shade(base, -0.4));
    });
  }

  crystal(cx: number, base: number, w: number, h: number, c: string, lean = 0) {
    const tip: [number, number] = [cx + lean, base - h];
    const l: [number, number] = [cx - w / 2 + lean * 0.7, base - h * 0.72], r: [number, number] = [cx + w / 2 + lean * 0.7, base - h * 0.68];
    const m: [number, number] = [cx - w * 0.08 + lean * 0.7, base - h * 0.62];
    this.poly([tip, l, [cx - w / 2, base], [cx, base], m], shade(c, 0.28));
    this.poly([tip, r, [cx + w / 2, base], [cx, base], m], shade(c, -0.28));
    this.poly([tip, l, m], shade(c, 0.6));
    this.poly([tip, m, r], c);
  }

  cottage(x: number, ground: number, w: number, h: number, o: { wall?: string; roof?: string; lit?: boolean; chimney?: boolean } = {}) {
    const wall = o.wall || '#6b4a32', roof = o.roof || '#5b2f22', beam = shade(wall, -0.5);
    const wh = h * 0.55, top = ground - wh;
    if (o.chimney) this.bricks(x + w * 0.7, ground - h * 1.02, 6, h * 0.4, '#57534e', 4, 3, 2);
    this.rect(x, top, w, wh, wall);
    for (let i = 0; i < w; i += 1) if ((i * 7) % 11 === 0) this.rect(x + i, top + ((i * 5) % wh), 2, 1, shade(wall, -0.12));
    this.rect(x, top, 2, wh, beam); this.rect(x + w - 2, top, 2, wh, beam);
    this.rect(x, top + wh * 0.48, w, 2, beam);
    for (let i = 0; i < h * 0.5; i++) {
      const inset = (i / (h * 0.5)) * w * 0.42;
      const y = top - i + 2, left = x - 4 + inset, ww = w + 8 - inset * 2;
      this.rect(left, y, ww, 1, i % 4 === 0 ? shade(roof, -0.3) : shade(roof, 0.05));
      this.rect(left, y, ww * 0.35, 1, i % 4 === 0 ? shade(roof, -0.15) : shade(roof, 0.18));
      if (i % 4 === 1) for (let k = 0; k < ww; k += 5) this.px(left + k + (i % 8 ? 2 : 0), y, shade(roof, -0.25));
    }
    const glass = o.lit === false ? '#1b2436' : '#ffcf6b';
    const door = w * 0.42;
    this.rect(x + door, ground - wh * 0.6, 8, wh * 0.6, shade(wall, -0.65));
    this.px(x + door + 6, ground - wh * 0.3, '#e0a94a');
    [[x + 5, 7], [x + w - 13, 7]].forEach(([wx, ww]) => {
      this.rect(wx - 1, ground - wh * 0.74, ww + 2, 9, beam);
      this.rect(wx, ground - wh * 0.74 + 1, ww, 7, glass);
      if (o.lit !== false) this.rect(wx, ground - wh * 0.74 + 1, ww / 2, 3, '#ffe9a8');
      this.rect(wx + ww / 2, ground - wh * 0.74 + 1, 1, 7, beam);
      this.rect(wx, ground - wh * 0.74 + 4, ww, 1, beam);
    });
  }

  /** Scattered pebbles, tufts and cracks so floors do not read as flat bands. */
  scatter(y0: number, y1: number, count: number, colors: string[], seed: number, maxW = 4) {
    const r = seeded(seed);
    for (let i = 0; i < count; i++) {
      const y = y0 + r() * (y1 - y0), k = (y - y0) / (y1 - y0);
      this.rect(r() * this.w, y, 1 + r() * maxW * (0.4 + k), 1, colors[Math.floor(r() * colors.length)]);
    }
  }
}
