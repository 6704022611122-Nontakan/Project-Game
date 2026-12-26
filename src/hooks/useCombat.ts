/**
 * Runs a Battle on screen: paces the turns, records the log and copies each
 * finished step into React state. All fight rules live in engine/.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CombatLogEntry, CombatOpening, Companion, Enemy, GameSaveData, Item, Language, PlayerStats, SceneBackgroundType, Skill, StoryBeat, StoryChoice, SynergySkill, TeamOrder
} from '../types/game';
import { CoopSynergyCombo } from '../types/multiplayer';
import { Battle } from '../engine/battle';
import { CombatActionResolution, CombatEngine, InitiativeEntry } from '../engine/combatEngine';
import { CompanionIntelligenceEngine } from '../engine/companionIntelligenceEngine';
import { DiceEngine } from '../engine/diceEngine';
import { addToBag, castingMod, changeGear, gearSlot, logEntry, mod, restHero, takeFromBag, wound } from '../engine/rules';
import { applyCoopCooldown, canExecuteCoopCombo, tickCoopCooldowns } from '../data/coopSynergies';
import { nameOf } from '../data/companyPowers';
import { soundManager } from '../audio/audioManager';

const ORDER_LINES: Record<TeamOrder, [string, string]> = {
  free: ['Fight the way you know best!', 'สู้ตามที่ถนัดได้เลย!'], focus: ['Everyone on that one!', 'รุมตัวนั้น!'], protect: ['Cover each other!', 'คุ้มกันกันไว้!'],
  allout: ['Everything you have!', 'ใส่ให้เต็มที่!'], save: ['Save your strength!', 'ออมแรงไว้ก่อน!']
};
const TURN_MS = 750;
const MAX_LOG = 120;

export interface BattleSetup {
  enemies: Enemy[];
  returnNodeId: string;
  opening?: CombatOpening;
  /** Where it happens, when that is not where the hero was standing. */
  background?: SceneBackgroundType;
  /** Choice that started the fight, recorded as cleared on victory. */
  sourceChoiceId?: string;
  /** What happens, and is told, once the fight is won. */
  onWin?: { choice: StoryChoice; beat: StoryBeat };
}

export interface BattleRewards {
  xp: number; gold: number; loot: Item[]; levelUp: boolean; oldLevel: number; newLevel: number; enemies: Enemy[];
}

interface Options {
  gameState: GameSaveData;
  setGameState: React.Dispatch<React.SetStateAction<GameSaveData>>;
  language: Language;
  showToast: (msg: string) => void;
  onVictory: (setup: BattleSetup, rewards: BattleRewards, party: Companion[]) => void;
  onDefeat: () => void;
  onEscape: () => void;
}

export interface TeamMove { id: string; name: string; skill: Skill; blocked: 'used' | 'round' | 'down' | null }

export function useCombat(options: Options) {
  const latest = useRef(options);
  latest.current = options;

  const battle = useRef<Battle | null>(null);
  const setup = useRef<BattleSetup | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [log, setLog] = useState<CombatLogEntry[]>([]);
  const [isPlayerTurn, setIsPlayerTurn] = useState(false);
  const [turnOrder, setTurnOrder] = useState<InitiativeEntry[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [round, setRound] = useState(1);
  const [selectedEnemyId, setSelectedEnemyId] = useState('');
  const [teamOrder, setTeamOrder] = useState<TeamOrder>('free');
  const [swapped, setSwapped] = useState(false);
  const [moves, setMoves] = useState<TeamMove[]>([]);

  const stop = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }, []);
  useEffect(() => stop, [stop]);

  const later = (fn: () => void, ms = TURN_MS) => {
    stop();
    timer.current = setTimeout(fn, ms);
  };

  /** Newest line first. */
  const write = (entries: CombatLogEntry[]) => {
    // Companions go by their Thai names in the Thai log
    const people = battle.current?.party || [];
    entries = entries.map(e => ({ ...e, textTh: people.reduce((text, c) => text.split(c.name).join(nameOf(c.id)[1]), e.textTh) }));
    if (entries.length) setLog(prev => [...[...entries].reverse(), ...prev].slice(0, MAX_LOG));
  };

  const publish = () => {
    const b = battle.current;
    if (!b) return;
    const s = b.snapshot();
    setEnemies(s.enemies);
    setTurnOrder([...b.order]);
    setMoves(b.party.flatMap(c => { const m = b.signatureOf(c.id); return m ? [{ id: c.id, name: c.name.split(' ')[0], ...m }] : []; }));
    setSelectedEnemyId(id => (s.enemies.some(e => e.id === id && e.hp > 0) ? id : s.enemies.find(e => e.hp > 0)?.id || ''));
    latest.current.setGameState(prev => ({ ...prev, player: s.player, party: s.party, inventory: s.inventory }));
  };

  /** Returns true when the fight is over. */
  const settle = (): boolean => {
    const b = battle.current;
    if (!b || !b.outcome) return false;
    stop();
    setIsPlayerTurn(false);
    if (b.outcome === 'defeat') {
      soundManager.playCriticalFailure();
      publish();
      later(() => latest.current.onDefeat(), 900);
      return true;
    }
    const oldLevel = b.player.level;
    const rewards = b.collectRewards();
    write(rewards.logEntries);
    publish();
    soundManager.playBgmMood('victory');
    const { enemies: slain, party } = b.snapshot();
    const from = setup.current!;
    later(() => {
      battle.current = null;
      latest.current.onVictory(from, { ...rewards, oldLevel, newLevel: b.player.level, enemies: slain }, party);
    }, 1100);
    return true;
  };

  const nextTurn = () => {
    const b = battle.current;
    if (!b || settle()) return;
    const { entry, newRound } = b.next();
    setActiveId(entry.id);
    setRound(b.round);
    if (newRound) {
      latest.current.setGameState(prev => ({ ...prev, coopCooldowns: tickCoopCooldowns(prev.coopCooldowns || {}) }));
    }

    if (!entry.isPlayer) {
      setIsPlayerTurn(false);
      later(() => {
        try {
          write(b.autoTurn());
        } catch (err) {
          console.error('Combat turn failed, skipping it:', err);
        }
        publish();
        if (!settle()) later(nextTurn, 450);
      });
      return;
    }

    const start = CombatEngine.executePlayerTurnStart(b.player, b.party);
    write(start.logEntries);
    publish();
    if (settle()) return;
    if (start.isTurnSkipped && start.reason !== 'downed') {
      setIsPlayerTurn(false);
      later(nextTurn, 1000);
      return;
    }
    setSwapped(false);
    setIsPlayerTurn(true);
  };

  /** Runs one hero action. Return false to keep the turn. */
  const act = (action: (b: Battle, target: Enemy | undefined) => CombatActionResolution | false) => {
    const b = battle.current;
    if (!b || !b.active?.isPlayer || !isPlayerTurn) return;
    const target = b.enemies.find(e => e.id === selectedEnemyId && e.hp > 0) || b.enemies.find(e => e.hp > 0);
    const result = action(b, target);
    if (!result) return;
    write([...result.logEntries, ...b.aftermath()]);
    setIsPlayerTurn(false);
    publish();
    if (!settle()) later(nextTurn, 600);
  };

  const standing = (action: (b: Battle, target: Enemy) => CombatActionResolution | false) =>
    act((b, target) => (b.player.isDowned || !target ? false : action(b, target)));

  const start = (next: BattleSetup, heroes?: { player: PlayerStats; party: Companion[] }) => {
    stop();
    const { gameState } = latest.current;
    const b = new Battle(heroes?.player || gameState.player, heroes?.party || gameState.party, gameState.inventory, next.enemies, next.opening);
    battle.current = b;
    setup.current = { ...next, enemies: b.snapshot().enemies };
    const opening = next.opening || 'normal';
    const lines = [
      logEntry('info',
        `⚔️ Battle begins: ${b.enemies.map(e => e.nameEn).join(', ')}!`,
        `⚔️ เริ่มการต่อสู้: ${b.enemies.map(e => e.nameTh).join(', ')}!`),
      ...(opening === 'advantage'
        ? [logEntry('synergy', '🌟 You have the drop on them: advantage on your attacks in round 1, and the enemy is slow to react!', '🌟 คุณชิงลงมือก่อน! โจมตีแบบได้เปรียบในรอบแรก และศัตรูตั้งตัวช้า')]
        : opening === 'ambushed'
        ? [logEntry('crit', '⚠️ Ambushed! Your party rolls initiative with disadvantage.', '⚠️ ถูกซุ่มโจมตี! ปาร์ตี้ทอยลำดับเทิร์นแบบเสียเปรียบ')]
        : []),
      logEntry('dice',
        `⚡ Initiative: ${b.order.map(i => `${i.name} ${i.total}`).join(' → ')}`,
        `⚡ ลำดับเทิร์น: ${b.order.map(i => `${i.nameTh || i.name} ${i.total}`).join(' → ')}`)
    ];
    setTeamOrder('free');
    setLog([]);
    write(lines);
    setIsPlayerTurn(false);
    setActiveId('');
    setRound(1);
    latest.current.setGameState(prev => ({ ...prev, coopCooldowns: {}, combatState: undefined }));
    publish();
    later(nextTurn, 900);
  };

  const reset = () => {
    stop();
    battle.current = null;
    setup.current = null;
    setEnemies([]);
    setLog([]);
    setTurnOrder([]);
    setIsPlayerTurn(false);
    setSelectedEnemyId('');
  };

  return {
    enemies, log, isPlayerTurn, turnOrder, activeId, round, selectedEnemyId,
    /** A focus order follows whoever is selected. */
    setSelectedEnemyId: (id: string) => { setSelectedEnemyId(id); if (battle.current) battle.current.focusId = id; },
    start, reset, background: setup.current?.background, moves, teamOrder, canSwap: !swapped,

    /** Another weapon or shield from the bag, in the hand at once. Free, but only once a turn. */
    swapWeapon: (item: Item) => {
      const b = battle.current, slot = gearSlot(item);
      if (!b || swapped || !b.active?.isPlayer || !isPlayerTurn || b.player.isDowned || (slot !== 'weapon' && slot !== 'shield')) return;
      const held = b.inventory.find(i => i.id === item.id && (i.forgeLevel || 0) === (item.forgeLevel || 0) && (i.atkBonus || 0) === (item.atkBonus || 0));
      if (!held) return;
      const { hero, removed, alsoRemoved } = changeGear(b.player, slot, held);
      b.player = hero;
      b.inventory = [removed, alsoRemoved].reduce((bag, off) => (off ? addToBag(bag, off) : bag), takeFromBag(b.inventory, held.id, held));
      setSwapped(true);
      soundManager.playDefend();
      write([logEntry('info', `🔄 ${b.player.name} switches to ${held.nameFallbackEn}.`, `🔄 ${b.player.name} เปลี่ยนมาถือ ${held.nameFallbackTh}`)]);
      publish();
    },

    /** Orders are free, and hold until the next one. */
    giveOrder: (order: TeamOrder) => {
      const b = battle.current;
      if (!b) return;
      b.teamOrder = order;
      b.focusId = selectedEnemyId;
      setTeamOrder(order);
      const line = ORDER_LINES[order], foe = b.enemies.find(e => e.id === selectedEnemyId);
      write([logEntry('companion', `📣 ${b.player.name}: "${line[0]}"${order === 'focus' && foe ? ` (${foe.nameEn})` : ''}`, `📣 ${b.player.name}: "${line[1]}"${order === 'focus' && foe ? ` (${foe.nameTh})` : ''}`)]);
    },

    signature: (id: string) => {
      const b = battle.current;
      if (!b || !b.active?.isPlayer || !isPlayerTurn || b.player.isDowned) return;
      const res = b.signature(id, selectedEnemyId);
      if (!res) return;
      write(res.logEntries);
      publish();
      settle();
    },

    /** Same fight again with the party rested. */
    retry: () => {
      if (!setup.current) return;
      const { gameState } = latest.current;
      start(setup.current, { player: { ...restHero(gameState.player), statusEffects: [] }, party: gameState.party.map(c => ({ ...restHero(c), statusEffects: [] })) });
    },
    canRetry: () => !!setup.current,

    attack: () => standing((b, t) => CombatEngine.executePlayerAttack(b.player, t, { advantage: b.hasOpeningAdvantage })),

    skill: (skill: Skill) => standing((b, t) => {
      const res = skill.targetType === 'all_enemies'
        ? CombatEngine.executePlayerAoeSkill(b.player, b.enemies, skill, b.party)
        : CombatEngine.executePlayerSkill(b.player, t, skill, b.party, { advantage: b.hasOpeningAdvantage });
      if (res.success === false) {
        latest.current.showToast(latest.current.language === 'th' ? 'มานาไม่เพียงพอ' : 'Not enough MP');
        return false;
      }
      return res;
    }),

    defend: () => standing(b => CombatEngine.executeDefend(b.player)),

    synergy: (synergy: SynergySkill) => standing((b, t) =>
      b.player.mp < synergy.costMp ? false : CombatEngine.executeSynergy(synergy, b.player, b.party, t)),

    helpAlly: (ally: Companion) => standing(b => {
      const target = b.party.find(c => c.id === ally.id && c.isDowned);
      if (!target) return false;
      const res = CombatEngine.executeHelpRevive(b.player, target);
      b.party = CompanionIntelligenceEngine.recordCombatRevive(b.party, target.id, b.player.name);
      return res;
    }),

    useItem: (itemId: string, member?: PlayerStats | Companion) => standing((b, foe) => {
      if (b.inventory.find(i => i.id === itemId)?.battleUse) return CombatEngine.executeBattleItem(b.player, b.party, b.enemies, foe, itemId, b.inventory);
      const target = member ? [b.player, ...b.party].find(m => m.id === member.id) : b.player;
      const res = CombatEngine.executeUseItem(b.player, itemId, b.inventory, target);
      if (!res.success) {
        latest.current.showToast((latest.current.language === 'th' ? res.failMessageTh : res.failMessageEn) || '');
        return false;
      }
      return res;
    }),

    coopCombo: (combo: CoopSynergyCombo, onUsed: (targetId: string, damage: number) => void) => standing((b, t) => {
      const cooldowns = latest.current.gameState.coopCooldowns || {};
      const check = canExecuteCoopCombo(combo.id, cooldowns, b.player.mp);
      if (!check.allowed) {
        latest.current.showToast((latest.current.language === 'th' ? check.reasonTh : check.reasonEn) || '');
        return false;
      }
      b.player.mp = Math.max(0, b.player.mp - combo.apCost);
      const damage = Math.max(1, Math.round((b.player.atk + castingMod(b.player)) * 1.4 * combo.powerMultiplier) - Math.floor(t.def / 2));
      wound(t, damage, undefined);
      soundManager.playCriticalHit();
      latest.current.setGameState(prev => ({ ...prev, coopCooldowns: applyCoopCooldown(combo.id, prev.coopCooldowns || {}) }));
      onUsed(t.id, damage);
      return {
        actionNameEn: combo.nameEn, actionNameTh: combo.nameTh,
        logEntries: [logEntry('synergy',
          `⚡ ${combo.nameEn}: ${damage} damage to ${t.nameEn}! (${t.hp}/${t.maxHp} HP)`,
          `⚡ ${combo.nameTh}: ดาเมจ ${damage} ใส่ ${t.nameTh}! (เหลือ ${t.hp}/${t.maxHp} HP)`)]
      };
    }),

    deathSave: () => {
      const b = battle.current;
      if (!b || !isPlayerTurn || !b.player.isDowned) return;
      const res = b.deathSave();
      write(res.logEntries);
      publish();
      if (settle()) return;
      setIsPlayerTurn(false);
      later(nextTurn, 1000);
    },

    pass: () => act(b => ({
      actionNameEn: 'Pass', actionNameTh: 'ผ่านเทิร์น',
      logEntries: [logEntry('info', `⏭️ ${b.player.name} passes the turn.`, `⏭️ ${b.player.name} ผ่านเทิร์น`)]
    })),

    /** DEX check against DC 11. Bosses never let you leave. */
    flee: () => standing(b => {
      if (b.enemies.some(e => e.isBoss && e.hp > 0)) {
        latest.current.showToast(latest.current.language === 'th' ? 'หนีจากบอสไม่ได้!' : 'You cannot flee a boss!');
        return false;
      }
      const die = DiceEngine.rollDie(20);
      const bonus = mod(b.player.abilities.dex);
      const total = die + bonus;
      if (total < 11) {
        return {
          actionNameEn: 'Flee', actionNameTh: 'หลบหนี',
          logEntries: [logEntry('dice', `🏃 Escape failed: d20 ${die} + ${bonus} = ${total} vs DC 11`, `🏃 หนีไม่สำเร็จ: d20 ${die} + ${bonus} = ${total} เทียบ DC 11`)]
        };
      }
      const alive = b.player;
      alive.guarding = false;
      publish();
      reset();
      latest.current.onEscape();
      return false;
    })
  };
}
