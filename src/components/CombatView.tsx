import React, { useState } from 'react';
import { 
  Enemy, 
  PlayerStats, 
  Companion, 
  Language, 
  CombatLogEntry, 
  Item,
  SynergySkill,
  ExpandedClassId,
  Skill
} from '../types/game';
import { translations } from '../localization/translations';
import { getAvailableSynergies } from '../data/synergies';
import { CLASSES } from '../data/classes';
import { getPlayerActiveSkills } from '../data/skillTrees';
import { soundManager } from '../audio/audioManager';
import { PixelCharacterRenderer } from './PixelCharacterRenderer';
import { PixelMonsterRenderer } from './PixelMonsterRenderer';
import { PixelItemRenderer } from './PixelItemRenderer';
import { PixelIcon } from './PixelIcon';
import { Heart, Sparkles, X, Target, Users, MessageSquare, Shield, AlertTriangle, Swords } from 'lucide-react';
import { BattleObjective, BattlefieldHazard, CoopSynergyCombo } from '../types/multiplayer';
import { CombatRoleEngine } from '../engine/combatRoleEngine';

interface CombatViewProps {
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
  onPlayerFireBurst: () => void;
  onPlayerSkill?: (skill: Skill) => void;
  onPlayerDefend: () => void;
  onPlayerSynergy: (synergy: SynergySkill) => void;
  onPlayerHelpAlly: (ally: Companion) => void;
  onPlayerUseItem: (itemId: string, targetMember?: PlayerStats | Companion) => void;
  onPlayerRun: () => void;
  isProcessing: boolean;
  onPlayerDeathSave?: () => void;
  onPassTurn?: () => void;
  onForceUnstickCombat?: () => void;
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

export const CombatView: React.FC<CombatViewProps> = ({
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
  onPlayerFireBurst,
  onPlayerSkill,
  onPlayerDefend,
  onPlayerSynergy,
  onPlayerHelpAlly,
  onPlayerUseItem,
  onPlayerRun,
  isProcessing,
  onPlayerDeathSave,
  onPassTurn,
  onForceUnstickCombat,
  activeActorName,
  isLocalPlayerTurn = true,
  turnTimeRemaining = 30,
  battleObjective,
  battleHazard,
  availableCoopCombos = [],
  onExecuteCoopCombo,
  onSendReactionPing,
  recentPings = []
}) => {
  const t = translations[language];
  const [showItemPicker, setShowItemPicker] = useState(false);
  const [showSynergyPicker, setShowSynergyPicker] = useState(false);
  const [showSkillPicker, setShowSkillPicker] = useState(false);
  const [showCoopPicker, setShowCoopPicker] = useState(false);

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

  // Latest combat event analysis for dynamic pixel RPG visual feedback
  const latestLog = combatLog.length > 0 ? combatLog[0] : null;
  const isCrit = latestLog && (latestLog.type === 'crit' || latestLog.textEn.toLowerCase().includes('critical') || latestLog.textTh.includes('คริติคอล'));
  const isMiss = latestLog && (latestLog.textEn.toLowerCase().includes('miss') || latestLog.textTh.includes('พลาด') || latestLog.textTh.includes('หลบหลีก'));
  const isBroken = latestLog && (latestLog.textEn.toLowerCase().includes('broken') || latestLog.textTh.includes('เกราะแตก'));
  const isCombo = latestLog && (latestLog.type === 'synergy' || latestLog.textEn.toLowerCase().includes('combo') || latestLog.textTh.includes('คอมโบ') || latestLog.textTh.includes('ประสาน'));
  const isHeal = latestLog && (latestLog.type === 'heal' || latestLog.textEn.toLowerCase().includes('heal') || latestLog.textTh.includes('ฟื้นฟู'));
  const isDowned = latestLog && (latestLog.textEn.toLowerCase().includes('downed') || latestLog.textTh.includes('หมดสติ'));
  const isRevive = latestLog && (latestLog.textEn.toLowerCase().includes('revive') || latestLog.textTh.includes('ฟื้นคืนสติ'));

  const damageMatch = latestLog ? (latestLog.textEn.match(/(\d+)\s*(damage|dmg|hp)/i) || latestLog.textTh.match(/(\d+)\s*(หน่วย|ดาเมจ)/)) : null;
  const damageAmount = damageMatch ? damageMatch[1] : null;

  // Status effect helper with stable identity key
  const renderStatusBadge = (st: { id?: string; type: string; duration: number }, index: number) => {
    const badgeKey = st.id || `${st.type}_${index}`;
    switch (st.type) {
      case 'frozen':
        return (
          <span key={badgeKey} className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-200 border border-cyan-400 font-bold flex items-center gap-0.5 animate-pulse">
            ❄️ {language === 'th' ? 'แช่แข็ง (เสียเทิร์น)' : 'Frozen'} ({st.duration}t)
          </span>
        );
      case 'slowed':
        return (
          <span key={badgeKey} className="text-[9px] px-1.5 py-0.2 rounded bg-amber-950 text-amber-200 border border-amber-500 font-bold flex items-center gap-0.5">
            🐌 {language === 'th' ? 'หนืด (-2 AC)' : 'Slowed'} ({st.duration}t)
          </span>
        );
      case 'stunned':
        return (
          <span key={badgeKey} className="text-[9px] px-1.5 py-0.2 rounded bg-yellow-950 text-yellow-200 border border-yellow-400 font-bold flex items-center gap-0.5">
            💫 {language === 'th' ? 'มึนงง' : 'Stunned'} ({st.duration}t)
          </span>
        );
      case 'burning':
        return (
          <span key={badgeKey} className="text-[9px] px-1.5 py-0.2 rounded bg-red-950 text-orange-200 border border-orange-500 flex items-center gap-0.5">
            🔥 {language === 'th' ? 'เผาไหม้' : 'Burning'} ({st.duration}t)
          </span>
        );
      case 'poison':
        return (
          <span key={badgeKey} className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-200 border border-emerald-500 flex items-center gap-0.5">
            🧪 {language === 'th' ? 'ติดพิษ' : 'Poisoned'} ({st.duration}t)
          </span>
        );
      case 'bleeding':
        return (
          <span key={badgeKey} className="text-[9px] px-1.5 py-0.2 rounded bg-rose-950 text-rose-200 border border-rose-500 flex items-center gap-0.5">
            🩸 {language === 'th' ? 'เลือดไหล' : 'Bleed'} ({st.duration}t)
          </span>
        );
      case 'cursed':
        return (
          <span key={badgeKey} className="text-[9px] px-1.5 py-0.2 rounded bg-purple-950 text-purple-200 border border-purple-500 flex items-center gap-0.5">
            🔮 {language === 'th' ? 'คำสาป' : 'Cursed'} ({st.duration}t)
          </span>
        );
      case 'well_fed':
        return (
          <span key={badgeKey} className="text-[9px] px-1.5 py-0.2 rounded bg-amber-900 text-amber-100 border border-amber-400 font-bold">
            🍖 {language === 'th' ? 'สุขภาพแกร่ง' : 'Well Fed'}
          </span>
        );
      case 'inspired':
        return (
          <span key={badgeKey} className="text-[9px] px-1.5 py-0.2 rounded bg-blue-900 text-cyan-100 border border-cyan-400 font-bold">
            🍺 {language === 'th' ? 'ฮึกเหิม (+2 ATK)' : 'Inspired'}
          </span>
        );
      case 'dragon_fury':
        return (
          <span key={badgeKey} className="text-[9px] px-1.5 py-0.2 rounded bg-red-900 text-yellow-100 border border-yellow-400 font-bold">
            🍾 {language === 'th' ? 'เพลิงมังกร (+3 ATK)' : 'Dragon Fury'}
          </span>
        );
      default:
        return (
          <span key={badgeKey} className="text-[9px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-200 border border-slate-700">
            {st.type} ({st.duration}t)
          </span>
        );
    }
  };

  return (
    <div className="relative z-10 w-full max-w-5xl mx-auto flex flex-col gap-2.5 py-2 px-3 sm:px-6 min-h-[85vh] justify-between select-none">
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

      {/* Top Banner: Multi-Monster Mob Encounter Arena */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between px-1 text-xs font-pixel text-amber-400/90">
          <div className="flex items-center gap-1.5">
            <span className="text-red-400">⚔️</span>
            <span>
              {language === 'th' 
                ? `สมรภูมิเผชิญหน้าศัตรู (${enemyList.length} ตัว) • กำลังรบปรับตามขนาดปาร์ตี้`
                : `MOB ENCOUNTER (${enemyList.length} Foes) • Scaled to Party Strength`}
            </span>
          </div>
          {enemyList.length > 1 && (
            <span className="text-[11px] text-amber-300 font-mono">
              {language === 'th' ? 'คลิกเลือกเป้าหมายที่จะโจมตี' : 'Click enemy to target'}
            </span>
          )}
        </div>

        {/* Dynamic Enemy Mob Grid */}
        {(() => {
          const enemyComp = CombatRoleEngine.evaluateEnemyRoleComposition(enemyList);
          return (
            <div className="px-2.5 py-1 bg-[#1a0c05] border border-amber-900/60 text-[10px] font-pixel flex items-center justify-between text-stone-300 shadow">
              <span className="text-amber-400 font-bold flex items-center gap-1">
                <span>🛡️</span>
                <span>{language === 'th' ? `กลยุทธ์ศัตรู: ${enemyComp.compositionName}` : `Squad: ${enemyComp.compositionName}`}</span>
              </span>
              <span className="text-stone-400 font-mono text-[9px] hidden sm:inline">
                {language === 'th' ? enemyComp.tacticalFocusTh : enemyComp.tacticalFocusEn}
              </span>
            </div>
          );
        })()}

        <div className={`grid gap-3 ${
          enemyList.length === 1 ? 'grid-cols-1' :
          enemyList.length === 2 ? 'grid-cols-1 sm:grid-cols-2' :
          'grid-cols-1 sm:grid-cols-3'
        }`}>
          {enemyList.map((curEnemy) => {
            const isTarget = currentTarget?.id === curEnemy.id;
            const isDead = curEnemy.hp <= 0;
            const hpPercent = Math.max(0, Math.min(100, Math.round((curEnemy.hp / curEnemy.maxHp) * 100)));
            const eName = language === 'th' ? curEnemy.nameTh : curEnemy.nameEn;
            const enemyRole = CombatRoleEngine.resolveEnemyRole(curEnemy);
            const roleDef = CombatRoleEngine.ROLE_DEFINITIONS[enemyRole];

            return (
              <div
                key={curEnemy.id}
                onClick={() => {
                  if (!isDead && onSelectTarget) {
                    soundManager.playClick();
                    onSelectTarget(curEnemy.id);
                  }
                }}
                className={`relative p-3.5 pixel-panel border-2 transition flex flex-col gap-2 cursor-pointer ${
                  isDead 
                    ? 'bg-stone-950/70 border-stone-800 opacity-40 cursor-not-allowed'
                    : isTarget
                    ? 'bg-red-950/90 border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.4)] ring-2 ring-amber-400/60'
                    : 'bg-stone-950/80 border-red-950/80 hover:border-red-600/80'
                }`}
              >
                {/* Badges Bar (Role & Boss) */}
                <div className="absolute top-1.5 right-2 flex items-center gap-1">
                  <span 
                    className="px-1.5 py-0.2 border text-[9px] font-pixel font-bold shadow-sm"
                    style={{ borderColor: roleDef.themeColor, color: roleDef.themeColor, backgroundColor: `${roleDef.themeColor}15` }}
                  >
                    {roleDef.icon} {enemyRole.toUpperCase()}
                  </span>
                  {curEnemy.isBoss && (
                    <span className="px-1.5 py-0.2 rounded-full bg-red-950 border border-red-500 text-[9px] font-bold text-red-200 tracking-wider uppercase font-pixel animate-pulse">
                      👑 BOSS
                    </span>
                  )}
                </div>

                {/* Enemy Intent Telegraph Badge */}
                {curEnemy.currentIntent && !isDead && (
                  <div className={`self-start mt-1 px-2 py-0.5 border text-[10px] font-pixel flex items-center gap-1.5 shadow ${
                    curEnemy.isBroken
                      ? 'bg-amber-950/95 border-amber-400 text-amber-200 animate-pulse ring-1 ring-amber-400'
                      : curEnemy.currentIntent.dangerLevel === 'critical'
                      ? 'bg-red-950/95 border-red-500 text-red-200 animate-pulse'
                      : curEnemy.currentIntent.dangerLevel === 'high'
                      ? 'bg-orange-950/90 border-orange-500 text-orange-200'
                      : 'bg-stone-900 border-amber-600/70 text-amber-200'
                  }`}>
                    <span className="text-xs">{curEnemy.currentIntent.icon}</span>
                    <span className="font-bold uppercase tracking-wider">
                      {curEnemy.isBroken 
                        ? (language === 'th' ? '💥 เกราะแตก (BROKEN)' : '💥 BROKEN')
                        : curEnemy.currentIntent.actionType.toUpperCase()}
                    </span>
                    <span className="text-[9px] text-stone-300 font-mono">
                      • {language === 'th' ? curEnemy.currentIntent.telegraphTh : curEnemy.currentIntent.telegraphEn}
                    </span>
                  </div>
                )}

                {/* Target Reticle Indicator */}
                {isTarget && !isDead && (
                  <div className="absolute top-1.5 left-2 px-1.5 py-0.2 bg-amber-500 text-stone-950 text-[9px] font-bold font-pixel flex items-center gap-1 shadow">
                    <Target className="w-3 h-3" />
                    <span>{language === 'th' ? 'เป้าหมายหลัก' : 'TARGET'}</span>
                  </div>
                )}

                <div className="flex items-center gap-3 mt-2">
                  {/* Pixel Monster Renderer with Floating Damage & Combat Effect Overlay */}
                  <div className={`w-18 h-18 sm:w-20 sm:h-20 rounded-none bg-[#120904] border-2 flex items-center justify-center p-1 shrink-0 overflow-hidden relative shadow-inner ${
                    isTarget ? 'border-amber-500' : 'border-[#3b200e]'
                  }`}>
                    <PixelMonsterRenderer 
                      enemy={curEnemy} 
                      size={70} 
                      animate={!isDead} 
                      isHit={isTarget && isProcessing} 
                    />

                    {/* Floating Tactical Pixel Combat Numbers / Status Floater */}
                    {isTarget && latestLog && (
                      <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center z-20">
                        {isCrit ? (
                          <div className="animate-bounce font-pixel text-[10px] sm:text-xs font-black text-amber-300 bg-amber-950/95 px-1.5 py-0.5 border-2 border-amber-400 drop-shadow-[0_2px_0_#000] scale-110">
                            💥 CRIT {damageAmount ? `-${damageAmount}` : ''}
                          </div>
                        ) : isMiss ? (
                          <div className="font-pixel text-[9px] font-bold text-stone-300 bg-stone-950/90 px-1 py-0.2 border border-stone-600 drop-shadow">
                            💨 MISS!
                          </div>
                        ) : isBroken ? (
                          <div className="animate-pulse font-pixel text-[9px] font-bold text-cyan-300 bg-cyan-950/90 px-1.5 py-0.2 border border-cyan-400 drop-shadow">
                            ⚡ BROKEN!
                          </div>
                        ) : damageAmount ? (
                          <div className="font-pixel text-[10px] sm:text-xs font-bold text-red-400 bg-stone-950/90 px-1 py-0.2 border border-red-800 drop-shadow">
                            -{damageAmount}
                          </div>
                        ) : null}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="font-pixel text-xs sm:text-sm text-red-100 font-bold truncate">
                        {eName}
                      </h4>
                    </div>

                    <div className="text-[10px] text-stone-400 font-mono mt-0.5">
                      AC: <span className="text-amber-300">{curEnemy.ac}</span> | DEF: {curEnemy.def} | ATK: {curEnemy.atk}
                    </div>

                    {/* HP Bar */}
                    <div className="mt-1 flex items-center gap-1.5">
                      <div className="flex-1 bg-stone-900 h-2.5 rounded-none border border-red-950 p-0.2">
                        <div 
                          className="h-full transition-all duration-300 bg-gradient-to-r from-red-700 to-amber-500"
                          style={{ width: `${hpPercent}%` }}
                        />
                      </div>
                      <span className="font-mono text-[10px] font-bold text-red-200 shrink-0">
                        {curEnemy.hp}/{curEnemy.maxHp}
                      </span>
                    </div>

                    {/* Break Shield Gauge */}
                    {curEnemy.maxBreak && !isDead && (
                      <div className="mt-1 flex items-center gap-1.5">
                        <div className="flex-1 bg-stone-950 h-2 rounded-none border border-cyan-950 p-0.2 relative overflow-hidden">
                          <div
                            className={`h-full transition-all duration-300 ${
                              curEnemy.isBroken 
                                ? 'bg-amber-400 animate-pulse' 
                                : 'bg-gradient-to-r from-cyan-600 to-blue-400'
                            }`}
                            style={{
                              width: `${curEnemy.isBroken ? 100 : Math.max(0, Math.min(100, Math.round(((curEnemy.breakMeter ?? curEnemy.maxBreak) / curEnemy.maxBreak) * 100)))}%`
                            }}
                          />
                        </div>
                        <span className={`font-mono text-[9px] font-bold shrink-0 flex items-center gap-0.5 ${
                          curEnemy.isBroken ? 'text-amber-300 animate-pulse font-pixel' : 'text-cyan-300'
                        }`}>
                          {curEnemy.isBroken ? (
                            <span>💥 BROKEN (+50% DMG)</span>
                          ) : (
                            <span>🛡️ {curEnemy.breakMeter ?? curEnemy.maxBreak}/{curEnemy.maxBreak}</span>
                          )}
                        </span>
                      </div>
                    )}

                    {/* Status Badges */}
                    {curEnemy.statusEffects.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1 mt-1.5">
                        {curEnemy.statusEffects.map((st, idx) => renderStatusBadge(st, idx))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Medieval Pixel Tactical Action Feedback Banner */}
      {latestLog && (
        <div className={`px-3 py-1.5 border-2 font-pixel text-xs flex items-center justify-between shadow-lg animate-fade-in ${
          isCrit ? 'bg-amber-950/95 border-amber-400 text-amber-200' :
          isBroken ? 'bg-cyan-950/95 border-cyan-400 text-cyan-200' :
          isCombo ? 'bg-purple-950/95 border-purple-400 text-purple-200' :
          isMiss ? 'bg-stone-900 border-stone-600 text-stone-300' :
          isDowned ? 'bg-red-950/95 border-red-500 text-red-200 animate-pulse' :
          isRevive ? 'bg-emerald-950/95 border-emerald-400 text-emerald-200' :
          'bg-[#1a0f07] border-[#5c371d] text-amber-200'
        }`}>
          <div className="flex items-center gap-2">
            <span className="text-sm">
              {isCrit ? '💥' : isBroken ? '⚡' : isCombo ? '✨' : isMiss ? '💨' : isDowned ? '💀' : isRevive ? '🌟' : '⚔️'}
            </span>
            <span className="font-bold tracking-wide">
              {language === 'th' ? latestLog.textTh : latestLog.textEn}
            </span>
          </div>
          <span className="text-[10px] font-mono opacity-85 uppercase tracking-wider hidden sm:inline">
            {isCrit ? '✦ CRITICAL HIT ✦' : isBroken ? '✦ BROKEN VULNERABLE ✦' : isCombo ? '✦ PARTY SYNERGY ✦' : isMiss ? '✦ EVADED ✦' : isDowned ? '✦ ALLY DOWNED ✦' : isRevive ? '✦ REVIVED ✦' : '✦ ACTION RESOLVED ✦'}
          </span>
        </div>
      )}

      {/* Active Role Synergies Banner */}
      {(() => {
        const partyRoleComp = CombatRoleEngine.evaluatePartyRoleComposition([player, ...party]);
        if (partyRoleComp.activeSynergies.length === 0) return null;
        return (
          <div className="p-1.5 bg-stone-950/90 border border-amber-800/80 flex items-center gap-2 text-[10px] font-pixel overflow-x-auto shadow">
            <span className="text-amber-400 font-bold shrink-0">✨ {language === 'th' ? 'การประสานพลังบทบาท:' : 'ROLE SYNERGIES:'}</span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {partyRoleComp.activeSynergies.map(syn => (
                <span
                  key={syn.id}
                  className="px-2 py-0.5 bg-gradient-to-r from-amber-950 to-stone-900 border border-amber-600/80 text-amber-200 font-mono text-[9px] flex items-center gap-1 shadow"
                  title={language === 'th' ? syn.descriptionTh : syn.descriptionEn}
                >
                  <span className="font-bold text-amber-300">{language === 'th' ? syn.nameTh : syn.nameEn}</span>
                </span>
              ))}
            </div>
          </div>
        );
      })()}

      {/* Middle: Party Formation Cards Row with Pixel Avatars */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
        {/* Player Card */}
        <div className={`p-2 rounded-none pixel-panel border-2 flex flex-col gap-1.5 transition ${
          player.isDowned 
            ? 'bg-red-950/40 border-red-700 text-red-300' 
            : 'bg-stone-900 border-amber-600/70 shadow'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <div className="w-8 h-8 bg-stone-950 border border-amber-600/60 flex items-center justify-center shrink-0 overflow-hidden">
                <PixelCharacterRenderer config={player.pixelConfig} size={30} animate={false} />
              </div>
              <div className="flex flex-col overflow-hidden">
                <div className="flex items-center gap-1">
                  <span className="font-bold text-xs truncate max-w-[70px] font-pixel">{player.name}</span>
                  {(() => {
                    const pRole = CombatRoleEngine.resolveCharacterRole(player);
                    const pDef = CombatRoleEngine.ROLE_DEFINITIONS[pRole];
                    return (
                      <span 
                        className="text-[8px] px-1 font-pixel font-bold border shadow-sm"
                        style={{ borderColor: pDef.themeColor, color: pDef.themeColor, backgroundColor: `${pDef.themeColor}15` }}
                      >
                        {pDef.icon} {pRole.toUpperCase()}
                      </span>
                    );
                  })()}
                </div>
                <span className="text-[9px] text-amber-300 truncate">{classDef?.nameTh || player.classId}</span>
              </div>
            </div>
            <span className="text-[9px] px-1 py-0.2 bg-stone-800 border border-stone-700 uppercase font-mono text-cyan-300">
              {player.formation}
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
                <div className="flex items-center gap-1.5">
                  <div className="w-8 h-8 bg-stone-950 border border-stone-700 flex items-center justify-center shrink-0 overflow-hidden">
                    {comp.pixelConfig ? (
                      <PixelCharacterRenderer config={comp.pixelConfig} size={30} animate={false} />
                    ) : (
                      <span className="text-sm">{comp.portrait}</span>
                    )}
                  </div>
                  <div className="flex flex-col overflow-hidden">
                    <div className="flex items-center gap-1">
                      <span className="font-bold text-xs truncate max-w-[70px] font-pixel">{comp.name}</span>
                      {(() => {
                        const cRole = CombatRoleEngine.resolveCharacterRole(comp);
                        const cDef = CombatRoleEngine.ROLE_DEFINITIONS[cRole];
                        return (
                          <span 
                            className="text-[8px] px-1 font-pixel font-bold border shadow-sm"
                            style={{ borderColor: cDef.themeColor, color: cDef.themeColor, backgroundColor: `${cDef.themeColor}15` }}
                          >
                            {cDef.icon} {cRole.toUpperCase()}
                          </span>
                        );
                      })()}
                    </div>
                    <span className="text-[9px] text-stone-400 capitalize truncate">{comp.classId}</span>
                  </div>
                </div>
                <span className="text-[9px] px-1 py-0.2 bg-stone-800 border border-stone-700 uppercase font-mono text-stone-400">
                  {comp.formation}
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
      <div className="pixel-panel-stone bg-[#0d1117] p-3 h-28 overflow-y-auto min-h-0 touch-scroll font-mono text-xs flex flex-col gap-1.5 shadow-inner relative border-2 border-[#1e293b] overscroll-contain">
        <div className="pixel-rivet absolute top-1.5 left-1.5" />
        <div className="pixel-rivet absolute top-1.5 right-1.5" />
        <div className="pixel-rivet absolute bottom-1.5 left-1.5" />
        <div className="pixel-rivet absolute bottom-1.5 right-1.5" />

        {combatLog.slice(0, 10).map((log) => (
          <div key={log.id} className="flex items-start gap-2 text-stone-200 font-['Noto_Sans_Thai',sans-serif] px-2">
            <span className="text-amber-400 font-pixel shrink-0">›</span>
            <span className={log.type === 'crit' ? 'text-amber-300 font-bold' : log.type === 'damage' || log.type === 'enemy' ? 'text-red-400' : log.type === 'heal' ? 'text-emerald-400' : 'text-stone-300'}>
              {language === 'th' ? log.textTh : log.textEn}
            </span>
          </div>
        ))}
      </div>

      {/* Bottom Tactical Action Command Deck - Heavy Carved Wood & Iron Rivets */}
      <div className="pixel-box-wood p-3.5 flex flex-col gap-3 shadow-2xl relative border-4 border-[#120803]">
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
            {isPlayerTurn && (
              <span className="font-mono text-[11px] bg-stone-900 px-2 py-0.5 border border-stone-700 text-amber-200">
                ⏱️ {turnTimeRemaining}s
              </span>
            )}

            {currentTarget && (
              <span className="text-[11px] text-stone-300 font-pixel bg-[#160c06] px-2 py-0.5 border border-[#4a2b16]">
                [เป้าหมาย: <strong className="text-amber-300">{language === 'th' ? currentTarget.nameTh : currentTarget.nameEn}</strong>]
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            {isProcessing && (
              <span className="text-amber-400 font-pixel text-[10px] animate-pulse">
                ⚔️ {language === 'th' ? 'กำลังคำนวณการต่อสู้...' : 'Executing turn actions...'}
              </span>
            )}
            {isProcessing && onForceUnstickCombat && (
              <button
                type="button"
                onClick={onForceUnstickCombat}
                className="text-[9px] text-stone-500 hover:text-amber-400 underline font-mono cursor-pointer"
                title="Force reset turn if combat is unresponsive"
              >
                {language === 'th' ? '⚠️ หากค้างกดตรงนี้' : '⚠️ Reset turn if stuck'}
              </button>
            )}
          </div>
        </div>

        {/* Turn Order Flow Queue */}
        <div className="flex items-center gap-2 px-2 py-1 bg-black/40 border border-stone-800 text-[10px] font-pixel text-stone-400 overflow-x-auto">
          <span className="text-amber-400 font-bold shrink-0">
            {language === 'th' ? 'ลำดับเทิร์น:' : 'TURN ORDER:'}
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className={`px-2 py-0.5 border ${isPlayerTurn && isLocalPlayerTurn ? 'bg-amber-700 text-white font-bold border-amber-300 scale-105' : 'bg-stone-900 border-stone-700'}`}>
              👑 {player.name}
            </span>
            {party.filter(p => p.hp > 0).map(c => (
              <span key={c.id} className={`px-2 py-0.5 border ${isPlayerTurn && !isLocalPlayerTurn && activeActorName === c.name ? 'bg-purple-800 text-purple-100 font-bold border-purple-400' : 'bg-stone-900 border-stone-800'}`}>
                {c.portrait} {c.name}
              </span>
            ))}
            <span className="text-stone-600">➔</span>
            {aliveEnemies.map(e => (
              <span key={e.id} className={`px-2 py-0.5 border ${!isPlayerTurn && currentTarget?.id === e.id ? 'bg-red-900 text-red-200 border-red-500' : 'bg-stone-950 border-stone-800 text-stone-500'}`}>
                💀 {e.nameEn}
              </span>
            ))}
          </div>
        </div>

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

        {/* Cooperative Synergy Banner (Active Co-op combos available) */}
        {availableCoopCombos && availableCoopCombos.length > 0 && isLocalPlayerTurn && isPlayerTurn && (
          <div className="p-2.5 bg-gradient-to-r from-amber-950 via-purple-950 to-amber-950 border-2 border-amber-400 flex flex-col sm:flex-row items-center justify-between gap-2 shadow-xl animate-fade-in">
            <div className="flex items-center gap-2 text-xs font-pixel text-amber-200">
              <Sparkles className="w-4 h-4 text-amber-300 shrink-0 animate-spin" />
              <div>
                <strong className="text-amber-300">
                  ⚡ {language === 'th' ? 'คอมโบประสาน Co-op พร้อมใช้งาน!' : 'Co-op Synergies Ready!'}
                </strong>
                <div className="text-[10px] text-stone-300">
                  {language === 'th' ? 'คลิกคอมโบเพื่อผสานพลังโจมตีร่วมกับปาร์ตี้' : 'Unleash combined party power against the target'}
                </div>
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
                    ? 'ทอย Death Save ดึงสติกลับมา (ทอยได้ 20 ฟื้นทันที) หรือส่งเทิร์นให้สหาย' 
                    : 'Roll Death Save (Nat 20 revives) or pass turn to your companions!'}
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
              {onPassTurn && (
                <button
                  type="button"
                  onClick={() => { soundManager.playClick(); onPassTurn(); }}
                  className="px-3 py-1.5 bg-stone-800 hover:bg-stone-700 text-stone-200 font-pixel text-xs border border-stone-600 cursor-pointer"
                >
                  ⏭️ {language === 'th' ? 'ส่งเทิร์นให้ปาร์ตี้' : 'Pass to Party'}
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

        {/* Primary Action Buttons (Grid of Pixel Buttons) */}
        {(() => {
          const canAct = isPlayerTurn && isLocalPlayerTurn && !isProcessing && !player.isDowned;
          return (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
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
                  setShowSkillPicker(!showSkillPicker);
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

              {/* 4. Fire Burst */}
              <button
                type="button"
                disabled={!canAct || player.mp < 3}
                onClick={() => { soundManager.playClick(); onPlayerFireBurst(); }}
                className={`pixel-btn-wood p-2.5 bg-gradient-to-b from-[#85320c] to-[#4d1a04] text-orange-100 border-[#2e0e01] flex flex-col items-center justify-center gap-1 transition disabled:opacity-40 ${!canAct ? 'cursor-not-allowed' : ''}`}
              >
                <PixelIcon name="spell" size={20} />
                <span className="font-pixel text-[10px] font-bold">
                  {language === 'th' ? 'ระเบิดเพลิง' : 'Fire Burst'}
                </span>
              </button>

              {/* 5. Inventory Items */}
              <button
                type="button"
                disabled={!canAct || combatItems.length === 0}
                onClick={() => {
                  soundManager.playClick();
                  setShowItemPicker(!showItemPicker);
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
                  setShowSynergyPicker(!showSynergyPicker);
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
                disabled={!isPlayerTurn || !isLocalPlayerTurn || isProcessing}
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

        {/* Sub-Panel: Class Skills Selection Menu */}
        {showSkillPicker && (
          <div className="p-3 bg-stone-900 border-2 border-purple-800 text-xs flex flex-col gap-2">
            <div className="flex items-center justify-between text-purple-300 font-pixel">
              <span>✦ {language === 'th' ? `สกิลของอาชีพ ${classDef?.nameTh || player.classId}:` : `Skills for ${classDef?.nameEn || player.classId}:`}</span>
              <button onClick={() => setShowSkillPicker(false)} className="text-stone-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
              {playerSkills.map((sk) => {
                const canCast = player.mp >= sk.mpCost;
                const isAoe = sk.targetType === 'all_enemies';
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
                        {sk.mpCost} MP
                      </span>
                    </div>

                    <div className="text-[10px] text-stone-400 line-clamp-2 font-['Noto_Sans_Thai',sans-serif]">
                      {language === 'th' ? sk.descFallbackTh : sk.descFallbackEn}
                    </div>

                    <div className="flex items-center gap-1 text-[9px] font-mono text-amber-400 mt-1">
                      <span>{isAoe ? '💥 ALL ENEMIES (AOE)' : '🎯 Single Target'}</span>
                      {sk.inflictsStatus && (
                        <span className="text-cyan-300 ml-auto">[{sk.inflictsStatus}]</span>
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

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-56 overflow-y-auto touch-scroll min-h-0">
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
                      <div className="text-[9px] text-stone-400 truncate">
                        {language === 'th' ? item.descFallbackTh : item.descFallbackEn}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-stone-900">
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
                  </div>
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
