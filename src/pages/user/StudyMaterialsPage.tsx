// Force Dynamic Rendering for Render Deployments & Static Optimization Prevention
export const dynamic = 'force-dynamic';
export const revalidate = 0;

import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  Download,
  FileText,
  BookOpen,
  Sparkles,
  Layers,
  Archive,
  CheckSquare,
  HelpCircle,
  Zap,
  List,
  GraduationCap,
  Trophy,
  Globe,
  BookMarked,
  Bookmark,
  Eye,
  ShieldCheck,
  Filter,
  X,
  RotateCcw,
  SlidersHorizontal,
  Mail,
  ArrowUpDown,
  CheckCircle,
  Clock,
  Sparkle,
} from 'lucide-react';
import { api } from '../../services/api';
import { Material, Category, CurrentAffairs, NcertBook } from '../../types';
import { PdfReaderModal } from '../../components/materials/PdfReaderModal';
import { NcertReaderModal } from '../../components/ncert/NcertReaderModal';
import { Icon3D, Icon3DName } from '../../components/common/Icon3D';
import { useToast } from '../../context/ToastContext';
import { useLanguage } from '../../context/LanguageContext';
import { getNcertCompleteBookZipUrl, triggerInstantDownload } from '../../utils/ncertUtils';
import { triggerMaterialDownload } from '../../utils/materialViewer';
import { resolveBackendUrl } from '../../config/env';
import { useAutoRefreshOnFocus } from '../../hooks/useAutoRefreshOnFocus';

export const StudyMaterialsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { success: toastSuccess, error: toastError } = useToast();
  const { language, isHindi, t } = useLanguage();

  // State
  const [materials, setMaterials] = useState<Material[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [currentAffairs, setCurrentAffairs] = useState<CurrentAffairs[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 12, totalPages: 1 });

  // Curated View Tab: 'all' | 'trending' | 'featured' | 'my-library' | 'ncert' | 'pyq' | 'current-affairs'
  const [activeTab, setActiveTab] = useState<string>(searchParams.get('tab') || 'all');

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [debouncedSearch, setDebouncedSearch] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [selectedType, setSelectedType] = useState(searchParams.get('type') || '');
  const [selectedClass, setSelectedClass] = useState(searchParams.get('class') || '');
  const [selectedSubject, setSelectedSubject] = useState(searchParams.get('subject') || '');
  const [selectedExam, setSelectedExam] = useState(searchParams.get('exam') || '');
  const [selectedLanguage, setSelectedLanguage] = useState(searchParams.get('lang') || '');
  const [selectedFreeOnly, setSelectedFreeOnly] = useState(searchParams.get('free') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'latest');

  // Category counts & Live metrics
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [totalResourcesCount, setTotalResourcesCount] = useState<number>(0);

  // NCERT State
  const [ncertBooks, setNcertBooks] = useState<NcertBook[]>([]);
  const [ncertClassNumber, setNcertClassNumber] = useState<number>(7);
  const [ncertSubject, setNcertSubject] = useState<string>('ALL');
  const [ncertMedium, setNcertMedium] = useState<string>('ALL');
  const [availableNcertSubjects, setAvailableNcertSubjects] = useState<string[]>([]);
  const [ncertReaderBook, setNcertReaderBook] = useState<NcertBook | null>(null);
  const [isNcertReaderOpen, setIsNcertReaderOpen] = useState(false);

  // PYQ Hierarchical Explorer State
  const [pyqExam, setPyqExam] = useState('UPSSSC PET');
  const [pyqYear, setPyqYear] = useState<string>('2025');

  // Current Affairs Sub-tab
  const [caCategory, setCaCategory] = useState('');

  // User Library State
  const [savedMaterials, setSavedMaterials] = useState<Material[]>([]);
  const [downloadHistory, setDownloadHistory] = useState<Material[]>([]);
  const [librarySubTab, setLibrarySubTab] = useState<'saved' | 'history'>('saved');

  // Mobile Filter Drawer
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  // PDF Reader Modal
  const [readerMaterial, setReaderMaterial] = useState<Material | null>(null);
  const [isReaderOpen, setIsReaderOpen] = useState(false);

  // Student PDF Request Modal State
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [reqTitle, setReqTitle] = useState('');
  const [reqExam, setReqExam] = useState('');
  const [reqSubject, setReqSubject] = useState('');
  const [reqLanguage, setReqLanguage] = useState('Bilingual');
  const [reqNotes, setReqNotes] = useState('');
  const [reqName, setReqName] = useState('');
  const [reqContact, setReqContact] = useState('');
  const [reqSubmitting, setReqSubmitting] = useState(false);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Sync state into URL query params
  useEffect(() => {
    const params: Record<string, string> = {};
    if (activeTab && activeTab !== 'all') params.tab = activeTab;
    if (debouncedSearch) params.search = debouncedSearch;
    if (selectedCategory) params.category = selectedCategory;
    if (selectedType) params.type = selectedType;
    if (selectedClass) params.class = selectedClass;
    if (selectedSubject) params.subject = selectedSubject;
    if (selectedExam) params.exam = selectedExam;
    if (selectedLanguage) params.lang = selectedLanguage;
    if (selectedFreeOnly) params.free = selectedFreeOnly;
    if (sortBy && sortBy !== 'latest') params.sort = sortBy;
    setSearchParams(params, { replace: true });
  }, [
    activeTab,
    debouncedSearch,
    selectedCategory,
    selectedType,
    selectedClass,
    selectedSubject,
    selectedExam,
    selectedLanguage,
    selectedFreeOnly,
    sortBy,
  ]);

  // Main 11 Categories Definition
  const categoryTiles = [
    { id: 'NCERT', name: 'NCERT Textbooks', nameHi: 'एनसीईआरटी पुस्तकें व समाधान', icon: BookOpen, color: 'from-blue-600 to-indigo-600' },
    { id: 'E_BOOK', name: 'E-Books & Guides', nameHi: 'मानक ई-बुक्स एवं संदर्भ गाइड', icon: BookMarked, color: 'from-purple-600 to-pink-600' },
    { id: 'CLASS_NOTES', name: 'Class Notes', nameHi: 'हस्तलिखित क्लास नोट्स', icon: FileText, color: 'from-emerald-600 to-teal-600' },
    { id: 'CURRENT_AFFAIRS', name: 'Current Affairs', nameHi: 'समसामयिकी एवं मासिक पत्रिका', icon: Sparkles, color: 'from-amber-500 to-orange-600' },
    { id: 'PYQ', name: 'Previous Year Papers', nameHi: 'विगत वर्षों के हल प्रश्न पत्र (PYQ)', icon: Archive, color: 'from-rose-600 to-red-600' },
    { id: 'PRACTICE_SET', name: 'Practice Sets', nameHi: 'विषयवार प्रैक्टिस सेट्स', icon: CheckSquare, color: 'from-violet-600 to-purple-700' },
    { id: 'QUESTION_BANK', name: 'Question Banks', nameHi: '1000+ वस्तुनिष्ठ प्रश्न बैंक', icon: HelpCircle, color: 'from-cyan-600 to-blue-600' },
    { id: 'SHORT_NOTES', name: 'Short Notes & Mind Maps', nameHi: 'शॉर्ट नोट्स व माइंड मैप्स', icon: Zap, color: 'from-orange-500 to-amber-600' },
    { id: 'ONE_LINER', name: 'One Liners', nameHi: 'क्विक रिवीजन वन-लाइनर्स', icon: List, color: 'from-teal-600 to-emerald-700' },
    { id: 'SCHOOL_MATERIAL', name: 'School Material', nameHi: 'कक्षा 6 से 12 स्कूल सामग्री', icon: GraduationCap, color: 'from-green-600 to-teal-600' },
    { id: 'COMPETITIVE_EXAMS', name: 'Competitive Exams', nameHi: 'प्रतियोगी परीक्षा विशेषांक', icon: Trophy, color: 'from-indigo-600 to-blue-700' },
  ];

  const [dynamicTrendingTags, setDynamicTrendingTags] = useState<string[]>([]);

  // Quick Trending Chips for Search (synced from Admin Home Settings / Taxonomies + Library shortcuts)
  const trendingChips = useMemo<
    Array<{ label: string; query?: string; isNcert?: boolean; isPyq?: boolean; type?: string }>
  >(() => {
    const adminChips = dynamicTrendingTags.slice(0, 3).map((tag) => ({
      label: `🔥 ${tag}`,
      query: tag,
    }));
    return [
      ...adminChips,
      { label: '📘 NCERT Class 1-12', isNcert: true },
      { label: '📝 Previous Year Papers', isPyq: true },
    ];
  }, [dynamicTrendingTags]);

  // Subject quick list
  const subjectPills = [
    { id: '', label: isHindi ? 'सभी विषय' : 'All Subjects' },
    { id: 'Science', label: isHindi ? 'विज्ञान' : 'Science' },
    { id: 'Mathematics', label: isHindi ? 'गणित' : 'Mathematics' },
    { id: 'History', label: isHindi ? 'इतिहास' : 'History' },
    { id: 'Geography', label: isHindi ? 'भूगोल' : 'Geography' },
    { id: 'Polity', label: isHindi ? 'राजव्यवस्था' : 'Polity' },
    { id: 'Economics', label: isHindi ? 'अर्थशास्त्र' : 'Economics' },
    { id: 'General Hindi', label: isHindi ? 'सामान्य हिन्दी' : 'General Hindi' },
    { id: 'English', label: isHindi ? 'अंग्रेजी' : 'English' },
    { id: 'Reasoning', label: isHindi ? 'तर्कशक्ति' : 'Reasoning' },
    { id: 'General Awareness', label: isHindi ? 'सामान्य ज्ञान' : 'General Awareness' },
  ];

  // Classes list
  const classesList = ['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10 (Board)', 'Class 11', 'Class 12 (Board)', 'Competitive Exams', 'Graduation / College'];

  // Exams list
  const examsList = ['UPSSSC PET', 'SSC CGL', 'Railway RRB', 'UP Police', 'UPSC / UPPSC', 'Teaching (TET)', 'Banking'];

  // Fetch materials
  const fetchMaterials = async (page = 1, explicitSearch?: string) => {
    try {
      setLoading(true);

      // Dedicated tabs
      if (activeTab === 'featured') {
        const res = await api.materials.getFeatured();
        if (res.success) setMaterials(res.materials || []);
        return;
      }
      if (activeTab === 'my-library') {
        try {
          const libRes = await api.materials.getUserLibrary();
          if (libRes.success) {
            setSavedMaterials(libRes.savedMaterials || []);
            setDownloadHistory(libRes.downloadHistory || []);
          }
        } catch {
          // not logged in
        }
        return;
      }

      const searchEffective = (explicitSearch !== undefined ? explicitSearch : debouncedSearch).trim();

      if (activeTab === 'current-affairs') {
        const caParams: any = {};
        if (caCategory) caParams.category = caCategory;
        if (searchEffective) caParams.search = searchEffective;
        const res = await api.currentAffairs.getAll(caParams);
        if (res.success) setCurrentAffairs(res.items || []);
        return;
      }

      if (activeTab === 'ncert') {
        const ncertParams: Record<string, any> = {
          limit: 36,
        };
        if (searchEffective) {
          ncertParams.search = searchEffective;
        } else {
          ncertParams.classNumber = ncertClassNumber;
        }
        if (ncertSubject && ncertSubject !== 'ALL') {
          ncertParams.subject = ncertSubject;
        }
        if (ncertMedium && ncertMedium !== 'ALL') {
          ncertParams.medium = ncertMedium;
        }
        const ncertRes = await api.ncert.getAll(ncertParams);
        if (ncertRes.success) {
          setNcertBooks(ncertRes.data || []);
          if (ncertRes.pagination) {
            setPagination(ncertRes.pagination);
          }
        }
        setMaterials([]);
        return;
      }

      // Default or Filtered search (supports 'all', 'trending', or specific categories)
      const params: any = {
        page,
        limit: 12,
        sort: activeTab === 'trending' ? 'popular' : sortBy,
      };

      if (searchEffective) params.search = searchEffective;
      if (selectedCategory && selectedCategory !== 'ALL' && selectedCategory !== 'all') {
        params.category = selectedCategory;
      }

      if (activeTab === 'pyq') {
        params.materialType = 'PYQ';
        if (pyqExam && pyqExam !== 'ALL' && pyqExam !== 'All') params.examName = pyqExam;
        if (pyqYear && pyqYear !== 'ALL' && pyqYear !== 'All') params.year = pyqYear;
      } else {
        if (selectedType && selectedType !== 'ALL' && selectedType !== 'all') {
          params.materialType = selectedType;
        }
        if (
          selectedClass &&
          selectedClass !== 'ALL' &&
          selectedClass !== 'All' &&
          !selectedClass.toLowerCase().includes('all class')
        ) {
          params.classGrade = selectedClass;
        }
        if (
          selectedSubject &&
          selectedSubject !== 'ALL' &&
          selectedSubject !== 'All' &&
          !selectedSubject.toLowerCase().includes('all subject')
        ) {
          params.subject = selectedSubject;
        }
        if (
          selectedExam &&
          selectedExam !== 'ALL' &&
          selectedExam !== 'All' &&
          !selectedExam.toLowerCase().includes('all exam') &&
          !selectedExam.toLowerCase().includes('all target')
        ) {
          params.examName = selectedExam;
        }
      }

      if (selectedLanguage && selectedLanguage !== 'ALL' && selectedLanguage !== 'All' && selectedLanguage !== 'all') {
        params.language = selectedLanguage;
      }
      if (selectedFreeOnly && selectedFreeOnly !== 'ALL' && selectedFreeOnly !== 'All' && selectedFreeOnly !== '') {
        params.isFree = selectedFreeOnly;
      }

      const res = await api.materials.getAll(params);
      const loadedMaterials =
        res?.materials ||
        res?.items ||
        res?.data ||
        (Array.isArray(res) ? res : []);
      setMaterials(loadedMaterials);
      if (res?.pagination) {
        setPagination(res.pagination);
      }
    } catch (err) {
      console.error('Error loading materials:', err);
    } finally {
      setLoading(false);
    }
  };

  // Initial load categories, stats counts, & dynamic trending tags
  const loadStudyMeta = () => {
    api.categories.getAll().then(res => {
      if (res.success) setCategories(res.categories || []);
    }).catch(() => {});

    api.materials.getCategoryCounts().then(res => {
      if (res?.success) {
        setCategoryCounts(res.counts || {});
        setTotalResourcesCount(res.totalResources || 0);
      }
    }).catch(() => {});

    api.settings.getHomePage().then(res => {
      if (res?.success && Array.isArray(res.settings?.popularSearchTags)) {
        setDynamicTrendingTags(res.settings.popularSearchTags);
      }
    }).catch(() => {});
  };

  useEffect(() => {
    loadStudyMeta();
  }, []);

  useAutoRefreshOnFocus(() => {
    loadStudyMeta();
    fetchMaterials(1);
  });

  // Fetch NCERT subjects when ncertClassNumber changes
  useEffect(() => {
    if (activeTab === 'ncert') {
      api.ncert.getSubjects(ncertClassNumber).then(res => {
        if (res.success && res.data) {
          setAvailableNcertSubjects(res.data);
        }
      }).catch(() => {});
    }
  }, [ncertClassNumber, activeTab]);

  // Fetch when filters or tab change
  useEffect(() => {
    fetchMaterials(1);
  }, [
    activeTab,
    debouncedSearch,
    selectedCategory,
    selectedType,
    selectedClass,
    selectedSubject,
    selectedExam,
    selectedLanguage,
    selectedFreeOnly,
    sortBy,
    ncertClassNumber,
    ncertSubject,
    ncertMedium,
    pyqExam,
    pyqYear,
    caCategory,
  ]);

  const handleDownload = async (mat: Material) => {
    const mode = await triggerMaterialDownload(mat, () => api.materials.incrementDownload(mat.id));
    toastSuccess(
      mode === 'ebook'
        ? 'Opening printable E-Book — click "Save as PDF" to download PDF!'
        : 'Download started!'
    );
  };

  const handleToggleBookmark = async (mat: Material) => {
    try {
      const res = await api.materials.toggleBookmark(mat.id);
      if (res.success) {
        setMaterials(prev =>
          prev.map(m => (m.id === mat.id ? { ...m, isBookmarked: res.isBookmarked } : m))
        );
        toastSuccess(res.isBookmarked ? 'Saved to My Library' : 'Removed from Saved');
      }
    } catch (err: any) {
      toastError(err.message || 'Please log in to save study materials');
    }
  };

  const handleOpenReader = (mat: Material) => {
    setReaderMaterial(mat);
    setIsReaderOpen(true);
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setDebouncedSearch('');
    setSelectedCategory('');
    setSelectedType('');
    setSelectedClass('');
    setSelectedSubject('');
    setSelectedExam('');
    setSelectedLanguage('');
    setSelectedFreeOnly('');
    setSortBy('latest');
    setActiveTab('all');
  };

  const isFilterActive = (val: string) => {
    if (!val) return false;
    const v = val.toLowerCase().trim();
    return v !== 'all' && !v.includes('all exam') && !v.includes('all class') && !v.includes('all subject') && !v.includes('all target');
  };

  const hasActiveFilters = Boolean(
    debouncedSearch ||
      isFilterActive(selectedCategory) ||
      isFilterActive(selectedType) ||
      isFilterActive(selectedClass) ||
      isFilterActive(selectedSubject) ||
      isFilterActive(selectedExam) ||
      isFilterActive(selectedLanguage) ||
      isFilterActive(selectedFreeOnly) ||
      (sortBy && sortBy !== 'latest')
  );

  const activeFiltersCount = [
    debouncedSearch,
    isFilterActive(selectedCategory) ? selectedCategory : '',
    isFilterActive(selectedType) ? selectedType : '',
    isFilterActive(selectedClass) ? selectedClass : '',
    isFilterActive(selectedSubject) ? selectedSubject : '',
    isFilterActive(selectedExam) ? selectedExam : '',
    isFilterActive(selectedLanguage) ? selectedLanguage : '',
    isFilterActive(selectedFreeOnly) ? selectedFreeOnly : '',
    sortBy !== 'latest' ? sortBy : '',
  ].filter(Boolean).length;

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const q = searchQuery.trim();
    setDebouncedSearch(q);

    // If search query mentions NCERT or a school class
    const isNcertQuery = /ncert/i.test(q) || /\bclass\s*[-_]?\s*([1-9]|1[0-2])\b/i.test(q);
    if (isNcertQuery) {
      const match = q.match(/\bclass\s*[-_]?\s*([1-9]|1[0-2])\b/i);
      if (match) {
        setNcertClassNumber(parseInt(match[1], 10));
      }
      setActiveTab('ncert');
      setTimeout(() => {
        document.getElementById('ncert-explorer-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
      fetchMaterials(1, q);
      return;
    }

    fetchMaterials(1, q);
  };

  const handleChipClick = (chip: typeof trendingChips[0]) => {
    if (chip.isNcert) {
      setActiveTab('ncert');
      setTimeout(() => {
        document.getElementById('ncert-explorer-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
      return;
    }
    if (chip.isPyq) {
      setActiveTab('pyq');
      setTimeout(() => {
        document.getElementById('materials-catalog-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
      return;
    }
    setSearchQuery(chip.query || '');
    setDebouncedSearch(chip.query || '');
    if (chip.type) setSelectedType(chip.type);
    setActiveTab('all');
    fetchMaterials(1, chip.query);
    setTimeout(() => {
      document.getElementById('materials-catalog-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleStudentRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqTitle.trim()) {
      toastError('Please enter a topic or material title');
      return;
    }
    try {
      setReqSubmitting(true);
      const res = await api.materials.requestMaterial({
        title: reqTitle.trim(),
        examOrClass: reqExam.trim() || undefined,
        subject: reqSubject.trim() || undefined,
        language: reqLanguage,
        notes: reqNotes.trim() || undefined,
        studentName: reqName.trim() || undefined,
        studentEmail: reqContact.includes('@') ? reqContact.trim() : undefined,
        studentPhone: !reqContact.includes('@') && reqContact.trim() ? reqContact.trim() : undefined,
      });
      if (res.success) {
        toastSuccess('Your study material request was submitted! Our faculty will review it.');
        setIsRequestModalOpen(false);
        setReqTitle('');
        setReqExam('');
        setReqSubject('');
        setReqNotes('');
      }
    } catch (err: any) {
      toastError(err.message || 'Failed to submit request');
    } finally {
      setReqSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 py-6 sm:py-8 space-y-8">
      {/* Main Container */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 transition-all">

        {/* ---------------------------------------------------- */}
        {/* 1. SOFT-ELEVATED HERO BANNER & 3D RESOURCE VAULT     */}
        {/* ---------------------------------------------------- */}
        <div className="zepto-card bg-gradient-to-br from-white via-[#F8FAFF] to-indigo-50/60 text-slate-900 rounded-3xl p-5 sm:p-8 lg:p-9 relative overflow-hidden">
          {/* Subtle Ambient Soft Tints */}
          <div className="absolute top-0 right-1/4 -mt-16 w-80 h-80 bg-[#6C63FF]/8 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 right-0 -mb-16 -mr-16 w-72 h-72 bg-[#0B2A63]/6 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Left Column: Search & Intro */}
            <div className="lg:col-span-7 xl:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-[#0B2A63] text-xs font-extrabold tracking-wide">
                <BookOpen className="w-3.5 h-3.5 text-[#6C63FF]" />
                <span>{t('study.heroBadge', 'Digital Learning Library • All India Free Resources')}</span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-tight text-slate-900">
                {t('study.heroTitle', 'Notes, NCERT & E-Library')}
              </h1>

              <p className="text-xs sm:text-sm lg:text-base text-slate-600 leading-relaxed max-w-2xl font-medium">
                {t('study.heroSubtitle', 'Official NCERT textbooks (Classes 1-12), toppers\' handwritten notes, standard reference e-books, current affairs capsules, and solved PYQ papers — read online or download in 1 click.')}
              </p>

              {/* Soft Rounded Search Bar */}
              <form onSubmit={handleSearchSubmit} className="pt-1">
                <div className="flex items-center gap-2 bg-[#F3F5FA] text-slate-900 rounded-2xl p-1.5 border border-slate-200/80 focus-within:bg-white focus-within:border-[#6C63FF] focus-within:ring-2 focus-within:ring-[#6C63FF]/15 transition">
                  <Search className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 ml-2.5 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t('study.searchPlaceholder', 'Search notes, NCERT books, UPSSSC PET, Polity...')}
                    className="w-full min-w-0 bg-transparent text-xs sm:text-sm placeholder-slate-400 outline-none px-2 font-medium"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setDebouncedSearch('');
                        fetchMaterials(1, '');
                      }}
                      className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg shrink-0"
                      title={t('common.clearSearch', 'Clear search')}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-[#0B2A63] hover:bg-[#081f4b] text-white font-bold text-xs sm:text-sm shadow-sm transition shrink-0"
                  >
                    {t('common.search', 'Search')}
                  </button>
                </div>
              </form>

              {/* Clickable Trending Quick-Search Chips */}
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider shrink-0 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-500" />
                  <span>Trending:</span>
                </span>
                {trendingChips.map((chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleChipClick(chip)}
                    className="text-[11px] sm:text-xs font-bold px-3 py-1 rounded-full bg-white hover:bg-indigo-50 text-slate-700 hover:text-[#0B2A63] border border-slate-200 hover:border-[#6C63FF]/40 transition-all active:scale-95 shadow-2xs"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Right Column: Soft Elevated Library Vault Widget with 3D Icons */}
            <div className="lg:col-span-5 xl:col-span-4">
              <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 text-slate-900 shadow-sm space-y-3 relative overflow-hidden">
                <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                    </span>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0B2A63]">
                      Lo Samajh Lo E-Library
                    </span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Free Vault
                  </span>
                </div>

                {/* 3 Soft Metric Cards */}
                <div className="space-y-2">
                  {/* Stack 1: Total Resources */}
                  <div className="p-2.5 rounded-xl bg-slate-50/90 border border-slate-100 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center shrink-0 shadow-2xs">
                        <Icon3D name="ncert" alt="NCERT" className="w-8 h-8 object-contain" />
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold text-slate-500">Total Resources</p>
                        <p className="text-xs sm:text-sm font-black text-slate-900">
                          {totalResourcesCount > 0 ? `${totalResourcesCount}+ Verified PDFs` : '500+ Curated PDFs'}
                        </p>
                      </div>
                    </div>
                    <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-md bg-[#0B2A63] text-white shrink-0">
                      NCERT + Notes
                    </span>
                  </div>

                  {/* Stack 2: Bilingual Content */}
                  <div className="p-2.5 rounded-xl bg-slate-50/90 border border-slate-100 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center shrink-0 shadow-2xs">
                        <Icon3D name="current-affairs" alt="Bilingual" className="w-8 h-8 object-contain" />
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold text-slate-500">Bilingual Content</p>
                        <p className="text-xs sm:text-sm font-black text-slate-900">Hindi & English</p>
                      </div>
                    </div>
                    <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200 shrink-0">
                      द्विभाषी
                    </span>
                  </div>

                  {/* Stack 3: Instant Access */}
                  <div className="p-2.5 rounded-xl bg-slate-50/90 border border-slate-100 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center shrink-0 shadow-2xs">
                        <Icon3D name="notes" alt="Instant PDF" className="w-8 h-8 object-contain" />
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold text-slate-500">Instant Access</p>
                        <p className="text-xs sm:text-sm font-black text-slate-900">Read Online & 1-Click PDF</p>
                      </div>
                    </div>
                    <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-md bg-indigo-50 text-[#6C63FF] border border-indigo-200 shrink-0">
                      100% Free
                    </span>
                  </div>
                </div>

                <div className="pt-1 flex items-center justify-between text-[10px] text-slate-500 font-semibold">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    Verified by Lo Samajh Lo
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsRequestModalOpen(true)}
                    className="text-[#0B2A63] hover:text-[#6C63FF] underline font-bold"
                  >
                    Request PDF ↗
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ---------------------------------------------------- */}
        {/* 2. COMPACT CATEGORY GRID ("EXPLORE CATEGORIES")      */}
        {/* ---------------------------------------------------- */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#6C63FF]" />
              <h2 className="text-base sm:text-lg font-black text-slate-900 uppercase tracking-wide">
                {t('study.exploreCategories', 'Explore Categories')}
              </h2>
              <span className="text-xs font-bold text-slate-400">
                (11 Collections)
              </span>
            </div>
            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="text-xs font-bold text-rose-600 hover:underline inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t('common.clearFilters', 'Clear All Filters')}</span>
              </button>
            )}
          </div>

          {/* Sleek Horizontal Compact Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
            {categoryTiles.map(cat => {
              const Icon = cat.icon;
              const catIcon3d: Icon3DName | null =
                cat.id === 'NCERT'
                  ? 'ncert'
                  : cat.id === 'PYQ'
                  ? 'pyq'
                  : cat.id === 'CURRENT_AFFAIRS'
                  ? 'current-affairs'
                  : cat.id === 'HANDWRITTEN_NOTES' || cat.id === 'SHORT_NOTES' || cat.id === 'EBOOK' || cat.id === 'CLASS_NOTES'
                  ? 'notes'
                  : null;
              const isSelected =
                selectedType === cat.id ||
                (cat.id === 'NCERT' && activeTab === 'ncert') ||
                (cat.id === 'PYQ' && activeTab === 'pyq') ||
                (cat.id === 'CURRENT_AFFAIRS' && activeTab === 'current-affairs');

              const count =
                categoryCounts[cat.id] ||
                (cat.id === 'NCERT' ? (categoryCounts.NCERT || 120) : cat.id === 'CURRENT_AFFAIRS' ? (categoryCounts.CURRENT_AFFAIRS || 4) : 0);

              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    if (cat.id === 'NCERT') {
                      setActiveTab('ncert');
                      setSelectedType('');
                      setTimeout(() => {
                        document.getElementById('ncert-explorer-section')?.scrollIntoView({ behavior: 'smooth' });
                      }, 100);
                      return;
                    } else if (cat.id === 'PYQ') {
                      setActiveTab('pyq');
                      setSelectedType('');
                      setTimeout(() => {
                        document.getElementById('materials-catalog-section')?.scrollIntoView({ behavior: 'smooth' });
                      }, 100);
                    } else if (cat.id === 'CURRENT_AFFAIRS') {
                      setActiveTab('current-affairs');
                      setSelectedType('');
                      setTimeout(() => {
                        document.getElementById('materials-catalog-section')?.scrollIntoView({ behavior: 'smooth' });
                      }, 100);
                    } else {
                      setActiveTab('all');
                      setSelectedType(selectedType === cat.id ? '' : cat.id);
                      setTimeout(() => {
                        document.getElementById('materials-catalog-section')?.scrollIntoView({ behavior: 'smooth' });
                      }, 100);
                    }
                  }}
                  className={`p-2.5 sm:p-3 rounded-2xl border text-left transition-all duration-200 group relative overflow-hidden flex items-center justify-between gap-2.5 shadow-sm ${
                    isSelected
                      ? 'bg-gradient-to-r ' + cat.color + ' text-white border-transparent shadow-md scale-[1.02] ring-2 ring-indigo-500/20'
                      : 'bg-white text-slate-800 border-slate-200/80 hover:border-slate-300 hover:shadow hover:-translate-y-0.5'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110 ${
                      isSelected ? 'bg-white/95 shadow-xs' : 'bg-slate-50 border border-slate-100 text-[#0B2A63]'
                    }`}>
                      {catIcon3d ? (
                        <Icon3D
                          name={catIcon3d}
                          alt={cat.name}
                          className="w-7 h-7 object-contain"
                          fallback={<Icon className="w-4 h-4" />}
                        />
                      ) : (
                        <Icon className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xs font-extrabold truncate leading-tight">
                        {isHindi ? cat.nameHi : cat.name}
                      </h3>
                    </div>
                  </div>
                  {count > 0 && (
                    <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-full shrink-0 ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* ---------------------------------------------------- */}
        {/* 3. STREAMLINED VIEW TABS BAR                         */}
        {/* ---------------------------------------------------- */}
        <div id="materials-catalog-section" className="flex items-center justify-between gap-3 border-b border-slate-200 pb-2 overflow-x-auto">
          <div className="flex items-center gap-1.5 shrink-0">
            {[
              { id: 'all', label: t('study.allMaterials', 'All Materials'), count: pagination.total },
              { id: 'trending', label: isHindi ? '🔥 ट्रेंडिंग / लोकप्रिय' : '🔥 Trending / Top Downloaded' },
              { id: 'featured', label: isHindi ? '⭐ विशेष सामग्री' : '⭐ Featured', icon: Trophy },
              { id: 'my-library', label: t('study.myLibrarySaved', '🔖 My Saved Library'), count: savedMaterials.length },
            ].map(tab => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (tab.id !== 'all') setSelectedType('');
                  }}
                  className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-1.5 shrink-0 ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.count !== undefined && tab.count > 0 && (
                    <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Request PDF Button */}
            <button
              type="button"
              onClick={() => setIsRequestModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center gap-1.5 transition border border-indigo-200 shrink-0"
            >
              <Mail className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Request PDF</span>
              <span className="sm:hidden">Request</span>
            </button>

            {/* Filter Trigger Button for Mobile */}
            <button
              onClick={() => setIsFilterDrawerOpen(true)}
              className="md:hidden px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 shrink-0 shadow-sm"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#6C63FF]" />
              <span>{t('common.filters', 'Filters')}</span>
              {hasActiveFilters && (
                <span className="w-2 h-2 rounded-full bg-rose-500" />
              )}
            </button>
          </div>
        </div>

        {/* ---------------------------------------------------- */}
        {/* 4. UNIFIED 1-ROW FLOATING FILTER BAR                 */}
        {/* ---------------------------------------------------- */}
        {activeTab !== 'current-affairs' && activeTab !== 'my-library' && (
          <div className="bg-white rounded-2xl p-3 sm:p-3.5 border border-slate-200/80 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5 flex-1">
                {/* Target Exam */}
                <div className="w-full sm:w-auto min-w-[140px]">
                  <select
                    value={selectedExam}
                    onChange={(e) => setSelectedExam(e.target.value)}
                    className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-none focus:border-[#6C63FF] text-slate-700"
                  >
                    <option value="">{t('study.allExams', '🎯 All Target Exams')}</option>
                    {examsList.map(e => (
                      <option key={e} value={e}>{e}</option>
                    ))}
                  </select>
                </div>

                {/* Subject */}
                <div className="w-full sm:w-auto min-w-[140px]">
                  <select
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-none focus:border-[#6C63FF] text-slate-700"
                  >
                    <option value="">{t('study.allSubjects', '📚 All Subjects')}</option>
                    {subjectPills.filter(s => s.id).map(s => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>
                </div>

                {/* Class / Level */}
                <div className="w-full sm:w-auto min-w-[130px]">
                  <select
                    value={selectedClass}
                    onChange={(e) => setSelectedClass(e.target.value)}
                    className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-none focus:border-[#6C63FF] text-slate-700"
                  >
                    <option value="">{t('study.allClasses', '🏫 All Classes / Levels')}</option>
                    {classesList.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                {/* Language Segmented Pill Toggle */}
                <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-xs">
                  {[
                    { id: '', label: 'All' },
                    { id: 'HINDI', label: 'हिंदी' },
                    { id: 'ENGLISH', label: 'EN' },
                  ].map(lang => (
                    <button
                      key={lang.id}
                      type="button"
                      onClick={() => setSelectedLanguage(lang.id)}
                      className={`px-2.5 py-1.5 rounded-lg font-bold transition text-xs ${
                        selectedLanguage === lang.id
                          ? 'bg-slate-900 text-white shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>

                {/* Access: All | Free | Pro */}
                <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-xs">
                  {[
                    { id: '', label: 'All' },
                    { id: 'true', label: 'Free' },
                    { id: 'false', label: 'Pro' },
                  ].map(acc => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => setSelectedFreeOnly(selectedFreeOnly === acc.id ? '' : acc.id)}
                      className={`px-2.5 py-1.5 rounded-lg font-bold transition text-xs ${
                        selectedFreeOnly === acc.id
                          ? acc.id === 'true'
                            ? 'bg-emerald-600 text-white shadow-sm'
                            : acc.id === 'false'
                            ? 'bg-purple-600 text-white shadow-sm'
                            : 'bg-slate-900 text-white shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {acc.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort By & Reset Filters */}
              <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
                <div className="flex items-center gap-1.5">
                  <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-none text-slate-700"
                  >
                    <option value="latest">{t('study.sortNewest', 'Newest First')}</option>
                    <option value="popular">{t('study.sortDownloaded', 'Most Downloaded')}</option>
                    <option value="views">{t('study.sortViewed', 'Most Viewed')}</option>
                    <option value="oldest">{t('study.sortOldest', 'Oldest First')}</option>
                  </select>
                </div>

                {hasActiveFilters && (
                  <button
                    onClick={clearAllFilters}
                    className="px-3 py-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 font-bold text-xs flex items-center gap-1 transition border border-rose-200"
                    title="Reset Filters"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Reset ({activeFiltersCount})</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* TAB A: NCERT HIERARCHICAL EXPLORER                   */}
        {/* ---------------------------------------------------- */}
        {activeTab === 'ncert' && (
          <div id="ncert-explorer-section" className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-blue-600" />
                  <span>{t('study.ncertSectionTitle', 'NCERT Textbooks & Solutions (Class 1-12)')}</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {t('study.ncertSectionSubtitle', 'National Council of Educational Research and Training official curriculum.')}
                </p>
              </div>

              <Link
                to={`/study-material/ncert/class-${ncertClassNumber}`}
                className="px-4 py-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold text-xs flex items-center gap-1.5 transition shrink-0 border border-blue-200"
              >
                <span>{t('study.dedicatedNcertPortal', 'Dedicated NCERT Portal')} ↗</span>
              </Link>
            </div>

            {/* Class Pills (Classes 1 to 12) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-500 uppercase flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-blue-600" />
                  <span>{t('study.selectClass', 'Select Class')}:</span>
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  {t('study.showingBooksFor', 'Showing textbooks for')} <strong>{isHindi ? `कक्षा ${ncertClassNumber}` : `Class ${ncertClassNumber}`}</strong>
                </span>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
                {Array.from({ length: 12 }, (_, i) => i + 1).map((cls) => {
                  const isSelected = ncertClassNumber === cls;
                  return (
                    <button
                      key={cls}
                      onClick={() => {
                        setNcertClassNumber(cls);
                        setNcertSubject('ALL');
                      }}
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold transition shrink-0 flex items-center justify-center min-w-[70px] ${
                        isSelected
                          ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <span>{isHindi ? `कक्षा ${cls}` : `Class ${cls}`}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Subject Selector & Medium Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2 border-t border-slate-100">
              {/* Subjects */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 flex-1">
                <span className="text-xs font-extrabold text-slate-500 uppercase shrink-0">{t('study.subject', 'Subject')}:</span>
                <button
                  onClick={() => setNcertSubject('ALL')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition shrink-0 border ${
                    ncertSubject === 'ALL'
                      ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {t('study.allSubjects', 'All Subjects')}
                </button>
                {(availableNcertSubjects.length > 0
                  ? availableNcertSubjects
                  : ['Science', 'Mathematics', 'Social Science', 'Hindi', 'English', 'Sanskrit']
                ).map((s) => (
                  <button
                    key={s}
                    onClick={() => setNcertSubject(s)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition shrink-0 border ${
                      ncertSubject === s
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>

              {/* Medium */}
              <div className="flex items-center gap-2 shrink-0 border-t md:border-t-0 pt-2 md:pt-0">
                <span className="text-xs font-extrabold text-slate-500 uppercase flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5 text-blue-600" />
                  <span>{t('study.medium', 'Medium')}:</span>
                </span>
                {['ALL', 'English', 'Hindi', 'Urdu'].map((med) => (
                  <button
                    key={med}
                    onClick={() => setNcertMedium(med)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                      ncertMedium === med
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {med === 'ALL' ? t('common.all', 'All') : med}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* TAB B: PYQ HIERARCHICAL EXPLORER                     */}
        {/* ---------------------------------------------------- */}
        {activeTab === 'pyq' && (
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <Archive className="w-5 h-5 text-rose-600" />
                  <span>{isHindi ? 'विगत वर्ष प्रश्न पत्र (PYQ) एक्सप्लोरर' : 'Previous Year Papers (PYQ) Explorer'}</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isHindi ? 'आयोग द्वारा आयोजित वास्तविक परीक्षाओं के हल किए गए प्रश्न पत्र (परीक्षा → वर्ष → पेपर → शिफ्ट)।' : 'Official previous years solved question papers (Exam → Year → Paper → Shift).'}
                </p>
              </div>

              {/* Exam Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {['UPSSSC PET', 'SSC CGL', 'Railway RRB', 'UP Police', 'UPSC / UPPSC'].map(e => (
                  <button
                    key={e}
                    onClick={() => setPyqExam(e)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
                      pyqExam === e
                        ? 'bg-rose-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </div>

            {/* Year Selector */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <span className="text-xs font-extrabold text-slate-500 uppercase shrink-0">{t('study.year', 'Year')}:</span>
              {['2026', '2025', '2024', '2023', '2022', '2021'].map(y => (
                <button
                  key={y}
                  onClick={() => setPyqYear(y)}
                  className={`px-3.5 py-1 rounded-full text-xs font-bold transition shrink-0 border ${
                    pyqYear === y
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {y}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* TAB C: CURRENT AFFAIRS SYSTEM                        */}
        {/* ---------------------------------------------------- */}
        {activeTab === 'current-affairs' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex items-center gap-2 overflow-x-auto">
              {[
                { id: '', label: isHindi ? 'समस्त करेंट अफेयर्स' : 'All Current Affairs' },
                { id: 'NATIONAL', label: isHindi ? 'राष्ट्रीय' : 'National' },
                { id: 'INTERNATIONAL', label: isHindi ? 'अंतर्राष्ट्रीय' : 'International' },
                { id: 'ECONOMY', label: isHindi ? 'अर्थव्यवस्था' : 'Economy & Banking' },
                { id: 'SCIENCE_TECH', label: isHindi ? 'विज्ञान व तकनीक' : 'Science & Tech' },
                { id: 'SPORTS', label: isHindi ? 'खेलकूद' : 'Sports' },
                { id: 'AWARDS', label: isHindi ? 'पुरस्कार' : 'Awards' },
                { id: 'SCHEMES', label: isHindi ? 'सरकारी योजनाएं' : 'Govt Schemes' },
              ].map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setCaCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition shrink-0 border ${
                    caCategory === cat.id
                      ? 'bg-[#6C63FF] text-white border-[#6C63FF] shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {currentAffairs.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80">
                <Sparkles className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-800">
                  {isHindi ? 'कोई समसामयिकी लेख नहीं मिला' : 'No current affairs articles found'}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {isHindi ? 'आपके चुने गए फ़िल्टर के अनुसार कोई समसामयिकी लेख उपलब्ध नहीं है।' : 'No current affairs articles match your selected filter.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {currentAffairs.map(item => (
                  <div
                    key={item.id}
                    className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 font-bold border border-amber-200">
                          {item.category}
                        </span>
                        <span className="text-slate-400 font-medium">
                          {new Date(item.date).toLocaleDateString(isHindi ? 'hi-IN' : 'en-US', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>

                      <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                        {item.title}
                      </h3>

                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3 whitespace-pre-line">
                        {item.content}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500 font-semibold italic">
                        {isHindi ? 'स्रोत' : 'Source'}: {item.source || (isHindi ? 'आधिकारिक बुलेटिन' : 'Official Bulletin')}
                      </span>
                      {item.pdfUrl ? (
                        <a
                          href={resolveBackendUrl(item.pdfUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 transition"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{isHindi ? 'मासिक PDF' : 'Monthly PDF'}</span>
                        </a>
                      ) : (
                        <span className="text-[11px] text-slate-400">
                          👁️ {item.viewsCount || 0} Readers
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* TAB D: USER LIBRARY (SAVED & DOWNLOAD HISTORY)       */}
        {/* ---------------------------------------------------- */}
        {activeTab === 'my-library' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <Bookmark className="w-5 h-5 text-rose-500" />
                  <span>{t('study.myLibrary', 'My Library')}</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {t('study.myLibrarySubtitle', 'Access your bookmarked study materials and download history anytime.')}
                </p>
              </div>

              <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-2xl">
                <button
                  onClick={() => setLibrarySubTab('saved')}
                  className={`px-4 py-1.5 rounded-xl text-xs font-bold transition ${
                    librarySubTab === 'saved' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {t('study.saved', 'Saved')} ({savedMaterials.length})
                </button>
                <button
                  onClick={() => setLibrarySubTab('history')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                    librarySubTab === 'history' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {t('study.downloadHistory', 'Download History')} ({downloadHistory.length})
                </button>
              </div>
            </div>

            {librarySubTab === 'saved' ? (
              savedMaterials.length === 0 ? (
                <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80">
                  <Bookmark className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <h3 className="text-base font-bold text-slate-800">{t('study.noSavedMaterials', 'No saved materials yet')}</h3>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                    {t('study.noSavedMaterialsDesc', 'Bookmark any study material to easily find and revise it here later.')}
                  </p>
                  <button
                    onClick={() => setActiveTab('all')}
                    className="mt-4 px-5 py-2 rounded-xl bg-[#6C63FF] text-white font-bold text-xs hover:opacity-95 transition"
                  >
                    {t('study.exploreStudyMaterials', 'Explore Study Materials')}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {savedMaterials.map(mat => (
                    <MaterialCard
                      key={mat.id}
                      material={mat}
                      onReadOnline={handleOpenReader}
                      onDownload={handleDownload}
                      onBookmark={handleToggleBookmark}
                    />
                  ))}
                </div>
              )
            ) : downloadHistory.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80">
                <Download className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-800">{t('study.noHistory', 'No downloads yet')}</h3>
                <p className="text-xs text-slate-500 mt-1">{t('study.noHistoryDesc', 'Materials you download will appear here for fast offline re-access.')}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {downloadHistory.map(mat => (
                  <MaterialCard
                    key={mat.id}
                    material={mat}
                    onReadOnline={handleOpenReader}
                    onDownload={handleDownload}
                    onBookmark={handleToggleBookmark}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* 5. MAIN CATALOG / RESULT CARDS SECTION               */}
        {/* ---------------------------------------------------- */}
        {activeTab !== 'current-affairs' && activeTab !== 'my-library' && (
          <div className="space-y-6">
            {/* Status info bar */}
            <div className="flex items-center justify-between text-xs text-slate-500 px-1">
              <span>
                {activeTab === 'ncert' ? (
                  <>
                    {isHindi ? 'दिखाई जा रही हैं:' : 'Showing:'} <strong className="text-slate-800">{ncertBooks.length}</strong> {isHindi ? `आधिकारिक NCERT पुस्तकें (कक्षा ${ncertClassNumber})` : `official NCERT books (Class ${ncertClassNumber})`}
                  </>
                ) : (
                  <>
                    {isHindi ? 'दिखाए जा रहे हैं:' : 'Showing:'} <strong className="text-slate-800">{materials.length}</strong> {isHindi ? 'परिणाम' : 'results'}
                    {pagination.total > 0 && ` (${isHindi ? 'कुल' : 'Total'} ${pagination.total})`}
                  </>
                )}
              </span>

              {activeTab === 'ncert' ? (
                ncertSubject !== 'ALL' && (
                  <span className="font-semibold text-blue-600">
                    {t('study.subject', 'Subject')}: {ncertSubject}
                  </span>
                )
              ) : (
                selectedSubject && (
                  <span className="font-semibold text-[#6C63FF]">
                    {t('study.subject', 'Subject')}: {selectedSubject}
                  </span>
                )
              )}
            </div>

            {/* NCERT Books View vs General Materials View */}
            {activeTab === 'ncert' ? (
              loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                    <div key={i} className="bg-white rounded-3xl p-6 border border-slate-200 animate-pulse space-y-4">
                      <div className="h-4 bg-slate-200 rounded w-1/2"></div>
                      <div className="h-6 bg-slate-200 rounded w-3/4"></div>
                      <div className="h-28 bg-slate-100 rounded-2xl"></div>
                      <div className="h-8 bg-slate-200 rounded"></div>
                    </div>
                  ))}
                </div>
              ) : ncertBooks.length === 0 ? (
                /* Smart Empty State */
                <div className="bg-white rounded-3xl p-8 sm:p-12 text-center border border-slate-200/80 space-y-4 max-w-2xl mx-auto shadow-sm">
                  <BookOpen className="w-14 h-14 text-slate-300 mx-auto" />
                  <h3 className="text-lg font-bold text-slate-800">
                    {isHindi ? `कक्षा ${ncertClassNumber} के लिए कोई पुस्तक नहीं मिली` : `No textbooks found for Class ${ncertClassNumber}`}
                  </h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    {isHindi ? 'चयनित विषय अथवा माध्यम में कोई पुस्तक नहीं मिली। कृपया फ़िल्टर रीसेट करें।' : 'No textbooks found matching your selected subject or medium. Try resetting filters.'}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                      onClick={() => {
                        setNcertSubject('ALL');
                        setNcertMedium('ALL');
                      }}
                      className="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs shadow-md hover:bg-blue-700 transition"
                    >
                      {t('common.clearFilters', 'Clear Filters')}
                    </button>
                    <button
                      onClick={() => {
                        setReqTitle(`NCERT Class ${ncertClassNumber} ${ncertSubject !== 'ALL' ? ncertSubject : ''} Textbook`);
                        setReqExam(`Class ${ncertClassNumber}`);
                        setIsRequestModalOpen(true);
                      }}
                      className="px-6 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition flex items-center gap-1.5"
                    >
                      <Mail className="w-3.5 h-3.5 text-blue-600" />
                      <span>Request this Textbook</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {ncertBooks.map(book => (
                    <NcertBookGridCard
                      key={book.id}
                      book={book}
                      onReadOnline={(b) => {
                        setNcertReaderBook(b);
                        setIsNcertReaderOpen(true);
                      }}
                      onDownload={(b) => {
                        api.ncert.trackDownload(b.id).catch(() => {});
                        const zipUrl = getNcertCompleteBookZipUrl(b.officialPdfUrl);
                        const fileName = `NCERT-Class-${b.classNumber}-${b.subject}-${b.bookName}.zip`;
                        triggerInstantDownload(zipUrl, fileName);
                      }}
                    />
                  ))}
                </div>
              )
            ) : loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                  <div key={i} className="bg-white rounded-3xl p-6 border border-slate-200 animate-pulse space-y-4">
                    <div className="h-4 bg-slate-200 rounded w-1/2"></div>
                    <div className="h-6 bg-slate-200 rounded w-3/4"></div>
                    <div className="h-28 bg-slate-100 rounded-2xl"></div>
                    <div className="h-8 bg-slate-200 rounded"></div>
                  </div>
                ))}
              </div>
            ) : materials.length === 0 ? (
              /* Smart Empty State ("0 Results") with Request PDF Feature */
              <div className="bg-white rounded-3xl p-8 sm:p-12 text-center border border-slate-200/80 space-y-5 max-w-2xl mx-auto shadow-sm">
                <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto shadow-inner">
                  <FileText className="w-8 h-8" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-lg sm:text-xl font-black text-slate-900">
                    {isHindi ? 'कोई अध्ययन सामग्री नहीं मिली' : 'No Study Materials Found'}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                    {hasActiveFilters
                      ? (isHindi ? 'आपके चयनित फ़िल्टर या खोज के लिए कोई सामग्री उपलब्ध नहीं है। फ़िल्टर रीसेट करें या नया मटेरियल मंगवाएं।' : 'No study materials match your search or selected filters. Try clearing filters or submit a request for this topic!')
                      : (isHindi ? 'वर्तमान में कोई सामग्री उपलब्ध नहीं है।' : 'No published study materials available right now.')}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  {hasActiveFilters && (
                    <button
                      onClick={clearAllFilters}
                      className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition"
                    >
                      {t('common.clearFilters', 'Clear All Filters')}
                    </button>
                  )}

                  <button
                    onClick={() => {
                      setReqTitle(searchQuery || (selectedSubject ? `${selectedSubject} Notes` : ''));
                      setReqExam(selectedExam || '');
                      setReqSubject(selectedSubject || '');
                      setIsRequestModalOpen(true);
                    }}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-[#6C63FF] hover:opacity-95 text-white font-bold text-xs shadow-md transition flex items-center gap-2"
                  >
                    <Mail className="w-4 h-4" />
                    <span>{isHindi ? 'सामग्री का अनुरोध करें (Request this PDF)' : 'Can\'t find what you need? Request this PDF'}</span>
                  </button>
                </div>
              </div>
            ) : (
              /* High-Trust Material Cards Grid */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {materials.map(mat => (
                  <MaterialCard
                    key={mat.id}
                    material={mat}
                    onReadOnline={handleOpenReader}
                    onDownload={handleDownload}
                    onBookmark={handleToggleBookmark}
                  />
                ))}
              </div>
            )}

            {/* Server-Side Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-6 border-t border-slate-200">
                <button
                  disabled={pagination.page <= 1}
                  onClick={() => fetchMaterials(pagination.page - 1)}
                  className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 disabled:opacity-40 hover:bg-slate-50 transition"
                >
                  ← {t('common.previous', 'Previous')}
                </button>

                <span className="text-xs font-bold text-slate-600 px-3">
                  {t('common.page', 'Page')} {pagination.page} {t('common.of', 'of')} {pagination.totalPages}
                </span>

                <button
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => fetchMaterials(pagination.page + 1)}
                  className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 disabled:opacity-40 hover:bg-slate-50 transition"
                >
                  {t('common.next', 'Next')} →
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ---------------------------------------------------- */}
      {/* 6. STUDENT PDF REQUEST MODAL                         */}
      {/* ---------------------------------------------------- */}
      {isRequestModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-100 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-extrabold uppercase mb-1">
                  <Mail className="w-3 h-3" />
                  <span>Student Demand Desk</span>
                </div>
                <h3 className="text-lg font-black text-slate-900">
                  {isHindi ? 'अध्ययन सामग्री / PDF का अनुरोध करें' : 'Request Study Material or PDF Book'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isHindi ? 'हमारी फैकल्टी 24–48 घंटों में आपके लिए उपयुक्त सामग्री उपलब्ध कराएगी।' : 'Our faculty will source, verify, and upload your requested PDF notes within 24–48 hours.'}
                </p>
              </div>
              <button
                onClick={() => setIsRequestModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleStudentRequestSubmit} className="space-y-4 text-xs font-semibold">
              <div className="space-y-1">
                <label className="text-slate-700 font-bold">Topic / Book / Exam Name *</label>
                <input
                  type="text"
                  required
                  value={reqTitle}
                  onChange={(e) => setReqTitle(e.target.value)}
                  placeholder="e.g. Class 10 Science Chapter 2 Notes / UPSSSC PET GS Capsule"
                  className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-indigo-600 text-slate-900 font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-700 font-bold">Target Exam / Class</label>
                  <input
                    type="text"
                    value={reqExam}
                    onChange={(e) => setReqExam(e.target.value)}
                    placeholder="e.g. UP Police / Class 10 Board"
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-indigo-600 text-slate-900 font-medium"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-700 font-bold">Subject</label>
                  <input
                    type="text"
                    value={reqSubject}
                    onChange={(e) => setReqSubject(e.target.value)}
                    placeholder="e.g. History / Science / Maths"
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-indigo-600 text-slate-900 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-700 font-bold">Language Preference</label>
                  <select
                    value={reqLanguage}
                    onChange={(e) => setReqLanguage(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 outline-none text-slate-900 font-medium"
                  >
                    <option value="Bilingual">द्विभाषी / Bilingual</option>
                    <option value="Hindi">हिंदी / Hindi</option>
                    <option value="English">English</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-700 font-bold">Your Name (Optional)</label>
                  <input
                    type="text"
                    value={reqName}
                    onChange={(e) => setReqName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-indigo-600 text-slate-900 font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-700 font-bold">Email or Phone (to get notified when uploaded)</label>
                <input
                  type="text"
                  value={reqContact}
                  onChange={(e) => setReqContact(e.target.value)}
                  placeholder="e.g. student@gmail.com or 9876543210"
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-indigo-600 text-slate-900 font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-700 font-bold">Additional Details / Chapter / Specific Need</label>
                <textarea
                  rows={2}
                  value={reqNotes}
                  onChange={(e) => setReqNotes(e.target.value)}
                  placeholder="e.g. Please include PYQ questions with solutions and Hindi medium diagram..."
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-indigo-600 text-slate-900 font-medium"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsRequestModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reqSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-[#6C63FF] hover:opacity-95 text-white font-bold shadow-md transition disabled:opacity-50"
                >
                  {reqSubmitting ? 'Submitting...' : 'Submit PDF Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 7. MOBILE FILTER DRAWER                              */}
      {/* ---------------------------------------------------- */}
      {isFilterDrawerOpen && (
        <div className="fixed inset-0 z-50 flex bg-black/60 backdrop-blur-sm lg:hidden">
          <div className="w-full max-w-xs bg-white h-full p-6 overflow-y-auto space-y-6 shadow-2xl ml-auto flex flex-col justify-between">
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Filter className="w-4 h-4 text-[#6C63FF]" />
                  <span>{t('study.filterSettings', 'Filter Settings')}</span>
                </h3>
                <button
                  onClick={() => setIsFilterDrawerOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Subject */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">{t('study.subject', 'Subject')}</label>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl p-2.5"
                >
                  <option value="">{t('study.allSubjects', 'All Subjects')}</option>
                  {subjectPills.filter(s => s.id).map(s => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </select>
              </div>

              {/* Class */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">{t('study.classGrade', 'Class / Grade')}</label>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl p-2.5"
                >
                  <option value="">{t('study.allClasses', 'All Classes')}</option>
                  {classesList.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Exam */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">{t('study.targetExam', 'Target Exam')}</label>
                <select
                  value={selectedExam}
                  onChange={(e) => setSelectedExam(e.target.value)}
                  className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl p-2.5"
                >
                  <option value="">{t('study.allExams', 'All Exams')}</option>
                  {examsList.map(e => (
                    <option key={e} value={e}>{e}</option>
                  ))}
                </select>
              </div>

              {/* Language */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">{t('study.language', 'Language')}</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {['', 'HINDI', 'ENGLISH'].map(lang => (
                    <button
                      key={lang}
                      onClick={() => setSelectedLanguage(lang)}
                      className={`py-1.5 rounded-lg text-xs font-bold border text-center ${
                        selectedLanguage === lang ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {lang === '' ? t('common.all', 'All') : lang === 'HINDI' ? 'हिन्दी' : 'Eng'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex gap-2">
              <button
                onClick={clearAllFilters}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs"
              >
                {t('study.reset', 'Reset')}
              </button>
              <button
                onClick={() => setIsFilterDrawerOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-[#6C63FF] text-white font-bold text-xs shadow-md"
              >
                {t('study.applyFilters', 'Apply Filters')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* In-Browser PDF Reader Modal */}
      <PdfReaderModal
        material={readerMaterial}
        isOpen={isReaderOpen}
        onClose={() => setIsReaderOpen(false)}
        onBookmarkToggle={(id) => {
          setMaterials(prev =>
            prev.map(m => (m.id === id ? { ...m, isBookmarked: !m.isBookmarked } : m))
          );
        }}
      />

      {/* NCERT Official Reader Modal */}
      <NcertReaderModal
        book={ncertReaderBook}
        isOpen={isNcertReaderOpen}
        onClose={() => setIsNcertReaderOpen(false)}
      />
    </div>
  );
};

// ----------------------------------------------------
// Reusable High-Trust Material Card Component
// ----------------------------------------------------
interface MaterialCardProps {
  material: Material;
  onReadOnline: (m: Material) => void;
  onDownload: (m: Material) => void;
  onBookmark: (m: Material) => void;
}

const getSubjectCoverGradient = (subjectName: string): string => {
  const s = (subjectName || '').toLowerCase();
  if (s.includes('sci')) return 'from-blue-600 via-indigo-600 to-cyan-600';
  if (s.includes('math')) return 'from-emerald-600 via-teal-600 to-green-700';
  if (s.includes('hist')) return 'from-amber-600 via-orange-600 to-yellow-700';
  if (s.includes('geo')) return 'from-teal-600 via-cyan-700 to-blue-700';
  if (s.includes('polity') || s.includes('const')) return 'from-violet-600 via-purple-700 to-indigo-800';
  if (s.includes('econ')) return 'from-rose-600 via-pink-600 to-red-700';
  if (s.includes('hind')) return 'from-orange-600 via-red-600 to-amber-700';
  if (s.includes('eng')) return 'from-purple-600 via-indigo-700 to-blue-800';
  return 'from-slate-800 via-indigo-900 to-slate-900';
};

const MaterialCard: React.FC<MaterialCardProps> = ({
  material,
  onReadOnline,
  onDownload,
  onBookmark,
}) => {
  const { isHindi, t } = useLanguage();

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-5 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group space-y-3.5 relative overflow-hidden">
      <div>
        {/* Top Badges Row */}
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="px-2.5 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 text-[10px] font-black tracking-wide uppercase border border-indigo-100/80">
            {material.materialType?.replace('_', ' ') || 'NOTES'}
          </span>

          <div className="flex items-center gap-1.5">
            {/* Language badge */}
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
              {material.language === 'HINDI' ? 'हिंदी' : material.language === 'ENGLISH' ? 'EN' : 'द्विभाषी'}
            </span>

            {/* Access badge */}
            {material.isFree ? (
              <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-black border border-emerald-200">
                FREE
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 text-[10px] font-black border border-amber-200">
                PRO
              </span>
            )}

            {/* Bookmark button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onBookmark(material);
              }}
              className={`p-1.5 rounded-lg border transition ${
                material.isBookmarked
                  ? 'bg-rose-50 text-rose-600 border-rose-200'
                  : 'text-slate-400 hover:text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
              title={material.isBookmarked ? 'Saved to library' : 'Save material'}
            >
              <Bookmark className={`w-3.5 h-3.5 ${material.isBookmarked ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {/* Visual Cover / Auto-Thumbnail */}
        <div className="mb-3 overflow-hidden rounded-2xl">
          {material.thumbnail ? (
            <div className="h-32 sm:h-36 w-full rounded-2xl overflow-hidden bg-slate-100 relative">
              <img
                src={material.thumbnail}
                alt={material.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </div>
          ) : (
            <div className={`h-32 sm:h-36 w-full rounded-2xl p-4 bg-gradient-to-br ${getSubjectCoverGradient(material.subject)} text-white flex flex-col justify-between relative overflow-hidden shadow-sm group-hover:shadow transition`}>
              <FileText className="absolute -right-2 -bottom-2 w-24 h-24 text-white/10 pointer-events-none transform -rotate-12" />
              <div className="flex items-center justify-between z-10">
                <span className="text-[10px] font-black uppercase tracking-wider bg-white/20 backdrop-blur-sm px-2 py-0.5 rounded">
                  {material.materialType?.replace('_', ' ') || 'PDF NOTES'}
                </span>
                <span className="text-[9px] font-bold tracking-widest text-white/80 uppercase">
                  Lo Samajh Lo
                </span>
              </div>
              <div className="z-10">
                <p className="text-xs sm:text-sm font-black truncate">{material.subject}</p>
                <p className="text-[10px] text-white/80 truncate">{material.examName || material.classGrade || 'Study Material'}</p>
              </div>
            </div>
          )}
        </div>

        {/* Material Title */}
        <Link
          to={`/study-materials/${material.slug || material.id}`}
          className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-[#6C63FF] line-clamp-2 transition leading-snug block"
        >
          {material.title}
        </Link>

        {/* Target Meta / Subject Pills */}
        <div className="flex flex-wrap items-center gap-1.5 mt-2.5 text-[10px] text-slate-600 font-semibold">
          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
            🎯 {material.examName || 'Competitive Exams'}
          </span>
          {material.classGrade && (
            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
              🏫 {material.classGrade}
            </span>
          )}
          <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700">
            📚 {material.subject}
          </span>
        </div>
      </div>

      {/* Card Footer: Micro-Trust Metadata Row & Dual Actions */}
      <div className="pt-2.5 border-t border-slate-100 space-y-2.5">
        <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
          <span>📄 {material.pageCount || 1} {isHindi ? 'पृष्ठ' : 'pp.'} • 📦 {material.fileSize}</span>
          <span className="flex items-center gap-1 text-emerald-600 font-bold">
            <Download className="w-3 h-3" />
            {(material.downloadsCount || 0).toLocaleString()} DLs
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Read Online Button */}
          <button
            type="button"
            onClick={() => onReadOnline(material)}
            className="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 transition"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#6C63FF]" />
            <span>{t('study.readOnline', 'Read Online')}</span>
          </button>

          {/* Download Button */}
          <button
            type="button"
            onClick={() => onDownload(material)}
            className="flex-1 py-2 rounded-xl bg-[#6C63FF] hover:bg-indigo-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t('common.download', 'Download')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

// ----------------------------------------------------
// Reusable NCERT Book Grid Card Component
// ----------------------------------------------------
interface NcertBookGridCardProps {
  book: NcertBook;
  onReadOnline: (b: NcertBook) => void;
  onDownload: (b: NcertBook) => void;
}

const NcertBookGridCard: React.FC<NcertBookGridCardProps> = ({
  book,
  onReadOnline,
  onDownload,
}) => {
  const { isHindi, t } = useLanguage();
  const detailUrl = `/study-material/ncert/class-${book.classNumber}/${encodeURIComponent(
    book.subject.toLowerCase()
  )}/${book.slug}`;

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-5 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group space-y-4">
      <div>
        {/* Top Badges */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5">
            <span className="px-2.5 py-0.5 rounded-full bg-[#0B2A63] text-white text-[11px] font-extrabold tracking-wide">
              {isHindi ? `कक्षा ${book.classNumber}` : `Class ${book.classNumber}`}
            </span>
            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-extrabold border border-slate-200">
              {book.medium}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <ShieldCheck className="w-3 h-3 text-emerald-600" />
            <span>{isHindi ? 'आधिकारिक NCERT' : 'Official NCERT'}</span>
          </span>
        </div>

        {/* Thumbnail + Title Row */}
        <div className="flex items-start gap-3.5">
          <div className="w-16 h-20 rounded-xl bg-gradient-to-br from-slate-50 to-indigo-50/70 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center p-1 group-hover:scale-105 transition-transform">
            {book.coverImageUrl ? (
              <img
                src={book.coverImageUrl}
                alt={book.bookName}
                className="w-full h-full object-cover rounded-lg"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            ) : (
              <Icon3D name="ncert" alt={book.bookName} className="w-11 h-11 object-contain" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <Link
              to={detailUrl}
              className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-[#6C63FF] line-clamp-2 transition leading-snug"
            >
              {book.bookName}
            </Link>
            {book.bookNameHi && (
              <p className="text-[11px] text-slate-500 font-medium line-clamp-1 mt-0.5">
                {book.bookNameHi}
              </p>
            )}
            <div className="flex items-center gap-2 mt-2 text-[10px] text-slate-600">
              <span className="font-semibold text-[#0B2A63] bg-indigo-50 px-2 py-0.5 rounded">
                {book.subject}
              </span>
              <span>•</span>
              <span>{book.chapterCount || (book.chapters ? book.chapters.length : 0)} {isHindi ? 'अध्याय' : 'Chapters'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="pt-3 border-t border-slate-100 space-y-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onReadOnline(book)}
            className="flex-1 py-2 rounded-xl bg-[#0B2A63] hover:bg-[#081f4b] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{t('study.readOnline', 'Read Online')}</span>
          </button>

          <button
            type="button"
            onClick={() => onDownload(book)}
            className="flex-1 py-2 rounded-xl bg-rose-50 hover:bg-[#DC2626] text-[#DC2626] hover:text-white border border-rose-200/80 font-bold text-xs flex items-center justify-center gap-1.5 transition"
            title="Download complete NCERT book ZIP"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t('study.downloadBook', 'Download')} ⬇</span>
          </button>
        </div>

        <Link
          to={detailUrl}
          className="w-full py-1.5 rounded-lg text-slate-500 hover:text-blue-600 text-[11px] font-bold flex items-center justify-center gap-1 transition"
        >
          <span>{t('study.viewAllChapters', 'View All Chapters')} →</span>
        </Link>
      </div>
    </div>
  );
};

export default StudyMaterialsPage;
