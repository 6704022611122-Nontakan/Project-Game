/**
 * Chronicles of Aetheria - Main Game Application (Party RPG Expansion)
 * Full Party Mechanics, Companions, Races, Classes, Campfire, and Tabletop D20 Engine
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  GameMode,
  Language,
  PlayerStats,
  GameSaveData,
  StoryBeat,
  StoryChoice,
  DiceRollRequest,
  DiceRollResult,
  Enemy,
  CombatLogEntry,
  Item,
  Companion,
  FormationRow,
  AIMode,
  SynergySkill,
  GuildRank,
  Skill,
  AbilityScores,
  StatusEffect,
  SceneBackgroundType
} from './types/game';
import { STORY_GRAPH } from './data/storyGraph';
import { ENEMY_TEMPLATES } from './data/enemies';
import { GAME_ITEMS, findItem } from './data/items';
import { COMPANION_TEMPLATES } from './data/companions';
import { nameOf } from './data/companyPowers';
import { WORLD_EVENTS } from './data/worldEvents';
import { MAX_COMPANIONS, changePerson, companyOf, everyone, hasTalkedToday, newCompany, recruit, syncTeam, talk } from './engine/company';
import { soundManager } from './audio/audioManager';
import { SaveSystem } from './engine/saveSystem';
import { CombatEngine } from './engine/combatEngine';
import { RealmModal, Pace } from './components/RealmModal';
import { RealmTicker } from './components/RealmTicker';
import { isTroubled, partsUntilMorning, passTime, priceFactor } from './engine/realm';
import { newRealm } from './engine/realmState';
import { DIFFICULTIES, KITS, MOTIVES } from './data/origins';
import { RECIPES, Recipe } from './data/itemsExtra';
import { SPECIALISATIONS } from './data/skillTreesExtra';
import { powerOf, syncPowers } from './engine/powers';
import { applyConsequence } from './engine/consequences';
import { EpilogueScreen } from './components/EpilogueScreen';
import { GearSlot, RULES_VERSION, addToBag, changeGear, gainXp, gearSlot, restHero, takeFromBag } from './engine/rules';
import { BattleRewards, BattleSetup, useCombat } from './hooks/useCombat';
import { translations } from './localization/translations';
import { SkillTreeNode, knownSkillIds } from './data/skillTrees';
import { TrainingOption } from './data/trainers';
import { BACKGROUNDS } from './data/backgrounds';

// Components
import { SceneBackground } from './components/SceneBackground';
import { HeaderHUD } from './components/HeaderHUD';
import { StoryView } from './components/StoryView';
import { CombatView } from './components/CombatView';
import { DiceRollModal } from './components/DiceRollModal';
import { InventoryModal } from './components/InventoryModal';
import { QuestModal } from './components/QuestModal';
import { CharacterModal } from './components/CharacterModal';
import { SettingsModal } from './components/SettingsModal';
import { DebugModal } from './components/DebugModal';
import { NewGameSetup } from './components/HeroCreator';
import { TitleScreen } from './components/TitleScreen';
import { OutcomeModal, OutcomeScene } from './components/OutcomeModal';
import { GameOverModal } from './components/GameOverModal';
import { ChapterCompleteModal } from './components/ChapterCompleteModal';
import { PartyModal } from './components/PartyModal';
import { CampModal } from './components/CampModal';
import { WorldMapModal } from './components/WorldMapModal';
import { CodexModal } from './components/CodexModal';
import { TavernModal } from './components/TavernModal';
import { SkillTreeModal } from './components/SkillTreeModal';
import { SkillTrainerModal } from './components/SkillTrainerModal';
import { ShopModal } from './components/ShopModal';
import { HuntingGround, ShopId } from './data/shops';
import { huntParty, huntsOf, knownTier, openBox, recordKills } from './engine/market';
import { kindOf } from './data/monsterMoves';
import { LevelUpModal } from './components/LevelUpModal';
import { IN_APP } from './appMode';
import { originNodeId } from './data/storyOrigins';
import { OnlinePartyModal } from './components/OnlinePartyModal';
import { StoryVoteModal } from './components/StoryVoteModal';
import { ReturnToMainMenuModal } from './components/ReturnToMainMenuModal';
import { StageView } from './components/StageView';
import { StageEngine } from './engine/stageEngine';
import { RacialAbilityEngine } from './engine/racialAbilityEngine';
import { CompanionIntelligenceEngine } from './engine/companionIntelligenceEngine';
import { StageDefinition, StageChoice } from './types/stage';
import { DETAILED_WORLD_REGIONS } from './data/worldLocations';
import { PartySessionManager } from './engine/network/partySession';
import { OnlinePartySession, StoryVoteSession, CoopSynergyCombo, VoteOption } from './types/multiplayer';
import { findAvailableCoopCombos } from './data/coopSynergies';
import { DYNAMIC_WORLD_EVENTS, DynamicWorldEvent } from './data/dynamicEvents';
import { COMPREHENSIVE_QUESTS } from './data/quests';
import { WorldStateEngine } from './engine/worldStateEngine';
import { ChoiceResolutionEngine } from './engine/choiceResolutionEngine';
import { StatusEffectEngine } from './engine/statusEffectEngine';
import { GATHERABLE_RUMORS, CANONICAL_CLUES } from './data/explorationData';
import { DynamicDMEngine } from './engine/dynamicDMEngine';
import { DynamicDMDirectorModal } from './components/DynamicDMDirectorModal';
import { DynamicDMDelivery } from './types/dynamicDM';

/** A fresh copy each time, so one playthrough never leaks into the next. */
const newQuestLog = () => JSON.parse(JSON.stringify(COMPREHENSIVE_QUESTS)) as typeof COMPREHENSIVE_QUESTS;

/** Quarters of a day the road to a story scene takes; 5 means until next morning. */
/** What a fight looks like when a world event sends the hero to a region. */
const EVENT_PLACES: Record<string, SceneBackgroundType> = {
  eldermoor: 'eldermoor_village', aetherwood: 'forest_mist', guild_outpost: 'snow_pass', black_hollow: 'night_dungeon', ancient_ruins: 'ruins_rain', sunken_dungeon: 'toxic_cavern', corrupted_scar: 'crystal_grove'
};
const STORY_TRAVEL: Record<string, number> = {
  inn_rest_result: 5, forest_entrance: 1, ravine_cargo_search: 1, chapter_1_complete: 1, guild_outpost_arrival: 1, dungeon_crypt_entrance: 1, broken_seal_entrance: 2,
  ch2_mountain_pass: 6, ch2_smuggler_tunnel: 4, ch2_citadel_exterior: 3, ch2_homeward: 6, under_stair_1: 4, ch3_opening: 5, toxic_cavern_entrance: 4, lich_crypt_gates: 1, ch3_homeward: 4
};
const SHORT_RESTS = 2;

export default function App() {
  const [language, setLanguage] = useState<Language>('th');
  const [gameMode, setGameMode] = useState<GameMode>('title');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Active Modals
  const [showInventory, setShowInventory] = useState(false);
  const [selectedInventoryMemberId, setSelectedInventoryMemberId] = useState<string>('player');
  const [showQuests, setShowQuests] = useState(false);
  const [showCharacter, setShowCharacter] = useState(false);
  const [selectedCharacterModalId, setSelectedCharacterModalId] = useState<string>('player');
  const [showParty, setShowParty] = useState(false);
  const [showCamp, setShowCamp] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showDebug, setShowDebug] = useState(false);
  const [showCodex, setShowCodex] = useState(false);
  const [showTavern, setShowTavern] = useState(false);
  const [showSkillTree, setShowSkillTree] = useState(false);
  const [showSkillTrainer, setShowSkillTrainer] = useState(false);
  const [shop, setShop] = useState<ShopId | null>(null);
  const [activeTrainerId, setActiveTrainerId] = useState<string>('blacksmith_aldric');
  const [pendingLevelUp, setPendingLevelUp] = useState<{ oldLevel: number; newLevel: number } | null>(null);
  const [activeRollRequest, setActiveRollRequest] = useState<DiceRollRequest | null>(null);
  const [showMainMenuConfirm, setShowMainMenuConfirm] = useState(false);

  // Data-driven Stage Architecture State
  const [activeStageId, setActiveStageId] = useState<string | null>(null);
  const [activeStageRoll, setActiveStageRoll] = useState<{ stage: StageDefinition; choice: StageChoice } | null>(null);
  const [activeDynamicRoll, setActiveDynamicRoll] = useState<{ event: DynamicWorldEvent; option: VoteOption } | null>(null);

  // Online Multiplayer Co-op State
  const [sessionManager] = useState(() => PartySessionManager.getInstance());
  const [onlineSession, setOnlineSession] = useState<OnlinePartySession>(sessionManager.currentSession);
  const [showOnlineParty, setShowOnlineParty] = useState(false);
  const [pendingInvitePartyCode, setPendingInvitePartyCode] = useState<string>('');
  const [showStoryVote, setShowStoryVote] = useState(false);
  const [currentVoteSession, setCurrentVoteSession] = useState<StoryVoteSession | null>(null);
  const [showDynamicDMModal, setShowDynamicDMModal] = useState(false);
  const [currentDynamicDelivery, setCurrentDynamicDelivery] = useState<DynamicDMDelivery | null>(null);
  const [activeActorName, setActiveActorName] = useState<string>('Valen');
  const [isLocalPlayerTurn, setIsLocalPlayerTurn] = useState<boolean>(true);
  const [turnCountdown, setTurnCountdown] = useState<number>(30);

  // Core Game State
  const [gameState, setGameState] = useState<GameSaveData>(() => ({
    version: 3,
    rulesVersion: RULES_VERSION,
    timestamp: Date.now(),
    language: 'th',
    player: {
      id: 'player',
      name: 'Valen',
      raceId: 'human',
      classId: 'fighter',
      backgroundId: 'soldier',
      level: 1,
      skillPoints: 1,
      learnedSkillIds: ['fighter_heavy_strike'],
      skillRanks: { fighter_heavy_strike: 1 },
      trainingCompleted: [],
      hp: 38,
      maxHp: 38,
      mp: 8,
      maxMp: 8,
      atk: 9,
      def: 4,
      ac: 16,
      xp: 0,
      nextXp: 100,
      gold: 45,
      abilities: { str: 16, dex: 12, con: 15, int: 10, wis: 11, cha: 11 },
      guarding: false,
      isDowned: false,
      statusEffects: [],
      equipment: {
        mainHand: GAME_ITEMS.iron_sword,
        chest: GAME_ITEMS.steel_mail
      },
      equippedWeapon: GAME_ITEMS.iron_sword,
      equippedArmor: GAME_ITEMS.steel_mail,
      formation: 'front',
      portrait: '👑',
      pixelConfig: {
        presetId: 'knight',
        hairStyle: 'short',
        hairColor: '#b45309',
        skinTone: '#fed7aa',
        headwear: 'knight_helm',
        outfit: 'plate_armor',
        heldItem: 'sword_shield'
      }
    },
    party: [], // Up to 4 companions
    waitingCompanions: [],
    inventory: [
      { ...GAME_ITEMS.health_potion, quantity: 3 },
      { ...GAME_ITEMS.mana_potion, quantity: 1 },
      { ...GAME_ITEMS.antidote, quantity: 1 }
    ],
    quests: newQuestLog(),
    currentNodeId: 'intro_arrival',
    visitedNodes: ['intro_arrival'],
    consumedChoiceIds: [],
    storyFlags: {},
    reputation: { village: 20, guild: 10, outlaws: 0, cult: -40 },
    guildRank: 'novice',
    unlockedLocations: ['eldermoor', 'aetherwood'],
    unlockedCodexIds: ['codex_aria', 'codex_kael', 'codex_mira', 'codex_eldermoor', 'codex_aetherwood', 'codex_shadow_wolf'],
    campConversationIndex: 0,
    worldState: WorldStateEngine.createInitialWorldState()
  }));

  const latestState = useRef(gameState);
  latestState.current = gameState;
  /** The save as it was before an ending was chosen, so the player can try another. */
  const beforeEnding = useRef<GameSaveData | null>(null);
  const [activeStoryRoll, setActiveStoryRoll] = useState<StoryChoice | null>(null);
  const [outcomeScene, setOutcomeScene] = useState<OutcomeScene | null>(null);
  /** Where the party was heading when a random encounter got in the way. */
  const interruptedStageRef = useRef<string | null>(null);
  const lastDmEventRef = useRef<string>('');

  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showToast = (msg: string) => {
    if (!msg) return;
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToastMessage(msg);
    toastTimer.current = setTimeout(() => setToastMessage(null), 3500);
  };

  // XP can come from fights, quests or story scenes: levels are always granted here.
  useEffect(() => {
    if (gameMode === 'combat' || gameState.player.xp < gameState.player.nextXp) return;
    const oldLevel = gameState.player.level;
    const { hero, levels } = gainXp(gameState.player, 0);
    if (levels === 0) return;
    soundManager.playLevelUp();
    setPendingLevelUp(prev => ({ oldLevel: prev?.oldLevel ?? oldLevel, newLevel: hero.level }));
    setGameState(prev => ({ ...prev, player: { ...prev.player, ...gainXp(prev.player, 0).hero } }));
  }, [gameMode, gameState.player]);

  // Track currentNodeId via ref to decouple SSE subscription lifecycle from frequent node navigation
  const currentNodeIdRef = useRef<string>(gameState.currentNodeId);
  useEffect(() => {
    currentNodeIdRef.current = gameState.currentNodeId;
  }, [gameState.currentNodeId]);

  const gameModeRef = useRef<GameMode>(gameMode);
  gameModeRef.current = gameMode;

  // Check URL query parameters for direct party invite (?party=XXXX or ?room=XXXX)
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location?.search) {
      try {
        const params = new URLSearchParams(window.location.search);
        const party = params.get('party') || params.get('room');
        if (party) {
          setPendingInvitePartyCode(party.trim().toUpperCase());
          setShowOnlineParty(true);
        }
      } catch {}
    }
  }, []);

  // Online Session Synchronization Subscription
  useEffect(() => {
    const unsub = sessionManager.subscribe((session) => {
      setOnlineSession(session);
      if (session.activeVote && session.phase === 'voting') {
        setCurrentVoteSession(session.activeVote);
        setShowStoryVote(true);
      }
      if (session.currentTurnPlayerId) {
        setIsLocalPlayerTurn(session.currentTurnPlayerId === sessionManager.localPlayerId);
        const currentActor = session.players.find(p => p.id === session.currentTurnPlayerId);
        if (currentActor) {
          setActiveActorName(currentActor.name);
        }
      }
      if (session.turnCountdown !== undefined) {
        setTurnCountdown(session.turnCountdown);
      }
    });

    // Real-time synchronization event callbacks from Authoritative Server
    sessionManager.onStoryNodeSync = (nodeId) => {
      if (nodeId && nodeId !== currentNodeIdRef.current) {
        if (StageEngine.getStage(nodeId)) {
          navigateToStage(nodeId);
        } else {
          navigateToStoryNode(nodeId);
        }
      }
    };

    sessionManager.onWorldStateSync = (ws) => {
      if (ws) {
        setGameState(prev => {
          const currentWs = WorldStateEngine.ensureWorldState(prev);
          return {
            ...prev,
            worldState: {
              ...currentWs,
              villageStatus: ws.villageStatuses?.eldermoor || currentWs.villageStatus,
              corruptionLevel: ws.worldThreatLevel ? ws.worldThreatLevel * 15 : currentWs.corruptionLevel
            },
            reputation: {
              ...prev.reputation,
              ...ws.factionReputation,
              village: ws.villageReputation?.eldermoor ?? prev.reputation.village
            }
          };
        });
      }
    };

    sessionManager.onCompanionStateSync = (partyCompanions) => {
      if (gameModeRef.current !== 'combat' && Array.isArray(partyCompanions) && partyCompanions.length > 0) {
        setGameState(prev => ({
          ...prev,
          party: partyCompanions
        }));
      }
    };

    return () => {
      unsub();
      sessionManager.onStoryNodeSync = undefined;
      sessionManager.onWorldStateSync = undefined;
      sessionManager.onCompanionStateSync = undefined;
    };
  }, [sessionManager]);

  // Safe Return to Main Menu Handlers
  const handleRequestReturnToMainMenu = () => {
    setShowSettings(false);
    setShowMainMenuConfirm(true);
  };

  const handleConfirmReturnToMainMenu = (saveFirst: boolean) => {
    if (saveFirst) {
      SaveSystem.saveGame(gameState);
      showToast(language === 'th' ? '💾 บันทึกความคืบหน้าเรียบร้อยแล้ว!' : '💾 Game saved successfully!');
    }
    setShowMainMenuConfirm(false);
    setShowInventory(false);
    setShowQuests(false);
    setShowCharacter(false);
    setShowParty(false);
    setShowCamp(false);
    setShowMap(false);
    setShowCodex(false);
    setShowSettings(false);
    setShowTavern(false);
    setShop(null);
    setShowSkillTrainer(false);
    setShowSkillTree(false);
    setShowOnlineParty(false);
    leaveCurrentGame();
    setGameMode('title');
  };

  // Available Co-op Combos based on Party Composition
  const availableCoopCombos = React.useMemo(() => {
    const partyClasses = [
      gameState.player.classId,
      ...gameState.party.map(c => c.classId),
      ...onlineSession.players.filter(p => p.id !== sessionManager.localPlayerId).map(p => p.character.classId)
    ];
    const partyIds = [
      gameState.player.id,
      ...gameState.party.map(c => c.id),
      ...onlineSession.players.filter(p => p.id !== sessionManager.localPlayerId).map(p => p.id)
    ];
    const activeCds = sessionManager.isOnline
      ? (onlineSession.coopCooldowns || {})
      : (gameState.coopCooldowns || {});
    return findAvailableCoopCombos(partyClasses, partyIds, activeCds);
  }, [onlineSession, gameState.player.classId, gameState.player.id, gameState.party, gameState.coopCooldowns, gameState.combatState?.coopCooldowns, sessionManager.localPlayerId]);

  const combat = useCombat({
    gameState, setGameState, language, showToast,
    onVictory: (from, rewards, party) => handleCombatVictory(from, rewards, party),
    onDefeat: () => setGameMode('game_over'),
    onEscape: () => {
      showToast(language === 'th' ? '🏃 ปาร์ตี้หลบหนีได้สำเร็จ!' : '🏃 The party escaped!');
      setGameMode(activeStageId ? 'stage' : 'story');
    }
  });

  // Play Background Music
  useEffect(() => {
    if (gameMode === 'story') {
      const node = STORY_GRAPH[gameState.currentNodeId];
      if (node) {
        soundManager.playBgmMood(node.bgmMood);
      }
    } else if (gameMode === 'stage') {
      const stage = activeStageId ? StageEngine.getStage(activeStageId) : null;
      if (stage?.bgmMood) {
        soundManager.playBgmMood(stage.bgmMood);
      } else {
        soundManager.playBgmMood('mystery');
      }
    } else if (gameMode === 'combat') {
      if (combat.enemies.some(e => e.isBoss)) {
        soundManager.playBgmMood('boss');
      } else {
        soundManager.playBgmMood('combat');
      }
    } else if (gameMode === 'title') {
      soundManager.playBgmMood('mystery');
    }
  }, [gameMode, gameState.currentNodeId, activeStageId, combat.enemies.length]);

  // The last fight and the last choice are never lost to a closed tab.
  useEffect(() => {
    if (gameMode === 'story' && (gameState.currentNodeId === 'ch4_star_wakes' || gameState.currentNodeId === 'ch4_last_choice')) SaveSystem.saveGame(gameState);
  }, [gameMode, gameState.currentNodeId]);

  // An app can be put away at any moment, so there the game saves itself whenever things settle
  useEffect(() => {
    if (!IN_APP || (gameMode !== 'story' && gameMode !== 'stage')) return;
    const t = setTimeout(() => SaveSystem.saveGame({ ...gameState, language, activeStageId: activeStageId || undefined, gameMode }), 1500);
    return () => clearTimeout(t);
  }, [gameState, gameMode, activeStageId, language]);

  // =================== STORY TRANSITION PIPELINE ===================

  const navigateToStoryNode = useCallback((nodeId: string) => {
    const targetNode = STORY_GRAPH[nodeId] || STORY_GRAPH['village_hub'];
    setIsProcessing(true);
    setActiveStageId(null);
    const hours = STORY_TRAVEL[targetNode.id];
    if (hours) spendTime(hours === 5 ? 'morning' : hours);

    setTimeout(() => {
      setGameState(prev => {
        let updated: GameSaveData = {
          ...prev,
          activeStageId: undefined,
          gameMode: 'story' as const,
          currentNodeId: targetNode.id,
          visitedNodes: prev.visitedNodes.includes(targetNode.id)
            ? prev.visitedNodes
            : [...prev.visitedNodes, targetNode.id]
        };

        if (targetNode.onEnter) {
          const stateDiff = targetNode.onEnter(updated);
          updated = {
            ...updated,
            ...stateDiff,
            player: { ...updated.player, ...(stateDiff.player || {}) },
            storyFlags: { ...updated.storyFlags, ...(stateDiff.storyFlags || {}) },
            quests: { ...updated.quests, ...(stateDiff.quests || {}) },
            reputation: { ...updated.reputation, ...(stateDiff.reputation || {}) },
            worldState: WorldStateEngine.ensureWorldState(updated),
            inventory: stateDiff.inventory || updated.inventory,
            party: stateDiff.party || updated.party
          };
        }

        return updated;
      });

      setIsProcessing(false);
      setGameMode('story');
    }, 150);
  }, []);

  // =================== DATA-DRIVEN STAGE PIPELINE ===================

  const navigateToStage = useCallback((stageId: string, skipEncounter = false) => {
    const stage = StageEngine.getStage(stageId);
    if (!stage) {
      showToast(language === 'th' ? 'ไม่พบข้อมูลด่านนี้' : 'Stage not found');
      return;
    }

    setIsProcessing(true);
    spendTime(1);

    // Wilderness travel has a 25% chance of an encounter on the way.
    const encounter = skipEncounter || stageId === activeStageId
      ? null
      : StageEngine.getContextualRandomEncounter(gameState, stage.regionId, Math.random);
    const isInterrupted = !!encounter && encounter.id !== stageId && Math.random() < 0.25;
    const targetStage = isInterrupted ? encounter : stage;
    interruptedStageRef.current = isInterrupted ? stageId : null;

    setTimeout(() => {
      setActiveStageId(targetStage.id);
      setGameMode('stage');
      setGameState(prev => {
        const discovered = WorldStateEngine.discoverSubLocation(prev, targetStage.locationId);
        return {
          ...discovered,
          activeStageId: targetStage.id,
          gameMode: 'stage',
          currentNodeId: targetStage.id,
          visitedNodes: discovered.visitedNodes.includes(targetStage.id)
            ? discovered.visitedNodes
            : [...discovered.visitedNodes, targetStage.id]
        };
      });
      setIsProcessing(false);

      if (sessionManager.isOnline) {
        sessionManager.syncStoryNode(targetStage.id);
      }

      if (targetStage.bgmMood) {
        soundManager.playBgmMood(targetStage.bgmMood);
      }
    }, 150);
  }, [gameState, language, sessionManager, activeStageId]);

  // =================== THE REALM'S CLOCK ===================

  const [showRealm, setShowRealm] = useState(false);
  const [pace, setPaceState] = useState<Pace>(() => {
    try { return (localStorage.getItem('aetheria_world_pace') as Pace) || 'normal'; } catch { return 'normal'; }
  });
  const setPace = (next: Pace) => {
    setPaceState(next);
    try { localStorage.setItem('aetheria_world_pace', next); } catch { /* the choice just lasts for this visit */ }
  };

  const spendTime = useCallback((parts: number | 'morning') => {
    const seed = Math.random();
    setGameState(prev => passTime(prev, parts === 'morning' ? partsUntilMorning(prev) : parts, seed));
  }, []);

  // The world does not wait: a quarter of a day goes by every so often even if nobody touches anything.
  const isIdleTime = (gameMode === 'story' || gameMode === 'stage') && !outcomeScene && !activeRollRequest && !pendingLevelUp &&
    !showRealm && !showSettings && !showDebug && !showCamp && !showTavern && !showDynamicDMModal && !sessionManager.isOnline;
  useEffect(() => {
    if (!isIdleTime || pace === 'off') return;
    const timer = setInterval(() => { if (!document.hidden) spendTime(1); }, pace === 'fast' ? 20_000 : 60_000);
    return () => clearInterval(timer);
  }, [isIdleTime, pace, spendTime]);

  const handleWorldOption = (choice: StoryChoice) => {
    setShowRealm(false);
    handleSelectChoice(choice);
  };

  const goTo = (id: string) => {
    if (id.startsWith('stage_encounter_') && interruptedStageRef.current) navigateToStage(interruptedStageRef.current, true);
    else if (StageEngine.getStage(id)) navigateToStage(id);
    else navigateToStoryNode(id);
  };

  /** Shows what happened, then moves on (or starts the fight). */
  const resolveStageOutcome = (
    stage: StageDefinition,
    choice: StageChoice,
    outcome: StageDefinition['availableChoices'][number]['successOutcome'],
    tone: OutcomeScene['tone']
  ) => {
    const res = StageEngine.applyStageOutcome(outcome, processCompanionReactions(choice, gameState, language), language);
    // One attempt per check, and rewards are only paid once.
    const isSpent = choice.hideIfConsumed || !!choice.diceCheck || !!outcome.rewards;
    if (isSpent && !stage.repeatable && !res.updatedState.consumedChoiceIds?.includes(choice.id)) {
      res.updatedState.consumedChoiceIds = [...(res.updatedState.consumedChoiceIds || []), choice.id];
    }
    setGameState(res.updatedState);
    if (sessionManager.isOnline && res.updatedState.worldState) sessionManager.syncWorldState(res.updatedState.worldState);

    const isTh = language === 'th';
    setOutcomeScene({
      icon: tone === 'failure' ? '🎲' : choice.icon || '📜',
      title: isTh ? choice.textTh : choice.textEn,
      narrative: isTh ? outcome.narrativeTh : outcome.narrativeEn,
      lines: (res.toastMessage || '').split(' • ').filter(Boolean),
      tone,
      onContinue: () => {
        setOutcomeScene(null);
        if (res.combatConfig) {
          initiateCombat(res.combatConfig.enemyId || res.combatConfig.enemyIds?.[0] || 'shadow_wolf', res.combatConfig.onVictoryStageId || stage.id, {
            enemyIds: res.combatConfig.enemyIds, sourceChoiceId: choice.id, state: res.updatedState
          });
        } else if (res.nextStageId) navigateToStage(res.nextStageId);
        else if (res.storyNodeId) navigateToStoryNode(res.storyNodeId);
        else if (interruptedStageRef.current && stage.id.startsWith('stage_encounter_')) navigateToStage(interruptedStageRef.current, true);
      }
    });
  };

  /** Applies a story result, tells the player what it changed, then moves on. */
  const playStoryBeat = (choice: StoryChoice, result: StoryBeat | undefined, tone: OutcomeScene['tone'], then: (state: GameSaveData) => void) => {
    const applied = applyConsequence(latestState.current, result?.effects || {}, language);
    const time = result?.effects?.time;
    latestState.current = applied.state;
    if (result?.effects) {
      setGameState(applied.state);
      if (sessionManager.isOnline && applied.state.worldState) sessionManager.syncWorldState(applied.state.worldState);
    }
    if (time) spendTime(time);
    const narrative = language === 'th' ? result?.outcomeTh : result?.outcomeEn;
    if (!narrative && applied.lines.length === 0) { then(latestState.current); return; }
    setOutcomeScene({
      icon: tone === 'success' ? '🎲' : tone === 'failure' ? '💥' : '📜',
      title: (language === 'th' ? choice.textTh : choice.textEn),
      narrative, lines: applied.lines, tone,
      onContinue: () => { setOutcomeScene(null); then(latestState.current); }
    });
  };

  const handleSelectChoice = (choice: StoryChoice) => {
    if (choice.id === 'c_notice_board') { soundManager.playClick(); setShowRealm(true); return; }
    const contextId = gameState.currentNodeId || 'unknown_node';
    const locked = choice.lockedReason?.(gameState);
    if (locked) {
      showToast(`🔒 ${language === 'th' ? locked.th : locked.en}`);
      return;
    }
    if (isProcessing || !ChoiceResolutionEngine.acquireLock(contextId, choice.id)) {
      return;
    }
    setIsProcessing(true);

    try {
      // Apply relationship shifts on companions
      if (choice.relationshipEffects && choice.relationshipEffects.length > 0) {
        setGameState(prev => {
          const updatedParty = prev.party.map(c => {
            const effect = choice.relationshipEffects!.find(e => e.companionId === c.id);
            if (effect) {
              const nextRel = Math.max(-100, Math.min(100, c.relationship + effect.change));
              showToast(
                effect.change > 0
                  ? (language === 'th' ? `✨ ${c.name} ชื่นชมการตัดสินใจของคุณ (+${effect.change})` : `✨ ${c.name} appreciated your choice (+${effect.change})`)
                  : (language === 'th' ? `⚠️ ${c.name} ไม่เห็นด้วยกับการตัดสินใจนี้ (${effect.change})` : `⚠️ ${c.name} disapproved of your choice (${effect.change})`)
              );
              const compWithMemory = CompanionIntelligenceEngine.recordMemory(c, {
                type: effect.change >= 0 ? 'quest_outcome' : 'disagreement',
                titleEn: `Reaction: ${choice.textEn}`,
                titleTh: `ปฏิกิริยา: ${choice.textTh}`,
                descriptionEn: effect.change >= 0 ? `${c.name} approved of your decision.` : `${c.name} questioned your action.`,
                descriptionTh: effect.change >= 0 ? `${c.name} เห็นชอบกับการตัดสินใจของคุณ` : `${c.name} เคลือบแคลงในการกระทำของคุณ`,
                approvalDelta: effect.change
              });
              return { ...compWithMemory, relationship: nextRel, approvalRating: nextRel };
            }
            return c;
          });
          return { ...prev, party: updatedParty };
        });
      }

      // Apply faction reputation shifts & sync with WorldState
      if (choice.reputationEffects && choice.reputationEffects.length > 0) {
        setGameState(prev => {
          const nextRep = { ...prev.reputation };
          const nextWs = WorldStateEngine.ensureWorldState(prev);
          choice.reputationEffects!.forEach(eff => {
            nextRep[eff.factionId] = (nextRep[eff.factionId] || 0) + eff.change;
            nextWs.factionInfluence[eff.factionId] = (nextWs.factionInfluence[eff.factionId] || 0) + eff.change;
            const facName = eff.factionId === 'village' ? (language === 'th' ? 'ชาวบ้านเอลเดอร์มัวร์' : 'Eldermoor Villagers')
              : eff.factionId === 'guild' ? (language === 'th' ? 'กิลด์นักผจญภัย' : 'Adventurers Guild')
              : eff.factionId === 'outlaws' ? (language === 'th' ? 'สมาคมเงามืด' : 'Black Hollow Syndicate')
              : (language === 'th' ? 'ลัทธิผลึกทมิฬ' : 'Aether Cult');
            showToast(
              eff.change > 0
                ? `🏆 ${facName} (+${eff.change})`
                : `⚠️ ${facName} (${eff.change})`
            );
          });
          return { ...prev, reputation: nextRep, worldState: nextWs };
        });

        // Synchronize with Authoritative Session World State
        sessionManager.updateWorldState(ws => {
          const nextRep = { ...ws.factionReputation };
          choice.reputationEffects!.forEach(eff => {
            nextRep[eff.factionId] = (nextRep[eff.factionId] || 0) + eff.change;
          });
          return {
            ...ws,
            factionReputation: nextRep,
            decisionsHistory: [
              ...ws.decisionsHistory,
              {
                nodeId: gameState.currentNodeId,
                choiceTextEn: choice.textEn,
                choiceTextTh: choice.textTh,
                chosenBy: sessionManager.isOnline ? 'leader' : 'single_player',
                timestamp: Date.now()
              }
            ]
          };
        });
      }

      // Record narrative decision into unified legacy history
      setGameState(prev => {
        return WorldStateEngine.recordLegacyDecision(prev, {
          id: `legacy_${contextId}_${choice.id}`,
          titleEn: choice.textEn,
          titleTh: choice.textTh,
          choiceEn: choice.textEn,
          choiceTh: choice.textTh,
          consequenceEn: (choice as any).descriptionEn || 'Choice etched into campaign history.',
          consequenceTh: (choice as any).descriptionTh || 'การตัดสินใจได้รับการบันทึกในประวัติศาสตร์แคมเปญ'
        });
      });

      // Mark choice consumed ONLY if it is a one-time choice or recruit
      if (choice.hideIfConsumed || choice.once || choice.isOneTime || choice.type === 'companion_recruit') {
        setGameState(prev => ({
          ...prev,
          consumedChoiceIds: prev.consumedChoiceIds.includes(choice.id)
            ? prev.consumedChoiceIds
            : [...prev.consumedChoiceIds, choice.id]
        }));
      }

      // Handle Companion Recruitment
      if (choice.type === 'companion_recruit' && choice.companionRecruitId) {
        recruitCompanion(choice.companionRecruitId, choice.relationshipEffects?.find(e => e.companionId === choice.companionRecruitId)?.change);
      }

      const follow = (state: GameSaveData) => {
        if (choice.endsChapter) setGameMode('chapter_complete');
        else if (choice.type === 'combat' && (choice.combatEnemyId || choice.combatEnemyIds)) {
          const primaryId = choice.combatEnemyId || choice.combatEnemyIds?.[0] || 'shadow_wolf';
          initiateCombat(primaryId, choice.nextNodeId || state.currentNodeId, {
            background: EVENT_PLACES[WORLD_EVENTS.find(e => e.options.some(o => o.id === choice.id))?.region || ''],
            onWin: choice.after?.success && { choice, beat: choice.after.success },
            enemyIds: choice.combatEnemyIds && [...choice.combatEnemyIds, ...Array(choice.escort ? Math.max(0, state.party.length - 2) : 0).fill(choice.escort)],
            opening: choice.opening, sourceChoiceId: choice.id, state,
            hpPct: typeof choice.enemyHpPct === 'function' ? choice.enemyHpPct(state) : choice.enemyHpPct
          });
        } else if (choice.nextNodeId) goTo(choice.nextNodeId);
      };

      if (choice.nextNodeId?.startsWith('ending_')) beforeEnding.current = gameState;

      if (choice.type === 'roll' && choice.rollRequest) {
        setActiveStoryRoll(choice);
        setActiveRollRequest(choice.rollRequest);
      } else if (choice.type === 'epilogue') {
        setGameMode('epilogue');
      } else if (choice.type === 'tavern_menu') {
        setShowTavern(true);
      } else if (choice.type === 'potion_shop') {
        setShop('cauldron');
      } else if (choice.type === 'skill_trainer') {
        setActiveTrainerId('blacksmith_aldric');
        setShowSkillTrainer(true);
      } else if (choice.type === 'skill_tree') {
        setShowSkillTree(true);
      } else if (choice.type === 'equipment_shop') {
        setShop('smith');
      } else if (choice.type === 'lodge') {
        setShop('lodge');
      } else if (choice.type === 'peddler') {
        setShop('peddler');
      } else if (choice.type === 'world_map') {
        setShowMap(true);
      } else if (choice.type === 'stage' && choice.stageId) {
        navigateToStage(choice.stageId);
      } else {
        // The choice's own bookkeeping above is queued in setState; read it back before adding the result.
        setTimeout(() => playStoryBeat(choice, choice, 'neutral', follow), 0);
      }

      ChoiceResolutionEngine.completeResolution(contextId, choice.id);
    } catch (err) {
      console.error('Error during choice resolution:', err);
      ChoiceResolutionEngine.releaseLock(contextId, choice.id);
    } finally {
      setIsProcessing(false);
    }
  };

  const recruitCompanion = (id: string, relation = 0) => {
    const name = nameOf(id)[language === 'th' ? 1 : 0];
    if (!COMPANION_TEMPLATES[id] || everyone(gameState).some(c => c.id === id)) return;
    const isFull = gameState.party.length >= MAX_COMPANIONS;
    soundManager.playLevelUp();
    setGameState(prev => recruit(prev, id, relation));
    showToast(isFull
      ? (language === 'th' ? `🏠 ทีมเต็มแล้ว ${name} จะรออยู่ที่โรงเตี๊ยม` : `🏠 Party full: ${name} waits at the inn`)
      : (language === 'th' ? `🎉 ${name} เข้าร่วมทีมของคุณแล้ว!` : `🎉 ${name} joined your party!`));
  };

  /** Party screen and campfire: any change to the company, with an optional word to the player. */
  const changeCompany = (change: (s: GameSaveData) => GameSaveData, message?: string) => {
    setGameState(change);
    if (message) showToast(message);
  };

  // Helper to evaluate and record companion choice reactions, approvals, and disagreements
  const processCompanionReactions = (
    choice: StageChoice,
    currentState: GameSaveData,
    currentLanguage: Language
  ): GameSaveData => {
    let updatedParty = [...currentState.party];
    const isTh = currentLanguage === 'th';

    // Infer action type if not explicitly set
    const actionType = (choice as any).actionType || (
      choice.id.includes('theft') || choice.id.includes('steal') ? 'theft' :
      choice.id.includes('mercy') || choice.id.includes('spare') ? 'mercy_spared' :
      choice.id.includes('kill') || choice.id.includes('slay') ? 'ruthless_killing' :
      choice.id.includes('shrine') || choice.id.includes('purify') ? 'restoring_shrine' :
      choice.id.includes('dark_magic') || choice.id.includes('cult') ? 'sacrilege_dark_magic' :
      choice.id.includes('rescue') || choice.id.includes('help') || choice.id.includes('innocent') ? 'helped_innocent' :
      choice.id.includes('flee') || choice.id.includes('run') ? 'fleeing_cowardice' :
      choice.id.includes('brave') || choice.id.includes('charge') || choice.id.includes('stand') ? 'courageous_front' :
      choice.id.includes('bargain') || choice.id.includes('bribe') ? 'shrewd_bargain' :
      choice.id.includes('betray') ? 'betrayed_faction' :
      undefined
    );

    if (actionType) {
      updatedParty = updatedParty.map(companion => {
        const reaction = CompanionIntelligenceEngine.evaluateChoiceApproval(companion, {
          actionType,
          titleEn: choice.textEn,
          titleTh: choice.textTh,
          descriptionEn: choice.descriptionEn || '',
          descriptionTh: choice.descriptionTh || ''
        });

        if (reaction) {
          showToast(
            isTh
              ? `${reaction.approvalChange > 0 ? '✨' : '⚠️'} ${reaction.reactionTh} (${reaction.approvalChange > 0 ? `+${reaction.approvalChange}` : reaction.approvalChange})`
              : `${reaction.approvalChange > 0 ? '✨' : '⚠️'} ${reaction.reactionEn} (${reaction.approvalChange > 0 ? `+${reaction.approvalChange}` : reaction.approvalChange})`
          );
          return CompanionIntelligenceEngine.recordMemory(companion, {
            type: reaction.memoryType,
            titleEn: `Reaction: ${choice.textEn}`,
            titleTh: `ปฏิกิริยา: ${choice.textTh}`,
            descriptionEn: reaction.reactionEn,
            descriptionTh: reaction.reactionTh,
            approvalDelta: reaction.approvalChange
          });
        }
        return companion;
      });
    }

    // Handle companion disagreement objection if present
    if (choice.companionDisagreement) {
      const disag = choice.companionDisagreement;
      updatedParty = updatedParty.map(companion => {
        if (companion.id === disag.companionId) {
          const delta = -Math.round(disag.disapprovalPct / 10) || -4;
          showToast(
            isTh
              ? `⚠️ ${companion.name}: "${disag.dialogTh}" (${delta})`
              : `⚠️ ${companion.name}: "${disag.dialogEn}" (${delta})`
          );
          return CompanionIntelligenceEngine.recordMemory(companion, {
            type: 'disagreement',
            titleEn: `Disagreed: ${choice.textEn}`,
            titleTh: `ความเห็นขัดแย้ง: ${choice.textTh}`,
            descriptionEn: disag.dialogEn,
            descriptionTh: disag.dialogTh,
            approvalDelta: delta
          });
        }
        return companion;
      });
    }

    if (sessionManager.isOnline && updatedParty.length > 0) {
      sessionManager.syncCompanionState(updatedParty);
    }

    return { ...currentState, party: updatedParty };
  };

  const handleSelectStageChoice = (stage: StageDefinition, choice: StageChoice) => {
    const contextId = stage.id;
    if (isProcessing || !ChoiceResolutionEngine.acquireLock(contextId, choice.id)) {
      return;
    }
    setIsProcessing(true);

    try {
      // Check if choice prompts a D20 dice roll
      if (choice.diceCheck) {
        const modEval = RacialAbilityEngine.evaluateCheckModifiers(stage, choice.diceCheck, gameState);
        setActiveStageRoll({ stage, choice });
        setActiveRollRequest({
          id: choice.id,
          reasonEn: choice.diceCheck.descriptionEn,
          reasonTh: choice.diceCheck.descriptionTh,
          abilityKey: choice.diceCheck.abilityKey,
          dc: choice.diceCheck.dc,
          advantage: modEval.advantage,
          disadvantage: modEval.disadvantage,
          environmentalModifierNoteEn: modEval.environmentalNoteEn,
          environmentalModifierNoteTh: modEval.environmentalNoteTh,
          racialTraitNoteEn: modEval.racialTraitNoteEn,
          racialTraitNoteTh: modEval.racialTraitNoteTh,
          lightingCondition: modEval.lightingCondition,
          onSuccessNodeId: stage.id,
          onFailureNodeId: stage.id
        });
        ChoiceResolutionEngine.completeResolution(contextId, choice.id);
        return;
      }

      resolveStageOutcome(stage, choice, choice.successOutcome, choice.successOutcome.combatEncounter ? 'neutral' : 'success');
      ChoiceResolutionEngine.completeResolution(contextId, choice.id);
    } catch (err) {
      console.error('Error during stage choice resolution:', err);
      ChoiceResolutionEngine.releaseLock(contextId, choice.id);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDiceRollComplete = (result: DiceRollResult, rollerId = 'player') => {
    // Being trusted with it, and pulling it off, means something
    if (rollerId !== 'player' && result.success) {
      const pleased = (s: GameSaveData) => changePerson(s, rollerId, c => ({ ...c, relationship: Math.min(100, c.relationship + 2) }));
      latestState.current = pleased(latestState.current);
      setGameState(pleased);
      showToast(`💛 ${nameOf(rollerId)[language === 'th' ? 1 : 0]} +2`);
    }
    if (activeStageRoll) {
      const { stage, choice } = activeStageRoll;
      setActiveStageRoll(null);
      setActiveRollRequest(null);
      const contextId = stage.id;

      try {
        resolveStageOutcome(
          stage, choice,
          result.success ? choice.successOutcome : choice.failureOutcome || choice.successOutcome,
          result.success ? 'success' : 'failure'
        );
      } catch (err) {
        console.error('Error resolving dice roll consequence:', err);
      } finally {
        setIsProcessing(false);
        ChoiceResolutionEngine.releaseLock(contextId, choice.id);
      }
      return;
    }

    if (activeDynamicRoll) {
      const { event, option } = activeDynamicRoll;
      setActiveDynamicRoll(null);
      setActiveRollRequest(null);

      try {
        const res = DynamicDMEngine.executeDynamicDiceRollChoice(
          event.id,
          option.id,
          result.success,
          gameState,
          DYNAMIC_WORLD_EVENTS
        );

        if (res.success && res.updatedState) {
          setGameState(res.updatedState);
          if (sessionManager.isOnline && res.updatedState.worldState) {
            sessionManager.syncWorldState(res.updatedState.worldState);
          }
          if (res.toastMessage) showToast(res.toastMessage);
          if (res.combatConfig) {
            initiateCombat(res.combatConfig.enemyId, gameState.currentNodeId, { enemyIds: res.combatConfig.enemyIds, state: res.updatedState });
          }
        } else if (res.error) {
          showToast(res.error);
        }
      } catch (err) {
        console.error('Error resolving dynamic dice roll consequence:', err);
      } finally {
        setIsProcessing(false);
      }
      return;
    }

    if (!activeRollRequest) return;
    const req = activeRollRequest;
    setActiveRollRequest(null);

    let nextNodeId = result.success ? req.onSuccessNodeId : req.onFailureNodeId;
    if (result.degreeOfSuccess === 'strong_success' && req.onStrongSuccessNodeId) {
      nextNodeId = req.onStrongSuccessNodeId;
    }
    if (result.degreeOfSuccess === 'exceptional_success' && (req.onExceptionalSuccessNodeId || req.onStrongSuccessNodeId)) {
      nextNodeId = req.onExceptionalSuccessNodeId || req.onStrongSuccessNodeId || req.onSuccessNodeId;
    }
    if (result.isCritSuccess && req.onCritSuccessNodeId) nextNodeId = req.onCritSuccessNodeId;
    if (result.isCritFailure && req.onCritFailureNodeId) nextNodeId = req.onCritFailureNodeId;

    const choice = activeStoryRoll;
    setActiveStoryRoll(null);
    if (choice?.after) {
      playStoryBeat(choice, result.success ? choice.after.success : choice.after.failure, result.success ? 'success' : 'failure', () => { if (nextNodeId) goTo(nextNodeId); });
    } else if (nextNodeId) goTo(nextNodeId);
  };

  // =================== SKILL TREE & PROGRESSION HANDLERS ===================

  const handleUnlockSkill = (node: SkillTreeNode) => {
    const sp = gameState.player.skillPoints ?? 1;
    if (sp < node.skillPointCost) return;
    const currentLearned = knownSkillIds(gameState.player);
    if (currentLearned.includes(node.id)) return;

    setGameState(prev => ({
      ...prev,
      player: {
        ...prev.player,
        skillPoints: sp - node.skillPointCost,
        learnedSkillIds: [...currentLearned, node.id]
      }
    }));
    setGameState(prev => ({ ...prev, player: syncPowers(prev.player) }));
    showToast(
      language === 'th'
        ? `⚡ ปลดล็อคทักษะ ${node.nameFallbackTh} แล้ว!`
        : `⚡ Mastered ${node.nameFallbackEn}!`
    );
  };

  const handleSpecialise = (id: string) => {
    const path = SPECIALISATIONS.find(s => s.id === id);
    if (!path || gameState.player.specialisationId || gameState.player.level < 3) return;
    soundManager.playLevelUp();
    setGameState(prev => ({
      ...prev,
      player: syncPowers({ ...prev.player, specialisationId: id, learnedSkillIds: [...knownSkillIds(prev.player), path.skill.id] })
    }));
    showToast(language === 'th' ? `${path.icon} คุณเดินบนเส้นทาง${path.name[1]}แล้ว` : `${path.icon} You walk the path of the ${path.name[0]}`);
  };

  const handleCraft = (recipe: Recipe) => {
    const has = (id: string) => gameState.inventory.find(i => i.id === id)?.quantity || 0;
    if (gameState.player.gold < recipe.gold || Object.entries(recipe.needs).some(([id, n]) => has(id) < n)) return;
    soundManager.playBuy();
    setGameState(prev => {
      let inventory = prev.inventory;
      Object.entries(recipe.needs).forEach(([id, n]) => { for (let i = 0; i < n; i++) inventory = takeFromBag(inventory, id); });
      return { ...prev, inventory: addToBag(inventory, GAME_ITEMS[recipe.makes], recipe.count || 1), player: { ...prev.player, gold: prev.player.gold - recipe.gold } };
    });
    const made = GAME_ITEMS[recipe.makes];
    showToast(`${made.icon} ${language === 'th' ? `สร้าง${made.nameFallbackTh}แล้ว` : `Made ${made.nameFallbackEn}`}`);
  };

  const handleUpgradeSkill = (node: SkillTreeNode) => {
    const sp = gameState.player.skillPoints ?? 1;
    if (sp < 1) return;
    const currentRanks = gameState.player.skillRanks || {};
    const curRank = currentRanks[node.id] || 1;
    if (curRank >= node.maxRank) return;

    setGameState(prev => ({
      ...prev,
      player: {
        ...prev.player,
        skillPoints: sp - 1,
        skillRanks: {
          ...currentRanks,
          [node.id]: curRank + 1
        }
      }
    }));
    setGameState(prev => ({ ...prev, player: syncPowers(prev.player) }));
    showToast(
      language === 'th'
        ? `⚡ อัปเกรด ${node.nameFallbackTh} ขั้น ${curRank + 1}!`
        : `⚡ Upgraded ${node.nameFallbackEn} to Rank ${curRank + 1}!`
    );
  };

  const handleLearnTrainerSkill = (training: TrainingOption): boolean => {
    if (gameState.player.gold < training.costGold) return false;

    setGameState(prev => {
      const learned = knownSkillIds(prev.player);
      const trainingDone = prev.player.trainingCompleted || [];

      return {
        ...prev,
        player: {
          ...prev.player,
          gold: prev.player.gold - training.costGold,
          learnedSkillIds: learned.includes(training.skillId) ? learned : [...learned, training.skillId],
          trainingCompleted: trainingDone.includes(training.id) ? trainingDone : [...trainingDone, training.id]
        }
      };
    });
    return true;
  };

  const handleGamblePayout = (amount: number) => {
    setGameState(prev => ({
      ...prev,
      player: {
        ...prev.player,
        gold: Math.max(0, prev.player.gold + amount)
      }
    }));
  };

  const handleLevelUpReward = (choice: {
    type: 'ability' | 'skill_point' | 'max_vitals';
    abilityKey?: keyof AbilityScores;
  }) => {
    setPendingLevelUp(null);
    setGameState(prev => {
      const p = { ...prev.player };
      if (choice.type === 'ability' && choice.abilityKey) {
        p.abilities = {
          ...p.abilities,
          [choice.abilityKey]: Math.min(20, p.abilities[choice.abilityKey] + 1)
        };
        if (choice.abilityKey === 'dex' && p.abilities.dex % 2 === 0 && p.ac < 16) p.ac += 1;
        if (choice.abilityKey === 'con' && p.abilities.con % 2 === 0) { p.maxHp += p.level; p.hp += p.level; }
        showToast(
          language === 'th'
            ? `📈 เพิ่มค่าสถานะ ${choice.abilityKey.toUpperCase()} +1 สำเร็จ!`
            : `📈 Increased ${choice.abilityKey.toUpperCase()} by +1!`
        );
      } else if (choice.type === 'skill_point') {
        p.skillPoints = (p.skillPoints || 0) + 1;
        showToast(
          language === 'th'
            ? '⚡ ได้รับแต้มสกิล +1 แต้ม! เปิดผังทักษะเพื่ออัปเกรด'
            : '⚡ Gained +1 Skill Point! Check Skill Tree'
        );
      } else if (choice.type === 'max_vitals') {
        p.maxHp += 10;
        p.hp = p.maxHp;
        p.maxMp += 6;
        p.mp = p.maxMp;
        showToast(
          language === 'th'
            ? '💖 เสริมพลังกายใจ: HP สูงสุด +10, MP สูงสุด +6!'
            : '💖 Fortified Vitals: Max HP +10, Max MP +6!'
        );
      }
      return { ...prev, player: p };
    });
  };

  // =================== TAVERN CONSUMPTION & SPENDING HANDLERS ===================

  const handlePurchaseTavernItem = (itemId: string, consumeNow: boolean) => {
    const item = GAME_ITEMS[itemId];
    if (!item || gameState.player.gold < item.price) {
      showToast(language === 'th' ? 'เหรียญทองไม่เพียงพอ' : 'Not enough gold');
      return;
    }

    setGameState(prev => {
      const newGold = prev.player.gold - item.price;
      const newPlayer = { ...prev.player, gold: newGold };
      const buff = (effect: StatusEffect) => {
        newPlayer.statusEffects = StatusEffectEngine.addStatusEffect({ statusEffects: newPlayer.statusEffects.map(e => ({ ...e })) }, effect);
      };
      let newParty = [...prev.party];
      let newInv = [...prev.inventory];

      if (consumeNow) {
        soundManager.playHeal();
        if (item.hpRestore) {
          newPlayer.hp = Math.min(newPlayer.maxHp, newPlayer.hp + item.hpRestore);
          newParty = newParty.map(c => ({
            ...c,
            hp: Math.min(c.maxHp, c.hp + Math.floor(item.hpRestore! * 0.5))
          }));
        }
        if (item.mpRestore) {
          newPlayer.mp = Math.min(newPlayer.maxMp, newPlayer.mp + item.mpRestore);
          newParty = newParty.map(c => ({
            ...c,
            mp: Math.min(c.maxMp, c.mp + Math.floor(item.mpRestore! * 0.5))
          }));
        }
        if (itemId === 'dwarven_stout_ale') {
          buff({ type: 'inspired', duration: 4, power: 2 });
        } else if (itemId === 'roasted_boar_platter') {
          buff({ type: 'well_fed', duration: 8, power: 0 });
        } else if (itemId === 'dragon_breath_brandy') {
          buff({ type: 'dragon_fury', duration: 4, power: 3 });
        } else if (itemId === 'moonlit_elven_wine') {
          newPlayer.statusEffects = newPlayer.statusEffects.filter(s => s.type === 'well_fed' || s.type === 'inspired' || s.type === 'dragon_fury');
        }
      } else {
        newInv = addToBag(newInv, item);
      }

      return {
        ...prev,
        player: newPlayer,
        party: newParty,
        inventory: newInv
      };
    });
  };

  const handleTavernRestParty = () => {
    if (gameState.player.gold < 10) return;
    setGameState(prev => ({
      ...prev,
      player: {
        ...prev.player,
        ...restHero(prev.player),
        gold: prev.player.gold - 10
      },
      party: prev.party.map(restHero),
      waitingCompanions: prev.waitingCompanions.map(restHero),
      storyFlags: { ...prev.storyFlags, shortRestsUsed: 0 }
    }));
  };

  const handleTavernBuyRound = () => {
    if (gameState.player.gold < 50) return;
    setGameState(prev => ({
      ...prev,
      player: {
        ...prev.player,
        gold: prev.player.gold - 50
      },
      reputation: {
        ...prev.reputation,
        village: prev.reputation.village + 15
      },
      party: prev.party.map(c => ({
        ...c,
        relationship: Math.min(100, c.relationship + 5)
      }))
    }));
  };

  const handleUnlockRumor = (rumorId: string) => {
    const rumor = GATHERABLE_RUMORS[rumorId];
    if (!rumor || gameState.player.gold < rumor.requiredGold) {
      showToast(language === 'th' ? 'เหรียญทองไม่เพียงพอ' : 'Not enough gold');
      return;
    }

    setGameState(prev => {
      const withGoldDeducted = {
        ...prev,
        player: {
          ...prev.player,
          gold: Math.max(0, prev.player.gold - rumor.requiredGold)
        }
      };
      return WorldStateEngine.unlockRumor(withGoldDeducted, rumorId);
    });
    soundManager.playLevelUp();
  };

  const handleDeduceMystery = (mysteryId: string, deductionId: string) => {
    setGameState(prev => {
      const res = WorldStateEngine.deduceMystery(prev, mysteryId, deductionId);
      if (res) {
        soundManager.playLevelUp();
        showToast(language === 'th' ? `💡 คลี่คลายคดี: ${res.deduction.titleTh}` : `💡 Mystery Resolved: ${res.deduction.titleEn}`);
        return res.updatedState;
      }
      return prev;
    });
  };

  const handleDiscoverClue = (clueId: string) => {
    const clue = CANONICAL_CLUES[clueId];
    setGameState(prev => {
      const updated = WorldStateEngine.discoverClue(prev, clueId);
      if (updated !== prev) {
        soundManager.playLevelUp();
        if (clue) {
          showToast(
            language === 'th'
              ? `🔍 ค้นพบเบาะแสใหม่: ${clue.titleTh}`
              : `🔍 New Clue Uncovered: ${clue.titleEn}`
          );
        }
        if (sessionManager.isOnline && updated.worldState) {
          sessionManager.syncWorldState(updated.worldState);
        }
      }
      return updated;
    });
  };

  // =================== MULTI-PARTY & MULTI-MONSTER COMBAT ORCHESTRATION ===================

  const initiateCombat = (
    primaryId: string,
    returnNodeId: string,
    opts: { enemyIds?: string[]; opening?: BattleSetup['opening']; sourceChoiceId?: string; state?: GameSaveData; hpPct?: number; onWin?: BattleSetup['onWin']; background?: SceneBackgroundType } = {}
  ) => {
    const state = opts.state || gameState;
    const enemies = CombatEngine.generateEncounterMob(
      ENEMY_TEMPLATES[primaryId] || ENEMY_TEMPLATES.shadow_wolf, state.player, state.party, opts.enemyIds
    ).map(e => (opts.hpPct ? { ...e, hp: Math.max(1, Math.round(e.hp * Math.min(1, opts.hpPct))), maxHp: Math.round(e.maxHp * Math.max(1, opts.hpPct)) } : e))
      .map(e => (opts.hpPct && opts.hpPct > 1 ? { ...e, hp: e.maxHp } : e));
    // Difficulty, and regions where something is going wrong
    const level = DIFFICULTIES[state.difficulty || 'normal'];
    const region = activeStageId ? StageEngine.getStage(activeStageId)?.regionId : undefined;
    const bold = region && isTroubled(state, region) ? 1.12 : 1;
    enemies.forEach(e => {
      e.hp = Math.max(1, Math.round(e.hp * level.hp)); e.maxHp = Math.max(1, Math.round(e.maxHp * level.hp));
      e.atk = Math.max(1, Math.round(e.atk * level.atk * bold));
      e.known = knownTier(state.bestiary?.[kindOf(e.id)]);
      e.xp = Math.round(e.xp * level.reward * bold); e.gold = Math.round(e.gold * level.reward * bold);
    });
    setGameMode('combat');
    combat.start({ onWin: opts.onWin, enemies, returnNodeId, opening: opts.opening, sourceChoiceId: opts.sourceChoiceId, background: opts.background });
  };

  // =================== ONLINE MULTIPLAYER RPG HANDLERS ===================

  const handleStartOnlineAdventure = (session: OnlinePartySession) => {
    setShowOnlineParty(false);
    if (gameMode === 'title') {
      setGameMode('story');
    }
    showToast(
      language === 'th'
        ? `🌐 ปาร์ตี้ออนไลน์เชื่อมต่อสำเร็จ (รหัส: ${session.partyCode || 'AETH-ROOM'})!`
        : `🌐 Connected to Online Co-op Party (${session.partyCode || 'AETH-ROOM'})!`
    );
  };

  const handleInitiateStoryVote = () => {
    const node = STORY_GRAPH[gameState.currentNodeId];
    if (!node) return;
    const validChoices = node.choices.filter(choice => {
      if (choice.requiredCondition && !choice.requiredCondition(gameState)) return false;
      if (choice.lockedReason?.(gameState)) return false;
      if (gameState.consumedChoiceIds.includes(choice.id)) return false;
      return true;
    });
    if (validChoices.length === 0) return;

    const voteSession: StoryVoteSession = {
      eventId: `vote_${node.id}`,
      titleEn: `Party Decision: ${node.sceneNameEn}`,
      titleTh: `การตัดสินใจร่วมของปาร์ตี้: ${node.sceneNameTh}`,
      situationEn: (node.narrationEn || '').substring(0, 140) + '...',
      situationTh: (node.narrationTh || '').substring(0, 140) + '...',
      options: validChoices.map(c => ({
        id: c.id,
        textEn: c.textEn,
        textTh: c.textTh,
        perceivedBonusEn: c.tag ? `Tactical Tag: ${c.tag}` : undefined,
        perceivedBonusTh: c.tag ? `แท็กยุทธวิธี: ${c.tag}` : undefined
      })),
      votes: {},
      timeRemaining: 25,
      maxTime: 25,
      status: 'voting'
    };

    sessionManager.startStoryVote(voteSession);
    setCurrentVoteSession(voteSession);
    setShowStoryVote(true);
  };

  const handleTriggerDynamicDMEvent = () => {
    if (isProcessing) return;
    const here = `${gameState.currentNodeId}:${gameState.visitedNodes.length}`;
    if (lastDmEventRef.current === here) {
      showToast(language === 'th' ? '🎲 ผู้คุมเกม: ตรงนี้เกิดเหตุการณ์ไปแล้ว ลองเดินทางต่อก่อน' : '🎲 DM: something already happened here. Travel on first.');
      return;
    }
    lastDmEventRef.current = here;
    const context = DynamicDMEngine.buildContextFromGameState(gameState, Date.now());
    const authority = sessionManager.isOnline ? (sessionManager.isHost ? 'host' : 'synced_client') : 'single_player';
    const delivery = DynamicDMEngine.selectDynamicEvent(DYNAMIC_WORLD_EVENTS, context, authority);

    if (!delivery) {
      showToast(language === 'th' ? 'ไม่มีเหตุการณ์ผิดปกติในบริเวณนี้' : 'The surrounding wilderness is calm.');
      return;
    }

    setCurrentDynamicDelivery(delivery);
    setCurrentVoteSession(delivery.selectedEvent.voteSession);

    if (sessionManager.isOnline) {
      if (sessionManager.isHost || !onlineSession?.hostId) {
        sessionManager.startStoryVote(delivery.selectedEvent.voteSession);
        setShowStoryVote(true);
      } else {
        setShowDynamicDMModal(true);
      }
    } else {
      setShowDynamicDMModal(true);
    }

    const diff = delivery.difficultyReport;
    const reportText = language === 'th'
      ? `🎲 ผู้คุมเกม (Dynamic DM): ${delivery.selectedEvent.titleTh} (${diff.dangerClassification} • ความท้าทาย: ${diff.finalDifficulty.toFixed(2)})`
      : `🎲 Dynamic DM Event: ${delivery.selectedEvent.titleEn} (${diff.dangerClassification} • Difficulty: ${diff.finalDifficulty.toFixed(2)})`;
    showToast(reportText);
  };

  const handleDynamicOptionSelected = (chosenOptionId: string) => {
    setShowDynamicDMModal(false);
    if (!currentDynamicDelivery) return;

    const event = currentDynamicDelivery.selectedEvent;
    const option = event.voteSession.options.find(o => o.id === chosenOptionId);

    // If option has a D20 dice check, route to DiceRollModal!
    if (option?.diceCheck) {
      const stageContext = {
        id: event.id,
        regionId: currentDynamicDelivery.allBreakdowns[0] ? 'eldermoor' : 'eldermoor'
      } as any;
      const modEval = RacialAbilityEngine.evaluateCheckModifiers(
        stageContext,
        option.diceCheck,
        gameState
      );
      setActiveDynamicRoll({ event, option });
      setActiveRollRequest({
        id: `${event.id}__${option.id}`,
        reasonEn: option.diceCheck.descriptionEn,
        reasonTh: option.diceCheck.descriptionTh,
        abilityKey: option.diceCheck.abilityKey,
        dc: option.diceCheck.dc,
        advantage: modEval.advantage,
        disadvantage: modEval.disadvantage,
        environmentalModifierNoteEn: modEval.environmentalNoteEn,
        environmentalModifierNoteTh: modEval.environmentalNoteTh,
        racialTraitNoteEn: modEval.racialTraitNoteEn,
        racialTraitNoteTh: modEval.racialTraitNoteTh,
        lightingCondition: modEval.lightingCondition,
        onSuccessNodeId: gameState.currentNodeId,
        onFailureNodeId: gameState.currentNodeId
      });
      return;
    }

    setIsProcessing(true);
    try {
      const res = DynamicDMEngine.executeDynamicChoice(
        event.id,
        chosenOptionId,
        gameState,
        DYNAMIC_WORLD_EVENTS
      );

      if (!res.success) {
        if (res.error) showToast(res.error);
        return;
      }

      if (res.updatedState) {
        setGameState(res.updatedState);
        if (sessionManager.isOnline && res.updatedState.worldState) {
          sessionManager.syncWorldState(res.updatedState.worldState);
        }
      }

      if (res.toastMessage) {
        showToast(res.toastMessage);
      }

      if (res.combatConfig) {
        initiateCombat(res.combatConfig.enemyId, gameState.currentNodeId, { enemyIds: res.combatConfig.enemyIds, state: res.updatedState });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleVoteConcluded = (chosenOptionId: string, tieEvent?: any) => {
    setShowStoryVote(false);
    sessionManager.resolveVote(chosenOptionId, tieEvent);

    const eventId = currentVoteSession?.eventId;
    const dynamicEvent = DYNAMIC_WORLD_EVENTS.find(e => e.id === eventId);

    if (dynamicEvent && eventId) {
      setIsProcessing(true);
      try {
        const res = DynamicDMEngine.executeDynamicChoice(
          eventId,
          chosenOptionId,
          gameState,
          DYNAMIC_WORLD_EVENTS
        );

        if (res.success && res.updatedState) {
          setGameState(res.updatedState);
          if (sessionManager.isOnline && res.updatedState.worldState) {
            sessionManager.syncWorldState(res.updatedState.worldState);
          }
          if (res.toastMessage) showToast(res.toastMessage);
          if (res.combatConfig) {
            initiateCombat(res.combatConfig.enemyId, gameState.currentNodeId, { enemyIds: res.combatConfig.enemyIds, state: res.updatedState });
          }
        } else if (res.error) {
          showToast(res.error);
        }
      } catch (err) {
        console.error('Error resolving dynamic event outcome:', err);
      } finally {
        setIsProcessing(false);
      }
      return;
    }

    const node = STORY_GRAPH[gameState.currentNodeId];
    const choice = node?.choices.find(c => c.id === chosenOptionId);

    sessionManager.updateWorldState(ws => ({
      ...ws,
      decisionsHistory: [
        ...ws.decisionsHistory,
        {
          nodeId: gameState.currentNodeId,
          choiceTextEn: currentVoteSession?.titleEn || 'Party Decision',
          choiceTextTh: currentVoteSession?.titleTh || 'การตัดสินใจของปาร์ตี้',
          chosenBy: 'vote' as const,
          timestamp: Date.now()
        }
      ]
    }));

    if (choice) {
      handleSelectChoice(choice);
    }
    showToast(
      language === 'th'
        ? `📜 มติปาร์ตี้ได้รับการตัดสินแล้ว!`
        : `📜 Party Decision Concluded!`
    );
  };

  const handleSendReactionPing = (emoji: string, textEn: string, textTh: string) => {
    sessionManager.sendPartyPing(emoji, textEn, textTh);
  };

  const handleExecuteCoopCombo = (combo: CoopSynergyCombo) => {
    combat.coopCombo(combo, (targetId, damage) => {
      if (!sessionManager.isOnline) return;
      sessionManager.dispatchCombatAction('COMBO', {
        comboId: combo.id, cooldownTurns: combo.cooldownTurns ?? 3, apCost: combo.apCost, targetId, damage
      });
      sessionManager.sendPartyPing('⚡', `Executed ${combo.nameEn}!`, `ปลดปล่อยคอมโบ: ${combo.nameTh}!`);
    });
  };

  const handleCombatVictory = (from: BattleSetup, rewards: BattleRewards, survivors: Companion[]) => {
    let party = survivors;
    const boss = rewards.enemies.find(e => e.isBoss);
    if (boss && party.length > 0) {
      party = CompanionIntelligenceEngine.recordBossVictory(party, boss.nameEn, boss.nameTh, gameState.player.name);
    }
    if (sessionManager.isOnline) sessionManager.syncCompanionState(party);
    setGameState(prev => ({
      ...prev,
      ...recordKills(prev, rewards.enemies),
      party,
      coopCooldowns: {},
      storyFlags: from.sourceChoiceId ? { ...prev.storyFlags, [`cleared_${from.sourceChoiceId}`]: true } : prev.storyFlags
    }));
    if (rewards.newLevel > rewards.oldLevel) setPendingLevelUp({ oldLevel: rewards.oldLevel, newLevel: rewards.newLevel });

    const isTh = language === 'th';
    setOutcomeScene({
      icon: '🏆',
      title: isTh ? 'ชัยชนะของปาร์ตี้!' : 'Victory!',
      narrative: isTh
        ? `กำจัด ${rewards.enemies.filter(e => !e.escaped).map(e => e.nameTh.replace(/\s*\([^)]*\)/, '')).join(', ') || 'ไม่มีใคร'} สำเร็จ`
        : `You defeated ${rewards.enemies.map(e => e.nameEn).join(', ')}.`,
      lines: [
        `✨ +${rewards.xp} XP`,
        `🪙 +${rewards.gold} Gold`,
        ...[...new Set(rewards.enemies.map(e => kindOf(e.id)))].filter(k => { const was = gameState.bestiary?.[k] || 0; return knownTier(was + rewards.enemies.filter(e => kindOf(e.id) === k && !e.escaped).length) > knownTier(was); }).map(k => `📖 ${isTh ? 'รู้จักมันดีขึ้น: ดาเมจใส่' : 'You know it better now: +5% damage to '}${(isTh ? ENEMY_TEMPLATES[k]?.nameTh : ENEMY_TEMPLATES[k]?.nameEn)?.replace(/\s*\([^)]*\)/, '')}${isTh ? ' +5%' : ''}`)
      ],
      items: rewards.loot,
      tone: 'success',
      onContinue: () => {
        setOutcomeScene(null);
        combat.reset();
        if (from.onWin) {
          const { choice, beat } = from.onWin;
          const isHere = from.returnNodeId === gameState.currentNodeId;
          setGameMode(activeStageId ? 'stage' : 'story');
          playStoryBeat(choice, beat, 'success', () => { if (!isHere) goTo(from.returnNodeId); });
          return;
        }
        // Coming back to the scene we left must not run its arrival effects again.
        if (from.returnNodeId === gameState.currentNodeId && !from.returnNodeId.startsWith('stage_encounter_')) {
          setGameMode(activeStageId ? 'stage' : 'story');
        } else goTo(from.returnNodeId);
      }
    });
  };

  /** Out of the lodge and into trouble. Part of the day goes by. */
  const handleHunt = (ground: HuntingGround) => {
    setShop(null);
    spendTime(1);
    const wanted = huntsOf(gameState).list.filter(h => h.got < h.need).map(h => h.kind);
    const kinds = huntParty(ground, gameState.player.level, 1 + gameState.party.filter(c => !c.isDowned).length, wanted);
    initiateCombat(kinds[0], gameState.currentNodeId, { enemyIds: kinds, background: ground.background, opening: Math.random() < 0.3 ? 'advantage' : 'normal' });
  };

  const combatBlocked = () => showToast(language === 'th' ? '⚔️ ทำสิ่งนี้ระหว่างการต่อสู้ไม่ได้' : '⚔️ You cannot do that in battle');

  // =================== CAMP REST & CONVERSATION ===================

  const shortRestsLeft = SHORT_RESTS - Number(gameState.storyFlags.shortRestsUsed || 0);
  const hasRations = gameState.inventory.some(i => i.id === 'trail_rations');

  /** A long rest in the wild eats one pack of rations and restores everything. */
  const handleLongRest = () => {
    if (!hasRations) return;
    setGameState(prev => ({
      ...prev,
      player: restHero(prev.player),
      party: prev.party.map(restHero),
      inventory: takeFromBag(prev.inventory, 'trail_rations'),
      storyFlags: { ...prev.storyFlags, shortRestsUsed: 0 }
    }));
    spendTime('morning');
    showToast(translations[language].restSuccess);
  };

  /** A short rest restores half of max HP and a quarter of max MP, twice per long rest. */
  const handleShortRest = () => {
    if (shortRestsLeft <= 0) return;
    const breathe = <T extends PlayerStats | Companion>(h: T): T => ({
      ...h,
      isDowned: false,
      deathSaves: undefined,
      hp: powerOf(h).secondWind ? h.maxHp : Math.min(h.maxHp, h.hp + Math.ceil(h.maxHp / 2)),
      mp: Math.min(h.maxMp, h.mp + Math.ceil(h.maxMp / 4))
    });
    setGameState(prev => ({
      ...prev,
      player: breathe(prev.player),
      party: prev.party.map(breathe),
      storyFlags: { ...prev.storyFlags, shortRestsUsed: Number(prev.storyFlags.shortRestsUsed || 0) + 1 }
    }));
    spendTime(1);
    showToast(language === 'th' ? '🔥 พักสั้น: ฟื้น HP ครึ่งหนึ่ง และ MP บางส่วน' : '🔥 Short rest: half HP and some MP back');
  };

  const handleCompanionChat = (companionId: string, replyType: 'supportive' | 'curious' | 'stern') => {
    let finalParty: Companion[] = [];
    setGameState(prev => {
      const comp = prev.party.find(c => c.id === companionId);
      if (!comp) return prev;
      if (hasTalkedToday(prev, comp)) return prev;
      const bonding = CompanionIntelligenceEngine.recordCampBonding(comp, replyType, prev.player.name);
      bonding.updatedCompanion.talkDay = prev.realm?.day ?? 1;
      finalParty = prev.party.map(c => c.id === companionId ? bonding.updatedCompanion : c);
      return { ...prev, party: finalParty };
    });
    if (sessionManager.isOnline && finalParty.length > 0) {
      sessionManager.syncCompanionState(finalParty);
    }
    showToast(
      language === 'th'
        ? 'ความผูกพันและบันทึกความทรงจำกับสหายร่วมรบได้รับการจารึก!'
        : 'Companion relationship deepened and memory etched!'
    );
  };

  const handleShareFood = (companionId: string, item: Item) => {
    let finalParty: Companion[] = [];
    setGameState(prev => {
      const companion = prev.party.find(c => c.id === companionId);
      if (!companion) return prev;

      let newInv = [...prev.inventory];
      const itemIdx = newInv.findIndex(i => i.id === item.id);
      if (itemIdx === -1) return prev;

      if ((newInv[itemIdx].quantity || 1) > 1) {
        newInv[itemIdx] = { ...newInv[itemIdx], quantity: (newInv[itemIdx].quantity || 1) - 1 };
      } else {
        newInv.splice(itemIdx, 1);
      }

      const hpBoost = item.hpRestore || 20;
      const mpBoost = item.mpRestore || 8;
      const updatedComp = CompanionIntelligenceEngine.recordMemory({
        ...companion,
        hp: Math.min(companion.maxHp, companion.hp + hpBoost),
        mp: Math.min(companion.maxMp, companion.mp + mpBoost),
        isDowned: false
      }, {
        type: 'camp_bonding',
        titleEn: `Shared ${item.nameFallbackEn}`,
        titleTh: `แบ่งปัน ${item.nameFallbackTh}`,
        descriptionEn: `Shared a warm, nourishing meal around the hearthfire.`,
        descriptionTh: `ร่วมรับประทานอาหารรอบกองไฟ ฟื้นฟูพละกำลังและความไว้วางใจ`,
        approvalDelta: companion.giftDay === (prev.realm?.day ?? 1) ? 0 : 3
      });
      updatedComp.giftDay = prev.realm?.day ?? 1;

      finalParty = prev.party.map(c => c.id === companionId ? updatedComp : c);

      return {
        ...prev,
        inventory: newInv,
        party: finalParty
      };
    });
    if (sessionManager.isOnline && finalParty.length > 0) {
      sessionManager.syncCompanionState(finalParty);
    }
    showToast(language === 'th' ? 'ร่วมรับประทานอาหารรอบกองไฟ ความสัมพันธ์เพิ่มขึ้น!' : 'Shared food around the campfire! Morale boosted.');
  };

  const handleReviveCompanion = (companionId: string) => {
    setGameState(prev => {
      const comp = prev.party.find(c => c.id === companionId);
      if (!comp || !comp.isDowned) return prev;

      let newInv = [...prev.inventory];
      const reviveItemIdx = newInv.findIndex(i => i.revivesDowned && (i.quantity || 1) > 0);
      if (reviveItemIdx === -1) {
        showToast(language === 'th' ? 'ไม่มีไอเทมชุบชีวิตในกระเป๋า' : 'No revive item in bag');
        return prev;
      }

      const reviveItem = newInv[reviveItemIdx];
      if ((reviveItem.quantity || 1) > 1) {
        newInv[reviveItemIdx] = { ...reviveItem, quantity: (reviveItem.quantity || 1) - 1 };
      } else {
        newInv.splice(reviveItemIdx, 1);
      }

      const reviveHp = reviveItem.hpRestore || Math.max(15, Math.floor(comp.maxHp * 0.5));
      const revivedParty = CompanionIntelligenceEngine.recordCombatRevive(
        prev.party.map(c => c.id === companionId ? { ...c, isDowned: false, hp: Math.min(c.maxHp, Math.max(c.hp, reviveHp)), statusEffects: [] } : c),
        companionId,
        prev.player.name
      );

      showToast(
        language === 'th'
          ? `✨ ชุบชีวิต ${comp.name} สำเร็จ! (${reviveHp} HP)`
          : `✨ Successfully resurrected ${comp.name}! (${reviveHp} HP)`
      );

      return {
        ...prev,
        inventory: newInv,
        party: revivedParty
      };
    });
  };

  const handleEquipItem = (item: Item, targetCharacterId: string = 'player') => {
    const slot = gearSlot(item);
    if (slot) swapGear(targetCharacterId, slot, item);
  };

  const handleUnequipItem = (slot: GearSlot, targetCharacterId: string = 'player') =>
    swapGear(targetCharacterId, slot);

  /** Same path for the hero and companions, so gear bonuses always match what is worn. */
  const swapGear = (targetId: string, slot: GearSlot, item?: Item) => {
    const wearer = targetId === 'player' ? gameState.player : gameState.party.find(c => c.id === targetId);
    if (!wearer || (item && !gameState.inventory.some(i => i.id === item.id))) return;
    const { hero, removed, alsoRemoved } = changeGear(wearer, slot, item);
    let inventory = item ? takeFromBag(gameState.inventory, item.id, item) : gameState.inventory;
    if (removed) inventory = addToBag(inventory, removed);
    if (alsoRemoved) inventory = addToBag(inventory, alsoRemoved);
    setGameState(prev => targetId === 'player'
      ? { ...prev, player: hero as PlayerStats, inventory }
      : { ...prev, party: prev.party.map(c => (c.id === targetId ? (hero as Companion) : c)), inventory });
    const shown = item || removed;
    if (shown) {
      const name = language === 'th' ? shown.nameFallbackTh : shown.nameFallbackEn;
      showToast(item
        ? (language === 'th' ? `สวมใส่ ${name} ให้ ${wearer.name}` : `${wearer.name} equipped ${name}`)
        : (language === 'th' ? `ถอด ${name} ของ ${wearer.name} เก็บเข้ากระเป๋า` : `${wearer.name} took off ${name}`));
    }
  };

  const handleUseItemFromModal = (itemId: string, targetCharacterId: string = 'player') => {
    if (itemId === 'mystery_box') {
      const got = openBox(gameState.player.level);
      setGameState(prev => ({ ...prev, inventory: addToBag(takeFromBag(prev.inventory, 'mystery_box'), got) }));
      soundManager.playLevelUp();
      showToast(language === 'th' ? `🎁 ในกล่องคือ ${got.nameFallbackTh.replace(/\s*\([^)]*\)/, '')}!` : `🎁 Inside: ${got.nameFallbackEn}!`);
      return;
    }
    const copy = JSON.parse(JSON.stringify({
      player: gameState.player, party: gameState.party, inventory: gameState.inventory
    })) as Pick<GameSaveData, 'player' | 'party' | 'inventory'>;
    const target = targetCharacterId === 'player' ? copy.player : copy.party.find(c => c.id === targetCharacterId);
    const res = CombatEngine.executeUseItem(copy.player, itemId, copy.inventory, target);
    if (!res.success) {
      showToast((language === 'th' ? res.failMessageTh : res.failMessageEn) || '');
      return;
    }
    setGameState(prev => ({ ...prev, ...copy }));
    showToast(language === 'th' ? 'ใช้งานไอเทมเรียบร้อยแล้ว' : 'Item consumed.');
  };

  // =================== PARTY FORMATION & AI MODE ===================

  const handleUpdateFormation = (characterId: string, formation: FormationRow) => {
    setGameState(prev => {
      if (characterId === 'player') {
        return { ...prev, player: { ...prev.player, formation } };
      }
      const updated = prev.party.map(c => c.id === characterId ? { ...c, formation } : c);
      return { ...prev, party: updated };
    });
  };

  // =================== SAVE & LOAD ===================

  const handleSaveGame = () => {
    const ok = SaveSystem.saveGame({
      ...gameState,
      language,
      activeStageId: activeStageId || undefined,
      gameMode: gameMode === 'stage' ? 'stage' : 'story'
    });
    if (ok) {
      showToast(translations[language].savedAlert);
    }
  };

  const handleRetryEncounter = () => {
    ChoiceResolutionEngine.forceReset();
    setGameMode('combat');
    combat.retry();
  };

  const leaveCurrentGame = () => {
    combat.reset();
    setIsProcessing(false);
    setOutcomeScene(null);
    setActiveRollRequest(null);
    setActiveStageRoll(null);
    setActiveDynamicRoll(null);
    setPendingLevelUp(null);
    interruptedStageRef.current = null;
    ChoiceResolutionEngine.forceReset();
  };

  const handleGameOverRestart = () => {
    leaveCurrentGame();
    setGameState(prev => ({ ...prev, player: restHero(prev.player), party: prev.party.map(restHero) }));
    setGameMode('title');
  };

  const handleLoadGame = () => {
    leaveCurrentGame();

    const saved = SaveSystem.loadGame();
    if (saved) {
      setGameState(syncTeam({ ...saved, realm: saved.realm || newRealm(), company: companyOf(saved), player: syncPowers(saved.player), party: saved.party.map(syncPowers), waitingCompanions: saved.waitingCompanions.map(syncPowers) }));
      if (saved.language) setLanguage(saved.language);
      if (saved.activeStageId && StageEngine.getStage(saved.activeStageId)) {
        setActiveStageId(saved.activeStageId);
        setGameMode('stage');
      } else {
        setActiveStageId(null);
        setGameMode('story');
      }
      showToast(translations[saved.language || language].loadedAlert);
    } else {
      showToast(translations[language].noSaveFound);
    }
  };

  const handleStartNewGame = (hero: PlayerStats, setup: NewGameSetup) => {
    leaveCurrentGame();
    const kit = KITS.find(k => k.id === setup.kitId) || KITS[0], motive = MOTIVES.find(m => m.id === setup.motiveId);

    // Add starting item from background if available
    const bgDef = hero.backgroundId ? BACKGROUNDS[hero.backgroundId] : undefined;
    const bgStartingItems: Item[] = [];
    if (bgDef?.startingItemId && GAME_ITEMS[bgDef.startingItemId]) {
      bgStartingItems.push({ ...GAME_ITEMS[bgDef.startingItemId], quantity: 1 });
    }

    // Contextual starting faction standings based on Race & Background
    const initialReputation = {
      village: hero.raceId === 'human' ? 25 : (hero.raceId === 'orc' || hero.raceId === 'tiefling' ? 10 : 20),
      guild: (hero.backgroundId === 'soldier' || hero.backgroundId === 'clan_warrior' || hero.backgroundId === 'mercenary') ? 25 : 10,
      outlaws: (hero.backgroundId === 'outcast' || hero.backgroundId === 'mercenary' || hero.backgroundId === 'wanderer') ? 15 : 0,
      cult: hero.backgroundId === 'cult_escapee' ? -60 : -40
    };

    setActiveStageId(null);
    const fresh: GameSaveData = {
      version: 3,
      difficulty: setup.difficulty,
      realm: newRealm(),
      company: newCompany(),
      rulesVersion: RULES_VERSION,
      campaignSeed: Math.floor(Math.random() * 1e9),
      timestamp: Date.now(),
      language,
      player: hero,
      party: [],
      waitingCompanions: [],
      inventory: [
        ...Object.entries(kit.items).map(([id, quantity]) => ({ ...GAME_ITEMS[id], quantity })),
        ...bgStartingItems
      ].reduce<Item[]>((bag, i) => addToBag(bag, i, i.quantity), []),
      quests: newQuestLog(),
      currentNodeId: originNodeId(hero.raceId, hero.temperId),
      visitedNodes: [originNodeId(hero.raceId, hero.temperId)],
      consumedChoiceIds: [],
      storyFlags: {},
      reputation: initialReputation,
      guildRank: 'novice',
      unlockedLocations: ['eldermoor', 'aetherwood'],
      unlockedCodexIds: ['codex_aria', 'codex_kael', 'codex_mira', 'codex_eldermoor', 'codex_aetherwood', 'codex_shadow_wolf', 'codex_fac_eldermoor', 'codex_fac_guild'],
      campConversationIndex: 0,
      worldState: WorldStateEngine.createInitialWorldState()
    };
    const ready = motive ? applyConsequence(fresh, motive.start, language).state : fresh;
    setGameState({ ...ready, player: syncPowers({ ...ready.player, gold: ready.player.gold + kit.gold }) });
    setGameMode('story');
  };

  const handleResetGame = () => {
    leaveCurrentGame();
    SaveSystem.clearSave();
    setGameMode('title');
    setShowSettings(false);
  };

  const currentNode = STORY_GRAPH[gameState.currentNodeId] || STORY_GRAPH['village_hub'];
  const currentStage: StageDefinition | null = activeStageId ? StageEngine.getStage(activeStageId) : null;
  const sceneType = activeStageId && currentStage ? currentStage.background
    : currentNode.later?.when(gameState) ? currentNode.later.background : currentNode.background;
  const currentLocationName = gameMode === 'stage' && currentStage
    ? (language === 'th' ? currentStage.titleTh : currentStage.titleEn)
    : (language === 'th' ? currentNode.sceneNameTh : currentNode.sceneNameEn);

  return (
    <div className="relative h-screen h-[100dvh] w-full bg-[#070b14] text-slate-100 flex flex-col font-['Noto_Sans_Thai',sans-serif] overflow-hidden select-none">
      {/* Dynamic Background */}
      {gameMode !== 'title' && (
        <SceneBackground type={sceneType} />
      )}

      {/* Floating Feedback Toast */}
      {toastMessage && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-slate-900/95 border border-amber-500 text-amber-200 text-xs sm:text-sm font-semibold shadow-2xl animate-bounce">
          {toastMessage}
        </div>
      )}

      {/* Title Screen Mode */}
      {gameMode === 'title' && (
        <TitleScreen
          language={language}
          onSetLanguage={setLanguage}
          onStartGame={handleStartNewGame}
          onLoadGame={handleLoadGame}
          hasSaveGame={SaveSystem.hasSaveGame()}
          onOpenSettings={() => setShowSettings(true)}
          onOpenCodex={() => setShowCodex(true)}
          onOpenOnlineParty={IN_APP ? undefined : () => setShowOnlineParty(true)}
        />
      )}

      {/* Exploration / Story Mode */}
      {gameMode === 'story' && (
        <>
          <HeaderHUD
            realm={gameState.realm}
            onOpenRealm={() => setShowRealm(true)}
            player={gameState.player}
            party={gameState.party}
            language={language}
            onOpenInventory={() => setShowInventory(true)}
            onOpenQuests={() => setShowQuests(true)}
            onOpenCharacter={() => setShowCharacter(true)}
            onOpenParty={() => setShowParty(true)}
            onOpenCamp={() => setShowCamp(true)}
            onOpenMap={() => setShowMap(true)}
            onOpenSettings={() => setShowSettings(true)}
            onOpenDebug={import.meta.env.DEV ? () => setShowDebug(true) : undefined}
            onSaveGame={handleSaveGame}
            onToggleLanguage={() => setLanguage(l => l === 'th' ? 'en' : 'th')}
            onOpenCodex={() => setShowCodex(true)}
            onOpenTavern={() => setShowTavern(true)}
            onOpenSkillTree={() => setShowSkillTree(true)}
            onOpenPotionShop={() => setShop('cauldron')}
            onOpenTrainer={() => { setActiveTrainerId('blacksmith_aldric'); setShowSkillTrainer(true); }}
            onOpenEquipmentShop={() => setShop('smith')}
            onOpenOnlineParty={IN_APP ? undefined : () => setShowOnlineParty(true)}
            onReturnToMainMenu={handleRequestReturnToMainMenu}
            isOnlineParty={sessionManager.isOnline}
            onlinePlayerCount={onlineSession?.players?.length || 1}
            locationName={currentLocationName}
          />

          <main key={`${gameMode}:${activeStageId || gameState.currentNodeId}`} className="flex-1 min-h-0 w-full flex flex-col items-center justify-start p-2 sm:p-4 overflow-y-auto overscroll-contain pb-28 md:pb-8 touch-scroll">
            <StoryView
              currentNode={currentNode}
              gameState={gameState}
              language={language}
              onSelectChoice={handleSelectChoice}
              isProcessing={isProcessing}
              onInitiatePartyVote={sessionManager.isOnline ? handleInitiateStoryVote : undefined}
              onTriggerDynamicDMEvent={handleTriggerDynamicDMEvent}
              isOnlineParty={sessionManager.isOnline}
            />
          </main>
        </>
      )}

      {/* Data-Driven Stage Architecture Mode (100+ Stages) */}
      {gameMode === 'stage' && currentStage && (
        <>
          <HeaderHUD
            realm={gameState.realm}
            onOpenRealm={() => setShowRealm(true)}
            player={gameState.player}
            party={gameState.party}
            language={language}
            onOpenInventory={() => setShowInventory(true)}
            onOpenQuests={() => setShowQuests(true)}
            onOpenCharacter={() => setShowCharacter(true)}
            onOpenParty={() => setShowParty(true)}
            onOpenCamp={() => setShowCamp(true)}
            onOpenMap={() => setShowMap(true)}
            onOpenSettings={() => setShowSettings(true)}
            onOpenDebug={import.meta.env.DEV ? () => setShowDebug(true) : undefined}
            onSaveGame={handleSaveGame}
            onToggleLanguage={() => setLanguage(l => l === 'th' ? 'en' : 'th')}
            onOpenCodex={() => setShowCodex(true)}
            onOpenTavern={() => setShowTavern(true)}
            onOpenSkillTree={() => setShowSkillTree(true)}
            onOpenPotionShop={() => setShop('cauldron')}
            onOpenTrainer={() => { setActiveTrainerId('blacksmith_aldric'); setShowSkillTrainer(true); }}
            onOpenEquipmentShop={() => setShop('smith')}
            onOpenOnlineParty={IN_APP ? undefined : () => setShowOnlineParty(true)}
            onReturnToMainMenu={handleRequestReturnToMainMenu}
            isOnlineParty={sessionManager.isOnline}
            onlinePlayerCount={onlineSession?.players?.length || 1}
            locationName={currentLocationName}
          />

          <main key={`${gameMode}:${activeStageId || gameState.currentNodeId}`} className="flex-1 min-h-0 w-full flex flex-col items-center justify-start p-2 sm:p-4 overflow-y-auto overscroll-contain pb-28 md:pb-8 touch-scroll">
            <StageView
              stage={currentStage}
              gameState={gameState}
              language={language}
              onSelectChoice={handleSelectStageChoice}
              onOpenMap={() => setShowMap(true)}
              onReturnToVillage={() => navigateToStoryNode('village_hub')}
              isProcessing={isProcessing}
              onTriggerDynamicDMEvent={handleTriggerDynamicDMEvent}
              onDiscoverClue={handleDiscoverClue}
            />
          </main>
        </>
      )}

      {/* Dedicated Tactical Party Combat Mode */}
      {gameMode === 'combat' && combat.enemies.length > 0 && (
        <>
          <HeaderHUD
            realm={gameState.realm}
            onOpenRealm={() => setShowRealm(true)}
            player={gameState.player}
            party={gameState.party}
            language={language}
            onOpenInventory={combatBlocked}
            onOpenQuests={() => setShowQuests(true)}
            onOpenCharacter={() => setShowCharacter(true)}
            onOpenParty={combatBlocked}
            onOpenCamp={combatBlocked}
            onOpenMap={combatBlocked}
            onOpenSettings={() => setShowSettings(true)}
            onOpenDebug={import.meta.env.DEV ? () => setShowDebug(true) : undefined}
            onSaveGame={combatBlocked}
            onToggleLanguage={() => setLanguage(l => l === 'th' ? 'en' : 'th')}
            onOpenOnlineParty={IN_APP ? undefined : () => setShowOnlineParty(true)}
            onReturnToMainMenu={handleRequestReturnToMainMenu}
            isOnlineParty={sessionManager.isOnline}
            onlinePlayerCount={onlineSession?.players?.length || 1}
            locationName={language === 'th' ? 'สมรภูมิการต่อสู้' : 'Battlefield'}
          />

          <main key={`${gameMode}:${activeStageId || gameState.currentNodeId}`} className="flex-1 min-h-0 w-full flex flex-col items-center justify-start p-2 sm:p-4 overflow-y-auto overscroll-contain pb-28 md:pb-8 touch-scroll">
            <CombatView
              background={combat.background || sceneType}
              player={gameState.player}
              party={gameState.party}
              enemies={combat.enemies}
              selectedEnemyId={combat.selectedEnemyId}
              onSelectTarget={combat.setSelectedEnemyId}
              language={language}
              combatLog={combat.log}
              turnOrder={combat.turnOrder}
              activeTurnId={combat.activeId}
              round={combat.round}
              isPlayerTurn={combat.isPlayerTurn}
              inventory={gameState.inventory}
              onPlayerAttack={combat.attack}
              onPlayerSkill={combat.skill}
              onPlayerDefend={combat.defend}
              onSwapWeapon={combat.canSwap ? combat.swapWeapon : undefined}
              onPlayerSynergy={combat.synergy}
              onPlayerHelpAlly={combat.helpAlly}
              onPlayerUseItem={combat.useItem}
              onPlayerRun={combat.flee}
              isProcessing={!combat.isPlayerTurn}
              teamMoves={combat.moves}
              teamOrder={combat.teamOrder}
              onTeamOrder={combat.giveOrder}
              onTeamMove={combat.signature}
              onPlayerDeathSave={combat.deathSave}
              onPassTurn={combat.pass}
              activeActorName={activeActorName || gameState.player.name}
              isLocalPlayerTurn={!sessionManager.isOnline || isLocalPlayerTurn}
              turnTimeRemaining={sessionManager.isOnline ? turnCountdown : undefined}
              availableCoopCombos={availableCoopCombos}
              onExecuteCoopCombo={handleExecuteCoopCombo}
              onSendReactionPing={handleSendReactionPing}
              recentPings={onlineSession.recentPings}
            />
          </main>
        </>
      )}

      {gameMode === 'epilogue' && (
        <div className="absolute inset-0 overflow-y-auto">
          <EpilogueScreen
            gameState={gameState}
            language={language}
            onRechoose={() => {
              const back = beforeEnding.current;
              if (back) { setGameState(back); setGameMode('story'); }
              else navigateToStoryNode('ch4_last_choice');
            }}
            onKeepPlaying={() => navigateToStoryNode('village_hub')}
            onTitle={() => { SaveSystem.saveGame(gameState); setGameMode('title'); }}
          />
        </div>
      )}

      {/* Chapter 1 Complete Mode */}
      {gameMode === 'chapter_complete' && (
        <ChapterCompleteModal
          player={gameState.player}
          language={language}
          saved={Number(gameState.storyFlags.villagersSaved ?? 0)}
          onContinue={() => navigateToStoryNode('ch1_linna_door')}
        />
      )}

      {/* Game Over Modal */}
      {gameMode === 'game_over' && (
        <GameOverModal
          language={language}
          onRetry={handleLoadGame}
          onRetryEncounter={combat.canRetry() ? handleRetryEncounter : undefined}
          onRestart={handleGameOverRestart}
          hasSave={SaveSystem.hasSaveGame()}
        />
      )}

      {(gameMode === 'story' || gameMode === 'stage') && <RealmTicker gameState={gameState} language={language} isQuiet={!!outcomeScene || !!activeRollRequest || showRealm} onOpen={() => setShowRealm(true)} />}
      {showRealm && <RealmModal gameState={gameState} language={language} pace={pace} onPace={setPace} onAct={handleWorldOption} onClose={() => setShowRealm(false)} />}

      {outcomeScene && <OutcomeModal scene={outcomeScene} language={language} />}

      {/* Interactive Manual D20 Roll Modal */}
      {activeRollRequest && (
        <DiceRollModal
          request={activeRollRequest}
          hero={gameState.player}
          language={language}
          team={sessionManager.isOnline ? [] : gameState.party.filter(c => !c.isDowned)}
          onRollComplete={handleDiceRollComplete}
        />
      )}

      {/* Party Modal */}
      {showParty && (
        <PartyModal
          gameState={gameState}
          language={language}
          onChange={changeCompany}
          onClose={() => setShowParty(false)}
          onUpdateFormation={handleUpdateFormation}
          onOpenInventoryForMember={(memberId) => {
            setSelectedInventoryMemberId(memberId);
            setShowParty(false);
            setShowInventory(true);
          }}
          onReviveCompanion={handleReviveCompanion}
        />
      )}

      {/* Camp Modal */}
      {showCamp && (
        <CampModal
          player={gameState.player}
          party={gameState.party}
          inventory={gameState.inventory}
          language={language}
          onClose={() => setShowCamp(false)}
          onLongRest={handleLongRest}
          canLongRest={hasRations}
          onShortRest={handleShortRest}
          shortRestsLeft={shortRestsLeft}
          gameState={gameState}
          onTalk={(id, reply) => changeCompany(s => talk(s, id, reply))}
          onCompanionChat={handleCompanionChat}
          onShareFood={handleShareFood}
          onReviveCompanion={handleReviveCompanion}
          onCraft={handleCraft}
        />
      )}

      {/* World Map Modal */}
      {showMap && (
        <WorldMapModal
          gameState={gameState}
          language={language}
          onClose={() => setShowMap(false)}
          onTravelToRegion={(regionId) => {
            const reg = DETAILED_WORLD_REGIONS[regionId];
            if (reg && reg.defaultStageId) {
              navigateToStage(reg.defaultStageId);
            } else if (regionId === 'eldermoor') {
              navigateToStoryNode('village_hub');
            } else if (regionId === 'aetherwood') {
              navigateToStoryNode('forest_entrance');
            } else {
              showToast(language === 'th' ? 'ดินแดนนี้จะเปิดให้สำรวจเต็มรูปแบบในบทถัดไป' : 'This region will unlock in the next chapter.');
            }
          }}
          onSelectStage={(stageId) => navigateToStage(stageId)}
          onDeduceMystery={handleDeduceMystery}
        />
      )}

      {/* Secondary Feature Modals */}
      {showInventory && (
        <InventoryModal
          player={gameState.player}
          party={gameState.party}
          inventory={gameState.inventory}
          language={language}
          initialCharacterId={selectedInventoryMemberId}
          onClose={() => {
            setShowInventory(false);
            setSelectedInventoryMemberId('player');
          }}
          onUseItem={handleUseItemFromModal}
          onEquipItem={handleEquipItem}
          onUnequipItem={handleUnequipItem}
        />
      )}

      {showQuests && (
        <QuestModal
          gameState={gameState}
          quests={gameState.quests}
          language={language}
          onClose={() => setShowQuests(false)}
        />
      )}

      {showCharacter && (
        <CharacterModal
          player={gameState.player}
          party={gameState.party}
          language={language}
          initialCharacterId={selectedCharacterModalId}
          reputation={gameState.reputation}
          onOpenSkillTree={() => {
            setShowCharacter(false);
            setShowSkillTree(true);
          }}
          onClose={() => {
            setShowCharacter(false);
            setSelectedCharacterModalId('player');
          }}
        />
      )}

      {/* Skill Tree Modal */}
      {showSkillTree && (
        <SkillTreeModal
          player={gameState.player}
          language={language}
          onUnlockSkill={handleUnlockSkill}
          onUpgradeSkill={handleUpgradeSkill}
          onSpecialise={handleSpecialise}
          onClose={() => setShowSkillTree(false)}
        />
      )}

      {/* Skill Trainer Modal */}
      {showSkillTrainer && (
        <SkillTrainerModal
          trainerId={activeTrainerId}
          player={gameState.player}
          language={language}
          reputation={gameState.reputation}
          onLearnSkill={handleLearnTrainerSkill}
          onClose={() => setShowSkillTrainer(false)}
        />
      )}

      {shop && (
        <ShopModal key={shop} shopId={shop} gameState={gameState} language={language} onChange={fn => setGameState(fn)} onSwitch={setShop} onHunt={handleHunt} onClose={() => setShop(null)} />
      )}

      {/* Level Up Milestone Modal */}
      {pendingLevelUp && !outcomeScene && (
        <LevelUpModal
          player={gameState.player}
          oldLevel={pendingLevelUp.oldLevel}
          newLevel={pendingLevelUp.newLevel}
          language={language}
          onApplyReward={handleLevelUpReward}
        />
      )}

      {showSettings && (
        <SettingsModal
          language={language}
          onSetLanguage={setLanguage}
          onClose={() => setShowSettings(false)}
          onResetGame={handleResetGame}
          onReturnToMainMenu={handleRequestReturnToMainMenu}
        />
      )}

      {showDebug && (
        <DebugModal
          gameState={gameState}
          language={language}
          onClose={() => setShowDebug(false)}
          onJumpToNode={navigateToStoryNode}
          onAddGold={(amount) => {
            setGameState(p => ({ ...p, player: { ...p.player, gold: p.player.gold + amount } }));
            showToast(`+${amount} Gold added`);
          }}
          onFullHeal={() => {
            setGameState(p => ({
              ...p,
              player: { ...p.player, hp: p.player.maxHp, mp: p.player.maxMp, isDowned: false },
              party: p.party.map(c => ({ ...c, hp: c.maxHp, mp: c.maxMp, isDowned: false }))
            }));
            showToast('Party fully healed!');
          }}
        />
      )}

      {showCodex && (
        <CodexModal
          unlockedIds={gameState.unlockedCodexIds}
          language={language}
          worldState={WorldStateEngine.ensureWorldState(gameState)}
          reputation={gameState.reputation}
          onClose={() => setShowCodex(false)}
        />
      )}

      {/* Tavern Modal */}
      {showTavern && (
        <TavernModal
          isOpen={showTavern}
          onClose={() => setShowTavern(false)}
          player={gameState.player}
          party={gameState.party}
          language={language}
          gameState={gameState}
          onPurchaseItem={handlePurchaseTavernItem}
          onRestParty={handleTavernRestParty}
          onBuyRound={handleTavernBuyRound}
          onGamblePayout={handleGamblePayout}
          onUnlockRumor={handleUnlockRumor}
        />
      )}

      {/* Online Co-op Party Modal */}
      <OnlinePartyModal
        isOpen={showOnlineParty}
        onClose={() => setShowOnlineParty(false)}
        player={gameState.player}
        language={language}
        onStartOnlineAdventure={handleStartOnlineAdventure}
        initialCode={pendingInvitePartyCode}
      />

      {/* Story Decision Party Voting Modal */}
      {currentVoteSession && (
        <StoryVoteModal
          isOpen={showStoryVote}
          voteSession={currentVoteSession}
          playerClass={gameState.player.classId}
          playerId={sessionManager.localPlayerId}
          isHost={sessionManager.isHost || !sessionManager.isOnline}
          language={language}
          onVoteConcluded={handleVoteConcluded}
        />
      )}

      {/* Dynamic DM Director & Encounter Modal */}
      {currentDynamicDelivery && (
        <DynamicDMDirectorModal
          isOpen={showDynamicDMModal}
          delivery={currentDynamicDelivery}
          language={language}
          playerClass={gameState.player.classId}
          gameState={gameState}
          isProcessing={isProcessing}
          isOnlineParty={sessionManager.isOnline}
          isHost={sessionManager.isHost || !sessionManager.isOnline}
          onSelectOption={handleDynamicOptionSelected}
          onStartVote={() => {
            setShowDynamicDMModal(false);
            if (currentDynamicDelivery) {
              setCurrentVoteSession(currentDynamicDelivery.selectedEvent.voteSession);
              setShowStoryVote(true);
              sessionManager.startStoryVote(currentDynamicDelivery.selectedEvent.voteSession);
            }
          }}
          onClose={() => setShowDynamicDMModal(false)}
        />
      )}

      {/* Safe Return to Main Menu Confirmation Modal */}
      <ReturnToMainMenuModal
        isOpen={showMainMenuConfirm}
        language={language}
        onCancel={() => setShowMainMenuConfirm(false)}
        onSaveAndReturn={() => handleConfirmReturnToMainMenu(true)}
        onReturnWithoutSaving={() => handleConfirmReturnToMainMenu(false)}
      />
    </div>
  );
}
