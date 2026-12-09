import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  Keyboard,
  FileText,
  ArrowRight,
  X,
  Sparkles,
  ChevronDown,
  Layers,
  Shield,
  HelpCircle,
} from 'lucide-react';
import { OfficialPassage } from '../../data/typingExamsData';

interface ExamPassageSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedExam: OfficialPassage;
  availablePassages: OfficialPassage[];
  onProceedToInstructions: (config: {
    passage: OfficialPassage;
    language: 'ENGLISH' | 'HINDI';
    date: string;
    durationMinutes: number;
    inputLimit: number;
    inputType: 'WORDS' | 'KEYS';
  }) => void;
}

export const ExamPassageSelectorModal: React.FC<ExamPassageSelectorModalProps> = ({
  isOpen,
  onClose,
  selectedExam,
  availablePassages,
  onProceedToInstructions,
}) => {
  const [selectedPassageId, setSelectedPassageId] = useState<string>(selectedExam.id);
  const [language, setLanguage] = useState<'ENGLISH' | 'HINDI'>(selectedExam.language || 'ENGLISH');
  const [date, setDate] = useState<string>(
    new Date().toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })
  );
  const [durationMinutes, setDurationMinutes] = useState<number>(selectedExam.durationMinutes || 15);
  const [inputLimit, setInputLimit] = useState<number>(selectedExam.totalWords || 406);
  const [inputType, setInputType] = useState<'WORDS' | 'KEYS'>('WORDS');

  // Sync when selectedExam changes
  useEffect(() => {
    setSelectedPassageId(selectedExam.id);
    setLanguage(selectedExam.language || 'ENGLISH');
    setDurationMinutes(selectedExam.durationMinutes || 15);
    setInputLimit(selectedExam.totalWords || 406);
  }, [selectedExam]);

  // Current passage
  const currentPassage =
    availablePassages.find((p) => p.id === selectedPassageId) || selectedExam;

  // Filter passages by language
  const filteredPassages = availablePassages.filter(
    (p) => p.language === language || p.category === selectedExam.category
  );

  const handlePassageChange = (passageId: string) => {
    setSelectedPassageId(passageId);
    const chosen = availablePassages.find((p) => p.id === passageId);
    if (chosen) {
      setDurationMinutes(chosen.durationMinutes);
      setInputLimit(inputType === 'WORDS' ? chosen.totalWords : chosen.totalKeys);
    }
  };

  const handleNext = () => {
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch (_) {}

    onProceedToInstructions({
      passage: currentPassage,
      language,
      date,
      durationMinutes,
      inputLimit,
      inputType,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/80 max-w-4xl w-full overflow-hidden flex flex-col md:flex-row relative">
        {/* Close Button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            onClose();
          }}
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors"
          title="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* LEFT COLUMN: Visual Hero & Guidance (Lo Samajh Lo Theme) */}
        <div className="md:w-5/12 bg-gradient-to-br from-[#0B2A63] via-[#123982] to-[#1E4E9E] p-8 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-16 -left-16 w-52 h-52 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-20 -right-20 w-60 h-60 bg-[#D97706]/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-amber-300 text-xs font-bold border border-white/20">
              <Sparkles className="w-3.5 h-3.5" />
              <span>OFFICIAL EXAM SIMULATION</span>
            </div>

            <div>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
                Start <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-white to-amber-200">
                  Typing
                </span>
              </h2>
              <p className="text-sm text-slate-200 mt-3 leading-relaxed">
                Please choose between Special Passages (legal matter, previous exams etc.) or selecting a date for daily passages, then proceed.
              </p>
            </div>

            {/* Difficulty Legend matching Page 2 Screenshot */}
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-amber-300" />
                Difficulty Benchmark Guide
              </span>
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="px-2 py-0.5 rounded bg-emerald-500/30 text-emerald-200 border border-emerald-400/30">
                  B - Basic
                </span>
                <span className="px-2 py-0.5 rounded bg-blue-500/30 text-blue-200 border border-blue-400/30">
                  E - Easy
                </span>
                <span className="px-2 py-0.5 rounded bg-amber-500/30 text-amber-200 border border-amber-400/30">
                  M - Moderate
                </span>
                <span className="px-2 py-0.5 rounded bg-rose-500/30 text-rose-200 border border-rose-400/30">
                  H - Hard
                </span>
              </div>
            </div>
          </div>

          {/* Department / Selected Exam preview */}
          <div className="relative z-10 pt-6 mt-6 border-t border-white/15">
            <span className="text-[11px] font-semibold text-slate-300 block">Selected Examination:</span>
            <p className="text-sm font-bold text-white mt-0.5 leading-snug line-clamp-2">
              {currentPassage.title}
            </p>
            <div className="flex items-center gap-3 text-xs text-amber-300 font-semibold mt-2">
              <span>Target: {currentPassage.targetSpeed} WPM</span>
              <span>•</span>
              <span>Min Acc: {currentPassage.minAccuracy}%</span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Configuration Form */}
        <div className="md:w-7/12 p-6 sm:p-8 bg-white flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-lg font-black text-slate-900">Configure Typing Session</h3>
              <span className="text-xs font-bold text-slate-400">Step 1 of 2</span>
            </div>

            {/* Select Language */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Select Language
              </label>
              <div className="relative">
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as 'ENGLISH' | 'HINDI')}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B2A63] focus:border-transparent appearance-none cursor-pointer"
                >
                  <option value="ENGLISH">English (Standard QWERTY)</option>
                  <option value="HINDI">
                    {selectedExam.keyboardLayout === 'KRUTIDEV'
                      ? 'Hindi (Krutidev 010)'
                      : 'Hindi (Mangal Unicode / Inscript)'}
                  </option>
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3.5 pointer-events-none" />
              </div>
            </div>

            {/* Select Date */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Select Date / Shift
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  placeholder="DD/MM/YYYY"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B2A63] focus:border-transparent"
                />
                <Calendar className="w-4 h-4 text-slate-400 absolute right-3 top-3.5 pointer-events-none" />
              </div>
            </div>

            {/* Select Passage */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Select Passage
              </label>
              <div className="relative">
                <select
                  value={selectedPassageId}
                  onChange={(e) => handlePassageChange(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B2A63] focus:border-transparent appearance-none cursor-pointer"
                >
                  {(filteredPassages.length > 0 ? filteredPassages : availablePassages).map((p) => (
                    <option key={p.id} value={p.id}>
                      [{p.difficultyLabel}] {p.title} ({p.totalWords} words)
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3.5 pointer-events-none" />
              </div>
            </div>

            {/* Time Duration & Input Limit (Two columns) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Time Duration */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Time Duration
                </label>
                <div className="relative">
                  <select
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B2A63] focus:border-transparent appearance-none cursor-pointer"
                  >
                    {Array.from(new Set([3, 5, 10, 15, 20, 30, selectedExam.durationMinutes || 15]))
                      .filter((n) => Number.isFinite(n) && n > 0)
                      .sort((a, b) => a - b)
                      .map((mins) => (
                        <option key={mins} value={mins}>
                          {mins} minutes{mins === selectedExam.durationMinutes ? ' (Official)' : ''}
                        </option>
                      ))}
                  </select>
                  <Clock className="w-4 h-4 text-slate-400 absolute right-3 top-3.5 pointer-events-none" />
                </div>
              </div>

              {/* Input Limit */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Input Limit
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const nextType = inputType === 'WORDS' ? 'KEYS' : 'WORDS';
                      setInputType(nextType);
                      setInputLimit(nextType === 'WORDS' ? currentPassage.totalWords : currentPassage.totalKeys);
                    }}
                    className="text-[10px] font-bold text-[#0B2A63] hover:underline"
                  >
                    Type: {inputType} (Toggle)
                  </button>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    value={inputLimit}
                    onChange={(e) => setInputLimit(Number(e.target.value))}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B2A63] focus:border-transparent"
                  />
                  <span className="text-xs text-slate-400 font-bold absolute right-3 top-3 pointer-events-none">
                    {inputType.toLowerCase()}
                  </span>
                </div>
              </div>
            </div>

            {/* Passage Summary Preview Pill */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 flex items-center justify-between text-xs text-slate-600">
              <span className="font-semibold truncate pr-2">
                {currentPassage.passageCode || currentPassage.title}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-blue-100 text-[#0B2A63] font-bold shrink-0">
                {currentPassage.theme.replace('_', ' ')} Theme
              </span>
            </div>
          </div>

          {/* Action Footer */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onClose();
              }}
              className="px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 font-bold text-xs text-slate-600 transition-colors"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                handleNext();
              }}
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#0B2A63] via-[#1D4ED8] to-[#0B2A63] text-white font-bold text-xs shadow-md shadow-blue-900/20 hover:shadow-lg flex items-center justify-center gap-2 transition-all group"
            >
              <span>Next (View Instructions)</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
