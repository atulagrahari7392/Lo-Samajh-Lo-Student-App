import React, { useState, useEffect } from 'react';
import {
  User,
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RotateCcw,
  ShieldCheck,
  Check,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { OfficialPassage } from '../../data/typingExamsData';

interface ExamInstructionsScreenProps {
  candidateName: string;
  candidateAvatar?: string | null;
  candidateRollNo?: string;
  passage: OfficialPassage;
  durationMinutes: number;
  inputLimit: number;
  inputType: 'WORDS' | 'KEYS';
  language: 'ENGLISH' | 'HINDI';
  onStartTyping: () => void;
  onBack: () => void;
}

export const ExamInstructionsScreen: React.FC<ExamInstructionsScreenProps> = ({
  candidateName,
  candidateAvatar,
  candidateRollNo = 'LSL-2026-8819',
  passage,
  durationMinutes,
  inputLimit,
  inputType,
  language,
  onStartTyping,
  onBack,
}) => {
  const [agreed, setAgreed] = useState(false);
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

  // Fullscreen lifecycle & hide navbar/sidebar/footer
  useEffect(() => {
    document.body.classList.add('typing-exam-active');
    document.body.style.overflow = 'hidden';

    // Auto-enter fullscreen for authentic CBT examination atmosphere
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }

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

  // Dynamic instructions with filled parameters
  const dynamicInstructions = passage.instructions && passage.instructions.length > 0
    ? passage.instructions
    : [
        `The candidates will be provided with the master text passage of about ${inputLimit} words in ${language === 'ENGLISH' ? 'English' : 'Hindi'}.`,
        'The typing can be of either word based typing or key strokes based typing.',
        'For example, 35 w.p.m. is about 10500 key depressions per hour and 30 w.p.m. corresponds to about 9000 key depression per hour.',
        `Time duration of ${language === 'ENGLISH' ? 'English' : 'Hindi'} typing test is ${durationMinutes}:00 minute.`,
        'The countdown timer in the top right corner of screen will display the remaining time available for you to complete the examination. When the timer reaches zero, the examination will end by itself with typed passage, you are not required to end or submit your test.',
        'Candidates are not required to repeat the passage, if he/she has completed the passage once and has time in his/her disposal, however they are allowed to revise the typed text scrupulously in this regard.',
        'After every Punctuation mark, only One space is to be inserted, e.g. after comma, full stop, mark of interrogation etc. However, candidates are advised to follow the Question paper scrupulously in this regard.',
        'The combination of alphanumeric keys followed by one space is termed as one "Word".',
        'Once you have completed typing of the given passage and you do not find any errors or mistakes in it, you may submit it by pressing the submit button. After submission no editing or change in the typed passage is possible.',
        'If your computer is locked/switched off or for any type of technical help, please inform a nearby invigilator immediately.',
        'In any case of auto restart of the computer, you will be again provided with the full time to type the given passage.',
        `After typing given number of words in the master text passage the space bar will not allow further typing of additional words. For example, if there are ${inputLimit} words in the master text passage, candidates can type only ${inputLimit} words and after that space bar will not allow the candidates to type any additional word, however, keyboard will allow the candidate to continue typing without using the space bar.`,
      ];

  return (
    <div className="fixed inset-0 z-[99999] w-screen h-screen overflow-y-auto bg-slate-100 py-6 px-4 sm:px-6 lg:px-8 font-sans select-none flex flex-col justify-between">
      <div className="max-w-5xl mx-auto w-full space-y-5">
        {/* TOP STATUS HEADER WITH EXPLICIT FULLSCREEN TOGGLE */}
        <div className="flex items-center justify-between bg-white border border-slate-300 rounded-2xl px-5 py-3 shadow-xs">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-slate-800">
              OFFICIAL EXAMINATION ENVIRONMENT • CANDIDATE VERIFICATION & INSTRUCTIONS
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
        {/* TOP VERIFICATION CARDS (Matching Page 2 (C) Screenshot) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Card 1: Personal Information */}
          <div className="bg-white rounded-2xl border border-slate-300 shadow-sm p-4 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#0B2A63] text-white flex items-center justify-center font-black text-lg shrink-0 shadow-sm">
              {candidateAvatar ? (
                <img
                  src={candidateAvatar}
                  alt={candidateName}
                  className="w-full h-full object-cover rounded-xl"
                />
              ) : (
                candidateName
                  .split(' ')
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase() || 'AA'
              )}
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Personal Information
              </span>
              <p className="font-black text-slate-900 text-base leading-tight truncate">
                {candidateName}
              </p>
              <span className="text-[10px] text-slate-500 font-semibold">
                Roll No: {candidateRollNo}
              </span>
            </div>
          </div>

          {/* Card 2: Exam Description */}
          <div className="bg-white rounded-2xl border border-slate-300 shadow-sm p-4 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#0B2A63] border border-blue-200 flex items-center justify-center shrink-0">
              <FileText className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Exam Description
              </span>
              <p className="font-black text-slate-900 text-sm leading-snug line-clamp-2">
                {passage.examTitle || passage.title}
              </p>
              <span className="text-[10px] text-emerald-600 font-bold">
                {passage.targetSpeed} WPM Req. • {durationMinutes} Mins
              </span>
            </div>
          </div>

          {/* Card 3: Passage Detail */}
          <div className="bg-white rounded-2xl border border-slate-300 shadow-sm p-4 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-[#D97706] border border-amber-200 flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Passage Detail
              </span>
              <p className="font-bold text-slate-900 text-xs leading-snug truncate" title={passage.passageCode}>
                {passage.passageCode}
              </p>
              <span className="text-[10px] text-slate-500 font-semibold block">
                Words: {inputLimit} • Layout: {passage.keyboardLayout}
              </span>
            </div>
          </div>
        </div>

        {/* INSTRUCTIONS CONTAINER (Exact Authentic Styling) */}
        <div className="bg-white rounded-2xl border border-slate-300 shadow-md overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-[#0B2A63]" />
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Instructions:
              </h2>
            </div>
            <span className="text-xs font-bold text-slate-500 bg-white px-3 py-1 rounded-full border border-slate-200">
              Official Examination Protocol
            </span>
          </div>

          {/* Numbered Rules List */}
          <div className="p-6 sm:p-8 space-y-3.5 max-h-[52vh] overflow-y-auto text-slate-800 text-xs sm:text-[13px] leading-relaxed">
            {dynamicInstructions.map((instruction, index) => (
              <div
                key={index}
                className="flex items-start gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors"
              >
                <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-700 font-black text-xs flex items-center justify-center shrink-0 mt-0.5 border border-slate-200">
                  {index + 1}
                </span>
                <p className="pt-0.5 font-medium">{instruction}</p>
              </div>
            ))}
          </div>

          {/* Agreement Checkbox & Footer Actions */}
          <div className="bg-slate-50/80 border-t border-slate-200 p-6 space-y-4">
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="w-4 h-4 rounded text-[#0B2A63] focus:ring-[#0B2A63] border-slate-300 mt-1 cursor-pointer"
              />
              <span className="text-xs font-bold text-slate-700 leading-normal">
                I have read and understood all the instructions mentioned above. I agree that any attempt to use unauthorized aids, paste shortcuts, or violate typing norms will result in automatic disqualification.
              </span>
            </label>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  try {
                    if (document.fullscreenElement && document.exitFullscreen) {
                      document.exitFullscreen().catch(() => {});
                    }
                  } catch (_) {}
                  onBack();
                }}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 font-bold text-xs text-slate-700 transition-colors"
              >
                ← Back to Passage Selection
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  try {
                    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
                      document.documentElement.requestFullscreen().catch(() => {});
                    }
                  } catch (_) {}
                  onStartTyping();
                }}
                disabled={!agreed}
                className={`w-full sm:w-auto px-8 py-3 rounded-xl font-black text-sm flex items-center justify-center gap-2 shadow-md transition-all ${
                  agreed
                    ? 'bg-[#1a1a2e] hover:bg-slate-900 text-white shadow-slate-900/20 cursor-pointer'
                    : 'bg-slate-300 text-slate-500 cursor-not-allowed'
                }`}
              >
                <span>Start Typing</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
