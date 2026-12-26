import React, { useState } from 'react';
import { Language, PlayerStats } from '../types/game';
import { CLASS_SKILL_TREES, SkillTreeNode, knownSkillIds } from '../data/skillTrees';
import { BRANCH_NAMES, PASSIVE_POWERS, SPECIALISATIONS } from '../data/skillTreesExtra';
import { STATUS_NAMES } from '../engine/combatEngine';
import { describePower } from '../engine/powers';
import { skillCost } from '../engine/rules';
import { soundManager } from '../audio/audioManager';

interface SkillTreeModalProps {
  player: PlayerStats;
  language: Language;
  onUnlockSkill: (node: SkillTreeNode) => void;
  onUpgradeSkill: (node: SkillTreeNode) => void;
  onSpecialise: (id: string) => void;
  onClose: () => void;
}

const TARGET: Record<string, [string, string]> = {
  single_enemy: ['One enemy', 'ศัตรูหนึ่งตัว'], all_enemies: ['Every enemy', 'ศัตรูทุกตัว'], self: ['Whoever is hurt worst', 'คนที่เจ็บหนักที่สุด'], single_ally: ['Whoever is hurt worst', 'คนที่เจ็บหนักที่สุด'], all_allies: ['The whole party', 'ทั้งปาร์ตี้']
};

export const SkillTreeModal: React.FC<SkillTreeModalProps> = ({ player, language, onUnlockSkill, onUpgradeSkill, onSpecialise, onClose }) => {
  const th = language === 'th', k = th ? 1 : 0;
  const tree = CLASS_SKILL_TREES[player.classId] || [];
  const known = knownSkillIds(player), points = player.skillPoints ?? 0;
  const branches = [...new Set(tree.map(n => n.branch))];
  const [chosenId, setChosenId] = useState(tree[0]?.id || '');
  const [confirmPath, setConfirmPath] = useState('');
  const node = tree.find(n => n.id === chosenId) || tree[0];
  const name = (n: { nameFallbackEn: string; nameFallbackTh: string }) => (th ? n.nameFallbackTh : n.nameFallbackEn).replace(/\s*\([^)]*\)/, '');
  const rank = (id: string) => (known.includes(id) ? player.skillRanks?.[id] || 1 : 0);
  const blocker = (n: SkillTreeNode): string | null => {
    if (rank(n.id) >= n.maxRank) return th ? 'ขั้นสูงสุดแล้ว' : 'Highest rank';
    if (rank(n.id) === 0 && player.level < n.requiredLevel) return th ? `ต้องเลเวล ${n.requiredLevel}` : `Needs level ${n.requiredLevel}`;
    if (rank(n.id) === 0 && n.prerequisiteSkillId && !known.includes(n.prerequisiteSkillId)) {
      const pre = tree.find(x => x.id === n.prerequisiteSkillId);
      return th ? `ต้องเรียน${pre ? name(pre) : ''}ก่อน` : `Learn ${pre ? name(pre) : ''} first`;
    }
    const cost = rank(n.id) ? 1 : n.skillPointCost;
    return points < cost ? (th ? `ต้องใช้ ${cost} แต้ม` : `Needs ${cost} point(s)`) : null;
  };
  const paths = SPECIALISATIONS.filter(s => s.classId === player.classId);
  const mine = paths.find(s => s.id === player.specialisationId);
  const status = (type?: string) => (type ? STATUS_NAMES[type as keyof typeof STATUS_NAMES]?.[th ? 'th' : 'en'] || type : '');

  const facts = (n: SkillTreeNode): string[] => {
    const r = Math.max(1, rank(n.id));
    if (n.passive) return describePower(PASSIVE_POWERS[n.id], language).map(l => `${l}${n.maxRank > 1 ? (th ? ' ต่อขั้น' : ' per rank') : ''}`);
    const out = [`${TARGET[n.targetType][k]} • ${skillCost(player, n)} MP`];
    if (n.baseDamageMultiplier) out.push(`${th ? 'ดาเมจ' : 'Damage'} x${(n.baseDamageMultiplier + (r - 1) * (n.damageMultiplierPerRank || 0)).toFixed(2).replace(/0$/, '')}${n.hits ? (th ? ` จำนวน ${n.hits} ครั้ง` : `, ${n.hits} times`) : ''}`);
    if (n.healAmount) out.push(`${th ? 'รักษา' : 'Heals'} ${n.healAmount + (r - 1) * (n.healPerRank || 0)} HP`);
    if (n.inflictsStatus) out.push(`${th ? 'ทำให้ติด' : 'Causes: '}${status(n.inflictsStatus)}`);
    if (n.comboOn) out.push(`+${n.comboOn.pct}% ${th ? 'ใส่ศัตรูที่ติด' : 'against: '}${n.comboOn.status.map(status).join(', ')}`);
    if (n.finisher) out.push(th ? `+${n.finisher}% เมื่อ HP ต่ำกว่า 1 ใน 3` : `+${n.finisher}% below a third HP`);
    if (n.drain) out.push(th ? `ดูดกลับ ${n.drain}% เป็น HP` : `Returns ${n.drain}% as HP`);
    if (n.cleanse) out.push(th ? 'ล้างสถานะผิดปกติ' : 'Clears bad conditions');
    return out;
  };

  return (
    <div className="fixed inset-0 z-50 flex overflow-y-auto p-2 sm:p-6 bg-black/85 animate-fade-in">
      <div role="dialog" aria-modal="true" aria-label={th ? 'สกิล' : 'Skills'} className="m-auto w-full max-w-5xl pixel-box-wood border-4 border-[#120803] p-4 sm:p-5 flex flex-col gap-4 shadow-2xl">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-amber-100">{th ? 'สกิล' : 'Skills'} <span className="text-base font-normal text-amber-200">{th ? `แต้มเหลือ ${points}` : `${points} point(s) left`}</span></h2>
          <button type="button" onClick={() => { soundManager.playClick(); onClose(); }} className="pixel-btn-wood px-4 py-2 text-sm text-amber-100 cursor-pointer">{th ? 'ปิด' : 'Close'}</button>
        </div>

        <section className="border-2 border-[#5c371d] bg-[#1a0e07] p-3 sm:p-4">
          <h3 className="text-sm font-bold text-amber-300 mb-2">{mine ? (th ? 'เส้นทางของคุณ' : 'Your path') : player.level >= 3 ? (th ? 'เลือกเส้นทาง (เลือกได้ครั้งเดียว)' : 'Choose your path (only once)') : (th ? 'เส้นทาง ปลดล็อกที่เลเวล 3' : 'Paths open at level 3')}</h3>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {(mine ? [mine] : paths).map(s => (
              <div key={s.id} className={`p-3 border-2 flex flex-col gap-1.5 ${mine ? 'border-amber-300 bg-[#4a2509]' : 'border-[#452814] bg-[#120904]'}`}>
                <p className="text-base font-bold text-amber-50">{s.icon} {s.name[k]}</p>
                <p className="text-sm text-stone-300">{s.text[k]}</p>
                <ul className="text-sm text-emerald-200">{describePower(s.power, language).map(l => <li key={l}>• {l}</li>)}</ul>
                <p className="text-sm text-stone-100">{s.skill.icon} <b>{name(s.skill)}</b> {th ? s.skill.descFallbackTh : s.skill.descFallbackEn}</p>
                {!mine && player.level >= 3 && (
                  <button type="button" onClick={() => { if (confirmPath === s.id) onSpecialise(s.id); else { soundManager.playClick(); setConfirmPath(s.id); } }}
                    className="pixel-btn-gold mt-1 py-2.5 text-sm font-bold text-stone-950 cursor-pointer">{confirmPath === s.id ? (th ? 'กดอีกครั้งเพื่อยืนยัน' : 'Press again to confirm') : (th ? 'เลือกเส้นทางนี้' : 'Walk this path')}</button>
                )}
              </div>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_290px] gap-4 items-start">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {branches.map(b => (
              <section key={b} className="flex flex-col gap-2">
                <h3 className="text-sm font-bold text-amber-300">{th ? BRANCH_NAMES[b] || b : b}</h3>
                {tree.filter(n => n.branch === b).sort((x, y) => x.tier - y.tier).map(n => {
                  const r = rank(n.id), stop = blocker(n);
                  return (
                    <button key={n.id} type="button" aria-pressed={node?.id === n.id} onClick={() => { soundManager.playClick(); setChosenId(n.id); }}
                      className={`p-2.5 border-2 text-left flex items-center gap-2.5 cursor-pointer ${node?.id === n.id ? 'ring-2 ring-amber-300' : ''} ${r ? 'border-emerald-600 bg-[#0f2417]' : stop ? 'border-[#452814] bg-[#120904]' : 'border-amber-400 bg-[#3a1f0e]'}`}>
                      <span className={`text-2xl shrink-0 ${!r && stop ? 'grayscale opacity-60' : ''}`}>{n.icon}</span>
                      <span className="min-w-0">
                        <span className="block text-sm font-bold text-amber-50 leading-snug">{name(n)}</span>
                        <span className="block text-xs text-stone-300">{n.passive ? (th ? 'ติดตัว' : 'Passive') : `${skillCost(player, n)} MP`} • {r ? `${th ? 'ขั้น' : 'Rank'} ${r}/${n.maxRank}` : stop || (th ? 'เรียนได้' : 'Ready to learn')}</span>
                      </span>
                    </button>
                  );
                })}
              </section>
            ))}
          </div>

          {node && (
            <aside className="border-2 border-[#5c371d] bg-[#1a0e07] p-4 flex flex-col gap-3 md:sticky md:top-2">
              <h3 className="text-base font-bold text-amber-50">{node.icon} {name(node)}</h3>
              <p className="text-sm text-stone-200 leading-relaxed">{th ? node.descFallbackTh : node.descFallbackEn}</p>
              <ul className="text-sm text-emerald-200">{facts(node).map(f => <li key={f}>• {f}</li>)}</ul>
              <button type="button" disabled={!!blocker(node)} onClick={() => { soundManager.playLevelUp(); (rank(node.id) ? onUpgradeSkill : onUnlockSkill)(node); }}
                className={`py-3 text-sm font-bold ${blocker(node) ? 'bg-stone-900 border-2 border-stone-700 text-stone-300 cursor-not-allowed' : 'pixel-btn-gold text-stone-950 cursor-pointer'}`}>
                {blocker(node) || (rank(node.id) ? (th ? 'เพิ่มขั้น (1 แต้ม)' : 'Raise rank (1 point)') : (th ? `เรียน (${node.skillPointCost} แต้ม)` : `Learn (${node.skillPointCost} point(s))`))}
              </button>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
};
