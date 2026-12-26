import React, { useState } from 'react';
import { Companion, GameSaveData, Item, Language, PlayerStats } from '../types/game';
import { HUNTING_GROUNDS, HuntingGround, ShopId, SHOPS } from '../data/shops';
import { HEIRLOOMS } from '../data/heirlooms';
import { GAME_ITEMS } from '../data/items';
import { ENEMY_TEMPLATES } from '../data/enemies';
import { nameOf } from '../data/companyPowers';
import { buy, buyBack, claimHunt, forge, forgeCost, giveTo, haggle, have, heirStatus, huntsOf, marketOf, Offer, offerFor, sell, shelves, today, wake } from '../engine/market';
import { DiceEngine } from '../engine/diceEngine';
import { gearSlot } from '../engine/rules';
import { portraitUrl } from '../art/portraits';
import { soundManager } from '../audio/audioManager';
import { Bestiary } from './Bestiary';
import { ItemDetails, itemEffects, itemName, RARITY } from './ItemDetails';
import { PixelItemRenderer } from './PixelItemRenderer';
import { monsterSprite } from './PixelMonsterRenderer';
import { Portrait } from './Portrait';
import { dressed } from '../art/dress';

type Tab = 'buy' | 'sell' | 'forge' | 'own' | 'hunt' | 'book';
interface ShopModalProps {
  shopId: ShopId; gameState: GameSaveData; language: Language;
  onChange: (fn: (s: GameSaveData) => GameSaveData) => void;
  onSwitch: (id: ShopId) => void; onHunt: (ground: HuntingGround) => void; onClose: () => void;
}
const TABS: Record<ShopId, Tab[]> = { smith: ['buy', 'forge', 'own', 'sell'], cauldron: ['buy', 'sell'], lodge: ['hunt', 'book', 'buy', 'sell'], peddler: ['buy', 'sell'] };
const TAB_NAMES: Record<Tab, [string, string]> = { buy: ['Buy', 'ซื้อ'], sell: ['Sell', 'ขาย'], forge: ['Forge +', 'ตีบวก'], own: ['Personal weapons', 'อาวุธประจำตัว'], hunt: ['Hunts', 'ใบล่า'], book: ['Bestiary', 'สมุดมอนสเตอร์'] };
const box = 'border-2 border-[#5c371d] bg-[#170c06]';
const gold = 'pixel-btn-gold px-4 py-2.5 text-sm font-bold text-stone-950 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed';
const wood = 'pixel-btn-wood px-3 py-2.5 text-sm text-amber-100 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed';

export const ShopModal: React.FC<ShopModalProps> = ({ shopId, gameState: s, language, onChange, onSwitch, onHunt, onClose }) => {
  const th = language === 'th', k = th ? 1 : 0, shop = SHOPS[shopId];
  const [tab, setTab] = useState<Tab>(TABS[shopId][0]);
  const [picked, setPicked] = useState('');
  const [count, setCount] = useState(1);
  const [say, setLine] = useState('');
  /** Something that happens, rather than something the keeper says. */
  const [told, setTold] = useState('');
  const setSay = (text: string) => { setTold(''); setLine(text); };
  const market = marketOf(s), offers = shelves(s, shopId), offer = offers.find(o => o.key === picked);
  const goods = s.inventory.filter(i => offerFor(shopId, i) > 0), selling = goods.find((i, n) => `${n}:${i.id}` === picked);
  const team: (PlayerStats | Companion)[] = [s.player, ...s.party];
  const first = (h: PlayerStats | Companion) => (h.id === 'player' ? h.name : nameOf(h.id)[k]).split(' ')[0];
  const line = say || shop.hello[today(s) % shop.hello.length][k];
  const open = (t: Tab) => { soundManager.playClick(); setTab(t); setPicked(''); setCount(1); };
  const pick = (id: string) => { soundManager.playClick(); setPicked(id); setCount(1); };
  const canPay = (o: Offer, n: number) => o.left && s.player.gold >= o.price * n && Object.entries(o.barter || {}).every(([id, c]) => have(s.inventory, id) >= c);

  const doBuy = (o: Offer, who?: string) => {
    if (!canPay(o, who ? 1 : count)) { soundManager.playError(); return; }
    soundManager.playBuy();
    onChange(x => { const next = buy(x, shopId, o.key, who ? 1 : count); const got = next.inventory.find(i => i.id === o.item.id); return who && got && next !== x ? giveTo(next, who, got) : next; });
    setSay(th ? `${itemName(o.item, language)} เป็นของเจ้าแล้ว` : `${itemName(o.item, language)} is yours.`);
  };
  const doHaggle = () => {
    const die = DiceEngine.rollDie(20), r = haggle(s, shopId, die);
    soundManager.playDiceRoll(); onChange(x => haggle(x, shopId, die).state);
    const math = `d20 [${die}] → ${r.total} ${th ? 'เทียบ' : 'vs'} DC ${r.dc}`;
    setSay(r.pct < 0 ? (th ? `เอ้า ก็ได้ ลดให้ ${-r.pct}% วันนี้วันเดียว (${math})` : `Fine. ${-r.pct}% off, today only. (${math})`) : (th ? `งั้นขึ้นราคา ${r.pct}% ก็แล้วกัน (${math})` : `Then it is ${r.pct}% more. (${math})`));
  };

  const cell = (id: string, item: Item, right: React.ReactNode, extra: { off?: boolean; note?: React.ReactNode } = {}) => (
    <button key={id} type="button" disabled={extra.off} aria-pressed={picked === id} onClick={() => pick(id)}
      className={`p-2 border-2 flex items-center gap-2.5 text-left ${extra.off ? 'opacity-35' : 'cursor-pointer hover:bg-[#2a160b]'} ${picked === id ? 'bg-[#3d1f0d] border-amber-300' : `bg-[#170c06] ${RARITY[item.rarity].border}`}`}>
      <span className="shrink-0 w-11 h-11 bg-[#0d0704] flex items-center justify-center"><PixelItemRenderer itemId={item.id} type={item.type} size={40} /></span>
      <span className="min-w-0 flex-1"><span className={`block text-sm leading-snug line-clamp-2 ${RARITY[item.rarity].text}`}>{itemName(item, language)}</span>{extra.note}</span>
      <span className="shrink-0 text-sm font-bold text-amber-200 tabular-nums">{right}</span>
    </button>
  );
  const parts = (needs: Record<string, number>) => (
    <span className="flex flex-wrap gap-x-3 gap-y-1">{Object.entries(needs).map(([id, n]) => (
      <span key={id} className={`inline-flex items-center gap-1 text-sm ${have(s.inventory, id) >= n ? 'text-emerald-300' : 'text-red-300'}`}><PixelItemRenderer itemId={id} type="material" size={22} />{itemName(GAME_ITEMS[id], language)} {have(s.inventory, id)}/{n}</span>
    ))}</span>
  );

  return (
    <div className="fixed inset-0 z-50 flex overflow-y-auto p-2 sm:p-6 bg-black/85 animate-fade-in">
      <div role="dialog" aria-modal="true" aria-label={shop.name[k]} className="m-auto w-full max-w-5xl pixel-box-wood border-4 border-[#120803] flex flex-col shadow-2xl">
        <div className="p-3 sm:p-4 flex items-center gap-3 sm:gap-4 border-b-4 border-[#120803]" style={{ background: shop.tone }}>
          <img src={portraitUrl(shop.face)} alt="" className="pixelated shrink-0 w-20 h-20 sm:w-28 sm:h-28 border-4 border-[#120803]" />
          <div className="min-w-0 flex-1">
            <h2 className="text-lg sm:text-xl font-bold text-amber-100 leading-tight">{shop.name[k]}</h2>
            <p className="text-sm text-stone-200 mt-1 leading-relaxed" aria-live="polite">{told ? <i className="text-amber-100">{told}</i> : <><b className="text-amber-200">{shop.keeper[k]}:</b> "{line}"</>}</p>
          </div>
          <div className="shrink-0 self-start flex flex-col items-end gap-2">
            <button type="button" onClick={() => { soundManager.playClick(); onClose(); }} className={wood}>{th ? 'ออก' : 'Leave'}</button>
            <span className="text-base font-bold text-amber-300 tabular-nums whitespace-nowrap">🪙 {s.player.gold}</span>
          </div>
        </div>

        <nav className="flex gap-1.5 p-2 overflow-x-auto bg-[#120904]" aria-label={th ? 'ร้านค้า' : 'Shops'}>
          {(Object.keys(SHOPS) as ShopId[]).map(id => (
            <button key={id} type="button" aria-current={id === shopId} onClick={() => { soundManager.playClick(); setSay(''); setPicked(''); setTab(TABS[id][0]); onSwitch(id); }}
              className={`shrink-0 px-3 py-2 text-sm border-2 cursor-pointer ${id === shopId ? 'bg-[#4a2509] border-amber-300 text-amber-50 font-bold' : 'bg-[#1f1109] border-[#452814] text-stone-300'}`}>{SHOPS[id].icon} {SHOPS[id].name[k]}</button>
          ))}
        </nav>

        <div className="p-3 sm:p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {TABS[shopId].map(t => (
              <button key={t} type="button" aria-pressed={tab === t} onClick={() => open(t)} className={`px-3.5 py-2 text-sm border-2 cursor-pointer ${tab === t ? 'bg-amber-600 border-amber-300 text-stone-950 font-bold' : 'bg-[#170c06] border-[#452814] text-stone-200'}`}>{TAB_NAMES[t][k]}</button>
            ))}
            {tab === 'buy' && (market.haggle[shopId] === undefined
              ? <button type="button" onClick={doHaggle} className={`${wood} sm:ml-auto`}>🎲 {th ? `ต่อราคา (CHA, DC ${shop.dc})` : `Haggle (CHA, DC ${shop.dc})`}</button>
              : <span className={`sm:ml-auto text-sm ${market.haggle[shopId] < 0 ? 'text-emerald-300' : 'text-red-300'}`}>{th ? 'ราคาวันนี้' : 'Today'} {market.haggle[shopId] > 0 ? '+' : ''}{market.haggle[shopId]}%</span>)}
          </div>

          {(tab === 'buy' || tab === 'sell') && (
            <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_320px] gap-4 items-start">
              <div className="flex flex-col gap-4 min-w-0 md:max-h-[56vh] md:overflow-y-auto md:pr-1">
                {tab === 'buy' ? (
                  <>
                    <section><h3 className="text-sm text-amber-200 mb-2">{th ? 'ของวันนี้ (เปลี่ยนทุกเช้า)' : 'Today only'}</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">{offers.filter(o => o.key.includes(':') && !o.barter).map(o => cell(o.key, o.item, o.left ? `${o.price}` : (th ? 'ขายแล้ว' : 'Sold'), { off: !o.left, note: o.deal ? <span className="text-xs text-emerald-300">{th ? 'ลด 30% วันนี้' : '30% off today'}</span> : undefined }))}</div></section>
                    {!!shop.barter && <section><h3 className="text-sm text-amber-200 mb-2">{th ? 'แลกด้วยชิ้นส่วนมอนสเตอร์' : 'For monster parts'}</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">{offers.filter(o => o.barter).map(o => cell(o.key, o.item, o.left ? '' : '✓', { off: !o.left, note: <span className={`text-xs ${canPay(o, 1) ? 'text-emerald-300' : 'text-stone-400'}`}>{Object.entries(o.barter!).map(([id, n]) => `${itemName(GAME_ITEMS[id], language)} ${have(s.inventory, id)}/${n}`).join(', ')}</span> }))}</div></section>}
                    <section><h3 className="text-sm text-amber-200 mb-2">{th ? 'มีขายเสมอ' : 'Always in stock'}</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">{offers.filter(o => !o.key.includes(':')).map(o => cell(o.key, o.item, `${o.price}`))}</div></section>
                  </>
                ) : (
                  <>
                    {goods.length === 0 ? <p className="py-8 text-center text-sm text-stone-300">{th ? 'ไม่มีอะไรจะขาย' : 'Nothing to sell.'}</p> : <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">{goods.map((i, n) => cell(`${n}:${i.id}`, i, `${offerFor(shopId, i)}`, { note: <span className="text-xs text-stone-300">x{i.quantity || 1}</span> }))}</div>}
                    {market.buyback.length > 0 && <section><h3 className="text-sm text-amber-200 mb-2">{th ? 'ซื้อคืนในราคาเดิม' : 'Buy back at the same price'}</h3>
                      <div className="flex flex-wrap gap-2">{market.buyback.map((i, n) => <button key={n + i.id} type="button" disabled={s.player.gold < i.price * (i.quantity || 1)} onClick={() => { soundManager.playBuy(); onChange(x => buyBack(x, n)); }} className={`${box} px-2 py-1.5 flex items-center gap-2 text-sm text-stone-200 cursor-pointer disabled:opacity-40`}><PixelItemRenderer itemId={i.id} type={i.type} size={26} />{itemName(i, language)} x{i.quantity || 1} • 🪙 {i.price * (i.quantity || 1)}</button>)}</div></section>}
                  </>
                )}
              </div>

              <aside className={`${box} p-4 flex-col gap-3 md:flex md:static md:max-h-[56vh] md:overflow-y-auto ${(tab === 'buy' ? offer : selling) ? 'flex max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-[60] max-md:max-h-[78dvh] max-md:overflow-y-auto max-md:border-t-4 max-md:border-amber-600 max-md:shadow-[0_-12px_40px_#000]' : 'hidden'}`}>
                {(tab === 'buy' ? offer : selling) && <button type="button" onClick={() => pick('')} className={`${wood} md:hidden self-end sticky top-0 z-10`}>{th ? 'ปิด' : 'Close'}</button>}
                {tab === 'buy' && offer ? (
                  <>
                    <div className="flex justify-center py-2 bg-[#0d0704]"><PixelItemRenderer itemId={offer.item.id} type={offer.item.type} size={102} /></div>
                    <ItemDetails item={offer.item} language={language} wearer={gearSlot(offer.item) ? s.player : undefined} owned={s} />
                    {offer.barter ? parts(offer.barter) : offer.item.type === 'consumable' || offer.item.type === 'material' ? (!offer.key.includes(':') &&
                      <div className="flex items-center gap-2 text-sm text-stone-200"><span>{th ? 'จำนวน' : 'Quantity'}</span>
                        <button type="button" aria-label={th ? 'ลด' : 'Less'} onClick={() => setCount(c => Math.max(1, c - 1))} className={wood}>−</button><b className="w-7 text-center tabular-nums">{count}</b><button type="button" aria-label={th ? 'เพิ่ม' : 'More'} onClick={() => setCount(c => Math.min(20, c + 1))} className={wood}>+</button>
                        <span className="ml-auto text-amber-200 font-bold">🪙 {offer.price * count}</span></div>) : null}
                    <button type="button" disabled={!canPay(offer, count)} onClick={() => doBuy(offer)} className={gold}>{offer.barter ? (th ? 'แลก' : 'Trade') : (th ? `ซื้อเก็บใส่กระเป๋า (${offer.price * count})` : `Buy (${offer.price * count})`)}</button>
                    {gearSlot(offer.item) && <div className="flex flex-col gap-1.5"><span className="text-sm text-stone-300">{th ? 'หรือซื้อแล้วสวมให้' : 'Or buy it for'}</span><div className="flex flex-wrap gap-1.5">{team.map(h => <button key={h.id} type="button" disabled={!canPay(offer, 1)} onClick={() => doBuy(offer, h.id)} className={`${wood} !py-1 !pl-1 flex items-center gap-2`}><Portrait config={dressed(h)} fallback={h.portrait} size={32} />{first(h)}</button>)}</div></div>}
                  </>
                ) : tab === 'sell' && selling ? (
                  <>
                    <div className="flex justify-center py-2 bg-[#0d0704]"><PixelItemRenderer itemId={selling.id} type={selling.type} size={102} /></div>
                    <ItemDetails item={selling} language={language} owned={s} />
                    <button type="button" onClick={() => { soundManager.playBuy(); onChange(x => sell(x, shopId, selling, 1)); }} className={gold}>{th ? `ขาย 1 ชิ้น (+${offerFor(shopId, selling)})` : `Sell one (+${offerFor(shopId, selling)})`}</button>
                    {(selling.quantity || 1) > 1 && <button type="button" onClick={() => { soundManager.playBuy(); onChange(x => sell(x, shopId, selling, selling.quantity || 1)); setPicked(''); }} className={wood}>{th ? `ขายทั้งหมด (+${offerFor(shopId, selling) * (selling.quantity || 1)})` : `Sell all (+${offerFor(shopId, selling) * (selling.quantity || 1)})`}</button>}
                  </>
                ) : <p className="py-6 text-center text-sm text-stone-300">{tab === 'sell' ? (shopId === 'lodge' ? (th ? 'เกร็ตตาให้ราคาชิ้นส่วนมอนสเตอร์ดีที่สุด' : 'Gretta pays best for monster parts.') : (th ? 'แต่ละร้านให้ราคาดีกับของที่ตัวเองขาย' : 'Each keeper pays more for their own trade.')) : (th ? 'เลือกของเพื่อดูรายละเอียด' : 'Choose something to look at.')}</p>}
              </aside>
            </div>
          )}

          {tab === 'forge' && (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-stone-200">{th ? 'ตีบวกได้ถึง +5 ทั้งของคุณและเพื่อนร่วมทีม ขั้นสูงใช้เศษเหล็กด้วย' : 'Up to +5, for you or anybody with you. Higher steps also need iron scrap.'}</p>
              {team.map(h => (
                <div key={h.id} className={`${box} p-3 flex flex-col sm:flex-row gap-3 sm:items-center`}>
                  <span className="flex items-center gap-2 w-40 shrink-0 text-sm text-amber-50"><Portrait config={dressed(h)} fallback={h.portrait} size={44} />{first(h)}</span>
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {([['weapon', h.equippedWeapon], ['armor', h.equippedArmor], ['shield', h.equipment?.offHand]] as const).map(([slot, i]) => {
                      const c = forgeCost(i), max = (i?.forgeLevel || 0) >= 5, ok = !!i && !max && s.player.gold >= c.gold && have(s.inventory, 'iron_scrap') >= c.scrap;
                      return i ? (
                        <button key={slot} type="button" disabled={!ok} onClick={() => { soundManager.playForge(); onChange(x => forge(x, h.id, slot)); }} className={`p-2 border-2 flex gap-2 items-center text-left ${RARITY[i.rarity].border} bg-[#1f1109] ${ok ? 'cursor-pointer hover:bg-[#3a1f0e]' : 'opacity-60'}`}>
                          <PixelItemRenderer itemId={i.id} type={i.type} size={36} />
                          <span className="min-w-0 text-xs"><span className={`block ${RARITY[i.rarity].text}`}>{itemName(i, language)}</span><span className="text-stone-300">{max ? (th ? 'เต็มแล้ว' : 'Done') : `🪙 ${c.gold}${c.scrap ? ` • ${th ? 'เศษเหล็ก' : 'scrap'} ${have(s.inventory, 'iron_scrap')}/${c.scrap}` : ''} → ${slot === 'weapon' ? (th ? 'โจมตี' : 'attack') : (th ? 'เกราะ' : 'armour')} +1`}</span></span>
                        </button>) : null;
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'own' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {[...team, ...s.waitingCompanions].map(h => {
                const st = heirStatus(s, h.id);
                if (!st) return null;
                const own = HEIRLOOMS[st.key], shown = st.item || st.next!;
                return (
                  <article key={h.id} className={`${box} p-3 flex flex-col gap-3`}>
                    <div className="flex gap-3 items-center">
                      <Portrait config={dressed(h)} fallback={h.portrait} size={56} />
                      <span className={`shrink-0 w-16 h-16 flex items-center justify-center ${st.item ? 'bg-[#0d0704]' : 'bg-[#6b4a2c]'}`}><PixelItemRenderer itemId={shown.id} type="weapon" size={62} className={st.item ? '' : 'brightness-0'} /></span>
                      <span className="min-w-0"><span className="block text-sm text-stone-300">{first(h)}</span><span className={`block font-bold leading-snug ${RARITY[shown.rarity].text}`}>{own.name[k]}</span>
                        <span className="flex gap-1 mt-1" aria-label={th ? `ร่างที่ ${st.form} จาก 4` : `Form ${st.form} of 4`}>{[1, 2, 3, 4].map(n => <span key={n} className={`w-5 h-2 border border-black ${st.form >= n ? 'bg-amber-300' : 'bg-stone-700'}`} />)}</span></span>
                    </div>
                    {st.item && <ul className="text-sm text-stone-200">{itemEffects(st.item, language).map(e => <li key={e}>• {e}</li>)}</ul>}
                    {st.item?.loreTh && <p className="text-sm italic text-amber-200/90">{th ? st.item.loreTh : st.item.loreEn}</p>}
                    {st.next && st.step ? (
                      <div className="mt-auto border-t-2 border-[#452814] pt-3 flex flex-col gap-2">
                        <p className="text-sm text-amber-200">{st.form === 0 ? (th ? 'ให้อัลดริกตีอาวุธที่เป็นของคุณคนเดียว' : 'Have Aldric make one that is only yours') : (th ? 'ปลุกขั้นถัดไป' : 'Wake the next form')}</p>
                        <ul className="text-sm text-emerald-200">{itemEffects(st.next, language).map(e => <li key={e}>• {e}</li>)}</ul>
                        {parts(st.step.needs)}
                        {st.levelShort && <p className="text-sm text-red-300">{th ? `ต้องเลเวล ${st.step.level}` : `Needs level ${st.step.level}`}</p>}
                        {st.bondShort && <p className="text-sm text-red-300">{th ? `ต้องสนิทกันขั้น ${st.step.bond} (คุยกันที่ค่ายพัก)` : `Needs bond ${st.step.bond} (talk at camp)`}</p>}
                        <button type="button" disabled={!st.ready} onClick={() => { soundManager.playForge(); setTold(st.form > 0 ? st.step!.line[k] : th ? 'อัลดริกยื่นมันให้คุณโดยไม่พูดอะไร มันพอดีมือราวกับรู้จักกันมาก่อน' : 'Aldric hands it over without a word. It fits your hand as if you had met before.'); onChange(x => wake(x, h.id)); }} className={gold}>🔥 {st.form === 0 ? (th ? `ตีอาวุธเล่มนี้ (${st.step.gold})` : `Make it (${st.step.gold})`) : (th ? `ปลุกอาวุธ (${st.step.gold})` : `Wake it (${st.step.gold})`)}</button>
                      </div>
                    ) : <p className="mt-auto text-sm text-amber-200">{th ? 'ตื่นเต็มที่แล้ว' : 'Fully awake.'}</p>}
                  </article>
                );
              })}
            </div>
          )}

          {tab === 'hunt' && (
            <div className="flex flex-col gap-4">
              <section className="flex flex-col gap-2">
                <h3 className="text-sm text-amber-200">{th ? `ใบล่าที่เปิดอยู่ (ทำสำเร็จแล้ว ${huntsOf(s).done} ใบ)` : `Open contracts (${huntsOf(s).done} finished)`}</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {huntsOf(s).list.map(h => {
                    const e = ENEMY_TEMPLATES[h.kind], img = monsterSprite(e), done = h.got >= h.need, prize = h.item && GAME_ITEMS[h.item];
                    return (
                      <article key={h.id} className="pixel-box-parchment p-3 flex flex-col gap-2 text-[#2b180d]">
                        <div className="flex items-end gap-3"><img src={img.url} alt="" className="pixelated h-20 w-24 object-contain" /><div className="min-w-0"><b className="block leading-snug">{(th ? e.nameTh : e.nameEn).replace(/\s*\([^)]*\)/, '')}</b><span className="text-sm tabular-nums">{th ? 'ปราบแล้ว' : 'Beaten'} {h.got}/{h.need}</span></div></div>
                        <p className="text-sm flex items-center gap-2 flex-wrap">🪙 {h.gold}{prize && <><PixelItemRenderer itemId={prize.id} type={prize.type} size={26} />{itemName(prize, language)}</>}</p>
                        <button type="button" disabled={!done} onClick={() => { soundManager.playLevelUp(); onChange(x => claimHunt(x, h.id)); setSay(th ? 'ทำดี เอานี่ไป' : 'Good work. Here.'); }} className={`${gold} mt-auto`}>{done ? (th ? 'รับรางวัล' : 'Collect') : (th ? 'ยังไม่ครบ' : 'Not yet')}</button>
                      </article>
                    );
                  })}
                </div>
              </section>
              <section className="flex flex-col gap-2">
                <h3 className="text-sm text-amber-200">{th ? 'ออกล่า (ใช้เวลาช่วงหนึ่งของวัน)' : 'Go hunting (takes part of the day)'}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {HUNTING_GROUNDS.map(g => {
                    const shut = s.player.level < g.level, wanted = huntsOf(s).list.filter(h => h.got < h.need && g.kinds.includes(h.kind));
                    return (
                      <div key={g.id} className={`${box} p-3 flex flex-col gap-2 ${shut ? 'opacity-60' : ''}`}>
                        <div className="flex justify-between gap-2"><b className="text-amber-50">{g.name[k]}</b><span className="text-sm text-stone-300">Lv.{g.level}+</span></div>
                        <p className="text-sm text-stone-300">{g.about[k]}</p>
                        <div className="flex flex-wrap items-end gap-1">{g.kinds.map(id => { const known = !!s.bestiary?.[id]; return <img key={id} src={monsterSprite(ENEMY_TEMPLATES[id]).url} alt={known ? (th ? ENEMY_TEMPLATES[id].nameTh : ENEMY_TEMPLATES[id].nameEn) : '?'} className={`pixelated h-10 w-11 object-contain ${known ? '' : 'brightness-0 invert-[.35]'}`} />; })}</div>
                        {wanted.length > 0 && <p className="text-sm text-emerald-300">📜 {th ? 'มีเป้าหมายในใบล่า' : 'A contract target lives here'}</p>}
                        <button type="button" disabled={shut} onClick={() => onHunt(g)} className={`${gold} mt-auto`}>{shut ? (th ? `ต้องเลเวล ${g.level}` : `Level ${g.level}`) : (th ? 'ออกล่า' : 'Hunt here')}</button>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {tab === 'book' && <Bestiary counts={s.bestiary || {}} language={language} />}
        </div>
      </div>
    </div>
  );
};
