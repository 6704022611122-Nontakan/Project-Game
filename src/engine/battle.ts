/**
 * Chronicles of Aetheria - Battle
 * Owns one fight: the initiative order, whose turn it is, and whether it is over.
 * It works on its own copies, so the screen only ever shows finished results.
 */

import { CombatLogEntry, CombatOpening, Companion, Enemy, Item, PlayerStats, Skill, TeamOrder } from '../types/game';
import { SIGNATURES, CompanionId } from '../data/companyPowers';
import { CombatActionResolution, CombatEngine, InitiativeEntry } from './combatEngine';
import { CompanionAIEngine } from './companionAI';
import { aftermath } from './monsterTurn';
import { logEntry } from './rules';

const copy = <T,>(value: T): T => JSON.parse(JSON.stringify(value));

export type BattleOutcome = 'victory' | 'defeat' | null;

export class Battle {
  player: PlayerStats;
  party: Companion[];
  inventory: Item[];
  enemies: Enemy[];
  order: InitiativeEntry[];
  round = 1;
  heroDied = false;
  /** What the hero has asked the party to do, and to whom. */
  teamOrder: TeamOrder = 'free';
  focusId = '';
  /** Companions whose signature move is spent, and the round of the last one. */
  usedSignatures: string[] = [];
  private lastSignatureRound = 0;
  private turn = -1;

  constructor(player: PlayerStats, party: Companion[], inventory: Item[], enemies: Enemy[], readonly opening: CombatOpening = 'normal') {
    this.player = copy(player);
    this.party = copy(party);
    this.inventory = copy(inventory);
    this.enemies = copy(enemies);
    // Anyone who walks in at 0 HP starts the fight already down.
    [this.player, ...this.party].forEach(h => {
      if (h.hp <= 0 && !h.isDowned) CombatEngine.knockOut(h);
      h.guarding = false;
      h.spent = undefined;
    });
    this.order = CombatEngine.calculatePartyInitiative(this.player, this.party, this.enemies, opening);
  }

  /** Lets a weapon that hits everyone find them. */
  private setField() { CombatEngine.field = { heroes: [this.player, ...this.party], enemies: this.enemies }; }

  /** The party has the drop on the enemy during the first round. */
  get hasOpeningAdvantage(): boolean {
    return this.opening === 'advantage' && this.round === 1;
  }

  get active(): InitiativeEntry | undefined {
    return this.order[this.turn];
  }

  get outcome(): BattleOutcome {
    if (this.enemies.every(e => e.hp <= 0)) return 'victory';
    if (this.heroDied || [this.player, ...this.party].every(h => h.isDowned || h.hp <= 0)) return 'defeat';
    return null;
  }

  isOut(entry: InitiativeEntry): boolean {
    if (entry.isEnemy) return (this.enemies.find(e => e.id === entry.id)?.hp ?? 0) <= 0;
    if (entry.isCompanion) return !!this.party.find(c => c.id === entry.id)?.isDowned;
    return false; // a downed hero still gets a turn, for the death save
  }

  /** Moves to the next creature able to act. */
  next(): { entry: InitiativeEntry; newRound: boolean } {
    this.setField();
    let newRound = false;
    for (let i = 0; i <= this.order.length; i++) {
      this.turn += 1;
      if (this.turn >= this.order.length) {
        this.turn = 0;
        this.round += 1;
        newRound = true;
      }
      if (!this.isOut(this.order[this.turn])) break;
    }
    return { entry: this.order[this.turn], newRound };
  }

  /** Plays the active companion's or enemy's turn. */
  autoTurn(): CombatLogEntry[] {
    const entry = this.active;
    if (!entry || entry.isPlayer) return [];
    if (entry.isCompanion) {
      const companion = this.party.find(c => c.id === entry.id);
      if (!companion) return [];
      const focus = this.teamOrder === 'focus' ? this.enemies.find(e => e.id === this.focusId && e.hp > 0) : undefined;
      const kept = this.teamOrder === 'save' ? companion.mp : 0;
      if (this.teamOrder === 'save') companion.mp = 0;
      const { logEntries } = CompanionAIEngine.executeCompanionTurn(companion, focus || this.enemies, [this.player, ...this.party], undefined, this.teamOrder);
      if (this.teamOrder === 'save') companion.mp = Math.min(companion.maxMp, companion.mp + kept);
      return [...logEntries, ...this.aftermath()];
    }
    const enemy = this.enemies.find(e => e.id === entry.id);
    if (!enemy) return [];
    const result = CombatEngine.executeEnemyTurn(enemy, this.player, this.party, this.enemies);
    this.join([...(result.summoned ? [result.summoned] : []), ...(result.summonedAll || [])]);
    return [...result.logEntries, ...this.aftermath()];
  }

  private join(newcomers: Enemy[]) {
    newcomers.forEach(s => {
      this.enemies.push(s);
      this.order.push({ id: s.id, name: s.nameEn, nameTh: s.nameTh, isPlayer: false, isCompanion: false, isEnemy: true, dexMod: 0, roll: 0, total: 0, portrait: s.icon });
    });
  }

  /** Deaths, second lives, splits and boss phases. Call after anybody has acted. */
  aftermath(): CombatLogEntry[] {
    const { logs, summoned } = aftermath(this.enemies, [this.player, ...this.party]);
    this.join(summoned);
    return logs;
  }

  /** The move a companion could be asked for now, or why not. */
  signatureOf(id: string): { skill: Skill; blocked: 'used' | 'round' | 'down' | null } | null {
    const c = this.party.find(x => x.id === id), base = SIGNATURES[id as CompanionId];
    if (!c || !base || !(c.bond || 0)) return null;
    const boost = (c.bond || 0) >= 4 ? 1.5 : 1;
    const skill = { ...base, baseDamageMultiplier: base.baseDamageMultiplier && base.baseDamageMultiplier * boost, healAmount: base.healAmount && Math.round((base.healAmount + c.level) * boost) };
    const isLost = c.isDowned || (c.statusEffects || []).some(e => e.type === 'frozen' || e.type === 'stunned');
    return { skill, blocked: this.usedSignatures.includes(id) ? 'used' : isLost ? 'down' : this.lastSignatureRound === this.round ? 'round' : null };
  }

  /** A signature move does not cost anybody's turn: once a battle each, one a round. */
  signature(id: string, targetId: string): CombatActionResolution | null {
    const move = this.signatureOf(id), c = this.party.find(x => x.id === id);
    if (!move || move.blocked || !c) return null;
    const target = this.enemies.find(e => e.id === targetId && e.hp > 0) || this.enemies.find(e => e.hp > 0);
    if (!target) return null;
    this.usedSignatures.push(id);
    this.lastSignatureRound = this.round;
    // The engine only needs a caster and their friends, whoever they are
    const caster = c as unknown as PlayerStats, others = [this.player, ...this.party.filter(x => x.id !== id)] as unknown as Companion[];
    const res = move.skill.targetType === 'all_enemies' ? CombatEngine.executePlayerAoeSkill(caster, this.enemies, move.skill, others)
      : CombatEngine.executePlayerSkill(caster, target, move.skill, others);
    return { ...res, logEntries: [logEntry('synergy', `${move.skill.icon} ${c.name}: "${move.skill.nameFallbackEn}"`, `${move.skill.icon} ${c.name}: "${move.skill.nameFallbackTh}"`), ...res.logEntries, ...this.aftermath()] };
  }

  deathSave(): { logEntries: CombatLogEntry[]; revived: boolean } {
    const res = CombatEngine.executeDeathSavingThrow(this.player);
    if (res.died) this.heroDied = true;
    return res;
  }

  /** Rewards, and everyone left on the ground comes round with 1 HP. */
  collectRewards(): { xp: number; gold: number; loot: Item[]; levelUp: boolean; logEntries: CombatLogEntry[] } {
    const total = { xp: 0, gold: 0, loot: [] as Item[], levelUp: false, logEntries: [] as CombatLogEntry[] };
    [this.player, ...this.party].forEach(h => {
      if (h.isDowned) {
        CombatEngine.standUp(h, 1);
        total.logEntries.push(logEntry('heal', `💚 ${h.name} comes round with 1 HP`, `💚 ${h.name} ฟื้นคืนสติด้วย 1 HP`));
      }
      h.guarding = false;
      h.statusEffects = (h.statusEffects || []).filter(e => e.type.startsWith('injury_') || e.type === 'well_fed');
    });
    this.enemies.filter(e => !e.escaped).forEach(e => {
      const r = CombatEngine.handleCombatVictory(this.player, this.party, e, this.inventory);
      total.xp += r.xpGained;
      total.gold += r.goldGained;
      total.loot.push(...r.loot);
      total.levelUp = total.levelUp || r.levelUp;
    });
    return total;
  }

  /** Copies for React state, so later turns never edit what is on screen. */
  snapshot(): { player: PlayerStats; party: Companion[]; inventory: Item[]; enemies: Enemy[] } {
    return copy({ player: this.player, party: this.party, inventory: this.inventory, enemies: this.enemies });
  }
}
