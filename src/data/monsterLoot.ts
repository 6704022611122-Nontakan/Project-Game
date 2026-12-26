/** What each creature leaves behind: a body part, and one thing nobody else drops. Also gear that works as a set. */

import { Item, Power } from '../types/game';
import { item, Text } from './makeItem';

export const LOOT_ITEMS: Item[] = [
  // ------------------------------------------------ Parts
  item('goblin_charm', 'material', 'common', '🧿', 9, ['Goblin Charm', 'เครื่องรางก็อบลิน'], ['Carved to look brave.', 'แกะให้ดูกล้าหาญ']),
  item('ancient_bone', 'material', 'common', '🦴', 9, ['Ancient Bone', 'กระดูกโบราณ'], ['Still a little stubborn.', 'ยังดื้ออยู่นิดหน่อย']),
  item('bat_wing', 'material', 'common', '🦇', 8, ['Bat Wing', 'ปีกค้างคาว'], ['Folds up smaller than you expect.', 'พับได้เล็กกว่าที่คิด']),
  item('slime_core', 'material', 'common', '🟢', 10, ['Slime Core', 'แกนสไลม์'], ['It wobbles toward its relatives.', 'มันกระเพื่อมเข้าหาญาติพี่น้อง']),
  item('dark_sigil', 'material', 'uncommon', '🔯', 20, ['Dark Sigil', 'ตราอาคมมืด'], ['Warm when somebody lies nearby.', 'อุ่นขึ้นเมื่อมีคนโกหกอยู่ใกล้ๆ']),
  item('harpy_plume', 'material', 'uncommon', '🪶', 22, ['Harpy Plume', 'ขนฮาร์ปี'], ['Falls upward if you let go.', 'ปล่อยมือแล้วมันจะร่วงขึ้น']),
  item('living_bark', 'material', 'uncommon', '🪵', 20, ['Living Bark', 'เปลือกไม้มีชีวิต'], ['It has a pulse. A slow one.', 'มันมีชีพจร เต้นช้าๆ']),
  item('wisp_light', 'material', 'uncommon', '🕯️', 24, ['Wisp Light', 'แสงดวงไฟหลง'], ['Bottled, and not happy about it.', 'อยู่ในขวด และไม่ค่อยพอใจนัก']),
  item('mimic_tooth', 'material', 'uncommon', '🦷', 28, ['Mimic Tooth', 'ฟันมิมิก'], ['Bites back if you haggle.', 'กัดกลับถ้าคุณต่อราคา']),
  item('troll_heart', 'material', 'rare', '💚', 55, ['Troll Heart', 'หัวใจโทรลล์'], ['Will not stop beating. You have asked.', 'มันไม่ยอมหยุดเต้น คุณขอร้องแล้ว']),
  item('basilisk_eye', 'material', 'rare', '👁️', 60, ['Basilisk Eye', 'ดวงตาบาซิลิสก์'], ['Keep it facing the wall.', 'หันมันเข้ากำแพงไว้']),
  item('ember_heart', 'material', 'rare', '❤️‍🔥', 60, ['Ember Heart', 'หัวใจถ่านเพลิง'], ['Hot enough to cook on, sad enough not to.', 'ร้อนพอจะทำอาหาร แต่เศร้าเกินกว่าจะทำ']),
  item('warden_shard', 'material', 'epic', '💠', 140, ["Warden's Shard", 'เศษเกราะผู้พิทักษ์'], ['Hums four hundred names.', 'ฮัมชื่อคนสี่ร้อยชื่อ']),
  item('malakor_rune', 'material', 'epic', '🪬', 160, ["Malakor's Rune", 'อักขระของมาลาคอร์'], ['It is counting down from something.', 'มันกำลังนับถอยหลังจากอะไรสักอย่าง']),
  item('lich_dust', 'material', 'epic', '⚱️', 150, ['Lich Dust', 'เถ้าลิช'], ['Do not sneeze.', 'ห้ามจาม']),

  // ------------------------------------------------ Taken from one owner only
  item('wolfhide', 'armor', 'uncommon', '🐺', 130, ['Wolfhide Coat', 'เสื้อหนังหมาป่า'], ['Other wolves are polite to it.', 'หมาป่าตัวอื่นสุภาพกับมัน'], { defBonus: 3, setId: 'wolf', power: { initiative: 2, maxHp: 5 } }),
  item('bloodfang_cloak', 'accessory', 'rare', '🧣', 210, ['Bloodfang Cloak', 'ผ้าคลุมเขี้ยวโลหิต'], ['The alpha wore it better.', 'จ่าฝูงใส่ดูดีกว่า'], { setId: 'wolf', power: { weaponPct: 8, execute: 15 } }),
  item('goblin_tooth_ring', 'ring', 'uncommon', '💍', 70, ['Goblin Tooth Ring', 'แหวนฟันก็อบลิน'], ['Whoever owned the tooth is still looking for it.', 'เจ้าของฟันยังตามหามันอยู่'], { power: { goldPct: 12, checks: { dex: 1 } } }),
  item('stolen_signet', 'ring', 'uncommon', '💍', 95, ['Stolen Signet', 'แหวนตราที่ถูกขโมย'], ['Some baron is having a bad week.', 'บารอนสักคนกำลังมีสัปดาห์ที่แย่'], { power: { checks: { cha: 2 }, goldPct: 8 } }),
  item('captains_sabre', 'weapon', 'rare', '⚔️', 190, ["Dead Captain's Sabre", 'ดาบกัปตันผู้วายชนม์'], ['The crew still salutes it.', 'ลูกเรือยังทำความเคารพมัน'], { atkBonus: 5, power: { hit: 1, resist: ['feared'], burst: [{ element: 'dark', die: 4 }] } }),
  item('marrow_bow', 'weapon', 'rare', '🏹', 200, ['Marrow Bow', 'ธนูไขกระดูก'], ['It aims a little by itself.', 'มันเล็งเองได้นิดหน่อย'], { atkBonus: 5, twoHanded: true, power: { hit: 2, crit: 1 } }),
  item('sacrificial_knife', 'weapon', 'rare', '🗡️', 185, ['Sacrificial Knife', 'มีดบูชายัญ'], ['Thirsty.', 'มันกระหาย'], { atkBonus: 4, setId: 'night', power: { lifesteal: 12, crit: 1 } }),
  item('nightfall_hood', 'helmet', 'epic', '🥷', 320, ['Nightfall Hood', 'ฮู้ดรัตติกาล'], ['It is always a little later inside.', 'ข้างในมันดึกกว่าข้างนอกเสมอ'], { setId: 'night', power: { firstStrike: true, initiative: 4, crit: 1 } }),
  item('mimic_shield', 'shield', 'epic', '📦', 340, ['Mimic Lid', 'ฝามิมิก'], ['It was not dead. You have an understanding.', 'มันยังไม่ตาย แต่คุณกับมันเข้าใจกันแล้ว'], { defBonus: 3, power: { thorns: 7, goldPct: 10 } }),
  item('troll_maul', 'weapon', 'rare', '🔨', 210, ["Troll's Toothpick", 'ไม้จิ้มฟันโทรลล์'], ['To scale, for him.', 'ขนาดพอดี สำหรับมัน'], { atkBonus: 6, twoHanded: true, power: { breaker: 7, inflict: [{ type: 'stunned', chance: 0.15, turns: 1 }], initiative: -2 } }),
  item('windstep_boots', 'boots', 'epic', '👢', 310, ['Windstep Boots', 'รองเท้าย่างลม'], ['You land when you decide to.', 'คุณลงพื้นเมื่อคุณอยากลง'], { acBonus: 1, setId: 'sky', power: { initiative: 3, resist: ['slowed'] } }),
  item('basilisk_fang', 'weapon', 'epic', '🗡️', 330, ['Basilisk Fangs', 'เขี้ยวบาซิลิสก์'], ['Do not test the edge with your thumb.', 'ห้ามลองคมด้วยนิ้วโป้ง'], { atkBonus: 5, power: { inflict: [{ type: 'poison', chance: 0.5, turns: 3 }, { type: 'slowed', chance: 0.25, turns: 2 }] } }),
  item('stoneheart', 'accessory', 'rare', '🪨', 200, ['Stoneheart', 'หัวใจศิลา'], ['Heavy in the pocket, light in the chest.', 'หนักในกระเป๋า แต่เบาในอก'], { power: { toughness: 1, maxHp: 8, breaker: 3 } }),
  item('golem_plate', 'armor', 'epic', '🧱', 430, ['Golem Plate', 'เกราะโกเล็ม'], ['Walks half a step behind you.', 'มันเดินช้ากว่าคุณครึ่งก้าว'], { defBonus: 7, power: { toughness: 2, initiative: -3 } }),
  item('cinder_flail', 'weapon', 'epic', '🔥', 350, ['Cinder Flail', 'ลูกตุ้มถ่านแดง'], ['Never quite goes out.', 'ไม่เคยดับสนิท'], { atkBonus: 6, power: { burst: [{ element: 'fire', die: 8 }], inflict: [{ type: 'burning', chance: 0.4, turns: 3 }] } }),
  item('gravebinder', 'weapon', 'epic', '💀', 340, ['Gravebinder', 'คทาผูกสุสาน'], ['The skull has opinions.', 'หัวกะโหลกมีความเห็นส่วนตัว'], { atkBonus: 4, twoHanded: true, power: { skillPct: 18, lifesteal: 8, maxMp: 6 } }),
  item('silk_robe', 'armor', 'epic', '🕸️', 400, ['Crystal Silk Robe', 'เสื้อคลุมไหมคริสตัล'], ['Weighs less than its own shadow.', 'เบากว่าเงาของมันเอง'], { defBonus: 3, setId: 'sky', power: { maxMp: 10, skillPct: 10, mpRegen: 1 } }),
  item('wraith_shroud', 'armor', 'epic', '👻', 410, ['Wraith Shroud', 'ผ้าห่อภูต'], ['Cold on the inside. Kind on the outside.', 'ข้างในเย็น ข้างนอกใจดี'], { defBonus: 4, acBonus: 3, setId: 'frost', power: { resist: ['frozen', 'feared', 'bleeding'] } }),
  item('wisp_lantern', 'accessory', 'rare', '🏮', 190, ['Wisp in a Lantern', 'ดวงไฟในโคม'], ['It is guiding you now. Probably.', 'ตอนนี้มันนำทางให้คุณแล้ว มั้ง'], { power: { darkvision: true, mpRegen: 1, checks: { wis: 1 } } }),
  item('bottomless_sack', 'accessory', 'epic', '👝', 500, ['Bottomless Sack', 'ถุงไร้ก้น'], ['The imp is going to want this back.', 'ปีศาจตัวนั้นคงอยากได้คืน'], { power: { goldPct: 40, xpPct: 8 } }),
  item('jelly_crown', 'helmet', 'legendary', '👑', 620, ['The Wobbling Crown', 'มงกุฎกระเพื่อม'], ['Slimes bow. It is hard to tell.', 'สไลม์ก้มหัวให้ แต่ดูยากหน่อย'], { defBonus: 1, power: { maxHp: 14, regen: 2, resist: ['corrosion', 'poison'] } }),
  item('royal_sceptre', 'weapon', 'epic', '🪄', 360, ['Royal Sceptre', 'คทาราชาเจลาติน'], ['Slightly sticky.', 'เหนียวมือนิดหน่อย'], { atkBonus: 4, power: { skillPct: 16, maxMp: 6, inflict: [{ type: 'corrosion', chance: 0.4, turns: 3 }] } }),
  item('colossus_core', 'weapon', 'legendary', '🔨', 720, ['Colossus Core', 'แกนโคลอสซัส'], ['It would like to be a fist again.', 'มันอยากกลับไปเป็นกำปั้นอีกครั้ง'], { atkBonus: 8, twoHanded: true, power: { breaker: 8, burst: [{ element: 'lightning', die: 8 }] } }),
  item('warden_wall', 'shield', 'legendary', '🛡️', 650, ["The Warden's Door", 'บานประตูของผู้พิทักษ์'], ['He held it shut for four hundred years.', 'เขาดันมันปิดไว้สี่ร้อยปี'], { defBonus: 5, setId: 'warden', power: { guard: 3, toughness: 1, thorns: 3 } }),
  item('voidpiercer', 'weapon', 'legendary', '🔱', 740, ['Voidpiercer', 'หอกแทงความว่างเปล่า'], ['The hole it leaves is not only in the target.', 'รูที่มันทิ้งไว้ไม่ได้อยู่แค่บนเป้าหมาย'], { atkBonus: 8, twoHanded: true, power: { burst: [{ element: 'dark', die: 10 }], bossPct: 12 } }),
  item('fallen_star_blade', 'weapon', 'mythic', '🌠', 1200, ['Fallen Star', 'ดาบดาวตก'], ['It asks to go home every night. One day you might take it.', 'มันขอกลับบ้านทุกคืน สักวันคุณอาจพามันไป'], { atkBonus: 10, twoHanded: true, power: { burst: [{ element: 'holy', die: 10 }], crit: 1, mpRegen: 2 } }),

  // ------------------------------------------------ Only the shops have these
  item('hunters_crossbow', 'weapon', 'rare', '🏹', 175, ["Hunter's Crossbow", 'หน้าไม้นักล่า'], ['Gretta strung it herself.', 'เกร็ตตาขึ้นสายให้เอง'], { atkBonus: 5, twoHanded: true, setId: 'wolf', power: { bossPct: 10, hit: 1 } }),
  item('duelist_sabre', 'weapon', 'rare', '🤺', 180, ["Duelist's Rapier", 'เรเปียร์นักดวล'], ['Has never lost. Its owners have.', 'มันไม่เคยแพ้ แต่เจ้าของเคย'], { atkBonus: 4, power: { crit: 2, initiative: 2 } }),
  item('moon_scythe', 'weapon', 'epic', '🌙', 380, ['Moon Scythe', 'เคียวจันทรา'], ['Only sharp after dark. It is always dark somewhere.', 'คมเฉพาะตอนมืด และที่ไหนสักแห่งมืดเสมอ'], { atkBonus: 6, twoHanded: true, setId: 'night', power: { execute: 25, burst: [{ element: 'dark', die: 6 }] } }),
  item('smoke_bomb', 'consumable', 'uncommon', '💨', 35, ['Smoke Bomb', 'ระเบิดควัน'], ['Everyone coughs. You were expecting it.', 'ทุกคนไอ แต่คุณเตรียมใจไว้แล้ว'], { battleUse: { target: 'enemies', dice: 1, element: 'physical', inflicts: 'feared', turns: 2 } }),
  item('mystery_box', 'consumable', 'rare', '🎁', 90, ['Mystery Box', 'กล่องปริศนา'], ['Shaking it voids the warranty. Open it from your bag.', 'เขย่าแล้วหมดประกัน เปิดได้จากกระเป๋า'])
];

/** Wear two pieces, or three, and they start to help each other. */
export interface GearSet { name: Text; pieces: string[]; two: Power; three: Power }
export const SETS: Record<string, GearSet> = {
  wolf: { name: ['Wolf Pack', 'ฝูงหมาป่า'], pieces: ['wolfbite_axe', 'wolfhide', 'bloodfang_cloak', 'hunters_crossbow', 'hunters_hood'], two: { initiative: 3, hit: 1 }, three: { weaponPct: 12, lifesteal: 6 } },
  frost: { name: ['Frostpeak', 'ยอดเหมันต์'], pieces: ['frost_spear', 'drake_scale', 'wraith_shroud', 'iron_greaves'], two: { ac: 1, resist: ['burning'] }, three: { burst: [{ element: 'ice', die: 8 }], toughness: 1 } },
  night: { name: ['Nightfall', 'รัตติกาล'], pieces: ['nightfall_hood', 'sacrificial_knife', 'moon_scythe', 'silent_slippers', 'daggers_eclipse'], two: { crit: 1 }, three: { execute: 25, damage: 2 } },
  warden: { name: ['Wellkeepers', 'ผู้เฝ้าบ่อ'], pieces: ['crown_of_corin', 'warden_wall', 'six_locks', 'wellkeepers_blade'], two: { maxHp: 12, saves: 1 }, three: { toughness: 2, regen: 2 } },
  sky: { name: ['Open Sky', 'ฟ้าเปิด'], pieces: ['starwalkers', 'windstep_boots', 'silk_robe', 'starlit_staff', 'scholars_circlet'], two: { maxMp: 8 }, three: { skillPct: 15, mpSave: 1 } }
};
export const SET_OF: Record<string, string> = Object.fromEntries(Object.entries(SETS).flatMap(([id, s]) => s.pieces.map(p => [p, id])));

export const setPieces = (ids: string[], setId: string): string[] => SETS[setId].pieces.filter(p => ids.includes(p));
export function setPowers(ids: string[]): Power[] {
  return Object.values(SETS).flatMap(s => { const n = s.pieces.filter(p => ids.includes(p)).length; return [...(n >= 2 ? [s.two] : []), ...(n >= 3 ? [s.three] : [])]; });
}

/** Part: common. Prize: nobody else has it. */
export interface Drop { part: string; chance: number; prize?: string[]; prizeChance?: number }
export const DROPS: Record<string, Drop> = {
  shadow_wolf: { part: 'wolf_fang', chance: 0.65, prize: ['wolfhide'], prizeChance: 0.05 }, bloodfang_alpha: { part: 'wolf_fang', chance: 1, prize: ['twin_fangs', 'bloodfang_cloak', 'wolfbite_axe'], prizeChance: 0.45 },
  goblin_hunter: { part: 'goblin_charm', chance: 0.6, prize: ['drovers_whip', 'goblin_tooth_ring'], prizeChance: 0.1 }, goblin_skirmisher: { part: 'goblin_charm', chance: 0.45, prize: ['goblin_tooth_ring'], prizeChance: 0.05 }, bandit_scout: { part: 'iron_scrap', chance: 0.6, prize: ['stolen_signet'], prizeChance: 0.12 },
  faceless_knight: { part: 'iron_scrap', chance: 0.9, prize: ['tomb_greatsword', 'captains_sabre', 'iron_greaves'], prizeChance: 0.14 }, living_armor: { part: 'iron_scrap', chance: 1, prize: ['knights_harness', 'golem_plate', 'horned_helm'], prizeChance: 0.14 }, stone_golem: { part: 'iron_scrap', chance: 0.9, prize: ['stoneheart'], prizeChance: 0.2 },
  corrupted_aether_colossus: { part: 'warden_shard', chance: 1, prize: ['dawn_lance', 'colossus_core'], prizeChance: 0.6 }, hollow_warden: { part: 'warden_shard', chance: 1, prize: ['border_glaive', 'warden_wall', 'crown_of_corin'], prizeChance: 0.55 }, malakor_void_seeker: { part: 'malakor_rune', chance: 1, prize: ['voidpiercer', 'black_ring'], prizeChance: 0.65 },
  ancient_lich: { part: 'lich_dust', chance: 1, prize: ['book_of_names', 'six_locks', 'gravebinder'], prizeChance: 0.6 }, root_elder: { part: 'living_bark', chance: 1, prize: ['wellkeepers_blade'], prizeChance: 1 }, starving_star: { part: 'star_metal', chance: 1, prize: ['starlight_cape', 'fallen_star_blade'], prizeChance: 1 }, gelatin_king: { part: 'slime_core', chance: 1, prize: ['jelly_crown', 'royal_sceptre'], prizeChance: 0.75 },
  cultist_infiltrator: { part: 'dark_sigil', chance: 0.6, prize: ['shadow_suit', 'sacrificial_knife'], prizeChance: 0.1 }, hollow_villager: { part: 'crystal_dust', chance: 0.6 }, abyssal_necromancer: { part: 'dark_sigil', chance: 1, prize: ['tomb_greatsword', 'gravebinder'], prizeChance: 0.2 }, shadow_assassin: { part: 'dark_sigil', chance: 0.6, prize: ['nightfall_hood'], prizeChance: 0.12 },
  frost_drake: { part: 'drake_ice', chance: 1, prize: ['tide_trident', 'drake_scale', 'frost_spear'], prizeChance: 0.25 }, ice_wraith: { part: 'drake_ice', chance: 0.6, prize: ['wraith_shroud'], prizeChance: 0.12 }, frost_spider: { part: 'venom_sac', chance: 0.6, prize: ['frost_spear'], prizeChance: 0.06 }, crystal_spider: { part: 'crystal_dust', chance: 0.7, prize: ['silk_robe'], prizeChance: 0.09 },
  skeleton_warrior: { part: 'ancient_bone', chance: 0.65, prize: ['tomb_greatsword', 'captains_sabre'], prizeChance: 0.07 }, bone_archer: { part: 'ancient_bone', chance: 0.65, prize: ['marrow_bow'], prizeChance: 0.08 }, magma_fiend: { part: 'ember_heart', chance: 0.7, prize: ['ember_katana', 'ember_treads', 'cinder_flail', 'ember_cloak'], prizeChance: 0.18 },
  cavern_slime: { part: 'slime_core', chance: 0.65, prize: ['ring_of_tides'], prizeChance: 0.02 }, dungeon_mimic: { part: 'mimic_tooth', chance: 1, prize: ['mimic_shield'], prizeChance: 0.3 }, cave_troll: { part: 'troll_heart', chance: 0.7, prize: ['great_bearskin', 'troll_maul', 'mothers_ladle'], prizeChance: 0.22 }, screech_harpy: { part: 'harpy_plume', chance: 0.7, prize: ['windstep_boots'], prizeChance: 0.12 },
  poisonous_basilisk: { part: 'basilisk_eye', chance: 0.7, prize: ['serpent_whip', 'basilisk_fang', 'mirror_shield'], prizeChance: 0.2 }, moss_shambler: { part: 'living_bark', chance: 0.7, prize: ['thorn_ring'], prizeChance: 0.12 }, lantern_wisp: { part: 'wisp_light', chance: 0.7, prize: ['starlight_cape', 'wisp_lantern'], prizeChance: 0.12 }, cave_bats: { part: 'bat_wing', chance: 0.7, prize: ['blood_garnet'], prizeChance: 0.04 }, treasure_imp: { part: 'mimic_tooth', chance: 0.5, prize: ['bottomless_sack', 'mystery_box', 'mystery_box'], prizeChance: 0.6 }
};
