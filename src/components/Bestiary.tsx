import React, { useState } from 'react';
import { ElementalType, Language } from '../types/game';
import { ENEMY_TEMPLATES } from '../data/enemies';
import { DROPS } from '../data/monsterLoot';
import { MONSTER_TRAITS, MOVES, TRAITS_OF } from '../data/monsterMoves';
import { GAME_ITEMS } from '../data/items';
import { knownTier, TIERS } from '../engine/market';
import { soundManager } from '../audio/audioManager';
import { itemName, RARITY } from './ItemDetails';
import { LiveSprite } from './LiveSprite';
import { PixelItemRenderer } from './PixelItemRenderer';
import { monsterSprite } from './PixelMonsterRenderer';

const EL: Record<ElementalType, [string, string]> = { fire: ['🔥 Fire', '🔥 ไฟ'], ice: ['❄️ Ice', '❄️ น้ำแข็ง'], lightning: ['⚡ Lightning', '⚡ สายฟ้า'], holy: ['✨ Holy', '✨ ศักดิ์สิทธิ์'], dark: ['🌑 Dark', '🌑 ความมืด'], poison: ['🧪 Poison', '🧪 พิษ'], physical: ['⚔️ Weapons', '⚔️ กายภาพ'] };

/** Everything met so far. The more of a kind you beat, the more you know, and the harder you hit it. */
export const Bestiary: React.FC<{ counts: Record<string, number>; language: Language }> = ({ counts, language }) => {
  const th = language === 'th', k = th ? 1 : 0, kinds = Object.keys(MOVES).filter(id => ENEMY_TEMPLATES[id]);
  const [open, setOpen] = useState(kinds.find(id => counts[id]) || '');
  const e = ENEMY_TEMPLATES[open], n = counts[open] || 0, tier = knownTier(n), name = (id: string) => (th ? ENEMY_TEMPLATES[id].nameTh : ENEMY_TEMPLATES[id].nameEn).replace(/\s*\([^)]*\)/, '');
  const img = e && monsterSprite(e), drop = DROPS[open];
  return (
    <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_360px] gap-4 items-start">
      <div>
        <p className="text-sm text-stone-200 mb-2">{th ? `พบแล้ว ${kinds.filter(id => counts[id]).length} จาก ${kinds.length} ชนิด • ปราบครบ ${TIERS.join(', ')} ตัว ได้ดาเมจใส่ชนิดนั้น +5% และของดรอปง่ายขึ้นทุกขั้น` : `${kinds.filter(id => counts[id]).length} of ${kinds.length} kinds met • Beating ${TIERS.join(', ')} gives +5% damage to that kind and better drops each time`}</p>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
          {kinds.map(id => {
            const met = !!counts[id];
            return (
              <button key={id} type="button" disabled={!met} aria-pressed={open === id} onClick={() => { soundManager.playClick(); setOpen(id); }} className={`h-28 p-1.5 border-2 flex flex-col items-center justify-end gap-1 ${open === id ? 'border-amber-300 bg-[#3d1f0d]' : 'border-[#452814] bg-[#120904]'} ${met ? 'cursor-pointer' : ''}`}>
                <img src={monsterSprite(ENEMY_TEMPLATES[id]).url} alt="" className={`pixelated min-h-0 flex-1 max-w-full object-contain ${met ? '' : 'brightness-0 invert-[.3]'}`} />
                <span className="text-xs leading-tight text-stone-200 text-center line-clamp-2">{met ? name(id) : '???'}</span>
              </button>
            );
          })}
        </div>
      </div>
      {e && n > 0 && img && (
        <aside className="border-2 border-[#5c371d] bg-[#170c06] p-4 flex flex-col gap-3 md:sticky md:top-2">
          <div className="h-48 bg-gradient-to-b from-[#1c2238] to-[#0d0b14] flex items-end justify-center pb-3"><div style={{ width: img.w * Math.min(2.6, 170 / img.h), height: img.h * Math.min(2.6, 170 / img.h) }}><LiveSprite img={img} flip /></div></div>
          <div><h3 className="text-base font-bold text-red-100">{name(open)}</h3><p className="text-sm text-stone-300">{th ? `ปราบแล้ว ${n} ตัว` : `${n} beaten`}{tier < 3 ? (th ? ` • ขั้นถัดไปที่ ${TIERS[tier]}` : ` • next at ${TIERS[tier]}`) : ''}{tier > 0 ? (th ? ` • ดาเมจ +${tier * 5}%` : ` • +${tier * 5}% damage`) : ''}</p></div>
          <p className="text-sm italic text-stone-200">{th ? e.descTh : e.descEn}</p>
          <p className="text-sm text-stone-300">HP {e.maxHp} • {th ? 'โจมตี' : 'Attack'} {e.atk} • AC {e.ac}</p>
          {!!e.weaknesses?.length && <p className="text-sm text-emerald-300">{th ? 'แพ้' : 'Weak to'}: {e.weaknesses.map(x => EL[x][k]).join(', ')}</p>}
          {(!!e.resistances?.length || !!e.immunities?.length) && <p className="text-sm text-stone-300">{th ? 'ทน' : 'Resists'}: {[...(e.resistances || []), ...(e.immunities || [])].map(x => EL[x][k]).join(', ')}</p>}
          {(TRAITS_OF[open] || []).map(t => <p key={t} className="text-sm text-stone-200">{MONSTER_TRAITS[t].icon} <b>{MONSTER_TRAITS[t].name[k]}</b>: {MONSTER_TRAITS[t].what[k]} <span className="text-emerald-300">→ {MONSTER_TRAITS[t].beat[k]}</span></p>)}
          <p className="text-sm text-stone-200">{MOVES[open].map(m => `${m.icon} ${m.name[k]}${m.windup ? ' ⏳' : ''}`).join(' • ')}</p>
          {drop && <div className="flex flex-wrap gap-2">{[drop.part, ...new Set(drop.prize || [])].map((id, i) => { const seen = i === 0 || tier > 0; return <span key={id} className={`inline-flex items-center gap-1.5 text-sm ${seen ? RARITY[GAME_ITEMS[id].rarity].text : 'text-stone-400'}`}><span className={seen ? '' : 'brightness-0 invert-[.3]'}><PixelItemRenderer itemId={id} type={GAME_ITEMS[id].type} size={30} /></span>{seen ? itemName(GAME_ITEMS[id], language) : '???'}</span>; })}</div>}
        </aside>
      )}
    </div>
  );
};
