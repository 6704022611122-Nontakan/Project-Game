import React from 'react';
import { Companion, GameSaveData, Item, ItemRarity, Language, PlayerStats } from '../types/game';
import { gearIn, gearSlot } from '../engine/rules';
import { describePower, wornItems } from '../engine/powers';
import { GAME_ITEMS } from '../data/items';
import { SETS } from '../data/monsterLoot';

export const RARITY: Record<ItemRarity, { text: string; border: string; name: [string, string] }> = {
  common: { text: 'text-stone-200', border: 'border-stone-600', name: ['Common', 'ทั่วไป'] },
  uncommon: { text: 'text-emerald-300', border: 'border-emerald-600', name: ['Uncommon', 'ไม่ธรรมดา'] },
  rare: { text: 'text-sky-300', border: 'border-sky-500', name: ['Rare', 'หายาก'] },
  epic: { text: 'text-fuchsia-300', border: 'border-fuchsia-500', name: ['Epic', 'มหากาพย์'] },
  legendary: { text: 'text-amber-300', border: 'border-amber-400', name: ['Legendary', 'ตำนาน'] },
  mythic: { text: 'text-cyan-200', border: 'border-cyan-300', name: ['Mythic', 'เทพนิยาย'] }
};
export const TYPE_NAMES: Record<string, [string, string]> = {
  weapon: ['Weapon', 'อาวุธ'], shield: ['Shield', 'โล่'], armor: ['Armour', 'เกราะ'], helmet: ['Head', 'ศีรษะ'], boots: ['Boots', 'รองเท้า'], ring: ['Ring', 'แหวน'],
  accessory: ['Charm', 'เครื่องราง'], consumable: ['Supply', 'ของใช้'], quest: ['Tool', 'อุปกรณ์'], material: ['Material', 'วัตถุดิบ']
};

export const itemName = (i: Item, language: Language): string => (language === 'th' ? i.nameFallbackTh.replace(/\s*\([^)]*\)/, '') : i.nameFallbackEn);

/** Everything an item does, in the engine's own numbers. */
export const itemEffects = (i: Item, language: Language): string[] => {
  const th = language === 'th', out: string[] = [];
  if (i.type !== 'consumable') {
    if (i.atkBonus) out.push(th ? `โจมตี +${i.atkBonus}` : `+${i.atkBonus} attack`);
    if (i.defBonus) out.push(th ? `เกราะ +${i.defBonus}` : `+${i.defBonus} armour`);
    const ac = i.acBonus ?? (i.type === 'armor' || i.type === 'shield' ? Math.ceil((i.defBonus || 0) / 2) : 0);
    if (ac) out.push(`AC +${ac}`);
  } else {
    if (i.atkBonus) out.push(th ? `ดาเมจ +${i.atkBonus} นาน 3 เทิร์น` : `+${i.atkBonus} damage for 3 turns`);
    if (i.acBonus || i.defBonus) out.push(th ? `AC +${i.acBonus || i.defBonus} นาน 3 เทิร์น` : `+${i.acBonus || i.defBonus} AC for 3 turns`);
  }
  if (i.hpRestore) out.push(th ? `ฟื้น ${i.hpRestore} HP` : `Restores ${i.hpRestore} HP`);
  if (i.mpRestore) out.push(th ? `ฟื้น ${i.mpRestore} MP` : `Restores ${i.mpRestore} MP`);
  if (i.revivesDowned) out.push(th ? 'ชุบคนที่หมดสติ' : 'Revives the fallen');
  if (i.battleUse) {
    const b = i.battleUse;
    out.push(b.target === 'party'
      ? (th ? `ใช้ในการต่อสู้: ทั้งปาร์ตี้ได้ AC +${b.guard} และฟื้น ${b.heal} HP` : `In battle: the party gains +${b.guard} AC and ${b.heal} HP`)
      : (th ? `ใช้ในการต่อสู้: ${b.dice}d6 ใส่ศัตรู${b.target === 'enemies' ? 'ทุกตัว' : 'หนึ่งตัว'}` : `In battle: ${b.dice}d6 to ${b.target === 'enemies' ? 'every enemy' : 'one enemy'}`));
  }
  if (i.twoHanded) out.push(th ? 'ใช้สองมือ: ถือโล่ไม่ได้ แต่ลูกเต๋าอาวุธใหญ่ขึ้น 2 หน้า' : 'Two-handed: no shield, but a weapon die two sizes bigger');
  return [...out, ...describePower(i.power, language)];
};

export const ItemDetails: React.FC<{ item: Item; language: Language; wearer?: PlayerStats | Companion; owned?: GameSaveData }> = ({ item, language, wearer, owned }) => {
  const th = language === 'th', k = th ? 1 : 0;
  const slot = gearSlot(item), worn = wearer && slot ? gearIn(wearer, slot) : undefined;
  const effects = itemEffects(item, language);
  const set = item.setId ? SETS[item.setId] : undefined, on = wearer ? wornItems(wearer).map(i => i.id.split('+')[0]) : [], held = owned ? [...owned.inventory, ...wornItems(owned.player)].map(i => i.id.split('+')[0]) : on;
  return (
    <div className="flex flex-col gap-3 text-left">
      <div>
        <h3 className={`text-base font-bold leading-snug ${RARITY[item.rarity].text}`}>{itemName(item, language)}</h3>
        <p className="text-sm text-stone-300">{RARITY[item.rarity].name[k]} • {TYPE_NAMES[item.type]?.[k] || item.type}{item.price > 0 ? ` • ${item.price}G` : ''}</p>
      </div>
      {effects.length > 0 && <ul className="flex flex-col gap-0.5 text-sm text-emerald-200">{effects.map(e => <li key={e}>• {e}</li>)}</ul>}
      {set && (
        <div className="p-2.5 border-2 border-emerald-900 bg-[#0c140d] text-sm">
          <p className="text-emerald-300 font-bold">{th ? `ชุด${set.name[1]}` : `${set.name[0]} set`}{wearer ? ` (${set.pieces.filter(p => on.includes(p)).length}/${set.pieces.length})` : ''}</p>
          <p className="text-stone-300">{set.pieces.map(p => <span key={p} className={`mr-2 ${p === item.id.split('+')[0] || held.includes(p) ? 'text-emerald-200' : ''}`}>{itemName(GAME_ITEMS[p], language)}</span>)}</p>
          <p className="text-stone-200">{th ? 'ครบ 2' : '2 pieces'}: {describePower(set.two, language).join(', ')}</p>
          <p className="text-stone-200">{th ? 'ครบ 3' : '3 pieces'}: {describePower(set.three, language).join(', ')}</p>
        </div>
      )}
      <p className="text-sm text-stone-200 leading-relaxed">{th ? item.descFallbackTh : item.descFallbackEn}</p>
      {(item.loreEn || item.loreTh) && <p className="text-sm italic text-amber-200/90 leading-relaxed">{th ? item.loreTh : item.loreEn}</p>}
      {worn && worn.id !== item.id && (
        <div className="p-2.5 border-2 border-[#5c371d] bg-[#120904]">
          <p className="text-sm text-stone-300">{th ? 'ตอนนี้สวม' : 'Wearing now'}: <span className={RARITY[worn.rarity].text}>{itemName(worn, language)}</span></p>
          <ul className="text-sm text-stone-300">{itemEffects(worn, language).map(e => <li key={e}>• {e}</li>)}</ul>
        </div>
      )}
    </div>
  );
};
