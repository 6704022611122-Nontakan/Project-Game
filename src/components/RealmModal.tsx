import React from 'react';
import { GameSaveData, Language, StoryChoice } from '../types/game';
import { PART_NAMES, WEATHER_NAMES, eventDef, priceFactor } from '../engine/realm';
import { RIVALS } from '../data/worldEvents';
import { DETAILED_WORLD_REGIONS } from '../data/worldLocations';
import { soundManager } from '../audio/audioManager';

export type Pace = 'off' | 'normal' | 'fast';

interface RealmModalProps {
  gameState: GameSaveData;
  language: Language;
  pace: Pace;
  onPace: (pace: Pace) => void;
  onAct: (choice: StoryChoice) => void;
  onClose: () => void;
}

/** What is going on in the world today, and what can be done about it. */
export const RealmModal: React.FC<RealmModalProps> = ({ gameState, language, pace, onPace, onAct, onClose }) => {
  const th = language === 'th', k = th ? 1 : 0;
  const realm = gameState.realm;
  if (!realm) return null;
  const region = (id?: string) => (id && DETAILED_WORLD_REGIONS[id] ? (th ? DETAILED_WORLD_REGIONS[id].nameTh : DETAILED_WORLD_REGIONS[id].nameEn).replace(/\s*\([^)]*\)/, '') : '');
  const part = PART_NAMES[realm.part], weather = WEATHER_NAMES[realm.weather];
  const prices = Math.round((priceFactor(gameState) - 1) * 100);
  const days = [...new Set(realm.news.map(n => n.day))];

  return (
    <div className="fixed inset-0 z-50 flex overflow-y-auto p-2 sm:p-6 bg-black/85 animate-fade-in">
      <div role="dialog" aria-modal="true" aria-label={th ? 'ข่าวสารโลก' : 'World news'} className="m-auto w-full max-w-4xl pixel-box-wood border-4 border-[#120803] p-4 sm:p-6 flex flex-col gap-5 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#452814] pb-3">
          <div>
            <h2 className="text-xl font-bold text-amber-100">{th ? `วันที่ ${realm.day}` : `Day ${realm.day}`} <span className="text-base font-normal text-amber-200">{part[0]} {part[th ? 2 : 1]} • {weather[0]} {weather[th ? 2 : 1]}</span></h2>
            <p className="text-sm text-stone-300">
              {th ? 'ราคาในร้านค้า' : 'Shop prices'} {prices === 0 ? (th ? 'ปกติ' : 'normal') : `${prices > 0 ? '+' : ''}${prices}%`} • {th ? RIVALS.name[1] : RIVALS.name[0]}: {realm.rivals.fame === 0 ? (th ? 'ยังไม่มีผลงาน' : 'nothing yet') : th ? `ชิงงานไปแล้ว ${realm.rivals.fame} ครั้ง` : `${realm.rivals.fame} jobs taken`}
            </p>
          </div>
          <button type="button" autoFocus onClick={() => { soundManager.playClick(); onClose(); }} className="pixel-btn-wood px-4 py-2 text-sm text-amber-100 cursor-pointer">{th ? 'ปิด' : 'Close'}</button>
        </div>

        <section className="flex flex-col gap-3">
          <h3 className="text-base font-bold text-amber-300">{th ? 'กำลังเกิดขึ้น' : 'Happening now'}</h3>
          {realm.active.length === 0 && <p className="text-sm text-stone-300">{th ? 'ตอนนี้ยังสงบ' : 'All quiet, for now.'}</p>}
          {realm.active.map(a => {
            const def = eventDef(a.id);
            if (!def) return null;
            const step = def.steps[a.step], left = Math.max(0, a.due - realm.day), isLast = a.step === def.steps.length - 1;
            return (
              <article key={a.id} className={`border-2 p-3 sm:p-4 flex flex-col gap-3 ${def.friendly ? 'border-emerald-700 bg-emerald-950/40' : a.step === 0 ? 'border-amber-700 bg-[#241206]' : 'border-red-700 bg-red-950/40'}`}>
                <div className="flex items-start gap-3">
                  <span className="text-3xl shrink-0">{def.icon}</span>
                  <div className="min-w-0">
                    <h4 className="text-base font-bold text-amber-50">{def.name[k]} <span className="text-sm font-normal text-stone-300">• {region(def.region)}</span></h4>
                    <p className="text-sm text-amber-50 leading-relaxed"><b>{step.title[k]}</b> {step.text[k]}</p>
                    <p className={`text-sm mt-1 ${left <= 1 && !def.friendly ? 'text-red-300 font-bold' : 'text-stone-300'}`}>
                      ⏳ {def.friendly ? (th ? `อยู่อีก ${left} วัน` : `${left} day(s) left`)
                        : isLast ? (th ? `จะสายเกินไปในอีก ${left} วัน` : `Too late in ${left} day(s)`)
                        : (th ? `จะแย่ลงในอีก ${left} วัน` : `Gets worse in ${left} day(s)`)}
                    </p>
                  </div>
                </div>
                <div className="grid gap-2">
                  {def.options.filter(o => !o.requiredCondition || o.requiredCondition(gameState)).map(o => {
                    const locked = o.lockedReason?.(gameState);
                    return (
                      <button key={o.id} type="button" data-world-option={o.id} disabled={!!locked} onClick={() => { soundManager.playClick(); onAct(o); }}
                        className={`text-left px-3 py-2.5 border-2 border-black text-sm flex items-center justify-between gap-3 ${locked ? 'bg-stone-900 text-stone-400 cursor-not-allowed' : o.type === 'combat' ? 'bg-[#4a0d0d] text-red-50 cursor-pointer hover:bg-[#5f1414]' : o.type === 'roll' ? 'bg-[#1e1b4b] text-indigo-50 cursor-pointer hover:bg-[#2b2768]' : 'bg-[#3a1f0e] text-amber-50 cursor-pointer hover:bg-[#4d2a14]'}`}>
                        <span>{th ? o.textTh : o.textEn}</span>
                        <span className="shrink-0 text-xs text-stone-200">{locked ? `🔒 ${th ? locked.th : locked.en}` : o.type === 'combat' ? '⚔️' : o.tag || ''}</span>
                      </button>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </section>

        <section className="flex flex-col gap-3">
          <h3 className="text-base font-bold text-amber-300">{th ? 'ข่าวที่ผ่านมา' : 'The news so far'}</h3>
          {days.length === 0 && <p className="text-sm text-stone-300">{th ? 'ยังไม่มีข่าว' : 'No news yet.'}</p>}
          <div className="max-h-64 overflow-y-auto flex flex-col gap-3 pr-1">
            {days.map(d => (
              <div key={d}>
                <div className="text-sm text-stone-400 mb-1">{d === realm.day ? (th ? 'วันนี้' : 'Today') : th ? `วันที่ ${d}` : `Day ${d}`}</div>
                <ul className="flex flex-col gap-1">
                  {realm.news.filter(n => n.day === d).map(n => (
                    <li key={n.key} className={`text-sm leading-relaxed ${n.tone === 'bad' ? 'text-red-200' : n.tone === 'good' ? 'text-emerald-200' : 'text-stone-200'}`}>{n.icon} {th ? n.th : n.en}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-wrap items-center gap-2 border-t-2 border-[#452814] pt-3">
          <span className="text-sm text-stone-200 mr-1">{th ? 'เวลาเดินเองขณะคุณอยู่เฉยๆ' : 'Time passes while you stand still'}</span>
          {(['off', 'normal', 'fast'] as Pace[]).map(p => (
            <button key={p} type="button" aria-pressed={pace === p} onClick={() => { soundManager.playClick(); onPace(p); }}
              className={`px-3 py-1.5 border-2 text-sm cursor-pointer ${pace === p ? 'bg-amber-600 border-amber-300 text-stone-950 font-bold' : 'bg-[#140b06] border-[#452814] text-stone-200'}`}>
              {{ off: th ? 'หยุด' : 'Off', normal: th ? 'ปกติ' : 'Normal', fast: th ? 'เร็ว' : 'Fast' }[p]}
            </button>
          ))}
        </section>
      </div>
    </div>
  );
};
