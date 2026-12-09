import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Video,
  PlayCircle,
  FileText,
  Zap,
  BookOpen,
  Keyboard,
  HelpCircle,
  Users,
  Flame,
  GraduationCap,
  CheckCircle2,
  Sparkles,
  Clock,
  Target,
  Download,
  Star,
  Compass,
  Laptop,
  Headphones,
  LucideIcon,
} from 'lucide-react';
import { api } from '../../services/api';
import { QuickFeature } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { useAutoRefreshOnFocus } from '../../hooks/useAutoRefreshOnFocus';

export const ICON_MAP: Record<string, LucideIcon> = {
  Award,
  Video,
  PlayCircle,
  FileText,
  Zap,
  BookOpen,
  Keyboard,
  HelpCircle,
  Users,
  Flame,
  GraduationCap,
  CheckCircle2,
  Sparkles,
  Clock,
  Target,
  Download,
  Star,
  Compass,
  Laptop,
  Headphones,
};

export const COLOR_THEMES: Record<
  string,
  {
    tile: string;
    iconBox: string;
    badge: string;
  }
> = {
  purple: {
    tile: 'bg-[#F6F5FF] border-purple-100 hover:border-[#6C63FF]/50',
    iconBox: 'bg-[#6C63FF]/15 text-[#6C63FF]',
    badge: 'bg-[#6C63FF] text-white',
  },
  blue: {
    tile: 'bg-[#F2F6FF] border-blue-100 hover:border-blue-400/50',
    iconBox: 'bg-blue-600/12 text-blue-700',
    badge: 'bg-blue-600 text-white',
  },
  indigo: {
    tile: 'bg-[#F2F6FF] border-indigo-100 hover:border-indigo-400/50',
    iconBox: 'bg-indigo-600/12 text-indigo-700',
    badge: 'bg-indigo-600 text-white',
  },
  pink: {
    tile: 'bg-[#FFF3F6] border-rose-100 hover:border-rose-400/50',
    iconBox: 'bg-rose-500/15 text-rose-600',
    badge: 'bg-rose-600 text-white',
  },
  rose: {
    tile: 'bg-[#FFF3F6] border-rose-100 hover:border-rose-400/50',
    iconBox: 'bg-rose-500/15 text-rose-600',
    badge: 'bg-rose-600 text-white',
  },
  green: {
    tile: 'bg-[#F1FBF6] border-emerald-100 hover:border-emerald-400/50',
    iconBox: 'bg-emerald-600/12 text-emerald-700',
    badge: 'bg-emerald-600 text-white',
  },
  emerald: {
    tile: 'bg-[#F1FBF6] border-emerald-100 hover:border-emerald-400/50',
    iconBox: 'bg-emerald-600/12 text-emerald-700',
    badge: 'bg-emerald-600 text-white',
  },
  amber: {
    tile: 'bg-[#FFF9EE] border-amber-100 hover:border-amber-400/50',
    iconBox: 'bg-amber-500/15 text-amber-700',
    badge: 'bg-amber-500 text-white',
  },
  orange: {
    tile: 'bg-[#FFF9EE] border-amber-100 hover:border-amber-400/50',
    iconBox: 'bg-amber-500/15 text-amber-700',
    badge: 'bg-amber-500 text-white',
  },
};

export const FALLBACK_QUICK_FEATURES: QuickFeature[] = [
  {
    id: 'default-1',
    title: 'Test Series',
    titleHi: 'टेस्ट सीरीज़',
    subtitle: 'Online Mock CBT',
    subtitleHi: 'ऑनलाइन मॉक परीक्षा',
    icon: 'Award',
    link: '/test-series',
    colorTheme: 'purple',
    badgeText: 'FREE',
    order: 1,
    isActive: true,
  },
  {
    id: 'default-2',
    title: 'Recorded Batch',
    titleHi: 'रिकॉर्डेड बैच',
    subtitle: 'Chapter Videos',
    subtitleHi: 'अध्यायवार लेक्चर्स',
    icon: 'Video',
    link: '/courses',
    colorTheme: 'blue',
    badgeText: null,
    order: 2,
    isActive: true,
  },
  {
    id: 'default-3',
    title: 'Live Classes',
    titleHi: 'लाइव क्लासेज',
    subtitle: 'Interactive Doubt',
    subtitleHi: 'लाइव डाउट सत्र',
    icon: 'PlayCircle',
    link: '/live-classes',
    colorTheme: 'pink',
    badgeText: 'LIVE',
    order: 3,
    isActive: true,
  },
  {
    id: 'default-4',
    title: 'Notes & E-Books',
    titleHi: 'स्टडी नोट्स',
    subtitle: 'Drishti-Style PDF',
    subtitleHi: 'PDF व ई-बुक्स',
    icon: 'FileText',
    link: '/study-materials',
    colorTheme: 'green',
    badgeText: null,
    order: 4,
    isActive: true,
  },
  {
    id: 'default-5',
    title: 'Typing Test',
    titleHi: 'टाइपिंग टेस्ट',
    subtitle: 'Hindi & English',
    subtitleHi: 'हिंदी / अंग्रेजी',
    icon: 'Keyboard',
    link: '/typing-test',
    colorTheme: 'amber',
    badgeText: 'NEW',
    order: 5,
    isActive: true,
  },
];

export const QuickFeaturesStrip: React.FC = () => {
  const { isHindi } = useLanguage();
  const [features, setFeatures] = useState<QuickFeature[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFeatures = useCallback(async (isInitial = false) => {
    try {
      const res = await api.quickFeatures.getActive();
      if (res.success && Array.isArray(res.features)) {
        setFeatures(res.features);
      }
    } catch {
      if (isInitial) setFeatures([]);
    } finally {
      if (isInitial) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFeatures(true);
  }, [fetchFeatures]);

  useAutoRefreshOnFocus(() => fetchFeatures(false));

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-3 grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className={`h-16 shimmer-box ${i === 5 ? 'col-span-2 sm:col-span-1' : ''}`} />
        ))}
      </div>
    );
  }

  if (!features || features.length === 0) return null;

  const count = features.length;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_rgba(11,42,99,0.04)] p-2.5 sm:p-3.5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3">
      {features.map((feature, index) => {
        const IconComponent = ICON_MAP[feature.icon] || Sparkles;
        const theme = COLOR_THEMES[feature.colorTheme?.toLowerCase()] || COLOR_THEMES.purple;

        const displayTitle =
          isHindi && feature.titleHi?.trim() ? feature.titleHi.trim() : feature.title;
        const displaySubtitle =
          isHindi && feature.subtitleHi?.trim() ? feature.subtitleHi.trim() : feature.subtitle;

        const isOddLast = count % 2 === 1 && index === count - 1;
        const spanClass = isOddLast && count > 2 ? 'col-span-2 sm:col-span-1' : '';
        const isExternal =
          feature.link.startsWith('http://') || feature.link.startsWith('https://');

        const content = (
          <>
            {feature.badgeText && (
              <span
                className={`absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-md text-[8.5px] font-black uppercase tracking-wider ${theme.badge}`}
              >
                {feature.badgeText}
              </span>
            )}
            <div
              className={`w-10 h-10 rounded-xl ${theme.iconBox} flex items-center justify-center flex-shrink-0`}
            >
              <IconComponent className="w-5 h-5" />
            </div>
            <div className="min-w-0 pr-3">
              <h4 className="font-extrabold text-xs text-slate-900 leading-tight truncate">
                {displayTitle}
              </h4>
              <p className="text-[10.5px] text-slate-500 truncate mt-0.5">{displaySubtitle}</p>
            </div>
          </>
        );

        const tileClass = `relative flex items-center gap-2.5 p-2.5 rounded-xl border transition-all active:scale-[0.98] ${theme.tile} ${spanClass}`;

        if (isExternal) {
          return (
            <a
              key={feature.id || index}
              href={feature.link}
              target="_blank"
              rel="noopener noreferrer"
              className={tileClass}
            >
              {content}
            </a>
          );
        }

        return (
          <Link key={feature.id || index} to={feature.link || '/'} className={tileClass}>
            {content}
          </Link>
        );
      })}
    </div>
  );
};

export default QuickFeaturesStrip;
