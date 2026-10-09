/**
 * Chronicles of Aetheria - Companion Intelligence & Party Life Engine (Phase 5)
 * Enriches companions with deep personalities, persistent memories, dynamic approval/disapproval,
 * contextual party banter, rivalries & conflicts, synergies, and camp bonding.
 */

import { Companion, CompanionMemory, CompanionMemoryType, CompanionMood, Language, RelationshipStatus } from '../types/game';

export interface ChoiceApprovalContext {
  actionType: 
    | 'helped_innocent'
    | 'theft'
    | 'ruthless_killing'
    | 'mercy_spared'
    | 'sacrilege_dark_magic'
    | 'restoring_shrine'
    | 'courageous_front'
    | 'fleeing_cowardice'
    | 'shrewd_bargain'
    | 'betrayed_faction'
    | 'saved_companion';
  titleEn: string;
  titleTh: string;
  descriptionEn: string;
  descriptionTh: string;
  locationId?: string;
  questId?: string;
  factionId?: string;
}

export interface ApprovalEvaluationResult {
  companionId: string;
  companionName: string;
  approvalChange: number;
  reactionEn: string;
  reactionTh: string;
  memoryType: CompanionMemoryType;
}

export interface PartyBanter {
  id: string;
  speaker1Id: string;
  speaker1TextEn: string;
  speaker1TextTh: string;
  speaker2Id: string;
  speaker2TextEn: string;
  speaker2TextTh: string;
}

export interface CompanionSynergyBuff {
  id: string;
  nameEn: string;
  nameTh: string;
  descriptionEn: string;
  descriptionTh: string;
  participants: [string, string];
  passiveCombatBonus: {
    bonusAtk?: number;
    bonusDef?: number;
    critChanceBonus?: number;
    statusDurationBonus?: number;
  };
}

export class CompanionIntelligenceEngine {
  // Anti-spam recent event tracking
  private static lastApprovalTimestamp: Record<string, number> = {};
  private static lastBanterTimestamp: number = 0;
  private static recentBanterIds: string[] = [];

  /**
   * Calculates relationship tier from score (-100 to +100).
   */
  public static getRelationshipTier(relationship: number): RelationshipStatus {
    if (relationship >= 85) return 'loyal';
    if (relationship >= 60) return 'close'; // 'trusted'
    if (relationship >= 25) return 'friendly';
    if (relationship >= 0) return 'neutral';
    if (relationship >= -30) return 'distrustful';
    return 'hostile';
  }

  /**
   * Formats relationship status with localized label and styling.
   */
  public static getRelationshipBadge(relationship: number, language: Language) {
    const isTh = language === 'th';
    const tier = this.getRelationshipTier(relationship);
    switch (tier) {
      case 'loyal':
        return {
          label: isTh ? 'ภักดีสูงสุด (Loyal)' : 'Loyal',
          color: 'text-amber-300 border-amber-500 bg-amber-950/80',
          desc: isTh ? 'พร้อมสละชีพปกป้องคุณและปาร์ตี้อย่างภักดี' : 'Unshakeable devotion; will shield you with their life.'
        };
      case 'close':
        return {
          label: isTh ? 'ไว้ใจสูงสุด (Trusted)' : 'Trusted',
          color: 'text-emerald-300 border-emerald-500 bg-emerald-950/80',
          desc: isTh ? 'เปิดเผยความลับและพร้อมให้ความร่วมมือเต็มที่' : 'Deep trust and shared confidences; high tactical support.'
        };
      case 'friendly':
        return {
          label: isTh ? 'เป็นมิตร (Friendly)' : 'Friendly',
          color: 'text-cyan-300 border-cyan-500 bg-cyan-950/80',
          desc: isTh ? 'มองคุณในแง่ดีและยินดีร่วมเดินทาง' : 'Favors your judgment and fights warmly alongside you.'
        };
      case 'neutral':
        return {
          label: isTh ? 'เป็นกลาง (Neutral)' : 'Neutral',
          color: 'text-stone-300 border-stone-600 bg-stone-900/80',
          desc: isTh ? 'ปฏิบัติตามสัญญาการร่วมเดินทางตามปกติ' : 'Observing your decisions with pragmatic detachment.'
        };
      case 'distrustful':
        return {
          label: isTh ? 'ระแวง (Distrustful)' : 'Distrustful',
          color: 'text-orange-400 border-orange-600 bg-orange-950/80',
          desc: isTh ? 'ไม่เห็นชอบกับการตัดสินใจบางอย่าง ต้องระวัง' : 'Doubts your moral path; less eager to assist in battle.'
        };
      case 'hostile':
        return {
          label: isTh ? 'เป็นปรปักษ์ (Hostile)' : 'Hostile',
          color: 'text-red-400 border-red-600 bg-red-950/80',
          desc: isTh ? 'ผิดหวังอย่างรุนแรงและอาจปฏิเสธคำสั่ง' : 'Severe ideological disagreement; close to breaking ties.'
        };
    }
  }

  /**
   * Adds a meaningful memory to a companion, updating approval and relationship.
   */
  public static recordMemory(
    companion: Companion,
    memoryData: Omit<CompanionMemory, 'id' | 'timestamp'>
  ): Companion {
    const memory: CompanionMemory = {
      ...memoryData,
      id: `mem_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      timestamp: Date.now()
    };

    const existingMemories = Array.isArray(companion.memories) ? companion.memories : [];
    // Keep up to 20 most recent meaningful memories
    const updatedMemories = [memory, ...existingMemories].slice(0, 20);

    const nextRelationship = Math.max(-100, Math.min(100, (companion.relationship || 0) + memoryData.approvalDelta));
    const nextApprovalRating = (companion.approvalRating || 0) + memoryData.approvalDelta;

    // Determine current mood based on recent events & relationship
    let mood: CompanionMood = 'content';
    if (nextRelationship >= 75) mood = 'devoted';
    else if (memoryData.approvalDelta > 2) mood = 'inspired';
    else if (memoryData.approvalDelta < -2) mood = 'frustrated';
    else if (nextRelationship < 0) mood = 'tense';
    else mood = 'thoughtful';

    return {
      ...companion,
      memories: updatedMemories,
      relationship: nextRelationship,
      approvalRating: nextApprovalRating,
      currentMood: mood
    };
  }

  /**
   * Evaluates how party companions react to a player choice based on their personality and core identity.
   */
  public static evaluateChoiceApproval(
    companion: Companion,
    context: ChoiceApprovalContext
  ): ApprovalEvaluationResult | null {
    const key = `${companion.id}_${context.actionType}`;
    const now = Date.now();
    // Anti-spam: prevent duplicate triggers within 8 seconds for the same action type
    if (this.lastApprovalTimestamp[key] && now - this.lastApprovalTimestamp[key] < 8000) {
      return null;
    }

    let approvalChange = 0;
    let reactionEn = '';
    let reactionTh = '';
    let memoryType: CompanionMemoryType = 'quest_outcome';

    switch (context.actionType) {
      case 'helped_innocent':
        memoryType = 'helped_innocent';
        if (companion.id === 'aria') {
          approvalChange = 4;
          reactionEn = 'Aria touches her breastplate: "This is the noble duty the Vanguard was sworn to uphold."';
          reactionTh = 'อาเรียแตะเกราะอกด้วยความภาคภูมิ: "นี่คือหน้าที่อันทรงเกียรติที่แวนการ์ดสาบานว่าจะพิทักษ์ไว้"';
        } else if (companion.id === 'boran') {
          approvalChange = 3;
          reactionEn = 'Boran nods solemnly: "May the mountain hearth warm every innocent soul we protect."';
          reactionTh = 'โบรานพยักหน้าอย่างเคร่งขรึม: "ขอให้เปลวไฟแห่งขุนเขาคุ้มครองดวงวิญญาณผู้บริสุทธิ์ทุกคน"';
        } else if (companion.id === 'tomas') {
          approvalChange = 3;
          reactionEn = 'Tomas smiles warmly: "They will sleep safely tonight thanks to you."';
          reactionTh = 'โทมัสยิ้มอย่างอบอุ่น: "คืนนี้ชาวบ้านจะได้นอนหลับอย่างปลอดภัยเพราะคุณ"';
        } else if (companion.id === 'roland') {
          approvalChange = 3;
          reactionEn = 'Roland raises his torch: "A light in the darkness for those in need!"';
          reactionTh = 'โรแลนด์ชูคบเพลิงขึ้น: "แสงสว่างท่ามกลางความมืดมิดเพื่อผู้ที่ต้องการความช่วยเหลือ!"';
        } else if (companion.id === 'mira') {
          approvalChange = 0;
          reactionEn = 'Mira smirks: "Soft-hearted as ever... but I suppose good karma has its perks."';
          reactionTh = 'มิร่ายิ้มเยาะ: "ใจอ่อนเหมือนเดิมนะ... แต่ทำดีไว้เผื่อชาติหน้าก็ไม่เสียหายหรอก"';
        } else if (companion.id === 'grok') {
          approvalChange = 2;
          reactionEn = 'Grok grunts approvingly: "Strong protect weak. That is true warrior path."';
          reactionTh = 'กร็อกคำรามเห็นชอบ: "ผู้แข็งแกร่งต้องปกป้องผู้อ่อนแอ นั่นคือวิถีแห่งนักรบที่แท้จริง"';
        }
        break;

      case 'theft':
        memoryType = 'theft';
        if (companion.id === 'mira') {
          approvalChange = 4;
          reactionEn = 'Mira winks: "Smooth fingers! Wealth belongs to those with the cunning to seize it."';
          reactionTh = 'มิร่าขยิบตา: "มือไวใช้ได้นี่! ทรัพย์สมบัติย่อมเป็นของผู้ที่มีไหวพริบพอจะคว้ามันไว้"';
        } else if (companion.id === 'aria') {
          approvalChange = -4;
          reactionEn = 'Aria furrows her brow: "We are protectors, not common bandits. Desist from this dishonor!"';
          reactionTh = 'อาเรียขมวดคิ้วแน่น: "เราคือผู้พิทักษ์ ไม่ใช่โจรข้างถนน หยุดการกระทำที่ไร้เกียรตินี้เดี๋ยวนี้!"';
        } else if (companion.id === 'boran') {
          approvalChange = -4;
          reactionEn = 'Boran scowls: "Thievery brings shame upon any warrior’s hearth."';
          reactionTh = 'โบรานหน้าบึ้งตึง: "การลักขโมยนำมาซึ่งความอัปยศแก่เกียรติภูมิของนักรบ"';
        } else if (companion.id === 'grok') {
          approvalChange = -2;
          reactionEn = 'Grok snorts: "Coward takes in dark. Warrior claims honor in face-to-face combat."';
          reactionTh = 'กร็อกพ่นลมหายใจ: "มีแต่คนขี้ขลาดที่แอบฉกฉวยในความมืด นักรบต้องประลองซึ่งหน้า!"';
        }
        break;

      case 'ruthless_killing':
        memoryType = 'killed_unnecessary';
        if (companion.id === 'aria') {
          approvalChange = -5;
          reactionEn = 'Aria grips her sword hilt in outrage: "Slaughtering the surrendered is butcher’s work, not justice!"';
          reactionTh = 'อาเรียจับด้ามดาบแน่นด้วยความโกรธ: "การสังหารผู้ยอมจำนนคืองานของคนขายเนื้อ ไม่ใช่ความยุติธรรม!"';
        } else if (companion.id === 'boran') {
          approvalChange = -4;
          reactionEn = 'Boran prays for mercy: "Senseless bloodshed stains our blades with dark omens."';
          reactionTh = 'โบรานสวดภาวนา: "การหลั่งเลือดอย่างไร้ความปรานีจะทำให้คมดาบของเราต้องมลทิน"';
        } else if (companion.id === 'lyra') {
          approvalChange = 1;
          reactionEn = 'Lyra watches with morbid fascination: "The veil grows thin when life extinguishes so quickly..."';
          reactionTh = 'ไลรามองดูด้วยความสนใจ: "ม่านมิติเริ่มบางลงเมื่อเปลวชีวิตดับมอดอย่างฉับพลัน..."';
        } else if (companion.id === 'grok') {
          approvalChange = -2;
          reactionEn = 'Grok frowns: "Killing unarmed foe brings no glory to the ancestors."';
          reactionTh = 'กร็อกขมวดคิ้ว: "การฆ่าศัตรูที่ไร้อาวุธไม่ได้นำมาซึ่งเกียรติยศใดๆ แก่บรรพชน"';
        }
        break;

      case 'mercy_spared':
        memoryType = 'spared_enemy';
        if (companion.id === 'aria') {
          approvalChange = 3;
          reactionEn = 'Aria exhales softly: "Mercy requires greater strength than vengeance."';
          reactionTh = 'อาเรียถอนหายใจเบาๆ: "ความเมตตาต้องใช้ความเข้มแข็งยิ่งกว่าการแก้แค้น"';
        } else if (companion.id === 'boran') {
          approvalChange = 3;
          reactionEn = 'Boran nods: "Even corrupted souls deserve one chance at redemption."';
          reactionTh = 'โบรานพยักหน้า: "แม้แต่ดวงวิญญาณที่แปดเปื้อนก็สมควรได้รับโอกาสไถ่บาปสักครั้ง"';
        } else if (companion.id === 'tomas') {
          approvalChange = 2;
          reactionEn = 'Tomas lowers his bow: "A peaceful outcome is always preferred."';
          reactionTh = 'โทมัสลดคันธนูลง: "การคลี่คลายอย่างสงบย่อมดีที่สุดเสมอ"';
        } else if (companion.id === 'grok') {
          approvalChange = 1;
          reactionEn = 'Grok grins: "Spared dog may bite later, but you showed courage today."';
          reactionTh = 'กร็อกยิ้มกว้าง: "ศัตรูที่ปล่อยไปอาจแว้งกัดวันหน้า แต่คุณแสดงความใจเด็ดออกมาได้ดี"';
        }
        break;

      case 'sacrilege_dark_magic':
        memoryType = 'disagreement';
        if (companion.id === 'lyra') {
          approvalChange = 4;
          reactionEn = 'Lyra’s eyes ignite with amethyst flame: "Exquisite... the dark weave yields to our will!"';
          reactionTh = 'ดวงตาของไลราลุกโชนด้วยประกายแสงอเมทิสต์: "ยอดเยี่ยม... กระแสเวทมนตร์มืดยอมสยบต่อเราแล้ว!"';
        } else if (companion.id === 'kael') {
          approvalChange = 2;
          reactionEn = 'Kael takes rapid notes: "Dangerous, yet astronomically fascinating resonance."';
          reactionTh = 'เคลรีบจดบันทึกลงสมุด: "อันตรายยิ่งนัก แต่วงจรสะท้อนนี้ช่างน่าทึ่งในเชิงทฤษฎี"';
        } else if (companion.id === 'boran') {
          approvalChange = -5;
          reactionEn = 'Boran raises his holy hammer in anger: "You court damnation! Cease meddling with unholy shadows!"';
          reactionTh = 'โบรานยกค้อนศักดิ์สิทธิ์ขึ้นด้วยความเดือดดาล: "เจ้ากำลังเล่นกับหายนะ! หยุดยุ่งเกี่ยวกับมนตร์ดำเดี๋ยวนี้!"';
        } else if (companion.id === 'aria') {
          approvalChange = -3;
          reactionEn = 'Aria stands between you and the dark relic: "This is the very power that destroyed my legion!"';
          reactionTh = 'อาเรียยืนขวางระหว่างคุณกับวัตถุมืด: "นี่คือพลังอำนาจแบบเดียวกับที่เคยทำลายล้างกองพันของข้า!"';
        }
        break;

      case 'restoring_shrine':
        memoryType = 'quest_outcome';
        if (companion.id === 'boran') {
          approvalChange = 5;
          reactionEn = 'Boran’s eyes fill with reverent tears: "The holy hearth breathes again! You have my eternal gratitude."';
          reactionTh = 'ดวงตาของโบรานเอ่อล้นด้วยความปลาบปลื้ม: "เปลวไฟศักดิ์สิทธิ์กลับมาลุกโชนอีกครั้ง! ข้าขอขอบคุณเจ้าจากใจจริง"';
        } else if (companion.id === 'kael') {
          approvalChange = 4;
          reactionEn = 'Kael smiles faintly: "The ley line equilibrium has been restored. Superb work."';
          reactionTh = 'เคลยิ้มจางๆ: "สมดุลของเส้นชีพจรเวทมนตร์ได้รับการฟื้นฟูแล้ว ทำได้ยอดเยี่ยมมาก"';
        } else if (companion.id === 'eldor') {
          approvalChange = 4;
          reactionEn = 'Eldor strokes his long beard: "A knot in the tapestry of time has been gently untangled."';
          reactionTh = 'เอลดอร์ลูบเครายาว: "ปมความขัดแย้งในผืนผ้าใบแห่งกาลเวลาได้รับการคลี่คลายอย่างนุ่มนวล"';
        } else if (companion.id === 'roland') {
          approvalChange = 3;
          reactionEn = 'Roland cheers: "The light spreads further into the valley!"';
          reactionTh = 'โรแลนด์ส่งเสียงไชโย: "แสงสว่างแผ่ขยายลึกเข้าไปในหุบเขาอีกก้าวแล้ว!"';
        }
        break;

      case 'courageous_front':
        memoryType = 'boss_defeated';
        if (companion.id === 'aria') {
          approvalChange = 3;
          reactionEn = 'Aria slams shield to sword: "Stand firm! Together no darkness can break our line!"';
          reactionTh = 'อาเรียกระแทกดาบเข้ากับโล่: "ตั้งมั่นไว้! ไม่มีเงามืดใดจะทลายแนวรบของพวกเราได้!"';
        } else if (companion.id === 'grok') {
          approvalChange = 4;
          reactionEn = 'Grok roars in battle-joy: "YES! Stand tall and crush enemies! Blood and thunder!"';
          reactionTh = 'กร็อกคำรามลั่นด้วยความสะใจ: "ใช่แล้ว! ยืนหยัดและบดขยี้ศัตรูให้แหลกคามือ!"';
        } else if (companion.id === 'roland') {
          approvalChange = 3;
          reactionEn = 'Roland swings his torch: "We march straight through the gloom!"';
          reactionTh = 'โรแลนด์ควงคบเพลิงอย่างฮึกเหิม: "เราจะบุกทะลวงฝ่าความมืดนี้ไปด้วยกัน!"';
        }
        break;

      case 'fleeing_cowardice':
        memoryType = 'disagreement';
        if (companion.id === 'aria') {
          approvalChange = -4;
          reactionEn = 'Aria grinds her teeth: "Turning tail while innocent lives are on the line shames us all."';
          reactionTh = 'อาเรียกัดฟันแน่น: "การหันหลังหนีขณะที่ชีวิตผู้บริสุทธิ์ตกอยู่ในอันตรายคือความอัปยศ"';
        } else if (companion.id === 'grok') {
          approvalChange = -4;
          reactionEn = 'Grok spits on the dirt: "Coward runs like frightened hare. Grok despises this."';
          reactionTh = 'กร็อกถ่มน้ำลายลงพื้น: "คนขี้ขลาดวิ่งหนีดั่งกระต่ายตื่นตูม ข้าเกลียดการกระทำเช่นนี้"';
        } else if (companion.id === 'mira') {
          approvalChange = 1;
          reactionEn = 'Mira grins: "Run now, steal later. Very practical if you ask me."';
          reactionTh = 'มิร่ายิ้มกริ่ม: "หนีเอาตัวรอดก่อน ค่อยกลับมาเอาคืนวันหลัง ฉลาดมากถ้าถามฉันนะ"';
        }
        break;

      case 'shrewd_bargain':
        memoryType = 'quest_outcome';
        if (companion.id === 'mira') {
          approvalChange = 4;
          reactionEn = 'Mira winks proudly: "Now that is how you negotiate! Squeeze every coin until it sings!"';
          reactionTh = 'มิร่าขยิบตาอย่างภาคภูมิ: "แบบนี้สิถึงเรียกว่าต่อรองเป็น! บีบเอาทุกเหรียญเงินให้คุ้มค่าที่สุด!"';
        } else if (companion.id === 'aria') {
          approvalChange = -2;
          reactionEn = 'Aria crosses her arms: "Bartering over lives in need lacks the dignity of true champions."';
          reactionTh = 'อาเรียกอดอก: "การต่อรองผลประโยชน์กับผู้เดือดร้อนขาดซึ่งศักดิ์ศรีของผู้พิทักษ์ที่แท้จริง"';
        } else if (companion.id === 'eldor') {
          approvalChange = 1;
          reactionEn = 'Eldor nods slowly: "Pragmatism has sustained mortal kingdoms far longer than hollow pride."';
          reactionTh = 'เอลดอร์พยักหน้าช้าๆ: "ความสุขุมในผลประโยชน์ช่วยค้ำจุนอาณาจักรได้ยืนยาวกว่าศักดิ์ศรีที่ว่างเปล่า"';
        }
        break;

      case 'betrayed_faction':
        memoryType = 'betrayed_faction';
        if (companion.id === 'aria') {
          approvalChange = -6;
          reactionEn = 'Aria draws her sword an inch: "Betraying those who trusted our word is unforgivable treason!"';
          reactionTh = 'อาเรียชักดาบออกจากฝักเล็กน้อย: "การหักหลังผู้ที่มอบความไว้วางใจให้เราคือการทรยศที่ไม่อาจอภัยได้!"';
        } else if (companion.id === 'boran') {
          approvalChange = -5;
          reactionEn = 'Boran slams his warhammer down: "An oath broken is a soul damned to eternal frost!"';
          reactionTh = 'โบรานทุบค้อนสงครามลงพื้น: "คำสาบานที่ถูกทำลายจะทำให้ดวงวิญญาณต้องคำสาปแห่งความหนาวเหน็บนิรันดร์!"';
        } else if (companion.id === 'mira') {
          approvalChange = 2;
          reactionEn = 'Mira smirks: "Loyalty is cheap when survival pays in gold. Good play, partner."';
          reactionTh = 'มิร่ายิ้มเยาะ: "ความภักดีไม่มีค่าเมื่อความอยู่รอดจ่ายเป็นทองคำ ทำได้ดีมากคู่หู"';
        } else if (companion.id === 'grok') {
          approvalChange = -3;
          reactionEn = 'Grok snarls: "Dishonor! Backstabbing is snake way, not warrior way!"';
          reactionTh = 'กร็อกคำราม: "ไร้เกียรติ! การแทงข้างหลังเป็นวิถีของงูพิษ ไม่ใช่วิถีของนักรบ!"';
        }
        break;

      case 'saved_companion':
        memoryType = 'saved_companion';
        approvalChange = 5;
        reactionEn = `${companion.name} clutches their chest in profound gratitude: "I owe you my life. I will never forget this bond."`;
        reactionTh = `${companion.name} กุมอกด้วยความซาบซึ้งใจอย่างลึกซึ้ง: "ข้าติดหนี้ชีวิตท่าน ข้าจะไม่มีวันลืมสายสัมพันธ์นี้เลย"`;
        break;

      default:
        return null;
    }

    if (approvalChange === 0 && !reactionEn) {
      return null;
    }

    this.lastApprovalTimestamp[key] = now;

    return {
      companionId: companion.id,
      companionName: companion.name,
      approvalChange,
      reactionEn,
      reactionTh,
      memoryType
    };
  }

  private static getDeterministicHash(seedKey: string): number {
    let hash = 0;
    for (let i = 0; i < seedKey.length; i++) {
      hash = (hash * 31 + seedKey.charCodeAt(i)) & 0x7fffffff;
    }
    return hash;
  }

  /**
   * Generates atmospheric, context-aware party conversations between active companions.
   * Completely deterministic based on stage/location and party composition (no random flicker on render).
   */
  public static getPartyBanter(
    party: Companion[],
    context: { locationId?: string; regionId?: string; recentEvent?: string; timeOfDay?: string; stageId?: string },
    language: Language
  ): PartyBanter | null {
    if (party.length < 2) return null;

    const companionIds = party.map(c => c.id);

    const BANTER_CATALOG: PartyBanter[] = [
      // 1. Aria & Mira (Lawful Soldier vs Street Rogue)
      {
        id: 'aria_mira',
        speaker1Id: 'mira',
        speaker1TextEn: 'You know, Aria, if you ever took that heavy tin can off, you might actually dodge an arrow or two.',
        speaker1TextTh: 'นี่อาเรีย ถ้าเธอลองถอดเกราะเหล็กกระป๋องนั่นออกบ้าง เธออาจจะหลบลูกศรได้คล่องขึ้นนะ',
        speaker2Id: 'aria',
        speaker2TextEn: 'And if you stopped eyeing every silver candlestick in the tavern, the guards might actually trust us.',
        speaker2TextTh: 'และถ้าเธอหยุดมองเชิงเทียนเงินในโรงเตี๊ยมแบบจะขโมยทุกอัน ทหารยามก็คงจะไว้ใจพวกเรามากกว่านี้'
      },
      // 2. Boran & Lyra (Dwarf Cleric vs Scarlet Witch)
      {
        id: 'boran_lyra',
        speaker1Id: 'boran',
        speaker1TextEn: 'Woman, your cauldron smells of sulfur and crushed toad marrow. It’s an offense to decent nostrils!',
        speaker1TextTh: 'แม่มดเอ๊ย หม้อต้มของเจ้าส่งกลิ่นกำมะถันกับไขคางคกหึ่งเลย รบกวนจมูกคนแคระยิ่งนัก!',
        speaker2Id: 'lyra',
        speaker2TextEn: 'Oh, hush, stone-beard. A pinch of nightshade makes the healing brew twice as potent—and keeps dullards quiet.',
        speaker2TextTh: 'เงียบไปเลยตาเคราหิน กัญชาเงาแค่หยิบมือเดียวช่วยให้น้ำยาเพิ่มพลังได้สองเท่า แถมยังทำให้คนขี้บ่นหลับสบายด้วย'
      },
      // 3. Kael & Grok (Refined Scholar vs Orc Barbarian)
      {
        id: 'kael_grok',
        speaker1Id: 'kael',
        speaker1TextEn: 'Grok, when we encounter ancient stonework, please do not attempt to solve the riddle by headbutting it.',
        speaker1TextTh: 'กร็อก เวลาเราเจอกลไกศิลาโบราณ ได้โปรดอย่าพยายามแก้ปริศนาด้วยการเอาหัวโขกหินอีกล่ะ',
        speaker2Id: 'grok',
        speaker2TextEn: 'Door broke open last time, elf wizard! Head stronger than tricky glowing runes!',
        speaker2TextTh: 'แต่คราวก่อนประตูก็เปิดนะจอมเวทเอลฟ์! หัวของกร็อกแข็งกว่าอักขระเรืองแสงพวกนั้นตั้งเยอะ!'
      },
      // 4. Tomas & Roland (Wilderness Scout & Torchbearer)
      {
        id: 'tomas_roland',
        speaker1Id: 'tomas',
        speaker1TextEn: 'Keep the flame shielded as we round this ravine, Roland. Beast eyes catch firelight a league away.',
        speaker1TextTh: 'บังเปลวไฟไว้หน่อยตอนเลี้ยวเข้าหุบเขา โรแลนด์ สายตาของอสูรมองเห็นประกายไฟได้ไกลเป็นลี้',
        speaker2Id: 'roland',
        speaker2TextEn: 'Understood, Tomas. But remember: where there is light, shadows cannot ambush our flank.',
        speaker2TextTh: 'เข้าใจแล้วโทมัส แต่จำไว้นะ ที่ใดมีแสงสว่าง เงามืดจะไม่กล้าลอบแทงข้างเราเด็ดขาด'
      },
      // 5. Eldor & Kael (Sage & Scholar)
      {
        id: 'eldor_kael',
        speaker1Id: 'eldor',
        speaker1TextEn: 'Patience, young Kael. The ley lines flow like mountain snow; freeze them too quickly and they shatter.',
        speaker1TextTh: 'ใจเย็นๆ ก่อนเคลหนุ่ม ชีพจรเวทมนตร์ไหลเวียนดั่งหิมะบนยอดเขา แช่แข็งเร็วไปมันจะแตกสลาย',
        speaker2Id: 'kael',
        speaker2TextEn: 'I heed your wisdom, Master Eldor. Yet the temporal fluctuations we observed suggest urgency.',
        speaker2TextTh: 'ข้าฟังคำชี้แนะของท่าน อาจารย์เอลดอร์ แต่ความผันผวนของกาลเวลาที่เราเห็นบ่งชี้ว่าเราต้องเร่งมือ'
      },
      // 6. Aria & Boran (Paladin & Dwarf Cleric)
      {
        id: 'aria_boran',
        speaker1Id: 'boran',
        speaker1TextEn: 'Keep your shield anchored, lady commander. The stone beneath our boots rumbles with dark malice.',
        speaker1TextTh: 'ตั้งโล่ให้มั่นคงนะแม่ทัพหญิง ศิลาใต้ฝ่าเท้าเรากำลังส่งเสียงคำรามด้วยไอชั่วร้าย',
        speaker2Id: 'aria',
        speaker2TextEn: 'My arm will not falter, Master Boran. Let the darkness crash against us; our vanguard stands firm.',
        speaker2TextTh: 'แขนของข้าจะไม่สั่นคลอน ท่านโบราน ปล่อยให้ความมืดซัดเข้ามาเถิด ปราการหน้าของเราจะยืนหยัด'
      },
      // 7. Mira & Grok (Cunning Rogue & Mighty Orc)
      {
        id: 'mira_grok',
        speaker1Id: 'mira',
        speaker1TextEn: 'Grok, big guy, if you spot an ornate gilded chest, DO NOT smash it with your warhammer. Let me pick it!',
        speaker1TextTh: 'กร็อก พ่อกล้ามโต ถ้าเจอกล่องสมบัติลงรักปิดทอง อย่าเพิ่งเอาค้อนทุบนะ! ให้ฉันสะเดาะกุญแจก่อน!',
        speaker2Id: 'grok',
        speaker2TextEn: 'Smashing chest makes shiny coins fall out twice as fast! Why waste time with tiny pins?',
        speaker2TextTh: 'ทุบหีบแตก เหรียญทองก็ไหลออกมาเร็วขึ้นตั้งสองเท่า! จะไปมัวจิ้มเข็มเล็กๆ ให้เสียเวลาทำไม?'
      },
      // 8. Lyra & Kael (Dark Witch & High Mage)
      {
        id: 'lyra_kael',
        speaker1Id: 'lyra',
        speaker1TextEn: 'Such rigid geometric formulas you sketch, scholar. Magic yearns to bleed, wild and unfettered.',
        speaker1TextTh: 'สูตรเรขาคณิตเวทมนตร์ของท่านช่างแข็งทื่อเหลือเกินนักวิชาการ เวทมนตร์ปรารถนาจะร่ายรำอย่างอิสระไร้พันธนาการต่างหาก',
        speaker2Id: 'kael',
        speaker2TextEn: 'Discipline is the only barrier keeping us from incinerating our own eyebrows, mistress of shadows.',
        speaker2TextTh: 'ระเบียบวินัยคือปราการเดียวที่ป้องกันไม่ให้เราเผลอเผาคิ้วตัวเองจนเหี้ยนต่างหากล่ะ แม่มดแห่งเงามืด'
      },
      // 9. Roland & Boran (Torchbearer & Forgemaster)
      {
        id: 'roland_boran',
        speaker1Id: 'roland',
        speaker1TextEn: 'The flame turns a strange cerulean hue here, Master Boran. Is it dwarven spirits?',
        speaker1TextTh: 'เปลวไฟเปลี่ยนเป็นสีครามประหลาดตรงนี้ครับท่านโบราน ใช่ดวงวิญญาณคนแคระหรือไม่?',
        speaker2Id: 'boran',
        speaker2TextEn: 'Aye, lad! Ancient deep miners acknowledging brave souls. Keep that ember held high and fearless.',
        speaker2TextTh: 'ใช่แล้วไอ้หนู! บรรพชนคนเหมืองโบราณกำลังต้อนรับผู้กล้า ชูคบเพลิงนั้นขึ้นให้สูงและอย่าได้กลัวเกรง'
      },
      // 10. Tomas & Aria (Wilderness Scout & Frontline Vanguard)
      {
        id: 'tomas_aria',
        speaker1Id: 'tomas',
        speaker1TextEn: 'Heavy corrupted tracks veer off the main trail into the thorns, Commander Aria.',
        speaker1TextTh: 'มีรอยเท้าอสูรแปดเปื้อนขนาดใหญ่เลี้ยวออกจากเส้นทางหลักเข้าไปในพุ่มหนาม ผู้บัญชาการอาเรีย',
        speaker2Id: 'aria',
        speaker2TextEn: 'Understood. We advance in formation. No beast shall flank this party while breath remains in my lungs.',
        speaker2TextTh: 'เข้าใจแล้ว เราจะเคลื่อนทัพเป็นขบวน จะไม่มีสัตว์ร้ายตัวใดมาตลบหลังปาร์ตี้ได้ตราบใดที่ข้ายังมีลมหายใจ'
      }
    ];

    const eligibleBanters = BANTER_CATALOG.filter(b =>
      companionIds.includes(b.speaker1Id) && companionIds.includes(b.speaker2Id)
    );

    if (eligibleBanters.length === 0) return null;

    // Deterministic selection based on stage/location and party composition
    const seedKey = `${context.stageId || context.locationId || context.regionId || 'aetheria'}_${companionIds.slice().sort().join('_')}`;
    const selectedIndex = this.getDeterministicHash(seedKey) % eligibleBanters.length;
    return eligibleBanters[selectedIndex];
  }

  /**
   * Helper: Record combat revive memory when ally or player restores a downed companion
   */
  public static recordCombatRevive(
    party: Companion[],
    revivedCompanionId: string,
    reviverName: string
  ): Companion[] {
    return party.map(comp => {
      if (comp.id === revivedCompanionId) {
        return this.recordMemory(comp, {
          type: 'saved_companion',
          titleEn: 'Rescued from the Brink',
          titleTh: 'ได้รับการช่วยชีวิตจากปากเหวแห่งความตาย',
          descriptionEn: `${reviverName} braved the battlefield to tend your wounds and bring you back into the fight.`,
          descriptionTh: `${reviverName} ฝ่าสมรภูมิเข้ามาปฐมพยาบาลและดึงคุณกลับมาร่วมรบอีกครั้ง`,
          approvalDelta: 5
        });
      }
      return comp;
    });
  }

  /**
   * Helper: Record boss victory memory for all active companions
   */
  public static recordBossVictory(
    party: Companion[],
    bossNameEn: string,
    bossNameTh: string,
    playerName: string
  ): Companion[] {
    return party.map(comp => {
      return this.recordMemory(comp, {
        type: 'boss_defeated',
        titleEn: `Triumph over ${bossNameEn}`,
        titleTh: `ชัยชนะเหนือ ${bossNameTh}`,
        descriptionEn: `Fought shoulder-to-shoulder with ${playerName} and vanquished the formidable boss ${bossNameEn}.`,
        descriptionTh: `ร่วมรบเคียงบ่าเคียงไหล่กับ ${playerName} และโค่นล้มมหาบอส ${bossNameTh} สำเร็จ`,
        approvalDelta: 4
      });
    });
  }

  /**
   * Helper: Record downed companion memory
   */
  public static recordCompanionDowned(
    party: Companion[],
    downedCompanionId: string
  ): Companion[] {
    return party.map(comp => {
      if (comp.id === downedCompanionId) {
        return this.recordMemory(comp, {
          type: 'companion_downed',
          titleEn: 'Felled in Grueling Combat',
          titleTh: 'ล้มลงในการต่อสู้ที่ดุเดือด',
          descriptionEn: 'Took a devastating blow and collapsed on the battlefield.',
          descriptionTh: 'ถูกโจมตีอย่างรุนแรงจนหมดสติท่ามกลางสมรภูมิ',
          approvalDelta: -1
        });
      }
      return comp;
    });
  }

  /**
   * Helper: Record camp bonding conversation
   */
  public static recordCampBonding(
    companion: Companion,
    replyType: 'supportive' | 'curious' | 'stern',
    playerName: string
  ): {
    updatedCompanion: Companion;
    responseEn: string;
    responseTh: string;
  } {
    let approvalDelta = 3;
    let titleEn = 'Campfire Camaraderie';
    let titleTh = 'มิตรภาพรอบกองไฟ';
    let descEn = `Shared heart-to-heart thoughts with ${playerName} beneath the quiet stars.`;
    let descTh = `เปิดใจพูดคุยแลกเปลี่ยนความคิดเห็นกับ ${playerName} ใต้แสงดวงดาวอันเงียบสงบ`;
    let responseEn = '';
    let responseTh = '';

    if (replyType === 'supportive') {
      approvalDelta = 5;
      titleEn = 'Words of Unwavering Fellowship';
      titleTh = 'คำสัตย์แห่งมิตรภาพอันมั่นคง';
      descEn = `${playerName} reassured you as an indispensable brother-in-arms.`;
      descTh = `${playerName} ยืนยันหนักแน่นว่าคุณคือสหายร่วมเป็นร่วมตายที่ไม่อาจขาดได้`;

      if (companion.id === 'aria') {
        responseEn = 'Aria smiles with deep warmth: "Your words rekindle the sacred fire in my heart. Together, our vanguard shall never fall!"';
        responseTh = 'อาเรียยิ้มอย่างอบอุ่น: "คำพูดของท่านจุดประกายไฟศักดิ์สิทธิ์ในหัวใจข้าขึ้นอีกครั้ง ปราการหน้าของเราจะไม่มีวันพ่ายแพ้!"';
      } else if (companion.id === 'kael') {
        responseEn = 'Kael places a hand to his chest: "Few warriors truly understand the burden of knowledge. I am honored to share this path."';
        responseTh = 'เคลวางมือลงบนอก: "น้อยคนนักจะเข้าใจภาระอันหนักอึ้งแห่งปัญญา ข้ารู้สึกเป็นเกียรติอย่างยิ่งที่ได้ร่วมเดินทางกับท่าน"';
      } else if (companion.id === 'mira') {
        responseEn = 'Mira punches your shoulder playfully: "Aw, don\'t make me get all sentimental, boss! But yeah... you\'re the best crew I\'ve ever had."';
        responseTh = 'มิร่าชกไหล่คุณเบาๆ: "อย่าทำให้ฉันซึ้งเกินไปสิหัวหน้า! แต่เอาจริงนะ... คุณคือหัวหน้าทีมที่ดีที่สุดเท่าที่ฉันเคยเจอมาเลย"';
      } else if (companion.id === 'tomas') {
        responseEn = 'Tomas strings an arrow carefully: "The deep woods are fraught with shadows, but walking beside you, I fear none of them."';
        responseTh = 'โทมัสขึงสายธนูอย่างประณีต: "แม้ป่าลึกจะเต็มไปด้วยเงามืด แต่เมื่อเดินเคียงข้างท่าน ข้าก็ไม่เกรงกลัวสิ่งใดเลย"';
      } else if (companion.id === 'boran') {
        responseEn = 'Boran raises his pewter mug: "Aye! Strong as mountain bedrock, loyal as true steel! Drink deep to our bond!"';
        responseTh = 'โบรานยกแก้วดีบุกขึ้น: "ใช่แล้ว! มั่นคงดั่งหินผา ภักดีดั่งเหล็กกล้า! ดื่มฉลองให้สายสัมพันธ์ของพวกเรา!"';
      } else if (companion.id === 'lyra') {
        responseEn = 'Lyra smiles mysteriously: "Most recoil from my shadows, yet you embrace them. You have my darkest devotion."';
        responseTh = 'ไลรายิ้มอย่างลึกลับ: "ผู้คนมักหวาดกลัวเงามืดของข้า แต่ท่านกลับยอมรับมัน... ท่านจะได้รับความภักดีจากส่วนลึกที่สุดของข้า"';
      } else if (companion.id === 'eldor') {
        responseEn = 'Eldor nods with tranquil reverence: "A bond forged in selfless trust is a thread that outlasts the turning of ages."';
        responseTh = 'เอลดอร์พยักหน้าด้วยความสงบนิ่ง: "สายสัมพันธ์ที่หล่อหลอมด้วยความไว้ใจอันบริสุทธิ์ จะคงอยู่ยาวนานยิ่งกว่ากาลเวลาใดๆ"';
      } else if (companion.id === 'grok') {
        responseEn = 'Grok thumps his broad chest with a thunderous grin: "YOU TRUE BROTHER! Grok crush mountains for you anytime!"';
        responseTh = 'กร็อกทุบอกตัวเองเสียงดังสนั่นพร้อมรอยยิ้มกว้าง: "เจ้าคือพี่น้องแท้ๆ ของข้า! กร็อกจะทุบภูเขาให้เจ้าได้ทุกเมื่อ!"';
      } else if (companion.id === 'roland') {
        responseEn = 'Roland’s eyes shine with pride: "Thank you for believing in me! I will keep our path illuminated no matter how deep the night!"';
        responseTh = 'ดวงตาของโรแลนด์เปล่งประกายด้วยความภาคภูมิ: "ขอบคุณที่เชื่อมั่นในตัวผมครับ! ผมจะจุดคบเพลิงนำทางปาร์ตี้ ไม่ว่าค่ำคืนจะมืดมิดเพียงใด!"';
      }
    } else if (replyType === 'curious') {
      approvalDelta = 3;
      titleEn = 'Unveiled Chronicles & Past';
      titleTh = 'เปิดเผยบันทึกและอดีตที่ซ่อนเร้น';
      descEn = `Inquired respectfully into ${companion.name}'s deep personal history and calling.`;
      descTh = `ถามไถ่ถึงความเป็นมาและเป้าหมายส่วนตัวของ ${companion.name} ด้วยความเคารพ`;

      if (companion.id === 'aria') {
        responseEn = 'Aria touches the broken sigil beneath her armor: "The Silver Vanguard fell because our commander was sold out by a corrupt noble in the capital. I journey north to gather proof of our honor."';
        responseTh = 'อาเรียลูบตราประจำกองที่แตกหักใต้เกราะ: "กองพันซิลเวอร์แวนการ์ดต้องพินาศเพราะแม่ทัพทรยศขายข้อมูลให้ขุนนางกบฏ... ข้าเดินทางขึ้นเหนือเพื่อตามหาหลักฐานกอบกู้เกียรติยศคืนมา"';
      } else if (companion.id === 'kael') {
        responseEn = 'Kael opens his celestial star chart: "Centuries ago, the High Mages tore open the Veil searching for limitless power. The tainted aether we face is the weeping scar of their ambition."';
        responseTh = 'เคลกางแผนที่ดวงดาวโบราณ: "หลายร้อยปีก่อน เหล่าจอมเวทชั้นสูงได้ฉีกกระชากม่านมิติเพื่อแสวงหาพลังไร้ขีดจำกัด... ไอเอเธอร์ที่แปดเปื้อนนี้คือแผลเป็นจากความทะเยอทะยานของพวกเขา"';
      } else if (companion.id === 'mira') {
        responseEn = 'Mira tosses a golden lockpick in the air: "I was born in the gutters of Black Hollow. The Syndicate took everything from my family. Every shiny bauble I take back is just returning what was stolen."';
        responseTh = 'มิร่าโยนที่สะเดาะกุญแจทองขึ้นลง: "ฉันโตมาในสลัมของแบล็คฮอลโลว์ สมาคมเงามืดแย่งชิงทุกอย่างไปจากครอบครัวฉัน... ของมีค่าที่ฉันฉกกลับมา ก็แค่ทวงคืนสิ่งที่เคยเป็นของเรา"';
      } else if (companion.id === 'tomas') {
        responseEn = 'Tomas points toward the northern forest canopy: "The White Stag protected my village during the Great Blight. Hunters now track its sacred horn for dark alchemy. I must reach it first."';
        responseTh = 'โทมัสชี้ไปยังยอดไม้ทางเหนือ: "กวางขาวศักดิ์สิทธิ์เคยปกป้องหมู่บ้านของข้าไว้ ตอนนี้พรานเถื่อนกำลังตามล่าเขากวางของมันเพื่อทำมนตร์ดำ ข้าต้องไปให้ถึงก่อนพวกมัน"';
      } else if (companion.id === 'boran') {
        responseEn = 'Boran inspects the runic engravings on his hammer: "Our ancestral hearth in the Ironspire depths went cold when corrupted black ichor flooded the sacred magma forge. I swore to relight the sacred flame."';
        responseTh = 'โบรานตรวจดูอักขระบนค้อน: "เตาหลอมศักดิ์สิทธิ์ของบรรพชนข้าต้องมอดดับลงเมื่อไอพิษสีดำทะลักเข้าท่วมเตาหลอมหินลาวา ข้าสาบานว่าจะต้องจุดเปลวไฟศักดิ์สิทธิ์นั้นให้กลับมาลุกโชนอีกครั้ง"';
      } else if (companion.id === 'lyra') {
        responseEn = 'Lyra watches the embers swirl: "Blood magic is not inherently wicked. It is the language of life itself. The coven cast me out because I refused to use my blood to enslave innocents."';
        responseTh = 'ไลรามองดูสะเก็ดไฟที่ลอยวน: "เวทมนตร์โลหิตไม่ได้ชั่วร้ายโดยกำเนิด มันคือภาษาของชีวิต... ชุมนุมแม่มดขับไล่ข้าออกมา เพียงเพราะข้าปฏิเสธที่จะใช้เลือดบงการผู้บริสุทธิ์"';
      } else if (companion.id === 'eldor') {
        responseEn = 'Eldor slowly closes his grimoire: "I have outlived empires, kings, and children. The threads of fate weave a grim pattern over Aetheria, but your steps resonate with an uncommon spark of hope."';
        responseTh = 'เอลดอร์ค่อยๆ ปิดตำราเวท: "ข้ามีชีวิตอยู่ยืนยาวจนได้เห็นการล่มสลายของจักรวรรดิ กษัตริย์ และผู้คนนับไม่ถ้วน... เส้นด้ายแห่งโชคชะตากำลังถักทอลางร้าย แต่ย่างก้าวของท่านกลับจุดประกายความหวังที่หาได้ยากยิ่ง"';
      } else if (companion.id === 'grok') {
        responseEn = 'Grok looks into the fire: "Grok clan cast Grok out because Grok refused to smash baby wolves. Clan said Grok weak. But Grok know: strength without mercy is monster, not warrior."';
        responseTh = 'กร็อกมองเข้าไปในกองไฟ: "เผ่าขับไล่กร็อกออกมาเพราะกร็อกไม่ยอมทุบลูกหมาป่า เผ่าบอกว่ากร็อกอ่อนแอ... แต่กร็อกรู้ดีว่า ความแข็งแกร่งที่ไร้ความเมตตามันคือสัตว์ประหลาด ไม่ใช่นักรบ"';
      } else if (companion.id === 'roland') {
        responseEn = 'Roland grips his lantern chain: "My father carried the outpost torch before me. He never returned from the ancient crypts. If I keep marching forward with this flame, I believe I will find his traces."';
        responseTh = 'โรแลนด์จับโซ่โคมไฟแน่น: "พ่อของผมเคยเป็นผู้ถือคบเพลิงประจำป้อมมาก่อน... ท่านไม่เคยได้กลับออกมาจากสุสานโบราณ ถ้าผมยังก้าวต่อไปพร้อมกับเปลวไฟนี้ ผมเชื่อว่าจะได้พบเบาะแสของท่านครับ"';
      }
    } else {
      // stern
      approvalDelta = -1;
      titleEn = 'Stern Tactical Realism';
      titleTh = 'การเตือนสติเชิงยุทธวิธีอย่างเข้มงวด';
      descEn = `Reminded ${companion.name} that survival requires unyielding focus and uncompromising vigilance.`;
      descTh = `เตือนสติ ${companion.name} อย่างเฉียบขาดว่าการเอาชีวิตรอดต้องใช้สมาธิและความระมัดระวังสูงสุด`;

      responseEn = `${companion.name} nods sternly: "Understood. The path ahead is treacherous; I shall redouble my vigilance."`;
      responseTh = `${companion.name} พยักหน้าอย่างเคร่งขรึม: "เข้าใจแล้วครับ/ค่ะ เส้นทางข้างหน้าเต็มไปด้วยอันตราย ข้าจะเพิ่มความระมัดระวังเป็นสองเท่า"`;
    }

    const updated = this.recordMemory(companion, {
      type: 'camp_bonding',
      titleEn,
      titleTh,
      descriptionEn: descEn,
      descriptionTh: descTh,
      approvalDelta
    });

    return {
      updatedCompanion: updated,
      responseEn,
      responseTh
    };
  }

  private static recordBanterUsed(id: string) {
    this.lastBanterTimestamp = Date.now();
    this.recentBanterIds.push(id);
    if (this.recentBanterIds.length > 5) {
      this.recentBanterIds.shift();
    }
  }

  /**
   * Evaluates active synergies between companions present in party.
   */
  public static getActiveSynergies(party: Companion[]): CompanionSynergyBuff[] {
    const activeSynergies: CompanionSynergyBuff[] = [];
    const partyIds = party.filter(c => !c.isDowned).map(c => c.id);

    // 1. Aria + Kael (Aegis & Frost)
    if (partyIds.includes('aria') && partyIds.includes('kael')) {
      activeSynergies.push({
        id: 'syn_aegis_frost',
        nameEn: 'Aegis of Frost',
        nameTh: 'ปราการเหมันต์ศักดิ์สิทธิ์',
        descriptionEn: 'Aria gains +2 DEF. Attackers who strike her defensive line are afflicted with Slow.',
        descriptionTh: 'อาเรียได้รับ DEF +2 และศัตรูที่โจมตีเข้ามาจะติดสถานะหนืด (Slow)',
        participants: ['aria', 'kael'],
        passiveCombatBonus: { bonusDef: 2 }
      });
    }

    // 2. Mira + Tomas (Shadow Ambush)
    if (partyIds.includes('mira') && partyIds.includes('tomas')) {
      activeSynergies.push({
        id: 'syn_shadow_ambush',
        nameEn: 'Shadow Snare Ambush',
        nameTh: 'กับดักเงาซุ่มโจมตี',
        descriptionEn: 'Tomas pins foes while Mira strikes vital points (+25% Critical strike rate against immobilized foes).',
        descriptionTh: 'โทมัสตรึงเท้าศัตรู ขณะที่มิร่าลอบสังหารจุดตาย (+25% อัตราคริติคอลเมื่อโจมตีศัตรูที่ติดสถานะ)',
        participants: ['mira', 'tomas'],
        passiveCombatBonus: { critChanceBonus: 0.25 }
      });
    }

    // 3. Boran + Grok (Sacred Wrath)
    if (partyIds.includes('boran') && partyIds.includes('grok')) {
      activeSynergies.push({
        id: 'syn_sacred_wrath',
        nameEn: 'Sacred Titan Fury',
        nameTh: 'โทสะไททันประสิทธิ์พร',
        descriptionEn: 'Boran blesses Grok’s earth strikes (+3 ATK and +15% stun chance on heavy slams).',
        descriptionTh: 'โบรานประสิทธิ์พรให้อาวุธของกร็อก (+3 ATK และเพิ่มโอกาสสตัน 15%)',
        participants: ['boran', 'grok'],
        passiveCombatBonus: { bonusAtk: 3 }
      });
    }

    // 4. Lyra + Eldor (Temporal Hex)
    if (partyIds.includes('lyra') && partyIds.includes('eldor')) {
      activeSynergies.push({
        id: 'syn_temporal_hex',
        nameEn: 'Temporal Blight Dilation',
        nameTh: 'คำสาปยืดขยายกาลเวลา',
        descriptionEn: 'Hexes and slowing spells inflicted by the party last 1 additional turn.',
        descriptionTh: 'คำสาปและสถานะผิดปกติที่ปาร์ตี้สร้างขึ้นจะคงอยู่นานขึ้น 1 เทิร์น',
        participants: ['lyra', 'eldor'],
        passiveCombatBonus: { statusDurationBonus: 1 }
      });
    }

    // 5. Roland + Tomas (Trailblazers)
    if (partyIds.includes('roland') && partyIds.includes('tomas')) {
      activeSynergies.push({
        id: 'syn_trailblazers',
        nameEn: 'Pioneer Vanguard',
        nameTh: 'สองพรานเบิกทาง',
        descriptionEn: 'Party gains total immunity to dark ambushes; reveals secret pathways faster.',
        descriptionTh: 'ปาร์ตี้ปลอดภัยจากการซุ่มโจมตีในความมืด และตรวจพบทางลับได้รวดเร็วขึ้น',
        participants: ['roland', 'tomas'],
        passiveCombatBonus: { bonusDef: 1 }
      });
    }

    // 6. Aria + Boran (Holy Bulwark)
    if (partyIds.includes('aria') && partyIds.includes('boran')) {
      activeSynergies.push({
        id: 'syn_holy_bulwark',
        nameEn: 'Radiant Iron Bastion',
        nameTh: 'ปราการศรัทธาเหล็กกล้า',
        descriptionEn: 'Paladin oath and dwarven iron unite: +2 DEF to entire party against undead and demonic foes.',
        descriptionTh: 'คำสัตย์พาลาดินประสานเหล็กกล้าคนแคระ: ปาร์ตี้ได้รับ DEF +2 เมื่อสู้กับผีดิบและอสูร',
        participants: ['aria', 'boran'],
        passiveCombatBonus: { bonusDef: 2 }
      });
    }

    // 7. Kael + Mira (Spell-Blade Ambush)
    if (partyIds.includes('kael') && partyIds.includes('mira')) {
      activeSynergies.push({
        id: 'syn_spellblade_ambush',
        nameEn: 'Arcane Smoke Ambush',
        nameTh: 'ควันเวทซุ่มโจมตี',
        descriptionEn: 'Kael casts illusionary decoys while Mira strikes from blind spots (+2 ATK to party opening strikes).',
        descriptionTh: 'เคลสร้างภาพลวงตาเบี่ยงเบนความสนใจ ขณะที่มิร่าลอบโจมตีจุดตาย (+2 ATK)',
        participants: ['kael', 'mira'],
        passiveCombatBonus: { bonusAtk: 2 }
      });
    }

    return activeSynergies;
  }

  /**
   * Applies relationship-driven modifications to companion AI combat behavior.
   * If companion is Trusted/Loyal (relationship >= 60), provides guardian protect chance.
   * If companion is Distrustful (< 0), prioritizes self-defense.
   */
  public static getCombatModifiers(companion: Companion): {
    protectAllyChance: number;
    statBonus: number;
    tacticalBarkEn?: string;
    tacticalBarkTh?: string;
  } {
    const tier = this.getRelationshipTier(companion.relationship || 0);

    switch (tier) {
      case 'loyal':
        return {
          protectAllyChance: 0.35,
          statBonus: 3,
          tacticalBarkEn: `${companion.name} stands unflinchingly at your side!`,
          tacticalBarkTh: `${companion.name} ยืนหยัดเคียงข้างคุณอย่างไม่หวั่นเกรง!`
        };
      case 'close':
        return {
          protectAllyChance: 0.25,
          statBonus: 2,
          tacticalBarkEn: `${companion.name} watches your back with seasoned precision!`,
          tacticalBarkTh: `${companion.name} คอยระวังหลังให้คุณอย่างแม่นยำ!`
        };
      case 'friendly':
        return {
          protectAllyChance: 0.15,
          statBonus: 1
        };
      case 'neutral':
        return {
          protectAllyChance: 0.05,
          statBonus: 0
        };
      case 'distrustful':
        return {
          protectAllyChance: 0.0,
          statBonus: -1,
          tacticalBarkEn: `${companion.name} fights cautiously, keeping their distance.`,
          tacticalBarkTh: `${companion.name} ต่อสู้อย่างระแวดระวังและรักษาระยะห่าง`
        };
      case 'hostile':
        return {
          protectAllyChance: 0.0,
          statBonus: -2,
          tacticalBarkEn: `${companion.name} scowls, fighting solely for their own survival.`,
          tacticalBarkTh: `${companion.name} หน้าบึ้งตึง ต่อสู้เพียงเพื่อเอาชีวิตรอดของตนเองเท่านั้น`
        };
    }
  }
}
