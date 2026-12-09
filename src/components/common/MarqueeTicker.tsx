import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Sparkles, Volume2 } from 'lucide-react';
import { api } from '../../services/api';
import { Announcement } from '../../types';
import { useAutoRefreshOnFocus } from '../../hooks/useAutoRefreshOnFocus';

export const MarqueeTicker: React.FC = () => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchActive = useCallback(async (isInitial = false) => {
    try {
      if (isInitial) setLoading(true);
      const res = await api.announcements.getActive();
      if (res.success && Array.isArray(res.announcements)) {
        const valid = res.announcements.filter((a: Announcement) => {
          const normalized = (a?.text || '').replace(/\s+/g, ' ').trim();
          if (!normalized) return false;
          return !/^(this is my website|test announcement|sample text|lorem ipsum|placeholder)$/i.test(normalized);
        });
        setAnnouncements(valid);
      }
    } catch (err) {
      console.warn('MarqueeTicker: unable to fetch active announcements', err);
    } finally {
      if (isInitial) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchActive(true);
  }, [fetchActive]);

  useAutoRefreshOnFocus(() => fetchActive(false));

  // Cleanly collapse space if no active announcements exist
  if (loading || announcements.length === 0) {
    return null;
  }

  // Ensure enough items exist for seamless loop across ultra-wide monitors
  const baseItems = announcements.length < 3
    ? [...announcements, ...announcements, ...announcements]
    : announcements;
  // Duplicate for seamless infinite marquee loop
  const displayItems = [...baseItems, ...baseItems];

  return (
    <div
      className="bg-slate-950 text-white text-xs border-b border-slate-800/80 overflow-hidden select-none relative z-20 shadow-xs"
      role="region"
      aria-label="Latest Announcements and Alerts"
    >
      <div className="max-w-7xl mx-auto flex items-center relative">
        {/* Fixed Left Announcement Badge with Glow */}
        <div className="relative z-20 flex-shrink-0 flex items-center bg-slate-950 pr-3 pl-3 sm:pl-4 py-2 border-r border-slate-800/50">
          <span className="px-2.5 py-1 rounded-full bg-gradient-to-r from-rose-600 via-purple-600 to-indigo-600 text-white font-black uppercase tracking-wider text-[10px] shadow-sm flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            <Sparkles className="w-3 h-3 text-amber-300" />
            <span className="hidden sm:inline">LATEST UPDATES / सूचनाएं</span>
            <span className="sm:hidden">ALERTS</span>
          </span>
        </div>

        {/* Scrolling Marquee Viewport */}
        <div className="relative z-10 flex-1 overflow-hidden min-w-0 py-2">
          {/* Subtle gradient fades on left and right edges */}
          <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-slate-950 to-transparent z-10" />
          <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-slate-950 to-transparent z-10" />

          {/* Marquee Track (Smooth Continuous Loop + Pause on Hover) */}
          <div
            className="inline-flex whitespace-nowrap text-slate-200 gap-10 animate-marquee hover:[animation-play-state:paused] transition-all cursor-pointer"
            title="Hover or tap to pause scrolling"
          >
            {displayItems.map((item, idx) => {
              const isExternal = item.link?.startsWith('http://') || item.link?.startsWith('https://');

              return (
                <div key={`${item.id}-${idx}`} className="inline-flex items-center gap-3 flex-shrink-0">
                  <span className="text-amber-400 font-extrabold text-sm select-none">⚡</span>

                  {item.link ? (
                    isExternal ? (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-amber-300 font-medium text-xs text-slate-100 transition-colors inline-flex items-center gap-1.5 group underline-offset-4 hover:underline"
                      >
                        <span>{item.text}</span>
                        <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-amber-300 transition-colors" />
                      </a>
                    ) : (
                      <Link
                        to={item.link}
                        className="hover:text-amber-300 font-medium text-xs text-slate-100 transition-colors inline-flex items-center gap-1.5 underline-offset-4 hover:underline"
                      >
                        <span>{item.text}</span>
                      </Link>
                    )
                  ) : (
                    <span className="font-medium text-xs text-slate-200">{item.text}</span>
                  )}

                  <span className="text-slate-600 select-none text-[11px] font-mono">|</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MarqueeTicker;
