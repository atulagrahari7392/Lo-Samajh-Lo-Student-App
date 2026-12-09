import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Bell,
  Search,
  CheckCircle2,
  Calendar,
  Sparkles,
  AlertCircle,
  Filter,
  RefreshCw,
  Radio,
  Briefcase,
} from 'lucide-react';
import { api } from '../../services/api';
import { Notification } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { ImportantDatesDashboard } from '../../components/notifications/ImportantDatesDashboard';
import { NotificationCard } from '../../components/notifications/NotificationCard';
import { useLanguage } from '../../context/LanguageContext';
import { Icon3D } from '../../components/common/Icon3D';

export const NotificationsPage: React.FC = () => {
  const { isHindi, t } = useLanguage();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'platform' ? 'platform' : 'exams';

  // State
  const [activePart, setActivePart] = useState<'platform' | 'exams'>(initialTab);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [timeline, setTimeline] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [datesLoading, setDatesLoading] = useState(true);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedQuickFilter, setSelectedQuickFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch Important Dates Dashboard
  useEffect(() => {
    const fetchDates = async () => {
      try {
        setDatesLoading(true);
        const res = await api.notifications.getDatesDashboard();
        if (res.success && res.timeline) {
          setTimeline(res.timeline);
        }
      } catch (err) {
        console.error('Error fetching dates dashboard:', err);
      } finally {
        setDatesLoading(false);
      }
    };
    fetchDates();
  }, []);

  // Fetch Notifications
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await api.notifications.getAll({
        category: selectedCategory || undefined,
        search: debouncedSearch || undefined,
        page,
        limit: 15,
      });

      if (res.success) {
        setNotifications(res.notifications || []);
        if (res.pagination) {
          setTotalPages(res.pagination.totalPages || 1);
          setTotalCount(res.pagination.total || 0);
        }
      }
    } catch (err) {
      console.error('Error fetching notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [selectedCategory, debouncedSearch, page, user]);

  const handleMarkAsRead = async (id: string) => {
    if (!user) return;
    try {
      await api.notifications.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch {
      // ignore
    }
  };

  const categories = [
    { label: isHindi ? 'सभी सूचनाएं' : 'All Updates', value: '' },
    { label: isHindi ? 'प्रतियोगी परीक्षाएं' : 'Competitive Exams', value: 'COMPETITIVE_EXAMS' },
    { label: isHindi ? 'सरकारी नौकरी' : 'Government Jobs', value: 'GOVT_JOBS' },
    { label: isHindi ? 'उत्तर प्रदेश विशेष' : 'Uttar Pradesh Special', value: 'UP_UPDATES' },
    { label: isHindi ? 'पुलिस एवं रक्षा' : 'Police & Defence', value: 'POLICE' },
    { label: isHindi ? 'शिक्षक पात्रता' : 'Teaching Exams', value: 'TEACHING' },
    { label: isHindi ? 'विश्वविद्यालय प्रवेश' : 'University & Admissions', value: 'UNIVERSITY' },
    { label: isHindi ? 'रेलवे भर्ती' : 'Railway Recruitment', value: 'RAILWAY' },
    { label: isHindi ? 'बैंकिंग' : 'Banking', value: 'BANKING' },
    { label: isHindi ? 'छात्रवृत्ति' : 'Scholarships', value: 'SCHOLARSHIPS' },
    { label: isHindi ? 'बोर्ड परीक्षाएं' : 'Academic & Board', value: 'ACADEMIC' },
  ];

  const quickFilters = [
    { label: isHindi ? 'सभी' : 'All', value: 'ALL' },
    { label: isHindi ? 'अंतिम तिथि निकट' : 'Closing Soon', value: 'CLOSING_SOON' },
    { label: isHindi ? 'परीक्षा तिथियां' : 'Exam Dates', value: 'EXAM_DATE' },
    { label: isHindi ? 'प्रवेश पत्र' : 'Admit Cards', value: 'ADMIT_CARD' },
    { label: isHindi ? 'परिणाम' : 'Results', value: 'RESULT' },
    { label: isHindi ? 'उच्च प्राथमिकता' : 'High Priority', value: 'HIGH' },
  ];

  const isPlatformNotification = (n: Notification): boolean => {
    const cat = (n.category || '').toUpperCase();
    const hasRecruitmentDates = Boolean(
      n.applicationStartDate ||
        n.applicationLastDate ||
        n.admitCardDate ||
        n.examDate ||
        n.officialApplyUrl ||
        n.totalPosts
    );
    if (cat === 'COURSE' || cat === 'PLATFORM' || cat === 'CLASS_SCHEDULE') return true;
    if (cat === 'GENERAL' && !hasRecruitmentDates) return true;
    if (!hasRecruitmentDates) {
      const txt = `${n.title || ''} ${n.message || ''}`.toLowerCase();
      if (
        /\b(class|classes|live|schedule|timetable|batch|holiday|off|cancelled|rescheduled|app update|maintenance)\b/.test(txt) ||
        /(क्लास|कक्षा|लाइव|बैच|शेड्यूल|छुट्टी|बंद|चालू)/.test(txt)
      ) {
        return true;
      }
    }
    return false;
  };

  const { platformNotifications, examNotifications } = useMemo(() => {
    const platform: Notification[] = [];
    const exams: Notification[] = [];
    notifications.forEach((n) => {
      if (isPlatformNotification(n)) {
        platform.push(n);
      } else {
        exams.push(n);
      }
    });
    return { platformNotifications: platform, examNotifications: exams };
  }, [notifications]);

  // Client-side quick filter refinement within active section
  const activePool = activePart === 'platform' ? platformNotifications : examNotifications;
  const filteredNotifications = activePool.filter((n) => {
    if (activePart === 'platform') return true;
    if (selectedQuickFilter === 'ALL') return true;
    if (selectedQuickFilter === 'HIGH') return n.priority === 'HIGH' || n.priority === 'URGENT';
    if (selectedQuickFilter === 'CLOSING_SOON') return n.deadlineStatus && !n.deadlineStatus.isExpired && n.deadlineStatus.daysRemaining <= 7;
    if (selectedQuickFilter === 'EXAM_DATE') return n.title.toLowerCase().includes('exam') || n.title.toLowerCase().includes('तिथि');
    if (selectedQuickFilter === 'ADMIT_CARD') return n.title.toLowerCase().includes('admit') || n.title.toLowerCase().includes('प्रवेश');
    if (selectedQuickFilter === 'RESULT') return n.title.toLowerCase().includes('result') || n.title.toLowerCase().includes('रिजल्ट');
    return true;
  });

  const handleSwitchPart = (part: 'platform' | 'exams') => {
    setActivePart(part);
    if (part === 'platform') {
      setSelectedCategory('');
      setSelectedQuickFilter('ALL');
      setSearchParams({ tab: 'platform' });
    } else {
      setSearchParams({ tab: 'exams' });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* 1. Soft White Elevated Header Banner */}
      <div className="zepto-card bg-gradient-to-br from-white via-[#F8FAFF] to-indigo-50/50 rounded-3xl p-5 sm:p-7 flex items-center justify-between gap-4">
        <div className="space-y-2 min-w-0">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 text-[#DC2626] text-xs font-extrabold border border-rose-200/70">
            <Bell className="w-3.5 h-3.5 text-[#DC2626]" />
            <span>Live Sarkari Alerts • Real-Time Verified Updates</span>
          </div>

          <h1 className="text-xl sm:text-3xl font-black tracking-tight text-slate-900">
            Education Updates & Recruitment Notices
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-3xl leading-relaxed">
            Stay updated with UPSSSC, UPPSC, UP Police, Railway, SSC, CTET vacancies, university admission circulars, answer keys, admit cards, and dynamic deadline alerts.
          </p>
        </div>

        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white border border-slate-100 shadow-sm flex items-center justify-center shrink-0 p-2">
          <Icon3D name="alerts" alt="Exam Alerts" className="w-14 h-14 sm:w-16 sm:h-16 object-contain drop-shadow-sm" />
        </div>
      </div>

      {/* 2. Two-Part Notification Switcher (Platform & Classes vs Exams & Form Updates) */}
      <div className="zepto-card p-2 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => handleSwitchPart('platform')}
          className={`py-3 px-3 sm:px-4 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-all ${
            activePart === 'platform'
              ? 'bg-[#0B2A63] text-white shadow-sm'
              : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Radio className={`w-4 h-4 shrink-0 ${activePart === 'platform' ? 'text-rose-300' : 'text-[#DC2626]'}`} />
          <span className="truncate">
            {isHindi ? 'प्लेटफ़ॉर्म व क्लास' : 'Platform & Classes'}
          </span>
          <span
            className={`px-1.5 py-0.5 rounded-full text-[10px] font-black shrink-0 ${
              activePart === 'platform' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
            }`}
          >
            {platformNotifications.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleSwitchPart('exams')}
          className={`py-3 px-3 sm:px-4 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-all ${
            activePart === 'exams'
              ? 'bg-[#0B2A63] text-white shadow-sm'
              : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Briefcase className={`w-4 h-4 shrink-0 ${activePart === 'exams' ? 'text-indigo-200' : 'text-[#6C63FF]'}`} />
          <span className="truncate">
            {isHindi ? 'परीक्षा व फॉर्म अपडेट्स' : 'Exams & Form Updates'}
          </span>
          <span
            className={`px-1.5 py-0.5 rounded-full text-[10px] font-black shrink-0 ${
              activePart === 'exams' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
            }`}
          >
            {examNotifications.length}
          </span>
        </button>
      </div>

      {/* Part-specific Subheader Info */}
      {activePart === 'platform' ? (
        <div className="zepto-card p-4 sm:p-5 bg-indigo-50/50 border border-indigo-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="text-sm sm:text-base font-black text-[#0B2A63]">
              {isHindi ? 'लाइव क्लास शेड्यूल, क्लास On/Off व ऐप सूचनाएं' : 'Class Schedules, Live On/Off & Platform Alerts'}
            </h2>
            <p className="text-xs text-slate-600">
              {isHindi
                ? 'यहाँ बैच टाइमिंग, क्लास बंद/चालू होने और प्लेटफ़ॉर्म के ज़रूरी अपडेट्स दिखते हैं।'
                : 'Check upcoming class timings, class off/on notices, batch announcements, and app updates here.'}
            </p>
          </div>
          <Link
            to="/live-classes"
            className="px-4 py-2 rounded-xl bg-[#0B2A63] text-white text-xs font-extrabold shrink-0 self-start sm:self-center"
          >
            {isHindi ? 'लाइव क्लास हब देखें →' : 'Open Live Hub →'}
          </Link>
        </div>
      ) : (
        /* Important Dates Dashboard (only in Exams & Form Updates tab) */
        <ImportantDatesDashboard timeline={timeline} loading={datesLoading} />
      )}

      {/* 3. Search & Filter Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              activePart === 'platform'
                ? isHindi
                  ? 'क्लास शेड्यूल, बैच या प्लेटफ़ॉर्म सूचना खोजें...'
                  : 'Search class schedules, batch updates, class on/off...'
                : isHindi
                ? 'परीक्षा नाम (PET, SI, CGL, CTET), फॉर्म या अंतिम तिथि खोजें...'
                : 'Search exam forms (PET, SI, CGL, CTET), last dates, admit cards...'
            }
            className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#6C63FF]/30 focus:border-[#6C63FF] transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600"
            >
              {isHindi ? 'साफ़ करें' : 'Clear'}
            </button>
          )}
        </div>

        {/* Category Pills & Quick Filters (shown for Exams & Form Updates) */}
        {activePart === 'exams' && (
          <>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs no-scrollbar">
              {categories.map((c) => (
                <button
                  key={c.value}
                  onClick={() => {
                    setSelectedCategory(c.value);
                    setPage(1);
                  }}
                  className={`px-3.5 py-2 rounded-xl font-bold whitespace-nowrap transition-all ${
                    selectedCategory === c.value
                      ? 'bg-[#6C63FF] text-white shadow-sm shadow-[#6C63FF]/30'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/60'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-2 border-t border-slate-100 text-xs no-scrollbar">
              <span className="text-slate-400 font-bold text-[11px] mr-1 flex items-center gap-1 whitespace-nowrap">
                <Filter className="w-3 h-3" /> {isHindi ? 'त्वरित फ़िल्टर:' : 'Quick Filter:'}
              </span>
              {quickFilters.map((qf) => (
                <button
                  key={qf.value}
                  onClick={() => setSelectedQuickFilter(qf.value)}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-colors whitespace-nowrap ${
                    selectedQuickFilter === qf.value
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                  }`}
                >
                  {qf.label}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* 4. Notifications List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs font-bold text-slate-500 px-1">
          <span>
            {isHindi
              ? `प्रदर्शित: ${filteredNotifications.length} / ${totalCount} सत्यापित सूचनाएं`
              : `Showing ${filteredNotifications.length} of ${totalCount} verified announcements`}
          </span>
          {loading && (
            <span className="flex items-center gap-1 text-[#6C63FF]">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" /> {isHindi ? 'ताज़ा अपडेट लोड हो रहे हैं...' : 'Fetching live updates...'}
            </span>
          )}
        </div>

        {loading && notifications.length === 0 ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-36 rounded-2xl bg-slate-200 animate-pulse" />
            ))}
          </div>
        ) : filteredNotifications.length > 0 ? (
          <div className="space-y-4">
            {filteredNotifications.map((notif) => (
              <NotificationCard
                key={notif.id}
                notification={notif}
                onMarkAsRead={handleMarkAsRead}
                showReadButton={!!user}
              />
            ))}
          </div>
        ) : (
          <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-purple-50 text-[#6C63FF] mx-auto flex items-center justify-center">
              <Bell className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-slate-800">No announcements match your search or filter</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Try changing categories, clearing search terms, or check back soon for newly verified circulars.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('');
                setSelectedQuickFilter('ALL');
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-xl bg-purple-50 text-[#6C63FF] font-bold text-xs hover:bg-[#6C63FF] hover:text-white transition-colors"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* 5. Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-6">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white font-bold text-xs text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors"
            >
              Previous
            </button>
            <span className="text-xs font-bold text-slate-600 px-3">
              Page {page} of {totalPages}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white font-bold text-xs text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
