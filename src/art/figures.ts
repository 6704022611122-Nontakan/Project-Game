/** Heroes, companions and townsfolk: one jointed body, dressed from the character sheet. */

import { PixelCharacterConfig } from '../types/game';
import { Mat, mat, P, Pose, Sculpt } from './sculpt';
import { mix, shade } from './surface';
import { BARE_HANDS, drawShield, drawWeapon, HELD_LOOKS, PLAIN_SHIELD, ShieldLook, SHIELD_LOOKS, WEAPON_LOOKS, WeaponLook } from './weapons';
import { HEIRLOOM_LOOKS } from './heirloomLooks';
import { BOOT_LOOKS, CHARM_LOOKS, CharmLook, Hat, HatLook, HAT_LOOKS, RING_LOOKS } from './worn';

export const HERO_W = 60, HERO_H = 68;
export type ArmorStyle = 'plate' | 'mail' | 'leather' | 'robe' | 'fur' | 'tunic' | 'scale';
export interface ArmorLook { style: ArmorStyle; a: string; b: string; c: string }

export const ARMOR_LOOKS: Record<string, ArmorLook> = {
  none: { style: 'tunic', a: '#d8ccb0', b: '#6a5a48', c: '#8a7a5a' },
  rangers_coat: { style: 'leather', a: '#4a6a3a', b: '#33402a', c: '#d9c88a' }, shadow_suit: { style: 'leather', a: '#34304a', b: '#1c1a2a', c: '#a86aff' }, knights_harness: { style: 'plate', a: '#5f86c8', b: '#a83038', c: '#f0cc5a' },
  sun_vestments: { style: 'robe', a: '#ece6d4', b: '#c89a3a', c: '#f0c040' }, great_bearskin: { style: 'fur', a: '#6a4a30', b: '#3f2c1e', c: '#e8dcc0' },
  silk_robe: { style: 'robe', a: '#5a8ab0', b: '#2f2a5a', c: '#6af0e0' }, wraith_shroud: { style: 'robe', a: '#8ab8d8', b: '#3a5a80', c: '#ffffff' }, golem_plate: { style: 'plate', a: '#8a9488', b: '#4a4a3a', c: '#ffb04a' }, wolfhide: { style: 'fur', a: '#7a3a3a', b: '#4a2424', c: '#e0c0a0' },
  studded_leather: { style: 'leather', a: '#6a4a34', b: '#3a281e', c: '#c9d0da' }, steel_mail: { style: 'mail', a: '#8d98a8', b: '#3f5a8a', c: '#d9b45a' },
  dwarven_plate: { style: 'plate', a: '#a8805a', b: '#5a3a26', c: '#f0c45a' }, archmage_robes: { style: 'robe', a: '#5a2f8a', b: '#2a1a4a', c: '#f0c45a' },
  aegis_cuirass: { style: 'plate', a: '#e2c878', b: '#7a3a2a', c: '#8ae6ff' }, drake_scale: { style: 'scale', a: '#4f9ab8', b: '#2a4a66', c: '#d6f4ff' },
  padded_armor: { style: 'leather', a: '#b09a72', b: '#6a5238', c: '#8a6a44' }, leather_armor: { style: 'leather', a: '#8a5a34', b: '#4a2f1e', c: '#c9a15a' }
};
const OUTFITS: Record<PixelCharacterConfig['outfit'], ArmorLook> = {
  plate_armor: { style: 'plate', a: '#9aa8bc', b: '#34466e', c: '#e0b04a' }, tunic_green: { style: 'tunic', a: '#3f8a4a', b: '#6a4428', c: '#e8c45a' },
  mage_robe: { style: 'robe', a: '#3a56a8', b: '#24305e', c: '#f0c45a' }, leather_doublet: { style: 'leather', a: '#7a4e30', b: '#2e2430', c: '#c9d0da' },
  barbarian_fur: { style: 'fur', a: '#8a6240', b: '#5a3a26', c: '#d9c8a0' }
};
const baseId = (id?: string) => (id || '').split('+')[0];

export function paintHero(s: Sculpt, cfg: PixelCharacterConfig, pose: Pose) {
  const armorId = baseId(cfg.armorId);
  const cloth = ARMOR_LOOKS[armorId] || { ...OUTFITS[cfg.outfit], ...(cfg.dye ? { a: cfg.dye } : {}) };
  const hat: HatLook = HAT_LOOKS[baseId(cfg.helmetId)] || { hat: cfg.headwear };
  const held: WeaponLook = cfg.weaponId === 'none' ? BARE_HANDS : HEIRLOOM_LOOKS[baseId(cfg.weaponId)] || WEAPON_LOOKS[baseId(cfg.weaponId)] || HELD_LOOKS[cfg.heldItem];
  // Forging brightens the metal; an enchantment, or enough forging, makes it glow
  const plus = cfg.weaponPlus || 0, weapon: WeaponLook = { ...held, a: plus ? shade(held.a, plus * 0.045) : held.a, glow: cfg.weaponGlow || held.glow || (plus >= 3 ? '#fff0b0' : undefined) };
  const charm: CharmLook | undefined = CHARM_LOOKS[baseId(cfg.charmId)], worn = BOOT_LOOKS[baseId(cfg.bootsId)], rings = (cfg.ringIds || []).map(id => RING_LOOKS[id]).filter(Boolean);
  const shield: ShieldLook | null = SHIELD_LOOKS[baseId(cfg.shieldId)] || (cfg.heldItem === 'sword_shield' && !cfg.shieldId ? PLAIN_SHIELD : null);
  const twoHands = ['greatsword', 'hammer', 'greataxe', 'halberd', 'spear', 'scythe', 'bow', 'crossbow', 'trident'].includes(weapon.kind);

  const skin = mat(cfg.skinTone, 'skin'), hair = mat(cfg.hairColor, 'fur'), hairS = mat(cfg.hairColor);
  const main = mat(cloth.a, cloth.style === 'plate' || cloth.style === 'mail' ? 'metal' : cloth.style === 'scale' ? 'scale' : cloth.style === 'fur' ? 'fur' : 'cloth');
  const under = mat(cloth.b, 'cloth'), trim = mat(cloth.c, 'metal'), dark = mat(shade(cloth.b, -0.35));
  const short = cfg.presetId === 'dwarf' || cfg.presetId === 'goblin', broad = cfg.presetId === 'dwarf' || cloth.style === 'fur' || cloth.style === 'plate';
  const G = 65, cx = 25, act = pose.act, bob = pose.bob;
  const drop = short ? 6 : 0;                       // short folk have short legs
  const hipY = G - 17 + (short ? 4 : 0), topY = 32 + drop + bob, leanX = act * 4;
  const sh = broad ? 9 : cfg.soft ? 6.6 : 7.6;      // half shoulder width
  const headX = cx + 2 + leanX * 1.3, headY = 20 + drop + bob;
  const boot = worn ? mat(worn.c, worn.metal ? 'metal' : 'plain') : mat(cloth.style === 'plate' ? shade(cloth.a, -0.25) : shade(cloth.b, -0.15), cloth.style === 'plate' ? 'metal' : 'plain');

  // Cape for those in armour, coat tails for those in leather
  if (charm?.at === 'back') {
    const m = mat(charm.a, 'cloth'), sway = act * 4;
    if (charm.glow) s.halo(cx - 9 - sway, G - 16, 15, charm.glow, 0.22);
    s.drape([[cx - 7 + leanX, topY], [cx + 6 + leanX, topY], [cx + 6, G - 5], [cx - 2, G - 3], [cx - 14 - sway, G - 2 - bob], [cx - 22 - sway * 1.4, G - 7 - bob], [cx - 19 - sway * 0.6, topY + 18], [cx - 12 + leanX, topY + 6]], m, 4, 0.05);
    for (let i = 0; i < 11; i++) s.dot(cx - 20 - sway * 1.3 + i * 2, G - 7.4 + i * 0.5 - bob, charm.b, !!charm.glow);
    if (baseId(cfg.charmId) === 'starlight_cape') [[-15, 13], [-18, 20], [-14, 24], [-17, 28], [-9, 27], [-13, 17]].forEach(([x, y]) => s.dot(cx + x - sway * 0.8, topY + y, charm.b, true));
  } else if (cloth.style === 'plate') s.drape([[cx - 6 + leanX, topY + 1], [cx + 5 + leanX, topY + 1], [cx + 3, G - 6], [cx - 9 - act * 3, G - 3 - bob], [cx - 13 - act * 4, G - 8 - bob]], under, 3, -0.2);
  if (cfg.hairStyle === 'ponytail') s.tube([[headX - 7, headY - 1, 3.4], [headX - 11 - act * 2, headY + 6, 3.4], [headX - 11 - act * 3, headY + 14 + bob, 2.6], [headX - 9 - act * 3, headY + 20 + bob, 1]], hair, -0.1);

  // Far arm and what it holds
  const pull = twoHands && weapon.kind !== 'bow' ? 3 : 0;
  const far: P = act ? [cx + sh + 11 - pull, topY + 5] : [cx + sh + 7 - pull, topY + 11];
  const farShoulder: P = [cx + sh - 2 + leanX, topY + 3];
  const sleeve = cloth.style === 'fur' ? skin : cloth.style === 'plate' || cloth.style === 'mail' || cloth.style === 'scale' ? main : cloth.style === 'leather' ? under : main;
  const arm = (from: P, elbow: P, to: P, near: boolean) => {
    const r = broad ? 3 : 2.6;
    s.tube([[...from, r + (cloth.style === 'robe' ? 0.6 : 0)], [...elbow, r - 0.2], [...to, cloth.style === 'robe' ? 3.6 : r - 0.6]] as any, sleeve, near ? 0 : -0.35);
    if (cloth.style !== 'robe') s.tube([[(elbow[0] + to[0]) / 2, (elbow[1] + to[1]) / 2, r], [to[0], to[1], r - 0.2]], cloth.style === 'plate' ? main : dark, near ? 0.05 : -0.3);
    s.ball(to[0], to[1], 2.3, 2.3, cloth.style === 'plate' ? main : skin, 0, near ? 0.05 : -0.1);
  };

  const hem = worn ? 6 : 0;                         // robes ride up to show good boots
  // Legs: planted apart, or striding into the blow
  const stride = act * 5;
  const leg = (hx: number, fx: number, near: boolean) => {
    const kx = (hx + fx) / 2 + (near ? 0.5 : 1.6), ky = (hipY + G) / 2 - 1, th = broad ? 3.8 : 3.3;
    const cloths = cloth.style === 'fur' ? skin : cloth.style === 'plate' ? main : under;
    s.tube([[hx, hipY, th], [kx, ky, th - 0.4], [fx, G - 5, th - 0.7]], cloths, near ? 0 : -0.32);
    s.tube([[kx + (fx - kx) * 0.45, ky + (G - 5 - ky) * 0.45, th - 0.1], [fx, G - 4, th - 0.3]], boot, near ? 0 : -0.3);
    s.plate([[fx - 3, G - 5], [fx + 2.6, G - 5], [fx + 6, G - 2], [fx + 6, G], [fx - 3.4, G]], boot, 1.6, [0, 0], near ? 0 : -0.3);
    if (worn) {
      s.plate([[fx - 4, G - 8.5], [fx + 3.6, G - 8.5], [fx + 3.6, G - 6.2], [fx - 4, G - 6.2]], mat(worn.trim, 'metal'), 0.8, [0, 0], near ? 0 : -0.25);
      if (worn.wing) s.plate([[fx - 3, G - 6], [fx - 8, G - 10], [fx - 7, G - 6.4], [fx - 9, G - 5], [fx - 3, G - 3.6]], mat('#ffffff'), 0.8, [0, 0], near ? 0.1 : -0.2);
      if (worn.glow) { s.halo(fx + 1, G - 2, 7, worn.glow, 0.34); s.dots([[fx - 1, G - 1], [fx + 3, G - 1]], worn.glow, true); }
    }
  };
  leg(cx + 3, cx + 7 + stride, false);
  if (cloth.style !== 'robe' || act) leg(cx - 3, cx - 5 - stride * 0.6, true); else leg(cx - 3, cx - 4, true);

  const wa = act ? (weapon.kind === 'bow' ? -0.12 : 0.05) : weapon.kind === 'bow' ? -0.35 : weapon.kind === 'staff' || weapon.kind === 'crook' || weapon.kind === 'spear' || weapon.kind === 'halberd' || weapon.kind === 'scythe' || weapon.kind === 'trident' ? -1.48 : weapon.kind === 'crossbow' ? -0.3 : weapon.kind === 'tome' || weapon.kind === 'gauntlets' ? -0.5 : weapon.kind === 'whip' ? -0.7 : weapon.kind === 'torch' ? -1.35 : -1.12;
  const wk = (0.86) * (1 + Math.min(6, plus) * 0.025);
  drawWeapon(s, weapon, far[0], far[1], wa, wk);
  arm(farShoulder, [(farShoulder[0] + far[0]) / 2 + 0.5, (farShoulder[1] + far[1]) / 2 + (act ? 1 : 2.5)], far, false);
  const ringOn = (hand: P, look?: [string, string]) => {
    if (!look) return;
    const x = Math.round(hand[0]), y = Math.round(hand[1]);
    s.halo(x, y, 5, look[1], 0.5); s.box(x - 1, y + 1, 4, 1, look[0], true); s.box(x, y - 1, 2, 2, look[1], true); s.dot(x, y - 1, '#ffffff', true);
  };
  if (weapon.kind === 'gauntlets') drawWeapon(s, weapon, far[0], far[1], wa, wk);

  // Body
  const waist = sh - (cfg.soft ? 2.6 : 1.6);
  const L = (x: number, y: number): P => [cx + x + leanX * (1 - (y - topY) / (hipY - topY + 4)), y];
  if (cloth.style === 'robe') {
    s.drape([L(-sh + 1, topY), L(sh - 1, topY), L(waist, topY + 9), [cx + 9 + act * 4, G - 3 - hem], [cx + 3, G - 1 - hem], [cx - 9 - act * 2, G - 2 - hem], L(-waist, topY + 9)], main, 2.5);
    s.plate([L(-1.4, topY + 2), L(1.8, topY + 2), [cx + 4 + act * 2, G - 2 - hem], [cx - 1 + act, G - 2 - hem]], trim, 1, [0, 0], -0.1);
    s.plate([L(-waist - 0.6, topY + 10), L(waist + 0.6, topY + 10), L(waist + 0.8, topY + 12.6), L(-waist - 0.8, topY + 12.6)], under, 1);
    s.ball(L(1, topY + 11)[0], topY + 11.3, 1.7, 1.7, trim);
  } else {
    s.plate([L(-sh, topY + 1), L(-sh + 2, topY - 1), L(sh - 2, topY - 1), L(sh, topY + 1), L(waist, topY + 10), L(waist + 0.6, hipY + 2), L(-waist - 0.6, hipY + 2), L(-waist, topY + 10)], cloth.style === 'fur' ? skin : main, 4.4);
    if (cloth.style === 'plate') {
      s.crease(...L(1, topY + 1), ...L(1, topY + 9), 1); s.crease(...L(2, topY + 1), ...L(2, topY + 9), -1); s.crease(...L(-5, topY + 8), ...L(6, topY + 8), -2);
      s.ball(...L(1.2, topY + 4), 1.8, 1.8, trim);
      s.plate([L(-waist - 1, hipY - 2), L(waist + 1, hipY - 2), L(waist + 2.6, hipY + 5), L(1, hipY + 3), L(-waist - 2.6, hipY + 5)], main, 1.6);
    } else if (cloth.style === 'mail' || cloth.style === 'scale') {
      for (let y = topY + 1; y < hipY + 1; y += 2) for (let x = -sh + 2; x < sh - 1; x += 2) s.crease(...L(x + (y % 4 ? 0 : 1), y), ...L(x + (y % 4 ? 0 : 1), y), -1);
      s.plate([L(-3.4, topY), L(4, topY), L(3.6, hipY + 5), L(-3, hipY + 5)], under, 1.4); s.ball(...L(0.4, topY + 5), 1.8, 1.8, trim);
    } else if (cloth.style === 'leather') {
      s.plate([L(-sh, topY), L(-sh + 3, topY - 1), L(waist + 1, hipY - 2), L(waist - 1.6, hipY - 1)], dark, 1);
      s.crease(...L(3, topY + 3), ...L(3, hipY - 1), -2); s.plate([L(-waist - 1, hipY - 1), L(waist + 1, hipY - 1), L(waist + 1.8, hipY + 4), L(-waist - 1.8, hipY + 4)], main, 1.4, [0, 0], -0.15);
      [[-3, 2], [0, 5], [3, 8]].forEach(([x, y]) => s.dot(...L(x, topY + y), cloth.c));
    } else if (cloth.style === 'tunic') {
      s.drape([L(-waist - 0.6, hipY - 1), L(waist + 0.6, hipY - 1), L(waist + 3, hipY + 6), L(-waist - 3, hipY + 6)], main, 2); s.plate([L(-3, topY - 1), L(4, topY - 1), L(0.6, topY + 5)], mat('#e8dcc0'), 1);
    } else {
      s.crease(...L(1, topY + 3), ...L(1, topY + 11)); s.crease(...L(-4, topY + 5), ...L(5, topY + 5)); s.plate([L(-sh, topY - 1), L(-sh + 3, topY - 2), L(waist + 1, hipY - 2), L(waist - 2, hipY - 1)], under, 1);
      s.plate([L(-waist - 1.6, hipY - 1), L(waist + 1.6, hipY - 1), L(waist + 2.6, hipY + 6), L(2, hipY + 8), L(-waist - 2.6, hipY + 6)], main, 1.8);
    }
    s.plate([L(-waist - 0.8, hipY - 3), L(waist + 0.8, hipY - 3), L(waist + 0.8, hipY - 0.8), L(-waist - 0.8, hipY - 0.8)], dark, 0.8); s.ball(...L(1, hipY - 1.9), 1.5, 1.5, trim);
  }
  // Around the neck, or on the belt
  if (charm && charm.at !== 'back') {
    const m = mat(charm.a, 'metal'), g = mat(charm.b, charm.shape === 'sack' ? 'cloth' : 'metal');
    if (charm.at === 'neck') {
      const [x, y] = L(1, topY + 7);
      s.line(...L(-4, topY), x, y - 1, charm.a, true); s.line(...L(5, topY), x, y - 1, charm.a, true);
      if (charm.glow) s.halo(x, y + 1, 7, charm.glow, 0.45);
      if (charm.shape === 'fang') s.plate([[x - 1.6, y - 1], [x + 1.8, y - 1], [x + 0.4, y + 4.6]], g, 0.8); else if (charm.shape === 'gem') s.plate([[x, y - 2], [x + 2.4, y + 1], [x, y + 5], [x - 2.4, y + 1]], g, 1); else { s.ball(x, y + 1, 2.8, 2.8, m); s.ball(x, y + 1, 1.8, 1.8, g); }
      s.dot(x - 0.6, y, '#ffffff', true);
    } else {
      const x = cx + 4 + leanX * 0.3, y = hipY + 2;
      if (charm.glow) s.halo(x, y + 2, 8, charm.glow, 0.45);
      if (charm.shape === 'lantern') { s.plate([[x - 2, y - 2], [x + 2, y - 2], [x + 2.8, y], [x - 2.8, y]], m, 0.8); s.box(x - 2, y, 4, 4, charm.b, true); s.box(x - 1, y + 1, 2, 2, '#ffffff', true); s.plate([[x - 2.8, y + 4], [x + 2.8, y + 4], [x + 2, y + 6], [x - 2, y + 6]], m, 0.8); }
      else if (charm.shape === 'glass') { s.box(x - 3, y - 2, 6, 1, charm.a); s.plate([[x - 2.4, y - 1], [x + 2.4, y - 1], [x, y + 2]], g, 0.8); s.plate([[x, y + 2], [x + 2.4, y + 5], [x - 2.4, y + 5]], g, 0.8); s.box(x - 3, y + 5, 6, 1, charm.a); }
      else if (charm.shape === 'lock') { s.tube([[x - 1.8, y, 0.8], [x, y - 3, 0.8], [x + 1.8, y, 0.8]], m); s.plate([[x - 3, y], [x + 3, y], [x + 3, y + 5], [x - 3, y + 5]], m, 1); s.box(x - 0.5, y + 1, 1, 3, charm.b, true); }
      else if (charm.shape === 'sack') { s.line(...L(4, topY), x + 1, y - 2, charm.a); s.plate([[x - 3.4, y - 2], [x + 3, y - 2], [x + 4, y + 5], [x - 4.4, y + 5]], mat(charm.a, 'cloth'), 2); s.box(x - 1, y + 1, 2, 2, charm.b, true); }
      else { s.ball(x, y + 1, 2.6, 2.6, m); s.dot(x, y, charm.b, true); }
    }
  }
  // A cloak is tied across the collar
  if (charm?.at === 'back') { const m = mat(charm.a, 'cloth'); s.plate([L(-9, topY + 3), L(-7, topY - 2), L(7, topY - 2), L(9, topY + 3), L(5, topY + 4.6), L(1, topY + 3), L(-4, topY + 4.6)], m, 1.4); s.ball(...L(2, topY + 2.4), 1.7, 1.7, mat(charm.b, 'metal')); }
  // Shoulders
  const pad = (x: number, y: number, far2: boolean) => {
    if (cloth.style === 'plate' || cloth.style === 'scale') { s.ball(...L(x, y), 4.6, 3.8, main, 0, far2 ? -0.3 : 0.05); s.crease(...L(x - 3, y + 1.6), ...L(x + 3, y + 1.6), -1); }
    else if (cloth.style === 'fur') s.ball(...L(x, y), 4.6, 3.6, main, 0, far2 ? -0.3 : 0);
    else if (cloth.style === 'robe') s.plate([L(x - 4, y - 2), L(x + 4, y - 2), L(x + 4.6, y + 2), L(x - 4.6, y + 2)], under, 1.4);
  };
  pad(sh - 1, topY + 2, true);

  // Neck and head
  s.tube([[cx + 1 + leanX, topY + 1, 2.8], [headX - 0.5, headY + 6, 2.6]], skin, -0.45);
  if (cloth.style === 'robe' || cloth.style === 'leather') s.plate([L(-5, topY - 1.5), L(6, topY - 1.5), L(4, topY + 2), L(-3, topY + 2)], cloth.style === 'robe' ? trim : under, 1);
  paintHead(s, cfg, hat, headX, headY, skin, hair, hairS, act, main, under);

  // Near arm on top of everything
  const nearShoulder: P = [cx - sh + 1 + leanX, topY + 3];
  const reach = weapon.kind === 'bow' && act;
  const near: P = shield ? [cx - sh - 1, topY + 12] : twoHands ? (reach ? [cx + 5, topY + 5] : [far[0] - Math.cos(wa) * 6 - 2, far[1] - Math.sin(wa) * 6 - 1]) : act ? [cx - sh - 5, topY + 10] : [cx - sh - 2.4, topY + 13];
  arm(nearShoulder, [(nearShoulder[0] + near[0]) / 2 - 2.4, (nearShoulder[1] + near[1]) / 2 + 2], near, true);
  pad(-sh + 0.6, topY + 2, false);
  if (rings[0]) ringOn(shield || twoHands ? far : near, rings[0]);
  if (rings[1]) ringOn(far, rings[1]);
  if (weapon.kind === 'gauntlets' && !shield) drawWeapon(s, weapon, near[0], near[1], act ? 0.5 : 0.9, wk);
  else if (shield) drawShield(s, shield, near[0] - 0.5 + act * 2, near[1] + 1 - act * 3, 0.82);
  else if (weapon.kind === 'daggers') drawWeapon(s, weapon, near[0], near[1], act ? 2.4 : 1.1, wk);
}

function paintHead(s: Sculpt, cfg: PixelCharacterConfig, look: HatLook, x: number, y: number, skin: Mat, hair: Mat, hairS: Mat, act: number, main: Mat, under: Mat) {
  const hat = look.hat;
  const f = cfg.feature, goblin = cfg.presetId === 'goblin', helm = hat === 'knight_helm' || hat === 'corin', hood = hat === 'ranger_hood';
  const eye = cfg.eyes ? shade(cfg.eyes, -0.1) : '#2a4a6a';
  if (cfg.hairStyle === 'wild' && !helm && !hood) for (let i = 0; i < 9; i++) { const a = 2.3 + i * 0.36, r = 11.5 + (i % 3) * 1.6; s.plate([[x + Math.cos(a - 0.42) * 7, y - 1 + Math.sin(a - 0.42) * 7], [x + Math.cos(a) * r - act * 2, y - 1 + Math.sin(a) * r], [x + Math.cos(a + 0.42) * 7, y - 1 + Math.sin(a + 0.42) * 7]], hairS, 1.4); }
  else if (cfg.soft && cfg.hairStyle !== 'bald' && cfg.hairStyle !== 'ponytail') s.ball(x - 2, y + 2, 9, 10.5, hair, 0, -0.35);
  // Ears behind, then the skull
  if (f === 'elf' || goblin) s.plate([[x - 5, y - 1], [x - (goblin ? 15 : 12), y - (goblin ? 5 : 6)], [x - 5, y + 4]], skin, 1.2);
  s.ball(x, y, 8.2, 8.6, skin);
  s.plate([[x - 5, y + 3], [x + 7, y + 3], [x + 5.6, y + 7.6], [x + 2, y + 9.2], [x - 2.6, y + 7.4]], skin, 3, [0, 0.1]);
  if (f === 'elf' || goblin) s.plate([[x + 7, y - 1], [x + (goblin ? 13 : 10.6), y - (goblin ? 4 : 5)], [x + 6.6, y + 3]], skin, 1, [0, 0], -0.25);
  else if (!hood && !helm) s.ball(x - 5.4, y + 1.4, 1.6, 2.2, skin, 0, -0.1);
  // Face, turned to the right
  const lid = shade(cfg.skinTone, -0.42), white = '#fbf6ea';
  s.box(x + 0, y + 0, 2, 3, white); s.box(x + 5, y + 0, 2, 3, white); s.box(x + 1, y + 0, 1, 3, eye); s.box(x + 6, y + 0, 1, 3, eye); s.dot(x + 1, y + 1, '#120c18'); s.dot(x + 6, y + 1, '#120c18');
  s.line(x - 0.6, y - 1, x + 2, y - 1, cfg.soft ? '#2a1a22' : lid); s.line(x + 5, y - 1, x + 7, y - 1, cfg.soft ? '#2a1a22' : lid);
  s.line(x - 0.6, y - 3 + act, x + 2, y - 2.6 + act, hairS.ramp[1]); s.line(x + 5, y - 2.6 + act, x + 7, y - 3 + act, hairS.ramp[1]);
  s.dots([[x + 3.6, y + 3], [x + 4, y + 4]], lid); s.crease(x - 2, y + 4, x - 1, y + 4, -1);
  if (cfg.soft) { s.dots([[x + 3, y + 6], [x + 4, y + 6]], mix('#b8404a', cfg.skinTone, 0.35)); s.dots([[x - 1, y + 4], [x + 6, y + 4]], mix('#e0707a', cfg.skinTone, 0.6)); }
  else if (act) s.box(x + 2, y + 6, 3, 1, '#4a1a1e'); else s.line(x + 2, y + 6, x + 4, y + 6, lid);
  if (f === 'tusks' || goblin) { s.dots([[x + 1, y + 5], [x + 5, y + 5]], '#fbf4dc'); s.dots([[x + 1, y + 4]], '#fbf4dc'); }
  if (f === 'scales') { [[-4, 4], [-2, 6], [-5, 1], [7, 5]].forEach(([a, b]) => s.crease(x + a, y + b, x + a + 1, y + b, 2)); }

  // Beards
  if (cfg.hairStyle === 'beard_long') { s.plate([[x - 5, y + 3], [x - 1, y + 5], [x + 3, y + 4.4], [x + 7.4, y + 3], [x + 7, y + 10], [x + 3, y + 20 - act * 2], [x - 1.6, y + 14], [x - 4.6, y + 9]], hair, 2.6); s.line(x + 2, y + 6, x + 5, y + 6, '#6a3a3a'); }
  else if (cfg.hairStyle === 'beard_braided') {
    s.plate([[x - 6, y + 2], [x - 1, y + 5], [x + 3, y + 4.4], [x + 8, y + 2], [x + 7.4, y + 9], [x + 3, y + 12], [x - 3.4, y + 10]], hair, 2.6); s.line(x + 2, y + 6, x + 5, y + 6, '#6a2a2a');
    [[-1, 0], [5, 0.4]].forEach(([a]) => { s.tube([[x + a, y + 10, 2.2], [x + a, y + 14, 1.8], [x + a + 0.6, y + 18, 1.3]], hair); s.box(x + a - 1, y + 15, 3, 1, '#f0c45a'); });
  }
  // Hair on top
  if (!helm && !hood && cfg.hairStyle !== 'bald') {
    s.plate([[x - 8.6, y + 1], [x - 8.8, y - 5], [x - 5, y - 9.6], [x + 1, y - 10.6], [x + 6, y - 9], [x + 8.6, y - 4.4], [x + 8, y - 1.6], [x + 5, y - 5], [x + 1.6, y - 3.6], [x - 1.6, y - 4.6], [x - 4, y - 1.4], [x - 5, y + 2.6]], hair, 3);
    s.crease(x - 5, y - 7, x, y - 8.6, 1); s.crease(x + 1, y - 8, x + 5, y - 6.4, 1);
    if (cfg.hairStyle === 'ponytail') { s.ball(x - 7.4, y - 1.4, 2, 2, mat('#c94a4a')); s.plate([[x - 6, y - 1], [x - 3.4, y - 1], [x - 4.6, y + 7]], hair, 1); }
    if (cfg.hairStyle === 'wild') s.plate([[x + 3, y - 9], [x + 11, y - 12], [x + 8, y - 5]], hairS, 1.4);
  } else if (cfg.hairStyle === 'bald' && !helm && !hood) s.crease(x - 3, y - 6, x + 1, y - 7, 1);
  if (f === 'horns') [-1, 1].forEach(d => s.tube([[x + d * 5 + 0.6, y - 7, 2.2], [x + d * 9, y - 11, 1.8], [x + d * 9.6, y - 16, 0.8]], mat('#5a4656')));

  // Hats
  const steel = mat('#a4b0c2', 'metal'), gold = mat('#f0b83a', 'metal');
  if (helm) {
    const m = hat === 'corin' ? mat('#5a6a86', 'metal') : steel, plume = mat(hat === 'corin' ? '#4ae0b8' : '#c9303a', 'fur');
    s.tube([[x - 1, y - 10, 2.4], [x - 7, y - 14, 3], [x - 12 - act * 2, y - 10, 2.6], [x - 14 - act * 2, y - 3, 1]], plume);
    s.plate([[x - 8.8, y + 5], [x - 9, y - 3], [x - 6, y - 9], [x, y - 11.4], [x + 6, y - 9.6], [x + 9, y - 3], [x + 8.6, y + 5], [x + 5, y + 9.6], [x - 3, y + 9]], m, 4.4);
    s.box(x - 1, y - 1, 9, 2, '#0c0a14'); s.box(x + 3, y - 1, 2, 9, '#0c0a14'); s.dots([[x + 1, y - 1], [x + 6, y - 1]], hat === 'corin' ? '#6affd0' : mix(eye, '#ffffff', 0.4), true);
    s.crease(x + 3.4, y - 10, x + 3.4, y - 3, 2); s.dots([[x - 6, y + 3], [x - 6, y - 2]], '#f0c45a');
  } else if (hat === 'cap' || hat === 'horned' || hat === 'winged') {
    s.plate([[x - 9, y - 1], [x - 8.4, y - 7], [x - 3, y - 11.4], [x + 3, y - 11.4], [x + 8, y - 7], [x + 8.6, y - 2]], steel, 3.4); s.plate([[x - 9.6, y - 2.6], [x + 9.4, y - 3], [x + 9.4, y - 0.8], [x - 9.6, y]], hat === 'horned' ? mat('#8a5a34') : steel, 0.9);
    if (hat === 'winged') { s.ball(x + 1, y - 8, 1.6, 1.6, mat('#7ad8ff')); [-1, 1].forEach(d => [0, 1, 2].forEach(i => s.plate([[x + d * 7, y - 3 - i], [x + d * (12 + i * 1.5), y - 7 - i * 4], [x + d * (10 + i * 0.6), y - 11 - i * 3.4], [x + d * 7, y - 7 - i]], mat('#f4f6ff'), 0.9, [0, 0], d < 0 ? 0.06 : -0.06))); s.crease(x + 1, y - 11, x + 1, y - 4, 1); }
    if (hat === 'horned') [-1, 1].forEach(d => s.tube([[x + d * 7.4, y - 6, 2.6], [x + d * 12.5, y - 9, 2.2], [x + d * 13, y - 15, 1]], mat('#e6d6b0')));
  } else if (hood) {
    const m = mat(look.color || shade(main.ramp[3], -0.08), 'cloth'); if (look.eyes) s.dots([[x + 1, y + 1], [x + 6, y + 1]], look.eyes, true);
    s.plate([[x - 9.4, y + 9], [x - 10.4, y - 3], [x - 7, y - 10], [x + 1, y - 12.6], [x + 7, y - 9.4], [x + 9, y - 4], [x + 5.4, y - 5.6], [x - 1, y - 4.6], [x - 3.6, y], [x - 3, y + 8]], m, 2.4); s.crease(x - 3, y - 5, x + 6, y - 7, -2);
    s.plate([[x - 8, y + 7], [x - 3, y + 7], [x + 4, y + 10], [x + 7, y + 9], [x + 4, y + 13], [x - 6, y + 12]], m, 1.6);
  } else if (hat === 'mage_hat' || hat === 'witch_hat') {
    const m = mat(hat === 'witch_hat' ? '#5a2c86' : shade(main.ramp[3], -0.05), 'cloth'), sway = act * 2;
    s.plate([[x - 7, y - 5], [x - 5, y - 11], [x - 5 - sway, y - 17], [x - 10 - sway, y - 20], [x - 2 - sway, y - 21], [x + 3, y - 14], [x + 7.4, y - 5.6]], m, 3); s.crease(x - 3, y - 15, x + 1, y - 15.4, -1); s.crease(x - 4, y - 11, x + 3, y - 11.6, -1);
    s.ball(x + 0.4, y - 4.6, 13.4, 2.7, m, -0.05, 0.12); s.plate([[x - 7, y - 8], [x + 7, y - 8.6], [x + 7.4, y - 6.2], [x - 7.2, y - 5.6]], gold, 0.9); s.ball(x + 3, y - 7.2, 1.5, 1.5, mat(hat === 'witch_hat' ? '#6af08a' : '#7ae0ff'));
  } else if (hat === 'crown') {
    s.plate([[x - 8.4, y - 3.6], [x - 8, y - 9], [x - 5, y - 6.6], [x - 1.4, y - 11], [x + 1.8, y - 7], [x + 5.6, y - 10.4], [x + 8.6, y - 4]], gold, 1.2); s.ball(x + 1.6, y - 5.4, 1.4, 1.4, mat('#e0405a'));
  } else if (hat === 'circlet') {
    s.plate([[x - 8.6, y - 4.6], [x + 8.8, y - 5], [x + 8.8, y - 3.2], [x - 8.6, y - 2.8]], gold, 0.7); s.halo(x + 3, y - 5, 6, look.color || '#6ad0f0', 0.4); s.plate([[x + 3, y - 8], [x + 5, y - 5], [x + 3, y - 2.4], [x + 1, y - 5]], mat(look.color || '#6ad0f0'), 0.8); s.dot(x + 2.6, y - 6, '#ffffff', true);
  } else if (hat === 'jelly') {
    const m = mat(look.color || '#f07ab0'); s.halo(x, y - 7, 12, look.color || '#f07ab0', 0.3);
    s.plate([[x - 9, y - 2], [x - 9, y - 9], [x - 5.4, y - 7], [x - 1, y - 14 - act], [x + 2, y - 8], [x + 6, y - 12], [x + 9, y - 3], [x + 6, y - 1.6], [x + 4, y - 3], [x - 3, y - 2.4], [x - 5.6, y + 1.6]], m, 2.4, [0, 0], 0.12); s.dots([[x - 6, y - 6], [x, y - 10], [x + 6, y - 9]], '#ffffff', true);
  } else if (hat === 'feather') {
    const m = mat(look.color || '#8a3a4a', 'cloth');
    s.plate([[x - 9, y - 3.4], [x - 9.6, y - 8], [x - 4, y - 12], [x + 4, y - 11], [x + 9, y - 6], [x + 13, y - 3.4]], m, 2.6); s.plate([[x - 9.6, y - 4.6], [x + 13, y - 4], [x + 9, y - 2], [x - 9, y - 2]], mat(shade(look.color || '#8a3a4a', -0.3), 'cloth'), 0.8);
    s.tube([[x - 5, y - 8, 1.6], [x - 11, y - 14, 2], [x - 16 - act * 2, y - 15, 1]], mat('#f0d060', 'fur')); s.line(x - 5, y - 8, x - 14, y - 15, '#fff4c0'); s.ball(x - 5, y - 7.6, 1.6, 1.6, gold);
  }
}
