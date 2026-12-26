import React from 'react';
import { Item, Language } from '../types/game';
import { itemName, RARITY } from './ItemDetails';
import { PixelItemRenderer } from './PixelItemRenderer';
import { soundManager } from '../audio/audioManager';

export interface OutcomeScene {
  icon: string;
  title: string;
  /** What the Dungeon Master tells the player happened. */
  narrative?: string;
  /** Gains, losses and other consequences. */
  lines: string[];
  /** Loot, shown as pictures. */
  items?: Item[];
  tone: 'success' | 'failure' | 'neutral';
  onContinue: () => void;
}

const TONE = {
  success: 'text-emerald-300 border-emerald-700',
  failure: 'text-red-300 border-red-800',
  neutral: 'text-amber-300 border-[#5c371d]'
};

export const OutcomeModal: React.FC<{ scene: OutcomeScene; language: Language }> = ({ scene, language }) => (
  <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/80 animate-fade-in">
    <div role="dialog" aria-modal="true" aria-label={scene.title} className="relative w-full max-w-lg max-h-[88dvh] pixel-box-wood border-4 border-[#120803] p-5 sm:p-6 flex flex-col gap-4 shadow-2xl">
      <div className="pixel-rivet absolute top-2 left-2" />
      <div className="pixel-rivet absolute top-2 right-2" />
      <div className="flex items-center gap-3 border-b-2 border-[#452814] pb-3">
        <span className="text-3xl shrink-0">{scene.icon}</span>
        <h3 className={`font-bold text-base sm:text-lg leading-snug ${TONE[scene.tone].split(' ')[0]}`}>{scene.title}</h3>
      </div>
      <div className="overflow-y-auto min-h-0 flex flex-col gap-4">
        {scene.narrative && (
          <p className="text-amber-100 text-sm sm:text-base leading-relaxed whitespace-pre-line">{scene.narrative}</p>
        )}
        {scene.lines.length > 0 && (
          <ul className={`flex flex-col gap-1 p-3 bg-[#140b05] border text-sm ${TONE[scene.tone].split(' ')[1]}`}>
            {scene.lines.map((line, i) => <li key={i} className="text-stone-200">{line}</li>)}
          </ul>
        )}
        {!!scene.items?.length && (
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2" aria-label={language === 'th' ? 'ของที่ได้' : 'Loot'}>
            {Object.values(scene.items.reduce<Record<string, { item: Item; n: number }>>((m, i) => { (m[i.id] ||= { item: i, n: 0 }).n += i.quantity || 1; return m; }, {})).map(({ item, n }) => (
              <li key={item.id} className={`p-1.5 border-2 bg-[#140b05] flex items-center gap-2 ${RARITY[item.rarity].border}`}>
                <PixelItemRenderer itemId={item.id} type={item.type} size={38} />
                <span className={`text-sm leading-snug ${RARITY[item.rarity].text}`}>{itemName(item, language)}{n > 1 ? ` x${n}` : ''}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <button
        type="button"
        autoFocus
        onClick={() => { soundManager.playClick(); scene.onContinue(); }}
        className="pixel-btn-gold w-full py-3 font-pixel font-bold text-sm text-stone-950 cursor-pointer shrink-0"
      >
        {language === 'th' ? 'ดำเนินเรื่องต่อ' : 'Continue'}
      </button>
    </div>
  </div>
);
