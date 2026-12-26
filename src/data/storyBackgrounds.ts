/**
 * What a hero did before all this comes looking for them: one story per background, in two parts.
 * The first part opens after chapter 1 and the second after chapter 2, and the second remembers the first.
 */

import { BackgroundId, GameSaveData, StoryChoice, StoryNode } from '../types/game';
import { Past, Text, Way } from './pastKit';
import { PASTS_1 } from './storyPasts1';
import { PASTS_2 } from './storyPasts2';
import { PASTS_3 } from './storyPasts3';
import { all, beat, chapter1Done, chapter2Done, Check, flag, go, not, roll, scene, seen } from './storyKit';

export const PASTS: Record<BackgroundId, Past> = { ...PASTS_1, ...PASTS_2, ...PASTS_3 };

const IDS = Object.keys(PASTS) as BackgroundId[];
const mine = (id: BackgroundId): Check => s => s.player.backgroundId === id;
export const pastNode = (id: BackgroundId, part: 1 | 2) => `past_${id}_${part}`;
/** Once the sky breaks, other people's troubles have to wait. */
const quiet = not(seen('ch4_sky_breaks'));

export const PAST_SCENES: StoryNode[] = IDS.flatMap(id => {
  const p = PASTS[id], end = (w: Way, n: number) => go(`c_past_${id}_end${n + 1}`, w[0], 'village_hub', beat(w[1], w[2]));
  return [
    scene(pastNode(id, 1), 1, p.title, 'dm', p.looks[0], p.open, [
      go(`c_past_${id}_stand`, p.stand[0], 'village_hub', beat(p.stand[1], { ...p.stand[2], flags: { [p.mark]: true } })),
      roll(`c_past_${id}_risk`, p.risk.label, p.risk.ability, p.risk.dc, 'village_hub', 'village_hub', { success: beat(...p.risk.won), failure: beat(...p.risk.lost) })
    ]),
    scene(pastNode(id, 2), 2, p.title, 'dm', p.looks[1], p.other, p.ends.map(end), { retold: [{ when: flag(p.mark), en: p.kept[0], th: p.kept[1] }] })
  ];
});

export const pastOpens = (id: BackgroundId, part: 1 | 2): Check => (part === 1
  ? all(mine(id), chapter1Done, quiet, not(seen(pastNode(id, 1))))
  : all(mine(id), chapter2Done, quiet, seen(pastNode(id, 1)), not(seen(pastNode(id, 2)))));

export const PAST_CHOICES: Record<string, StoryChoice[]> = {
  village_hub: IDS.flatMap(id => ([1, 2] as const).map(part =>
    go(`c_past_${id}_${part}`, part === 1 ? PASTS[id].call : PASTS[id].again, pastNode(id, part), undefined, { group: 'side', requiredCondition: pastOpens(id, part) })))
};

/** What is still waiting from the old life, for the journal. */
export function pastLoose(s: GameSaveData): Text | undefined {
  const id = s.player.backgroundId, p = id && PASTS[id];
  return p ? (pastOpens(id, 1)(s) ? p.call : pastOpens(id, 2)(s) ? p.again : undefined) : undefined;
}

/** How it turned out, for the epilogue. */
export function pastFate(s: GameSaveData): { title: Text; text: Text } | undefined {
  const id = s.player.backgroundId;
  return id && PASTS[id] && seen(pastNode(id, 2))(s) ? { title: PASTS[id].title, text: PASTS[id].fate } : undefined;
}
