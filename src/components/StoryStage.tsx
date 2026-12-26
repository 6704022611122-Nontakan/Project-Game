import React from 'react';
import { Companion, PlayerStats, RealmState, SceneBackgroundType } from '../types/game';
import { COMPANION_TEMPLATES } from '../data/companions';
import { castFor } from '../art/cast';
import { heroSprite } from './PixelCharacterRenderer';
import { monsterSprite } from './PixelMonsterRenderer';
import { PixelScene, Weather } from './PixelScene';
import { LiveSprite } from './LiveSprite';
import { SpriteImage } from '../art/sprites';
import { dressed } from '../art/dress';

interface StoryStageProps {
  background: SceneBackgroundType;
  weather?: Weather;
  speaker?: string;
  /** A second person beside the speaker. */
  guest?: string;
  player: PlayerStats;
  party: Companion[];
  title: string;
  subtitle: string;
  /** The realm's clock: outdoor scenes take its light and weather. */
  realm?: RealmState;
}

const INDOORS = new Set<SceneBackgroundType>(['tavern_warm', 'elder_hall', 'cottage', 'mine_tunnel', 'candle_house', 'egg_hall', 'hidden_study', 'winch_hall', 'ancient_altar', 'boss_arena', 'night_dungeon', 'camp_night', 'citadel_hall', 'toxic_cavern', 'lich_crypt', 'guild_hall', 'starwell', 'void_throne', 'dawn_valley']);
const LIGHT = ['rgba(255, 196, 140, 0.12)', '', 'rgba(255, 120, 60, 0.22)', 'rgba(24, 28, 90, 0.42)'];

/** The place, with the party on the left and whoever is talking on the right. */
export const StoryStage: React.FC<StoryStageProps> = ({ background, weather, speaker, guest: beside, player, party, title, subtitle, realm }) => {
  const isOutside = !INDOORS.has(background);
  const sky = weather && weather !== 'clear' ? weather : isOutside && realm ? realm.weather : weather;
  const light = isOutside && realm ? LIGHT[realm.part] : '';
  const guest = castFor(speaker);
  const isInParty = !!guest?.config && party.some(c => c.pixelConfig === guest.config || JSON.stringify(c.pixelConfig) === JSON.stringify(guest.config));
  const cast = [{ id: 'player', config: dressed(player), x: 31, back: 0 }, ...party.map((c, i) => ({ id: c.id, config: dressed(c), x: 24 - i * 5.6, back: 3 + (i % 2) * 4 }))];

  return (
    <PixelScene type={background} weather={sky} className="shrink-0 w-full h-[clamp(190px,36vh,340px)] border-4 border-[#2a180c] shadow-2xl animate-fade-in">
      {({ scale, ground }) => {
        const unit = Math.min(scale, 2.6) * 0.82;
        const figure = (id: string, s: SpriteImage, x: number, up: number, k: number, flip: boolean) => (
          <div key={id} className="absolute" style={{ left: `${x}%`, bottom: ground + up * scale, width: s.w * unit * k, height: s.h * unit * k, marginLeft: (-s.w * unit * k) / 2, filter: 'drop-shadow(0 3px 0 rgba(0,0,0,.45))' }}>
            <LiveSprite img={s} flip={flip} delay={-(x * 41) % 1100} />
          </div>
        );
        return (
          <>
            {[...cast].reverse().map(c => figure(c.id, heroSprite(c.config), c.x, c.back - 6, 1, false))}
            {guest && !isInParty && (guest.monster ? figure('guest', monsterSprite(guest.monster), 72, -6, 1, true) : figure('guest', heroSprite(guest.config), 71, -6, 1.06, true))}
            {beside && !party.some(c => c.id === beside) && COMPANION_TEMPLATES[beside] && figure('beside', heroSprite(COMPANION_TEMPLATES[beside].pixelConfig), 82, -2, 1, true)}
            {light && <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: light }} />}
            <div className="absolute top-0 inset-x-0 px-3 py-2 bg-gradient-to-b from-black/75 to-transparent flex items-baseline gap-2 flex-wrap">
              <span className="text-xs text-amber-300">{subtitle}</span>
              <span className="text-sm sm:text-base font-bold text-amber-50">{title}</span>
            </div>
          </>
        );
      }}
    </PixelScene>
  );
};
