import React, { useState } from 'react';
import { Companion, GameSaveData, Language } from '../types/game';
import { BOND_NAMES, CompanionId, TRAITS, nameOf } from '../data/companyPowers';
import { TALKS, TalkReply } from '../data/companyTalks';
import { hasTalkedToday, nextBond } from '../engine/company';
import { describePower } from '../engine/powers';
import { soundManager } from '../audio/audioManager';
import { Portrait } from './Portrait';
import { dressed } from '../art/dress';

export type SmallTalk = 'supportive' | 'curious' | 'stern';

interface CampTalkProps {
  gameState: GameSaveData;
  language: Language;
  /** What they say when there is nothing in particular to talk about. */
  idle: (c: Companion) => string;
  onSelect?: (id: string) => void;
  onTalk: (id: string, reply: number) => void;
  onSmallTalk: (c: Companion, kind: SmallTalk) => { en: string; th: string };
}

const SMALL: [SmallTalk, [string, string]][] = [
  ['supportive', ['"I am glad that you are here."', '"ดีใจที่มีเจ้าอยู่ด้วย"']],
  ['curious', ['"Tell me something about yourself."', '"เล่าเรื่องของเจ้าให้ฟังหน่อย"']],
  ['stern', ['"Keep your eyes open tomorrow."', '"พรุ่งนี้ระวังตัวให้มาก"']]
];

/** Hearts for the bond: how far a friendship has come. */
export const BondHearts: React.FC<{ bond?: number; language: Language }> = ({ bond = 0, language }) => (
  <span className="text-sm whitespace-nowrap"><span className="text-rose-300 tracking-wide" aria-hidden="true">{'♥'.repeat(bond)}<span className="text-stone-600">{'♥'.repeat(4 - bond)}</span></span> <span className="text-stone-200">{BOND_NAMES[bond][language === 'th' ? 1 : 0]}</span></span>
);

export const CampTalk: React.FC<CampTalkProps> = ({ gameState, language, idle, onSelect, onTalk, onSmallTalk }) => {
  const th = language === 'th', k = th ? 1 : 0;
  const { party } = gameState;
  const [who, setWho] = useState(() => (party.find(c => { const n = nextBond(c); return n?.kind === 'talk' && n.ready && !hasTalkedToday(gameState, c); }) || party[0])?.id);
  const [answer, setAnswer] = useState<{ id: string; text: string; gained: string[] } | null>(null);
  const c = party.find(x => x.id === who) || party[0];
  if (!c) return null;

  const next = nextBond(c), talked = hasTalkedToday(gameState, c);
  const story = next?.kind === 'talk' && next.ready ? TALKS[c.id as CompanionId]?.[next.talk] : undefined;
  const shown = answer?.id === c.id ? answer : null;

  const say = (r: TalkReply, i: number) => {
    soundManager.playHeal();
    const step = next!.step, gained = [`💛 +${r.relation}`];
    const trait = step === 1 ? TRAITS[`bond_${c.id}`] : step === 2 ? TRAITS[`taught_${c.id}`] : null;
    if (trait) gained.push(`${trait.icon} ${step === 1 ? nameOf(c.id)[k] : (th ? 'คุณได้เรียนรู้' : 'You learned')}: ${trait.name[k]} (${describePower(trait.power, language).join(', ')})`);
    if (step === 1) gained.push(th ? '⭐ ปลดล็อกท่าประจำตัว เรียกใช้ได้ในการต่อสู้' : '⭐ Signature move unlocked for battle');
    if (step === 2) gained.push(th ? `📖 เรื่องของ${nameOf(c.id)[k]}กำลังจะเริ่ม เมื่อสนิทกันมากกว่านี้` : `📖 ${nameOf(c.id)[k]}'s own story opens once you are closer`);
    if (step === 4) gained.push(th ? '⭐ ท่าประจำตัวแรงขึ้นครึ่งหนึ่ง' : '⭐ Their signature move is half as strong again');
    setAnswer({ id: c.id, text: r.answer[k], gained });
    onTalk(c.id, i);
  };

  return (
    <section className="bg-[#1a0e07] p-4 border-2 border-[#5c371d] flex flex-col gap-4 shrink-0" aria-label={th ? 'คุยกันรอบกองไฟ' : 'By the fire'}>
      <h4 className="text-base font-bold text-amber-200">🔥 {th ? 'คุยกันรอบกองไฟ' : 'By the fire'}</h4>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {party.map(x => {
          const n = nextBond(x), hasNews = n?.kind === 'talk' && n.ready && !hasTalkedToday(gameState, x);
          return (
            <button key={x.id} type="button" aria-pressed={x.id === c.id} onClick={() => { soundManager.playClick(); setWho(x.id); onSelect?.(x.id); }}
              className={`relative shrink-0 flex items-center gap-2 pr-3 border-2 cursor-pointer ${x.id === c.id ? 'border-amber-300 bg-[#4a2509] text-amber-50' : 'border-[#452814] bg-[#170c06] text-stone-300'}`}>
              <Portrait config={dressed(x)} fallback={x.portrait} size={40} /><span className="text-sm">{nameOf(x.id)[k]}</span>
              {hasNews && <span className="text-xs bg-rose-300 text-stone-950 font-bold px-1">{th ? 'อยากคุย' : 'wants to talk'}</span>}
            </button>
          );
        })}
      </div>

      <div className="flex gap-4 items-start">
        <span className="shrink-0 hidden sm:block"><Portrait config={dressed(c)} fallback={c.portrait} size={96} /></span>
        <div className="min-w-0 flex-1 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1"><span className="text-base font-bold text-amber-50">{th ? nameOf(c.id)[1] : c.name}</span><BondHearts bond={c.bond} language={language} /></div>
          {shown ? (
            <>
              <p className="text-base leading-relaxed text-stone-100">{shown.text}</p>
              {shown.gained.length > 0 && <ul className="text-sm text-emerald-200 flex flex-col gap-0.5">{shown.gained.map(g => <li key={g}>{g}</li>)}</ul>}
            </>
          ) : story && !talked ? (
            <>
              <h5 className="text-sm font-bold text-amber-300">{story.title[k]}</h5>
              <p className="text-base leading-relaxed text-stone-100">{story.text[k]}</p>
              <div className="flex flex-col gap-2">
                {story.replies.map((r, i) => (
                  <button key={r.say[0]} type="button" data-talk={i} onClick={() => say(r, i)} className="pixel-btn-wood text-left px-4 py-3 text-sm text-amber-50 cursor-pointer">{r.say[k]}</button>
                ))}
              </div>
            </>
          ) : (
            <>
              <p className="text-base leading-relaxed text-stone-100">{idle(c)}</p>
              {talked ? (
                <p className="text-sm text-stone-300">{th ? 'วันนี้คุยกันแล้ว พรุ่งนี้ค่อยคุยต่อ' : 'You have talked today. Tomorrow is another evening.'}</p>
              ) : (
                <div className="flex flex-col sm:flex-row gap-2">
                  {SMALL.map(([kind, text]) => (
                    <button key={kind} type="button" onClick={() => { soundManager.playClick(); const r = onSmallTalk(c, kind); setAnswer({ id: c.id, text: th ? r.th : r.en, gained: [] }); }}
                      className="pixel-btn-wood flex-1 text-left px-3 py-2.5 text-sm text-amber-50 cursor-pointer">{text[k]}</button>
                  ))}
                </div>
              )}
              {next && !next.ready && (
                <p className="text-sm text-stone-300">{th ? `ความสัมพันธ์ ${c.relationship} จาก ${next.needs} ก่อน${nameOf(c.id)[k]}จะเปิดใจมากกว่านี้` : `Relationship ${c.relationship} of ${next.needs} before ${nameOf(c.id)[k]} opens up more`}</p>
              )}
              {next?.kind === 'quest' && next.ready && <p className="text-sm text-amber-200">📖 {th ? `${nameOf(c.id)[k]}มีเรื่องอยากขอ ไปนั่งที่โต๊ะยาวในโรงเตี๊ยมด้วยกัน` : `${nameOf(c.id)[k]} has something to ask. Sit down together at the long table in the inn.`}</p>}
            </>
          )}
        </div>
      </div>
    </section>
  );
};
