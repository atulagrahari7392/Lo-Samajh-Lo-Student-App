import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Heart,
  Bell,
  User as UserIcon,
  LogOut,
  LayoutDashboard,
  ChevronDown,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useLanguage } from '../../context/LanguageContext';
import { LanguageSwitcher } from '../common/LanguageSwitcher';
import { api } from '../../services/api';
import { formatImageUrl } from '../../utils/image';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { isHindi, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [searchText, setSearchText] = useState('');
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setProfileDropdownOpen(false);
      }
    };
    if (profileDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [profileDropdownOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const fetchNotifs = async () => {
      try {
        const data = await api.notifications.getAll();
        if (data.success) {
          setUnreadNotifications(data.unreadCount || 0);
        }
      } catch {
        // ignore transient network errors
      }
    };
    fetchNotifs();
  }, [location.pathname, user]);

  const navLinks = [
    { name: t('nav.home', 'Home'), path: '/' },
    { name: t('nav.courses', 'Courses'), path: '/courses' },
    { name: isHindi ? 'लाइव क्लास' : 'Live Classes', path: '/live-classes' },
    { name: t('nav.studyMaterials', 'Study Materials'), path: '/study-materials' },
    { name: isHindi ? 'NCERT 1–12' : 'NCERT 1–12', path: '/study-materials/ncert' },
    { name: t('nav.testSeries', 'Test Series'), path: '/test-series' },
    { name: t('nav.typingTest', 'Typing Test'), path: '/typing-test' },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const showMobileSearch = location.pathname === '/';

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchText.trim();
    if (!q) return;
    if (location.pathname.startsWith('/study-materials/ncert')) {
      navigate(`/study-materials/ncert?search=${encodeURIComponent(q)}`);
    } else if (location.pathname.startsWith('/study-materials')) {
      navigate(`/study-materials?search=${encodeURIComponent(q)}`);
    } else if (location.pathname.startsWith('/notifications')) {
      navigate(`/notifications?search=${encodeURIComponent(q)}`);
    } else {
      navigate(`/courses?search=${encodeURIComponent(q)}`);
    }
  };

  return (
    <header
      className={`sticky top-0 z-40 bg-white pt-safe transition-shadow duration-200 w-full border-b border-slate-200/90 ${
        scrolled ? 'shadow-[0_4px_20px_rgba(11,42,99,0.08)]' : 'shadow-[0_1px_4px_rgba(11,42,99,0.03)]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        {/* Top Row: Brand Logo + Desktop Nav + Compact Action Icons */}
        <div className="flex items-center justify-between h-14 sm:h-16 gap-2">
          <div className="flex items-center min-w-0">
            <Link to="/" className="flex items-center gap-2.5 min-w-0 shrink-0 group">
              <img
                src="/logo.png"
                alt="Lo Samajh Lo"
                className="w-9 h-9 sm:w-10 sm:h-10 min-w-[36px] aspect-square rounded-full object-cover border border-slate-200/90 shadow-xs shrink-0 group-hover:scale-105 transition-transform"
              />
              <div className="flex flex-col leading-none">
                <span className="font-black text-[15px] sm:text-lg tracking-tight text-[#0B2A63] whitespace-nowrap">
                  Lo <span className="text-[#DC2626]">Samajh</span> Lo
                </span>
                <span className="text-[9.5px] sm:text-[10px] font-bold text-slate-500 tracking-wide mt-0.5 whitespace-nowrap">
                  लो समझ लो • Study Hub
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 flex-shrink-0">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`whitespace-nowrap px-3 py-2 rounded-xl text-xs xl:text-sm font-semibold transition-all ${
                  isActive(link.path)
                    ? 'bg-[#0B2A63]/10 text-[#0B2A63] font-bold'
                    : 'text-slate-600 hover:text-[#0B2A63] hover:bg-slate-100/70'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Compact Right Actions */}
          <div className="flex items-center gap-1 sm:gap-1.5 flex-shrink-0">
            <LanguageSwitcher className="hidden lg:inline-flex flex-shrink-0" />

            <Link
              to="/cart"
              className="hidden lg:inline-flex relative items-center justify-center p-2 rounded-xl text-slate-700 hover:text-[#0B2A63] hover:bg-slate-100 transition active:scale-95 shrink-0"
              title="Cart"
            >
              <ShoppingBag className="w-[19px] h-[19px]" />
              {cartCount > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#6C63FF] text-white text-[9.5px] font-extrabold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            <Link
              to="/wishlist"
              className="hidden lg:inline-flex relative p-2 rounded-xl text-slate-700 hover:text-[#DC2626] hover:bg-red-50 transition active:scale-95"
              title="Wishlist"
            >
              <Heart className="w-[19px] h-[19px]" />
              {wishlistCount > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#DC2626] text-white text-[10px] font-extrabold flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              to="/notifications"
              className="relative inline-flex items-center justify-center w-9 h-9 sm:w-auto sm:h-auto sm:p-2 rounded-xl text-slate-700 hover:text-[#0B2A63] hover:bg-slate-100 transition active:scale-95 shrink-0"
              title="Notifications & Exam Dates"
            >
              <Bell className="w-[18px] h-[18px] sm:w-[19px] sm:h-[19px]" />
              {unreadNotifications > 0 && (
                <span className="absolute top-1 right-1 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#DC2626] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#DC2626]" />
                </span>
              )}
            </Link>

            {/* User Account / Login */}
            {user ? (
              <div ref={profileMenuRef} className="relative flex-shrink-0 hidden sm:block">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-xl border border-slate-200 hover:border-[#0B2A63]/40 bg-white text-xs font-bold text-slate-700 shadow-xs transition"
                  title={user.name}
                >
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#0B2A63] to-[#6C63FF] text-white font-bold flex items-center justify-center text-xs overflow-hidden">
                    {user.avatar_url || user.avatar ? (
                      <img
                        key={user.avatar_url || user.avatar || 'nav-avatar'}
                        src={formatImageUrl(user.avatar_url || user.avatar)}
                        alt={user.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      user.name.charAt(0).toUpperCase()
                    )}
                  </div>
                  <span className="max-w-[90px] truncate">{user.name.split(' ')[0]}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                      profileDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {profileDropdownOpen && (
                  <div
                    className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50"
                    onClick={() => setProfileDropdownOpen(false)}
                  >
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-[11px] text-slate-400 font-medium">Student Account</p>
                      <p className="text-xs font-bold text-slate-800 truncate">{user.email}</p>
                    </div>

                    <Link
                      to="/dashboard"
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <LayoutDashboard className="w-4 h-4 text-[#0B2A63]" />
                      {t('nav.dashboard', 'Student Dashboard')}
                    </Link>

                    <button
                      onClick={logout}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="w-4 h-4" />
                      {t('nav.logout', 'Sign Out')}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-1.5 flex-shrink-0">
                <Link
                  to="/login"
                  className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  {t('nav.login', 'Sign In')}
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-[#0B2A63] hover:bg-[#1D4ED8] flex items-center gap-1 shadow-xs"
                >
                  <UserIcon className="w-3.5 h-3.5" />
                  <span>{t('nav.register', 'Join')}</span>
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Zepto-Style Compact Search Bar on Mobile Home Screen Only */}
        {showMobileSearch && (
          <div className="lg:hidden pb-2.5">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-2 bg-[#F2F5FA] border border-slate-200/80 focus-within:border-[#6C63FF] focus-within:bg-white rounded-xl px-3 py-2 transition-colors"
            >
              <Search className="w-4 h-4 text-[#0B2A63] flex-shrink-0" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder={
                  isHindi
                    ? 'कोर्स, मॉक टेस्ट, NCERT या PDF खोजें...'
                    : 'Search courses, mocks, notes, NCERT...'
                }
                className="w-full bg-transparent text-xs text-slate-800 placeholder-slate-400 outline-none font-medium"
              />
              {searchText ? (
                <button
                  type="button"
                  onClick={() => setSearchText('')}
                  className="p-0.5 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : null}
              <button
                type="submit"
                className="px-2.5 py-1 rounded-lg bg-[#0B2A63] text-white text-[11px] font-bold flex-shrink-0 active:scale-95 transition-transform"
              >
                {isHindi ? 'खोजें' : 'Go'}
              </button>
            </form>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
