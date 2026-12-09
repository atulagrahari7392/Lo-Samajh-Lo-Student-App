import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  BookOpen,
  FileText,
  Award,
  ArrowRight,
  Star,
  Zap,
  Download,
  Shield,
  GraduationCap,
  Radio,
  Keyboard,
  Bell,
  Sparkles,
  Clock,
  BookMarked,
} from 'lucide-react';
import { api } from '../../services/api';
import {
  Course,
  Category,
  Material,
  Test,
  Review,
  HomePageSettings,
  LiveClass,
} from '../../types';
import CourseCard from '../../components/course/CourseCard';
import { HeroSlider } from '../../components/home/HeroSlider';
import { MarqueeTicker } from '../../components/common/MarqueeTicker';
import { Icon3D, Icon3DName } from '../../components/common/Icon3D';
import { PdfReaderModal } from '../../components/materials/PdfReaderModal';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useAutoRefreshOnFocus } from '../../hooks/useAutoRefreshOnFocus';

const DEFAULT_HOME_PAGE_SETTINGS: HomePageSettings = {
  heroBadgeText: "India's #1 Learning Engine",
  heroBadgeTextHi: 'भारत का अग्रणी शिक्षा मंच',
  heroTitleLine1: 'Learn',
  heroTitleLine1Hi: 'स्मार्ट',
  heroHighlight: 'Smarter',
  heroHighlightHi: 'पढ़ें,',
  heroTitleLine2: 'Score',
  heroTitleLine2Hi: 'निश्चित',
  heroHighlight2: 'Higher.',
  heroHighlight2Hi: 'सफलता पाएं।',
  heroDescription:
    'Dedicated preparation for UPSSSC PET, Railway NTPC & Group D, SSC GD, UP Police and Graduation studies.',
  heroDescriptionHi:
    'UPSSSC PET, Railway NTPC & Group D, SSC GD, UP Police एवं विश्वविद्यालय परीक्षाओं के लिए समर्पित तैयारी।',
  searchPlaceholder: 'Search courses, exams, tests...',
  searchPlaceholderHi: 'कोर्स, परीक्षा या टेस्ट खोजें...',
  popularSearchTags: [],

  stat1Number: '50K+',
  stat1Label: 'Students',
  stat1LabelHi: 'छात्र',
  stat2Number: '100%',
  stat2Label: 'Bilingual',
  stat2LabelHi: 'द्विभाषी',
  stat3Number: '4.9 ★',
  stat3Label: 'Rating',
  stat3LabelHi: 'रेटिंग',

  liveFeedTitle: 'Live Learning Feed',
  liveFeedBadge: 'Platform Active',
  liveFeedYearBadge: '2026 Batches',

  mockCardTag: "TODAY'S FREE MOCK",
  mockCardDuration: '60 Mins',
  mockCardTitle: 'All India Live Mock Test',
  mockCardDescription: 'Attempt bilingual CBT mock tests with instant rank.',
  mockCardButtonText: 'Attempt Free Mock',
  mockCardButtonTextHi: 'मुफ़्त टेस्ट दें',
  mockCardButtonUrl: '/test-series',

  typingCardTag: 'SKILL ENGINE',
  typingCardLangs: 'Hindi / English',
  typingCardTitle: 'Speed Typing Test Drill',
  typingCardDescription: 'Check WPM and accuracy for SSC & UPSSSC benchmarks.',
  typingCardButtonText: 'Start Typing Drill',
  typingCardButtonTextHi: 'टाइपिंग शुरू करें',
  typingCardButtonUrl: '/typing-test',

  ctaHeading: 'Ready to clear your government exam?',
  ctaHeadingHi: 'सरकारी परीक्षा की तैयारी शुरू करने के लिए तैयार हैं?',
  ctaDescription:
    'Start learning today with Lo Samajh Lo. Explore video batches, mock tests, and bilingual notes.',
  ctaDescriptionHi:
    'Lo Samajh Lo के साथ आज ही शुरुआत करें। वीडियो बैच, मॉक टेस्ट और द्विभाषी नोट्स से तैयारी करें।',
  ctaButtonText: 'Create Free Account',
  ctaButtonTextHi: 'मुफ़्त खाता बनाएं',
  ctaButtonUrl: '/register',
};

export const HomePage: React.FC = () => {
  const { isHindi, t } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredCourses, setFeaturedCourses] = useState<Course[]>([]);
  const [studyMaterials, setStudyMaterials] = useState<Material[]>([]);
  const [tests, setTests] = useState<Test[]>([]);
  const [liveClasses, setLiveClasses] = useState<LiveClass[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [homeSettings, setHomeSettings] = useState<HomePageSettings>(DEFAULT_HOME_PAGE_SETTINGS);
  const [homeSettingsLoaded, setHomeSettingsLoaded] = useState(false);
  const [loading, setLoading] = useState(true);

  const [readerMaterial, setReaderMaterial] = useState<Material | null>(null);
  const [readerOpen, setReaderOpen] = useState(false);

  const fetchHomeData = useCallback(async (isInitial = false) => {
    try {
      if (isInitial) setLoading(true);
      const [
        catsResult,
        coursesResult,
        matsResult,
        testsResult,
        revsResult,
        liveResult,
        homeSettingsResult,
      ] = await Promise.allSettled([
        api.categories.getAll(),
        api.courses.getAll({ featured: 'true', limit: 6 }),
        api.materials.getAll({ limit: 8 }),
        api.tests.getAll({ limit: 6 }),
        api.reviews.getFeatured(),
        api.live.getAll({ tab: 'live' }),
        api.settings.getHomePage(),
      ]);

      if (
        homeSettingsResult.status === 'fulfilled' &&
        homeSettingsResult.value?.success &&
        homeSettingsResult.value?.settings
      ) {
        setHomeSettings({
          ...DEFAULT_HOME_PAGE_SETTINGS,
          ...homeSettingsResult.value.settings,
        });
      }
      setHomeSettingsLoaded(true);

      if (catsResult.status === 'fulfilled' && catsResult.value?.success) {
        const fetchedCats = (catsResult.value.categories || []).filter(
          (c: any) => c.isActive !== false && c.showOnHomepage !== false
        );
        setCategories(fetchedCats);
      }

      let loadedCourses: Course[] = [];
      if (coursesResult.status === 'fulfilled' && coursesResult.value?.success) {
        loadedCourses = coursesResult.value.courses || [];
      }
      if (loadedCourses.length === 0) {
        try {
          const fallbackCourses = await api.courses.getAll({ limit: 6 });
          if (fallbackCourses?.success && Array.isArray(fallbackCourses.courses)) {
            loadedCourses = fallbackCourses.courses;
          }
        } catch {
          // ignore
        }
      }
      setFeaturedCourses(loadedCourses);

      if (matsResult.status === 'fulfilled' && matsResult.value?.success) {
        const mats = matsResult.value.materials || [];
        setStudyMaterials(mats.slice(0, 6));
      }

      if (testsResult.status === 'fulfilled' && testsResult.value?.success) {
        setTests(testsResult.value.tests?.slice(0, 5) || []);
      }

      if (liveResult.status === 'fulfilled' && liveResult.value?.success) {
        setLiveClasses((liveResult.value.classes || []).slice(0, 5));
      }

      if (revsResult.status === 'fulfilled' && revsResult.value?.success) {
        setReviews(revsResult.value.reviews || []);
      }
    } catch (err) {
      console.error('Error loading home data:', err);
    } finally {
      if (isInitial) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHomeData(true);
  }, [fetchHomeData]);

  useAutoRefreshOnFocus(() => fetchHomeData(false));

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/courses?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const getCategoryIcon = (iconOrSlug?: string | null) => {
    const key = String(iconOrSlug || '').toLowerCase();
    if (key.includes('ssc') || key === 'target') return <Award className="w-5 h-5" />;
    if (key.includes('police') || key === 'shield') return <Shield className="w-5 h-5" />;
    if (key.includes('upsssc') || key === 'award') return <Award className="w-5 h-5" />;
    if (key.includes('railway') || key === 'train' || key === 'zap') return <Zap className="w-5 h-5" />;
    if (key.includes('grad') || key === 'graduationcap') return <GraduationCap className="w-5 h-5" />;
    return <BookOpen className="w-5 h-5" />;
  };

  const trendingTags =
    homeSettings.popularSearchTags && homeSettings.popularSearchTags.length > 0
      ? homeSettings.popularSearchTags
      : categories.slice(0, 6).map((c) => c.name);

  const handleOpenMaterial = (mat: Material) => {
    if (mat.slug) {
      navigate(`/study-materials/${mat.slug}`);
      return;
    }
    setReaderMaterial(mat);
    setReaderOpen(true);
  };

  const bentoShortcuts: Array<{
    title: string;
    sub: string;
    to: string;
    icon: React.ComponentType<{ className?: string }>;
    icon3d: Icon3DName;
    badge: string | null;
    badgeClass?: string;
  }> = [
    {
      title: isHindi ? 'NCERT 1–12' : 'NCERT',
      sub: isHindi ? 'पुस्तकें' : 'Free Books',
      to: '/study-materials/ncert',
      icon: BookMarked,
      icon3d: 'ncert',
      badge: 'FREE PDFs',
      badgeClass: 'bg-[#0B2A63] text-white',
    },
    {
      title: isHindi ? 'लाइव क्लास' : 'Live Hub',
      sub: liveClasses.length > 0 ? `${liveClasses.length} Live` : isHindi ? 'कक्षाएं' : 'Classes',
      to: '/live-classes',
      icon: Radio,
      icon3d: 'live',
      badge: liveClasses.length > 0 ? 'LIVE NOW' : 'LIVE',
      badgeClass: 'bg-[#DC2626] text-white',
    },
    {
      title: isHindi ? 'मॉक टेस्ट' : 'Mock Tests',
      sub: isHindi ? 'CBT परीक्षा' : 'All India Rank',
      to: '/test-series',
      icon: Award,
      icon3d: 'mock-tests',
      badge: 'NEW',
      badgeClass: 'bg-[#6C63FF] text-white',
    },
    {
      title: isHindi ? 'टाइपिंग टेस्ट' : 'Typing Test',
      sub: isHindi ? 'WPM अभ्यास' : 'Hindi & Eng',
      to: '/typing-test',
      icon: Keyboard,
      icon3d: 'typing',
      badge: null,
    },
    {
      title: isHindi ? 'नोट्स / E-Book' : 'Notes & E-Books',
      sub: isHindi ? 'हस्तलिखित PDF' : 'Handwritten',
      to: '/study-materials',
      icon: FileText,
      icon3d: 'notes',
      badge: null,
    },
    {
      title: isHindi ? 'भर्ती अलर्ट्स' : 'Exam Alerts',
      sub: isHindi ? 'तिथियां व रिजल्ट' : 'Dates & Jobs',
      to: '/notifications',
      icon: Bell,
      icon3d: 'alerts',
      badge: 'ALERT',
      badgeClass: 'bg-amber-500 text-white',
    },
    {
      title: isHindi ? 'PYQ पेपर्स' : 'PYQ Papers',
      sub: isHindi ? 'पिछले प्रश्नपत्र' : 'Solved Papers',
      to: '/study-materials?tab=pyq',
      icon: FileText,
      icon3d: 'pyq',
      badge: null,
    },
    {
      title: isHindi ? 'करंट अफेयर्स' : 'Current Affairs',
      sub: isHindi ? 'दैनिक अपडेट' : 'Daily Digest',
      to: '/study-materials?tab=current-affairs',
      icon: BookMarked,
      icon3d: 'current-affairs',
      badge: null,
    },
    {
      title: isHindi ? 'वीडियो बैच' : 'Video Courses',
      sub: isHindi ? 'टॉप बैचेज़' : 'Faculty Classes',
      to: '/courses',
      icon: Award,
      icon3d: 'courses',
      badge: null,
    },
  ];

  return (
    <div className="space-y-6 sm:space-y-10 pb-8">
      {/* 1. Slim Live Announcement Ticker */}
      <MarqueeTicker />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-6 sm:space-y-9">
        {/* 2. Compact Zepto-Style Hero Banner Carousel */}
        <HeroSlider />

        {/* 3. Desktop Hero Card + Search (Hidden on compact mobile since Navbar has Search Bar!) */}
        <section className="hidden lg:grid lg:grid-cols-12 gap-8 items-center bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-[#0B2A63] text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-[#6C63FF]" />
              <span>
                {isHindi
                  ? homeSettings.heroBadgeTextHi || 'भारत का अग्रणी शिक्षा मंच'
                  : homeSettings.heroBadgeText || "India's #1 Learning Engine"}
              </span>
            </div>

            {isHindi ? (
              <h1 className="text-4xl xl:text-5xl font-black text-slate-900 tracking-tight leading-tight">
                {homeSettings.heroTitleLine1Hi || 'स्मार्ट'}{' '}
                <span className="text-[#6C63FF]">{homeSettings.heroHighlightHi || 'पढ़ें,'}</span>{' '}
                {homeSettings.heroTitleLine2Hi || 'निश्चित'}{' '}
                <span className="text-[#DC2626]">{homeSettings.heroHighlight2Hi || 'सफलता पाएं।'}</span>
              </h1>
            ) : (
              <h1 className="text-4xl xl:text-5xl font-black text-slate-900 tracking-tight leading-tight">
                {homeSettings.heroTitleLine1 || 'Learn'}{' '}
                <span className="text-[#6C63FF]">{homeSettings.heroHighlight || 'Smarter,'}</span>{' '}
                {homeSettings.heroTitleLine2 || 'Score'}{' '}
                <span className="text-[#DC2626]">{homeSettings.heroHighlight2 || 'Higher.'}</span>
              </h1>
            )}

            <p className="text-slate-600 text-sm xl:text-base max-w-xl leading-relaxed">
              {isHindi
                ? homeSettings.heroDescriptionHi
                : homeSettings.heroDescription}
            </p>

            <form
              onSubmit={handleSearchSubmit}
              className="bg-[#F5F7FB] p-1.5 rounded-2xl border border-slate-200 max-w-lg flex items-center gap-2"
            >
              <Search className="w-4 h-4 text-slate-400 ml-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isHindi
                    ? homeSettings.searchPlaceholderHi || 'कोर्स, परीक्षा या टेस्ट खोजें...'
                    : homeSettings.searchPlaceholder || 'Search courses, exams, tests...'
                }
                className="w-full bg-transparent text-xs text-slate-800 placeholder-slate-400 outline-none"
              />
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#0B2A63] hover:bg-[#1D4ED8] text-white font-bold text-xs"
              >
                {t('common.search', isHindi ? 'खोजें' : 'Search')}
              </button>
            </form>
          </div>

          <div className="lg:col-span-5 grid grid-cols-3 gap-3">
            <div className="zepto-card p-4 text-center">
              <h4 className="text-xl font-black text-slate-900">{homeSettings.stat1Number || '50K+'}</h4>
              <p className="text-[11px] text-slate-500 font-semibold mt-0.5">
                {isHindi ? homeSettings.stat1LabelHi || 'छात्र' : homeSettings.stat1Label || 'Students'}
              </p>
            </div>
            <div className="zepto-card p-4 text-center">
              <h4 className="text-xl font-black text-[#6C63FF]">{homeSettings.stat2Number || '100%'}</h4>
              <p className="text-[11px] text-slate-500 font-semibold mt-0.5">
                {isHindi ? homeSettings.stat2LabelHi || 'द्विभाषी' : homeSettings.stat2Label || 'Bilingual'}
              </p>
            </div>
            <div className="zepto-card p-4 text-center">
              <h4 className="text-xl font-black text-[#DC2626]">{homeSettings.stat3Number || '4.9★'}</h4>
              <p className="text-[11px] text-slate-500 font-semibold mt-0.5">
                {isHindi ? homeSettings.stat3LabelHi || 'रेटिंग' : homeSettings.stat3Label || 'Rating'}
              </p>
            </div>
          </div>
        </section>

        {/* 4. Mobile Popular Search Tags Pill Bar (Synced from Admin Panel Home CMS) */}
        {loading && !homeSettingsLoaded ? (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-7 w-24 rounded-full shimmer-box shrink-0" />
            ))}
          </div>
        ) : trendingTags.length > 0 ? (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0">
              {isHindi ? 'लोकप्रिय:' : 'Trending:'}
            </span>
            {trendingTags.map((tag) => (
              <Link
                key={tag}
                to={`/courses?search=${encodeURIComponent(tag)}`}
                className="px-3 py-1 rounded-full bg-white border border-slate-200 hover:border-[#6C63FF] text-slate-700 hover:text-[#6C63FF] text-[11px] font-bold whitespace-nowrap shadow-2xs active:scale-95 transition"
              >
                {tag}
              </Link>
            ))}
          </div>
        ) : null}

        {/* 5. Bento Quick-Action 3D Tiles (Student Hub + CMS QuickFeatures) */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-xl font-black text-slate-900 tracking-tight">
              {isHindi ? 'त्वरित अध्ययन केंद्र' : 'Explore Study Hub'}
            </h2>
            <Link
              to="/study-materials"
              className="text-xs font-extrabold text-[#0B2A63] hover:text-[#6C63FF] transition inline-flex items-center gap-0.5"
            >
              {isHindi ? 'सभी देखें ›' : 'View All ›'}
            </Link>
          </div>

          <div className="grid grid-cols-3 lg:grid-cols-9 gap-2.5 sm:gap-3">
            {bentoShortcuts.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to + item.title}
                  to={item.to}
                  className="soft-3d-tile group p-2.5 sm:p-3 flex flex-col items-center justify-between text-center gap-1.5 min-h-[104px] sm:min-h-[116px]"
                >
                  <div className="w-full flex flex-col items-center gap-1 min-h-[34px]">
                    <div className="text-[11px] sm:text-xs font-extrabold text-slate-900 leading-tight line-clamp-2">
                      {item.title}
                    </div>
                    {item.badge ? (
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider leading-none ${
                          item.badgeClass || 'bg-[#0B2A63] text-white'
                        }`}
                      >
                        {item.badge}
                      </span>
                    ) : (
                      <span className="text-[9.5px] text-slate-400 font-semibold leading-none line-clamp-1">
                        {item.sub}
                      </span>
                    )}
                  </div>
                  <div className="w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center">
                    <Icon3D
                      name={item.icon3d}
                      alt={item.title}
                      className="w-11 h-11 sm:w-12 sm:h-12 object-contain drop-shadow-[0_4px_8px_rgba(11,42,99,0.12)] group-hover:scale-105 transition-transform duration-200 select-none"
                      fallback={
                        <div className="w-9 h-9 rounded-xl bg-[#0B2A63]/10 text-[#0B2A63] flex items-center justify-center">
                          <Icon className="w-5 h-5" />
                        </div>
                      }
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 6. Live Classes Now Strip (if live streams exist) */}
        {liveClasses.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-ping" />
                <h2 className="text-base sm:text-xl font-black text-slate-900">
                  {isHindi ? 'अभी लाइव क्लासेस' : 'Live Right Now'}
                </h2>
              </div>
              <Link
                to="/live-classes"
                className="text-xs font-bold text-rose-600 flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="flex gap-3 overflow-x-auto no-scrollbar snap-x pb-1">
              {liveClasses.map((cls) => (
                <Link
                  key={cls.id}
                  to={`/live/${cls.slug || cls.id}`}
                  className="snap-start shrink-0 w-[260px] sm:w-[300px] zepto-card p-3.5 border-rose-200/80 bg-gradient-to-br from-rose-50/40 to-white space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[9.5px] font-black uppercase flex items-center gap-1">
                      <Radio className="w-3 h-3" />
                      {cls.status === 'LIVE' ? 'LIVE NOW' : 'UPCOMING'}
                    </span>
                    <span className="text-[10px] font-bold text-slate-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {cls.durationMinutes}m
                    </span>
                  </div>
                  <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 line-clamp-2">
                    {cls.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 font-medium truncate">
                    {cls.instructor}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* 7. Exam Categories Horizontal Carousel */}
        {(loading || categories.length > 0) && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base sm:text-xl font-black text-slate-900 tracking-tight">
                  {isHindi ? 'परीक्षा श्रेणी चुनें' : 'Browse by Exam'}
                </h2>
                <p className="text-[11px] sm:text-xs text-slate-500">
                  {isHindi ? 'अपने लक्ष्य की परीक्षा चुनें' : 'Pick your target government exam'}
                </p>
              </div>
              <Link
                to="/courses"
                className="text-xs font-bold text-[#0B2A63] flex items-center gap-1"
              >
                <span>All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loading && categories.length === 0 ? (
              <div className="flex lg:grid lg:grid-cols-6 gap-2.5 sm:gap-3.5 overflow-x-auto no-scrollbar pb-1">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="shrink-0 w-[108px] lg:w-auto h-28 shimmer-box rounded-2xl" />
                ))}
              </div>
            ) : (
              <div className="flex lg:grid lg:grid-cols-6 gap-2.5 sm:gap-3.5 overflow-x-auto no-scrollbar snap-x pb-1">
                {categories.map((cat) => (
                  <Link
                    key={cat.id || cat.slug}
                    to={`/courses?category=${encodeURIComponent(cat.slug || cat.name)}`}
                    className="snap-start shrink-0 w-[108px] lg:w-auto zepto-card p-3 flex flex-col items-center text-center gap-2"
                  >
                    <div
                      className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-sm"
                      style={{ backgroundColor: cat.color || '#0B2A63' }}
                    >
                      {getCategoryIcon(cat.icon || cat.slug)}
                    </div>
                    <div className="w-full">
                      <h3 className="font-bold text-[11px] sm:text-xs text-slate-900 line-clamp-1">
                        {cat.name}
                      </h3>
                      <span className="text-[10px] text-slate-400 font-medium">
                        {cat._count?.courses !== undefined
                          ? `${cat._count.courses} Batches`
                          : 'Explore'}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}

        {/* 8. Quick Picks Horizontal Carousel (Admin CMS Mock + Typing + Live DB Tests) */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-xl font-black text-slate-900 tracking-tight">
              {isHindi ? 'दैनिक अभ्यास व टेस्ट' : 'Daily Practice & Mock Picks'}
            </h2>
            <Link
              to="/test-series"
              className="text-xs font-bold text-[#6C63FF] flex items-center gap-1"
            >
              <span>All Tests</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading && !homeSettingsLoaded ? (
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
              {[1, 2, 3].map((i) => (
                <div key={i} className="shrink-0 w-[260px] sm:w-[290px] h-44 shimmer-box rounded-2xl" />
              ))}
            </div>
          ) : (
          <div className="flex gap-3 overflow-x-auto no-scrollbar snap-x pb-1">
            {/* CMS Featured Mock Card */}
            <Link
              to={homeSettings.mockCardButtonUrl || '/test-series'}
              className="snap-start shrink-0 w-[270px] sm:w-[310px] rounded-2xl bg-gradient-to-br from-[#0B2A63] to-[#1D4ED8] text-white p-4 flex flex-col justify-between space-y-3 shadow-md active:scale-[0.98] transition-transform"
            >
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-extrabold tracking-wider">
                  {homeSettings.mockCardTag || "TODAY'S FREE MOCK"}
                </span>
                <span className="text-[10px] text-blue-100 font-mono">
                  {homeSettings.mockCardDuration || '60 Mins'}
                </span>
              </div>
              <div>
                <h3 className="font-extrabold text-sm leading-snug line-clamp-2">
                  {homeSettings.mockCardTitle}
                </h3>
                <p className="text-[11px] text-blue-100/90 mt-1 line-clamp-2">
                  {homeSettings.mockCardDescription}
                </p>
              </div>
              <span className="inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-xl bg-white text-[#0B2A63] font-extrabold text-xs">
                <span>
                  {isHindi
                    ? homeSettings.mockCardButtonTextHi || 'मुफ़्त टेस्ट दें'
                    : homeSettings.mockCardButtonText || 'Attempt Free Mock'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>

            {/* CMS Typing Card */}
            <Link
              to={homeSettings.typingCardButtonUrl || '/typing-test'}
              className="snap-start shrink-0 w-[260px] sm:w-[290px] zepto-card p-4 flex flex-col justify-between space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-extrabold">
                  {homeSettings.typingCardTag || 'SKILL ENGINE'}
                </span>
                <span className="text-[10px] text-slate-400 font-semibold">
                  {homeSettings.typingCardLangs || 'Hindi / English'}
                </span>
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-slate-900 line-clamp-2">
                  {homeSettings.typingCardTitle}
                </h3>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                  {homeSettings.typingCardDescription}
                </p>
              </div>
              <span className="inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs">
                <Keyboard className="w-3.5 h-3.5" />
                <span>
                  {isHindi
                    ? homeSettings.typingCardButtonTextHi || 'टाइपिंग शुरू करें'
                    : homeSettings.typingCardButtonText || 'Start Typing Drill'}
                </span>
              </span>
            </Link>

            {/* Dynamic Live Tests in Carousel */}
            {tests.map((test) => (
              <Link
                key={test.id}
                to={`/tests/${test.id}/attempt`}
                className="snap-start shrink-0 w-[250px] sm:w-[280px] zepto-card p-4 flex flex-col justify-between space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-[#6C63FF] text-[10px] font-extrabold">
                    {test.isFree ? 'FREE MOCK' : 'CBT TEST'}
                  </span>
                  <span className="text-[10px] text-slate-500 font-semibold">
                    {test.durationMinutes || 60}m • {test.totalMarks || 100} Marks
                  </span>
                </div>
                <div>
                  <h3 className="font-extrabold text-xs sm:text-sm text-slate-900 line-clamp-2">
                    {test.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {test.questionsCount ?? (test as any)._count?.questions ?? 0} Questions • Bilingual
                  </p>
                </div>
                <span className="inline-flex items-center justify-center gap-1 w-full py-2 rounded-xl bg-[#0B2A63]/10 text-[#0B2A63] font-extrabold text-xs">
                  <span>{isHindi ? 'टेस्ट शुरू करें' : 'Start Test'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>
          )}
        </section>

        {/* 9. Featured & Selection Courses — Zepto 2-Column Mobile Cards */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#6C63FF]">
                {isHindi ? 'लोकप्रिय बैच' : 'POPULAR BATCHES'}
              </span>
              <h2 className="text-base sm:text-xl font-black text-slate-900 tracking-tight">
                {isHindi ? 'सिलेक्शन कोर्सेज' : 'Featured & Selection Courses'}
              </h2>
            </div>
            <Link
              to="/courses"
              className="text-xs font-bold text-[#0B2A63] flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="zepto-card p-2.5 sm:p-4 space-y-2.5">
                  <div className="aspect-video shimmer-box" />
                  <div className="h-3.5 shimmer-box w-5/6" />
                  <div className="h-3 shimmer-box w-1/2" />
                  <div className="h-8 shimmer-box" />
                </div>
              ))}
            </div>
          ) : featuredCourses.length > 0 ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
              {featuredCourses.map((course) => (
                <CourseCard key={course.id} course={course} compact />
              ))}
            </div>
          ) : (
            <div className="zepto-card p-6 text-center space-y-3">
              <BookOpen className="w-9 h-9 text-slate-400 mx-auto" />
              <h3 className="text-sm font-bold text-slate-800">
                Batches are Being Updated
              </h3>
              <Link
                to="/courses"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B2A63] text-white font-bold text-xs"
              >
                <span>Explore Catalog</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </section>

        {/* 10. Free Study Materials — Zepto 2-Column Mobile Cards */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600">
                {isHindi ? 'निःशुल्क अध्ययन सामग्री' : 'FREE RESOURCES'}
              </span>
              <h2 className="text-base sm:text-xl font-black text-slate-900 tracking-tight">
                {isHindi ? 'हस्तलिखित नोट्स व E-Books' : 'Notes, PYQs & HTML E-Books'}
              </h2>
            </div>
            <Link
              to="/study-materials"
              className="text-xs font-bold text-emerald-700 flex items-center gap-1"
            >
              <span>All Notes</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="zepto-card p-3 space-y-2.5">
                  <div className="h-4 shimmer-box w-1/2" />
                  <div className="h-4 shimmer-box w-full" />
                  <div className="h-3 shimmer-box w-3/4" />
                  <div className="h-8 shimmer-box" />
                </div>
              ))}
            </div>
          ) : studyMaterials.length > 0 ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {studyMaterials.slice(0, 4).map((mat) => (
                <div
                  key={mat.id}
                  onClick={() => handleOpenMaterial(mat)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleOpenMaterial(mat);
                  }}
                  className="zepto-card p-3 sm:p-4 flex flex-col justify-between gap-3 cursor-pointer"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-1">
                      <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[9.5px] font-extrabold">
                        {mat.materialType === 'E_BOOK' ? 'E-BOOK' : mat.fileType || 'PDF'}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium truncate">
                        {mat.downloadsCount || 0} reads
                      </span>
                    </div>

                    <h3 className="font-bold text-xs sm:text-sm text-slate-900 line-clamp-2 leading-snug">
                      {mat.title}
                    </h3>

                    <p className="text-[11px] text-slate-500 line-clamp-2">{mat.description}</p>
                  </div>

                  <span className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-100 hover:bg-[#0B2A63] hover:text-white text-slate-800 text-[11px] font-bold transition-colors">
                    <Download className="w-3.5 h-3.5" />
                    <span>{isHindi ? 'पढ़ें / डाउनलोड' : 'Read / PDF'}</span>
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="zepto-card p-6 text-center space-y-2.5">
              <FileText className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-xs font-bold text-slate-600">
                {isHindi ? 'अध्ययन सामग्री जल्द ही अपडेट की जाएगी।' : 'Study materials are being updated.'}
              </p>
              <Link
                to="/study-materials"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B2A63] text-white font-bold text-xs"
              >
                <span>{isHindi ? 'ई-लाइब्रेरी खोलें' : 'Open Study Library'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </section>

        {/* 11. Student Testimonials Horizontal Carousel */}
        {reviews.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base sm:text-xl font-black text-slate-900 tracking-tight">
                {isHindi ? 'चयनित छात्रों की राय' : 'Aspirant Success Stories'}
              </h2>
            </div>

            <div className="flex lg:grid lg:grid-cols-3 gap-3 overflow-x-auto no-scrollbar snap-x pb-1">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="snap-start shrink-0 w-[260px] lg:w-auto zepto-card p-4 flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed italic line-clamp-3">
                      "{rev.comment}"
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 pt-2 border-t border-slate-100">
                    <div className="w-8 h-8 rounded-xl bg-[#0B2A63] text-white font-bold flex items-center justify-center text-xs shrink-0">
                      {rev.user?.name?.charAt(0) || 'S'}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-slate-900 truncate">
                        {rev.user?.name}
                      </h4>
                      <p className="text-[10px] text-slate-400 truncate">
                        {rev.course?.title || 'Verified Student'}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 12. Student Account / CTA Banner (Student-Only) */}
        <section>
          <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-r from-[#0B2A63] via-[#1D4ED8] to-[#6C63FF] p-5 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
            {user ? (
              <>
                <div className="space-y-1">
                  <h3 className="text-base sm:text-2xl font-black">
                    {isHindi
                      ? `स्वागत है, ${user.name?.split(' ')[0] || 'साथी'}!`
                      : `Welcome back, ${user.name?.split(' ')[0] || 'Learner'}!`}
                  </h3>
                  <p className="text-xs sm:text-sm text-blue-100">
                    {isHindi
                      ? 'अपने नामांकित कोर्सेज या आज के मुफ़्त मॉक टेस्ट पर सीधे जाएं।'
                      : 'Jump back into your enrolled courses or attempt today’s free mock test.'}
                  </p>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <Link
                    to="/dashboard"
                    className="px-4 py-2.5 rounded-xl bg-white text-[#0B2A63] font-extrabold text-xs shadow-sm"
                  >
                    {isHindi ? 'माय डैशबोर्ड' : 'My Dashboard'}
                  </Link>
                  <Link
                    to="/test-series"
                    className="px-4 py-2.5 rounded-xl bg-white/15 border border-white/30 text-white font-bold text-xs"
                  >
                    {isHindi ? 'मॉक टेस्ट' : 'Free Mocks'}
                  </Link>
                </div>
              </>
            ) : (
              <>
                <div className="space-y-1">
                  <h3 className="text-base sm:text-2xl font-black">
                    {isHindi
                      ? homeSettings.ctaHeadingHi
                      : homeSettings.ctaHeading}
                  </h3>
                  <p className="text-xs sm:text-sm text-blue-100">
                    {isHindi
                      ? homeSettings.ctaDescriptionHi
                      : homeSettings.ctaDescription}
                  </p>
                </div>
                <Link
                  to={homeSettings.ctaButtonUrl || '/register'}
                  className="px-5 py-2.5 rounded-xl bg-white text-[#0B2A63] font-extrabold text-xs shadow-sm shrink-0 text-center"
                >
                  {isHindi
                    ? homeSettings.ctaButtonTextHi
                    : homeSettings.ctaButtonText}
                </Link>
              </>
            )}
          </div>
        </section>
      </div>

      {/* In-app PDF / E-Book Reader */}
      <PdfReaderModal
        material={readerMaterial}
        isOpen={readerOpen}
        onClose={() => setReaderOpen(false)}
      />
    </div>
  );
};

export default HomePage;
