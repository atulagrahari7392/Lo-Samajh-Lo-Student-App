export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: 'USER' | 'ADMIN' | 'SUPER_ADMIN' | 'STAFF_MANAGER' | 'TEACHER' | 'INSTRUCTOR' | string;
  avatar?: string | null;
  avatar_url?: string | null;
  state?: string | null;
  district?: string | null;
  gender?: string | null;
  emailVerified?: boolean;
  isActive?: boolean;
  createdAt?: string;
  staffPermission?: StaffPermission | null;
  teacherApplication?: Partial<TeacherApplication> | null;
  _count?: {
    enrollments?: number;
    cartItems?: number;
    wishlistItems?: number;
    testAttempts?: number;
    orders?: number;
  };
}

export interface Category {
  id: string;
  name: string;
  nameHi?: string | null;
  slug: string;
  description?: string | null;
  icon?: string | null;
  color?: string | null;
  isActive?: boolean;
  showOnHomepage?: boolean;
  sortOrder?: number;
  _count?: {
    courses?: number;
    materials?: number;
    tests?: number;
  };
}

export interface ClassResource {
  id: string;
  title: string;
  resourceType: 'NOTES' | 'PRACTICE_SHEET' | 'WORKSHEET' | 'OTHER' | string;
  fileUrl: string;
  fileAssetId?: string | null;
  fileSize?: string | null;
  storageType?: string | null;
  isProtected?: boolean;
  isPublished: boolean;
  courseLessonId?: string | null;
  recordedClassId?: string | null;
  createdAt: string;
}

export interface CourseLesson {
  id: string;
  courseId: string;
  title: string;
  chapterTitle: string;
  durationMinutes: number;
  videoUrl?: string | null;
  pdfUrl?: string | null;
  content?: string | null;
  isFreePreview: boolean;
  position: number;
  thumbnail?: string | null;
  isRecordedClass?: boolean;
  quizId?: string | null;
  quiz?: {
    id: string;
    title: string;
    durationMinutes: number;
    totalMarks: number;
  } | null;
  resources?: ClassResource[];
}

export interface Course {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  thumbnail?: string | null;
  categoryId: string;
  instructorName: string;
  instructorBio?: string | null;
  price: number;
  discountedPrice?: number | null;
  duration?: string | null;
  status: 'PUBLISHED' | 'DRAFT' | 'ARCHIVED';
  featured: boolean;
  validityDays: number;
  createdAt: string;
  category?: Category;
  lessons?: CourseLesson[];
  recordedClasses?: RecordedClass[];
  liveClasses?: LiveClass[];
  reviews?: Review[];
  faculty?: FacultyProfile[];
  isEnrolled?: boolean;
  isWishlisted?: boolean;
  isInCart?: boolean;
  _count?: {
    lessons?: number;
    enrollments?: number;
    reviews?: number;
    recordedClasses?: number;
    liveClasses?: number;
  };
}

export interface Material {
  id: string;
  title: string;
  slug?: string | null;
  description?: string | null;
  fullContent?: string | null;
  categoryId: string;
  materialType?: string; // NCERT, E_BOOK, CLASS_NOTES, CURRENT_AFFAIRS, PYQ, PRACTICE_SET, QUESTION_BANK, SHORT_NOTES, ONE_LINER, WORKSHEET, OTHER
  classGrade?: string | null;
  subject: string;
  chapter?: string | null;
  topic?: string | null;
  examName: string;
  year?: number | null;
  shift?: string | null;
  language?: string; // HINDI, ENGLISH, BILINGUAL
  pageCount?: number | null;
  fileUrl: string;
  thumbnail?: string | null;
  fileType: string;
  fileSize: string;
  storageType?: string | null;
  isProtected?: boolean;
  author?: string | null;
  difficulty?: string; // EASY, MEDIUM, HARD
  isFree: boolean;
  isFeatured?: boolean;
  isTrending?: boolean;
  status: string;
  downloadsCount: number;
  viewsCount?: number;
  metaTitle?: string | null;
  metaDescription?: string | null;
  keywords?: string | null;
  createdAt: string;
  updatedAt?: string;
  category?: Category;
  isBookmarked?: boolean;
  savedAt?: string;
  downloadedAt?: string;
}

export interface MaterialRequest {
  id: string;
  title: string;
  examOrClass?: string | null;
  subject?: string | null;
  language: string;
  notes?: string | null;
  studentName?: string | null;
  studentEmail?: string | null;
  studentPhone?: string | null;
  userId?: string | null;
  status: 'PENDING' | 'FULFILLED' | 'REJECTED';
  adminRemarks?: string | null;
  createdAt: string;
  updatedAt?: string;
  user?: {
    id: string;
    name: string;
    email: string;
    phone?: string | null;
  };
}

export interface NcertChapter {
  chapterNumber: number;
  title: string;
  titleHi?: string;
  pdfUrl: string;
  pageCount?: number;
}

export interface NcertBook {
  id: string;
  classNumber: number;
  subject: string;
  bookName: string;
  bookNameHi?: string | null;
  slug: string;
  language: string;
  medium: string;
  edition?: string | null;
  academicYear?: string | null;
  bookCode?: string | null;
  coverImageUrl?: string | null;
  officialPageUrl: string;
  officialPdfUrl: string;
  chapterCount: number;
  chaptersJson?: string | null;
  chapters?: NcertChapter[];
  sourceName: string;
  sourceType: string;
  sourceVerifiedAt?: string | null;
  isActive: boolean;
  viewsCount: number;
  downloadsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CurrentAffairs {
  id: string;
  title: string;
  slug: string;
  category: string;
  date: string;
  content: string;
  image?: string | null;
  pdfUrl?: string | null;
  source?: string | null;
  tags?: string | null;
  status: string;
  viewsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface StudyTaxonomy {
  id: string;
  type: string; // CATEGORY, CLASS, SUBJECT, EXAM, TOPIC
  name: string;
  slug: string;
  parentId?: string | null;
  icon?: string | null;
  color?: string | null;
  order: number;
  isActive: boolean;
  createdAt: string;
}

export interface MaterialStats {
  totalMaterials: number;
  publishedMaterials: number;
  draftMaterials: number;
  archivedMaterials: number;
  totalDownloads: number;
  totalViews: number;
  todayDownloads: number;
  monthDownloads: number;
  freeMaterials: number;
  premiumMaterials: number;
}

export interface FileLibraryItem {
  filename: string;
  url: string;
  size: string;
  rawBytes: number;
  fileType: string;
  ext: string;
  modifiedAt: string;
}

export interface BilingualOptionItem {
  id: 'A' | 'B' | 'C' | 'D' | string;
  text: {
    en: string;
    hi: string;
  };
  imageUrl?: string | null;
}

export interface Question {
  id: string;
  questionId?: string;
  questionText: string;
  questionType: string;
  question?: {
    en: string;
    hi: string;
    imageUrl?: string | null;
  };
  options: string[];
  bilingualOptions?: BilingualOptionItem[];
  optionImages?: (string | null)[];
  correctAnswer: string;
  correctOption?: 'A' | 'B' | 'C' | 'D' | string;
  explanation?: string | null;
  explanationObj?: {
    en: string;
    hi: string;
    imageUrl?: string | null;
  };
  imageUrl?: string | null;
  explanationImageUrl?: string | null;
  marks: number;
  negativeMarks: number;
  difficulty: string;
  subject: string;
  topic?: string | null;
  chapter?: string | null;
  exam?: string | null;
  examTag?: string | null;
  year?: number | null;
  shift?: string | null;
  code?: string | null;
  questionHindi?: string | null;
  questionEnglish?: string | null;
  optionsHindi?: string[] | null;
  optionsEnglish?: string[] | null;
  explanationHindi?: string | null;
  explanationEnglish?: string | null;
  status?: string;
  position?: number;
  sectionName?: string;
  testQuestionId?: string;
}

export interface TestSeries {
  id: string;
  title: string;
  slug: string;
  examCategory: string;
  subTitle?: string | null;
  description?: string | null;
  thumbnail?: string | null;
  badge?: string | null;
  totalTestsCount: number;
  freeTestsCount: number;
  rating: number;
  enrolledCount: number;
  languages: string;
  validityDays: number;
  price: number;
  originalPrice?: number | null;
  isFeatured: boolean;
  isActive: boolean;
  isEnrolled?: boolean;
  status: string;
  teacherId?: string | null;
  approvalStatus?: string;
  createdAt: string;
  tests?: Test[];
  _count?: {
    tests?: number;
  };
  userStats?: {
    attemptedCount: number;
    completedCount: number;
  };
}

export interface Test {
  id: string;
  title: string;
  slug: string;
  categoryId?: string | null;
  seriesId?: string | null;
  courseId?: string | null;
  description?: string | null;
  instructions?: string | null;
  durationMinutes: number;
  totalMarks: number;
  passMarks: number;
  negativeMarking: number;
  isFree: boolean;
  testType?: string;
  subCategory?: string;
  scheduledStart?: string | null;
  scheduledEnd?: string | null;
  allowResume?: boolean;
  allowReattempt?: boolean;
  showRank?: boolean;
  showSolutions?: boolean;
  questionLanguageMode?: string;
  isLive?: boolean;
  status: string;
  createdAt: string;
  category?: Category;
  series?: TestSeries;
  course?: Course;
  questionsCount?: number;
  attemptsCount?: number;
  userHighestScore?: number | null;
  userAttempt?: {
    id?: string;
    attemptId?: string;
    testId?: string;
    status: 'IN_PROGRESS' | 'COMPLETED' | 'PAUSED' | 'EVALUATED' | 'SUBMITTED' | string;
    score?: number;
    accuracy?: number;
    timeSpentSeconds?: number;
    rank?: number | null;
    percentile?: number | null;
    submittedAt?: string;
  } | null;
}

export interface TestAttempt {
  id: string;
  testId: string;
  userId: string;
  score: number;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  skippedCount: number;
  accuracy: number;
  timeSpentSeconds: number;
  rank?: number | null;
  percentile?: number | null;
  answersMap?: Record<string, string> | null;
  markedQuestions?: string[] | null;
  currentQuestionIndex?: number | null;
  timeSpentPerQuestion?: Record<string, number> | null;
  status: string;
  submittedAt: string;
  test?: {
    id: string;
    title: string;
    totalMarks: number;
    durationMinutes: number;
    passMarks?: number;
    negativeMarking?: number;
    subCategory?: string;
    series?: {
      id: string;
      title: string;
      slug: string;
    };
  };
}

export interface TypingExam {
  id: string;
  name: string;
  slug: string;
  category: string;
  post: string;
  department?: string | null;
  language: string;
  keyboardLayout: string;
  durationSeconds: number;
  targetSpeed: number;
  minAccuracy: number;
  backspaceRule: string;
  penaltyRate: number;
  description?: string | null;
  instructions?: string | null;
  isFeatured: boolean;
  isActive: boolean;
  isEnrolled?: boolean;
  status: string;
  teacherId?: string | null;
  approvalStatus?: string;
  createdAt: string;
  tests?: TypingTest[];
  _count?: {
    tests?: number;
    attempts?: number;
  };
}

export interface TypingTest {
  id: string;
  title: string;
  slug?: string | null;
  examId?: string | null;
  examCategory?: string | null;
  language: 'ENGLISH' | 'HINDI' | string;
  keyboardLayout?: string;
  category?: string;
  passageText: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD' | string;
  durationSeconds: number;
  targetSpeed?: number;
  minAccuracy?: number;
  wordCount?: number;
  characterCount?: number;
  source?: string | null;
  year?: number | null;
  tags?: string | null;
  isFeatured?: boolean;
  viewsCount?: number;
  status?: string;
  createdAt?: string;
  exam?: TypingExam;
  _count?: {
    attempts?: number;
  };
}

export interface TypingAttempt {
  id: string;
  typingTestId: string;
  userId: string;
  examId?: string | null;
  mode?: string;
  wpm: number;
  grossWpm?: number;
  netWpm: number;
  accuracy: number;
  errors: number;
  correctChars?: number;
  wrongChars?: number;
  backspaces?: number;
  omissions?: number;
  substitutions?: number;
  totalCharacters: number;
  durationSeconds: number;
  timeSpentSeconds?: number;
  resultStatus?: string | null;
  readinessScore?: number | null;
  mistakeDetails?: string | null;
  createdAt: string;
  test?: {
    id: string;
    title: string;
  };
  typingTest?: {
    id: string;
    title: string;
    language: string;
    difficulty: string;
  };
  exam?: {
    name: string;
    targetSpeed: number;
  };
}

export interface TypingCourse {
  id: string;
  title: string;
  slug: string;
  language: string;
  keyboardLayout: string;
  layoutType?: string;
  description?: string | null;
  level: string;
  order: number;
  isActive: boolean;
  lessons?: TypingLesson[];
}

export interface TypingLesson {
  id: string;
  courseId: string;
  moduleName?: string;
  title: string;
  lessonOrder?: number;
  orderIndex?: number;
  instructions?: string | null;
  description?: string | null;
  practiceText?: string;
  content?: string;
  targetSpeed: number;
  minAccuracy: number;
  highlightKeys?: string | null;
  keysCovered?: string | null;
  fingerTips?: string | null;
  durationSeconds?: number;
  course?: TypingCourse;
}

export interface TypingUserProgress {
  streakDays?: number;
  dailyGoalMinutes?: number;
  selectedExam?: string;
  targetSpeed?: number;
  targetAccuracy?: number;
  english?: {
    bestSpeed: number;
    avgSpeed: number;
    accuracy: number;
    testsCompleted: number;
  };
  hindi?: {
    bestSpeed: number;
    avgSpeed: number;
    accuracy: number;
    testsCompleted: number;
  };
  weakKeys?: string[];
  bestWpmEng?: number;
  avgWpmEng?: number;
  bestWpmHindi?: number;
  avgWpmHindi?: number;
  avgAccuracy?: number;
  currentStreak?: number;
  readinessScore?: number;
  targetWpm?: number;
  dailyTargetMins?: number;
}

export interface TypingDailyChallenge {
  id: string;
  title: string;
  date: string;
  language: string;
  passageText: string;
  durationSeconds: number;
  status: string;
  participantsCount?: number;
  typingTest?: TypingTest;
}

export interface TypingStats {
  totalPassages: number;
  totalExams: number;
  totalCourses: number;
  totalAttempts: number;
  todayAttempts: number;
  usersCount: number;
  avgWpm: number;
  avgAccuracy: number;
}

export interface CartItem {
  id: string;
  userId: string;
  courseId: string;
  course: Course;
}

export interface PromoCode {
  id: string;
  code: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  minOrderAmount: number;
  maxDiscount?: number | null;
  startDate: string;
  expiryDate: string;
  usageLimit: number;
  usedCount: number;
  perUserLimit: number;
  isActive: boolean;
}

export interface OrderItem {
  id: string;
  courseId?: string | null;
  seriesId?: string | null;
  price: number;
  course?: {
    id: string;
    title: string;
    slug: string;
    thumbnail?: string | null;
  };
  series?: {
    id: string;
    title: string;
    slug?: string;
    thumbnail?: string | null;
  };
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  subtotal: number;
  discount: number;
  tax: number;
  totalAmount: number;
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
  paymentMethod: string;
  paymentProvider: string;
  transactionId?: string | null;
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  razorpaySignature?: string | null;
  createdAt: string;
  user?: {
    id: string;
    name: string;
    email: string;
    phone?: string | null;
  };
  items: OrderItem[];
  promoCode?: {
    code: string;
    discountType: string;
    discountValue: number;
  } | null;
}

export interface PaymentTransaction {
  id: string;
  userId: string;
  itemType: string;
  itemId: string;
  amount: number;
  currency: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string | null;
  razorpaySignature?: string | null;
  status: 'PENDING' | 'SUCCESS' | 'FAILED';
  receipt?: string | null;
  orderId?: string | null;
  metadata?: string | null;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    name: string;
    email: string;
    phone?: string | null;
  };
  order?: {
    id: string;
    orderNumber: string;
    totalAmount: number;
  };
}

export interface Review {
  id: string;
  courseId: string;
  userId: string;
  rating: number;
  comment: string;
  isApproved: boolean;
  isFeatured: boolean;
  createdAt: string;
  user?: {
    id: string;
    name: string;
    avatar?: string | null;
    email?: string;
  };
  course?: {
    id: string;
    title: string;
    slug: string;
  };
}

export interface LiveSession {
  id: string;
  liveClassId: string;
  streamProvider: string;
  providerStreamId?: string | null;
  streamKey?: string | null;
  rtmpIngestUrl?: string | null;
  hlsPlaybackUrl?: string | null;
  streamStatus: 'IDLE' | 'CONNECTING' | 'LIVE' | 'INTERRUPTED' | 'ENDED' | string;
  actualStartedAt?: string | null;
  actualEndedAt?: string | null;
  peakViewers?: number;
  totalUniqueViewers?: number;
  recordingStatus?: 'NONE' | 'PROCESSING' | 'READY' | 'FAILED' | string;
}

export interface LiveAttendance {
  id: string;
  liveClassId: string;
  userId: string;
  joinedAt: string;
  leftAt?: string | null;
  lastSeenAt: string;
  totalWatchSeconds: number;
  reconnectCount: number;
  completionPercentage: number;
  deviceInfo?: string | null;
  user?: {
    id: string;
    name: string;
    email: string;
    phone?: string | null;
  };
}

export interface LiveChatMessage {
  id: string;
  liveClassId: string;
  userId: string;
  userName: string;
  userRole: string;
  message: string;
  status: 'VISIBLE' | 'DELETED' | 'FLAGGED' | 'BLOCKED' | string;
  isPinned: boolean;
  createdAt: string;
}

export interface LiveQuestion {
  id: string;
  liveClassId: string;
  userId: string;
  userName: string;
  question: string;
  upvotes: number;
  status: 'PENDING' | 'ANSWERED' | 'PINNED' | 'DISMISSED' | string;
  answer?: string | null;
  answeredBy?: string | null;
  answeredAt?: string | null;
  createdAt: string;
}

export interface LivePollOption {
  id: string;
  pollId: string;
  optionText: string;
  position: number;
  isCorrect?: boolean | null;
  voteCount: number;
}

export interface LivePoll {
  id: string;
  liveClassId: string;
  question: string;
  status: 'DRAFT' | 'LIVE' | 'ENDED' | string;
  multipleChoice: boolean;
  isAnonymous: boolean;
  showResults: boolean;
  startedAt?: string | null;
  endedAt?: string | null;
  options: LivePollOption[];
  userVotedOptionId?: string | null;
  _count?: {
    responses: number;
  };
}

export interface LiveAnnouncement {
  id: string;
  liveClassId: string;
  senderId: string;
  senderName: string;
  message: string;
  type: 'NORMAL' | 'PINNED' | 'URGENT' | string;
  isActive: boolean;
  createdAt: string;
}

export interface LiveClass {
  id: string;
  courseId?: string | null;
  batchId?: string | null;
  subject?: string | null;
  chapter?: string | null;
  topic?: string | null;
  teacherId?: string | null;
  instructor: string;
  title: string;
  slug?: string | null;
  description?: string | null;
  thumbnail?: string | null;
  thumbnailAssetId?: string | null;
  classType: 'REGULAR' | 'DOUBT' | 'REVISION' | 'CURRENT_AFFAIRS' | 'SPECIAL' | 'DEMO' | 'WEBINAR' | 'LIVE_TEST' | string;
  language: string;
  scheduledAt: string;
  scheduledEndAt?: string | null;
  durationMinutes: number;
  timezone?: string;
  status: 'DRAFT' | 'SCHEDULED' | 'STARTING' | 'LIVE' | 'ENDED' | 'PROCESSING' | 'COMPLETED' | 'CANCELLED' | 'ARCHIVED' | 'STREAM_INTERRUPTED' | string;
  accessType: 'PUBLIC' | 'AUTHENTICATED' | 'COURSE' | 'BATCH' | 'PRODUCT' | 'SELECTED_USERS' | string;
  isPublished: boolean;
  meetingUrl?: string | null;
  createdBy?: string | null;
  recordedClassId?: string | null;
  quizId?: string | null;
  createdAt?: string;
  updatedAt?: string;
  course?: {
    id: string;
    title: string;
    slug: string;
    thumbnail?: string | null;
    price?: number;
  } | null;
  quiz?: {
    id: string;
    title: string;
    durationMinutes: number;
    totalMarks: number;
  } | null;
  resources?: ClassResource[];
  announcements?: LiveAnnouncement[];
  activePoll?: LivePoll | null;
  session?: {
    id: string;
    streamStatus: string;
    hlsPlaybackUrl?: string | null;
    actualStartedAt?: string | null;
  } | null;
  recordedClass?: {
    id: string;
    videoUrl: string;
    durationMinutes: number;
  } | null;
  isAccessGranted?: boolean;
  _count?: {
    attendances?: number;
    chatMessages?: number;
    questions?: number;
    polls?: number;
    resources?: number;
  };
}

export interface RecordedClass {
  id: string;
  courseId: string;
  title: string;
  chapter: string;
  durationMinutes: number;
  videoUrl: string;
  thumbnail?: string | null;
  description?: string | null;
  isPublished: boolean;
  viewsCount?: number;
  totalWatchTimeMinutes?: number;
  averageWatchMinutes?: number;
  createdAt: string;
  quizId?: string | null;
  quiz?: {
    id: string;
    title: string;
    durationMinutes: number;
    totalMarks: number;
  } | null;
  resources?: ClassResource[];
  course?: {
    id: string;
    title: string;
    slug: string;
  };
}

export interface DeadlineStatusResult {
  statusText: string;
  badgeColor: string;
  isExpired: boolean;
  daysRemaining: number;
  isUrgent: boolean;
  formattedDate: string;
}

export interface ImportantDate {
  id: string;
  articleId?: string;
  date: string;
  dateType: string;
  label: string;
  source?: string | null;
  confidence: string;
  note?: string | null;
  isVerified?: boolean;
  deadlineStatus?: DeadlineStatusResult;
}

export interface ImportantLink {
  id: string;
  articleId?: string;
  label: string;
  url: string;
  linkType: string;
  source?: string | null;
  isOfficial: boolean;
  verifiedAt?: string | null;
}

export interface ArticleSource {
  id: string;
  articleId?: string;
  title: string;
  url: string;
  domain: string;
  sourceType: string;
  authorityLevel: string;
  verificationStatus: string;
}

export interface SyllabusSection {
  id: string;
  articleId?: string;
  topic: string;
  subtopics: string;
  order: number;
}

export interface ArticleVersion {
  id: string;
  articleId: string;
  versionNumber: number;
  changedFields: string;
  updateReason: string;
  createdAt: string;
  createdBy: string;
}

export interface EducationArticle {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  subCategory?: string | null;
  organizationName: string;
  state?: string | null;
  examName: string;
  examCode?: string | null;
  notificationNumber?: string | null;
  status: string;
  publishedAt?: string | null;
  scheduledAt?: string | null;
  lastVerifiedAt?: string | null;
  featured: boolean;
  priority: string;
  confidenceScore: string;
  authorType: string;
  seoTitle?: string | null;
  metaDescription?: string | null;
  focusKeyword?: string | null;
  secondaryKeywords?: string | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  faqData?: any;
  structuredInfo?: any;
  viewsCount: number;
  createdAt: string;
  updatedAt: string;
  dates?: ImportantDate[];
  links?: ImportantLink[];
  sources?: ArticleSource[];
  syllabus?: SyllabusSection[];
  versions?: ArticleVersion[];
  nextDate?: any;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  category: 'GENERAL' | 'EXAM' | 'UNIVERSITY' | 'COURSE' | 'ACADEMIC' | string;
  priority: 'NORMAL' | 'HIGH' | 'URGENT' | string;
  linkUrl?: string | null;
  publishedAt: string;
  expiresAt?: string | null;
  status: string;
  isRead?: boolean;
  articleId?: string | null;
  article?: Partial<EducationArticle> | null;
  deadlineStatus?: DeadlineStatusResult | null;
  primaryDate?: any;
  // 4 Key Dates
  applicationStartDate?: string | null;
  applicationLastDate?: string | null;
  admitCardDate?: string | null;
  examDate?: string | null;
  // Vacancy & Eligibility Highlights
  totalPosts?: string | null;
  ageLimit?: string | null;
  eligibilitySummary?: string | null;
  // LSL Cross-Sell & Official Links
  linkedMockTestUrl?: string | null;
  linkedCourseUrl?: string | null;
  syllabusPdfUrl?: string | null;
  officialApplyUrl?: string | null;
  isPinned?: boolean;
}

export interface SliderBanner {
  id: string;
  title: string;
  subtitle?: string | null;
  badge?: string | null;
  imageUrl: string;
  linkUrl?: string | null;
  buttonText?: string | null;
  position: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Announcement {
  id: string;
  text: string;
  link?: string | null;
  isActive: boolean;
  order: number;
  priority?: number;
  createdAt: string;
  updatedAt: string;
}

export interface HomePageSettings {
  // Hero Left Content
  heroBadgeText: string;
  heroBadgeTextHi: string;
  heroTitleLine1: string;
  heroTitleLine1Hi: string;
  heroHighlight: string;
  heroHighlightHi: string;
  heroTitleLine2: string;
  heroTitleLine2Hi: string;
  heroHighlight2: string;
  heroHighlight2Hi: string;
  heroDescription: string;
  heroDescriptionHi: string;
  searchPlaceholder: string;
  searchPlaceholderHi: string;
  popularSearchTags: string[];

  // Trust Indicators
  stat1Number: string;
  stat1Label: string;
  stat1LabelHi: string;
  stat2Number: string;
  stat2Label: string;
  stat2LabelHi: string;
  stat3Number: string;
  stat3Label: string;
  stat3LabelHi: string;

  // Right Hero Card - Live Feed Header
  liveFeedTitle: string;
  liveFeedBadge: string;
  liveFeedYearBadge: string;

  // Right Hero Card - Today's Mock Widget
  mockCardTag: string;
  mockCardDuration: string;
  mockCardTitle: string;
  mockCardDescription: string;
  mockCardButtonText: string;
  mockCardButtonTextHi: string;
  mockCardButtonUrl: string;

  // Right Hero Card - Typing Test Widget
  typingCardTag: string;
  typingCardLangs: string;
  typingCardTitle: string;
  typingCardDescription: string;
  typingCardButtonText: string;
  typingCardButtonTextHi: string;
  typingCardButtonUrl: string;

  // Bottom Call-to-Action Banner
  ctaHeading: string;
  ctaHeadingHi: string;
  ctaDescription: string;
  ctaDescriptionHi: string;
  ctaButtonText: string;
  ctaButtonTextHi: string;
  ctaButtonUrl: string;
}

export interface QuickFeature {
  id: string;
  title: string;
  titleHi?: string | null;
  subtitle: string;
  subtitleHi?: string | null;
  icon: string;
  link: string;
  colorTheme: string;
  badgeText?: string | null;
  order: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface FooterSettings {
  aboutText: string;
  address: string;
  email: string;
  phone: string;
  whatsappUrl: string;
  youtubeUrl: string;
  telegramUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  twitterUrl: string;
  linkedinUrl: string;
  copyrightText: string;
  newsletterHeadline: string;
  newsletterText: string;
}

// ============================================================
// TEACHER MANAGEMENT & STAFF ARCHITECTURE TYPES
// ============================================================

export interface StaffPermission {
  id?: string;
  userId: string;
  canTeacherApplications: boolean;
  canTeacherDocuments: boolean;
  canContentApproval: boolean;
  canCourseAssignment: boolean;
  canPayments: boolean;
  canUsers: boolean;
  canAdminManagement: boolean;
  canSiteSettings: boolean;
  canDatabase: boolean;
  // Dynamic UI aliases
  canManageTeachers?: boolean;
  canApproveTeachers?: boolean;
  canAssignCourses?: boolean;
  canReviewContent?: boolean;
  canPublishDirectly?: boolean;
  canViewTeacherPii?: boolean;
}

export interface QualificationItem {
  degree: string;
  university?: string;
  institution?: string;
  field?: string;
  year?: string | number;
  yearOfPassing?: string | number;
  percentage?: string | number;
  percentageOrCgpa?: string | number;
  docUrl?: string;
}

export interface ExperienceItem {
  institute?: string;
  organization?: string;
  designation?: string;
  subjectTaught?: string;
  subjects?: string;
  years?: string | number;
  fromYear?: string | number;
  toYear?: string | number;
  description?: string;
  docUrl?: string;
}

export interface TeacherPermissions {
  canUploadLectures: boolean;
  canAddNotes: boolean;
  canCreateTestSeries: boolean;
  canManagePackages: boolean;
  canCreateMockTests: boolean;
  canManageQuestions: boolean;
  canScheduleLive: boolean;
  canPublishDirectly: boolean;
}

export interface TeacherApplication {
  id: string;
  userId: string;
  status: 'PENDING_REVIEW' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'CHANGES_REQUESTED' | 'SUSPENDED';
  fullName: string;
  profilePhoto?: string | null;
  dob?: string | null;
  gender?: string | null;
  mobile: string;
  phone?: string;
  whatsapp?: string | null;
  email: string;
  state: string;
  district: string;
  city: string;
  address: string;
  pin: string;
  pincode?: string;
  qualificationsJson?: string;
  qualifications?: QualificationItem[] | any[];
  experiencesJson?: string;
  experiences?: ExperienceItem[] | any[];
  experienceHistory?: ExperienceItem[] | any[];
  teachingExperienceYears?: number | string;
  subjects: string[];
  exams: string[];
  teachingMedium: string;
  teachingMode: string;
  preferredMode?: string;
  specialization?: string | null;
  bio?: string | null;
  demoVideoUrl?: string | null;
  cvUrl?: string | null;
  profilePhotoUrl?: string | null;
  idProofUrl?: string | null;
  idProofType?: string | null;
  qualificationCertUrl?: string | null;
  experienceCertUrl?: string | null;
  otherDocsJson?: string;
  otherDocs?: Array<{ name: string; url: string }>;
  declarationAccepted: boolean;
  submittedAt: string;
  reviewedAt?: string | null;
  reviewedById?: string | null;
  adminRemarks?: string | null;
  reviewerComment?: string | null;
  assignedSubjects?: string[];
  assignedCourses?: Array<{ id: string; title: string; slug?: string }>;
  user?: Partial<User>;
  isActive?: boolean;
  idProofDriveId?: string;
  qualificationDocDriveId?: string;
  experienceDocDriveId?: string;
  resumeDriveId?: string;
  uploadedDocsCount?: number;
  totalDocsExpected?: number;
  permissions?: TeacherPermissions;
  canUploadLectures?: boolean;
  canAddNotes?: boolean;
  canCreateTestSeries?: boolean;
  canManagePackages?: boolean;
  canCreateMockTests?: boolean;
  canManageQuestions?: boolean;
  canScheduleLive?: boolean;
  canPublishDirectly?: boolean;
  name?: string;
  bankDetails?: TeacherBankDetails | null;
  salaryConfig?: TeacherSalaryConfig | null;
}

export interface TeacherCourseAssignment {
  id: string;
  teacherId: string;
  courseId: string;
  course?: Course;
  assignedAt: string;
  isActive: boolean;
}

export interface FacultyProfile {
  teacherId: string;
  name: string;
  photo?: string | null;
  title: string;
  experienceYears: string;
  qualifications: Array<{ degree: string; university: string; year?: string | number }>;
  experiences: Array<{ institute: string; designation: string; years?: string | number }>;
  bio: string;
  specialization: string;
}

export interface ContentReviewItem {
  id: string;
  contentType: 'lecture' | 'material' | 'test' | 'live-class';
  title: string;
  courseId?: string | null;
  course?: { id: string; title: string; slug?: string };
  chapterTitle?: string | null;
  durationMinutes?: number;
  videoUrl?: string | null;
  pdfUrl?: string | null;
  fileUrl?: string | null;
  thumbnail?: string | null;
  description?: string | null;
  approvalStatus: 'PENDING_REVIEW' | 'APPROVED' | 'CHANGES_REQUESTED' | 'REJECTED' | 'DRAFT';
  reviewerComment?: string | null;
  submittedAt?: string | null;
  createdAt: string;
  teacher?: { id: string; name: string; email: string; avatar?: string | null } | null;
}

export interface TeacherDashboardStats {
  assignedCoursesCount: number;
  lecturesCount: number;
  studyMaterialsCount: number;
  testsCount: number;
  pendingApprovalCount: number;
  publishedContentCount: number;
  assignedCourses?: number;
  totalLectures?: number;
  totalMaterials?: number;
  totalTests?: number;
  pendingReview?: number;
  approvedContent?: number;
  recentReviews?: any[];
  permissions?: TeacherPermissions;
}

export interface TeacherSalaryConfig {
  id?: string;
  teacherId: string;
  salaryType: 'FIXED' | 'PER_CONTENT' | 'HYBRID' | string;
  monthlyBasePay: number;
  perLectureRate: number;
  perTestRate: number;
  perNoteRate: number;
}

export interface TeacherBankDetails {
  id?: string;
  teacherId: string;
  accountHolderName?: string | null;
  bankName?: string | null;
  accountNumber?: string | null;
  ifscCode?: string | null;
  upiId?: string | null;
  qrCodeUrl?: string | null;
  isVerified?: boolean;
}

export interface TeacherPayout {
  id: string;
  teacherId: string;
  monthYear: string;
  salarySlipNumber: string;
  baseAmount: number;
  lectureCount: number;
  lectureIncentive: number;
  testCount: number;
  testIncentive: number;
  bonusAmount: number;
  deductionAmount: number;
  netAmount: number;
  status: 'PAID' | 'PENDING' | 'ON_HOLD' | 'CANCELLED' | string;
  paymentMode?: string | null;
  utrNumber?: string | null;
  paymentDate?: string | null;
  paymentProofUrl?: string | null;
  remarks?: string | null;
  createdAt: string;
}

export interface SalarySlipData {
  platformName: string;
  platformSubtitle: string;
  platformAddress: string;
  supportEmail: string;
  slipNumber: string;
  generatedAt: string;
  teacher: {
    id: string;
    name: string;
    email: string;
    phone: string;
  };
  payoutDetails: {
    id?: string;
    monthYear: string;
    status: string;
    paymentMode: string;
    utrNumber: string;
    paymentDate: string;
    paymentProofUrl?: string | null;
    remarks?: string | null;
  };
  breakdown: {
    baseAmount: number;
    lectureCount: number;
    lectureIncentive: number;
    testCount: number;
    testIncentive: number;
    bonusAmount: number;
    deductionAmount: number;
    netAmount: number;
  };
  bankDetails: {
    accountHolderName: string;
    bankName: string;
    accountNumber: string;
    ifscCode: string;
    upiId: string;
  };
}

