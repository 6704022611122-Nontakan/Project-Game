import React, { useEffect, useRef, useState } from 'react';
import { Companion, Enemy, Language, PlayerStats, SceneBackgroundType } from '../types/game';
import { soundManager } from '../audio/audioManager';
import { heroSprite } from './PixelCharacterRenderer';
import { monsterSprite } from './PixelMonsterRenderer';
import { PixelScene } from './PixelScene';
import { LiveSprite } from './LiveSprite';
import { SpriteImage } from '../art/sprites';
import { dressed } from '../art/dress';
import { lookOf, SHOTS } from '../art/weapons';

interface BattleStageProps {
  background: SceneBackgroundType;
  player: PlayerStats;
  party: Companion[];
  enemies: Enemy[];
  activeId?: string;
  targetId?: string;
  onSelectTarget?: (id: string) => void;
  /** Changes whenever a critical hit or a finishing blow lands. */
  impactKey?: string;
  language: Language;
}

interface Popup { key: number; id: string; amount: number }
interface Shot { key: number; from: string; to: string; kind: 'arrow' | 'bolt' | 'orb'; color: string }

// Where each fighter stands: percent across, and scene pixels up from the front line
const HERO_SPOTS = [[37, 0], [26, 7], [17, -3], [28, 17], [9, 9]];
const FOE_SPOTS: Record<number, number[][]> = {
  1: [[74, 3]],
  2: [[66, 0], [84, 9]],
  3: [[62, 2], [76, 14], [89, 0]],
  4: [[60, 0], [72, 14], [82, -2], [92, 11]]
};
const STATUS_ICON: Record<string, string> = {
  burning: '🔥', poison: '🧪', bleeding: '🩸', frozen: '❄️', slowed: '🐌', stunned: '💫', cursed: '🔮', corrosion: '🧫',
  guard: '🛡️', inspired: '🎵', dragon_fury: '🐲', well_fed: '🍖', blessed: '✨', shocked: '⚡', feared: '😨', marked: '🎯'
};

export const BattleStage: React.FC<BattleStageProps> = ({
  background, player, party, enemies, activeId, targetId, onSelectTarget, impactKey, language
}) => {
  const configs = [{ id: 'player', config: dressed(player) }, ...party.map(c => ({ id: c.id, config: dressed(c) }))];
  const isRanged = (id: string) => { const l = lookOf(configs.find(h => h.id === id)?.config?.weaponId); return !!l && !!SHOTS[l.kind]; };
  const [popups, setPopups] = useState<Popup[]>([]);
  const [lunging, setLunging] = useState('');
  const [shots, setShots] = useState<Shot[]>([]);
  const [shaking, setShaking] = useState(false);
  const lastHp = useRef<Map<string, number>>(new Map());
  const nextKey = useRef(0);

  // Any change in HP is something the player should see happen
  useEffect(() => {
    const now = new Map<string, number>([['player', player.hp], ...party.map(c => [c.id, c.hp] as [string, number]), ...enemies.map(e => [e.id, e.hp] as [string, number])]);
    const fresh: Popup[] = [];
    now.forEach((hp, id) => {
      const before = lastHp.current.get(id);
      if (before !== undefined && before !== hp) fresh.push({ key: nextKey.current++, id, amount: hp - before });
    });
    lastHp.current = now;
    if (fresh.length === 0) return;
    // Bows, crossbows and staffs answer from where they stand: the shot leaves first, then lands
    const shooter = configs.find(h => h.id === activeId)?.config, look = lookOf(shooter?.weaponId), kind = look && SHOTS[look.kind];
    const hits = fresh.filter(f => f.amount < 0 && enemies.some(e => e.id === f.id));
    const flying: Shot[] = kind && hits.length ? hits.map(f => ({ key: nextKey.current++, from: activeId!, to: f.id, kind, color: shooter?.weaponGlow || look.glow || look.c })) : [];
    if (flying.length) { setShots(s => [...s, ...flying]); setTimeout(() => setShots(s => s.filter(x => !flying.includes(x))), 260); }
    const wait = flying.length ? 220 : 0;
    setTimeout(() => setPopups(p => [...p, ...fresh]), wait);
    if (activeId && fresh.some(f => f.id !== activeId && f.amount < 0)) setLunging(activeId);
    // Left running on purpose: a later update must not cut these short
    setTimeout(() => setLunging(''), 380);
    setTimeout(() => setPopups(p => p.filter(x => !fresh.includes(x))), 1100 + wait);
  }, [player.hp, party, enemies, activeId]);

  useEffect(() => {
    if (!impactKey) return;
    setShaking(true);
    const t = setTimeout(() => setShaking(false), 320);
    return () => clearTimeout(t);
  }, [impactKey]);

  const heroes = [
    { id: 'player', name: player.name, hp: player.hp, maxHp: player.maxHp, down: player.isDowned, config: dressed(player), effects: player.statusEffects, guard: player.guarding },
    ...party.map(c => ({ id: c.id, name: c.name, hp: c.hp, maxHp: c.maxHp, down: c.isDowned, config: dressed(c), effects: c.statusEffects, guard: c.guarding }))
  ];
  const spots = FOE_SPOTS[Math.min(4, enemies.length)] || FOE_SPOTS[4];

  return (
    <PixelScene type={background} className={`shrink-0 w-full h-[clamp(200px,32vh,380px)] sm:h-[clamp(220px,40vh,380px)] border-4 border-[#2a180c] shadow-2xl ${shaking ? 'animate-impact' : ''}`} visibleRows={126}>
      {({ scale, ground, width }) => {
        const unit = Math.min(scale, 2.7) * Math.min(1, Math.max(0.62, width / 640)) * 0.84;
        const figure = (o: { id: string; x: number; up: number; img: SpriteImage; size: number; flip: boolean; down: boolean; hp: number; maxHp: number; effects: { type: string }[]; guard?: boolean; foe?: Enemy; label: string; intent?: string; danger?: string; click?: () => void }) => {
          const w = o.img.w * unit * o.size, h = o.img.h * unit * o.size;
          const mine = popups.filter(p => p.id === o.id);
          const isHit = mine.some(p => p.amount < 0), isActive = o.id === activeId, isTarget = o.id === targetId;
          const toward = o.flip ? -1 : 1;
          const Tag = o.click ? 'button' : 'div';
          return (
            <Tag
              key={o.id}
              {...(o.click ? { type: 'button' as const, onClick: o.click, 'aria-label': o.label, 'aria-pressed': isTarget } : {})}
              className={`absolute transition-transform duration-200 ${o.click ? 'cursor-pointer' : ''}`}
              style={{ left: `${o.x}%`, bottom: ground + (o.up - 10) * scale, width: w, marginLeft: -w / 2, zIndex: 40 - o.up, transform: lunging === o.id ? `translateX(${toward * (isRanged(o.id) ? -6 : 40)}px)` : isHit ? `translateX(${-toward * 8}px)` : 'none' }}
            >
              {!o.down && (
                <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-1 flex flex-col items-center gap-0.5 pointer-events-none" style={{ width: Math.max(46, Math.min(w * 0.7, 130)) }}>
                  {o.intent && <span className={`text-sm leading-none px-1 py-0.5 bg-black/80 border ${o.danger === 'critical' ? 'border-red-400 animate-pulse' : o.danger === 'high' ? 'border-orange-400' : 'border-stone-500'}`}>{o.intent}</span>}
                  {o.effects.length > 0 && <span className="text-xs leading-none whitespace-nowrap">{o.effects.slice(0, 4).map(e => STATUS_ICON[e.type] || '•').join('')}{o.guard ? '🛡️' : ''}</span>}
                  <div className="w-full h-2 bg-black border border-black/80">
                    <div className={`h-full transition-all duration-300 ${o.flip ? 'bg-red-500' : o.hp / o.maxHp > 0.35 ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{ width: `${(o.hp / o.maxHp) * 100}%` }} />
                  </div>
                  {!!o.foe?.barrier && <div className="w-full h-1.5 -mt-0.5 bg-black border border-black/80"><div className="h-full bg-cyan-300" style={{ width: `${Math.min(100, (o.foe.barrier / o.maxHp) * 100 * 3)}%` }} /></div>}
                </div>
              )}
              {o.foe && (o.foe.elite || o.foe.charging) && !o.down && <div className={`absolute inset-x-0 bottom-0 h-3/4 pointer-events-none ${o.foe.charging ? 'foe-charging' : 'foe-elite'}`} />}
              {(isActive || isTarget) && !o.down && <div className={`absolute left-1/2 -translate-x-1/2 -bottom-1 h-2.5 rounded-[50%] border-2 ${isTarget ? 'border-red-400 bg-red-500/30' : 'border-amber-300 bg-amber-300/30'}`} style={{ width: w * 0.8 }} />}
              <div
                className="relative"
                style={{
                  width: w, height: h, transformOrigin: '50% 100%',
                  rotate: o.down ? (o.flip ? '80deg' : '-80deg') : '0deg',
                  opacity: o.down ? (o.flip ? 0 : 0.55) : o.foe?.stance === 'vanish' ? 0.35 : 1,
                  transition: 'opacity .7s, rotate .35s',
                  filter: isHit ? 'brightness(2.4) saturate(0.4)' : o.foe?.stance === 'counter' ? 'drop-shadow(0 0 5px #9adcff) drop-shadow(0 0 2px #fff)' : o.effects.some(e => e.type === 'frozen') ? 'saturate(0.5) brightness(1.2) hue-rotate(160deg)' : 'drop-shadow(0 3px 0 rgba(0,0,0,.5))'
                }}
              ><LiveSprite img={o.img} act={lunging === o.id} still={o.down || o.effects.some(e => e.type === 'frozen')} flip={o.flip} delay={-(o.x * 37) % 1100} /></div>
              {isHit && <div className="absolute inset-0 animate-slash pointer-events-none" style={{ '--slash': edge } as React.CSSProperties} />}
              {mine.map((p, i) => (
                <span key={p.key} className={`absolute left-1/2 top-1/4 text-xl sm:text-2xl font-black animate-popup pointer-events-none ${p.amount < 0 ? 'text-red-300' : 'text-emerald-300'}`} style={{ marginLeft: i * 12 - 14, textShadow: '0 2px 0 #000, 2px 0 0 #000, -2px 0 0 #000, 0 -2px 0 #000' }}>
                  {p.amount > 0 ? `+${p.amount}` : p.amount}
                </span>
              ))}
            </Tag>
          );
        };
        const holder = configs.find(h => h.id === activeId)?.config, edge = holder?.weaponGlow || lookOf(holder?.weaponId)?.glow || '#ffe9a8';
        const spotOf = (id: string): [number, number] => {
          const h = heroes.findIndex(x => x.id === id), e = enemies.findIndex(x => x.id === id), [x, up] = h >= 0 ? HERO_SPOTS[h] : spots[e] || [94, 18];
          return [x + (h >= 0 ? 5 : -2), ground + (up - 10) * scale + 30 * unit];
        };
        return (
          <>
            {shots.map(s => {
              const [x0, y0] = spotOf(s.from), [x1, y1] = spotOf(s.to);
              return <span key={s.key} data-shot={s.kind} aria-hidden="true" className={`shot shot-${s.kind}`} style={{ '--x0': `${x0}%`, '--x1': `${x1}%`, '--y0': `${y0}px`, '--y1': `${y1}px`, '--shot': s.color, scale: `${Math.max(1, unit * 0.7)}`, rotate: `${-Math.atan2(y1 - y0, ((x1 - x0) / 100) * width)}rad` } as React.CSSProperties} />;
            })}
            {heroes.map((h, i) => figure({
              id: h.id, x: HERO_SPOTS[i][0], up: HERO_SPOTS[i][1], img: heroSprite(h.config), size: 1, flip: false, down: h.down, hp: h.hp, maxHp: h.maxHp, effects: h.effects || [], guard: h.guard, label: h.name
            }))}
            {enemies.slice(0, 6).map((e, i) => figure({
              id: e.id, x: (spots[i] || [94, 18])[0], up: (spots[i] || [94, 18])[1] - (e.isBoss ? 7 : 0), img: monsterSprite(e), size: e.isBoss ? 0.92 : e.elite ? 1.14 : 1, flip: true, down: e.hp <= 0, hp: e.hp, maxHp: e.maxHp,
              effects: e.statusEffects, guard: e.guarding, foe: e, label: language === 'th' ? e.nameTh : e.nameEn, intent: e.currentIntent?.icon, danger: e.currentIntent?.dangerLevel,
              click: e.hp > 0 ? () => { soundManager.playClick(); onSelectTarget?.(e.id); } : undefined
            }))}
          </>
        );
      }}
    </PixelScene>
  );
};
