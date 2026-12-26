import React, { useState } from 'react';
import { AIMode, Companion, FormationRow, GameSaveData, Language, PlayerStats } from '../types/game';
import { COMPANION_TEMPLATES } from '../data/companions';
import { CLASSES } from '../data/classes';
import { RACES } from '../data/races';
import { COMPANION_IDS, CRESTS, CompanionId, JOBS, LOVED_GIFTS, PAIRS, PERKS, RENOWN_NAMES, RENOWN_STEPS, SIGNATURES, TRAITS, nameOf } from '../data/companyPowers';
import { LEADS } from '../data/companyStories';
import { SPECIALISATIONS } from '../data/skillTreesExtra';
import { WORLD_EVENTS } from '../data/worldEvents';
import {
  activePairs, choosePath, choosePerk, companyOf, everyone, giveGift, isAway, moveToInn, moveToParty, nextBond, openPerks, renown, renownRank, withCompany
} from '../engine/company';
import { EVENT_DAYS, MAX_MISSIONS, canSend, missionChance, sendMission } from '../engine/companyLife';
import { describePower } from '../engine/powers';
import { CombatRoleEngine } from '../engine/combatRoleEngine';
import { soundManager } from '../audio/audioManager';
import { itemName } from './ItemDetails';
import { BondHearts } from './CampTalk';
import { Portrait } from './Portrait';
import { dressed } from '../art/dress';

interface PartyModalProps {
  gameState: GameSaveData;
  language: Language;
  /** Applies a change to the save, with an optional message for the player. */
  onChange: (change: (s: GameSaveData) => GameSaveData, message?: string) => void;
  onUpdateFormation: (characterId: string, formation: FormationRow) => void;
  onOpenInventoryForMember: (characterId: string) => void;
  onReviveCompanion: (companionId: string) => void;
  onClose: () => void;
}

const ROWS: [FormationRow, [string, string]][] = [['front', ['Front', 'แถวหน้า']], ['middle', ['Middle', 'แถวกลาง']], ['back', ['Back', 'แถวหลัง']]];
const MODES: [AIMode, [string, string], [string, string]][] = [
  ['balanced', ['Balanced', 'สมดุล'], ['Does what their role does best.', 'ทำตามหน้าที่ที่ถนัด']],
  ['aggressive', ['Fierce', 'ดุดัน'], ['Never guards or sings. Weapon damage +15%.', 'ไม่ตั้งการ์ดและไม่เสริมพลังเพื่อน ดาเมจอาวุธ +15%']],
  ['defensive', ['Protector', 'คุ้มกัน'], ['Shields whoever is below half HP.', 'กันให้คนที่ HP ต่ำกว่าครึ่ง']],
  ['support', ['Support', 'สนับสนุน'], ['Cures conditions and inspires the others.', 'ล้างสถานะผิดปกติและเสริมพลังเพื่อน']]
];
const plain = (s: string) => s.replace(/\s*\([^)]*\)/g, '');
const btn = (on: boolean) => `px-3 py-2 border-2 text-sm cursor-pointer ${on ? 'bg-amber-600 border-amber-300 text-stone-950 font-bold' : 'bg-[#170c06] border-[#452814] text-stone-200 hover:border-amber-600'}`;

const Bar: React.FC<{ value: number; max: number; color: string }> = ({ value, max, color }) => (
  <span className="block h-1.5 bg-black border border-stone-700"><span className={`block h-full ${color}`} style={{ width: `${Math.max(0, Math.min(100, (value / max) * 100))}%` }} /></span>
);

export const PartyModal: React.FC<PartyModalProps> = ({ gameState: s, language, onChange, onUpdateFormation, onOpenInventoryForMember, onReviveCompanion, onClose }) => {
  const th = language === 'th', k = th ? 1 : 0;
  const [tab, setTab] = useState<'team' | 'people' | 'errands' | 'company'>('team');
  const [who, setWho] = useState('player');
  const [gifts, setGifts] = useState(false);
  const [sending, setSending] = useState<string[]>([]);
  const company = companyOf(s), day = s.realm?.day ?? 1;
  const members = [s.player, ...s.party, ...s.waitingCompanions];
  const chosen = members.find(m => m.id === who) || s.player;
  const c = chosen.id === 'player' ? null : (chosen as Companion);
  const first = (x: { name: string; id: string }) => (x.id === 'player' ? x.name : nameOf(x.id)[k]);
  const kind = (m: PlayerStats | Companion) => `${plain(th ? RACES[m.raceId].nameTh : RACES[m.raceId].nameEn)} ${plain(th ? CLASSES[m.classId].nameTh : CLASSES[m.classId].nameEn)}`;
  const perksLeft = openPerks(s), pairs = activePairs(s.party, company.pacts);
  const atInn = s.waitingCompanions.filter(x => !isAway(s, x.id));

  const tabs: [typeof tab, string, boolean][] = [
    ['team', th ? 'ทีม' : 'Team', false], ['people', th ? 'ผู้คน' : 'People', COMPANION_IDS.some(id => company.people[id]?.status === 'lead')],
    ['errands', th ? 'งานนอก' : 'Errands', atInn.length > 0 && company.missions.length < MAX_MISSIONS], ['company', th ? 'คณะ' : 'Company', perksLeft > 0]
  ];

  const memberButton = (m: PlayerStats | Companion) => {
    const away = isAway(s, m.id);
    return (
      <button key={m.id} type="button" data-member={m.id} aria-pressed={chosen.id === m.id} onClick={() => { soundManager.playClick(); setWho(m.id); setGifts(false); }}
        className={`w-full flex items-center gap-2.5 p-1.5 border-2 text-left cursor-pointer ${chosen.id === m.id ? 'border-amber-300 bg-[#4a2509]' : 'border-[#452814] bg-[#170c06] hover:border-amber-700'}`}>
        <Portrait config={dressed(m)} fallback={m.portrait} size={44} />
        <span className="min-w-0 flex-1 flex flex-col gap-1">
          <span className="text-sm font-bold text-amber-50 truncate">{first(m)} <span className="font-normal text-stone-300">Lv.{m.level}</span></span>
          {away ? <span className="text-xs text-cyan-200">🚶 {th ? 'ออกไปทำงาน' : 'On an errand'}</span> : m.isDowned ? <span className="text-xs text-red-300">{th ? 'หมดสติ' : 'Down'}</span>
            : <><Bar value={m.hp} max={m.maxHp} color="bg-red-500" /><Bar value={m.mp} max={Math.max(1, m.maxMp)} color="bg-cyan-500" /></>}
        </span>
      </button>
    );
  };

  const detail = () => {
    const role = CombatRoleEngine.ROLE_DEFINITIONS[CombatRoleEngine.resolveCharacterRole(chosen)];
    const isWalking = !c || s.party.some(x => x.id === c.id), away = !!c && isAway(s, c.id);
    const next = c && nextBond(c), move = c && SIGNATURES[c.id as CompanionId];
    const traits = (chosen.traits || []).filter(id => TRAITS[id] && !id.startsWith('perk_'));
    const paths = c && c.level >= 3 && !c.specialisationId ? SPECIALISATIONS.filter(p => p.classId === c.classId) : [];
    const path = chosen.specialisationId ? SPECIALISATIONS.find(p => p.id === chosen.specialisationId) : null;
    const loved = c ? LOVED_GIFTS[c.id as CompanionId] || [] : [];
    const canGive = s.inventory.filter(i => i.type === 'consumable' || i.type === 'material' || loved.includes(i.id));
    return (
      <div className="flex flex-col gap-4 min-w-0">
        <div className="flex items-start gap-3">
          <Portrait config={dressed(chosen)} fallback={chosen.portrait} size={88} />
          <div className="min-w-0 flex flex-col gap-1">
            <h3 className="text-lg font-bold text-amber-50 leading-tight">{c && th ? `${nameOf(c.id)[1]}` : chosen.name}</h3>
            <p className="text-sm text-stone-300">{kind(chosen)} • Lv.{chosen.level} • {role.icon} {th ? plain(role.nameTh) : role.nameEn}</p>
            {c && <BondHearts bond={c.bond} language={language} />}
            <p className="text-sm text-stone-200 tabular-nums">HP {chosen.hp}/{chosen.maxHp} • MP {chosen.mp}/{chosen.maxMp} • AC {chosen.ac} • ATK {chosen.atk}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => { soundManager.playClick(); onOpenInventoryForMember(chosen.id); }} disabled={!isWalking} className={`${btn(false)} disabled:opacity-40`}>🎒 {th ? 'ของสวมใส่' : 'Gear'}</button>
          {c && <button type="button" disabled={away || c.giftDay === day} onClick={() => { soundManager.playClick(); setGifts(!gifts); }} className={`${btn(gifts)} disabled:opacity-40 disabled:cursor-not-allowed`}>🎁 {c.giftDay === day ? (th ? 'ให้ของขวัญวันนี้แล้ว' : 'Gift given today') : (th ? 'ให้ของขวัญ' : 'Give a gift')}</button>}
          {c && c.isDowned && <button type="button" onClick={() => onReviveCompanion(c.id)} className={btn(true)}>{th ? 'ชุบชีวิต' : 'Revive'}</button>}
          {c && (isWalking
            ? <button type="button" onClick={() => { soundManager.playClick(); onChange(x => moveToInn(x, c.id), th ? `${first(c)}จะรออยู่ที่โรงเตี๊ยม` : `${first(c)} will wait at the inn`); }} className={btn(false)}>🏠 {th ? 'ให้พักที่โรงเตี๊ยม' : 'Rest at the inn'}</button>
            : !away && <button type="button" disabled={s.party.length >= 4} onClick={() => { soundManager.playClick(); onChange(x => moveToParty(x, c.id), th ? `${first(c)}กลับมาร่วมทาง` : `${first(c)} is back on the road`); }} className={`${btn(true)} disabled:opacity-40 disabled:cursor-not-allowed`}>{s.party.length >= 4 ? (th ? 'ทีมเต็ม ให้คนอื่นพักก่อน' : 'Party full: rest someone first') : (th ? 'เรียกกลับเข้าทีม' : 'Bring along')}</button>)}
        </div>

        {gifts && c && (
          <div className="border-2 border-[#5c371d] bg-[#120904] p-3 flex flex-col gap-2">
            <p className="text-sm text-stone-200">{th ? `ให้ได้วันละชิ้น ${first(c)}ชอบของบางอย่างเป็นพิเศษ (♥)` : `One a day. ${first(c)} has favourites (♥).`}</p>
            {canGive.length === 0 && <p className="text-sm text-stone-300">{th ? 'ไม่มีของที่ให้ได้' : 'Nothing to give.'}</p>}
            <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
              {canGive.map(i => (
                <button key={i.id} type="button" data-gift={i.id} onClick={() => {
                  soundManager.playHeal(); setGifts(false);
                  const { gained } = giveGift(s, c.id, i.id);
                  onChange(x => giveGift(x, c.id, i.id).state, gained >= 8 ? (th ? `💛 ${first(c)}ชอบมาก! +${gained}` : `💛 ${first(c)} loves it! +${gained}`) : (th ? `${first(c)}ขอบคุณ +${gained}` : `${first(c)} says thank you. +${gained}`));
                }} className={btn(false)}>{i.icon} {itemName(i, language)} x{i.quantity || 1}{loved.includes(i.id) && (c.bond || 0) > 0 ? ' ♥' : ''}</button>
              ))}
            </div>
          </div>
        )}

        {c && next && (
          <div className="border-2 border-[#5c371d] bg-[#120904] p-3 flex flex-col gap-1.5">
            <p className="text-sm text-amber-200">{th ? 'ก้าวต่อไป' : 'Next step'}: {next.kind === 'quest'
              ? (next.ready ? (th ? `เรื่องของ${first(c)}เริ่มได้แล้ว ไปที่โต๊ะยาวในโรงเตี๊ยม` : `${first(c)}'s own story is ready: go to the long table at the inn`) : (th ? `เรื่องของ${first(c)}` : `${first(c)}'s own story`))
              : next.ready ? (th ? 'คุยกันที่ค่ายพัก' : 'Talk by the campfire') : (th ? 'เปิดใจคุยกัน' : 'A real conversation')}</p>
            <Bar value={Math.max(0, c.relationship)} max={next.needs} color="bg-rose-400" />
            <p className="text-sm text-stone-300 tabular-nums">{th ? 'ความสัมพันธ์' : 'Relationship'} {c.relationship} / {next.needs}</p>
          </div>
        )}
        {c && c.relationship <= 10 && <p className="text-sm text-red-200">⚠️ {th ? 'ถ้าความสัมพันธ์ลดถึง 0 เขาจะเริ่มเก็บของ' : 'At 0 they start packing.'}</p>}

        {paths.length > 0 && c && (
          <div className="flex flex-col gap-2">
            <h4 className="text-sm font-bold text-amber-300">{th ? `ช่วย${first(c)}เลือกเส้นทาง (ครั้งเดียว)` : `Help ${first(c)} choose a path (once)`}</h4>
            <div className="grid sm:grid-cols-2 gap-2">
              {paths.map(p => (
                <button key={p.id} type="button" data-path={p.id} onClick={() => { soundManager.playLevelUp(); onChange(x => choosePath(x, c.id, p.id), `${p.icon} ${first(c)}: ${p.name[k]}`); }}
                  className="p-3 border-2 border-amber-500 bg-[#3a1f0e] text-left flex flex-col gap-1 cursor-pointer hover:bg-[#4d2a14]">
                  <span className="text-sm font-bold text-amber-50">{p.icon} {p.name[k]}</span>
                  <span className="text-sm text-emerald-200">{describePower(p.power, language).join(' • ')}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {move && (
          <div className={`border-2 p-3 ${(c!.bond || 0) ? 'border-amber-600 bg-[#241206]' : 'border-[#452814] bg-[#120904]'}`}>
            <p className="text-sm font-bold text-amber-50">{move.icon} {th ? 'ท่าประจำตัว' : 'Signature'}: {th ? move.nameFallbackTh : move.nameFallbackEn}{(c!.bond || 0) >= 4 && ' ★'}</p>
            <p className="text-sm text-stone-200">{th ? move.descFallbackTh : move.descFallbackEn}</p>
            {!(c!.bond || 0) && <p className="text-sm text-stone-300">🔒 {th ? 'ปลดล็อกเมื่อคุยกันอย่างเปิดใจครั้งแรก' : 'Opens after your first real conversation'}</p>}
          </div>
        )}

        {(traits.length > 0 || path) && (
          <ul className="flex flex-col gap-1 text-sm">
            {path && <li><span className="text-amber-50">{path.icon} {path.name[k]}</span> <span className="text-emerald-200">{describePower(path.power, language).join(', ')}</span></li>}
            {traits.map(id => <li key={id}><span className="text-amber-50">{TRAITS[id].icon} {TRAITS[id].name[k]}</span> <span className="text-emerald-200">{describePower(TRAITS[id].power, language).join(', ')}</span></li>)}
          </ul>
        )}

        <div className="flex flex-col gap-2">
          <h4 className="text-sm font-bold text-amber-300">{th ? 'ตำแหน่งยืน' : 'Position'}</h4>
          <div className="flex flex-wrap gap-2">{ROWS.map(([row, name]) => <button key={row} type="button" aria-pressed={chosen.formation === row} disabled={!isWalking} onClick={() => { soundManager.playClick(); onUpdateFormation(chosen.id, row); }} className={`${btn(chosen.formation === row)} disabled:opacity-50`}>{name[k]}</button>)}</div>
        </div>
        {c && isWalking && (
          <div className="flex flex-col gap-2">
            <h4 className="text-sm font-bold text-amber-300">{th ? 'นิสัยตอนสู้' : 'In battle'}</h4>
            <div className="grid sm:grid-cols-2 gap-2">
              {MODES.map(([mode, name, text]) => (
                <button key={mode} type="button" aria-pressed={c.aiMode === mode} onClick={() => { soundManager.playClick(); onChange(x => ({ ...x, party: x.party.map(y => (y.id === c.id ? { ...y, aiMode: mode } : y)) })); }}
                  className={`${btn(c.aiMode === mode)} text-left`}><span className="block">{name[k]}</span><span className={`block text-xs font-normal ${c.aiMode === mode ? 'text-stone-900' : 'text-stone-300'}`}>{text[k]}</span></button>
              ))}
            </div>
          </div>
        )}
        {c && (
          <div className="flex flex-col gap-1 text-sm text-stone-200 leading-relaxed">
            <p>{th ? c.personalityTh : c.personalityEn}</p>
            <p><b className="text-emerald-300">{th ? 'ชอบ' : 'Likes'}</b> {th ? c.likesTh : c.likesEn}</p>
            <p><b className="text-red-300">{th ? 'ไม่ชอบ' : 'Dislikes'}</b> {th ? c.dislikesTh : c.dislikesEn}</p>
            {(c.bond || 0) >= 1 && <p><b className="text-amber-300">{th ? 'กลัว' : 'Fears'}</b> {th ? c.fearTh : c.fearEn}</p>}
            {(c.bond || 0) >= 2 && <p><b className="text-amber-300">{th ? 'ความลับ' : 'Secret'}</b> {th ? c.secretTh : c.secretEn}</p>}
          </div>
        )}
      </div>
    );
  };

  const people = () => (
    <div className="grid sm:grid-cols-2 gap-2.5">
      {COMPANION_IDS.map(id => {
        const t = COMPANION_TEMPLATES[id], known = company.people[id], here = everyone(s).find(x => x.id === id), lead = LEADS.find(l => l.id === id);
        const met = here || known || company.away.some(x => x.id === id) || (id === 'aria' && s.visitedNodes.includes('village_square')) || (id === 'kael' && s.visitedNodes.includes('kael_recruitment_scene')) ||
          (id === 'mira' && s.visitedNodes.includes('hearthfire_inn')) || (id === 'tomas' && s.visitedNodes.some(n => n.startsWith('rescue_guard')));
        const status = here ? (isAway(s, id) ? (th ? '🚶 ออกไปทำงาน' : '🚶 On an errand') : s.party.some(x => x.id === id) ? (th ? '⚔️ อยู่ในทีม' : '⚔️ In your party') : (th ? '🏠 รออยู่ที่โรงเตี๊ยม' : '🏠 At the inn'))
          : known?.status === 'lead' && lead ? `${lead.icon} ${lead.where[k]}: ${th ? `อยู่อีก ${Math.max(1, known.day + lead.days - day)} วัน` : `${Math.max(1, known.day + lead.days - day)} day(s) left`}`
          : known?.status === 'missed' ? (th ? '🔎 จากไปแล้ว ยังตามหาได้' : '🔎 Gone, but can be found')
          : !met ? (th ? 'ยังไม่ได้ยินข่าว' : 'Not heard of yet')
          : id === 'tomas' && s.storyFlags.abandonedTomas ? (th ? 'เขาจะไม่ลืมเรื่องในหุบเหว' : 'He will not forget the ravine') : (th ? 'ยังชวนได้' : 'Has not joined yet');
        return (
          <div key={id} className={`flex items-center gap-3 p-2 border-2 ${known?.status === 'lead' ? 'border-amber-400 bg-[#3a1f0e]' : here ? 'border-emerald-700 bg-[#0f2417]' : 'border-[#452814] bg-[#170c06]'}`}>
            <span className={`shrink-0 ${met ? '' : 'brightness-0 opacity-60'}`}><Portrait config={t.pixelConfig} fallback={t.portrait} size={56} /></span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-amber-50">{met ? nameOf(id)[k] : '???'} {met && <span className="font-normal text-stone-300">{plain(th ? CLASSES[t.classId].nameTh : CLASSES[t.classId].nameEn)}</span>}</p>
              <p className="text-sm text-stone-200">{status}</p>
              {here && <BondHearts bond={here.bond} language={language} />}
            </div>
          </div>
        );
      })}
      <p className="sm:col-span-2 text-sm text-stone-300">{th ? 'ข่าวคนหน้าใหม่มาถึงทุกสองสามวัน ไปหาพวกเขาได้จากโต๊ะยาวในโรงเตี๊ยม ถ้าช้าเกินไปเขาจะไปที่อื่น' : 'News of strangers arrives every few days. Reach them from the long table at the inn. Wait too long and they move on.'}</p>
    </div>
  );

  const errands = () => {
    const events = (s.realm?.active || []).filter(a => canSend(s, a.id)), full = company.missions.length >= MAX_MISSIONS, team = sending.filter(id => atInn.some(x => x.id === id));
    const send = (what: 'event' | 'job', ref: string) => { soundManager.playLevelUp(); onChange(x => sendMission(x, what, ref, team), th ? 'ออกเดินทางแล้ว' : 'They are on their way'); setSending([]); };
    return (
      <div className="flex flex-col gap-4">
        {company.missions.map(m => (
          <div key={m.kind + m.ref + m.until} className="flex flex-wrap items-center gap-3 p-2.5 border-2 border-cyan-700 bg-[#0c1f26]">
            <span className="flex">{m.who.map(id => <Portrait key={id} config={COMPANION_TEMPLATES[id].pixelConfig} size={40} />)}</span>
            <p className="text-sm text-stone-100">{m.kind === 'job' ? JOBS.find(j => j.id === m.ref)?.name[k] : WORLD_EVENTS.find(e => e.id === m.ref)?.name[k]}<br /><span className="text-cyan-200">{th ? `กลับในอีก ${Math.max(1, m.until - day)} วัน` : `Back in ${Math.max(1, m.until - day)} day(s)`}</span></p>
          </div>
        ))}
        {atInn.length === 0 ? (
          <p className="text-sm text-stone-200 leading-relaxed">{th ? 'ตอนนี้ไม่มีใครว่างอยู่ที่โรงเตี๊ยม คนที่คุณให้พักหรือคนที่เกิน 4 คนจะมาอยู่ตรงนี้ แล้วส่งไปทำงานหรือไปจัดการเหตุการณ์โลกแทนคุณได้' : 'Nobody is free at the inn. Anyone you rest there, or who joins when the party is full, can be sent on errands or to deal with world events for you.'}</p>
        ) : (
          <>
            <div className="flex flex-col gap-2">
              <h4 className="text-sm font-bold text-amber-300">{th ? '1. เลือกคนไป' : '1. Choose who goes'}</h4>
              <div className="flex flex-wrap gap-2">
                {atInn.map(x => (
                  <button key={x.id} type="button" data-send={x.id} aria-pressed={team.includes(x.id)} onClick={() => { soundManager.playClick(); setSending(team.includes(x.id) ? team.filter(id => id !== x.id) : [...team, x.id]); }}
                    className={`${btn(team.includes(x.id))} flex items-center gap-2 !py-0 !pl-0`}><Portrait config={dressed(x)} size={40} />{first(x)} Lv.{x.level}</button>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <h4 className="text-sm font-bold text-amber-300">{th ? '2. ให้ไปทำอะไร' : '2. Choose what they do'}</h4>
              {full && <p className="text-sm text-stone-300">{th ? `ส่งงานพร้อมกันได้ ${MAX_MISSIONS} กลุ่ม` : `${MAX_MISSIONS} groups at a time`}</p>}
              {events.map(a => {
                const def = WORLD_EVENTS.find(e => e.id === a.id)!;
                return (
                  <button key={a.id} type="button" disabled={full || !team.length} onClick={() => send('event', a.id)} className="p-3 border-2 border-red-700 bg-red-950/40 text-left flex items-center gap-3 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60">
                    <span className="text-2xl">{def.icon}</span>
                    <span className="min-w-0 flex-1 text-sm text-stone-100"><b className="text-amber-50">{def.name[k]}</b><br />{def.steps[a.step].text[k]}</span>
                    <span className="shrink-0 text-right text-sm text-amber-200">{team.length ? `${missionChance(s, a.id, team)}%` : ''}<br />{EVENT_DAYS} {th ? 'วัน' : 'days'}</span>
                  </button>
                );
              })}
              <div className="grid sm:grid-cols-2 gap-2">
                {JOBS.map(j => (
                  <button key={j.id} type="button" data-job={j.id} disabled={full || !team.length} onClick={() => send('job', j.id)} className="p-3 border-2 border-[#5c371d] bg-[#241206] text-left flex items-start gap-3 cursor-pointer hover:border-amber-500 disabled:cursor-not-allowed disabled:opacity-60">
                    <span className="text-2xl">{j.icon}</span><span className="text-sm text-stone-200"><b className="text-amber-50">{j.name[k]}</b> ({j.days} {th ? 'วัน' : j.days > 1 ? 'days' : 'day'})<br />{j.text[k]}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    );
  };

  const companyTab = () => {
    const rank = renownRank(s), points = renown(s), goal = RENOWN_STEPS[rank + 1];
    return (
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-3">
          <label className="text-sm text-stone-200 flex flex-col gap-1">{th ? 'ชื่อคณะ' : 'Company name'}
            <input value={company.name} maxLength={28} placeholder={th ? 'ยังไม่มีชื่อ' : 'No name yet'} onChange={e => { const name = e.target.value; onChange(x => withCompany(x, { name })); }}
              className="bg-[#0a0502] border-2 border-[#5c371d] px-3 py-2 text-base text-amber-50 focus:border-amber-300 outline-none" /></label>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={th ? 'ตราประจำคณะ' : 'Crest'}>
            {CRESTS.map(x => <button key={x} type="button" aria-pressed={company.crest === x} onClick={() => { soundManager.playClick(); onChange(y => withCompany(y, { crest: x })); }} className={`w-11 h-11 text-xl border-2 cursor-pointer ${company.crest === x ? 'border-amber-300 bg-[#4a2509]' : 'border-[#452814] bg-[#170c06]'}`}>{x}</button>)}
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <p className="text-base font-bold text-amber-50">{RENOWN_NAMES[rank][k]} <span className="text-sm font-normal text-stone-300">{th ? 'ชื่อเสียง' : 'Renown'} {points}{goal ? ` / ${goal}` : ''}</span></p>
          <Bar value={goal ? points - RENOWN_STEPS[rank] : 1} max={goal ? goal - RENOWN_STEPS[rank] : 1} color="bg-amber-400" />
          <p className="text-sm text-stone-300">{th ? 'ได้จากการแก้เหตุการณ์โลก จบบท จบเรื่องของเพื่อน ชวนคนเข้าคณะ และงานนอก' : 'From world events, chapters, your friends\' own stories, new members and errands.'}</p>
        </div>
        <div className="flex flex-col gap-2">
          <h4 className="text-sm font-bold text-amber-300">{th ? 'ธรรมเนียมของคณะ (มีผลกับทุกคน)' : 'Company customs (for everyone)'} {perksLeft > 0 && <span className="text-emerald-200">{th ? `เลือกได้อีก ${perksLeft}` : `${perksLeft} to choose`}</span>}</h4>
          <div className="grid sm:grid-cols-2 gap-2">
            {PERKS.map(p => {
              const has = company.perks.includes(p.id);
              return (
                <button key={p.id} type="button" data-perk={p.id} disabled={has || perksLeft <= 0} onClick={() => { soundManager.playLevelUp(); onChange(x => choosePerk(x, p.id), `${p.icon} ${p.name[k]}`); }}
                  className={`p-3 border-2 text-left flex gap-3 ${has ? 'border-emerald-600 bg-[#0f2417]' : perksLeft > 0 ? 'border-amber-400 bg-[#3a1f0e] cursor-pointer' : 'border-[#452814] bg-[#120904] cursor-default'}`}>
                  <span className="text-2xl">{p.icon}</span><span className="text-sm"><b className="text-amber-50">{p.name[k]}</b><br /><span className="text-emerald-200">{describePower(p.power, language).join(', ')}</span><br /><span className="text-stone-300">{p.text[k]}</span></span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <h4 className="text-sm font-bold text-amber-300">{th ? 'คู่หู (มีผลเมื่ออยู่ในทีมด้วยกัน)' : 'Pairs (while both are in the party)'}</h4>
          <ul className="flex flex-col gap-1.5 text-sm">
            {PAIRS.filter(p => p.pact ? company.pacts.includes(p.id) || p.who.every(id => everyone(s).some(x => x.id === id)) : p.who.some(id => everyone(s).some(x => x.id === id))).map(p => {
              const on = pairs.includes(p), quarrel = p.pact && !company.pacts.includes(p.id);
              return <li key={p.id} className={on ? 'text-stone-100' : 'text-stone-400'}>{on ? '✅' : '▫️'} {p.icon} <b className={on ? 'text-amber-50' : ''}>{p.name[k]}</b> ({p.who.map(id => nameOf(id)[k]).join(' + ')}) {quarrel ? (th ? 'ยังไม่ถูกกัน ต้องไกล่เกลี่ยก่อน' : 'They do not get on yet: make peace between them') : <span className={on ? 'text-emerald-200' : ''}>{describePower(p.power, language).join(', ')}</span>}</li>;
            })}
            {everyone(s).length === 0 && <li className="text-stone-300">{th ? 'ยังไม่มีใครร่วมทาง' : 'Nobody has joined you yet.'}</li>}
          </ul>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex overflow-y-auto p-2 sm:p-6 bg-black/85 animate-fade-in">
      <div role="dialog" aria-modal="true" aria-label={th ? 'ทีมและคณะ' : 'Party and company'} className="m-auto w-full max-w-5xl pixel-box-wood border-4 border-[#120803] p-4 sm:p-5 flex flex-col gap-4 shadow-2xl">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-amber-100 min-w-0 truncate">{company.crest} {company.name || (th ? 'คณะของคุณ' : 'Your company')}</h2>
          <button type="button" onClick={() => { soundManager.playClick(); onClose(); }} className="shrink-0 pixel-btn-wood px-4 py-2 text-sm text-amber-100 cursor-pointer">{th ? 'ปิด' : 'Close'}</button>
        </div>
        <nav className="grid grid-cols-4 gap-1.5">
          {tabs.map(([id, name, hasNews]) => (
            <button key={id} type="button" data-tab={id} aria-current={tab === id ? 'page' : undefined} onClick={() => { soundManager.playClick(); setTab(id); }}
              className={`py-2.5 text-sm border-b-4 cursor-pointer ${tab === id ? 'border-amber-300 text-amber-100 font-bold bg-[#3a1f0e]' : 'border-[#452814] text-stone-300 hover:text-amber-100'}`}>{name}{hasNews && <span className="ml-1 text-rose-300" aria-label={th ? 'มีเรื่องใหม่' : 'new'}>●</span>}</button>
          ))}
        </nav>
        {tab === 'team' && (
          <div className="grid grid-cols-1 md:grid-cols-[230px_minmax(0,1fr)] gap-4 items-start">
            <div className="grid grid-cols-2 md:grid-cols-1 gap-2">
              {[s.player, ...s.party].map(memberButton)}
              {Array.from({ length: 4 - s.party.length }, (_, i) => <div key={i} className="hidden md:flex items-center justify-center min-h-14 border-2 border-dashed border-[#452814] text-sm text-stone-400">{th ? 'ที่ว่าง' : 'Empty'}</div>)}
              {s.waitingCompanions.length > 0 && <p className="col-span-2 md:col-span-1 text-sm text-amber-200 pt-1">🏠 {th ? 'ที่โรงเตี๊ยม' : 'At the inn'}</p>}
              {s.waitingCompanions.map(memberButton)}
            </div>
            {detail()}
          </div>
        )}
        {tab === 'people' && people()}
        {tab === 'errands' && errands()}
        {tab === 'company' && companyTab()}
      </div>
    </div>
  );
};
