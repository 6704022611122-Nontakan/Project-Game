import React, { useState } from 'react';
import { Item, ItemRarity, PlayerStats, Companion, Language } from '../types/game';
import { translations } from '../localization/translations';
import { soundManager } from '../audio/audioManager';
import { X, Shield, Swords, Sparkles, Heart, Droplet, Package, UserCheck, ShieldAlert } from 'lucide-react';
import { PixelItemRenderer } from './PixelItemRenderer';
import { handleModalWheel } from '../utils/scrollHelper';

interface InventoryModalProps {
  player: PlayerStats;
  party?: Companion[];
  inventory: Item[];
  language: Language;
  initialCharacterId?: string;
  onClose: () => void;
  onUseItem: (itemId: string, targetCharacterId?: string) => void;
  onEquipItem: (item: Item, targetCharacterId?: string) => void;
  onUnequipItem: (type: 'weapon' | 'armor' | 'accessory', targetCharacterId?: string) => void;
}

export const InventoryModal: React.FC<InventoryModalProps> = ({
  player,
  party = [],
  inventory,
  language,
  initialCharacterId = 'player',
  onClose,
  onUseItem,
  onEquipItem,
  onUnequipItem
}) => {
  const t = translations[language];
  const [selectedItem, setSelectedItem] = useState<Item | null>(inventory[0] || null);
  const [selectedCharId, setSelectedCharId] = useState<string>(initialCharacterId);

  const characterList = [
    { id: 'player', name: player.name, portrait: player.portrait, classId: player.classId, level: player.level, char: player },
    ...party.map(c => ({ id: c.id, name: c.name, portrait: c.portrait, classId: c.classId, level: c.level, char: c }))
  ];

  const activeCharEntry = characterList.find(c => c.id === selectedCharId) || characterList[0];
  const activeChar = activeCharEntry.char;

  const getRarityColor = (rarity: ItemRarity) => {
    switch (rarity) {
      case 'mythic': return 'border-cyan-400 text-cyan-300 shadow-[0_0_15px_#22d3ee] bg-cyan-950/40';
      case 'legendary': return 'border-amber-400 text-amber-300 shadow-[0_0_15px_#f59e0b] bg-amber-950/40';
      case 'epic': return 'border-purple-400 text-purple-300 shadow-[0_0_12px_#a855f7] bg-purple-950/40';
      case 'rare': return 'border-blue-400 text-blue-300 shadow-[0_0_10px_#3b82f6] bg-blue-950/40';
      case 'uncommon': return 'border-emerald-400 text-emerald-300 bg-emerald-950/40';
      default: return 'border-slate-700 text-slate-300 bg-slate-900/60';
    }
  };

  const getRarityLabel = (rarity: ItemRarity) => {
    switch (rarity) {
      case 'mythic': return t.rarityMythic;
      case 'legendary': return t.rarityLegendary;
      case 'epic': return t.rarityEpic;
      case 'rare': return t.rarityRare;
      case 'uncommon': return t.rarityUncommon;
      default: return t.rarityCommon;
    }
  };

  return (
    <div 
      onWheel={handleModalWheel}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/85 backdrop-blur-sm animate-fade-in overflow-y-auto"
    >
      <div className="w-full max-w-4xl pixel-box-wood flex flex-col max-h-[92vh] overflow-hidden border-4 border-[#120803] relative shadow-2xl my-auto">
        <div className="pixel-rivet absolute top-2.5 left-2.5" />
        <div className="pixel-rivet absolute top-2.5 right-2.5" />
        <div className="pixel-rivet absolute bottom-2.5 left-2.5" />
        <div className="pixel-rivet absolute bottom-2.5 right-2.5" />

        {/* Modal Header - Heavy Carved Timber & Iron */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3 sm:py-3.5 border-b-2 border-[#3d2414] bg-[#1a0f07] shrink-0">
          <div className="flex items-center gap-2.5">
            <Package className="w-5 h-5 text-amber-400" />
            <h2 className="text-sm sm:text-base font-bold text-amber-200 font-pixel uppercase tracking-wider">
              {language === 'th' ? '✦ หีบสัมภาระ & คลังสรรพาวุธ ✦' : '✦ ARMORY & CHEST INVENTORY ✦'}
            </h2>
            <span className="text-[10px] text-amber-300/80 font-pixel">
              ({inventory.length} {language === 'th' ? 'ชิ้น' : 'items'})
            </span>
          </div>
          <button
            onClick={() => { soundManager.playClick(); onClose(); }}
            className="pixel-btn text-xs px-2 py-1 bg-stone-900 text-stone-400 hover:text-white border border-stone-700 font-pixel cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Character Selector Tabs for Gear Management */}
        <div className="flex items-center gap-1.5 px-4 py-2 bg-[#0f0703] border-b border-[#3d2414] overflow-x-auto shrink-0 touch-scroll">
          <span className="text-[10px] font-pixel text-amber-400/80 uppercase tracking-wider mr-1 shrink-0">
            {language === 'th' ? 'ผู้สวมใส่:' : 'Manage Gear For:'}
          </span>
          {characterList.map(c => {
            const isSelected = c.id === selectedCharId;
            return (
              <button
                key={c.id}
                onClick={() => { soundManager.playClick(); setSelectedCharId(c.id); }}
                className={`px-3 py-1 text-xs font-pixel flex items-center gap-1.5 border transition shrink-0 ${
                  isSelected
                    ? 'bg-amber-800 text-amber-100 border-amber-400 shadow-md font-bold'
                    : 'bg-stone-950 text-stone-400 border-stone-800 hover:border-amber-700 hover:text-stone-200'
                }`}
              >
                <span>{c.portrait}</span>
                <span>{c.name.split(' ')[0]}</span>
                <span className="text-[9px] opacity-75 font-mono">Lv.{c.level}</span>
              </button>
            );
          })}
        </div>

        {/* Modal Body: Split between Grid and Item Detail */}
        <div className="flex-1 min-h-0 flex flex-col md:grid md:grid-cols-3 overflow-y-auto md:overflow-hidden touch-scroll overscroll-contain">
          {/* Left 2 Cols: Equipment Slots + Item Grid */}
          <div className="md:col-span-2 p-3.5 sm:p-5 flex flex-col gap-4 overflow-visible md:overflow-y-auto md:max-h-full min-h-0 border-r-2 border-[#3d2414] bg-[#140b05]/95 touch-scroll">
            {/* Equipment Row for Active Character */}
            <div className="p-3 bg-[#1a0c05] border border-[#4a2612] rounded">
              <div className="flex items-center justify-between text-[11px] font-bold text-amber-300 uppercase tracking-wider mb-2 font-pixel">
                <span className="flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-amber-400" />
                  <span>{language === 'th' ? `อุปกรณ์ของ ${activeChar.name}:` : `GEAR EQUIPPED BY ${activeChar.name.toUpperCase()}:`}</span>
                </span>
                <span className="text-[10px] text-stone-400 font-mono">
                  ATK: <strong className="text-amber-300">{activeChar.atk}</strong> • AC: <strong className="text-blue-300">{activeChar.ac}</strong>
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {/* Weapon Slot */}
                <div className={`p-2.5 border-2 flex flex-col gap-1 items-center justify-between text-center relative ${
                  activeChar.equippedWeapon ? getRarityColor(activeChar.equippedWeapon.rarity) : 'border-dashed border-[#452712] bg-[#120803] text-stone-500'
                }`}>
                  <span className="text-[10px] text-amber-300/80 uppercase font-bold font-pixel flex items-center gap-1">
                    <Swords className="w-3 h-3" /> Weapon
                  </span>
                  {activeChar.equippedWeapon ? (
                    <>
                      <div 
                        onClick={() => setSelectedItem(activeChar.equippedWeapon!)}
                        className="cursor-pointer flex flex-col items-center gap-0.5 w-full"
                      >
                        <div className="w-8 h-8 flex items-center justify-center">
                          <PixelItemRenderer itemId={activeChar.equippedWeapon.id} size={28} />
                        </div>
                        <span className="text-xs font-medium truncate w-full font-['Noto_Sans_Thai',sans-serif]">
                          {language === 'th' ? activeChar.equippedWeapon.nameFallbackTh : activeChar.equippedWeapon.nameFallbackEn}
                        </span>
                        <span className="text-[10px] text-amber-300 font-pixel">+{activeChar.equippedWeapon.atkBonus} ATK</span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          soundManager.playClick();
                          onUnequipItem('weapon', selectedCharId);
                        }}
                        className="mt-1 text-[9px] px-2 py-0.5 bg-red-950/80 hover:bg-red-900 border border-red-700 text-red-200 font-pixel w-full cursor-pointer"
                      >
                        {language === 'th' ? 'ถอดออก' : 'Unequip'}
                      </button>
                    </>
                  ) : (
                    <span className="text-[10px] italic font-pixel py-3">{language === 'th' ? 'มือเปล่า' : 'Empty'}</span>
                  )}
                </div>

                {/* Armor Slot */}
                <div className={`p-2.5 border-2 flex flex-col gap-1 items-center justify-between text-center relative ${
                  activeChar.equippedArmor ? getRarityColor(activeChar.equippedArmor.rarity) : 'border-dashed border-[#452712] bg-[#120803] text-stone-500'
                }`}>
                  <span className="text-[10px] text-amber-300/80 uppercase font-bold font-pixel flex items-center gap-1">
                    <Shield className="w-3 h-3" /> Armor
                  </span>
                  {activeChar.equippedArmor ? (
                    <>
                      <div 
                        onClick={() => setSelectedItem(activeChar.equippedArmor!)}
                        className="cursor-pointer flex flex-col items-center gap-0.5 w-full"
                      >
                        <div className="w-8 h-8 flex items-center justify-center">
                          <PixelItemRenderer itemId={activeChar.equippedArmor.id} size={28} />
                        </div>
                        <span className="text-xs font-medium truncate w-full font-['Noto_Sans_Thai',sans-serif]">
                          {language === 'th' ? activeChar.equippedArmor.nameFallbackTh : activeChar.equippedArmor.nameFallbackEn}
                        </span>
                        <span className="text-[10px] text-blue-300 font-pixel">
                          +{activeChar.equippedArmor.defBonus || activeChar.equippedArmor.acBonus} DEF
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          soundManager.playClick();
                          onUnequipItem('armor', selectedCharId);
                        }}
                        className="mt-1 text-[9px] px-2 py-0.5 bg-red-950/80 hover:bg-red-900 border border-red-700 text-red-200 font-pixel w-full cursor-pointer"
                      >
                        {language === 'th' ? 'ถอดออก' : 'Unequip'}
                      </button>
                    </>
                  ) : (
                    <span className="text-[10px] italic font-pixel py-3">{language === 'th' ? 'ไม่มีเกราะ' : 'Empty'}</span>
                  )}
                </div>

                {/* Accessory Slot */}
                <div className={`p-2.5 border-2 flex flex-col gap-1 items-center justify-between text-center relative ${
                  activeChar.equippedAccessory ? getRarityColor(activeChar.equippedAccessory.rarity) : 'border-dashed border-[#452712] bg-[#120803] text-stone-500'
                }`}>
                  <span className="text-[10px] text-amber-300/80 uppercase font-bold font-pixel flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Relic
                  </span>
                  {activeChar.equippedAccessory ? (
                    <>
                      <div 
                        onClick={() => setSelectedItem(activeChar.equippedAccessory!)}
                        className="cursor-pointer flex flex-col items-center gap-0.5 w-full"
                      >
                        <div className="w-8 h-8 flex items-center justify-center">
                          <PixelItemRenderer itemId={activeChar.equippedAccessory.id} size={28} />
                        </div>
                        <span className="text-xs font-medium truncate w-full font-['Noto_Sans_Thai',sans-serif]">
                          {language === 'th' ? activeChar.equippedAccessory.nameFallbackTh : activeChar.equippedAccessory.nameFallbackEn}
                        </span>
                        <span className="text-[10px] text-purple-300 font-pixel">Accessory</span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          soundManager.playClick();
                          onUnequipItem('accessory', selectedCharId);
                        }}
                        className="mt-1 text-[9px] px-2 py-0.5 bg-red-950/80 hover:bg-red-900 border border-red-700 text-red-200 font-pixel w-full cursor-pointer"
                      >
                        {language === 'th' ? 'ถอดออก' : 'Unequip'}
                      </button>
                    </>
                  ) : (
                    <span className="text-[10px] italic font-pixel py-3">{language === 'th' ? 'ไม่มีเครื่องประดับ' : 'Empty'}</span>
                  )}
                </div>
              </div>
            </div>

            {/* Inventory Item Grid */}
            <div>
              <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wider mb-2 font-pixel">
                {language === 'th' ? '📦 สัมภาระทั้งหมดในหีบ:' : '📦 INVENTORY BAG:'}
              </div>

              {inventory.length === 0 ? (
                <div className="p-8 border-2 border-dashed border-[#452712] text-center text-stone-500 text-xs font-pixel">
                  {language === 'th' ? 'หีบสัมภาระว่างเปล่า' : 'Inventory is completely empty.'}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                  {inventory.map((item, idx) => {
                    const isSelected = selectedItem?.id === item.id;

                    return (
                      <button
                        key={`${item.id}-${idx}`}
                        type="button"
                        onClick={() => {
                          soundManager.playClick();
                          setSelectedItem(item);
                        }}
                        className={`p-2.5 border-2 text-left transition flex flex-col justify-between gap-1.5 relative group cursor-pointer ${
                          isSelected
                            ? 'ring-2 ring-amber-400 border-amber-300 bg-[#3b200e] shadow-lg translate-y-[-1px]'
                            : `${getRarityColor(item.rarity)} hover:border-amber-400 hover:bg-[#261307]`
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <div className="w-8 h-8 flex items-center justify-center bg-black/40 border border-stone-800 rounded">
                            <PixelItemRenderer itemId={item.id} size={28} />
                          </div>
                          {(item.quantity || 1) > 1 && (
                            <span className="font-mono text-xs text-amber-300 font-bold bg-black/60 px-1.5 py-0.5 border border-stone-700">
                              x{item.quantity}
                            </span>
                          )}
                        </div>

                        <div>
                          <div className="text-xs font-bold truncate text-amber-100 font-['Noto_Sans_Thai',sans-serif]">
                            {language === 'th' ? item.nameFallbackTh : item.nameFallbackEn}
                          </div>
                          <div className="text-[9px] text-stone-400 uppercase font-pixel mt-0.5 flex items-center justify-between">
                            <span>{item.type}</span>
                            {item.atkBonus && <span className="text-red-400">+{item.atkBonus} ATK</span>}
                            {item.defBonus && <span className="text-blue-400">+{item.defBonus} DEF</span>}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right Col: Selected Item Detailed Inspector (Aged Parchment Scroll Window) */}
          <div className="p-5 pixel-box-parchment flex flex-col justify-between overflow-visible md:overflow-y-auto md:max-h-full min-h-0 touch-scroll">
            {selectedItem ? (
              <div className="flex flex-col gap-3.5 text-left">
                <div className="flex items-center gap-3">
                  <div className={`w-14 h-14 border-2 flex items-center justify-center p-1 shadow shrink-0 bg-[#f5ede0] ${getRarityColor(selectedItem.rarity)}`}>
                    <PixelItemRenderer itemId={selectedItem.id} size={42} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#2d180d] font-['Cinzel',serif] leading-tight">
                      {language === 'th' ? selectedItem.nameFallbackTh : selectedItem.nameFallbackEn}
                    </h3>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 border inline-block mt-1 font-pixel text-[#4a2e16]" style={{ borderColor: 'currentColor' }}>
                      {getRarityLabel(selectedItem.rarity)}
                    </span>
                  </div>
                </div>

                {/* Stats Matrix */}
                <div className="p-2.5 bg-[#dfceaa] border border-[#a17849] flex flex-col gap-1 text-xs">
                  {selectedItem.atkBonus && (
                    <div className="flex items-center justify-between text-red-900 font-pixel">
                      <span>{language === 'th' ? 'โบนัสพลังโจมตี:' : 'ATK Bonus:'}</span>
                      <span className="font-bold font-mono text-sm">+{selectedItem.atkBonus} ATK</span>
                    </div>
                  )}
                  {selectedItem.defBonus && (
                    <div className="flex items-center justify-between text-blue-900 font-pixel">
                      <span>{language === 'th' ? 'โบนัสพลังป้องกัน:' : 'DEF Bonus:'}</span>
                      <span className="font-bold font-mono text-sm">+{selectedItem.defBonus} DEF</span>
                    </div>
                  )}
                  {selectedItem.acBonus && (
                    <div className="flex items-center justify-between text-indigo-900 font-pixel">
                      <span>{language === 'th' ? 'ระดับเกราะป้องกัน:' : 'AC Bonus:'}</span>
                      <span className="font-bold font-mono text-sm">+{selectedItem.acBonus} AC</span>
                    </div>
                  )}
                  {selectedItem.hpRestore && (
                    <div className="flex items-center justify-between text-emerald-900 font-pixel">
                      <span>{language === 'th' ? 'ฟื้นฟู HP:' : 'Restore HP:'}</span>
                      <span className="font-bold font-mono text-sm">+{selectedItem.hpRestore} HP</span>
                    </div>
                  )}
                  {selectedItem.mpRestore && (
                    <div className="flex items-center justify-between text-cyan-900 font-pixel">
                      <span>{language === 'th' ? 'ฟื้นฟู MP:' : 'Restore MP:'}</span>
                      <span className="font-bold font-mono text-sm">+{selectedItem.mpRestore} MP</span>
                    </div>
                  )}
                  {selectedItem.revivesDowned && (
                    <div className="flex items-center justify-between text-amber-900 font-pixel font-bold">
                      <span>{language === 'th' ? 'ชุบชีวิต:' : 'Resurrection:'}</span>
                      <span>✨ {language === 'th' ? 'ฟื้นคืนชีพ' : 'Revives Downed'}</span>
                    </div>
                  )}
                  {selectedItem.price > 0 && (
                    <div className="flex items-center justify-between text-[#573618] font-pixel text-[10px]">
                      <span>{language === 'th' ? 'มูลค่า:' : 'Value:'}</span>
                      <span>{selectedItem.price} Gold</span>
                    </div>
                  )}
                </div>

                {/* Description */}
                <div>
                  <div className="text-[10px] font-bold text-[#5c371d] uppercase font-pixel tracking-wider mb-1">
                    {t.itemEffect}
                  </div>
                  <p className="text-xs text-[#2b190e] leading-relaxed font-['Noto_Sans_Thai',sans-serif]">
                    {language === 'th' ? selectedItem.descFallbackTh : selectedItem.descFallbackEn}
                  </p>
                </div>

                {/* Ancient Lore */}
                {(selectedItem.loreEn || selectedItem.loreTh) && (
                  <div className="p-2.5 bg-[#dfceaa] border border-[#a17849]">
                    <div className="text-[10px] font-bold text-[#733f17] uppercase tracking-wider mb-1 flex items-center gap-1 font-pixel">
                      <span>📜</span>
                      <span>{t.itemLore}</span>
                    </div>
                    <p className="text-[11px] italic text-[#4a2e16] leading-relaxed font-['Noto_Sans_Thai',sans-serif]">
                      "{language === 'th' ? selectedItem.loreTh : selectedItem.loreEn}"
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center text-[#5c371d] text-xs py-10 font-pixel">
                {language === 'th' ? 'เลือกไอเทมเพื่อตรวจสอบข้อมูล' : 'Select an item to inspect.'}
              </div>
            )}

            {/* Action Buttons */}
            {selectedItem && (
              <div className="pt-3 border-t-2 border-[#8c673d] flex flex-col gap-2">
                {selectedItem.type === 'consumable' && (
                  <button
                    onClick={() => {
                      soundManager.playClick();
                      onUseItem(selectedItem.id, selectedCharId);
                    }}
                    className="pixel-btn-wood w-full py-2.5 text-xs font-bold font-pixel cursor-pointer"
                  >
                    ✨ {language === 'th' ? `ใช้กับ ${activeChar.name}` : `Use on ${activeChar.name}`}
                  </button>
                )}

                {(selectedItem.type === 'weapon' || selectedItem.type === 'armor' || selectedItem.type === 'accessory') && (
                  <button
                    onClick={() => {
                      soundManager.playClick();
                      onEquipItem(selectedItem, selectedCharId);
                    }}
                    className="pixel-btn-gold w-full py-2.5 text-xs font-bold font-pixel cursor-pointer"
                  >
                    ⚔️ {language === 'th' ? `สวมใส่ให้ ${activeChar.name}` : `Equip to ${activeChar.name}`}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
