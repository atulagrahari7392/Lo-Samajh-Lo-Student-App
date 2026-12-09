import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, BookOpen, Radio, Award, User } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const IMMERSIVE_ROUTES = [
  /^\/courses\/[^/]+\/learn/,
  /^\/test-series\/[^/]+\/attempt/,
  /^\/tests\/[^/]+\/attempt/,
  /^\/live\/[^/]+/,
];

export const BottomNav: React.FC = () => {
  const { pathname } = useLocation();
  const { isHindi } = useLanguage();
  const [isHidden, setIsHidden] = useState(false);

  const isImmersiveRoute = IMMERSIVE_ROUTES.some((pattern) => pattern.test(pathname));

  useEffect(() => {
    const checkImmersiveState = () => {
      const hidden =
        isImmersiveRoute ||
        document.body.classList.contains('typing-exam-active') ||
        document.body.classList.contains('reader-modal-open') ||
        Boolean(document.fullscreenElement);
      setIsHidden(hidden);
    };

    checkImmersiveState();

    const observer = new MutationObserver(checkImmersiveState);
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    document.addEventListener('fullscreenchange', checkImmersiveState);
    document.addEventListener('webkitfullscreenchange', checkImmersiveState);

    return () => {
      observer.disconnect();
      document.removeEventListener('fullscreenchange', checkImmersiveState);
      document.removeEventListener('webkitfullscreenchange', checkImmersiveState);
    };
  }, [isImmersiveRoute, pathname]);

  if (isHidden) {
    return null;
  }

  const tabs = [
    {
      id: 'home',
      label: isHindi ? 'होम' : 'Home',
      path: '/',
      icon: Home,
      isActive: pathname === '/',
    },
    {
      id: 'courses',
      label: isHindi ? 'कोर्स' : 'Courses',
      path: '/courses',
      icon: BookOpen,
      isActive: pathname.startsWith('/courses'),
    },
    {
      id: 'live',
      label: isHindi ? 'लाइव' : 'Live',
      path: '/live-classes',
      icon: Radio,
      isLive: true,
      isActive: pathname.startsWith('/live-classes'),
    },
    {
      id: 'tests',
      label: isHindi ? 'टेस्ट' : 'Tests',
      path: '/test-series',
      icon: Award,
      isActive: pathname.startsWith('/test-series') || pathname.startsWith('/tests'),
    },
    {
      id: 'profile',
      label: isHindi ? 'प्रोफाइल' : 'Profile',
      path: '/dashboard',
      icon: User,
      isActive:
        pathname.startsWith('/dashboard') ||
        pathname.startsWith('/my-courses') ||
        pathname.startsWith('/my-tests') ||
        pathname.startsWith('/saved-library') ||
        pathname.startsWith('/login') ||
        pathname.startsWith('/register'),
    },
  ];

  return (
    <nav
      aria-label="Primary Student Navigation"
      className="bottom-nav-bar lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-slate-200/90 shadow-[0_-4px_24px_rgba(11,42,99,0.08)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 h-16 max-w-lg mx-auto px-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <Link
              key={tab.id}
              to={tab.path}
              className="relative flex flex-col items-center justify-center gap-0.5 py-1.5 group active:scale-95 transition-transform"
            >
              {/* Active top accent bar */}
              {tab.isActive && (
                <span className="absolute top-0 w-8 h-[3px] rounded-b-full bg-gradient-to-r from-[#0B2A63] to-[#6C63FF]" />
              )}

              <div
                className={`relative px-3 py-1 rounded-2xl transition-colors ${
                  tab.isActive
                    ? tab.isLive
                      ? 'bg-rose-50 text-rose-600'
                      : 'bg-[#0B2A63]/10 text-[#0B2A63]'
                    : 'text-slate-500 group-hover:text-slate-800'
                }`}
              >
                <Icon
                  className={`w-5 h-5 ${
                    tab.isActive ? 'stroke-[2.4]' : 'stroke-[1.9]'
                  }`}
                />
                {tab.isLive && (
                  <span className="absolute top-0.5 right-1.5 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-600" />
                  </span>
                )}
              </div>

              <span
                className={`text-[10px] leading-tight tracking-tight ${
                  tab.isActive
                    ? tab.isLive
                      ? 'font-extrabold text-rose-600'
                      : 'font-extrabold text-[#0B2A63]'
                    : 'font-semibold text-slate-500'
                }`}
              >
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
