import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Share2,
  ChevronRight,
} from 'lucide-react';
import {
  WhatsAppLogo,
  YouTubeLogo,
  TelegramLogo,
  InstagramLogo,
  FacebookLogo,
  XLogo,
  LinkedInLogo,
} from './SocialBrandIcons';
import { api } from '../../services/api';
import { FooterSettings } from '../../types';

interface SocialChannel {
  name: string;
  hindiTitle: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  bgGradient: string;
  shadowColor: string;
  glowColor: string;
  badge?: string;
  badgeBg: string;
}

const DEFAULT_SETTINGS: Partial<FooterSettings> = {
  whatsappUrl: 'https://wa.me/917392040017?text=Hello%20Lo%20Samajh%20Lo%20Team%2C%20I%20need%20course%20guidance',
  youtubeUrl: 'https://youtube.com/@losamajhlo',
  telegramUrl: 'https://t.me/losamajhlo',
  instagramUrl: 'https://instagram.com/losamajhlo',
  facebookUrl: 'https://facebook.com/losamajhlo',
  twitterUrl: 'https://twitter.com/losamajhlo',
  linkedinUrl: 'https://linkedin.com/company/losamajhlo',
};

export const FloatingSocialSidebar: React.FC = () => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [xlHoveredIndex, setXlHoveredIndex] = useState<number | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isOpenOnClick, setIsOpenOnClick] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settings, setSettings] = useState<Partial<FooterSettings>>(DEFAULT_SETTINGS);
  const [isExamActive, setIsExamActive] = useState(false);
  const [fabHiddenOnScroll, setFabHiddenOnScroll] = useState(false);
  const lastScrollYRef = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-hide mobile Social Media button on downward scroll so it never blocks cards
  useEffect(() => {
    const onScroll = () => {
      if (mobileMenuOpen || window.innerWidth >= 768) {
        setFabHiddenOnScroll(false);
        return;
      }
      const currentY = window.scrollY || 0;
      if (currentY > 80 && currentY > lastScrollYRef.current + 10) {
        setFabHiddenOnScroll(true);
      } else if (currentY < lastScrollYRef.current - 6 || currentY <= 50) {
        setFabHiddenOnScroll(false);
      }
      lastScrollYRef.current = currentY;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [mobileMenuOpen]);

  // Monitor typing exam active status and fullscreen
  useEffect(() => {
    const checkState = () => {
      const active =
        document.body.classList.contains('typing-exam-active') ||
        !!document.fullscreenElement;
      setIsExamActive(active);
    };

    checkState();

    const observer = new MutationObserver(checkState);
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    document.addEventListener('fullscreenchange', checkState);
    document.addEventListener('webkitfullscreenchange', checkState);

    return () => {
      observer.disconnect();
      document.removeEventListener('fullscreenchange', checkState);
      document.removeEventListener('webkitfullscreenchange', checkState);
    };
  }, []);

  // Fetch updated footer settings from backend API
  useEffect(() => {
    let active = true;
    api.settings
      .getFooter()
      .then((res) => {
        if (active && res?.success && res?.settings) {
          setSettings((prev) => ({
            ...prev,
            ...res.settings,
            whatsappUrl:
              res.settings.whatsappUrl && !res.settings.whatsappUrl.includes('9999999999')
                ? res.settings.whatsappUrl
                : DEFAULT_SETTINGS.whatsappUrl!,
          }));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Listen for Top AppBar Share/Connect trigger on mobile
  useEffect(() => {
    const handleOpen = () => setMobileMenuOpen(true);
    window.addEventListener('lsl:open-social-sheet', handleOpen);
    return () => window.removeEventListener('lsl:open-social-sheet', handleOpen);
  }, []);

  // Lock background scroll and allow Escape / Android back button to close mobile sheet
  useEffect(() => {
    document.body.classList.toggle('social-modal-open', mobileMenuOpen);
    if (!mobileMenuOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.classList.remove('social-modal-open');
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  // Close when clicking outside on mobile or desktop
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpenOnClick(false);
        setHoveredIndex(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  const channels: SocialChannel[] = [
    {
      name: 'WhatsApp',
      hindiTitle: 'WhatsApp Chat Support',
      subtitle: 'Course guidance & admission help — 24x7 (7392040017)',
      icon: WhatsAppLogo,
      href: settings.whatsappUrl || DEFAULT_SETTINGS.whatsappUrl!,
      bgGradient: 'from-[#25D366] to-[#128C7E]',
      shadowColor: 'shadow-emerald-500/50',
      glowColor: 'rgba(37,211,102,0.55)',
      badge: '24x7',
      badgeBg: 'bg-emerald-500 text-white',
    },
    {
      name: 'YouTube',
      hindiTitle: 'YouTube Free Video Classes',
      subtitle: 'Live classes, marathons & recorded lectures',
      icon: YouTubeLogo,
      href: settings.youtubeUrl || DEFAULT_SETTINGS.youtubeUrl!,
      bgGradient: 'from-[#FF0000] to-[#CC0000]',
      shadowColor: 'shadow-red-500/50',
      glowColor: 'rgba(255,0,0,0.5)',
      badge: 'Live',
      badgeBg: 'bg-rose-500 text-white',
    },
    {
      name: 'Telegram',
      hindiTitle: 'Telegram Channel',
      subtitle: 'Free PDF notes, PYQs & daily updates',
      icon: TelegramLogo,
      href: settings.telegramUrl || DEFAULT_SETTINGS.telegramUrl!,
      bgGradient: 'from-[#0088cc] to-[#006699]',
      shadowColor: 'shadow-sky-500/50',
      glowColor: 'rgba(0,136,204,0.5)',
      badge: 'PDFs',
      badgeBg: 'bg-sky-500 text-white',
    },
    {
      name: 'Instagram',
      hindiTitle: 'Instagram Reels & Updates',
      subtitle: 'Daily current affairs, quiz & study tips',
      icon: InstagramLogo,
      href: settings.instagramUrl || DEFAULT_SETTINGS.instagramUrl!,
      bgGradient: 'from-[#f09433] via-[#dc2743] to-[#bc1888]',
      shadowColor: 'shadow-pink-500/50',
      glowColor: 'rgba(220,39,67,0.5)',
      badge: 'Reels',
      badgeBg: 'bg-pink-500 text-white',
    },
    {
      name: 'Facebook',
      hindiTitle: 'Facebook Community Page',
      subtitle: 'Education news, results & announcements',
      icon: FacebookLogo,
      href: settings.facebookUrl || DEFAULT_SETTINGS.facebookUrl!,
      bgGradient: 'from-[#1877F2] to-[#0d59c2]',
      shadowColor: 'shadow-blue-500/50',
      glowColor: 'rgba(24,119,242,0.5)',
      badge: 'Group',
      badgeBg: 'bg-blue-600 text-white',
    },
    {
      name: 'Twitter / X',
      hindiTitle: 'Twitter (X) Job Alerts',
      subtitle: 'Sarkari bharti, results & vacancy alerts',
      icon: XLogo,
      href: settings.twitterUrl || DEFAULT_SETTINGS.twitterUrl!,
      bgGradient: 'from-slate-950 to-slate-800',
      shadowColor: 'shadow-slate-900/50',
      glowColor: 'rgba(15,23,42,0.5)',
      badge: 'Alerts',
      badgeBg: 'bg-slate-800 text-white',
    },
    {
      name: 'LinkedIn',
      hindiTitle: 'LinkedIn Network',
      subtitle: 'Career guidance, seminars & opportunities',
      icon: LinkedInLogo,
      href: settings.linkedinUrl || DEFAULT_SETTINGS.linkedinUrl!,
      bgGradient: 'from-[#0077B5] to-[#005582]',
      shadowColor: 'shadow-cyan-600/50',
      glowColor: 'rgba(0,119,181,0.5)',
      badge: 'Career',
      badgeBg: 'bg-cyan-700 text-white',
    },
  ];

  if (isExamActive) {
    return null;
  }

  const isMenuOpen = isHovered || isOpenOnClick;

  return (
    <>
      {/* ────────────────────────────────────────────────────────────────
          VIEWPORT 1: FULL LAPTOP & DESKTOP (>= 1280px / xl breakpoint)
          Classic vertical expanded left-center dock with rich hover cards
          ──────────────────────────────────────────────────────────────── */}
      <aside
        aria-label="Social Media Quick Hub"
        className="fixed left-3 top-1/2 -translate-y-1/2 z-40 hidden xl:flex flex-col items-center gap-1.5 p-2 rounded-[28px] border border-white/80 transition-all duration-300"
        style={{
          background: 'rgba(255,255,255,0.92)',
          backdropFilter: 'blur(20px) saturate(180%)',
          WebkitBackdropFilter: 'blur(20px) saturate(180%)',
          boxShadow: '0 8px 40px rgba(11,42,99,0.14), 0 2px 8px rgba(0,0,0,0.06), inset 0 1px 1px rgba(255,255,255,0.9)',
        }}
      >
        {/* CONNECT Header */}
        <div className="flex flex-col items-center pb-1.5 border-b border-slate-100 w-full gap-1">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          <span className="text-[7.5px] font-black uppercase tracking-widest text-slate-400">
            Connect
          </span>
        </div>

        {/* 7 Vertical Icons */}
        <div className="flex flex-col gap-1.5">
          {channels.map((item, idx) => {
            const Icon = item.icon;
            const isHov = xlHoveredIndex === idx;

            return (
              <div
                key={`xl-${item.name}`}
                className="relative flex items-center"
                onMouseEnter={() => setXlHoveredIndex(idx)}
                onMouseLeave={() => setXlHoveredIndex(null)}
              >
                {/* Pulse ring on hover */}
                {isHov && (
                  <span
                    className="absolute inset-0 rounded-2xl animate-ping pointer-events-none"
                    style={{
                      background: 'transparent',
                      border: `2px solid ${item.glowColor}`,
                      opacity: 0.6,
                      animationDuration: '0.8s',
                    }}
                  />
                )}

                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${item.name} — ${item.hindiTitle}`}
                  className={`relative w-11 h-11 rounded-2xl bg-gradient-to-tr ${item.bgGradient} text-white flex items-center justify-center transition-all duration-300 active:scale-90 group overflow-hidden`}
                  style={{
                    boxShadow: isHov
                      ? `0 8px 24px ${item.glowColor}, 0 4px 12px rgba(0,0,0,0.18)`
                      : `0 3px 10px rgba(0,0,0,0.12)`,
                    transform: isHov ? 'scale(1.15) translateY(-2px)' : 'scale(1) translateY(0)',
                  }}
                >
                  <span
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.35) 50%, transparent 70%)',
                      backgroundSize: '200% 100%',
                      backgroundPosition: isHov ? '200% 0' : '-200% 0',
                      transition: 'background-position 0.5s ease',
                    }}
                  />

                  <span
                    className="w-5 h-5 relative z-10 flex items-center justify-center transition-transform duration-300"
                    style={{
                      transform: isHov ? 'scale(1.12) rotate(-5deg)' : 'scale(1) rotate(0deg)',
                    }}
                  >
                    <Icon className="w-5 h-5" />
                  </span>

                  {item.badge && (
                    <span
                      className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-white ring-[1.5px] ring-emerald-400 z-10"
                      style={{
                        animation: isHov ? 'none' : 'sidebarDotPulse 2s ease-in-out infinite',
                        animationDelay: `${idx * 300}ms`,
                      }}
                    />
                  )}
                </a>

                {/* Rich Slide-out Card */}
                <div
                  className="absolute left-full ml-3 z-50 w-64 pointer-events-none"
                  style={{
                    opacity: isHov ? 1 : 0,
                    transform: isHov ? 'translateX(0) scale(1)' : 'translateX(-10px) scale(0.95)',
                    transition: 'opacity 0.22s ease, transform 0.22s cubic-bezier(0.34,1.56,0.64,1)',
                  }}
                >
                  <div
                    className="relative rounded-2xl p-3.5 text-white border border-white/10"
                    style={{
                      background: 'rgba(10,15,30,0.96)',
                      backdropFilter: 'blur(16px)',
                      boxShadow: '0 12px 32px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.08)',
                    }}
                  >
                    <span className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 bg-[rgba(10,15,30,0.96)] border-l border-b border-white/10 rotate-45" />

                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="flex items-center gap-1.5 text-xs font-black text-white">
                        <span
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{ background: `linear-gradient(135deg, ${item.glowColor}, white)` }}
                        />
                        {item.name}
                      </span>
                      {item.badge && (
                        <span
                          className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full ${item.badgeBg} flex-shrink-0`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] font-bold text-slate-200 leading-tight">
                      {item.hindiTitle}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                      {item.subtitle}
                    </p>

                    <div
                      className="mt-2 pt-2 border-t border-white/10 flex items-center justify-between text-[10px] font-bold"
                      style={{ color: item.glowColor }}
                    >
                      <span>Click to open channel</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </aside>

      {/* ────────────────────────────────────────────────────────────────
          VIEWPORT 2: DESKTOP & TABLETS (768px <= width < 1280px / hidden md:flex xl:hidden)
          Collapsible CONNECT Hub for split-screen, tablet, and Ask Gemini panels
          ──────────────────────────────────────────────────────────────── */}
      <div
        ref={containerRef}
        aria-label="Social Media Quick Hub"
        className="fixed bottom-5 left-5 z-40 hidden md:flex xl:hidden flex-col items-center select-none"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          setIsHovered(false);
          setHoveredIndex(null);
        }}
      >
        {/* Pop-Up Stack */}
        <div
          className={`flex flex-col-reverse items-center gap-2 mb-2.5 transition-all duration-300 origin-bottom max-h-[calc(100vh-110px)] overflow-y-auto no-scrollbar p-1.5 rounded-3xl ${
            isMenuOpen
              ? 'scale-100 opacity-100 translate-y-0 pointer-events-auto'
              : 'scale-0 opacity-0 translate-y-6 pointer-events-none'
          }`}
          style={{
            background: isMenuOpen ? 'rgba(15, 23, 42, 0.75)' : 'transparent',
            backdropFilter: isMenuOpen ? 'blur(16px)' : 'none',
            WebkitBackdropFilter: isMenuOpen ? 'blur(16px)' : 'none',
            boxShadow: isMenuOpen
              ? '0 16px 40px -10px rgba(0,0,0,0.5), inset 0 1px 1px rgba(255,255,255,0.15)'
              : 'none',
            border: isMenuOpen ? '1px solid rgba(255,255,255,0.1)' : 'none',
          }}
        >
          {channels.map((item, idx) => {
            const Icon = item.icon;
            const isHov = hoveredIndex === idx;

            return (
              <div
                key={`collapsible-${item.name}`}
                className="relative flex items-center"
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                style={{
                  transitionDelay: `${idx * 25}ms`,
                }}
              >
                {isHov && (
                  <span
                    className="absolute inset-0 rounded-2xl animate-ping pointer-events-none"
                    style={{
                      background: 'transparent',
                      border: `2px solid ${item.glowColor}`,
                      opacity: 0.6,
                      animationDuration: '0.8s',
                    }}
                  />
                )}

                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsOpenOnClick(false)}
                  aria-label={`${item.name} — ${item.hindiTitle}`}
                  className={`relative w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr ${item.bgGradient} text-white flex items-center justify-center transition-all duration-300 active:scale-90 group overflow-hidden`}
                  style={{
                    boxShadow: isHov
                      ? `0 8px 24px ${item.glowColor}, 0 4px 12px rgba(0,0,0,0.25)`
                      : `0 4px 12px rgba(0,0,0,0.2)`,
                    transform: isHov ? 'scale(1.15) translateY(-2px)' : 'scale(1) translateY(0)',
                  }}
                >
                  <span
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.35) 50%, transparent 70%)',
                      backgroundSize: '200% 100%',
                      backgroundPosition: isHov ? '200% 0' : '-200% 0',
                      transition: 'background-position 0.5s ease',
                    }}
                  />

                  <span
                    className="w-5 h-5 relative z-10 flex items-center justify-center transition-transform duration-300"
                    style={{
                      transform: isHov ? 'scale(1.15) rotate(-5deg)' : 'scale(1) rotate(0deg)',
                    }}
                  >
                    <Icon className="w-5 h-5" />
                  </span>

                  {item.badge && (
                    <span
                      className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-white ring-[1.5px] ring-emerald-400 z-10"
                      style={{
                        animation: isHov ? 'none' : 'sidebarDotPulse 2s ease-in-out infinite',
                        animationDelay: `${idx * 300}ms`,
                      }}
                    />
                  )}
                </a>

                {/* Right Tooltip for tablets */}
                <div
                  className="absolute left-full ml-3.5 z-50 w-64 pointer-events-none hidden sm:block"
                  style={{
                    opacity: isHov ? 1 : 0,
                    transform: isHov ? 'translateX(0) scale(1)' : 'translateX(-10px) scale(0.95)',
                    transition: 'opacity 0.22s ease, transform 0.22s cubic-bezier(0.34,1.56,0.64,1)',
                  }}
                >
                  <div
                    className="relative rounded-2xl p-3.5 text-white border border-white/10"
                    style={{
                      background: 'rgba(10,15,30,0.96)',
                      backdropFilter: 'blur(16px)',
                      boxShadow: '0 12px 32px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.08)',
                    }}
                  >
                    <span className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 bg-[rgba(10,15,30,0.96)] border-l border-b border-white/10 rotate-45" />

                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="flex items-center gap-1.5 text-xs font-black text-white">
                        <span
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{ background: `linear-gradient(135deg, ${item.glowColor}, white)` }}
                        />
                        {item.name}
                      </span>
                      {item.badge && (
                        <span
                          className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full ${item.badgeBg} flex-shrink-0`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] font-bold text-slate-200 leading-tight">
                      {item.hindiTitle}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                      {item.subtitle}
                    </p>

                    <div
                      className="mt-2 pt-2 border-t border-white/10 flex items-center justify-between text-[10px] font-bold"
                      style={{ color: item.glowColor }}
                    >
                      <span>Click to open channel</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Circular Trigger Button */}
        <button
          type="button"
          onClick={() => setIsOpenOnClick(!isOpenOnClick)}
          aria-label={isMenuOpen ? 'Close Social Hub' : 'Open Social Hub'}
          className={`relative w-[52px] h-[52px] sm:w-14 sm:h-14 rounded-full bg-slate-900 border-2 text-white flex flex-col items-center justify-center cursor-pointer transition-all duration-300 active:scale-95 group overflow-hidden ${
            isMenuOpen
              ? 'border-emerald-400/80 shadow-[0_0_25px_rgba(37,211,102,0.4)]'
              : 'border-slate-700/80 hover:border-slate-500 shadow-2xl shadow-slate-950/60'
          }`}
          style={{
            background: 'linear-gradient(145deg, #0f172a 0%, #090d16 100%)',
          }}
        >
          <span
            className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
            style={{
              background: 'radial-gradient(circle at center, rgba(37,211,102,0.15) 0%, transparent 70%)',
            }}
          />

          <span className="absolute top-1 right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border-2 border-slate-900" />
          </span>

          <div className="relative z-10 transition-transform duration-300">
            {isMenuOpen ? (
              <X className="w-5 h-5 text-rose-400 transition-transform duration-300 rotate-90" />
            ) : (
              <Share2 className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition-transform duration-300" />
            )}
          </div>

          <span className="relative z-10 text-[7.5px] font-black uppercase tracking-widest text-slate-300 leading-none mt-0.5">
            {isMenuOpen ? 'Close' : 'Connect'}
          </span>
        </button>
      </div>

      {/* Mobile floating Social Media circle removed — Social Media & Support is available in the sidebar drawer */}

      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-[70] flex items-end p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]"
          style={{
            background: 'rgba(6,21,48,0.65)',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
          }}
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="bg-white rounded-3xl w-full p-5 space-y-4 shadow-2xl border border-slate-100 max-h-[80dvh] overflow-hidden flex flex-col"
            style={{ animation: 'slideUpSheet 0.35s cubic-bezier(0.34,1.56,0.64,1) both' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sheet header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <img
                  src="/logo.png"
                  alt="Lo Samajh Lo"
                  className="w-9 h-9 aspect-square rounded-full object-cover border border-slate-200/80 shrink-0"
                />
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900">Lo Samajh Lo</h3>
                  <p className="text-[10px] text-slate-500">जुड़ें और मुफ्त नोट्स व क्लास पाएं</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
                  <button
                    type="button"
                    onClick={() => {
                      navigator
                        .share({
                          title: 'Lo Samajh Lo — Student Learning App',
                          text: 'UPSSSC PET, SSC, Railway, UP Police ke liye free mock tests, NCERT PDFs aur live classes!',
                          url: 'https://lo-samajh-lo.onrender.com',
                        })
                        .catch(() => {});
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center gap-1"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </button>
                )}
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
                  aria-label="Close Social Links"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Icons grid */}
            <div className="grid grid-cols-2 gap-2.5 overflow-y-auto overscroll-contain no-scrollbar py-1">
              {channels.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.name}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-3 rounded-2xl border border-slate-100 bg-slate-50/70 flex items-center gap-3 hover:bg-slate-100 active:scale-95 transition-all duration-200"
                    style={{ animationDelay: `${idx * 50}ms` }}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${item.bgGradient} text-white flex items-center justify-center flex-shrink-0 shadow-sm`}
                      style={{ boxShadow: `0 3px 10px ${item.glowColor}` }}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="overflow-hidden">
                      <p className="font-bold text-xs text-slate-900 truncate">{item.name}</p>
                      <span className="text-[10px] text-slate-500 truncate block">
                        {item.badge || 'Visit'}
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideUpSheet {
          0%   { opacity: 0; transform: translateY(40px) scale(0.96); }
          100% { opacity: 1; transform: translateY(0)   scale(1);    }
        }
        @keyframes sidebarDotPulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50%       { transform: scale(1.4); opacity: 0.6; }
        }
      `}</style>
    </>
  );
};

export default FloatingSocialSidebar;
