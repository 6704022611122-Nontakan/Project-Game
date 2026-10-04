import React, { useState, useEffect } from 'react';
import { PlayerStats, Language, ExpandedClassId } from '../types/game';
import { OnlinePartySession, OnlinePlayer } from '../types/multiplayer';
import { PartySessionManager } from '../engine/network/partySession';
import { findAvailableCoopCombos } from '../data/coopSynergies';
import { PixelCharacterRenderer } from './PixelCharacterRenderer';
import { soundManager } from '../audio/audioManager';
import { 
  Users, 
  X, 
  Copy, 
  Check, 
  Shield, 
  Swords, 
  Sparkles, 
  Crown, 
  Wifi, 
  UserCheck, 
  ChevronRight, 
  Flame,
  Scroll,
  MessageSquare
} from 'lucide-react';

interface OnlinePartyModalProps {
  isOpen: boolean;
  onClose: () => void;
  player: PlayerStats;
  language: Language;
  onStartOnlineAdventure: (session: OnlinePartySession) => void;
}

export const OnlinePartyModal: React.FC<OnlinePartyModalProps> = ({
  isOpen,
  onClose,
  player,
  language,
  onStartOnlineAdventure
}) => {
  const [sessionManager] = useState(() => PartySessionManager.getInstance());
  const [session, setSession] = useState<OnlinePartySession>(sessionManager.currentSession);
  const [viewMode, setViewMode] = useState<'lobby' | 'join'>('lobby');
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [activeTab, setActiveTab] = useState<'roster' | 'synergy' | 'personal_quest'>('roster');

  const [joinError, setJoinError] = useState<string | null>(null);
  const [isJoining, setIsJoining] = useState(false);

  const isTh = language === 'th';

  useEffect(() => {
    const unsubscribe = sessionManager.subscribe((newSession) => {
      setSession(newSession);
    });
    return unsubscribe;
  }, [sessionManager]);

  if (!isOpen) return null;

  const isHost = sessionManager.isHost || !sessionManager.isOnline;
  const partyPlayers = session.players.length > 0 ? session.players : [
    {
      id: sessionManager.localPlayerId,
      name: player.name,
      isHost: true,
      role: 'host' as const,
      status: 'ready' as const,
      character: player,
      ping: 15,
      joinedAt: Date.now()
    }
  ];

  const partyClasses = partyPlayers.map(p => p.character.classId);
  const partyIds = partyPlayers.map(p => p.id);
  const activeSynergies = findAvailableCoopCombos(partyClasses, partyIds);

  const handleCreateNewParty = async () => {
    soundManager.playClick();
    setIsJoining(true);
    const newSession = await sessionManager.createParty(player);
    setSession(newSession);
    setIsJoining(false);
  };

  const handleJoinParty = async () => {
    if (!joinCodeInput.trim()) return;
    soundManager.playClick();
    setIsJoining(true);
    setJoinError(null);
    const res = await sessionManager.joinParty(joinCodeInput, player);
    setIsJoining(false);
    if (res.success) {
      setViewMode('lobby');
    } else {
      setJoinError(res.error || (isTh ? 'ไม่สามารถเชื่อมต่อห้องนี้ได้' : 'Failed to join room'));
    }
  };

  const handleCopyCode = () => {
    soundManager.playClick();
    if (session.partyCode) {
      navigator.clipboard?.writeText(session.partyCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2500);
    }
  };

  const handleStartAdventure = () => {
    soundManager.playAttack();
    onStartOnlineAdventure(session);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-sm animate-fade-in select-none">
      <div className="relative w-full max-w-4xl max-h-[92vh] flex flex-col bg-[#140c07] border-4 border-[#3a1d0d] shadow-[0_0_50px_rgba(0,0,0,0.95)] pixel-box-wood overflow-hidden text-stone-200">
        {/* Pixel Rivets */}
        <div className="pixel-rivet absolute top-2 left-2 z-20" />
        <div className="pixel-rivet absolute top-2 right-2 z-20" />
        <div className="pixel-rivet absolute bottom-2 left-2 z-20" />
        <div className="pixel-rivet absolute bottom-2 right-2 z-20" />

        {/* Header Bar */}
        <div className="px-5 py-3.5 border-b-2 border-[#3a1d0d] bg-gradient-to-r from-[#2c1307] via-[#481c08] to-[#2c1307] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#160803] border-2 border-amber-500/80 flex items-center justify-center text-amber-300 shadow">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-pixel text-base sm:text-lg text-amber-300 font-bold tracking-wide">
                  {isTh ? 'หอรวมพลสหการผจญภัยออนไลน์' : 'ONLINE CO-OP PARTY ASSEMBLY'}
                </h3>
                <span className="text-[10px] px-1.5 py-0.5 bg-amber-950 text-amber-300 border border-amber-600 font-pixel">
                  2-5 PLAYERS
                </span>
              </div>
              <p className="text-xs text-stone-400 font-serif italic">
                {isTh 
                  ? 'รวมกลุ่มสหายเพื่อร่วมเดินทาง ผจญภัย และลงมติชี้ชะตาดินแดนเอเธอร์เรียด้วยกัน' 
                  : 'Assemble with real adventurers across the realm to battle and decide Aetheria\'s fate together.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => { soundManager.playClick(); onClose(); }}
              className="p-1.5 bg-stone-900 border-2 border-stone-700 hover:border-red-500 text-stone-400 hover:text-red-400 transition"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Party Code & Connection HUD */}
        <div className="px-5 py-2.5 bg-[#1a0c06] border-b border-[#3a1d0d] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 font-mono">
            <span className="text-stone-400 font-pixel">{isTh ? 'รหัสปาร์ตี้:' : 'PARTY CODE:'}</span>
            {session.partyCode ? (
              <div className="flex items-center gap-2 bg-[#2a1309] border border-amber-600/80 px-2.5 py-1">
                <span className="text-amber-300 font-pixel font-bold tracking-widest text-sm">
                  {session.partyCode}
                </span>
                <button
                  onClick={handleCopyCode}
                  className="text-stone-400 hover:text-amber-300 transition"
                  title="Copy Party Code"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            ) : (
              <button
                onClick={handleCreateNewParty}
                className="px-2.5 py-1 bg-amber-700 hover:bg-amber-600 text-stone-950 font-pixel font-bold text-xs border border-amber-400"
              >
                + {isTh ? 'สร้างห้องใหม่' : 'Create Room'}
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 font-mono text-[11px]">
            <div className="flex items-center gap-1.5 text-stone-300">
              <span className={`w-2 h-2 rounded-full ${sessionManager.backendMode === 'authoritative_server' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
              <span className="font-pixel text-[10px]">
                {sessionManager.backendMode === 'authoritative_server'
                  ? (isTh ? 'เซิร์ฟเวอร์หลัก (Authoritative Server): ทำงาน' : 'Authoritative Server: Online')
                  : (isTh ? 'โหมดจำลองในเครื่อง (Local Multi-Tab)' : 'Local Simulation (Multi-Tab)')}
              </span>
            </div>
            <div className="text-amber-400 font-pixel">
              {partyPlayers.length} / 5 {isTh ? 'ผู้เล่น' : 'Heroes'}
            </div>
          </div>
        </div>

        {/* Join Error Banner */}
        {joinError && (
          <div className="mx-5 my-2 p-2 bg-red-950/90 border border-red-500 text-red-200 text-xs font-pixel flex items-center justify-between">
            <span>⚠️ {joinError}</span>
            <button onClick={() => setJoinError(null)} className="text-red-400 hover:text-white text-xs ml-2">✕</button>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex border-b-2 border-[#3a1d0d] bg-[#120703]">
          <button
            onClick={() => { soundManager.playClick(); setActiveTab('roster'); }}
            className={`px-4 py-2 font-pixel text-xs sm:text-sm flex items-center gap-2 border-b-2 ${
              activeTab === 'roster'
                ? 'bg-[#291307] text-amber-300 border-amber-500 font-bold'
                : 'text-stone-400 border-transparent hover:bg-[#1c0d06]'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>{isTh ? 'รายชื่อสหาย (Party Roster)' : 'Party Roster'}</span>
          </button>

          <button
            onClick={() => { soundManager.playClick(); setActiveTab('synergy'); }}
            className={`px-4 py-2 font-pixel text-xs sm:text-sm flex items-center gap-2 border-b-2 ${
              activeTab === 'synergy'
                ? 'bg-[#291307] text-amber-300 border-amber-500 font-bold'
                : 'text-stone-400 border-transparent hover:bg-[#1c0d06]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{isTh ? `สกิลคอมโบประสาน (${activeSynergies.length})` : `Co-op Combos (${activeSynergies.length})`}</span>
          </button>

          <button
            onClick={() => { soundManager.playClick(); setActiveTab('personal_quest'); }}
            className={`px-4 py-2 font-pixel text-xs sm:text-sm flex items-center gap-2 border-b-2 ${
              activeTab === 'personal_quest'
                ? 'bg-[#291307] text-amber-300 border-amber-500 font-bold'
                : 'text-stone-400 border-transparent hover:bg-[#1c0d06]'
            }`}
          >
            <Scroll className="w-3.5 h-3.5 text-indigo-400" />
            <span>{isTh ? 'ภารกิจส่วนตัว (Personal Quests)' : 'Personal Quests'}</span>
          </button>

          <div className="ml-auto pr-3 flex items-center gap-2">
            <button
              onClick={() => setViewMode(viewMode === 'lobby' ? 'join' : 'lobby')}
              className="px-2.5 py-1 text-[11px] font-pixel text-amber-300 border border-amber-700/60 hover:bg-[#2c1307]"
            >
              {viewMode === 'lobby' 
                ? (isTh ? '🔑 ใส่รหัสเพื่อเข้าร่วม' : '🔑 Enter Code to Join') 
                : (isTh ? '⬅️ กลับสู่ล็อบบี้' : '⬅️ Back to Lobby')}
            </button>
          </div>
        </div>

        {/* Main Tab Content */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
          {viewMode === 'join' ? (
            /* Join Room Screen */
            <div className="p-6 bg-[#180b05] border-2 border-[#3a1d0d] flex flex-col items-center gap-4 max-w-md mx-auto text-center my-4">
              <h4 className="font-pixel text-base text-amber-300 font-bold">
                {isTh ? 'กรอกรหัสปาร์ตี้ของเพื่อน' : 'ENTER PARTY CODE'}
              </h4>
              <p className="text-xs text-stone-300 font-serif">
                {isTh 
                  ? 'ใส่รหัสปาร์ตี้ 8 หลักที่หัวหน้าปาร์ตี้ส่งให้ เพื่อเชื่อมต่อเข้าสู่การผจญภัยเดียวกัน' 
                  : 'Enter the party room code provided by your party leader to join their adventure.'}
              </p>
              <input
                type="text"
                value={joinCodeInput}
                onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                placeholder="AETH-XXXX"
                maxLength={10}
                className="w-full text-center py-2.5 px-4 bg-[#0e0502] border-2 border-amber-600/80 font-pixel text-lg text-amber-300 uppercase tracking-widest outline-none focus:border-amber-400"
              />
              <div className="flex gap-3 w-full">
                <button
                  onClick={() => setViewMode('lobby')}
                  className="flex-1 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 font-pixel text-xs border border-stone-600"
                >
                  {isTh ? 'ยกเลิก' : 'Cancel'}
                </button>
                <button
                  onClick={handleJoinParty}
                  className="flex-1 py-2 bg-gradient-to-b from-amber-600 to-amber-800 text-stone-950 font-pixel font-bold text-xs border border-amber-300"
                >
                  {isTh ? 'เข้าร่วมปาร์ตี้' : 'Join Party'}
                </button>
              </div>
            </div>
          ) : activeTab === 'roster' ? (
            /* 5 Player Slots Grid */
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                {Array.from({ length: 5 }).map((_, idx) => {
                  const p = partyPlayers[idx];
                  if (p) {
                    const isSelf = p.id === sessionManager.localPlayerId;
                    return (
                      <div
                        key={p.id}
                        className={`p-3 bg-[#1d0e07] border-2 transition flex flex-col justify-between gap-2 relative ${
                          p.isHost ? 'border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.25)]' : 'border-[#3a1d0d]'
                        }`}
                      >
                        {p.isHost && (
                          <div className="absolute -top-2.5 left-2 px-1.5 py-0.2 bg-amber-500 text-stone-950 text-[9px] font-bold font-pixel flex items-center gap-1 shadow">
                            <Crown className="w-2.5 h-2.5" />
                            <span>{isTh ? 'หัวหน้า' : 'LEADER'}</span>
                          </div>
                        )}

                        <div className="flex flex-col items-center text-center mt-1">
                          <div className="w-16 h-16 bg-[#120703] border-2 border-stone-700 flex items-center justify-center overflow-hidden mb-1 relative">
                            {p.character.pixelConfig ? (
                              <PixelCharacterRenderer config={p.character.pixelConfig} size={56} animate={true} />
                            ) : (
                              <span className="text-2xl">⚔️</span>
                            )}
                          </div>
                          <h4 className="font-pixel text-xs text-amber-200 font-bold truncate max-w-[120px]">
                            {p.name} {isSelf && <span className="text-cyan-400 font-normal">({isTh ? 'คุณ' : 'You'})</span>}
                          </h4>
                          <span className="text-[10px] text-stone-400 font-mono capitalize">
                            Lvl {p.character.level} • {p.character.raceId} {p.character.classId}
                          </span>
                        </div>

                        {/* Stat snippet */}
                        <div className="p-1.5 bg-[#120703] border border-[#30160a] text-[10px] font-mono grid grid-cols-2 gap-1 text-center">
                          <span className="text-red-400">HP {p.character.hp}/{p.character.maxHp}</span>
                          <span className="text-cyan-400">MP {p.character.mp}/{p.character.maxMp}</span>
                          <span className="text-stone-300">ATK {p.character.atk}</span>
                          <span className="text-stone-300">AC {p.character.ac}</span>
                        </div>

                        <div className="flex items-center justify-between text-[9px] font-mono pt-1 border-t border-[#30160a]">
                          <span className="text-emerald-400 flex items-center gap-1 font-pixel">
                            <UserCheck className="w-3 h-3" />
                            {isTh ? 'พร้อมแล้ว' : 'Ready'}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-stone-500">{p.ping}ms</span>
                            {p.id.startsWith('sim_') && isHost && (
                              <button
                                onClick={() => {
                                  soundManager.playClick();
                                  sessionManager.removePlayer(p.id);
                                }}
                                className="text-red-400 hover:text-red-200 font-bold px-1"
                                title={isTh ? 'นำฮีโร่จำลองออก' : 'Remove test hero'}
                              >
                                ✕
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  } else {
                    return (
                      <div
                        key={`empty_${idx}`}
                        className="p-3 bg-[#120703]/60 border-2 border-dashed border-[#30160a] flex flex-col items-center justify-center text-center gap-2 min-h-[170px]"
                      >
                        <span className="text-2xl opacity-30">🛡️</span>
                        <div className="text-[11px] font-pixel text-stone-600">
                          {isTh ? `ช่องที่ ${idx + 1} ว่าง` : `Slot #${idx + 1} Empty`}
                        </div>
                        <span className="text-[9px] text-stone-600 font-serif">
                          {isTh ? 'รอสหายเข้าร่วม' : 'Waiting for hero'}
                        </span>
                        {isHost && (
                          <button
                            type="button"
                            onClick={() => {
                              soundManager.playClick();
                              sessionManager.addSimulatedPlayer();
                            }}
                            className="mt-1 px-2 py-1 bg-amber-950/80 hover:bg-amber-900 border border-amber-600/80 text-[10px] font-pixel text-amber-300 cursor-pointer active:scale-95 transition"
                          >
                            + {isTh ? 'เพิ่มฮีโร่จำลอง (ทดสอบ)' : 'Add Test Hero'}
                          </button>
                        )}
                      </div>
                    );
                  }
                })}
              </div>

              {/* Notice Banner */}
              <div className="p-3 bg-[#180b05] border border-amber-800/60 text-xs font-serif text-stone-300 flex items-center gap-3">
                <span className="text-xl">📜</span>
                <div>
                  <div className="font-pixel text-[11px] text-amber-300 font-bold mb-0.5">
                    {isTh ? 'ระบบสิทธิ์การควบคุมเทิร์น (Turn Ownership Guarantee)' : 'Turn Ownership Guarantee'}
                  </div>
                  <p>
                    {isTh
                      ? 'ในการต่อสู้ สมาชิกแต่ละคนจะมีสิทธิ์ออกคำสั่งเฉพาะฮีโร่ของตนเอง ป้องกันการกดทับหรือแย่งเทิร์นกัน หากผู้เล่นคนใดหลุด ระบบ AI จะเข้ามาควบคุมแทนชั่วคราวอย่างราบรื่น'
                      : 'During combat, each player strictly commands their own hero. If a player disconnects, seamless AI take-over prevents the party from ever stalling.'}
                  </p>
                </div>
              </div>
            </div>
          ) : activeTab === 'synergy' ? (
            /* Co-op Synergy Combos List */
            <div className="flex flex-col gap-3">
              <div className="text-xs text-stone-300 font-serif">
                {isTh 
                  ? 'สกิลผสานพลังร่วมที่เปิดใช้งานได้ตามคู่สายอาชีพของสมาชิกในปาร์ตี้ปัจจุบัน:'
                  : 'Cooperative battle techniques unlocked by your current party composition:'}
              </div>

              {activeSynergies.length === 0 ? (
                <div className="p-6 text-center text-stone-500 font-pixel text-xs bg-[#150a04] border border-[#30160a]">
                  {isTh 
                    ? 'เชิญเพื่อนร่วมปาร์ตี้เพิ่ม (เช่น จอมเวท + นักรบ หรือ พราน + จอมโจร) เพื่อปลดล็อกสกิลผสานพลังพิเศษ'
                    : 'Invite more party members with complementary classes (e.g. Fighter + Wizard) to unlock Co-op Synergies.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {activeSynergies.map((combo) => (
                    <div
                      key={combo.id}
                      className="p-3 bg-[#1b0d06] border-2 border-amber-600/70 shadow flex flex-col gap-2 relative"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="font-pixel text-sm text-amber-300 font-bold flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-amber-400" />
                          <span>{isTh ? combo.nameTh : combo.nameEn}</span>
                        </h4>
                        <span className="text-[10px] px-1.5 py-0.2 bg-amber-950 border border-amber-500 font-mono text-amber-300 uppercase">
                          {combo.requiredClasses.join(' + ')}
                        </span>
                      </div>
                      <p className="text-xs text-stone-300 font-serif leading-relaxed">
                        {isTh ? combo.descriptionTh : combo.descriptionEn}
                      </p>
                      <div className="text-[10px] text-amber-400 font-mono flex items-center justify-between pt-1 border-t border-[#3a1d0d]">
                        <span>AP: {combo.apCost}</span>
                        <span>Power: {combo.powerMultiplier}x</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* Personal Quests List */
            <div className="flex flex-col gap-3">
              <div className="text-xs text-stone-300 font-serif">
                {isTh 
                  ? 'ภารกิจส่วนตัวเฉพาะตัวของสมาชิกแต่ละคน ซึ่งอาจส่งผลต่อการตัดสินใจและบทสนทนาในปาร์ตี้:'
                  : 'Personal questlines of each party member. These can create secret dilemmas and unique story branches:'}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {session.personalQuests.map((pq) => (
                  <div key={pq.id} className="p-3 bg-[#1b0d06] border-2 border-[#3a1d0d] flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-pixel text-xs sm:text-sm text-indigo-300 font-bold">
                        {isTh ? pq.titleTh : pq.titleEn}
                      </h4>
                      <span className="text-[10px] text-stone-400 font-mono">
                        {pq.ownerName}
                      </span>
                    </div>
                    <p className="text-xs text-stone-300 font-serif">
                      {isTh ? pq.descriptionTh : pq.descriptionEn}
                    </p>
                    <div className="p-2 bg-[#120703] border border-[#2d150b] text-[11px] font-mono text-amber-300">
                      🎯 {isTh ? pq.stageObjectiveTh : pq.stageObjectiveEn}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3 border-t-2 border-[#3a1d0d] bg-[#100603] flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => sessionManager.leaveParty()}
            className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-stone-400 font-pixel text-xs border border-stone-700"
          >
            {isTh ? '🚪 ออกจากปาร์ตี้ออนไลน์' : 'Leave Party'}
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={handleStartAdventure}
              className="px-6 py-2.5 bg-gradient-to-b from-amber-500 to-amber-700 hover:from-amber-400 hover:to-amber-600 text-stone-950 font-pixel text-xs sm:text-sm font-bold border-2 border-amber-300 shadow-xl flex items-center gap-2 cursor-pointer"
            >
              <Swords className="w-4 h-4" />
              <span>
                {isTh ? 'เริ่มออกผจญภัยร่วมกัน (START CO-OP)' : 'LAUNCH CO-OP ADVENTURE'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
