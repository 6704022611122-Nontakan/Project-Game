import React from 'react';
import { SceneBackgroundType } from '../types/game';

interface SceneBackgroundProps {
  type: SceneBackgroundType;
  weather?: 'rain' | 'mist' | 'clear' | 'aether_sparks' | 'darkness';
}

export const SceneBackground: React.FC<SceneBackgroundProps> = ({ type, weather }) => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0">
      {/* 1. TAVERN WARM (โรงเตี๊ยมไฟอุ่น) - Pixel Art Hearth & Wooden Beams */}
      {type === 'tavern_warm' && (
        <div className="absolute inset-0 bg-[#1c0f08]">
          {/* Wooden wall planks */}
          <div className="absolute inset-0 opacity-20 bg-[linear-gradient(to_bottom,#2d150a_4px,transparent_4px)] bg-[size:100%_24px]"></div>

          {/* Heavy timber ceiling rafters */}
          <div className="absolute top-0 inset-x-0 h-16 flex justify-around opacity-40">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="w-8 h-20 bg-[#3d1a08] border-b-2 border-r-2 border-[#1c0b04]"></div>
            ))}
          </div>

          {/* Central Stone Fireplace */}
          <div className="absolute bottom-0 right-1/4 w-72 h-80 flex flex-col items-center justify-end">
            {/* Stone Chimney */}
            <div className="w-40 h-44 bg-[#292524] border-x-4 border-t-4 border-[#1c1917] relative">
              {/* Stone brick texture */}
              <div className="absolute inset-0 opacity-30 bg-[radial-gradient(#44403c_2px,transparent_2px)] bg-[size:8px_8px]"></div>
            </div>
            {/* Fireplace Hearth Arch */}
            <div className="w-64 h-36 bg-[#1c1917] border-4 border-[#44403c] rounded-t-2xl relative flex items-end justify-center p-2 shadow-[0_0_80px_#ea580c]">
              {/* Crackling Fire with Pixel Flame Blobs */}
              <div className="relative w-24 h-24 flex items-center justify-center">
                <div className="absolute bottom-0 w-20 h-14 bg-gradient-to-t from-red-600 to-amber-500 rounded-t-xl animate-pulse"></div>
                <div className="absolute bottom-1 w-12 h-10 bg-yellow-300 rounded-t-lg animate-ping"></div>
                <div className="absolute bottom-0 w-8 h-6 bg-white rounded-t-md animate-bounce"></div>
              </div>
            </div>
          </div>

          {/* Warm Ambient Radial Glow */}
          <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none"></div>

          {/* Floating Fire Sparks */}
          <div className="absolute inset-0">
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className="absolute w-1.5 h-1.5 bg-amber-300 rounded-none animate-bounce"
                style={{
                  bottom: `${15 + (i * 5)}%`,
                  right: `${20 + ((i * 7) % 30)}%`,
                  opacity: 0.6 + ((i % 4) * 0.1),
                  animationDuration: `${2 + (i % 3)}s`
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* 2. ELDERMOOR VILLAGE - Pixel Sky, Snow Mountains & Cobblestone Roofs */}
      {type === 'eldermoor_village' && (
        <div className="absolute inset-0 bg-gradient-to-b from-[#090d16] via-[#111927] to-[#1a2333]">
          {/* Pixel Stars */}
          <div className="absolute inset-0 opacity-40">
            {[...Array(24)].map((_, i) => (
              <div
                key={i}
                className="absolute w-1 h-1 bg-white"
                style={{
                  top: `${(i * 17) % 45}%`,
                  left: `${(i * 23) % 95}%`,
                  opacity: (i % 2 === 0 ? 0.8 : 0.4)
                }}
              />
            ))}
          </div>

          {/* Distant Mountain Silhouettes */}
          <div className="absolute bottom-32 inset-x-0 h-48 flex items-end justify-between opacity-30">
            <div className="w-0 h-0 border-l-[120px] border-l-transparent border-r-[120px] border-r-transparent border-b-[180px] border-b-slate-800"></div>
            <div className="w-0 h-0 border-l-[160px] border-l-transparent border-r-[160px] border-r-transparent border-b-[240px] border-b-slate-900"></div>
            <div className="w-0 h-0 border-l-[140px] border-l-transparent border-r-[140px] border-r-transparent border-b-[200px] border-b-slate-800"></div>
          </div>

          {/* Village Medieval Cottages */}
          <div className="absolute bottom-0 inset-x-0 h-36 flex justify-around items-end opacity-45">
            <div className="w-48 h-28 bg-[#29170e] border-t-4 border-[#78350f] relative">
              {/* Warm Window Glow */}
              <div className="absolute top-8 left-8 w-6 h-8 bg-amber-400 shadow-[0_0_15px_#f59e0b] border-2 border-black"></div>
            </div>
            <div className="w-60 h-36 bg-[#1f1d1d] border-t-4 border-[#57534e] relative">
              <div className="absolute top-10 right-10 w-8 h-10 bg-amber-300 shadow-[0_0_20px_#f59e0b] border-2 border-black"></div>
              {/* Chimney smoke */}
              <div className="absolute -top-8 left-8 w-4 h-8 bg-slate-400/20 blur-sm rounded-full animate-pulse"></div>
            </div>
            <div className="w-44 h-24 bg-[#29170e] border-t-4 border-[#78350f] relative">
              <div className="absolute top-6 left-6 w-5 h-7 bg-amber-400 shadow-[0_0_12px_#f59e0b] border-2 border-black"></div>
            </div>
          </div>
        </div>
      )}

      {/* 3. FOREST MIST (ป่าเอเธอร์วู้ด) - Dark Twisted Pine Trunks & Eerie Leyline Glow */}
      {type === 'forest_mist' && (
        <div className="absolute inset-0 bg-gradient-to-b from-[#05110d] via-[#091f16] to-[#040e0a]">
          {/* Eerie Aether Glow In Fog */}
          <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl animate-pulse"></div>

          {/* Twisted Silhouette Pines */}
          <div className="absolute bottom-0 inset-x-0 h-80 flex justify-between items-end opacity-40">
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className="w-14 h-80 bg-[#06140e] border-l-2 border-emerald-950 flex flex-col justify-start"
                style={{
                  transform: `scaleY(${0.75 + (i % 4) * 0.15})`
                }}
              >
                {/* Branches */}
                <div className="w-12 h-2 bg-[#06140e] mt-10 -ml-6 -rotate-12"></div>
                <div className="w-12 h-2 bg-[#06140e] mt-14 ml-6 rotate-12"></div>
              </div>
            ))}
          </div>

          {/* Ground Mist */}
          <div className="absolute bottom-0 inset-x-0 h-28 bg-gradient-to-t from-emerald-950/60 to-transparent"></div>
        </div>
      )}

      {/* 4. CRYSTAL GROVE (ดงคริสตัลโบราณ) - Floating Sapphire Aether Shard */}
      {type === 'crystal_grove' && (
        <div className="absolute inset-0 bg-gradient-to-b from-[#050b17] via-[#0a162e] to-[#050c1a]">
          {/* Giant Floating Sapphire Crystal in Center */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-48 h-72 flex items-center justify-center pointer-events-none">
            {/* Outer Aura Ring */}
            <div className="absolute w-64 h-64 border-2 border-cyan-400/40 rounded-full animate-spin-slow"></div>
            {/* Pulsing Crystal Diamond */}
            <div className="w-28 h-52 bg-gradient-to-b from-cyan-200 via-cyan-500 to-blue-900 border-2 border-cyan-100 shadow-[0_0_100px_#06b6d4] rotate-45 animate-pulse relative">
              {/* Crystalline facets */}
              <div className="absolute inset-2 border border-white/50"></div>
            </div>
          </div>
          {/* Aether Leyline Pillars */}
          <div className="absolute bottom-0 inset-x-0 h-44 flex justify-around items-end opacity-35">
            <div className="w-16 h-40 bg-[#0f172a] border-t-2 border-cyan-400/50"></div>
            <div className="w-20 h-48 bg-[#0f172a] border-t-2 border-cyan-400/50"></div>
          </div>
        </div>
      )}

      {/* 5. BOSS ARENA - Crimson Miasma & Obsidian Spikes */}
      {type === 'boss_arena' && (
        <div className="absolute inset-0 bg-gradient-to-b from-[#180505] via-[#240808] to-[#0d0202]">
          {/* Blood Moon / Red Void Core */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-red-600/15 rounded-full blur-3xl animate-pulse"></div>
          {/* Jagged Obsidian Pillars */}
          <div className="absolute bottom-0 inset-x-0 h-64 flex justify-between items-end opacity-50">
            <div className="w-16 h-56 bg-stone-950 border-t-2 border-red-500/60 -rotate-6"></div>
            <div className="w-24 h-64 bg-stone-900 border-t-2 border-red-500/80"></div>
            <div className="w-16 h-48 bg-stone-950 border-t-2 border-red-500/60 rotate-6"></div>
          </div>
        </div>
      )}

      {/* 6. RUINS RAIN / ANCIENT CRYPT */}
      {(type === 'ruins_rain' || type === 'night_dungeon') && (
        <div className="absolute inset-0 bg-gradient-to-b from-[#090b10] via-[#0f131a] to-[#07090d]">
          {/* Stone Wall Texture */}
          <div className="absolute inset-0 opacity-15 bg-[linear-gradient(to_right,#334155_2px,transparent_2px),linear-gradient(to_bottom,#334155_2px,transparent_2px)] bg-[size:32px_16px]"></div>
          {/* Wall Torches */}
          <div className="absolute top-1/3 left-10 w-4 h-8 bg-amber-700 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-4 h-6 bg-amber-400 rounded-full animate-ping"></div>
          </div>
          <div className="absolute top-1/3 right-10 w-4 h-8 bg-amber-700 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-4 h-6 bg-amber-400 rounded-full animate-ping"></div>
          </div>
        </div>
      )}

      {/* Weather Rain Simulation */}
      {weather === 'rain' && (
        <div className="absolute inset-0 pointer-events-none opacity-25">
          {[...Array(30)].map((_, i) => (
            <div
              key={i}
              className="absolute w-0.5 h-6 bg-cyan-200 animate-fall"
              style={{
                top: `${(i * 13) % 100}%`,
                left: `${(i * 17) % 100}%`,
                animationDuration: `${0.6 + (i % 4) * 0.2}s`
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};
