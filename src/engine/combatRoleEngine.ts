/**
 * Chronicles of Aetheria - Combat Role Engine
 * Authoritative system for character & enemy combat roles,
 * tactical behavioral priorities, role synergies, and composition analysis.
 * Fully deterministic, inspectable, and non-tampering.
 */

import {
  CombatRole,
  CombatRoleDefinition,
  RoleSynergyBonus,
  PartyRoleComposition,
  EnemyRoleComposition
} from '../types/combatRole';
import {
  PlayerStats,
  Companion,
  Enemy,
  CharacterBase,
  ExpandedClassId
} from '../types/game';

export class CombatRoleEngine {
  /**
   * Explicit definitions for all 6 core combat roles.
   */
  public static readonly ROLE_DEFINITIONS: Record<CombatRole, CombatRoleDefinition> = {
    tank: {
      role: 'tank',
      nameEn: 'Tank (Bulwark)',
      nameTh: 'ผู้พิทักษ์ (Tank)',
      descriptionEn: 'Stalwart frontline defender who shields allies, draws enemy attention, and weathers focused assaults.',
      descriptionTh: 'แนวหน้าผู้ถือโล่คอยรับการโจมตี ปกป้องเพื่อนร่วมทีม และตรึงศัตรู',
      icon: '🛡️',
      themeColor: '#3b82f6',
      preferredFormation: 'front',
      tacticalPriorityEn: 'Defend allies, draw enemy aggro, survive burst attacks',
      tacticalPriorityTh: 'ปกป้องเพื่อนร่วมทีม, ตรึงความสนใจศัตรู, ตั้งรับการโจมตีรุนแรง'
    },
    dps: {
      role: 'dps',
      nameEn: 'DPS (Striker)',
      nameTh: 'หน่วยจู่โจม (DPS)',
      descriptionEn: 'Primary offensive force who optimizes damage output, exploits openings, and eliminates high-threat targets.',
      descriptionTh: 'กำลังรบหลักที่สร้างความเสียหายต่อเนื่องและสังหารเป้าหมายที่เป็นอันตราย',
      icon: '⚔️',
      themeColor: '#ef4444',
      preferredFormation: 'middle',
      tacticalPriorityEn: 'High damage efficiency, focus down key targets',
      tacticalPriorityTh: 'สร้างความเสียหายอย่างมีประสิทธิภาพ, โฟกัสเป้าหมายสำคัญ'
    },
    support: {
      role: 'support',
      nameEn: 'Support (Catalyst)',
      nameTh: 'ผู้สนับสนุน (Support)',
      descriptionEn: 'Tactical coordinator who empowers companions with buffs, removes debilitating afflictions, and controls tempo.',
      descriptionTh: 'ผู้สนับสนุนที่มอบบัฟเสริมพลังเพื่อนร่วมทีม ลบล้างสถานะผิดปกติ และคุมจังหวะการต่อสู้',
      icon: '✨',
      themeColor: '#eab308',
      preferredFormation: 'back',
      tacticalPriorityEn: 'Empower allies with buffs, assist party damage dealers',
      tacticalPriorityTh: 'เสริมพลังเพื่อนร่วมทีม, สนับสนุนผู้สร้างความเสียหาย'
    },
    healer: {
      role: 'healer',
      nameEn: 'Healer (Mender)',
      nameTh: 'ผู้เยียวยา (Healer)',
      descriptionEn: 'Life-saving guardian who restores injured comrades, provides emergency triage, and revives downed allies.',
      descriptionTh: 'ผู้เยียวยาชีวิตที่ฟื้นฟูพลังเพื่อนร่วมทีม ชุบชีวิตผู้หมดสติ และรักษาฉุกเฉิน',
      icon: '💚',
      themeColor: '#10b981',
      preferredFormation: 'back',
      tacticalPriorityEn: 'Emergency triage, revive downed allies, sustain party HP',
      tacticalPriorityTh: 'รักษาฉุกเฉิน, ชุบชีวิตเพื่อนร่วมทีม, รักษา HP ปาร์ตี้'
    },
    control: {
      role: 'control',
      nameEn: 'Control (Disruptor)',
      nameTh: 'ผู้ควบคุมสนามรบ (Control)',
      descriptionEn: 'Battlefield manipulator who neutralizes deadly threats with status afflictions, stuns, and crowd control.',
      descriptionTh: 'ผู้ควบคุมสนามรบที่ปิดกั้นการกระทำของศัตรูด้วยสถานะผิดปกติและการขัดจังหวะ',
      icon: '🌀',
      themeColor: '#8b5cf6',
      preferredFormation: 'middle',
      tacticalPriorityEn: 'Disable dangerous enemies, inflict stuns/freezes, neutralize threats',
      tacticalPriorityTh: 'ขัดขวางศัตรูตัวอันตราย, สร้างสถานะมึนงง/แช่แข็ง, ลบล้างภัยคุกคาม'
    },
    assassin: {
      role: 'assassin',
      nameEn: 'Assassin (Infiltrator)',
      nameTh: 'นักลอบสังหาร (Assassin)',
      descriptionEn: 'Lethal executioner who exploits vulnerabilities, strikes isolated targets, and finishes wounded foes with burst damage.',
      descriptionTh: 'นักสังหารผู้หาจุดอ่อน โจมตีเป้าหมายที่โดดเดี่ยว และปลิดชีพศัตรูบาดเจ็บด้วยดาเมจฉับพลัน',
      icon: '🗡️',
      themeColor: '#ec4899',
      preferredFormation: 'middle',
      tacticalPriorityEn: 'Eliminate weakened foes, target backline mages/healers, burst criticals',
      tacticalPriorityTh: 'ปลิดชีพศัตรูพลังชีวิตต่ำ, ลอบสังหารแนวหลัง, สร้างคริติคอลฉับพลัน'
    }
  };

  /**
   * Default class mapping to Combat Roles.
   */
  public static readonly CLASS_ROLE_MAPPING: Record<ExpandedClassId, CombatRole> = {
    fighter: 'tank',
    paladin: 'tank',
    barbarian: 'dps',
    ranger: 'dps',
    wizard: 'control',
    warlock: 'control',
    cleric: 'healer',
    bard: 'support',
    rogue: 'assassin'
  };

  /**
   * Known Companion ID default roles.
   */
  public static readonly COMPANION_ROLE_MAPPING: Record<string, CombatRole> = {
    aria: 'tank',
    boran: 'dps',
    tomas: 'healer',
    kael: 'control',
    selene: 'control',
    mira: 'assassin',
    lyra: 'dps',
    orion: 'support'
  };

  /**
   * Known Enemy Template default roles.
   */
  public static readonly ENEMY_ROLE_MAPPING: Record<string, CombatRole> = {
    faceless_knight: 'tank',
    citadel_centurion: 'tank',
    iron_golem: 'tank',
    crystal_golem: 'tank',
    skeleton_warrior: 'tank',
    malakor_boss: 'tank',
    aether_behemoth: 'tank',
    dark_shaman: 'healer',
    dark_cultist: 'control',
    aether_cultist: 'control',
    aether_wraith: 'control',
    necromancer: 'control',
    lich: 'control',
    basilisk: 'control',
    shadow_wolf: 'assassin',
    corrupted_hound: 'assassin',
    bloodfang_werewolf: 'assassin',
    bloodfang_alpha: 'assassin',
    bounty_bloodfang: 'assassin',
    dungeon_mimic: 'assassin',
    hollow_warden: 'tank',
    stone_golem: 'tank',
    cultist_infiltrator: 'control',
    malakor_void_seeker: 'control',
    frost_drake: 'dps',
    goblin_hunter: 'dps',
    bone_archer: 'dps',
    slime: 'dps',
    archer: 'dps',
    troll: 'dps',
    harpy: 'dps'
  };

  /**
   * Defined Tactical Role Synergies between character roles.
   */
  public static readonly ROLE_SYNERGIES: RoleSynergyBonus[] = [
    {
      id: 'synergy_tank_dps',
      nameEn: 'Bulwark & Blade',
      nameTh: 'กำแพงโล่และคมดาบ',
      rolesRequired: ['tank', 'dps'],
      descriptionEn: 'The tank anchors the frontline, granting the DPS tactical advantage (+2 Attack bonus).',
      descriptionTh: 'ผู้พิทักษ์ตรึงแนวหน้า ทำให้หน่วยจู่โจมได้รับความได้เปรียบทางยุทธวิธี (+2 โบนัสโจมตี)',
      effectType: 'damage_boost',
      bonusValue: 2
    },
    {
      id: 'synergy_tank_healer',
      nameEn: 'Sacred Sanctuary',
      nameTh: 'ปราการศักดิ์สิทธิ์',
      rolesRequired: ['tank', 'healer'],
      descriptionEn: 'The tank receives divine warding, reducing damage taken by 2 while guarding.',
      descriptionTh: 'ผู้พิทักษ์ได้รับการปกป้องศักดิ์สิทธิ์ ลดความเสียหายลง 2 หน่วยขณะตั้งการ์ด',
      effectType: 'defense_aura',
      bonusValue: 2
    },
    {
      id: 'synergy_control_dps',
      nameEn: 'Shatterstrike',
      nameTh: 'ทลายสถานะ (Shatterstrike)',
      rolesRequired: ['control', 'dps'],
      descriptionEn: 'Attacks against enemies suffering status conditions deal +20% bonus shatter damage.',
      descriptionTh: 'การโจมตีใส่ศัตรูที่ติดสถานะผิดปกติสร้างความเสียหายรุนแรงขึ้น +20%',
      effectType: 'combo_burst',
      bonusValue: 20
    },
    {
      id: 'synergy_support_dps',
      nameEn: 'War Anthem',
      nameTh: 'บทเพลงศึกประสานกำลัง',
      rolesRequired: ['support', 'dps'],
      descriptionEn: 'Support inspiration bolsters the damage output of all frontline attackers.',
      descriptionTh: 'แรงบันดาลใจจากผู้สนับสนุนเพิ่มประสิทธิภาพการต่อสู้ให้หน่วยจู่โจม (+1 ATK)',
      effectType: 'damage_boost',
      bonusValue: 1
    },
    {
      id: 'synergy_assassin_control',
      nameEn: 'Coup de Grâce',
      nameTh: 'ปลิดชีพช่องโหว่ (Coup de Grâce)',
      rolesRequired: ['assassin', 'control'],
      descriptionEn: 'Assassins striking disabled or status-afflicted foes gain +4 lethal execution damage.',
      descriptionTh: 'นักลอบสังหารที่โจมตีเป้าหมายที่ถูกขัดขวางหรือติดสถานะได้รับโบนัสดาเมจ +4 หน่วย',
      effectType: 'execution_burst',
      bonusValue: 4
    }
  ];

  /**
   * Deterministically resolves a character's effective Combat Role with strict priority:
   * 1. Explicit character.combatRole
   * 2. Known Companion ID mapping
   * 3. Character Class ID mapping
   * 4. Default 'dps'
   */
  public static resolveCharacterRole(character: PlayerStats | Companion): CombatRole {
    if (character.combatRole) {
      return character.combatRole;
    }
    if (character.id && this.COMPANION_ROLE_MAPPING[character.id]) {
      return this.COMPANION_ROLE_MAPPING[character.id];
    }
    if (character.classId && this.CLASS_ROLE_MAPPING[character.classId]) {
      return this.CLASS_ROLE_MAPPING[character.classId];
    }
    return 'dps';
  }

  /**
   * Deterministically resolves an enemy's effective Combat Role with strict priority:
   * 1. Explicit enemy.combatRole
   * 2. Known Enemy Template ID mapping
   * 3. Enemy behaviorType heuristic
   * 4. Default 'dps'
   */
  public static resolveEnemyRole(enemy: Enemy): CombatRole {
    if (enemy.combatRole) {
      return enemy.combatRole;
    }
    if (enemy.id && this.ENEMY_ROLE_MAPPING[enemy.id]) {
      return this.ENEMY_ROLE_MAPPING[enemy.id];
    }
    if (enemy.behaviorType) {
      switch (enemy.behaviorType) {
        case 'knight':
        case 'boss':
          return 'tank';
        case 'wolf':
          return 'assassin';
        case 'cultist':
        case 'lich':
        case 'basilisk':
          return 'control';
        case 'goblin':
        case 'archer':
        case 'bandit':
        case 'troll':
        case 'harpy':
        case 'slime':
          return 'dps';
      }
    }
    return 'dps';
  }

  /**
   * Evaluates the full Role Composition and Active Synergies of a party.
   * Inspectable and deterministic.
   */
  public static evaluatePartyRoleComposition(
    partyMembers: (PlayerStats | Companion)[]
  ): PartyRoleComposition {
    const roleCounts: Record<CombatRole, number> = {
      tank: 0,
      dps: 0,
      support: 0,
      healer: 0,
      control: 0,
      assassin: 0
    };

    partyMembers.forEach(member => {
      if (!member.isDowned) {
        const role = this.resolveCharacterRole(member);
        roleCounts[role] = (roleCounts[role] || 0) + 1;
      }
    });

    const hasTank = roleCounts.tank > 0;
    const hasHealer = roleCounts.healer > 0;
    const hasDPS = roleCounts.dps > 0;
    const hasControl = roleCounts.control > 0;
    const hasSupport = roleCounts.support > 0;
    const hasAssassin = roleCounts.assassin > 0;

    // Detect active synergies
    const activeSynergies = this.ROLE_SYNERGIES.filter(syn =>
      syn.rolesRequired.every(r => roleCounts[r] > 0)
    );

    const isBalanced = hasTank && hasHealer && (hasDPS || hasAssassin);

    const strengths: string[] = [];
    const vulnerabilities: string[] = [];

    if (hasTank) strengths.push('Frontline Protection (Reduced ally vulnerability)');
    if (hasHealer) strengths.push('Sustained Endurance (HP restoration & revival)');
    if (hasDPS) strengths.push('Consistent Direct Damage output');
    if (hasAssassin) strengths.push('High Single-Target Execution potential');
    if (hasControl) strengths.push('Crowd Control & Enemy Action Denial');
    if (hasSupport) strengths.push('Party Utility & Morale Enhancement');

    if (!hasHealer) vulnerabilities.push('No Dedicated Healer (High attrition vulnerability)');
    if (!hasTank) vulnerabilities.push('No Dedicated Tank (Squishy allies exposed to direct attacks)');
    if (!hasDPS && !hasAssassin) vulnerabilities.push('Low Damage Output (Prolonged battle risk)');

    const summaryEn = isBalanced
      ? 'Balanced Adventuring Party with complete vanguard, triage, and offensive coverage.'
      : `Specialized Party (${Object.entries(roleCounts).filter(([_, c]) => c > 0).map(([r, c]) => `${c} ${r.toUpperCase()}`).join(', ')}).`;

    const summaryTh = isBalanced
      ? 'ปาร์ตี้สมดุลครบองค์ประกอบ มีทั้งแนวหน้าปกป้อง ผู้เยียวยา และพลังโจมตี'
      : `ปาร์ตี้สายเฉพาะทาง (${Object.entries(roleCounts).filter(([_, c]) => c > 0).map(([r, c]) => `${c} ${r}`).join(', ')})`;

    return {
      roleCounts,
      activeSynergies,
      hasTank,
      hasHealer,
      hasDPS,
      hasControl,
      hasSupport,
      hasAssassin,
      isBalanced,
      summaryEn,
      summaryTh
    };
  }

  /**
   * Evaluates enemy group role composition and tactical focus.
   */
  public static evaluateEnemyRoleComposition(enemies: Enemy[]): EnemyRoleComposition {
    const roleCounts: Record<CombatRole, number> = {
      tank: 0,
      dps: 0,
      support: 0,
      healer: 0,
      control: 0,
      assassin: 0
    };

    const enemyRoles = enemies.map(enemy => {
      const role = this.resolveEnemyRole(enemy);
      if (enemy.hp > 0) {
        roleCounts[role] = (roleCounts[role] || 0) + 1;
      }
      return {
        enemyId: enemy.id,
        enemyName: enemy.nameEn,
        role
      };
    });

    let compositionName = 'Skirmish Squad';
    let tacticalFocusEn = 'Standard direct engagements';
    let tacticalFocusTh = 'การเข้าปะทะทั่วไป';

    if (roleCounts.tank > 0 && roleCounts.healer > 0 && roleCounts.dps > 0) {
      compositionName = 'Citadel Phalanx (Tank + Healer + DPS)';
      tacticalFocusEn = 'Fortified vanguard with medical backline support';
      tacticalFocusTh = 'แนวรบป้อมปราการพร้อมหน่วยพยาบาลสนับสนุน';
    } else if (roleCounts.tank > 0 && roleCounts.dps > 0) {
      compositionName = 'Vanguard Battleline (Tank + DPS)';
      tacticalFocusEn = 'Heavy frontline anchoring ranged or aggressive damage';
      tacticalFocusTh = 'แนวหน้าหนาแน่นคอยคุ้มกันตัวทำดาเมจ';
    } else if (roleCounts.control > 0 && (roleCounts.dps > 0 || roleCounts.assassin > 0)) {
      compositionName = 'Hex & Ambush Squad (Control + Striker)';
      tacticalFocusEn = 'Debuffing and locking down targets for lethal burst strikes';
      tacticalFocusTh = 'ร่ายมนตร์ก่อกวนและล็อกเป้าหมายเพื่อสังหารฉับพลัน';
    } else if (roleCounts.assassin > 0 && roleCounts.support > 0) {
      compositionName = 'Shadow Infiltration (Assassin + Support)';
      tacticalFocusEn = 'Stealth strikes bolstered by tactical buffs';
      tacticalFocusTh = 'การลอบโจมตีจากเงามืดเสริมด้วยบัฟยุทธวิธี';
    } else if (roleCounts.assassin >= 2) {
      compositionName = 'Pack Hunters (Multiple Assassins)';
      tacticalFocusEn = 'High lethal burst focused on the lowest-health target';
      tacticalFocusTh = 'ฝูงนักล่าที่รุมขย้ำเป้าหมายที่อ่อนแอที่สุด';
    } else if (roleCounts.control >= 2) {
      compositionName = 'Aetheric Disruptors (Multiple Control)';
      tacticalFocusEn = 'Heavy status affliction and action denial';
      tacticalFocusTh = 'เน้นการสร้างสถานะผิดปกติและขัดจังหวะการเคลื่อนไหว';
    }

    return {
      compositionName,
      roleCounts,
      enemyRoles,
      tacticalFocusEn,
      tacticalFocusTh
    };
  }

  /**
   * Deterministically selects the optimal enemy target based on the actor's Combat Role.
   */
  public static selectTargetEnemyByRole(
    role: CombatRole,
    enemies: Enemy[],
    actor?: CharacterBase
  ): Enemy {
    const validEnemies = enemies.filter(e => e.hp > 0);
    if (validEnemies.length === 0) return enemies[0];
    if (validEnemies.length === 1) return validEnemies[0];

    switch (role) {
      case 'assassin': {
        // Priority 1: Broken enemy (vulnerable)
        const brokenEnemy = validEnemies.find(e => e.isBroken);
        if (brokenEnemy) return brokenEnemy;

        // Priority 2: Enemy below 35% HP (execution opportunity)
        const lowHpEnemy = validEnemies.find(e => e.hp <= e.maxHp * 0.35);
        if (lowHpEnemy) return lowHpEnemy;

        // Priority 3: Enemy healer or control backline
        const highValueTarget = validEnemies.find(e => {
          const enemyRole = this.resolveEnemyRole(e);
          return enemyRole === 'healer' || enemyRole === 'control';
        });
        if (highValueTarget) return highValueTarget;

        // Priority 4: Lowest absolute HP
        return [...validEnemies].sort((a, b) => a.hp - b.hp)[0];
      }

      case 'dps': {
        // Priority 1: Lowest HP percentage to eliminate threat
        return [...validEnemies].sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0];
      }

      case 'control': {
        // Priority: Highest threat enemy who is NOT currently incapacitated (no frozen, stunned, broken)
        const nonIncapacitated = validEnemies.filter(e => {
          const hasHardCc = (e.statusEffects || []).some(s => s.type === 'frozen' || s.type === 'stunned');
          return !hasHardCc && !e.isBroken;
        });

        if (nonIncapacitated.length > 0) {
          // Target highest ATK among non-incapacitated
          return [...nonIncapacitated].sort((a, b) => b.atk - a.atk)[0];
        }

        return [...validEnemies].sort((a, b) => b.atk - a.atk)[0];
      }

      case 'tank': {
        // Priority: Highest ATK enemy to tie down and distract from allies
        return [...validEnemies].sort((a, b) => b.atk - a.atk)[0];
      }

      case 'healer':
      case 'support':
      default: {
        // Target lowest DEF enemy to maximize modest damage
        return [...validEnemies].sort((a, b) => a.def - b.def)[0];
      }
    }
  }

  /**
   * Deterministically selects an ally to heal, shield, or buff based on role.
   */
  public static selectAllyTargetByRole(
    role: CombatRole,
    allies: (PlayerStats | Companion)[]
  ): PlayerStats | Companion | null {
    if (allies.length === 0) return null;

    if (role === 'healer') {
      // 1. Downed ally (revival priority)
      const downed = allies.find(a => a.isDowned);
      if (downed) return downed;

      // 2. Critically injured (< 40% HP)
      const critical = allies
        .filter(a => !a.isDowned && a.hp < a.maxHp * 0.4)
        .sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0];
      if (critical) return critical;

      // 3. Any injured (< 75% HP)
      const injured = allies
        .filter(a => !a.isDowned && a.hp < a.maxHp * 0.75)
        .sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0];
      if (injured) return injured;

      return null;
    }

    if (role === 'tank') {
      // Shield or guard the ally with lowest HP ratio who is not already downed
      const endangered = allies
        .filter(a => !a.isDowned && a.hp < a.maxHp * 0.5)
        .sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0];
      return endangered || null;
    }

    if (role === 'support') {
      // Buff primary damage dealer or ally lacking buffs
      const unbuffed = allies.find(a => !a.isDowned && !(a.statusEffects || []).some(s => s.type === 'inspired' || s.type === 'guard'));
      return unbuffed || allies.find(a => !a.isDowned) || null;
    }

    return null;
  }
}
