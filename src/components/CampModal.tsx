import React, { useState } from 'react';
import { PlayerStats, Companion, Language, Item } from '../types/game';
import { translations } from '../localization/translations';
import { soundManager } from '../audio/audioManager';
import { Flame, X, MessageSquare, Moon, Sparkles, HeartHandshake, Utensils, Heart, Droplet, Shield, BookOpen, BrainCircuit } from 'lucide-react';
import { PixelItemRenderer } from './PixelItemRenderer';
import { handleModalWheel } from '../utils/scrollHelper';
import { CompanionIntelligenceEngine } from '../engine/companionIntelligenceEngine';
import { COMPANION_TEMPLATES } from '../data/companions';
import { CLASS_PERSONAL_QUEST_TEMPLATES } from '../data/personalQuests';

interface CampModalProps {
  player: PlayerStats;
  party: Companion[];
  inventory?: Item[];
  language: Language;
  onClose: () => void;
  onLongRest: () => void;
  onCompanionChat: (companionId: string, replyType: 'supportive' | 'curious' | 'stern') => void;
  onShareFood?: (companionId: string, item: Item) => void;
  onReviveCompanion?: (companionId: string) => void;
}

export const CampModal: React.FC<CampModalProps> = ({
  player,
  party,
  inventory = [],
  language,
  onClose,
  onLongRest,
  onCompanionChat,
  onShareFood,
  onReviveCompanion
}) => {
  const t = translations[language];
  const [selectedCompanionId, setSelectedCompanionId] = useState<string | null>(party[0]?.id || null);
  const [hasRested, setHasRested] = useState(false);
  const [sharedFoodToast, setSharedFoodToast] = useState<string | null>(null);
  const [companionReply, setCompanionReply] = useState<{ textEn: string; textTh: string; type: string } | null>(null);

  const activeCompanion = party.find(c => c.id === selectedCompanionId) || party[0];

  const handleSelectCompanion = (id: string) => {
    soundManager.playClick();
    setSelectedCompanionId(id);
    setCompanionReply(null);
  };

  const handleRest = () => {
    soundManager.playHeal();
    onLongRest();
    setHasRested(true);
  };

  const hasReviveItem = inventory.some(i => i.revivesDowned && (i.quantity || 1) > 0);
  const reviveItem = inventory.find(i => i.revivesDowned && (i.quantity || 1) > 0);

  // Filter food and hearty provisions from inventory
  const foodItems = inventory.filter(i => 
    i.type === 'consumable' && 
    (i.revivesDowned || (i.hpRestore && i.hpRestore > 0) || (i.mpRestore && i.mpRestore > 0)) &&
    (i.revivesDowned || i.id.includes('meat') || i.id.includes('stew') || i.id.includes('bread') || i.id.includes('boar') || i.id.includes('mead') || i.id.includes('wine') || i.id.includes('brandy') || i.id.includes('feast') || i.id.includes('vitality') || i.id.includes('potion'))
  );

  const handleFeed = (item: Item) => {
    if (!activeCompanion || !onShareFood) return;
    soundManager.playHeal();
    onShareFood(activeCompanion.id, item);
    const msg = language === 'th' 
      ? `🍖 แบ่งปัน ${item.nameFallbackTh} ให้กับ ${activeCompanion.name} เรียบร้อย! (+ความสัมพันธ์ & ฟื้นฟูพลัง)`
      : `🍖 Shared ${item.nameFallbackEn} with ${activeCompanion.name}! (+Morale & Vitals)`;
    setSharedFoodToast(msg);
    setTimeout(() => setSharedFoodToast(null), 3500);
  };

  const handleChat = (replyType: 'supportive' | 'curious' | 'stern') => {
    if (!activeCompanion) return;
    soundManager.playClick();
    onCompanionChat(activeCompanion.id, replyType);
    const bondingResult = CompanionIntelligenceEngine.recordCampBonding(activeCompanion, replyType, player.name);
    setCompanionReply({
      textEn: bondingResult.responseEn,
      textTh: bondingResult.responseTh,
      type: replyType
    });
  };

  // Default campfire idle dialogue for all 9 companions, reflecting on recent memories if present
  const getIdleCampfireDialogue = (comp: Companion) => {
    const keyMemory = comp.memories && comp.memories.length > 0 ? comp.memories[0] : null;
    if (keyMemory) {
      if (keyMemory.type === 'saved_companion') {
        return language === 'th'
          ? '"ข้ายังจำได้ดีตอนที่ท่านฝ่าดงคมดาบเข้ามาช่วยชีวิตข้าไว้... หากไม่มีท่าน ข้าคงไม่ได้มานั่งผิงไฟอยู่ตรงนี้"'
          : '"I still remember when you pulled me back from the brink of death in combat... I wouldn\'t be sitting by this hearth without you."';
      }
      if (keyMemory.type === 'boss_defeated') {
        return language === 'th'
          ? `"ชัยชนะเหนือ ${keyMemory.titleTh} ยังคงก้องกังวานอยู่ในจิตใจ พวกเราผ่านศึกนั้นมาด้วยกันอย่างภาคภูมิ"`
          : `"Our triumph over ${keyMemory.titleEn} still echoes in my mind. We stood our ground as one."`;
      }
      if (keyMemory.type === 'disagreement') {
        return language === 'th'
          ? `"เกี่ยวกับเรื่อง ${keyMemory.titleTh}... ข้ายังคงรู้สึกขัดใจอยู่บ้าง แต่การเดินทางร่วมกันทำให้ข้าเข้าใจมุมมองของท่านมากขึ้น"`
          : `"Regarding ${keyMemory.titleEn}... I still hold reservations, but traveling together has helped me see your burden."`;
      }
      if (keyMemory.type === 'signature_moment' || keyMemory.type === 'helped_innocent') {
        return language === 'th'
          ? '"การที่ท่านยื่นมือเข้าช่วยผู้บริสุทธิ์ในครั้งนั้น พิสูจน์ให้เห็นชัดเจนว่าท่านคือผู้นำที่ข้าภาคภูมิใจที่ได้ติดตาม"'
          : '"Standing up for the innocent back then proved without doubt that you are a leader I am proud to follow."';
      }
    }

    switch (comp.id) {
      case 'aria':
        return language === 'th'
          ? '"กองไฟคืนนี้ชวนให้นึกถึงค่ำคืนก่อนศึกใหญ่... ขอบคุณที่เปิดโอกาสให้ข้าต่อสู้เคียงข้างท่าน ข้าจะไม่ทำให้ปาร์ตี้ของเราต้องผิดหวัง"'
          : '"The fire tonight reminds me of the eve of battle... Thank you for allowing me to hold the shield at your side. I will not fail our party."';
      case 'kael':
        return language === 'th'
          ? '"เปลวไฟนี้มีกระแสเอเธอร์สีครามเจือปนจางๆ ผลึกคริสตัลในป่าเอเธอร์วู้ดกำลังสื่อสารกับบางสิ่งลึกขึ้นไปทางเหนือ ข้ากำลังถอดรหัสบันทึกโบราณอยู่"'
          : '"This hearthfire carries a faint cerulean harmonic. The crystal in Aetherwood resonates with something further north. I am currently deciphering the ancient grimoire."';
      case 'mira':
        return language === 'th'
          ? '"ฮ่า! ย่างเนื้อกระต่ายได้อร่อยดีนี่นา หัวหน้า! เดินทางกับท่านสนุกกว่าวิ่งหนียามในเมืองหลวงเยอะเลย คืนนี้ข้าจะช่วยเฝ้ายามรอบค่ายให้เอง!"'
          : '"Ha! Roast rabbit turns out mighty fine, boss! Traveling with you is far better than dodging watchmen in the south. I\'ll take the midnight watch around camp!"';
      case 'tomas':
        return language === 'th'
          ? '"ถ้าท่านไม่มาช่วยข้าไว้จากซากเกวียน ป่านนี้ข้าคงกลายเป็นอาหารหมาป่าเงาไปแล้ว... ข้าสาบานว่าจะใช้คันธนูนี้ปกป้องท่านจนสุดลมหายใจ"'
          : '"Had you not pried that broken wagon beam off me, I would be wolf feed by now... I pledge my bow to protect our banner to my dying breath."';
      case 'boran':
        return language === 'th'
          ? '"อ่า ความอบอุ่นของกองไฟชวนให้นึกถึงเตาหลอมใหญ่แห่งไอรอนสไปร์ เบียร์ดีๆ สักแก้วกับสหายที่ไว้ใจได้ ไม่มีสิ่งใดในโลกเทียบได้เลย!"'
          : '"Ah, the warmth of fire reminds me of the great mountain hearth of Ironspire. A sturdy pint and faithful comrades—nothing beats it in this world!"';
      case 'lyra':
        return language === 'th'
          ? '"เงามืดร่ายรำอย่างนุ่มนวลรอบกองไฟของท่าน... อย่าได้กลัวพวกมันเลย ในราตรีที่มืดมิด เขตอาคมสีเลือดของข้าจะคอยคุ้มครองนิทราของท่านเอง"'
          : '"The shadows dance so delicately around your fire. Do not fear them; in the pitch black, my scarlet wards will watch over your dreams."';
      case 'eldor':
        return language === 'th'
          ? '"พักผ่อนเถิดนักเดินทางหนุ่ม แม้แต่พายุที่โหดร้ายที่สุดในประวัติศาสตร์ก็ยังต้องสงบลงเมื่อรุ่งอรุณมาถึง ขอให้ไออุ่นช่วยฟื้นฟูจิตวิญญาณของท่าน"'
          : '"Rest easy, young traveler. Even the fiercest storms in the annals of history subsided when morning broke. Let the soothing heat replenish your spirit."';
      case 'grok':
        return language === 'th'
          ? '"ไฟอุ่น! อาหารอร่อย! กร็อกลับขวานกับหินริมน้ำเสร็จแล้ว พรุ่งนี้ถ้ามีตัวร้ายหน้าไหนโผล่มา กร็อกจะทุบให้เละเลย!"'
          : '"Fire warm! Food good! Grok sharpen axe on river stone. Tomorrow, Grok smash any evil thing that steps into our path!"';
      case 'roland':
        return language === 'th'
          ? '"ผมเช็ดเขม่าคบเพลิงและเติมน้ำมันสนเตรียมไว้แล้วครับ ตราบใดที่ผมยังอยู่ จะไม่มีอสูรตัวใดลอบเข้ามาทำร้ายแคมป์ของเราในความมืดแน่นอน!"'
          : '"I cleaned the soot from our torches and replenished the pitch oil. As long as I draw breath, no beast will ambush our camp from the shadows!"';
      default:
        return language === 'th'
          ? '"เปลวไฟนี้ช่วยให้จิตใจสงบลง ร่วมเดินทางกับคุณทำให้ข้ามีความหวัง"'
          : '"The hearthfire brings peace to my weary soul. Traveling with you gives me hope."';
    }
  };

  return (
    <div 
      onWheel={handleModalWheel}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md animate-fade-in select-none overflow-y-auto"
    >
      <div className="w-full max-w-4xl bg-gradient-to-b from-[#1c120c] via-[#100a06] to-[#080503] rounded-3xl border-2 border-amber-600/50 shadow-[0_0_60px_rgba(245,158,11,0.25)] flex flex-col max-h-[90vh] overflow-hidden relative my-auto">
        {/* Ember particle glow overlay */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-amber-600/15 rounded-full blur-3xl pointer-events-none"></div>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-amber-900/40 bg-black/40 relative z-10 shrink-0">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-500 animate-pulse" />
            <h2 className="text-base sm:text-lg font-bold text-amber-200 font-['Cinzel',serif]">
              {t.campTitle}
            </h2>
          </div>
          <button
            onClick={() => { soundManager.playClick(); onClose(); }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Feedback Alert Toast */}
        {sharedFoodToast && (
          <div className="mx-6 mt-3 p-2.5 bg-emerald-950/90 border border-emerald-500 text-emerald-200 text-xs font-pixel text-center animate-fade-in relative z-20">
            {sharedFoodToast}
          </div>
        )}

        {/* Campfire Visual Stage & Banter */}
        <div className="p-4 sm:p-6 flex flex-col gap-5 overflow-y-auto relative z-10 flex-1 min-h-0 touch-scroll overscroll-contain">
          {/* Campfire Centerpiece */}
          <div className="flex flex-col items-center justify-center py-2 text-center">
            <div className="relative mb-2">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-t from-amber-600 via-orange-500 to-yellow-300 flex items-center justify-center text-4xl sm:text-5xl shadow-[0_0_50px_#f59e0b] border-2 border-yellow-200 animate-pulse">
                🔥
              </div>
              <div className="absolute -inset-4 border border-amber-500/20 rounded-full animate-ping pointer-events-none"></div>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-amber-100 font-['Cinzel',serif]">
              {language === 'th' ? 'กองไฟใต้แสงค่ำคืนแห่งเอเธอร์เรีย' : 'Night Hearthfire of Aetheria'}
            </h3>
            <p className="text-xs text-amber-200/70 max-w-md mt-0.5 font-['Noto_Sans_Thai',sans-serif]">
              {t.campDesc}
            </p>
          </div>

          {/* Long Rest Action */}
          <div className="bg-slate-950/80 p-4 rounded-2xl border border-amber-700/40 flex flex-wrap items-center justify-between gap-3 shadow-lg shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-indigo-950 border border-indigo-600/50 flex items-center justify-center text-2xl shrink-0">
                <Moon className="w-6 h-6 text-indigo-300" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-indigo-200 font-['Cinzel',serif]">
                  {t.restCampfire}
                </h4>
                <span className="text-xs text-slate-400 font-['Noto_Sans_Thai',sans-serif]">
                  {language === 'th' ? 'ฟื้นฟู HP/MP ของทุกคนในปาร์ตี้จนเต็ม 100% และปลุกสหายที่หมดสติ' : 'Recovers full vitality and mana for all party members and revives downed companions.'}
                </span>
              </div>
            </div>

            <button
              disabled={hasRested}
              onClick={handleRest}
              className={`py-2.5 px-5 rounded-xl font-bold text-xs shadow-md transition flex items-center gap-1.5 cursor-pointer ${
                hasRested
                  ? 'bg-slate-900 border border-slate-700 text-slate-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-slate-950 shadow-[0_0_15px_#f59e0b]'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>{hasRested ? (language === 'th' ? 'พักแรมเรียบร้อยแล้ว ✓' : 'Rested Successfully ✓') : (language === 'th' ? 'เริ่มพักแรมยาว' : 'Take Long Rest')}</span>
            </button>
          </div>

          {/* Downed Companion Revive Action Banner */}
          {party.length > 0 && activeCompanion?.isDowned && (
            <div className="bg-red-950/80 p-4 rounded-2xl border-2 border-red-600/70 flex flex-wrap items-center justify-between gap-3 shadow-[0_0_20px_rgba(239,68,68,0.3)] shrink-0 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-900/60 border border-red-500 flex items-center justify-center text-xl shrink-0">
                  🪶
                </div>
                <div>
                  <div className="text-sm font-bold text-red-200 font-pixel">
                    {language === 'th' ? `⚠️ ${activeCompanion.name} กำลังหมดสติจากการต่อสู้!` : `⚠️ ${activeCompanion.name} is Downed from Battle!`}
                  </div>
                  <div className="text-xs text-red-300/80 font-['Noto_Sans_Thai',sans-serif]">
                    {language === 'th' ? 'ใช้ขนนกฟีนิกซ์หรือยาอายุวัฒนะชุบชีวิต หรือกดพักแรมยาวด้านบนเพื่อฟื้นคืนชีพ' : 'Use a Phoenix Feather / Elixir, or take a Long Rest above to revive.'}
                  </div>
                </div>
              </div>

              {onReviveCompanion && (
                <button
                  type="button"
                  disabled={!hasReviveItem}
                  onClick={() => {
                    soundManager.playLevelUp();
                    onReviveCompanion(activeCompanion.id);
                  }}
                  className={`py-2 px-4 rounded-xl text-xs font-bold font-pixel flex items-center gap-1.5 transition ${
                    hasReviveItem
                      ? 'bg-amber-600 hover:bg-amber-500 text-stone-950 border border-amber-300 shadow-lg cursor-pointer'
                      : 'bg-stone-900 border border-stone-800 text-stone-500 cursor-not-allowed'
                  }`}
                >
                  <span>🪶</span>
                  <span>
                    {hasReviveItem 
                      ? (language === 'th' ? `ชุบชีวิต (${reviveItem?.nameFallbackTh || 'ขนนกฟีนิกซ์'})` : `Revive (${reviveItem?.nameFallbackEn || 'Phoenix Feather'})`)
                      : (language === 'th' ? 'ไม่มีไอเทมชุบชีวิต' : 'No Revive Item')}
                  </span>
                </button>
              )}
            </div>
          )}

          {/* Food & Provisions Sharing Section */}
          {party.length > 0 && activeCompanion && (
            <div className="bg-slate-950/80 p-4 rounded-2xl border border-amber-800/40 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-300 uppercase tracking-wider font-['Cinzel',serif]">
                  <Utensils className="w-4 h-4 text-amber-400" />
                  <span>{language === 'th' ? `แบ่งปันอาหาร & เสบียงรอบกองไฟกับ ${activeCompanion.name}` : `Share Provisions with ${activeCompanion.name}`}</span>
                </div>
                <div className="text-[11px] text-stone-400 font-mono">
                  HP: <strong className="text-red-400">{activeCompanion.hp}/{activeCompanion.maxHp}</strong> • MP: <strong className="text-cyan-400">{activeCompanion.mp}/{activeCompanion.maxMp}</strong>
                </div>
              </div>

              {foodItems.length === 0 ? (
                <div className="p-3 bg-stone-900/60 rounded-xl border border-stone-800 text-stone-500 text-xs font-pixel text-center">
                  {language === 'th' ? 'ไม่มีอาหารหรือเสบียงในกระเป๋า (หาซื้อได้ที่โรงเตี๊ยมเอลเดอร์มัวร์)' : 'No food or rations in inventory. Visit Eldermoor Tavern to buy provisions.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {foodItems.map(item => (
                    <div key={item.id} className="p-2.5 bg-slate-900/90 rounded-xl border border-slate-800 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-8 h-8 bg-black rounded flex items-center justify-center shrink-0">
                          <PixelItemRenderer itemId={item.id} size={24} />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-amber-200 truncate font-['Noto_Sans_Thai',sans-serif]">
                            {language === 'th' ? item.nameFallbackTh : item.nameFallbackEn}
                          </div>
                          <div className="text-[10px] text-stone-400 flex items-center gap-1.5 font-mono">
                            {item.hpRestore && <span className="text-emerald-400">+{item.hpRestore} HP</span>}
                            {item.mpRestore && <span className="text-cyan-400">+{item.mpRestore} MP</span>}
                            <span className="text-amber-400">x{item.quantity || 1}</span>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleFeed(item)}
                        className="px-2.5 py-1 rounded bg-amber-700 hover:bg-amber-600 text-stone-950 font-bold text-[10px] font-pixel shrink-0 transition cursor-pointer"
                      >
                        {language === 'th' ? 'เลี้ยงอาหาร' : 'Feed'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Companion Banter & Conversations */}
          {party.length > 0 && activeCompanion && (
            <div className="bg-slate-950/85 p-5 rounded-2xl border border-amber-800/40 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider font-['Cinzel',serif]">
                  <MessageSquare className="w-4 h-4 text-amber-500" />
                  <span>{t.talkToCompanions}</span>
                </div>

                {/* Companion Selector Tabs */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {party.map(comp => (
                    <button
                      key={comp.id}
                      onClick={() => handleSelectCompanion(comp.id)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shrink-0 font-pixel ${
                        activeCompanion.id === comp.id
                          ? 'bg-amber-950 border-amber-500 text-amber-200 shadow-md'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <span className="text-base">{comp.portrait}</span>
                      <span>{comp.name.split(' ')[0]}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Active Companion Status & Identity Plaque */}
              {(() => {
                const compTemplate = COMPANION_TEMPLATES[activeCompanion.id];
                const relBadge = CompanionIntelligenceEngine.getRelationshipBadge(activeCompanion.relationship || 0, language);
                const role = language === 'th'
                  ? (activeCompanion.narrativeRoleTh || compTemplate?.narrativeRoleTh)
                  : (activeCompanion.narrativeRoleEn || compTemplate?.narrativeRoleEn);
                const motivation = language === 'th'
                  ? (activeCompanion.motivationTh || compTemplate?.motivationTh)
                  : (activeCompanion.motivationEn || compTemplate?.motivationEn);
                const classQuest = CLASS_PERSONAL_QUEST_TEMPLATES[activeCompanion.classId as keyof typeof CLASS_PERSONAL_QUEST_TEMPLATES];

                return (
                  <div className="flex flex-col gap-3">
                    {/* Header line with badge and role */}
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-[#140b06] p-2.5 rounded-xl border border-amber-900/40 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-amber-300 font-pixel">{activeCompanion.name}</span>
                        <span className="text-stone-400 font-pixel text-[10px] uppercase">
                          ({activeCompanion.raceId} • {activeCompanion.classId} • Lv.{activeCompanion.level})
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {/* Mood Indicator */}
                        <span className="text-[10px] px-2 py-0.5 border border-amber-700/60 bg-black/60 text-amber-300 font-pixel flex items-center gap-1">
                          <span>{activeCompanion.currentMood === 'devoted' ? '🛡️' : activeCompanion.currentMood === 'inspired' ? '✨' : activeCompanion.currentMood === 'frustrated' ? '💢' : activeCompanion.currentMood === 'tense' ? '⚡' : activeCompanion.currentMood === 'thoughtful' ? '📜' : '😊'}</span>
                          <span>{activeCompanion.currentMood ? (language === 'th' ? (activeCompanion.currentMood === 'devoted' ? 'ภักดี' : activeCompanion.currentMood === 'inspired' ? 'ฮึกเหิม' : activeCompanion.currentMood === 'frustrated' ? 'หงุดหงิด' : activeCompanion.currentMood === 'tense' ? 'ตึงเครียด' : activeCompanion.currentMood === 'thoughtful' ? 'ครุ่นคิด' : 'สบายใจ') : activeCompanion.currentMood) : (language === 'th' ? 'สบายใจ' : 'Content')}</span>
                        </span>
                        {/* Relationship status badge */}
                        <span className={`text-[10px] px-2 py-0.5 border font-pixel font-bold ${relBadge.color}`}>
                          {relBadge.label} ({activeCompanion.relationship > 0 ? `+${activeCompanion.relationship}` : activeCompanion.relationship})
                        </span>
                      </div>
                    </div>

                    {/* Companion Dialogue Box */}
                    <div className="flex items-start gap-3.5 bg-slate-900/80 p-4 rounded-xl border border-amber-900/50 shadow-inner">
                      <div className="w-12 h-12 rounded-xl bg-slate-950 border border-amber-600/40 flex items-center justify-center text-3xl shrink-0">
                        {activeCompanion.portrait}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-bold text-amber-300 font-['Cinzel',serif]">
                            {activeCompanion.name}
                          </span>
                          {companionReply && (
                            <span className="text-[9px] font-pixel text-emerald-400 bg-emerald-950/80 border border-emerald-600 px-1.5 py-0.5 uppercase tracking-wider">
                              {language === 'th' ? '✦ ตอบกลับการสนทนา ✦' : '✦ Response ✦'}
                            </span>
                          )}
                        </div>

                        {companionReply ? (
                          <div className="p-2.5 bg-amber-950/40 border border-amber-700/60 rounded-lg animate-fade-in">
                            <p className="text-xs sm:text-sm text-amber-100 leading-relaxed italic font-['Noto_Sans_Thai',sans-serif]">
                              "{language === 'th' ? companionReply.textTh : companionReply.textEn}"
                            </p>
                          </div>
                        ) : (
                          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed italic font-['Noto_Sans_Thai',sans-serif]">
                            {getIdleCampfireDialogue(activeCompanion)}
                          </p>
                        )}

                        {role && (
                          <div className="mt-2 pt-2 border-t border-slate-800 text-[11px] text-stone-400 flex flex-wrap gap-2">
                            <span><strong className="text-amber-400 font-pixel">{language === 'th' ? 'บทบาท:' : 'Role:'}</strong> {role}</span>
                            {motivation && (
                              <span>• <strong className="text-amber-400 font-pixel">{language === 'th' ? 'เป้าหมาย:' : 'Goal:'}</strong> {motivation}</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Personal Quest / Calling Teaser */}
                    {classQuest && (
                      <div className="p-3 bg-[#110904] rounded-xl border border-[#3d200e] text-xs flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <BookOpen className="w-4 h-4 text-amber-400 shrink-0" />
                          <div>
                            <span className="font-pixel text-[10px] text-amber-400 uppercase font-bold block">
                              ✦ {language === 'th' ? 'ภารกิจและเป้าหมายส่วนตัว (Personal Calling):' : 'Personal Calling & Quest:'}
                            </span>
                            <span className="text-stone-300 font-medium font-['Noto_Sans_Thai',sans-serif]">
                              {language === 'th' ? classQuest.titleTh : classQuest.titleEn}
                            </span>
                          </div>
                        </div>
                        <span className="text-[10px] font-pixel text-amber-300 bg-amber-950/60 px-2 py-0.5 border border-amber-700/60 shrink-0">
                          {language === 'th' ? `ขั้นที่ ${classQuest.currentStage}/${classQuest.maxStages}` : `Stage ${classQuest.currentStage}/${classQuest.maxStages}`}
                        </span>
                      </div>
                    )}

                    {/* Interactive Player Reply Choices */}
                    <div className="flex flex-col sm:flex-row gap-2 pt-1">
                      <button
                        onClick={() => handleChat('supportive')}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-amber-950/80 border border-slate-700 hover:border-amber-500 text-slate-200 text-xs text-left transition flex items-center gap-2 cursor-pointer group shadow"
                      >
                        <HeartHandshake className="w-4 h-4 text-emerald-400 shrink-0 group-hover:scale-110 transition-transform" />
                        <div>
                          <span className="font-bold block text-stone-100 font-pixel text-[11px]">
                            {language === 'th' ? '1. มิตรภาพอันแน่นแฟ้น (+ความผูกพัน)' : '1. Comradeship (+Approval)'}
                          </span>
                          <span className="text-[10px] text-stone-400 font-['Noto_Sans_Thai',sans-serif]">
                            {language === 'th' ? '"เราคือสหายร่วมเป็นร่วมตาย ข้าไว้ใจเจ้า"' : '"We are comrades through blood and fire. I trust you."'}
                          </span>
                        </div>
                      </button>

                      <button
                        onClick={() => handleChat('curious')}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-indigo-950/80 border border-slate-700 hover:border-indigo-500 text-slate-200 text-xs text-left transition flex items-center gap-2 cursor-pointer group shadow"
                      >
                        <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 group-hover:scale-110 transition-transform" />
                        <div>
                          <span className="font-bold block text-stone-100 font-pixel text-[11px]">
                            {language === 'th' ? '2. เปิดใจถามถึงอดีต (ค้นหาตำนาน)' : '2. Inquire Past (Lore & Calling)'}
                          </span>
                          <span className="text-[10px] text-stone-400 font-['Noto_Sans_Thai',sans-serif]">
                            {language === 'th' ? '"เล่าเรื่องราวอดีตของเจ้าให้ข้าฟังเพิ่มเติมหน่อย"' : '"Tell me more of your past and what drives you."'}
                          </span>
                        </div>
                      </button>

                      <button
                        onClick={() => handleChat('stern')}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-red-950/80 border border-slate-700 hover:border-red-500 text-slate-200 text-xs text-left transition flex items-center gap-2 cursor-pointer group shadow"
                      >
                        <Shield className="w-4 h-4 text-orange-400 shrink-0 group-hover:scale-110 transition-transform" />
                        <div>
                          <span className="font-bold block text-stone-100 font-pixel text-[11px]">
                            {language === 'th' ? '3. เตือนสติเชิงยุทธวิธี (เตรียมพร้อมรบ)' : '3. Tactical Vigilance (Stern)'}
                          </span>
                          <span className="text-[10px] text-stone-400 font-['Noto_Sans_Thai',sans-serif]">
                            {language === 'th' ? '"อันตรายอยู่รอบตัว อย่าให้ความลังเลทำลายเรา"' : '"Danger surrounds us. Keep your blade ready."'}
                          </span>
                        </div>
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
