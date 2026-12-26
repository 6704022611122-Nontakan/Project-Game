/** Plays the moves in data/monsterMoves.ts, and what happens to creatures between turns. */

import { CombatLogEntry, Companion, Enemy, EnemyIntent, PlayerStats } from '../types/game';
import { ENEMY_TEMPLATES } from '../data/enemies';
import { Effect, ELITES, Inflict, kindOf, Move, MOVES, MONSTER_TRAITS, PHASES, TRAITS_OF } from '../data/monsterMoves';
import { CombatEngine } from './combatEngine';
import { DiceEngine } from './diceEngine';
import { powerOf } from './powers';
import { attacksWithDisadvantage, damageStatusBonus, effectiveAC, enemyAttackBonus, enemySaveDC, grantsAdvantage, hasStatus, logEntry, mod, saveBonus } from './rules';
import { StatusEffectEngine } from './statusEffectEngine';
import { soundManager } from '../audio/audioManager';

type Hero = PlayerStats | Companion;
export const MAX_FOES = 5;
const th = (e: Enemy) => e.nameTh.replace(/\s*\([^)]*\)/, '');
const has = (e: Enemy, t: string) => !!e.traits?.includes(t);
const alive = (list: Enemy[]) => list.filter(e => e.hp > 0);
export const moveOf = (e: Enemy, id?: string): Move | undefined => MOVES[kindOf(e.id)]?.find(m => m.id === id);

/** Traits, and an elite's extras, for a creature about to fight. */
export function prepareFoe(e: Enemy, elite?: string): Enemy {
  const x = elite ? ELITES[elite] : undefined;
  e.traits = [...new Set([...(TRAITS_OF[kindOf(e.id)] || []), ...(x?.traits || [])])];
  e.cool = {}; e.turnsTaken = 0; e.barrier = 0;
  if (x) {
    e.elite = elite; e.nameEn = `${x.name[0]} ${e.nameEn}`; e.nameTh = th(e).replace(/(\s*\[\w\])?$/, m => `${x.name[1]}${m}`);
    e.maxHp = Math.round(e.maxHp * x.hp); e.hp = e.maxHp; e.atk = Math.round(e.atk * x.atk); e.ac += x.ac || 0;
    e.barrier = Math.round(e.maxHp * (x.barrier || 0)); e.xp = Math.round(e.xp * 1.6); e.gold = Math.round(e.gold * 2);
  }
  return e;
}

export function spawn(id: string, like: Enemy, hp: number, heroes: Hero[]): Enemy | null {
  const tpl = ENEMY_TEMPLATES[id];
  if (!tpl) return null;
  const maxHp = Math.max(4, Math.round(tpl.maxHp * hp * Math.max(1, like.scale || 1)));
  const s: Enemy = prepareFoe({ ...tpl, id: `${id}_${Math.random().toString(36).slice(2, 7)}`, maxHp, hp: maxHp, xp: Math.round(tpl.xp * 0.4), gold: Math.round(tpl.gold * 0.3), lootTable: [], scale: like.scale, statusEffects: [], maxBreak: 12, breakMeter: 12, isBroken: false, isMinion: true });
  s.currentIntent = CombatEngine.calculateEnemyIntent(s, heroes);
  return s;
}

/** Picks the next move and tells the party about it. */
export function chooseMove(e: Enemy, heroes: Hero[], allies: Enemy[]): EnemyIntent | null {
  const list = MOVES[kindOf(e.id)];
  const up = heroes.filter(h => !h.isDowned && h.hp > 0);
  if (!list || up.length === 0) return null;
  const friends = alive(allies).filter(a => a.id !== e.id), phase = e.bossPhase || 1;
  const fits = (m: Move) => {
    if ((e.cool?.[m.id] || 0) > 0) return false;
    switch (m.when) {
      case 'hurt': return e.hp < e.maxHp * 0.5 && friends.length < MAX_FOES - 1;
      case 'allies': return friends.length > 0;
      case 'room': return friends.length < 3;
      case 'wounded_ally': return friends.some(f => f.hp < f.maxHp * 0.6);
      case 'phase2': return phase >= 2;
      case 'phase3': return phase >= 3;
      case 'late': return (e.turnsTaken || 0) >= 3;
      case 'rich': return ((heroes[0] as PlayerStats).gold || 0) > 20;
      default: return true;
    }
  };
  // A creature on its very last legs does not start something slow
  const pool = list.filter(m => fits(m) && !(m.windup && (e.turnsTaken || 0) < 1 && !e.isBoss));
  let pick = Math.random() * pool.reduce((n, m) => n + (m.weight || 1), 0);
  const m = pool.find(x => (pick -= x.weight || 1) <= 0) || pool[0] || list[0];
  return intentFor(e, m, up);
}

function intentFor(e: Enemy, m: Move, up: Hero[]): EnemyIntent {
  const first = m.do.find((x): x is Extract<Effect, { hit: unknown }> => 'hit' in x)?.hit;
  const back = up.filter(h => h.formation !== 'front'), front = up.filter(h => h.formation === 'front');
  const any = (l: Hero[]) => l[Math.floor(Math.random() * l.length)];
  const t = !first || first.at === 'all' ? undefined : first.at === 'weak' ? [...up].sort((a, b) => a.hp - b.hp)[0] : first.at === 'back' ? any(back.length ? back : up) : any(front.length && Math.random() < 0.75 ? front : up);
  const who = first?.at === 'all' ? ['everyone', 'ทุกคน'] : t ? [t.name, t.name] : null;
  const kind: EnemyIntent['actionType'] = m.windup ? 'special' : first ? (first.save ? 'cast' : m.danger === 'normal' ? 'attack' : 'heavy_attack') : m.do.some(x => 'summon' in x) ? 'reinforce' : m.do.some(x => 'guard' in x || 'barrier' in x || 'stance' in x) ? 'guard' : 'special';
  return { actionType: kind, moveId: m.id, targetName: t?.name, icon: m.icon, dangerLevel: m.danger, telegraphEn: `${m.tell[0]}${who ? ` (${who[0]})` : ''}`, telegraphTh: `${m.tell[1]}${who ? ` (เป้าหมาย: ${who[1]})` : ''}` };
}

/** How much more damage would break the move being wound up. */
export const toInterrupt = (e: Enemy): number => (e.charging ? Math.max(0, Math.ceil(e.hp - e.charging.hp + (e.isBoss ? 0.1 : 0.2) * e.maxHp)) : 0);

export interface TurnResult { logs: CombatLogEntry[]; summoned: Enemy[]; name: [string, string]; damage: number; fled?: boolean }

export function playMove(e: Enemy, heroes: Hero[], allies: Enemy[]): TurnResult | null {
  const m = moveOf(e, e.currentIntent?.moveId);
  const up = heroes.filter(h => !h.isDowned && h.hp > 0);
  if (!m || up.length === 0) return null;
  const logs: CombatLogEntry[] = [], out: TurnResult = { logs, summoned: [], name: m.name, damage: 0 };
  e.cool = e.cool || {};
  Object.keys(e.cool).forEach(k => { e.cool![k] = Math.max(0, e.cool![k] - 1); });
  e.turnsTaken = (e.turnsTaken || 0) + 1;
  const sneaky = e.stance === 'vanish';
  if (e.stance) e.stance = undefined;

  if (m.windup && !e.charging) {
    e.charging = { hp: e.hp };
    soundManager.playMagic();
    logs.push(logEntry('crit', `⏳ ${e.nameEn} winds up ${m.name[0]}! Hurt it for ${toInterrupt(e)} or stagger it to break it. Guarding halves the blow.`, `⏳ ${th(e)} เริ่มง้าง "${m.name[1]}"! ทำดาเมจอีก ${toInterrupt(e)} หรือทำให้เสียหลักเพื่อขัดจังหวะ หรือตั้งการ์ดเพื่อลดครึ่งหนึ่ง`));
    return out;
  }
  if (e.charging && toInterrupt(e) <= 0) {
    e.charging = undefined; e.cool![m.id] = m.cd || 3;
    logs.push(logEntry('synergy', `✋ Broken! ${e.nameEn} loses its grip on ${m.name[0]}.`, `✋ ขัดจังหวะสำเร็จ! ${th(e)} เสียจังหวะ "${m.name[1]}"`));
    return out;
  }
  e.charging = undefined;
  if (m.cd) e.cool![m.id] = m.cd + 1;
  logs.push(logEntry('enemy', `${m.icon} ${e.nameEn}: ${m.name[0]}!`, `${m.icon} ${th(e)}: ${m.name[1]}!`));
  for (const x of m.do) apply(x, e, heroes, allies, out, { sneaky, big: !!m.windup });
  return out;
}

function apply(x: Effect, e: Enemy, heroes: Hero[], allies: Enemy[], out: TurnResult, o: { sneaky?: boolean; big?: boolean } = {}) {
  const { logs } = out, up = () => heroes.filter(h => !h.isDowned && h.hp > 0), elite = e.elite ? ELITES[e.elite] : undefined;
  if ('hit' in x) {
    const h = x.hit;
    const picked = up().find(t => t.name === e.currentIntent?.targetName) || up()[0];
    if (!picked) return;
    const targets = h.at === 'all' ? up() : h.at === 'two' ? [picked, ...up().filter(t => t !== picked).slice(0, 1)] : [picked];
    const led = alive(allies).some(a => a.id !== e.id && has(a, 'leader')) ? 2 : 0;
    const bonus = Math.floor(e.atk * h.mult) + damageStatusBonus(e) + led + (has(e, 'frenzy') && e.hp < e.maxHp / 2 ? 3 : 0);
    if (h.save) soundManager.playFireBurst();
    for (const t of targets) for (let n = 0; n < (h.times || 1); n++) {
      if (t.isDowned || t.hp <= 0) break;
      let amount = bonus; for (let i = 0; i < h.dice[0]; i++) amount += DiceEngine.rollDie(h.dice[1]);
      const before = t.hp;
      if (h.save) CombatEngine.enemySpell(e, t, h.save, amount, logs);
      else {
        const adv = !!h.adv || !!o.sneaky || grantsAdvantage(t) || (has(e, 'pack') && alive(allies).length > 1);
        const roll = CombatEngine.rollAttack(enemyAttackBonus(e), effectiveAC(t) + (t.guarding ? powerOf(t).guard || 0 : 0), adv, !!t.guarding || attacksWithDisadvantage(e));
        logs.push(logEntry('dice', `🎲 ${e.nameEn} → ${t.name}: ${roll.textEn}`, `🎲 ${th(e)} → ${t.name}: ${roll.textTh}`));
        if (!roll.hit) { logs.push(logEntry('info', `🛡️ ${t.name} avoids it!`, `🛡️ ${t.name} หลบได้!`)); continue; }
        soundManager.playEnemyHit();
        if (roll.isCrit) { for (let i = 0; i < h.dice[0]; i++) amount += DiceEngine.rollDie(h.dice[1]); logs.push(logEntry('crit', '💢 Critical hit on the party!', '💢 ศัตรูตีติดคริติคอล!')); }
        CombatEngine.hurtHero(e, t, amount - t.def, logs);
        const p = powerOf(t).thorns || 0;
        if (p > 0) { e.hp = Math.max(0, e.hp - p); logs.push(logEntry('damage', `🌵 ${e.nameEn} takes ${p} from the thorns`, `🌵 ${th(e)} โดนหนามสะท้อน ${p}`)); }
      }
      const dealt = Math.max(0, before - t.hp); out.damage += dealt;
      const drain = (h.drain || 0) + (elite?.drain || 0);
      if (drain && dealt > 0 && e.hp > 0) { const back = Math.min(e.maxHp - e.hp, Math.round(dealt * drain / 100)); if (back > 0) { e.hp += back; logs.push(logEntry('heal', `🩸 ${e.nameEn} drinks ${back} HP`, `🩸 ${th(e)} ดูดเลือดคืน ${back} HP`)); } }
      if (!t.isDowned && t.hp > 0) { if (h.inflict) afflict(e, t, h.inflict, logs); if (elite?.inflict) afflict(e, t, elite.inflict, logs); }
      // Taking the big one on a raised shield throws the attacker off balance
      if (o.big && t.guarding && e.hp > 0 && !e.isBroken) { logs.push(logEntry('synergy', `🛡️ ${t.name} takes it on the guard and shoves back!`, `🛡️ ${t.name} รับจังหวะด้วยการ์ดแล้วดันกลับ!`)); CombatEngine.applyBreakDamage(e, 12, logs); }
    }
    return;
  }
  if ('barrier' in x) { const n = Math.round(e.maxHp * x.barrier); e.barrier = Math.max(e.barrier || 0, n); logs.push(logEntry('status', `🔷 ${e.nameEn} raises a barrier (${e.barrier})`, `🔷 ${th(e)} กางเกราะพลัง (${e.barrier})`)); }
  else if ('heal' in x) {
    const others = alive(allies).filter(a => a.id !== e.id).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp);
    (x.heal.who === 'self' ? [e] : x.heal.who === 'ally' ? others.slice(0, 1) : alive(allies)).forEach(t => { const n = Math.min(t.maxHp - t.hp, Math.round(t.maxHp * x.heal.pct)); if (n > 0) { t.hp += n; logs.push(logEntry('heal', `💚 ${t.nameEn} recovers ${n} HP`, `💚 ${th(t)} ฟื้น ${n} HP`)); } });
  } else if ('summon' in x) {
    for (let i = 0; i < (x.summon.count || 1); i++) {
      if (alive(allies).length + out.summoned.length >= MAX_FOES) break;
      const s = spawn(x.summon.id, e, x.summon.hp, heroes);
      if (s) { out.summoned.push(s); logs.push(logEntry('enemy', `📯 A ${s.nameEn} joins the fight!`, `📯 ${th(s)} เข้าร่วมการต่อสู้!`)); }
    }
  } else if ('enrage' in x) {
    (x.enrage.who === 'self' ? [e] : alive(allies)).forEach(t => StatusEffectEngine.addStatusEffect(t, { type: 'inspired', duration: x.enrage.turns + 1, power: x.enrage.power }));
    logs.push(logEntry('status', `😡 ${x.enrage.who === 'self' ? e.nameEn : 'The enemy'}: +${x.enrage.power} damage`, `😡 ${x.enrage.who === 'self' ? th(e) : 'ฝ่ายศัตรู'} ดาเมจ +${x.enrage.power}`));
  } else if ('steal' in x) {
    const purse = heroes[0] as PlayerStats, n = Math.min(purse.gold || 0, x.steal + DiceEngine.rollDie(6));
    if (n > 0) { purse.gold -= n; e.stolen = (e.stolen || 0) + n; logs.push(logEntry('enemy', `💰 ${e.nameEn} takes ${n} gold! Beat it to get it back.`, `💰 ${th(e)} ฉกทองไป ${n}! ปราบให้ได้เพื่อเอาคืน`)); }
  } else if ('drainMp' in x) {
    up().forEach(t => { const n = Math.min(t.mp, x.drainMp); t.mp -= n; if (n) logs.push(logEntry('status', `🌀 ${t.name} loses ${n} MP`, `🌀 ${t.name} เสีย ${n} MP`)); });
  } else if ('stance' in x) { e.stance = x.stance; logs.push(logEntry('status', x.stance === 'counter' ? `🪞 ${e.nameEn} is ready to throw weapon hits back` : `👤 ${e.nameEn} fades from sight (+5 AC)`, x.stance === 'counter' ? `🪞 ${th(e)} ตั้งท่าสวน ใครใช้อาวุธฟันจะโดนครึ่งหนึ่งกลับ` : `👤 ${th(e)} จางหายไป (AC +5)`)); }
  else if ('flee' in x) { out.fled = true; e.hp = 0; e.escaped = true; logs.push(logEntry('crit', `🚪 ${e.nameEn} is gone${e.stolen ? `, with ${e.stolen} of your gold` : ''}!`, `🚪 ${th(e)} หนีไปแล้ว${e.stolen ? ` พร้อมทองของคุณ ${e.stolen}` : ''}!`)); }
  else if ('bleedSelf' in x) { e.hp = Math.max(1, e.hp - Math.round(e.maxHp * x.bleedSelf)); }
  else if ('guard' in x) { e.guarding = true; soundManager.playDefend(); logs.push(logEntry('status', `🛡️ ${e.nameEn}: armor doubled against the next hit`, `🛡️ ${th(e)} ตั้งโล่ เกราะสองเท่าต่อการโจมตีครั้งถัดไป`)); }
}

const STATUS_TEXT: Record<string, [string, string]> = { bleeding: ['bleeding', 'เลือดไหล'], poison: ['poisoned', 'ติดพิษ'], burning: ['burning', 'ไฟไหม้'], slowed: ['slowed', 'เชื่องช้า'], stunned: ['stunned', 'มึนงง'], frozen: ['frozen in place', 'ขยับไม่ได้'], cursed: ['cursed', 'ต้องคำสาป'], corrosion: ['corroding', 'โดนกรดกัด'], feared: ['frightened', 'หวาดกลัว'], shocked: ['shocked', 'ไฟช็อต'] };

function afflict(e: Enemy, t: Hero, i: Inflict, logs: CombatLogEntry[]) {
  if (Math.random() > i.chance || powerOf(t).resist?.includes(i.type)) return;
  const dc = enemySaveDC(e), roll = DiceEngine.rollDie(20) + saveBonus(t, i.save), text = STATUS_TEXT[i.type] || [i.type, i.type];
  if (roll >= dc) { logs.push(logEntry('dice', `🛡️ ${t.name} shakes it off (${i.save.toUpperCase()} ${roll} vs DC ${dc})`, `🛡️ ${t.name} ต้านทานได้ (${i.save.toUpperCase()} ${roll} เทียบ DC ${dc})`)); return; }
  StatusEffectEngine.addStatusEffect(t, { type: i.type, duration: i.turns, power: i.power ? i.power + Math.floor(e.atk / 8) : 0 });
  logs.push(logEntry('status', `⚠️ ${t.name} is ${text[0]}! (${i.save.toUpperCase()} ${roll} vs DC ${dc})`, `⚠️ ${t.name} ${text[1]}! (${i.save.toUpperCase()} ${roll} เทียบ DC ${dc})`));
}

/** Start-of-turn habits. */
export function beforeTurn(e: Enemy, logs: CombatLogEntry[]) {
  if (e.hp > 0 && has(e, 'regrow') && e.hp < e.maxHp && !hasStatus(e, 'burning') && !hasStatus(e, 'corrosion') && !e.isBroken) {
    const n = Math.min(e.maxHp - e.hp, Math.max(1, Math.round(e.maxHp * (e.isBoss ? 0.008 : 0.07)))); e.hp += n;
    logs.push(logEntry('heal', `💚 ${e.nameEn} regrows ${n} HP. Fire or acid would stop it.`, `💚 ${th(e)} งอกใหม่ ${n} HP ใช้ไฟหรือกรดเพื่อหยุด`));
  }
}

/** Runs after anybody acts: deaths, splits, second lives and boss phases. */
export function aftermath(enemies: Enemy[], heroes: Hero[]): { logs: CombatLogEntry[]; summoned: Enemy[] } {
  const out: TurnResult = { logs: [], summoned: [], name: ['', ''], damage: 0 }, { logs } = out;
  for (const e of [...enemies]) {
    const holyFire = e.lastHit === 'holy' || e.lastHit === 'fire';
    if (e.hp > 0 && e.charging && (e.isBroken || hasStatus(e, 'frozen') || hasStatus(e, 'stunned'))) {
      const m = moveOf(e, e.currentIntent?.moveId); e.charging = undefined; if (m) e.cool![m.id] = m.cd || 3;
      logs.push(logEntry('synergy', `✋ ${e.nameEn}'s ${m?.name[0] || 'move'} is broken!`, `✋ ขัดจังหวะ "${m?.name[1] || 'ท่าใหญ่'}" ของ${th(e)}สำเร็จ!`));
      if (!e.isBroken) e.currentIntent = CombatEngine.calculateEnemyIntent(e, heroes, enemies);
    }
    if (e.hp <= 0 && !e.settled) {
      if (e.escaped) { e.settled = true; continue; }
      if (has(e, 'undying') && !e.risen) {
        e.risen = true;
        if (holyFire) logs.push(logEntry('info', `✨ ${e.nameEn} will not be getting back up.`, `✨ ${th(e)} จะไม่ลุกขึ้นมาอีก`));
        else {
          e.hp = Math.max(1, Math.round(e.maxHp * 0.35)); e.statusEffects = []; e.isBroken = false; e.breakMeter = e.maxBreak; e.charging = undefined;
          logs.push(logEntry('crit', `💀 ${e.nameEn} puts itself back together! Holy or fire would have kept it down.`, `💀 ${th(e)} ประกอบร่างลุกขึ้นมาใหม่! ถ้าปิดด้วยแสงศักดิ์สิทธิ์หรือไฟ มันจะไม่ลุก`));
          e.currentIntent = CombatEngine.calculateEnemyIntent(e, heroes, enemies); continue;
        }
      }
      e.settled = true;
      if (e.stolen) { const purse = heroes[0] as PlayerStats, back = e.stolen * (has(e, 'thief') ? 2 : 1); purse.gold += back; logs.push(logEntry('info', `💰 You take back ${back} gold`, `💰 ได้ทองคืน ${back}`)); }
      if (has(e, 'burst') && !e.isBroken && !hasStatus(e, 'frozen')) {
        logs.push(logEntry('crit', `💣 ${e.nameEn} bursts!`, `💣 ${th(e)} ระเบิด!`)); soundManager.playFireBurst();
        const up = heroes.filter(h => !h.isDowned && h.hp > 0), front = up.filter(h => h.formation === 'front');
        (front.length ? front : up.slice(0, 1)).forEach(h => CombatEngine.enemySpell(e, h, 'dex', DiceEngine.rollDie(6) + Math.floor(e.atk * 0.7), logs));
      }
      if (has(e, 'leader') && alive(enemies).length) {
        logs.push(logEntry('synergy', `👑 Their leader is down! The rest lose heart.`, `👑 จ่าฝูงล้มแล้ว! ตัวที่เหลือเสียขวัญ`));
        alive(enemies).filter(a => !a.isBoss).forEach(a => StatusEffectEngine.addStatusEffect(a, { type: 'feared', duration: 2, power: 0 }));
      }
      continue;
    }
    if (e.hp <= 0) continue;
    if (has(e, 'split') && !e.hasSplit && e.hp < e.maxHp * 0.5) {
      e.hasSplit = true;
      if (['fire', 'lightning'].includes(e.lastHit || '')) logs.push(logEntry('info', `🔥 ${e.nameEn} sizzles and cannot split.`, `🔥 ${th(e)} ไหม้เกรียม แยกร่างไม่ได้`));
      else if (alive(enemies).length + out.summoned.length < MAX_FOES) {
        const kid = spawn(kindOf(e.id) === 'gelatin_king' ? 'cavern_slime' : kindOf(e.id), e, 0.45, heroes);
        if (kid) { kid.hasSplit = true; out.summoned.push(kid); logs.push(logEntry('enemy', `🫧 ${e.nameEn} splits in two!`, `🫧 ${th(e)} แยกออกเป็นสอง!`)); }
      }
    }
    const next = PHASES[kindOf(e.id)]?.[(e.bossPhase || 1) - 1];
    if (next && e.hp <= e.maxHp * next.at) {
      e.bossPhase = (e.bossPhase || 1) + 1; e.charging = undefined;
      e.statusEffects = e.statusEffects.filter(s => !['stunned', 'frozen', 'slowed', 'feared', 'cursed'].includes(s.type)); e.isBroken = false; e.breakMeter = e.maxBreak;
      (next.gain || []).forEach(g => { e.traits = g[0] === '-' ? (e.traits || []).filter(t => t !== g.slice(1)) : [...(e.traits || []), g]; });
      logs.push(logEntry('crit', `⚡ Phase ${e.bossPhase}: ${next.line[0]}`, `⚡ ช่วงที่ ${e.bossPhase}: ${next.line[1]}`)); soundManager.playCriticalFailure();
      next.do.forEach(x => apply(x, e, heroes, enemies, out));
      e.currentIntent = CombatEngine.calculateEnemyIntent(e, heroes, enemies);
    }
  }
  return out;
}

export { MONSTER_TRAITS };
