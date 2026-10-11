import React, { useState, useEffect } from 'react';
import { PlayerStats, Language } from '../types/game';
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
  UserCheck, 
  Scroll, 
  Dices, 
  Share2, 
  RefreshCw, 
  LogIn, 
  CheckCircle2,
  ExternalLink
} from 'lucide-react';

interface OnlinePartyModalProps {
  isOpen: boolean;
  onClose: () => void;
  player: PlayerStats;
  language: Language;
  onStartOnlineAdventure: (session: OnlinePartySession) => void;
  initialCode?: string;
}

export const OnlinePartyModal: React.FC<OnlinePartyModalProps> = ({
  isOpen,
  onClose,
  player,
  language,
  onStartOnlineAdventure,
  initialCode
}) => {
  const [sessionManager] = useState(() => PartySessionManager.getInstance());
  const [session, setSession] = useState<OnlinePartySession>(sessionManager.currentSession);
  
  // Decide initial view mode
  const [viewMode, setViewMode] = useState<'welcome' | 'lobby' | 'join'>('welcome');
  const [joinCodeInput, setJoinCodeInput] = useState(initialCode || '');
  const [customHostCode, setCustomHostCode] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [activeTab, setActiveTab] = useState<'roster' | 'synergy' | 'personal_quest'>('roster');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [joinError, setJoinError] = useState<string | null>(null);
  const [isJoining, setIsJoining] = useState(false);

  const isTh = language === 'th';

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(prev => prev === msg ? null : prev);
    }, 3500);
  };

  // Sync with session manager
  useEffect(() => {
    const unsubscribe = sessionManager.subscribe((newSession) => {
      setSession(newSession);
    });
    return unsubscribe;
  }, [sessionManager]);

  // Adjust view mode upon opening
  useEffect(() => {
    if (isOpen) {
      if (initialCode) {
        setJoinCodeInput(initialCode.toUpperCase());
        setViewMode('join');
      } else if (sessionManager.partyCode || sessionManager.currentSession.partyCode) {
        setViewMode('lobby');
      } else {
        setViewMode('welcome');
      }
    }
  }, [isOpen, initialCode, sessionManager]);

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

  const handleCreateNewParty = async (forcedCode?: string) => {
    soundManager.playClick();
    setIsJoining(true);
    setJoinError(null);
    try {
      const codeToRequest = forcedCode || (customHostCode.trim() ? customHostCode.trim().toUpperCase() : undefined);
      const newSession = await sessionManager.createParty(player, codeToRequest);
      setSession(newSession);
      setViewMode('lobby');
      soundManager.playLevelUp();
      showToast(isTh 
        ? `🎉 สร้างรหัสปาร์ตี้ ${newSession.partyCode} สำเร็จ!` 
        : `🎉 Party Room ${newSession.partyCode} Created!`);
      
      // Auto copy for convenience
      if (newSession.partyCode && typeof navigator !== 'undefined' && navigator.clipboard) {
        navigator.clipboard.writeText(newSession.partyCode).catch(() => {});
      }
    } catch (err: any) {
      setJoinError(err?.message || (isTh ? 'ไม่สามารถสร้างห้องปาร์ตี้ได้ กรุณาลองใหม่อีกครั้ง' : 'Failed to create party room'));
    } finally {
      setIsJoining(false);
    }
  };

  const copyToClipboard = (text: string) => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => {
          legacyFallbackCopy(text);
        });
      } else {
        legacyFallbackCopy(text);
      }
    } catch {
      legacyFallbackCopy(text);
    }
  };

  const legacyFallbackCopy = (text: string) => {
    try {
      const el = document.createElement('textarea');
      el.value = text;
      el.setAttribute('readonly', '');
      el.style.position = 'absolute';
      el.style.left = '-9999px';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    } catch {}
  };

  const handleJoinParty = async () => {
    let raw = joinCodeInput.trim().toUpperCase();
    if (!raw) return;

    // Handle full URLs or query params pasted by user
    if (raw.includes('PARTY=')) {
      raw = raw.split('PARTY=')[1].split('&')[0];
    } else if (raw.includes('ROOM=')) {
      raw = raw.split('ROOM=')[1].split('&')[0];
    }
    raw = raw.replace(/["']/g, '').trim();

    soundManager.playClick();
    setIsJoining(true);
    setJoinError(null);
    try {
      const res = await sessionManager.joinParty(raw, player);
      if (res.success) {
        soundManager.playLevelUp();
        setViewMode('lobby');
        showToast(isTh ? '🎉 เข้าร่วมห้องปาร์ตี้สำเร็จแล้ว!' : '🎉 Successfully joined party room!');
      } else {
        setJoinError(res.error || (isTh ? 'ไม่พบห้องหรือรหัสไม่ถูกต้อง กรุณาตรวจสอบรหัสห้องอีกครั้ง' : 'Party room not found. Please double check the code.'));
      }
    } catch (err: any) {
      setJoinError(err?.message || (isTh ? 'เกิดข้อผิดพลาดในการเชื่อมต่อ' : 'Connection error'));
    } finally {
      setIsJoining(false);
    }
  };

  const handleCopyCode = () => {
    soundManager.playClick();
    const code = session.partyCode || sessionManager.partyCode;
    if (code) {
      copyToClipboard(code);
      setCopiedCode(true);
      showToast(isTh ? `📋 คัดลอกรหัส ${code} เรียบร้อยแล้ว!` : `📋 Copied code ${code} to clipboard!`);
      setTimeout(() => setCopiedCode(false), 2500);
    }
  };

  const handleCopyLink = () => {
    soundManager.playClick();
    const code = session.partyCode || sessionManager.partyCode;
    if (code && typeof window !== 'undefined') {
      const inviteUrl = `${window.location.origin}${window.location.pathname}?party=${encodeURIComponent(code)}`;
      copyToClipboard(inviteUrl);
      setCopiedLink(true);
      showToast(isTh ? '🔗 คัดลอกลิงก์ชวนเพื่อนเรียบร้อย! ส่งให้เพื่อนเปิดในเบราว์เซอร์ได้เลย' : '🔗 Invite link copied to clipboard!');
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleStartAdventure = () => {
    soundManager.playAttack();
    onStartOnlineAdventure(session);
    onClose();
  };

  const activePartyCode = session.partyCode || sessionManager.partyCode;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-sm animate-fade-in select-none">
      <div className="relative w-full max-w-4xl max-h-[92vh] flex flex-col bg-[#140c07] border-4 border-[#3a1d0d] shadow-[0_0_50px_rgba(0,0,0,0.95)] pixel-box-wood overflow-hidden text-stone-200">
        {/* Pixel Rivets */}
        <div className="pixel-rivet absolute top-2 left-2 z-20" />
        <div className="pixel-rivet absolute top-2 right-2 z-20" />
        <div className="pixel-rivet absolute bottom-2 left-2 z-20" />
        <div className="pixel-rivet absolute bottom-2 right-2 z-20" />

        {/* Header Bar */}
        <div className="px-5 py-3 border-b-2 border-[#3a1d0d] bg-gradient-to-r from-[#2c1307] via-[#481c08] to-[#2c1307] flex items-center justify-between">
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
                  ? 'สร้างรหัสปาร์ตี้ หรือใส่รหัสเพื่อนเพื่อร่วมเดินทางและชี้ชะตาเอเธอร์เรียด้วยกัน' 
                  : 'Generate a party code or enter a friend\'s code to explore and decide Aetheria\'s fate together.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => { soundManager.playClick(); onClose(); }}
              className="p-1.5 bg-stone-900 border-2 border-stone-700 hover:border-red-500 text-stone-400 hover:text-red-400 transition cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Toast Notification Banner */}
        {toastMessage && (
          <div className="px-5 py-2 bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-950 border-b border-emerald-500 text-emerald-200 text-xs font-pixel flex items-center justify-between animate-fade-in shadow-inner">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{toastMessage}</span>
            </div>
            <button 
              onClick={() => setToastMessage(null)} 
              className="text-emerald-400 hover:text-white text-xs ml-2 cursor-pointer font-bold"
            >
              ✕
            </button>
          </div>
        )}

        {/* Party Code & Connection HUD */}
        <div className="px-5 py-2.5 bg-[#1a0c06] border-b border-[#3a1d0d] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 font-mono">
            <span className="text-stone-400 font-pixel">{isTh ? 'รหัสปาร์ตี้:' : 'PARTY CODE:'}</span>
            {activePartyCode ? (
              <div className="flex items-center gap-1.5 bg-[#2a1309] border-2 border-amber-500/90 px-3 py-1 shadow-[0_0_12px_rgba(245,158,11,0.3)]">
                <span className="text-amber-300 font-pixel font-bold tracking-widest text-sm sm:text-base">
                  {activePartyCode}
                </span>
                <button
                  onClick={handleCopyCode}
                  className="p-1 text-stone-400 hover:text-amber-300 transition cursor-pointer active:scale-95"
                  title={isTh ? "คัดลอกรหัสปาร์ตี้" : "Copy Party Code"}
                >
                  {copiedCode ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
                <button
                  onClick={handleCopyLink}
                  className="p-1 text-stone-400 hover:text-amber-300 transition cursor-pointer active:scale-95"
                  title={isTh ? "คัดลอกลิงก์ชวนเพื่อน" : "Copy Invite Link"}
                >
                  {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
                </button>
                {isHost && (
                  <button
                    onClick={() => handleCreateNewParty()}
                    disabled={isJoining}
                    className="p-1 text-stone-400 hover:text-amber-300 transition cursor-pointer active:scale-95 ml-1"
                    title={isTh ? "สุ่มรหัสห้องใหม่" : "Regenerate Room Code"}
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isJoining ? 'animate-spin text-amber-400' : ''}`} />
                  </button>
                )}
              </div>
            ) : (
              <button
                onClick={() => handleCreateNewParty()}
                disabled={isJoining}
                className="px-3.5 py-1 bg-gradient-to-b from-amber-500 via-amber-600 to-amber-700 hover:from-amber-400 hover:to-amber-600 text-stone-950 font-pixel font-bold text-xs border-2 border-amber-300 flex items-center gap-1.5 shadow-[0_0_15px_rgba(245,158,11,0.4)] active:scale-95 transition cursor-pointer"
              >
                <Dices className="w-4 h-4" />
                <span>{isJoining ? (isTh ? 'กำลังสร้างรหัส...' : 'Generating...') : (isTh ? '🎲 สร้างรหัสปาร์ตี้เดี๋ยวนี้' : '🎲 Generate Party Code')}</span>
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
          <div className="mx-5 my-2 p-2.5 bg-red-950/90 border-2 border-red-500 text-red-200 text-xs font-pixel flex items-center justify-between shadow">
            <span>⚠️ {joinError}</span>
            <button onClick={() => setJoinError(null)} className="text-red-400 hover:text-white text-xs ml-2 cursor-pointer font-bold">✕</button>
          </div>
        )}

        {/* Navigation Tabs (if in Lobby) */}
        {viewMode === 'lobby' && (
          <div className="flex border-b-2 border-[#3a1d0d] bg-[#120703]">
            <button
              onClick={() => { soundManager.playClick(); setActiveTab('roster'); }}
              className={`px-4 py-2 font-pixel text-xs sm:text-sm flex items-center gap-2 border-b-2 cursor-pointer ${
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
              className={`px-4 py-2 font-pixel text-xs sm:text-sm flex items-center gap-2 border-b-2 cursor-pointer ${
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
              className={`px-4 py-2 font-pixel text-xs sm:text-sm flex items-center gap-2 border-b-2 cursor-pointer ${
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
                onClick={() => setViewMode('join')}
                className="px-2.5 py-1 text-[11px] font-pixel text-amber-300 border border-amber-700/60 hover:bg-[#2c1307] cursor-pointer"
              >
                {isTh ? '🔑 ใส่รหัสเพื่อเข้าร่วม' : '🔑 Enter Code to Join'}
              </button>
              <button
                onClick={() => setViewMode('welcome')}
                className="px-2 py-1 text-[11px] font-pixel text-stone-400 border border-stone-700 hover:bg-[#2c1307] cursor-pointer"
                title={isTh ? "เปลี่ยนหรือสร้างห้องใหม่" : "Switch or Create Room"}
              >
                {isTh ? '🔄 เลือกห้อง' : '🔄 Options'}
              </button>
            </div>
          </div>
        )}

        {/* Main Body */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
          {viewMode === 'welcome' ? (
            /* Welcome / Setup Selection Screen */
            <div className="py-2 flex flex-col items-center gap-5 max-w-2xl mx-auto w-full">
              <div className="text-center">
                <h4 className="font-pixel text-lg sm:text-xl text-amber-300 font-bold mb-1">
                  {isTh ? 'ยินดีต้อนรับสู่ระบบปาร์ตี้ออนไลน์' : 'WELCOME TO CO-OP MULTIPLAYER'}
                </h4>
                <p className="text-xs sm:text-sm text-stone-300 font-serif">
                  {isTh 
                    ? 'เลือกสร้างห้องใหม่เพื่อเป็นหัวหน้าปาร์ตี้ หรือนำรหัสจากเพื่อนมาใส่เพื่อเข้าร่วม' 
                    : 'Create a new room to host your adventure or enter a friend\'s party code to join.'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                {/* 1. Host Card */}
                <div className="p-5 bg-[#1b0d06] border-2 border-amber-500/80 shadow-[0_0_20px_rgba(245,158,11,0.15)] flex flex-col justify-between gap-4 relative group hover:border-amber-400 transition">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 bg-amber-950 border border-amber-500 flex items-center justify-center text-amber-300">
                      <Crown className="w-5 h-5" />
                    </div>
                    <div>
                      <h5 className="font-pixel text-sm text-amber-200 font-bold">
                        {isTh ? '👑 1. สร้างปาร์ตี้ใหม่ (HOST)' : '👑 1. CREATE PARTY (HOST)'}
                      </h5>
                      <span className="text-[10px] text-stone-400 font-mono">
                        {isTh ? 'คุณจะเป็นหัวหน้าห้อง' : 'You are party leader'}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-stone-300 font-serif leading-relaxed">
                    {isTh 
                      ? 'กดปุ่มเพื่อรับรหัสปาร์ตี้ทันที ระบบจะสร้างห้องและเปิดทางให้เพื่อนสูงสุด 5 คนเข้าร่วมผจญภัยในโลกของคุณ'
                      : 'Generate a party room code instantly. Up to 5 players can join and share world story progression.'}
                  </p>

                  <div className="flex flex-col gap-2 pt-2 border-t border-[#3a1d0d]">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={customHostCode}
                        onChange={(e) => setCustomHostCode(e.target.value.toUpperCase())}
                        placeholder={isTh ? "รหัสห้องเอง (ไม่บังคับ)" : "Custom code (optional)"}
                        maxLength={10}
                        className="flex-1 py-1 px-2.5 bg-[#0e0502] border border-stone-700 font-pixel text-xs text-amber-300 uppercase outline-none focus:border-amber-400"
                      />
                    </div>
                    <button
                      onClick={() => handleCreateNewParty()}
                      disabled={isJoining}
                      className="w-full py-2.5 bg-gradient-to-b from-amber-500 via-amber-600 to-amber-700 hover:from-amber-400 hover:to-amber-600 text-stone-950 font-pixel font-bold text-xs sm:text-sm border-2 border-amber-300 shadow-lg flex items-center justify-center gap-2 active:scale-95 transition cursor-pointer disabled:opacity-50"
                    >
                      <Dices className="w-4 h-4" />
                      <span>{isJoining ? (isTh ? 'กำลังสร้างรหัส...' : 'Generating...') : (isTh ? '🎲 สร้างรหัสปาร์ตี้ทันที' : '🎲 Generate Party Code Now')}</span>
                    </button>
                  </div>
                </div>

                {/* 2. Join Card */}
                <div className="p-5 bg-[#170c06] border-2 border-[#3a1d0d] flex flex-col justify-between gap-4 relative hover:border-amber-600/70 transition">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 bg-blue-950 border border-blue-500 flex items-center justify-center text-blue-300">
                      <LogIn className="w-5 h-5" />
                    </div>
                    <div>
                      <h5 className="font-pixel text-sm text-blue-200 font-bold">
                        {isTh ? '🔑 2. เข้าร่วมด้วยรหัส (JOIN)' : '🔑 2. JOIN WITH CODE'}
                      </h5>
                      <span className="text-[10px] text-stone-400 font-mono">
                        {isTh ? 'เข้าร่วมห้องของเพื่อน' : 'Connect to existing room'}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-stone-300 font-serif leading-relaxed">
                    {isTh 
                      ? 'เพื่อนของคุณสร้างห้องแล้ว? นำรหัส 8 หลักที่เพื่อนส่งให้มากรอกเพื่อร่วมเดินทางไปด้วยกัน'
                      : 'Friend already hosting? Enter their party room code to connect to their adventure.'}
                  </p>

                  <div className="flex flex-col gap-2 pt-2 border-t border-[#3a1d0d]">
                    <button
                      onClick={() => setViewMode('join')}
                      className="w-full py-2.5 bg-stone-900 hover:bg-stone-800 text-amber-300 font-pixel font-bold text-xs sm:text-sm border-2 border-amber-700/80 shadow flex items-center justify-center gap-2 active:scale-95 transition cursor-pointer"
                    >
                      <LogIn className="w-4 h-4 text-amber-400" />
                      <span>{isTh ? 'กรอกรหัสปาร์ตี้เพื่อน' : 'Enter Party Code'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {activePartyCode && (
                <div className="w-full text-center mt-2">
                  <button
                    onClick={() => setViewMode('lobby')}
                    className="px-4 py-2 bg-stone-900 text-stone-300 hover:text-amber-300 text-xs font-pixel border border-stone-700 cursor-pointer"
                  >
                    {isTh ? `⬅️ กลับสู่ห้องปัจจุบัน (${activePartyCode})` : `⬅️ Return to current room (${activePartyCode})`}
                  </button>
                </div>
              )}
            </div>
          ) : viewMode === 'join' ? (
            /* Join Room Screen */
            <div className="p-6 bg-[#180b05] border-2 border-[#3a1d0d] flex flex-col items-center gap-4 max-w-md mx-auto text-center my-4 w-full">
              <h4 className="font-pixel text-base sm:text-lg text-amber-300 font-bold">
                {isTh ? 'กรอกรหัสปาร์ตี้ของเพื่อน' : 'ENTER PARTY CODE'}
              </h4>
              <p className="text-xs text-stone-300 font-serif">
                {isTh 
                  ? 'ใส่รหัสปาร์ตี้ (เช่น AETH-4819) ที่หัวหน้าปาร์ตี้ส่งให้ เพื่อเชื่อมต่อเข้าสู่การผจญภัยเดียวกัน' 
                  : 'Enter the party room code provided by your party leader to join their adventure.'}
              </p>
              <input
                type="text"
                value={joinCodeInput}
                onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleJoinParty();
                }}
                placeholder="AETH-XXXX"
                maxLength={12}
                autoFocus
                className="w-full text-center py-3 px-4 bg-[#0e0502] border-2 border-amber-600 font-pixel text-xl text-amber-300 uppercase tracking-widest outline-none focus:border-amber-400 shadow-inner"
              />
              <div className="flex gap-3 w-full">
                <button
                  onClick={() => setViewMode(activePartyCode ? 'lobby' : 'welcome')}
                  className="flex-1 py-2.5 bg-stone-800 hover:bg-stone-700 text-stone-300 font-pixel text-xs border border-stone-600 cursor-pointer"
                >
                  {isTh ? 'ยกเลิก' : 'Cancel'}
                </button>
                <button
                  onClick={handleJoinParty}
                  disabled={isJoining || !joinCodeInput.trim()}
                  className="flex-1 py-2.5 bg-gradient-to-b from-amber-600 to-amber-800 hover:from-amber-500 hover:to-amber-700 text-stone-950 font-pixel font-bold text-xs border border-amber-300 shadow cursor-pointer disabled:opacity-50"
                >
                  {isJoining ? (isTh ? 'กำลังเชื่อมต่อ...' : 'Connecting...') : (isTh ? '🚀 เข้าร่วมปาร์ตี้' : '🚀 Join Party')}
                </button>
              </div>
            </div>
          ) : activeTab === 'roster' ? (
            /* 5 Player Slots Grid */
            <div className="flex flex-col gap-3">
              {/* If no code yet, prominent creation banner */}
              {!activePartyCode && (
                <div className="p-4 bg-gradient-to-r from-amber-950/90 via-[#2a1309] to-amber-950/90 border-2 border-amber-500 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
                  <div>
                    <div className="font-pixel text-amber-300 font-bold text-sm flex items-center justify-center sm:justify-start gap-2">
                      <Crown className="w-4 h-4 text-amber-400" />
                      <span>{isTh ? 'คุณยังไม่มีรหัสปาร์ตี้สำหรับแชร์ให้เพื่อน' : 'No Active Party Code'}</span>
                    </div>
                    <p className="text-xs text-stone-300 font-serif mt-1">
                      {isTh 
                        ? 'กดปุ่มสร้างรหัสปาร์ตี้เพื่อเปิดห้องและส่งรหัสให้เพื่อนเข้าร่วมได้ทันที' 
                        : 'Click to generate a party code and invite up to 5 friends.'}
                    </p>
                  </div>
                  <button
                    onClick={() => handleCreateNewParty()}
                    disabled={isJoining}
                    className="px-5 py-2.5 bg-gradient-to-b from-amber-500 to-amber-700 hover:from-amber-400 hover:to-amber-600 text-stone-950 font-pixel font-bold text-xs border-2 border-amber-300 shadow flex items-center gap-2 whitespace-nowrap active:scale-95 cursor-pointer disabled:opacity-50"
                  >
                    <Dices className="w-4 h-4" />
                    <span>{isJoining ? (isTh ? 'กำลังสร้างรหัส...' : 'Generating...') : (isTh ? '🎲 สร้างรหัสปาร์ตี้เดี๋ยวนี้' : '🎲 Generate Code Now')}</span>
                  </button>
                </div>
              )}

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
                            Lvl {p.character?.level ?? 1} • {p.character?.raceId ?? 'human'} {p.character?.classId ?? 'fighter'}
                          </span>
                        </div>

                        {/* Stat snippet */}
                        <div className="p-1.5 bg-[#120703] border border-[#30160a] text-[10px] font-mono grid grid-cols-2 gap-1 text-center">
                          <span className="text-red-400">HP {p.character?.hp ?? 30}/{p.character?.maxHp ?? 30}</span>
                          <span className="text-cyan-400">MP {p.character?.mp ?? 10}/{p.character?.maxMp ?? 10}</span>
                          <span className="text-stone-300">ATK {p.character?.atk ?? 5}</span>
                          <span className="text-stone-300">AC {p.character?.ac ?? 10}</span>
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
                                className="text-red-400 hover:text-red-200 font-bold px-1 cursor-pointer"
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
            onClick={() => {
              sessionManager.leaveParty();
              setViewMode('welcome');
              showToast(isTh ? 'ออกจากห้องปาร์ตี้เรียบร้อยแล้ว' : 'Left party room');
            }}
            className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-stone-400 hover:text-red-400 font-pixel text-xs border border-stone-700 cursor-pointer"
          >
            {isTh ? '🚪 ออกจากปาร์ตี้ออนไลน์' : 'Leave Party'}
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={handleStartAdventure}
              className="px-6 py-2.5 bg-gradient-to-b from-amber-500 to-amber-700 hover:from-amber-400 hover:to-amber-600 text-stone-950 font-pixel text-xs sm:text-sm font-bold border-2 border-amber-300 shadow-xl flex items-center gap-2 cursor-pointer active:scale-95 transition"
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
