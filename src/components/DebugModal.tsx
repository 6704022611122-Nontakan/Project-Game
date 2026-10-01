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
      <div className="w-full max-w-3xl bg-slate-950 rounded-2xl border-2 border-amber-500/70 shadow-2xl flex flex-col max-h-[85vh] overflow-hidden text-xs">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-amber-600/30 bg-slate-900">
          <div className="flex items-center gap-2 text-amber-300 font-bold">
            <Bug className="w-4 h-4 text-amber-400" />
            <span>STORY STATE MACHINE & ENGINE DEBUGGER</span>
          </div>
          <button
            onClick={() => { soundManager.playClick(); onClose(); }}
            className="p-1 rounded text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-5 flex flex-col gap-4 overflow-y-auto text-slate-300">
          {/* Quick Cheats Bar */}
          <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-lg bg-slate-900 border border-slate-800">
            <span className="text-[11px] text-amber-400 font-bold uppercase mr-1">Debug Actions:</span>
            <button
              onClick={() => { soundManager.playClick(); onFullHeal(); }}
              className="px-2.5 py-1 rounded bg-emerald-950 border border-emerald-600 text-emerald-200 hover:bg-emerald-900 transition flex items-center gap-1"
            >
              <HeartHandshake className="w-3.5 h-3.5" /> Full Heal (HP/MP)
            </button>
            <button
              onClick={() => { soundManager.playClick(); onAddGold(100); }}
              className="px-2.5 py-1 rounded bg-amber-950 border border-amber-600 text-amber-200 hover:bg-amber-900 transition flex items-center gap-1"
            >
              <Coins className="w-3.5 h-3.5" /> +100 Gold
            </button>
          </div>

          {/* Current Node Inspection */}
          <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 flex flex-col gap-1.5">
            <div className="text-amber-400 font-bold uppercase">Current Story Node:</div>
            <div className="grid grid-cols-2 gap-2 text-slate-300">
              <div>Node ID: <strong className="text-cyan-300">{gameState.currentNodeId}</strong></div>
              <div>Scene Name: <strong>{currentNode?.sceneNameEn}</strong></div>
              <div>Act / Chapter: <strong>{currentNode?.act} / {currentNode?.chapter}</strong></div>
              <div>Background: <strong>{currentNode?.background}</strong></div>
              <div>BGM Mood: <strong>{currentNode?.bgmMood}</strong></div>
              <div>Weather: <strong>{currentNode?.weather || 'none'}</strong></div>
            </div>
          </div>

          {/* Consumed Choices List */}
          <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 flex flex-col gap-1.5">
            <div className="text-amber-400 font-bold uppercase">
              Consumed Choices ({gameState.consumedChoiceIds.length}):
            </div>
            <div className="flex flex-wrap gap-1 text-[11px]">
              {gameState.consumedChoiceIds.length === 0 ? (
                <span className="text-slate-500">None yet</span>
              ) : (
                gameState.consumedChoiceIds.map(id => (
                  <span key={id} className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300">
                    {id}
                  </span>
                ))
              )}
            </div>
          </div>

          {/* Active Story Flags */}
          <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 flex flex-col gap-1.5">
            <div className="text-amber-400 font-bold uppercase">Story Flags:</div>
            <pre className="p-2 rounded bg-black/80 text-[10px] text-emerald-400 overflow-x-auto max-h-24">
              {JSON.stringify(gameState.storyFlags, null, 2)}
            </pre>
          </div>

          {/* Jump to Story Scenes */}
          <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 flex flex-col gap-2">
            <div className="text-amber-400 font-bold uppercase flex items-center gap-1">
              <FastForward className="w-3.5 h-3.5" />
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
                  className={`p-2 rounded border text-left truncate transition ${
                    nodeId === gameState.currentNodeId
                      ? 'bg-amber-950 border-amber-500 text-amber-200 font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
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
