/** The people of Aetheria who speak in story scenes: how they look on stage and up close. */

import { PixelCharacterConfig } from '../types/game';
import { COMPANION_TEMPLATES } from '../data/companions';
import { Face, faceOf } from './portraits';

export interface CastMember { config?: PixelCharacterConfig; face?: Face; monster?: { id: string; behaviorType: string; isBoss?: boolean } }

const person = (config: PixelCharacterConfig, face: Partial<Face> = {}): CastMember => ({ config, face: { ...faceOf(config), ...face } });

const CAST: [RegExp, CastMember][] = [
  [/Oakhaven|โอ๊คฮาเวน/, person(
    { presetId: 'sage', hairStyle: 'beard_long', hairColor: '#e8edf2', skinTone: '#e8b98c', headwear: 'none', outfit: 'tunic_green', heldItem: 'staff_aether', eyes: '#4a7a9a' },
    { old: true, back: '#3a4a34' })],
  [/Marta|มาร์ธา/, person(
    { presetId: 'witch', hairStyle: 'ponytail', hairColor: '#eceef2', skinTone: '#eec39a', headwear: 'none', outfit: 'tunic_green', heldItem: 'torch', soft: true, eyes: '#5a6a8a' },
    { old: true, back: '#4a3a48' })],
  [/Barnaby|บาร์นาบี/, person(
    { presetId: 'dwarf', hairStyle: 'beard_braided', hairColor: '#c2512a', skinTone: '#ffd9b0', headwear: 'none', outfit: 'tunic_green', heldItem: 'torch', eyes: '#6a4a2a' },
    { back: '#3a5a4a' })],
  [/Valdis|วัลดิส/, person(
    { presetId: 'knight', hairStyle: 'short', hairColor: '#6a6f7a', skinTone: '#c98f66', headwear: 'none', outfit: 'plate_armor', heldItem: 'sword_shield', eyes: '#5a6a3a' },
    { scar: true, back: '#2b3f66' })],
  [/Baron|บารอน/, person(
    { presetId: 'rogue', hairStyle: 'short', hairColor: '#16131c', skinTone: '#d8b8a0', headwear: 'none', outfit: 'mage_robe', heldItem: 'dagger', eyes: '#b03a4a' },
    { outfit: 'velvet', back: '#3a1428' })],
  [/Syndicate|สมาคมเงามืด/, person(
    { presetId: 'rogue', hairStyle: 'short', hairColor: '#241a1a', skinTone: '#b98a6a', headwear: 'none', outfit: 'leather_doublet', heldItem: 'dagger', eyes: '#c8a03a' },
    { hat: 'hood', back: '#2a2030' })],
  [/Malakor|มาลาคอร์/, { monster: { id: 'malakor_void_seeker', behaviorType: 'boss', isBoss: true }, face: { skin: '#a99ab8', hair: 'short', hairColor: '#1a1026', hat: 'hood', outfit: 'velvet', eyes: '#c86af0', glow: true, scar: true, back: '#2a1040' } }],
  [/Mal'Zul|มัลซูล/, { monster: { id: 'ancient_lich', behaviorType: 'lich' } }],
  [/Hollow Warden|ผู้พิทักษ์กลวงเปล่า/, { monster: { id: 'hollow_warden', behaviorType: 'boss', isBoss: true } }],
  [/Starving Star|ดวงดาว/, { monster: { id: 'starving_star', behaviorType: 'boss', isBoss: true } }],
  [/Hal\b|ฮัล/, person({ presetId: 'torchbearer', hairStyle: 'short', hairColor: '#8a5a2a', skinTone: '#f0c090', headwear: 'none', outfit: 'tunic_green', heldItem: 'torch' }, { hat: 'cap' })],
  [/Morwenna|มอร์เวนนา/, person({ presetId: 'witch', hairStyle: 'ponytail', hairColor: '#9a4a2a', skinTone: '#f0c8a0', headwear: 'none', outfit: 'tunic_green', heldItem: 'staff_aether', soft: true, eyes: '#3a8a5a' })]
];

const COMPANION_KEYS: Record<string, RegExp> = {
  aria: /Aria|อาเรีย/, kael: /Kael|เคลเลน|เคล/, mira: /Mira|มิร่า/, tomas: /Tomas|โทมัส/, boran: /Boran|โบราน/,
  lyra: /Lyra|ไลรา/, eldor: /Eldor|เอลดอร์/, grok: /Grok|กร็อก/, roland: /Roland|โรแลนด์/
};

export function castFor(speaker?: string): CastMember | null {
  if (!speaker) return null;
  for (const [id, key] of Object.entries(COMPANION_KEYS)) {
    const config = COMPANION_TEMPLATES[id]?.pixelConfig;
    if (config && key.test(speaker)) return { config, face: faceOf(config) };
  }
  return CAST.find(([key]) => key.test(speaker))?.[1] || null;
}
