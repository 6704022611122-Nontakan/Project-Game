/** Boots, hats, cloaks, charms and rings as they look on the body. Weapons, shields and armour have tables of their own. */

export interface BootLook { c: string; trim: string; metal?: boolean; glow?: string; wing?: boolean }
export const BOOT_LOOKS: Record<string, BootLook> = {
  road_boots: { c: '#8a5a34', trim: '#c9a06a' }, silent_slippers: { c: '#4a4468', trim: '#8a7ac0' }, iron_greaves: { c: '#98a2b2', trim: '#c9a14a', metal: true },
  boots_of_haste: { c: '#b8442e', trim: '#ffd86a', wing: true }, starwalkers: { c: '#3a3a80', trim: '#e8d88a', glow: '#c8e8ff' }, windstep_boots: { c: '#7a4a6a', trim: '#e0b0d0', wing: true, glow: '#ffd0f0' },
  ember_treads: { c: '#5a2420', trim: '#ff9a3a', glow: '#ff7a2a' }
};

export type Hat = 'none' | 'knight_helm' | 'mage_hat' | 'witch_hat' | 'ranger_hood' | 'crown' | 'cap' | 'horned' | 'corin' | 'circlet' | 'feather' | 'winged' | 'jelly';
export interface HatLook { hat: Hat; color?: string; eyes?: string }
export const HAT_LOOKS: Record<string, HatLook> = {
  iron_cap: { hat: 'cap' }, hunters_hood: { hat: 'ranger_hood', color: '#4f7a3a' }, scholars_circlet: { hat: 'circlet', color: '#5ab0ff' }, horned_helm: { hat: 'horned' },
  nightfall_hood: { hat: 'ranger_hood', color: '#2c2440', eyes: '#c88aff' }, jelly_crown: { hat: 'jelly', color: '#f07ab0' }, crown_of_corin: { hat: 'corin' },
  feathered_cap: { hat: 'feather', color: '#8a3a4a' }, winged_helm: { hat: 'winged' }
};

/** Worn on the back, hung around the neck, or tied to the belt. */
export type CharmLook = { at: 'back' | 'neck' | 'belt'; a: string; b: string; shape?: 'lantern' | 'glass' | 'lock' | 'sack' | 'gem' | 'coin' | 'fang' | 'round'; glow?: string };
export const CHARM_LOOKS: Record<string, CharmLook> = {
  ember_cloak: { at: 'back', a: '#a8321e', b: '#ffb04a', glow: '#ff7a2a' }, bloodfang_cloak: { at: 'back', a: '#8a2430', b: '#e0c0a0' }, travelers_cloak: { at: 'back', a: '#6a6a4a', b: '#a89a6a' },
  starlight_cape: { at: 'back', a: '#2a2a6a', b: '#d8e8ff', glow: '#8ab8ff' },
  amulet_vitality: { at: 'neck', a: '#e0b84a', b: '#e0405a', shape: 'round', glow: '#ff5a6a' }, berserker_pendant: { at: 'neck', a: '#8a6a5a', b: '#f0e4c8', shape: 'fang' }, stoneheart: { at: 'neck', a: '#7f8a80', b: '#ffb04a', shape: 'round' },
  aether_crystal_shard: { at: 'neck', a: '#b8c4d4', b: '#7ae0ff', shape: 'gem', glow: '#6adcff' },
  adventurers_lantern: { at: 'belt', a: '#a87a3a', b: '#ffd05a', shape: 'lantern', glow: '#ffc84a' }, wisp_lantern: { at: 'belt', a: '#5a7a6a', b: '#7affc8', shape: 'lantern', glow: '#6af0c0' }, hourglass: { at: 'belt', a: '#c9a14a', b: '#f0e0a8', shape: 'glass' },
  six_locks: { at: 'belt', a: '#c9a14a', b: '#5a4a2a', shape: 'lock', glow: '#ffd86a' }, bottomless_sack: { at: 'belt', a: '#9a6a3a', b: '#5a3a1e', shape: 'sack' }, healers_satchel: { at: 'belt', a: '#c8b090', b: '#d84a4a', shape: 'sack' },
  survival_kit: { at: 'belt', a: '#6a7a4a', b: '#c9b06a', shape: 'sack' }, lucky_charm: { at: 'belt', a: '#4fa84a', b: '#a8f08a', shape: 'coin' }
};

export const RING_LOOKS: Record<string, [metal: string, gem: string]> = {
  ring_of_protection: ['#e0b84a', '#6a9aff'], ring_of_focus: ['#c8d4e4', '#6ae0ff'], ring_of_oath: ['#e8d8a0', '#ffffff'], blood_garnet: ['#8a7a7a', '#ff3a4a'], thorn_ring: ['#5a8a3a', '#a8f05a'], ring_of_tides: ['#8ab8d8', '#3ac8ff'],
  black_ring: ['#1c1824', '#a84aff'], goblin_tooth_ring: ['#8a7a4a', '#f4ecd0'], stolen_signet: ['#f0c84a', '#e04a4a'], ember_ring: ['#c97a3a', '#ff8a2a'], moon_ring: ['#d8e0f0', '#c8d8ff']
};

/** The colour an enchantment leaves on a blade. */
export const ENCHANT_GLOW: Record<string, string> = { fiery: '#ff8a2a', frozen: '#8ae6ff', sacred: '#ffe68a', venomous: '#8af04a', keen: '#e8f0ff', wise: '#b88aff' };
