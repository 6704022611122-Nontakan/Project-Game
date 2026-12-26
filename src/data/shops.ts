/** Who sells what. Staples are always there; the rest changes every morning. */

import { ItemType, SceneBackgroundType } from '../types/game';
import { Text } from './makeItem';
import { Face } from '../art/portraits';

export type ShopId = 'smith' | 'cauldron' | 'lodge' | 'peddler';
export interface Shop {
  name: Text; keeper: Text; hello: Text[]; icon: string; faction: string; dc: number; likes: ItemType[]; face: Face; tone: string;
  always: string[]; slots: number; enchanted: number; rotating: { level: number; ids: string[]; rep?: [string, number] }[]; barter?: { id: string; level: number; parts: Record<string, number> }[];
}

export const SHOPS: Record<ShopId, Shop> = {
  smith: {
    name: ['Eldermoor Forge', 'โรงตีเหล็กเอลเดอร์มัวร์'], keeper: ['Aldric', 'อัลดริก'], icon: '⚒️', faction: 'village', dc: 14, likes: ['weapon', 'armor', 'shield', 'helmet', 'boots'], tone: '#4a2412',
    face: { skin: '#c98a62', hair: 'bald', hairColor: '#5a4a40', outfit: 'leather_doublet', eyes: '#5a4a3a', old: true, scar: true, back: '#5a2a14' },
    hello: [['Mind the hot end.', 'ระวังปลายร้อน'], ['If it breaks, you hit something you should not have.', 'ถ้ามันหัก แปลว่าเจ้าฟันสิ่งที่ไม่ควรฟัน'], ['I do not do decorative.', 'ข้าไม่ทำของประดับ']],
    always: ['iron_sword', 'rogue_daggers', 'apprentice_staff', 'recurve_bow', 'iron_knuckles', 'oak_round', 'iron_cap', 'road_boots', 'leather_armor'], slots: 10, enchanted: 2,
    rotating: [
      { level: 1, ids: ['iron_buckler', 'woodcutters_axe', 'flanged_mace', 'fishers_trident', 'steel_claymore', 'silver_rapier', 'war_hammer', 'studded_leather', 'steel_mail', 'kite_shield', 'spiked_targe', 'iron_greaves', 'wolfbite_axe', 'padded_armor'] },
      { level: 3, ids: ['moonlit_katana', 'repeating_crossbow', 'storm_fists', 'border_glaive', 'knights_harness', 'arcane_wand', 'frost_spear', 'duelist_sabre', 'horned_helm', 'dwarven_plate', 'tower_bulwark'] },
      { level: 5, ids: ['ember_katana', 'headsman', 'tide_trident', 'winged_helm', 'sun_shield', 'aether_blade', 'storm_bow', 'holy_flail', 'aegis_cuirass', 'mirror_shield'] }, { level: 6, ids: ['sunforged_halberd'], rep: ['guild', 20] }
    ]
  },
  cauldron: {
    name: ['The Old Cauldron', 'หม้อต้มยาตราเก่าแก่'], keeper: ['Cornelius', 'คอร์เนเลียส'], icon: '⚗️', faction: 'village', dc: 12, likes: ['consumable'], tone: '#16382c',
    face: { skin: '#e8c098', hair: 'beard_long', hairColor: '#b8c8a8', outfit: 'mage_robe', eyes: '#4a8a5a', old: true, back: '#1c4a38' },
    hello: [['The blue one is fine. The other blue one is not.', 'ขวดสีฟ้าใช้ได้ ส่วนสีฟ้าอีกขวดใช้ไม่ได้'], ['I tested it myself. Mostly.', 'ข้าทดลองเองแล้ว เป็นส่วนใหญ่'], ['Do not mix them. Well. Do not mix them indoors.', 'อย่าเอามาผสมกัน เอ่อ อย่าผสมในบ้าน']],
    always: ['health_potion', 'mana_potion', 'antidote', 'trail_rations', 'healing_bandages', 'purifying_salve', 'phoenix_feather', 'fire_flask', 'torch'], slots: 6, enchanted: 0,
    rotating: [
      { level: 1, ids: ['greater_health_potion', 'greater_mana_potion', 'potion_strength', 'potion_iron_skin', 'frost_flask', 'acid_flask', 'holy_water', 'smoke_bomb', 'moonherb', 'crystal_dust', 'scroll_shelter'] },
      { level: 3, ids: ['scroll_fireball', 'scroll_storm', 'elixir_of_vitality', 'venom_sac', 'slime_core'] }
    ]
  },
  lodge: {
    name: ["Hunters' Lodge", 'โรงนักล่า'], keeper: ['Gretta', 'เกร็ตตา'], icon: '🏹', faction: 'guild', dc: 13, likes: ['material'], tone: '#2a3418',
    face: { skin: '#d8a078', hair: 'ponytail', hairColor: '#c8c0b0', outfit: 'barbarian_fur', eyes: '#6a7a3a', soft: true, old: true, scar: true, back: '#35441e' },
    hello: [['Bring me a piece of it, or it did not happen.', 'เอาชิ้นส่วนมาให้ดู ไม่งั้นถือว่าไม่ได้เกิดขึ้น'], ['Everything out there has a habit. Learn it before it learns yours.', 'ทุกตัวข้างนอกมีนิสัยของมัน จงรู้นิสัยมันก่อนที่มันจะรู้ของเจ้า'], ['One eye, three hundred and twelve trolls. I am winning.', 'เสียตาหนึ่งข้าง แลกโทรลล์สามร้อยสิบสองตัว ข้ายังนำอยู่']],
    always: ['healing_bandages', 'antidote', 'trail_rations', 'torch'], slots: 4, enchanted: 0,
    rotating: [{ level: 1, ids: ['hunters_hood', 'rangers_coat', 'drovers_whip', 'druid_crook', 'wolfbite_axe', 'smoke_bomb', 'survival_kit', 'adventurers_lantern'] }, { level: 3, ids: ['hunters_crossbow', 'berserker_pendant', 'thorn_ring'] }],
    barter: [
      { id: 'wolfhide', level: 1, parts: { wolf_fang: 6, moonherb: 2 } }, { id: 'goblin_tooth_ring', level: 1, parts: { goblin_charm: 6 } }, { id: 'captains_sabre', level: 3, parts: { ancient_bone: 8, iron_scrap: 4 } },
      { id: 'stoneheart', level: 3, parts: { iron_scrap: 8, crystal_dust: 3 } }, { id: 'windstep_boots', level: 4, parts: { harpy_plume: 5, bat_wing: 5 } }, { id: 'nightfall_hood', level: 4, parts: { dark_sigil: 7, bat_wing: 4 } },
      { id: 'mimic_shield', level: 4, parts: { mimic_tooth: 3, iron_scrap: 6 } }, { id: 'wraith_shroud', level: 5, parts: { drake_ice: 5, wisp_light: 4 } }, { id: 'twin_fangs', level: 3, parts: { wolf_fang: 10, venom_sac: 2 } }, { id: 'serpent_whip', level: 5, parts: { venom_sac: 6, basilisk_eye: 2 } }, { id: 'great_bearskin', level: 5, parts: { wolf_fang: 10, troll_heart: 2 } }, { id: 'golem_plate', level: 6, parts: { iron_scrap: 14, troll_heart: 2 } }
    ]
  },
  peddler: {
    name: ['Silas Three-Pockets', 'ไซลัสสามกระเป๋า'], keeper: ['Silas', 'ไซลัส'], icon: '🎪', faction: 'outlaws', dc: 15, likes: ['accessory', 'ring'], tone: '#3a1840',
    face: { skin: '#b98a6a', hair: 'short', hairColor: '#2a1c24', hat: 'hood', outfit: 'velvet', eyes: '#d8a83a', back: '#4a1f4a' },
    hello: [['One pocket is for selling, one is for buying, and we do not discuss the third.', 'กระเป๋าหนึ่งไว้ขาย กระเป๋าหนึ่งไว้ซื้อ ส่วนกระเป๋าที่สามเราไม่พูดถึง'], ['No refunds. No receipts. No witnesses.', 'ไม่คืนเงิน ไม่มีใบเสร็จ ไม่มีพยาน'], ['Different stock tomorrow. Different name, possibly.', 'พรุ่งนี้ของใหม่ อาจจะชื่อใหม่ด้วย']],
    always: ['mystery_box'], slots: 7, enchanted: 3,
    rotating: [
      { level: 1, ids: ['feathered_cap', 'travelers_cloak', 'field_grimoire', 'lucky_charm', 'ring_of_protection', 'amulet_vitality', 'berserker_pendant', 'ring_of_focus', 'ring_of_oath', 'silent_slippers', 'smoke_bomb', 'scroll_shelter', 'aether_crystal_shard'] },
      { level: 3, ids: ['shadow_suit', 'sun_vestments', 'ember_treads', 'ember_ring', 'moon_ring', 'healers_satchel', 'glass_rapier', 'boots_of_haste', 'blood_garnet', 'thorn_ring', 'ember_cloak', 'scholars_circlet', 'star_metal', 'stolen_signet'] },
      { level: 5, ids: ['starlight_cape', 'bonfire_wand', 'hourglass', 'archmage_robes', 'moon_scythe', 'starwalkers', 'ring_of_tides'] }, { level: 2, ids: ['daggers_eclipse', 'sacrificial_knife', 'boots_of_haste'], rep: ['outlaws', 15] }
    ]
  }
};

export interface HuntingGround { id: string; name: Text; about: Text; level: number; background: SceneBackgroundType; kinds: string[]; boss?: { id: string; level: number }; needs?: string }
export const HUNTING_GROUNDS: HuntingGround[] = [
  { id: 'edge', name: ['Forest Edge', 'ชายป่า'], about: ['Close enough to hear the inn.', 'ใกล้พอจะได้ยินเสียงโรงเตี๊ยม'], level: 1, background: 'forest_mist', kinds: ['shadow_wolf', 'goblin_skirmisher', 'goblin_hunter', 'cavern_slime', 'bandit_scout'] },
  { id: 'marsh', name: ['Lantern Marsh', 'บึงโคมหลง'], about: ['If a light offers to help, decline.', 'ถ้ามีแสงเสนอตัวช่วย ให้ปฏิเสธ'], level: 2, background: 'crystal_grove', kinds: ['lantern_wisp', 'moss_shambler', 'cave_bats', 'cavern_slime'], boss: { id: 'bloodfang_alpha', level: 3 } },
  { id: 'deep', name: ['Deep Caves', 'ถ้ำลึก'], about: ['Bring more torches than you think.', 'เอาคบเพลิงไปมากกว่าที่คิด'], level: 3, background: 'toxic_cavern', kinds: ['cave_bats', 'crystal_spider', 'cave_troll', 'poisonous_basilisk', 'dungeon_mimic', 'stone_golem'], boss: { id: 'gelatin_king', level: 5 } },
  { id: 'peak', name: ['Frostpeak Slopes', 'ลาดเขายอดเหมันต์'], about: ['The snow remembers everyone.', 'หิมะจำทุกคนได้'], level: 4, background: 'snow_pass', kinds: ['ice_wraith', 'frost_spider', 'screech_harpy'], boss: { id: 'frost_drake', level: 5 } },
  { id: 'ruin', name: ['Fallen Outpost', 'ป้อมร้าง'], about: ['The garrison never left.', 'กองทหารไม่เคยจากไปไหน'], level: 5, background: 'night_dungeon', kinds: ['skeleton_warrior', 'bone_archer', 'living_armor', 'faceless_knight', 'shadow_assassin', 'abyssal_necromancer', 'cultist_infiltrator'], boss: { id: 'magma_fiend', level: 6 } }
];
