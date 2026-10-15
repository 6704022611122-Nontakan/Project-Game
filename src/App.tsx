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
  AbilityScores
} from './types/game';
import { STORY_GRAPH } from './data/storyGraph';
import { ENEMY_TEMPLATES } from './data/enemies';
import { GAME_ITEMS } from './data/items';
import { COMPANION_TEMPLATES } from './data/companions';
import { soundManager } from './audio/audioManager';
import { SaveSystem } from './engine/saveSystem';
import { CombatEngine } from './engine/combatEngine';
import { CompanionAIEngine } from './engine/companionAI';
import { DiceEngine } from './engine/diceEngine';
import { translations } from './localization/translations';
import { SkillTreeNode } from './data/skillTrees';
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
import { TitleScreen } from './components/TitleScreen';
import { GameOverModal } from './components/GameOverModal';
import { ChapterCompleteModal } from './components/ChapterCompleteModal';
import { PartyModal } from './components/PartyModal';
import { CampModal } from './components/CampModal';
import { WorldMapModal } from './components/WorldMapModal';
import { CodexModal } from './components/CodexModal';
import { TavernModal } from './components/TavernModal';
import { SkillTreeModal } from './components/SkillTreeModal';
import { PotionShopModal } from './components/PotionShopModal';
import { SkillTrainerModal } from './components/SkillTrainerModal';
import { EquipmentShopModal } from './components/EquipmentShopModal';
import { LevelUpModal } from './components/LevelUpModal';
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
import { findAvailableCoopCombos, canExecuteCoopCombo, applyCoopCooldown, tickCoopCooldowns } from './data/coopSynergies';
import { DYNAMIC_WORLD_EVENTS, DynamicWorldEvent } from './data/dynamicEvents';
import { COMPREHENSIVE_QUESTS } from './data/quests';
import { WorldStateEngine } from './engine/worldStateEngine';
import { ChoiceResolutionEngine } from './engine/choiceResolutionEngine';
import { StatusEffectEngine } from './engine/statusEffectEngine';
import { GATHERABLE_RUMORS, CANONICAL_CLUES } from './data/explorationData';
import { DynamicDMEngine } from './engine/dynamicDMEngine';
import { DynamicDMDirectorModal } from './components/DynamicDMDirectorModal';
import { DynamicDMDelivery } from './types/dynamicDM';

const INITIAL_QUESTS = COMPREHENSIVE_QUESTS;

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
  const [showPotionShop, setShowPotionShop] = useState(false);
  const [showSkillTrainer, setShowSkillTrainer] = useState(false);
  const [showEquipmentShop, setShowEquipmentShop] = useState(false);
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
  const [gameState, setGameState] = useState<GameSaveData>({
    version: 2,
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
      atk: 7,
      def: 4,
      ac: 15,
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
    quests: INITIAL_QUESTS,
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
  });

  // Combat State
  const [currentEnemy, setCurrentEnemy] = useState<Enemy | null>(null);
  const [currentEnemies, setCurrentEnemies] = useState<Enemy[]>([]);
  const [selectedEnemyId, setSelectedEnemyId] = useState<string>('');
  const [combatLog, setCombatLog] = useState<CombatLogEntry[]>([]);
  const [isPlayerTurn, setIsPlayerTurn] = useState<boolean>(true);
  const [combatReturnNodeId, setCombatReturnNodeId] = useState<string>('village_hub');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Track currentNodeId via ref to decouple SSE subscription lifecycle from frequent node navigation
  const currentNodeIdRef = useRef<string>(gameState.currentNodeId);
  useEffect(() => {
    currentNodeIdRef.current = gameState.currentNodeId;
  }, [gameState.currentNodeId]);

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
      if (partyCompanions && Array.isArray(partyCompanions) && partyCompanions.length > 0) {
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
    setShowEquipmentShop(false);
    setShowPotionShop(false);
    setShowSkillTrainer(false);
    setShowSkillTree(false);
    setShowOnlineParty(false);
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
      : (gameState.coopCooldowns || gameState.combatState?.coopCooldowns || {});
    return findAvailableCoopCombos(partyClasses, partyIds, activeCds);
  }, [onlineSession, gameState.player.classId, gameState.player.id, gameState.party, gameState.coopCooldowns, gameState.combatState?.coopCooldowns, sessionManager.localPlayerId]);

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
      if (currentEnemy?.isBoss) {
        soundManager.playBgmMood('boss');
      } else {
        soundManager.playBgmMood('combat');
      }
    } else if (gameMode === 'title') {
      soundManager.playBgmMood('mystery');
    }
  }, [gameMode, gameState.currentNodeId, activeStageId, currentEnemy]);

  // =================== STORY TRANSITION PIPELINE ===================

  const navigateToStoryNode = useCallback((nodeId: string) => {
    const targetNode = STORY_GRAPH[nodeId] || STORY_GRAPH['village_hub'];
    setIsProcessing(true);
    setActiveStageId(null);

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

      if (targetNode.isChapterEnd) {
        setGameMode('chapter_complete');
      }
    }, 150);
  }, []);

  // =================== DATA-DRIVEN STAGE PIPELINE ===================

  const navigateToStage = useCallback((stageId: string) => {
    const stage = StageEngine.getStage(stageId);
    if (!stage) {
      showToast(language === 'th' ? 'ไม่พบข้อมูลด่านนี้' : 'Stage not found');
      return;
    }

    setIsProcessing(true);

    // Contextual random encounter check during wilderness travel (25% chance if encounter available)
    const travelSeed = (gameState.campaignSeed ?? 1337) ^ ((gameState.campConversationIndex || 1) * 41);
    const travelRng = StageEngine.createDeterministicRNG(travelSeed);
    const encounter = StageEngine.getContextualRandomEncounter(gameState, stage.regionId, travelRng);
    const targetStage = encounter && encounter.id !== stageId && travelRng() < 0.25
      ? encounter
      : stage;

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
  }, [gameState, language, sessionManager]);

  const handleSelectChoice = (choice: StoryChoice) => {
    const contextId = gameState.currentNodeId || 'unknown_node';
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
        const template = COMPANION_TEMPLATES[choice.companionRecruitId];
        if (template) {
          if (gameState.party.length >= 4) {
            showToast(translations[language].maxPartyWarning);
          } else if (!gameState.party.some(c => c.id === template.id)) {
            soundManager.playLevelUp();
            const newCompanion: Companion = {
              ...template,
              isRecruited: true
            };
            setGameState(prev => ({
              ...prev,
              party: [...prev.party, newCompanion]
            }));
            showToast(
              language === 'th'
                ? `🎉 ${template.name} เข้าร่วมปาร์ตี้ของคุณแล้ว!`
                : `🎉 ${template.name} joined your party!`
            );
          }
        }
      }

      if (choice.type === 'roll' && choice.rollRequest) {
        setActiveRollRequest(choice.rollRequest);
      } else if (choice.type === 'combat' && (choice.combatEnemyId || choice.combatEnemyIds)) {
        const primaryId = choice.combatEnemyId || choice.combatEnemyIds?.[0] || 'shadow_wolf';
        const enemyTemplate = ENEMY_TEMPLATES[primaryId];
        if (enemyTemplate) {
          initiateCombat(enemyTemplate, choice.nextNodeId || 'village_hub', choice.combatEnemyIds);
        }
      } else if (choice.type === 'tavern_menu') {
        setShowTavern(true);
      } else if (choice.type === 'potion_shop') {
        setShowPotionShop(true);
      } else if (choice.type === 'skill_trainer') {
        setActiveTrainerId('blacksmith_aldric');
        setShowSkillTrainer(true);
      } else if (choice.type === 'skill_tree') {
        setShowSkillTree(true);
      } else if (choice.type === 'equipment_shop') {
        setShowEquipmentShop(true);
      } else if (choice.type === 'world_map') {
        setShowMap(true);
      } else if (choice.type === 'stage' && choice.stageId) {
        navigateToStage(choice.stageId);
      } else if (choice.nextNodeId) {
        if (StageEngine.getStage(choice.nextNodeId)) {
          navigateToStage(choice.nextNodeId);
        } else {
          navigateToStoryNode(choice.nextNodeId);
        }
      }

      ChoiceResolutionEngine.completeResolution(contextId, choice.id);
    } catch (err) {
      console.error('Error during choice resolution:', err);
      ChoiceResolutionEngine.releaseLock(contextId, choice.id);
    } finally {
      setIsProcessing(false);
    }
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

      // Direct outcome application with companion reaction evaluation
      const stateAfterReactions = processCompanionReactions(choice, gameState, language);
      const res = StageEngine.applyStageOutcome(choice.successOutcome, stateAfterReactions, language);
      if (choice.hideIfConsumed) {
        res.updatedState.consumedChoiceIds = res.updatedState.consumedChoiceIds?.includes(choice.id)
          ? res.updatedState.consumedChoiceIds
          : [...(res.updatedState.consumedChoiceIds || []), choice.id];
      }
      setGameState(res.updatedState);
      if (sessionManager.isOnline && res.updatedState.worldState) {
        sessionManager.syncWorldState(res.updatedState.worldState);
      }
      if (res.toastMessage) showToast(res.toastMessage);

      if (res.combatConfig) {
        const primaryId = res.combatConfig.enemyId || 'shadow_wolf';
        const enemyTemplate = ENEMY_TEMPLATES[primaryId] || ENEMY_TEMPLATES['shadow_wolf'];
        initiateCombat(enemyTemplate, res.combatConfig.onVictoryStageId || stage.id, res.combatConfig.enemyIds);
        ChoiceResolutionEngine.completeResolution(contextId, choice.id);
        return;
      }

      if (res.nextStageId) {
        navigateToStage(res.nextStageId);
      } else if (res.storyNodeId) {
        navigateToStoryNode(res.storyNodeId);
      }

      ChoiceResolutionEngine.completeResolution(contextId, choice.id);
    } catch (err) {
      console.error('Error during stage choice resolution:', err);
      ChoiceResolutionEngine.releaseLock(contextId, choice.id);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDiceRollComplete = (result: DiceRollResult) => {
    if (activeStageRoll) {
      const { stage, choice } = activeStageRoll;
      setActiveStageRoll(null);
      setActiveRollRequest(null);
      const contextId = stage.id;

      try {
        const outcome = result.success
          ? choice.successOutcome
          : (choice.failureOutcome || choice.successOutcome);

        const stateAfterReactions = processCompanionReactions(choice, gameState, language);
        const res = StageEngine.applyStageOutcome(outcome, stateAfterReactions, language);
        if (choice.hideIfConsumed) {
          res.updatedState.consumedChoiceIds = res.updatedState.consumedChoiceIds?.includes(choice.id)
            ? res.updatedState.consumedChoiceIds
            : [...(res.updatedState.consumedChoiceIds || []), choice.id];
        }
        setGameState(res.updatedState);
        if (sessionManager.isOnline && res.updatedState.worldState) {
          sessionManager.syncWorldState(res.updatedState.worldState);
        }
        if (res.toastMessage) showToast(res.toastMessage);

        if (res.combatConfig) {
          const primaryId = res.combatConfig.enemyId || 'shadow_wolf';
          const enemyTemplate = ENEMY_TEMPLATES[primaryId] || ENEMY_TEMPLATES['shadow_wolf'];
          initiateCombat(enemyTemplate, res.combatConfig.onVictoryStageId || stage.id, res.combatConfig.enemyIds);
          return;
        }

        if (res.nextStageId) {
          navigateToStage(res.nextStageId);
        } else if (res.storyNodeId) {
          navigateToStoryNode(res.storyNodeId);
        }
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
            const enemyTemplate = ENEMY_TEMPLATES[res.combatConfig.enemyId] || ENEMY_TEMPLATES['shadow_wolf'];
            initiateCombat(enemyTemplate, gameState.currentNodeId, res.combatConfig.enemyIds);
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

    if (StageEngine.getStage(nextNodeId)) {
      navigateToStage(nextNodeId);
    } else {
      navigateToStoryNode(nextNodeId);
    }
  };

  // =================== SKILL TREE & PROGRESSION HANDLERS ===================

  const handleUnlockSkill = (node: SkillTreeNode) => {
    const sp = gameState.player.skillPoints ?? 1;
    if (sp < node.skillPointCost) return;
    const currentLearned = gameState.player.learnedSkillIds || [];
    if (currentLearned.includes(node.id)) return;

    setGameState(prev => ({
      ...prev,
      player: {
        ...prev.player,
        skillPoints: sp - node.skillPointCost,
        learnedSkillIds: [...currentLearned, node.id]
      }
    }));
    showToast(
      language === 'th'
        ? `⚡ ปลดล็อคทักษะ ${node.nameFallbackTh} แล้ว!`
        : `⚡ Mastered ${node.nameFallbackEn}!`
    );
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
    showToast(
      language === 'th'
        ? `⚡ อัปเกรด ${node.nameFallbackTh} ขั้น ${curRank + 1}!`
        : `⚡ Upgraded ${node.nameFallbackEn} to Rank ${curRank + 1}!`
    );
  };

  const handleBuyPotion = (itemId: string, quantity: number, totalCost: number): boolean => {
    if (gameState.player.gold < totalCost) return false;
    const itemTemplate = GAME_ITEMS[itemId];
    if (!itemTemplate) return false;

    setGameState(prev => {
      const newInventory = [...prev.inventory];
      const existing = newInventory.find(i => i.id === itemId);
      if (existing && itemTemplate.type === 'consumable') {
        existing.quantity = (existing.quantity || 1) + quantity;
      } else {
        newInventory.push({ ...itemTemplate, quantity });
      }

      return {
        ...prev,
        player: {
          ...prev.player,
          gold: prev.player.gold - totalCost
        },
        inventory: newInventory
      };
    });
    return true;
  };

  const handleLearnTrainerSkill = (training: TrainingOption): boolean => {
    if (gameState.player.gold < training.costGold) return false;

    setGameState(prev => {
      const learned = prev.player.learnedSkillIds || [];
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
          [choice.abilityKey]: p.abilities[choice.abilityKey] + 1
        };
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
          StatusEffectEngine.addStatusEffect(newPlayer, { type: 'inspired', duration: 3, power: 2 });
          newPlayer.atk += 2;
        } else if (itemId === 'roasted_boar_platter') {
          StatusEffectEngine.addStatusEffect(newPlayer, { type: 'well_fed', duration: 4, power: 0 });
          newPlayer.maxHp += 5;
          newPlayer.hp += 5;
        } else if (itemId === 'dragon_breath_brandy') {
          StatusEffectEngine.addStatusEffect(newPlayer, { type: 'dragon_fury', duration: 3, power: 3 });
          newPlayer.atk += 3;
        } else if (itemId === 'moonlit_elven_wine') {
          newPlayer.statusEffects = newPlayer.statusEffects.filter(s => s.type === 'well_fed' || s.type === 'inspired' || s.type === 'dragon_fury');
        }
      } else {
        const existing = newInv.find(i => i.id === itemId);
        if (existing) {
          existing.quantity = (existing.quantity || 1) + 1;
        } else {
          newInv.push({ ...item, quantity: 1 });
        }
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
        gold: prev.player.gold - 10,
        hp: prev.player.maxHp,
        mp: prev.player.maxMp,
        isDowned: false
      },
      party: prev.party.map(c => ({
        ...c,
        hp: c.maxHp,
        mp: c.maxMp,
        isDowned: false
      }))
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
        relationship: Math.min(100, (c.relationship || 50) + 15)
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

  const initiateCombat = (enemyTemplate: Enemy, returnNodeId: string, explicitEnemyIds?: string[]) => {
    // Generate scaled mob based on party size & strength
    const mob = CombatEngine.generateEncounterMob(
      enemyTemplate,
      gameState.player,
      gameState.party,
      explicitEnemyIds
    );

    setCurrentEnemies(mob);
    setCurrentEnemy(mob[0]);
    setSelectedEnemyId(mob[0].id);
    setCombatReturnNodeId(returnNodeId);

    const enemyNames = mob.map(e => language === 'th' ? e.nameTh : e.nameEn).join(', ');
    setCombatLog([
      {
        id: Math.random().toString(),
        type: 'info',
        textEn: `⚔️ Party engaged in battle against: ${enemyNames}!`,
        textTh: `⚔️ ปาร์ตี้เข้าสู่สมรภูมิประจัญบานกับ: ${enemyNames}!`,
        timestamp: Date.now()
      }
    ]);

    // Calculate initiative for entire party + all enemies in mob
    const initiativeList = CombatEngine.calculatePartyInitiative(
      gameState.player,
      gameState.party,
      mob
    );

    const firstActor = initiativeList[0];
    const playerFirst = firstActor.isPlayer || firstActor.isCompanion;
    setIsPlayerTurn(playerFirst);

    setCombatLog(prev => [
      {
        id: Math.random().toString(),
        type: 'dice',
        textEn: `⚡ Initiative Order: ${initiativeList.map(i => `${i.name} (${i.total})`).join(' → ')}`,
        textTh: `⚡ ลำดับเทิร์นการต่อสู้: ${initiativeList.map(i => `${i.name} (${i.total})`).join(' → ')}`,
        timestamp: Date.now()
      },
      ...prev
    ]);

    // Combat Timeout Management to prevent lingering callbacks across deaths/restarts
    if (!playerFirst) {
      scheduleCombatTimeout(() => executeEnemyMobTurn(mob), 900);
    }

    setGameState(prev => ({
      ...prev,
      coopCooldowns: {},
      combatState: {
        enemy: mob[0],
        isPlayerTurn: playerFirst,
        turnCount: 1,
        log: [],
        returnNodeId,
        coopCooldowns: {}
      }
    }));

    setGameMode('combat');
  };

  // Combat Watchdog and Timers to prevent any stalling or lingering async actions
  const combatWatchdogRef = useRef<NodeJS.Timeout | null>(null);
  const combatTimeoutsRef = useRef<NodeJS.Timeout[]>([]);

  const clearCombatTimeouts = () => {
    combatTimeoutsRef.current.forEach(t => clearTimeout(t));
    combatTimeoutsRef.current = [];
  };

  const scheduleCombatTimeout = (cb: () => void, delayMs: number) => {
    const id = setTimeout(() => {
      combatTimeoutsRef.current = combatTimeoutsRef.current.filter(t => t !== id);
      cb();
    }, delayMs);
    combatTimeoutsRef.current.push(id);
    return id;
  };

  const resetCombatWatchdog = () => {
    if (combatWatchdogRef.current) {
      clearTimeout(combatWatchdogRef.current);
      combatWatchdogRef.current = null;
    }
  };

  const armCombatWatchdog = () => {
    resetCombatWatchdog();
    // Dynamic safety net calibrated to active combatants + safety buffer
    const activeCompanions = gameState.party ? gameState.party.filter(c => !c.isDowned).length : 0;
    const activeEnemies = currentEnemies ? currentEnemies.filter(e => e.hp > 0).length : 1;
    const dynamicTimeout = Math.max(7500, (activeCompanions + activeEnemies + 2) * 1500);

    combatWatchdogRef.current = setTimeout(() => {
      console.warn('Combat watchdog tripped: safely resolving stalled combat state');
      setIsProcessing(false);
      setIsPlayerTurn(true);
      setCurrentEnemies(prev => {
        const alive = prev.filter(e => e.hp > 0);
        if (alive.length === 0) {
          handleCombatVictory(prev);
        } else {
          setSelectedEnemyId(alive[0].id);
        }
        return [...prev];
      });
    }, dynamicTimeout);
  };

  const handlePlayerAttack = () => {
    const aliveTargets = currentEnemies.filter(e => e.hp > 0);
    const target = aliveTargets.find(e => e.id === selectedEnemyId) || aliveTargets[0];
    if (!target || !isPlayerTurn || isProcessing) return;
    setIsProcessing(true);
    armCombatWatchdog();

    const resolution = CombatEngine.executePlayerAttack(gameState.player, target);
    setCombatLog(prev => [...resolution.logEntries, ...prev]);

    const updated = currentEnemies.map(e => e.id === target.id ? { ...target } : e);
    setCurrentEnemies(updated);
    setCurrentEnemy(target);

    if (updated.every(e => e.hp <= 0)) {
      handleCombatVictory(updated);
      setIsProcessing(false);
      resetCombatWatchdog();
      return;
    }

    if (target.hp <= 0) {
      const nextAlive = updated.find(e => e.hp > 0);
      if (nextAlive) setSelectedEnemyId(nextAlive.id);
    }

    runPartyAndEnemyTurnSequence(updated);
  };

  const handlePlayerFireBurst = () => {
    const aliveTargets = currentEnemies.filter(e => e.hp > 0);
    const target = aliveTargets.find(e => e.id === selectedEnemyId) || aliveTargets[0];
    if (!target || !isPlayerTurn || isProcessing || gameState.player.mp < 3) return;
    setIsProcessing(true);
    armCombatWatchdog();

    const resolution = CombatEngine.executeFireBurst(gameState.player, target);
    setCombatLog(prev => [...resolution.logEntries, ...prev]);

    const updated = currentEnemies.map(e => e.id === target.id ? { ...target } : e);
    setCurrentEnemies(updated);

    if (updated.every(e => e.hp <= 0)) {
      handleCombatVictory(updated);
      setIsProcessing(false);
      resetCombatWatchdog();
      return;
    }

    if (target.hp <= 0) {
      const nextAlive = updated.find(e => e.hp > 0);
      if (nextAlive) setSelectedEnemyId(nextAlive.id);
    }

    runPartyAndEnemyTurnSequence(updated);
  };

  const handlePlayerSkill = (skill: Skill) => {
    const aliveTargets = currentEnemies.filter(e => e.hp > 0);
    const target = aliveTargets.find(e => e.id === selectedEnemyId) || aliveTargets[0];
    if (!target || !isPlayerTurn || isProcessing || gameState.player.mp < skill.mpCost) return;
    setIsProcessing(true);
    armCombatWatchdog();

    let updated = [...currentEnemies];

    if (skill.targetType === 'all_enemies') {
      const resolution = CombatEngine.executePlayerAoeSkill(
        gameState.player,
        updated,
        skill,
        gameState.party
      );
      setCombatLog(prev => [...resolution.logEntries, ...prev]);
      setCurrentEnemies([...updated]);
    } else {
      const resolution = CombatEngine.executePlayerSkill(
        gameState.player,
        target,
        skill,
        gameState.party
      );
      setCombatLog(prev => [...resolution.logEntries, ...prev]);
      updated = updated.map(e => e.id === target.id ? { ...target } : e);
      setCurrentEnemies(updated);
    }

    if (updated.every(e => e.hp <= 0)) {
      handleCombatVictory(updated);
      setIsProcessing(false);
      resetCombatWatchdog();
      return;
    }

    const nextAlive = updated.find(e => e.hp > 0);
    if (nextAlive) setSelectedEnemyId(nextAlive.id);

    runPartyAndEnemyTurnSequence(updated);
  };

  const handlePlayerDefend = () => {
    if (!isPlayerTurn || isProcessing) return;
    setIsProcessing(true);
    armCombatWatchdog();

    const resolution = CombatEngine.executeDefend(gameState.player);
    setCombatLog(prev => [...resolution.logEntries, ...prev]);

    runPartyAndEnemyTurnSequence(currentEnemies);
  };

  const handlePlayerSynergy = (synergy: SynergySkill) => {
    const aliveTargets = currentEnemies.filter(e => e.hp > 0);
    const target = aliveTargets.find(e => e.id === selectedEnemyId) || aliveTargets[0];
    if (!target || !isPlayerTurn || isProcessing) return;
    setIsProcessing(true);
    armCombatWatchdog();

    const resolution = CombatEngine.executeSynergy(synergy, gameState.player, gameState.party, target);
    setCombatLog(prev => [...resolution.logEntries, ...prev]);

    const updated = currentEnemies.map(e => e.id === target.id ? { ...target } : e);
    setCurrentEnemies(updated);

    if (updated.every(e => e.hp <= 0)) {
      handleCombatVictory(updated);
      setIsProcessing(false);
      resetCombatWatchdog();
      return;
    }

    runPartyAndEnemyTurnSequence(updated);
  };

  const handlePlayerHelpAlly = (ally: Companion) => {
    if (!isPlayerTurn || isProcessing) return;
    setIsProcessing(true);
    armCombatWatchdog();

    const resolution = CombatEngine.executeHelpRevive(gameState.player, ally);
    setCombatLog(prev => [...resolution.logEntries, ...prev]);

    const updatedParty = CompanionIntelligenceEngine.recordCombatRevive(
      gameState.party,
      ally.id,
      gameState.player.name
    );

    if (sessionManager.isOnline) {
      sessionManager.syncCompanionState(updatedParty);
    }

    setGameState(prev => ({
      ...prev,
      party: updatedParty
    }));

    runPartyAndEnemyTurnSequence(currentEnemies);
  };

  const handlePlayerUseCombatItem = (itemId: string, targetMember?: PlayerStats | Companion) => {
    if (!isPlayerTurn || isProcessing) return;
    setIsProcessing(true);
    armCombatWatchdog();

    const resolution = CombatEngine.executeUseItem(gameState.player, itemId, gameState.inventory, targetMember);
    if (!resolution.success) {
      setIsProcessing(false);
      resetCombatWatchdog();
      const failMsg = language === 'th' ? resolution.failMessageTh : resolution.failMessageEn;
      if (failMsg) showToast(failMsg);
      return;
    }

    setCombatLog(prev => [...resolution.logEntries, ...prev]);

    setGameState(prev => ({
      ...prev,
      player: { ...prev.player },
      party: [...prev.party],
      inventory: [...prev.inventory]
    }));

    runPartyAndEnemyTurnSequence(currentEnemies);
  };

  const handlePlayerDeathSave = () => {
    if (!isPlayerTurn || isProcessing || !gameState.player.isDowned) return;
    setIsProcessing(true);
    armCombatWatchdog();

    const saveRes = CombatEngine.executeDeathSavingThrow(gameState.player);
    setCombatLog(prev => [...saveRes.logEntries, ...prev]);

    setGameState(prev => ({
      ...prev,
      player: { ...prev.player }
    }));

    if (saveRes.revived) {
      showToast(language === 'th' ? 'ฮีโร่ฟื้นคืนสติลุกขึ้นสู้!' : 'Hero caught second wind and stands!');
      setIsProcessing(false);
      resetCombatWatchdog();
    } else {
      runPartyAndEnemyTurnSequence(currentEnemies);
    }
  };

  const handlePassTurn = () => {
    if (!isPlayerTurn || isProcessing) return;
    setIsProcessing(true);
    armCombatWatchdog();
    setCombatLog(prev => [
      {
        id: Math.random().toString(),
        type: 'info',
        textEn: `⏭️ ${gameState.player.name} passes turn to party companions...`,
        textTh: `⏭️ ${gameState.player.name} ส่งเทิร์นให้สหายในปาร์ตี้...`,
        timestamp: Date.now()
      },
      ...prev
    ]);
    runPartyAndEnemyTurnSequence(currentEnemies);
  };

  const handleForceUnstickCombat = () => {
    resetCombatWatchdog();
    setIsProcessing(false);
    setIsPlayerTurn(true);
    const alive = currentEnemies.filter(e => e.hp > 0);
    if (alive.length === 0) {
      handleCombatVictory(currentEnemies);
    } else {
      setSelectedEnemyId(alive[0].id);
    }
    showToast(language === 'th' ? 'กู้คืนสถานะการต่อสู้สำเร็จ' : 'Combat turn reset safely');
  };

  const handlePlayerRun = () => {
    const aliveTargets = currentEnemies.filter(e => e.hp > 0);
    const isAnyBoss = aliveTargets.some(e => e.isBoss);
    if (!isPlayerTurn || isProcessing || isAnyBoss) return;
    setIsProcessing(true);
    armCombatWatchdog();

    const roll = DiceEngine.rollDie(20) + DiceEngine.getAbilityModifier(gameState.player.abilities.dex);
    if (roll >= 11) {
      soundManager.playAttack();
      showToast(language === 'th' ? 'ปาร์ตี้ของคุณหลบหนีการต่อสู้สำเร็จ!' : 'Party escaped combat safely!');
      setIsProcessing(false);
      resetCombatWatchdog();
      setGameMode('story');
    } else {
      setCombatLog(prev => [
        {
          id: Math.random().toString(),
          type: 'info',
          textEn: '🏃 Escape failed! Enemy cut off the party\'s retreat!',
          textTh: '🏃 หลบหนีไม่สำเร็จ! ศัตรูดักทางถอยของปาร์ตี้ไว้!',
          timestamp: Date.now()
        },
        ...prev
      ]);
      runPartyAndEnemyTurnSequence(currentEnemies);
    }
  };

  // Run Autonomous Companion Turns followed by Enemy Mob Turns
  const runPartyAndEnemyTurnSequence = (updatedMob: Enemy[]) => {
    setIsPlayerTurn(false);
    armCombatWatchdog();

    const livingFoes = updatedMob.filter(e => e.hp > 0);
    if (livingFoes.length === 0) {
      handleCombatVictory(updatedMob);
      setIsProcessing(false);
      resetCombatWatchdog();
      return;
    }

    let delay = 500;
    const allMembers = [gameState.player, ...gameState.party];

    gameState.party.forEach((companion) => {
      scheduleCombatTimeout(() => {
        try {
          const aliveTargets = updatedMob.filter(e => e.hp > 0);
          if (aliveTargets.length === 0) {
            handleCombatVictory(updatedMob);
            setIsProcessing(false);
            resetCombatWatchdog();
            return;
          }

          const target = aliveTargets.find(e => e.id === selectedEnemyId) || aliveTargets[0];

          if (!companion.isDowned) {
            const compResult = CompanionAIEngine.executeCompanionTurn(
              companion,
              target,
              allMembers
            );
            setCombatLog(prev => [...compResult.logEntries, ...prev]);

            const targetIndex = updatedMob.findIndex(e => e.id === target.id);
            if (targetIndex !== -1) {
              updatedMob[targetIndex] = { ...target };
              setCurrentEnemies([...updatedMob]);
            }

            setGameState(prev => ({ ...prev, party: [...prev.party] }));

            if (updatedMob.every(e => e.hp <= 0)) {
              handleCombatVictory(updatedMob);
              setIsProcessing(false);
              resetCombatWatchdog();
              return;
            }
          }
        } catch (err) {
          console.error('Error during companion turn, gracefully recovering:', err);
          setCombatLog(prev => [
            {
              id: Math.random().toString(),
              type: 'info',
              textEn: `🛡️ ${companion.name} held their defensive position.`,
              textTh: `🛡️ ${companion.name} ตรึงตำแหน่งป้องกันไว้`,
              timestamp: Date.now()
            },
            ...prev
          ]);
        }
      }, delay);
      delay += 600;
    });

    scheduleCombatTimeout(() => {
      try {
        const aliveRemaining = updatedMob.filter(e => e.hp > 0);
        if (aliveRemaining.length > 0) {
          executeEnemyMobTurn(updatedMob);
        } else {
          handleCombatVictory(updatedMob);
          setIsProcessing(false);
          resetCombatWatchdog();
        }
      } catch (err) {
        console.error('Error transitioning to enemy mob turn:', err);
        setIsProcessing(false);
        setIsPlayerTurn(true);
        resetCombatWatchdog();
      }
    }, delay);
  };

  const executeEnemyMobTurn = (enemiesToAct: Enemy[]) => {
    setIsPlayerTurn(false);
    armCombatWatchdog();

    const livingEnemies = enemiesToAct.filter(e => e.hp > 0);
    if (livingEnemies.length === 0) {
      handleCombatVictory(enemiesToAct);
      setIsProcessing(false);
      resetCombatWatchdog();
      return;
    }

    let delay = 250;
    livingEnemies.forEach((actingEnemy) => {
      scheduleCombatTimeout(() => {
        try {
          if (actingEnemy.hp > 0) {
            const res = CombatEngine.executeEnemyTurn(actingEnemy, gameState.player, gameState.party);
            setCombatLog(prev => [...res.logEntries, ...prev]);

            setGameState(prev => ({
              ...prev,
              player: { ...prev.player },
              party: [...prev.party]
            }));

            const partyWiped = (gameState.player.isDowned || gameState.player.hp <= 0) && gameState.party.every(c => c.isDowned || c.hp <= 0);
            if (partyWiped) {
              clearCombatTimeouts();
              resetCombatWatchdog();
              setIsProcessing(false);
              soundManager.playCriticalFailure();
              setGameMode('game_over');
              return;
            }
          }
        } catch (err) {
          console.error('Error executing enemy action, gracefully recovering:', err);
          setCombatLog(prev => [
            {
              id: Math.random().toString(),
              type: 'info',
              textEn: `⚠️ ${actingEnemy.nameEn} hesitated in battle.`,
              textTh: `⚠️ ${actingEnemy.nameTh} ชะงักจังหวะการโจมตี`,
              timestamp: Date.now()
            },
            ...prev
          ]);
        }
      }, delay);
      delay += 650;
    });

    scheduleCombatTimeout(() => {
      try {
        // Player turn start hooks (tick DoTs, decrement status effects)
        const turnStartRes = CombatEngine.executePlayerTurnStart(gameState.player, gameState.party);
        if (turnStartRes.logEntries.length > 0) {
          setCombatLog(prev => [...turnStartRes.logEntries, ...prev]);
        }

        // Auto re-acquire alive enemy target
        const aliveEnemies = enemiesToAct.filter(e => e.hp > 0);
        if (aliveEnemies.length > 0) {
          const currentTargetAlive = aliveEnemies.some(e => e.id === selectedEnemyId);
          if (!currentTargetAlive) {
            setSelectedEnemyId(aliveEnemies[0].id);
          }
        } else {
          handleCombatVictory(enemiesToAct);
          setIsProcessing(false);
          resetCombatWatchdog();
          return;
        }

        setGameState(prev => {
          const currentCds = prev.coopCooldowns || prev.combatState?.coopCooldowns || {};
          const decremented = tickCoopCooldowns(currentCds);
          return {
            ...prev,
            coopCooldowns: decremented,
            combatState: prev.combatState ? { ...prev.combatState, coopCooldowns: decremented } : undefined,
            player: { ...prev.player },
            party: [...prev.party]
          };
        });

        setCurrentEnemies([...enemiesToAct]);

        // Priority 6C: Check if player turn must be skipped due to incapacitation
        if (turnStartRes.isTurnSkipped) {
          if (turnStartRes.reason === 'downed') {
            // Player is downed, but it is their turn to roll Death Save or Pass Turn!
            // Yield turn to player - do NOT auto-advance or loop!
            setIsPlayerTurn(true);
            setIsProcessing(false);
            resetCombatWatchdog();
            return;
          }

          const skipMsg = turnStartRes.reason === 'frozen'
            ? (language === 'th' ? '❄️ คุณถูกแช่แข็ง ข้ามเทิร์นนี้!' : '❄️ Frozen solid! Your turn is skipped.')
            : (language === 'th' ? '💫 คุณติดสตั๊น ข้ามเทิร์นนี้!' : '💫 Stunned! Your turn is skipped.');
          showToast(skipMsg);

          // Auto-advance turn to companion/enemy mob sequence so combat never stalls!
          scheduleCombatTimeout(() => {
            runPartyAndEnemyTurnSequence(enemiesToAct);
          }, 800);
          return;
        }

        setIsPlayerTurn(true);
        setIsProcessing(false);
        resetCombatWatchdog();
      } catch (err) {
        console.error('Error resolving player turn start:', err);
        setIsPlayerTurn(true);
        setIsProcessing(false);
        resetCombatWatchdog();
      }
    }, delay + 200);
  };

  // Blacksmith / Armory Handlers
  const handlePurchaseEquipment = (item: Item, equipImmediately: boolean) => {
    setGameState(prev => {
      const updatedGold = prev.player.gold - item.price;
      const updatedPlayer = { ...prev.player, gold: updatedGold };
      const updatedInventory = [...prev.inventory];

      if (equipImmediately) {
        if (item.type === 'weapon') {
          if (updatedPlayer.equippedWeapon) {
            updatedInventory.push({ ...updatedPlayer.equippedWeapon });
          }
          updatedPlayer.equippedWeapon = item;
          const dexMod = DiceEngine.getAbilityModifier(updatedPlayer.abilities.dex);
          const strMod = DiceEngine.getAbilityModifier(updatedPlayer.abilities.str);
          updatedPlayer.atk = 5 + Math.max(dexMod, strMod) + (item.atkBonus || 0);
        } else if (item.type === 'armor') {
          if (updatedPlayer.equippedArmor) {
            updatedInventory.push({ ...updatedPlayer.equippedArmor });
          }
          updatedPlayer.equippedArmor = item;
          updatedPlayer.def = 2 + (item.defBonus || 0);
          updatedPlayer.ac = 10 + DiceEngine.getAbilityModifier(updatedPlayer.abilities.dex) + (item.defBonus || 0);
        } else {
          updatedInventory.push({ ...item, quantity: 1 });
        }
      } else {
        const existIdx = updatedInventory.findIndex(i => i.id === item.id);
        if (existIdx !== -1 && item.type === 'consumable') {
          updatedInventory[existIdx].quantity = (updatedInventory[existIdx].quantity || 1) + 1;
        } else {
          updatedInventory.push({ ...item, quantity: 1 });
        }
      }

      return {
        ...prev,
        player: updatedPlayer,
        inventory: updatedInventory
      };
    });
  };

  const handleSellItem = (itemId: string, sellPrice: number) => {
    setGameState(prev => {
      const idx = prev.inventory.findIndex(i => i.id === itemId);
      if (idx === -1) return prev;
      const inv = [...prev.inventory];
      if ((inv[idx].quantity || 1) > 1) {
        inv[idx].quantity = (inv[idx].quantity || 1) - 1;
      } else {
        inv.splice(idx, 1);
      }
      return {
        ...prev,
        player: { ...prev.player, gold: prev.player.gold + sellPrice },
        inventory: inv
      };
    });
  };

  const handleUpgradeEquipment = (type: 'weapon' | 'armor') => {
    setGameState(prev => {
      const cost = 75;
      if (prev.player.gold < cost) return prev;
      const updatedPlayer = { ...prev.player, gold: prev.player.gold - cost };
      if (type === 'weapon' && updatedPlayer.equippedWeapon) {
        updatedPlayer.equippedWeapon = {
          ...updatedPlayer.equippedWeapon,
          atkBonus: (updatedPlayer.equippedWeapon.atkBonus || 0) + 1,
          nameFallbackEn: `${updatedPlayer.equippedWeapon.nameFallbackEn} +1`,
          nameFallbackTh: `${updatedPlayer.equippedWeapon.nameFallbackTh} +1`
        };
        updatedPlayer.atk += 1;
      } else if (type === 'armor' && updatedPlayer.equippedArmor) {
        updatedPlayer.equippedArmor = {
          ...updatedPlayer.equippedArmor,
          defBonus: (updatedPlayer.equippedArmor.defBonus || 0) + 1,
          nameFallbackEn: `${updatedPlayer.equippedArmor.nameFallbackEn} +1`,
          nameFallbackTh: `${updatedPlayer.equippedArmor.nameFallbackTh} +1`
        };
        updatedPlayer.def += 1;
        updatedPlayer.ac += 1;
      }
      return {
        ...prev,
        player: updatedPlayer
      };
    });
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
        const enemyTemplate = ENEMY_TEMPLATES[res.combatConfig.enemyId] || ENEMY_TEMPLATES['shadow_wolf'];
        initiateCombat(enemyTemplate, gameState.currentNodeId, res.combatConfig.enemyIds);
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
            const enemyTemplate = ENEMY_TEMPLATES[res.combatConfig.enemyId] || ENEMY_TEMPLATES['shadow_wolf'];
            initiateCombat(enemyTemplate, gameState.currentNodeId, res.combatConfig.enemyIds);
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
    const aliveTargets = currentEnemies.filter(e => e.hp > 0);
    const target = aliveTargets.find(e => e.id === selectedEnemyId) || aliveTargets[0];
    if (!target || !isPlayerTurn || isProcessing) return;

    const activeCds = sessionManager.isOnline
      ? (onlineSession.coopCooldowns || {})
      : (gameState.coopCooldowns || gameState.combatState?.coopCooldowns || {});

    const validation = canExecuteCoopCombo(combo.id, activeCds, gameState.player.mp);
    if (!validation.allowed) {
      showToast(language === 'th' ? validation.reasonTh! : validation.reasonEn!);
      return;
    }

    setIsProcessing(true);
    armCombatWatchdog();
    soundManager.playCriticalHit();

    const nextCds = applyCoopCooldown(combo.id, activeCds);
    const baseDamage = Math.round((gameState.player.atk * 2.2) * combo.powerMultiplier);
    target.hp = Math.max(0, target.hp - baseDamage);

    const logEn = `⚡ CO-OP SYNERGY! ${combo.nameEn} deals ${baseDamage} synchronized damage to ${target.nameEn}! [${combo.comboEffect.toUpperCase()}]`;
    const logTh = `⚡ คอมโบปาร์ตี้ผสานพลัง! ${combo.nameTh} สร้างความเสียหาย ${baseDamage} ใส่ ${target.nameTh}!`;

    setCombatLog(prev => [{
      id: Math.random().toString(),
      type: 'crit',
      textEn: logEn,
      textTh: logTh,
      timestamp: Date.now()
    }, ...prev]);

    setGameState(prev => ({
      ...prev,
      coopCooldowns: nextCds,
      combatState: prev.combatState ? { ...prev.combatState, coopCooldowns: nextCds } : undefined,
      player: {
        ...prev.player,
        mp: Math.max(0, prev.player.mp - combo.apCost)
      }
    }));

    if (sessionManager.isOnline) {
      sessionManager.dispatchCombatAction('COMBO', {
        comboId: combo.id,
        cooldownTurns: combo.cooldownTurns ?? 3,
        apCost: combo.apCost,
        targetId: target.id,
        damage: baseDamage
      });
      sessionManager.sendPartyPing('⚡', `Executed ${combo.nameEn}!`, `ปลดปล่อยคอมโบ: ${combo.nameTh}!`);
    }

    if (target.hp <= 0) {
      soundManager.playLevelUp();
      const remainingAlive = currentEnemies.filter(e => e.id !== target.id && e.hp > 0);
      if (remainingAlive.length === 0) {
        setIsPlayerTurn(false);
        setIsProcessing(false);
        resetCombatWatchdog();
        setTimeout(() => {
          handleCombatVictory(currentEnemies);
        }, 800);
        return;
      }
    }

    setIsPlayerTurn(false);
    setTimeout(() => {
      runPartyAndEnemyTurnSequence(currentEnemies);
    }, 600);
  };

  const handleCombatVictory = (mobsToReward?: Enemy[]) => {
    resetCombatWatchdog();
    setIsProcessing(false);
    setGameState(prev => ({
      ...prev,
      coopCooldowns: {},
      combatState: undefined
    }));
    const finalMobs = mobsToReward || currentEnemies;
    const oldLevel = gameState.player.level;
    let totalXp = 0;
    let totalGold = 0;
    let hasLevelUp = false;

    finalMobs.forEach((e) => {
      const res = CombatEngine.handleCombatVictory(
        gameState.player,
        gameState.party,
        e,
        gameState.inventory
      );
      totalXp += res.xpGained;
      totalGold += res.goldGained;
      if (res.levelUp) hasLevelUp = true;
    });

    if (hasLevelUp || gameState.player.level > oldLevel) {
      setPendingLevelUp({ oldLevel, newLevel: gameState.player.level });
    }

    // Check if any vanquished foe was a formidable boss, recording shared triumph memory
    const bossMob = finalMobs.find(e => e.isBoss);
    if (bossMob && gameState.party.length > 0) {
      const updatedPartyWithBossMemory = CompanionIntelligenceEngine.recordBossVictory(
        gameState.party,
        bossMob.nameEn,
        bossMob.nameTh,
        gameState.player.name
      );
      if (sessionManager.isOnline) {
        sessionManager.syncCompanionState(updatedPartyWithBossMemory);
      }
      setGameState(prev => ({
        ...prev,
        party: updatedPartyWithBossMemory
      }));
    }

    showToast(
      language === 'th'
        ? `🏆 ชัยชนะของปาร์ตี้! พิชิตศัตรู (${finalMobs.length} ตัว) ได้รับ ${totalXp} XP และ ${totalGold} Gold!`
        : `🏆 Party Victory! Defeated ${finalMobs.length} foes, gained ${totalXp} XP and ${totalGold} Gold!`
    );

    setTimeout(() => {
      if (StageEngine.getStage(combatReturnNodeId)) {
        navigateToStage(combatReturnNodeId);
      } else {
        navigateToStoryNode(combatReturnNodeId);
      }
      setCurrentEnemy(null);
      setCurrentEnemies([]);
    }, 1500);
  };

  // =================== CAMP REST & CONVERSATION ===================

  const handleLongRest = () => {
    setGameState(prev => {
      const restoredPlayer = {
        ...prev.player,
        hp: prev.player.maxHp,
        mp: prev.player.maxMp,
        isDowned: false
      };
      const restoredParty = prev.party.map(c => ({
        ...c,
        hp: c.maxHp,
        mp: c.maxMp,
        isDowned: false
      }));
      return {
        ...prev,
        player: restoredPlayer,
        party: restoredParty
      };
    });
    showToast(translations[language].restSuccess);
  };

  const handleCompanionChat = (companionId: string, replyType: 'supportive' | 'curious' | 'stern') => {
    let finalParty: Companion[] = [];
    setGameState(prev => {
      const comp = prev.party.find(c => c.id === companionId);
      if (!comp) return prev;
      const bonding = CompanionIntelligenceEngine.recordCampBonding(comp, replyType, prev.player.name);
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
        approvalDelta: 3
      });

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
    setGameState(prev => {
      let newInv = [...prev.inventory];
      const itemIdx = newInv.findIndex(i => i.id === item.id);
      if (itemIdx === -1) return prev;

      if ((newInv[itemIdx].quantity || 1) > 1) {
        newInv[itemIdx] = { ...newInv[itemIdx], quantity: (newInv[itemIdx].quantity || 1) - 1 };
      } else {
        newInv.splice(itemIdx, 1);
      }

      if (targetCharacterId === 'player') {
        const p = { ...prev.player };
        let prevEquipped: Item | undefined;
        if (item.type === 'weapon') {
          prevEquipped = p.equippedWeapon;
          p.equippedWeapon = item;
        } else if (item.type === 'armor') {
          prevEquipped = p.equippedArmor;
          p.equippedArmor = item;
        } else if (item.type === 'accessory') {
          prevEquipped = p.equippedAccessory;
          p.equippedAccessory = item;
        }

        if (prevEquipped) {
          const existIdx = newInv.findIndex(i => i.id === prevEquipped!.id);
          if (existIdx !== -1) {
            newInv[existIdx] = { ...newInv[existIdx], quantity: (newInv[existIdx].quantity || 1) + 1 };
          } else {
            newInv.push({ ...prevEquipped, quantity: 1 });
          }
        }

        showToast(language === 'th' ? `สวมใส่ ${item.nameFallbackTh}` : `Equipped ${item.nameFallbackEn}`);
        return { ...prev, player: p, inventory: newInv };
      } else {
        let companionName = '';
        const updatedParty = prev.party.map(c => {
          if (c.id === targetCharacterId) {
            companionName = c.name;
            const updated = { ...c };
            let prevEquipped: Item | undefined;
            if (item.type === 'weapon') {
              prevEquipped = updated.equippedWeapon;
              updated.equippedWeapon = item;
              updated.atk = updated.atk + (item.atkBonus || 0) - (prevEquipped?.atkBonus || 0);
            } else if (item.type === 'armor') {
              prevEquipped = updated.equippedArmor;
              updated.equippedArmor = item;
              const newDef = item.defBonus || item.acBonus || 0;
              const oldDef = prevEquipped?.defBonus || prevEquipped?.acBonus || 0;
              updated.ac = updated.ac + newDef - oldDef;
              updated.def = updated.def + newDef - oldDef;
            } else if (item.type === 'accessory') {
              prevEquipped = updated.equippedAccessory;
              updated.equippedAccessory = item;
            }

            if (prevEquipped) {
              const existIdx = newInv.findIndex(i => i.id === prevEquipped!.id);
              if (existIdx !== -1) {
                newInv[existIdx] = { ...newInv[existIdx], quantity: (newInv[existIdx].quantity || 1) + 1 };
              } else {
                newInv.push({ ...prevEquipped, quantity: 1 });
              }
            }
            return updated;
          }
          return c;
        });

        showToast(language === 'th' ? `สวมใส่ ${item.nameFallbackTh} ให้ ${companionName}` : `Equipped ${item.nameFallbackEn} to ${companionName}`);
        return { ...prev, party: updatedParty, inventory: newInv };
      }
    });
  };

  const handleUnequipItem = (slot: 'weapon' | 'armor' | 'accessory', targetCharacterId: string = 'player') => {
    setGameState(prev => {
      let newInv = [...prev.inventory];
      if (targetCharacterId === 'player') {
        const p = { ...prev.player };
        let removed: Item | undefined;
        if (slot === 'weapon' && p.equippedWeapon) {
          removed = p.equippedWeapon;
          p.equippedWeapon = undefined;
        } else if (slot === 'armor' && p.equippedArmor) {
          removed = p.equippedArmor;
          p.equippedArmor = undefined;
        } else if (slot === 'accessory' && p.equippedAccessory) {
          removed = p.equippedAccessory;
          p.equippedAccessory = undefined;
        }

        if (removed) {
          const existIdx = newInv.findIndex(i => i.id === removed!.id);
          if (existIdx !== -1) {
            newInv[existIdx] = { ...newInv[existIdx], quantity: (newInv[existIdx].quantity || 1) + 1 };
          } else {
            newInv.push({ ...removed, quantity: 1 });
          }
          showToast(language === 'th' ? `ถอด ${removed.nameFallbackTh} เก็บเข้ากระเป๋า` : `Unequipped ${removed.nameFallbackEn}`);
        }
        return { ...prev, player: p, inventory: newInv };
      } else {
        let removedItem: Item | undefined;
        let compName = '';
        const updatedParty = prev.party.map(c => {
          if (c.id === targetCharacterId) {
            compName = c.name;
            const updated = { ...c };
            if (slot === 'weapon' && updated.equippedWeapon) {
              removedItem = updated.equippedWeapon;
              updated.atk = Math.max(1, updated.atk - (removedItem.atkBonus || 0));
              updated.equippedWeapon = undefined;
            } else if (slot === 'armor' && updated.equippedArmor) {
              removedItem = updated.equippedArmor;
              const defBonus = removedItem.defBonus || removedItem.acBonus || 0;
              updated.ac = Math.max(10, updated.ac - defBonus);
              updated.def = Math.max(0, updated.def - defBonus);
              updated.equippedArmor = undefined;
            } else if (slot === 'accessory' && updated.equippedAccessory) {
              removedItem = updated.equippedAccessory;
              updated.equippedAccessory = undefined;
            }
            return updated;
          }
          return c;
        });

        if (removedItem) {
          const existIdx = newInv.findIndex(i => i.id === removedItem!.id);
          if (existIdx !== -1) {
            newInv[existIdx] = { ...newInv[existIdx], quantity: (newInv[existIdx].quantity || 1) + 1 };
          } else {
            newInv.push({ ...removedItem, quantity: 1 });
          }
          showToast(language === 'th' ? `ถอด ${removedItem.nameFallbackTh} ของ ${compName}` : `Unequipped ${removedItem.nameFallbackEn} from ${compName}`);
        }
        return { ...prev, party: updatedParty, inventory: newInv };
      }
    });
  };

  const handleUseItemFromModal = (itemId: string, targetCharacterId: string = 'player') => {
    setGameState(prev => {
      const targetComp = targetCharacterId !== 'player' ? prev.party.find(c => c.id === targetCharacterId) : undefined;
      const updatedInventory = [...prev.inventory];
      const resolution = CombatEngine.executeUseItem(prev.player, itemId, updatedInventory, targetComp);
      if (!resolution.success) {
        const failMsg = language === 'th' ? resolution.failMessageTh : resolution.failMessageEn;
        if (failMsg) showToast(failMsg);
        return prev;
      }
      const updatedParty = targetComp ? prev.party.map(c => c.id === targetComp.id ? { ...targetComp } : c) : prev.party;
      showToast(language === 'th' ? 'ใช้งานไอเทมเรียบร้อยแล้ว' : 'Item consumed.');
      return {
        ...prev,
        player: { ...prev.player },
        party: updatedParty,
        inventory: updatedInventory
      };
    });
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

  const handleUpdateAIMode = (companionId: string, aiMode: AIMode) => {
    setGameState(prev => {
      const updated = prev.party.map(c => c.id === companionId ? { ...c, aiMode } : c);
      return { ...prev, party: updated };
    });
    showToast(language === 'th' ? `ปรับรูปแบบยุทธวิธี AI เป็น ${aiMode}` : `Updated AI mode to ${aiMode}`);
  };

  const handleDismissCompanion = (companionId: string) => {
    setGameState(prev => ({
      ...prev,
      party: prev.party.filter(c => c.id !== companionId)
    }));
    showToast(language === 'th' ? 'นำสมาชิกออกจากปาร์ตี้เรียบร้อยแล้ว' : 'Companion dismissed from party.');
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
    clearCombatTimeouts();
    resetCombatWatchdog();
    setIsProcessing(false);
    ChoiceResolutionEngine.forceReset();

    // Revive and restore player & party to full health, remove downed and status effects
    setGameState(prev => ({
      ...prev,
      player: {
        ...prev.player,
        hp: prev.player.maxHp,
        mp: prev.player.maxMp,
        isDowned: false,
        guarding: false,
        statusEffects: []
      },
      party: prev.party.map(c => ({
        ...c,
        hp: c.maxHp,
        mp: c.maxMp,
        isDowned: false,
        statusEffects: []
      })),
      coopCooldowns: {},
      combatState: prev.combatState ? {
        ...prev.combatState,
        coopCooldowns: {},
        turnCount: 1,
        isPlayerTurn: true
      } : undefined
    }));

    // Reset enemies to full HP and clear statuses
    setCurrentEnemies(prev => prev.map(e => ({
      ...e,
      hp: e.maxHp,
      statusEffects: []
    })));

    setCombatLog([
      {
        id: Math.random().toString(),
        type: 'info',
        textEn: '⚔️ Re-engaging the encounter with renewed determination!',
        textTh: '⚔️ เริ่มการต่อสู้อีกครั้งด้วยความมุ่งมั่น!',
        timestamp: Date.now()
      }
    ]);

    setIsPlayerTurn(true);
    setGameMode('combat');
  };

  const handleGameOverRestart = () => {
    clearCombatTimeouts();
    resetCombatWatchdog();
    setIsProcessing(false);
    ChoiceResolutionEngine.forceReset();

    // Clear combat session state
    setCurrentEnemies([]);
    setCurrentEnemy(null);
    setSelectedEnemyId('');
    setCombatLog([]);
    setCombatReturnNodeId('village_hub');

    // Sanitize in-memory state so returning to title/new game does not bleed dead/downed state
    setGameState(prev => ({
      ...prev,
      player: {
        ...prev.player,
        hp: prev.player.maxHp,
        mp: prev.player.maxMp,
        isDowned: false,
        guarding: false,
        statusEffects: []
      },
      party: prev.party.map(c => ({
        ...c,
        hp: c.maxHp,
        mp: c.maxMp,
        isDowned: false,
        statusEffects: []
      })),
      coopCooldowns: {},
      combatState: undefined
    }));

    setGameMode('title');
  };

  const handleLoadGame = () => {
    clearCombatTimeouts();
    resetCombatWatchdog();
    setIsProcessing(false);
    ChoiceResolutionEngine.forceReset();

    setCurrentEnemies([]);
    setCurrentEnemy(null);
    setSelectedEnemyId('');
    setCombatLog([]);
    setCombatReturnNodeId('village_hub');

    const saved = SaveSystem.loadGame();
    if (saved) {
      setGameState(saved);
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

  const handleStartNewGame = (hero: PlayerStats) => {
    clearCombatTimeouts();
    resetCombatWatchdog();
    setIsProcessing(false);
    ChoiceResolutionEngine.forceReset();

    setCurrentEnemies([]);
    setCurrentEnemy(null);
    setSelectedEnemyId('');
    setCombatLog([]);
    setCombatReturnNodeId('village_hub');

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

    setGameState({
      version: 2,
      timestamp: Date.now(),
      language,
      player: hero,
      party: [],
      waitingCompanions: [],
      inventory: [
        { ...GAME_ITEMS.health_potion, quantity: 3 },
        { ...GAME_ITEMS.mana_potion, quantity: 1 },
        { ...GAME_ITEMS.antidote, quantity: 1 },
        ...bgStartingItems
      ],
      quests: INITIAL_QUESTS,
      currentNodeId: 'intro_arrival',
      visitedNodes: ['intro_arrival'],
      consumedChoiceIds: [],
      storyFlags: {},
      reputation: initialReputation,
      guildRank: 'novice',
      unlockedLocations: ['eldermoor', 'aetherwood'],
      unlockedCodexIds: ['codex_aria', 'codex_kael', 'codex_mira', 'codex_eldermoor', 'codex_aetherwood', 'codex_shadow_wolf', 'codex_fac_eldermoor', 'codex_fac_guild'],
      campConversationIndex: 0,
      worldState: WorldStateEngine.createInitialWorldState()
    });
    setGameMode('story');
  };

  const handleResetGame = () => {
    ChoiceResolutionEngine.forceReset();
    setIsProcessing(false);
    resetCombatWatchdog();
    SaveSystem.clearSave();
    setGameMode('title');
    setShowSettings(false);
  };

  const currentNode = STORY_GRAPH[gameState.currentNodeId] || STORY_GRAPH['village_hub'];
  const currentStage: StageDefinition | null = activeStageId ? StageEngine.getStage(activeStageId) : null;
  const currentLocationName = gameMode === 'stage' && currentStage
    ? (language === 'th' ? currentStage.titleTh : currentStage.titleEn)
    : (language === 'th' ? currentNode.sceneNameTh : currentNode.sceneNameEn);

  return (
    <div className="relative h-screen h-[100dvh] w-full bg-[#070b14] text-slate-100 flex flex-col font-['Noto_Sans_Thai',sans-serif] overflow-hidden select-none">
      {/* Dynamic Background */}
      {gameMode !== 'title' && (
        <SceneBackground
          type={gameMode === 'stage' && currentStage ? currentStage.background : currentNode.background}
          weather={currentNode.weather}
        />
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
          onOpenOnlineParty={() => setShowOnlineParty(true)}
        />
      )}

      {/* Exploration / Story Mode */}
      {gameMode === 'story' && (
        <>
          <HeaderHUD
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
            onOpenDebug={() => setShowDebug(true)}
            onSaveGame={handleSaveGame}
            onToggleLanguage={() => setLanguage(l => l === 'th' ? 'en' : 'th')}
            onOpenCodex={() => setShowCodex(true)}
            onOpenTavern={() => setShowTavern(true)}
            onOpenSkillTree={() => setShowSkillTree(true)}
            onOpenPotionShop={() => setShowPotionShop(true)}
            onOpenTrainer={() => { setActiveTrainerId('blacksmith_aldric'); setShowSkillTrainer(true); }}
            onOpenEquipmentShop={() => setShowEquipmentShop(true)}
            onOpenOnlineParty={() => setShowOnlineParty(true)}
            onReturnToMainMenu={handleRequestReturnToMainMenu}
            isOnlineParty={sessionManager.isOnline}
            onlinePlayerCount={onlineSession?.players?.length || 1}
            locationName={currentLocationName}
          />

          <main className="flex-1 min-h-0 w-full flex flex-col items-center justify-start p-2 sm:p-4 overflow-y-auto overscroll-contain pb-28 md:pb-8 touch-scroll">
            <StoryView
              currentNode={currentNode}
              gameState={gameState}
              language={language}
              onSelectChoice={handleSelectChoice}
              isProcessing={isProcessing}
              onInitiatePartyVote={handleInitiateStoryVote}
              isOnlineParty={sessionManager.isOnline}
            />
          </main>
        </>
      )}

      {/* Data-Driven Stage Architecture Mode (100+ Stages) */}
      {gameMode === 'stage' && currentStage && (
        <>
          <HeaderHUD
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
            onOpenDebug={() => setShowDebug(true)}
            onSaveGame={handleSaveGame}
            onToggleLanguage={() => setLanguage(l => l === 'th' ? 'en' : 'th')}
            onOpenCodex={() => setShowCodex(true)}
            onOpenTavern={() => setShowTavern(true)}
            onOpenSkillTree={() => setShowSkillTree(true)}
            onOpenPotionShop={() => setShowPotionShop(true)}
            onOpenTrainer={() => { setActiveTrainerId('blacksmith_aldric'); setShowSkillTrainer(true); }}
            onOpenEquipmentShop={() => setShowEquipmentShop(true)}
            onOpenOnlineParty={() => setShowOnlineParty(true)}
            onReturnToMainMenu={handleRequestReturnToMainMenu}
            isOnlineParty={sessionManager.isOnline}
            onlinePlayerCount={onlineSession?.players?.length || 1}
            locationName={currentLocationName}
          />

          <main className="flex-1 min-h-0 w-full flex flex-col items-center justify-start p-2 sm:p-4 overflow-y-auto overscroll-contain pb-28 md:pb-8 touch-scroll">
            <StageView
              stage={currentStage}
              gameState={gameState}
              language={language}
              onSelectChoice={handleSelectStageChoice}
              onOpenMap={() => setShowMap(true)}
              isProcessing={isProcessing}
              onTriggerDynamicDMEvent={handleTriggerDynamicDMEvent}
              onDiscoverClue={handleDiscoverClue}
            />
          </main>
        </>
      )}

      {/* Dedicated Tactical Party Combat Mode */}
      {gameMode === 'combat' && (currentEnemy || currentEnemies.length > 0) && (
        <>
          <HeaderHUD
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
            onOpenDebug={() => setShowDebug(true)}
            onSaveGame={handleSaveGame}
            onToggleLanguage={() => setLanguage(l => l === 'th' ? 'en' : 'th')}
            onOpenOnlineParty={() => setShowOnlineParty(true)}
            onReturnToMainMenu={handleRequestReturnToMainMenu}
            isOnlineParty={sessionManager.isOnline}
            onlinePlayerCount={onlineSession?.players?.length || 1}
            locationName={language === 'th' ? 'สมรภูมิการต่อสู้' : 'Battlefield'}
          />

          <main className="flex-1 min-h-0 w-full flex flex-col items-center justify-start p-2 sm:p-4 overflow-y-auto overscroll-contain pb-28 md:pb-8 touch-scroll">
            <CombatView
              player={gameState.player}
              party={gameState.party}
              enemy={currentEnemy || currentEnemies[0]}
              enemies={currentEnemies}
              selectedEnemyId={selectedEnemyId}
              onSelectTarget={setSelectedEnemyId}
              language={language}
              combatLog={combatLog}
              isPlayerTurn={isPlayerTurn}
              inventory={gameState.inventory}
              onPlayerAttack={handlePlayerAttack}
              onPlayerFireBurst={handlePlayerFireBurst}
              onPlayerSkill={handlePlayerSkill}
              onPlayerDefend={handlePlayerDefend}
              onPlayerSynergy={handlePlayerSynergy}
              onPlayerHelpAlly={handlePlayerHelpAlly}
              onPlayerUseItem={handlePlayerUseCombatItem}
              onPlayerRun={handlePlayerRun}
              isProcessing={isProcessing}
              onPlayerDeathSave={handlePlayerDeathSave}
              onPassTurn={handlePassTurn}
              onForceUnstickCombat={handleForceUnstickCombat}
              activeActorName={activeActorName || gameState.player.name}
              isLocalPlayerTurn={!sessionManager.isOnline || isLocalPlayerTurn}
              turnTimeRemaining={turnCountdown}
              availableCoopCombos={availableCoopCombos}
              onExecuteCoopCombo={handleExecuteCoopCombo}
              onSendReactionPing={handleSendReactionPing}
              recentPings={onlineSession.recentPings}
            />
          </main>
        </>
      )}

      {/* Chapter 1 Complete Mode */}
      {gameMode === 'chapter_complete' && (
        <ChapterCompleteModal
          player={gameState.player}
          language={language}
          onContinue={() => navigateToStoryNode('guild_outpost_arrival')}
          onStartChapter2={() => navigateToStoryNode('ch2_citadel_expedition_start')}
        />
      )}

      {/* Game Over Modal */}
      {gameMode === 'game_over' && (
        <GameOverModal
          language={language}
          onRetry={handleLoadGame}
          onRetryEncounter={currentEnemies.length > 0 ? handleRetryEncounter : undefined}
          onRestart={handleGameOverRestart}
          hasSave={SaveSystem.hasSaveGame()}
        />
      )}

      {/* Interactive Manual D20 Roll Modal */}
      {activeRollRequest && (
        <DiceRollModal
          request={activeRollRequest}
          abilities={gameState.player.abilities}
          language={language}
          isHalflingLucky={gameState.player.raceId === 'halfling'}
          onRollComplete={handleDiceRollComplete}
        />
      )}

      {/* Party Modal */}
      {showParty && (
        <PartyModal
          player={gameState.player}
          party={gameState.party}
          inventory={gameState.inventory}
          language={language}
          onClose={() => setShowParty(false)}
          onUpdateFormation={handleUpdateFormation}
          onUpdateAIMode={handleUpdateAIMode}
          onDismissCompanion={handleDismissCompanion}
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
          onCompanionChat={handleCompanionChat}
          onShareFood={handleShareFood}
          onReviveCompanion={handleReviveCompanion}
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
          onClose={() => setShowSkillTree(false)}
        />
      )}

      {/* Potion Shop Modal (The Old Cauldron) */}
      {showPotionShop && (
        <PotionShopModal
          playerGold={gameState.player.gold}
          language={language}
          reputation={gameState.reputation}
          onBuyItem={handleBuyPotion}
          onClose={() => setShowPotionShop(false)}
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

      {/* Master Blacksmith Armory & Forge Modal */}
      {showEquipmentShop && (
        <EquipmentShopModal
          isOpen={showEquipmentShop}
          onClose={() => setShowEquipmentShop(false)}
          player={gameState.player}
          inventory={gameState.inventory}
          language={language}
          reputation={gameState.reputation}
          onPurchaseEquipment={handlePurchaseEquipment}
          onSellItem={handleSellItem}
          onUpgradeEquipment={handleUpgradeEquipment}
        />
      )}

      {/* Level Up Milestone Modal */}
      {pendingLevelUp && (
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
