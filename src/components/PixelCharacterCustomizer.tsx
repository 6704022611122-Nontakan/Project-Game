import React, { useEffect } from 'react';
import { Portrait } from './Portrait';
import { PixelCharacterConfig, ExpandedClassId } from '../types/game';
import { PixelCharacterRenderer } from './PixelCharacterRenderer';
import { soundManager } from '../audio/audioManager';
import { Dices, Lock } from 'lucide-react';

interface PixelCharacterCustomizerProps {
  config: PixelCharacterConfig;
  /** The same person with the gear they start with. */
  shown?: PixelCharacterConfig;
  onChange: (newConfig: PixelCharacterConfig) => void;
  language: 'th' | 'en';
  classId?: ExpandedClassId;
}

export const CLASS_WEAPON_PROFICIENCIES: Record<ExpandedClassId, ('sword_shield' | 'torch' | 'bow' | 'dagger' | 'staff_aether' | 'battleaxe')[]> = {
  fighter: ['sword_shield', 'battleaxe', 'torch'],
  wizard: ['staff_aether', 'dagger', 'torch'],
  rogue: ['dagger', 'bow', 'torch'],
  cleric: ['battleaxe', 'sword_shield', 'staff_aether', 'torch'],
  paladin: ['sword_shield', 'battleaxe', 'torch'],
  ranger: ['bow', 'dagger', 'sword_shield', 'torch'],
  barbarian: ['battleaxe', 'sword_shield', 'torch'],
  warlock: ['staff_aether', 'dagger', 'torch'],
  bard: ['dagger', 'bow', 'sword_shield', 'torch']
};

export const PRESET_OPTIONS = [
  { id: 'knight', nameEn: 'Steel Knight', nameTh: 'อัศวินเกราะเหล็ก', icon: '🛡️', held: 'sword_shield', head: 'knight_helm', outfit: 'plate_armor', hair: 'short', skin: '#fed7aa', hairC: '#b45309' },
  { id: 'torchbearer', nameEn: 'Adventurer', nameTh: 'นักสำรวจคบเพลิง', icon: '🔥', held: 'torch', head: 'none', outfit: 'tunic_green', hair: 'short', skin: '#fed7aa', hairC: '#f59e0b' },
  { id: 'ranger', nameEn: 'Forest Ranger', nameTh: 'พรานป่าเสื้อคลุม', icon: '🏹', held: 'bow', head: 'ranger_hood', outfit: 'tunic_green', hair: 'short', skin: '#fef3c7', hairC: '#fef08a' },
  { id: 'rogue', nameEn: 'Shadow Rogue', nameTh: 'จอมโจรมีดสั้น', icon: '🗡️', held: 'dagger', head: 'none', outfit: 'leather_doublet', hair: 'ponytail', skin: '#fed7aa', hairC: '#78350f' },
  { id: 'witch', nameEn: 'Ember Witch', nameTh: 'แม่มดหมวกแดง', icon: '🧙‍♀️', held: 'staff_aether', head: 'witch_hat', outfit: 'mage_robe', hair: 'wild', skin: '#fed7aa', hairC: '#dc2626' },
  { id: 'wizard', nameEn: 'Grand Wizard', nameTh: 'มหาจอมเวทเครายาว', icon: '🔮', held: 'staff_aether', head: 'mage_hat', outfit: 'mage_robe', hair: 'beard_long', skin: '#fed7aa', hairC: '#f1f5f9' },
  { id: 'dwarf', nameEn: 'Mountain Dwarf', nameTh: 'คนแคระขวานยักษ์', icon: '🪓', held: 'battleaxe', head: 'none', outfit: 'plate_armor', hair: 'beard_braided', skin: '#fbcfe8', hairC: '#b91c1c' },
  { id: 'sage', nameEn: 'Elder Sage', nameTh: 'นักปราชญ์ชรา', icon: '📜', held: 'staff_aether', head: 'ranger_hood', outfit: 'mage_robe', hair: 'beard_long', skin: '#fed7aa', hairC: '#94a3b8' },
  { id: 'goblin', nameEn: 'Wild Goblin', nameTh: 'ก็อบลินนักรบ', icon: '🧌', held: 'battleaxe', head: 'none', outfit: 'barbarian_fur', hair: 'wild', skin: '#65a30d', hairC: '#1c1917' }
];

const EYE_COLORS = ['#6a4a2a', '#4a7a9a', '#3a8a5a', '#8a6ac8', '#b03a4a', '#c8a03a'];
const HAIR_STYLES: { id: PixelCharacterConfig['hairStyle']; th: string; en: string }[] = [
  { id: 'short', th: 'สั้น', en: 'Short' }, { id: 'ponytail', th: 'หางม้า', en: 'Ponytail' }, { id: 'wild', th: 'ยุ่งฟู', en: 'Wild' },
  { id: 'beard_long', th: 'เครายาว', en: 'Long beard' }, { id: 'beard_braided', th: 'เคราถัก', en: 'Braided beard' }, { id: 'bald', th: 'ไม่มีผม', en: 'Bald' }
];

export const PixelCharacterCustomizer: React.FC<PixelCharacterCustomizerProps> = ({
  config, shown,
  onChange,
  language,
  classId
}) => {
  const isTh = language === 'th';
  const allowedWeapons = classId ? CLASS_WEAPON_PROFICIENCIES[classId] : undefined;

  // Auto-correct unproficient weapon if class constraint violates
  useEffect(() => {
    if (allowedWeapons && !allowedWeapons.includes(config.heldItem)) {
      onChange({
        ...config,
        heldItem: allowedWeapons[0]
      });
    }
  }, [classId, allowedWeapons]);

  const handleApplyPreset = (p: typeof PRESET_OPTIONS[0]) => {
    soundManager.playClick();
    const validHeld = allowedWeapons && !allowedWeapons.includes(p.held as any)
      ? allowedWeapons[0]
      : (p.held as any);

    onChange({
      ...config,
      presetId: p.id as any,
      heldItem: validHeld,
      headwear: p.head as any,
      outfit: p.outfit as any,
      hairStyle: p.hair as any,
      hairColor: p.hairC,
      skinTone: p.skin
    });
  };

  const handleRandomize = () => {
    soundManager.playDiceRoll();
    const presets = PRESET_OPTIONS;
    const randomPreset = presets[Math.floor(Math.random() * presets.length)];
    const skins = ['#fed7aa', '#ffedd5', '#fef3c7', '#d97706', '#86efac'];
    const hairs = ['#b45309', '#fef08a', '#dc2626', '#1c1917', '#f1f5f9', '#78350f'];

    const validHeld = allowedWeapons
      ? allowedWeapons[Math.floor(Math.random() * allowedWeapons.length)]
      : (randomPreset.held as any);

    onChange({
      ...config,
      soft: Math.random() < 0.5,
      eyes: EYE_COLORS[Math.floor(Math.random() * EYE_COLORS.length)],
      presetId: randomPreset.id as any,
      heldItem: validHeld,
      headwear: randomPreset.head as any,
      outfit: randomPreset.outfit as any,
      hairStyle: randomPreset.hair as any,
      hairColor: hairs[Math.floor(Math.random() * hairs.length)],
      skinTone: skins[Math.floor(Math.random() * skins.length)]
    });
  };

  const skinToneSwatches = [
    { hex: '#fed7aa', label: 'Fair' },
    { hex: '#ffedd5', label: 'Pale' },
    { hex: '#fef3c7', label: 'Golden' },
    { hex: '#d97706', label: 'Sun-tanned' },
    { hex: '#86efac', label: 'Goblin / Orc Green' }
  ];

  const hairColorSwatches = [
    { hex: '#b45309', label: 'Chestnut Brown' },
    { hex: '#fef08a', label: 'Golden Blonde' },
    { hex: '#dc2626', label: 'Fiery Red' },
    { hex: '#1c1917', label: 'Raven Black' },
    { hex: '#f1f5f9', label: 'Silver White' }
  ];

  const allWeapons: { id: 'sword_shield' | 'torch' | 'bow' | 'dagger' | 'staff_aether' | 'battleaxe'; labelEn: string; labelTh: string; icon: string }[] = [
    { id: 'sword_shield', labelEn: 'Sword & Shield', labelTh: 'ดาบ & โล่เหล็ก', icon: '⚔️' },
    { id: 'battleaxe', labelEn: 'Battleaxe', labelTh: 'ขวานศึกยักษ์', icon: '🪓' },
    { id: 'bow', labelEn: 'Longbow', labelTh: 'คันธนูยาว', icon: '🏹' },
    { id: 'dagger', labelEn: 'Twin Daggers', labelTh: 'มีดสั้นลอบสังหาร', icon: '🗡️' },
    { id: 'staff_aether', labelEn: 'Aether Staff', labelTh: 'ไม้เท้าเอเธอร์', icon: '🔮' },
    { id: 'torch', labelEn: 'Torch', labelTh: 'คบเพลิงส่องทาง', icon: '🔥' }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 sm:p-5 pixel-box-wood border-4 border-[#120803] shadow-2xl text-left select-none relative">
      <div className="pixel-rivet absolute top-2 left-2" />
      <div className="pixel-rivet absolute top-2 right-2" />
      <div className="pixel-rivet absolute bottom-2 left-2" />
      <div className="pixel-rivet absolute bottom-2 right-2" />

      {/* LEFT: Live Preview Canvas */}
      <div className="lg:col-span-4 flex flex-col items-center gap-2 p-4 bg-[#140b06] border-2 border-[#452814] relative overflow-hidden">
        <div className="relative z-10 text-center w-full">
          <div className="font-pixel text-[10px] text-amber-400 uppercase tracking-widest mb-1">
            {isTh ? '✦ แสดงผลโมเดลพิกเซล ✦' : '✦ LIVE PIXEL CANVAS ✦'}
          </div>
          <h4 className="text-sm font-bold text-amber-200 font-['Cinzel',serif]">
            {PRESET_OPTIONS.find(p => p.id === config.presetId)?.[isTh ? 'nameTh' : 'nameEn'] || 'Custom Champion'}
          </h4>
        </div>

        {/* Center Character Renderer */}
        <Portrait config={config} size={150} className="my-2" />
        <div className="relative z-10 my-2 flex items-center justify-center p-4 bg-[#0d0603] border-2 border-[#3d1d0c] shadow-inner">
          <PixelCharacterRenderer
            config={shown || config}
            size={110}
            animate={true}
          />
        </div>

        {/* Randomize Button */}
        <div className="relative z-10 w-full mt-4 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={handleRandomize}
            className="pixel-btn-wood flex items-center justify-center gap-2 w-full py-2.5 px-3 text-amber-100 border-2 border-[#120803] text-xs font-bold font-pixel"
          >
            <Dices className="w-4 h-4 text-amber-300" />
            <span>{isTh ? 'สุ่มชุดตัวละคร' : 'Randomize Style'}</span>
          </button>
        </div>
      </div>

      {/* RIGHT: Customization Controls */}
      <div className="lg:col-span-8 space-y-4">
        {/* 1. Quick Archetype Presets */}
        <div>
          <label className="font-pixel text-[11px] text-amber-400 block mb-2 tracking-wide uppercase">
            {isTh ? '1. เลือกต้นแบบคลาสสิก (9 Archetypes จากสติกเกอร์):' : '1. Select Classic Archetype (9 Presets):'}
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
            {PRESET_OPTIONS.map((p) => {
              const active = config.presetId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleApplyPreset(p)}
                  className={`pixel-btn p-2 flex flex-col items-center justify-center text-center transition border-2 border-black ${
                    active
                      ? 'bg-amber-700 text-amber-100 ring-2 ring-amber-300'
                      : 'bg-stone-900/90 text-stone-300 hover:bg-stone-800'
                  }`}
                >
                  <span className="text-xl mb-1">{p.icon}</span>
                  <span className="text-[10px] font-bold line-clamp-1">
                    {isTh ? p.nameTh : p.nameEn}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Headgear & Hat Selection */}
        <div>
          <label className="font-pixel text-[11px] text-amber-400 block mb-2 tracking-wide uppercase">
            {isTh ? '2. สวมหมวกและเครื่องประดับศีรษะ (Headwear):' : '2. Headwear & Helmets:'}
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
            {[
              { id: 'none', labelEn: 'No Helmet', labelTh: 'ไม่สวมหมวก', icon: '👤' },
              { id: 'knight_helm', labelEn: 'Greathelm', labelTh: 'เกราะหมวกเหล็ก', icon: '🛡️' },
              { id: 'mage_hat', labelEn: 'Wizard Hat', labelTh: 'หมวกจอมเวทฟ้า', icon: '🔮' },
              { id: 'witch_hat', labelEn: 'Witch Hat', labelTh: 'หมวกแม่มดแดง', icon: '🧙‍♀️' },
              { id: 'ranger_hood', labelEn: 'Archer Hood', labelTh: 'ฮู้ดพรานป่า', icon: '🏹' },
              { id: 'crown', labelEn: 'Gold Crown', labelTh: 'มงกุฎทองคำ', icon: '👑' }
            ].map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => { soundManager.playClick(); onChange({ ...config, headwear: h.id as any }); }}
                className={`pixel-btn p-2 text-center border-2 border-black transition ${
                  config.headwear === h.id ? 'bg-amber-700 text-amber-100 ring-2 ring-amber-300' : 'bg-stone-900 text-stone-300 hover:bg-stone-800'
                }`}
              >
                <div className="text-base">{h.icon}</div>
                <div className="text-[10px] mt-0.5 font-semibold line-clamp-1">{isTh ? h.labelTh : h.labelEn}</div>
              </button>
            ))}
          </div>
        </div>

        {/* 3. Held Gear / Weapons (LOCKED by Class Proficiency!) */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="font-pixel text-[11px] text-amber-400 block tracking-wide uppercase">
              {isTh ? '3. อาวุธในมือ (ล็อคตามความชำนาญของอาชีพ):' : '3. Held Weapon (Locked by Class Proficiency):'}
            </label>
            {classId && (
              <span className="text-[10px] text-amber-300 font-mono">
                Class: {classId.toUpperCase()}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
            {allWeapons.map((w) => {
              const isProficient = !allowedWeapons || allowedWeapons.includes(w.id);
              const isSelected = config.heldItem === w.id;

              if (!isProficient) {
                return (
                  <div
                    key={w.id}
                    title={isTh ? 'อาชีพนี้ไม่ชำนาญการใช้อาวุธชนิดนี้ตามกฎ RPG' : 'Weapon not proficient for this class'}
                    className="p-2 text-center border-2 border-stone-800 bg-stone-950/70 text-stone-600 cursor-not-allowed opacity-50 relative flex flex-col items-center justify-center"
                  >
                    <div className="absolute top-1 right-1 text-red-500">
                      <Lock className="w-3 h-3" />
                    </div>
                    <div className="text-base grayscale">{w.icon}</div>
                    <div className="text-[9px] mt-0.5 font-semibold line-clamp-1 line-through">{isTh ? w.labelTh : w.labelEn}</div>
                  </div>
                );
              }

              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => { soundManager.playClick(); onChange({ ...config, heldItem: w.id }); }}
                  className={`pixel-btn p-2 text-center border-2 border-black transition ${
                    isSelected ? 'bg-amber-700 text-amber-100 ring-2 ring-amber-300' : 'bg-stone-900 text-stone-300 hover:bg-stone-800'
                  }`}
                >
                  <div className="text-base">{w.icon}</div>
                  <div className="text-[10px] mt-0.5 font-semibold line-clamp-1">{isTh ? w.labelTh : w.labelEn}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Outfit / Armor */}
        <div>
          <label className="font-pixel text-[11px] text-amber-400 block mb-2 tracking-wide uppercase">
            {isTh ? '4. เครื่องแต่งกายและเกราะ (Armor & Outfit):' : '4. Armor & Outfit:'}
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {[
              { id: 'plate_armor', labelEn: 'Knight Plate', labelTh: 'เกราะเหล็กอัศวิน', icon: '🛡️' },
              { id: 'tunic_green', labelEn: 'Explorer Tunic', labelTh: 'ชุดทูนิคสีเขียว', icon: '🍃' },
              { id: 'mage_robe', labelEn: 'Arcane Robe', labelTh: 'ชุดคลุมจอมเวท', icon: '✨' },
              { id: 'leather_doublet', labelEn: 'Leather Armor', labelTh: 'เกราะหนังเบา', icon: '🥋' },
              { id: 'barbarian_fur', labelEn: 'Barbarian Fur', labelTh: 'สายรัดคนเถื่อน', icon: '🐺' }
            ].map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => { soundManager.playClick(); onChange({ ...config, outfit: o.id as any }); }}
                className={`pixel-btn p-2 text-center border-2 border-black transition ${
                  config.outfit === o.id ? 'bg-amber-700 text-amber-100 ring-2 ring-amber-300' : 'bg-stone-900 text-stone-300 hover:bg-stone-800'
                }`}
              >
                <div className="text-base">{o.icon}</div>
                <div className="text-[10px] mt-0.5 font-semibold line-clamp-1">{isTh ? o.labelTh : o.labelEn}</div>
              </button>
            ))}
          </div>
        </div>

        {/* 5. Palette (Skin & Hair Color) */}
        {/* Hair and face */}
        <div>
          <span className="text-sm text-amber-300 block mb-2">{isTh ? 'ทรงผมและเครา' : 'Hair and beard'}</span>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {HAIR_STYLES.map(h => (
              <button key={h.id} type="button" aria-pressed={config.hairStyle === h.id}
                onClick={() => { soundManager.playClick(); onChange({ ...config, hairStyle: h.id }); }}
                className={`py-2 px-1 border-2 text-xs cursor-pointer ${config.hairStyle === h.id ? 'bg-amber-600 text-stone-950 border-amber-300 font-bold' : 'bg-[#140b06] text-stone-200 border-[#452814] hover:border-amber-500'}`}>
                {isTh ? h.th : h.en}
              </button>
            ))}
          </div>
          {config.headwear !== 'none' && <p className="text-xs text-stone-300 mt-1.5">{isTh ? 'หมวกบางแบบจะบังทรงผม' : 'Some headgear hides the hair'}</p>}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <span className="text-sm text-amber-300 block mb-2">{isTh ? 'โครงหน้า' : 'Face'}</span>
            <div className="grid grid-cols-2 gap-2">
              {[false, true].map(soft => (
                <button key={String(soft)} type="button" aria-pressed={!!config.soft === soft}
                  onClick={() => { soundManager.playClick(); onChange({ ...config, soft }); }}
                  className={`py-2 border-2 text-xs cursor-pointer ${!!config.soft === soft ? 'bg-amber-600 text-stone-950 border-amber-300 font-bold' : 'bg-[#140b06] text-stone-200 border-[#452814] hover:border-amber-500'}`}>
                  {soft ? (isTh ? 'ละมุน' : 'Soft') : (isTh ? 'คมเข้ม' : 'Sharp')}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="text-sm text-amber-300 block mb-2">{isTh ? 'สีตา' : 'Eyes'}</span>
            <div className="flex items-center gap-2">
              {EYE_COLORS.map(c => (
                <button key={c} type="button" aria-label={c} aria-pressed={config.eyes === c}
                  onClick={() => { soundManager.playClick(); onChange({ ...config, eyes: c }); }}
                  style={{ backgroundColor: c }}
                  className={`w-7 h-7 border-2 border-black cursor-pointer ${config.eyes === c ? 'ring-2 ring-amber-400 scale-110' : ''}`} />
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          {/* Skin Tone */}
          <div>
            <label className="font-pixel text-[11px] text-amber-400 block mb-2 uppercase">
              {isTh ? 'โทนสีผิว (Skin Tone):' : 'Skin Tone:'}
            </label>
            <div className="flex items-center gap-2">
              {skinToneSwatches.map((s) => (
                <button
                  key={s.hex}
                  type="button"
                  onClick={() => { soundManager.playClick(); onChange({ ...config, skinTone: s.hex }); }}
                  style={{ backgroundColor: s.hex }}
                  title={s.label}
                  className={`w-7 h-7 border-2 border-black transition-transform ${
                    config.skinTone === s.hex ? 'scale-125 ring-2 ring-amber-400 shadow-md' : 'hover:scale-110'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Hair Color */}
          <div>
            <label className="font-pixel text-[11px] text-amber-400 block mb-2 uppercase">
              {isTh ? 'สีผม / เครา (Hair Color):' : 'Hair & Beard Color:'}
            </label>
            <div className="flex items-center gap-2">
              {hairColorSwatches.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => { soundManager.playClick(); onChange({ ...config, hairColor: c.hex }); }}
                  style={{ backgroundColor: c.hex }}
                  title={c.label}
                  className={`w-7 h-7 border-2 border-black transition-transform ${
                    config.hairColor === c.hex ? 'scale-125 ring-2 ring-amber-400 shadow-md' : 'hover:scale-110'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
