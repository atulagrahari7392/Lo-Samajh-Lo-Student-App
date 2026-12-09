import React, { useState, useEffect, useRef } from 'react';
import {
  Clock,
  User,
  ShieldCheck,
  AlertCircle,
  HelpCircle,
  Maximize2,
  Minimize2,
  CheckCircle,
  RotateCcw,
  Eye,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { OfficialPassage, ExamTheme, BackspaceRule, evaluateTypingTest, TypingEvaluationResult } from '../../data/typingExamsData';

interface RealExamTypingEngineProps {
  passage: OfficialPassage;
  candidateName: string;
  candidateAvatar?: string | null;
  candidateRollNo?: string;
  durationMinutes: number;
  inputLimit: number;
  inputType: 'WORDS' | 'KEYS';
  themeOverride?: ExamTheme;
  backspaceRuleOverride?: BackspaceRule;
  onFinishTest: (result: TypingEvaluationResult, rawTypedText: string) => void;
  onCancel: () => void;
}

export const RealExamTypingEngine: React.FC<RealExamTypingEngineProps> = ({
  passage,
  candidateName,
  candidateAvatar,
  candidateRollNo = 'LSL-2026-8819',
  durationMinutes,
  inputLimit,
  inputType,
  themeOverride,
  backspaceRuleOverride,
  onFinishTest,
  onCancel,
}) => {
  const activeTheme: ExamTheme = themeOverride || passage.theme || 'UP_POLICE';
  const activeBackspaceRule: BackspaceRule = backspaceRuleOverride || passage.backspaceRule || 'ALLOWED';

  const totalSeconds = durationMinutes * 60;
  const [timeLeft, setTimeLeft] = useState<number>(totalSeconds);
  const [typedText, setTypedText] = useState<string>('');
  const [backspaceCount, setBackspaceCount] = useState<number>(0);
  const [fontSizeLevel, setFontSizeLevel] = useState<number>(1); // 0: 14px, 1: 16px, 2: 18px, 3: 20px
  const [isTestStarted, setIsTestStarted] = useState<boolean>(false);
  const [showSubmitModal, setShowSubmitModal] = useState<boolean>(false);
  const [showCancelModal, setShowCancelModal] = useState<boolean>(false);
  const [speedToggle, setSpeedToggle] = useState<'TIME_TAKEN' | 'FULL_DURATION'>('TIME_TAKEN');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(!!document.fullscreenElement);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const passageContainerRef = useRef<HTMLDivElement>(null);
  const timerIntervalRef = useRef<any>(null);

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

  // Immersive real exam lifecycle: hide header, sidebar, footer & auto-enter full screen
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

  // Focus textarea on mount
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, []);

  // Timer Countdown
  useEffect(() => {
    if (isTestStarted && timeLeft > 0) {
      timerIntervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerIntervalRef.current);
            handleAutoSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [isTestStarted, timeLeft]);

  // Format time mm:ss
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${remainingSecs < 10 ? '0' : ''}${remainingSecs}`;
  };

  // Font sizes map
  const fontSizes = ['text-sm', 'text-base', 'text-lg', 'text-xl'];
  const currentFontSize = fontSizes[fontSizeLevel] || 'text-base';

  // Current typed word count
  const currentWordsTyped = typedText.trim().split(/\s+/).filter(Boolean).length;
  const currentKeystrokes = typedText.length;

  // Handle KeyDown for Backspace rule & Spacebar restriction (Rule 12)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Start timer & ensure fullscreen on first keystroke
    if (!isTestStarted && e.key.length === 1) {
      setIsTestStarted(true);
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    }

    // Backspace rules enforcement
    if (e.key === 'Backspace') {
      setBackspaceCount((prev) => prev + 1);

      if (activeBackspaceRule === 'DISABLED') {
        e.preventDefault();
        return;
      }

      if (activeBackspaceRule === 'RESTRICTED') {
        // Can only backspace within current word (not crossing previous space)
        if (typedText.endsWith(' ') || typedText.length === 0) {
          e.preventDefault();
          return;
        }
      }
    }

    // Spacebar restriction rule 12:
    // "After typing given number of words in the master text passage the space bar will not allow further typing of additional words"
    if (e.key === ' ' || e.code === 'Space') {
      if (inputType === 'WORDS' && currentWordsTyped >= inputLimit) {
        e.preventDefault();
        return;
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (!isTestStarted && e.target.value.length > 0) {
      setIsTestStarted(true);
    }

    const value = e.target.value;

    // Check keystrokes limit if KEYS mode
    if (inputType === 'KEYS' && value.length > inputLimit) {
      return;
    }

    setTypedText(value);
  };

  // Prevent Paste / Drag / Context Menu (Anti-Cheat standard in Govt Exams)
  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
  };

  // Submit test
  const executeSubmission = () => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    const timeSpent = Math.max(1, totalSeconds - timeLeft);

    const evaluation = evaluateTypingTest({
      originalText: passage.text,
      typedText,
      timeSpentSeconds: timeSpent,
      totalDurationSeconds: totalSeconds,
      speedBasedOn: speedToggle,
      targetSpeed: passage.targetSpeed || 35,
      minAccuracy: passage.minAccuracy || 90,
      backspaceCount,
    });

    onFinishTest(evaluation, typedText);
  };

  const handleAutoSubmit = () => {
    executeSubmission();
  };

  const handleManualSubmitConfirm = () => {
    setShowSubmitModal(false);
    executeSubmission();
  };

  // -------------------------------------------------------------
  // THEME 1: UP POLICE & STATE DEPT / HIGH COURT OFFICIAL THEME
  // (Exact visual match to user's Page 3 Screenshot)
  // -------------------------------------------------------------
  const renderUpPoliceTheme = () => (
    <div className="bg-[#f2f4f8] min-h-full p-3 sm:p-5 font-sans select-none flex flex-col justify-between">
      <div className="max-w-7xl mx-auto w-full space-y-3">
        {/* Top Header Banner (Authentic Blue Bar) */}
        <div className="bg-[#0056b3] text-white px-4 py-2 rounded-t-lg shadow-sm font-bold text-center text-xs sm:text-sm tracking-wide">
          {passage.passageCode || `Typing Test Id ${passage.id} - ${passage.title}`}
        </div>

        {/* Subheader: Exam Title, Font Resizer, Time Left, Candidate Avatar */}
        <div className="bg-white border border-slate-300 px-4 py-2.5 rounded-b-lg shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Exam Name Left */}
          <div className="bg-[#0B2A63] text-white px-3 py-1 rounded font-bold text-[11px] truncate max-w-xs sm:max-w-md">
            {passage.examTitle || passage.title}
          </div>

          {/* Center: Font Resizer [A-] [A] [A+] & Fullscreen Toggle */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-slate-100 border border-slate-300 rounded px-1.5 py-0.5">
              <button
                onClick={() => setFontSizeLevel((prev) => Math.max(0, prev - 1))}
                className="px-2 py-0.5 hover:bg-slate-200 rounded font-bold text-slate-700 transition-colors"
                title="Decrease Font Size"
              >
                A-
              </button>
              <span className="text-slate-300">|</span>
              <button
                onClick={() => setFontSizeLevel(1)}
                className="px-2 py-0.5 hover:bg-slate-200 rounded font-bold text-slate-700 transition-colors"
                title="Default Font Size"
              >
                A
              </button>
              <span className="text-slate-300">|</span>
              <button
                onClick={() => setFontSizeLevel((prev) => Math.min(3, prev + 1))}
                className="px-2 py-0.5 hover:bg-slate-200 rounded font-bold text-slate-700 transition-colors"
                title="Increase Font Size"
              >
                A+
              </button>
            </div>

            <button
              type="button"
              onClick={toggleFullscreen}
              className="flex items-center gap-1 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded px-2.5 py-1 text-slate-700 font-bold transition-colors text-[11px]"
              title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen (CBT Mode)'}
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5 text-[#0056b3]" />
                  <span className="hidden sm:inline">Exit Fullscreen</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5 text-[#0056b3]" />
                  <span className="hidden sm:inline">Fullscreen</span>
                </>
              )}
            </button>
          </div>

          {/* Right: Time Left & Candidate Avatar/Name */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 font-black text-slate-800 text-sm sm:text-base">
              <span className="text-slate-500 font-semibold text-xs">Time left:-</span>
              <span className={`px-2 py-0.5 rounded font-mono ${timeLeft < 120 ? 'bg-red-100 text-red-700 animate-pulse' : 'text-slate-900'}`}>
                {formatTime(timeLeft)}
              </span>
            </div>

            {/* Candidate Photo / Initials */}
            <div className="flex items-center gap-2 pl-3 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-slate-200 border border-slate-400 overflow-hidden flex items-center justify-center font-black text-xs text-slate-700">
                {candidateAvatar ? (
                  <img src={candidateAvatar} alt={candidateName} className="w-full h-full object-cover" />
                ) : (
                  candidateName[0]?.toUpperCase() || 'A'
                )}
              </div>
              <span className="font-bold text-slate-800 uppercase text-xs hidden sm:inline">
                {candidateName.split(' ')[0] || 'ATUL'}
              </span>
            </div>
          </div>
        </div>

        {/* MASTER TEXT PASSAGE (Scrollable Boxed Container) */}
        <div className="bg-white border-2 border-slate-400 rounded-lg shadow-inner overflow-hidden">
          <div className="bg-slate-100 px-4 py-1.5 border-b border-slate-300 text-[11px] font-bold text-slate-600 flex items-center justify-between">
            <span>MASTER TEXT PASSAGE</span>
            <span>Words Given: {passage.totalWords} | Target: {passage.targetSpeed} WPM</span>
          </div>

          <div
            ref={passageContainerRef}
            className={`p-4 sm:p-5 ${currentFontSize} leading-relaxed text-slate-900 font-serif h-56 sm:h-64 overflow-y-auto select-none bg-[#fafbfc]`}
            style={{ lineHeight: '1.9' }}
          >
            {passage.text}
          </div>
        </div>

        {/* CANDIDATE TYPING AREA */}
        <div className="bg-white border-2 border-slate-400 rounded-lg shadow-sm overflow-hidden">
          <div className="bg-slate-100 px-4 py-1.5 border-b border-slate-300 text-[11px] font-bold text-slate-600 flex items-center justify-between">
            <span>TYPE THE ABOVE PASSAGE HERE</span>
            <div className="flex items-center gap-4 text-slate-600">
              <span>Words: <strong>{currentWordsTyped}</strong> / {inputLimit}</span>
              <span>Keystrokes: <strong>{currentKeystrokes}</strong></span>
              <span>Backspaces: <strong>{backspaceCount}</strong></span>
            </div>
          </div>

          <textarea
            ref={textareaRef}
            value={typedText}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            onDrop={handleDrop}
            placeholder="Click here and begin typing the master passage above..."
            className={`w-full p-4 sm:p-5 ${currentFontSize} leading-relaxed text-slate-900 font-serif h-56 sm:h-64 focus:outline-none resize-none bg-white`}
            style={{ lineHeight: '1.9' }}
            autoFocus
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
          />
        </div>

        {/* ACTION BUTTONS (Matching Page 3 Screenshot) */}
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setShowCancelModal(true);
            }}
            className="px-6 py-2 rounded bg-[#dc3545] hover:bg-red-700 text-white font-bold text-xs shadow transition-colors"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setShowSubmitModal(true);
            }}
            className="px-8 py-2 rounded bg-[#0056b3] hover:bg-blue-700 text-white font-bold text-xs shadow transition-colors flex items-center gap-2"
          >
            <span>Submit</span>
          </button>
        </div>
      </div>
    </div>
  );

  // -------------------------------------------------------------
  // THEME 2: TCS iON / SSC OFFICIAL THEME
  // -------------------------------------------------------------
  const renderTcsIonTheme = () => (
    <div className="bg-[#e9edf3] min-h-full p-3 sm:p-5 font-sans select-none flex flex-col justify-between">
      <div className="max-w-7xl mx-auto w-full space-y-3">
        {/* TCS iON Header */}
        <div className="bg-[#1a365d] text-white px-5 py-3 rounded-lg shadow flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-white/10 flex items-center justify-center font-black text-amber-300 text-xs">
              iON
            </div>
            <div>
              <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider block">
                STAFF SELECTION COMMISSION • COMPUTER BASED TYPING SKILL TEST
              </span>
              <h3 className="font-bold text-sm text-white">{passage.title}</h3>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <div className="hidden sm:block text-right">
              <span className="text-[10px] text-slate-300 block">System Name: C001</span>
              <span className="font-bold text-white">Roll: {candidateRollNo}</span>
            </div>
            <div className="w-9 h-9 rounded-full bg-slate-300 overflow-hidden border-2 border-white/50 flex items-center justify-center font-bold text-slate-800">
              {candidateAvatar ? (
                <img src={candidateAvatar} alt={candidateName} className="w-full h-full object-cover" />
              ) : (
                candidateName[0] || 'U'
              )}
            </div>
          </div>
        </div>

        {/* Stats Strip */}
        <div className="bg-white border border-slate-300 px-4 py-2 rounded shadow-sm flex items-center justify-between text-xs">
          <div className="flex items-center gap-4 font-bold text-slate-700">
            <span>Keystrokes: <strong className="text-[#1a365d]">{currentKeystrokes}</strong></span>
            <span>Words Typed: <strong className="text-[#1a365d]">{currentWordsTyped}</strong></span>
            <span>Backspaces: <strong>{backspaceCount}</strong></span>
          </div>

          <div className="flex items-center gap-3">
            {/* Font size */}
            <div className="flex items-center gap-1 bg-slate-100 rounded px-2 py-0.5 border">
              <button onClick={() => setFontSizeLevel((p) => Math.max(0, p - 1))} className="px-1.5 font-bold">A-</button>
              <button onClick={() => setFontSizeLevel(1)} className="px-1.5 font-bold">A</button>
              <button onClick={() => setFontSizeLevel((p) => Math.min(3, p + 1))} className="px-1.5 font-bold">A+</button>
            </div>

            {/* Fullscreen Button */}
            <button
              type="button"
              onClick={toggleFullscreen}
              className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 rounded px-2.5 py-1 border font-bold text-slate-700 text-[11px] transition-colors"
              title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5 text-[#1a365d]" />
                  <span className="hidden sm:inline">Exit Fullscreen</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5 text-[#1a365d]" />
                  <span className="hidden sm:inline">Fullscreen</span>
                </>
              )}
            </button>

            <div className="bg-amber-50 border border-amber-200 px-3 py-1 rounded font-mono font-black text-slate-900">
              Time Left: {formatTime(timeLeft)}
            </div>
          </div>
        </div>

        {/* Master Passage */}
        <div className="bg-white border-2 border-slate-300 rounded shadow-inner">
          <div className="bg-slate-200/80 px-4 py-1.5 text-xs font-bold text-slate-700 border-b border-slate-300">
            Master Text Passage (Read and Type Below)
          </div>
          <div
            className={`p-4 ${currentFontSize} leading-relaxed text-slate-800 font-sans h-56 overflow-y-auto select-none bg-[#f8fafc]`}
            style={{ lineHeight: '1.8' }}
          >
            {passage.text}
          </div>
        </div>

        {/* Candidate Typing Box */}
        <div className="bg-white border-2 border-slate-400 rounded shadow">
          <div className="bg-slate-200/80 px-4 py-1.5 text-xs font-bold text-slate-700 border-b border-slate-300">
            Candidate Response Area
          </div>
          <textarea
            ref={textareaRef}
            value={typedText}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            onDrop={handleDrop}
            placeholder="Start typing the passage text here..."
            className={`w-full p-4 ${currentFontSize} leading-relaxed text-slate-900 font-sans h-56 focus:outline-none resize-none bg-white`}
            style={{ lineHeight: '1.8' }}
            autoFocus
            spellCheck={false}
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setShowCancelModal(true);
            }}
            className="px-5 py-2 rounded bg-slate-600 hover:bg-slate-700 text-white font-bold text-xs"
          >
            Exit Exam
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setShowSubmitModal(true);
            }}
            className="px-8 py-2 rounded bg-[#1a365d] hover:bg-[#2a4d7d] text-white font-bold text-xs shadow"
          >
            Submit Paper
          </button>
        </div>
      </div>
    </div>
  );

  // -------------------------------------------------------------
  // THEME 3: RAILWAY RRB NTPC THEME
  // -------------------------------------------------------------
  const renderRailwayTheme = () => (
    <div className="bg-[#f0f4f8] min-h-full p-3 sm:p-5 font-sans select-none flex flex-col justify-between">
      <div className="max-w-7xl mx-auto w-full space-y-3">
        {/* Railway Header */}
        <div className="bg-[#0b1e36] text-white px-5 py-3 rounded-lg shadow border-b-4 border-[#d97706] flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-black uppercase">
                RRB SKILL TEST (TST)
              </span>
              <span className="text-xs text-slate-300">{candidateRollNo}</span>
            </div>
            <h3 className="font-black text-sm text-white mt-0.5">{passage.title}</h3>
          </div>

          <div className="flex items-center gap-3 text-xs">
            {/* Font size */}
            <div className="flex items-center gap-1 bg-white/10 border border-white/20 rounded px-2 py-0.5 text-white">
              <button onClick={() => setFontSizeLevel((p) => Math.max(0, p - 1))} className="px-1 font-bold hover:text-amber-300">A-</button>
              <span className="text-white/40">|</span>
              <button onClick={() => setFontSizeLevel(1)} className="px-1 font-bold hover:text-amber-300">A</button>
              <span className="text-white/40">|</span>
              <button onClick={() => setFontSizeLevel((p) => Math.min(3, p + 1))} className="px-1 font-bold hover:text-amber-300">A+</button>
            </div>

            {/* Fullscreen Button */}
            <button
              type="button"
              onClick={toggleFullscreen}
              className="flex items-center gap-1 bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded text-white border border-white/20 font-sans font-bold text-[11px] transition-colors"
              title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5 text-amber-300" /> : <Maximize2 className="w-3.5 h-3.5 text-amber-300" />}
              <span className="hidden sm:inline">{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
            </button>

            <div className="bg-white/10 px-3 py-1 rounded text-amber-300 font-mono font-black">
              ⏳ {formatTime(timeLeft)}
            </div>
          </div>
        </div>

        {/* Master Passage */}
        <div className="bg-white border-2 border-slate-300 rounded overflow-hidden">
          <div className="bg-slate-100 px-4 py-1 text-xs font-bold text-slate-700 border-b">
            Official Question Passage (Qualifying Benchmark: {passage.targetSpeed} WPM)
          </div>
          <div
            className={`p-4 ${currentFontSize} leading-relaxed text-slate-900 font-sans h-56 overflow-y-auto select-none`}
            style={{ lineHeight: '1.8' }}
          >
            {passage.text}
          </div>
        </div>

        {/* Typing Area */}
        <div className="bg-white border-2 border-slate-400 rounded overflow-hidden">
          <div className="bg-slate-100 px-4 py-1 text-xs font-bold text-slate-700 border-b flex justify-between">
            <span>Candidate Typing Response</span>
            <span>Words: {currentWordsTyped} | Keys: {currentKeystrokes}</span>
          </div>
          <textarea
            ref={textareaRef}
            value={typedText}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            onDrop={handleDrop}
            className={`w-full p-4 ${currentFontSize} leading-relaxed text-slate-900 font-sans h-56 focus:outline-none resize-none`}
            style={{ lineHeight: '1.8' }}
            autoFocus
            spellCheck={false}
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setShowCancelModal(true);
            }}
            className="px-5 py-2 rounded bg-slate-500 text-white font-bold text-xs"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setShowSubmitModal(true);
            }}
            className="px-8 py-2 rounded bg-[#0b1e36] text-white font-bold text-xs shadow border border-amber-500/40"
          >
            Final Submit
          </button>
        </div>
      </div>
    </div>
  );

  // -------------------------------------------------------------
  // THEME 4: LO SAMAJH LO MODERN THEME
  // -------------------------------------------------------------
  const renderModernTheme = () => (
    <div className="bg-slate-50 min-h-full p-4 sm:p-6 font-sans select-none flex flex-col justify-between">
      <div className="max-w-6xl mx-auto w-full space-y-4">
        {/* Modern Header */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0B2A63] to-[#1D4ED8] text-white flex items-center justify-center font-black">
              LSL
            </div>
            <div>
              <span className="text-[10px] font-black uppercase text-[#6C63FF] tracking-wider block">
                {passage.category} • {passage.language}
              </span>
              <h3 className="font-black text-slate-900 text-base">{passage.title}</h3>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Font Resize */}
            <div className="flex items-center gap-1 bg-slate-100 rounded-xl px-2 py-1 text-xs font-bold text-slate-700">
              <button onClick={() => setFontSizeLevel((p) => Math.max(0, p - 1))} className="px-1.5">A-</button>
              <button onClick={() => setFontSizeLevel(1)} className="px-1.5">A</button>
              <button onClick={() => setFontSizeLevel((p) => Math.min(3, p + 1))} className="px-1.5">A+</button>
            </div>

            {/* Fullscreen Button */}
            <button
              type="button"
              onClick={toggleFullscreen}
              className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-700 transition-colors"
              title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5 text-[#0B2A63]" />
                  <span className="hidden sm:inline">Exit Fullscreen</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5 text-[#0B2A63]" />
                  <span className="hidden sm:inline">Fullscreen</span>
                </>
              )}
            </button>

            <div className="bg-gradient-to-r from-[#0B2A63] to-blue-700 text-white px-4 py-1.5 rounded-xl font-mono font-bold text-sm shadow-sm">
              {formatTime(timeLeft)}
            </div>
          </div>
        </div>

        {/* Master Passage */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="bg-slate-50 px-5 py-2.5 text-xs font-black text-slate-700 border-b border-slate-200 flex justify-between">
            <span>OFFICIAL MASTER PASSAGE</span>
            <span>Target: {passage.targetSpeed} WPM • Min Acc: {passage.minAccuracy}%</span>
          </div>
          <div
            className={`p-5 ${currentFontSize} leading-relaxed text-slate-800 font-sans h-56 overflow-y-auto select-none bg-slate-50/30`}
            style={{ lineHeight: '1.9' }}
          >
            {passage.text}
          </div>
        </div>

        {/* Candidate Typing Box */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="bg-slate-50 px-5 py-2.5 text-xs font-black text-slate-700 border-b border-slate-200 flex justify-between">
            <span>CANDIDATE RESPONSE TEXT</span>
            <div className="flex items-center gap-4 text-slate-600 font-bold">
              <span>Words: {currentWordsTyped}</span>
              <span>Keys: {currentKeystrokes}</span>
              <span>Backspaces: {backspaceCount}</span>
            </div>
          </div>
          <textarea
            ref={textareaRef}
            value={typedText}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            onDrop={handleDrop}
            placeholder="Type your response here..."
            className={`w-full p-5 ${currentFontSize} leading-relaxed text-slate-900 font-sans h-56 focus:outline-none resize-none bg-white`}
            style={{ lineHeight: '1.9' }}
            autoFocus
            spellCheck={false}
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setShowCancelModal(true);
            }}
            className="px-6 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-xs"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setShowSubmitModal(true);
            }}
            className="px-8 py-2.5 rounded-xl bg-gradient-to-r from-[#0B2A63] to-[#1D4ED8] hover:from-blue-900 hover:to-blue-700 text-white font-black text-xs shadow-md"
          >
            Submit Test
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[99999] w-screen h-screen overflow-y-auto bg-[#f2f4f8] font-sans select-none">
      {/* Active Theme Render */}
      {activeTheme === 'UP_POLICE' && renderUpPoliceTheme()}
      {activeTheme === 'TCS_ION' && renderTcsIonTheme()}
      {activeTheme === 'RAILWAY' && renderRailwayTheme()}
      {activeTheme === 'MODERN' && renderModernTheme()}

      {/* CONFIRM SUBMIT MODAL */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0056b3] flex items-center justify-center font-bold">
                <CheckCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900">Submit Typing Test?</h3>
                <p className="text-xs text-slate-500">Are you sure you want to end this examination?</p>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500 font-semibold">Total Words Typed:</span>
                <span className="font-bold text-slate-900">{currentWordsTyped} words</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-semibold">Total Keystrokes:</span>
                <span className="font-bold text-slate-900">{currentKeystrokes} keys</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-semibold">Time Remaining:</span>
                <span className="font-bold text-slate-900">{formatTime(timeLeft)}</span>
              </div>
            </div>

            <p className="text-xs text-amber-700 bg-amber-50 p-3 rounded-xl border border-amber-200">
              Note: Once submitted, no further edits or keystrokes can be added. Your score card and word-by-word analysis will be generated immediately.
            </p>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setShowSubmitModal(false);
                }}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 font-bold text-xs text-slate-700 transition-colors"
              >
                Resume Typing
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  handleManualSubmitConfirm();
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#0056b3] hover:bg-blue-700 text-white font-black text-xs shadow transition-colors"
              >
                Yes, Submit Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM CANCEL MODAL */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center font-bold">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900">Exit Examination?</h3>
                <p className="text-xs text-slate-500">Your current test progress will be lost.</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              If you cancel now, your typing attempt will not be recorded in your performance history. Are you sure you want to return to the exam hub?
            </p>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setShowCancelModal(false);
                }}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 font-bold text-xs text-slate-700"
              >
                Continue Test
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  if (document.fullscreenElement && document.exitFullscreen) {
                    document.exitFullscreen().catch(() => {});
                  }
                  setShowCancelModal(false);
                  onCancel();
                }}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow"
              >
                Yes, Exit Test
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
