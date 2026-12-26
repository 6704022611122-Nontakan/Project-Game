/** The shape of a background's own story, and the places it can happen in. The stories are in storyPasts1-3.ts. */

import { Consequence, SceneBackgroundType, StoryNode } from '../types/game';

export type Text = [en: string, th: string];
export type Look = [SceneBackgroundType, StoryNode['weather'], StoryNode['bgmMood']];
export type Way = [label: Text, result: Text, effects: Consequence];

export interface Past {
  title: Text; looks: [Look, Look];
  /** What the square offers, first and second time. */
  call: Text; again: Text;
  open: Text;
  /** The first choice is remembered under this flag. */
  mark: string; stand: Way;
  /** The other way takes a roll. */
  risk: { label: Text; ability: 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha'; dc: number; won: [Text, Consequence]; lost: [Text, Consequence] };
  /** How the second part opens, after each of the two. */
  kept: Text; other: Text; ends: [Way, Way];
  /** Told at the very end. */
  fate: Text;
}

export const VILLAGE: Look = ['eldermoor_village', 'clear', 'peaceful'], INN: Look = ['tavern_warm', 'clear', 'peaceful'], ALLEY: Look = ['back_alley', 'mist', 'tension'], WOOD: Look = ['forest_mist', 'mist', 'mystery'];
export const STUDY: Look = ['hidden_study', 'clear', 'mystery'], SNOW: Look = ['snow_pass', 'clear', 'mystery'], MINE: Look = ['mine_tunnel', 'clear', 'tension'], FIELD: Look = ['bean_field', 'clear', 'peaceful'];
export const BRIDGE: Look = ['toll_bridge', 'mist', 'tension'], ROAD: Look = ['burned_road', 'clear', 'tension'], CANDLES: Look = ['candle_house', 'clear', 'mystery'], RAIN: Look = ['ruins_rain', 'rain', 'mystery'];
