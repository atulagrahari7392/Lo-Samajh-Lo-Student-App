import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  Maximize,
  Minimize,
  Shield,
  AlertTriangle,
  PlayCircle,
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Gauge,
  CheckCircle2,
  SkipForward,
  Loader2,
} from 'lucide-react';
import { formatImageUrl } from '../../utils/image';
import { useScreenProtection } from '../../utils/screenProtection';

interface CustomVideoPlayerProps {
  url: string;
  title: string;
  chapterTitle?: string;
  thumbnail?: string | null;
  studentName?: string;
  studentPhone?: string;
  studentEmail?: string;
  onEnded?: () => void;
  onNextClass?: () => void;
  nextClassTitle?: string;
}

declare global {
  interface Window {
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<any> | null = null;

function loadYouTubeIframeApi(): Promise<any> {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve) => {
    const existingScript = document.querySelector('script[src*="youtube.com/iframe_api"]');
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevCallback === 'function') prevCallback();
      resolve(window.YT);
    };
    if (!existingScript) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      document.head.appendChild(tag);
    } else if (window.YT && window.YT.Player) {
      resolve(window.YT);
    }
  });

  return ytApiPromise;
}

function extractYouTubeId(rawUrl: string): string | null {
  const raw = (rawUrl || '').trim();
  if (!raw) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) return raw;
  try {
    const parsed = new URL(raw.startsWith('http') ? raw : `https://${raw}`);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = parsed.pathname.replace(/^\/+/, '').split('/')[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host.includes('youtube.com') || host.includes('youtube-nocookie.com')) {
      const v = parsed.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const m = parsed.pathname.match(/^\/(?:embed|live|shorts|v)\/([a-zA-Z0-9_-]{11})/);
      if (m?.[1]) return m[1];
    }
  } catch {
    const m = raw.match(/(?:v=|youtu\.be\/|youtube\.com\/(?:embed|live|shorts)\/)([a-zA-Z0-9_-]{11})/);
    if (m?.[1]) return m[1];
  }
  return null;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

function disableCaptions(player: any) {
  try {
    player?.unloadModule?.('captions');
  } catch {
    // Ignore if captions module is unavailable
  }
  try {
    player?.unloadModule?.('cc');
  } catch {
    // Ignore if cc module is unavailable
  }
}

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5, 1.75, 2];

const WATERMARK_CORNERS = [
  { top: '12%', left: '5%' },
  { top: '12%', left: '58%' },
  { top: '68%', left: '5%' },
  { top: '68%', left: '55%' },
];

type CoverPlayerState = 'unstarted' | 'playing' | 'paused' | 'ended';

export const CustomVideoPlayer: React.FC<CustomVideoPlayerProps> = ({
  url,
  title,
  chapterTitle,
  thumbnail,
  studentName = '',
  studentPhone = '',
  studentEmail = '',
  onEnded,
  onNextClass,
  nextClassTitle,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const ytMountRef = useRef<HTMLDivElement>(null);
  const ytPlayerRef = useRef<any>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onEndedRef = useRef(onEnded);
  onEndedRef.current = onEnded;
  const pendingPlayRef = useRef(false);
  const hasStartedRef = useRef(false);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [cssFullscreen, setCssFullscreen] = useState(false);
  const [securityAlert, setSecurityAlert] = useState<string | null>(null);

  // Playback state (shared between YouTube IFrame API & HTML5 Video)
  const [isPlaying, setIsPlaying] = useState(false);
  const [ytStatus, setYtStatus] = useState<CoverPlayerState>('unstarted');
  const [hasStarted, setHasStarted] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const playbackRateRef = useRef(playbackRate);
  playbackRateRef.current = playbackRate;
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [playerReady, setPlayerReady] = useState(false);

  // Floating Student Watermark position (repositions every 15s)
  const [watermarkCornerIdx, setWatermarkCornerIdx] = useState(0);

  const youtubeId = useMemo(() => extractYouTubeId(url), [url]);
  const isGoogleDrive = Boolean(!youtubeId && url && url.includes('drive.google.com'));
  const isDirectVideo = Boolean(url && !youtubeId && !isGoogleDrive);

  const drivePreviewUrl = isGoogleDrive
    ? url.replace(/\/view(\?.*)?$/, '/preview')
    : url;

  // Enable Android FLAG_SECURE whenever CustomVideoPlayer has a playable lecture
  useScreenProtection(Boolean(youtubeId || isGoogleDrive || isDirectVideo));

  const watermarkText = useMemo(() => {
    const contact = studentPhone || studentEmail;
    if (studentName && contact) return `${studentName} • ${contact}`;
    return studentName || contact || '';
  }, [studentName, studentPhone, studentEmail]);

  const triggerSecurityAlert = useCallback((msg: string) => {
    setSecurityAlert(msg);
    setTimeout(() => setSecurityAlert(null), 3200);
  }, []);

  // Safe auto-hide controls after 3s during active playback
  const resetHideTimer = useCallback(
    (playingState?: boolean) => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      setShowControls(true);
      const currentlyPlaying = playingState !== undefined ? playingState : isPlaying;
      if (currentlyPlaying) {
        hideTimerRef.current = setTimeout(() => {
          setShowControls(false);
          setShowSpeedMenu(false);
        }, 3000);
      }
    },
    [isPlaying]
  );

  useEffect(() => {
    if (!isPlaying) {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      setShowControls(true);
    } else {
      resetHideTimer(true);
    }
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, [isPlaying, resetHideTimer]);

  // Reposition watermark to a random safe corner every 15 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setWatermarkCornerIdx((prev) => {
        let next = Math.floor(Math.random() * WATERMARK_CORNERS.length);
        if (next === prev) next = (prev + 1) % WATERMARK_CORNERS.length;
        return next;
      });
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  // Keyboard shortcut blocking
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey && (e.key === 's' || e.key === 'u' || e.key === 'p')) ||
        (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C')) ||
        e.key === 'F12'
      ) {
        e.preventDefault();
        triggerSecurityAlert('Security Notice: Video download and source inspection are disabled.');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [triggerSecurityAlert]);

  // Initialize YouTube IFrame Player API
  useEffect(() => {
    if (!youtubeId || !ytMountRef.current) return;

    let cancelled = false;
    let pollTimer: ReturnType<typeof setInterval> | null = null;
    pendingPlayRef.current = false;
    hasStartedRef.current = false;
    setPlayerReady(false);
    setIsPlaying(false);
    setHasStarted(false);
    setIsStarting(false);
    setYtStatus('unstarted');
    setCurrentTime(0);
    setDuration(0);

    // Clear previous inner mount node cleanly
    ytMountRef.current.innerHTML = '';
    const inner = document.createElement('div');
    ytMountRef.current.appendChild(inner);

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled || !ytMountRef.current) return;
        const player = new YT.Player(inner, {
          videoId: youtubeId,
          width: '100%',
          height: '100%',
          playerVars: {
            controls: 0,
            cc_load_policy: 0,
            iv_load_policy: 3,
            rel: 0,
            modestbranding: 1,
            disablekb: 1,
            fs: 0,
            playsinline: 1,
            enablejsapi: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (ev: any) => {
              if (cancelled) return;
              const target = ev.target;
              disableCaptions(target);
              try {
                const iframe = target?.getIframe?.();
                if (iframe?.style) {
                  iframe.style.pointerEvents = 'none';
                }
              } catch {
                // Ignore iframe style access errors
              }
              setPlayerReady(true);
              const dur = Number(target?.getDuration?.() || 0);
              if (dur > 0) setDuration(dur);
              target?.setPlaybackRate?.(playbackRateRef.current);
              if (pendingPlayRef.current) {
                pendingPlayRef.current = false;
                target?.playVideo?.();
              }
            },
            onApiChange: (ev: any) => {
              if (cancelled) return;
              disableCaptions(ev.target);
            },
            onStateChange: (ev: any) => {
              if (cancelled) return;
              const YTState = window.YT?.PlayerState;
              if (!YTState) return;
              if (ev.data === YTState.PLAYING) {
                disableCaptions(ev.target);
                hasStartedRef.current = true;
                setHasStarted(true);
                setIsStarting(false);
                setYtStatus('playing');
                setIsPlaying(true);
                const dur = Number(ev.target?.getDuration?.() || 0);
                if (dur > 0) setDuration(dur);
              } else if (ev.data === YTState.PAUSED) {
                setIsStarting(false);
                setYtStatus('paused');
                setIsPlaying(false);
              } else if (ev.data === YTState.ENDED) {
                setIsStarting(false);
                setYtStatus('ended');
                setIsPlaying(false);
                onEndedRef.current?.();
              } else if (ev.data === YTState.UNSTARTED || ev.data === YTState.CUED) {
                setIsStarting(false);
                if (!hasStartedRef.current) {
                  setYtStatus('unstarted');
                }
                setIsPlaying(false);
              }
            },
          },
        });
        ytPlayerRef.current = player;
        try {
          const iframe = player?.getIframe?.();
          if (iframe?.style) {
            iframe.style.pointerEvents = 'none';
          }
        } catch {
          // Ignore if iframe isn't mounted yet
        }

        pollTimer = setInterval(() => {
          try {
            if (!ytPlayerRef.current?.getCurrentTime) return;
            const t = Number(ytPlayerRef.current.getCurrentTime() || 0);
            const d = Number(ytPlayerRef.current.getDuration() || 0);
            setCurrentTime(t);
            if (d > 0) setDuration(d);
          } catch {
            // Ignore transient polling errors
          }
        }, 300);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      if (pollTimer) clearInterval(pollTimer);
      try {
        ytPlayerRef.current?.destroy?.();
      } catch {
        // Ignore cleanup errors
      }
      ytPlayerRef.current = null;
    };
  }, [youtubeId]);

  // Native Fullscreen listener
  useEffect(() => {
    const onFsChange = () => {
      const nativeFs = Boolean(document.fullscreenElement);
      setIsFullscreen(nativeFs || cssFullscreen);
      if (!nativeFs) {
        try {
          (screen.orientation as any)?.unlock?.();
        } catch {
          // Ignore unsupported orientation unlock
        }
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, [cssFullscreen]);

  const startOrResumeYouTube = useCallback(() => {
    if (!youtubeId) return;
    setIsStarting(true);
    if (ytPlayerRef.current && playerReady) {
      disableCaptions(ytPlayerRef.current);
      ytPlayerRef.current.playVideo?.();
    } else {
      pendingPlayRef.current = true;
    }
    resetHideTimer(true);
  }, [youtubeId, playerReady, resetHideTimer]);

  const replayYouTube = useCallback(() => {
    if (!youtubeId) return;
    setIsStarting(true);
    setCurrentTime(0);
    if (ytPlayerRef.current && playerReady) {
      try {
        ytPlayerRef.current.seekTo?.(0, true);
      } catch {
        // Ignore seek error before playback
      }
      disableCaptions(ytPlayerRef.current);
      ytPlayerRef.current.playVideo?.();
    } else {
      pendingPlayRef.current = true;
    }
    resetHideTimer(true);
  }, [youtubeId, playerReady, resetHideTimer]);

  const togglePlayPause = useCallback(() => {
    if (youtubeId) {
      if (isPlaying) {
        setIsStarting(false);
        setYtStatus('paused');
        setIsPlaying(false);
        ytPlayerRef.current?.pauseVideo?.();
        resetHideTimer(false);
      } else if (ytStatus === 'ended') {
        replayYouTube();
      } else {
        startOrResumeYouTube();
      }
      return;
    }

    if (isDirectVideo && videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play().catch(() => {});
        setIsPlaying(true);
        resetHideTimer(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
        resetHideTimer(false);
      }
    }
  }, [youtubeId, ytStatus, isDirectVideo, isPlaying, resetHideTimer, startOrResumeYouTube, replayYouTube]);

  const seekBy = useCallback(
    (deltaSeconds: number) => {
      const target = Math.max(0, Math.min(duration || currentTime + deltaSeconds, currentTime + deltaSeconds));
      setCurrentTime(target);
      if (youtubeId && ytPlayerRef.current?.seekTo) {
        ytPlayerRef.current.seekTo(target, true);
      } else if (isDirectVideo && videoRef.current) {
        videoRef.current.currentTime = target;
      }
      resetHideTimer();
    },
    [currentTime, duration, youtubeId, isDirectVideo, resetHideTimer]
  );

  const handleSeekBarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const target = Number(e.target.value);
    setCurrentTime(target);
    if (youtubeId && ytPlayerRef.current?.seekTo) {
      ytPlayerRef.current.seekTo(target, true);
    } else if (isDirectVideo && videoRef.current) {
      videoRef.current.currentTime = target;
    }
    resetHideTimer();
  };

  const handleSpeedSelect = (rate: number) => {
    setPlaybackRate(rate);
    setShowSpeedMenu(false);
    if (youtubeId && ytPlayerRef.current?.setPlaybackRate) {
      ytPlayerRef.current.setPlaybackRate(rate);
    } else if (isDirectVideo && videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
    resetHideTimer();
  };

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    const currentlyFs = Boolean(document.fullscreenElement) || cssFullscreen;
    if (!currentlyFs) {
      try {
        await containerRef.current.requestFullscreen();
        setIsFullscreen(true);
        try {
          await (screen.orientation as any)?.lock?.('landscape');
        } catch {
          // Safe fallback if orientation lock not supported
        }
      } catch {
        setCssFullscreen(true);
        setIsFullscreen(true);
      }
    } else {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
      setCssFullscreen(false);
      setIsFullscreen(false);
      try {
        (screen.orientation as any)?.unlock?.();
      } catch {
        // Ignore
      }
    }
  };

  const handleShieldTap = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPlaying) {
      if (showControls) {
        if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
        setShowControls(false);
        setShowSpeedMenu(false);
      } else {
        resetHideTimer(true);
      }
    } else {
      resetHideTimer(false);
    }
  };

  const activeWatermarkStyle = WATERMARK_CORNERS[watermarkCornerIdx] || WATERMARK_CORNERS[0];
  const hasCustomControls = Boolean(youtubeId || isDirectVideo);
  const showStartCover = Boolean(youtubeId && !hasStarted && ytStatus !== 'ended');
  const showPausedCover = Boolean(youtubeId && hasStarted && ytStatus === 'paused');
  const showEndedCover = Boolean(youtubeId && ytStatus === 'ended');
  const showYoutubeControlsBar = Boolean(!youtubeId || (hasStarted && ytStatus !== 'ended'));

  return (
    <div className="flex flex-col space-y-3 select-none w-full max-w-full">
      {/* Main Video Frame Container */}
      <div
        ref={containerRef}
        onContextMenu={(e) => {
          e.preventDefault();
          triggerSecurityAlert('Content Protected: Video downloading and right-click are disabled.');
        }}
        className={
          cssFullscreen
            ? 'fixed inset-0 z-[9999] bg-black flex items-center justify-center overflow-hidden'
            : 'relative w-full aspect-video rounded-2xl sm:rounded-3xl overflow-hidden bg-black shadow-2xl border border-slate-800 group'
        }
      >
        {/* Security Badge Top-Left */}
        <div
          className={`absolute top-3 left-3 z-30 pointer-events-none flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md text-[10px] font-bold text-emerald-400 border border-emerald-500/30 transition-opacity duration-300 ${
            (!youtubeId || (hasStarted && ytStatus === 'playing')) && (showControls || !hasCustomControls)
              ? 'opacity-100'
              : 'opacity-0'
          }`}
        >
          <Shield className="w-3 h-3 text-emerald-400" />
          <span>Protected Stream</span>
        </div>

        {/* Security Alert Popup */}
        {securityAlert && (
          <div className="absolute top-12 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-xl bg-rose-950/90 border border-rose-500/50 text-rose-200 text-xs font-bold shadow-2xl flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{securityAlert}</span>
          </div>
        )}

        {/* 1. YouTube IFrame Player API Surface + Anti-Leak Shield + Branded Covers */}
        {youtubeId ? (
          <div className="relative w-full h-full bg-black">
            <div
              ref={ytMountRef}
              className="w-full h-full pointer-events-none [&_iframe]:pointer-events-none"
            />

            {/* Anti-Leak Touch/Click Shield blocking YT title, Share, Watch Later & YT Logo */}
            <div
              onClick={handleShieldTap}
              onDoubleClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                e.stopPropagation();
                triggerSecurityAlert('Protected Player: External YouTube links are disabled.');
              }}
              className="absolute inset-0 z-10 cursor-pointer bg-transparent"
            />

            {/* Center Pause Button Overlay during active playback */}
            {hasStarted && ytStatus === 'playing' && showControls && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  togglePlayPause();
                }}
                aria-label="Pause"
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-black/70 hover:bg-[#6C63FF] text-white flex items-center justify-center border border-white/25 shadow-2xl backdrop-blur-sm transition-all"
              >
                <Pause className="w-7 h-7" />
              </button>
            )}

            {/* Cover 1: Branded Pre-Play / Unstarted / Loading Cover (z-20) */}
            {showStartCover && (
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  startOrResumeYouTube();
                }}
                className="absolute inset-0 z-20 flex flex-col items-center justify-center p-3 sm:p-6 text-center bg-slate-950/90 backdrop-blur-xl cursor-pointer overflow-hidden"
              >
                {thumbnail && (
                  <img
                    src={formatImageUrl(thumbnail)}
                    alt={title}
                    className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/75 to-slate-950/85 pointer-events-none" />

                {/* Top-right fullscreen toggle so user can switch orientation anytime */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFullscreen();
                  }}
                  aria-label={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                  className="absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 z-10 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 backdrop-blur-md transition-colors"
                >
                  {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
                </button>

                <div className="relative z-10 flex flex-col items-center gap-2 sm:gap-3.5 max-w-md w-full px-2">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-[#6C63FF]/25 border border-[#6C63FF]/50 text-[#c7c3ff] text-[10px] sm:text-xs font-extrabold tracking-wide uppercase">
                    <Shield className="w-3 h-3 text-emerald-400 shrink-0" />
                    <span>Lo Samajh Lo</span>
                  </div>

                  <h4 className="text-white font-extrabold text-sm sm:text-lg leading-snug line-clamp-2 drop-shadow">
                    {title || 'Course Lecture'}
                  </h4>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      startOrResumeYouTube();
                    }}
                    className="mt-0.5 inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-2.5 sm:py-3.5 min-h-[44px] rounded-2xl bg-[#6C63FF] hover:bg-[#5b52f0] active:scale-95 text-white font-black text-xs sm:text-sm shadow-2xl shadow-[#6C63FF]/40 border border-white/20 transition-all"
                  >
                    {isStarting ? (
                      <>
                        <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                        <span>Starting Class...</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                        <span>Play Class</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Cover 2: Branded Paused Cover (z-20) */}
            {showPausedCover && (
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  startOrResumeYouTube();
                }}
                className="absolute inset-0 z-20 flex flex-col items-center justify-center p-3 sm:p-6 pb-16 sm:pb-20 text-center bg-slate-950/85 backdrop-blur-xl cursor-pointer"
              >
                <div className="flex flex-col items-center gap-2 sm:gap-3 max-w-md w-full px-2">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-white/10 border border-white/20 text-slate-200 text-[10px] sm:text-xs font-extrabold tracking-wide">
                    <span>Lo Samajh Lo • Paused</span>
                  </div>

                  {title && (
                    <p className="text-slate-300 text-xs sm:text-sm font-semibold line-clamp-1 max-w-xs sm:max-w-md">
                      {title}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      startOrResumeYouTube();
                    }}
                    className="inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-2.5 sm:py-3 min-h-[44px] rounded-2xl bg-[#6C63FF] hover:bg-[#5b52f0] active:scale-95 text-white font-black text-xs sm:text-sm shadow-2xl shadow-[#6C63FF]/40 border border-white/20 transition-all"
                  >
                    {isStarting ? (
                      <>
                        <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                        <span>Resuming...</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                        <span>Resume</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Cover 3: Branded Ended Cover (z-20) */}
            {showEndedCover && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute inset-0 z-20 flex flex-col items-center justify-center p-3 sm:p-6 text-center bg-slate-950/95 backdrop-blur-xl"
              >
                {/* Top-right fullscreen toggle so user is never trapped in fullscreen after class ends */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFullscreen();
                  }}
                  aria-label={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                  className="absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 backdrop-blur-md transition-colors"
                >
                  {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
                </button>

                <div className="flex flex-col items-center gap-2 sm:gap-3 max-w-md w-full px-2">
                  <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-400 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 sm:w-7 sm:h-7" />
                  </div>

                  <div>
                    <h4 className="text-white font-black text-sm sm:text-lg leading-tight">
                      Class Completed!
                    </h4>
                    {title && (
                      <p className="text-slate-400 text-[11px] sm:text-xs font-medium line-clamp-1 mt-0.5 max-w-xs sm:max-w-md">
                        {title}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mt-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        replayYouTube();
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2 sm:py-2.5 min-h-[42px] rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-white font-bold text-xs sm:text-sm border border-white/20 transition-all"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Replay</span>
                    </button>

                    {onNextClass && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onNextClass();
                        }}
                        title={nextClassTitle || 'Next Class'}
                        className="inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2 sm:py-2.5 min-h-[42px] rounded-xl bg-[#6C63FF] hover:bg-[#5b52f0] active:scale-95 text-white font-black text-xs sm:text-sm shadow-lg shadow-[#6C63FF]/35 border border-white/20 transition-all"
                      >
                        <SkipForward className="w-4 h-4 fill-current" />
                        <span>Next Class</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : isGoogleDrive ? (
          /* 2. Google Drive Video Fallback */
          <div className="relative w-full h-full">
            <iframe
              src={drivePreviewUrl}
              title={title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
            <div
              onClick={(e) => {
                e.stopPropagation();
                triggerSecurityAlert('Anti-Download Shield: Direct video download is restricted.');
              }}
              className="absolute top-0 right-0 w-16 h-16 z-20 cursor-not-allowed bg-transparent"
              title="Direct download is disabled for this course lecture"
            />
          </div>
        ) : isDirectVideo ? (
          /* 3. Direct MP4 / HLS / Bunny CDN Custom HTML5 Player */
          <div className="relative w-full h-full flex items-center justify-center bg-black">
            <video
              ref={videoRef}
              src={url}
              poster={thumbnail ? formatImageUrl(thumbnail) : undefined}
              playsInline
              controlsList="nodownload noplaybackrate"
              disablePictureInPicture
              onLoadedMetadata={() => {
                if (videoRef.current) {
                  setDuration(videoRef.current.duration || 0);
                  videoRef.current.playbackRate = playbackRate;
                }
              }}
              onTimeUpdate={() => {
                if (videoRef.current) {
                  setCurrentTime(videoRef.current.currentTime || 0);
                }
              }}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => {
                setIsPlaying(false);
                onEndedRef.current?.();
              }}
              className="w-full h-full object-contain"
            />
            <div
              onClick={handleShieldTap}
              className="absolute inset-0 z-10 cursor-pointer bg-transparent"
            />
            {(!isPlaying || showControls) && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  togglePlayPause();
                }}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-black/70 hover:bg-[#6C63FF] text-white flex items-center justify-center border border-white/25 shadow-2xl backdrop-blur-sm transition-all"
              >
                {isPlaying ? <Pause className="w-7 h-7" /> : <Play className="w-7 h-7 ml-0.5" />}
              </button>
            )}
          </div>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-2 text-slate-400">
            <PlayCircle className="w-16 h-16 text-[#6C63FF] opacity-80" />
            <h4 className="text-white font-bold text-base">{title || 'Course Lecture'}</h4>
            <p className="text-xs text-slate-400 max-w-sm">
              Please select a lecture from the course curriculum to begin playing.
            </p>
          </div>
        )}

        {/* Custom EdTech Controls Bar (z-30) — YouTube & Direct HTML5 Videos */}
        {hasCustomControls && (
          <div
            onClick={(e) => e.stopPropagation()}
            style={
              cssFullscreen
                ? { paddingBottom: 'max(14px, env(safe-area-inset-bottom))' }
                : undefined
            }
            className={`absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/95 via-black/80 to-transparent pt-8 pb-2.5 px-3 sm:px-4 transition-opacity duration-300 ${
              showControls && showYoutubeControlsBar ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            {/* Interactive Timeline Seek Bar */}
            <div className="flex items-center gap-2.5 mb-2">
              <span className="text-[10px] sm:text-xs font-mono text-slate-200 tabular-nums shrink-0">
                {formatTime(currentTime)}
              </span>
              <input
                type="range"
                min={0}
                max={duration > 0 ? duration : 100}
                step={0.5}
                value={Math.min(currentTime, duration > 0 ? duration : 100)}
                onChange={handleSeekBarChange}
                className="w-full h-1.5 accent-[#6C63FF] cursor-pointer rounded-lg bg-white/25"
                aria-label="Seek video timeline"
              />
              <span className="text-[10px] sm:text-xs font-mono text-slate-400 tabular-nums shrink-0">
                {formatTime(duration)}
              </span>
            </div>

            {/* Bottom Controls Row */}
            <div className="flex items-center justify-between gap-2 text-white">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={togglePlayPause}
                  className="p-2 rounded-xl bg-white/10 hover:bg-[#6C63FF] text-white transition-colors"
                  title={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={() => seekBy(-10)}
                  className="px-2 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[11px] font-bold flex items-center gap-1 transition-colors"
                  title="Rewind 10 seconds"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>-10s</span>
                </button>

                <button
                  type="button"
                  onClick={() => seekBy(10)}
                  className="px-2 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[11px] font-bold flex items-center gap-1 transition-colors"
                  title="Forward 10 seconds"
                >
                  <span>+10s</span>
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 relative">
                {/* Playback Speed Selector */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setShowSpeedMenu((prev) => !prev);
                      resetHideTimer();
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[11px] font-bold flex items-center gap-1 transition-colors"
                    title="Playback Speed"
                  >
                    <Gauge className="w-3.5 h-3.5 text-[#8f88ff]" />
                    <span>{playbackRate}x</span>
                  </button>

                  {showSpeedMenu && (
                    <div className="absolute bottom-full right-0 mb-2 bg-slate-900/95 border border-slate-700 rounded-xl p-1 shadow-2xl flex flex-col min-w-[76px] z-30">
                      {SPEED_OPTIONS.map((rate) => (
                        <button
                          key={rate}
                          type="button"
                          onClick={() => handleSpeedSelect(rate)}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-bold text-left transition-colors ${
                            playbackRate === rate
                              ? 'bg-[#6C63FF] text-white'
                              : 'text-slate-200 hover:bg-slate-800'
                          }`}
                        >
                          {rate}x
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Fullscreen Toggle */}
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
                  title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                >
                  {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Floating Student Watermark (Name + Phone/Email, repositions every 15s, z-30 above shield & controls) */}
        {watermarkText && (
          <div
            style={{ top: activeWatermarkStyle.top, left: activeWatermarkStyle.left }}
            className="absolute pointer-events-none select-none z-30 transition-all duration-1000 ease-in-out opacity-35 text-[10px] sm:text-xs font-mono font-bold text-white bg-black/60 px-2.5 py-1 rounded-lg border border-white/10 shadow-md tracking-wide max-w-[42%] truncate"
          >
            {watermarkText}
          </div>
        )}
      </div>

      {/* Bottom Info Bar */}
      <div className="bg-slate-900/90 backdrop-blur-md rounded-2xl p-3 sm:p-4 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-white">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            {chapterTitle && (
              <span className="text-[10px] font-bold text-[#6C63FF] uppercase tracking-wider bg-[#6C63FF]/15 px-2 py-0.5 rounded-md">
                {chapterTitle}
              </span>
            )}
            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-2 py-0.5 rounded-md flex items-center gap-1">
              <Shield className="w-2.5 h-2.5" /> Anti-Piracy Shield
            </span>
          </div>
          <h3 className="font-bold text-sm sm:text-base text-white truncate mt-1">{title}</h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleFullscreen}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
            title="Expand Fullscreen"
          >
            {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CustomVideoPlayer;
