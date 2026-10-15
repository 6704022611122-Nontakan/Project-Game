import React, { useState } from 'react';
import { PlayerStats, Companion, Language, GameSaveData } from '../types/game';
import { GAME_ITEMS } from '../data/items';
import { GATHERABLE_RUMORS } from '../data/explorationData';
import { PixelItemRenderer } from './PixelItemRenderer';
import { PixelIcon } from './PixelIcon';
import { soundManager } from '../audio/audioManager';
import { DiceEngine } from '../engine/diceEngine';
import { X, Sparkles, MessageCircle, Utensils, Beer, Dices, Award, Trophy, MapPin, Search } from 'lucide-react';

interface TavernModalProps {
  isOpen: boolean;
  onClose: () => void;
  player: PlayerStats;
  party: Companion[];
  language: Language;
  gameState?: GameSaveData;
  onPurchaseItem: (itemId: string, consumeNow: boolean) => void;
  onRestParty: () => void;
  onBuyRound: () => void;
  onGamblePayout?: (amount: number) => void;
  onUnlockRumor?: (rumorId: string) => void;
}

export const TavernModal: React.FC<TavernModalProps> = ({
  isOpen,
  onClose,
  player,
  party,
  language,
  gameState,
  onPurchaseItem,
  onRestParty,
  onBuyRound,
  onGamblePayout,
  onUnlockRumor
}) => {
  const [activeTab, setActiveTab] = useState<'menu' | 'rumors' | 'services' | 'gamble'>('menu');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Gambling state
  const [betAmount, setBetAmount] = useState<number>(10);
  const [gambleResult, setGambleResult] = useState<{
    playerRoll: number[];
    playerTotal: number;
    houseRoll: number[];
    houseTotal: number;
    outcome: 'win' | 'lose' | 'tie';
  } | null>(null);
  const [isRollingDice, setIsRollingDice] = useState(false);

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
      speakerEn: 'Underground Courier Dirk',
      speakerTh: 'เดิร์ก สายส่งสารโลกมืด',
      textEn: '"The Royal Guard and the Arcane Scholars are offering bounties for fresh Aether Shards. But if you talk to Shadow Jack in the cellar, he pays in rare smuggled poisons."',
      textTh: '"กองทหารรักษาพระองค์และนักปราชญ์เอเธอร์กำลังตามหาเศษผลึกคริสตัล แต่ถ้าเจ้าเอาไปให้แจ็คเงาพรายในห้องใต้ดิน เขาจะตอบแทนด้วยยาพิษต้องห้ามที่หาซื้อไม่ได้ในตลาด"'
    },
    {
      speakerEn: 'Wandering Priestess Lysa',
      speakerTh: 'แม่ชีพเนจร ลิซ่า',
      textEn: '"A mug of Dwarven Stout or vintage Elven Wine before marching into the mist strengthens the spirit and cleanses all foul lingering venoms."',
      textTh: '"การดื่มเบียร์ดำคนแคระหรือไวน์จันทราเอลฟ์ก่อนออกศึก ช่วยปลุกขวัญกำลังใจและลบล้างพิษร้ายที่ตกค้างในร่างกายได้ชะงัดนัก"'
    }
  ];

  const handlePlayDice = () => {
    if (player.gold < betAmount || isRollingDice) return;
    setIsRollingDice(true);
    soundManager.playDiceRoll();

    setTimeout(() => {
      const p1 = DiceEngine.rollDie(6);
      const p2 = DiceEngine.rollDie(6);
      const pTotal = p1 + p2;

      const h1 = DiceEngine.rollDie(6);
      const h2 = DiceEngine.rollDie(6);
      const hTotal = h1 + h2;

      let outcome: 'win' | 'lose' | 'tie' = 'lose';
      if (pTotal > hTotal) {
        outcome = 'win';
        soundManager.playLevelUp();
        if (onGamblePayout) onGamblePayout(betAmount); // +betAmount net gain
      } else if (pTotal === hTotal) {
        outcome = 'tie';
        soundManager.playClick();
      } else {
        outcome = 'lose';
        soundManager.playAttack();
        if (onGamblePayout) onGamblePayout(-betAmount); // -betAmount net loss
      }

      setGambleResult({
        playerRoll: [p1, p2],
        playerTotal: pTotal,
        houseRoll: [h1, h2],
        houseTotal: hTotal,
        outcome
      });
      setIsRollingDice(false);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-sm animate-fade-in select-none">
      <div className="relative w-full max-w-2xl pixel-box-wood p-5 sm:p-6 border-4 border-[#120803] text-stone-200 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Metal Rivets */}
        <div className="pixel-rivet absolute top-2 left-2" />
        <div className="pixel-rivet absolute top-2 right-2" />
        <div className="pixel-rivet absolute bottom-2 left-2" />
        <div className="pixel-rivet absolute bottom-2 right-2" />

        {/* Header Bar */}
        <div className="border-b-2 border-[#452814] pb-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 bg-[#140b06] border-2 border-amber-600 flex items-center justify-center text-2xl shadow-inner">
              🍺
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
            <div className="flex items-center gap-1.5 px-3 py-1 bg-[#140b06] border border-amber-500/80 shadow font-mono text-amber-300 font-bold text-xs">
              <span>🪙</span>
              <span>{player.gold} G</span>
            </div>

            <button
              onClick={() => { soundManager.playClick(); onClose(); }}
              className="p-1.5 bg-stone-900 border border-stone-700 text-stone-400 hover:text-white hover:border-red-400 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-4 gap-2 border-b border-[#3b200e] py-2.5 text-[10px] font-pixel">
          <button
            onClick={() => { soundManager.playClick(); setActiveTab('menu'); }}
            className={`py-2 px-1 text-center border-2 transition ${
              activeTab === 'menu'
                ? 'bg-amber-700 text-amber-100 border-amber-300 font-bold'
                : 'bg-[#180e07] text-stone-400 border-[#452814] hover:text-stone-200'
            }`}
          >
            🍖 {isTh ? 'อาหารและเครื่องดื่ม' : 'FOOD & DRINK'}
          </button>
          <button
            onClick={() => { soundManager.playClick(); setActiveTab('services'); }}
            className={`py-2 px-1 text-center border-2 transition ${
              activeTab === 'services'
                ? 'bg-amber-700 text-amber-100 border-amber-300 font-bold'
                : 'bg-[#180e07] text-stone-400 border-[#452814] hover:text-stone-200'
            }`}
          >
            🛏️ {isTh ? 'บริการห้องพัก' : 'SERVICES'}
          </button>
          <button
            onClick={() => { soundManager.playClick(); setActiveTab('rumors'); }}
            className={`py-2 px-1 text-center border-2 transition ${
              activeTab === 'rumors'
                ? 'bg-amber-700 text-amber-100 border-amber-300 font-bold'
                : 'bg-[#180e07] text-stone-400 border-[#452814] hover:text-stone-200'
            }`}
          >
            📜 {isTh ? 'ข่าวลือและเบาะแส' : 'RUMORS'}
          </button>
          <button
            onClick={() => { soundManager.playClick(); setActiveTab('gamble'); }}
            className={`py-2 px-1 text-center border-2 transition ${
              activeTab === 'gamble'
                ? 'bg-amber-700 text-amber-100 border-amber-300 font-bold'
                : 'bg-[#180e07] text-stone-400 border-[#452814] hover:text-stone-200'
            }`}
          >
            🎲 {isTh ? 'ลูกเต๋าคนแคระ' : 'DICE GAMBLE'}
          </button>
        </div>

        {/* Toast Alert */}
        {toastMessage && (
          <div className="p-2 bg-emerald-950 border border-emerald-500 text-emerald-200 text-xs font-pixel text-center animate-pulse">
            {toastMessage}
          </div>
        )}

        {/* Tab Contents */}
        <div className="flex-1 overflow-y-auto py-2">
          {/* TAB 1: MENU */}
          {activeTab === 'menu' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {tavernMenu.map((item) => {
                if (!item) return null;
                const canAfford = player.gold >= item.price;

                return (
                  <div key={item.id} className="p-2.5 bg-[#180e07] border-2 border-[#452814] flex flex-col justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <div className="w-10 h-10 bg-[#0c0603] border border-[#5c3a1e] flex items-center justify-center shrink-0">
                        <PixelItemRenderer itemId={item.id} size={28} />
                      </div>
                      <div className="flex-1">
                        <div className="font-pixel text-xs font-bold text-amber-200">
                          {isTh ? item.nameFallbackTh : item.nameFallbackEn}
                        </div>
                        <div className="text-[10px] text-stone-400 line-clamp-2 mt-0.5 font-['Noto_Sans_Thai',sans-serif]">
                          {isTh ? item.descFallbackTh : item.descFallbackEn}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-[#3b200e] pt-1.5 text-xs">
                      <span className="font-mono text-amber-300 font-bold">🪙 {item.price} G</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          disabled={!canAfford}
                          onClick={() => {
                            soundManager.playClick();
                            onPurchaseItem(item.id, true);
                            showToast(isTh ? `รับประทาน ${item.nameFallbackTh} แล้ว!` : `Consumed ${item.nameFallbackEn}!`);
                          }}
                          className="pixel-btn py-1 px-2.5 text-[9px] font-pixel bg-amber-700 hover:bg-amber-600 text-stone-950 font-bold border border-black disabled:opacity-50"
                        >
                          {isTh ? 'กินทันที' : 'Eat Now'}
                        </button>
                        <button
                          disabled={!canAfford}
                          onClick={() => {
                            soundManager.playClick();
                            onPurchaseItem(item.id, false);
                            showToast(isTh ? `เก็บใส่กระเป๋าแล้ว` : `Added to bag`);
                          }}
                          className="pixel-btn py-1 px-2.5 text-[9px] font-pixel bg-stone-900 hover:bg-stone-800 text-amber-300 border border-black disabled:opacity-50"
                        >
                          {isTh ? 'ซื้อเก็บ' : 'Bag'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 2: INN SERVICES */}
          {activeTab === 'services' && (
            <div className="space-y-3 font-pixel text-xs">
              <div className="p-3 bg-[#180e07] border-2 border-[#452814] flex items-center justify-between gap-3">
                <div>
                  <h4 className="font-bold text-amber-300">
                    {isTh ? 'พักผ่อนข้างเตาผิง (Rest at Inn)' : 'Rest by Hearth (Full Recovery)'}
                  </h4>
                  <p className="text-[10px] text-stone-400 font-['Noto_Sans_Thai',sans-serif] mt-0.5">
                    {isTh ? 'ฟื้นฟู HP/MP จนเต็มเปี่ยมทั้งปาร์ตี้ ลบล้างอาการบาดเจ็บ' : 'Fully restore party HP & MP and clear battle fatigue'}
                  </p>
                  <span className="text-amber-400 font-mono text-xs font-bold">Cost: 10 Gold</span>
                </div>
                <button
                  disabled={player.gold < 10}
                  onClick={() => {
                    soundManager.playHeal();
                    onRestParty();
                    showToast(isTh ? 'พักผ่อนเต็มอิ่ม! HP/MP ฟื้นคืนสมบูรณ์' : 'Party fully restored!');
                  }}
                  className="pixel-btn-gold py-2 px-4 text-xs font-pixel disabled:opacity-50"
                >
                  {isTh ? 'พัก (10G)' : 'REST (10G)'}
                </button>
              </div>

              <div className="p-3 bg-[#180e07] border-2 border-[#452814] flex items-center justify-between gap-3">
                <div>
                  <h4 className="font-bold text-amber-300">
                    {isTh ? 'เลี้ยงเหล้าคนทั้งโรงเตี๊ยม! (Buy a Round)' : 'Buy a Round for the House!'}
                  </h4>
                  <p className="text-[10px] text-stone-400 font-['Noto_Sans_Thai',sans-serif] mt-0.5">
                    {isTh ? 'เสียงเฮดังกึกก้อง! เพิ่มค่าความสัมพันธ์กับเพื่อนร่วมทางทุกคน' : 'The tavern roars! Boosts companion relationship bonds!'}
                  </p>
                  <span className="text-amber-400 font-mono text-xs font-bold">Cost: 50 Gold</span>
                </div>
                <button
                  disabled={player.gold < 50}
                  onClick={() => {
                    soundManager.playLevelUp();
                    onBuyRound();
                    showToast(isTh ? 'ชนแก้วดังกึกก้อง! เพิ่มสายสัมพันธ์เพื่อนร่วมทาง' : 'Party relationship improved!');
                  }}
                  className="pixel-btn-gold py-2 px-4 text-xs font-pixel disabled:opacity-50"
                >
                  {isTh ? 'เลี้ยง (50G)' : 'BUY ROUND (50G)'}
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: RUMORS & GOSSIP */}
          {activeTab === 'rumors' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-amber-400 font-pixel">
                  ✦ {isTh ? 'ข่าวลือลับที่สามารถซื้อหาและสืบสวน (GATHER RUMORS):' : 'SECRET RUMORS & LEADS FOR PURCHASE:'}
                </span>
                <span className="text-[10px] text-cyan-300 font-pixel">
                  {player.gold} Gold
                </span>
              </div>

              {/* Gatherable rumors list */}
              <div className="space-y-2">
                {Object.values(GATHERABLE_RUMORS).map(gr => {
                  const unlocked = gameState?.worldState?.investigationJournal?.unlockedRumorIds?.includes(gr.id);
                  const canAfford = player.gold >= gr.requiredGold;

                  return (
                    <div 
                      key={gr.id}
                      className={`p-3 border flex flex-col gap-2 ${
                        unlocked ? 'bg-[#1a1109] border-emerald-700/60' : 'bg-[#180e07] border-[#452814]'
                      }`}
                    >
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <MessageCircle className={`w-4 h-4 ${unlocked ? 'text-emerald-400' : 'text-amber-500'}`} />
                          <div>
                            <span className="font-pixel text-xs font-bold text-amber-200 block">
                              {isTh ? gr.titleTh : gr.titleEn}
                            </span>
                            <span className="text-[10px] text-stone-400 font-pixel">
                              {isTh ? gr.speakerTh : gr.speakerEn}
                            </span>
                          </div>
                        </div>

                        {unlocked ? (
                          <span className="px-2 py-0.5 bg-emerald-950 border border-emerald-500 text-emerald-300 font-pixel text-[9px] uppercase">
                            ✓ {isTh ? 'ได้ยินแล้ว' : 'UNCOVERED'}
                          </span>
                        ) : (
                          <button
                            disabled={!canAfford}
                            onClick={() => {
                              if (!canAfford) return;
                              soundManager.playClick();
                              if (onUnlockRumor) {
                                onUnlockRumor(gr.id);
                              }
                              showToast(isTh ? '👂 ข่าวลือถูกบันทึก! ปลดล็อกจุดสนใจบนแผนที่และเบาะแสในสมุดสืบสวน' : '👂 Rumor documented! Location & clues updated in notebook!');
                            }}
                            className="px-2.5 py-1 pixel-btn-gold text-stone-950 font-bold font-pixel text-[10px] disabled:opacity-50 cursor-pointer shadow"
                          >
                            {isTh ? `ฟังข่าวลือ (${gr.requiredGold}G)` : `Listen (${gr.requiredGold}G)`}
                          </button>
                        )}
                      </div>

                      {unlocked ? (
                        <p className="text-xs text-stone-200 italic font-['Noto_Sans_Thai',sans-serif] leading-relaxed pl-2 border-l-2 border-emerald-500">
                          {isTh ? gr.textTh : gr.textEn}
                        </p>
                      ) : (
                        <p className="text-[11px] text-stone-400 font-['Noto_Sans_Thai',sans-serif]">
                          {isTh ? 'เลี้ยงเครื่องดื่มแก่ผู้ส่งสารเพื่อฟังเรื่องราวลับ จุดซ่อนสมบัติ หรือแผนการลอบปล้น' : 'Buy a mug for this traveler to unlock valuable leads, secret coves, and investigation clues.'}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="text-xs text-amber-400/80 font-pixel pt-2 border-t border-[#3b1d0c]">
                ✦ {isTh ? 'คำเตือนทั่วไปจากชาวบ้าน:' : 'General tavern gossip:'}
              </div>

              {rumors.map((r, idx) => (
                <div key={idx} className="p-2.5 bg-[#120803] border border-[#3b1d0c] flex flex-col gap-1">
                  <div className="text-[11px] font-pixel text-amber-300 font-bold flex items-center gap-1.5">
                    <span className="text-xs">💬</span>
                    <span>{isTh ? r.speakerTh : r.speakerEn}</span>
                  </div>
                  <p className="text-[11px] text-stone-300 italic font-['Noto_Sans_Thai',sans-serif] leading-relaxed">
                    {isTh ? r.textTh : r.textEn}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* TAB 4: DICE GAMBLING */}
          {activeTab === 'gamble' && (
            <div className="flex flex-col items-center gap-3.5 pixel-box-parchment p-4 text-[#2b180d]">
              <div className="text-center">
                <h4 className="font-pixel text-sm font-bold text-amber-950 uppercase tracking-wider">
                  {isTh ? '🎲 ลูกเต๋าคนแคระ (Dwarven Dice)' : '🎲 DWARVEN DICE GAMBLING'}
                </h4>
                <p className="text-xs text-[#5c3b1e] mt-1 font-['Noto_Sans_Thai',sans-serif]">
                  {isTh
                    ? 'ทอยเต๋า 2d6 แข่งกับเจ้ามือ (คนแคระบรอนน์) แต้มรวมใครมากกว่ารับเงินรางวัล 2 เท่า!'
                    : 'Roll 2d6 against Old Bronn the Dwarven Gambler. Highest sum wins double the bet!'}
                </p>
              </div>

              {/* Bet Selectors */}
              <div className="flex items-center gap-2 font-pixel text-xs">
                <span className="font-bold">{isTh ? 'เลือกเดิมพัน:' : 'Wager:'}</span>
                {[10, 25, 50].map(amt => (
                  <button
                    key={amt}
                    disabled={player.gold < amt || isRollingDice}
                    onClick={() => { soundManager.playClick(); setBetAmount(amt); }}
                    className={`px-3 py-1.5 border-2 font-bold font-mono transition ${
                      betAmount === amt
                        ? 'bg-amber-900 border-amber-950 text-white shadow'
                        : 'bg-[#e0d0b0] border-[#9c845b] text-[#2b180d] hover:bg-[#d4c2a0]'
                    } disabled:opacity-50`}
                  >
                    🪙 {amt} G
                  </button>
                ))}
              </div>

              {/* Dice Arena */}
              <div className="grid grid-cols-2 gap-4 w-full max-w-sm mt-1">
                <div className="p-3 bg-[#180e07] border-2 border-[#452814] text-center flex flex-col items-center">
                  <span className="font-pixel text-[10px] text-amber-300 block mb-1">
                    {player.name} ({isTh ? 'ผู้เล่น' : 'You'})
                  </span>
                  <div className="text-2xl font-mono font-bold text-yellow-300">
                    {gambleResult ? `${gambleResult.playerRoll[0]} + ${gambleResult.playerRoll[1]} = ${gambleResult.playerTotal}` : '? + ?'}
                  </div>
                </div>

                <div className="p-3 bg-[#180e07] border-2 border-[#452814] text-center flex flex-col items-center">
                  <span className="font-pixel text-[10px] text-stone-400 block mb-1">
                    {isTh ? 'บรอนน์ เจ้ามือ' : 'Old Bronn (House)'}
                  </span>
                  <div className="text-2xl font-mono font-bold text-stone-300">
                    {gambleResult ? `${gambleResult.houseRoll[0]} + ${gambleResult.houseRoll[1]} = ${gambleResult.houseTotal}` : '? + ?'}
                  </div>
                </div>
              </div>

              {/* Outcome Banner */}
              {gambleResult && (
                <div className={`p-2 w-full max-w-sm text-center font-pixel text-xs font-bold border ${
                  gambleResult.outcome === 'win'
                    ? 'bg-emerald-950 text-emerald-300 border-emerald-500'
                    : gambleResult.outcome === 'tie'
                    ? 'bg-amber-950 text-amber-300 border-amber-500'
                    : 'bg-red-950 text-red-300 border-red-500'
                }`}>
                  {gambleResult.outcome === 'win' && (isTh ? `🎉 ท่านชนะ! รับเงินรางวัล 🪙 +${betAmount * 2} G` : `🎉 YOU WIN! Acquired 🪙 +${betAmount * 2} G`)}
                  {gambleResult.outcome === 'tie' && (isTh ? `⚖️ เสมอกัน! คืนเงินเดิมพัน 🪙 ${betAmount} G` : `⚖️ PUSH! Bet of 🪙 ${betAmount} G returned`)}
                  {gambleResult.outcome === 'lose' && (isTh ? `💀 เจ้ามือชนะ! สูญเสีย 🪙 -${betAmount} G` : `💀 HOUSE WINS! Lost 🪙 -${betAmount} G`)}
                </div>
              )}

              {/* Roll Trigger */}
              <button
                disabled={player.gold < betAmount || isRollingDice}
                onClick={handlePlayDice}
                className="pixel-btn-gold py-2.5 px-6 font-pixel text-xs tracking-wider uppercase disabled:opacity-50 mt-1"
              >
                {isRollingDice ? (isTh ? 'กำลังทอย...' : 'ROLLING...') : (isTh ? `ทอยเต๋าเดิมพัน [ 🪙 ${betAmount} G ]` : `ROLL DICE [ 🪙 ${betAmount} G ]`)}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
