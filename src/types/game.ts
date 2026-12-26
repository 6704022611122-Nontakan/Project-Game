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
  | 'chapter_complete'
  | 'epilogue';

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

/** What the hero has told the whole party to do in this battle. */
export type TeamOrder = 'free' | 'focus' | 'protect' | 'allout' | 'save';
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
  | 'marked'
  | 'well_fed'
  | 'inspired'
  | 'dragon_fury'
  | 'malnourished'
  | 'exhausted'
  | 'injury_sprained_ankle'
  | 'injury_deep_gash'
  | 'injury_concussion'
  | 'injury_fractured_arm';

/** A bonus from gear, a passive skill, a folk, a background… Read by engine/powers.ts. */
export interface Power {
  maxHp?: number; maxMp?: number; ac?: number;
  hit?: number; damage?: number;
  /** Widens the critical range: 1 means 19-20. */
  crit?: number;
  /** Percent of weapon damage returned as HP. */
  lifesteal?: number;
  regen?: number; mpRegen?: number; thorns?: number;
  skillPct?: number; weaponPct?: number; healPct?: number; bossPct?: number;
  mpSave?: number; initiative?: number; saves?: number;
  /** Extra percent damage to enemies below a third of their HP. */
  execute?: number;
  breaker?: number; goldPct?: number; xpPct?: number; guard?: number;
  /** Flat damage taken off every hit. */
  toughness?: number;
  checks?: Partial<AbilityScores>;
  burst?: { element: ElementalType; die: number }[];
  inflict?: { type: StatusEffectType; chance: number; turns: number }[];
  /** Every few hits the weapon lets something go. */
  charge?: { every: number; dice: number; die: number; element: ElementalType; all?: boolean; heal?: number; guard?: number; inflict?: StatusEffectType; nameEn: string; nameTh: string };
  /** Conditions that never stick. */
  resist?: StatusEffectType[];
  lastStand?: boolean; firstStrike?: boolean; lucky?: boolean; secondWind?: boolean; darkvision?: boolean; steady?: boolean;
}

export interface Boon { id: string; nameEn: string; nameTh: string; icon: string; untilDay: number; power: Power }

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
  /** Marks of the character's folk. */
  feature?: 'elf' | 'horns' | 'tusks' | 'scales';
  /** Softer face in portraits. */
  soft?: boolean;
  eyes?: string;
  /** Colour of the clothes, when it is not the usual one. */
  dye?: string;
  /** What is worn right now, so it shows. Filled in by art/dress.ts, never saved. */
  weaponId?: string; shieldId?: string; armorId?: string; helmetId?: string;
  bootsId?: string; charmId?: string; ringIds?: string[]; weaponGlow?: string; weaponPlus?: number;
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
  specialisationId?: string;
  temperId?: string;
  /** Ids of data/companyPowers.ts TRAITS. */
  traits?: string[];
  boons?: Boon[];
  /** What engine/powers.ts last wrote onto the sheet. */
  appliedPower?: { maxHp: number; maxMp: number; ac: number };
  /** Used up for this battle. */
  spent?: { lastStand?: boolean; firstStrike?: boolean; charge?: number };
  /** D&D death saves while at 0 HP. */
  deathSaves?: { successes: number; failures: number };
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
  /** Their own weapon has been handed over (see data/heirlooms.ts). */
  armed?: boolean;
  /** 0-4, see data/companyPowers.ts. */
  bond?: number;
  talkDay?: number;
  giftDay?: number;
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
  | 'ring'
  | 'material';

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
  power?: Power;
  /** Needs both hands: no shield. */
  twoHanded?: boolean;
  /** Thrown or read in battle instead of drunk. */
  battleUse?: { target: 'enemy' | 'enemies' | 'party'; dice: number; element?: ElementalType; inflicts?: StatusEffectType; turns?: number; guard?: number; heal?: number };
  /** Which gear set it belongs to, and whose personal weapon it is. */
  setId?: string; ownerId?: string;
  /** +1 to +5 from the blacksmith. */
  forgeLevel?: number;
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
  /** Percent of the damage that comes back as HP. */
  drain?: number;
  /** Extra percent damage while the target suffers one of these. */
  comboOn?: { status: StatusEffectType[]; pct: number };
  /** Extra percent damage below a third HP. */
  finisher?: number;
  /** Party support: clears bad conditions, inspires (damage), restores MP. */
  cleanse?: boolean;
  inspire?: number;
  /** Everyone goes on guard, on top of the other effects. */
  shield?: boolean;
  restoreMp?: number;
  /** Counts how many times it strikes. */
  hits?: number;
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
  /** Id in data/monsterMoves.ts. */
  moveId?: string;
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
  /** Habits from MONSTER_TRAITS, and the elite kind if it is one. */
  traits?: string[]; elite?: string; isMinion?: boolean;
  /** Damage soaked before HP. */
  barrier?: number;
  /** A big move being wound up, and the HP it started at. */
  charging?: { hp: number };
  stance?: 'counter' | 'vanish';
  /** Turns until each move is ready, and turns taken so far. */
  cool?: Record<string, number>; turnsTaken?: number;
  lastHit?: ElementalType; stolen?: number; escaped?: boolean; risen?: boolean; hasSplit?: boolean; settled?: boolean;
  /** HP multiplier of the encounter, so whatever it calls in is as strong. */
  scale?: number;
  /** How well the party knows this kind (0-3), from the bestiary. */
  known?: number;
}

export type CombatOpening = 'normal' | 'advantage' | 'ambushed';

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

/** Everything a story decision can change at once. */
export interface Consequence {
  gold?: number;
  xp?: number;
  /** Applied to the hero and every companion; never kills. */
  hp?: number;
  mp?: number;
  fullRest?: boolean;
  skillPoints?: number;
  items?: Record<string, number>;
  removeItems?: string[];
  rep?: Record<string, number>;
  corruption?: number;
  /** Companion id, or "all" for everyone in the party. */
  relation?: Record<string, number>;
  flags?: Record<string, boolean | number | string>;
  /** Closes a world event (data/worldEvents.ts). */
  settle?: { event: string; result: 'won' | 'mixed' | 'lost' };
  /** A blessing that lasts some days. */
  boon?: { id: string; name: [en: string, th: string]; icon: string; days: number; power: Power };
  /** Shop prices change by this percent for some days. */
  price?: { id: string; pct: number; days: number };
  /** Quarters of a day this takes. */
  time?: number;
  /** Someone joins the company, or comes back to it; the number is how much they like that. */
  recruit?: { id: string; relation: number };
  /** Someone walks away: from the company, or from the hero before ever joining. */
  leaves?: string;
  /** A companion's own story ends this way (traits pq_<who>_<ending>). */
  personalQuest?: { who: string; ending: string };
  /** Two companions make peace (data/companyPowers.ts PAIRS). */
  pact?: string;
}

/** A group sent out from the inn. */
export interface CompanyMission { kind: 'event' | 'job'; ref: string; who: string[]; until: number }

/** The hero's company as a whole, beyond the four who are walking along right now. */
export interface CompanyState {
  name: string;
  crest: string;
  perks: string[];
  pacts: string[];
  /** People heard of but not travelling with the hero: where things stand, and since which day. */
  people: Record<string, { status: 'lead' | 'missed'; day: number }>;
  missions: CompanyMission[];
  /** Jobs and errands the reserve has finished. */
  deeds: number;
  /** Those who left, exactly as they were. */
  away: Companion[];
}

export type Weather = 'clear' | 'rain' | 'mist' | 'aether_sparks' | 'darkness';

export interface RealmNews { key: string; day: number; icon: string; en: string; th: string; tone: 'good' | 'bad' | 'plain'; region?: string }

/** The world's own calendar: it moves whether or not the hero does. */
export interface RealmState {
  day: number;
  /** 0 morning, 1 noon, 2 evening, 3 night. */
  part: number;
  weather: Weather;
  active: { id: string; step: number; since: number; due: number }[];
  /** Last day each event ended. */
  ended: Record<string, number>;
  outcomes: Record<string, 'won' | 'mixed' | 'lost' | 'rivals' | 'ignored'>;
  news: RealmNews[];
  rivals: { fame: number };
  prices: { id: string; pct: number; untilDay: number }[];
}

/** What the player is told happened, and what it changed. */
export interface StoryBeat {
  outcomeEn?: string;
  outcomeTh?: string;
  effects?: Consequence;
}

export interface StoryChoice extends StoryBeat {
  id: string;
  textEn: string;
  textTh: string;
  type: 'narrative' | 'roll' | 'combat' | 'shop' | 'quest' | 'companion_recruit' | 'camp' | 'companion_swap' | 'tavern_menu' | 'potion_shop' | 'skill_trainer' | 'skill_tree' | 'equipment_shop' | 'lodge' | 'peddler' | 'world_map' | 'stage' | 'epilogue';
  nextNodeId?: string;
  stageId?: string;
  rollRequest?: DiceRollRequest;
  combatEnemyId?: string;
  combatEnemyIds?: string[];
  companionRecruitId?: string;
  requiredCondition?: (state: GameSaveData) => boolean;
  /** Shows the choice greyed out with this reason until it returns null. */
  lockedReason?: (state: GameSaveData) => { en: string; th: string } | null;
  /** Who has the drop on whom when this choice starts a fight. */
  opening?: CombatOpening;
  /** Result shown after the dice, before the next scene. */
  after?: { success?: StoryBeat; failure?: StoryBeat };
  /** Starting enemy HP as a fraction of normal, when earlier decisions weakened or fed them. */
  enemyHpPct?: number | ((state: GameSaveData) => number);
  /** Extra enemies for bands of 4 (one) and 5 (two). */
  escort?: string;
  /** Shows the chapter summary instead of a next scene. */
  endsChapter?: boolean;
  hideIfConsumed?: boolean;
  once?: boolean;
  isOneTime?: boolean;
  tag?: string;
  /** Heading this choice is listed under in the village square. */
  group?: 'story' | 'side' | 'people' | 'places' | 'self';
  relationshipEffects?: { companionId: string; change: number; textEn?: string; textTh?: string }[];
  reputationEffects?: { factionId: string; change: number }[];
}

export type SceneBackgroundType = 
  | 'ruins_rain'
  | 'eldermoor_village'
  | 'tavern_warm'
  | 'elder_hall'
  | 'cottage'
  | 'toll_bridge'
  | 'bean_field'
  | 'mine_tunnel'
  | 'back_alley'
  | 'candle_house'
  | 'egg_hall'
  | 'burned_road'
  | 'hidden_study'
  | 'winch_hall'
  | 'forest_mist'
  | 'crystal_grove'
  | 'ancient_altar'
  | 'boss_arena'
  | 'night_dungeon'
  | 'camp_night'
  | 'snow_pass'
  | 'citadel'
  | 'citadel_hall'
  | 'toxic_cavern'
  | 'lich_crypt'
  | 'merchant_stall'
  | 'guild_hall'
  | 'village_star'
  | 'starwell'
  | 'void_throne'
  | 'dawn_valley';

export interface StoryNode {
  id: string;
  act: number;
  chapter: number;
  sceneNameEn: string;
  sceneNameTh: string;
  speakerEn?: string;
  speakerTh?: string;
  speakerPortrait?: string;
  /** Somebody else standing there who is not doing the talking. */
  guest?: string;
  narrationEn: string;
  narrationTh: string;
  background: SceneBackgroundType;
  weather?: Weather;
  bgmMood: 'peaceful' | 'mystery' | 'tension' | 'combat' | 'boss' | 'victory';
  choices: StoryChoice[];
  /** What the scene says instead when it is visited again under other circumstances; the first match wins. */
  retold?: { when: (state: GameSaveData) => boolean; en: string; th: string }[];
  /** Extra paragraphs shown when an earlier decision caught up with the player. */
  echoes?: { when: (state: GameSaveData) => boolean; en: string; th: string }[];
  onEnter?: (state: GameSaveData) => Partial<GameSaveData>;
  /** The scene as it looks once the story has moved on. */
  later?: { when: (state: GameSaveData) => boolean; background: SceneBackgroundType; weather?: StoryNode['weather'] };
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

/** Today's shelves, what has been bought off them, and what you sold back. */
export interface MarketState { day: number; sold: Record<string, string[]>; haggle: Record<string, number>; buyback: Item[] }
/** A posted hunt: beat this many of one kind. */
export interface HuntContract { id: string; kind: string; need: number; got: number; gold: number; item?: string }

export interface GameSaveData {
  market?: MarketState;
  hunts?: { day: number; list: HuntContract[]; done: number };
  /** How many of each creature the party has beaten. */
  bestiary?: Record<string, number>;
  company?: CompanyState;
  realm?: RealmState;
  difficulty?: 'story' | 'normal' | 'hard';
  version: number;
  rulesVersion?: number;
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
