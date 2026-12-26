import React, { useEffect, useRef, useState } from 'react';
import { Companion, Item, Language, PlayerStats } from '../types/game';
import { GEAR_SLOTS, GearSlot, changeGear, gearIn, gearSlot } from '../engine/rules';
import { soundManager } from '../audio/audioManager';
import { PixelItemRenderer } from './PixelItemRenderer';
import { ItemDetails, RARITY, TYPE_NAMES, itemName } from './ItemDetails';
import { Portrait } from './Portrait';
import { PixelCharacterRenderer } from './PixelCharacterRenderer';
import { dressed } from '../art/dress';

interface InventoryModalProps {
  player: PlayerStats;
  party?: Companion[];
  inventory: Item[];
  language: Language;
  initialCharacterId?: string;
  onClose: () => void;
  onUseItem: (itemId: string, targetCharacterId?: string) => void;
  onEquipItem: (item: Item, targetCharacterId?: string) => void;
  onUnequipItem: (type: GearSlot, targetCharacterId?: string) => void;
}

const FILTERS: { id: string; name: [string, string]; test: (i: Item) => boolean }[] = [
  { id: 'all', name: ['All', 'ทั้งหมด'], test: () => true },
  { id: 'gear', name: ['Gear', 'สวมใส่'], test: i => !!gearSlot(i) },
  { id: 'use', name: ['Supplies', 'ของใช้'], test: i => i.type === 'consumable' },
  { id: 'other', name: ['Materials', 'วัตถุดิบ'], test: i => i.type === 'material' || i.type === 'quest' }
];
const RANK = ['mythic', 'legendary', 'epic', 'rare', 'uncommon', 'common'];

export const InventoryModal: React.FC<InventoryModalProps> = ({
  player, party = [], inventory, language, initialCharacterId = 'player', onClose, onUseItem, onEquipItem, onUnequipItem
}) => {
  const th = language === 'th', k = th ? 1 : 0;
  const [who, setWho] = useState(initialCharacterId);
  const [filter, setFilter] = useState('all');
  const [chosen, setChosen] = useState<{ id: string; slot?: GearSlot } | null>(null);
  // On a phone the details open below the bag, so go there
  const details = useRef<HTMLElement>(null), fitting = useRef<HTMLDivElement>(null);
  useEffect(() => { if (chosen && window.innerWidth < 768) details.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [chosen]);
  const wearer = who === 'player' ? player : party.find(c => c.id === who) || player;
  const shown = inventory.filter(FILTERS.find(f => f.id === filter)!.test).sort((a, b) => RANK.indexOf(a.rarity) - RANK.indexOf(b.rarity));
  const selected = chosen ? (chosen.slot ? gearIn(wearer, chosen.slot) : inventory.find(i => i.id === chosen.id)) : undefined;
  const isWorn = !!chosen?.slot && !!selected;
  // Choosing something from the bag shows it on the body before it is put on
  const trying = !isWorn && selected ? gearSlot(selected) : undefined, look = trying ? changeGear(wearer as PlayerStats, trying, selected).hero : wearer;

  return (
    <div className="fixed inset-0 z-50 flex overflow-y-auto p-2 sm:p-6 bg-black/85 animate-fade-in">
      <div role="dialog" aria-modal="true" aria-label={th ? 'สัมภาระ' : 'Inventory'} className="m-auto w-full max-w-5xl pixel-box-wood border-4 border-[#120803] p-4 sm:p-5 flex flex-col gap-4 shadow-2xl">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-amber-100">{th ? 'สัมภาระ' : 'Inventory'}</h2>
          <button type="button" onClick={() => { soundManager.playClick(); onClose(); }} className="pixel-btn-wood px-4 py-2 text-sm text-amber-100 cursor-pointer">{th ? 'ปิด' : 'Close'}</button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {[player, ...party].map(c => (
            <button key={c.id} type="button" aria-pressed={who === c.id} onClick={() => { soundManager.playClick(); setWho(c.id); setChosen(null); }}
              className={`shrink-0 flex items-center gap-2 pr-3 border-2 cursor-pointer ${who === c.id ? 'border-amber-300 bg-[#4a2509] text-amber-50' : 'border-[#452814] bg-[#170c06] text-stone-300'}`}>
              <Portrait config={dressed(c)} fallback={c.portrait} size={40} /><span className="text-sm">{c.name.split(' ')[0]}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_300px] gap-4 items-start">
          <div className="flex flex-col gap-4 min-w-0">
            <section aria-label={th ? 'ที่สวมอยู่' : 'Worn'}>
              <div className="flex gap-3 items-start">
              <div data-fitting ref={fitting} className={`shrink-0 w-28 sm:w-36 border-2 flex flex-col items-center justify-end pt-2 bg-[radial-gradient(circle_at_50%_70%,#4a3320,#140a05)] ${trying ? 'border-amber-300' : 'border-[#5c371d]'}`}>
                <PixelCharacterRenderer config={dressed(look)} size={112} />
                <span className={`w-full text-center text-xs py-1 ${trying ? 'bg-amber-500 text-stone-950 font-bold' : 'bg-black/50 text-stone-200'}`}>{trying ? (th ? 'ลองใส่ดู' : 'Trying on') : (th ? 'ที่ใส่อยู่' : 'Wearing')}</span>
              </div>
              <div className="min-w-0 flex-1">
              <p className="text-sm text-stone-200 mb-2">HP {wearer.maxHp} • MP {wearer.maxMp} • AC {wearer.ac} • {th ? 'โจมตี' : 'Attack'} {wearer.atk} • {th ? 'เกราะ' : 'Armour'} {wearer.def}</p>
              <div className="grid grid-cols-4 lg:grid-cols-7 gap-2">
                {GEAR_SLOTS.map(slot => {
                  const worn = gearIn(wearer, slot);
                  return (
                    <button key={slot} type="button" disabled={!worn} onClick={() => { soundManager.playClick(); setChosen({ id: worn!.id, slot }); }}
                      className={`min-h-24 p-1.5 border-2 flex flex-col items-center justify-between text-center ${worn ? `${RARITY[worn.rarity].border} bg-[#1f1109] cursor-pointer` : 'border-dashed border-[#5c371d] bg-[#120904]'} ${chosen?.slot === slot ? 'ring-2 ring-amber-300' : ''}`}>
                      <span className="text-xs text-stone-300">{TYPE_NAMES[slot][k]}</span>
                      {worn ? <PixelItemRenderer itemId={worn.id} type={worn.type} size={30} /> : <span className="text-stone-500">–</span>}
                      <span className={`text-xs leading-tight line-clamp-2 ${worn ? RARITY[worn.rarity].text : 'text-stone-500'}`}>{worn ? itemName(worn, language).replace(/\s*\([^)]*\)/, '') : ''}</span>
                    </button>
                  );
                })}
              </div>
              </div>
              </div>
            </section>

            <section>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {FILTERS.map(f => (
                  <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => { soundManager.playClick(); setFilter(f.id); }}
                    className={`px-3 py-1.5 text-sm border-2 cursor-pointer ${filter === f.id ? 'bg-amber-600 border-amber-300 text-stone-950 font-bold' : 'bg-[#170c06] border-[#452814] text-stone-200'}`}>{f.name[k]}</button>
                ))}
              </div>
              {shown.length === 0 ? <p className="py-8 text-center text-sm text-stone-300">{th ? 'ไม่มีของในหมวดนี้' : 'Nothing here.'}</p> : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 md:max-h-[46vh] overflow-y-auto pr-1">
                  {shown.map(i => (
                    <button key={i.id + (i.atkBonus || 0) + (i.defBonus || 0)} type="button" onClick={() => { soundManager.playClick(); setChosen({ id: i.id }); }}
                      className={`p-2 border-2 text-left flex gap-2 items-center cursor-pointer bg-[#170c06] hover:bg-[#26140a] ${RARITY[i.rarity].border} ${chosen && !chosen.slot && chosen.id === i.id ? 'ring-2 ring-amber-300' : ''}`}>
                      <span className="shrink-0"><PixelItemRenderer itemId={i.id} type={i.type} size={30} /></span>
                      <span className="min-w-0"><span className={`block text-xs leading-snug line-clamp-2 ${RARITY[i.rarity].text}`}>{itemName(i, language).replace(/\s*\([^)]*\)/, '')}</span>{(i.quantity || 1) > 1 && <span className="text-xs text-amber-100">x{i.quantity}</span>}</span>
                    </button>
                  ))}
                </div>
              )}
            </section>
          </div>

          <aside ref={details} className="border-2 border-[#5c371d] bg-[#1a0e07] p-4 flex flex-col gap-4 md:sticky md:top-2">
            {selected ? (
              <>
                {trying && <div className="md:hidden self-center w-28 border-2 border-amber-300 flex flex-col items-center pt-2 bg-[radial-gradient(circle_at_50%_70%,#4a3320,#140a05)]"><PixelCharacterRenderer config={dressed(look)} size={100} /><span className="w-full text-center text-xs py-1 bg-amber-500 text-stone-950 font-bold">{th ? 'ลองใส่ดู' : 'Trying on'}</span></div>}
                <ItemDetails item={selected} language={language} wearer={wearer} />
                {isWorn ? (
                  <button type="button" onClick={() => { soundManager.playClick(); onUnequipItem(chosen!.slot!, who); setChosen(null); }} className="pixel-btn-wood py-3 text-sm text-amber-100 cursor-pointer">{th ? 'ถอดออก' : 'Take off'}</button>
                ) : gearSlot(selected) ? (
                  <button type="button" onClick={() => { soundManager.playClick(); onEquipItem(selected, who); setChosen(null); if (window.innerWidth < 768) fitting.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }} className="pixel-btn-gold py-3 text-sm font-bold text-stone-950 cursor-pointer">{th ? `สวมให้ ${wearer.name.split(' ')[0]}` : `Give to ${wearer.name.split(' ')[0]}`}</button>
                ) : selected.type === 'consumable' && !selected.battleUse ? (
                  <button type="button" onClick={() => { soundManager.playClick(); onUseItem(selected.id, who); }} className="pixel-btn-gold py-3 text-sm font-bold text-stone-950 cursor-pointer">{th ? `ใช้กับ ${wearer.name.split(' ')[0]}` : `Use on ${wearer.name.split(' ')[0]}`}</button>
                ) : (
                  <p className="text-sm text-stone-300">{selected.battleUse ? (th ? 'ใช้ได้เฉพาะตอนต่อสู้' : 'Only useful in battle') : selected.type === 'material' ? (th ? 'ใช้สร้างของที่ค่ายพัก' : 'For crafting at camp') : ''}</p>
                )}
              </>
            ) : <p className="py-6 text-center text-sm text-stone-300">{th ? 'เลือกของเพื่อดูว่าทำอะไรได้' : 'Choose something to see what it does.'}</p>}
          </aside>
        </div>
      </div>
    </div>
  );
};
