/** How each personal weapon looks in each of its four forms: it grows brighter as it wakes. */

import { WeaponLook } from './weapons';

type Base = Omit<WeaponLook, 'glow'> & { glow: string; wake: string };
const B = (kind: WeaponLook['kind'], a: string, b: string, c: string, glow: string, wake: string, top?: WeaponLook['top']): Base => ({ kind, a, b, c, glow, wake, ...(top ? { top } : {}) });

export const HEIRLOOM_BASES: Record<string, Base> = {
  aria: B('sword', '#c4d0e0', '#2f4a8a', '#e8c45a', '#a8d8ff', '#e8f6ff'), kael: B('staff', '#b8863a', '#4a3a6a', '#5ab8f8', '#6adcff', '#a8f0ff', 'star'),
  mira: B('daggers', '#b8c0d0', '#4a1f3a', '#e05a7a', '#ff6a9a', '#ffc0d8'), tomas: B('bow', '#e8f0d8', '#5a7a3a', '#c9e07a', '#b8f07a', '#e8ffb0'),
  boran: B('hammer', '#c9a15a', '#5a3422', '#f0d890', '#ffd86a', '#fff0b0'), lyra: B('staff', '#5a3a6a', '#3a2a22', '#9af05a', '#a8ff6a', '#d8ffa0', 'thorn'),
  eldor: B('staff', '#8a6a3a', '#5a4a3a', '#ffd86a', '#ffe08a', '#fff6c8', 'lantern'), grok: B('greataxe', '#9aa4b0', '#7a4a28', '#e07a3a', '#ff8a3a', '#ffc86a'),
  roland: B('torch', '#5a6272', '#6a4a30', '#ffb03a', '#ffb84a', '#fff0b0'),
  fighter: B('sword', '#c8ccd8', '#7a2a2a', '#d9a441', '#ffb86a', '#ffe8b0'), wizard: B('staff', '#8a97c0', '#2f3a6a', '#7a8af8', '#8aa0ff', '#d0dcff', 'moon'),
  rogue: B('daggers', '#9aa8b8', '#1f2430', '#4ad0b0', '#5af0c8', '#c0ffe8'), ranger: B('bow', '#e8dcc0', '#7a4a2a', '#e09a4a', '#ffb86a', '#ffe8c0'),
  cleric: B('flail', '#e0d0a0', '#6a4a30', '#fff2b0', '#ffec9a', '#ffffff'), warlock: B('staff', '#4a3a5a', '#241a30', '#c84af0', '#d86aff', '#f0c0ff', 'skull'),
  barbarian: B('greataxe', '#a89a8a', '#4a2a1c', '#d83a2a', '#ff5a3a', '#ffb08a'), bard: B('lute', '#c9a15a', '#a8582a', '#f0d07a', '#ffd86a', '#fff4c0'),
  paladin: B('hammer', '#e6e2d0', '#4a5a8a', '#f0c84a', '#ffe88a', '#ffffff')
};

export const HEIRLOOM_LOOKS: Record<string, WeaponLook> = Object.fromEntries(Object.entries(HEIRLOOM_BASES).flatMap(([who, b]) => [1, 2, 3, 4].map(n => {
  const { wake, glow, ...look } = b;
  return [`heir_${who}_${n}`, { ...look, a: n === 4 ? wake : look.a, ...(n > 1 ? { glow: n === 4 ? wake : glow } : {}) }];
})));
