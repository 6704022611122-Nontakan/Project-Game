/**
 * More gear, thrown and read items, crafting materials, and enchanted loot.
 * Item powers use the same numbers the battle engine reads (engine/powers.ts).
 */

import { Item, ItemRarity, ItemType, Power } from '../types/game';

import { item, Text } from './makeItem';

const list: Item[] = [
  // ------------------------------------------------ Heads
  item('iron_cap', 'helmet', 'common', '⛑️', 28, ['Iron Cap', 'หมวกเหล็กทหารราบ'], ['Plain, dented, honest.', 'เรียบง่าย บุบบี้ แต่ไว้ใจได้'], { defBonus: 1, power: { maxHp: 3 } }),
  item('hunters_hood', 'helmet', 'uncommon', '🧢', 70, ["Hunter's Hood", 'ฮู้ดนายพราน'], ['Cut so the wind never whistles in it.', 'ตัดเย็บให้ลมไม่มีวันหวีดผ่าน'], { power: { hit: 1, initiative: 2 } }),
  item('scholars_circlet', 'helmet', 'rare', '👑', 160, ["Scholar's Circlet", 'รัดเกล้าปราชญ์'], ['It hums when you are about to say something wrong.', 'มันส่งเสียงฮัมเมื่อคุณกำลังจะพูดผิด'], { power: { maxMp: 6, skillPct: 8, checks: { int: 1 } } }),
  item('horned_helm', 'helmet', 'rare', '🐏', 170, ['Horned War Helm', 'หมวกศึกเขาแกะ'], ['Not subtle.', 'ไม่แนบเนียนเลยสักนิด'], { defBonus: 1, power: { maxHp: 8, breaker: 3, weaponPct: 6 } }),
  item('crown_of_corin', 'helmet', 'legendary', '♛', 600, ["Corin's Helm", 'หมวกเหล็กของโคริน'], ['The inside is scratched with a name.', 'ด้านในมีชื่อขีดไว้'], { defBonus: 2, acBonus: 1, power: { maxHp: 12, lastStand: true, resist: ['cursed', 'feared'] } }, ['He volunteered.', 'เขาอาสาเอง']),

  // ------------------------------------------------ Feet
  item('road_boots', 'boots', 'common', '🥾', 25, ['Road Boots', 'รองเท้าเดินทาง'], ['Resoled eleven times.', 'เปลี่ยนพื้นมาแล้วสิบเอ็ดครั้ง'], { power: { initiative: 1, maxHp: 2 } }),
  item('silent_slippers', 'boots', 'uncommon', '🥿', 85, ['Silent Slippers', 'รองเท้าไร้เสียง'], ['You keep checking that you are wearing them.', 'คุณต้องคอยดูว่าใส่อยู่หรือเปล่า'], { power: { firstStrike: true, checks: { dex: 1 } } }),
  item('iron_greaves', 'boots', 'uncommon', '🦿', 90, ['Iron Greaves', 'เกราะแข้งเหล็ก'], ['Slow and certain.', 'ช้าแต่มั่นคง'], { defBonus: 1, acBonus: 1, power: { initiative: -1, toughness: 1 } }),
  item('starwalkers', 'boots', 'epic', '🌠', 340, ['Starwalkers', 'รองเท้าย่ำดาว'], ['Your footprints glow for a moment, then change their mind.', 'รอยเท้าของคุณเรืองแสงชั่วครู่ แล้วก็เปลี่ยนใจ'], { acBonus: 1, power: { initiative: 4, mpRegen: 1 } }),

  // ------------------------------------------------ Rings
  item('ring_of_focus', 'ring', 'uncommon', '💍', 75, ['Ring of Focus', 'แหวนสมาธิ'], ['Turn it once before you speak the spell.', 'หมุนหนึ่งรอบก่อนเอ่ยคาถา'], { power: { maxMp: 4, skillPct: 4 } }),
  item('ring_of_oath', 'ring', 'uncommon', '⭕', 60, ['Oath Ring', 'แหวนคำสาบาน'], ['Two names are engraved inside. One is yours.', 'ด้านในสลักสองชื่อ หนึ่งในนั้นคือชื่อคุณ'], { power: { saves: 1, bossPct: 8 } }),
  item('blood_garnet', 'ring', 'rare', '🔴', 190, ['Blood Garnet', 'แหวนโกเมนเลือด'], ['Warm after a fight, cold before one.', 'อุ่นหลังศึก เย็นก่อนศึก'], { power: { lifesteal: 8, maxHp: 4 } }),
  item('thorn_ring', 'ring', 'rare', '🌵', 150, ['Bramble Ring', 'แหวนหนามป่า'], ['Shake hands with care.', 'จับมือใครก็ระวังด้วย'], { power: { thorns: 5, resist: ['poison'] } }),
  item('ring_of_tides', 'ring', 'epic', '🌊', 380, ['Ring of Tides', 'แหวนกระแสน้ำ'], ['What goes out comes back.', 'สิ่งที่ไหลออกย่อมไหลกลับ'], { power: { mpRegen: 2, regen: 2 } }),
  item('black_ring', 'ring', 'legendary', '🖤', 500, ['The Ring That Will Not Wash Off', 'วงแหวนที่ล้างไม่ออก'], ['It was never put on. It is simply there.', 'ไม่มีใครสวมมัน มันแค่อยู่ตรงนั้น'], { power: { skillPct: 25, lifesteal: 6, maxHp: -12, saves: -1 } }),

  // ------------------------------------------------ Weapons and shields
  item('wolfbite_axe', 'weapon', 'uncommon', '🪓', 90, ['Wolfbite Axe', 'ขวานเขี้ยวหมาป่า'], ['The edge is a row of teeth.', 'คมขวานคือแถวเขี้ยว'], { atkBonus: 4, power: { inflict: [{ type: 'bleeding', chance: 0.35, turns: 3 }] } }),
  item('frost_spear', 'weapon', 'rare', '🔱', 170, ['Frostpeak Spear', 'หอกยอดเหมันต์'], ['Snow never melts on it.', 'หิมะบนมันไม่เคยละลาย'], { atkBonus: 5, twoHanded: true, element: 'physical', power: { burst: [{ element: 'ice', die: 6 }], inflict: [{ type: 'slowed', chance: 0.3, turns: 2 }] } }),
  item('storm_bow', 'weapon', 'rare', '🏹', 185, ['Stormstring Bow', 'ธนูสายอัสนี'], ['Smells of rain.', 'มีกลิ่นฝน'], { atkBonus: 5, twoHanded: true, power: { hit: 1, burst: [{ element: 'lightning', die: 6 }] } }),
  item('mothers_ladle', 'weapon', 'epic', '🥄', 300, ["Grandmother's Ladle", 'ทัพพีของคุณยาย'], ['Nobody has ever argued with it twice.', 'ไม่เคยมีใครเถียงกับมันได้สองครั้ง'], { atkBonus: 4, power: { inflict: [{ type: 'stunned', chance: 0.2, turns: 1 }], regen: 2, breaker: 4 } }, ['Eldermoor, kitchen of the third house.', 'เอลเดอร์มัวร์ ครัวของบ้านหลังที่สาม']),
  item('wellkeepers_blade', 'weapon', 'legendary', '🗡️', 700, ["Wellkeeper's Greatsword", 'ดาบใหญ่ผู้เฝ้าบ่อ'], ['Four hundred years of standing still are in this swing.', 'การยืนนิ่งสี่ร้อยปีอยู่ในดาบครั้งนี้'], { atkBonus: 9, twoHanded: true, power: { execute: 30, breaker: 6, burst: [{ element: 'dark', die: 8 }] } }),
  item('starlit_staff', 'weapon', 'legendary', '🪄', 700, ['Starlit Staff', 'คทาแสงดาว'], ['It leans toward the well.', 'มันเอนเข้าหาบ่อน้ำเสมอ'], { atkBonus: 6, twoHanded: true, power: { skillPct: 25, maxMp: 12, mpSave: 1 } }),
  item('spiked_targe', 'shield', 'uncommon', '🛡️', 95, ['Spiked Targe', 'โล่หนาม'], ['The best defence is rude.', 'การป้องกันที่ดีที่สุดคือความไม่สุภาพ'], { defBonus: 2, power: { thorns: 4 } }),
  item('mirror_shield', 'shield', 'epic', '🪞', 360, ['Mirror Shield', 'โล่กระจกเงา'], ['Look at it, not at the basilisk.', 'จงมองมัน อย่ามองบาซิลิสก์'], { defBonus: 4, power: { saves: 2, resist: ['slowed', 'cursed'] } }),

  // ------------------------------------------------ Armour and charms
  item('drake_scale', 'armor', 'epic', '🐉', 420, ['Drakescale Coat', 'เสื้อเกล็ดเดรค'], ['Every scale was given, not taken.', 'เกล็ดทุกชิ้นได้มาโดยถูกมอบให้ ไม่ใช่แย่งมา'], { defBonus: 6, power: { maxHp: 10, resist: ['frozen', 'slowed'] } }),
  item('ember_cloak', 'accessory', 'rare', '🧣', 180, ['Ember Cloak', 'ผ้าคลุมถ่านแดง'], ['Smoulders politely.', 'คุกรุ่นอย่างมีมารยาท'], { power: { burst: [{ element: 'fire', die: 4 }], resist: ['burning', 'frozen'] } }),
  item('hourglass', 'accessory', 'epic', '⏳', 330, ['Cracked Hourglass', 'นาฬิกาทรายร้าว'], ['One grain is always falling upward.', 'มีทรายหนึ่งเม็ดที่ร่วงขึ้นเสมอ'], { power: { initiative: 5, lucky: true } }),
  item('six_locks', 'accessory', 'legendary', '🔐', 550, ['The Sixth Lock', 'แม่กุญแจดอกที่หก'], ['It has never been opened, and it is getting warm.', 'มันไม่เคยถูกเปิด และมันเริ่มอุ่นขึ้น'], { power: { ac: 2, toughness: 2, saves: 2 } }),

  // ------------------------------------------------ Thrown and read in battle
  item('fire_flask', 'consumable', 'common', '🧨', 22, ['Fire Flask', 'ขวดเพลิง'], ['Shake, throw, look away.', 'เขย่า ขว้าง แล้วหันหน้าหนี'], { battleUse: { target: 'enemy', dice: 4, element: 'fire', inflicts: 'burning', turns: 3 } }),
  item('frost_flask', 'consumable', 'uncommon', '🧊', 30, ['Frost Flask', 'ขวดน้ำแข็ง'], ['Do not lick.', 'ห้ามเลีย'], { battleUse: { target: 'enemy', dice: 3, element: 'ice', inflicts: 'slowed', turns: 3 } }),
  item('acid_flask', 'consumable', 'uncommon', '⚗️', 32, ['Acid Flask', 'ขวดกรด'], ['Eats armour first.', 'มันกินเกราะก่อน'], { battleUse: { target: 'enemy', dice: 3, element: 'poison', inflicts: 'corrosion', turns: 3 } }),
  item('holy_water', 'consumable', 'uncommon', '🏺', 34, ['Holy Water', 'น้ำมนต์'], ['Blessed on a Tuesday, which counts double.', 'ปลุกเสกวันอังคาร ซึ่งนับสองเท่า'], { battleUse: { target: 'enemy', dice: 5, element: 'holy' } }),
  item('scroll_fireball', 'consumable', 'rare', '📜', 75, ['Scroll of Fireball', 'ม้วนคาถาลูกไฟ'], ['Please read the back before the front.', 'กรุณาอ่านด้านหลังก่อนด้านหน้า'], { battleUse: { target: 'enemies', dice: 6, element: 'fire', inflicts: 'burning', turns: 2 } }),
  item('scroll_storm', 'consumable', 'rare', '📜', 85, ['Scroll of Storms', 'ม้วนคาถาพายุ'], ['The ink moves.', 'หมึกขยับได้'], { battleUse: { target: 'enemies', dice: 5, element: 'lightning', inflicts: 'shocked', turns: 2 } }),
  item('scroll_shelter', 'consumable', 'uncommon', '📜', 50, ['Scroll of Shelter', 'ม้วนคาถากำบัง'], ['Written by somebody hiding under a table.', 'เขียนโดยคนที่ซ่อนอยู่ใต้โต๊ะ'], { battleUse: { target: 'party', dice: 0, guard: 4, heal: 8 } }),

  // ------------------------------------------------ Materials
  item('wolf_fang', 'material', 'common', '🦷', 8, ['Wolf Fang', 'เขี้ยวหมาป่า'], ['For blades that bite.', 'ใช้ทำคมที่กัดได้']),
  item('iron_scrap', 'material', 'common', '🔩', 7, ['Iron Scrap', 'เศษเหล็ก'], ['Somebody\'s armour, once.', 'ครั้งหนึ่งเคยเป็นเกราะของใครสักคน']),
  item('moonherb', 'material', 'common', '🌿', 6, ['Moonherb', 'สมุนไพรจันทรา'], ['Pick it at night or not at all.', 'ต้องเก็บตอนกลางคืนเท่านั้น']),
  item('crystal_dust', 'material', 'uncommon', '✨', 18, ['Crystal Dust', 'ผงคริสตัล'], ['Hums if you hum first.', 'มันจะฮัมถ้าคุณฮัมก่อน']),
  item('venom_sac', 'material', 'uncommon', '🟢', 15, ['Venom Sac', 'ถุงพิษ'], ['Handle like an egg that hates you.', 'ถือเหมือนไข่ที่เกลียดคุณ']),
  item('drake_ice', 'material', 'rare', '❄️', 45, ['Everfrost Shard', 'เศษน้ำแข็งนิรันดร์'], ['Has never been water.', 'มันไม่เคยเป็นน้ำมาก่อน']),
  item('star_metal', 'material', 'epic', '🌟', 120, ['Star Metal', 'โลหะดาว'], ['Lighter than it should be, and a little homesick.', 'เบากว่าที่ควร และคิดถึงบ้านเล็กน้อย'])
];

export const EXTRA_ITEMS: Record<string, Item> = Object.fromEntries(list.map(i => [i.id, i]));

/** Powers for gear that used to promise something in its text and do nothing. */
export const GEAR_UPGRADES: Record<string, Partial<Item>> = {
  survival_kit: { power: { maxHp: 4, secondWind: true, checks: { wis: 1 } } },
  steel_claymore: { twoHanded: true, power: { breaker: 3 } },
  silver_rapier: { power: { crit: 1 } },
  war_hammer: { twoHanded: true, power: { breaker: 6 } },
  recurve_bow: { twoHanded: true, power: { hit: 1, initiative: 1 } },
  apprentice_staff: { twoHanded: true, power: { maxMp: 3, skillPct: 4 } },
  arcane_wand: { power: { maxMp: 5, skillPct: 8 } },
  rogue_daggers: { power: { initiative: 1 } },
  daggers_eclipse: { power: { crit: 1, inflict: [{ type: 'poison', chance: 0.35, turns: 3 }] } },
  holy_flail: { power: { burst: [{ element: 'holy', die: 6 }], healPct: 10 } },
  aether_blade: { power: { burst: [{ element: 'lightning', die: 6 }], maxMp: 3 } },
  sunforged_halberd: { twoHanded: true, power: { burst: [{ element: 'fire', die: 8 }], inflict: [{ type: 'burning', chance: 0.4, turns: 3 }], bossPct: 10 } },
  dwarven_plate: { power: { toughness: 1, initiative: -1 } },
  archmage_robes: { power: { maxMp: 8, skillPct: 10, saves: 1 } },
  aegis_cuirass: { power: { maxHp: 12, resist: ['cursed', 'burning'] } },
  iron_buckler: { type: 'shield' }, kite_shield: { type: 'shield' }, tower_bulwark: { type: 'shield', power: { guard: 2, initiative: -1 } },
  ring_of_protection: { type: 'ring', power: { saves: 1 } },
  amulet_vitality: { power: { maxHp: 10, regen: 1 } },
  boots_of_haste: { type: 'boots', power: { initiative: 4 } },
  berserker_pendant: { power: { execute: 15, checks: { wis: -1 } } },
  lucky_charm: { power: { lucky: true, goldPct: 5 } },
  aether_crystal_shard: { power: { mpRegen: 1, skillPct: 10 } }
};

// ---------------------------------------------------------------- enchanted loot

interface Affix { id: string; name: Text; power: Power; for?: ItemType[] }

const PREFIXES: Affix[] = [
  { id: 'fiery', name: ['Fiery', 'เพลิง'], power: { burst: [{ element: 'fire', die: 4 }] }, for: ['weapon'] },
  { id: 'frozen', name: ['Frozen', 'เหมันต์'], power: { burst: [{ element: 'ice', die: 4 }] }, for: ['weapon'] },
  { id: 'sacred', name: ['Sacred', 'ศักดิ์สิทธิ์'], power: { burst: [{ element: 'holy', die: 4 }] }, for: ['weapon'] },
  { id: 'venomous', name: ['Venomous', 'อาบพิษ'], power: { inflict: [{ type: 'poison', chance: 0.25, turns: 3 }] }, for: ['weapon'] },
  { id: 'keen', name: ['Keen', 'คมกริบ'], power: { crit: 1 }, for: ['weapon', 'ring'] },
  { id: 'cruel', name: ['Cruel', 'โหดเหี้ยม'], power: { weaponPct: 10 }, for: ['weapon', 'helmet', 'accessory'] },
  { id: 'sturdy', name: ['Sturdy', 'แข็งแกร่ง'], power: { toughness: 1 }, for: ['armor', 'shield', 'helmet', 'boots'] },
  { id: 'warded', name: ['Warded', 'ลงอาคม'], power: { saves: 1 }, for: ['armor', 'shield', 'ring', 'accessory'] },
  { id: 'swift', name: ['Swift', 'ว่องไว'], power: { initiative: 3 }, for: ['boots', 'weapon', 'accessory'] },
  { id: 'wise', name: ['Wise', 'ปราดเปรื่อง'], power: { skillPct: 8, maxMp: 2 }, for: ['weapon', 'helmet', 'ring', 'accessory'] }
];
const SUFFIXES: Affix[] = [
  { id: 'bear', name: ['of the Bear', 'แห่งหมี'], power: { maxHp: 8 } },
  { id: 'owl', name: ['of the Owl', 'แห่งนกฮูก'], power: { maxMp: 5 } },
  { id: 'leech', name: ['of the Leech', 'แห่งปลิง'], power: { lifesteal: 5 } },
  { id: 'troll', name: ['of the Troll', 'แห่งโทรลล์'], power: { regen: 1 } },
  { id: 'magpie', name: ['of the Magpie', 'แห่งนกสาลิกา'], power: { goldPct: 15 } },
  { id: 'giant', name: ['of the Giant', 'แห่งยักษ์'], power: { bossPct: 12 } },
  { id: 'cat', name: ['of the Cat', 'แห่งแมว'], power: { checks: { dex: 1 }, initiative: 1 } },
  { id: 'fox', name: ['of the Fox', 'แห่งจิ้งจอก'], power: { checks: { cha: 1, int: 1 } } },
  { id: 'hedgehog', name: ['of the Hedgehog', 'แห่งเม่น'], power: { thorns: 3 } },
  { id: 'star', name: ['of the Star', 'แห่งดวงดาว'], power: { mpRegen: 1 } }
];

const ENCHANTABLE: ItemType[] = ['weapon', 'shield', 'armor', 'helmet', 'boots', 'ring', 'accessory'];
const STEP: Record<ItemRarity, ItemRarity> = { common: 'uncommon', uncommon: 'rare', rare: 'epic', epic: 'legendary', legendary: 'legendary', mythic: 'mythic' };

const merge = (a: Power = {}, b: Power = {}): Power => {
  const out: Record<string, unknown> = { ...a };
  Object.entries(b).forEach(([k, v]) => {
    const old = out[k];
    out[k] = typeof v === 'number' ? ((old as number) || 0) + v : Array.isArray(v) ? [...((old as unknown[]) || []), ...v]
      : typeof v === 'object' ? Object.fromEntries([...Object.entries((old as object) || {}), ...Object.entries(v as object)].reduce((m, [x, y]) => m.set(x, (m.get(x) || 0) + y), new Map<string, number>())) : v;
  });
  return out as Power;
};

/** "iron_sword+fiery+bear": the id alone is enough to rebuild the item from a save. */
export function enchanted(baseItem: Item, prefixId: string, suffixId: string): Item {
  const pre = PREFIXES.find(a => a.id === prefixId), suf = SUFFIXES.find(a => a.id === suffixId);
  if (!pre && !suf) return baseItem;
  const plainTh = baseItem.nameFallbackTh.replace(/\s*\([^)]*\)/, '');
  return {
    ...baseItem,
    id: `${baseItem.id}+${pre?.id || ''}+${suf?.id || ''}`,
    nameFallbackEn: [pre?.name[0], baseItem.nameFallbackEn, suf?.name[0]].filter(Boolean).join(' '),
    nameFallbackTh: `${plainTh}${pre ? pre.name[1] : ''}${suf ? ` ${suf.name[1]}` : ''}`,
    rarity: pre && suf ? STEP[STEP[baseItem.rarity]] : STEP[baseItem.rarity],
    price: Math.round(baseItem.price * (pre && suf ? 2.4 : 1.6)) + 20,
    power: merge(merge(baseItem.power, pre?.power), suf?.power)
  };
}

export const splitId = (id: string): [base: string, prefix: string, suffix: string] => {
  const [b, p = '', s = ''] = id.split('+');
  return [b, p, s];
};

/** A random enchanted version of a piece of gear. Stronger enemies leave better ones. */
export function enchantRandomly(baseItem: Item, luck: number, random: () => number = Math.random): Item {
  if (!ENCHANTABLE.includes(baseItem.type)) return baseItem;
  const pick = (from: Affix[]) => { const fit = from.filter(a => !a.for || a.for.includes(baseItem.type)); return fit[Math.floor(random() * fit.length)]?.id || ''; };
  const both = random() < Math.min(0.5, 0.1 + luck * 0.04), first = random() < 0.5;
  return enchanted(baseItem, both || first ? pick(PREFIXES) : '', both || !first ? pick(SUFFIXES) : '');
}

/** Gear an enemy of this strength may have been carrying. */
export const LOOT_BASES: [minLevel: number, ids: string[]][] = [
  [1, ['iron_sword', 'rogue_daggers', 'apprentice_staff', 'leather_armor', 'iron_buckler', 'iron_cap', 'road_boots', 'lucky_charm']],
  [3, ['steel_claymore', 'silver_rapier', 'recurve_bow', 'studded_leather', 'steel_mail', 'spiked_targe', 'hunters_hood', 'silent_slippers', 'ring_of_focus', 'wolfbite_axe']],
  [5, ['arcane_wand', 'aether_blade', 'frost_spear', 'storm_bow', 'dwarven_plate', 'kite_shield', 'horned_helm', 'scholars_circlet', 'iron_greaves', 'blood_garnet', 'thorn_ring', 'ember_cloak']],
  [8, ['holy_flail', 'daggers_eclipse', 'archmage_robes', 'tower_bulwark', 'mirror_shield', 'starwalkers', 'ring_of_tides', 'hourglass', 'drake_scale', 'mothers_ladle']]
];


// ---------------------------------------------------------------- crafting

export interface Recipe { id: string; makes: string; count?: number; needs: Record<string, number>; gold: number }

export const RECIPES: Recipe[] = [
  { id: 'r_potion', makes: 'health_potion', count: 2, needs: { moonherb: 2 }, gold: 0 },
  { id: 'r_mana', makes: 'mana_potion', count: 2, needs: { moonherb: 1, crystal_dust: 1 }, gold: 0 },
  { id: 'r_fire', makes: 'fire_flask', count: 2, needs: { iron_scrap: 1, moonherb: 1 }, gold: 5 },
  { id: 'r_acid', makes: 'acid_flask', count: 2, needs: { venom_sac: 1, iron_scrap: 1 }, gold: 5 },
  { id: 'r_frost', makes: 'frost_flask', count: 3, needs: { drake_ice: 1 }, gold: 5 },
  { id: 'r_scroll', makes: 'scroll_storm', needs: { crystal_dust: 2 }, gold: 20 },
  { id: 'r_axe', makes: 'wolfbite_axe', needs: { wolf_fang: 4, iron_scrap: 2 }, gold: 25 },
  { id: 'r_thorn', makes: 'thorn_ring', needs: { venom_sac: 2, iron_scrap: 1, crystal_dust: 1 }, gold: 40 },
  { id: 'r_spear', makes: 'frost_spear', needs: { drake_ice: 2, iron_scrap: 3 }, gold: 60 },
  { id: 'r_coat', makes: 'drake_scale', needs: { drake_ice: 4, wolf_fang: 4 }, gold: 150 },
  { id: 'r_smoke', makes: 'smoke_bomb', count: 2, needs: { bat_wing: 1, slime_core: 1 }, gold: 5 },
  { id: 'r_holy', makes: 'holy_water', count: 2, needs: { wisp_light: 1, moonherb: 1 }, gold: 10 },
  { id: 'r_salve', makes: 'purifying_salve', count: 2, needs: { slime_core: 1, moonherb: 2 }, gold: 0 },
  { id: 'r_heart', makes: 'elixir_of_vitality', needs: { troll_heart: 1, moonherb: 3 }, gold: 30 },
  { id: 'r_boots', makes: 'windstep_boots', needs: { harpy_plume: 5, bat_wing: 4 }, gold: 140 },
  { id: 'r_fangs', makes: 'basilisk_fang', needs: { basilisk_eye: 2, venom_sac: 4 }, gold: 160 },
  { id: 'r_lantern', makes: 'wisp_lantern', needs: { wisp_light: 4, iron_scrap: 2 }, gold: 60 },
  { id: 'r_flail', makes: 'cinder_flail', needs: { ember_heart: 3, iron_scrap: 5 }, gold: 180 },
  { id: 'r_staff', makes: 'starlit_staff', needs: { star_metal: 2, crystal_dust: 5 }, gold: 250 }
];
