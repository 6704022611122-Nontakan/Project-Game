/**
 * Chronicles of Aetheria - Personal Character Quests
 * Deep individual motivations that intersect and sometimes conflict with group objectives.
 */

import { PersonalQuest } from '../types/multiplayer';
import { ExpandedClassId } from '../types/game';

export const CLASS_PERSONAL_QUEST_TEMPLATES: Record<ExpandedClassId, Omit<PersonalQuest, 'id' | 'ownerPlayerId' | 'ownerName' | 'isCompleted'>> = {
  fighter: {
    titleEn: 'Honor of the Fallen Garrison',
    titleTh: 'เกียรติยศแห่งกองพันผู้ล่วงลับ',
    descriptionEn: 'Find the corrupt commander who abandoned your vanguard regiment to be slaughtered in the Aetherwood pass.',
    descriptionTh: 'ตามหาแม่ทัพทรยศที่สั่งถอยทัพและทอดทิ้งกองพันหน้าของคุณให้ถูกสังหารหมู่ในหุบเขาเอเธอร์วู้ด',
    currentStage: 1,
    maxStages: 3,
    stageObjectiveEn: 'Search for the garrison signet ring among corrupted beast remains.',
    stageObjectiveTh: 'ค้นหาแหวนตราประจำกองพันท่ามกลางซากอสูรกลายพันธุ์',
    rewardXp: 180,
    rewardGold: 120,
    conflictsWithParty: false
  },
  wizard: {
    titleEn: 'The Lost Codex of Aethelgard',
    titleTh: 'คัมภีร์เวทต้องห้ามแห่งเอเธลการ์ด',
    descriptionEn: 'Recover pages of an ancient forbidden grimoire detailing dimensional ley line manipulation.',
    descriptionTh: 'รวบรวมหน้าคัมภีร์เวทโบราณที่สูญหาย ซึ่งบันทึกศาสตร์แห่งการเปิดประตูมิติกระแสเวท',
    currentStage: 1,
    maxStages: 3,
    stageObjectiveEn: 'Decipher arcane runestones hidden in ancient ruins and grove altars.',
    stageObjectiveTh: 'ถอดรหัสอักขระเวทโบราณที่ซ่อนอยู่ตามแท่นบูชาในป่าลึก',
    rewardXp: 200,
    rewardGold: 100,
    conflictsWithParty: false
  },
  rogue: {
    titleEn: 'Debt of the Black Market Coin',
    titleTh: 'หนี้เลือดเหรียญตลาดมืด',
    descriptionEn: 'Steal the gilded ceremonial dagger from the Cultist Vault to clear your blood bounty with the Syndicate.',
    descriptionTh: 'ขโมยกริชพิธีการทองคำจากคลังลับของลัทธิมืดเพื่อล้างหนี้ค่าหัวกับสมาคมเงามืด',
    currentStage: 1,
    maxStages: 3,
    stageObjectiveEn: 'Keep the heist secret from the guild while searching ancient lockboxes.',
    stageObjectiveTh: 'แอบขโมยกริชโดยไม่ให้สหายในปาร์ตี้รู้ตัวระหว่างสำรวจหีบสมบัติ',
    rewardXp: 220,
    rewardGold: 150,
    conflictsWithParty: true
  },
  ranger: {
    titleEn: 'The White Stag of Aetheria',
    titleTh: 'กวางขาวศักดิ์สิทธิ์แห่งเอเธอร์เรีย',
    descriptionEn: 'Track and protect the legendary White Stag from poachers and corrupted blights.',
    descriptionTh: 'สะกดรอยและปกป้องกวางขาวในตำนานจากกลุ่มนายพรานเถื่อนและสัตว์อสูรต้องสาป',
    currentStage: 1,
    maxStages: 3,
    stageObjectiveEn: 'Follow pristine glowing hoofprints deep into the uncharted canopies.',
    stageObjectiveTh: 'แกะรอยกีบเท้าเรืองแสงลึกเข้าไปในป่าดึกดำบรรพ์ที่ไร้แผนที่',
    rewardXp: 190,
    rewardGold: 110,
    conflictsWithParty: false
  },
  cleric: {
    titleEn: 'Purification of the Defiled Shrine',
    titleTh: 'ชำระล้างศาลเจ้าศักดิ์สิทธิ์ที่แปดเปื้อน',
    descriptionEn: 'Restore the sacred radiant font in the Sunken Citadel to purge the creeping plague.',
    descriptionTh: 'ฟื้นฟูตาน้ำมนต์ศักดิ์สิทธิ์ในซันเคนซิทาเดลเพื่อขจัดโรคระบาดไอพิษทมิฬ',
    currentStage: 1,
    maxStages: 3,
    stageObjectiveEn: 'Consecrate desecrated altars using holy water vials during travels.',
    stageObjectiveTh: 'ทำพิธีเจิมน้ำมนต์ชำระล้างแท่นบูชาที่ถูกทำลายระหว่างการเดินทาง',
    rewardXp: 210,
    rewardGold: 90,
    conflictsWithParty: false
  },
  paladin: {
    titleEn: 'The Vow of the Dawn Sentinel',
    titleTh: 'คำสัตย์สาบานแห่งผู้พิทักษ์รุ่งอรุณ',
    descriptionEn: 'Uphold your solemn oath to protect the weak, never allowing a companion to perish.',
    descriptionTh: 'รักษาคำสัตย์สาบานที่จะปกป้องผู้บริสุทธิ์และไม่ปล่อยให้สหายในปาร์ตี้ต้องล้มลง',
    currentStage: 1,
    maxStages: 3,
    stageObjectiveEn: 'Rescue downed allies or villagers at least 3 times in battle.',
    stageObjectiveTh: 'ช่วยชุบชีวิตเพื่อนร่วมปาร์ตี้หรือปกป้องชาวบ้านอย่างน้อย 3 ครั้งในการต่อสู้',
    rewardXp: 200,
    rewardGold: 120,
    conflictsWithParty: false
  },
  barbarian: {
    titleEn: 'The Trial of the Frostfang Chieftain',
    titleTh: 'บททดสอบเกียรติยศแห่งจ่าฝูงเขี้ยวเหมันต์',
    descriptionEn: 'Slay three apex alpha predators single-handedly to claim your rightful clan leadership.',
    descriptionTh: 'สังหารจ่าฝูงอสูรตัวร้ายด้วยพละกำลังเพื่อทวงคืนตำแหน่งหัวหน้าเผ่าอันชอบธรรม',
    currentStage: 1,
    maxStages: 3,
    stageObjectiveEn: 'Land the final finishing strike against a monster boss.',
    stageObjectiveTh: 'เป็นผู้สังหารปิดฉากบอสอสูรยักษ์ด้วยตนเอง',
    rewardXp: 230,
    rewardGold: 130,
    conflictsWithParty: false
  },
  warlock: {
    titleEn: 'Whispers of the Abyssal Pact',
    titleTh: 'เสียงกระซิบแห่งพันธสัญญาก้นบึ้ง',
    descriptionEn: 'Collect aether shards to feed your otherworldly patron before the binding marks consume your soul.',
    descriptionTh: 'รวบรวมเศษผลึกเอเธอร์เพื่อสังเวยแก่จอมอสูรพันธสัญญา ก่อนที่รอยสักทมิฬจะกัดกินวิญญาณ',
    currentStage: 1,
    maxStages: 3,
    stageObjectiveEn: 'Channel shadow energy during battles to harvest soul resonance.',
    stageObjectiveTh: 'ใช้เวทมืดดูดซับไอวิญญาณในสมรภูมิการต่อสู้',
    rewardXp: 220,
    rewardGold: 140,
    conflictsWithParty: true
  },
  bard: {
    titleEn: 'The Ballad of the Shattered Crown',
    titleTh: 'บทกวีลำนำมงกุฎที่แตกสลาย',
    descriptionEn: 'Compose a realm-uniting masterpiece ballad chronicling the tragic history of Aetheria.',
    descriptionTh: 'ประพันธ์บทเพลงมหากาพย์ที่จะรวบรวมแผ่นดินเป็นหนึ่งเดียว โดยบันทึกประวัติศาสตร์อันยิ่งใหญ่ของเอเธอร์เรีย',
    currentStage: 1,
    maxStages: 3,
    stageObjectiveEn: 'Perform tavern songs and collect oral folk tales from aged village elders.',
    stageObjectiveTh: 'บรรเลงดนตรีในโรงเตี๊ยมและบันทึกตำนานพื้นบ้านจากปากผู้เฒ่า',
    rewardXp: 180,
    rewardGold: 160,
    conflictsWithParty: false
  }
};
