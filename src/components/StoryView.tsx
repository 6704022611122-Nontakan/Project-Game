import React, { useState } from 'react';
import { StoryNode, StoryChoice, Language, GameSaveData } from '../types/game';
import { translations } from '../localization/translations';
import { Sparkles, Dices, Swords, MessageSquare, ArrowRight, Compass } from 'lucide-react';
import { soundManager } from '../audio/audioManager';

interface StoryViewProps {
  currentNode: StoryNode;
  gameState: GameSaveData;
  language: Language;
  onSelectChoice: (choice: StoryChoice) => void;
  isProcessing: boolean;
  onInitiatePartyVote?: () => void;
  onTriggerDynamicDMEvent?: () => void;
  isOnlineParty?: boolean;
}

export const StoryView: React.FC<StoryViewProps> = ({
  currentNode,
  gameState,
  language,
  onSelectChoice,
  isProcessing,
  onInitiatePartyVote,
  onTriggerDynamicDMEvent,
  isOnlineParty
}) => {
  const t = translations[language];

  const narration = language === 'th' ? currentNode.narrationTh : currentNode.narrationEn;
  const sceneName = language === 'th' ? currentNode.sceneNameTh : currentNode.sceneNameEn;
  const speaker = language === 'th' ? (currentNode.speakerTh || t.dmNarrator) : (currentNode.speakerEn || t.dmNarrator);

  // Filter choices based on condition and consumed state
  // ONLY hide choices that are explicitly flagged as one-time / once / hideIfConsumed
  const isOneTimeChoice = (choice: StoryChoice) => {
    return Boolean(choice.hideIfConsumed || choice.once || choice.isOneTime || choice.type === 'companion_recruit');
  };

  const validChoices = currentNode.choices.filter(choice => {
    if (choice.requiredCondition && !choice.requiredCondition(gameState)) {
      return false;
    }
    // Only hide if choice is flagged as one-time and was consumed
    if (isOneTimeChoice(choice) && gameState.consumedChoiceIds.includes(choice.id)) {
      return false;
    }
    return true;
  });

  // Safe fallback actions if all choices were consumed or none remain
  const fallbackChoices: StoryChoice[] = [];
  if (validChoices.length === 0) {
    if (currentNode.id !== 'village_hub') {
      fallbackChoices.push({
        id: 'fallback_return_village',
        textEn: '✦ Return to Eldermoor Village Square (Safe Haven)',
        textTh: '✦ เดินทางกลับสู่ลานจัตุรัสหมู่บ้านเอลเดอร์มัวร์ (จุดพักปลอดภัย)',
        type: 'narrative',
        nextNodeId: 'village_hub',
        tag: 'Navigation Fallback'
      });
    } else {
      fallbackChoices.push(
        {
          id: 'fallback_explore_forest',
          textEn: '✦ Venture Forth into the Aetherwood Edge',
          textTh: '✦ ออกเดินทางสู่ชายป่าเอเธอร์วูด',
          type: 'narrative',
          nextNodeId: 'forest_entrance',
          tag: 'Exploration'
        },
        {
          id: 'fallback_enter_tavern',
          textEn: '✦ Enter the Gilded Gryphon Tavern',
          textTh: '✦ เข้าสู่โรงเตี๊ยมกริฟฟอนทองคำ',
          type: 'narrative',
          nextNodeId: 'eldermoor_tavern',
          tag: 'Rest & Rumors'
        }
      );
    }
  }

  const displayedChoices = validChoices.length > 0 ? validChoices : fallbackChoices;

  return (
    <div className="relative z-10 w-full max-w-4xl mx-auto flex flex-col gap-4 py-4 px-3 sm:px-6 select-none">
      {/* Scene Location Banner - Medieval Engraved Wood Plaque */}
      <div className="pixel-box-wood flex items-center justify-between px-4 py-2 relative">
        <div className="pixel-rivet absolute -top-1 -left-1" />
        <div className="pixel-rivet absolute -top-1 -right-1" />
        <div className="pixel-rivet absolute -bottom-1 -left-1" />
        <div className="pixel-rivet absolute -bottom-1 -right-1" />

        <div className="flex items-center gap-2.5 text-xs text-amber-200">
          <Compass className="w-4 h-4 text-amber-400 animate-spin-slow shrink-0" />
          <span className="font-pixel text-[11px] font-bold tracking-wider uppercase">
            {language === 'th' ? `องก์ที่ ${currentNode.act} • ตอนที่ ${currentNode.chapter}` : `Act ${currentNode.act} • Chapter ${currentNode.chapter}`}
          </span>
          <span className="text-amber-600 font-pixel">◆</span>
          <span className="text-stone-300 font-pixel text-xs">{sceneName}</span>
        </div>
      </div>

      {/* Main RPG Dialogue & Narration Window: Heavy Wooden Frame + Parchment Interior */}
      <div className="pixel-box-wood p-5 sm:p-7 shadow-2xl relative overflow-hidden border-4 border-[#140b05]">
        <div className="pixel-rivet absolute top-2.5 left-2.5" />
        <div className="pixel-rivet absolute top-2.5 right-2.5" />
        <div className="pixel-rivet absolute bottom-2.5 left-2.5" />
        <div className="pixel-rivet absolute bottom-2.5 right-2.5" />

        {/* Decorative corner rune */}
        <div className="absolute top-2 right-4 text-amber-500/10 text-5xl font-serif select-none pointer-events-none">
          ⚔️
        </div>

        {/* Speaker Nameplate & Portrait Badge */}
        <div className="flex items-center gap-3.5 mb-5 pb-3 border-b-2 border-[#3d2414]">
          <div className="w-14 h-14 bg-[#140a04] border-2 border-[#663b1b] flex items-center justify-center text-3xl shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)] shrink-0 relative">
            <div className="pixel-rivet absolute -top-1 -left-1 scale-75" />
            <div className="pixel-rivet absolute -top-1 -right-1 scale-75" />
            <div className="pixel-rivet absolute -bottom-1 -left-1 scale-75" />
            <div className="pixel-rivet absolute -bottom-1 -right-1 scale-75" />
            <span className="drop-shadow">{currentNode.speakerPortrait || '📜'}</span>
          </div>

          <div>
            <div className="inline-block px-2.5 py-0.5 bg-[#361c0c] border border-[#78421c] text-xs uppercase tracking-wider text-amber-300 font-bold font-pixel shadow">
              {speaker}
            </div>
            <div className="text-[10px] text-amber-400/70 font-pixel mt-1 flex items-center gap-1">
              <span>✦</span>
              <span>{language === 'th' ? 'เรื่องราวกำลังดำเนิน...' : 'The chronicle unfolds...'}</span>
            </div>
          </div>
        </div>

        {/* Narration Text Content on Parchment Tone */}
        <div className="text-amber-100 text-base sm:text-lg leading-relaxed space-y-3.5 font-normal font-['Noto_Sans_Thai',sans-serif] text-left">
          {narration.split('\n\n').map((paragraph, idx) => (
            <p key={idx} className="first-letter:text-2xl first-letter:font-bold first-letter:text-amber-300 first-letter:font-pixel">
              {paragraph}
            </p>
          ))}
        </div>

        {/* Processing Indicator */}
        {isProcessing && (
          <div className="mt-4 pt-3 border-t-2 border-[#3d2414] flex items-center gap-2 text-xs text-amber-400 animate-pulse font-pixel">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>{t.worldResponding}</span>
          </div>
        )}
      </div>

      {/* Choice Selection Area */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between text-xs font-bold text-amber-300 tracking-wide uppercase px-1 font-pixel">
          <div className="flex items-center gap-2">
            <span>⚔️</span>
            <span>{t.makeChoicePrompt}</span>
          </div>
          <div className="flex items-center gap-2">
            {onTriggerDynamicDMEvent && (
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => {
                  soundManager.playClick();
                  onTriggerDynamicDMEvent();
                }}
                className="pixel-btn px-2.5 py-1 bg-gradient-to-r from-purple-950 to-indigo-950 hover:from-purple-900 hover:to-indigo-900 border border-purple-400 text-purple-200 text-[10px] font-pixel flex items-center gap-1.5 shadow"
                title={language === 'th' ? 'ทอยเหตุการณ์แบบสุ่มจากผู้คุมเกม (Dynamic DM)' : 'Encounter Dynamic Dungeon Master Event'}
              >
                <span>🎲</span>
                <span>{language === 'th' ? 'เหตุการณ์ Dynamic DM' : 'Dynamic DM Event'}</span>
              </button>
            )}
            {onInitiatePartyVote && validChoices.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  onInitiatePartyVote();
                }}
                className="pixel-btn px-2.5 py-1 bg-gradient-to-r from-blue-950 to-indigo-900 hover:from-blue-800 hover:to-indigo-800 border border-cyan-400 text-cyan-200 text-[10px] font-pixel flex items-center gap-1.5 shadow"
              >
                <span>🗳️</span>
                <span>{language === 'th' ? 'เปิดการลงมติปาร์ตี้' : 'Call Party Vote'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Available Choice Buttons - Handcrafted Wooden Plaques with Iron Trim */}
        <div className="grid grid-cols-1 gap-2.5">
          {displayedChoices.length > 0 ? (
            displayedChoices.map((choice) => {
              const text = language === 'th' ? choice.textTh : choice.textEn;
              const isRoll = choice.type === 'roll';
              const isCombat = choice.type === 'combat';
              const isShop = choice.type === 'shop' || choice.type === 'tavern_menu';
              const isFallback = choice.id.startsWith('fallback_');

              return (
                <button
                  key={choice.id}
                  disabled={isProcessing}
                  onClick={() => {
                    soundManager.playClick();
                    onSelectChoice(choice);
                  }}
                  className={`pixel-btn group relative text-left p-3.5 sm:p-4 border-2 border-black transition-all flex items-center justify-between gap-3 ${
                    isProcessing
                      ? 'bg-stone-900/60 text-stone-500 cursor-not-allowed'
                      : isFallback
                      ? 'bg-gradient-to-r from-amber-950 to-stone-900 border-amber-500 text-amber-200'
                      : isCombat
                      ? 'bg-gradient-to-r from-[#450a0a] to-[#260505] hover:from-[#5c0f0f] hover:to-[#380707] text-red-100 border-[#7f1d1d]'
                      : isRoll
                      ? 'bg-gradient-to-r from-[#1e1b4b] to-[#110e2e] hover:from-[#2e2970] hover:to-[#1a1645] text-indigo-100 border-[#4338ca]'
                      : isShop
                      ? 'bg-gradient-to-r from-[#451a03] to-[#290e02] hover:from-[#5c2304] hover:to-[#381403] text-amber-100 border-[#92400e]'
                      : 'pixel-btn-wood text-amber-100'
                  }`}
                >
                  <div className="pixel-rivet absolute top-1.5 left-1.5" />
                  <div className="pixel-rivet absolute top-1.5 right-1.5" />
                  <div className="pixel-rivet absolute bottom-1.5 left-1.5" />
                  <div className="pixel-rivet absolute bottom-1.5 right-1.5" />

                  <div className="flex items-center gap-3 pl-2">
                    <span className="text-lg shrink-0">
                      {isCombat ? <Swords className="w-5 h-5 text-red-400 group-hover:scale-110 transition" /> :
                       isRoll ? <Dices className="w-5 h-5 text-indigo-300 group-hover:rotate-12 transition" /> :
                       <ArrowRight className="w-4 h-4 text-amber-400 group-hover:translate-x-1 transition" />}
                    </span>
                    <span className="text-sm sm:text-base font-medium leading-snug font-['Noto_Sans_Thai',sans-serif]">
                      {text}
                    </span>
                  </div>

                  {choice.tag && (
                    <span className="shrink-0 text-[10px] px-2 py-0.5 bg-[#140b05] text-amber-300 font-pixel border border-[#5c371d] shadow">
                      {choice.tag}
                    </span>
                  )}
                </button>
              );
            })
          ) : (
            <div className="pixel-box-wood p-4 text-stone-400 text-xs text-center font-pixel">
              {language === 'th' ? 'ไม่มีการตัดสินใจเพิ่มเติมในฉากนี้ กรุณาเลือกสำรวจต่อจากแผนที่หรือลานหมู่บ้าน' : 'No further choices available in this scene. Proceed via the world map or village hub.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
