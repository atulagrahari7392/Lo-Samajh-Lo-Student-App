import React from 'react';
import {
  Play,
  BarChart3,
  RotateCcw,
  FileText,
  CheckCircle2,
  Share2,
} from 'lucide-react';
import { Test, User } from '../../types';

export interface TestCardProps {
  test: Test;
  attempt?: any | null;
  user: User | null;
  variant?: 'grid' | 'list';
  onStartTest: (testId: string, isReattempt?: boolean) => void;
  onViewResult: (testId: string, attemptId?: string, view?: string) => void;
  onShare?: (test: Test) => void;
}

export const TestCard: React.FC<TestCardProps> = ({
  test,
  attempt: propAttempt,
  user,
  variant = 'grid',
  onStartTest,
  onViewResult,
  onShare,
}) => {
  // Safety check 1: If user is not logged in, they cannot have an active or completed attempt
  // Safety check 2: If attempt data is null/undefined, default strictly to initial unattempted state
  const rawAttempt = user ? propAttempt || test.userAttempt || null : null;

  // Safety check 3: Verify this attempt strictly belongs to this specific testId if testId is present
  const isMatchingTest = !rawAttempt?.testId || rawAttempt.testId === test.id;
  const verifiedAttempt = isMatchingTest ? rawAttempt : null;

  // Normalize status
  const attemptStatus = verifiedAttempt?.status ? String(verifiedAttempt.status).toUpperCase() : null;

  // Legitimate completed submission: must be SUBMITTED, EVALUATED, or COMPLETED
  const isCompleted =
    !!user &&
    !!verifiedAttempt &&
    (attemptStatus === 'SUBMITTED' || attemptStatus === 'EVALUATED' || attemptStatus === 'COMPLETED');

  // Currently taking the test in an active session
  const isInProgress = !!user && !!verifiedAttempt && attemptStatus === 'IN_PROGRESS';

  // Attempt ID resolution with fallback
  const attemptId = verifiedAttempt?.id || verifiedAttempt?.attemptId || 'latest';

  const isLive = !!test.isLive || test.subCategory === 'LIVE_TEST';
  const subCatLabel = (test.subCategory || test.testType || 'Mock Test').replace('_', ' ');

  // -------------------------------------------------------------
  // LIST VARIANT: Used in Series Detail View (Page 2 & 3)
  // -------------------------------------------------------------
  if (variant === 'list') {
    return (
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 flex-wrap">
            {isLive && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-100 text-red-600 text-[10px] font-black uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                LIVE TEST
              </span>
            )}

            {test.subCategory && (
              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold uppercase tracking-wider">
                {test.subCategory.replace('_', ' ')}
              </span>
            )}

            {test.isFree ? (
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-black uppercase">
                FREE
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 text-[10px] font-black uppercase">
                PRO
              </span>
            )}

            {isCompleted && verifiedAttempt && (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                Completed {verifiedAttempt.score !== undefined ? `(Score: ${verifiedAttempt.score})` : ''}
              </span>
            )}

            {isInProgress && (
              <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-bold border border-amber-200">
                In Progress
              </span>
            )}
          </div>

          <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
            {test.title}
          </h3>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span className="font-semibold text-slate-700">
              {test.questionsCount || 100} Questions
            </span>
            <span>•</span>
            <span>{test.totalMarks || 200} Marks</span>
            <span>•</span>
            <span>{test.durationMinutes || 60} Mins</span>
            {test.scheduledStart && (
              <>
                <span>•</span>
                <span className="text-slate-400">
                  {new Date(test.scheduledStart).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-400 pt-0.5">
            <span className="text-cyan-600 font-semibold cursor-pointer hover:underline">
              Syllabus & Details
            </span>
            <span>•</span>
            <span className="text-slate-500">English, Hindi</span>
            {onShare && (
              <button
                onClick={() => onShare(test)}
                className="hover:text-slate-600 flex items-center gap-1"
              >
                <Share2 className="w-3.5 h-3.5" /> Share
              </button>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="shrink-0 flex items-center gap-2 flex-wrap">
          {isCompleted ? (
            <>
              <button
                onClick={() => onViewResult(test.id, attemptId)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-1.5"
                title="View comprehensive scorecard and ranking analysis"
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>View Result / Analysis</span>
              </button>
              <button
                onClick={() => onViewResult(test.id, attemptId, 'solutions')}
                className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-white font-bold text-xs shadow-sm transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-1.5"
                title="Review step-by-step solutions and explanations"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>View Solutions</span>
              </button>
              <button
                onClick={() => onStartTest(test.id, true)}
                className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-1.5"
                title="Reattempt Test: Clears active attempt session and restarts cleanly"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reattempt</span>
              </button>
            </>
          ) : isInProgress ? (
            <button
              onClick={() => onStartTest(test.id, false)}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-md shadow-amber-500/20 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
              title="Resume ongoing examination session"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Resume Now</span>
            </button>
          ) : (
            <button
              onClick={() => onStartTest(test.id, false)}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-white font-bold text-xs shadow-md shadow-cyan-500/20 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
              title="Start test now"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Start Test</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // GRID VARIANT: Used in Available Practice & Mock Tests Grid (Page 1)
  // -------------------------------------------------------------
  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs hover:shadow-lg transition-all flex flex-col justify-between space-y-4 group hover:border-cyan-200">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap">
            {isLive && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-100 text-red-600 text-[10px] font-black uppercase tracking-wider animate-pulse">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                LIVE
              </span>
            )}
            <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-[#6C63FF] text-[10px] font-bold uppercase tracking-wider">
              {subCatLabel}
            </span>
            {test.category?.name && (
              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">
                {test.category.name}
              </span>
            )}
            {isCompleted && (
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                Attempted
              </span>
            )}
          </div>

          {test.isFree ? (
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-black uppercase">
              FREE
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-black uppercase">
              PRO
            </span>
          )}
        </div>

        <h3 className="text-base font-bold text-slate-900 leading-snug group-hover:text-cyan-600 transition-colors line-clamp-2">
          {test.title}
        </h3>

        {test.description && (
          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
            {test.description}
          </p>
        )}

        <div className="flex items-center gap-3 text-xs text-slate-500 pt-1">
          <span className="font-semibold text-slate-700">
            {test.questionsCount || 0} Questions
          </span>
          <span>•</span>
          <span>{test.totalMarks || 100} Marks</span>
          <span>•</span>
          <span>{test.durationMinutes || 60} Mins</span>
        </div>
      </div>

      <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
        <span className="text-[11px] font-medium text-slate-400">
          Bilingual (EN/HI)
        </span>

        {isCompleted ? (
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => onViewResult(test.id, attemptId)}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5 hover:scale-105 active:scale-95"
              title="View comprehensive scorecard and ranking analysis"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>View Result / Analysis</span>
            </button>
            <button
              onClick={() => onStartTest(test.id, true)}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-all flex items-center gap-1 hover:scale-105 active:scale-95"
              title="Reattempt Test: Clears active attempt session and restarts cleanly"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reattempt</span>
            </button>
          </div>
        ) : isInProgress ? (
          <button
            onClick={() => onStartTest(test.id, false)}
            className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-md shadow-amber-500/20 transition-all hover:scale-105 active:scale-95 flex items-center gap-1.5"
            title="Resume ongoing test"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Resume</span>
          </button>
        ) : (
          <button
            onClick={() => onStartTest(test.id, false)}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#0B2A63] to-[#4338CA] hover:from-[#081f4b] hover:to-[#3730A3] text-white font-bold text-xs shadow-md shadow-[#0B2A63]/20 transition-all hover:scale-105 active:scale-95 flex items-center gap-1.5"
            title="Start test now"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Start Test</span>
          </button>
        )}
      </div>
    </div>
  );
};
