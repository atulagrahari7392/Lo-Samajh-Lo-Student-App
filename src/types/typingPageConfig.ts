export type TypingTabId =
  | 'overview'
  | 'exams'
  | 'learn'
  | 'practice'
  | 'placement'
  | 'challenge'
  | 'history';

export type TypingOverviewSectionId =
  | 'pathwayCards'
  | 'statsStrip'
  | 'quickCards'
  | 'popularExams';

export interface TypingCategoryOption {
  value: string;
  label: string;
}

export interface TypingPlacementTier {
  id: string;
  range: string;
  title: string;
  subtitle: string;
  minWpm: number;
}

export interface TypingKeyboardLayoutItem {
  id: string;
  code: 'QWERTY' | 'MANGAL' | 'KRUTIDEV';
  title: string;
  badge: string;
  description: string;
  homeRowKeys: string;
  isVisible: boolean;
}

export interface TypingPageSettings {
  // Hero Section
  showHeroBadge: boolean;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  showHeroQuickBtn: boolean;
  heroQuickBtnText: string;
  heroQuickBtnTargetTab: TypingTabId;

  // Announcement / Promo Banner
  promoEnabled: boolean;
  promoBadge: string;
  promoText: string;
  promoCtaText: string;
  promoTargetTab: TypingTabId;

  // Tabs Configuration
  defaultTab: TypingTabId;
  showTabCounts: boolean;
  tabsOrder: TypingTabId[];
  tabLabels: Record<TypingTabId, string>;
  tabVisibility: Record<TypingTabId, boolean>;

  // Overview Sections
  overviewSectionsOrder: TypingOverviewSectionId[];
  overviewSectionsVisibility: Record<TypingOverviewSectionId, boolean>;

  // Overview Pathway Card 1 (Exams)
  examCardBadge: string;
  examCardTitle: string;
  examCardDescription: string;
  examCardTags: string[];
  examCardCtaText: string;
  examCardTargetTab: TypingTabId;

  // Overview Pathway Card 2 (Learn)
  learnCardBadge: string;
  learnCardTitle: string;
  learnCardDescription: string;
  learnCardTags: string[];
  learnCardCtaText: string;
  learnCardTargetTab: TypingTabId;

  // Overview Stats & Quick Cards
  statsPassagesText: string;
  statsPassagesVisible: boolean;
  statsStreakVisible: boolean;
  statsWeakKeysVisible: boolean;
  placementCardVisible: boolean;
  placementCardTitle: string;
  placementCardSubtitle: string;
  challengeCardVisible: boolean;
  challengeCardTitle: string;
  weakKeysCardVisible: boolean;
  weakKeysCardTitle: string;
  popularExamsHeading: string;
  popularExamsViewAllText: string;
  popularExamsCount: number;

  // Govt Exams Tab
  examsTabTitle: string;
  examsTabSubtitle: string;
  showExamsSearchBar: boolean;
  examsSearchPlaceholder: string;
  showExamsCategoryFilter: boolean;
  showExamsKeywordChips: boolean;
  examsColumns: 2 | 3 | 4;
  useStaticExamsFallbackIfEmpty: boolean;
  examCategories: TypingCategoryOption[];
  popularKeywords: string[];

  // Learn Typing Tab
  learnTabTitle: string;
  learnTabSubtitle: string;
  showLearnProgressBar: boolean;
  showLessonStars: boolean;
  showFingerTipsOnCard: boolean;
  learnDefaultVirtualKeyboard: boolean;
  enabledTracks: {
    ENGLISH: boolean;
    MANGAL: boolean;
    KRUTIDEV: boolean;
  };

  // Practice Engine Tab
  practiceTabTitle: string;
  practiceTabSubtitle: string;
  practiceDurations: number[];
  practiceDefaultDuration: number;
  practiceDefaultLanguage: 'ENGLISH' | 'HINDI';
  practiceDefaultVirtualKeyboard: boolean;
  allowCustomTextPractice: boolean;
  defaultWeakKeys: string[];

  // Placement Test Tab
  placementBadge: string;
  placementTitle: string;
  placementSubtitle: string;
  placementDurationSeconds: number;
  placementHindiLayout: 'MANGAL' | 'KRUTIDEV';
  placementEnglishText: string;
  placementHindiText: string;
  placementTiers: TypingPlacementTier[];

  // Challenge & Progress Defaults
  dailyGoalTargetMinutes: number;
  showLeaderboardInChallenge: boolean;
  showCertificateScorecard: boolean;

  // Dynamic Keyboard Layouts Metadata
  keyboardLayouts: TypingKeyboardLayoutItem[];
}

export const ALL_TYPING_TABS: TypingTabId[] = [
  'overview',
  'exams',
  'learn',
  'practice',
  'placement',
  'challenge',
  'history',
];

export const ALL_OVERVIEW_SECTIONS: TypingOverviewSectionId[] = [
  'pathwayCards',
  'statsStrip',
  'quickCards',
  'popularExams',
];

export const DEFAULT_TYPING_PAGE_SETTINGS: TypingPageSettings = {
  showHeroBadge: true,
  heroBadge: 'OFFICIAL GOVT EXAM TYPING HUB & LEARNING ECOSYSTEM',
  heroTitle: 'Typing Hub & Assessment Engine',
  heroSubtitle:
    'Simulate SSC, Railway NTPC, High Court, and UP Police official typing tests. Learn touch typing from scratch in English and Hindi (Mangal & Krutidev).',
  showHeroQuickBtn: true,
  heroQuickBtnText: '1-Min Placement Test',
  heroQuickBtnTargetTab: 'placement',

  promoEnabled: false,
  promoBadge: 'NEW EXAM PASSAGES',
  promoText: 'New SSC CHSL, RRB NTPC & High Court passages are live. Test your speed in authentic fullscreen Exam Mode!',
  promoCtaText: 'Try Exam Simulator',
  promoTargetTab: 'exams',

  defaultTab: 'overview',
  showTabCounts: true,
  tabsOrder: [...ALL_TYPING_TABS],
  tabLabels: {
    overview: 'Overview',
    exams: 'Govt Exams',
    learn: 'Learn Typing',
    practice: 'Practice Engine',
    placement: 'Placement Test',
    challenge: 'Daily Challenge',
    history: 'My Progress',
  },
  tabVisibility: {
    overview: true,
    exams: true,
    learn: true,
    practice: true,
    placement: true,
    challenge: true,
    history: true,
  },

  overviewSectionsOrder: [...ALL_OVERVIEW_SECTIONS],
  overviewSectionsVisibility: {
    pathwayCards: true,
    statsStrip: true,
    quickCards: true,
    popularExams: true,
  },

  examCardBadge: 'OFFICIAL MOCK EXAMS',
  examCardTitle: 'Prepare for Government Exams',
  examCardDescription:
    'Simulate official typing environments for SSC CHSL, RRB NTPC, Allahabad High Court, UP Police, and UPSSSC. Practice with authentic passages, official speed criteria, and real backspace restrictions.',
  examCardTags: [
    'SSC CHSL (35 WPM)',
    'RRB NTPC (30 WPM)',
    'High Court RO/ARO',
    'UP Police Inscript',
  ],
  examCardCtaText: 'Explore {count} Exam Presets',
  examCardTargetTab: 'exams',

  learnCardBadge: 'TOUCH TYPING ACADEMY',
  learnCardTitle: 'Learn Typing from Zero',
  learnCardDescription:
    'Master touch typing step-by-step. 12 structured English modules from Home Row to High-Speed Drills, plus Hindi Mangal Inscript and Krutidev 010 keyboard layout mastery with on-screen visual finger guidance.',
  learnCardTags: [
    'Home Row Basics',
    'Top & Bottom Rows',
    'Hindi Mangal Inscript',
    'Krutidev 010',
  ],
  learnCardCtaText: 'Start Module 1 Now',
  learnCardTargetTab: 'learn',

  statsPassagesText: '{count} Official Passages Ready',
  statsPassagesVisible: true,
  statsStreakVisible: true,
  statsWeakKeysVisible: true,
  placementCardVisible: true,
  placementCardTitle: 'Placement Test',
  placementCardSubtitle: '60-Second Skill Check',
  challengeCardVisible: true,
  challengeCardTitle: 'Daily Challenge',
  weakKeysCardVisible: true,
  weakKeysCardTitle: 'Weak Key Focus',
  popularExamsHeading: 'Popular Exam Simulators',
  popularExamsViewAllText: 'View All Exams ({count})',
  popularExamsCount: 4,

  examsTabTitle: 'Government Exam Simulators',
  examsTabSubtitle:
    'Select any official exam preset to configure language, duration, and launch the fullscreen exam arena.',
  showExamsSearchBar: true,
  examsSearchPlaceholder: 'Search exam name (SSC, RRB, UPSSSC, High Court, Police...)',
  showExamsCategoryFilter: true,
  showExamsKeywordChips: true,
  examsColumns: 4,
  useStaticExamsFallbackIfEmpty: false,
  examCategories: [
    { value: 'ALL', label: 'All Categories' },
    { value: 'SSC', label: 'SSC (CHSL / CGL)' },
    { value: 'RAILWAYS', label: 'Railways (RRB NTPC)' },
    { value: 'HIGH_COURT', label: 'High Court / District Court' },
    { value: 'STATE_POLICE', label: 'State Police' },
    { value: 'UPSSSC', label: 'UPSSSC / State Exams' },
    { value: 'BANKING', label: 'Banking & Universities' },
    { value: 'OTHER', label: 'Other Skill Tests' },
  ],
  popularKeywords: [
    'SSC CHSL',
    'SSC CGL',
    'RRB NTPC',
    'Allahabad High Court',
    'Delhi High Court',
    'UP Police',
    'UPSSSC',
    'CPCT',
    'Hindi Mangal',
    'Krutidev 010',
  ],

  learnTabTitle: 'Step-by-Step Touch Typing Academy',
  learnTabSubtitle:
    'Select a structured track and practice with live on-screen finger guides, physical key hints, and star ratings.',
  showLearnProgressBar: true,
  showLessonStars: true,
  showFingerTipsOnCard: true,
  learnDefaultVirtualKeyboard: true,
  enabledTracks: {
    ENGLISH: true,
    MANGAL: true,
    KRUTIDEV: true,
  },

  practiceTabTitle: 'Free Practice & Custom Passage Engine',
  practiceTabSubtitle:
    'Pick a library passage, target your weak keys, or paste custom text to build speed and accuracy.',
  practiceDurations: [1, 2, 3, 5, 10, 15],
  practiceDefaultDuration: 3,
  practiceDefaultLanguage: 'ENGLISH',
  practiceDefaultVirtualKeyboard: true,
  allowCustomTextPractice: true,
  defaultWeakKeys: ['q', 'z', 'p', 'm'],

  placementBadge: 'DIAGNOSTIC ASSESSMENT',
  placementTitle: '60-Second Placement Test',
  placementSubtitle:
    'Quickly benchmark your gross WPM, accuracy, and readiness tier before choosing a course or exam mock.',
  placementDurationSeconds: 60,
  placementHindiLayout: 'MANGAL',
  placementEnglishText:
    'The quick brown fox jumps over the lazy dog while disciplined typists practice steady rhythm and high accuracy across every keyboard row. Developing strong finger muscle memory allows candidates to clear demanding government skill examinations without hesitation or errors.',
  placementHindiText:
    'भारत सरकार तथा राज्य लोक सेवा आयोगों की विभिन्न टंकण परीक्षाओं में सफलता प्राप्त करने के लिए नियमित अभ्यास, शुद्धता तथा गति का संतुलन अत्यंत आवश्यक है। एकाग्रता और सही उंगली विन्यास से उत्कृष्ट गति प्राप्त की जा सकती है।',
  placementTiers: [
    {
      id: 'tier-beginner',
      range: '0 - 20 WPM',
      title: 'Beginner Track',
      subtitle: 'Start with Home Row Foundations & Finger Placement',
      minWpm: 0,
    },
    {
      id: 'tier-intermediate',
      range: '21 - 30 WPM',
      title: 'Intermediate Track',
      subtitle: 'Build speed on top & bottom rows + punctuations',
      minWpm: 21,
    },
    {
      id: 'tier-advanced',
      range: '31 - 40 WPM',
      title: 'Exam Qualified',
      subtitle: 'Ready for RRB NTPC, SSC & High Court skill mocks',
      minWpm: 31,
    },
    {
      id: 'tier-master',
      range: '41+ WPM',
      title: 'Speed Master',
      subtitle: 'Top percentile readiness for strict accuracy exams',
      minWpm: 41,
    },
  ],

  dailyGoalTargetMinutes: 30,
  showLeaderboardInChallenge: true,
  showCertificateScorecard: true,

  keyboardLayouts: [
    {
      id: 'layout-qwerty',
      code: 'QWERTY',
      title: 'English QWERTY (Standard US)',
      badge: 'Default Engine',
      description:
        'Standard English layout with real-time on-screen visual keyboard highlighting, Shift key alternation detection, and weak-key mastery tracking.',
      homeRowKeys: 'A S D F | J K L ;',
      isVisible: true,
    },
    {
      id: 'layout-mangal',
      code: 'MANGAL',
      title: 'Hindi Mangal Unicode (Inscript / Remington)',
      badge: 'Govt Unicode Standard',
      description:
        'Supports built-in phonetic / Inscript Hindi character mapping with physical key hints for UPSSSC, SSC, UP Police, and High Court Hindi skill tests.',
      homeRowKeys: 'ो े ् ि ु | प र क त च ट',
      isVisible: true,
    },
    {
      id: 'layout-krutidev',
      code: 'KRUTIDEV',
      title: 'Hindi Krutidev 010 (Legacy Remington)',
      badge: 'Legacy Govt Pattern',
      description:
        'Authentic Krutidev 010 keystroke mapping in Unicode-bridge mode so candidates can type traditional Remington codes on standard web browsers.',
      homeRowKeys: 'ा क ि ह ी | श स य र ं , .',
      isVisible: true,
    },
  ],
};

function mergeOrder<T extends string>(rawOrder: unknown, allowed: readonly T[]): T[] {
  if (!Array.isArray(rawOrder)) return [...allowed];
  const valid = rawOrder.filter((item): item is T => allowed.includes(item as T));
  const missing = allowed.filter((item) => !valid.includes(item));
  return [...valid, ...missing];
}

export function mergeTypingPageSettings(raw?: Partial<TypingPageSettings> | null): TypingPageSettings {
  const input = raw || {};

  const examCategories =
    Array.isArray(input.examCategories) && input.examCategories.length > 0
      ? input.examCategories.map((c) => ({
          value: String(c?.value || '').trim() || 'OTHER',
          label: String(c?.label || '').trim() || 'Category',
        }))
      : DEFAULT_TYPING_PAGE_SETTINGS.examCategories;

  const placementTiers =
    Array.isArray(input.placementTiers) && input.placementTiers.length > 0
      ? input.placementTiers.map((t, idx) => ({
          id: String(t?.id || `tier-${idx + 1}`),
          range: String(t?.range || ''),
          title: String(t?.title || ''),
          subtitle: String(t?.subtitle || ''),
          minWpm: Number.isFinite(Number(t?.minWpm)) ? Number(t.minWpm) : 0,
        }))
      : DEFAULT_TYPING_PAGE_SETTINGS.placementTiers;

  const keyboardLayouts =
    Array.isArray(input.keyboardLayouts) && input.keyboardLayouts.length > 0
      ? input.keyboardLayouts.map((l, idx) => ({
          id: String(l?.id || `layout-${idx + 1}`),
          code:
            l?.code === 'MANGAL' || l?.code === 'KRUTIDEV'
              ? l.code
              : ('QWERTY' as const),
          title: String(l?.title || ''),
          badge: String(l?.badge || ''),
          description: String(l?.description || ''),
          homeRowKeys: String(l?.homeRowKeys || ''),
          isVisible: l?.isVisible !== false,
        }))
      : DEFAULT_TYPING_PAGE_SETTINGS.keyboardLayouts;

  const practiceDurations =
    Array.isArray(input.practiceDurations) && input.practiceDurations.length > 0
      ? Array.from(
          new Set(
            input.practiceDurations
              .map((n) => Math.max(1, Math.min(60, Math.round(Number(n)))))
              .filter((n) => Number.isFinite(n) && n > 0)
          )
        ).sort((a, b) => a - b)
      : DEFAULT_TYPING_PAGE_SETTINGS.practiceDurations;

  const cols = Number(input.examsColumns);
  const examsColumns: 2 | 3 | 4 = cols === 2 || cols === 3 || cols === 4 ? cols : 4;

  const defaultTab = ALL_TYPING_TABS.includes(input.defaultTab as TypingTabId)
    ? (input.defaultTab as TypingTabId)
    : DEFAULT_TYPING_PAGE_SETTINGS.defaultTab;

  return {
    ...DEFAULT_TYPING_PAGE_SETTINGS,
    ...input,
    defaultTab,
    tabsOrder: mergeOrder<TypingTabId>(input.tabsOrder, ALL_TYPING_TABS),
    tabLabels: {
      ...DEFAULT_TYPING_PAGE_SETTINGS.tabLabels,
      ...(input.tabLabels || {}),
    },
    tabVisibility: {
      ...DEFAULT_TYPING_PAGE_SETTINGS.tabVisibility,
      ...(input.tabVisibility || {}),
    },
    overviewSectionsOrder: mergeOrder<TypingOverviewSectionId>(
      input.overviewSectionsOrder,
      ALL_OVERVIEW_SECTIONS
    ),
    overviewSectionsVisibility: {
      ...DEFAULT_TYPING_PAGE_SETTINGS.overviewSectionsVisibility,
      ...(input.overviewSectionsVisibility || {}),
    },
    examCardTags: Array.isArray(input.examCardTags)
      ? input.examCardTags.map(String).filter(Boolean)
      : DEFAULT_TYPING_PAGE_SETTINGS.examCardTags,
    learnCardTags: Array.isArray(input.learnCardTags)
      ? input.learnCardTags.map(String).filter(Boolean)
      : DEFAULT_TYPING_PAGE_SETTINGS.learnCardTags,
    examsColumns,
    popularExamsCount: Math.max(1, Math.min(12, Number(input.popularExamsCount) || 4)),
    examCategories,
    popularKeywords: Array.isArray(input.popularKeywords)
      ? input.popularKeywords.map(String).filter(Boolean)
      : DEFAULT_TYPING_PAGE_SETTINGS.popularKeywords,
    enabledTracks: {
      ...DEFAULT_TYPING_PAGE_SETTINGS.enabledTracks,
      ...(input.enabledTracks || {}),
    },
    practiceDurations:
      practiceDurations.length > 0 ? practiceDurations : DEFAULT_TYPING_PAGE_SETTINGS.practiceDurations,
    practiceDefaultDuration:
      Number(input.practiceDefaultDuration) > 0 ? Number(input.practiceDefaultDuration) : 3,
    defaultWeakKeys: Array.isArray(input.defaultWeakKeys) && input.defaultWeakKeys.length > 0
      ? input.defaultWeakKeys.map(String).filter(Boolean)
      : DEFAULT_TYPING_PAGE_SETTINGS.defaultWeakKeys,
    placementDurationSeconds: Math.max(
      15,
      Math.min(600, Number(input.placementDurationSeconds) || 60)
    ),
    placementHindiLayout:
      input.placementHindiLayout === 'KRUTIDEV' ? 'KRUTIDEV' : 'MANGAL',
    placementTiers,
    dailyGoalTargetMinutes: Math.max(5, Math.min(180, Number(input.dailyGoalTargetMinutes) || 30)),
    keyboardLayouts,
  };
}
