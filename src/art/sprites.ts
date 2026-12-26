/** Bakes figures once into images: two idle frames that breathe, and one attack frame. */

import { Pose, Sculpt } from './sculpt';

export interface SpriteImage { url: string; idle: string; act: string; w: number; h: number; /** The attack frame reaches further forward. */ actW: number }

const cache = new Map<string, SpriteImage>();

export function bakeFigure(key: string, w: number, h: number, paint: (s: Sculpt, pose: Pose) => void, rim?: string, reach = 34, still = false): SpriteImage {
  const hit = cache.get(key);
  if (hit) return hit;
  const frame = (pose: Pose) => { const s = new Sculpt(w + pose.act * reach, h, rim); paint(s, pose); return s.bake().toDataURL(); };
  const url = frame({ bob: 0, act: 0 });
  const image = { url, idle: still ? url : frame({ bob: 1, act: 0 }), act: still ? url : frame({ bob: 0, act: 1 }), w, h, actW: w + reach };
  cache.set(key, image);
  return image;
}
