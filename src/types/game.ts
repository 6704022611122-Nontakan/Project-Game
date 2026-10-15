/**
 * Chronicles of Aetheria - Core Game Type Definitions
 * Enhanced for Medieval Fantasy Party RPG, Codex, Elementals & Dynamic Storytelling
 */

export type Language = 'th' | 'en';

export type GameMode = 
  | 'title'
  | 'story'
  | 'stage'
  | 'village'
  | 'combat'
  | 'dice_roll'
  | 'game_over'
  | 'chapter_complete';

export type RaceId = 
  | 'human' 
  | 'elf' 
  | 'dwarf' 
  | 'halfling' 
  | 'orc' 
  | 'tiefling' 
  | 'dragonborn';

export type ExpandedClassId = 
  | 'fighter' 
  | 'wizard' 
  | 'rogue' 
  | 'ranger' 
  | 'cleric' 
  | 'paladin' 
  | 'barbarian' 
  | 'warlock' 
  | 'bard';

export type CharacterClassId = ExpandedClassId | 'warrior' | 'mage';

export type CombatRole = 'tank' | 'dps' | 'support' | 'healer' | 'control' | 'assassin';

export type BackgroundId = 
  | 'soldier' 
  | 'scholar' 
  | 'criminal' 
  | 'noble' 
  | 'outlander' 
  | 'acolyte' 
  | 'merchant' 
  | 'hunter'
  | 'farmer'
  | 'forest_guardian'
  | 'arcane_scholar'
  | 'ancient_noble'
  | 'clan_smith'
  | 'miner'
  | 'clan_warrior'
  | 'exile'
  | 'traveler'
  | 'scout'
  | 'warband'
  | 'mercenary'
  | 'outcast'
  | 'occult_scholar'
  | 'cult_escapee'
  | 'wanderer'
  | 'guardian'
  | 'draconic_scholar'
  | 'noble_bloodline';

export interface AbilityScores {
  str: number; // Strength
  dex: number; // Dexterity
  con: number; // Constitution
  int: number; // Intelligence
  wis: number; // Wisdom
  cha: number; // Charisma
}

export type FormationRow = 'front' | 'middle' | 'back';

export type AIMode = 'balanced' | 'aggressive' | 'defensive' | 'support';

export type ElementalType = 
  | 'fire' 
  | 'ice' 
  | 'lightning' 
  | 'holy' 
  | 'dark' 
  | 'poison' 
  | 'physical';

export type StatusEffectType = 
  | 'burning' 
  | 'poison' 
  | 'frozen' 
  | 'guard' 
  | 'blessed' 
  | 'cursed' 
  | 'downed' 
  | 'stunned'
  | 'bleeding'
  | 'slowed'
  | 'feared'
  | 'shocked'
  | 'corrosion'
  | 'well_fed'
  | 'inspired'
  | 'dragon_fury'
  | 'malnourished'
  | 'exhausted'
  | 'injury_sprained_ankle'
  | 'injury_deep_gash'
  | 'injury_concussion'
  | 'injury_fractured_arm';

export interface StatusEffect {
  id?: string;
  type: StatusEffectType;
  duration: number; // turns remaining
  power: number;
}

export interface EquipmentSlots {
  mainHand?: Item;
  offHand?: Item;
  head?: Item;
  chest?: Item;
  hands?: Item;
  legs?: Item;
  feet?: Item;
  accessory?: Item;
  ring1?: Item;
  ring2?: Item;
}

export interface PixelCharacterConfig {
  presetId: 'knight' | 'torchbearer' | 'ranger' | 'rogue' | 'witch' | 'wizard' | 'dwarf' | 'sage' | 'goblin';
  hairStyle: 'short' | 'ponytail' | 'wild' | 'beard_long' | 'beard_braided' | 'bald';
  hairColor: string;
  skinTone: string;
  headwear: 'none' | 'knight_helm' | 'mage_hat' | 'witch_hat' | 'ranger_hood' | 'crown';
  outfit: 'plate_armor' | 'tunic_green' | 'mage_robe' | 'leather_doublet' | 'barbarian_fur';
  heldItem: 'sword_shield' | 'torch' | 'bow' | 'dagger' | 'staff_aether' | 'battleaxe';
}

export interface CharacterBase {
  id: string;
  name: string;
  raceId: RaceId;
  classId: ExpandedClassId;
  backgroundId?: BackgroundId;
  level: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  atk: number;
  def: number;
  ac: number;
  xp: number;
  nextXp: number;
  abilities: AbilityScores;
  guarding: boolean;
  isDowned: boolean;
  statusEffects: StatusEffect[];
  equipment: EquipmentSlots;
  formation: FormationRow;
  portrait: string;
  pixelConfig?: PixelCharacterConfig;
  equippedWeapon?: Item;
  equippedArmor?: Item;
  equippedAccessory?: Item;
  combatRole?: CombatRole;
}

export interface PlayerStats extends CharacterBase {
  gold: number;
  skillPoints?: number;
  learnedSkillIds?: string[];
  skillRanks?: Record<string, number>;
  trainingCompleted?: string[];
  aetherResonance?: number;
  backgroundPassiveId?: string;
  uniqueKnowledge?: string[];
}

export type RelationshipStatus = 'hostile' | 'distrustful' | 'neutral' | 'friendly' | 'close' | 'loyal';

export type CompanionMemoryType =
  | 'helped_innocent'
  | 'theft'
  | 'spared_enemy'
  | 'killed_unnecessary'
  | 'helped_faction'
  | 'betrayed_faction'
  | 'saved_companion'
  | 'companion_downed'
  | 'boss_defeated'
  | 'quest_outcome'
  | 'camp_bonding'
  | 'disagreement'
  | 'signature_moment';

export type CompanionMood = 'content' | 'thoughtful' | 'inspired' | 'frustrated' | 'tense' | 'devoted';

export interface CompanionMemory {
  id: string;
  timestamp: number;
  type: CompanionMemoryType;
  titleEn: string;
  titleTh: string;
  descriptionEn: string;
  descriptionTh: string;
  approvalDelta: number;
  relatedLocationId?: string;
  relatedQuestId?: string;
  relatedFactionId?: string;
}

export interface Companion extends CharacterBase {
  age: number;
  personalityEn: string;
  personalityTh: string;
  likesEn: string;
  likesTh: string;
  dislikesEn: string;
  dislikesTh: string;
  fearEn: string;
  fearTh: string;
  goalEn: string;
  goalTh: string;
  secretEn: string;
  secretTh: string;
  relationship: number; // -100 to +100
  aiMode: AIMode;
  personalQuestId: string;
  isRecruited: boolean;
  waitingLocation?: string;
  dialogueHistory: string[];

  // Phase 5: Companion Intelligence & Party Life Core Identity
  corePersonalityEn?: string;
  corePersonalityTh?: string;
  motivationEn?: string;
  motivationTh?: string;
  signatureTraitEn?: string;
  signatureTraitTh?: string;
  narrativeRoleEn?: string;
  narrativeRoleTh?: string;
  joiningReasonEn?: string;
  joiningReasonTh?: string;
  coreRelationships?: Record<string, string>; // companionId -> relationship description
  memories?: CompanionMemory[];
  approvalRating?: number; // Cumulative approval tracking
  currentMood?: CompanionMood;
  signatureMomentsCompleted?: string[];
  rivalId?: string;
  synergyPartnerId?: string;
}

export type ItemRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic';

export type ItemType = 
  | 'weapon' 
  | 'armor' 
  | 'accessory' 
  | 'consumable' 
  | 'quest' 
  | 'shield' 
  | 'helmet' 
  | 'boots' 
  | 'ring';

export interface Item {
  id: string;
  nameKey: string;
  nameFallbackEn: string;
  nameFallbackTh: string;
  descriptionKey: string;
  descFallbackEn: string;
  descFallbackTh: string;
  loreEn?: string;
  loreTh?: string;
  type: ItemType;
  rarity: ItemRarity;
  icon: string;
  quantity?: number;
  atkBonus?: number;
  defBonus?: number;
  acBonus?: number;
  hpRestore?: number;
  mpRestore?: number;
  price: number;
  element?: ElementalType;
  curesStatus?: string;
  revivesDowned?: boolean;
  passiveDescEn?: string;
  passiveDescTh?: string;
}

export interface Skill {
  id: string;
  nameKey: string;
  nameFallbackEn: string;
  nameFallbackTh: string;
  descKey: string;
  descFallbackEn: string;
  descFallbackTh: string;
  mpCost: number;
  icon: string;
  targetType: 'single_enemy' | 'all_enemies' | 'self' | 'single_ally' | 'all_allies';
  baseDamageMultiplier?: number;
  healAmount?: number;
  element?: ElementalType;
  inflictsStatus?: StatusEffectType;
  statusDuration?: number;
  statusChance?: number;
  requiredLevel: number;
  classRequirement?: ExpandedClassId;
}

export interface SynergySkill {
  id: string;
  nameEn: string;
  nameTh: string;
  descEn: string;
  descTh: string;
  classesRequired: ExpandedClassId[];
  costMp: number;
  icon: string;
  power: number;
  type: 'damage' | 'heal' | 'buff';
}

export interface EnemyIntent {
  actionType: 'attack' | 'heavy_attack' | 'guard' | 'cast' | 'special' | 'reinforce' | 'flank';
  targetName?: string;
  telegraphEn: string;
  telegraphTh: string;
  icon: string;
  dangerLevel: 'normal' | 'high' | 'critical';
}

export interface Enemy {
  id: string;
  nameKey: string;
  nameEn: string;
  nameTh: string;
  descEn: string;
  descTh: string;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  ac: number;
  xp: number;
  gold: number;
  lootTable: { itemId: string; chance: number }[];
  icon: string;
  themeColor: string;
  behaviorType: 'wolf' | 'goblin' | 'knight' | 'boss' | 'cultist' | 'bandit' | 'slime' | 'archer' | 'troll' | 'harpy' | 'lich' | 'basilisk';
  weaknesses?: ElementalType[];
  resistances?: ElementalType[];
  immunities?: ElementalType[];
  isBoss?: boolean;
  bossPhase?: number;
  maxPhases?: number;
  guarding?: boolean;
  statusEffects: StatusEffect[];
  breakMeter?: number;
  maxBreak?: number;
  isBroken?: boolean;
  breakRecoveryTurns?: number;
  currentIntent?: EnemyIntent;
  combatRole?: CombatRole;
}

export interface DiceRollRequest {
  id: string;
  reasonEn: string;
  reasonTh: string;
  abilityKey: keyof AbilityScores;
  dc: number;
  advantage?: boolean;
  disadvantage?: boolean;
  environmentalModifierNoteEn?: string;
  environmentalModifierNoteTh?: string;
  racialTraitNoteEn?: string;
  racialTraitNoteTh?: string;
  lightingCondition?: 'bright' | 'dim' | 'darkness';
  onSuccessNodeId: string;
  onFailureNodeId: string;
  onStrongSuccessNodeId?: string;
  onExceptionalSuccessNodeId?: string;
  onCritSuccessNodeId?: string;
  onCritFailureNodeId?: string;
  requiredSkill?: string;
  companionBonusId?: string;
  callbackData?: Record<string, any>;
}

export type DegreeOfSuccess = 'critical_failure' | 'failure' | 'success' | 'strong_success' | 'exceptional_success' | 'critical_success';

export interface DiceRollResult {
  d20Roll: number;
  secondD20?: number;
  chosenRoll: number;
  abilityBonus: number;
  total: number;
  dc: number;
  success: boolean;
  isCritSuccess: boolean;
  isCritFailure: boolean;
  advantage: boolean;
  disadvantage: boolean;
  degreeOfSuccess?: DegreeOfSuccess;
}

export interface StoryChoice {
  id: string;
  textEn: string;
  textTh: string;
  type: 'narrative' | 'roll' | 'combat' | 'shop' | 'quest' | 'companion_recruit' | 'camp' | 'companion_swap' | 'tavern_menu' | 'potion_shop' | 'skill_trainer' | 'skill_tree' | 'equipment_shop' | 'world_map' | 'stage';
  nextNodeId?: string;
  stageId?: string;
  rollRequest?: DiceRollRequest;
  combatEnemyId?: string;
  combatEnemyIds?: string[];
  companionRecruitId?: string;
  requiredCondition?: (state: GameSaveData) => boolean;
  hideIfConsumed?: boolean;
  once?: boolean;
  isOneTime?: boolean;
  tag?: string;
  relationshipEffects?: { companionId: string; change: number; textEn?: string; textTh?: string }[];
  reputationEffects?: { factionId: string; change: number }[];
}

export type SceneBackgroundType = 
  | 'ruins_rain'
  | 'eldermoor_village'
  | 'tavern_warm'
  | 'elder_hall'
  | 'forest_mist'
  | 'crystal_grove'
  | 'ancient_altar'
  | 'boss_arena'
  | 'night_dungeon'
  | 'camp_night';

export interface StoryNode {
  id: string;
  act: number;
  chapter: number;
  sceneNameEn: string;
  sceneNameTh: string;
  speakerEn?: string;
  speakerTh?: string;
  speakerPortrait?: string;
  narrationEn: string;
  narrationTh: string;
  background: SceneBackgroundType;
  weather?: 'rain' | 'mist' | 'clear' | 'aether_sparks' | 'darkness';
  bgmMood: 'peaceful' | 'mystery' | 'tension' | 'combat' | 'boss' | 'victory';
  choices: StoryChoice[];
  onEnter?: (state: GameSaveData) => Partial<GameSaveData>;
  isChapterEnd?: boolean;
}

export * from './worldState';

export type QuestStatus = 'not_started' | 'active' | 'completed' | 'failed';

export interface QuestApproach {
  id: string;
  nameEn: string;
  nameTh: string;
  tag?: string; // e.g. '[Wizard Arcane]', '[Rogue Smuggle]', '[Cleric Purify]', '[Fighter Vanguard]', '[Syndicate Favor]'
  descriptionEn: string;
  descriptionTh: string;
  requiredClass?: ExpandedClassId;
  requiredFaction?: { factionId: string; minRep: number };
  failForwardCostEn?: string;
  failForwardCostTh?: string;
}

export interface QuestStage {
  stageNumber: number;
  titleEn: string;
  titleTh: string;
  descriptionEn: string;
  descriptionTh: string;
  approaches?: QuestApproach[];
  chosenApproachId?: string;
  isCompleted: boolean;
}

export interface Quest {
  id: string;
  titleEn: string;
  titleTh: string;
  descEn: string;
  descTh: string;
  status: QuestStatus;
  objectivesEn: string[];
  objectivesTh: string[];
  completedObjectives: number[];
  rewardXp: number;
  rewardGold: number;
  rewardItemId?: string;
  isMainQuest: boolean;
  isCompanionQuest?: boolean;
  companionId?: string;
  currentStage?: number;
  maxStages?: number;
  stages?: QuestStage[];
  chosenBranch?: string;
  outcome?: 'triumph' | 'partial_success' | 'compromised' | 'failed';
  consequenceEn?: string;
  consequenceTh?: string;
  factionAlignments?: { factionId: string; change: number }[];
}

export interface CombatLogEntry {
  id: string;
  textEn: string;
  textTh: string;
  type: 'info' | 'player' | 'companion' | 'enemy' | 'crit' | 'damage' | 'heal' | 'status' | 'dice' | 'synergy';
  timestamp: number;
}

export type GuildRank = 'novice' | 'bronze' | 'silver' | 'gold' | 'platinum' | 'mythic';

export interface CodexEntry {
  id: string;
  category: 'characters' | 'enemies' | 'locations' | 'factions' | 'lore' | 'items';
  titleEn: string;
  titleTh: string;
  subtitleEn?: string;
  subtitleTh?: string;
  descEn: string;
  descTh: string;
  icon: string;
  unlocked: boolean;
}

export interface GameSaveData {
  version: number;
  timestamp: number;
  language: Language;
  player: PlayerStats;
  party: Companion[]; // Active party (up to 4 companions + Player = 5 total)
  waitingCompanions: Companion[]; // Companions waiting at the watchtower/inn
  inventory: Item[];
  quests: Record<string, Quest>;
  currentNodeId: string;
  visitedNodes: string[];
  consumedChoiceIds: string[];
  storyFlags: Record<string, boolean | number | string>;
  reputation: Record<string, number>;
  guildRank: GuildRank;
  unlockedLocations: string[];
  unlockedCodexIds: string[];
  campConversationIndex: number;
  campaignSeed?: number;
  recentDynamicEventIds?: string[];
  worldTimeOfDay?: 'morning' | 'afternoon' | 'evening' | 'night';
  aetherResonance?: number;
  worldState?: import('./worldState').WorldState;
  activeStageId?: string;
  gameMode?: 'story' | 'stage' | 'combat';
  coopCooldowns?: Record<string, number>;
  combatState?: {
    enemy: Enemy;
    isPlayerTurn: boolean;
    turnCount: number;
    log: CombatLogEntry[];
    returnNodeId: string;
    coopCooldowns?: Record<string, number>;
  };
}
