import React, { useState, useEffect, useMemo } from 'react';
import {
  Keyboard,
  Award,
  Clock,
  History,
  CheckCircle2,
  Zap,
  ArrowRight,
  BookOpen,
  Target,
  Sparkles,
  TrendingUp,
  ShieldCheck,
  Flame,
  Play,
  Filter,
  RefreshCw,
  BarChart2,
  Star,
  ChevronRight,
  AlertCircle,
  Compass,
  FileText,
  RotateCcw,
  Check,
  Building,
  GraduationCap,
  Layers,
  Percent,
} from 'lucide-react';
import { api } from '../../services/api';
import {
  TypingTest,
  TypingExam,
  TypingAttempt,
  TypingCourse,
  TypingLesson,
  TypingUserProgress,
  TypingDailyChallenge,
} from '../../types';
import TypingEngine from '../../components/typing/TypingEngine';
import { ExamPassageSelectorModal } from '../../components/typing/ExamPassageSelectorModal';
import { ExamInstructionsScreen } from '../../components/typing/ExamInstructionsScreen';
import { RealExamTypingEngine } from '../../components/typing/RealExamTypingEngine';
import { PerformanceDashboard } from '../../components/typing/PerformanceDashboard';
import {
  OFFICIAL_EXAM_PASSAGES,
  OfficialPassage,
  TypingEvaluationResult,
  parseExamConfig,
} from '../../data/typingExamsData';
import {
  ENGLISH_COURSE_DATA,
  HINDI_MANGAL_COURSE_DATA,
  HINDI_KRUTIDEV_COURSE_DATA,
} from '../../data/typingCurriculumData';
import {
  TypingPageSettings,
  TypingTabId,
  TypingOverviewSectionId,
  DEFAULT_TYPING_PAGE_SETTINGS,
  mergeTypingPageSettings,
} from '../../types/typingPageConfig';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

type TabType = 'dashboard' | 'exams' | 'learn' | 'practice' | 'placement' | 'challenge' | 'history';
export type LearnTrackType = 'ENGLISH' | 'HINDI_MANGAL' | 'HINDI_KRUTIDEV';

const toUiTab = (id: TypingTabId): TabType => (id === 'overview' ? 'dashboard' : id);

export const TypingTestPage: React.FC = () => {
  const { user } = useAuth();
  const { success, error: toastError } = useToast();

  const [pageConfig, setPageConfig] = useState<TypingPageSettings>(DEFAULT_TYPING_PAGE_SETTINGS);
  const [configLoaded, setConfigLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [loading, setLoading] = useState(true);
  const [challengeParticipants, setChallengeParticipants] = useState<number>(0);
  const [challengeLeaderboard, setChallengeLeaderboard] = useState<any[]>([]);
  const [customPracticeText, setCustomPracticeText] = useState<string>('');
  const [showCustomPracticeBox, setShowCustomPracticeBox] = useState<boolean>(false);

  // Active typing test in engine
  const [activeTest, setActiveTest] = useState<TypingTest | null>(null);
  const [activeExam, setActiveExam] = useState<TypingExam | null>(null);
  const [activeMode, setActiveMode] = useState<string>('PRACTICE');

  // Data states
  const [exams, setExams] = useState<TypingExam[]>([]);
  const [courses, setCourses] = useState<TypingCourse[]>([]);
  const [tests, setTests] = useState<TypingTest[]>([]);
  const [dailyChallenge, setDailyChallenge] = useState<TypingDailyChallenge | null>(null);
  const [userProgress, setUserProgress] = useState<TypingUserProgress | null>(null);
  const [history, setHistory] = useState<TypingAttempt[]>([]);

  // Filter states
  const [examCategoryFilter, setExamCategoryFilter] = useState<string>('ALL');
  const [learnTrack, setLearnTrack] = useState<LearnTrackType>('ENGLISH');
  const [lessonStars, setLessonStars] = useState<Record<string, { stars: number; wpm: number; accuracy: number; completedAt?: string }>>(() => {
    try {
      const raw = localStorage.getItem('lsl_typing_lesson_stars');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const reloadLessonStars = () => {
    try {
      const raw = localStorage.getItem('lsl_typing_lesson_stars');
      if (raw) setLessonStars(JSON.parse(raw));
    } catch (e) {
      console.error(e);
    }
  };
  const [practiceLang, setPracticeLang] = useState<string>('ALL');
  const [practiceDiff, setPracticeDiff] = useState<string>('ALL');
  const [practiceDuration, setPracticeDuration] = useState<number>(60);

  // Selected Exam for details modal
  const [selectedExamDetail, setSelectedExamDetail] = useState<TypingExam | null>(null);

  // Goal update state
  const [targetWpmInput, setTargetWpmInput] = useState<number>(35);
  const [targetMinsInput, setTargetMinsInput] = useState<number>(20);
  const [savingGoal, setSavingGoal] = useState(false);

  // Real Exam Workflow States (Pages 1, 2, 3, 4 of user upgrade specification)
  const [selectedOfficialPassage, setSelectedOfficialPassage] = useState<OfficialPassage | null>(() => {
    try {
      const saved = sessionStorage.getItem('lsl_typing_selected_passage');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [showConfigModal, setShowConfigModal] = useState<boolean>(false);
  const [examStep, setExamStep] = useState<'IDLE' | 'INSTRUCTIONS' | 'REAL_EXAM' | 'RESULT'>(() => {
    try {
      const saved = sessionStorage.getItem('lsl_typing_exam_step');
      if (saved === 'INSTRUCTIONS' || saved === 'REAL_EXAM' || saved === 'RESULT') {
        return saved as any;
      }
      return 'IDLE';
    } catch {
      return 'IDLE';
    }
  });
  const [currentExamConfig, setCurrentExamConfig] = useState<{
    passage: OfficialPassage;
    language: 'ENGLISH' | 'HINDI';
    date: string;
    durationMinutes: number;
    inputLimit: number;
    inputType: 'WORDS' | 'KEYS';
  } | null>(() => {
    try {
      const saved = sessionStorage.getItem('lsl_typing_exam_config');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [evaluationResult, setEvaluationResult] = useState<TypingEvaluationResult | null>(null);
  const [rawTypedText, setRawTypedText] = useState<string>('');

  // Persist exam workflow states into sessionStorage
  useEffect(() => {
    try {
      if (examStep !== 'IDLE') {
        sessionStorage.setItem('lsl_typing_exam_step', examStep);
      } else {
        sessionStorage.removeItem('lsl_typing_exam_step');
      }

      if (currentExamConfig) {
        sessionStorage.setItem('lsl_typing_exam_config', JSON.stringify(currentExamConfig));
      } else {
        sessionStorage.removeItem('lsl_typing_exam_config');
      }

      if (selectedOfficialPassage) {
        sessionStorage.setItem('lsl_typing_selected_passage', JSON.stringify(selectedOfficialPassage));
      } else {
        sessionStorage.removeItem('lsl_typing_selected_passage');
      }
    } catch (_) {}
  }, [examStep, currentExamConfig, selectedOfficialPassage]);

  // Clean reset of all exam session state
  const resetExamSession = () => {
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    } catch (_) {}
    document.body.classList.remove('typing-exam-active');
    document.body.style.overflow = '';
    setExamStep('IDLE');
    setCurrentExamConfig(null);
    setSelectedOfficialPassage(null);
    setEvaluationResult(null);
    setRawTypedText('');
    try {
      sessionStorage.removeItem('lsl_typing_exam_step');
      sessionStorage.removeItem('lsl_typing_exam_config');
      sessionStorage.removeItem('lsl_typing_selected_passage');
    } catch (_) {}
  };

  // Government Exams Search & Filters (Page 1)
  const [examSearch, setExamSearch] = useState<string>('');
  const [selectedExamType, setSelectedExamType] = useState<string>('ALL');
  const [examOrderBy, setExamOrderBy] = useState<'relevance' | 'newest' | 'attempts' | 'keys'>('relevance');
  const [selectedKeywordTag, setSelectedKeywordTag] = useState<string | null>(null);

  // Fetch all initial data
  const fetchData = async () => {
    try {
      setLoading(true);
      const [examsRes, coursesRes, testsRes, challengeRes, pageRes] = await Promise.all([
        api.typing.getExams().catch(() => ({ success: false, exams: [] })),
        api.typing.getCourses().catch(() => ({ success: false, courses: [] })),
        api.typing.getAll({ limit: 200 }).catch(() => ({ success: false, tests: [] })),
        api.typing.getDailyChallenge().catch(() => ({ success: false, challenge: null })),
        api.settings.getTypingPage().catch(() => ({ success: false })),
      ]);

      if (examsRes.success && examsRes.exams) setExams(examsRes.exams);
      if (coursesRes.success && coursesRes.courses) setCourses(coursesRes.courses);
      if (testsRes.success && testsRes.tests) setTests(testsRes.tests);
      if (challengeRes.success) {
        setDailyChallenge(challengeRes.challenge || null);
        setChallengeParticipants(challengeRes.participantsCount || 0);
        setChallengeLeaderboard(challengeRes.leaderboard || []);
      }

      if (pageRes?.settings) {
        const merged = mergeTypingPageSettings(pageRes.settings);
        setPageConfig(merged);
        if (!configLoaded) {
          setConfigLoaded(true);
          const firstVisible = merged.tabsOrder.find((t) => merged.tabVisibility[t] !== false) || 'overview';
          const initialTab =
            merged.tabVisibility[merged.defaultTab] !== false ? merged.defaultTab : firstVisible;
          setActiveTab(toUiTab(initialTab));
          setPracticeDuration((merged.practiceDefaultDuration || 3) * 60);
          setTargetMinsInput(merged.dailyGoalTargetMinutes || 30);
          if (!merged.enabledTracks.ENGLISH) {
            if (merged.enabledTracks.MANGAL) setLearnTrack('HINDI_MANGAL');
            else if (merged.enabledTracks.KRUTIDEV) setLearnTrack('HINDI_KRUTIDEV');
          }
        }
      }

      if (user) {
        const [dashRes, histRes] = await Promise.all([
          api.typing.getUserDashboard().catch(() => ({ success: false })),
          api.typing.getMyHistory(20).catch(() => ({ success: false, attempts: [] })),
        ]);
        if (dashRes.success && (dashRes.stats || dashRes.progress)) {
          const p = dashRes.stats || dashRes.progress;
          setUserProgress(p);
          if (p.targetSpeed || p.targetWpm) setTargetWpmInput(p.targetSpeed || p.targetWpm);
          if (p.dailyGoalMinutes || p.dailyTargetMins) setTargetMinsInput(p.dailyGoalMinutes || p.dailyTargetMins);
        }
        if (histRes.success && histRes.attempts) {
          setHistory(histRes.attempts);
        }
      }
      reloadLessonStars();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  // Synchronize immersive mode for practice engine and real exam workflow
  useEffect(() => {
    const isExamRunning = activeTest !== null || examStep !== 'IDLE';
    if (isExamRunning) {
      document.body.classList.add('typing-exam-active');
      document.body.style.overflow = 'hidden';
    } else {
      document.body.classList.remove('typing-exam-active');
      document.body.style.overflow = '';
    }
    return () => {
      document.body.classList.remove('typing-exam-active');
      document.body.style.overflow = '';
    };
  }, [activeTest, examStep]);

  // Start a specific test in the engine
  const startTest = (test: TypingTest, exam: TypingExam | null = null, mode = 'PRACTICE') => {
    setActiveTest(test);
    setActiveExam(exam);
    setActiveMode(mode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Start Placement Test (Dynamic text & duration from Admin Page Studio)
  const startPlacementTest = (lang: 'ENGLISH' | 'HINDI' = 'ENGLISH') => {
    const durSecs = pageConfig.placementDurationSeconds || 60;
    const text =
      lang === 'ENGLISH'
        ? pageConfig.placementEnglishText
        : pageConfig.placementHindiText;
    const layout = lang === 'ENGLISH' ? 'QWERTY' : pageConfig.placementHindiLayout || 'MANGAL';
    const placementTest: TypingTest = {
      id: `placement-${lang.toLowerCase()}`,
      title: `${lang === 'ENGLISH' ? 'English' : 'Hindi'} ${durSecs}s Baseline Placement Test`,
      slug: `placement-test-${lang.toLowerCase()}`,
      language: lang,
      difficulty: 'MEDIUM',
      category: 'PLACEMENT',
      durationSeconds: durSecs,
      passageText: text,
      wordCount: text.trim().split(/\s+/).filter(Boolean).length,
      characterCount: text.length,
      keyboardLayout: layout,
      status: 'PUBLISHED',
      createdAt: new Date().toISOString(),
    };
    startTest(placementTest, null, 'ASSESSMENT');
  };

  // Start Daily Challenge
  const startChallenge = () => {
    if (!dailyChallenge) {
      toastError("Today's challenge is not available yet.");
      return;
    }
    const challengeTest: TypingTest = {
      id: dailyChallenge.id,
      title: dailyChallenge.title,
      slug: `challenge-${dailyChallenge.id}`,
      language: dailyChallenge.language || 'ENGLISH',
      difficulty: 'MEDIUM',
      category: 'CHALLENGE',
      durationSeconds: dailyChallenge.durationSeconds || 300,
      passageText: dailyChallenge.passageText,
      wordCount: dailyChallenge.passageText.trim().split(/\s+/).length,
      characterCount: dailyChallenge.passageText.length,
      keyboardLayout: 'QWERTY',
      status: 'PUBLISHED',
      createdAt: new Date().toISOString(),
    };
    startTest(challengeTest, null, 'CHALLENGE');
  };

  // Start a course lesson
  const startLesson = (lesson: any, lessonIdx: number = 0) => {
    const text = lesson.practiceText || lesson.content || 'Practice touch typing keys.';
    const layout = (lesson.keyboardLayout || activeCourse?.keyboardLayout || (learnTrack === 'HINDI_KRUTIDEV' ? 'KRUTIDEV' : learnTrack === 'HINDI_MANGAL' ? 'MANGAL' : 'QWERTY')).toUpperCase();
    const lang = learnTrack === 'ENGLISH' ? 'ENGLISH' : 'HINDI';
    const lessonId = lesson.id || `${activeCourse?.slug || learnTrack}-lesson-${lesson.lessonOrder || lessonIdx + 1}`;

    const lessonTest: TypingTest = {
      id: lessonId,
      title: lesson.title,
      slug: `lesson-${lessonId}`,
      language: lang,
      difficulty: 'EASY',
      category: 'LESSON',
      durationSeconds: lesson.durationSeconds || 120,
      targetSpeed: lesson.targetSpeed || 25,
      minAccuracy: lesson.minAccuracy || 90,
      passageText: text,
      wordCount: text.trim().split(/\s+/).length,
      characterCount: text.length,
      keyboardLayout: layout,
      status: 'PUBLISHED',
      createdAt: new Date().toISOString(),
    };
    startTest(lessonTest, null, 'LESSON');
  };

  // Handle saving goals
  const handleSaveGoal = async () => {
    if (!user) {
      toastError('Please sign in to set personal typing goals.');
      return;
    }
    setSavingGoal(true);
    try {
      const res = await api.typing.updateGoal({
        targetWpm: targetWpmInput,
        dailyTargetMins: targetMinsInput,
      });
      if (res.success) {
        success('Personal typing goal updated successfully!');
        setUserProgress(res.progress);
      }
    } catch (err: any) {
      toastError(err.message || 'Failed to save goal.');
    } finally {
      setSavingGoal(false);
    }
  };

  // Filtered exams
  const filteredExams = useMemo(() => {
    return exams.filter((e) => {
      if (examCategoryFilter === 'ALL') return true;
      return e.category === examCategoryFilter;
    });
  }, [exams, examCategoryFilter]);

  // Filtered practice tests
  const filteredTests = useMemo(() => {
    return tests.filter((t) => {
      if (practiceLang !== 'ALL' && t.language !== practiceLang) return false;
      if (practiceDiff !== 'ALL' && t.difficulty !== practiceDiff) return false;
      return true;
    });
  }, [tests, practiceLang, practiceDiff]);

  // Selected course for learn tab (Fallback to static 12-module seeds for instant zero-latency UX)
  const activeCourse = useMemo(() => {
    if (learnTrack === 'ENGLISH') {
      const dbCourse = courses.find((c) => c.language === 'ENGLISH');
      if (dbCourse && dbCourse.lessons && dbCourse.lessons.length > 0) return dbCourse;
      return ENGLISH_COURSE_DATA as unknown as TypingCourse;
    }
    if (learnTrack === 'HINDI_MANGAL') {
      const dbCourse = courses.find((c) => 
        c.language === 'HINDI' && 
        (c.keyboardLayout === 'MANGAL' || c.slug?.includes('mangal') || c.title?.toLowerCase().includes('mangal'))
      );
      if (dbCourse && dbCourse.lessons && dbCourse.lessons.length > 0) return dbCourse;
      return HINDI_MANGAL_COURSE_DATA as unknown as TypingCourse;
    }
    if (learnTrack === 'HINDI_KRUTIDEV') {
      const dbCourse = courses.find((c) => 
        c.language === 'HINDI' && 
        (c.keyboardLayout === 'KRUTIDEV' || c.slug?.includes('krutidev') || c.title?.toLowerCase().includes('krutidev'))
      );
      if (dbCourse && dbCourse.lessons && dbCourse.lessons.length > 0) return dbCourse;
      return HINDI_KRUTIDEV_COURSE_DATA as unknown as TypingCourse;
    }
    return ENGLISH_COURSE_DATA as unknown as TypingCourse;
  }, [courses, learnTrack]);

  // Helper to fetch completion stats / stars for any lesson
  const getLessonProgress = (lesson: any, lessonIdx: number) => {
    const lessonId = lesson.id || `${activeCourse?.slug || learnTrack}-lesson-${lesson.lessonOrder || lessonIdx + 1}`;
    if (lessonStars[lessonId]) return lessonStars[lessonId];

    const byTitle = Object.values(lessonStars).find(
      (entry: any) => entry.title === lesson.title
    );
    if (byTitle) return byTitle;

    const historyAttempt = history.find(h => 
      (lesson.id && h.typingTestId === lesson.id) || 
      h.typingTest?.title === lesson.title ||
      h.test?.title === lesson.title
    );
    if (historyAttempt) {
      const targetWpm = lesson.targetSpeed || 30;
      const minAcc = lesson.minAccuracy || 90;
      let stars = 1;
      if (historyAttempt.netWpm >= targetWpm && historyAttempt.accuracy >= minAcc) {
        stars = 3;
      } else if (historyAttempt.netWpm >= Math.round(targetWpm * 0.75) && historyAttempt.accuracy >= Math.round(minAcc * 0.85)) {
        stars = 2;
      }
      return {
        stars,
        wpm: historyAttempt.netWpm,
        accuracy: historyAttempt.accuracy,
        completedAt: historyAttempt.createdAt,
      };
    }

    return { stars: 0, wpm: 0, accuracy: 0 };
  };

  const courseStats = useMemo(() => {
    const list = activeCourse?.lessons || [];
    const total = list.length;
    let completed = 0;
    let mastered = 0;
    list.forEach((l: any, i: number) => {
      const prog = getLessonProgress(l, i);
      if (prog.stars > 0) completed++;
      if (prog.stars === 3) mastered++;
    });
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, mastered, percent };
  }, [activeCourse, lessonStars, history, learnTrack]);

  // Build official exam presets directly from Admin DB exams (optional fallback only if configured)
  const allOfficialPassages = useMemo<OfficialPassage[]>(() => {
    const list: OfficialPassage[] = [];

    exams.forEach((dbExam: any) => {
      const cfg = parseExamConfig(dbExam.instructions, dbExam.category);
      const attachedTest = dbExam.tests?.[0] || tests.find((t) => t.examId === dbExam.id);
      const passageContent = attachedTest?.passageText || OFFICIAL_EXAM_PASSAGES[0].text;
      const diffRaw = (attachedTest?.difficulty || 'MEDIUM').toUpperCase();
      const difficulty =
        diffRaw === 'HARD' ? 'HARD' : diffRaw === 'EASY' ? 'EASY' : 'MODERATE';
      const difficultyLabel =
        diffRaw === 'HARD' ? 'H' : diffRaw === 'EASY' ? 'E' : 'M';

      list.push({
        id: dbExam.id,
        examId: dbExam.id,
        testId: attachedTest?.id || dbExam.id,
        passageCode: `Id- ${dbExam.slug} - ${dbExam.name}`,
        title: dbExam.name,
        examTitle: dbExam.name,
        category: dbExam.category || 'SSC',
        department: dbExam.department || 'Government Recruitment Board',
        dateCreated: dbExam.createdAt
          ? new Date(dbExam.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }).toUpperCase()
          : '2026',
        dateString: dbExam.createdAt
          ? new Date(dbExam.createdAt).toLocaleDateString('en-GB')
          : '2026',
        isNew: Boolean(dbExam.isFeatured),
        totalKeys: passageContent.length,
        totalWords: attachedTest?.wordCount || cfg.inputLimitWords || passageContent.trim().split(/\s+/).length,
        durationMinutes: Math.max(1, Math.round((dbExam.durationSeconds || 900) / 60)),
        attemptsCount: dbExam._count?.attempts || 0,
        difficulty,
        difficultyLabel,
        language: dbExam.language === 'HINDI' ? 'HINDI' : 'ENGLISH',
        keyboardLayout: (dbExam.keyboardLayout as any) || 'QWERTY',
        theme: cfg.theme,
        backspaceRule: cfg.backspaceRule || (dbExam.backspaceRule as any) || 'ALLOWED',
        targetSpeed: dbExam.targetSpeed || 35,
        minAccuracy: dbExam.minAccuracy || 90,
        inputLimitWords: cfg.inputLimitWords || 400,
        text: passageContent,
        instructions: cfg.instructionsList,
        tags: attachedTest?.tags
          ? String(attachedTest.tags).split(',').map((t) => t.trim()).filter(Boolean)
          : [dbExam.category, dbExam.name, dbExam.post].filter(Boolean),
      });
    });

    if (list.length === 0 && pageConfig.useStaticExamsFallbackIfEmpty) {
      return [...OFFICIAL_EXAM_PASSAGES];
    }

    return list;
  }, [exams, tests, pageConfig.useStaticExamsFallbackIfEmpty]);

  // Filtered passages for Step A (Page 1)
  const filteredOfficialPassages = useMemo(() => {
    const matchesCategory = (pCat: string, filterCat: string) => {
      if (filterCat === 'ALL') return true;
      const a = pCat.toUpperCase();
      const b = filterCat.toUpperCase();
      if (a === b) return true;
      if ((a === 'RAILWAY' || a === 'RAILWAYS') && (b === 'RAILWAY' || b === 'RAILWAYS')) return true;
      if ((a === 'POLICE' || a === 'STATE_POLICE') && (b === 'POLICE' || b === 'STATE_POLICE')) return true;
      return false;
    };

    return allOfficialPassages
      .filter((p) => {
        if (!matchesCategory(p.category, selectedExamType)) {
          return false;
        }

        // Keyword tag filter
        if (selectedKeywordTag && selectedKeywordTag !== 'View All') {
          const tagLower = selectedKeywordTag.toLowerCase();
          const matches =
            p.tags.some((t) => t.toLowerCase().includes(tagLower)) ||
            p.title.toLowerCase().includes(tagLower) ||
            p.department.toLowerCase().includes(tagLower) ||
            p.category.toLowerCase().includes(tagLower);
          if (!matches) return false;
        }

        // Search query
        if (examSearch.trim()) {
          const q = examSearch.toLowerCase();
          const matches =
            p.title.toLowerCase().includes(q) ||
            p.department.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            p.tags.some((t) => t.toLowerCase().includes(q)) ||
            p.text.toLowerCase().includes(q);
          if (!matches) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (examOrderBy === 'newest') return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
        if (examOrderBy === 'attempts') return b.attemptsCount - a.attemptsCount;
        if (examOrderBy === 'keys') return b.totalKeys - a.totalKeys;
        return 0; // relevance
      });
  }, [allOfficialPassages, selectedExamType, selectedKeywordTag, examSearch, examOrderBy]);

  // Handle completion of real exam
  const handleFinishRealExam = async (res: TypingEvaluationResult, rawText: string) => {
    setEvaluationResult(res);
    setRawTypedText(rawText);
    setExamStep('RESULT');

    try {
      if (currentExamConfig) {
        await api.typing.saveAttempt({
          typingTestId: currentExamConfig.passage.testId || currentExamConfig.passage.id,
          examId: currentExamConfig.passage.examId || currentExamConfig.passage.id,
          mode: 'EXAM_SIMULATION',
          title: currentExamConfig.passage.title,
          passageText: currentExamConfig.passage.text,
          language: currentExamConfig.language,
          keyboardLayout: currentExamConfig.passage.keyboardLayout,
          grossWpm: res.grossSpeed,
          netWpm: res.netSpeed,
          accuracy: res.accuracy,
          errors: res.fullMistakes + res.halfMistakes,
          correctChars: res.correctWords * 5,
          wrongChars: Math.round(res.netWrongWords * 5),
          backspaces: res.backspaceCount,
          omissions: res.omissions,
          substitutions: res.fullMistakes,
          totalCharacters: rawText.length,
          durationSeconds: currentExamConfig.durationMinutes * 60,
          timeSpentSeconds: res.timeSpentSeconds,
          resultStatus: res.isQualified ? 'QUALIFIED' : 'NOT_QUALIFIED',
        });
        fetchData();
      }
    } catch (e) {
      console.error('Failed to save exam attempt:', e);
    }
  };

  // STEP C: Candidate Instructions Screen
  if (examStep === 'INSTRUCTIONS' && currentExamConfig) {
    return (
      <ExamInstructionsScreen
        candidateName={user?.name || 'Atul Agrahari'}
        candidateAvatar={user?.avatar}
        candidateRollNo={user?.phone ? `LSL-${user.phone.slice(-4)}` : 'LSL-2026-8819'}
        passage={currentExamConfig.passage}
        durationMinutes={currentExamConfig.durationMinutes}
        inputLimit={currentExamConfig.inputLimit}
        inputType={currentExamConfig.inputType}
        language={currentExamConfig.language}
        onStartTyping={() => {
          try {
            if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
              document.documentElement.requestFullscreen().catch(() => {});
            }
          } catch (_) {}
          setExamStep('REAL_EXAM');
        }}
        onBack={() => {
          try {
            if (document.fullscreenElement && document.exitFullscreen) {
              document.exitFullscreen().catch(() => {});
            }
          } catch (_) {}
          document.body.classList.remove('typing-exam-active');
          document.body.style.overflow = '';
          setExamStep('IDLE');
          setShowConfigModal(true);
        }}
      />
    );
  }

  // STEP D: Real Exam Live Engine (Theme-adaptive: UP_POLICE, TCS_ION, RAILWAY, MODERN)
  if (examStep === 'REAL_EXAM' && currentExamConfig) {
    return (
      <RealExamTypingEngine
        passage={currentExamConfig.passage}
        candidateName={user?.name || 'Atul Agrahari'}
        candidateAvatar={user?.avatar}
        candidateRollNo={user?.phone ? `LSL-${user.phone.slice(-4)}` : 'LSL-2026-8819'}
        durationMinutes={currentExamConfig.durationMinutes}
        inputLimit={currentExamConfig.inputLimit}
        inputType={currentExamConfig.inputType}
        onFinishTest={handleFinishRealExam}
        onCancel={() => {
          resetExamSession();
        }}
      />
    );
  }

  // STEP E: Performance Dashboard (12 Metric Cards & Word-by-Word Analysis)
  if (examStep === 'RESULT' && currentExamConfig && evaluationResult) {
    return (
      <PerformanceDashboard
        result={evaluationResult}
        passage={currentExamConfig.passage}
        candidateName={user?.name || 'Atul Agrahari'}
        candidateAvatar={user?.avatar}
        rawTypedText={rawTypedText}
        onRetry={() => {
          try {
            if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
              document.documentElement.requestFullscreen().catch(() => {});
            }
          } catch (_) {}
          setExamStep('REAL_EXAM');
        }}
        onBackToExams={() => {
          resetExamSession();
          setActiveTab('exams');
          fetchData();
        }}
      />
    );
  }

  // If active test is running in engine, show engine with top bar in immersive overlay
  if (activeTest) {
    return (
      <div className="fixed inset-0 z-[99999] w-screen h-screen overflow-y-auto bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Top Engine Navigation Bar */}
          <div className="bg-white rounded-2xl border border-slate-200 px-5 py-4 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setActiveTest(null);
                  setActiveExam(null);
                  fetchData();
                }}
                className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700 flex items-center gap-1.5 transition-colors"
              >
                <ArrowRight className="w-3.5 h-3.5 rotate-180" />
                <span>Exit to Hub</span>
              </button>
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-[#6C63FF] bg-purple-50 px-2 py-0.5 rounded border border-purple-200 mr-2">
                  {activeMode}
                </span>
                <span className="font-bold text-slate-800 text-sm">{activeTest.title}</span>
              </div>
            </div>

            {activeExam && (
              <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-slate-600 bg-amber-50 border border-amber-200 px-3 py-1 rounded-xl">
                <ShieldCheck className="w-4 h-4 text-amber-600" />
                <span>Target: {activeExam.targetSpeed} WPM | Min Accuracy: {activeExam.minAccuracy}%</span>
              </div>
            )}
          </div>

          {/* Typing Engine */}
          <TypingEngine
            key={activeTest.id}
            test={{
              ...activeTest,
              durationSeconds: activeTest.durationSeconds || practiceDuration,
            }}
            exam={activeExam}
            mode={activeMode}
            defaultShowKeyboard={
              activeMode === 'LESSON'
                ? pageConfig.learnDefaultVirtualKeyboard
                : pageConfig.practiceDefaultVirtualKeyboard
            }
            onFinished={() => {
              fetchData();
            }}
            onGoToDashboard={() => {
              setActiveTest(null);
              setActiveExam(null);
              setActiveTab('dashboard');
              fetchData();
            }}
          />
        </div>
      </div>
    );
  }

  const renderOverviewSection = (secId: TypingOverviewSectionId) => {
    if (pageConfig.overviewSectionsVisibility[secId] === false) return null;

    if (secId === 'pathwayCards') {
      return (
        <div key="pathwayCards" className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Pathway 1: Govt Exam Prep */}
          <div
            onClick={() => setActiveTab(toUiTab(pageConfig.examCardTargetTab))}
            className="group relative bg-gradient-to-br from-[#1a1a2e] to-[#252542] rounded-3xl p-7 text-white cursor-pointer shadow-lg hover:shadow-2xl hover:shadow-indigo-950/20 transition-all border border-slate-800 flex flex-col justify-between overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#6C63FF]/10 rounded-full blur-3xl group-hover:scale-125 transition-transform" />
            <div className="relative space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold border border-amber-400/30">
                <Building className="w-3.5 h-3.5" />
                <span>{pageConfig.examCardBadge}</span>
              </div>
              <div>
                <h3 className="text-2xl font-black tracking-tight group-hover:text-amber-300 transition-colors">
                  {pageConfig.examCardTitle}
                </h3>
                <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                  {pageConfig.examCardDescription}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                {pageConfig.examCardTags.map((tag, i) => (
                  <span key={i} className="text-[11px] font-semibold bg-white/10 px-2.5 py-1 rounded-lg">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative pt-6 flex items-center justify-between text-xs font-bold text-amber-300">
              <span>
                {pageConfig.examCardCtaText.replace('{count}', String(allOfficialPassages.length))}
              </span>
              <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-amber-400 group-hover:text-slate-900 transition-all">
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Pathway 2: Learn Typing from Zero */}
          <div
            onClick={() => setActiveTab(toUiTab(pageConfig.learnCardTargetTab))}
            className="group relative bg-gradient-to-br from-[#6C63FF] to-indigo-700 rounded-3xl p-7 text-white cursor-pointer shadow-lg hover:shadow-2xl hover:shadow-indigo-500/20 transition-all border border-indigo-500 flex flex-col justify-between overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl group-hover:scale-125 transition-transform" />
            <div className="relative space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold border border-white/30">
                <GraduationCap className="w-3.5 h-3.5" />
                <span>{pageConfig.learnCardBadge}</span>
              </div>
              <div>
                <h3 className="text-2xl font-black tracking-tight group-hover:text-white transition-colors">
                  {pageConfig.learnCardTitle}
                </h3>
                <p className="text-sm text-indigo-100 mt-2 leading-relaxed">
                  {pageConfig.learnCardDescription}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                {pageConfig.learnCardTags.map((tag, i) => (
                  <span key={i} className="text-[11px] font-semibold bg-black/20 px-2.5 py-1 rounded-lg">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative pt-6 flex items-center justify-between text-xs font-bold text-white">
              <span>{pageConfig.learnCardCtaText}</span>
              <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-white group-hover:text-[#6C63FF] transition-all">
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (secId === 'statsStrip') {
      return (
        <div key="statsStrip" className="space-y-4">
          {pageConfig.statsPassagesVisible && (
            <div className="bg-white rounded-2xl border border-slate-200 px-5 py-3 flex flex-wrap items-center justify-between gap-2 shadow-2xs">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                {pageConfig.statsPassagesText.replace(
                  '{count}',
                  String(tests.length + allOfficialPassages.length)
                )}
              </span>
              <span className="text-[11px] font-semibold text-slate-500">
                Daily Goal: {userProgress?.dailyGoalMinutes || pageConfig.dailyGoalTargetMinutes} mins/day
              </span>
            </div>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-bold uppercase">English Net WPM</span>
                <Zap className="w-4 h-4 text-[#6C63FF]" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-slate-900">
                  {userProgress?.english?.bestSpeed || userProgress?.bestWpmEng || 0}
                </span>
                <span className="text-xs font-semibold text-slate-400">
                  Avg: {userProgress?.english?.avgSpeed || userProgress?.avgWpmEng || 0}
                </span>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-bold uppercase">Hindi Net WPM</span>
                <Keyboard className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-slate-900">
                  {userProgress?.hindi?.bestSpeed || userProgress?.bestWpmHindi || 0}
                </span>
                <span className="text-xs font-semibold text-slate-400">
                  Avg: {userProgress?.hindi?.avgSpeed || userProgress?.avgWpmHindi || 0}
                </span>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-bold uppercase">Avg Accuracy</span>
                <Target className="w-4 h-4 text-blue-500" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-slate-900">
                  {userProgress?.english?.accuracy || userProgress?.avgAccuracy || 95}%
                </span>
                <span className="text-xs font-semibold text-emerald-600">Goal: 95%</span>
              </div>
            </div>

            {pageConfig.statsStreakVisible && (
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-bold uppercase">Daily Streak</span>
                  <Flame className="w-4 h-4 text-amber-500" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black text-slate-900">
                    {userProgress?.streakDays || userProgress?.currentStreak || 1}
                  </span>
                  <span className="text-xs font-semibold text-amber-600">Days Active</span>
                </div>
              </div>
            )}
          </div>
        </div>
      );
    }

    if (secId === 'quickCards') {
      const displayWeakKeys =
        userProgress?.weakKeys && userProgress.weakKeys.length > 0
          ? userProgress.weakKeys
          : pageConfig.statsWeakKeysVisible
          ? pageConfig.defaultWeakKeys
          : [];

      return (
        <div key="quickCards" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {pageConfig.placementCardVisible && (
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-3xl border border-amber-200 p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-amber-800 text-xs font-bold uppercase mb-2">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>{pageConfig.placementBadge}</span>
                </div>
                <h4 className="text-lg font-black text-slate-900">{pageConfig.placementCardTitle}</h4>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  {pageConfig.placementCardSubtitle}. Instantly measure Net WPM, error tendencies, and receive track guidance.
                </p>
              </div>
              <div className="pt-5 flex gap-2">
                <button
                  onClick={() => startPlacementTest('ENGLISH')}
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-900 font-black text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>English ({pageConfig.placementDurationSeconds}s)</span>
                </button>
                <button
                  onClick={() => startPlacementTest('HINDI')}
                  className="flex-1 py-2.5 rounded-xl bg-white border border-amber-300 hover:bg-amber-100 text-slate-800 font-black text-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>Hindi ({pageConfig.placementDurationSeconds}s)</span>
                </button>
              </div>
            </div>
          )}

          {pageConfig.challengeCardVisible && (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-col justify-between shadow-sm">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase text-rose-500 flex items-center gap-1.5">
                    <Flame className="w-4 h-4" /> {pageConfig.challengeCardTitle}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-400">
                    {dailyChallenge?.language || 'ENGLISH'}
                  </span>
                </div>
                <h4 className="text-lg font-black text-slate-900 line-clamp-1">
                  {dailyChallenge?.title || 'Daily High Speed Paragraph'}
                </h4>
                <p className="text-xs text-slate-500 mt-2 line-clamp-2">
                  {dailyChallenge?.passageText ||
                    'Compete with fellow aspirants today. Achieve top accuracy and maintain your streak!'}
                </p>
              </div>

              <div className="pt-5 flex items-center justify-between border-t border-slate-100 mt-4">
                <span className="text-xs text-slate-500 font-semibold">
                  {challengeParticipants} candidates competed
                </span>
                <button
                  onClick={startChallenge}
                  className="px-4 py-2 rounded-xl bg-[#1a1a2e] hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 transition-colors"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Take Challenge</span>
                </button>
              </div>
            </div>
          )}

          {pageConfig.weakKeysCardVisible && (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-col justify-between shadow-sm">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase text-[#6C63FF] flex items-center gap-1.5">
                    <Target className="w-4 h-4" /> Adaptive Insights
                  </span>
                  <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    {userProgress?.readinessScore ? `${userProgress.readinessScore}% Ready` : 'Evaluating'}
                  </span>
                </div>
                <h4 className="text-lg font-black text-slate-900">{pageConfig.weakKeysCardTitle}</h4>
                <div className="mt-3">
                  {displayWeakKeys.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {displayWeakKeys.slice(0, 6).map((k) => (
                        <span
                          key={k}
                          className="w-8 h-8 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 font-black text-xs flex items-center justify-center uppercase shadow-sm"
                        >
                          {k}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">
                      Complete tests to build your personalized keystroke heatmap.
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-5 border-t border-slate-100 mt-4">
                <button
                  onClick={() => setActiveTab('practice')}
                  className="w-full py-2.5 rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 text-[#6C63FF] font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>Launch Adaptive Drills</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      );
    }

    if (secId === 'popularExams') {
      return (
        <div key="popularExams" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-black text-slate-900">{pageConfig.popularExamsHeading}</h3>
              <p className="text-xs text-slate-500">
                Official time limits, backspace criteria, and pass thresholds
              </p>
            </div>
            <button
              onClick={() => setActiveTab('exams')}
              className="text-xs font-bold text-[#6C63FF] hover:underline flex items-center gap-1"
            >
              <span>
                {pageConfig.popularExamsViewAllText.replace(
                  '{count}',
                  String(allOfficialPassages.length)
                )}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {allOfficialPassages.slice(0, pageConfig.popularExamsCount).map((preset) => (
              <div
                key={preset.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                      {preset.category}
                    </span>
                    <span className="text-xs font-bold text-[#6C63FF]">
                      {preset.targetSpeed} WPM Req.
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-slate-900 leading-snug line-clamp-2">
                    {preset.title}
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <div>
                      <span className="block text-[10px] text-slate-400">Duration:</span>
                      <span className="font-bold text-slate-700">{preset.durationMinutes} Mins</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-400">Min Accuracy:</span>
                      <span className="font-bold text-slate-700">{preset.minAccuracy}%</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center gap-2">
                  <button
                    onClick={() => {
                      setSelectedOfficialPassage(preset);
                      setShowConfigModal(true);
                    }}
                    className="flex-1 py-2 rounded-xl bg-[#1a1a2e] hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Configure & Start</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    return null;
  };

  const tabIcons: Record<TypingTabId, React.ReactNode> = {
    overview: <Compass className="w-4 h-4" />,
    exams: <Building className="w-4 h-4 text-amber-400" />,
    learn: <GraduationCap className="w-4 h-4 text-purple-400" />,
    practice: <Target className="w-4 h-4 text-emerald-400" />,
    placement: <Zap className="w-4 h-4 text-amber-400" />,
    challenge: <Flame className="w-4 h-4 text-rose-400" />,
    history: <History className="w-4 h-4 text-blue-400" />,
  };

  const getTabCountSuffix = (tabId: TypingTabId) => {
    if (!pageConfig.showTabCounts) return '';
    if (tabId === 'exams') return ` (${allOfficialPassages.length})`;
    if (tabId === 'learn') {
      const modCount = activeCourse?.lessons?.length || 12;
      return ` (${modCount} Modules)`;
    }
    if (tabId === 'history') return ` (${history.length})`;
    return '';
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      {/* Top Banner & Hub Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              {pageConfig.showHeroBadge && (
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 text-[#6C63FF] text-xs font-extrabold border border-purple-200 mb-2">
                  <Keyboard className="w-4 h-4" />
                  <span>{pageConfig.heroBadge}</span>
                </div>
              )}
              <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                {pageConfig.heroTitle}
              </h1>
              <p className="text-sm text-slate-600 mt-1 max-w-3xl">{pageConfig.heroSubtitle}</p>
            </div>

            {pageConfig.showHeroQuickBtn && (
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => {
                    if (pageConfig.heroQuickBtnTargetTab === 'placement') {
                      startPlacementTest('ENGLISH');
                    } else {
                      setActiveTab(toUiTab(pageConfig.heroQuickBtnTargetTab));
                    }
                  }}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#6C63FF] to-indigo-600 text-white font-bold text-xs shadow-md shadow-indigo-500/20 hover:from-indigo-600 hover:to-indigo-700 flex items-center gap-2 transition-all"
                >
                  <Zap className="w-4 h-4 text-amber-300" />
                  <span>{pageConfig.heroQuickBtnText}</span>
                </button>
              </div>
            )}
          </div>

          {pageConfig.promoEnabled && (
            <div className="mt-5 rounded-2xl bg-gradient-to-r from-indigo-900 via-[#1a1a2e] to-purple-900 text-white px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs">
                <span className="px-2 py-0.5 rounded bg-amber-400 text-slate-900 font-black uppercase text-[10px]">
                  {pageConfig.promoBadge}
                </span>
                <span className="font-semibold text-slate-100">{pageConfig.promoText}</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab(toUiTab(pageConfig.promoTargetTab))}
                className="px-3.5 py-1.5 rounded-lg bg-white text-slate-900 hover:bg-amber-300 font-extrabold text-xs transition-colors"
              >
                {pageConfig.promoCtaText}
              </button>
            </div>
          )}

          {/* Dynamic Navigation Hub Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto mt-6 pt-2 border-t border-slate-100 scrollbar-none text-xs font-bold text-slate-600">
            {pageConfig.tabsOrder
              .filter((tabId) => pageConfig.tabVisibility[tabId] !== false)
              .map((tabId) => {
                const uiTab = toUiTab(tabId);
                const isActive = activeTab === uiTab;
                return (
                  <button
                    key={tabId}
                    onClick={() => setActiveTab(uiTab)}
                    className={`px-4 py-2 rounded-xl transition-all whitespace-nowrap flex items-center gap-2 ${
                      isActive
                        ? 'bg-[#1a1a2e] text-white shadow-sm'
                        : 'hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    {tabIcons[tabId]}
                    <span>
                      {pageConfig.tabLabels[tabId]}
                      {getTabCountSuffix(tabId)}
                    </span>
                  </button>
                );
              })}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-10">
        {/* ========================================================= */}
        {/* TAB 1: OVERVIEW / DASHBOARD (Ordered by Admin Page Studio) */}
        {/* ========================================================= */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            {pageConfig.overviewSectionsOrder.map((secId) => renderOverviewSection(secId))}
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: GOVERNMENT EXAMS PREPARATION (Admin Controlled) */}
        {/* ========================================================= */}
        {activeTab === 'exams' && (
          <div className="space-y-6">
            {/* Top Title & Explanation */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200">
              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
                  <Building className="w-6 h-6 text-[#0B2A63]" />
                  <span>{pageConfig.examsTabTitle}</span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-3xl">
                  {pageConfig.examsTabSubtitle}
                </p>
              </div>

              <div className="flex items-center gap-2 self-start md:self-auto">
                <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
                  {filteredOfficialPassages.length} Official Exam Passages
                </span>
              </div>
            </div>

            {/* SEARCH & FILTER CONTROLS */}
            {(pageConfig.showExamsSearchBar || pageConfig.showExamsCategoryFilter) && (
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row items-center gap-3">
                {pageConfig.showExamsSearchBar && (
                  <div className="relative flex-1 w-full">
                    <Filter className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      placeholder={pageConfig.examsSearchPlaceholder}
                      value={examSearch}
                      onChange={(e) => setExamSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B2A63] focus:border-transparent transition-all"
                    />
                    {examSearch && (
                      <button
                        onClick={() => setExamSearch('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 text-xs font-bold"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                )}

                {pageConfig.showExamsCategoryFilter && (
                  <div className="w-full md:w-56">
                    <select
                      value={selectedExamType}
                      onChange={(e) => setSelectedExamType(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0B2A63] cursor-pointer"
                    >
                      {pageConfig.examCategories.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Order by dropdown */}
                <div className="w-full md:w-56">
                  <select
                    value={examOrderBy}
                    onChange={(e) => setExamOrderBy(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0B2A63] cursor-pointer"
                  >
                    <option value="relevance">Order by: Relevance</option>
                    <option value="newest">Order by: Newest First</option>
                    <option value="attempts">Order by: Most Attempted</option>
                    <option value="keys">Order by: Key Depressions</option>
                  </select>
                </div>
              </div>
            )}

            {/* POPULAR SEARCH KEYWORDS */}
            {pageConfig.showExamsKeywordChips && pageConfig.popularKeywords.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Popular Search Keywords:</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {['View All', ...pageConfig.popularKeywords].map((kw) => {
                    const isActive =
                      selectedKeywordTag === kw || (kw === 'View All' && !selectedKeywordTag);
                    return (
                      <button
                        key={kw}
                        onClick={() => {
                          if (kw === 'View All') {
                            setSelectedKeywordTag(null);
                            setSelectedExamType('ALL');
                            setExamSearch('');
                          } else {
                            setSelectedKeywordTag(selectedKeywordTag === kw ? null : kw);
                          }
                        }}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                          isActive
                            ? 'bg-[#0B2A63] text-white shadow-xs'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200/80'
                        }`}
                      >
                        {kw}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* EXAM CARDS GRID */}
            {filteredOfficialPassages.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
                <FileText className="w-10 h-10 text-slate-400 mx-auto" />
                <h4 className="font-black text-slate-800 text-base">No examinations matched your filters</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Try clearing your search query or choosing "View All" from the search keywords above.
                </p>
                <button
                  onClick={() => {
                    setExamSearch('');
                    setSelectedExamType('ALL');
                    setSelectedKeywordTag(null);
                  }}
                  className="px-5 py-2 rounded-xl bg-[#0B2A63] text-white text-xs font-bold mt-2"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div
                className={`grid grid-cols-1 sm:grid-cols-2 ${
                  pageConfig.examsColumns === 2
                    ? 'lg:grid-cols-2'
                    : pageConfig.examsColumns === 3
                    ? 'lg:grid-cols-3'
                    : 'lg:grid-cols-4'
                } gap-4`}
              >
                {filteredOfficialPassages.map((passage) => (
                  <div
                    key={passage.id}
                    onClick={() => {
                      setSelectedOfficialPassage(passage);
                      setShowConfigModal(true);
                    }}
                    className="group bg-white rounded-2xl border border-slate-200/90 hover:border-[#0B2A63] p-4 shadow-sm hover:shadow-xl transition-all cursor-pointer flex flex-col justify-between space-y-3 relative overflow-hidden"
                  >
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="text-slate-400 tracking-wider">
                        CREATED: {passage.dateCreated}
                      </span>
                      {passage.isNew && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-black uppercase tracking-wider shadow-xs">
                          FEATURED
                        </span>
                      )}
                    </div>

                    <div>
                      <h4 className="font-bold text-sm text-slate-900 group-hover:text-[#0B2A63] transition-colors leading-snug line-clamp-2">
                        {passage.title}
                      </h4>
                      <span className="text-[11px] text-slate-500 block mt-1 truncate">
                        {passage.department}
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-600 bg-slate-50/80 rounded-xl p-2.5 border border-slate-100 flex items-center justify-between font-semibold">
                      <span>{passage.totalKeys} keys</span>
                      <span className="text-slate-300">•</span>
                      <span>{passage.durationMinutes}:00 min</span>
                      <span className="text-slate-300">•</span>
                      <span>{passage.attemptsCount} attempts</span>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                      <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded uppercase">
                        {passage.keyboardLayout}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <span
                          className={`px-2.5 py-0.5 rounded font-black text-[11px] uppercase border shadow-xs ${
                            passage.difficultyLabel === 'H'
                              ? 'bg-amber-100 text-amber-900 border-amber-300'
                              : passage.difficultyLabel === 'M'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          }`}
                        >
                          {passage.difficultyLabel} - {passage.difficulty}
                        </span>
                      </div>
                    </div>

                    <div className="absolute inset-x-0 bottom-0 h-1 bg-[#0B2A63] scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: LEARN TYPING (Admin-Controlled Curriculum Tracks) */}
        {/* ========================================================= */}
        {activeTab === 'learn' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-black text-slate-900">{pageConfig.learnTabTitle}</h2>
                <p className="text-xs text-slate-500 mt-1">{pageConfig.learnTabSubtitle}</p>
              </div>

              {/* Dynamic Track Selector */}
              <div className="flex flex-wrap items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-xs">
                {pageConfig.enabledTracks.ENGLISH && (
                  <button
                    type="button"
                    onClick={() => setLearnTrack('ENGLISH')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                      learnTrack === 'ENGLISH'
                        ? 'bg-[#6C63FF] text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Keyboard className="w-3.5 h-3.5" />
                    <span>English Track</span>
                  </button>
                )}
                {pageConfig.enabledTracks.MANGAL && (
                  <button
                    type="button"
                    onClick={() => setLearnTrack('HINDI_MANGAL')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                      learnTrack === 'HINDI_MANGAL'
                        ? 'bg-[#6C63FF] text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5 text-amber-300" />
                    <span>Hindi Mangal Inscript</span>
                  </button>
                )}
                {pageConfig.enabledTracks.KRUTIDEV && (
                  <button
                    type="button"
                    onClick={() => setLearnTrack('HINDI_KRUTIDEV')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                      learnTrack === 'HINDI_KRUTIDEV'
                        ? 'bg-[#6C63FF] text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5 text-emerald-300" />
                    <span>Hindi Krutidev 010</span>
                  </button>
                )}
              </div>
            </div>

            {activeCourse ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded bg-purple-50 text-[#6C63FF] border border-purple-200">
                        {activeCourse.layoutType || activeCourse.keyboardLayout || (learnTrack === 'HINDI_KRUTIDEV' ? 'KRUTIDEV 010' : learnTrack === 'HINDI_MANGAL' ? 'MANGAL INSCRIPT' : 'QWERTY')}
                      </span>
                      <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                        {courseStats.total} Modules
                      </span>
                    </div>
                    <h3 className="text-xl font-black text-slate-900">{activeCourse.title}</h3>
                    <p className="text-xs text-slate-500 max-w-2xl">{activeCourse.description}</p>
                  </div>

                  <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <div className="text-center px-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Completed</span>
                      <span className="text-lg font-black text-slate-800">
                        {courseStats.completed} / {courseStats.total}
                      </span>
                    </div>
                    <div className="h-8 w-px bg-slate-200" />
                    <div className="text-center px-2">
                      <span className="text-[10px] font-bold text-amber-500 uppercase block flex items-center gap-0.5 justify-center">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-500" /> Mastered
                      </span>
                      <span className="text-lg font-black text-emerald-600">{courseStats.mastered}</span>
                    </div>
                  </div>
                </div>

                {pageConfig.showLearnProgressBar && (
                  <div className="bg-gradient-to-r from-purple-50 to-indigo-50/60 p-4 rounded-2xl border border-purple-100/80 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-700 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-[#6C63FF]" /> Course Progress: {courseStats.completed} of {courseStats.total} Modules Completed
                      </span>
                      <span className="text-[#6C63FF] font-black">{courseStats.percent}%</span>
                    </div>
                    <div className="w-full bg-slate-200/80 rounded-full h-3 overflow-hidden shadow-inner">
                      <div
                        className="bg-gradient-to-r from-[#6C63FF] to-indigo-500 h-full rounded-full transition-all duration-700 ease-out shadow-sm"
                        style={{ width: `${Math.max(courseStats.percent, 3)}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(activeCourse.lessons || []).map((lesson: any, idx: number) => {
                    const prog = getLessonProgress(lesson, idx);
                    const isMastered = prog.stars === 3;
                    const isCompleted = prog.stars > 0;

                    return (
                      <div
                        key={lesson.id || idx}
                        className={`rounded-2xl border p-4.5 hover:shadow-md transition-all flex flex-col justify-between space-y-3 relative group ${
                          isMastered
                            ? 'bg-emerald-50/20 border-emerald-200/80 hover:border-emerald-500'
                            : isCompleted
                            ? 'bg-amber-50/20 border-amber-200/80 hover:border-amber-500'
                            : 'bg-slate-50/70 border-slate-200 hover:bg-white hover:border-[#6C63FF]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-black uppercase text-[#6C63FF] bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                              Module {lesson.lessonOrder || idx + 1}
                            </span>

                            {pageConfig.showLessonStars && (
                              <div
                                className="flex items-center gap-1 bg-white px-2 py-0.5 rounded-full border border-slate-200/70 shadow-2xs"
                                title={`${prog.stars} of 3 Stars`}
                              >
                                {[1, 2, 3].map((starIdx) => (
                                  <Star
                                    key={starIdx}
                                    className={`w-3.5 h-3.5 ${
                                      prog.stars >= starIdx
                                        ? 'fill-amber-400 text-amber-500'
                                        : 'text-slate-200 fill-slate-100'
                                    }`}
                                  />
                                ))}
                              </div>
                            )}
                          </div>

                          <h4 className="font-bold text-sm text-slate-900 group-hover:text-[#6C63FF] transition-colors line-clamp-1">
                            {lesson.title}
                          </h4>

                          <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                            {lesson.instructions || 'Practice key placements, finger discipline, and rhythmic keystrokes.'}
                          </p>

                          {pageConfig.showFingerTipsOnCard && lesson.fingerTips && (
                            <div className="mt-2 text-[11px] text-slate-600 bg-white/80 p-2 rounded-xl border border-slate-200/80 line-clamp-2 leading-tight">
                              <span className="font-bold text-indigo-700">Guide: </span>
                              {lesson.fingerTips}
                            </div>
                          )}
                        </div>

                        <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between gap-2">
                          <div className="space-y-0.5">
                            {isMastered ? (
                              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded flex items-center gap-1 border border-emerald-300">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                {prog.wpm} WPM • {prog.accuracy}%
                              </span>
                            ) : isCompleted ? (
                              <span className="text-[11px] font-bold text-amber-700 bg-amber-100/70 px-2 py-0.5 rounded flex items-center gap-1 border border-amber-300">
                                Best: {prog.wpm} WPM ({prog.accuracy}%)
                              </span>
                            ) : (
                              <span className="text-[10px] font-bold text-slate-400 block">
                                Target: {lesson.targetSpeed} WPM • {lesson.minAccuracy}%
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => startLesson(lesson, idx)}
                            className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs ${
                              isMastered
                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                : isCompleted
                                ? 'bg-amber-600 hover:bg-amber-700 text-white'
                                : 'bg-[#1a1a2e] hover:bg-[#6C63FF] text-white'
                            }`}
                          >
                            <Play className="w-3 h-3 fill-current" />
                            <span>{isMastered ? 'Practice' : isCompleted ? 'Improve' : 'Start'}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-3xl border border-slate-200">
                <GraduationCap className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h4 className="font-bold text-slate-700">Course Lessons Loading...</h4>
                <p className="text-xs text-slate-400 mt-1">Select a language track above</p>
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 4: PRACTICE ENGINE (Adaptive Filters, Custom Durations) */}
        {/* ========================================================= */}
        {activeTab === 'practice' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-black text-slate-900">{pageConfig.practiceTabTitle}</h2>
                <p className="text-xs text-slate-500 mt-1">{pageConfig.practiceTabSubtitle}</p>
              </div>
              {pageConfig.allowCustomTextPractice && (
                <button
                  type="button"
                  onClick={() => setShowCustomPracticeBox((prev) => !prev)}
                  className="px-4 py-2 rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-bold text-xs"
                >
                  {showCustomPracticeBox ? 'Hide Custom Text Box' : '+ Paste Custom Text'}
                </button>
              )}
            </div>

            {pageConfig.allowCustomTextPractice && showCustomPracticeBox && (
              <div className="bg-white rounded-3xl border border-indigo-200 p-6 shadow-sm space-y-3">
                <h4 className="font-bold text-sm text-slate-900">Practice Your Own Custom Passage</h4>
                <textarea
                  rows={4}
                  value={customPracticeText}
                  onChange={(e) => setCustomPracticeText(e.target.value)}
                  placeholder="Paste any English or Hindi paragraph you want to type right now..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs leading-relaxed"
                />
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">
                    {customPracticeText.trim().split(/\s+/).filter(Boolean).length} words ready • Duration:{' '}
                    {Math.round(practiceDuration / 60)} min
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const txt = customPracticeText.trim();
                      if (txt.length < 15) {
                        toastError('Please enter at least 15 characters to start custom practice.');
                        return;
                      }
                      startTest(
                        {
                          id: 'custom-practice-passage',
                          title: 'Custom Text Practice Session',
                          slug: 'custom-practice-passage',
                          language: /[\u0900-\u097F]/.test(txt) ? 'HINDI' : 'ENGLISH',
                          keyboardLayout: /[\u0900-\u097F]/.test(txt) ? 'MANGAL' : 'QWERTY',
                          category: 'PRACTICE',
                          difficulty: 'MEDIUM',
                          durationSeconds: practiceDuration,
                          passageText: txt,
                          wordCount: txt.split(/\s+/).filter(Boolean).length,
                          characterCount: txt.length,
                          status: 'PUBLISHED',
                          createdAt: new Date().toISOString(),
                        },
                        null,
                        'PRACTICE'
                      );
                    }}
                    className="px-5 py-2 rounded-xl bg-[#6C63FF] hover:bg-indigo-600 text-white font-bold text-xs flex items-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5" /> Start Custom Practice
                  </button>
                </div>
              </div>
            )}

            {/* Practice Configuration Bar */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold uppercase text-slate-400">Language</span>
                <div className="flex gap-2">
                  {['ALL', 'ENGLISH', 'HINDI'].map((l) => (
                    <button
                      key={l}
                      onClick={() => setPracticeLang(l)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                        practiceLang === l
                          ? 'bg-[#6C63FF] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] font-bold uppercase text-slate-400">Difficulty</span>
                <div className="flex gap-2">
                  {['ALL', 'EASY', 'MEDIUM', 'HARD'].map((d) => (
                    <button
                      key={d}
                      onClick={() => setPracticeDiff(d)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                        practiceDiff === d
                          ? 'bg-[#6C63FF] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] font-bold uppercase text-slate-400">Duration</span>
                <div className="flex flex-wrap gap-2">
                  {pageConfig.practiceDurations.map((mins) => {
                    const secs = mins * 60;
                    return (
                      <button
                        key={mins}
                        onClick={() => setPracticeDuration(secs)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                          practiceDuration === secs
                            ? 'bg-[#1a1a2e] text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {mins} Min
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Passages List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredTests.map((test) => (
                <div
                  key={test.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-purple-50 text-[#6C63FF] border border-purple-200">
                        {test.language} • {test.keyboardLayout || 'QWERTY'}
                      </span>
                      <span className="text-[11px] font-bold text-slate-400">{test.difficulty}</span>
                    </div>
                    <h4 className="font-bold text-sm text-slate-900 line-clamp-1">{test.title}</h4>
                    <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">
                      {test.passageText}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-400">
                      {test.wordCount || Math.round(test.passageText.split(/\s+/).length)} words
                    </span>
                    <button
                      onClick={() =>
                        startTest({ ...test, durationSeconds: practiceDuration }, null, 'PRACTICE')
                      }
                      className="px-4 py-2 rounded-xl bg-[#6C63FF] hover:bg-indigo-600 text-white font-bold text-xs flex items-center gap-1.5 transition-colors"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Start ({Math.round(practiceDuration / 60)}m)</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Supported Keyboard Engines Info */}
            {pageConfig.keyboardLayouts.some((l) => l.isVisible) && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                {pageConfig.keyboardLayouts
                  .filter((l) => l.isVisible)
                  .map((layout) => (
                    <div key={layout.id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                          {layout.badge || layout.code}
                        </span>
                      </div>
                      <h4 className="font-bold text-xs text-slate-900">{layout.title}</h4>
                      <p className="text-[11px] text-slate-500 line-clamp-2">{layout.description}</p>
                      <div className="text-[10px] font-mono bg-slate-50 px-2.5 py-1.5 rounded border border-slate-100 text-slate-600">
                        Home Row: {layout.homeRowKeys}
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 5: PLACEMENT TEST */}
        {/* ========================================================= */}
        {activeTab === 'placement' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm text-center space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto shadow-inner">
                <Zap className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <span className="text-xs font-black uppercase tracking-wider text-[#6C63FF] bg-purple-50 px-3 py-1 rounded-full border border-purple-200">
                  {pageConfig.placementBadge}
                </span>
                <h2 className="text-3xl font-black text-slate-900">{pageConfig.placementTitle}</h2>
                <p className="text-sm text-slate-600 max-w-xl mx-auto">{pageConfig.placementSubtitle}</p>
              </div>

              {/* Dynamic Skill Classification Tiers */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
                {pageConfig.placementTiers.map((tier, idx) => (
                  <div
                    key={tier.id}
                    className={`p-3.5 rounded-2xl border ${
                      idx === pageConfig.placementTiers.length - 1
                        ? 'bg-emerald-50 border-emerald-200'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <span className="text-[10px] font-black uppercase text-[#6C63FF]">
                      {tier.range}
                    </span>
                    <div className="font-bold text-xs text-slate-800 mt-1">{tier.title}</div>
                    <span className="text-[11px] text-slate-500 block mt-0.5">{tier.subtitle}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                <button
                  onClick={() => startPlacementTest('ENGLISH')}
                  className="w-full sm:w-auto px-8 py-3 rounded-2xl bg-[#6C63FF] hover:bg-indigo-600 text-white font-bold text-sm shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2 transition-all"
                >
                  <Play className="w-4 h-4" />
                  <span>Take English Assessment ({pageConfig.placementDurationSeconds}s)</span>
                </button>
                <button
                  onClick={() => startPlacementTest('HINDI')}
                  className="w-full sm:w-auto px-8 py-3 rounded-2xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-sm flex items-center justify-center gap-2 transition-all"
                >
                  <Keyboard className="w-4 h-4 text-emerald-600" />
                  <span>
                    Take Hindi ({pageConfig.placementHindiLayout}) ({pageConfig.placementDurationSeconds}s)
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 6: DAILY CHALLENGE & LEADERBOARD */}
        {/* ========================================================= */}
        {activeTab === 'challenge' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-gradient-to-br from-[#1a1a2e] to-[#2b2b48] rounded-3xl p-8 text-white shadow-xl space-y-6">
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 text-xs font-bold border border-rose-500/30">
                  <Flame className="w-4 h-4 text-rose-400" />
                  <span>DAILY COMMUNITY SHOWDOWN</span>
                </div>
                <span className="text-xs font-bold text-slate-300">
                  {dailyChallenge?.date
                    ? new Date(dailyChallenge.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })
                    : new Date().toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                </span>
              </div>

              <div className="space-y-2">
                <h2 className="text-3xl font-black tracking-tight">
                  {dailyChallenge?.title || "Today's Speed & Accuracy Challenge"}
                </h2>
                <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
                  Complete today's standardized passage to record your verified Net WPM on the leaderboard and grow your practice streak.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-white/5 p-4 rounded-2xl border border-white/10">
                <div>
                  <span className="block text-[10px] text-slate-400 font-bold uppercase">Language</span>
                  <span className="text-base font-black text-white">
                    {dailyChallenge?.language || 'ENGLISH'}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-400 font-bold uppercase">Duration</span>
                  <span className="text-base font-black text-white">
                    {dailyChallenge?.durationSeconds || 300} Seconds
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-400 font-bold uppercase">Participants</span>
                  <span className="text-base font-black text-amber-300">
                    {challengeParticipants} Aspirants
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-400 font-bold uppercase">Streak Reward</span>
                  <span className="text-base font-black text-rose-400">+1 Day Streak</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={startChallenge}
                  disabled={!dailyChallenge}
                  className="px-8 py-3.5 rounded-2xl bg-rose-500 hover:bg-rose-600 disabled:opacity-50 text-white font-black text-sm shadow-lg shadow-rose-500/20 flex items-center gap-2 transition-all"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>
                    {dailyChallenge ? 'Start Daily Challenge Now' : 'No Active Challenge Today'}
                  </span>
                </button>
              </div>
            </div>

            {pageConfig.showLeaderboardInChallenge && challengeLeaderboard.length > 0 && (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-3">
                <h3 className="font-bold text-base text-slate-900">Today's Challenge Top Ranks</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-400 font-bold uppercase">
                      <tr>
                        <th className="p-3">Rank</th>
                        <th className="p-3">Aspirant</th>
                        <th className="p-3">Net Speed</th>
                        <th className="p-3">Accuracy</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {challengeLeaderboard.map((row: any) => (
                        <tr key={row.rank}>
                          <td className="p-3 font-black text-amber-600">#{row.rank}</td>
                          <td className="p-3 font-bold text-slate-900">{row.userName}</td>
                          <td className="p-3 font-black text-[#6C63FF]">{row.netWpm} WPM</td>
                          <td className="p-3 font-bold text-emerald-600">{row.accuracy}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 7: MY PROGRESS & HISTORY */}
        {/* ========================================================= */}
        {activeTab === 'history' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-black text-slate-900">Your Typing Performance Analytics</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Historical session logs, speed progression, accuracy metrics, and personal goal setting
                </p>
              </div>
            </div>

            {/* Goal Setting Widget */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-[#6C63FF]" />
                  <h3 className="font-bold text-base text-slate-900">Personal Typing Target</h3>
                </div>
                <span className="text-xs text-slate-400 font-semibold">Stay accountable</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Target Net Speed (WPM)
                  </label>
                  <input
                    type="number"
                    value={targetWpmInput}
                    onChange={(e) => setTargetWpmInput(Number(e.target.value))}
                    min={15}
                    max={150}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-bold text-slate-800 focus:outline-none focus:border-[#6C63FF]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Daily Practice Goal (Minutes)
                  </label>
                  <input
                    type="number"
                    value={targetMinsInput}
                    onChange={(e) => setTargetMinsInput(Number(e.target.value))}
                    min={5}
                    max={180}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-bold text-slate-800 focus:outline-none focus:border-[#6C63FF]"
                  />
                </div>

                <div className="flex items-end">
                  <button
                    onClick={handleSaveGoal}
                    disabled={savingGoal}
                    className="w-full py-2.5 rounded-xl bg-[#6C63FF] hover:bg-indigo-600 text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50"
                  >
                    <Check className="w-4 h-4" />
                    <span>{savingGoal ? 'Saving...' : 'Update Daily Target'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Attempt History Table */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-base text-slate-900">Session Logs & Results</h3>
                <span className="text-xs text-slate-400 font-medium">{history.length} attempts recorded</span>
              </div>

              {history.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-600">
                    <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider">
                      <tr>
                        <th className="p-3.5 rounded-l-xl">Test / Exam Title</th>
                        <th className="p-3.5">Net Speed</th>
                        <th className="p-3.5">Gross Speed</th>
                        <th className="p-3.5">Accuracy</th>
                        <th className="p-3.5">Errors</th>
                        <th className="p-3.5">Status</th>
                        <th className="p-3.5 rounded-r-xl">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {history.map((att) => (
                        <tr key={att.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="p-3.5 font-bold text-slate-900">
                            {att.typingTest?.title || 'Typing Practice'}
                          </td>
                          <td className="p-3.5 font-black text-[#6C63FF] text-sm">
                            {att.netWpm} WPM
                          </td>
                          <td className="p-3.5 text-slate-700">{att.grossWpm || att.wpm} WPM</td>
                          <td className="p-3.5 text-emerald-600 font-bold">{att.accuracy}%</td>
                          <td className="p-3.5 text-rose-500 font-bold">{att.errors}</td>
                          <td className="p-3.5">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                                att.resultStatus === 'PASSED' || att.resultStatus === 'QUALIFIED'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-rose-50 text-rose-700 border border-rose-200'
                              }`}
                            >
                              {att.resultStatus || 'COMPLETED'}
                            </span>
                          </td>
                          <td className="p-3.5 text-slate-400">
                            {new Date(att.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-10 text-slate-400 text-xs">
                  No typing attempts recorded yet. Take a test or assessment to see your history here!
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* STEP B: Candidate Exam & Passage Configuration Modal (Page 2 (B)) */}
      {selectedOfficialPassage && (
        <ExamPassageSelectorModal
          isOpen={showConfigModal}
          onClose={() => {
            setShowConfigModal(false);
            setSelectedOfficialPassage(null);
          }}
          selectedExam={selectedOfficialPassage}
          availablePassages={allOfficialPassages}
          onProceedToInstructions={(config) => {
            setShowConfigModal(false);
            setCurrentExamConfig(config);
            setExamStep('INSTRUCTIONS');
          }}
        />
      )}
    </div>
  );
};

export default TypingTestPage;
