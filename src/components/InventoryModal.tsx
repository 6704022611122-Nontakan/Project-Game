import React, { useState } from 'react';
import { Item, ItemRarity, PlayerStats, Language } from '../types/game';
import { translations } from '../localization/translations';
import { soundManager } from '../audio/audioManager';
import { X, Shield, Swords, Sparkles, Heart, Droplet, Package } from 'lucide-react';
import { PixelItemRenderer } from './PixelItemRenderer';

interface InventoryModalProps {
  player: PlayerStats;
  inventory: Item[];
  language: Language;
  onClose: () => void;
  onUseItem: (itemId: string) => void;
  onEquipItem: (item: Item) => void;
  onUnequipItem: (type: 'weapon' | 'armor' | 'accessory') => void;
}

export const InventoryModal: React.FC<InventoryModalProps> = ({
  player,
  inventory,
  language,
  onClose,
  onUseItem,
  onEquipItem,
  onUnequipItem
}) => {
  const t = translations[language];
  const [selectedItem, setSelectedItem] = useState<Item | null>(inventory[0] || null);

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-sm animate-fade-in select-none">
      <div className="w-full max-w-4xl pixel-box-wood flex flex-col max-h-[90vh] overflow-hidden border-4 border-[#120803] relative shadow-2xl">
        <div className="pixel-rivet absolute top-2.5 left-2.5" />
        <div className="pixel-rivet absolute top-2.5 right-2.5" />
        <div className="pixel-rivet absolute bottom-2.5 left-2.5" />
        <div className="pixel-rivet absolute bottom-2.5 right-2.5" />

        {/* Modal Header - Heavy Carved Timber & Iron */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b-2 border-[#3d2414] bg-[#1a0f07]">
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
            className="pixel-btn text-xs px-2 py-1 bg-stone-900 text-stone-400 hover:text-white border border-stone-700 font-pixel"
          >
            ✕
          </button>
        </div>

        {/* Modal Body: Split between Grid and Item Detail */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 overflow-hidden">
          {/* Left 2 Cols: Equipment Slots + Item Grid */}
          <div className="md:col-span-2 p-4 sm:p-5 flex flex-col gap-4 overflow-y-auto border-r-2 border-[#3d2414] bg-[#140b05]/95">
            {/* Equipment Row */}
            <div>
              <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wider mb-2 font-pixel">
                {language === 'th' ? '⚔️ อุปกรณ์สวมใส่ประจำกาย:' : '⚔️ EQUIPPED GEAR:'}
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {/* Weapon Slot */}
                <div 
                  onClick={() => player.equippedWeapon && setSelectedItem(player.equippedWeapon)}
                  className={`p-2.5 border-2 flex flex-col gap-1 items-center justify-center text-center cursor-pointer transition ${
                    player.equippedWeapon ? getRarityColor(player.equippedWeapon.rarity) : 'border-dashed border-[#452712] bg-[#120803] text-stone-500'
                  }`}
                >
                  <span className="text-[10px] text-amber-300/80 uppercase font-bold font-pixel flex items-center gap-1">
                    <Swords className="w-3 h-3" /> Weapon
                  </span>
                  {player.equippedWeapon ? (
                    <>
                      <div className="w-8 h-8 flex items-center justify-center">
                        <PixelItemRenderer itemId={player.equippedWeapon.id} size={28} />
                      </div>
                      <span className="text-xs font-medium truncate w-full font-['Noto_Sans_Thai',sans-serif]">
                        {language === 'th' ? player.equippedWeapon.nameFallbackTh : player.equippedWeapon.nameFallbackEn}
                      </span>
                      <span className="text-[10px] text-amber-300 font-pixel">+{player.equippedWeapon.atkBonus} ATK</span>
                    </>
                  ) : (
                    <span className="text-[10px] italic font-pixel">{language === 'th' ? 'มือเปล่า' : 'Empty'}</span>
                  )}
                </div>

                {/* Armor Slot */}
                <div 
                  onClick={() => player.equippedArmor && setSelectedItem(player.equippedArmor)}
                  className={`p-2.5 border-2 flex flex-col gap-1 items-center justify-center text-center cursor-pointer transition ${
                    player.equippedArmor ? getRarityColor(player.equippedArmor.rarity) : 'border-dashed border-[#452712] bg-[#120803] text-stone-500'
                  }`}
                >
                  <span className="text-[10px] text-amber-300/80 uppercase font-bold font-pixel flex items-center gap-1">
                    <Shield className="w-3 h-3" /> Armor
                  </span>
                  {player.equippedArmor ? (
                    <>
                      <div className="w-8 h-8 flex items-center justify-center">
                        <PixelItemRenderer itemId={player.equippedArmor.id} size={28} />
                      </div>
                      <span className="text-xs font-medium truncate w-full font-['Noto_Sans_Thai',sans-serif]">
                        {language === 'th' ? player.equippedArmor.nameFallbackTh : player.equippedArmor.nameFallbackEn}
                      </span>
                      <span className="text-[10px] text-blue-300 font-pixel">+{player.equippedArmor.defBonus} DEF</span>
                    </>
                  ) : (
                    <span className="text-[10px] italic font-pixel">{language === 'th' ? 'ไม่มีเกราะ' : 'Empty'}</span>
                  )}
                </div>

                {/* Accessory Slot */}
                <div 
                  onClick={() => player.equippedAccessory && setSelectedItem(player.equippedAccessory)}
                  className={`p-2.5 border-2 flex flex-col gap-1 items-center justify-center text-center cursor-pointer transition ${
                    player.equippedAccessory ? getRarityColor(player.equippedAccessory.rarity) : 'border-dashed border-[#452712] bg-[#120803] text-stone-500'
                  }`}
                >
                  <span className="text-[10px] text-amber-300/80 uppercase font-bold font-pixel flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Relic
                  </span>
                  {player.equippedAccessory ? (
                    <>
                      <div className="w-8 h-8 flex items-center justify-center">
                        <PixelItemRenderer itemId={player.equippedAccessory.id} size={28} />
                      </div>
                      <span className="text-xs font-medium truncate w-full font-['Noto_Sans_Thai',sans-serif]">
                        {language === 'th' ? player.equippedAccessory.nameFallbackTh : player.equippedAccessory.nameFallbackEn}
                      </span>
                      <span className="text-[10px] text-cyan-300 font-pixel">Bonus</span>
                    </>
                  ) : (
                    <span className="text-[10px] italic font-pixel">{language === 'th' ? 'ไม่มีเครื่องราง' : 'Empty'}</span>
                  )}
                </div>
              </div>
            </div>

            {/* Bag Inventory Grid */}
            <div className="flex-1">
              <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wider mb-2 font-pixel">
                {language === 'th' ? '📦 สัมภาระในหีบ:' : '📦 CHEST ITEMS:'}
              </div>
              {inventory.length === 0 ? (
                <div className="p-8 pixel-panel bg-[#120803] border-2 border-[#3d2414] text-center text-stone-500 text-xs font-pixel">
                  {t.emptyInventory}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {inventory.map((item, idx) => {
                    const isSelected = selectedItem?.id === item.id;
                    const isEquipped = 
                      player.equippedWeapon?.id === item.id ||
                      player.equippedArmor?.id === item.id ||
                      player.equippedAccessory?.id === item.id;

                    return (
                      <button
                        key={`${item.id}-${idx}`}
                        onClick={() => {
                          soundManager.playClick();
                          setSelectedItem(item);
                        }}
                        className={`p-2.5 border-2 text-left transition flex flex-col justify-between gap-1.5 relative ${
                          isSelected ? 'ring-2 ring-amber-400 bg-amber-950/80' : 'bg-[#180f08]'
                        } ${getRarityColor(item.rarity)}`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="w-8 h-8 flex items-center justify-center">
                            <PixelItemRenderer itemId={item.id} size={28} />
                          </div>
                          {(item.quantity || 1) > 1 && (
                            <span className="px-1.5 py-0.2 bg-[#0d0703] text-[10px] font-pixel text-amber-300 border border-[#4a2b16]">
                              x{item.quantity}
                            </span>
                          )}
                          {isEquipped && (
                            <span className="px-1 py-0.2 bg-emerald-950 text-emerald-300 text-[8px] font-pixel border border-emerald-600">
                              EQUIPPED
                            </span>
                          )}
                        </div>

                        <div>
                          <div className="text-xs font-bold truncate text-amber-100 font-['Noto_Sans_Thai',sans-serif]">
                            {language === 'th' ? item.nameFallbackTh : item.nameFallbackEn}
                          </div>
                          <div className="text-[9px] text-stone-400 uppercase font-pixel mt-0.5">
                            {item.type}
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
          <div className="p-5 pixel-box-parchment flex flex-col justify-between overflow-y-auto">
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

                {/* Stat Modifiers */}
                <div className="bg-[#dfceaa] p-2.5 border-2 border-[#8c673d] flex flex-col gap-1 text-xs">
                  {selectedItem.atkBonus && (
                    <div className="flex items-center justify-between text-[#852d0c] font-pixel text-[11px] font-bold">
                      <span>{t.atk}:</span>
                      <span>+{selectedItem.atkBonus}</span>
                    </div>
                  )}
                  {selectedItem.defBonus && (
                    <div className="flex items-center justify-between text-[#1e3a8a] font-pixel text-[11px] font-bold">
                      <span>{t.def}:</span>
                      <span>+{selectedItem.defBonus}</span>
                    </div>
                  )}
                  {selectedItem.hpRestore && (
                    <div className="flex items-center justify-between text-[#991b1b] font-pixel text-[11px] font-bold">
                      <span>{language === 'th' ? 'ฟื้นฟู HP:' : 'Restores HP:'}</span>
                      <span>+{selectedItem.hpRestore}</span>
                    </div>
                  )}
                  {selectedItem.mpRestore && (
                    <div className="flex items-center justify-between text-[#0369a1] font-pixel text-[11px] font-bold">
                      <span>{language === 'th' ? 'ฟื้นฟู MP:' : 'Restores MP:'}</span>
                      <span>+{selectedItem.mpRestore}</span>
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
                      onUseItem(selectedItem.id);
                    }}
                    className="pixel-btn-wood w-full py-2.5 text-xs font-bold font-pixel"
                  >
                    ✨ {t.useItem}
                  </button>
                )}

                {(selectedItem.type === 'weapon' || selectedItem.type === 'armor' || selectedItem.type === 'accessory') && (
                  <button
                    onClick={() => {
                      soundManager.playClick();
                      onEquipItem(selectedItem);
                    }}
                    className="pixel-btn-gold w-full py-2.5 text-xs font-bold font-pixel"
                  >
                    ⚔️ {t.equipItem}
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
