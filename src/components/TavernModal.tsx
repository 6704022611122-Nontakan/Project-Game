import React, { useState } from 'react';
import { PlayerStats, Companion, Language } from '../types/game';
import { GAME_ITEMS } from '../data/items';
import { PixelItemRenderer } from './PixelItemRenderer';
import { PixelIcon } from './PixelIcon';
import { soundManager } from '../audio/audioManager';
import { X, Sparkles, MessageCircle, Utensils, Beer } from 'lucide-react';

interface TavernModalProps {
  isOpen: boolean;
  onClose: () => void;
  player: PlayerStats;
  party: Companion[];
  language: Language;
  onPurchaseItem: (itemId: string, consumeNow: boolean) => void;
  onRestParty: () => void;
  onBuyRound: () => void;
}

export const TavernModal: React.FC<TavernModalProps> = ({
  isOpen,
  onClose,
  player,
  party,
  language,
  onPurchaseItem,
  onRestParty,
  onBuyRound
}) => {
  const [activeTab, setActiveTab] = useState<'menu' | 'rumors' | 'services'>('menu');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  if (!isOpen) return null;
  const isTh = language === 'th';

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const tavernMenu = [
    GAME_ITEMS['dwarven_stout_ale'],
    GAME_ITEMS['roasted_boar_platter'],
    GAME_ITEMS['moonlit_elven_wine'],
    GAME_ITEMS['travelers_stew'],
    GAME_ITEMS['dragon_breath_brandy'],
    GAME_ITEMS['honey_mead']
  ].filter(Boolean);

  const rumors = [
    {
      speakerEn: 'Old Miner Torvald',
      speakerTh: 'ทอร์วัลด์ คนเหมืองเฒ่า',
      textEn: '"Beware the deeper chambers of the Sunken Citadel. The gargantuan Cave Trolls wield pillars of rock that knock seasoned knights unconscious with a single blow!"',
      textTh: '"ระวังถ้ำลึกใต้ซันเคนซิทาเดลให้ดี โทรลล์ยักษ์ที่นั่นฟาดเสาหินทีเดียว อัศวินเกราะหนายังกระเด็นสลบเหมือด!"'
    },
    {
      speakerEn: 'Woodsman Gareth',
      speakerTh: 'แกเร็ธ นายพรานชายป่า',
      textEn: '"Goblins never hunt alone anymore. When you see one with a dagger, watch the treetops for the bone archers lurking in the branches!"',
      textTh: '"เดี๋ยวนี้ก็อบลินไม่เคยมาเดี่ยวๆ ถ้าเห็นพวกถือมีดพุ่งเข้ามา จงแหงนมองยอดไม้ไว้ให้ดี พลธนูโครงกระดูกซุ่มยิงอยู่บนกิ่งไม้เสมอ!"'
    },
    {
      speakerEn: 'Wandering Priestess Lysa',
      speakerTh: 'แม่ชีพเนจร ลิซ่า',
      textEn: '"A mug of Dwarven Stout or vintage Elven Wine before marching into the mist strengthens the spirit and cleanses all foul lingering venoms."',
      textTh: '"การดื่มเบียร์ดำคนแคระหรือไวน์จันทราเอลฟ์ก่อนออกศึก ช่วยปลุกขวัญกำลังใจและลบล้างพิษร้ายที่ตกค้างในร่างกายได้ชะงัดนัก"'
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-sm animate-fade-in select-none">
      <div className="relative w-full max-w-2xl bg-stone-950 border-4 border-[#78350f] pixel-panel text-stone-200 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header Bar */}
        <div className="bg-[#451a03] border-b-2 border-[#78350f] p-3 sm:p-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded bg-[#78350f] border-2 border-amber-600 flex items-center justify-center">
              <PixelIcon name="tavern" size={24} />
            </div>
            <div>
              <h3 className="font-pixel text-sm sm:text-base text-amber-300 uppercase tracking-wider">
                {isTh ? 'โรงเตี๊ยมไฟอุ่น (Hearthfire Inn)' : 'The Hearthfire Inn'}
              </h3>
              <p className="text-[11px] text-amber-200/80 font-['Noto_Sans_Thai',sans-serif]">
                {isTh ? 'เตาฟืนปะทุอุ่น กลิ่นเนื้อย่าง และเสียงหัวเราะของเหล่านักผจญภัย' : 'Crackling hearth, hearty roasts, and rowdy adventurer tales'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Player Gold */}
            <div className="flex items-center gap-1.5 px-3 py-1 bg-black/60 border border-amber-500/60 rounded">
              <PixelIcon name="coin" size={16} />
              <span className="font-pixel text-xs text-amber-300 font-bold">{player.gold} G</span>
            </div>

            <button
              onClick={() => { soundManager.playClick(); onClose(); }}
              className="p-1 hover:bg-[#78350f] text-stone-400 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="grid grid-cols-3 bg-stone-900 border-b-2 border-stone-800 text-xs font-pixel">
          <button
            onClick={() => { soundManager.playClick(); setActiveTab('menu'); }}
            className={`py-2.5 flex items-center justify-center gap-1.5 border-b-2 transition ${
              activeTab === 'menu'
                ? 'bg-amber-950/80 border-amber-400 text-amber-200'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <Utensils className="w-4 h-4 text-amber-400" />
            <span>{isTh ? 'อาหารและสุรา' : 'Food & Drinks'}</span>
          </button>

          <button
            onClick={() => { soundManager.playClick(); setActiveTab('services'); }}
            className={`py-2.5 flex items-center justify-center gap-1.5 border-b-2 transition ${
              activeTab === 'services'
                ? 'bg-amber-950/80 border-amber-400 text-amber-200'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <Beer className="w-4 h-4 text-amber-400" />
            <span>{isTh ? 'บริการโรงเตี๊ยม' : 'Inn Services'}</span>
          </button>

          <button
            onClick={() => { soundManager.playClick(); setActiveTab('rumors'); }}
            className={`py-2.5 flex items-center justify-center gap-1.5 border-b-2 transition ${
              activeTab === 'rumors'
                ? 'bg-amber-950/80 border-amber-400 text-amber-200'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <MessageCircle className="w-4 h-4 text-amber-400" />
            <span>{isTh ? 'ข่าวกรอง & ข่าวลือ' : 'Tavern Rumors'}</span>
          </button>
        </div>

        {/* Toast Alert */}
        {toastMessage && (
          <div className="bg-amber-600/95 text-stone-950 text-xs font-bold font-pixel px-4 py-2 flex items-center gap-2 shadow-lg animate-pulse">
            <Sparkles className="w-4 h-4 text-amber-950 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Tab Body */}
        <div className="p-4 overflow-y-auto space-y-4 max-h-[60vh]">
          {/* TAB 1: FOOD & DRINKS MENU */}
          {activeTab === 'menu' && (
            <div className="space-y-3">
              <div className="text-xs text-amber-400 font-pixel flex items-center justify-between">
                <span>✦ {isTh ? 'เลือกซื้ออาหารและเครื่องดื่ม (กินทันทีเพื่อรับบัฟ หรือเก็บใส่กระเป๋า):' : 'Order tavern refreshments (Eat now for buffs or store):'}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {tavernMenu.map((item) => {
                  const canAfford = player.gold >= item.price;
                  return (
                    <div
                      key={item.id}
                      className="p-3 bg-stone-900 border-2 border-stone-800 hover:border-amber-700/60 transition flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 bg-black border-2 border-stone-700 flex items-center justify-center shrink-0 p-1">
                          <PixelItemRenderer itemId={item.id} size={36} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="font-pixel text-xs text-amber-200 font-bold truncate">
                              {isTh ? item.nameFallbackTh : item.nameFallbackEn}
                            </span>
                          </div>
                          <p className="text-[11px] text-stone-300 leading-snug mt-1 font-['Noto_Sans_Thai',sans-serif]">
                            {isTh ? item.descFallbackTh : item.descFallbackEn}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-stone-800">
                        <span className="font-pixel text-xs text-amber-400 font-bold">
                          {item.price} G
                        </span>

                        <div className="flex items-center gap-2">
                          <button
                            disabled={!canAfford}
                            onClick={() => {
                              if (!canAfford) return;
                              soundManager.playClick();
                              onPurchaseItem(item.id, true);
                              showToast(isTh ? `รับประทาน ${item.nameFallbackTh} เรียบร้อย! ฟื้นฟูพลังและรับบัฟ!` : `Consumed ${item.nameFallbackEn}! Buff applied!`);
                            }}
                            className={`pixel-btn py-1 px-2.5 text-[10px] font-pixel border border-black ${
                              canAfford
                                ? 'bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold'
                                : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                            }`}
                          >
                            {isTh ? 'กินทันที' : 'Eat Now'}
                          </button>

                          <button
                            disabled={!canAfford}
                            onClick={() => {
                              if (!canAfford) return;
                              soundManager.playClick();
                              onPurchaseItem(item.id, false);
                              showToast(isTh ? `เก็บ ${item.nameFallbackTh} ใส่กระเป๋าเดินทาง` : `Stored ${item.nameFallbackEn} in inventory`);
                            }}
                            className={`pixel-btn py-1 px-2.5 text-[10px] font-pixel border border-black ${
                              canAfford
                                ? 'bg-stone-800 hover:bg-stone-700 text-amber-200'
                                : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                            }`}
                          >
                            {isTh ? 'ซื้อเก็บ' : 'Buy'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: INN SERVICES */}
          {activeTab === 'services' && (
            <div className="space-y-4">
              {/* Service 1: Rest Entire Party */}
              <div className="p-4 bg-stone-900 border-2 border-stone-800 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 bg-black border-2 border-amber-700 flex items-center justify-center shrink-0">
                    <PixelIcon name="camp" size={32} />
                  </div>
                  <div>
                    <h4 className="font-pixel text-xs text-amber-300 font-bold">
                      {isTh ? 'พักผ่อนข้างเตาผิงทั้งปาร์ตี้ (Rest at Hearth)' : 'Rest by Hearth (Full Party Recovery)'}
                    </h4>
                    <p className="text-xs text-stone-300 mt-1 font-['Noto_Sans_Thai',sans-serif]">
                      {isTh 
                        ? 'ฟื้นฟู HP และ MP ทั้งหมดของตัวละครหลักและเพื่อนร่วมปาร์ตี้ทุกคน พร้อมชำระล้างความเหนื่อยล้าจากการผจญภัย'
                        : 'Fully restores HP and MP for the entire party and removes all battle exhaustion.'}
                    </p>
                    <div className="mt-2 text-xs font-pixel text-amber-400">
                      Cost: 10 G
                    </div>
                  </div>
                </div>

                <button
                  disabled={player.gold < 10}
                  onClick={() => {
                    if (player.gold < 10) return;
                    soundManager.playHeal();
                    onRestParty();
                    showToast(isTh ? 'ปาร์ตี้ได้รับการฟื้นฟู HP/MP จนเต็มเปี่ยม!' : 'Party fully restored!');
                  }}
                  className={`pixel-btn py-2 px-4 text-xs font-pixel border-2 border-black shrink-0 ${
                    player.gold >= 10
                      ? 'bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold'
                      : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                  }`}
                >
                  {isTh ? 'พักผ่อน (10G)' : 'Rest (10G)'}
                </button>
              </div>

              {/* Service 2: Buy a Round for the Tavern */}
              <div className="p-4 bg-stone-900 border-2 border-stone-800 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 bg-black border-2 border-amber-600 flex items-center justify-center shrink-0">
                    <PixelIcon name="tavern" size={32} />
                  </div>
                  <div>
                    <h4 className="font-pixel text-xs text-amber-300 font-bold">
                      {isTh ? 'เลี้ยงเหล้าคนทั้งโรงเตี๊ยม! (Buy a Round for the House)' : 'Buy a Round for the House!'}
                    </h4>
                    <p className="text-xs text-stone-300 mt-1 font-['Noto_Sans_Thai',sans-serif]">
                      {isTh
                        ? 'เสียงชนแก้วและเสียงเฮดังกึกก้องไปทั่วทั้งร้าน! เพิ่มค่าความสัมพันธ์กับเพื่อนร่วมปาร์ตี้ และอาจได้ยินความลับสำคัญจากชาวบ้าน'
                        : 'The entire inn cheers your name! Boosts companion relationship and increases local reputation!'}
                    </p>
                    <div className="mt-2 text-xs font-pixel text-amber-400">
                      Cost: 50 G
                    </div>
                  </div>
                </div>

                <button
                  disabled={player.gold < 50}
                  onClick={() => {
                    if (player.gold < 50) return;
                    soundManager.playLevelUp();
                    onBuyRound();
                    showToast(isTh ? 'เสียงเฮดังกึกก้อง! ทุกคนในร้านร่วมสรรเสริญปาร์ตี้ของคุณ!' : 'The tavern roars with applause! Party Morale boosted!');
                  }}
                  className={`pixel-btn py-2 px-4 text-xs font-pixel border-2 border-black shrink-0 ${
                    player.gold >= 50
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white font-bold'
                      : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                  }`}
                >
                  {isTh ? 'เลี้ยงเหล้า (50G)' : 'Buy Round (50G)'}
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: RUMORS & SECRETS */}
          {activeTab === 'rumors' && (
            <div className="space-y-3">
              <div className="text-xs text-amber-400 font-pixel">
                ✦ {isTh ? 'เรื่องเล่าและคำเตือนจากนักดื่มในโรงเตี๊ยม:' : 'Tales & warnings overheard from local tavern patrons:'}
              </div>

              {rumors.map((r, idx) => (
                <div key={idx} className="p-3 bg-stone-900 border border-stone-800 flex flex-col gap-1">
                  <div className="text-xs font-pixel text-amber-300 font-bold flex items-center gap-1.5">
                    <MessageCircle className="w-3.5 h-3.5 text-amber-500" />
                    <span>{isTh ? r.speakerTh : r.speakerEn}</span>
                  </div>
                  <p className="text-xs text-stone-300 italic font-['Noto_Sans_Thai',sans-serif] leading-relaxed">
                    {isTh ? r.textTh : r.textEn}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-stone-900 border-t-2 border-stone-800 flex justify-end">
          <button
            onClick={() => { soundManager.playClick(); onClose(); }}
            className="pixel-btn py-1.5 px-5 bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-pixel border border-black"
          >
            {isTh ? 'ปิดหน้าต่าง' : 'Leave Tavern'}
          </button>
        </div>
      </div>
    </div>
  );
};
