/**
 * Chronicles of Aetheria - Racial Ability & Environmental Engine
 * Connects Playable Races, Darkvision, Environmental Lighting, Light Sources,
 * and D20 checks into authentic tabletop gameplay.
 */

import { GameSaveData, PlayerStats, Companion, Item, RaceId } from '../types/game';
import { StageDefinition, StageDiceCheck } from '../types/stage';

export interface EnvironmentalCheckEvaluation {
  advantage: boolean;
  disadvantage: boolean;
  lightingCondition: 'bright' | 'dim' | 'darkness';
  hasDarkvision: boolean;
  hasLightSource: boolean;
  environmentalNoteEn?: string;
  environmentalNoteTh?: string;
  racialTraitNoteEn?: string;
  racialTraitNoteTh?: string;
}

export class RacialAbilityEngine {
  /**
   * Evaluates if the player or an active companion possesses Darkvision.
   * Standard D&D 5e: Elf, Dwarf, and Tiefling have native Darkvision.
   */
  public static hasDarkvision(player: PlayerStats, party: Companion[] = []): boolean {
    const darkvisionRaces: RaceId[] = ['elf', 'dwarf', 'tiefling'];
    if (darkvisionRaces.includes(player.raceId as RaceId)) {
      return true;
    }

    // Check companions in active party who can provide scouts/vision (e.g. Lyra the Elf)
    const hasElfOrDwarfCompanion = party.some(
      c => c.id === 'lyra' || c.id === 'kael' // Lyra is an Elf Scout
    );
    return hasElfOrDwarfCompanion;
  }

  /**
   * Checks if the party carries an active light source (Torch, Lantern, Everburning Crystal).
   */
  public static hasLightSource(inventory: Item[]): boolean {
    const lightSourceIds = ['torch', 'adventurers_lantern', 'everburning_crystal'];
    return inventory.some(item => lightSourceIds.includes(item.id) && (item.quantity ?? 1) > 0);
  }

  /**
   * Determines if the current stage or location takes place in subterranean darkness.
   */
  public static isDarkEnvironment(stage: StageDefinition): boolean {
    // 1. Regions naturally engulfed in darkness
    if (stage.regionId === 'sunken_dungeon' || stage.regionId === 'corrupted_scar') {
      return true;
    }

    // 2. Dungeon stage type
    if (stage.stageType === 'dungeon') {
      return true;
    }

    // 3. Keywords in stage description or title indicative of pitch-black environments
    const text = `${stage.titleEn} ${stage.descriptionEn} ${stage.titleTh} ${stage.descriptionTh}`.toLowerCase();
    const darkKeywords = ['cave', 'cavern', 'crypt', 'catacomb', 'dungeon', 'tunnel', 'pitch-black', 'darkness', 'subterranean', 'ความมืด', 'ถ้ำ', 'สุสานใต้ดิน'];
    return darkKeywords.some(kw => text.includes(kw));
  }

  /**
   * Fully evaluates how the player's race, party composition, equipped light sources,
   * and environmental conditions alter the D20 dice roll.
   */
  public static evaluateCheckModifiers(
    stage: StageDefinition,
    check: StageDiceCheck,
    gameState: GameSaveData
  ): EnvironmentalCheckEvaluation {
    const player = gameState.player;
    const party = gameState.party || [];
    const inventory = gameState.inventory || [];

    const darkvision = this.hasDarkvision(player, party);
    const lightSource = this.hasLightSource(inventory);
    const isDark = this.isDarkEnvironment(stage);

    let advantage = false;
    let disadvantage = false;
    let environmentalNoteEn: string | undefined;
    let environmentalNoteTh: string | undefined;
    let racialTraitNoteEn: string | undefined;
    let racialTraitNoteTh: string | undefined;

    // 1. LIGHTING & DARKNESS RULES
    let lightingCondition: 'bright' | 'dim' | 'darkness' = 'bright';

    if (isDark) {
      lightingCondition = 'darkness';

      if (darkvision) {
        // Darkvision negates darkness penalties
        if (player.raceId === 'tiefling') {
          racialTraitNoteEn = 'Tiefling Darkvision: Crimson gaze pierces the impenetrable darkness.';
          racialTraitNoteTh = 'สายตาแห่งทีฟลิง (Darkvision): นัยน์ตาสีชาดมองทะลุความมืดมิดใต้พิภพอย่างชัดเจน';
        } else if (player.raceId === 'elf') {
          racialTraitNoteEn = 'Elven Darkvision: Fey heritage grants pristine night vision in the deep gloom.';
          racialTraitNoteTh = 'สายตาแห่งเอลฟ์ (Darkvision): สัญชาตญาณพรายช่วยให้มองเห็นในเงามืดได้อย่างแม่นยำ';
        } else if (player.raceId === 'dwarf') {
          racialTraitNoteEn = 'Dwarven Darkvision: Innate subterranean perception navigates the black stone chambers.';
          racialTraitNoteTh = 'สายตาแห่งคนแคระ (Darkvision): ประสาทสัมผัสชาวเหมืองนำทางผ่านอุโมงค์หินทมิฬ';
        } else {
          racialTraitNoteEn = "Companion Scout: Lyra's keen elven eyes illuminate the path ahead.";
          racialTraitNoteTh = 'สหายร่วมรบ: ไลราอาศัยสายตาเอลฟ์ช่วยชี้แนะทิศทางในความมืด';
        }
      } else if (lightSource) {
        // Light source dispels the darkness
        environmentalNoteEn = 'Exploration Gear [Torch/Lantern]: Steady flame banishes the gloom and reveals your surroundings.';
        environmentalNoteTh = 'อุปกรณ์สำรวจ [คบเพลิง/โคมไฟ]: เปลวไฟสว่างไสวขับไล่ความมืด ช่วยให้มองเห็นสภาพแวดล้อมชัดเจน';
      } else {
        // Pitch darkness without Darkvision or Light Source -> DISADVANTAGE on visual/physical/perception checks
        if (['wis', 'dex', 'int'].includes(check.abilityKey)) {
          disadvantage = true;
          environmentalNoteEn = 'Pitch Darkness: Blinding shadows grant Disadvantage! (Requires Darkvision or Torch)';
          environmentalNoteTh = 'ความมืดมิดสนิท: ทัศนวิสัยมืดบอดทำให้เสียเปรียบ (Disadvantage! ต้องการ Darkvision หรือคบเพลิง)';
        }
      }
    }

    // 2. RACIAL TRAIT SPECIALIZATIONS & ADVANTAGE
    // Dwarf: Stonecunning (Advantage on INT/WIS checks in ruins/dungeons)
    if (player.raceId === 'dwarf') {
      if ((stage.regionId === 'ancient_ruins' || stage.regionId === 'sunken_dungeon') && (check.abilityKey === 'int' || check.abilityKey === 'wis')) {
        advantage = true;
        racialTraitNoteEn = 'Dwarven Stonecunning: Inherent knowledge of ancient stonework and dwarven masonry.';
        racialTraitNoteTh = 'ความเชี่ยวชาญคนแคระ (Stonecunning): รอบรู้โครงสร้างศิลาโบราณและกลไกหินใต้ดิน';
      }
    }

    // Elf: Keen Senses (Advantage on Perception / WIS checks)
    if (player.raceId === 'elf' && check.abilityKey === 'wis') {
      advantage = true;
      racialTraitNoteEn = 'Elven Keen Senses: Heightened perception detects subtle tremors and hidden cues.';
      racialTraitNoteTh = 'ประสาทสัมผัสเอลฟ์ (Keen Senses): รับรู้แรงสั่นสะเทือนแผ่วเบาและร่องรอยที่ซ่อนอยู่';
    }

    // Halfling: Naturally Stealthy & Nimble (Advantage on DEX checks)
    if (player.raceId === 'halfling' && check.abilityKey === 'dex') {
      advantage = true;
      racialTraitNoteEn = 'Halfling Nimbleness: Inconspicuous frame slips effortlessly past obstacles.';
      racialTraitNoteTh = 'ความคล่องแคล่วฮาล์ฟลิง: ร่างกายที่ว่องไวและปราดเปรียวช่วยให้ผ่านอุปสรรคได้อย่างแนบเนียน';
    }

    // Dragonborn: Draconic Ferocity (Advantage on STR or Intimidation CHA checks)
    if (player.raceId === 'dragonborn' && (check.abilityKey === 'str' || check.abilityKey === 'cha')) {
      advantage = true;
      racialTraitNoteEn = 'Draconic Presence: Imposing draconic aura commands deference and bends wills.';
      racialTraitNoteTh = 'อำนาจมังกร (Draconic Presence): รัศมีแห่งมังกรโบราณสะกดข่มขวัญศัตรูและคู่สนทนา';
    }

    // Tiefling: Hellfire & Thaumaturgy (Advantage on CHA checks or arcane checks)
    if (player.raceId === 'tiefling' && (check.abilityKey === 'cha' || check.abilityKey === 'int')) {
      if (stage.regionId === 'corrupted_scar' || stage.stageType === 'investigation') {
        advantage = true;
        racialTraitNoteEn = 'Hellfire Thaumaturgy: Eldritch resonance unlocks secret infernal truths.';
        racialTraitNoteTh = 'มนตราเพลิงนรก (Thaumaturgy): สัมผัสถึงไออำนาจมืดและกลิ่นอายเวทมนตร์โบราณ';
      }
    }

    // Custom conditions defined on the check itself
    if (check.advantageCondition && check.advantageCondition(gameState)) {
      advantage = true;
    }
    if (check.disadvantageCondition && check.disadvantageCondition(gameState)) {
      disadvantage = true;
    }

    return {
      advantage,
      disadvantage,
      lightingCondition,
      hasDarkvision: darkvision,
      hasLightSource: lightSource,
      environmentalNoteEn,
      environmentalNoteTh,
      racialTraitNoteEn,
      racialTraitNoteTh
    };
  }
}
