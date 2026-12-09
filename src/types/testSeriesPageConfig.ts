export type TestSeriesSectionId = 'packages' | 'recent' | 'individual_tests';

export type PromoTheme = 'cyan' | 'amber' | 'indigo' | 'emerald' | 'rose';
export type CategorySourceMode = 'auto' | 'series_only' | 'tests_only' | 'custom';
export type PackagesFilterMode = 'all' | 'featured_only' | 'free_only' | 'paid_only' | 'selected';
export type PackagesSortBy = 'featured_newest' | 'custom_order' | 'popular' | 'price_low' | 'title_asc';
export type IndividualTestsFilterMode = 'all' | 'standalone_only' | 'free_only' | 'live_only' | 'selected';

export interface TestSeriesPageSettings {
  // Hero & Search
  showHero: boolean;
  heroBadge: string;
  heroTitle: string;
  heroHighlight: string;
  heroSubtitle: string;
  showSearchBar: boolean;
  searchPlaceholder: string;

  // Optional Announcement / Promo Banner
  showPromoBanner: boolean;
  promoBadge: string;
  promoTitle: string;
  promoSubtitle: string;
  promoButtonText: string;
  promoButtonUrl: string;
  promoTheme: PromoTheme;

  // Category Filter Pills
  showCategoryFilters: boolean;
  allCategoryLabel: string;
  categorySource: CategorySourceMode;
  customCategories: string[];
  hiddenCategories: string[];

  // Section Order
  sectionsOrder: TestSeriesSectionId[];

  // Packages Section
  showPackagesSection: boolean;
  packagesTitle: string;
  packagesSubtitle: string;
  packagesFilterMode: PackagesFilterMode;
  selectedSeriesIds: string[];
  packagesSortBy: PackagesSortBy;
  maxPackagesCount: number;
  packagesColumns: 3 | 4;

  // Recent Section
  showRecentSection: boolean;
  recentOnlyAttempted: boolean;
  recentTitle: string;
  recentSubtitle: string;
  maxRecentCount: number;

  // Individual Tests Section
  showIndividualTestsSection: boolean;
  individualTestsTitle: string;
  individualTestsSubtitle: string;
  individualTestsFilterMode: IndividualTestsFilterMode;
  selectedTestIds: string[];
  showTestTypeTabs: boolean;
  defaultTestTypeTab: string;
  maxIndividualTestsCount: number;
  individualTestsColumns: 2 | 3;

  // Fine-grained Card Display Controls
  cardShowExamLogo: boolean;
  cardShowCategoryPill: boolean;
  cardShowFreeBadge: boolean;
  cardShowPromoBadge: boolean;
  cardShowSubtitle: boolean;
  cardShowEnrolledCount: boolean;
  cardShowRating: boolean;
  cardShowLanguages: boolean;
  cardShowDiscount: boolean;
  cardShowPrice: boolean;
  cardShowProgress: boolean;
  cardCtaLabel: string;
}

export const VALID_SECTION_IDS: TestSeriesSectionId[] = [
  'packages',
  'recent',
  'individual_tests',
];

export const DEFAULT_TEST_SERIES_PAGE_SETTINGS: TestSeriesPageSettings = {
  showHero: true,
  heroBadge: 'NTA & TCS Pattern CBT Mock Platform',
  heroTitle: 'Comprehensive',
  heroHighlight: 'Online Test Series',
  heroSubtitle:
    'Real exam simulation with bilingual questions, sectional cutoffs, instant percentile, and detailed step-by-step solutions.',
  showSearchBar: true,
  searchPlaceholder: 'Search exams (e.g. UP Police, RRB, SSC)...',

  showPromoBanner: false,
  promoBadge: 'LIVE ANNOUNCEMENT',
  promoTitle: 'Unlock All Mock Tests & Previous Year Papers',
  promoSubtitle: 'Practice with bilingual NTA/TCS interface and instant national rank.',
  promoButtonText: 'Explore Packages',
  promoButtonUrl: '#packages-section',
  promoTheme: 'cyan',

  showCategoryFilters: true,
  allCategoryLabel: 'All Tests',
  categorySource: 'auto',
  customCategories: [],
  hiddenCategories: [],

  sectionsOrder: ['packages', 'recent', 'individual_tests'],

  showPackagesSection: true,
  packagesTitle: 'Explore All Test Packages',
  packagesSubtitle:
    'Select your targeted competitive exam to access chapter tests, previous year papers, and full CBT mocks.',
  packagesFilterMode: 'all',
  selectedSeriesIds: [],
  packagesSortBy: 'featured_newest',
  maxPackagesCount: 0,
  packagesColumns: 4,

  showRecentSection: true,
  recentOnlyAttempted: false,
  recentTitle: 'Your Recent Test Series',
  recentSubtitle: 'Pick up where you left off',
  maxRecentCount: 4,

  showIndividualTestsSection: true,
  individualTestsTitle: 'All Practice & Mock Tests',
  individualTestsSubtitle:
    'Attempt chapter tests, subject tests, and full mock simulations with instant CBT evaluation.',
  individualTestsFilterMode: 'all',
  selectedTestIds: [],
  showTestTypeTabs: true,
  defaultTestTypeTab: 'All',
  maxIndividualTestsCount: 0,
  individualTestsColumns: 3,

  cardShowExamLogo: true,
  cardShowCategoryPill: true,
  cardShowFreeBadge: true,
  cardShowPromoBadge: true,
  cardShowSubtitle: true,
  cardShowEnrolledCount: true,
  cardShowRating: true,
  cardShowLanguages: true,
  cardShowDiscount: true,
  cardShowPrice: true,
  cardShowProgress: true,
  cardCtaLabel: 'Go To Test Series',
};

export function mergeTestSeriesPageSettings(raw?: Partial<TestSeriesPageSettings> | null): TestSeriesPageSettings {
  const input = raw && typeof raw === 'object' ? raw : {};
  const merged: TestSeriesPageSettings = {
    ...DEFAULT_TEST_SERIES_PAGE_SETTINGS,
    ...input,
  };

  const seen = new Set<TestSeriesSectionId>();
  const cleanOrder: TestSeriesSectionId[] = [];
  if (Array.isArray(input.sectionsOrder)) {
    for (const s of input.sectionsOrder) {
      if (VALID_SECTION_IDS.includes(s) && !seen.has(s)) {
        seen.add(s);
        cleanOrder.push(s);
      }
    }
  }
  for (const fallback of DEFAULT_TEST_SERIES_PAGE_SETTINGS.sectionsOrder) {
    if (!seen.has(fallback)) {
      seen.add(fallback);
      cleanOrder.push(fallback);
    }
  }
  merged.sectionsOrder = cleanOrder;

  merged.customCategories = Array.isArray(input.customCategories) ? input.customCategories : [];
  merged.hiddenCategories = Array.isArray(input.hiddenCategories) ? input.hiddenCategories : [];
  merged.selectedSeriesIds = Array.isArray(input.selectedSeriesIds) ? input.selectedSeriesIds : [];
  merged.selectedTestIds = Array.isArray(input.selectedTestIds) ? input.selectedTestIds : [];
  merged.packagesColumns = input.packagesColumns === 3 ? 3 : 4;
  merged.individualTestsColumns = input.individualTestsColumns === 2 ? 2 : 3;

  return merged;
}
