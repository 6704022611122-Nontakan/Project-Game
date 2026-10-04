import React from 'react';
import { GameSaveData, Language } from '../types/game';
import { STORY_GRAPH } from '../data/storyGraph';
import { translations } from '../localization/translations';
import { soundManager } from '../audio/audioManager';
import { X, Wrench, Bug, FastForward, HeartHandshake, Coins } from 'lucide-react';

interface DebugModalProps {
  gameState: GameSaveData;
  language: Language;
  onClose: () => void;
  onJumpToNode: (nodeId: string) => void;
  onAddGold: (amount: number) => void;
  onFullHeal: () => void;
}

export const DebugModal: React.FC<DebugModalProps> = ({
  gameState,
  language,
  onClose,
  onJumpToNode,
  onAddGold,
  onFullHeal
}) => {
  const currentNode = STORY_GRAPH[gameState.currentNodeId];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-sm animate-fade-in font-mono">
      <div className="w-full max-w-3xl pixel-box-wood border-4 border-[#120803] shadow-2xl flex flex-col max-h-[88vh] overflow-hidden text-xs relative">
        <div className="pixel-rivet absolute top-2 left-2 z-10" />
        <div className="pixel-rivet absolute top-2 right-2 z-10" />
        <div className="pixel-rivet absolute bottom-2 left-2 z-10" />
        <div className="pixel-rivet absolute bottom-2 right-2 z-10" />

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b-2 border-[#452814] bg-[#1a0e07] shrink-0">
          <div className="flex items-center gap-2 text-amber-300 font-bold font-pixel">
            <Bug className="w-4 h-4 text-amber-400" />
            <span className="text-xs">✦ ARCANE RUNIC ENGINE & DEBUGGER ✦</span>
          </div>
          <button
            onClick={() => { soundManager.playClick(); onClose(); }}
            className="p-1 bg-[#120803] border border-[#452814] text-stone-400 hover:text-white hover:border-red-500 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-5 flex flex-col gap-4 overflow-y-auto text-stone-300">
          {/* Quick Cheats Bar */}
          <div className="flex flex-wrap items-center gap-2 p-2.5 bg-[#140a04] border border-[#452814]">
            <span className="text-[11px] text-amber-400 font-bold uppercase mr-1 font-pixel">Debug Actions:</span>
            <button
              onClick={() => { soundManager.playClick(); onFullHeal(); }}
              className="px-2.5 py-1 pixel-btn-green text-emerald-100 hover:brightness-110 transition flex items-center gap-1 font-pixel text-[10px]"
            >
              <HeartHandshake className="w-3.5 h-3.5" /> Full Heal (HP/MP)
            </button>
            <button
              onClick={() => { soundManager.playClick(); onAddGold(100); }}
              className="px-2.5 py-1 pixel-btn-gold text-amber-950 font-bold transition flex items-center gap-1 font-pixel text-[10px]"
            >
              <Coins className="w-3.5 h-3.5" /> +100 Gold
            </button>
          </div>

          {/* Current Node Inspection */}
          <div className="p-3 bg-[#140a04] border border-[#452814] flex flex-col gap-1.5">
            <div className="text-amber-400 font-bold uppercase font-pixel text-[11px]">Current Story Node:</div>
            <div className="grid grid-cols-2 gap-2 text-stone-300">
              <div>Node ID: <strong className="text-amber-200">{gameState.currentNodeId}</strong></div>
              <div>Scene Name: <strong>{currentNode?.sceneNameEn}</strong></div>
              <div>Act / Chapter: <strong>{currentNode?.act} / {currentNode?.chapter}</strong></div>
              <div>Background: <strong>{currentNode?.background}</strong></div>
              <div>BGM Mood: <strong>{currentNode?.bgmMood}</strong></div>
              <div>Weather: <strong>{currentNode?.weather || 'none'}</strong></div>
            </div>
          </div>

          {/* Consumed Choices List */}
          <div className="p-3 bg-[#140a04] border border-[#452814] flex flex-col gap-1.5">
            <div className="text-amber-400 font-bold uppercase font-pixel text-[11px]">
              Consumed Choices ({gameState.consumedChoiceIds.length}):
            </div>
            <div className="flex flex-wrap gap-1 text-[11px]">
              {gameState.consumedChoiceIds.length === 0 ? (
                <span className="text-stone-500">None yet</span>
              ) : (
                gameState.consumedChoiceIds.map(id => (
                  <span key={id} className="px-1.5 py-0.5 bg-[#1e0f06] border border-[#452814] text-stone-300 font-mono text-[10px]">
                    {id}
                  </span>
                ))
              )}
            </div>
          </div>

          {/* Active Story Flags */}
          <div className="p-3 bg-[#140a04] border border-[#452814] flex flex-col gap-1.5">
            <div className="text-amber-400 font-bold uppercase font-pixel text-[11px]">Story Flags:</div>
            <pre className="p-2 bg-[#0c0502] border border-[#301b0e] text-[10px] text-amber-300 overflow-x-auto max-h-24">
              {JSON.stringify(gameState.storyFlags, null, 2)}
            </pre>
          </div>

          {/* Jump to Story Scenes */}
          <div className="p-3 bg-[#140a04] border border-[#452814] flex flex-col gap-2">
            <div className="text-amber-400 font-bold uppercase flex items-center gap-1 font-pixel text-[11px]">
              <FastForward className="w-3.5 h-3.5 text-amber-400" />
              <span>Teleport / Jump to Scene:</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {Object.keys(STORY_GRAPH).map(nodeId => (
                <button
                  key={nodeId}
                  onClick={() => {
                    soundManager.playClick();
                    onJumpToNode(nodeId);
                    onClose();
                  }}
                  className={`p-2 border text-left truncate transition ${
                    nodeId === gameState.currentNodeId
                      ? 'bg-amber-900/80 border-amber-400 text-amber-100 font-bold'
                      : 'bg-[#1b0d06] border-[#452814] text-stone-300 hover:border-amber-600'
                  }`}
                >
                  {nodeId}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
