import React, { useState, useEffect } from 'react';
import { Language, ExpandedClassId } from '../types/game';
import { StoryVoteSession, VoteOption, SecretInformation } from '../types/multiplayer';
import { PartySessionManager } from '../engine/network/partySession';
import { SCENE_CLASS_INSIGHTS } from '../data/classPerceptions';
import { soundManager } from '../audio/audioManager';
import { 
  Vote, 
  Clock, 
  CheckCircle2, 
  HelpCircle, 
  Eye, 
  EyeOff, 
  Crown, 
  Dices, 
  AlertTriangle,
  Sparkles,
  ShieldAlert
} from 'lucide-react';

interface StoryVoteModalProps {
  isOpen: boolean;
  voteSession: StoryVoteSession;
  playerClass: ExpandedClassId;
  playerId: string;
  isHost: boolean;
  language: Language;
  onVoteConcluded: (chosenOptionId: string, tieEvent?: any) => void;
}

export const StoryVoteModal: React.FC<StoryVoteModalProps> = ({
  isOpen,
  voteSession,
  playerClass,
  playerId,
  isHost,
  language,
  onVoteConcluded
}) => {
  const [sessionManager] = useState(() => PartySessionManager.getInstance());
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(
    voteSession.votes[playerId] || null
  );
  const [timeLeft, setTimeLeft] = useState(voteSession.timeRemaining || 20);
  const [tieResolution, setTieResolution] = useState<any>(null);
  const [revealedSecrets, setRevealedSecrets] = useState<Record<string, boolean>>({});

  const isTh = language === 'th';

  // Countdown timer
  useEffect(() => {
    if (!isOpen || voteSession.status !== 'voting') return;
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          resolveVoteResults();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen, voteSession.status]);

  if (!isOpen) return null;

  // Class-specific insight for current vote
  const sceneInsights = SCENE_CLASS_INSIGHTS['village_gate'] || {};
  const heroInsight = sceneInsights[playerClass];

  // Secrets available to this player
  const personalSecrets = sessionManager.currentSession.secretIntelPool.filter(
    s => !s.requiredClass || s.requiredClass === playerClass
  );

  const totalPlayers = Math.max(1, sessionManager.currentSession.players.length);
  const totalVotesCast = Object.keys(voteSession.votes).length;

  const handleCastVote = (optionId: string) => {
    soundManager.playClick();
    setSelectedOptionId(optionId);
    sessionManager.castVote(optionId);
  };

  const resolveVoteResults = () => {
    // Count votes per option
    const counts: Record<string, number> = {};
    voteSession.options.forEach(o => { counts[o.id] = 0; });
    Object.values(voteSession.votes).forEach(optId => {
      counts[optId] = (counts[optId] || 0) + 1;
    });

    let maxVotes = -1;
    let winningOptions: string[] = [];
    Object.entries(counts).forEach(([optId, count]) => {
      if (count > maxVotes) {
        maxVotes = count;
        winningOptions = [optId];
      } else if (count === maxVotes) {
        winningOptions.push(optId);
      }
    });

    if (winningOptions.length === 1) {
      sessionManager.resolveVote(winningOptions[0]);
      onVoteConcluded(winningOptions[0]);
    } else {
      // Tie Event Triggered!
      const tieEvent = {
        type: 'leader_decision',
        descriptionEn: `Vote ended in a deadlock tie! As Party Leader, the host breaks the stalemate.`,
        descriptionTh: `คะแนนโหวตเสมอกัน! หัวหน้าปาร์ตี้ทำหน้าที่ตัดสินชี้ขาดทิศทางของกลุ่ม.`
      };
      setTieResolution(tieEvent);
      sessionManager.resolveVote(winningOptions[0], tieEvent);
      onVoteConcluded(winningOptions[0], tieEvent);
    }
  };

  const handleToggleShareSecret = (secretId: string) => {
    soundManager.playClick();
    sessionManager.revealSecretToParty(secretId);
    setRevealedSecrets(prev => ({ ...prev, [secretId]: true }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-fade-in select-none">
      <div className="relative w-full max-w-2xl bg-[#140c07] border-4 border-[#3a1d0d] pixel-box-wood shadow-[0_0_50px_rgba(0,0,0,0.95)] flex flex-col overflow-hidden text-stone-200">
        <div className="pixel-rivet absolute top-2 left-2 z-20" />
        <div className="pixel-rivet absolute top-2 right-2 z-20" />
        <div className="pixel-rivet absolute bottom-2 left-2 z-20" />
        <div className="pixel-rivet absolute bottom-2 right-2 z-20" />

        {/* Vote Header */}
        <div className="p-4 bg-gradient-to-r from-[#2a1308] via-[#481c08] to-[#2a1308] border-b-2 border-[#3a1d0d] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-[#120703] border-2 border-amber-500 flex items-center justify-center text-amber-300">
              <Vote className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-pixel text-sm sm:text-base text-amber-300 font-bold tracking-wide">
                {isTh ? voteSession.titleTh : voteSession.titleEn}
              </h3>
              <span className="text-[10px] text-amber-400 font-mono">
                {isTh ? 'การลงมติประชาธิปไตยของปาร์ตี้ (Party Consensus)' : 'Party Consensus Voting'}
              </span>
            </div>
          </div>

          {/* Countdown Clock */}
          <div className="flex items-center gap-1.5 px-3 py-1 bg-[#120703] border border-amber-600/80 text-amber-400 font-pixel text-xs">
            <Clock className="w-3.5 h-3.5 animate-spin" />
            <span>{timeLeft}s</span>
          </div>
        </div>

        {/* Narrative Context */}
        <div className="p-4 bg-[#1b0d06] border-b border-[#3a1d0d] flex flex-col gap-2">
          <p className="text-xs text-stone-300 font-serif leading-relaxed italic">
            "{isTh ? voteSession.situationTh : voteSession.situationEn}"
          </p>

          {/* Class Perception Callout */}
          {heroInsight && (
            <div className="p-2.5 bg-[#120703] border border-amber-700/60 text-xs font-serif flex items-start gap-2 text-amber-200">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-pixel text-[10px] text-amber-300 font-bold uppercase tracking-wider block">
                  👁️ {isTh ? `สัมผัสพิเศษประจำอาชีพ (${playerClass}):` : `Class Perception (${playerClass}):`}
                </span>
                <span>{isTh ? heroInsight.insightTh : heroInsight.insightEn}</span>
              </div>
            </div>
          )}

          {/* Secret Intel Callout */}
          {personalSecrets.length > 0 && (
            <div className="flex flex-col gap-2 mt-1">
              {personalSecrets.map(sec => {
                const isShared = sec.isSharedWithParty || revealedSecrets[sec.id];
                return (
                  <div key={sec.id} className="p-2.5 bg-[#200909] border border-rose-700/80 text-xs flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-pixel text-[10px] text-rose-300 font-bold flex items-center gap-1">
                        <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                        {isTh ? sec.titleTh : sec.titleEn}
                      </span>
                      <button
                        onClick={() => handleToggleShareSecret(sec.id)}
                        className={`text-[9px] px-2 py-0.5 font-pixel border transition ${
                          isShared 
                            ? 'bg-emerald-950 text-emerald-300 border-emerald-500' 
                            : 'bg-rose-950 text-rose-200 border-rose-500 hover:bg-rose-900'
                        }`}
                      >
                        {isShared 
                          ? (isTh ? '✓ เปิดเผยต่อปาร์ตี้แล้ว' : '✓ Shared with Party') 
                          : (isTh ? '📢 เปิดเผยให้เพื่อนรู้' : '📢 Reveal to Party')}
                      </button>
                    </div>
                    <p className="text-stone-300 text-[11px] font-serif">
                      {isTh ? sec.contentTh : sec.contentEn}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Voting Options List */}
        <div className="p-4 flex flex-col gap-2.5 max-h-[45vh] overflow-y-auto">
          {voteSession.options.map((opt, idx) => {
            const isSelected = selectedOptionId === opt.id;
            const voteCount = Object.values(voteSession.votes).filter(v => v === opt.id).length;

            return (
              <div
                key={opt.id}
                onClick={() => handleCastVote(opt.id)}
                className={`p-3 border-2 transition cursor-pointer flex flex-col gap-1 relative ${
                  isSelected 
                    ? 'bg-[#3d1808] border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.3)]' 
                    : 'bg-[#180b05] border-[#3a1d0d] hover:border-amber-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-pixel text-xs text-amber-400 font-bold">
                      [{idx + 1}]
                    </span>
                    <span className="font-pixel text-xs sm:text-sm text-stone-100 font-bold">
                      {isTh ? opt.textTh : opt.textEn}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {isSelected && (
                      <span className="text-[10px] px-1.5 py-0.2 bg-amber-500 text-stone-950 font-pixel font-bold">
                        {isTh ? 'คุณเลือกแล้ว' : 'YOUR VOTE'}
                      </span>
                    )}
                    <span className="font-pixel text-xs text-amber-300 font-bold px-2 py-0.5 bg-[#120703] border border-amber-800">
                      {voteCount} {isTh ? 'เสียง' : 'votes'}
                    </span>
                  </div>
                </div>

                {opt.perceivedBonusEn && (
                  <div className="text-[10px] text-stone-400 font-mono pl-5">
                    💡 {isTh ? opt.perceivedBonusTh : opt.perceivedBonusEn}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Tie Event Notification */}
        {tieResolution && (
          <div className="p-3 bg-amber-950/90 border-t border-b border-amber-500 text-xs font-serif text-amber-200 flex items-center gap-2 animate-pulse">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{isTh ? tieResolution.descriptionTh : tieResolution.descriptionEn}</span>
          </div>
        )}

        {/* Footer Voting Status */}
        <div className="p-3.5 bg-[#100603] border-t-2 border-[#3a1d0d] flex items-center justify-between text-xs">
          <span className="font-mono text-stone-400">
            {isTh ? 'สมาชิกลงคะแนนแล้ว:' : 'Votes Recorded:'}{' '}
            <strong className="text-amber-300">{totalVotesCast} / {totalPlayers}</strong>
          </span>

          {isHost && (
            <button
              onClick={resolveVoteResults}
              className="px-4 py-1.5 bg-gradient-to-b from-amber-600 to-amber-800 hover:from-amber-500 text-stone-950 font-pixel text-xs font-bold border border-amber-300 cursor-pointer shadow"
            >
              {isTh ? 'สรุปมติทันที (Resolve Now)' : 'Resolve Vote Now'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
