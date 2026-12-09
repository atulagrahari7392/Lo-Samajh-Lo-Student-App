import React, { useState, useEffect } from 'react';
import {
  Award,
  RotateCcw,
  Printer,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Zap,
  Target,
  FileText,
  AlertTriangle,
  HelpCircle,
  Sparkles,
  Layers,
  ChevronRight,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { TypingEvaluationResult, OfficialPassage, evaluateTypingTest } from '../../data/typingExamsData';

interface PerformanceDashboardProps {
  result: TypingEvaluationResult;
  passage: OfficialPassage;
  candidateName: string;
  candidateAvatar?: string | null;
  rawTypedText: string;
  onRetry: () => void;
  onBackToExams: () => void;
}

export const PerformanceDashboard: React.FC<PerformanceDashboardProps> = ({
  result: initialResult,
  passage,
  candidateName,
  candidateAvatar,
  rawTypedText,
  onRetry,
  onBackToExams,
}) => {
  const [speedToggle, setSpeedToggle] = useState<'TIME_TAKEN' | 'FULL_DURATION'>(
    initialResult.speedBasedOn || 'TIME_TAKEN'
  );
  const [isFullscreen, setIsFullscreen] = useState<boolean>(!!document.fullscreenElement);

  const toggleFullscreen = () => {
    try {
      if (!document.fullscreenElement) {
        if (document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(() => {});
        }
      } else {
        if (document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
      }
    } catch (_) {}
  };

  useEffect(() => {
    document.body.classList.add('typing-exam-active');
    document.body.style.overflow = 'hidden';

    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFsChange);
    document.addEventListener('webkitfullscreenchange', handleFsChange);
    document.addEventListener('mozfullscreenchange', handleFsChange);
    document.addEventListener('MSFullscreenChange', handleFsChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
      document.removeEventListener('webkitfullscreenchange', handleFsChange);
      document.removeEventListener('mozfullscreenchange', handleFsChange);
      document.removeEventListener('MSFullscreenChange', handleFsChange);
    };
  }, []);

  // Re-evaluate on toggle switch
  const currentResult =
    speedToggle === initialResult.speedBasedOn
      ? initialResult
      : evaluateTypingTest({
          originalText: passage.text,
          typedText: rawTypedText,
          timeSpentSeconds: initialResult.timeSpentSeconds,
          totalDurationSeconds: initialResult.totalDurationSeconds,
          speedBasedOn: speedToggle,
          targetSpeed: passage.targetSpeed || 35,
          minAccuracy: passage.minAccuracy || 90,
          backspaceCount: initialResult.backspaceCount,
        });

  const {
    totalWordsTyped,
    totalWordsGiven,
    fullMistakes,
    halfMistakes,
    netWrongWords,
    omissions,
    extraSpaces,
    backspaceCount,
    correctWords,
    grossSpeed,
    netSpeed,
    accuracy,
    isQualified,
    timeSpentSeconds,
    totalDurationSeconds,
    originalWordsAnalysis,
    typedWordsAnalysis,
  } = currentResult;

  // Format time mm:ss
  const formatMinsSecs = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${s < 10 ? '0' : ''}${s} min`;
  };

  const typingDate = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  const candidateInitials =
    candidateName
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'AR';

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-[99999] w-screen h-screen overflow-y-auto bg-slate-100 py-6 sm:py-8 px-3 sm:px-6 lg:px-8 font-sans print:bg-white print:static print:h-auto print:overflow-visible print:z-auto">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* TOP STATUS HEADER WITH EXPLICIT FULLSCREEN TOGGLE */}
        <div className="flex items-center justify-between bg-white border border-slate-300 rounded-2xl px-5 py-3 shadow-xs print:hidden">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-slate-800">
              OFFICIAL EXAMINATION SCORECARD • {passage.examTitle || 'CBT TYPING ASSESSMENT'}
            </span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toggleFullscreen();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 transition-colors shadow-xs"
            title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="w-3.5 h-3.5 text-blue-600" />
                <span className="hidden sm:inline">Exit Fullscreen</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5 text-blue-600" />
                <span className="hidden sm:inline">Fullscreen</span>
              </>
            )}
          </button>
        </div>

        {/* HEADER: Avatar, Title, Speed Toggle (Exact Match to Page 3 Screenshot) */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-full bg-slate-900 text-white flex items-center justify-center font-black text-lg shadow-sm border-2 border-slate-700">
              {candidateAvatar ? (
                <img src={candidateAvatar} alt={candidateName} className="w-full h-full object-cover rounded-full" />
              ) : (
                candidateInitials
              )}
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Performance Dashboard
              </h1>
              <p className="text-xs text-slate-500 font-semibold">
                Candidate: <strong className="text-slate-800">{candidateName}</strong>
              </p>
            </div>
          </div>

          {/* Toggle: Speed based on (Time Taken / Full Duration) */}
          <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 p-1.5 rounded-xl print:hidden">
            <span className="text-xs font-bold text-slate-600 pl-2">Speed based on:</span>
            <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-0.5 shadow-xs">
              <button
                onClick={() => setSpeedToggle('TIME_TAKEN')}
                className={`px-3 py-1 rounded text-xs font-black transition-all ${
                  speedToggle === 'TIME_TAKEN'
                    ? 'bg-[#0B2A63] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Time Taken
              </button>
              <button
                onClick={() => setSpeedToggle('FULL_DURATION')}
                className={`px-3 py-1 rounded text-xs font-black transition-all ${
                  speedToggle === 'FULL_DURATION'
                    ? 'bg-[#0B2A63] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Full Duration
              </button>
            </div>
          </div>
        </div>

        {/* METADATA INFO BAR (Matching Page 3 Screenshot) */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm text-xs grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="border-r border-slate-100 pr-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Exam Title
            </span>
            <p className="font-bold text-slate-800 mt-0.5 line-clamp-1" title={passage.examTitle || passage.title}>
              {passage.examTitle || passage.title}
            </p>
          </div>

          <div className="border-r border-slate-100 pr-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Total Words Given
            </span>
            <p className="font-bold text-slate-800 mt-0.5">
              {totalWordsGiven} words
            </p>
          </div>

          <div className="border-r border-slate-100 pr-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Typing Date
            </span>
            <p className="font-bold text-slate-800 mt-0.5">{typingDate}</p>
          </div>

          <div className="border-r border-slate-100 pr-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Passage Title
            </span>
            <p className="font-bold text-slate-800 mt-0.5 line-clamp-1" title={passage.passageCode || passage.title}>
              {passage.passageCode || passage.title}
            </p>
          </div>

          <div className="border-r border-slate-100 pr-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Time Duration
            </span>
            <p className="font-bold text-slate-800 mt-0.5">{formatMinsSecs(totalDurationSeconds)}</p>
          </div>

          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Time Taken
            </span>
            <p className="font-bold text-slate-800 mt-0.5">{formatMinsSecs(timeSpentSeconds)}</p>
          </div>
        </div>

        {/* 12 METRIC CARDS GRID (Exact Layout from Page 3 Screenshot) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {/* Card 1: Total Words Typed */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm space-y-1">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Total Words Typed
            </span>
            <p className="text-2xl sm:text-3xl font-black text-slate-800 leading-tight">
              {totalWordsTyped}
            </p>
          </div>

          {/* Card 2: Full Mistake */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm space-y-1">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Full Mistake
              </span>
              <XCircle className="w-4 h-4 text-red-500" />
            </div>
            <p className="text-2xl sm:text-3xl font-black text-red-600 leading-tight">
              {fullMistakes}
            </p>
          </div>

          {/* Card 3: Half Mistake */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm space-y-1">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Half Mistake
              </span>
              <AlertTriangle className="w-4 h-4 text-amber-500" />
            </div>
            <p className="text-2xl sm:text-3xl font-black text-amber-600 leading-tight">
              {halfMistakes}
            </p>
          </div>

          {/* Card 4: Net Wrong Words */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm space-y-1">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Net Wrong Words
              </span>
              <span className="text-[10px] text-slate-400 font-mono">F + (H×0.5)</span>
            </div>
            <p className="text-2xl sm:text-3xl font-black text-rose-600 leading-tight">
              {netWrongWords}
            </p>
          </div>

          {/* Card 5: Omissions */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm space-y-1">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Omissions
            </span>
            <p className="text-2xl sm:text-3xl font-black text-slate-700 leading-tight">
              {omissions}
            </p>
          </div>

          {/* Card 6: Extra Spaces */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm space-y-1">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Extra Spaces
            </span>
            <p className="text-2xl sm:text-3xl font-black text-slate-700 leading-tight">
              {extraSpaces}
            </p>
          </div>

          {/* Card 7: Backspace Count */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm space-y-1">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Backspace Count
            </span>
            <p className="text-2xl sm:text-3xl font-black text-slate-700 leading-tight">
              {backspaceCount}
            </p>
          </div>

          {/* Card 8: Correct Words */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm space-y-1">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Correct Words
              </span>
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            </div>
            <p className="text-2xl sm:text-3xl font-black text-emerald-600 leading-tight">
              {correctWords}
            </p>
          </div>

          {/* Card 9: Gross Speed */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm space-y-1">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Gross Speed
              </span>
              <span className="text-[10px] text-slate-400 font-bold">min. {passage.targetSpeed}</span>
            </div>
            <p className="text-2xl sm:text-3xl font-black text-slate-800 leading-tight">
              {grossSpeed.toFixed(2)}
            </p>
          </div>

          {/* Card 10: Net Speed */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm space-y-1 bg-gradient-to-br from-indigo-50/50 to-purple-50/50">
            <div className="flex items-center justify-between text-indigo-400">
              <span className="text-[11px] font-bold text-indigo-900 uppercase tracking-wider">
                Net Speed (wpm)
              </span>
              <Zap className="w-4 h-4 text-[#0B2A63]" />
            </div>
            <p className="text-2xl sm:text-3xl font-black text-[#0B2A63] leading-tight">
              {netSpeed.toFixed(2)}
            </p>
          </div>

          {/* Card 11: Accuracy % */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm space-y-1">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Accuracy (%)
              </span>
              <span className="text-[10px] text-slate-400 font-bold">min. {passage.minAccuracy}%</span>
            </div>
            <p className="text-2xl sm:text-3xl font-black text-slate-800 leading-tight">
              {accuracy.toFixed(2)}%
            </p>
          </div>

          {/* Card 12: Status (Qualified / Not Qualified) */}
          <div
            className={`rounded-2xl border p-4 shadow-sm space-y-1 flex flex-col justify-between ${
              isQualified
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-rose-50 border-rose-300 text-rose-800'
            }`}
          >
            <span className="text-[11px] font-black uppercase tracking-wider">
              Status
            </span>
            <div className="flex items-center gap-2">
              {isQualified ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
              ) : (
                <XCircle className="w-6 h-6 text-rose-600 shrink-0" />
              )}
              <p className="text-xl sm:text-2xl font-black leading-tight">
                {isQualified ? 'Qualified' : 'Not Qualified'}
              </p>
            </div>
          </div>
        </div>

        {/* PAGE 4: DETAILED PASSAGE COMPARISON (SIDE-BY-SIDE) */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden space-y-0">
          <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-black text-slate-900 text-lg">
                Detailed Word-by-Word Passage Evaluation
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Exact comparison between the master text and your typed submission
              </p>
            </div>

            {/* Error Legend */}
            <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
              <span className="flex items-center gap-1.5 text-emerald-700">
                <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" />
                Correct
              </span>
              <span className="flex items-center gap-1.5 text-red-600">
                <span className="w-3 h-3 rounded-full bg-red-500 inline-block" />
                Full Mistake
              </span>
              <span className="flex items-center gap-1.5 text-amber-600">
                <span className="w-3 h-3 rounded-full bg-amber-400 inline-block" />
                Half Mistake
              </span>
              <span className="flex items-center gap-1.5 text-slate-400">
                <span className="w-3 h-3 rounded-full bg-slate-300 inline-block" />
                Omission
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200">
            {/* COLUMN 1: Original Passage */}
            <div className="p-6 space-y-3">
              <span className="text-xs font-black uppercase text-slate-700 tracking-wider flex items-center justify-between">
                <span>Original Passage</span>
                <span className="text-[11px] text-slate-400 font-semibold">Total: {totalWordsGiven} words</span>
              </span>

              <div className="bg-[#fafbfc] border border-slate-200 rounded-xl p-4 text-sm font-serif leading-loose max-h-96 overflow-y-auto select-none">
                {originalWordsAnalysis.map((item, idx) => {
                  let cls = 'text-slate-800';
                  if (item.status === 'CORRECT') {
                    cls = 'text-emerald-700 font-medium';
                  } else if (item.status === 'HALF_MISTAKE') {
                    cls = 'bg-amber-100 text-amber-900 px-1 rounded border border-amber-300 font-medium';
                  } else if (item.status === 'FULL_MISTAKE') {
                    cls = 'bg-rose-100 text-rose-800 px-1 rounded line-through border border-rose-300';
                  } else if (item.status === 'OMISSION') {
                    cls = 'bg-slate-200 text-slate-500 px-1 rounded italic line-through';
                  }
                  return (
                    <span key={idx} className={`inline-block mr-1.5 my-0.5 ${cls}`} title={item.detail || item.status}>
                      {item.word}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* COLUMN 2: Typed Passage */}
            <div className="p-6 space-y-3">
              <span className="text-xs font-black uppercase text-slate-700 tracking-wider flex items-center justify-between">
                <span>Typed Passage</span>
                <span className="text-[11px] text-slate-400 font-semibold">Typed: {totalWordsTyped} words</span>
              </span>

              <div className="bg-white border border-slate-200 rounded-xl p-4 text-sm font-serif leading-loose max-h-96 overflow-y-auto">
                {typedWordsAnalysis.length === 0 ? (
                  <p className="text-slate-400 italic">No text was typed during this session.</p>
                ) : (
                  typedWordsAnalysis.map((item, idx) => {
                    let cls = 'text-slate-800';
                    if (item.status === 'CORRECT') {
                      cls = 'text-emerald-700 font-medium';
                    } else if (item.status === 'HALF_MISTAKE') {
                      cls = 'bg-amber-100 text-amber-900 px-1 rounded border border-amber-300 font-medium';
                    } else if (item.status === 'FULL_MISTAKE') {
                      cls = 'bg-rose-200 text-rose-900 px-1 rounded font-bold border border-rose-400';
                    } else if (item.status === 'EXTRA') {
                      cls = 'bg-blue-100 text-blue-900 px-1 rounded border border-blue-300 italic';
                    }
                    return (
                      <span key={idx} className={`inline-block mr-1.5 my-0.5 ${cls}`} title={item.detail || item.status}>
                        {item.word}
                      </span>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM ACTION BAR */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 print:hidden">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              try {
                if (document.fullscreenElement && document.exitFullscreen) {
                  document.exitFullscreen().catch(() => {});
                }
              } catch (_) {}
              onBackToExams();
            }}
            className="px-6 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs transition-colors flex items-center gap-2"
          >
            ← Back to Exams List
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                handlePrint();
              }}
              className="px-5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs transition-colors flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" />
              <span>Print Scorecard</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onRetry();
              }}
              className="px-8 py-2.5 rounded-xl bg-[#0B2A63] hover:bg-blue-900 text-white font-black text-xs shadow-md flex items-center gap-2 transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Re-attempt Test</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
