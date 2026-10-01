/**
 * Chronicles of Aetheria - Main Game Application (Party RPG Expansion)
 * Full Party Mechanics, Companions, Races, Classes, Campfire, and Tabletop D20 Engine
 */

import React, { useState, useEffect, useCallback } from 'react';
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
  Skill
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

const INITIAL_QUESTS = {
  main_missing_villagers: {
    id: 'main_missing_villagers',
    titleEn: 'The Missing Villagers of Eldermoor',
    titleTh: 'ชาวบ้านที่หายสาบสูญแห่งเอลเดอร์มัวร์',
    descEn: 'Investigate the disappearance of four villagers who ventured into Aetherwood. Uncover the mystery of the pulsing blue aether light.',
    descTh: 'สืบหาสาเหตุการหายตัวไปของชาวบ้านสี่คนที่เดินละเมอเข้าไปในป่าเอเธอร์วู้ด และเปิดโปงความลับของแสงสีครามปริศนา',
    status: 'active' as const,
    objectivesEn: [
      'Enter Aetherwood through the village gate',
      'Investigate beast tracks and rescue Tomas',
      'Reach the ancient Aether Crystal grove',
      'Defeat The Hollow Warden and reclaim the Aether fragment'
    ],
    objectivesTh: [
      'เดินทางผ่านประตูค่ายเข้าสู่ป่าเอเธอร์วู้ด',
      'ตรวจสอบร่องรอยอสูรและช่วยเหลือโทมัส',
      'มุ่งหน้าสู่ลานหินแท่นบูชาคริสตัลโบราณ',
      'ปราบผู้พิทักษ์กลวงเปล่า (The Hollow Warden) และกอบกู้เศษเสี้ยวคริสตัล'
    ],
    completedObjectives: [],
    rewardXp: 150,
    rewardGold: 100,
    rewardItemId: 'aether_crystal_shard',
    isMainQuest: true
  },
  side_lost_cargo: {
    id: 'side_lost_cargo',
    titleEn: 'Barnaby\'s Lost Cargo',
    titleTh: 'สินค้าที่สูญหายของพ่อค้าบาร์นาบี',
    descEn: 'Recover Barnaby\'s brass-bound trade crate from the shattered wagon near the ravine.',
    descTh: 'เก็บกู้หีบสินค้าปิดผนึกทองเหลืองของบาร์นาบีจากซากเกวียนหักใกล้หุบเหวหิน',
    status: 'not_started' as const,
    objectivesEn: [
      'Find the overturned wagon in the ravine',
      'Bring the sealed crate back to Barnaby in Eldermoor'
    ],
    objectivesTh: [
      'ค้นหาซากเกวียนที่พลิกคว่ำในหุบเหว',
      'นำหีบสินค้ากลับมาส่งมอบให้บาร์นาบีที่หมู่บ้าน'
    ],
    completedObjectives: [],
    rewardXp: 50,
    rewardGold: 40,
    rewardItemId: 'greater_health_potion',
    isMainQuest: false
  }
};

export default function App() {
  const [language, setLanguage] = useState<Language>('th');
  const [gameMode, setGameMode] = useState<GameMode>('title');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Active Modals
  const [showInventory, setShowInventory] = useState(false);
  const [showQuests, setShowQuests] = useState(false);
  const [showCharacter, setShowCharacter] = useState(false);
  const [showParty, setShowParty] = useState(false);
  const [showCamp, setShowCamp] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showDebug, setShowDebug] = useState(false);
  const [showCodex, setShowCodex] = useState(false);
  const [showTavern, setShowTavern] = useState(false);
  const [activeRollRequest, setActiveRollRequest] = useState<DiceRollRequest | null>(null);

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
    campConversationIndex: 0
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

  // Play Background Music
  useEffect(() => {
    if (gameMode === 'story') {
      const node = STORY_GRAPH[gameState.currentNodeId];
      if (node) {
        soundManager.playBgmMood(node.bgmMood);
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
  }, [gameMode, gameState.currentNodeId, currentEnemy]);

  // =================== STORY TRANSITION PIPELINE ===================

  const navigateToStoryNode = useCallback((nodeId: string) => {
    const targetNode = STORY_GRAPH[nodeId] || STORY_GRAPH['village_hub'];
    setIsProcessing(true);

    setTimeout(() => {
      setGameState(prev => {
        let updated = {
          ...prev,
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

  const handleSelectChoice = (choice: StoryChoice) => {
    if (isProcessing) return;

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
            return { ...c, relationship: nextRel };
          }
          return c;
        });
        return { ...prev, party: updatedParty };
      });
    }

    // Mark choice consumed
    setGameState(prev => ({
      ...prev,
      consumedChoiceIds: [...prev.consumedChoiceIds, choice.id]
    }));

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
    } else if (choice.nextNodeId) {
      navigateToStoryNode(choice.nextNodeId);
    }
  };

  const handleDiceRollComplete = (result: DiceRollResult) => {
    if (!activeRollRequest) return;
    const req = activeRollRequest;
    setActiveRollRequest(null);

    let nextNodeId = result.success ? req.onSuccessNodeId : req.onFailureNodeId;
    if (result.isCritSuccess && req.onCritSuccessNodeId) nextNodeId = req.onCritSuccessNodeId;
    if (result.isCritFailure && req.onCritFailureNodeId) nextNodeId = req.onCritFailureNodeId;

    navigateToStoryNode(nextNodeId);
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
          newPlayer.statusEffects.push({ type: 'inspired', duration: 3, power: 2 });
          newPlayer.atk += 2;
        } else if (itemId === 'roasted_boar_platter') {
          newPlayer.statusEffects.push({ type: 'well_fed', duration: 4, power: 0 });
          newPlayer.maxHp += 5;
          newPlayer.hp += 5;
        } else if (itemId === 'dragon_breath_brandy') {
          newPlayer.statusEffects.push({ type: 'dragon_fury', duration: 3, power: 3 });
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

    if (!playerFirst) {
      setTimeout(() => executeEnemyMobTurn(mob), 900);
    }

    setGameMode('combat');
  };

  const handlePlayerAttack = () => {
    const aliveTargets = currentEnemies.filter(e => e.hp > 0);
    const target = aliveTargets.find(e => e.id === selectedEnemyId) || aliveTargets[0];
    if (!target || !isPlayerTurn || isProcessing) return;
    setIsProcessing(true);

    const resolution = CombatEngine.executePlayerAttack(gameState.player, target);
    setCombatLog(prev => [...resolution.logEntries, ...prev]);

    const updated = currentEnemies.map(e => e.id === target.id ? { ...target } : e);
    setCurrentEnemies(updated);
    setCurrentEnemy(target);

    if (updated.every(e => e.hp <= 0)) {
      handleCombatVictory(updated);
      setIsProcessing(false);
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

    const resolution = CombatEngine.executeFireBurst(gameState.player, target);
    setCombatLog(prev => [...resolution.logEntries, ...prev]);

    const updated = currentEnemies.map(e => e.id === target.id ? { ...target } : e);
    setCurrentEnemies(updated);

    if (updated.every(e => e.hp <= 0)) {
      handleCombatVictory(updated);
      setIsProcessing(false);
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

    let updated = [...currentEnemies];

    if (skill.targetType === 'all_enemies') {
      soundManager.playMagic();
      setCombatLog(prev => [
        {
          id: Math.random().toString(),
          type: 'crit',
          textEn: `💥 ${gameState.player.name} unleashes ${skill.nameFallbackEn} striking ALL enemies!`,
          textTh: `💥 ${gameState.player.name} ปลดปล่อย ${skill.nameFallbackTh} กวาดใส่ศัตรูทุกตัวในสนามรบ!`,
          timestamp: Date.now()
        },
        ...prev
      ]);

      updated = updated.map(curE => {
        if (curE.hp <= 0) return curE;
        const res = CombatEngine.executePlayerSkill(
          gameState.player,
          curE,
          skill,
          gameState.party
        );
        setCombatLog(p => [...res.logEntries, ...p]);
        return { ...curE };
      });
      setCurrentEnemies(updated);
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
      return;
    }

    const nextAlive = updated.find(e => e.hp > 0);
    if (nextAlive) setSelectedEnemyId(nextAlive.id);

    runPartyAndEnemyTurnSequence(updated);
  };

  const handlePlayerDefend = () => {
    if (!isPlayerTurn || isProcessing) return;
    setIsProcessing(true);

    const resolution = CombatEngine.executeDefend(gameState.player);
    setCombatLog(prev => [...resolution.logEntries, ...prev]);

    runPartyAndEnemyTurnSequence(currentEnemies);
  };

  const handlePlayerSynergy = (synergy: SynergySkill) => {
    const aliveTargets = currentEnemies.filter(e => e.hp > 0);
    const target = aliveTargets.find(e => e.id === selectedEnemyId) || aliveTargets[0];
    if (!target || !isPlayerTurn || isProcessing) return;
    setIsProcessing(true);

    const resolution = CombatEngine.executeSynergy(synergy, gameState.player, gameState.party, target);
    setCombatLog(prev => [...resolution.logEntries, ...prev]);

    const updated = currentEnemies.map(e => e.id === target.id ? { ...target } : e);
    setCurrentEnemies(updated);

    if (updated.every(e => e.hp <= 0)) {
      handleCombatVictory(updated);
      setIsProcessing(false);
      return;
    }

    runPartyAndEnemyTurnSequence(updated);
  };

  const handlePlayerHelpAlly = (ally: Companion) => {
    if (!isPlayerTurn || isProcessing) return;
    setIsProcessing(true);

    const resolution = CombatEngine.executeHelpRevive(gameState.player, ally);
    setCombatLog(prev => [...resolution.logEntries, ...prev]);

    setGameState(prev => ({
      ...prev,
      party: [...prev.party]
    }));

    runPartyAndEnemyTurnSequence(currentEnemies);
  };

  const handlePlayerUseCombatItem = (itemId: string, targetMember?: PlayerStats | Companion) => {
    if (!isPlayerTurn || isProcessing) return;
    const resolution = CombatEngine.executeUseItem(gameState.player, itemId, gameState.inventory, targetMember);
    setCombatLog(prev => [...resolution.logEntries, ...prev]);

    setGameState(prev => ({
      ...prev,
      player: { ...prev.player },
      party: [...prev.party],
      inventory: [...prev.inventory]
    }));
  };

  const handlePlayerRun = () => {
    const aliveTargets = currentEnemies.filter(e => e.hp > 0);
    const isAnyBoss = aliveTargets.some(e => e.isBoss);
    if (!isPlayerTurn || isProcessing || isAnyBoss) return;
    setIsProcessing(true);

    const roll = DiceEngine.rollDie(20) + DiceEngine.getAbilityModifier(gameState.player.abilities.dex);
    if (roll >= 11) {
      soundManager.playAttack();
      showToast(language === 'th' ? 'ปาร์ตี้ของคุณหลบหนีการต่อสู้สำเร็จ!' : 'Party escaped combat safely!');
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
    setIsProcessing(false);
  };

  // Run Autonomous Companion Turns followed by Enemy Mob Turns
  const runPartyAndEnemyTurnSequence = (updatedMob: Enemy[]) => {
    setIsPlayerTurn(false);
    let delay = 600;
    const allMembers = [gameState.player, ...gameState.party];

    gameState.party.forEach((companion) => {
      setTimeout(() => {
        const aliveTargets = updatedMob.filter(e => e.hp > 0);
        if (aliveTargets.length === 0) {
          handleCombatVictory(updatedMob);
          setIsProcessing(false);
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
            return;
          }
        }
      }, delay);
      delay += 750;
    });

    setTimeout(() => {
      const aliveRemaining = updatedMob.filter(e => e.hp > 0);
      if (aliveRemaining.length > 0) {
        executeEnemyMobTurn(updatedMob);
      } else {
        handleCombatVictory(updatedMob);
        setIsProcessing(false);
      }
    }, delay);
  };

  const executeEnemyMobTurn = (enemiesToAct: Enemy[]) => {
    setIsPlayerTurn(false);
    const livingEnemies = enemiesToAct.filter(e => e.hp > 0);
    if (livingEnemies.length === 0) {
      handleCombatVictory(enemiesToAct);
      return;
    }

    let delay = 300;
    livingEnemies.forEach((actingEnemy) => {
      setTimeout(() => {
        if (actingEnemy.hp > 0) {
          const res = CombatEngine.executeEnemyTurn(actingEnemy, gameState.player, gameState.party);
          setCombatLog(prev => [...res.logEntries, ...prev]);

          setGameState(prev => ({
            ...prev,
            player: { ...prev.player },
            party: [...prev.party]
          }));

          const partyWiped = gameState.player.isDowned && gameState.party.every(c => c.isDowned);
          if (partyWiped) {
            soundManager.playCriticalFailure();
            setGameMode('game_over');
          }
        }
      }, delay);
      delay += 850;
    });

    setTimeout(() => {
      setIsPlayerTurn(true);
      setIsProcessing(false);
    }, delay + 200);
  };

  const handleCombatVictory = (mobsToReward?: Enemy[]) => {
    const finalMobs = mobsToReward || currentEnemies;
    let totalXp = 0;
    let totalGold = 0;

    finalMobs.forEach((e) => {
      const res = CombatEngine.handleCombatVictory(
        gameState.player,
        gameState.party,
        e,
        gameState.inventory
      );
      totalXp += res.xpGained;
      totalGold += res.goldGained;
    });

    showToast(
      language === 'th'
        ? `🏆 ชัยชนะของปาร์ตี้! พิชิตศัตรู (${finalMobs.length} ตัว) ได้รับ ${totalXp} XP และ ${totalGold} Gold!`
        : `🏆 Party Victory! Defeated ${finalMobs.length} foes, gained ${totalXp} XP and ${totalGold} Gold!`
    );

    setTimeout(() => {
      navigateToStoryNode(combatReturnNodeId);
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
    const bonus = replyType === 'supportive' ? 10 : replyType === 'curious' ? 6 : -5;
    setGameState(prev => {
      const updatedParty = prev.party.map(c => {
        if (c.id === companionId) {
          const nextRel = Math.max(-100, Math.min(100, c.relationship + bonus));
          return { ...c, relationship: nextRel };
        }
        return c;
      });
      return { ...prev, party: updatedParty };
    });
    showToast(
      language === 'th'
        ? 'ความผูกพันกับสหายร่วมรบเพิ่มขึ้น!'
        : 'Companion relationship deepened!'
    );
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
    const ok = SaveSystem.saveGame({ ...gameState, language });
    if (ok) {
      showToast(translations[language].savedAlert);
    }
  };

  const handleLoadGame = () => {
    const saved = SaveSystem.loadGame();
    if (saved) {
      setGameState(saved);
      if (saved.language) setLanguage(saved.language);
      setGameMode('story');
      showToast(translations[saved.language || language].loadedAlert);
    } else {
      showToast(translations[language].noSaveFound);
    }
  };

  const handleStartNewGame = (hero: PlayerStats) => {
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
      campConversationIndex: 0
    });
    setGameMode('story');
  };

  const handleResetGame = () => {
    SaveSystem.clearSave();
    setGameMode('title');
    setShowSettings(false);
  };

  const currentNode = STORY_GRAPH[gameState.currentNodeId] || STORY_GRAPH['village_hub'];
  const currentLocationName = language === 'th' ? currentNode.sceneNameTh : currentNode.sceneNameEn;

  return (
    <div className="relative min-h-screen w-full bg-[#070b14] text-slate-100 flex flex-col font-['Noto_Sans_Thai',sans-serif] overflow-x-hidden select-none">
      {/* Dynamic Background */}
      {gameMode !== 'title' && (
        <SceneBackground
          type={currentNode.background}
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
            locationName={currentLocationName}
          />

          <main className="flex-1 flex items-center justify-center p-2 sm:p-4">
            <StoryView
              currentNode={currentNode}
              gameState={gameState}
              language={language}
              onSelectChoice={handleSelectChoice}
              isProcessing={isProcessing}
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
            locationName={language === 'th' ? 'สมรภูมิการต่อสู้' : 'Battlefield'}
          />

          <main className="flex-1 flex items-center justify-center p-2 sm:p-4">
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
          onRestart={() => setGameMode('title')}
          hasSave={SaveSystem.hasSaveGame()}
        />
      )}

      {/* Interactive Manual D20 Roll Modal */}
      {activeRollRequest && (
        <DiceRollModal
          request={activeRollRequest}
          abilities={gameState.player.abilities}
          language={language}
          onRollComplete={handleDiceRollComplete}
        />
      )}

      {/* Party Modal */}
      {showParty && (
        <PartyModal
          player={gameState.player}
          party={gameState.party}
          language={language}
          onClose={() => setShowParty(false)}
          onUpdateFormation={handleUpdateFormation}
          onUpdateAIMode={handleUpdateAIMode}
          onDismissCompanion={handleDismissCompanion}
        />
      )}

      {/* Camp Modal */}
      {showCamp && (
        <CampModal
          player={gameState.player}
          party={gameState.party}
          language={language}
          onClose={() => setShowCamp(false)}
          onLongRest={handleLongRest}
          onCompanionChat={handleCompanionChat}
        />
      )}

      {/* World Map Modal */}
      {showMap && (
        <WorldMapModal
          unlockedLocations={gameState.unlockedLocations}
          reputation={gameState.reputation}
          guildRank={gameState.guildRank}
          language={language}
          onClose={() => setShowMap(false)}
          onTravelToRegion={(regionId) => {
            if (regionId === 'eldermoor') navigateToStoryNode('village_hub');
            else if (regionId === 'aetherwood') navigateToStoryNode('forest_entrance');
            else showToast(language === 'th' ? 'ดินแดนนี้จะเปิดให้สำรวจเต็มรูปแบบในบทถัดไป' : 'This region will unlock in the next chapter.');
          }}
        />
      )}

      {/* Secondary Feature Modals */}
      {showInventory && (
        <InventoryModal
          player={gameState.player}
          inventory={gameState.inventory}
          language={language}
          onClose={() => setShowInventory(false)}
          onUseItem={(itemId) => {
            CombatEngine.executeUseItem(gameState.player, itemId, gameState.inventory);
            setGameState(prev => ({ ...prev, player: { ...prev.player }, inventory: [...prev.inventory] }));
            showToast(language === 'th' ? 'ใช้ไอเทมเรียบร้อยแล้ว' : 'Item consumed.');
          }}
          onEquipItem={(item) => {
            setGameState(prev => {
              const p = { ...prev.player };
              if (item.type === 'weapon') p.equippedWeapon = item;
              if (item.type === 'armor') p.equippedArmor = item;
              if (item.type === 'accessory') p.equippedAccessory = item;
              return { ...prev, player: p };
            });
            showToast(language === 'th' ? `สวมใส่ ${item.nameFallbackTh}` : `Equipped ${item.nameFallbackEn}`);
          }}
          onUnequipItem={() => {}}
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
          language={language}
          onClose={() => setShowCharacter(false)}
        />
      )}

      {showSettings && (
        <SettingsModal
          language={language}
          onSetLanguage={setLanguage}
          onClose={() => setShowSettings(false)}
          onResetGame={handleResetGame}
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
          onPurchaseItem={handlePurchaseTavernItem}
          onRestParty={handleTavernRestParty}
          onBuyRound={handleTavernBuyRound}
        />
      )}
    </div>
  );
}
