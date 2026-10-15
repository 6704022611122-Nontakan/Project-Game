/**
 * Chronicles of Aetheria - Dynamic DM & Event Director Engine
 * Procedural narrative director, deterministic weighting, anti-repetition cooldowns,
 * adaptive encounter scaling, and seamless integration with the core Choice pipeline.
 */

import { DynamicWorldEvent, DYNAMIC_WORLD_EVENTS, DynamicEventOutcome } from '../data/dynamicEvents';
import {
  DynamicDMContext,
  EventWeightBreakdown,
  EventWeightModifier,
  AdaptiveDifficultyReport,
  DynamicDMDelivery,
  DynamicEventRecord
} from '../types/dynamicDM';
import { GameSaveData, PlayerStats, Companion, Language, StoryChoice } from '../types/game';
import { StageOutcome, StageChoice } from '../types/stage';
import { VoteOption } from '../types/multiplayer';
import { ChoiceResolutionEngine } from './choiceResolutionEngine';
import { StatusEffectEngine } from './statusEffectEngine';
import { CompanionIntelligenceEngine } from './companionIntelligenceEngine';
import { CombatRoleEngine } from './combatRoleEngine';
import { StageEngine } from './stageEngine';
import { WorldStateEngine } from './worldStateEngine';
import { ENEMY_TEMPLATES } from '../data/enemies';

export class DynamicDMEngine {
  private static MAX_RECENT_HISTORY_SIZE = 10;
  private static COOLDOWN_IMMEDIATE_DISTANCE = 1;
  private static COOLDOWN_NEAR_DISTANCE = 2;
  private static COOLDOWN_MID_DISTANCE = 3;

  /**
   * Mulberry32 32-bit deterministic Pseudo-Random Number Generator.
   * Produces strictly reproducible floats in [0, 1) for identical integer seeds.
   */
  public static createDeterministicRNG(seed: number): () => number {
    let s = (seed | 0) + 0x6D2B79F5;
    return () => {
      s = Math.imul(s ^ (s >>> 15), 1 | s);
      s = (s + Math.imul(s ^ (s >>> 7), 61 | s)) ^ s;
      return ((s ^ (s >>> 14)) >>> 0) / 4294967296;
    };
  }

  /**
   * Computes deterministic state seed integer from Campaign Seed + current world context.
   */
  public static computeStateSeed(context: DynamicDMContext): number {
    let hash = (context.campaignSeed || 1337) ^ (context.turnIndex * 31);

    // Hash node ID string or stage ID
    const nodeStr = context.activeStageId || context.currentNodeId || 'root';
    for (let i = 0; i < nodeStr.length; i++) {
      hash = (Math.imul(hash, 37) + nodeStr.charCodeAt(i)) | 0;
    }

    // Mix in context markers
    hash = (hash ^ (context.recentEventHistory.length * 17)) | 0;
    hash = (hash ^ (context.player.level * 43)) | 0;
    hash = (hash ^ (context.worldCorruption * 59)) | 0;
    hash = (hash ^ (Math.round(context.partyHealthRatio * 100) * 71)) | 0;
    if (context.dangerLevel) {
      hash = (hash ^ (context.dangerLevel * 89)) | 0;
    }

    return hash >>> 0;
  }

  /**
   * Builds a normalized DynamicDMContext from full GameSaveData.
   */
  public static buildContextFromGameState(
    gameState: GameSaveData,
    turnIndex: number = 1
  ): DynamicDMContext {
    const totalMaxHp = gameState.player.maxHp +
      gameState.party.reduce((sum, c) => sum + (c.maxHp || 10), 0);
    const totalCurrentHp = Math.max(0, gameState.player.hp) +
      gameState.party.reduce((sum, c) => sum + (c.isDowned ? 0 : Math.max(0, c.hp)), 0);

    const partyHealthRatio = totalMaxHp > 0
      ? Math.max(0, Math.min(1.0, totalCurrentHp / totalMaxHp))
      : 1.0;

    const corruption = gameState.worldState?.corruptionLevel ?? 0;

    // Retrieve or initialize recent event history
    const recentRecords: DynamicEventRecord[] = (gameState.worldState as any)?.recentDynamicEvents ||
      (gameState.recentDynamicEventIds || []).map((id, idx) => ({
        eventId: id,
        timestamp: Date.now() - (idx * 60000),
        turnIndex: Math.max(1, turnIndex - idx),
        contextNodeId: gameState.currentNodeId,
        stageId: gameState.activeStageId
      }));

    // Derive danger level
    const dangerLevel = gameState.activeStageId ? 2 : (corruption > 50 ? 3 : 1);

    const partyRoleComposition = CombatRoleEngine.evaluatePartyRoleComposition([
      gameState.player,
      ...gameState.party
    ]);

    return {
      campaignSeed: gameState.campaignSeed ?? 424242,
      turnIndex,
      currentNodeId: gameState.currentNodeId,
      activeStageId: gameState.activeStageId,
      regionId: gameState.unlockedLocations?.[0] || 'eldermoor',
      player: gameState.player,
      party: gameState.party,
      reputation: gameState.reputation || {},
      quests: gameState.quests || {},
      worldState: gameState.worldState,
      recentEventHistory: recentRecords,
      consumedChoiceIds: gameState.consumedChoiceIds || [],
      partyHealthRatio,
      worldCorruption: corruption,
      dangerLevel,
      partyRoleComposition
    };
  }

  /**
   * Inspectable Adaptive Difficulty Evaluator.
   * Modifies encounter challenge and event selection without inflating hidden player stats.
   */
  public static evaluateAdaptiveDifficulty(context: DynamicDMContext): AdaptiveDifficultyReport {
    const baseDifficulty = 1.0 + (context.player.level * 0.15);
    const reasons: string[] = [`Base Level ${context.player.level} (+${(context.player.level * 0.15).toFixed(2)})`];

    // Party size & companions factor
    const partyPowerFactor = context.party.length * 0.2;
    if (partyPowerFactor > 0) {
      reasons.push(`Party Size ${context.party.length} (+${partyPowerFactor.toFixed(2)})`);
    }

    // Health risk adjustment: if party is battered, ease the pressure
    let healthRiskFactor = 0;
    if (context.partyHealthRatio < 0.35) {
      healthRiskFactor = -0.4;
      reasons.push(`Critical Party Health ${Math.round(context.partyHealthRatio * 100)}% (-0.40)`);
    } else if (context.partyHealthRatio < 0.6) {
      healthRiskFactor = -0.2;
      reasons.push(`Moderate Party Strain ${Math.round(context.partyHealthRatio * 100)}% (-0.20)`);
    } else if (context.partyHealthRatio > 0.9 && context.party.length >= 2) {
      healthRiskFactor = 0.2;
      reasons.push(`High Party Morale & Health (+0.20)`);
    }

    // World corruption pressure
    const worldCorruptionFactor = Math.min(0.6, (context.worldCorruption / 100) * 0.6);
    if (worldCorruptionFactor > 0.05) {
      reasons.push(`World Corruption ${context.worldCorruption}% (+${worldCorruptionFactor.toFixed(2)})`);
    }

    // Regional/Stage danger factor
    const dangerLevel = context.dangerLevel ?? 1;
    const dangerFactor = (dangerLevel - 1) * 0.15;
    if (dangerFactor > 0) {
      reasons.push(`Area Threat Tier ${dangerLevel} (+${dangerFactor.toFixed(2)})`);
    }

    const rawDifficulty = baseDifficulty + partyPowerFactor + healthRiskFactor + worldCorruptionFactor + dangerFactor;
    const finalDifficulty = Math.max(1.0, Math.min(4.0, Math.round(rawDifficulty * 100) / 100));

    // Threat classification
    const dangerClassification: 'tranquil' | 'moderate' | 'perilous' | 'deadly' =
      finalDifficulty <= 1.5 ? 'tranquil' :
      finalDifficulty <= 2.3 ? 'moderate' :
      finalDifficulty <= 3.2 ? 'perilous' : 'deadly';

    return {
      baseDifficulty,
      partyPowerFactor,
      healthRiskFactor,
      worldCorruptionFactor,
      dangerFactor,
      finalDifficulty,
      dangerClassification,
      reasons
    };
  }

  /**
   * Evaluates explicit, inspectable event weighting for all available events.
   * Separated from event consequence resolution. Does NOT mutate event definitions.
   */
  public static calculateEventWeights(
    eventsOrContext: DynamicWorldEvent[] | DynamicDMContext,
    optionalContext?: DynamicDMContext
  ): EventWeightBreakdown[] {
    const events: DynamicWorldEvent[] = Array.isArray(eventsOrContext)
      ? eventsOrContext
      : DYNAMIC_WORLD_EVENTS;
    const context: DynamicDMContext = Array.isArray(eventsOrContext)
      ? optionalContext!
      : eventsOrContext;

    return events.map(event => {
      const baseWeight = event.baseWeight ?? (
        event.rarity === 'common' ? 100 :
        event.rarity === 'uncommon' ? 70 :
        event.rarity === 'rare' ? 40 : 15
      );

      const modifiers: EventWeightModifier[] = [];

      // 1. Hard Context Eligibility Filters
      if (event.minLevel && context.player.level < event.minLevel) {
        return {
          eventId: event.id,
          baseWeight,
          modifiers: [],
          finalWeight: 0,
          eligible: false,
          ineligibleReason: `Requires Player Level ${event.minLevel} (Current: ${context.player.level})`
        };
      }

      if (event.minCorruption !== undefined && context.worldCorruption < event.minCorruption) {
        return {
          eventId: event.id,
          baseWeight,
          modifiers: [],
          finalWeight: 0,
          eligible: false,
          ineligibleReason: `Requires World Corruption >= ${event.minCorruption}% (Current: ${context.worldCorruption}%)`
        };
      }

      if (event.maxCorruption !== undefined && context.worldCorruption > event.maxCorruption) {
        return {
          eventId: event.id,
          baseWeight,
          modifiers: [],
          finalWeight: 0,
          eligible: false,
          ineligibleReason: `Requires World Corruption <= ${event.maxCorruption}% (Current: ${context.worldCorruption}%)`
        };
      }

      if (event.allowedRegions && event.allowedRegions.length > 0) {
        if (!event.allowedRegions.includes(context.regionId)) {
          return {
            eventId: event.id,
            baseWeight,
            modifiers: [],
            finalWeight: 0,
            eligible: false,
            ineligibleReason: `Region restricted to [${event.allowedRegions.join(', ')}] (Current: ${context.regionId})`
          };
        }
      }

      if (event.allowedStages && event.allowedStages.length > 0) {
        if (!context.activeStageId || !event.allowedStages.includes(context.activeStageId)) {
          return {
            eventId: event.id,
            baseWeight,
            modifiers: [],
            finalWeight: 0,
            eligible: false,
            ineligibleReason: `Stage restricted to [${event.allowedStages.join(', ')}] (Current: ${context.activeStageId || 'None'})`
          };
        }
      }

      if (event.minDanger !== undefined && (context.dangerLevel ?? 1) < event.minDanger) {
        return {
          eventId: event.id,
          baseWeight,
          modifiers: [],
          finalWeight: 0,
          eligible: false,
          ineligibleReason: `Requires Danger Level >= ${event.minDanger} (Current: ${context.dangerLevel ?? 1})`
        };
      }

      if (event.maxDanger !== undefined && (context.dangerLevel ?? 1) > event.maxDanger) {
        return {
          eventId: event.id,
          baseWeight,
          modifiers: [],
          finalWeight: 0,
          eligible: false,
          ineligibleReason: `Requires Danger Level <= ${event.maxDanger} (Current: ${context.dangerLevel ?? 1})`
        };
      }

      if (event.requiredCompanion && !context.party.some(c => c.id === event.requiredCompanion)) {
        return {
          eventId: event.id,
          baseWeight,
          modifiers: [],
          finalWeight: 0,
          eligible: false,
          ineligibleReason: `Requires Companion "${event.requiredCompanion}" in active party`
        };
      }

      if (event.requiredFaction) {
        const currentRep = context.reputation[event.requiredFaction.factionId] ?? 0;
        if (event.requiredFaction.minRep !== undefined && currentRep < event.requiredFaction.minRep) {
          return {
            eventId: event.id,
            baseWeight,
            modifiers: [],
            finalWeight: 0,
            eligible: false,
            ineligibleReason: `Requires ${event.requiredFaction.factionId} Rep >= ${event.requiredFaction.minRep} (Current: ${currentRep})`
          };
        }
        if (event.requiredFaction.maxRep !== undefined && currentRep > event.requiredFaction.maxRep) {
          return {
            eventId: event.id,
            baseWeight,
            modifiers: [],
            finalWeight: 0,
            eligible: false,
            ineligibleReason: `Requires ${event.requiredFaction.factionId} Rep <= ${event.requiredFaction.maxRep} (Current: ${currentRep})`
          };
        }
      }

      if (event.requiredQuest && context.quests) {
        const q = context.quests[event.requiredQuest.questId];
        const statusReq = event.requiredQuest.status || 'active';
        const isCompleted = q?.isCompleted;
        const matches = statusReq === 'completed' ? isCompleted : (q && !isCompleted);
        if (!matches) {
          return {
            eventId: event.id,
            baseWeight,
            modifiers: [],
            finalWeight: 0,
            eligible: false,
            ineligibleReason: `Requires Quest "${event.requiredQuest.questId}" [${statusReq}]`
          };
        }
      }

      // 2. Anti-Repetition Rules (Distance from most recent execution)
      const recentIndex = context.recentEventHistory.findIndex(r => r.eventId === event.id);
      let cooldownDistance: number | undefined;
      if (recentIndex !== -1) {
        cooldownDistance = recentIndex + 1; // 1 = most recent
        if (cooldownDistance === this.COOLDOWN_IMMEDIATE_DISTANCE) {
          modifiers.push({
            reason: 'Anti-Repetition: Immediate prior event in cooldown (Excluded)',
            factor: 0.0,
            source: 'cooldown'
          });
        } else if (cooldownDistance === this.COOLDOWN_NEAR_DISTANCE) {
          modifiers.push({
            reason: 'Anti-Repetition: Near event cooldown penalty (-80%)',
            factor: 0.2,
            source: 'cooldown'
          });
        } else if (cooldownDistance === this.COOLDOWN_MID_DISTANCE) {
          modifiers.push({
            reason: 'Anti-Repetition: Mid event cooldown penalty (-50%)',
            factor: 0.5,
            source: 'cooldown'
          });
        }
      }

      // 3. Adaptive Context Weight Modifiers
      if (context.partyHealthRatio < 0.40) {
        if (event.category === 'ambush') {
          modifiers.push({
            reason: 'Adaptive: Low party health suppresses aggressive ambush (-60%)',
            factor: 0.4,
            source: 'health'
          });
        } else if (event.category === 'merchant' || event.category === 'rescue' || event.category === 'rare_surprise') {
          modifiers.push({
            reason: 'Adaptive: Low party health elevates relief and refuge (+60%)',
            factor: 1.6,
            source: 'health'
          });
        }
      } else if (context.partyHealthRatio > 0.85 && context.party.length >= 2) {
        if (event.category === 'ambush' || event.category === 'dilemma') {
          modifiers.push({
            reason: 'Adaptive: Strong party composition welcomes tactical challenges (+40%)',
            factor: 1.4,
            source: 'health'
          });
        }
      }

      // Faction Standing Modifiers
      const villageRep = context.reputation['village'] ?? 0;
      if (villageRep >= 25 && event.category === 'rescue') {
        modifiers.push({
          reason: 'Faction: High Eldermoor standing increases villager distress alerts (+35%)',
          factor: 1.35,
          source: 'faction'
        });
      }

      const outlawsRep = context.reputation['outlaws'] ?? 0;
      if (outlawsRep >= 15 && (event.category === 'merchant' || event.category === 'mystery')) {
        modifiers.push({
          reason: 'Faction: Smuggler connections reveal rare trade & caches (+30%)',
          factor: 1.3,
          source: 'faction'
        });
      }

      const guildRep = context.reputation['guild'] ?? 0;
      if (guildRep >= 20 && (event.category === 'rescue' || event.category === 'ambush')) {
        modifiers.push({
          reason: 'Faction: Guild bounty alerts increase reconnaissance opportunities (+25%)',
          factor: 1.25,
          source: 'faction'
        });
      }

      // World Corruption Resonance
      if (context.worldCorruption >= 45 && (event.category === 'dilemma' || event.category === 'mystery')) {
        modifiers.push({
          reason: 'World State: High corruption amplifies forbidden relic resonance (+50%)',
          factor: 1.5,
          source: 'corruption'
        });
      }

      // Companion Presence Boosts
      if (event.category === 'rescue' && context.party.some(c => c.id === 'aria')) {
        modifiers.push({
          reason: 'Companion: Aria Silver Vanguard duty enhances rescue affinity (+25%)',
          factor: 1.25,
          source: 'companion'
        });
      }
      if (event.category === 'mystery' && context.party.some(c => c.id === 'kael' || c.id === 'mira')) {
        modifiers.push({
          reason: 'Companion: Arcane scholar presence accelerates esoteric discovery (+25%)',
          factor: 1.25,
          source: 'companion'
        });
      }
      if (event.category === 'ambush' && context.party.some(c => c.id === 'boran')) {
        modifiers.push({
          reason: 'Companion: Boran tactical vigilance prepares ambushes (+20%)',
          factor: 1.2,
          source: 'companion'
        });
      }

      // Party Role Composition Modifiers
      const roleComp = context.partyRoleComposition ||
        CombatRoleEngine.evaluatePartyRoleComposition([context.player, ...context.party]);

      if (!roleComp.hasHealer && context.partyHealthRatio < 0.70) {
        if (event.category === 'rescue' || event.category === 'merchant') {
          modifiers.push({
            reason: 'Party Role: Lacking dedicated Healer elevates refuge & relief (+30%)',
            factor: 1.3,
            source: 'party_role'
          });
        } else if (event.category === 'ambush') {
          modifiers.push({
            reason: 'Party Role: Lacking dedicated Healer suppresses high-attrition ambushes (-25%)',
            factor: 0.75,
            source: 'party_role'
          });
        }
      }

      if (roleComp.isBalanced) {
        if (event.category === 'dilemma' || event.category === 'ambush') {
          modifiers.push({
            reason: 'Party Role: Balanced vanguard & triage roster welcomes tactical dilemmas (+20%)',
            factor: 1.2,
            source: 'party_role'
          });
        }
      }

      if (roleComp.hasAssassin && roleComp.hasControl) {
        if (event.category === 'mystery') {
          modifiers.push({
            reason: 'Party Role: Assassin & Control synergy favors shadow infiltration & mystery (+25%)',
            factor: 1.25,
            source: 'party_role'
          });
        }
      }

      // Calculate final bounded weight
      let finalWeight = baseWeight;
      for (const mod of modifiers) {
        finalWeight *= mod.factor;
      }

      finalWeight = Math.max(0, Math.min(1000, Math.round(finalWeight * 10) / 10));

      return {
        eventId: event.id,
        baseWeight,
        modifiers,
        finalWeight,
        eligible: finalWeight > 0,
        cooldownDistance
      };
    });
  }

  /**
   * Deterministic Dynamic Event Director.
   * Given identical Campaign Seed + World State + Context, guarantees 100% reproducible selection.
   */
  public static selectDynamicEvent(
    events: DynamicWorldEvent[] = DYNAMIC_WORLD_EVENTS,
    context: DynamicDMContext,
    authority: 'host' | 'single_player' | 'synced_client' = 'single_player'
  ): DynamicDMDelivery | null {
    if (!events || events.length === 0) return null;

    const difficultyReport = this.evaluateAdaptiveDifficulty(context);
    let breakdowns = this.calculateEventWeights(events, context);

    // Eligible events with positive weight
    let candidateBreakdowns = breakdowns.filter(b => b.eligible && b.finalWeight > 0);

    // If all events are locked by cooldown (small event pool), relax cooldowns to prevent starvation
    if (candidateBreakdowns.length === 0) {
      const eligiblePool = breakdowns.filter(b => b.ineligibleReason === undefined);
      if (eligiblePool.length > 0) {
        candidateBreakdowns = eligiblePool.map(b => ({
          ...b,
          finalWeight: Math.max(1, b.baseWeight),
          eligible: true,
          modifiers: [...b.modifiers, { reason: 'Anti-Starvation: Fallback cooldown release', factor: 1.0, source: 'cooldown' }]
        }));
      } else {
        return null;
      }
    }

    const stateSeed = this.computeStateSeed(context);
    const rng = this.createDeterministicRNG(stateSeed);

    const totalWeight = candidateBreakdowns.reduce((sum, b) => sum + b.finalWeight, 0);
    if (totalWeight <= 0) return null;

    const pickValue = rng() * totalWeight;
    let accumulated = 0;
    let selectedBreakdown = candidateBreakdowns[0];

    for (const b of candidateBreakdowns) {
      accumulated += b.finalWeight;
      if (pickValue <= accumulated) {
        selectedBreakdown = b;
        break;
      }
    }

    const selectedEvent = events.find(e => e.id === selectedBreakdown.eventId);
    if (!selectedEvent) return null;

    return {
      selectedEvent,
      difficultyReport,
      weightBreakdown: selectedBreakdown,
      allBreakdowns: breakdowns,
      seedUsed: stateSeed,
      authority
    };
  }

  /**
   * Records a resolved dynamic event into recent event history with bounded size (max 10).
   * Persisted cleanly across Save/Load and multiplayer state sync.
   */
  public static recordEventResolution(
    recentHistory: DynamicEventRecord[],
    eventId: string,
    turnIndex: number,
    currentNodeId: string,
    stageId?: string
  ): DynamicEventRecord[] {
    const newRecord: DynamicEventRecord = {
      eventId,
      timestamp: Date.now(),
      turnIndex,
      contextNodeId: currentNodeId,
      stageId
    };

    // Prepend new record, slice to max 10
    return [newRecord, ...recentHistory.filter(r => r.eventId !== eventId)].slice(0, this.MAX_RECENT_HISTORY_SIZE);
  }

  /**
   * Evaluates if a Dynamic Event option satisfies prerequisites against current gameState.
   */
  public static isOptionEligible(
    option: VoteOption,
    gameState: GameSaveData
  ): { eligible: boolean; reason?: string } {
    if (option.isOneTime) {
      if (gameState.consumedChoiceIds?.includes(option.id)) {
        return { eligible: false, reason: 'Already completed this choice' };
      }
    }

    if (!option.prerequisites) return { eligible: true };
    const prereq = option.prerequisites;

    if (prereq.minLevel && gameState.player.level < prereq.minLevel) {
      return { eligible: false, reason: `Requires Level ${prereq.minLevel}` };
    }

    if (prereq.requiredCompanionId) {
      const hasComp = gameState.party.some(c => c.id === prereq.requiredCompanionId);
      if (!hasComp) {
        return { eligible: false, reason: `Requires Companion "${prereq.requiredCompanionId}"` };
      }
    }

    if (prereq.minFactionRep) {
      const rep = gameState.reputation?.[prereq.minFactionRep.factionId] ?? 0;
      if (rep < prereq.minFactionRep.minRep) {
        return { eligible: false, reason: `Requires ${prereq.minFactionRep.factionId} Rep >= ${prereq.minFactionRep.minRep}` };
      }
    }

    if (prereq.maxFactionRep) {
      const rep = gameState.reputation?.[prereq.maxFactionRep.factionId] ?? 0;
      if (rep > prereq.maxFactionRep.maxRep) {
        return { eligible: false, reason: `Requires ${prereq.maxFactionRep.factionId} Rep <= ${prereq.maxFactionRep.maxRep}` };
      }
    }

    if (prereq.requiredQuestId) {
      const q = gameState.quests?.[prereq.requiredQuestId];
      if (!q) return { eligible: false, reason: `Requires Quest "${prereq.requiredQuestId}"` };
      if (prereq.requiredQuestStatus && q.status !== prereq.requiredQuestStatus) {
        return { eligible: false, reason: `Requires Quest "${prereq.requiredQuestId}" to be ${prereq.requiredQuestStatus}` };
      }
    }

    if (prereq.requiredItemId) {
      const hasItem = gameState.inventory.some(i => i.id === prereq.requiredItemId && (i.quantity ?? 1) > 0);
      if (!hasItem) {
        return { eligible: false, reason: `Requires Item "${prereq.requiredItemId}"` };
      }
    }

    return { eligible: true };
  }

  /**
   * Adapts DynamicEventOutcome into the authoritative StageOutcome format,
   * enabling full World State, Quest, Inventory, Status, and Companion resolution.
   */
  public static convertDynamicOutcomeToStageOutcome(
    outcome: DynamicEventOutcome,
    defaultToastEn: string,
    defaultToastTh: string
  ): StageOutcome {
    return {
      narrativeEn: outcome.toastEn || defaultToastEn,
      narrativeTh: outcome.toastTh || defaultToastTh,
      failForward: outcome.failForward,
      rewards: {
        xp: outcome.xpGained,
        gold: outcome.goldChange && outcome.goldChange > 0 ? outcome.goldChange : undefined,
        items: outcome.items,
        skillPoints: outcome.skillPoints
      },
      penalties: {
        hpLoss: outcome.hpDelta && outcome.hpDelta < 0 ? -outcome.hpDelta : undefined,
        mpLoss: outcome.mpDelta && outcome.mpDelta < 0 ? -outcome.mpDelta : undefined,
        goldLoss: outcome.goldChange && outcome.goldChange < 0 ? -outcome.goldChange : undefined,
        inflictStatus: outcome.statusInfliction?.type
      },
      factionEffects: outcome.reputationShift
        ? Object.entries(outcome.reputationShift).map(([factionId, change]) => ({ factionId, change }))
        : undefined,
      companionEffects: outcome.companionApprovalDelta
        ? outcome.companionApprovalDelta.map(c => ({
            companionId: c.companionId,
            relationshipChange: c.delta,
            dialogueEn: outcome.toastEn,
            dialogueTh: outcome.toastTh
          }))
        : outcome.companionEffects,
      worldStateEffects: outcome.worldStateEffects,
      questProgress: outcome.questProgress,
      unlocks: outcome.unlocks,
      combatEncounter: outcome.combatEnemyId
        ? {
            enemyId: outcome.combatEnemyId,
            enemyIds: outcome.combatEnemyIds || [outcome.combatEnemyId]
          }
        : undefined
    };
  }

  /**
   * Converts DynamicWorldEvent options into standard StoryChoices.
   */
  public static convertEventToStoryChoices(
    event: DynamicWorldEvent,
    language: Language
  ): StoryChoice[] {
    return event.voteSession.options.map(opt => ({
      id: `${event.id}__${opt.id}`,
      textEn: opt.textEn,
      textTh: opt.textTh,
      type: 'narrative',
      tag: opt.recommendedByClass ? `[${opt.recommendedByClass.toUpperCase()}]` : 'Dynamic DM'
    }));
  }

  /**
   * Converts DynamicWorldEvent options into standard StageChoices for interchangeable UI rendering.
   */
  public static convertEventToStageChoices(
    event: DynamicWorldEvent,
    gameState: GameSaveData,
    language: Language
  ): StageChoice[] {
    return event.voteSession.options.map(opt => {
      const outcome = event.outcomes?.[opt.id] || {
        toastEn: event.titleEn,
        toastTh: event.titleTh
      };
      const failureOutcome = event.failureOutcomes?.[opt.id];

      return {
        id: `${event.id}__${opt.id}`,
        textEn: opt.textEn,
        textTh: opt.textTh,
        descriptionEn: opt.perceivedBonusEn,
        descriptionTh: opt.perceivedBonusTh,
        tag: opt.diceCheck
          ? `[D20 + ${opt.diceCheck.abilityKey.toUpperCase()} (DC ${opt.diceCheck.dc})]`
          : (opt.recommendedByClass ? `[${opt.recommendedByClass.toUpperCase()}]` : undefined),
        diceCheck: opt.diceCheck,
        prerequisites: opt.prerequisites,
        companionDisagreement: opt.companionDisagreement,
        hideIfConsumed: opt.isOneTime,
        successOutcome: this.convertDynamicOutcomeToStageOutcome(outcome, event.titleEn, event.titleTh),
        failureOutcome: failureOutcome
          ? this.convertDynamicOutcomeToStageOutcome(failureOutcome, event.titleEn, event.titleTh)
          : undefined
      };
    });
  }

  /**
   * Unified authoritative execution of a Dynamic DM Choice.
   * Seamlessly resolves state mutations through StageEngine, records companion reactions,
   * updates recent event memory, tracks consumed choices, and persists through ChoiceResolutionEngine.
   */
  public static executeDynamicChoice(
    eventId: string,
    optionId: string,
    gameState: GameSaveData,
    events: DynamicWorldEvent[] = DYNAMIC_WORLD_EVENTS,
    forcedOutcome?: DynamicEventOutcome
  ): {
    success: boolean;
    updatedState?: GameSaveData;
    outcome?: DynamicEventOutcome;
    toastMessage?: string;
    combatConfig?: any;
    error?: string;
  } {
    const event = events.find(e => e.id === eventId);
    if (!event) {
      return { success: false, error: 'Event not found' };
    }

    const option = event.voteSession.options.find(o => o.id === optionId);

    // Verify option eligibility before resolving
    if (option) {
      const eligibility = this.isOptionEligible(option, gameState);
      if (!eligibility.eligible) {
        return { success: false, error: eligibility.reason || 'Option prerequisites not met' };
      }
    }

    // Acquire lock from hardened ChoiceResolutionEngine
    if (!ChoiceResolutionEngine.acquireLock(eventId, optionId)) {
      return { success: false, error: 'Locked or duplicate execution rejected' };
    }

    try {
      const outcome = forcedOutcome || event.outcomes?.[optionId];
      if (!outcome) {
        ChoiceResolutionEngine.completeResolution(eventId, optionId);
        return { success: true };
      }

      // Check and apply companion disagreement reaction if present
      let stateBeforeOutcome = { ...gameState };
      if (option?.companionDisagreement) {
        const disag = option.companionDisagreement;
        stateBeforeOutcome.party = stateBeforeOutcome.party.map(c => {
          if (c.id === disag.companionId) {
            const delta = -Math.round(disag.disapprovalPct / 10) || -4;
            return CompanionIntelligenceEngine.recordMemory(c, {
              type: 'disagreement',
              titleEn: `Disagreed: ${option.textEn}`,
              titleTh: `ความเห็นขัดแย้ง: ${option.textTh}`,
              descriptionEn: disag.dialogEn,
              descriptionTh: disag.dialogTh,
              approvalDelta: delta
            });
          }
          return c;
        });
      }

      // Single Authoritative Resolution via StageEngine.applyStageOutcome
      const stageOutcome = this.convertDynamicOutcomeToStageOutcome(outcome, event.titleEn, event.titleTh);
      const res = StageEngine.applyStageOutcome(stageOutcome, stateBeforeOutcome, gameState.language || 'th');

      // Update recent dynamic event history (bounded to max 10)
      const updatedRecentEvents = [
        event.id,
        ...(gameState.recentDynamicEventIds || []).filter(id => id !== event.id)
      ].slice(0, this.MAX_RECENT_HISTORY_SIZE);

      // Track consumed choice IDs
      const choiceKey = `${eventId}__${optionId}`;
      let consumed = res.updatedState.consumedChoiceIds || [];
      if (option?.isOneTime && !consumed.includes(choiceKey)) {
        consumed = [...consumed, choiceKey];
      }

      // Record player decision into World State
      const nextWs = WorldStateEngine.ensureWorldState(res.updatedState);
      const nextDecisions = [
        ...nextWs.playerDecisions,
        {
          id: `dec_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          titleEn: event.titleEn,
          titleTh: event.titleTh,
          choiceEn: option?.textEn || optionId,
          choiceTh: option?.textTh || optionId,
          consequenceEn: outcome.toastEn,
          consequenceTh: outcome.toastTh,
          timestamp: Date.now()
        }
      ];

      const nextState: GameSaveData = {
        ...res.updatedState,
        worldState: {
          ...nextWs,
          playerDecisions: nextDecisions
        },
        consumedChoiceIds: consumed,
        recentDynamicEventIds: updatedRecentEvents
      };

      ChoiceResolutionEngine.completeResolution(eventId, optionId);

      return {
        success: true,
        updatedState: nextState,
        outcome,
        toastMessage: res.toastMessage || (gameState.language === 'th' ? outcome.toastTh : outcome.toastEn),
        combatConfig: res.combatConfig
      };
    } catch (err) {
      ChoiceResolutionEngine.releaseLock(eventId, optionId);
      return { success: false, error: String(err) };
    }
  }

  /**
   * Executes a Dynamic Choice driven by a D20 Dice Roll outcome.
   * On success: resolves success outcome.
   * On failure: resolves dedicated failure outcome or fail-forward consequence.
   */
  public static executeDynamicDiceRollChoice(
    eventId: string,
    optionId: string,
    rollSuccess: boolean,
    gameState: GameSaveData,
    events: DynamicWorldEvent[] = DYNAMIC_WORLD_EVENTS
  ) {
    const event = events.find(e => e.id === eventId);
    if (!event) return { success: false, error: 'Event not found' };

    const outcome = rollSuccess
      ? event.outcomes?.[optionId]
      : (event.failureOutcomes?.[optionId] || event.outcomes?.[optionId]);

    return this.executeDynamicChoice(eventId, optionId, gameState, events, outcome);
  }
}

