import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  Award,
  Clock,
  AlertTriangle,
  Play,
  Search,
  BookOpen,
  Sparkles,
  TrendingUp,
  Globe,
  CheckCircle,
  Layers,
  ChevronRight,
  ChevronLeft,
  Filter,
  Zap,
  Users,
  ShieldCheck,
  X,
  Share2,
  Calendar,
  CheckCircle2,
  ArrowRight,
  RotateCcw,
  Star,
  FileText,
  BarChart3,
  Flame,
  Info,
  Megaphone,
  RefreshCw,
  ClipboardCheck,
} from 'lucide-react';
import { api } from '../../services/api';
import { subscribeServerStatus } from '../../services/serverStatus';
import { Test, TestSeries } from '../../types';
import {
  DEFAULT_TEST_SERIES_PAGE_SETTINGS,
  mergeTestSeriesPageSettings,
  PromoTheme,
  TestSeriesPageSettings,
  TestSeriesSectionId,
} from '../../types/testSeriesPageConfig';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { TestCard } from '../../components/test/TestCard';
import { ExamSeriesLogo, getExamSeriesTheme } from '../../components/test/ExamSeriesLogo';
import { Icon3D } from '../../components/common/Icon3D';
import { useRazorpayCheckout } from '../../hooks/useRazorpayCheckout';
import { useAutoRefreshOnFocus } from '../../hooks/useAutoRefreshOnFocus';

const PROMO_BANNER_STYLES: Record<PromoTheme, string> = {
  cyan: 'from-cyan-600 to-blue-600 shadow-cyan-500/20',
  indigo: 'from-indigo-600 to-purple-600 shadow-indigo-500/20',
  emerald: 'from-emerald-600 to-teal-600 shadow-emerald-500/20',
  amber: 'from-amber-500 to-orange-600 shadow-amber-500/20',
  rose: 'from-rose-600 to-pink-600 shadow-rose-500/20',
};

const cleanTestLabel = (val?: string | null) =>
  val ? val.replace(/\bMOC\s+TEST\b/gi, 'MOCK TEST') : '';

export const TestSeriesPage: React.FC = () => {
  const { user } = useAuth();
  const { info, success: toastSuccess, error: toastError } = useToast();
  const navigate = useNavigate();
  const { startCheckout, isProcessing: isRazorpayProcessing } = useRazorpayCheckout();
  const [searchParams, setSearchParams] = useSearchParams();

  const [seriesList, setSeriesList] = useState<TestSeries[]>([]);
  const [allTests, setAllTests] = useState<Test[]>([]);
  const [userAttemptsMap, setUserAttemptsMap] = useState<Record<string, any>>({});
  const [pageConfig, setPageConfig] = useState<TestSeriesPageSettings>(
    DEFAULT_TEST_SERIES_PAGE_SETTINGS
  );
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All Tests');
  const [activeTestTypeFilter, setActiveTestTypeFilter] = useState<string>('All');

  // Selected series state for Detail View (Page 2 & 3)
  const [selectedSeries, setSelectedSeries] = useState<TestSeries | null>(null);
  const [seriesTests, setSeriesTests] = useState<Test[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [mainTab, setMainTab] = useState<'mock_tests' | 'pyps'>('mock_tests');
  const [activeSubFilter, setActiveSubFilter] = useState<string>('All');
  const [showSectionsModal, setShowSectionsModal] = useState(false);

  // Read series param from URL if present
  const seriesParam = searchParams.get('series');

  // Fetch all series packages, individual mock/subject tests, and dynamic page settings
  const fetchData = React.useCallback(async () => {
    try {
      setLoading(true);
      setLoadError(false);
      const promises: Promise<any>[] = [
        api.testSeries.getAll(),
        api.tests.getAll(),
        api.settings.getTestSeriesPage().catch(() => null),
      ];
      if (user) {
        promises.push(api.tests.getMyAttempts());
      }
      const [seriesData, testsData, pageSettingsRes, attemptsData] = await Promise.all(promises);

      if (seriesData?.success && seriesData.series) {
        setSeriesList(seriesData.series);
      }
      if (testsData?.success && testsData.tests) {
        setAllTests(testsData.tests);
      }
      if (pageSettingsRes?.success && pageSettingsRes.settings) {
        const merged = mergeTestSeriesPageSettings(pageSettingsRes.settings);
        setPageConfig(merged);
        setSelectedCategory(merged.allCategoryLabel || 'All Tests');
        setActiveTestTypeFilter(merged.defaultTestTypeTab || 'All');
      }
      if (user && attemptsData?.success && Array.isArray(attemptsData.attempts)) {
        const map: Record<string, any> = {};
        attemptsData.attempts.forEach((att: any) => {
          if (!map[att.testId]) {
            map[att.testId] = att;
          }
        });
        setUserAttemptsMap(map);
      } else if (!user) {
        setUserAttemptsMap({});
      }
    } catch (err) {
      console.error('Error fetching test data:', err);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useAutoRefreshOnFocus(() => {
    fetchData();
  });

  useEffect(() => {
    if (!loadError) return;
    let prev: string | null = null;
    return subscribeServerStatus((snap) => {
      if (snap.state === 'online' && prev !== 'online') {
        fetchData();
      }
      prev = snap.state;
    });
  }, [loadError, fetchData]);

  // Handle URL deep-link to a specific series
  useEffect(() => {
    if (seriesParam) {
      loadSeriesDetail(seriesParam);
    } else {
      setSelectedSeries(null);
      setSeriesTests([]);
    }
  }, [seriesParam, allTests]);

  const loadSeriesDetail = async (idOrSlug: string) => {
    try {
      setDetailLoading(true);
      const data = await api.testSeries.getById(idOrSlug);
      if (data.success && data.series) {
        setSelectedSeries(data.series);
        let tList = data.tests || data.series?.tests || [];
        // Fallback to allTests matching series.id or examCategory if empty
        if (tList.length === 0) {
          tList = allTests.filter(
            (t) =>
              t.seriesId === data.series.id ||
              (t.category?.name && t.category.name.toLowerCase().includes(data.series.examCategory.toLowerCase()))
          );
        }
        setSeriesTests(tList);
        setActiveSubFilter('All');
      }
    } catch (err) {
      console.error('Error loading series detail:', err);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleSelectSeries = (series: TestSeries) => {
    setSearchParams({ series: series.slug || series.id });
  };

  const handleBackToAllSeries = () => {
    setSearchParams({});
    setSelectedSeries(null);
  };

  const handleStartTest = (testId: string, isReattempt = false) => {
    if (isReattempt) {
      navigate(`/tests/${testId}/attempt?reattempt=true`);
    } else {
      navigate(`/tests/${testId}/attempt`);
    }
  };

  const handleBuyTestSeries = async () => {
    if (!user) {
      navigate('/login?redirect=' + encodeURIComponent(window.location.pathname + window.location.search));
      return;
    }
    if (!selectedSeries) return;

    await startCheckout({
      itemType: 'TEST_SERIES',
      itemId: selectedSeries.id,
      title: selectedSeries.title,
      amount: selectedSeries.price || 0,
      onSuccess: () => {
        setSelectedSeries((prev: any) => (prev ? { ...prev, isEnrolled: true } : null));
        loadSeriesDetail(selectedSeries.id);
      },
    });
  };

  const handleViewResult = (testId: string, attemptId?: string, view?: string) => {
    const query = view ? `?view=${view}` : '';
    const attId = attemptId || userAttemptsMap[testId]?.id || userAttemptsMap[testId]?.attemptId || 'latest';
    navigate(`/test-series/${testId}/result/${attId}${query}`);
  };

  const handleShareTest = (t: Test) => {
    navigator.clipboard?.writeText(window.location.origin + `/tests/${t.id}/attempt`);
    info('Test link copied!');
  };

  const normalizeSubCat = (cat?: string) => {
    if (!cat) return '';
    const c = cat.toUpperCase().replace(/[\s-]+/g, '_');
    if (c.includes('LIVE')) return 'LIVE_TEST';
    if (c.includes('CHAPTER')) return 'CHAPTER_TEST';
    if (c.includes('SUBJECT')) return 'SUBJECT_TEST';
    if (c.includes('SECTION')) return 'SECTIONAL_TEST';
    if (c.includes('FULL') || c.includes('MOCK')) return 'FULL_TEST';
    if (c.includes('PYP') || c.includes('PREVIOUS')) return 'PYP';
    return c;
  };

  const isAllCategory =
    !selectedCategory ||
    selectedCategory === 'All' ||
    selectedCategory === 'All Tests' ||
    selectedCategory === pageConfig.allCategoryLabel;

  // Category filter pills controlled dynamically by Admin Page Settings
  const categoryFilters = useMemo(() => {
    const allLabel = pageConfig.allCategoryLabel || 'All Tests';
    const hiddenSet = new Set(pageConfig.hiddenCategories.map((c) => c.trim().toLowerCase()));

    if (pageConfig.categorySource === 'custom' && pageConfig.customCategories.length > 0) {
      return [allLabel, ...pageConfig.customCategories.filter((c) => !hiddenSet.has(c.trim().toLowerCase()))];
    }

    // Case-insensitive deduplication so "Railway" and "RAILWAY" never duplicate
    const dedupMap = new Map<string, string>();
    const addCat = (raw?: string | null) => {
      const cleaned = raw?.trim();
      if (!cleaned) return;
      const key = cleaned.toLowerCase();
      if (hiddenSet.has(key)) return;
      if (!dedupMap.has(key)) dedupMap.set(key, cleaned);
    };

    if (pageConfig.categorySource !== 'tests_only') {
      seriesList.forEach((s) => addCat(s.examCategory));
    }
    if (pageConfig.categorySource !== 'series_only') {
      allTests.forEach((t) => addCat(t.category?.name));
    }

    return [allLabel, ...Array.from(dedupMap.values())];
  }, [seriesList, allTests, pageConfig]);

  // Base individual tests after Admin section filter + search/category (before sub-type & limit)
  const adminFilteredTestsBase = useMemo(() => {
    let base = [...allTests];

    if (pageConfig.individualTestsFilterMode === 'standalone_only') {
      base = base.filter((t) => !t.seriesId);
    } else if (pageConfig.individualTestsFilterMode === 'free_only') {
      base = base.filter((t) => !!t.isFree);
    } else if (pageConfig.individualTestsFilterMode === 'live_only') {
      base = base.filter((t) => !!t.isLive || normalizeSubCat(t.subCategory) === 'LIVE_TEST');
    } else if (pageConfig.individualTestsFilterMode === 'selected') {
      const orderMap = new Map(pageConfig.selectedTestIds.map((id, idx) => [id, idx]));
      base = base
        .filter((t) => orderMap.has(t.id))
        .sort((a, b) => (orderMap.get(a.id) ?? 9999) - (orderMap.get(b.id) ?? 9999));
    }

    return base.filter((t) => {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        !q ||
        t.title.toLowerCase().includes(q) ||
        (t.category?.name && t.category.name.toLowerCase().includes(q)) ||
        (t.series?.examCategory && t.series.examCategory.toLowerCase().includes(q)) ||
        (t.description && t.description.toLowerCase().includes(q));

      const catName = (t.category?.name || '').trim().toLowerCase();
      const seriesCat = (t.series?.examCategory || '').trim().toLowerCase();
      const selLower = selectedCategory.trim().toLowerCase();
      const matchCategory =
        isAllCategory ||
        (Boolean(catName) && (catName.includes(selLower) || selLower.includes(catName))) ||
        (Boolean(seriesCat) && (seriesCat.includes(selLower) || selLower.includes(seriesCat)));

      return matchSearch && matchCategory;
    });
  }, [allTests, searchQuery, selectedCategory, isAllCategory, pageConfig]);

  // Filtered individual tests for direct test list view
  const filteredIndividualTests = useMemo(() => {
    const typed = adminFilteredTestsBase.filter((t) => {
      const norm = normalizeSubCat(t.subCategory);
      if (activeTestTypeFilter === 'Live Test') return norm === 'LIVE_TEST' || !!t.isLive;
      if (activeTestTypeFilter === 'Chapter Test') return norm === 'CHAPTER_TEST';
      if (activeTestTypeFilter === 'Subject Test') return norm === 'SUBJECT_TEST';
      if (activeTestTypeFilter === 'Sectional Test') return norm === 'SECTIONAL_TEST';
      if (activeTestTypeFilter === 'Full Test' || activeTestTypeFilter === 'Mock Tests') {
        return norm === 'FULL_TEST';
      }
      if (activeTestTypeFilter === 'PYPs') return norm === 'PYP';
      return true;
    });

    if (pageConfig.maxIndividualTestsCount > 0) {
      return typed.slice(0, pageConfig.maxIndividualTestsCount);
    }
    return typed;
  }, [adminFilteredTestsBase, activeTestTypeFilter, pageConfig.maxIndividualTestsCount]);

  // Sub-type filter tabs for individual tests
  const testTypeTabs = useMemo(() => {
    return [
      { name: 'All', count: adminFilteredTestsBase.length },
      { name: 'Subject Test', count: adminFilteredTestsBase.filter((t) => normalizeSubCat(t.subCategory) === 'SUBJECT_TEST').length },
      { name: 'Mock Tests', count: adminFilteredTestsBase.filter((t) => normalizeSubCat(t.subCategory) === 'FULL_TEST').length },
      { name: 'Live Test', count: adminFilteredTestsBase.filter((t) => normalizeSubCat(t.subCategory) === 'LIVE_TEST' || t.isLive).length },
      { name: 'Chapter Test', count: adminFilteredTestsBase.filter((t) => normalizeSubCat(t.subCategory) === 'CHAPTER_TEST').length },
      { name: 'Sectional Test', count: adminFilteredTestsBase.filter((t) => normalizeSubCat(t.subCategory) === 'SECTIONAL_TEST').length },
      { name: 'PYPs', count: adminFilteredTestsBase.filter((t) => normalizeSubCat(t.subCategory) === 'PYP').length },
    ].filter((tab) => tab.name === 'All' || tab.count > 0);
  }, [adminFilteredTestsBase]);

  // Filtered & sorted series list controlled by Admin Page Settings
  const filteredSeries = useMemo(() => {
    let base = [...seriesList];

    if (pageConfig.packagesFilterMode === 'featured_only') {
      base = base.filter((s) => !!s.isFeatured);
    } else if (pageConfig.packagesFilterMode === 'free_only') {
      base = base.filter((s) => !s.price || s.price <= 0);
    } else if (pageConfig.packagesFilterMode === 'paid_only') {
      base = base.filter((s) => (s.price || 0) > 0);
    } else if (pageConfig.packagesFilterMode === 'selected') {
      const selectedSet = new Set(pageConfig.selectedSeriesIds);
      base = base.filter((s) => selectedSet.has(s.id));
    }

    const q = searchQuery.toLowerCase();
    const selLower = selectedCategory.trim().toLowerCase();

    base = base.filter((s) => {
      const matchSearch =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.examCategory.toLowerCase().includes(q) ||
        (s.subTitle && s.subTitle.toLowerCase().includes(q));
      const pkgCat = (s.examCategory || '').trim().toLowerCase();
      const matchCategory =
        isAllCategory ||
        (Boolean(pkgCat) && (pkgCat.includes(selLower) || selLower.includes(pkgCat)));
      return matchSearch && matchCategory;
    });

    if (pageConfig.packagesSortBy === 'custom_order' || pageConfig.packagesFilterMode === 'selected') {
      const orderMap = new Map(pageConfig.selectedSeriesIds.map((id, idx) => [id, idx]));
      base.sort((a, b) => (orderMap.get(a.id) ?? 9999) - (orderMap.get(b.id) ?? 9999));
    } else if (pageConfig.packagesSortBy === 'popular') {
      base.sort((a, b) => (b.enrolledCount || 0) - (a.enrolledCount || 0));
    } else if (pageConfig.packagesSortBy === 'price_low') {
      base.sort((a, b) => (a.price || 0) - (b.price || 0));
    } else if (pageConfig.packagesSortBy === 'title_asc') {
      base.sort((a, b) => a.title.localeCompare(b.title));
    }

    if (pageConfig.maxPackagesCount > 0) {
      return base.slice(0, pageConfig.maxPackagesCount);
    }
    return base;
  }, [seriesList, searchQuery, selectedCategory, isAllCategory, pageConfig]);

  // Recent / Enrolled series
  const recentSeries = useMemo(() => {
    const limit = Math.max(1, pageConfig.maxRecentCount || 4);
    const withProgress = user
      ? seriesList.filter((s) => (s.userStats?.attemptedCount ?? (s as any).attemptedCount ?? 0) > 0)
      : [];

    if (pageConfig.recentOnlyAttempted) {
      return withProgress.slice(0, limit);
    }
    if (withProgress.length > 0) return withProgress.slice(0, limit);
    return seriesList.slice(0, limit);
  }, [seriesList, user, pageConfig.maxRecentCount, pageConfig.recentOnlyAttempted]);

  // Sub-categories for selected series
  const subCategoryTabs = useMemo(() => {
    if (!selectedSeries) return [];
    const counts: Record<string, number> = {
      All: seriesTests.length,
      'Live Test': seriesTests.filter((t) => normalizeSubCat(t.subCategory) === 'LIVE_TEST' || t.isLive).length,
      'Chapter Test': seriesTests.filter((t) => normalizeSubCat(t.subCategory) === 'CHAPTER_TEST').length,
      'Subject Test': seriesTests.filter((t) => normalizeSubCat(t.subCategory) === 'SUBJECT_TEST').length,
      'Sectional Test': seriesTests.filter((t) => normalizeSubCat(t.subCategory) === 'SECTIONAL_TEST').length,
      'Full Test': seriesTests.filter((t) => normalizeSubCat(t.subCategory) === 'FULL_TEST').length,
      'PYPs': seriesTests.filter((t) => normalizeSubCat(t.subCategory) === 'PYP').length,
    };

    const tabs = [{ name: 'All', count: counts['All'] }];
    if (counts['Live Test'] > 0) tabs.push({ name: 'Live Test', count: counts['Live Test'] });
    if (counts['Chapter Test'] > 0) tabs.push({ name: 'Chapter Test', count: counts['Chapter Test'] });
    if (counts['Subject Test'] > 0) tabs.push({ name: 'Subject Test', count: counts['Subject Test'] });
    if (counts['Sectional Test'] > 0) tabs.push({ name: 'Sectional Test', count: counts['Sectional Test'] });
    if (counts['Full Test'] > 0) tabs.push({ name: 'Full Test', count: counts['Full Test'] });
    if (counts['PYPs'] > 0) tabs.push({ name: 'PYPs', count: counts['PYPs'] });

    return tabs;
  }, [selectedSeries, seriesTests]);

  // Filtered tests in detail view
  const filteredTests = useMemo(() => {
    return seriesTests.filter((t) => {
      const normCat = normalizeSubCat(t.subCategory);
      // Main Tab filter
      if (mainTab === 'pyps') {
        if (normCat !== 'PYP') return false;
      } else {
        // Mock Tests view shows non-PYP or everything if only non-PYP
        if (mainTab === 'mock_tests' && normCat === 'PYP' && activeSubFilter !== 'PYPs') {
          return false;
        }
      }

      // Sub-filter pill
      if (activeSubFilter === 'All') return true;
      if (activeSubFilter === 'Live Test') return normCat === 'LIVE_TEST' || t.isLive;
      if (activeSubFilter === 'Chapter Test') return normCat === 'CHAPTER_TEST';
      if (activeSubFilter === 'Subject Test') return normCat === 'SUBJECT_TEST';
      if (activeSubFilter === 'Sectional Test') return normCat === 'SECTIONAL_TEST';
      if (activeSubFilter === 'Full Test') return normCat === 'FULL_TEST';
      if (activeSubFilter === 'PYPs') return normCat === 'PYP';
      return true;
    });
  }, [seriesTests, mainTab, activeSubFilter]);

  // -------------------------------------------------------------
  // PAGE 2 & 3: Selected Series Detail View
  // -------------------------------------------------------------
  if (selectedSeries || detailLoading) {
    if (detailLoading) {
      return (
        <div className="min-h-[calc(100dvh-140px)] bg-slate-50 flex items-center justify-center p-4">
          <div className="bg-white p-8 rounded-3xl shadow-sm text-center space-y-3 max-w-sm border border-slate-200">
            <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm font-bold text-slate-800">Loading Test Series...</p>
            <p className="text-xs text-slate-400">Fetching scheduled tests, questions, and attempts</p>
          </div>
        </div>
      );
    }

    if (!selectedSeries) return null;

    const actualAttemptedCount = seriesTests.filter((t) => {
      const att = user ? userAttemptsMap[t.id] || t.userAttempt : null;
      if (!att || !att.status) return false;
      const s = String(att.status).toUpperCase();
      return s === 'SUBMITTED' || s === 'EVALUATED' || s === 'COMPLETED';
    }).length;
    const attemptedCount = user ? (selectedSeries.userStats?.attemptedCount ?? actualAttemptedCount) : 0;
    const totalCount = selectedSeries.totalTestsCount || seriesTests.length || 1;
    const progressPercent = Math.min(100, Math.round((attemptedCount / totalCount) * 100));
    const selectedTheme = getExamSeriesTheme(
      selectedSeries.examCategory,
      selectedSeries.title,
      selectedSeries.thumbnail
    );

    return (
      <div className="bg-slate-50/80 pb-8 selection:bg-cyan-500 selection:text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
          {/* Breadcrumb Navigation */}
          <nav className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
            <button
              onClick={handleBackToAllSeries}
              className="hover:text-cyan-600 font-semibold flex items-center gap-1 transition-colors"
            >
              <span>Home</span>
            </button>
            <span>&gt;</span>
            <button
              onClick={handleBackToAllSeries}
              className="hover:text-cyan-600 font-semibold transition-colors"
            >
              Test Series
            </button>
            <span>&gt;</span>
            <span className="text-slate-600">{selectedSeries.examCategory}</span>
            <span>&gt;</span>
            <span className="text-slate-900 font-bold truncate max-w-xs sm:max-w-md">
              {selectedSeries.title}
            </span>
          </nav>

          {/* Series Header Card (Matching Page 2 Blueprint) */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className={`h-1.5 w-full bg-gradient-to-r ${selectedTheme.topBarGradient}`} />
            <div className="p-6 sm:p-8 space-y-5">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <ExamSeriesLogo
                    thumbnail={selectedSeries.thumbnail}
                    examCategory={selectedSeries.examCategory}
                    title={selectedSeries.title}
                    size="xl"
                    className="hidden sm:flex"
                  />
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      {selectedSeries.badge && (
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                          <Flame className="w-3 h-3 text-amber-600" />
                          {selectedSeries.badge}
                        </span>
                      )}
                      <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${selectedTheme.badgeClass}`}>
                        {selectedSeries.examCategory}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <ExamSeriesLogo
                        thumbnail={selectedSeries.thumbnail}
                        examCategory={selectedSeries.examCategory}
                        title={selectedSeries.title}
                        size="md"
                        className="sm:hidden"
                      />
                      <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                        {selectedSeries.title}
                      </h1>
                    </div>

                    {selectedSeries.subTitle && (
                      <p className="text-xs text-slate-500 max-w-3xl">
                        {selectedSeries.subTitle}
                      </p>
                    )}

                    <p className="text-xs text-slate-400">
                      Last updated on {new Date(selectedSeries.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                </div>

              <div className="flex items-center gap-2 self-start md:self-auto">
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(window.location.href);
                    info('Link copied to clipboard!');
                  }}
                  className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 transition-colors"
                  title="Share Series"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  onClick={handleBackToAllSeries}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>All Series</span>
                </button>
              </div>
            </div>

            {/* Chips & Stats Row */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <span className="px-3 py-1 rounded-xl bg-slate-100 text-slate-800 font-bold text-xs">
                {selectedSeries.totalTestsCount || seriesTests.length} Total Tests
              </span>
              <span className="px-3 py-1 rounded-xl bg-emerald-500 text-white font-black text-xs uppercase tracking-wider">
                {selectedSeries.freeTestsCount || 3} FREE TESTS
              </span>
              <button
                onClick={() => setShowSectionsModal(!showSectionsModal)}
                className="px-3 py-1 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs border border-slate-200 flex items-center gap-1 transition-colors"
              >
                <span>Sections Info</span>
                <Info className="w-3.5 h-3.5 text-slate-400" />
              </button>
              <span className="px-3 py-1 rounded-xl bg-slate-50 text-slate-600 font-semibold text-xs border border-slate-200 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-cyan-600" />
                {selectedSeries.enrolledCount.toLocaleString()} Users
              </span>
              <span className="px-3 py-1 rounded-xl bg-slate-50 text-slate-600 font-semibold text-xs border border-slate-200 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-slate-500" />
                {selectedSeries.languages || 'English, Hindi'}
              </span>
            </div>

            {/* Progress Bar */}
            <div className="pt-2 max-w-md space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Attempted: {attemptedCount}/{totalCount} Tests</span>
                <span>{progressPercent}% Completed</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-cyan-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(progressPercent, 2)}%` }}
                />
              </div>
            </div>

            {/* Paid Test Series Unlock Banner */}
            {selectedSeries.price > 0 && (
              <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span className="text-[11px] font-black uppercase tracking-wider text-cyan-100">
                      Full Test Series Pass
                    </span>
                    {selectedSeries.originalPrice && selectedSeries.originalPrice > selectedSeries.price && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/30 text-emerald-100 text-[10px] font-black border border-emerald-400/40">
                        {Math.round(((selectedSeries.originalPrice - selectedSeries.price) / selectedSeries.originalPrice) * 100)}% OFF
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-extrabold">
                    {selectedSeries.isEnrolled
                      ? '✓ You have full access to all Mock Tests, PYPs & Detailed Solutions'
                      : `Unlock all ${selectedSeries.totalTestsCount || seriesTests.length} Mock Tests, PYPs & Detailed Solutions`}
                  </p>
                  <p className="text-[11px] text-cyan-100">1 Year Validity • Real Exam Interface • Bilingual (Hindi & English)</p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {!selectedSeries.isEnrolled ? (
                    <>
                      <div className="text-right">
                        {selectedSeries.originalPrice && (
                          <span className="text-xs text-cyan-200 line-through mr-1.5">₹{selectedSeries.originalPrice}</span>
                        )}
                        <span className="text-2xl font-black">₹{selectedSeries.price}</span>
                      </div>
                      <button
                        onClick={handleBuyTestSeries}
                        disabled={isRazorpayProcessing}
                        className="px-5 py-2.5 rounded-xl bg-white text-cyan-800 hover:bg-cyan-50 font-black text-xs shadow-md transition-all active:scale-[0.98]"
                      >
                        {isRazorpayProcessing ? 'Launching Razorpay...' : 'Unlock Full Pass'}
                      </button>
                    </>
                  ) : (
                    <span className="px-4 py-2 rounded-xl bg-emerald-500/30 text-emerald-100 font-black text-xs border border-emerald-400/40 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                      <span>Unlocked & Active</span>
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Sections Info Dropdown/Modal */}
            {showSectionsModal && (
              <div className="mt-4 p-4 rounded-2xl bg-cyan-50/70 border border-cyan-200 text-xs text-slate-700 space-y-2 animate-fadeIn">
                <div className="flex items-center justify-between font-bold text-cyan-900">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-cyan-600" />
                    Examination Pattern & Sectional Blueprint
                  </span>
                  <button onClick={() => setShowSectionsModal(false)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-slate-600 leading-relaxed">
                  This mock test series contains comprehensive coverage of General Hindi / Computer Knowledge (50 Qs), General Awareness & Current Affairs (50 Qs), Numerical & Mental Ability (50 Qs), and Mental Aptitude / Reasoning (50 Qs).
                </p>
                <div className="flex flex-wrap gap-2 pt-1 font-semibold text-[11px] text-cyan-800">
                  <span className="bg-white/80 px-2.5 py-1 rounded-lg border border-cyan-100">• Negative Marking: 0.25</span>
                  <span className="bg-white/80 px-2.5 py-1 rounded-lg border border-cyan-100">• Duration: 120-150 mins</span>
                  <span className="bg-white/80 px-2.5 py-1 rounded-lg border border-cyan-100">• Real-Time National Rank</span>
                </div>
              </div>
            )}
            </div>
          </div>

          {/* Section: All Tests Title & Subcategory Tabs */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {selectedSeries.title} All Tests ({filteredTests.length})
              </h2>
            </div>

            {/* Main Tabs: Mock Tests vs PYPs */}
            <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
              <button
                onClick={() => {
                  setMainTab('mock_tests');
                  setActiveSubFilter('All');
                }}
                className={`px-5 py-2 rounded-full font-bold text-xs transition-all ${
                  mainTab === 'mock_tests'
                    ? 'bg-cyan-500 text-white shadow-md shadow-cyan-500/30'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                Mock Tests
              </button>
              <button
                onClick={() => {
                  setMainTab('pyps');
                  setActiveSubFilter('PYPs');
                }}
                className={`px-5 py-2 rounded-full font-bold text-xs transition-all ${
                  mainTab === 'pyps'
                    ? 'bg-cyan-500 text-white shadow-md shadow-cyan-500/30'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                PYPs (Previous Year Papers)
              </button>
            </div>

            {/* Sub-Category Pills Row (Scrollable) */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              {subCategoryTabs.map((sub) => {
                const isSelected = activeSubFilter === sub.name;
                return (
                  <button
                    key={sub.name}
                    onClick={() => setActiveSubFilter(sub.name)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-cyan-100 text-cyan-800 border-2 border-cyan-400 shadow-xs'
                        : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
                    }`}
                  >
                    <span>{sub.name}</span>
                    <span className="text-[11px] opacity-75">({sub.count})</span>
                  </button>
                );
              })}
            </div>

            {/* Test Cards List */}
            {filteredTests.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center space-y-3 border border-slate-200 shadow-xs">
                <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
                <h3 className="font-bold text-base text-slate-800">No Tests in this Category</h3>
                <p className="text-xs text-slate-400">
                  No tests found for the selected filter. Try choosing "All" or a different subcategory tab.
                </p>
                <button
                  onClick={() => {
                    setMainTab('mock_tests');
                    setActiveSubFilter('All');
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                >
                  Reset Filter
                </button>
              </div>
            ) : (
              <div className="space-y-4 pt-1">
                {filteredTests.map((test) => (
                  <TestCard
                    key={test.id}
                    test={test}
                    attempt={user ? userAttemptsMap[test.id] || test.userAttempt : null}
                    user={user}
                    variant="list"
                    onStartTest={handleStartTest}
                    onViewResult={handleViewResult}
                    onShare={handleShareTest}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // PAGE 1: Student Test Series Explorer View (Fully Dynamic CMS)
  // -------------------------------------------------------------
  const packagesGridClass =
    pageConfig.packagesColumns === 3
      ? 'grid sm:grid-cols-2 lg:grid-cols-3 gap-5'
      : 'grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4';

  const individualTestsGridClass =
    pageConfig.individualTestsColumns === 2
      ? 'grid sm:grid-cols-2 gap-5'
      : 'grid sm:grid-cols-2 lg:grid-cols-3 gap-5';

  const handlePromoClick = () => {
    const target = (pageConfig.promoButtonUrl || '').trim();
    if (!target) return;
    if (target.startsWith('#')) {
      const el = document.getElementById(target.slice(1));
      el?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (target.startsWith('http://') || target.startsWith('https://')) {
      window.open(target, '_blank', 'noopener,noreferrer');
      return;
    }
    navigate(target);
  };

  const renderSection = (sectionId: TestSeriesSectionId) => {
    if (sectionId === 'packages') {
      if (!pageConfig.showPackagesSection) return null;
      return (
        <div key="packages" id="packages-section" className="space-y-5 pt-2">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                {pageConfig.packagesTitle || 'Explore All Test Packages'}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-100 text-cyan-800 text-xs font-black">
                {filteredSeries.length} Series
              </span>
            </div>
            {pageConfig.packagesSubtitle && (
              <p className="text-xs text-slate-500">{pageConfig.packagesSubtitle}</p>
            )}
          </div>

          {loading ? (
            <div className={packagesGridClass}>
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-11 h-11 rounded-xl shimmer-box shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3.5 shimmer-box w-20" />
                      <div className="h-3 shimmer-box w-28" />
                    </div>
                  </div>
                  <div className="h-4 shimmer-box w-5/6" />
                  <div className="h-3 shimmer-box w-1/2" />
                  <div className="h-9 shimmer-box rounded-xl" />
                </div>
              ))}
            </div>
          ) : loadError && seriesList.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center space-y-3 border border-slate-200 max-w-md mx-auto">
              <div className="w-12 h-12 rounded-2xl bg-cyan-50 text-cyan-600 mx-auto flex items-center justify-center font-bold">
                <RefreshCw className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-base text-slate-800">
                Server Waking Up or Unreachable
              </h3>
              <p className="text-xs text-slate-500">
                Could not load test packages yet. Tap Retry once your connection is active.
              </p>
              <button
                onClick={fetchData}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-600 text-white font-bold text-xs"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry Loading Tests
              </button>
            </div>
          ) : filteredSeries.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center space-y-3 border border-slate-200 max-w-md mx-auto">
              <div className="w-12 h-12 rounded-2xl bg-cyan-50 text-cyan-600 mx-auto flex items-center justify-center font-bold">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-base text-slate-800">
                {seriesList.length === 0 ? 'No test series available yet.' : 'No Test Series Match Filters'}
              </h3>
              <p className="text-xs text-slate-500">
                {seriesList.length === 0
                  ? 'Examination test series and full-length mocks will appear here once published by administrators.'
                  : 'No test packages match your current search or page filter. Try clearing search or selecting another category.'}
              </p>
              {seriesList.length > 0 && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory(pageConfig.allCategoryLabel || 'All Tests');
                  }}
                  className="px-4 py-2 rounded-xl bg-cyan-600 text-white font-bold text-xs"
                >
                  Clear Search & Filters
                </button>
              )}
            </div>
          ) : (
            <div className={packagesGridClass}>
              {filteredSeries.map((pkg) => {
                const theme = getExamSeriesTheme(pkg.examCategory, pkg.title, pkg.thumbnail);
                const attempted = user ? (pkg.userStats?.attemptedCount ?? (pkg as any).attemptedCount ?? 0) : 0;
                const total = pkg.totalTestsCount || pkg.tests?.length || 100;
                const pct = total > 0 ? Math.min(100, Math.round((attempted / total) * 100)) : 0;
                const isFree = !pkg.price || pkg.price <= 0;
                const discountPct =
                  !isFree && pkg.originalPrice && pkg.originalPrice > pkg.price
                    ? Math.round(((pkg.originalPrice - pkg.price) / pkg.originalPrice) * 100)
                    : 0;

                return (
                  <div
                    key={pkg.id}
                    className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md hover:border-cyan-200 transition-all duration-200 flex flex-col justify-between overflow-hidden group"
                  >
                    <div className={`h-1 w-full bg-gradient-to-r ${theme.topBarGradient}`} />

                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div className="space-y-2.5">
                        {/* Header Row: Logo + Category + Tags */}
                        {(pageConfig.cardShowExamLogo ||
                          pageConfig.cardShowCategoryPill ||
                          pageConfig.cardShowFreeBadge ||
                          pageConfig.cardShowPromoBadge) && (
                          <div className="flex items-center gap-2.5">
                            {pageConfig.cardShowExamLogo && (
                              <ExamSeriesLogo
                                thumbnail={pkg.thumbnail}
                                examCategory={pkg.examCategory}
                                title={pkg.title}
                                size="md"
                              />
                            )}

                            <div className="flex-1 min-w-0 space-y-1">
                              <div className="flex items-center justify-between gap-1.5">
                                {pageConfig.cardShowCategoryPill ? (
                                  <span
                                    className={`px-2 py-0.5 rounded-md border text-[10px] font-bold truncate ${theme.badgeClass}`}
                                  >
                                    {cleanTestLabel(pkg.examCategory)}
                                  </span>
                                ) : (
                                  <span />
                                )}
                                {pageConfig.cardShowFreeBadge && (pkg.freeTestsCount ?? 0) > 0 && (
                                  <span className="px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-bold shrink-0">
                                    {pkg.freeTestsCount} Free
                                  </span>
                                )}
                              </div>

                              {pageConfig.cardShowPromoBadge && pkg.badge && (
                                <div className="flex items-center gap-1 text-[10px] font-bold text-amber-600 truncate">
                                  <Flame className="w-3 h-3 shrink-0 text-amber-500" />
                                  <span className="truncate">{cleanTestLabel(pkg.badge)}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Title & 1-Line Subtitle */}
                        <div className="space-y-1">
                          <h3 className="text-sm font-extrabold text-slate-900 leading-5 line-clamp-2 min-h-[2.5rem] group-hover:text-cyan-600 transition-colors">
                            {cleanTestLabel(pkg.title)}
                          </h3>

                          {pageConfig.cardShowSubtitle && pkg.subTitle && (
                            <p className="text-[11px] leading-4 text-slate-500 truncate">
                              {pkg.subTitle}
                            </p>
                          )}
                        </div>

                        {/* Clean Inline Stats */}
                        <div className="pt-2 border-t border-slate-100 space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                            <span className="text-slate-700 font-bold">{total} Tests</span>
                            {pageConfig.cardShowEnrolledCount && (
                              <span>{pkg.enrolledCount.toLocaleString()} Users</span>
                            )}
                            {pageConfig.cardShowRating && (
                              <span className="flex items-center gap-0.5 text-amber-500 font-bold">
                                <Star className="w-3 h-3 fill-current" />
                                {pkg.rating || 4.8}
                              </span>
                            )}
                          </div>

                          {(pageConfig.cardShowLanguages || (pageConfig.cardShowDiscount && discountPct > 0)) && (
                            <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400">
                              {pageConfig.cardShowLanguages ? (
                                <span className="flex items-center gap-1 truncate">
                                  <Globe className="w-3 h-3 shrink-0" />
                                  <span className="truncate">{pkg.languages || 'English, Hindi'}</span>
                                </span>
                              ) : (
                                <span />
                              )}
                              {pageConfig.cardShowDiscount && discountPct > 0 && (
                                <span className="font-bold text-emerald-600 shrink-0">
                                  {discountPct}% OFF
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Bottom Progress + Price & CTA */}
                      <div className="space-y-2.5 pt-1">
                        {pageConfig.cardShowProgress && user && attempted > 0 && (
                          <div className="flex items-center justify-between gap-2 text-[10.5px] leading-none font-semibold text-slate-500 min-h-[16px]">
                            <span className="shrink-0 tabular-nums">{attempted}/{total} Tests</span>
                            <div className="flex-1 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                              <div
                                className="bg-cyan-500 h-full rounded-full transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-cyan-600 font-bold shrink-0 tabular-nums">{pct}%</span>
                          </div>
                        )}

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                          {pageConfig.cardShowPrice && (
                            <div>
                              {isFree ? (
                                <span className="text-sm font-black text-emerald-600">FREE</span>
                              ) : (
                                <div className="flex items-baseline gap-1">
                                  <span className="text-sm font-black text-slate-900">₹{pkg.price}</span>
                                  {pkg.originalPrice && pkg.originalPrice > pkg.price && (
                                    <span className="text-[11px] text-slate-400 line-through">₹{pkg.originalPrice}</span>
                                  )}
                                </div>
                              )}
                            </div>
                          )}

                          <button
                            onClick={() => handleSelectSeries(pkg)}
                            className="flex-1 py-2 px-3 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-white font-bold text-xs shadow-sm transition-all active:scale-95 flex items-center justify-center gap-1.5"
                          >
                            <span>{pageConfig.cardCtaLabel || 'Go To Test Series'}</span>
                            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    if (sectionId === 'recent') {
      if (!pageConfig.showRecentSection || recentSeries.length === 0) return null;
      return (
        <div key="recent" className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="space-y-0.5">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                {pageConfig.recentTitle || 'Your Recent Test Series'}
              </h2>
              {pageConfig.recentSubtitle && (
                <p className="text-xs text-slate-400">{pageConfig.recentSubtitle}</p>
              )}
            </div>
            <Link to="/dashboard" className="text-xs font-bold text-cyan-600 hover:underline shrink-0">
              View all Attempted Tests →
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recentSeries.map((pkg) => {
              const attempted = user ? (pkg.userStats?.attemptedCount ?? (pkg as any).attemptedCount ?? 0) : 0;
              const total = pkg.totalTestsCount || pkg.tests?.length || 100;
              const pct = total > 0 ? Math.min(100, Math.round((attempted / total) * 100)) : 0;
              const theme = getExamSeriesTheme(pkg.examCategory, pkg.title, pkg.thumbnail);

              return (
                <div
                  key={pkg.id}
                  className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md hover:border-cyan-200 transition-all flex flex-col justify-between overflow-hidden group"
                >
                  <div className={`h-1 w-full bg-gradient-to-r ${theme.topBarGradient}`} />
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-2.5">
                      {(pageConfig.cardShowExamLogo || pageConfig.cardShowCategoryPill) && (
                        <div className="flex items-center justify-between gap-2">
                          {pageConfig.cardShowExamLogo && (
                            <ExamSeriesLogo
                              thumbnail={pkg.thumbnail}
                              examCategory={pkg.examCategory}
                              title={pkg.title}
                              size="sm"
                            />
                          )}
                          {pageConfig.cardShowCategoryPill && (
                            <span
                              className={`px-2 py-0.5 rounded-md border text-[10px] font-bold truncate max-w-[130px] ${theme.badgeClass}`}
                            >
                              {pkg.examCategory}
                            </span>
                          )}
                        </div>
                      )}

                      <h3 className="font-bold text-sm text-slate-900 line-clamp-2 min-h-[2.5rem] group-hover:text-cyan-600 transition-colors">
                        {pkg.title}
                      </h3>

                      {pageConfig.cardShowProgress && (
                        <div className="space-y-1.5 pt-0.5">
                          <div className="flex items-center justify-between text-[11px] leading-none font-semibold text-slate-500">
                            <span className="tabular-nums">{attempted}/{total} Tests</span>
                            <span className="font-bold text-cyan-600 tabular-nums">{pct}%</span>
                          </div>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-cyan-500 h-full rounded-full transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => handleSelectSeries(pkg)}
                      className="w-full py-2 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-white font-bold text-xs shadow-sm transition-all active:scale-95 text-center"
                    >
                      {pageConfig.cardCtaLabel || 'Go To Test Series'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // sectionId === 'individual_tests'
    if (!pageConfig.showIndividualTestsSection) return null;
    return (
      <div key="individual_tests" className="space-y-5 pt-2">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                {isAllCategory
                  ? pageConfig.individualTestsTitle || 'All Practice & Mock Tests'
                  : `${selectedCategory} Tests`}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-100 text-cyan-800 text-xs font-black">
                {filteredIndividualTests.length} Tests
              </span>
            </div>
            {pageConfig.individualTestsSubtitle && (
              <p className="text-xs text-slate-500">{pageConfig.individualTestsSubtitle}</p>
            )}
          </div>

          {pageConfig.showTestTypeTabs && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none flex-wrap">
              {testTypeTabs.map((tab) => (
                <button
                  key={tab.name}
                  onClick={() => setActiveTestTypeFilter(tab.name)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    activeTestTypeFilter === tab.name
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  <span>{tab.name}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                      activeTestTypeFilter === tab.name ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {filteredIndividualTests.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 text-center space-y-3 border border-slate-200">
            <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto" />
            <h3 className="font-bold text-base text-slate-800">No Tests in this Category</h3>
            <p className="text-xs text-slate-400">
              No mock tests or subject tests found matching "{selectedCategory}" with filter "{activeTestTypeFilter}".
            </p>
            <button
              onClick={() => {
                setSelectedCategory(pageConfig.allCategoryLabel || 'All Tests');
                setActiveTestTypeFilter('All');
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-xl bg-cyan-600 text-white font-bold text-xs"
            >
              Show All Tests
            </button>
          </div>
        ) : (
          <div className={individualTestsGridClass}>
            {filteredIndividualTests.map((t) => (
              <TestCard
                key={t.id}
                test={t}
                attempt={user ? userAttemptsMap[t.id] || t.userAttempt : null}
                user={user}
                variant="grid"
                onStartTest={handleStartTest}
                onViewResult={handleViewResult}
                onShare={handleShareTest}
              />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-slate-50/70 pb-8 selection:bg-cyan-500 selection:text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-8 space-y-4 sm:space-y-6">
        {/* Dynamic Promo / Announcement Banner */}
        {pageConfig.showPromoBanner && (
          <div
            className={`rounded-3xl bg-gradient-to-r ${
              PROMO_BANNER_STYLES[pageConfig.promoTheme] || PROMO_BANNER_STYLES.cyan
            } text-white p-5 sm:p-6 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
          >
            <div className="space-y-1">
              {pageConfig.promoBadge && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[10px] font-black uppercase tracking-wider">
                  <Megaphone className="w-3 h-3" />
                  {pageConfig.promoBadge}
                </span>
              )}
              <h2 className="text-lg sm:text-xl font-black tracking-tight">
                {pageConfig.promoTitle}
              </h2>
              {pageConfig.promoSubtitle && (
                <p className="text-xs text-white/90 max-w-2xl">{pageConfig.promoSubtitle}</p>
              )}
            </div>
            {pageConfig.promoButtonText && pageConfig.promoButtonUrl && (
              <button
                onClick={handlePromoClick}
                className="px-5 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 font-black text-xs shadow-sm transition-all shrink-0 inline-flex items-center gap-1.5 self-start sm:self-center"
              >
                <span>{pageConfig.promoButtonText}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Compact Single-Row Header */}
        {pageConfig.showHero && (
          <div className="flex items-center gap-2.5">
            <Icon3D
              name="checklist"
              alt="Test Series"
              className="w-8 h-8 sm:w-10 sm:h-10 object-contain shrink-0"
              fallback={<ClipboardCheck className="w-7 h-7 text-[#0B2A63] shrink-0" />}
            />
            <h1 className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
              Test Series
            </h1>
          </div>
        )}

        {/* Dynamic Search Bar */}
        {pageConfig.showSearchBar && (
          <div className="max-w-2xl mx-auto">
            <div className="relative flex items-center bg-white rounded-2xl border border-slate-200 shadow-sm p-2 focus-within:border-[#6C63FF] focus-within:ring-2 focus-within:ring-[#6C63FF]/15 transition-all">
              <Search className="w-5 h-5 text-slate-400 ml-3 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  pageConfig.searchPlaceholder ||
                  'Search exams (e.g. UP Police, RRB, SSC)...'
                }
                className="flex-1 min-w-0 bg-transparent px-3 py-2 text-sm text-slate-800 placeholder-slate-400 outline-none"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="p-1.5 text-slate-400 hover:text-slate-600">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Dynamic Category Filter Pills */}
        {pageConfig.showCategoryFilters && categoryFilters.length > 0 && (
          <div className="flex items-center justify-center gap-2 overflow-x-auto pb-2 scrollbar-none flex-wrap">
            {categoryFilters.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  selectedCategory === cat
                    ? 'bg-[#0B2A63] text-white shadow-sm shadow-[#0B2A63]/20'
                    : 'bg-white text-slate-700 hover:border-[#6C63FF]/40 hover:bg-slate-50 border border-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Dynamic Ordered Sections Controlled by Admin */}
        {pageConfig.sectionsOrder.map((secId) => renderSection(secId))}
      </div>
    </div>
  );
};

export default TestSeriesPage;
