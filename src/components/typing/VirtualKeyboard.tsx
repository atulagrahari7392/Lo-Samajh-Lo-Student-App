import React from 'react';

interface VirtualKeyboardProps {
  activeChar?: string;
  layout?: 'QWERTY' | 'MANGAL' | 'KRUTIDEV' | string;
  className?: string;
}

// -----------------------------------------------------------------
// Complete Hindi Mangal (Inscript) Mapping
// -----------------------------------------------------------------
const MANGAL_KEY_MAP: Record<string, { char: string; shift?: boolean }> = {
  // Unshifted
  '`': { char: '़' },
  '1': { char: '१' },
  '2': { char: '२' },
  '3': { char: '३' },
  '4': { char: '४' },
  '5': { char: '५' },
  '6': { char: '६' },
  '7': { char: '७' },
  '8': { char: '८' },
  '9': { char: '९' },
  '0': { char: '०' },
  q: { char: 'ौ' },
  w: { char: 'ै' },
  e: { char: 'ा' },
  r: { char: 'ी' },
  t: { char: 'ू' },
  y: { char: 'ब' },
  u: { char: 'ह' },
  i: { char: 'ग' },
  o: { char: 'द' },
  p: { char: 'ज' },
  '[': { char: 'ड' },
  ']': { char: '़' },
  a: { char: 'ो' },
  s: { char: 'े' },
  d: { char: '्' },
  f: { char: 'ि' },
  g: { char: 'ु' },
  h: { char: 'प' },
  j: { char: 'र' },
  k: { char: 'क' },
  l: { char: 'त' },
  ';': { char: 'च' },
  "'": { char: 'ट' },
  z: { char: 'ॆ' },
  x: { char: 'ं' },
  c: { char: 'म' },
  v: { char: 'न' },
  b: { char: 'व' },
  n: { char: 'ल' },
  m: { char: 'स' },
  ',': { char: 'श' },
  '.': { char: 'ष' },
  '/': { char: 'य' },

  // Shifted
  Q: { char: 'औ', shift: true },
  W: { char: 'ऐ', shift: true },
  E: { char: 'आ', shift: true },
  R: { char: 'ई', shift: true },
  T: { char: 'ऊ', shift: true },
  Y: { char: 'भ', shift: true },
  U: { char: 'ङ', shift: true },
  I: { char: 'घ', shift: true },
  O: { char: 'ध', shift: true },
  P: { char: 'झ', shift: true },
  '{': { char: 'ढ', shift: true },
  '}': { char: 'ञ', shift: true },
  A: { char: 'ओ', shift: true },
  S: { char: 'ए', shift: true },
  D: { char: 'अ', shift: true },
  F: { char: 'इ', shift: true },
  G: { char: 'उ', shift: true },
  H: { char: 'फ', shift: true },
  J: { char: 'ऱ', shift: true },
  K: { char: 'ख', shift: true },
  L: { char: 'थ', shift: true },
  ':': { char: 'छ', shift: true },
  '"': { char: 'ठ', shift: true },
  X: { char: 'ँ', shift: true },
  C: { char: 'ण', shift: true },
  N: { char: 'ळ', shift: true },
  M: { char: 'श', shift: true },
  '<': { char: 'ष', shift: true },
  '>': { char: '।', shift: true },
};

// -----------------------------------------------------------------
// Complete Hindi Krutidev 010 (Remington GAIL) Mapping
// -----------------------------------------------------------------
const KRUTIDEV_KEY_MAP: Record<string, { char: string; shift?: boolean }> = {
  // Unshifted
  q: { char: 'ु' },
  w: { char: 'ू' },
  e: { char: 'म' },
  r: { char: 'त' },
  t: { char: 'ज' },
  y: { char: 'ल' },
  u: { char: 'न' },
  i: { char: 'प' },
  o: { char: 'व' },
  p: { char: 'च' },
  '[': { char: 'ख्' },
  a: { char: 'ं' },
  s: { char: 'े' },
  d: { char: 'क' },
  f: { char: 'ि' },
  g: { char: 'ह' },
  h: { char: 'ी' },
  j: { char: 'र' },
  k: { char: 'ा' },
  l: { char: 'स' },
  ';': { char: 'य' },
  "'": { char: 'श' },
  z: { char: '्र' },
  x: { char: 'ग' },
  c: { char: 'ब' },
  v: { char: 'अ' },
  b: { char: 'इ' },
  n: { char: 'द' },
  m: { char: 'उ' },

  // Shifted
  Q: { char: 'फ', shift: true },
  W: { char: 'ँ', shift: true },
  E: { char: 'म्', shift: true },
  R: { char: 'त्', shift: true },
  T: { char: 'ज्', shift: true },
  Y: { char: 'ल्', shift: true },
  U: { char: 'न्', shift: true },
  I: { char: 'प्', shift: true },
  O: { char: 'व्', shift: true },
  P: { char: 'च्', shift: true },
  A: { char: '।', shift: true },
  S: { char: 'ै', shift: true },
  D: { char: 'क्', shift: true },
  F: { char: 'थ्', shift: true },
  G: { char: 'ळ', shift: true },
  H: { char: 'भ', shift: true },
  J: { char: 'ऋ', shift: true },
  K: { char: 'ज्ञ', shift: true },
  L: { char: 'रू', shift: true },
  ':': { char: 'रू', shift: true },
  '"': { char: 'ष्', shift: true },
  X: { char: 'ग्', shift: true },
  C: { char: 'ब्', shift: true },
  V: { char: 'ट', shift: true },
  B: { char: 'ठ', shift: true },
  N: { char: 'ध्', shift: true },
  M: { char: 'ड', shift: true },
};

export const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({
  activeChar = '',
  layout = 'QWERTY',
  className = '',
}) => {
  const normalizedLayout = (layout || '').toUpperCase();
  const isKrutidev = normalizedLayout.includes('KRUTI') || normalizedLayout.includes('REMINGTON');
  const isMangal = normalizedLayout.includes('MANGAL') || normalizedLayout.includes('INSCRIPT') || (!isKrutidev && normalizedLayout.includes('HINDI'));
  const isHindiLayout = isMangal || isKrutidev;

  // Keyboard Rows definition (Standard QWERTY physical keys)
  const qwertyRows = [
    ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'Backspace'],
    ['Tab', 'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\'],
    ['Caps', 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'", 'Enter'],
    ['Shift', 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/', 'Shift'],
    ['Ctrl', 'Alt', 'Space', 'Alt', 'Ctrl'],
  ];

  // Resolve target physical key and shift requirement
  let targetPhysicalKey = '';
  let requiresShift = false;

  if (activeChar === ' ' || activeChar === '␣') {
    targetPhysicalKey = 'Space';
  } else if (!isHindiLayout) {
    targetPhysicalKey = activeChar.toLowerCase();
    if (activeChar >= 'A' && activeChar <= 'Z') {
      requiresShift = true;
    }
  } else {
    // Reverse lookup in Hindi map
    const map = isKrutidev ? KRUTIDEV_KEY_MAP : MANGAL_KEY_MAP;
    for (const [key, val] of Object.entries(map)) {
      if (val.char === activeChar) {
        targetPhysicalKey = key.toLowerCase();
        requiresShift = Boolean(val.shift);
        break;
      }
    }
    // Fallback if not found directly
    if (!targetPhysicalKey) {
      targetPhysicalKey = activeChar.toLowerCase();
    }
  }

  // Finger assignment & color coding
  const getFingerDetails = (physKey: string) => {
    const k = physKey.toLowerCase();
    if (['1', 'q', 'a', 'z', '`', 'tab', 'caps'].includes(k)) {
      return { id: 'LP', name: 'Left Pinky', hindiName: 'बाएं हाथ की कनिष्ठिका', color: 'bg-rose-500 text-white', border: 'border-rose-400' };
    }
    if (['2', 'w', 's', 'x'].includes(k)) {
      return { id: 'LR', name: 'Left Ring', hindiName: 'बाएं हाथ की अनामिका', color: 'bg-amber-500 text-slate-950', border: 'border-amber-400' };
    }
    if (['3', 'e', 'd', 'c'].includes(k)) {
      return { id: 'LM', name: 'Left Middle', hindiName: 'बाएं हाथ की मध्यमा', color: 'bg-emerald-500 text-slate-950', border: 'border-emerald-400' };
    }
    if (['4', '5', 'r', 't', 'f', 'g', 'v', 'b'].includes(k)) {
      return { id: 'LI', name: 'Left Index', hindiName: 'बाएं हाथ की तर्जनी', color: 'bg-blue-500 text-white', border: 'border-blue-400' };
    }
    if (k === 'space') {
      return { id: 'TH', name: 'Thumb', hindiName: 'अंगूठा (Spacebar)', color: 'bg-purple-500 text-white', border: 'border-purple-400' };
    }
    if (['6', '7', 'y', 'u', 'h', 'j', 'n', 'm'].includes(k)) {
      return { id: 'RI', name: 'Right Index', hindiName: 'दाएं हाथ की तर्जनी', color: 'bg-blue-500 text-white', border: 'border-blue-400' };
    }
    if (['8', 'i', 'k', ','].includes(k)) {
      return { id: 'RM', name: 'Right Middle', hindiName: 'दाएं हाथ की मध्यमा', color: 'bg-emerald-500 text-slate-950', border: 'border-emerald-400' };
    }
    if (['9', 'o', 'l', '.'].includes(k)) {
      return { id: 'RR', name: 'Right Ring', hindiName: 'दाएं हाथ की अनामिका', color: 'bg-amber-500 text-slate-950', border: 'border-amber-400' };
    }
    if (['0', '-', '=', 'p', '[', ']', '\\', ';', "'", '/', 'enter', 'backspace'].includes(k)) {
      return { id: 'RP', name: 'Right Pinky', hindiName: 'दाएं हाथ की कनिष्ठिका', color: 'bg-rose-500 text-white', border: 'border-rose-400' };
    }
    return { id: 'HOME', name: 'Rest on Home Row', hindiName: 'होम रो (ASDF JKL;)', color: 'bg-slate-700 text-slate-300', border: 'border-slate-600' };
  };

  const finger = getFingerDetails(targetPhysicalKey || 'space');

  // Check if a specific virtual key is active
  const isKeyActive = (key: string) => {
    if (key === 'Space' && targetPhysicalKey === 'Space') return true;
    if (key.toLowerCase() === targetPhysicalKey.toLowerCase()) return true;
    if (key === 'Shift' && requiresShift) return true;
    return false;
  };

  // Get Hindi character for a physical keycap
  const getHindiKeyChar = (key: string) => {
    if (!isHindiLayout) return null;
    const k = key.toLowerCase();
    if (isKrutidev) return KRUTIDEV_KEY_MAP[k]?.char || null;
    return MANGAL_KEY_MAP[k]?.char || null;
  };

  return (
    <div className={`bg-slate-950 text-slate-100 p-4 sm:p-6 rounded-3xl border border-slate-800 shadow-2xl space-y-4 select-none ${className}`}>
      {/* ------------------------------------------------------------- */}
      {/* 1. TOP SUB-KEY HINT BANNER (Spec 3 - Easy Learning Guide) */}
      {/* ------------------------------------------------------------- */}
      <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3 shadow-inner">
        {/* Left: Layout Indicator */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-400">Layout:</span>
          <span className="px-3 py-1 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/30 font-black text-xs">
            {isMangal ? 'Hindi Mangal (Inscript Unicode)' : isKrutidev ? 'Hindi Krutidev 010 (Remington)' : 'English Touch Typing (QWERTY)'}
          </span>
        </div>

        {/* Center: Prominent Sub-Key Hint for Beginners */}
        {activeChar && (
          <div className="flex items-center gap-2.5 bg-slate-950 border border-indigo-500/40 px-3.5 py-1.5 rounded-2xl shadow-sm">
            <span className="text-xs text-slate-400 font-semibold">Target Character:</span>
            <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500 text-slate-950 font-black text-base shadow-sm">
              {activeChar === ' ' ? '␣ Spacebar' : activeChar}
            </span>

            {isHindiLayout && targetPhysicalKey && targetPhysicalKey !== 'Space' && (
              <div className="flex items-center gap-1.5 pl-2 border-l border-slate-800 text-xs">
                <span className="text-amber-300 font-bold">Physical Key:</span>
                <kbd className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-mono font-black text-sm shadow-sm border border-indigo-400">
                  {requiresShift ? `Shift + ${targetPhysicalKey.toUpperCase()}` : targetPhysicalKey.toUpperCase()}
                </kbd>
                <span className="text-slate-400 text-[11px] hidden sm:inline">
                  ➔ produces '{activeChar}'
                </span>
              </div>
            )}
          </div>
        )}

        {/* Right: Finger Callout */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-400">Finger:</span>
          <span className={`px-3 py-1 rounded-xl text-xs font-extrabold shadow-sm ${finger.color}`}>
            {finger.name} ({finger.hindiName.split(' ')[0]})
          </span>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 2. INTERACTIVE 10-FINGER VISUAL POSITIONING BAR */}
      {/* ------------------------------------------------------------- */}
      <div className="flex items-center justify-between gap-1 text-[11px] font-bold text-slate-400 px-2 py-1 bg-slate-900/40 rounded-xl border border-slate-800/80 overflow-x-auto">
        {/* Left Hand: Pinky, Ring, Middle, Index, Thumb */}
        <div className="flex items-center gap-1">
          <span className="text-[10px] text-slate-500 uppercase mr-1">Left Hand:</span>
          <span className={`px-2 py-0.5 rounded-md transition-all ${finger.id === 'LP' ? 'bg-rose-500 text-white font-black scale-105 ring-2 ring-white' : 'bg-slate-800 text-slate-400'}`}>
            Pinky (कनिष्ठिका)
          </span>
          <span className={`px-2 py-0.5 rounded-md transition-all ${finger.id === 'LR' ? 'bg-amber-500 text-slate-950 font-black scale-105 ring-2 ring-white' : 'bg-slate-800 text-slate-400'}`}>
            Ring (अनामिका)
          </span>
          <span className={`px-2 py-0.5 rounded-md transition-all ${finger.id === 'LM' ? 'bg-emerald-500 text-slate-950 font-black scale-105 ring-2 ring-white' : 'bg-slate-800 text-slate-400'}`}>
            Middle (मध्यमा)
          </span>
          <span className={`px-2 py-0.5 rounded-md transition-all ${finger.id === 'LI' ? 'bg-blue-500 text-white font-black scale-105 ring-2 ring-white' : 'bg-slate-800 text-slate-400'}`}>
            Index (तर्जनी)
          </span>
        </div>

        {/* Center: Thumb for Spacebar */}
        <span className={`px-2.5 py-0.5 rounded-md transition-all ${finger.id === 'TH' ? 'bg-purple-500 text-white font-black scale-105 ring-2 ring-white' : 'bg-slate-800 text-slate-400'}`}>
          Thumb (अंगूठा)
        </span>

        {/* Right Hand: Index, Middle, Ring, Pinky */}
        <div className="flex items-center gap-1">
          <span className={`px-2 py-0.5 rounded-md transition-all ${finger.id === 'RI' ? 'bg-blue-500 text-white font-black scale-105 ring-2 ring-white' : 'bg-slate-800 text-slate-400'}`}>
            Index (तर्जनी)
          </span>
          <span className={`px-2 py-0.5 rounded-md transition-all ${finger.id === 'RM' ? 'bg-emerald-500 text-slate-950 font-black scale-105 ring-2 ring-white' : 'bg-slate-800 text-slate-400'}`}>
            Middle (मध्यमा)
          </span>
          <span className={`px-2 py-0.5 rounded-md transition-all ${finger.id === 'RR' ? 'bg-amber-500 text-slate-950 font-black scale-105 ring-2 ring-white' : 'bg-slate-800 text-slate-400'}`}>
            Ring (अनामिका)
          </span>
          <span className={`px-2 py-0.5 rounded-md transition-all ${finger.id === 'RP' ? 'bg-rose-500 text-white font-black scale-105 ring-2 ring-white' : 'bg-slate-800 text-slate-400'}`}>
            Pinky (कनिष्ठिका)
          </span>
          <span className="text-[10px] text-slate-500 uppercase ml-1">Right Hand</span>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 3. VIRTUAL KEYBOARD GRID WITH DUAL ENG + HINDI KEYCAPS */}
      {/* ------------------------------------------------------------- */}
      <div className="space-y-1.5 overflow-x-auto pb-1 pt-1">
        {qwertyRows.map((row, rIdx) => (
          <div key={rIdx} className="flex justify-center gap-1 sm:gap-1.5 min-w-[580px]">
            {row.map((key, kIdx) => {
              const active = isKeyActive(key);
              const isHomeBump = ['f', 'j'].includes(key.toLowerCase());
              const isSpecial = ['Backspace', 'Tab', 'Caps', 'Enter', 'Shift', 'Ctrl', 'Alt'].includes(key);
              const isSpace = key === 'Space';
              const hindiChar = getHindiKeyChar(key);

              return (
                <div
                  key={`${key}-${kIdx}`}
                  className={`relative flex flex-col items-center justify-center rounded-xl font-bold transition-all duration-150 ${
                    isSpace
                      ? 'w-48 sm:w-64 h-11'
                      : isSpecial
                      ? 'px-2.5 sm:px-4 h-11 text-xs'
                      : 'w-9 sm:w-12 h-11 text-xs sm:text-sm'
                  } ${
                    active
                      ? 'bg-gradient-to-b from-emerald-400 to-emerald-500 text-slate-950 shadow-xl shadow-emerald-500/40 scale-105 ring-2 ring-white z-20 font-black'
                      : 'bg-slate-900/90 text-slate-200 border border-slate-800 hover:bg-slate-800 hover:border-slate-700'
                  }`}
                >
                  {/* Physical English Key */}
                  <span className={`leading-none ${active ? 'text-slate-950 font-black' : 'text-slate-200'}`}>
                    {key === 'Space' ? '— Spacebar —' : key.toUpperCase()}
                  </span>

                  {/* Hindi Sub-Key Mapping Hint */}
                  {hindiChar && (
                    <span
                      className={`text-[11px] font-bold leading-none mt-0.5 ${
                        active ? 'text-slate-950 font-black' : 'text-amber-400'
                      }`}
                    >
                      {hindiChar}
                    </span>
                  )}

                  {/* Home Row Marker bumps on F and J */}
                  {isHomeBump && !active && (
                    <span className="absolute bottom-1 w-2.5 h-0.5 rounded-full bg-slate-400/80" />
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

export default VirtualKeyboard;
