import React, { useState } from 'react';
import { PlayerStats, Language } from '../types/game';
import { CLASS_SKILL_TREES, SkillTreeNode } from '../data/skillTrees';
import { soundManager } from '../audio/audioManager';
import { X, Sparkles, Check, Lock, ChevronRight, Zap, ArrowUpCircle } from 'lucide-react';
import { handleModalWheel } from '../utils/scrollHelper';

interface SkillTreeModalProps {
  player: PlayerStats;
  language: Language;
  onUnlockSkill: (node: SkillTreeNode) => void;
  onUpgradeSkill: (node: SkillTreeNode) => void;
  onClose: () => void;
}

export const SkillTreeModal: React.FC<SkillTreeModalProps> = ({
  player,
  language,
  onUnlockSkill,
  onUpgradeSkill,
  onClose
}) => {
  const isTh = language === 'th';
  const treeNodes: SkillTreeNode[] = CLASS_SKILL_TREES[player.classId] || CLASS_SKILL_TREES.fighter;

  // Group by branch
  const branches = Array.from(new Set(treeNodes.map(n => n.branch)));
  const [selectedBranch, setSelectedBranch] = useState<string>(branches[0] || '');
  const [selectedSkillId, setSelectedSkillId] = useState<string>(treeNodes[0]?.id || '');

  const availableSkillPoints = player.skillPoints ?? 1;
  const learnedIds = player.learnedSkillIds || treeNodes.filter(n => n.tier === 1 && n.requiredLevel === 1).map(n => n.id);
  const skillRanks = player.skillRanks || {};

  const currentSkillNode = treeNodes.find(n => n.id === selectedSkillId) || treeNodes[0];

  const branchNodes = treeNodes.filter(n => n.branch === selectedBranch);

  const isLearned = (nodeId: string) => learnedIds.includes(nodeId);
  const getRank = (nodeId: string) => skillRanks[nodeId] || 1;

  const canUnlock = (node: SkillTreeNode) => {
    if (isLearned(node.id)) return false;
    if (player.level < node.requiredLevel) return false;
    if (availableSkillPoints < node.skillPointCost) return false;
    if (node.prerequisiteSkillId && !isLearned(node.prerequisiteSkillId)) return false;
    return true;
  };

  const canUpgrade = (node: SkillTreeNode) => {
    if (!isLearned(node.id)) return false;
    const rank = getRank(node.id);
    if (rank >= node.maxRank) return false;
    if (availableSkillPoints < 1) return false;
    return true;
  };

  return (
    <div 
      onWheel={handleModalWheel}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/85 backdrop-blur-sm animate-fade-in overflow-y-auto"
    >
      <div className="w-full max-w-4xl pixel-box-wood p-4 sm:p-7 relative flex flex-col gap-3 sm:gap-4 max-h-[92vh] overflow-hidden border-4 border-[#120803] shadow-2xl my-auto">
        {/* Rivets */}
        <div className="pixel-rivet absolute top-2 left-2" />
        <div className="pixel-rivet absolute top-2 right-2" />
        <div className="pixel-rivet absolute bottom-2 left-2" />
        <div className="pixel-rivet absolute bottom-2 right-2" />

        {/* Modal Top Bar */}
        <div className="flex items-center justify-between border-b-2 border-[#452814] pb-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-[#140b06] border-2 border-amber-600 flex items-center justify-center text-3xl shadow-inner">
              ⚡
            </div>
            <div>
              <span className="font-pixel text-[10px] text-amber-400 font-bold uppercase tracking-widest block">
                ✦ {isTh ? 'สายพัฒนาทักษะและความสามารถเฉพาะทาง' : 'SKILL TREE & TALENT SPECIALIZATION'} ✦
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-amber-100 font-['Cinzel',serif] tracking-wider drop-shadow-[0_2px_0_#000]">
                {isTh ? `ผังทักษะอาชีพ: ${player.classId.toUpperCase()}` : `${player.classId.toUpperCase()} SKILL TREE`}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Available Skill Points Badge */}
            <div className="px-3.5 py-1.5 bg-[#140b06] border-2 border-amber-500/90 flex items-center gap-2 font-pixel text-amber-300 text-xs shadow-lg">
              <Zap className="w-4 h-4 text-amber-400 animate-pulse" />
              <span>{isTh ? 'แต้มสกิล:' : 'Skill Points:'} <strong className="font-mono text-sm text-yellow-300">{availableSkillPoints}</strong></span>
            </div>

            <button
              onClick={() => { soundManager.playClick(); onClose(); }}
              className="p-1.5 bg-stone-900 border border-stone-700 text-stone-300 hover:text-white hover:border-red-400 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Branch Selection Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-[#3b200e] shrink-0 touch-scroll">
          {branches.map(b => (
            <button
              key={b}
              onClick={() => { soundManager.playClick(); setSelectedBranch(b); }}
              className={`px-4 py-2 font-pixel text-xs tracking-wider border-2 transition ${
                selectedBranch === b
                  ? 'bg-amber-700 text-amber-100 border-amber-300 shadow-md font-bold'
                  : 'bg-[#180e07] text-stone-400 border-[#452814] hover:text-stone-200 hover:border-amber-600'
              }`}
            >
              ⚔️ {b}
            </button>
          ))}
        </div>

        {/* Skill Tree Branch Layout & Detail Panel */}
        <div className="flex-1 min-h-0 flex flex-col md:grid md:grid-cols-12 gap-3.5 overflow-y-auto touch-scroll overscroll-contain">
          {/* Branch Nodes Column (Visual Flow with connecting paths) */}
          <div className="md:col-span-7 flex flex-col gap-3.5 p-3 pixel-box-wood border-2 border-[#452814] overflow-visible md:overflow-y-auto md:max-h-[460px] min-h-0 touch-scroll">
            <div className="text-[11px] font-pixel text-amber-300 font-bold uppercase tracking-wider mb-1">
              ✦ {isTh ? `ลำดับขั้นในสาย ${selectedBranch}` : `${selectedBranch} Progression Path`}:
            </div>

            {branchNodes.map((node, index) => {
              const learned = isLearned(node.id);
              const rank = getRank(node.id);
              const unlockable = canUnlock(node);
              const isSelected = selectedSkillId === node.id;
              const hasParent = !!node.prerequisiteSkillId;

              return (
                <div key={node.id} className="flex flex-col items-center">
                  {/* Visual Connection Linkage Arrow */}
                  {hasParent && (
                    <div className="w-0.5 h-4 bg-amber-600/70 my-0.5" />
                  )}

                  <div
                    onClick={() => {
                      soundManager.playClick();
                      setSelectedSkillId(node.id);
                    }}
                    className={`w-full p-3 border-2 flex items-center justify-between cursor-pointer transition ${
                      isSelected
                        ? 'border-amber-300 bg-[#3b200e] shadow-lg translate-x-1'
                        : learned
                        ? 'border-emerald-700/80 bg-[#0e2416] hover:border-emerald-500'
                        : unlockable
                        ? 'border-amber-600/80 bg-[#28180c] hover:border-amber-400 animate-pulse'
                        : 'border-[#2d1a0e] bg-[#120803] opacity-65'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 border flex items-center justify-center text-2xl ${
                        learned ? 'bg-emerald-950 border-emerald-500 text-emerald-200' :
                        unlockable ? 'bg-amber-950 border-amber-400' :
                        'bg-stone-950 border-stone-800'
                      }`}>
                        {node.icon}
                      </div>

                      <div>
                        <div className="font-pixel text-xs font-bold flex items-center gap-1.5">
                          <span className={learned ? 'text-emerald-200' : unlockable ? 'text-amber-200' : 'text-stone-400'}>
                            {isTh ? node.nameFallbackTh : node.nameFallbackEn}
                          </span>
                          {learned && (
                            <span className="px-1.5 py-0.2 bg-emerald-900 border border-emerald-600 text-emerald-300 text-[9px] font-mono">
                              Rank {rank}/{node.maxRank}
                            </span>
                          )}
                        </div>

                        <div className="text-[10px] text-stone-400 flex items-center gap-2 mt-0.5">
                          <span>Lv {node.requiredLevel}</span>
                          <span>•</span>
                          <span>{node.mpCost} MP</span>
                          <span>•</span>
                          <span className={node.targetType === 'all_enemies' ? 'text-orange-400 font-bold font-mono' : 'text-stone-400'}>
                            {node.targetType === 'all_enemies' ? '💥 AOE' : '🎯 Single'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {learned ? (
                        <div className="w-6 h-6 rounded-full bg-emerald-900 border border-emerald-500 flex items-center justify-center text-emerald-300 text-xs">
                          ✓
                        </div>
                      ) : unlockable ? (
                        <span className="font-pixel text-[10px] px-2 py-1 bg-amber-600 border border-amber-300 text-stone-950 font-bold shadow">
                          {isTh ? 'ปลดล็อค' : 'UNLOCK'}
                        </span>
                      ) : (
                        <div className="flex items-center gap-1 text-[10px] text-stone-500 font-pixel">
                          <Lock className="w-3.5 h-3.5" />
                          <span>Lv {node.requiredLevel}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Selected Skill Details & Upgrade Controller */}
          <div className="md:col-span-5 pixel-box-wood p-3.5 flex flex-col justify-between border-2 border-[#5c3a1e] overflow-visible md:overflow-y-auto md:max-h-[460px] min-h-0 touch-scroll">
            {currentSkillNode && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3 border-b border-[#452814] pb-2">
                  <div className="w-12 h-12 bg-[#0c0603] border-2 border-amber-500/80 flex items-center justify-center text-3xl">
                    {currentSkillNode.icon}
                  </div>
                  <div>
                    <h3 className="font-pixel text-xs font-bold text-amber-200">
                      {isTh ? currentSkillNode.nameFallbackTh : currentSkillNode.nameFallbackEn}
                    </h3>
                    <div className="text-[10px] text-stone-400 flex items-center gap-2 mt-0.5">
                      <span>{currentSkillNode.branch}</span>
                      <span>•</span>
                      <span>Tier {currentSkillNode.tier}</span>
                    </div>
                  </div>
                </div>

                {/* Description in Parchment Box */}
                <div className="pixel-box-parchment p-2.5 text-[11px] leading-relaxed text-[#2b180d]">
                  {isTh ? currentSkillNode.descFallbackTh : currentSkillNode.descFallbackEn}
                </div>

                {/* Tactical Stats Matrix */}
                <div className="flex flex-col gap-1.5 text-[10px] font-pixel bg-[#140b06] p-2.5 border border-[#452814]">
                  <div className="flex items-center justify-between text-stone-300">
                    <span>{isTh ? 'เป้าหมาย:' : 'Targeting:'}</span>
                    <span className={currentSkillNode.targetType === 'all_enemies' ? 'text-orange-400 font-bold' : 'text-stone-300'}>
                      {currentSkillNode.targetType === 'all_enemies' ? (isTh ? '💥 ศัตรูทุกตัว (AOE)' : '💥 ALL ENEMIES (AOE)') : (isTh ? '🎯 ศัตรูตัวเดียว' : '🎯 Single Target')}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-stone-300">
                    <span>{isTh ? 'ค่าใช้จ่ายมานา:' : 'Mana Cost:'}</span>
                    <span className="text-cyan-300 font-mono font-bold">{currentSkillNode.mpCost} MP</span>
                  </div>

                  {currentSkillNode.baseDamageMultiplier && (
                    <div className="flex items-center justify-between text-stone-300">
                      <span>{isTh ? 'ตัวคูณความเสียหาย:' : 'Damage Multiplier:'}</span>
                      <span className="text-amber-300 font-mono font-bold">
                        {currentSkillNode.baseDamageMultiplier + (getRank(currentSkillNode.id) - 1) * (currentSkillNode.damageMultiplierPerRank || 0)}x ATK
                      </span>
                    </div>
                  )}

                  {currentSkillNode.inflictsStatus && (
                    <div className="flex items-center justify-between text-stone-300">
                      <span>{isTh ? 'สถานะผิดปกติ:' : 'Status Inflicted:'}</span>
                      <span className="text-purple-300 font-bold uppercase">{currentSkillNode.inflictsStatus}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-stone-300 border-t border-[#382010] pt-1">
                    <span>{isTh ? 'เงื่อนไขเลเวล:' : 'Level Required:'}</span>
                    <span className={player.level >= currentSkillNode.requiredLevel ? 'text-emerald-400' : 'text-red-400'}>
                      Lv {currentSkillNode.requiredLevel} ({player.level >= currentSkillNode.requiredLevel ? '✓' : '✗'})
                    </span>
                  </div>

                  {currentSkillNode.prerequisiteSkillId && (
                    <div className="flex items-center justify-between text-stone-300">
                      <span>{isTh ? 'ทักษะบังคับก่อนหน้า:' : 'Prerequisite:'}</span>
                      <span className={isLearned(currentSkillNode.prerequisiteSkillId) ? 'text-emerald-400' : 'text-red-400'}>
                        {isLearned(currentSkillNode.prerequisiteSkillId) ? '✓ ผ่านแล้ว' : '✗ ยังไม่ได้ปลดล็อค'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Action Buttons: UNLOCK or UPGRADE RANK */}
            <div className="mt-3 flex flex-col gap-2">
              {!isLearned(currentSkillNode.id) ? (
                <button
                  disabled={!canUnlock(currentSkillNode)}
                  onClick={() => {
                    soundManager.playLevelUp();
                    onUnlockSkill(currentSkillNode);
                  }}
                  className={`w-full py-3 px-4 flex items-center justify-center gap-2 text-xs font-pixel uppercase tracking-wider transition ${
                    canUnlock(currentSkillNode)
                      ? 'pixel-btn-gold'
                      : 'bg-stone-900 border-2 border-stone-800 text-stone-500 cursor-not-allowed'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>
                    {isTh
                      ? `ปลดล็อคทักษะ (ใช้ 1 แต้มสกิล)`
                      : `UNLOCK SKILL (1 SKILL POINT)`}
                  </span>
                </button>
              ) : (
                <button
                  disabled={!canUpgrade(currentSkillNode)}
                  onClick={() => {
                    soundManager.playLevelUp();
                    onUpgradeSkill(currentSkillNode);
                  }}
                  className={`w-full py-3 px-4 flex items-center justify-center gap-2 text-xs font-pixel uppercase tracking-wider transition ${
                    canUpgrade(currentSkillNode)
                      ? 'pixel-btn-wood text-emerald-200 border-emerald-500'
                      : 'bg-stone-900 border-2 border-stone-800 text-stone-500 cursor-not-allowed'
                  }`}
                >
                  <ArrowUpCircle className="w-4 h-4 text-emerald-400" />
                  <span>
                    {getRank(currentSkillNode.id) >= currentSkillNode.maxRank
                      ? (isTh ? 'อัปเกรดถึงขั้นสูงสุดแล้ว' : 'MAX RANK REACHED')
                      : (isTh ? `อัปเกรดขั้น [ ${getRank(currentSkillNode.id) + 1}/${currentSkillNode.maxRank} ] (1 แต้ม)` : `UPGRADE RANK [ ${getRank(currentSkillNode.id) + 1}/${currentSkillNode.maxRank} ]`)}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
