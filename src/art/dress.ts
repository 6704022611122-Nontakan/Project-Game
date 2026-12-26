/** Shows on the figure what the character is really wearing, from boots to rings. */

import { Item, PixelCharacterConfig } from '../types/game';
import { CLASSES } from '../data/classes';
import { COMPANION_TEMPLATES } from '../data/companions';
import { ENCHANT_GLOW } from './worn';

type Worn = {
  id?: string; classId?: string; pixelConfig?: PixelCharacterConfig; equippedWeapon?: Item; equippedArmor?: Item; equippedAccessory?: Item;
  equipment?: { mainHand?: Item; offHand?: Item; head?: Item; chest?: Item; feet?: Item; accessory?: Item; ring1?: Item; ring2?: Item };
};

const base = (i?: Item) => i?.id.split('+')[0];

export function dressed(hero: Worn): PixelCharacterConfig | undefined {
  const c = hero.pixelConfig, e = hero.equipment || {};
  if (!c) return c;
  const weapon = hero.equippedWeapon || e.mainHand, armor = hero.equippedArmor || e.chest, friend = hero.id ? COMPANION_TEMPLATES[hero.id] : undefined;
  // The first set of clothes is the one chosen in the character creator; anything else shows as itself
  const own = friend ? base(friend.equipment?.chest) : CLASSES[hero.classId as keyof typeof CLASSES]?.startingArmorId;
  const armorId = !armor ? (friend ? undefined : 'none') : base(armor) === own ? undefined : base(armor);
  return {
    ...c, weaponId: base(weapon) || 'none', shieldId: base(e.offHand) || (friend ? undefined : 'none'), armorId, helmetId: base(e.head), bootsId: base(e.feet), charmId: base(hero.equippedAccessory || e.accessory), ringIds: [e.ring1, e.ring2].flatMap(r => base(r) || []),
    weaponGlow: ENCHANT_GLOW[weapon?.id.split('+')[1] || ''], weaponPlus: (weapon?.forgeLevel || 0) + Math.max(0, Number(/^heir_\w+_(\d)$/.exec(weapon?.id || '')?.[1] || 1) - 1)
  };
}
