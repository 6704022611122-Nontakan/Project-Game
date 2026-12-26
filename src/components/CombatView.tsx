import { itemEffects, itemName } from './ItemDetails';
import { STATUS_NAMES } from '../engine/combatEngine';
import { skillCost } from '../engine/rules';
import { nameOf } from '../data/companyPowers';
import { TeamMove } from '../hooks/useCombat';
import React, { useState } from 'react';
import { TeamOrder, 
  Enemy, 
  PlayerStats, 
  Companion, 
  Language, 
  CombatLogEntry, 
  Item,
  SynergySkill,
  ExpandedClassId,
  Skill,
  SceneBackgroundType
} from '../types/game';
import { translations } from '../localization/translations';
import { getAvailableSynergies } from '../data/synergies';
import { CLASSES } from '../data/classes';
import { getPlayerActiveSkills } from '../data/skillTrees';
import { soundManager } from '../audio/audioManager';
import { Portrait } from './Portrait';
import { dressed } from '../art/dress';
import { BattleStage } from './BattleStage';
import { effectiveAC } from '../engine/rules';
import { powerOf } from '../engine/powers';
import { ELITES, kindOf, MONSTER_TRAITS, PHASES } from '../data/monsterMoves';
import { moveOf, toInterrupt } from '../engine/monsterTurn';
import { PixelItemRenderer } from './PixelItemRenderer';
import { PixelIcon } from './PixelIcon';
import { Heart, Sparkles, X, Target, Users, MessageSquare, Shield, AlertTriangle, Swords } from 'lucide-react';
import { BattleObjective, BattlefieldHazard, CoopSynergyCombo } from '../types/multiplayer';
import { InitiativeEntry } from '../engine/combatEngine';
import { CombatRoleEngine } from '../engine/combatRoleEngine';

interface CombatViewProps {
  teamMoves?: TeamMove[];
  teamOrder?: TeamOrder;
  onTeamOrder?: (order: TeamOrder) => void;
  onTeamMove?: (companionId: string) => void;
  background: SceneBackgroundType;
  player: PlayerStats;
  party: Companion[];
  enemy?: Enemy;
  enemies?: Enemy[];
  selectedEnemyId?: string;
  onSelectTarget?: (enemyId: string) => void;
  language: Language;
  combatLog: CombatLogEntry[];
  isPlayerTurn: boolean;
  inventory: Item[];
  onPlayerAttack: () => void;
  onPlayerSkill?: (skill: Skill) => void;
  onPlayerDefend: () => void;
  /** Missing once this turn's change has been used. */
  onSwapWeapon?: (item: Item) => void;
  onPlayerSynergy: (synergy: SynergySkill) => void;
  onPlayerHelpAlly: (ally: Companion) => void;
  onPlayerUseItem: (itemId: string, targetMember?: PlayerStats | Companion) => void;
  onPlayerRun: () => void;
  isProcessing: boolean;
  onPlayerDeathSave?: () => void;
  onPassTurn?: () => void;
  turnOrder?: InitiativeEntry[];
  activeTurnId?: string;
  round?: number;
  activeActorName?: string;
  isLocalPlayerTurn?: boolean;
  turnTimeRemaining?: number;
  battleObjective?: BattleObjective;
  battleHazard?: BattlefieldHazard;
  availableCoopCombos?: CoopSynergyCombo[];
  onExecuteCoopCombo?: (combo: CoopSynergyCombo) => void;
  onSendReactionPing?: (emoji: string, textEn: string, textTh: string) => void;
  recentPings?: { senderName: string; icon: string; messageEn: string; messageTh: string }[];
}

const ELEMENT: Record<string, [string, string, string]> = {
  fire: ['🔥', 'ไฟ', 'Fire'], ice: ['❄️', 'น้ำแข็ง', 'Ice'], lightning: ['⚡', 'สายฟ้า', 'Lightning'], holy: ['✨', 'ศักดิ์สิทธิ์', 'Holy'],
  dark: ['🌑', 'ความมืด', 'Dark'], poison: ['🧪', 'พิษ', 'Poison'], physical: ['⚔️', 'กายภาพ', 'Physical']
};

const Gauge: React.FC<{ label: string; value: number; max: number; color: string }> = ({ label, value, max, color }) => (
  <div className="flex items-center gap-2">
    <span className="w-14 shrink-0 text-stone-300">{label}</span>
    <div className="flex-1 h-3 bg-black border border-stone-700"><div className={`h-full transition-all duration-300 ${color}`} style={{ width: `${Math.max(0, Math.min(100, (value / max) * 100))}%` }} /></div>
    <span className="w-16 text-right tabular-nums text-stone-200">{value}/{max}</span>
  </div>
);

/** How close a personal weapon is to letting go. */
const ChargeDots: React.FC<{ hero: PlayerStats | Companion; language: Language }> = ({ hero, language }) => {
  const c = powerOf(hero).charge, n = hero.spent?.charge || 0;
  return c ? (
    <div className="flex items-center gap-1 text-[11px] text-amber-200" title={language === 'th' ? c.nameTh : c.nameEn}>
      <span className="truncate">{language === 'th' ? c.nameTh : c.nameEn}</span>
      <span className="flex gap-0.5 ml-auto shrink-0">{Array.from({ length: c.every }, (_, i) => <span key={i} className={`w-2 h-2 border border-black ${i < n ? 'bg-amber-300' : 'bg-stone-700'}`} />)}</span>
    </div>
  ) : null;
};

const ROW_NAMES: Record<string, [string, string]> = { front: ['หน้า', 'Front'], middle: ['กลาง', 'Mid'], back: ['หลัง', 'Back'] };

const ORDERS: Record<TeamOrder, [string, string, string, string, string]> = {
  free: ['🎲', 'As you like', 'ตามถนัด', 'Everyone does what they do best', 'ทุกคนทำสิ่งที่ถนัด'],
  focus: ['🎯', 'Focus', 'รุมเป้า', 'All attack the selected enemy', 'รุมศัตรูที่เลือกอยู่'],
  protect: ['🛡️', 'Cover', 'คุ้มกัน', 'Shield whoever is hurt: +3 AC', 'กันให้คนที่เจ็บ AC +3'],
  allout: ['🔥', 'All out', 'สุดแรง', 'Weapons +15%, no healing or guarding', 'ดาเมจอาวุธ +15% ไม่รักษา ไม่ตั้งการ์ด'],
  save: ['🔷', 'Save MP', 'ออมมานา', 'Weapons only, no MP spent', 'ใช้แต่อาวุธ ไม่เสีย MP']
};

export const CombatView: React.FC<CombatViewProps> = ({
  background,
  player,
  party,
  enemy,
  enemies,
  selectedEnemyId,
  onSelectTarget,
  language,
  combatLog,
  isPlayerTurn,
  inventory,
  onPlayerAttack,
  onPlayerSkill,
  onPlayerDefend,
  onSwapWeapon,
  onPlayerSynergy,
  onPlayerHelpAlly,
  onPlayerUseItem,
  onPlayerRun,
  isProcessing,
  onPlayerDeathSave,
  onPassTurn,
  turnOrder = [],
  activeTurnId,
  round = 1,
  activeActorName,
  isLocalPlayerTurn = true,
  turnTimeRemaining,
  battleObjective,
  battleHazard,
  availableCoopCombos = [],
  onExecuteCoopCombo,
  onSendReactionPing,
  recentPings = [],
  teamMoves = [],
  teamOrder = 'free',
  onTeamOrder,
  onTeamMove
}) => {
  const t = translations[language];
  const [showItemPicker, setShowItemPicker] = useState(false);
  const [showSynergyPicker, setShowSynergyPicker] = useState(false);
  const [showSkillPicker, setShowSkillPicker] = useState(false);
  const [showCoopPicker, setShowCoopPicker] = useState(false);
  const [showTeam, setShowTeam] = useState(false);
  const [showWeapons, setShowWeapons] = useState(false);

  // Normalize multi-enemy list
  const enemyList: Enemy[] = enemies && enemies.length > 0 ? enemies : (enemy ? [enemy] : []);
  const aliveEnemies = enemyList.filter(e => e.hp > 0);
  const currentTarget = aliveEnemies.find(e => e.id === selectedEnemyId) || aliveEnemies[0] || enemyList[0];

  const combatItems = inventory.filter(i => i.type === 'consumable' && (i.quantity || 1) > 0);

  // Available class skills & skill tree unlocks for current player class
  const classDef = CLASSES[player.classId];
  const treeSkills = getPlayerActiveSkills(player.classId, player.learnedSkillIds, player.skillRanks);
  const playerSkills = treeSkills.length > 0 ? treeSkills : (classDef?.classSkills || []);

  // Calculate available synergies from current party classes
  const activeClasses: ExpandedClassId[] = [
    player.classId as ExpandedClassId,
    ...party.filter(c => !c.isDowned).map(c => c.classId as ExpandedClassId)
  ];
  const availableSynergies = getAvailableSynergies(activeClasses);
  const downedAlly = party.find(c => c.isDowned);

  /** "หมาป่าเงาทมิฬ (Shadow Wolf) [A]" is too long for a card, so drop the bracketed English. */
  const shortName = (e: Enemy) => (language === 'th' ? e.nameTh.replace(/\s*\([^)]*\)/, '') : e.nameEn);

  const inThai = (text: string) => party.reduce((x, c) => x.split(c.name).join(nameOf(c.id)[1]), text);

  const elementTags = (list: string[] | undefined, label: string, tone: string) => (list?.length
    ? <span className={`px-2 py-0.5 border bg-black/40 ${tone}`}>{label}: {list.map(e => `${ELEMENT[e][0]} ${ELEMENT[e][language === 'th' ? 1 : 2]}`).join(' ')}</span>
    : null);

  const isEnemyDown = (id: string) => enemyList.some(e => e.id === id && e.hp <= 0) || party.some(c => c.id === id && c.isDowned);

  // Status effect helper with stable identity key
  const renderStatusBadge = (st: { id?: string; type: string; duration: number }, index: number) => {
    const badgeKey = st.id || `${st.type}_${index}`;
    switch (st.type) {
      case 'frozen':
        return (
          <span key={badgeKey} className="text-xs px-1.5 py-0.5 bg-cyan-950 text-cyan-200 border border-cyan-400 font-bold flex items-center gap-0.5 animate-pulse">
            ❄️ {language === 'th' ? 'แช่แข็ง (เสียเทิร์น)' : 'Frozen'} ({st.duration}t)
          </span>
        );
      case 'slowed':
        return (
          <span key={badgeKey} className="text-xs px-1.5 py-0.5 bg-amber-950 text-amber-200 border border-amber-500 font-bold flex items-center gap-0.5">
            🐌 {language === 'th' ? 'หนืด (-2 AC)' : 'Slowed'} ({st.duration}t)
          </span>
        );
      case 'stunned':
        return (
          <span key={badgeKey} className="text-xs px-1.5 py-0.5 bg-yellow-950 text-yellow-200 border border-yellow-400 font-bold flex items-center gap-0.5">
            💫 {language === 'th' ? 'มึนงง' : 'Stunned'} ({st.duration}t)
          </span>
        );
      case 'burning':
        return (
          <span key={badgeKey} className="text-xs px-1.5 py-0.5 bg-red-950 text-orange-200 border border-orange-500 flex items-center gap-0.5">
            🔥 {language === 'th' ? 'เผาไหม้' : 'Burning'} ({st.duration}t)
          </span>
        );
      case 'poison':
        return (
          <span key={badgeKey} className="text-xs px-1.5 py-0.5 bg-emerald-950 text-emerald-200 border border-emerald-500 flex items-center gap-0.5">
            🧪 {language === 'th' ? 'ติดพิษ' : 'Poisoned'} ({st.duration}t)
          </span>
        );
      case 'bleeding':
        return (
          <span key={badgeKey} className="text-xs px-1.5 py-0.5 bg-rose-950 text-rose-200 border border-rose-500 flex items-center gap-0.5">
            🩸 {language === 'th' ? 'เลือดไหล' : 'Bleed'} ({st.duration}t)
          </span>
        );
      case 'cursed':
        return (
          <span key={badgeKey} className="text-xs px-1.5 py-0.5 bg-purple-950 text-purple-200 border border-purple-500 flex items-center gap-0.5">
            🔮 {language === 'th' ? 'คำสาป' : 'Cursed'} ({st.duration}t)
          </span>
        );
      case 'well_fed':
        return (
          <span key={badgeKey} className="text-xs px-1.5 py-0.5 bg-amber-900 text-amber-100 border border-amber-400 font-bold">
            🍖 {language === 'th' ? 'สุขภาพแกร่ง' : 'Well Fed'}
          </span>
        );
      case 'inspired':
        return (
          <span key={badgeKey} className="text-xs px-1.5 py-0.5 bg-blue-900 text-cyan-100 border border-cyan-400 font-bold">
            🍺 {language === 'th' ? 'ฮึกเหิม (+2 ATK)' : 'Inspired'}
          </span>
        );
      case 'dragon_fury':
        return (
          <span key={badgeKey} className="text-xs px-1.5 py-0.5 bg-red-900 text-yellow-100 border border-yellow-400 font-bold">
            🍾 {language === 'th' ? 'เพลิงมังกร (+3 ATK)' : 'Dragon Fury'}
          </span>
        );
      default:
        return (
          <span key={badgeKey} className="text-xs px-1.5 py-0.5 bg-slate-800 text-slate-200 border border-slate-700">
            {STATUS_NAMES[st.type as keyof typeof STATUS_NAMES]?.[language === 'th' ? 'th' : 'en'] || st.type} ({st.duration}t)
          </span>
        );
    }
  };

  return (
    <div className="relative z-10 w-full max-w-5xl mx-auto shrink-0 flex flex-col gap-2.5 py-2 px-1 sm:px-6 select-none">
      {turnOrder.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1" aria-label={language === 'th' ? 'ลำดับเทิร์น' : 'Turn order'}>
          <span className="shrink-0 font-pixel text-xs text-amber-300 font-bold">
            {language === 'th' ? `รอบ ${round}` : `Round ${round}`}
          </span>
          {turnOrder.map(entry => (
            <div
              key={entry.id}
              aria-current={entry.id === activeTurnId}
              ref={entry.id === activeTurnId ? el => { if (el?.parentElement) el.parentElement.scrollLeft = el.offsetLeft - el.parentElement.offsetLeft - 80; } : undefined}
              className={`shrink-0 max-w-[130px] flex items-center gap-1.5 px-2 py-1 border-2 text-xs ${
                entry.id === activeTurnId
                  ? 'bg-amber-600 border-amber-300 text-stone-950 font-bold'
                  : entry.isEnemy ? 'bg-red-950/80 border-red-900 text-red-100' : 'bg-[#0c1a2b]/90 border-sky-900 text-sky-100'
              } ${isEnemyDown(entry.id) ? 'opacity-35 line-through' : ''}`}
            >
              <span>{entry.portrait}</span>
              <span className="truncate">{(language === 'th' ? entry.nameTh || entry.name : entry.name).replace(/\s*\([^)]*\)/, '')}</span>
            </div>
          ))}
        </div>
      )}

      {/* Battlefield Tactical Objective & Hazard Banners */}
      {(battleObjective || battleHazard || recentPings.length > 0) && (
        <div className="flex flex-col gap-1.5">
          {battleObjective && (
            <div className="p-2.5 bg-gradient-to-r from-[#291307] to-[#120703] border-2 border-amber-500 shadow flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="text-base">🎯</span>
                <span className="font-pixel text-amber-300 font-bold uppercase tracking-wider">
                  {language === 'th' ? 'เป้าหมายสมรภูมิ:' : 'BATTLE OBJECTIVE:'}
                </span>
                <span className="text-stone-200 font-serif">
                  {language === 'th' ? battleObjective.descriptionTh : battleObjective.descriptionEn}
                </span>
              </div>
              {battleObjective.turnsRemaining !== undefined && (
                <span className="px-2 py-0.5 bg-amber-950 text-amber-300 border border-amber-600 font-mono text-[10px] font-bold">
                  {battleObjective.turnsRemaining} {language === 'th' ? 'เทิร์นที่เหลือ' : 'turns left'}
                </span>
              )}
            </div>
          )}

          {battleHazard && (
            <div className="p-2 bg-rose-950/90 border border-rose-600 flex items-center gap-2 text-xs text-rose-200 font-pixel animate-pulse">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <span>⚠️ {language === 'th' ? battleHazard.nameTh : battleHazard.nameEn}: {language === 'th' ? battleHazard.descriptionTh : battleHazard.descriptionEn}</span>
            </div>
          )}

          {recentPings.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto py-1">
              {recentPings.slice(0, 3).map((ping, pIdx) => (
                <div key={pIdx} className="px-2.5 py-1 bg-[#1c0c05] border border-amber-600/80 text-[10px] font-mono text-amber-200 flex items-center gap-1.5 shadow shrink-0 animate-fade-in">
                  <span>{ping.icon}</span>
                  <strong className="text-amber-400 font-pixel">{ping.senderName}:</strong>
                  <span>{language === 'th' ? ping.messageTh : ping.messageEn}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div data-battle className="relative z-0 isolate shrink-0">
      <BattleStage
        background={background}
        player={player}
        party={party}
        enemies={enemyList}
        activeId={activeTurnId}
        targetId={currentTarget?.id}
        onSelectTarget={onSelectTarget}
        impactKey={combatLog.slice(0, 8).find(l => l.type === 'crit')?.id}
        language={language}
      />
      </div>

      {currentTarget && (
        <div className="p-3 bg-[#1c0d0d]/95 border-2 border-red-900 flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <span className="text-base font-bold text-red-100">{currentTarget.isBoss && '👑 '}{currentTarget.elite && `${ELITES[currentTarget.elite].icon} `}{shortName(currentTarget)}
              {(PHASES[kindOf(currentTarget.id)] || []).length > 0 && <span className="ml-2 align-middle text-xs text-amber-200">{language === 'th' ? 'ช่วง' : 'Phase'} {currentTarget.bossPhase || 1}/{PHASES[kindOf(currentTarget.id)].length + 1}</span>}
            </span>
            <span className="text-xs text-stone-300 tabular-nums">AC {effectiveAC(currentTarget)} • {language === 'th' ? 'เกราะ' : 'Armor'} {currentTarget.def} • {language === 'th' ? 'โจมตี' : 'Attack'} {currentTarget.atk}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
            <Gauge label="HP" value={currentTarget.hp} max={currentTarget.maxHp} color="bg-red-500" />
            <Gauge label={currentTarget.isBroken ? (language === 'th' ? 'เสียหลัก!' : 'Broken!') : (language === 'th' ? 'สมดุล' : 'Poise')} value={currentTarget.isBroken ? 0 : currentTarget.breakMeter ?? 0} max={currentTarget.maxBreak || 1} color="bg-sky-400" />
            {!!currentTarget.barrier && <Gauge label={language === 'th' ? 'เกราะพลัง' : 'Barrier'} value={currentTarget.barrier} max={Math.max(currentTarget.barrier, Math.round(currentTarget.maxHp * 0.2))} color="bg-cyan-300" />}
          </div>
          {currentTarget.charging && currentTarget.hp > 0 && (
            <p className="p-2 border-2 border-red-500 bg-red-950/70 text-sm text-red-100">⏳ {language === 'th' ? `กำลังง้างท่าใหญ่! ทำดาเมจอีก ${toInterrupt(currentTarget)} หรือทำให้เสียหลักเพื่อขัดจังหวะ หรือกดป้องกันเพื่อรับแล้วดันกลับ` : `Winding up! Deal ${toInterrupt(currentTarget)} more or stagger it to break it, or defend to take it on the guard and shove back.`}</p>
          )}
          {currentTarget.stance === 'counter' && <p className="text-sm text-cyan-200">🪞 {language === 'th' ? 'ตั้งท่าสวน: อย่าใช้อาวุธฟัน ใช้สกิลแทน' : 'Counter stance: use skills, not weapons.'}</p>}
          {currentTarget.currentIntent && currentTarget.hp > 0 && (
            <div className={`text-sm ${currentTarget.currentIntent.dangerLevel === 'critical' ? 'text-red-300 font-bold' : currentTarget.currentIntent.dangerLevel === 'high' ? 'text-orange-200' : 'text-stone-200'}`}>
              {currentTarget.currentIntent.icon} {currentTarget.currentIntent.moveId && <b>{moveOf(currentTarget, currentTarget.currentIntent.moveId)?.name[language === 'th' ? 1 : 0]} </b>}{language === 'th' ? 'เทิร์นหน้า: ' : 'Next: '}{language === 'th' ? inThai(currentTarget.currentIntent.telegraphTh) : currentTarget.currentIntent.telegraphEn}
            </div>
          )}
          {(currentTarget.traits || []).length > 0 && (
            <ul className="flex flex-col gap-0.5 text-xs text-stone-200">
              {currentTarget.traits!.filter(x => MONSTER_TRAITS[x]).map(x => { const d = MONSTER_TRAITS[x], i = language === 'th' ? 1 : 0; return <li key={x}>{d.icon} <b>{d.name[i]}</b>: {d.what[i]} <span className="text-emerald-300">→ {d.beat[i]}</span></li>; })}
            </ul>
          )}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {elementTags(currentTarget.weaknesses, language === 'th' ? 'แพ้' : 'Weak', 'border-emerald-600 text-emerald-200')}
            {elementTags(currentTarget.resistances, language === 'th' ? 'ต้าน' : 'Resists', 'border-stone-500 text-stone-300')}
            {elementTags(currentTarget.immunities, language === 'th' ? 'ไม่โดน' : 'Immune', 'border-red-700 text-red-200')}
            {currentTarget.statusEffects.map((st, idx) => renderStatusBadge(st, idx))}
          </div>
        </div>
      )}

      {/* Middle: Party Formation Cards Row with Pixel Avatars */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
        {/* Player Card */}
        <div className={`p-2 rounded-none pixel-panel border-2 flex flex-col gap-1.5 transition ${
          player.isDowned 
            ? 'bg-red-950/40 border-red-700 text-red-300' 
            : 'bg-stone-900 border-amber-600/70 shadow'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 min-w-0">
              <div className="w-8 h-8 bg-stone-950 border border-amber-600/60 flex items-center justify-center shrink-0 overflow-hidden">
                <Portrait config={dressed(player)} size={30} />
              </div>
              <div className="flex flex-col min-w-0 overflow-hidden">
                <div className="flex items-center gap-1">
                  <span className="font-bold text-xs truncate">{player.name}</span>
                </div>
                <span className="text-[10px] text-amber-300 truncate">{language === 'th' ? classDef?.nameTh.replace(/\s*\([^)]*\)/, '') : classDef?.nameEn}</span>
              </div>
            </div>
            <span className="text-[10px] px-1 py-0.2 shrink-0 bg-stone-800 border border-stone-700 font-mono text-cyan-300">
              {ROW_NAMES[player.formation][language === 'th' ? 0 : 1]}
            </span>
          </div>

          <div className="flex flex-col gap-1 text-[11px]">
            <div className="flex items-center justify-between font-mono text-red-300 text-[10px]">
              <span className="flex items-center gap-0.5"><Heart className="w-3 h-3" /> HP</span>
              <span>{player.hp} / {player.maxHp}</span>
            </div>
            <div className="w-full bg-stone-950 h-1.5 border border-red-950">
              <div 
                className="bg-red-500 h-full transition-all"
                style={{ width: `${Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100))}%` }}
              />
            </div>

            <div className="flex items-center justify-between font-mono text-cyan-300 text-[10px] mt-0.5">
              <span className="flex items-center gap-0.5"><Sparkles className="w-3 h-3" /> MP</span>
              <span>{player.mp} / {player.maxMp}</span>
            </div>
            <div className="w-full bg-stone-950 h-1.5 border border-cyan-950">
              <div 
                className="bg-cyan-500 h-full transition-all"
                style={{ width: `${Math.max(0, Math.min(100, (player.mp / player.maxMp) * 100))}%` }}
              />
            </div>
          </div>

          <ChargeDots hero={player} language={language} />
          {player.statusEffects.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-0.5">
              {player.statusEffects.map((st, idx) => renderStatusBadge(st, idx))}
            </div>
          )}
        </div>

        {/* Companion Cards */}
        {party.map((comp) => {
          const hpPct = Math.max(0, Math.min(100, (comp.hp / comp.maxHp) * 100));
          const mpPct = Math.max(0, Math.min(100, (comp.mp / comp.maxMp) * 100));

          return (
            <div
              key={comp.id}
              className={`p-2 rounded-none pixel-panel border-2 flex flex-col gap-1.5 transition ${
                comp.isDowned 
                  ? 'bg-red-950/40 border-red-700 opacity-60 text-red-300' 
                  : 'bg-stone-900 border-stone-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 min-w-0">
                  <div className="w-8 h-8 bg-stone-950 border border-stone-700 flex items-center justify-center shrink-0 overflow-hidden">
                    {comp.pixelConfig ? (
                      <Portrait config={dressed(comp)} size={30} />
                    ) : (
                      <span className="text-sm">{comp.portrait}</span>
                    )}
                  </div>
                  <div className="flex flex-col min-w-0 overflow-hidden">
                    <div className="flex items-center gap-1">
                      <span className="font-bold text-xs truncate">{language === 'th' ? nameOf(comp.id)[1] : comp.name}</span>
                    </div>
                    <span className="text-[10px] text-stone-400 truncate">{language === 'th' ? CLASSES[comp.classId]?.nameTh.replace(/\s*\([^)]*\)/, '') : CLASSES[comp.classId]?.nameEn}</span>
                  </div>
                </div>
                <span className="text-[10px] px-1 py-0.2 shrink-0 bg-stone-800 border border-stone-700 font-mono text-stone-400">
              {ROW_NAMES[comp.formation][language === 'th' ? 0 : 1]}
                </span>
              </div>

              <div className="flex flex-col gap-1 text-[11px]">
                <div className="flex items-center justify-between font-mono text-red-300 text-[10px]">
                  <span>HP</span>
                  <span>{comp.hp} / {comp.maxHp}</span>
                </div>
                <div className="w-full bg-stone-950 h-1.5 border border-red-950">
                  <div 
                    className="bg-red-500 h-full transition-all"
                    style={{ width: `${hpPct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between font-mono text-cyan-300 text-[10px] mt-0.5">
                  <span>MP</span>
                  <span>{comp.mp} / {comp.maxMp}</span>
                </div>
                <div className="w-full bg-stone-950 h-1.5 border border-cyan-950">
                  <div 
                    className="bg-cyan-500 h-full transition-all"
                    style={{ width: `${mpPct}%` }}
                  />
                </div>
              </div>

              <ChargeDots hero={comp} language={language} />
              {comp.statusEffects.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-0.5">
                  {comp.statusEffects.map((st, idx) => renderStatusBadge(st, idx))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Combat Log - Dark Stone Panel with Iron Trim */}
      <div className="pixel-panel-stone bg-[#0d1117] p-3 h-28 shrink-0 overflow-y-auto touch-scroll font-mono text-xs flex flex-col gap-1.5 shadow-inner relative border-2 border-[#1e293b] overscroll-contain">
        <div className="pixel-rivet absolute top-1.5 left-1.5" />
        <div className="pixel-rivet absolute top-1.5 right-1.5" />
        <div className="pixel-rivet absolute bottom-1.5 left-1.5" />
        <div className="pixel-rivet absolute bottom-1.5 right-1.5" />

        {combatLog.slice(0, 40).map((log) => (
          <div key={log.id} className="flex items-start gap-2 text-stone-200 font-['Noto_Sans_Thai',sans-serif] px-2">
            <span className="text-amber-400 font-pixel shrink-0">›</span>
            <span className={log.type === 'crit' ? 'text-amber-300 font-bold' : log.type === 'damage' || log.type === 'enemy' ? 'text-red-400' : log.type === 'heal' ? 'text-emerald-400' : 'text-stone-300'}>
              {language === 'th' ? log.textTh : log.textEn}
            </span>
          </div>
        ))}
      </div>

      {/* Bottom Tactical Action Command Deck - Heavy Carved Wood & Iron Rivets */}
      <div className="pixel-box-wood p-3 flex flex-col gap-2.5 shadow-2xl sticky -bottom-24 md:-bottom-6 max-h-[70dvh] overflow-y-auto z-20 border-4 border-[#120803]">
        <div className="pixel-rivet absolute top-2 left-2" />
        <div className="pixel-rivet absolute top-2 right-2" />
        <div className="pixel-rivet absolute bottom-2 left-2" />
        <div className="pixel-rivet absolute bottom-2 right-2" />

        <div className="flex items-center justify-between text-xs px-2">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className={`w-3 h-3 border border-black ${isPlayerTurn && isLocalPlayerTurn ? 'bg-emerald-400 animate-ping' : isPlayerTurn ? 'bg-amber-400' : 'bg-red-500'}`} />
            <span className="font-pixel text-xs text-amber-300 font-bold uppercase tracking-wider">
              {isPlayerTurn 
                ? (isLocalPlayerTurn 
                    ? `⚔️ ${language === 'th' ? 'เทิร์นของคุณ!' : 'YOUR TURN!'} (${player.name})` 
                    : `⏳ ${language === 'th' ? 'เทิร์นของสหาย:' : 'ALLIED TURN:'} ${activeActorName || (language === 'th' ? 'เพื่อนร่วมทีม' : 'Party Member')}`)
                : t.enemyTurn}
            </span>

            {/* Turn Countdown Indicator */}
            {isPlayerTurn && turnTimeRemaining !== undefined && (
              <span className="font-mono text-[11px] bg-stone-900 px-2 py-0.5 border border-stone-700 text-amber-200">
                ⏱️ {turnTimeRemaining}s
              </span>
            )}

            {currentTarget && (
              <span className="hidden sm:inline text-[11px] text-stone-300 font-pixel bg-[#160c06] px-2 py-0.5 border border-[#4a2b16]">
                {language === 'th' ? 'เป้าหมาย' : 'Target'}: <strong className="text-amber-300">{shortName(currentTarget)}</strong>
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            {isProcessing && (
              <span className="text-amber-400 font-pixel text-[10px] animate-pulse">
                ⚔️ {language === 'th' ? 'กำลังคำนวณการต่อสู้...' : 'Executing turn actions...'}
              </span>
            )}
          </div>
        </div>

        {(() => {
          // The most dangerous thing about to happen, where it cannot be missed
          const threat = aliveEnemies.find(e => e.charging) || currentTarget, i = language === 'th' ? 1 : 0;
          if (!threat?.currentIntent || threat.hp <= 0) return null;
          const m = moveOf(threat, threat.currentIntent.moveId), big = !!threat.charging;
          return (
            <button type="button" data-threat onClick={() => { soundManager.playClick(); onSelectTarget?.(threat.id); }} className={`w-full px-3 py-2 border-2 text-left text-xs sm:text-sm leading-snug cursor-pointer ${big ? 'border-red-400 bg-red-950 text-red-50' : 'border-[#4a2b16] bg-[#160c06] text-stone-200'}`}>
              {big ? <><b>⏳ {shortName(threat)}{i ? ' กำลังง้าง ' : ' is winding up '}"{m?.name[i]}"!</b> {i ? `ทำดาเมจอีก ${toInterrupt(threat)} เพื่อขัดจังหวะ หรือตั้งการ์ดรับ` : `${toInterrupt(threat)} more damage breaks it, or defend.`}</>
                : <>{threat.currentIntent.icon} <b>{m?.name[i]}</b> {i ? inThai(threat.currentIntent.telegraphTh) : threat.currentIntent.telegraphEn}</>}
            </button>
          );
        })()}

        {/* Dynamic Battle Objective & Hazard Indicators */}
        {(battleObjective || battleHazard) && (
          <div className="flex flex-wrap items-center gap-2 px-2">
            {battleObjective && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-950/70 border border-amber-600 text-amber-200 text-[10px] font-pixel">
                <Target className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>
                  <strong>{language === 'th' ? 'เป้าหมายยุทธวิธี: ' : 'Objective: '}</strong>
                  {language === 'th' ? battleObjective.titleTh : battleObjective.titleEn}
                </span>
                <span className="ml-1 text-emerald-400">
                  [{language === 'th' ? battleObjective.descriptionTh : battleObjective.descriptionEn}]
                </span>
              </div>
            )}
            {battleHazard && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-red-950/70 border border-red-600 text-red-200 text-[10px] font-pixel">
                <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                <span>
                  <strong>{language === 'th' ? 'สภาพแวดล้อม: ' : 'Hazard: '}</strong>
                  {language === 'th' ? battleHazard.nameTh : battleHazard.nameEn}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Recent Real-time Pings / Emotes Float */}
        {recentPings && recentPings.length > 0 && (
          <div className="flex items-center gap-2 px-2 overflow-x-auto py-1">
            {recentPings.slice(0, 3).map((ping, idx) => (
              <div key={idx} className="flex items-center gap-1 px-2 py-0.5 bg-indigo-950/80 border border-indigo-500 text-indigo-200 text-[10px] font-pixel animate-fade-in shrink-0">
                <span className="text-sm">{ping.icon}</span>
                <span className="font-bold text-amber-300">{ping.senderName}:</span>
                <span>{language === 'th' ? ping.messageTh : ping.messageEn}</span>
              </div>
            ))}
          </div>
        )}

        {/* Spectator / Other Player's Turn Waiting Banner with Tactical Callout Emotes */}
        {isPlayerTurn && !isLocalPlayerTurn && (
          <div className="p-3 bg-indigo-950/90 border-2 border-indigo-500 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg">
            <div className="flex items-center gap-2 text-indigo-200 font-pixel text-xs">
              <span className="text-xl animate-pulse">⏳</span>
              <div>
                <div className="font-bold text-indigo-300">
                  {language === 'th' 
                    ? `กำลังรอการเคลื่อนไหวของ ${activeActorName || 'เพื่อนร่วมทีม'}...` 
                    : `Waiting for ${activeActorName || 'party member'}'s tactical turn...`}
                </div>
                <div className="text-[10px] text-stone-300 font-mono">
                  {language === 'th' 
                    ? 'คุณกำลังเฝ้าดูการรบ สามารถส่งสัญญาณยุทธวิธีให้เพื่อนร่วมทีมได้' 
                    : 'You are watching the battlefield. Use callouts below to coordinate!'}
                </div>
              </div>
            </div>

            {/* Tactical Callout Buttons for Non-Active Players */}
            {onSendReactionPing && (
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => onSendReactionPing('🎯', 'Focus this target!', 'รุมโจมตีเป้าหมายนี้!')}
                  className="px-2 py-1 bg-stone-900 hover:bg-stone-800 border border-amber-500 text-[10px] font-pixel text-amber-300 cursor-pointer"
                  title="Ping: Focus target"
                >
                  🎯 {language === 'th' ? 'รุมเป้าหมาย' : 'Focus'}
                </button>
                <button
                  type="button"
                  onClick={() => onSendReactionPing('🛡️', 'Guard up!', 'ตั้งการ์ดป้องกัน!')}
                  className="px-2 py-1 bg-stone-900 hover:bg-stone-800 border border-cyan-500 text-[10px] font-pixel text-cyan-300 cursor-pointer"
                  title="Ping: Defend"
                >
                  🛡️ {language === 'th' ? 'ระวังตัว' : 'Guard'}
                </button>
                <button
                  type="button"
                  onClick={() => onSendReactionPing('❤️', 'Need healing!', 'ขอการฟื้นฟูด่วน!')}
                  className="px-2 py-1 bg-stone-900 hover:bg-stone-800 border border-red-500 text-[10px] font-pixel text-red-300 cursor-pointer"
                  title="Ping: Need heal"
                >
                  ❤️ {language === 'th' ? 'ต้องการฮีล' : 'Heal'}
                </button>
                <button
                  type="button"
                  onClick={() => onSendReactionPing('⚡', 'Ready for combo!', 'พร้อมผสานพลังคอมโบ!')}
                  className="px-2 py-1 bg-stone-900 hover:bg-stone-800 border border-yellow-500 text-[10px] font-pixel text-yellow-300 cursor-pointer"
                  title="Ping: Ready combo"
                >
                  ⚡ {language === 'th' ? 'พร้อมคอมโบ' : 'Combo'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Downed Tactical Recovery Banner */}
        {player.isDowned && isPlayerTurn && (
          <div className="p-3 bg-red-950/95 border-2 border-red-500 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg">
            <div className="flex items-center gap-2.5 text-red-200 font-pixel text-xs">
              <span className="text-2xl animate-bounce">💀</span>
              <div>
                <div className="font-bold text-red-300 tracking-wide">
                  {language === 'th' ? 'ฮีโร่หมดสติในสนามรบ (0 HP)!' : 'HERO IS UNCONSCIOUS (0 HP)!'}
                </div>
                <div className="text-[10px] text-stone-300 font-mono">
                  {language === 'th' 
                    ? `สำเร็จ ${player.deathSaves?.successes ?? 0}/3 • ล้มเหลว ${player.deathSaves?.failures ?? 0}/3 • ทอยได้ 10+ คือสำเร็จ ครบ 3 ฟื้น 1 HP ทอยได้ 20 ลุกทันที` : ''}
                  {language !== 'th' ? `Successes ${player.deathSaves?.successes ?? 0}/3 • Failures ${player.deathSaves?.failures ?? 0}/3 • 10+ succeeds, a natural 20 gets you up` : ''}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {onPlayerDeathSave && (
                <button
                  type="button"
                  onClick={() => { soundManager.playClick(); onPlayerDeathSave(); }}
                  className="px-3.5 py-1.5 bg-gradient-to-b from-amber-500 to-amber-700 hover:from-amber-400 hover:to-amber-600 text-stone-950 font-pixel text-xs font-bold border-2 border-amber-300 shadow-md cursor-pointer animate-pulse"
                >
                  🎲 {language === 'th' ? 'ทอย Death Save (d20)' : 'Roll Death Save (d20)'}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Incapacitated Status Banner (Frozen / Stunned) */}
        {!player.isDowned && isPlayerTurn && (player.statusEffects.some(s => s.type === 'frozen' || s.type === 'stunned')) && (
          <div className="p-2.5 bg-cyan-950/90 border-2 border-cyan-400 flex flex-col sm:flex-row items-center justify-between gap-2">
            <span className="text-cyan-200 font-pixel text-xs flex items-center gap-2">
              <span className="text-lg">❄️</span>
              <span>
                {language === 'th' 
                  ? 'คุณติดสถานะผิดปกติ (แช่แข็ง/มึนงง) เสียเทิร์นนี้!' 
                  : 'Incapacitated by Status condition! Turn lost.'}
              </span>
            </span>
            {onPassTurn && (
              <button
                type="button"
                onClick={() => { soundManager.playClick(); onPassTurn(); }}
                className="px-3.5 py-1 bg-cyan-700 hover:bg-cyan-600 text-cyan-100 font-pixel text-xs border border-cyan-300 cursor-pointer"
              >
                ⏭️ {language === 'th' ? 'ผ่านเทิร์น (Next Turn)' : 'End Turn'}
              </button>
            )}
          </div>
        )}

        {!player.isDowned && (() => {
          // What is in hand, and what could be instead
          const th = language === 'th', spare = inventory.filter(i => i.type === 'weapon' || i.type === 'shield');
          const canSwap = !!onSwapWeapon && isPlayerTurn && isLocalPlayerTurn && !isProcessing && spare.length > 0, held = player.equippedWeapon;
          return (
            <div data-hands className="flex flex-col gap-2">
              <button type="button" disabled={!canSwap} aria-expanded={showWeapons && canSwap} onClick={() => { soundManager.playClick(); setShowWeapons(!showWeapons); setShowTeam(false); setShowItemPicker(false); setShowSkillPicker(false); setShowSynergyPicker(false); }}
                className={`w-full min-h-11 px-3 py-1.5 border-2 border-[#7a4a22] bg-[#241309] flex items-center gap-2 text-left text-sm text-stone-100 ${canSwap ? 'cursor-pointer hover:bg-[#3a200f]' : ''}`}>
                {held && <PixelItemRenderer itemId={held.id} type="weapon" size={28} />}
                <span className="min-w-0 truncate">{held ? itemName(held, language).replace(/\s*\([^)]*\)/, '') : th ? 'มือเปล่า' : 'Bare hands'}{!!held?.forgeLevel && ` +${held.forgeLevel}`}</span>
                <span className={`ml-auto shrink-0 text-xs ${canSwap ? 'text-amber-300 font-bold' : 'text-stone-400'}`}>{spare.length === 0 ? (th ? 'ไม่มีอาวุธสำรอง' : 'No spare weapon') : !onSwapWeapon && isPlayerTurn ? (th ? 'เปลี่ยนแล้วเทิร์นนี้' : 'Changed this turn') : `🔄 ${th ? 'เปลี่ยนอาวุธ' : 'Change weapon'} (${spare.length})`}</span>
              </button>
              {showWeapons && canSwap && (
                <div className="p-2 bg-[#120904] border-2 border-amber-700 flex flex-col gap-2">
                  <p className="text-xs text-stone-300">{th ? 'เปลี่ยนได้เทิร์นละครั้ง ไม่เสียเทิร์น' : 'Once a turn, and it costs nothing.'}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-52 overflow-y-auto">
                    {spare.map(w => (
                      <button key={`${w.id}:${w.atkBonus || 0}:${w.forgeLevel || 0}`} type="button" onClick={() => { setShowWeapons(false); onSwapWeapon!(w); }} className="p-2 border border-[#5c371d] bg-[#1f1109] hover:bg-[#3a200f] flex items-center gap-2 text-left cursor-pointer">
                        <PixelItemRenderer itemId={w.id} type={w.type} size={30} />
                        <span className="min-w-0"><span className="block text-sm text-amber-100 leading-tight">{itemName(w, language).replace(/\s*\([^)]*\)/, '')}{!!w.forgeLevel && ` +${w.forgeLevel}`}</span><span className="block text-xs text-stone-300 leading-snug">{[...itemEffects(w, language).filter(x => !/^(ใช้สองมือ|Two-handed)/.test(x)).slice(0, 3), w.twoHanded && (th ? 'สองมือ' : 'Two-handed')].filter(Boolean).join(' • ')}</span></span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* Primary Action Buttons (Grid of Pixel Buttons) */}
        {(() => {
          const canAct = isPlayerTurn && isLocalPlayerTurn && !isProcessing && !player.isDowned;
          return (
            <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
              {/* 1. Basic Attack */}
              <button
                type="button"
                disabled={!canAct}
                onClick={() => { soundManager.playClick(); onPlayerAttack(); }}
                className={`pixel-btn-wood p-2.5 bg-gradient-to-b from-[#6b1616] to-[#3d0909] hover:from-[#851e1e] hover:to-[#4f0c0c] text-red-100 border-[#260505] flex flex-col items-center justify-center gap-1 transition ${!canAct ? 'opacity-40 cursor-not-allowed' : ''}`}
              >
                <PixelIcon name="attack" size={20} />
                <span className="font-pixel text-[10px] font-bold">
                  {language === 'th' ? 'โจมตี' : 'Attack'}
                </span>
              </button>

              {/* 2. Class Skills Menu */}
              <button
                type="button"
                disabled={!canAct}
                onClick={() => {
                  soundManager.playClick();
                  setShowSkillPicker(!showSkillPicker); setShowTeam(false); setShowWeapons(false);
                  setShowItemPicker(false);
                  setShowSynergyPicker(false);
                }}
                className={`pixel-btn-wood p-2.5 flex flex-col items-center justify-center gap-1 transition ${!canAct ? 'opacity-40 cursor-not-allowed' : ''} ${
                  showSkillPicker 
                    ? 'bg-amber-600 text-stone-950 font-bold border-amber-300' 
                    : 'bg-gradient-to-b from-[#491a6d] to-[#270b3d] text-purple-100 border-[#1a0629]'
                }`}
              >
                <PixelIcon name="skill" size={20} />
                <span className="font-pixel text-[10px] font-bold">
                  {language === 'th' ? 'สกิลอาชีพ' : 'Class Skills'}
                </span>
              </button>

              {/* 3. Guard / Defend */}
              <button
                type="button"
                disabled={!canAct}
                onClick={() => { soundManager.playClick(); onPlayerDefend(); }}
                className={`pixel-btn-wood p-2.5 bg-gradient-to-b from-[#2d3748] to-[#1a202c] text-stone-200 border-[#0f131a] flex flex-col items-center justify-center gap-1 transition ${!canAct ? 'opacity-40 cursor-not-allowed' : ''}`}
              >
                <PixelIcon name="guard" size={20} />
                <span className="font-pixel text-[10px] font-bold">
                  {language === 'th' ? 'ตั้งการ์ด' : 'Defend'}
                </span>
              </button>

              {/* 5. Inventory Items */}
              <button
                type="button"
                disabled={!canAct || combatItems.length === 0}
                onClick={() => {
                  soundManager.playClick();
                  setShowItemPicker(!showItemPicker); setShowTeam(false);
                  setShowSkillPicker(false);
                  setShowSynergyPicker(false);
                }}
                className={`pixel-btn-wood p-2.5 flex flex-col items-center justify-center gap-1 transition disabled:opacity-40 ${!canAct ? 'cursor-not-allowed' : ''} ${
                  showItemPicker 
                    ? 'bg-amber-600 text-stone-950 font-bold border-amber-300' 
                    : 'bg-gradient-to-b from-[#14532d] to-[#052e16] text-emerald-100 border-[#022c14]'
                }`}
              >
                <PixelIcon name="item" size={20} />
                <span className="font-pixel text-[10px] font-bold">
                  {language === 'th' ? 'ไอเทม' : 'Items'} ({combatItems.length})
                </span>
              </button>

              {/* 6. Party Synergy Skill */}
              <button
                type="button"
                disabled={!canAct || availableSynergies.length === 0}
                onClick={() => {
                  soundManager.playClick();
                  setShowSynergyPicker(!showSynergyPicker); setShowTeam(false); setShowWeapons(false);
                  setShowItemPicker(false);
                  setShowSkillPicker(false);
                }}
                className={`pixel-btn-wood p-2.5 flex flex-col items-center justify-center gap-1 transition disabled:opacity-40 ${!canAct ? 'cursor-not-allowed' : ''} ${
                  showSynergyPicker 
                    ? 'bg-amber-600 text-stone-950 font-bold border-amber-300' 
                    : 'bg-gradient-to-b from-[#0e7490] to-[#155e75] text-cyan-100 border-[#083344]'
                }`}
              >
                <PixelIcon name="synergy" size={20} />
                <span className="font-pixel text-[10px] font-bold">
                  {language === 'th' ? 'สกิลผสาน' : 'Synergy'} ({availableSynergies.length})
                </span>
              </button>

              {/* 7. Flee */}
              <button
                type="button"
                disabled={!canAct || enemyList.some(e => e.isBoss && e.hp > 0)}
                onClick={() => { soundManager.playClick(); onPlayerRun(); }}
                className={`pixel-btn-wood p-2.5 bg-gradient-to-b from-[#1c1917] to-[#0c0a09] text-stone-300 border-[#000000] flex flex-col items-center justify-center gap-1 transition ${(!isPlayerTurn || !isLocalPlayerTurn || isProcessing) ? 'opacity-40 cursor-not-allowed' : ''}`}
              >
                <PixelIcon name="flee" size={20} />
                <span className="font-pixel text-[10px] font-bold">
                  {language === 'th' ? 'หลบหนี' : 'Flee'}
                </span>
              </button>
            </div>
          );
        })()}

        {/* Orders and signature moves: neither costs the hero's turn */}
        {party.length > 0 && onTeamOrder && !player.isDowned && (() => {
          const ready = teamMoves.filter(m => !m.blocked).length, th = language === 'th', canAct = isPlayerTurn && isLocalPlayerTurn && !isProcessing;
          return (
            <div className="border-2 border-[#5c371d] bg-[#160b05]">
              <button type="button" data-team-panel aria-expanded={showTeam} onClick={() => { soundManager.playClick(); setShowTeam(!showTeam); setShowSkillPicker(false); setShowItemPicker(false); setShowSynergyPicker(false); }}
                className="w-full flex items-center justify-between gap-3 px-3 py-2.5 text-sm text-amber-100 cursor-pointer">
                <span>📣 {th ? 'สั่งทีม' : 'Command the party'}: <b>{ORDERS[teamOrder][0]} {ORDERS[teamOrder][th ? 2 : 1]}</b></span>
                <span className={ready ? 'text-amber-300' : 'text-stone-400'}>{th ? `ท่าประจำตัว ${ready}` : `${ready} signature move(s)`} {showTeam ? '▴' : '▾'}</span>
              </button>
              {showTeam && (
                <div className="p-3 pt-0 flex flex-col gap-2.5 max-h-[34vh] overflow-y-auto touch-scroll">
                  {teamMoves.length === 0 ? <p className="text-sm text-stone-300">{th ? 'คุยกับสหายที่ค่ายพักให้สนิทขึ้น แล้วท่าประจำตัวจะปลดล็อก' : 'Grow closer at the campfire to unlock signature moves.'}</p> : (
                    <div className="grid sm:grid-cols-2 gap-1.5">
                      {teamMoves.map(m => (
                        <button key={m.id} type="button" data-move={m.id} disabled={!canAct || !!m.blocked} onClick={() => { onTeamMove?.(m.id); setShowTeam(false); }}
                          className="p-2 border-2 border-amber-500 bg-[#3a1f0e] text-left text-sm text-amber-50 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:border-stone-600">
                          {m.skill.icon} <b>{nameOf(m.id)[th ? 1 : 0]}: {th ? m.skill.nameFallbackTh : m.skill.nameFallbackEn}</b>
                          <span className="block text-xs text-stone-200">{m.blocked === 'used' ? (th ? 'ใช้ไปแล้วในการต่อสู้นี้' : 'Used this battle') : m.blocked === 'round' ? (th ? 'รอบละหนึ่งท่า' : 'One a round') : m.blocked === 'down' ? (th ? 'ตอนนี้ขยับไม่ได้' : 'Cannot act now') : th ? m.skill.descFallbackTh : m.skill.descFallbackEn}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                    {(Object.keys(ORDERS) as TeamOrder[]).map(o => (
                      <button key={o} type="button" data-order={o} aria-pressed={teamOrder === o} onClick={() => { soundManager.playClick(); onTeamOrder(o); }}
                        className={`p-2 border-2 text-left text-sm cursor-pointer ${teamOrder === o ? 'bg-amber-600 border-amber-300 text-stone-950 font-bold' : 'bg-[#241206] border-[#452814] text-amber-50'}`}>
                        {ORDERS[o][0]} {ORDERS[o][th ? 2 : 1]}<span className={`block text-xs font-normal ${teamOrder === o ? 'text-stone-900' : 'text-stone-300'}`}>{ORDERS[o][th ? 4 : 3]}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* Cooperative Synergy Banner (Active Co-op combos available) */}
        {!showTeam && availableCoopCombos && availableCoopCombos.length > 0 && isLocalPlayerTurn && isPlayerTurn && (
          <div className="p-2.5 bg-gradient-to-r from-amber-950 via-purple-950 to-amber-950 border-2 border-amber-400 flex flex-col sm:flex-row items-center justify-between gap-2 shadow-xl animate-fade-in">
            <div className="flex items-center gap-2 text-xs font-pixel text-amber-200">
              <Sparkles className="w-4 h-4 text-amber-300 shrink-0 animate-spin" />
              <div>
                <strong className="text-amber-300">
                  ⚡ {language === 'th' ? 'คอมโบประสาน Co-op พร้อมใช้งาน!' : 'Co-op Synergies Ready!'}
                </strong>
              </div>
            </div>
            {onExecuteCoopCombo && (
              <div className="flex items-center gap-2 flex-wrap">
                {availableCoopCombos.map((combo) => {
                  const isOnCooldown = (combo.currentCooldown || 0) > 0;
                  return (
                    <button
                      key={combo.id}
                      type="button"
                      disabled={isOnCooldown || isProcessing}
                      onClick={() => {
                        if (isOnCooldown || isProcessing) return;
                        soundManager.playMagic();
                        onExecuteCoopCombo(combo);
                      }}
                      className={`px-3 py-1.5 font-pixel text-xs font-bold border shadow flex items-center gap-1.5 transition ${
                        isOnCooldown
                          ? 'bg-stone-800/80 border-stone-600 text-stone-400 cursor-not-allowed opacity-60'
                          : 'bg-gradient-to-r from-amber-600 to-purple-600 hover:from-amber-500 hover:to-purple-500 text-stone-950 border-amber-300 cursor-pointer active:scale-95'
                      }`}
                      title={
                        isOnCooldown
                          ? (language === 'th' ? `ติดคูลดาวน์ ${combo.currentCooldown} เทิร์น` : `On cooldown for ${combo.currentCooldown} turn(s)`)
                          : (language === 'th' ? combo.descriptionTh : combo.descriptionEn)
                      }
                    >
                      <span>{isOnCooldown ? '⏳' : '🔥'}</span>
                      <span>{language === 'th' ? combo.nameTh : combo.nameEn}</span>
                      {isOnCooldown ? (
                        <span className="text-[9px] bg-red-950/80 text-red-300 px-1 py-0.5 rounded border border-red-700 font-mono">
                          {combo.currentCooldown}T
                        </span>
                      ) : (
                        <span className="text-[9px] bg-black/60 text-amber-300 px-1 py-0.5 rounded">
                          {combo.powerMultiplier}x
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Sub-Panel: Class Skills Selection Menu */}
        {showSkillPicker && (
          <div className="p-3 bg-stone-900 border-2 border-purple-800 text-xs flex flex-col gap-2">
            <div className="flex items-center justify-between text-purple-300 font-pixel">
              <span>✦ {language === 'th' ? `สกิลของอาชีพ ${classDef?.nameTh || player.classId}:` : `Skills for ${classDef?.nameEn || player.classId}:`}</span>
              <button onClick={() => setShowSkillPicker(false)} className="text-stone-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 max-h-[30vh] sm:max-h-[44vh] overflow-y-auto touch-scroll">
              {playerSkills.map((sk) => {
                const cost = skillCost(player, sk);
                const canCast = player.mp >= cost;
                return (
                  <button
                    key={sk.id}
                    disabled={!canCast || isProcessing}
                    onClick={() => {
                      if (!canCast) return;
                      soundManager.playClick();
                      if (onPlayerSkill) onPlayerSkill(sk);
                      setShowSkillPicker(false);
                    }}
                    className={`pixel-btn p-2.5 text-left border border-black flex flex-col justify-between gap-1 transition ${
                      canCast 
                        ? 'bg-purple-950/80 hover:bg-purple-900 text-purple-100' 
                        : 'bg-stone-950/60 text-stone-600 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-pixel text-xs font-bold">
                        {language === 'th' ? sk.nameFallbackTh : sk.nameFallbackEn}
                      </span>
                      <span className="px-1 py-0.2 bg-purple-900 border border-purple-700 text-purple-200 text-[9px] font-mono">
                        {cost} MP
                      </span>
                    </div>

                    <div className="text-xs text-stone-300 line-clamp-3 font-['Noto_Sans_Thai',sans-serif]">
                      {language === 'th' ? sk.descFallbackTh : sk.descFallbackEn}
                    </div>

                    <div className="flex items-center gap-1 text-xs text-amber-300 mt-1">
                      <span>{language === 'th' ? { all_enemies: '💥 ศัตรูทุกตัว', single_enemy: '🎯 ศัตรูหนึ่งตัว', all_allies: '💚 ทั้งปาร์ตี้' }[sk.targetType as string] || '💚 ฝ่ายเรา' : { all_enemies: '💥 Every enemy', single_enemy: '🎯 One enemy', all_allies: '💚 Whole party' }[sk.targetType as string] || '💚 Ally'}</span>
                      {sk.inflictsStatus && (
                        <span className="text-cyan-300 ml-auto">{STATUS_NAMES[sk.inflictsStatus as keyof typeof STATUS_NAMES]?.[language === 'th' ? 'th' : 'en'] || sk.inflictsStatus}</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Sub-Panel: Item Picker with PixelItemRenderer */}
        {showItemPicker && (
          <div className="p-3 bg-stone-900 border-2 border-emerald-800 text-xs flex flex-col gap-2">
            <div className="flex items-center justify-between text-emerald-300 font-pixel">
              <span>✦ {language === 'th' ? 'เลือกไอเทมใช้งานในสนามรบ:' : 'Select Combat Consumable:'}</span>
              <button onClick={() => setShowItemPicker(false)} className="text-stone-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-[30vh] sm:max-h-56 overflow-y-auto touch-scroll min-h-0">
              {combatItems.map((item) => (
                <div key={item.id} className="p-2 bg-stone-950 border border-stone-800 flex flex-col gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 bg-black border border-stone-700 flex items-center justify-center shrink-0">
                      <PixelItemRenderer itemId={item.id} size={24} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-pixel text-[11px] text-amber-200 truncate flex items-center justify-between">
                        <span>{language === 'th' ? item.nameFallbackTh : item.nameFallbackEn}</span>
                        <span className="text-amber-400 font-mono">x{item.quantity || 1}</span>
                      </div>
                      <div className="text-xs text-emerald-200 leading-snug">
                        {itemEffects(item, language).join(', ')}
                      </div>
                    </div>
                  </div>

                  {item.battleUse ? (
                    <button
                      type="button"
                      onClick={() => { soundManager.playClick(); onPlayerUseItem(item.id); setShowItemPicker(false); }}
                      className="pixel-btn py-2 px-2 bg-orange-700 hover:bg-orange-600 text-white text-xs border border-black cursor-pointer"
                    >
                      {item.battleUse.target === 'party' ? (language === 'th' ? 'กางให้ทั้งปาร์ตี้' : 'Shield the party')
                        : item.battleUse.target === 'enemies' ? (language === 'th' ? 'ใช้ใส่ศัตรูทุกตัว' : 'Use on every enemy')
                        : (language === 'th' ? `ขว้างใส่ ${currentTarget?.nameTh || 'ศัตรู'}` : `Throw at ${currentTarget?.nameEn || 'the enemy'}`)}
                    </button>
                  ) : <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-stone-900">
                    <button
                      onClick={() => {
                        soundManager.playClick();
                        onPlayerUseItem(item.id);
                        setShowItemPicker(false);
                      }}
                      className="pixel-btn py-1 px-2 bg-emerald-700 hover:bg-emerald-600 text-white text-[10px] font-pixel border border-black cursor-pointer"
                    >
                      {language === 'th' ? 'ตัวเอง' : 'Self'}
                    </button>
                    {party.map(comp => (
                      <button
                        key={comp.id}
                        onClick={() => {
                          soundManager.playClick();
                          onPlayerUseItem(item.id, comp);
                          setShowItemPicker(false);
                        }}
                        className={`pixel-btn py-1 px-2 text-[10px] font-pixel border border-black cursor-pointer ${
                          comp.isDowned 
                            ? 'bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold animate-pulse'
                            : 'bg-slate-800 hover:bg-slate-700 text-cyan-200'
                        }`}
                      >
                        {comp.isDowned ? '🪶 ' : '🧪 '}{comp.name.split(' ')[0]}
                      </button>
                    ))}
                  </div>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Sub-Panel: Synergy Skills Selection */}
        {showSynergyPicker && (
          <div className="p-3 bg-stone-900 border-2 border-cyan-800 text-xs flex flex-col gap-2">
            <div className="flex items-center justify-between text-cyan-300 font-pixel">
              <span>✦ {language === 'th' ? 'สกิลผสานพลังร่วมปาร์ตี้:' : 'Party Synergy Abilities:'}</span>
              <button onClick={() => setShowSynergyPicker(false)} className="text-stone-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto touch-scroll min-h-0">
              {availableSynergies.map((syn) => {
                const canAfford = player.mp >= syn.costMp;
                return (
                  <button
                    key={syn.id}
                    disabled={!canAfford || isProcessing}
                    onClick={() => {
                      if (!canAfford) return;
                      soundManager.playClick();
                      onPlayerSynergy(syn);
                      setShowSynergyPicker(false);
                    }}
                    className={`pixel-btn p-2 text-left border border-black flex flex-col justify-between gap-1 transition ${
                      canAfford ? 'bg-cyan-950/80 hover:bg-cyan-900 text-cyan-100' : 'bg-stone-950/50 text-stone-600 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-pixel text-xs font-bold">{language === 'th' ? syn.nameTh : syn.nameEn}</span>
                      <span className="px-1 py-0.2 bg-cyan-900 text-cyan-200 text-[9px] font-mono">{syn.costMp} MP</span>
                    </div>
                    <div className="text-[10px] text-stone-400 font-['Noto_Sans_Thai',sans-serif]">
                      {language === 'th' ? syn.descTh : syn.descEn}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
