/**
 * Chronicles of Aetheria - Delayed Consequence Engine
 * Phase 8: Long-term Branching Outcomes, Time-delayed Events & Non-duplicating Triggers
 */

import { GameSaveData, Item } from '../types/game';
import { GAME_ITEMS } from '../data/items';
import { WorldStateEngine } from './worldStateEngine';
import { 
  DelayedConsequence, 
  DelayedConsequenceTriggerType, 
  PlayerLegacyDecision 
} from '../types/worldState';

export interface TriggeredConsequenceReport {
  id: string;
  titleEn: string;
  titleTh: string;
  narrativeEn: string;
  narrativeTh: string;
  goldDelta?: number;
  xpDelta?: number;
  itemsReceived?: string[];
}

export class DelayedConsequenceEngine {
  /**
   * Registers a new delayed consequence into the player's persistent world state.
   * If a consequence with the same ID already exists, it will not duplicate.
   */
  public static registerConsequence(
    saveData: GameSaveData,
    consequence: DelayedConsequence
  ): GameSaveData {
    const ws = WorldStateEngine.ensureWorldState(saveData);
    const existingList = ws.delayedConsequences || [];
    
    if (existingList.some(c => c.id === consequence.id)) {
      return saveData; // Already registered
    }

    const updatedList = [
      ...existingList,
      {
        ...consequence,
        currentProgress: consequence.currentProgress || 0,
        status: 'pending' as const,
        createdTimestamp: consequence.createdTimestamp || Date.now()
      }
    ];

    return {
      ...saveData,
      worldState: {
        ...ws,
        delayedConsequences: updatedList
      }
    };
  }

  /**
   * Advances progress on all pending delayed consequences of a given trigger type.
   * Resolves any consequence whose target threshold is met, applying rewards, penalties,
   * story flags, and legacy history records idempotently.
   */
  public static advanceProgress(
    saveData: GameSaveData,
    triggerType: DelayedConsequenceTriggerType,
    progressDelta: number = 1
  ): {
    updatedState: GameSaveData;
    triggeredReports: TriggeredConsequenceReport[];
  } {
    const ws = WorldStateEngine.ensureWorldState(saveData);
    const consequences = ws.delayedConsequences || [];
    if (consequences.length === 0) {
      return { updatedState: saveData, triggeredReports: [] };
    }

    let nextState = { ...saveData };
    let nextWs = { ...ws };
    const triggeredReports: TriggeredConsequenceReport[] = [];
    const updatedConsequences: DelayedConsequence[] = [];

    for (const dc of consequences) {
      if (dc.status !== 'pending' || dc.triggerType !== triggerType) {
        updatedConsequences.push(dc);
        continue;
      }

      const newProgress = dc.currentProgress + progressDelta;

      if (newProgress >= dc.targetThreshold) {
        // Consequence Triggered!
        const outcome = dc.outcome;
        const itemsReceived: string[] = [];

        // 1. Gold Delta
        if (outcome.goldDelta) {
          nextState.player = {
            ...nextState.player,
            gold: Math.max(0, nextState.player.gold + outcome.goldDelta)
          };
        }

        // 2. XP Delta
        if (outcome.xpDelta) {
          nextState.player = {
            ...nextState.player,
            xp: nextState.player.xp + outcome.xpDelta
          };
        }

        // 3. Item Rewards
        if (outcome.itemRewards && outcome.itemRewards.length > 0) {
          const updatedInv = [...nextState.inventory];
          for (const rewardId of outcome.itemRewards) {
            const itemDef = GAME_ITEMS[rewardId];
            if (itemDef) {
              const existingIdx = updatedInv.findIndex(i => i.id === rewardId);
              if (existingIdx !== -1 && itemDef.type === 'consumable') {
                updatedInv[existingIdx] = {
                  ...updatedInv[existingIdx],
                  quantity: (updatedInv[existingIdx].quantity || 1) + 1
                };
              } else {
                updatedInv.push({ ...itemDef, quantity: 1 });
              }
              itemsReceived.push(rewardId);
            }
          }
          nextState.inventory = updatedInv;
        }

        // 4. Item Penalties
        if (outcome.itemPenalties && outcome.itemPenalties.length > 0) {
          const updatedInv = [...nextState.inventory];
          for (const penId of outcome.itemPenalties) {
            const existingIdx = updatedInv.findIndex(i => i.id === penId);
            if (existingIdx !== -1) {
              const currQty = updatedInv[existingIdx].quantity || 1;
              if (currQty > 1) {
                updatedInv[existingIdx] = { ...updatedInv[existingIdx], quantity: currQty - 1 };
              } else {
                updatedInv.splice(existingIdx, 1);
              }
            }
          }
          nextState.inventory = updatedInv;
        }

        // 5. Reputation Deltas
        if (outcome.reputationDeltas) {
          const nextRep = { ...nextState.reputation };
          for (const [facKey, delta] of Object.entries(outcome.reputationDeltas)) {
            nextRep[facKey] = (nextRep[facKey] || 0) + delta;
          }
          nextState.reputation = nextRep;
        }

        // 6. World State Mutations
        if (outcome.worldStateMutations) {
          const mut = outcome.worldStateMutations;
          if (mut.villageStatus) {
            nextWs.villageStatus = mut.villageStatus;
          }
          if (mut.corruptionDelta) {
            nextWs.corruptionLevel = Math.max(0, Math.min(100, nextWs.corruptionLevel + mut.corruptionDelta));
          }
          if (mut.npcStatusUpdate && nextWs.npcRoster[mut.npcStatusUpdate.npcId]) {
            const currentNpc = nextWs.npcRoster[mut.npcStatusUpdate.npcId];
            nextWs.npcRoster[mut.npcStatusUpdate.npcId] = {
              ...currentNpc,
              status: mut.npcStatusUpdate.status,
              locationEn: mut.npcStatusUpdate.locationEn || currentNpc.locationEn,
              locationTh: mut.npcStatusUpdate.locationTh || currentNpc.locationTh
            };
          }
          if (mut.unlockedLocationId && !nextState.unlockedLocations.includes(mut.unlockedLocationId)) {
            nextState.unlockedLocations = [...nextState.unlockedLocations, mut.unlockedLocationId];
          }
          if (mut.unlockedShortcutId && !nextWs.unlockedShortcuts.includes(mut.unlockedShortcutId)) {
            nextWs.unlockedShortcuts = [...nextWs.unlockedShortcuts, mut.unlockedShortcutId];
          }
        }

        // 7. Story Flag Deltas
        if (outcome.storyFlagDeltas) {
          nextState.storyFlags = {
            ...nextState.storyFlags,
            ...outcome.storyFlagDeltas
          };
        }

        // 8. Record Legacy History
        const legacyDecision: PlayerLegacyDecision = {
          id: `legacy_consequence_${dc.id}`,
          titleEn: dc.titleEn,
          titleTh: dc.titleTh,
          choiceEn: 'Delayed Consequence Resolved',
          choiceTh: 'ผลกระทบระยะยาวแสดงผล',
          consequenceEn: outcome.narrativeEn,
          consequenceTh: outcome.narrativeTh,
          timestamp: Date.now()
        };
        nextWs.playerDecisions = [
          ...nextWs.playerDecisions.filter(d => d.id !== legacyDecision.id),
          legacyDecision
        ];

        // 9. Mark Consequence as Resolved (Guaranteed never to trigger again)
        updatedConsequences.push({
          ...dc,
          currentProgress: newProgress,
          status: 'resolved',
          triggeredTimestamp: Date.now()
        });

        triggeredReports.push({
          id: dc.id,
          titleEn: dc.titleEn,
          titleTh: dc.titleTh,
          narrativeEn: outcome.narrativeEn,
          narrativeTh: outcome.narrativeTh,
          goldDelta: outcome.goldDelta,
          xpDelta: outcome.xpDelta,
          itemsReceived
        });
      } else {
        // Still pending, increment progress
        updatedConsequences.push({
          ...dc,
          currentProgress: newProgress
        });
      }
    }

    nextWs.delayedConsequences = updatedConsequences;
    nextState.worldState = nextWs;

    return {
      updatedState: nextState,
      triggeredReports
    };
  }
}
