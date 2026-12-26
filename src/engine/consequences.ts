/** What a story decision does to the world, and how to tell the player about it. */

import { Consequence, GameSaveData, Language } from '../types/game';
import { findItem } from '../data/items';
import { applyRealm } from './realmState';
import { describePower } from './powers';
import { addToBag, takeFromBag } from './rules';
import { PAIRS, TRAITS, nameOf } from '../data/companyPowers';
import { companyOf, finishPersonalQuest, recruit, syncTeam, walkAway, withCompany } from './company';
import { WorldStateEngine } from './worldStateEngine';

const FACTIONS: Record<string, [string, string]> = {
  village: ['Eldermoor', 'ชาวเอลเดอร์มัวร์'],
  guild: ['Adventurers Guild', 'กิลด์นักผจญภัย'],
  outlaws: ['Black Hollow Syndicate', 'สมาคมเงามืด'],
  cult: ['Aether Cult', 'ลัทธิผลึกทมิฬ']
};

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);

/** HP and MP changes never kill: a story beat can hurt, but only battles end a life. */
export function applyConsequence(
  state: GameSaveData, fx: Consequence, language: Language
): { state: GameSaveData; lines: string[] } {
  const th = language === 'th';
  const lines: string[] = [];
  let { player, party, inventory } = state;

  if (fx.fullRest) {
    const heal = <T extends typeof player | (typeof party)[number]>(h: T): T => ({ ...h, hp: h.maxHp, mp: h.maxMp, isDowned: false, deathSaves: undefined });
    player = heal(player); party = party.map(heal);
    lines.push(th ? '💚 HP และ MP ของทุกคนเต็ม' : '💚 Everyone is back to full HP and MP');
  }
  if (fx.hp) {
    const shift = <T extends typeof player | (typeof party)[number]>(h: T): T =>
      (h.isDowned ? h : { ...h, hp: clamp(h.hp + fx.hp!, 1, h.maxHp) });
    player = shift(player); party = party.map(shift);
    lines.push(`${fx.hp > 0 ? '💚' : '💔'} ${signed(fx.hp)} HP ${th ? 'ทั้งปาร์ตี้' : 'for the whole party'}`);
  }
  if (fx.mp) {
    player = { ...player, mp: clamp(player.mp + fx.mp, 0, player.maxMp) };
    lines.push(`🔷 ${signed(fx.mp)} MP`);
  }
  if (fx.gold) {
    player = { ...player, gold: Math.max(0, player.gold + fx.gold) };
    lines.push(`🪙 ${signed(fx.gold)} Gold`);
  }
  if (fx.xp) {
    player = { ...player, xp: player.xp + fx.xp };
    lines.push(`✨ +${fx.xp} XP`);
  }
  if (fx.skillPoints) {
    player = { ...player, skillPoints: (player.skillPoints ?? 0) + fx.skillPoints };
    lines.push(`⚡ +${fx.skillPoints} ${th ? 'แต้มทักษะ' : 'skill point'}`);
  }
  Object.entries(fx.items || {}).forEach(([id, count]) => {
    const item = findItem(id);
    if (!item) return;
    inventory = addToBag(inventory, item, count);
    lines.push(`${item.icon} ${th ? item.nameFallbackTh : item.nameFallbackEn}${count > 1 ? ` x${count}` : ''}`);
  });
  (fx.removeItems || []).forEach(id => {
    const item = inventory.find(i => i.id === id);
    if (!item) return;
    inventory = takeFromBag(inventory, id);
    lines.push(`➖ ${item.icon} ${th ? item.nameFallbackTh : item.nameFallbackEn}`);
  });

  const reputation = { ...state.reputation };
  const world = { ...WorldStateEngine.ensureWorldState(state) };
  if (fx.rep) {
    world.factionInfluence = { ...world.factionInfluence };
    Object.entries(fx.rep).forEach(([id, change]) => {
      reputation[id] = (reputation[id] || 0) + change;
      world.factionInfluence[id] = (world.factionInfluence[id] || 0) + change;
      lines.push(`${change > 0 ? '🏆' : '⚠️'} ${FACTIONS[id]?.[th ? 1 : 0] || id} ${signed(change)}`);
    });
  }
  if (fx.corruption) {
    world.corruptionLevel = clamp(world.corruptionLevel + fx.corruption, 0, 100);
    lines.push(`${fx.corruption > 0 ? '🟣' : '🌿'} ${th ? 'ความเสื่อมทรามของโลก' : 'World corruption'} ${signed(fx.corruption)}%`);
  }
  if (fx.relation) {
    party = party.map(c => {
      const change = (fx.relation![c.id] || 0) + (fx.relation!.all || 0);
      if (!change) return c;
      lines.push(`${change > 0 ? '💛' : '💢'} ${nameOf(c.id)[th ? 1 : 0]} ${signed(change)}`);
      const relationship = clamp(c.relationship + change, -100, 100);
      return { ...c, relationship, approvalRating: relationship };
    });
  }
  if (fx.boon) lines.push(`${fx.boon.icon} ${fx.boon.name[th ? 1 : 0]} (${fx.boon.days} ${th ? 'วัน' : 'days'}): ${describePower(fx.boon.power, language).join(', ')}`);
  if (fx.price) lines.push(`${fx.price.pct > 0 ? '📈' : '📉'} ${th ? 'ราคาในร้านค้า' : 'Shop prices'} ${signed(fx.price.pct)}% (${fx.price.days} ${th ? 'วัน' : 'days'})`);
  if (fx.time) lines.push(`⏳ ${th ? `ใช้เวลา ${fx.time >= 4 ? `${fx.time / 4} วัน` : ['', 'ครึ่งเช้า', 'ครึ่งวัน', 'เกือบทั้งวัน'][fx.time]}` : `Takes ${fx.time >= 4 ? `${fx.time / 4} day(s)` : ['', 'a few hours', 'half a day', 'most of a day'][fx.time]}`}`);
  if (fx.flags) lines.push(th ? '📌 เรื่องนี้จะถูกจดจำ' : '📌 This will be remembered');

  const next = { ...state, player, party, inventory, reputation, worldState: world, storyFlags: { ...state.storyFlags, ...(fx.flags || {}) } };
  let out = applyRealm(next, fx);
  if (fx.recruit) {
    const { id, relation } = fx.recruit, name = nameOf(id)[th ? 1 : 0], wasFull = out.party.length;
    out = recruit(out, id, relation);
    lines.push(out.party.length > wasFull ? (th ? `🎉 ${name} เข้าร่วมทีม` : `🎉 ${name} joins your party`) : (th ? `🏠 ทีมเต็มแล้ว ${name} จะรออยู่ที่โรงเตี๊ยม` : `🏠 Your party is full: ${name} waits at the inn`));
  }
  if (fx.leaves) {
    const name = nameOf(fx.leaves)[th ? 1 : 0];
    out = walkAway(out, fx.leaves);
    lines.push(th ? `🚶 ${name} จากไป (ยังตามหาได้อีกที่โต๊ะยาวในโรงเตี๊ยม)` : `🚶 ${name} goes their own way (you can look for them again from the long table at the inn)`);
  }
  if (fx.personalQuest) {
    const { who, ending } = fx.personalQuest, trait = TRAITS[`pq_${who}_${ending}`];
    out = finishPersonalQuest(out, who, ending);
    lines.push(`💛 ${nameOf(who)[th ? 1 : 0]} +15`, `${trait.icon} ${trait.name[th ? 1 : 0]}: ${describePower(trait.power, language).join(', ')}`);
  }
  if (fx.pact) {
    const pair = PAIRS.find(p => p.id === fx.pact), { pacts } = companyOf(out);
    if (pair && !pacts.includes(pair.id)) {
      out = syncTeam(withCompany(out, { pacts: [...pacts, pair.id] }));
      lines.push(`${pair.icon} ${pair.name[th ? 1 : 0]}: ${describePower(pair.power, language).join(', ')}`);
    }
  }
  return { state: out, lines };
}
