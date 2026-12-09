import React, { useEffect, useState } from 'react';
import { formatImageUrl } from '../../utils/image';

export type ExamPresetKey =
  | 'railway'
  | 'ssc'
  | 'up-police'
  | 'bssc'
  | 'banking'
  | 'teaching'
  | 'defence'
  | 'upsc'
  | 'pet'
  | 'default';

export interface ExamLogoPreset {
  key: ExamPresetKey;
  label: string;
  shortCode: string;
  keywords: string[];
  topBarGradient: string;
  iconContainerClass: string;
  badgeClass: string;
  accentTextClass: string;
  ringClass: string;
}

export const PRESET_PREFIX = 'preset:';

export const EXAM_LOGO_PRESETS: ExamLogoPreset[] = [
  {
    key: 'railway',
    label: 'Railway / RRB',
    shortCode: 'RRB',
    keywords: ['rrb', 'railway', 'ntpc', 'group d', 'alp', 'rpf', 'technician'],
    topBarGradient: 'from-rose-500 via-red-500 to-orange-500',
    iconContainerClass: 'bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-rose-500/25',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    accentTextClass: 'text-rose-600',
    ringClass: 'ring-rose-200',
  },
  {
    key: 'ssc',
    label: 'SSC Exams',
    shortCode: 'SSC',
    keywords: ['ssc', 'cgl', 'chsl', 'mts', 'cpo', 'steno', 'ssc gd'],
    topBarGradient: 'from-indigo-500 via-blue-600 to-cyan-500',
    iconContainerClass: 'bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-indigo-500/25',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    accentTextClass: 'text-indigo-600',
    ringClass: 'ring-indigo-200',
  },
  {
    key: 'up-police',
    label: 'UP Police',
    shortCode: 'UPP',
    keywords: ['up police', 'upp', 'asi', 'constable', 'upsi', 'up si', 'police'],
    topBarGradient: 'from-blue-700 via-slate-800 to-amber-500',
    iconContainerClass: 'bg-gradient-to-br from-slate-800 to-blue-800 text-amber-300 shadow-slate-700/25',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
    accentTextClass: 'text-blue-700',
    ringClass: 'ring-blue-200',
  },
  {
    key: 'bssc',
    label: 'BSSC / State Exams',
    shortCode: 'BSSC',
    keywords: ['bssc', 'bpsc', 'bihar', 'state psc', 'daroga', 'pcs'],
    topBarGradient: 'from-emerald-500 via-teal-500 to-cyan-500',
    iconContainerClass: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-emerald-500/25',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    accentTextClass: 'text-emerald-600',
    ringClass: 'ring-emerald-200',
  },
  {
    key: 'banking',
    label: 'Banking / IBPS',
    shortCode: 'BANK',
    keywords: ['bank', 'ibps', 'sbi', 'rbi', 'nabard', 'clerk', 'po'],
    topBarGradient: 'from-sky-500 via-cyan-500 to-blue-600',
    iconContainerClass: 'bg-gradient-to-br from-sky-500 to-cyan-600 text-white shadow-sky-500/25',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    accentTextClass: 'text-sky-600',
    ringClass: 'ring-sky-200',
  },
  {
    key: 'teaching',
    label: 'Teaching / TET',
    shortCode: 'TET',
    keywords: ['tet', 'ctet', 'uptet', 'stet', 'teaching', 'kvs', 'dsssb', 'b.ed'],
    topBarGradient: 'from-purple-500 via-violet-500 to-fuchsia-500',
    iconContainerClass: 'bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-violet-500/25',
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
    accentTextClass: 'text-purple-600',
    ringClass: 'ring-purple-200',
  },
  {
    key: 'defence',
    label: 'Defence / NDA',
    shortCode: 'DEF',
    keywords: ['defence', 'defense', 'nda', 'cds', 'afcat', 'agniveer', 'army', 'navy', 'airforce'],
    topBarGradient: 'from-emerald-700 via-green-700 to-amber-500',
    iconContainerClass: 'bg-gradient-to-br from-emerald-700 to-slate-800 text-amber-300 shadow-emerald-800/25',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    accentTextClass: 'text-emerald-700',
    ringClass: 'ring-emerald-200',
  },
  {
    key: 'upsc',
    label: 'UPSC / Civil',
    shortCode: 'UPSC',
    keywords: ['upsc', 'ias', 'ips', 'civil services', 'csat', 'epfo'],
    topBarGradient: 'from-amber-500 via-orange-500 to-rose-500',
    iconContainerClass: 'bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-amber-500/25',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    accentTextClass: 'text-amber-600',
    ringClass: 'ring-amber-200',
  },
  {
    key: 'pet',
    label: 'UPSSSC PET',
    shortCode: 'PET',
    keywords: ['upsssc', 'pet', 'lekhpal', 'vdo', 'junior assistant'],
    topBarGradient: 'from-pink-500 via-rose-500 to-amber-500',
    iconContainerClass: 'bg-gradient-to-br from-pink-500 to-rose-600 text-white shadow-pink-500/25',
    badgeClass: 'bg-pink-50 text-pink-700 border-pink-200',
    accentTextClass: 'text-pink-600',
    ringClass: 'ring-pink-200',
  },
];

const DEFAULT_PRESET: ExamLogoPreset = {
  key: 'default',
  label: 'Mock Test Series',
  shortCode: 'TEST',
  keywords: [],
  topBarGradient: 'from-cyan-500 via-blue-500 to-indigo-500',
  iconContainerClass: 'bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-cyan-500/25',
  badgeClass: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  accentTextClass: 'text-cyan-600',
  ringClass: 'ring-cyan-200',
};

export function makePresetThumbnail(key: ExamPresetKey): string {
  return `${PRESET_PREFIX}${key}`;
}

export function getPresetKeyFromThumbnail(thumbnail?: string | null): ExamPresetKey | null {
  if (!thumbnail) return null;
  const trimmed = thumbnail.trim();
  if (!trimmed.startsWith(PRESET_PREFIX)) return null;
  const key = trimmed.slice(PRESET_PREFIX.length) as ExamPresetKey;
  if (key === 'default') return 'default';
  return EXAM_LOGO_PRESETS.some((p) => p.key === key) ? key : null;
}

export function inferPresetKey(examCategory?: string | null, title?: string | null): ExamPresetKey {
  const haystack = `${examCategory || ''} ${title || ''}`.toLowerCase();
  for (const preset of EXAM_LOGO_PRESETS) {
    if (preset.keywords.some((kw) => haystack.includes(kw))) {
      return preset.key;
    }
  }
  return 'default';
}

export function getExamSeriesTheme(
  examCategory?: string | null,
  title?: string | null,
  thumbnail?: string | null
): ExamLogoPreset {
  const explicitKey = getPresetKeyFromThumbnail(thumbnail);
  const resolvedKey = explicitKey || inferPresetKey(examCategory, title);
  return EXAM_LOGO_PRESETS.find((p) => p.key === resolvedKey) || DEFAULT_PRESET;
}

function PresetVectorEmblem({ presetKey, className = 'w-6 h-6' }: { presetKey: ExamPresetKey; className?: string }) {
  switch (presetKey) {
    case 'railway':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="6" y="3" width="12" height="13" rx="3" stroke="currentColor" strokeWidth="1.9" />
          <path d="M6 10H18" stroke="currentColor" strokeWidth="1.7" />
          <circle cx="9.2" cy="13.2" r="1.1" fill="currentColor" />
          <circle cx="14.8" cy="13.2" r="1.1" fill="currentColor" />
          <path d="M9 16L6.5 20.5M15 16L17.5 20.5M8 19H16" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );
    case 'ssc':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 3L4 7V9H20V7L12 3Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M6 9V17M10 9V17M14 9V17M18 9V17" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M4 20H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'up-police':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 2.8L19 5.5V11.3C19 15.9 15.9 19.8 12 21.2C8.1 19.8 5 15.9 5 11.3V5.5L12 2.8Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M12 7.2L13.3 9.9L16.2 10.3L14.1 12.3L14.6 15.2L12 13.8L9.4 15.2L9.9 12.3L7.8 10.3L10.7 9.9L12 7.2Z"
            fill="currentColor"
          />
        </svg>
      );
    case 'bssc':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.8" />
          <path d="M12 6.5V17.5M8.5 9.5H15.5M8.5 14.5H15.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'banking':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3.5" y="6" width="17" height="13" rx="2.5" stroke="currentColor" strokeWidth="1.9" />
          <path d="M9 10H15M9 13H13.5M10.5 10C12.2 10 13 11 13 12C13 13 12.2 13.8 10.5 13.8L14 16.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'teaching':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 4L3 8.5L12 13L21 8.5L12 4Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M6.5 11.2V16C6.5 17.7 9 19.2 12 19.2C15 19.2 17.5 17.7 17.5 16V11.2" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M20 9.5V15.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'defence':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 3L18.5 6V12C18.5 16.1 15.6 19.4 12 21C8.4 19.4 5.5 16.1 5.5 12V6L12 3Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path d="M8.5 12L12 8.5L15.5 12M8.5 15.2L12 11.7L15.5 15.2" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'upsc':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.9" />
          <circle cx="12" cy="12" r="2.2" stroke="currentColor" strokeWidth="1.8" />
          <path d="M12 4V9.5M12 14.5V20M4 12H9.5M14.5 12H20M6.4 6.4L10.2 10.2M13.8 13.8L17.6 17.6M17.6 6.4L13.8 10.2M10.2 13.8L6.4 17.6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'pet':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.9" />
          <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="1.6" fill="currentColor" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M7 5H17V10C17 12.8 14.8 15 12 15C9.2 15 7 12.8 7 10V5Z" stroke="currentColor" strokeWidth="1.9" />
          <path d="M7 7H4.5V9.5C4.5 11 5.6 12 7 12M17 7H19.5V9.5C19.5 11 18.4 12 17 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M12 15V19M8.5 19H15.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );
  }
}

export interface ExamSeriesLogoProps {
  thumbnail?: string | null;
  examCategory?: string | null;
  title?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg' | 'xl', { box: string; icon: string }> = {
  sm: { box: 'w-9 h-9 rounded-xl p-1.5', icon: 'w-5 h-5' },
  md: { box: 'w-11 h-11 rounded-xl p-1.5', icon: 'w-5 h-5' },
  lg: { box: 'w-12 h-12 rounded-xl p-2', icon: 'w-6 h-6' },
  xl: { box: 'w-16 h-16 rounded-2xl p-2.5', icon: 'w-8 h-8' },
};

export const ExamSeriesLogo: React.FC<ExamSeriesLogoProps> = ({
  thumbnail,
  examCategory,
  title,
  size = 'lg',
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [thumbnail]);

  const trimmed = thumbnail?.trim() || '';
  const presetKeyFromThumb = getPresetKeyFromThumbnail(trimmed);
  const hasCustomImage = Boolean(trimmed) && !presetKeyFromThumb && !imgError;
  const theme = getExamSeriesTheme(examCategory, title, trimmed);
  const sizeSpec = SIZE_CLASSES[size];

  if (hasCustomImage) {
    return (
      <div
        className={`${sizeSpec.box} bg-white border border-slate-200/90 shadow-sm flex items-center justify-center overflow-hidden shrink-0 ${className}`}
      >
        <img
          src={formatImageUrl(trimmed)}
          alt={title || examCategory || 'Exam logo'}
          onError={() => setImgError(true)}
          className="w-full h-full object-contain rounded-lg"
        />
      </div>
    );
  }

  return (
    <div
      className={`${sizeSpec.box} ${theme.iconContainerClass} shadow-md flex items-center justify-center shrink-0 relative overflow-hidden ${className}`}
      title={examCategory || title || theme.label}
    >
      <div className="absolute -right-2 -top-2 w-7 h-7 rounded-full bg-white/15 pointer-events-none" />
      <PresetVectorEmblem presetKey={theme.key} className={`${sizeSpec.icon} relative z-10`} />
    </div>
  );
};

export default ExamSeriesLogo;
