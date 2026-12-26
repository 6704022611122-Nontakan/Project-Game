/** The new armoury: weapons of every kind, and clothes that change how a hero looks. Looks are in art/weapons.ts, art/figures.ts and art/worn.ts. */

import { Item } from '../types/game';
import { item } from './makeItem';

export const ARMORY_ITEMS: Item[] = [
  // ------------------------------------------------ Weapons
  item('flanged_mace', 'weapon', 'uncommon', '🔨', 70, ['Flanged Mace', 'กระบองหกปีก'], ['Six arguments on a stick.', 'ข้อโต้แย้งหกข้อบนด้ามเดียว'], { atkBonus: 4, power: { breaker: 4 } }),
  item('iron_knuckles', 'weapon', 'common', '🥊', 28, ['Iron Knuckles', 'สนับมือเหล็ก'], ['For people who like to be there in person.', 'สำหรับคนที่ชอบไปด้วยตัวเอง'], { atkBonus: 2, power: { initiative: 2, crit: 1 } }),
  item('woodcutters_axe', 'weapon', 'common', '🪓', 32, ['Woodcutter\'s Axe', 'ขวานผ่าฟืนสองมือ'], ['It has only ever wanted to be firewood\'s last sight.', 'สิ่งสุดท้ายที่ฟืนได้เห็น'], { atkBonus: 4, twoHanded: true, power: { initiative: -1, weaponPct: 5 } }),
  item('fishers_trident', 'weapon', 'uncommon', '🔱', 75, ["Fisher's Trident", 'สามง่ามชาวประมง'], ['Still smells of the job.', 'ยังมีกลิ่นงานเก่าติดอยู่'], { atkBonus: 4, twoHanded: true, power: { hit: 2 } }),
  item('drovers_whip', 'weapon', 'uncommon', '➰', 70, ["Drover's Whip", 'แส้คนต้อนวัว'], ['Cows respect it. So will others.', 'วัวเคารพมัน ตัวอื่นก็ควรจะด้วย'], { atkBonus: 3, power: { inflict: [{ type: 'slowed', chance: 0.35, turns: 2 }], initiative: 1 } }),
  item('field_grimoire', 'weapon', 'uncommon', '📖', 80, ['Field Grimoire', 'ตำราเวทฉบับพกพา'], ['Waterproof, mostly.', 'กันน้ำได้ เกือบทุกหน้า'], { atkBonus: 2, power: { skillPct: 9, maxMp: 4 } }),
  item('druid_crook', 'weapon', 'uncommon', '🦯', 85, ["Shepherd's Crook", 'ไม้เท้าคนเลี้ยงแกะ'], ['Good for sheep, and for people who think they are not.', 'ใช้ได้ดีกับแกะ และกับคนที่คิดว่าตัวเองไม่ใช่แกะ'], { atkBonus: 3, twoHanded: true, power: { healPct: 12, regen: 1 } }),
  item('moonlit_katana', 'weapon', 'rare', '🗡️', 195, ['Moonlit Katana', 'ดาบโค้งใต้จันทร์'], ['Drawn once a night, to keep it honest.', 'ชักออกมาคืนละครั้ง มันจะได้ไม่ลืมหน้าที่'], { atkBonus: 6, power: { crit: 2 } }),
  item('glass_rapier', 'weapon', 'rare', '🤺', 185, ['Glass Rapier', 'เรเปียร์แก้ว'], ['Do not drop it. Do not be hit, either.', 'อย่าทำตก และอย่าโดนตีด้วย'], { atkBonus: 6, power: { crit: 3, maxHp: -6 } }),
  item('repeating_crossbow', 'weapon', 'rare', '🏹', 200, ['Repeating Crossbow', 'หน้าไม้ยิงรัว'], ['It keeps talking after you have made your point.', 'มันพูดต่อแม้คุณพูดจบไปแล้ว'], { atkBonus: 5, twoHanded: true, power: { hit: 1, weaponPct: 12, initiative: 1 } }),
  item('storm_fists', 'weapon', 'rare', '👊', 190, ['Storm Fists', 'หมัดอัสนี'], ['Shake hands at your own risk.', 'จับมือทักทายโดยยอมรับความเสี่ยงเอง'], { atkBonus: 4, power: { initiative: 2, burst: [{ element: 'lightning', die: 6 }] } }),
  item('twin_fangs', 'weapon', 'rare', '🦷', 185, ['Twin Fangs', 'เขี้ยวคู่'], ['One to bite, and one to hold on.', 'เล่มหนึ่งไว้กัด อีกเล่มไว้ไม่ปล่อย'], { atkBonus: 5, power: { lifesteal: 10, inflict: [{ type: 'bleeding', chance: 0.3, turns: 3 }] } }),
  item('border_glaive', 'weapon', 'rare', '⚔️', 200, ['Border Glaive', 'ง้าวชายแดน'], ['Made to be the reason nobody crosses.', 'ทำมาเพื่อเป็นเหตุผลที่ไม่มีใครข้ามมา'], { atkBonus: 6, twoHanded: true, power: { guard: 2, breaker: 3 } }),
  item('tomb_greatsword', 'weapon', 'rare', '🗡️', 205, ['Tomb Greatsword', 'ดาบใหญ่เฝ้าสุสาน'], ['It was buried with somebody. He was finished with it.', 'มันถูกฝังไปกับเจ้าของ ซึ่งไม่ต้องใช้แล้ว'], { atkBonus: 7, twoHanded: true, power: { execute: 15, resist: ['feared'] } }),
  item('ember_katana', 'weapon', 'epic', '🔥', 370, ['Cinder Katana', 'ดาบโค้งเถ้าถ่าน'], ['The forge never quite let go of it.', 'เตาหลอมยังไม่ยอมปล่อยมันไป'], { atkBonus: 7, power: { crit: 1, burst: [{ element: 'fire', die: 8 }] } }),
  item('serpent_whip', 'weapon', 'epic', '🐍', 340, ['Serpent Whip', 'แส้หลังงู'], ['It was asleep when you bought it.', 'ตอนซื้อมามันหลับอยู่'], { atkBonus: 5, power: { hit: 1, inflict: [{ type: 'poison', chance: 0.45, turns: 3 }, { type: 'slowed', chance: 0.2, turns: 2 }] } }),
  item('tide_trident', 'weapon', 'epic', '🔱', 375, ['Trident of the Drowned Lake', 'สามง่ามทะเลสาบจม'], ['It points down, whichever way you hold it.', 'ไม่ว่าจะถืออย่างไร มันก็ชี้ลงข้างล่าง'], { atkBonus: 7, twoHanded: true, power: { hit: 1, burst: [{ element: 'ice', die: 8 }] } }),
  item('bonfire_wand', 'weapon', 'epic', '🪄', 360, ['Bonfire Wand', 'ไม้กายสิทธิ์กองไฟ'], ['Everybody gathers around it.', 'ใครๆ ก็อยากมานั่งล้อมมัน'], { atkBonus: 4, power: { skillPct: 15, maxMp: 5, inflict: [{ type: 'burning', chance: 0.4, turns: 3 }] } }),
  item('headsman', 'weapon', 'epic', '🪓', 380, ['The Headsman', 'เพชฌฆาต'], ['Retired. It asked to come back.', 'เกษียณไปแล้ว แต่มันขอกลับมาเอง'], { atkBonus: 8, twoHanded: true, power: { execute: 30, initiative: -2 } }),
  item('book_of_names', 'weapon', 'legendary', '📕', 700, ['The Book of Names', 'สมุดเรียกชื่อ'], ['Open it anywhere. Somebody is glad that you did.', 'เปิดหน้าไหนก็ได้ จะมีใครสักคนดีใจเสมอ'], { atkBonus: 5, power: { skillPct: 22, saves: 2, mpRegen: 1 } }),
  item('dawn_lance', 'weapon', 'legendary', '🌅', 740, ['Dawn Lance', 'หอกรุ่งอรุณ'], ['Nobody has ever seen it at night.', 'ไม่เคยมีใครเห็นมันตอนกลางคืน'], { atkBonus: 9, twoHanded: true, power: { burst: [{ element: 'holy', die: 10 }], bossPct: 10 } }),

  // ------------------------------------------------ Shields
  item('oak_round', 'shield', 'common', '🛡️', 28, ['Oak Roundshield', 'โล่ไม้โอ๊กกลม'], ['Doubles as a table.', 'ใช้เป็นโต๊ะได้ด้วย'], { defBonus: 1, power: { maxHp: 2 } }),
  item('sun_shield', 'shield', 'rare', '🌞', 210, ['Sun Shield', 'โล่สุริยะ'], ['Polished every morning by somebody who believed.', 'มีคนที่เชื่อมั่นขัดมันทุกเช้า'], { defBonus: 3, power: { saves: 1, resist: ['cursed'] } }),

  // ------------------------------------------------ Armour
  item('rangers_coat', 'armor', 'uncommon', '🧥', 95, ["Ranger's Longcoat", 'เสื้อโค้ตพรานไพร'], ['Eleven pockets. You have found nine.', 'มีสิบเอ็ดกระเป๋า คุณหาเจอเก้าใบ'], { defBonus: 2, power: { initiative: 2, checks: { wis: 1 } } }),
  item('shadow_suit', 'armor', 'rare', '🥷', 200, ['Shadow Suit', 'ชุดเงาราตรี'], ['It is not black. You just cannot see it.', 'มันไม่ได้สีดำ คุณแค่มองไม่เห็นมัน'], { defBonus: 3, power: { crit: 1, firstStrike: true, checks: { dex: 1 } } }),
  item('knights_harness', 'armor', 'rare', '🛡️', 230, ["Knight's Harness", 'เกราะอัศวินน้ำเงิน'], ['It makes you stand up straight.', 'ใส่แล้วหลังตรงขึ้นมาเอง'], { defBonus: 5, power: { guard: 2, checks: { cha: 1 } } }),
  item('sun_vestments', 'armor', 'rare', '👘', 215, ['Sun Vestments', 'อาภรณ์สุริยัน'], ['White. All of it. Good luck.', 'ขาวทั้งชุด ขอให้โชคดี'], { defBonus: 2, power: { healPct: 18, maxMp: 5 } }),
  item('great_bearskin', 'armor', 'epic', '🐻', 390, ['Great Bearskin', 'หนังหมีใหญ่'], ['The bear lost a bet.', 'หมีแพ้พนัน'], { defBonus: 4, power: { maxHp: 14, weaponPct: 8 } }),

  // ------------------------------------------------ Heads and feet
  item('feathered_cap', 'helmet', 'uncommon', '🪶', 65, ['Feathered Cap', 'หมวกปักขนนก'], ['Arrives a moment before you do.', 'ไปถึงก่อนตัวคุณหนึ่งอึดใจ'], { power: { checks: { cha: 1 }, initiative: 1, goldPct: 5 } }),
  item('winged_helm', 'helmet', 'epic', '🪽', 330, ['Winged Helm', 'หมวกเกราะปีกเหิน'], ['The wings are only for show. So far.', 'ปีกมีไว้โชว์เท่านั้น เท่าที่รู้ตอนนี้'], { defBonus: 1, power: { maxHp: 8, initiative: 3, saves: 1 } }),
  item('ember_treads', 'boots', 'rare', '🔥', 185, ['Ember Treads', 'รองเท้าเหยียบถ่าน'], ['Snow gets out of the way.', 'หิมะหลบทางให้'], { power: { initiative: 2, resist: ['burning', 'frozen'] } }),

  // ------------------------------------------------ Cloaks, belts and rings
  item('travelers_cloak', 'accessory', 'uncommon', '🧣', 70, ["Traveller's Cloak", 'ผ้าคลุมนักเดินทาง'], ['A blanket with ambitions.', 'ผ้าห่มที่มีความทะเยอทะยาน'], { power: { maxHp: 5, secondWind: true } }),
  item('starlight_cape', 'accessory', 'epic', '🌌', 370, ['Starlight Cape', 'ผ้าคลุมแสงดาว'], ['The lining is a sky you have never stood under.', 'ซับในเป็นท้องฟ้าที่คุณไม่เคยไปยืนอยู่ข้างใต้'], { power: { maxMp: 8, saves: 1, skillPct: 8 } }),
  item('healers_satchel', 'accessory', 'rare', '👜', 175, ["Healer's Satchel", 'ย่ามหมอเร่'], ['Everything in it has saved somebody once.', 'ของทุกชิ้นในนี้เคยช่วยใครสักคนมาแล้ว'], { power: { healPct: 20, regen: 1 } }),
  item('ember_ring', 'ring', 'rare', '💍', 180, ['Ember Ring', 'แหวนถ่านคุ'], ['Warm enough to notice.', 'อุ่นพอให้รู้สึก'], { power: { burst: [{ element: 'fire', die: 4 }] } }),
  item('moon_ring', 'ring', 'rare', '💍', 180, ['Moon Ring', 'แหวนจันทร์เสี้ยว'], ['Thinner on some nights than on others.', 'บางคืนก็บางกว่าคืนอื่น'], { power: { crit: 1, maxMp: 4 } })
];
