import React, { useState } from 'react';
import { PlayerStats, Item, Language } from '../types/game';
import { GAME_ITEMS } from '../data/items';
import { PixelItemRenderer } from './PixelItemRenderer';
import { PixelIcon } from './PixelIcon';
import { soundManager } from '../audio/audioManager';
import { X, Shield, Sparkles, Hammer, Coins, ArrowUpRight, CheckCircle2, ChevronRight } from 'lucide-react';
import { handleModalWheel } from '../utils/scrollHelper';

interface EquipmentShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  player: PlayerStats;
  inventory: Item[];
  language: Language;
  reputation?: Record<string, number>;
  onPurchaseEquipment: (item: Item, equipImmediately: boolean) => void;
  onSellItem: (itemId: string, sellPrice: number) => void;
  onUpgradeEquipment?: (type: 'weapon' | 'armor') => void;
}

export const EquipmentShopModal: React.FC<EquipmentShopModalProps> = ({
  isOpen,
  onClose,
  player,
  inventory,
  language,
  reputation = {},
  onPurchaseEquipment,
  onSellItem,
  onUpgradeEquipment
}) => {
  const [activeTab, setActiveTab] = useState<'weapons' | 'armors' | 'accessories' | 'guild_armory' | 'contraband' | 'forge' | 'sell'>('weapons');
  const [selectedShopItem, setSelectedShopItem] = useState<Item | null>(null);
  const [selectedSellItem, setSelectedSellItem] = useState<Item | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  if (!isOpen) return null;
  const isTh = language === 'th';

  const villageRep = reputation.village ?? 0;
  const guildRep = reputation.guild ?? 0;
  const outlawsRep = reputation.outlaws ?? 0;

  const isGuildUnlocked = guildRep >= 20;
  const isContrabandUnlocked = outlawsRep >= 15;
  const isSyndicateHostile = outlawsRep < -10;
  const villageDiscount = villageRep >= 20;

  const showFeedback = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 3500);
  };

  // Curated shop catalog
  const weaponItems = [
    GAME_ITEMS['iron_sword'],
    GAME_ITEMS['steel_claymore'],
    GAME_ITEMS['silver_rapier'],
    GAME_ITEMS['war_hammer'],
    GAME_ITEMS['recurve_bow'],
    GAME_ITEMS['apprentice_staff'],
    GAME_ITEMS['arcane_wand'],
    GAME_ITEMS['rogue_daggers'],
    GAME_ITEMS['daggers_eclipse'],
    GAME_ITEMS['holy_flail'],
    GAME_ITEMS['aether_blade'],
    GAME_ITEMS['sunforged_halberd']
  ].filter(Boolean);

  const armorItems = [
    GAME_ITEMS['padded_armor'],
    GAME_ITEMS['leather_armor'],
    GAME_ITEMS['studded_leather'],
    GAME_ITEMS['steel_mail'],
    GAME_ITEMS['dwarven_plate'],
    GAME_ITEMS['archmage_robes'],
    GAME_ITEMS['aegis_cuirass'],
    GAME_ITEMS['iron_buckler'],
    GAME_ITEMS['kite_shield'],
    GAME_ITEMS['tower_bulwark']
  ].filter(Boolean);

  const accessoryItems = [
    GAME_ITEMS['lucky_charm'],
    GAME_ITEMS['ring_of_protection'],
    GAME_ITEMS['amulet_vitality'],
    GAME_ITEMS['boots_of_haste'],
    GAME_ITEMS['berserker_pendant'],
    GAME_ITEMS['aether_crystal_shard']
  ].filter(Boolean);

  const guildItems = [
    GAME_ITEMS['sunforged_halberd'],
    GAME_ITEMS['aether_blade'],
    GAME_ITEMS['aegis_cuirass'],
    GAME_ITEMS['tower_bulwark']
  ].filter(Boolean);

  const contrabandItems = [
    GAME_ITEMS['daggers_eclipse'],
    GAME_ITEMS['lucky_charm'],
    GAME_ITEMS['boots_of_haste'],
    GAME_ITEMS['berserker_pendant']
  ].filter(Boolean);

  const getShopList = () => {
    switch (activeTab) {
      case 'weapons': return weaponItems;
      case 'armors': return armorItems;
      case 'accessories': return accessoryItems;
      case 'guild_armory': return isGuildUnlocked ? guildItems : [];
      case 'contraband': return isContrabandUnlocked ? contrabandItems : [];
      default: return [];
    }
  };

  const sellableInventory = inventory.filter(i => i.type !== 'quest');

  // Forge Upgrade Cost
  const weaponUpgradeCost = 75 * (player.equippedWeapon ? 1 : 1);
  const armorUpgradeCost = 75 * (player.equippedArmor ? 1 : 1);

  const handleBuy = (item: Item, autoEquip: boolean) => {
    const finalPrice = Math.max(1, Math.round(item.price * (villageDiscount ? 0.9 : 1.0)));
    if (player.gold < finalPrice) {
      soundManager.playError();
      showFeedback(isTh ? 'ทองไม่เพียงพอสำหรับซื้อไอเทมนี้!' : 'Not enough gold coins!');
      return;
    }
    soundManager.playBuy();
    onPurchaseEquipment({ ...item, price: finalPrice }, autoEquip);
    showFeedback(
      isTh
        ? `ซื้อ ${item.nameFallbackTh} สำเร็จ! ${villageDiscount ? '(ลดราคา 10%)' : ''} ${autoEquip ? '(สวมใส่ทันที)' : ''}`
        : `Purchased ${item.nameFallbackEn}! ${villageDiscount ? '(10% Discount)' : ''} ${autoEquip ? '(Equipped)' : ''}`
    );
  };

  const handleSell = (item: Item) => {
    const sellValue = Math.max(2, Math.floor(item.price * 0.5));
    soundManager.playBuy();
    onSellItem(item.id, sellValue);
    setSelectedSellItem(null);
    showFeedback(
      isTh
        ? `ขาย ${item.nameFallbackTh} ได้รับ ${sellValue} เหรียญทอง!`
        : `Sold ${item.nameFallbackEn} for ${sellValue} gold!`
    );
  };

  return (
    <div 
      onWheel={handleModalWheel}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-sm animate-fade-in overflow-y-auto"
    >
      {/* Heavy Timber & Iron Forge Frame */}
      <div className="relative w-full max-w-4xl max-h-[92vh] flex flex-col bg-[#140c07] border-4 border-[#3a1d0d] shadow-[0_0_40px_rgba(0,0,0,0.9)] pixel-box-wood overflow-hidden text-stone-200 my-auto">
        {/* Pixel Rivets */}
        <div className="pixel-rivet absolute top-2 left-2 z-20" />
        <div className="pixel-rivet absolute top-2 right-2 z-20" />
        <div className="pixel-rivet absolute bottom-2 left-2 z-20" />
        <div className="pixel-rivet absolute bottom-2 right-2 z-20" />

        {/* Forge Header with animated embers */}
        <div className="relative px-5 py-4 border-b-2 border-[#3a1d0d] bg-gradient-to-r from-[#290f05] via-[#451806] to-[#290f05] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-none bg-[#120703] border-2 border-amber-600/80 flex items-center justify-center shadow-inner relative overflow-hidden">
              <span className="text-2xl animate-pulse">⚒️</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-pixel text-base sm:text-lg text-amber-300 font-bold tracking-wide">
                  {isTh ? 'โรงตีเหล็กและคลังแสงเอลเดอร์มัวร์' : 'ELDERMOOR ARMORY & FORGE'}
                </h3>
                <span className="text-[10px] px-1.5 py-0.5 bg-amber-950 text-amber-300 border border-amber-700 font-pixel">
                  {isTh ? 'ช่างตีเหล็กอัลดริก' : 'Master Aldric'}
                </span>
              </div>
              <p className="text-xs text-stone-400 font-serif italic mt-0.5">
                {isTh 
                  ? '"เหล็กกล้าที่ดี จะปกป้องชีพเจ้าจากเขี้ยวเล็บอสูรในเงามืด"' 
                  : '"Good cold steel between your ribs and a beast\'s claws is the difference between life and death."'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Player Gold Pouch */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#170a04] border-2 border-amber-600/80 rounded-none shadow">
              <Coins className="w-4 h-4 text-amber-400" />
              <span className="font-pixel text-sm text-amber-300 font-bold">{player.gold}</span>
              <span className="text-[10px] text-amber-400/80 font-pixel">{isTh ? 'ทอง' : 'Gold'}</span>
            </div>

            <button
              onClick={() => { soundManager.playClick(); onClose(); }}
              className="p-1.5 bg-stone-900 border-2 border-stone-700 hover:border-red-500 text-stone-400 hover:text-red-400 transition"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Feedback Banner */}
        {feedbackMsg && (
          <div className="bg-amber-950/90 border-b border-amber-600 px-4 py-1.5 text-xs text-amber-200 font-pixel flex items-center justify-between animate-fade-in">
            <span>✨ {feedbackMsg}</span>
            <span className="text-[10px] text-amber-400">OK</span>
          </div>
        )}

        {/* Current Equipped Stats HUD */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 px-4 py-2 bg-[#1b0d06] border-b border-[#3a1d0d] text-xs font-mono">
          <div className="flex items-center gap-2">
            <span className="text-stone-400">{isTh ? 'อาวุธปัจจุบัน:' : 'Weapon:'}</span>
            <span className="text-amber-300 font-bold truncate max-w-[120px]">
              {player.equippedWeapon ? (isTh ? player.equippedWeapon.nameFallbackTh : player.equippedWeapon.nameFallbackEn) : (isTh ? 'มือเปล่า' : 'None')}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-stone-400">{isTh ? 'ชุดเกราะ:' : 'Armor:'}</span>
            <span className="text-amber-300 font-bold truncate max-w-[120px]">
              {player.equippedArmor ? (isTh ? player.equippedArmor.nameFallbackTh : player.equippedArmor.nameFallbackEn) : (isTh ? 'ไม่มี' : 'None')}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-stone-400">ATK:</span>
            <span className="text-red-400 font-bold">{player.atk} (+{player.equippedWeapon?.atkBonus || 0})</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-stone-400">DEF / AC:</span>
            <span className="text-cyan-300 font-bold">{player.def} / {player.ac}</span>
          </div>
        </div>

        {/* Category Navigation Tabs */}
        <div className="flex border-b-2 border-[#3a1d0d] bg-[#120703] overflow-x-auto">
          {[
            { id: 'weapons', labelEn: 'Weapons', labelTh: 'อาวุธสงคราม', icon: '⚔️' },
            { id: 'armors', labelEn: 'Armor & Shields', labelTh: 'ชุดเกราะและโล่', icon: '🛡️' },
            { id: 'accessories', labelEn: 'Relics & Rings', labelTh: 'เครื่องรางและแหวน', icon: '💍' },
            { id: 'forge', labelEn: 'Forge & Upgrade', labelTh: 'หลอมตีบวกเกราะ/ดาบ', icon: '🔨' },
            { id: 'sell', labelEn: `Sell Loot (${sellableInventory.length})`, labelTh: `ขายไอเทม (${sellableInventory.length})`, icon: '💰' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                soundManager.playClick();
                setActiveTab(tab.id as any);
                setSelectedShopItem(null);
                setSelectedSellItem(null);
              }}
              className={`px-4 py-2.5 font-pixel text-xs sm:text-sm flex items-center gap-2 transition shrink-0 border-b-2 ${
                activeTab === tab.id
                  ? 'bg-[#291307] text-amber-300 border-amber-500 font-bold shadow-inner'
                  : 'bg-transparent text-stone-400 border-transparent hover:text-stone-200 hover:bg-[#1f0e06]'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{isTh ? tab.labelTh : tab.labelEn}</span>
            </button>
          ))}
        </div>

        {/* Main Content Area */}
        <div className="flex-1 min-h-0 flex flex-col md:grid md:grid-cols-12 p-3 gap-3 overflow-y-auto md:overflow-hidden touch-scroll overscroll-contain">
          {/* Left: Item Catalog List */}
          <div className="md:col-span-7 overflow-visible md:overflow-y-auto md:max-h-[56vh] pr-1 flex flex-col gap-2 min-h-0 touch-scroll">
            {activeTab === 'forge' ? (
              /* Forge & Upgrade Screen */
              <div className="flex flex-col gap-3">
                <div className="p-3 bg-[#1d0e07] border-2 border-[#451f0b] flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-amber-300 font-pixel text-sm font-bold">
                    <Hammer className="w-4 h-4 text-amber-400" />
                    <span>{isTh ? 'ตีบวกอาวุธประจำกาย (+1 ATK)' : 'Reinforce Equipped Weapon (+1 ATK)'}</span>
                  </div>
                  <p className="text-xs text-stone-300">
                    {isTh 
                      ? 'นำอาวุธที่กำลังสวมใส่มาตีเสริมความคมและหลอมเคลือบผิวใหม่ด้วยพลังเอเธอร์' 
                      : 'Hone the edge of your currently equipped blade or staff to boost attack power.'}
                  </p>
                  <div className="flex items-center justify-between mt-1 pt-2 border-t border-[#3a1d0d]">
                    <span className="text-xs font-mono text-stone-400">
                      {isTh ? 'ค่าตีบวก:' : 'Cost:'} <strong className="text-amber-300">{weaponUpgradeCost} {isTh ? 'เหรียญทอง' : 'Gold'}</strong>
                    </span>
                    <button
                      type="button"
                      disabled={player.gold < weaponUpgradeCost || !player.equippedWeapon}
                      onClick={() => {
                        if (onUpgradeEquipment) {
                          onUpgradeEquipment('weapon');
                          soundManager.playForge();
                          showFeedback(isTh ? 'ตีบวกอาวุธสำเร็จ! ATK เพิ่มขึ้น +1!' : 'Weapon successfully forged! +1 ATK!');
                        }
                      }}
                      className="px-3 py-1.5 bg-gradient-to-b from-amber-600 to-amber-800 hover:from-amber-500 hover:to-amber-700 text-stone-950 font-pixel text-xs font-bold border border-amber-300 disabled:opacity-40"
                    >
                      {isTh ? 'ตีบวกอาวุธ' : 'Upgrade Weapon'}
                    </button>
                  </div>
                </div>

                <div className="p-3 bg-[#1d0e07] border-2 border-[#451f0b] flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-cyan-300 font-pixel text-sm font-bold">
                    <Shield className="w-4 h-4 text-cyan-400" />
                    <span>{isTh ? 'เสริมความหนาชุดเกราะ (+1 DEF)' : 'Reinforce Equipped Armor (+1 DEF)'}</span>
                  </div>
                  <p className="text-xs text-stone-300">
                    {isTh 
                      ? 'เพิ่มหมุดยึด เสริมห่วงโซ่เหล็ก และเคลือบน้ำมันกันสนิมเพื่อการป้องกันที่เหนียวแน่นยิ่งขึ้น' 
                      : 'Reinforce the joints and weave extra tempered rings to increase deflection rating.'}
                  </p>
                  <div className="flex items-center justify-between mt-1 pt-2 border-t border-[#3a1d0d]">
                    <span className="text-xs font-mono text-stone-400">
                      {isTh ? 'ค่าตีบวก:' : 'Cost:'} <strong className="text-amber-300">{armorUpgradeCost} {isTh ? 'เหรียญทอง' : 'Gold'}</strong>
                    </span>
                    <button
                      type="button"
                      disabled={player.gold < armorUpgradeCost || !player.equippedArmor}
                      onClick={() => {
                        if (onUpgradeEquipment) {
                          onUpgradeEquipment('armor');
                          soundManager.playForge();
                          showFeedback(isTh ? 'ตีบวกชุดเกราะสำเร็จ! DEF เพิ่มขึ้น +1!' : 'Armor successfully reinforced! +1 DEF!');
                        }
                      }}
                      className="px-3 py-1.5 bg-gradient-to-b from-cyan-600 to-cyan-800 hover:from-cyan-500 hover:to-cyan-700 text-stone-950 font-pixel text-xs font-bold border border-cyan-300 disabled:opacity-40"
                    >
                      {isTh ? 'เสริมเกราะ' : 'Upgrade Armor'}
                    </button>
                  </div>
                </div>
              </div>
            ) : activeTab === 'sell' ? (
              /* Sell Inventory Screen */
              sellableInventory.length === 0 ? (
                <div className="p-8 text-center text-stone-500 font-pixel text-xs">
                  {isTh ? 'ไม่มีไอเทมในกระเป๋าที่สามารถขายได้' : 'No sellable items in your inventory.'}
                </div>
              ) : (
                sellableInventory.map((item, idx) => {
                  const isSelected = selectedSellItem?.id === item.id;
                  const sellPrice = Math.max(2, Math.floor(item.price * 0.5));
                  return (
                    <div
                      key={`${item.id}-${idx}`}
                      onClick={() => { soundManager.playClick(); setSelectedSellItem(item); }}
                      className={`p-2.5 border-2 transition cursor-pointer flex items-center justify-between ${
                        isSelected 
                          ? 'bg-[#3d1808] border-amber-400 shadow' 
                          : 'bg-[#1a0c06] border-[#361708] hover:border-amber-700'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-[#100603] border border-stone-700 flex items-center justify-center shrink-0">
                          <PixelItemRenderer itemId={item.id} type={item.type} size={32} />
                        </div>
                        <div>
                          <h4 className="font-pixel text-xs text-stone-100 font-bold">
                            {isTh ? item.nameFallbackTh : item.nameFallbackEn}
                          </h4>
                          <span className="text-[10px] text-stone-400 font-mono capitalize">
                            {item.type} {item.quantity && item.quantity > 1 ? `x${item.quantity}` : ''}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-amber-400 font-pixel text-xs font-bold">
                          +{sellPrice} G
                        </span>
                        <ChevronRight className="w-4 h-4 text-stone-500" />
                      </div>
                    </div>
                  );
                })
              )
            ) : (
              /* Shop Items List */
              getShopList().map((item) => {
                const isSelected = selectedShopItem?.id === item.id;
                const canAfford = player.gold >= item.price;
                return (
                  <div
                    key={item.id}
                    onClick={() => { soundManager.playClick(); setSelectedShopItem(item); }}
                    className={`p-2.5 border-2 transition cursor-pointer flex items-center justify-between ${
                      isSelected 
                        ? 'bg-[#3d1808] border-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.3)]' 
                        : 'bg-[#1a0c06] border-[#361708] hover:border-amber-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-[#100603] border border-stone-700 flex items-center justify-center shrink-0">
                        <PixelItemRenderer itemId={item.id} type={item.type} size={32} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-pixel text-xs text-stone-100 font-bold">
                            {isTh ? item.nameFallbackTh : item.nameFallbackEn}
                          </h4>
                          {item.rarity && item.rarity !== 'common' && (
                            <span className={`text-[9px] px-1 py-0.2 border uppercase font-mono ${
                              item.rarity === 'mythic' ? 'border-amber-400 text-amber-300 bg-amber-950' :
                              item.rarity === 'rare' ? 'border-purple-400 text-purple-300 bg-purple-950' :
                              'border-blue-400 text-blue-300 bg-blue-950'
                            }`}>
                              {item.rarity}
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-stone-400 font-mono flex items-center gap-2 mt-0.5">
                          {item.atkBonus && <span className="text-red-400 font-bold">+{item.atkBonus} ATK</span>}
                          {item.defBonus && <span className="text-cyan-400 font-bold">+{item.defBonus} DEF</span>}
                          {item.hpRestore && <span className="text-emerald-400">+{item.hpRestore} HP</span>}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`font-pixel text-xs font-bold ${canAfford ? 'text-amber-300' : 'text-stone-500'}`}>
                        {item.price} G
                      </span>
                      <ChevronRight className="w-4 h-4 text-stone-500" />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Right: Item Detail & Action Inspection Forge */}
          <div className="md:col-span-5 bg-[#170a04] border-2 border-[#3a1d0d] p-3 flex flex-col justify-between overflow-visible md:overflow-y-auto md:max-h-[56vh] min-h-0 touch-scroll">
            {activeTab === 'sell' ? (
              selectedSellItem ? (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 bg-[#100603] border-2 border-stone-700 flex items-center justify-center shrink-0">
                      <PixelItemRenderer itemId={selectedSellItem.id} type={selectedSellItem.type} size={48} />
                    </div>
                    <div>
                      <h4 className="font-pixel text-sm text-stone-100 font-bold">
                        {isTh ? selectedSellItem.nameFallbackTh : selectedSellItem.nameFallbackEn}
                      </h4>
                      <p className="text-[10px] text-stone-400 font-mono capitalize">{selectedSellItem.type}</p>
                    </div>
                  </div>

                  <p className="text-xs text-stone-300 font-serif leading-relaxed">
                    {isTh ? selectedSellItem.descFallbackTh : selectedSellItem.descFallbackEn}
                  </p>

                  <div className="p-2.5 bg-[#241006] border border-[#48200b] text-xs font-mono flex items-center justify-between">
                    <span className="text-stone-400">{isTh ? 'ราคาเสนอซื้อจากช่าง:' : 'Offer Value:'}</span>
                    <span className="text-amber-400 font-bold text-sm">
                      {Math.max(2, Math.floor(selectedSellItem.price * 0.5))} Gold
                    </span>
                  </div>

                  <button
                    onClick={() => handleSell(selectedSellItem)}
                    className="w-full py-2 bg-gradient-to-b from-amber-600 to-amber-800 hover:from-amber-500 text-stone-950 font-pixel text-xs font-bold border border-amber-300 mt-2"
                  >
                    💰 {isTh ? 'ขายไอเทมนี้ทันที' : 'Sell This Item'}
                  </button>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-4 text-stone-500 font-pixel text-xs">
                  <Coins className="w-8 h-8 mb-2 opacity-50 text-amber-500" />
                  <span>{isTh ? 'เลือกไอเทมจากรายการทางซ้ายเพื่อขาย' : 'Select an item from the left list to sell.'}</span>
                </div>
              )
            ) : selectedShopItem ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 bg-[#100603] border-2 border-amber-600/70 flex items-center justify-center shrink-0">
                    <PixelItemRenderer itemId={selectedShopItem.id} type={selectedShopItem.type} size={48} />
                  </div>
                  <div>
                    <h4 className="font-pixel text-sm text-amber-300 font-bold">
                      {isTh ? selectedShopItem.nameFallbackTh : selectedShopItem.nameFallbackEn}
                    </h4>
                    <span className="text-[10px] text-stone-400 font-mono capitalize">
                      {selectedShopItem.type} • {selectedShopItem.rarity || 'common'}
                    </span>
                  </div>
                </div>

                {/* Lore / Description */}
                <p className="text-xs text-stone-300 font-serif leading-relaxed italic border-l-2 border-amber-700/60 pl-2">
                  {isTh ? selectedShopItem.descFallbackTh : selectedShopItem.descFallbackEn}
                </p>

                {/* Stat Comparison */}
                <div className="p-2.5 bg-[#241006] border border-[#48200b] text-xs font-mono flex flex-col gap-1.5">
                  <div className="text-[10px] text-amber-400 font-pixel uppercase font-bold">
                    {isTh ? 'เปรียบเทียบค่าพลัง' : 'STAT COMPARISON'}
                  </div>
                  {selectedShopItem.atkBonus !== undefined && (
                    <div className="flex items-center justify-between">
                      <span className="text-stone-400">ATK:</span>
                      <span className="text-red-400 font-bold">
                        +{selectedShopItem.atkBonus} 
                        {player.equippedWeapon && (
                          <span className="text-stone-400 text-[10px] ml-1">
                            (Current: +{player.equippedWeapon.atkBonus || 0})
                          </span>
                        )}
                      </span>
                    </div>
                  )}
                  {selectedShopItem.defBonus !== undefined && (
                    <div className="flex items-center justify-between">
                      <span className="text-stone-400">DEF:</span>
                      <span className="text-cyan-400 font-bold">
                        +{selectedShopItem.defBonus}
                        {player.equippedArmor && (
                          <span className="text-stone-400 text-[10px] ml-1">
                            (Current: +{player.equippedArmor.defBonus || 0})
                          </span>
                        )}
                      </span>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col gap-2 mt-2">
                  <button
                    disabled={player.gold < selectedShopItem.price}
                    onClick={() => handleBuy(selectedShopItem, true)}
                    className="w-full py-2 bg-gradient-to-b from-amber-600 to-amber-800 hover:from-amber-500 text-stone-950 font-pixel text-xs font-bold border border-amber-300 flex items-center justify-center gap-1.5 disabled:opacity-40"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      {isTh 
                        ? `ซื้อและสวมใส่ทันที (${selectedShopItem.price} G)` 
                        : `Buy & Equip Now (${selectedShopItem.price} G)`}
                    </span>
                  </button>

                  <button
                    disabled={player.gold < selectedShopItem.price}
                    onClick={() => handleBuy(selectedShopItem, false)}
                    className="w-full py-1.5 bg-[#2d1408] hover:bg-[#3d1d0c] text-stone-200 font-pixel text-[11px] border border-[#52250d] disabled:opacity-40"
                  >
                    {isTh ? 'ซื้อเก็บใส่กระเป๋า' : 'Buy to Inventory'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-4 text-stone-500 font-pixel text-xs">
                <Hammer className="w-8 h-8 mb-2 opacity-40 text-amber-500" />
                <span>{isTh ? 'เลือกไอเทมจากรายการเพื่อตรวจดูคุณสมบัติ' : 'Select an item from the armory catalog to inspect its stats.'}</span>
              </div>
            )}
          </div>
        </div>

        {/* Forge Footer Notice */}
        <div className="px-4 py-2 border-t border-[#3a1d0d] bg-[#0f0502] flex items-center justify-between text-[11px] text-stone-500 font-mono">
          <span>{isTh ? 'คลังแสงแห่งเอลเดอร์มัวร์ • สินค้าอัปเกรดมาตรฐานกองทัพ' : 'Eldermoor Royal Smithy • Masterwork Military Grade Craft'}</span>
          <span className="text-amber-400 font-pixel">CHRONICLES OF AETHERIA</span>
        </div>
      </div>
    </div>
  );
};
