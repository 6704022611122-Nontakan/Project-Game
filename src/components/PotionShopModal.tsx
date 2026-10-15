import React, { useState } from 'react';
import { Item, Language } from '../types/game';
import { GAME_ITEMS } from '../data/items';
import { soundManager } from '../audio/audioManager';
import { PixelItemRenderer } from './PixelItemRenderer';
import { X, Sparkles, Check, AlertCircle } from 'lucide-react';
import { handleModalWheel } from '../utils/scrollHelper';

interface PotionShopModalProps {
  playerGold: number;
  language: Language;
  reputation?: Record<string, number>;
  onBuyItem: (itemId: string, quantity: number, totalCost: number) => boolean;
  onClose: () => void;
}

export const POTION_SHOP_CATALOG: { itemId: string; basePrice: number }[] = [
  { itemId: 'health_potion', basePrice: 15 },
  { itemId: 'greater_health_potion', basePrice: 38 },
  { itemId: 'mana_potion', basePrice: 20 },
  { itemId: 'greater_mana_potion', basePrice: 45 },
  { itemId: 'antidote', basePrice: 15 },
  { itemId: 'purifying_salve', basePrice: 25 },
  { itemId: 'potion_strength', basePrice: 50 },
  { itemId: 'potion_iron_skin', basePrice: 50 },
  { itemId: 'phoenix_feather', basePrice: 60 },
  { itemId: 'elixir_of_vitality', basePrice: 85 }
];

export const PotionShopModal: React.FC<PotionShopModalProps> = ({
  playerGold,
  language,
  reputation = {},
  onBuyItem,
  onClose
}) => {
  const isTh = language === 'th';
  const villageRep = reputation.village ?? 0;
  const isDiscountActive = villageRep >= 20;
  const discountMultiplier = isDiscountActive ? 0.85 : 1.0;

  const [selectedItemId, setSelectedItemId] = useState<string>('health_potion');
  const [quantity, setQuantity] = useState<number>(1);
  const [feedbackMessage, setFeedbackMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const selectedItem: Item | undefined = GAME_ITEMS[selectedItemId];
  const catalogEntry = POTION_SHOP_CATALOG.find(c => c.itemId === selectedItemId);
  const baseUnitPrice = catalogEntry ? catalogEntry.basePrice : (selectedItem?.price || 20);
  const unitPrice = Math.max(1, Math.round(baseUnitPrice * discountMultiplier));
  const totalCost = unitPrice * quantity;
  const canAfford = playerGold >= totalCost;

  const handlePurchase = () => {
    if (!selectedItem) return;
    if (!canAfford) {
      soundManager.playClick();
      setFeedbackMessage({
        text: isTh ? 'ทองไม่เพียงพอ! กรุณาลดจำนวนหรือหาทองเพิ่ม' : 'Not enough gold in purse!',
        type: 'error'
      });
      setTimeout(() => setFeedbackMessage(null), 3000);
      return;
    }

    const success = onBuyItem(selectedItemId, quantity, totalCost);
    if (success) {
      soundManager.playLevelUp(); // Rich purchase chime
      setFeedbackMessage({
        text: isTh ? `ซื้อสำเร็จ! ได้รับ ${selectedItem.nameFallbackTh} x${quantity}` : `Purchased! Acquired ${selectedItem.nameFallbackEn} x${quantity}`,
        type: 'success'
      });
      setTimeout(() => setFeedbackMessage(null), 3000);
    }
  };

  return (
    <div 
      onWheel={handleModalWheel}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/85 backdrop-blur-sm animate-fade-in overflow-y-auto"
    >
      <div className="w-full max-w-2xl pixel-box-wood p-4 sm:p-7 relative flex flex-col gap-3 sm:gap-4 max-h-[92vh] overflow-hidden border-4 border-[#120803] shadow-2xl my-auto">
        {/* Metal Corner Rivets */}
        <div className="pixel-rivet absolute top-2 left-2" />
        <div className="pixel-rivet absolute top-2 right-2" />
        <div className="pixel-rivet absolute bottom-2 left-2" />
        <div className="pixel-rivet absolute bottom-2 right-2" />

        {/* Shop Header Plaque */}
        <div className="flex items-center justify-between border-b-2 border-[#452814] pb-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-[#140b06] border-2 border-amber-600 flex items-center justify-center text-2xl shadow-inner">
              ⚗️
            </div>
            <div>
              <span className="font-pixel text-[10px] text-amber-400 font-bold uppercase tracking-widest block">
                ✦ {isTh ? 'ร้านขายยาปรุงสมุนไพรโบราณ' : 'MEDIEVAL APOTHECARY'} ✦
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-amber-100 font-['Cinzel',serif] tracking-wider drop-shadow-[0_2px_0_#000]">
                {isTh ? 'หม้อต้มยาเอลเดอร์มัวร์ (The Old Cauldron)' : 'THE OLD CAULDRON POTIONS'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Player Gold Purse */}
            <div className="px-3 py-1.5 bg-[#140b06] border-2 border-amber-500/80 flex items-center gap-2 font-mono text-amber-300 font-bold text-sm shadow">
              <span>🪙</span>
              <span>{playerGold} G</span>
            </div>

            <button
              onClick={() => { soundManager.playClick(); onClose(); }}
              className="p-1.5 bg-stone-900 border border-stone-700 text-stone-300 hover:text-white hover:border-red-400 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Faction Village Discount Banner */}
        {isDiscountActive && (
          <div className="bg-emerald-950/80 border border-emerald-600/70 px-3 py-1.5 rounded-lg text-xs text-emerald-300 font-bold flex items-center justify-between shadow-sm">
            <span className="flex items-center gap-2">
              <span>🏡</span>
              <span>{isTh ? 'ได้รับส่วนลด 15% จากการเป็นวีรบุรุษที่ชาวบ้านเอลเดอร์มัวร์รักใคร่!' : '15% Eldermoor Beloved Hero Discount Applied!'}</span>
            </span>
            <span className="text-[10px] font-mono uppercase bg-emerald-900/60 px-2 py-0.5 rounded text-emerald-200">
              REP {villageRep}
            </span>
          </div>
        )}

        {/* Merchant Dialogue & Portrait Banner */}
        <div className="pixel-box-parchment p-3.5 flex items-start gap-3.5 shadow-inner">
          <div className="w-14 h-14 bg-stone-900 border-2 border-[#5c3a1e] shrink-0 flex items-center justify-center text-3xl shadow">
            🧙‍♂️
          </div>
          <div className="flex-1">
            <div className="font-pixel text-[11px] font-bold text-amber-950 uppercase tracking-wider">
              {isTh ? 'อัลเคมิสต์ คอร์เนเลียส (Alchemist Cornelius)' : 'Cornelius the Herbalist'}
            </div>
            <p className="text-xs text-[#2b180d] mt-1 font-['Noto_Sans_Thai',sans-serif] leading-relaxed">
              {isTh
                ? '“ยินดีต้อนรับสู่หม้อต้มยาตราเก่าแก่! ยาของข้ากลั่นจากดอกไม้ป่าเอเธอร์และแร่ธาตุโบราณ ดื่มแล้วบาดแผลสมาน พิษสลายทันตา!”'
                : '"Welcome to the Cauldron, traveler! My tinctures are brewed with genuine Starbloom and lunar essence. Choose what your quest requires."'}
            </p>
          </div>
        </div>

        {/* Feedback Alert Banner */}
        {feedbackMessage && (
          <div className={`p-2.5 flex items-center gap-2 font-pixel text-xs border ${
            feedbackMessage.type === 'success'
              ? 'bg-emerald-950/90 border-emerald-500 text-emerald-200 animate-pulse'
              : 'bg-red-950/90 border-red-500 text-red-200 animate-shake'
          }`}>
            {feedbackMessage.type === 'success' ? <Check className="w-4 h-4 text-emerald-400" /> : <AlertCircle className="w-4 h-4 text-red-400" />}
            <span>{feedbackMessage.text}</span>
          </div>
        )}

        {/* Shop Grid & Selected Item Inspection View */}
        <div className="flex-1 min-h-0 flex flex-col md:grid md:grid-cols-12 gap-3.5 overflow-y-auto touch-scroll overscroll-contain">
          {/* Catalog List */}
          <div className="md:col-span-7 flex flex-col gap-2 overflow-visible md:overflow-y-auto md:max-h-[380px] pr-1 min-h-0 touch-scroll">
            {POTION_SHOP_CATALOG.map((entry) => {
              const item = GAME_ITEMS[entry.itemId];
              if (!item) return null;
              const isSelected = selectedItemId === entry.itemId;
              const affordable = playerGold >= entry.basePrice;

              return (
                <div
                  key={entry.itemId}
                  onClick={() => {
                    soundManager.playClick();
                    setSelectedItemId(entry.itemId);
                    setQuantity(1);
                  }}
                  className={`p-2.5 border-2 flex items-center justify-between cursor-pointer transition ${
                    isSelected
                      ? 'bg-[#3b200e] border-amber-400 shadow-md translate-x-1'
                      : 'bg-[#180e07] border-[#452814] hover:border-amber-600/70 hover:bg-[#25150a]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-[#0c0603] border border-[#5c3a1e] flex items-center justify-center">
                      <PixelItemRenderer itemId={item.id} size={28} />
                    </div>
                    <div>
                      <div className="font-pixel text-xs font-bold text-amber-100">
                        {isTh ? item.nameFallbackTh : item.nameFallbackEn}
                      </div>
                      <div className="text-[10px] text-stone-400 line-clamp-1 font-['Noto_Sans_Thai',sans-serif]">
                        {isTh ? item.descFallbackTh : item.descFallbackEn}
                      </div>
                    </div>
                  </div>

                  <div className={`font-mono text-xs font-bold flex items-center gap-1 ${affordable ? 'text-amber-300' : 'text-stone-500'}`}>
                    <span>🪙</span>
                    <span>{entry.basePrice} G</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Selected Item Details & Purchase Form */}
          <div className="md:col-span-5 pixel-box-wood p-3.5 flex flex-col justify-between border-2 border-[#5c3a1e] overflow-visible md:overflow-y-auto md:max-h-[380px] min-h-0 touch-scroll">
            {selectedItem ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3 border-b border-[#452814] pb-2">
                  <div className="w-12 h-12 bg-[#0c0603] border-2 border-amber-500/80 flex items-center justify-center">
                    <PixelItemRenderer itemId={selectedItem.id} size={36} />
                  </div>
                  <div>
                    <h3 className="font-pixel text-xs font-bold text-amber-200">
                      {isTh ? selectedItem.nameFallbackTh : selectedItem.nameFallbackEn}
                    </h3>
                    <span className="text-[10px] text-amber-400 font-mono">
                      {unitPrice} G / {isTh ? 'ขวด' : 'bottle'}
                    </span>
                  </div>
                </div>

                <div className="pixel-box-parchment p-2.5 text-[11px] leading-relaxed text-[#2b180d]">
                  {isTh ? selectedItem.descFallbackTh : selectedItem.descFallbackEn}
                  {selectedItem.loreTh && (
                    <div className="mt-1.5 pt-1.5 border-t border-[#c4ae82] text-[10px] italic text-[#4a2e16]">
                      {isTh ? selectedItem.loreTh : selectedItem.loreEn}
                    </div>
                  )}
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center justify-between bg-[#140b06] p-2 border border-[#452814]">
                  <span className="font-pixel text-[11px] text-stone-300">
                    {isTh ? 'จำนวน:' : 'Quantity:'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        soundManager.playClick();
                        setQuantity(q => Math.max(1, q - 1));
                      }}
                      className="pixel-btn w-6 h-6 bg-stone-800 text-stone-200 font-bold flex items-center justify-center border border-black"
                    >
                      -
                    </button>
                    <span className="font-mono text-sm font-bold text-amber-300 w-6 text-center">
                      {quantity}
                    </span>
                    <button
                      onClick={() => {
                        soundManager.playClick();
                        setQuantity(q => Math.min(10, q + 1));
                      }}
                      className="pixel-btn w-6 h-6 bg-stone-800 text-stone-200 font-bold flex items-center justify-center border border-black"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Total Cost Display */}
                <div className="flex items-center justify-between text-xs font-pixel px-1">
                  <span className="text-stone-300">{isTh ? 'ราคารวม:' : 'Total Cost:'}</span>
                  <span className={`font-mono text-sm font-bold ${canAfford ? 'text-amber-300' : 'text-red-400'}`}>
                    🪙 {totalCost} Gold
                  </span>
                </div>
              </div>
            ) : (
              <div className="text-stone-500 font-pixel text-xs text-center py-10">
                {isTh ? 'เลือกน้ำยาที่ต้องการสั่งซื้อ' : 'Select a potion to inspect'}
              </div>
            )}

            {/* Purchase Execution Button */}
            <div className="mt-3">
              <button
                disabled={!selectedItem || !canAfford}
                onClick={handlePurchase}
                className="w-full pixel-btn-gold py-3 px-4 flex items-center justify-center gap-2 text-xs font-pixel uppercase tracking-wider disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4 text-amber-200" />
                <span>{isTh ? `สั่งซื้อ [ ${totalCost} G ]` : `BUY POTION [ ${totalCost} G ]`}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
