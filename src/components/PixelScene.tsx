import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { SceneBackgroundType } from '../types/game';
import { Fx, SCENES, SCENE_H, SCENE_W, drawFx } from '../art/scenes';
import { Surface } from '../art/surface';

const painted = new Map<SceneBackgroundType, HTMLCanvasElement>();

/** The still picture of a place, painted once and kept. */
export function paintedScene(type: SceneBackgroundType): HTMLCanvasElement {
  let canvas = painted.get(type);
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.width = SCENE_W;
    canvas.height = SCENE_H;
    (SCENES[type] || SCENES.eldermoor_village).paint(new Surface(canvas.getContext('2d')!, SCENE_W, SCENE_H));
    painted.set(type, canvas);
  }
  return canvas;
}

export type Weather = 'rain' | 'mist' | 'clear' | 'aether_sparks' | 'darkness';

const WEATHER_FX: Record<Weather, Fx[]> = {
  rain: [{ kind: 'rain' }],
  mist: [{ kind: 'fog', color: '#9fb4c4', y: 126 }],
  aether_sparks: [{ kind: 'motes', color: '#8be9ff', count: 22, up: true }],
  clear: [],
  darkness: []
};

export interface SceneMetrics {
  /** Screen pixels per scene pixel. */
  scale: number;
  width: number;
  height: number;
  /** Distance from the bottom edge to where feet stand. */
  ground: number;
}

interface PixelSceneProps {
  type: SceneBackgroundType;
  weather?: Weather;
  className?: string;
  /** Rows of the picture that must stay visible above the bottom edge. */
  visibleRows?: number;
  children?: (m: SceneMetrics) => React.ReactNode;
}

/** An animated location. Fills its box, cropping sky first and then the sides. */
export const PixelScene: React.FC<PixelSceneProps> = ({ type, weather = 'clear', className = '', visibleRows = 132, children }) => {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const el = box.current!;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    const surface = new Surface(ctx, SCENE_W, SCENE_H);
    const scene = SCENES[type] || SCENES.eldermoor_village;
    const own = new Set(scene.fx.map(f => f.kind));
    const fx = [...scene.fx, ...WEATHER_FX[weather].filter(f => !own.has(f.kind))];
    const base = paintedScene(type);
    const draw = (seconds: number) => {
      ctx.drawImage(base, 0, 0);
      drawFx(surface, fx, seconds);
      if (weather === 'darkness') { ctx.fillStyle = 'rgba(6, 4, 18, 0.28)'; ctx.fillRect(0, 0, SCENE_W, SCENE_H); }
    };
    draw(1);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const started = performance.now();
    const timer = setInterval(() => { if (!document.hidden) draw((performance.now() - started) / 1000); }, 83);
    return () => clearInterval(timer);
  }, [type, weather]);

  const scale = size.w ? Math.max(size.w / SCENE_W, size.h / visibleRows) : 0;
  const ground = (SCENE_H - (SCENES[type] || SCENES.eldermoor_village).ground) * scale;

  return (
    <div ref={box} className={`relative overflow-hidden bg-[#0a0812] ${className}`}>
      <canvas
        ref={canvas}
        width={SCENE_W}
        height={SCENE_H}
        aria-hidden="true"
        className="pixelated absolute bottom-0 left-1/2 -translate-x-1/2 max-w-none"
        style={{ width: SCENE_W * scale, height: SCENE_H * scale }}
      />
      {scale > 0 && children?.({ scale, width: size.w, height: size.h, ground })}
    </div>
  );
};
