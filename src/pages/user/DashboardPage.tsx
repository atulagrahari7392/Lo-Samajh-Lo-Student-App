import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  MapPin,
  Edit3,
  LogOut,
  ChevronRight,
  Heart,
  Bell,
  X,
  Share2,
  Globe,
  LogIn,
  UserPlus,
  Shield,
  FileText,
  Sun,
  Moon,
  Monitor,
  Type,
  Video,
  Trash2,
  ShoppingBag,
  Camera,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { useToast } from '../../context/ToastContext';
import { useLanguage } from '../../context/LanguageContext';
import { useAppSettings, ThemeMode, FontSizePreference, VideoQualityPreference } from '../../context/AppSettingsContext';
import { LanguageSwitcher } from '../../components/common/LanguageSwitcher';
import { Icon3D } from '../../components/common/Icon3D';
import { api } from '../../services/api';
import { Course, Order, TestAttempt } from '../../types';
import { formatImageUrl, handleImageError } from '../../utils/image';
import { ALL_INDIAN_STATES, getDistrictsForState, VALID_GENDERS } from '../../data/indiaGeography';

const ALLOWED_AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_AVATAR_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

function compressAvatarFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.onload = () => {
      const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawDataUrl) {
        reject(new Error('Invalid image file.'));
        return;
      }

      const img = new Image();
      img.onerror = () => {
        if (file.size <= 512 * 1024) {
          resolve(rawDataUrl);
        } else {
          reject(new Error('Could not process selected image.'));
        }
      };
      img.onload = () => {
        const maxSide = 320;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        // Compress to lightweight WebP/JPEG (~15-40 KB Base64 data URL)
        let compressed = canvas.toDataURL('image/webp', 0.75);
        if (!compressed.startsWith('data:image/webp')) {
          compressed = canvas.toDataURL('image/jpeg', 0.75);
        }
        if (compressed.length > 60000) {
          compressed = canvas.toDataURL('image/jpeg', 0.75);
        }
        if (compressed.length > 60000) {
          compressed = canvas.toDataURL('image/jpeg', 0.55);
        }
        resolve(compressed || rawDataUrl);
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export const DashboardPage: React.FC = () => {
  const { user, refreshUser, updateUser, logout } = useAuth();
  const { wishlistCount } = useWishlist();
  const navigate = useNavigate();
  const { success, error: toastError } = useToast();
  const { isHindi } = useLanguage();
  const {
    themeMode,
    fontSize,
    videoQuality,
    notifPreferences,
    setThemeMode,
    setFontSize,
    setVideoQuality,
    toggleNotifPreference,
    clearAppCache,
  } = useAppSettings();

  const [enrolledCourses, setEnrolledCourses] = useState<Course[]>([]);
  const [testAttempts, setTestAttempts] = useState<TestAttempt[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [appSettingsOpen, setAppSettingsOpen] = useState(false);
  const [ordersModalOpen, setOrdersModalOpen] = useState(false);

  // Settings form
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [state, setState] = useState(user?.state || '');
  const [district, setDistrict] = useState(user?.district || '');
  const [gender, setGender] = useState(user?.gender || 'Male');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const currentUserAvatar = user?.avatar_url || user?.avatar || null;
  const [avatarPreview, setAvatarPreview] = useState<string | null>(currentUserAvatar);
  const [avatarChanged, setAvatarChanged] = useState(false);
  const [processingAvatar, setProcessingAvatar] = useState(false);
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setState(user.state || '');
      setDistrict(user.district || '');
      setGender(user.gender || 'Male');
      if (!avatarChanged) {
        setAvatarPreview(user.avatar_url || user.avatar || null);
      }
    }
  }, [user, avatarChanged]);

  useEffect(() => {
    if (!editProfileOpen && !appSettingsOpen && !ordersModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [editProfileOpen, appSettingsOpen, ordersModalOpen]);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [ordersRes, attemptsRes, coursesRes] = await Promise.all([
          api.orders.getMyOrders(),
          api.tests.getMyAttempts(),
          api.courses.getAll(),
        ]);

        if (ordersRes.success) setOrders(ordersRes.orders || []);
        if (attemptsRes.success) setTestAttempts(attemptsRes.attempts || []);
        if (coursesRes.success) {
          const enrolled = (coursesRes.courses || []).filter((c: Course) => c.isEnrolled);
          setEnrolledCourses(enrolled);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      toastError(
        isHindi
          ? 'कृपया JPG, PNG या WebP फ़ोटो चुनें।'
          : 'Please choose a JPG, PNG, or WebP image.'
      );
      return;
    }

    if (file.size > MAX_AVATAR_FILE_BYTES) {
      toastError(
        isHindi
          ? 'फ़ोटो का आकार 5 MB से कम होना चाहिए।'
          : 'Profile picture must be smaller than 5 MB.'
      );
      return;
    }

    try {
      setProcessingAvatar(true);
      const compressedDataUrl = await compressAvatarFile(file);
      setAvatarPreview(compressedDataUrl);
      setAvatarChanged(true);
      setEditProfileOpen(true);
    } catch (err: any) {
      toastError(err?.message || 'Could not load selected photo.');
    } finally {
      setProcessingAvatar(false);
    }
  };

  const handleRemoveAvatar = () => {
    setAvatarPreview(null);
    setAvatarChanged(true);
  };

  const openEditProfileModal = () => {
    setAvatarPreview(user?.avatar_url || user?.avatar || null);
    setAvatarChanged(false);
    setEditProfileOpen(true);
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setUpdatingProfile(true);
      const payload: Record<string, any> = {
        name,
        phone,
        state: state || undefined,
        district: district || undefined,
        gender: gender || undefined,
        currentPassword: currentPassword || undefined,
        newPassword: newPassword || undefined,
      };
      if (avatarChanged) {
        const nextAvatarVal = avatarPreview || null;
        payload.avatar = nextAvatarVal;
        payload.avatar_url = nextAvatarVal;
      }

      const data = await api.auth.updateProfile(payload);

      if (data.success) {
        const returnedAvatar = data.user?.avatar_url ?? data.user?.avatar;
        let resolvedAvatar = avatarChanged
          ? returnedAvatar !== undefined
            ? returnedAvatar
            : avatarPreview ?? null
          : returnedAvatar ?? user?.avatar_url ?? user?.avatar ?? null;

        if (
          resolvedAvatar &&
          typeof resolvedAvatar === 'string' &&
          !resolvedAvatar.startsWith('data:')
        ) {
          const sep = resolvedAvatar.includes('?') ? '&' : '?';
          resolvedAvatar = `${resolvedAvatar.replace(/([?&])v=\d+/, '')}${sep}v=${Date.now()}`;
        }

        updateUser({
          ...(data.user || {}),
          name: data.user?.name ?? name,
          phone: data.user?.phone ?? phone,
          state: data.user?.state ?? (state || null),
          district: data.user?.district ?? (district || null),
          gender: data.user?.gender ?? (gender || null),
          avatar: resolvedAvatar,
          avatar_url: resolvedAvatar,
        });

        setAvatarPreview(resolvedAvatar);
        success('Profile updated successfully!');
        setCurrentPassword('');
        setNewPassword('');
        setAvatarChanged(false);
        setEditProfileOpen(false);
      }
    } catch (err: any) {
      toastError(err.message || 'Profile update failed.');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const handleClearCache = () => {
    const clearedKeys = clearAppCache();
    success(
      isHindi
        ? `ऐप कैश साफ़ हो गया (${clearedKeys} आइटम)। आपका लॉगिन सुरक्षित है।`
        : `App cache cleared (${clearedKeys} items). Your login session is safe.`
    );
  };

  const appSettingsModal =
    appSettingsOpen && typeof document !== 'undefined'
      ? createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setAppSettingsOpen(false)}
          >
      <div
        className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-2xl space-y-5 max-h-[88dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-extrabold text-base text-slate-900">
              {isHindi ? 'ऐप सेटिंग्स' : 'App Settings'}
            </h3>
            <p className="text-[11px] text-slate-500 font-medium">
              {isHindi ? 'थीम, नोटिफिकेशन और ऐप कंट्रोल' : 'Theme, preferences & app controls'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAppSettingsOpen(false)}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            aria-label="Close App Settings"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 1. App Theme (Appearance) */}
        <div className="space-y-2.5">
          <div className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
            {isHindi ? 'ऐप थीम (Appearance)' : 'App Theme (Appearance)'}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'light', label: isHindi ? 'लाइट' : 'Light', Icon: Sun },
                { id: 'dark', label: isHindi ? 'डार्क' : 'Dark', Icon: Moon },
                { id: 'system', label: isHindi ? 'सिस्टम' : 'System', Icon: Monitor },
              ] as { id: ThemeMode; label: string; Icon: React.ElementType }[]
            ).map(({ id, label, Icon }) => {
              const selected = themeMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setThemeMode(id)}
                  className={`py-2.5 px-3 rounded-2xl border text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                    selected
                      ? 'border-[#0B2A63] bg-indigo-50 text-[#0B2A63] shadow-sm'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Notification Preferences */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800 uppercase tracking-wider">
            <Bell className="w-3.5 h-3.5 text-[#0B2A63]" />
            <span>{isHindi ? 'नोटिफिकेशन प्राथमिकताएं' : 'Notification Preferences'}</span>
          </div>
          <div className="rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden bg-slate-50/50">
            {(
              [
                {
                  key: 'examAlerts',
                  title: isHindi ? 'परीक्षा व वैकेंसी अलर्ट' : 'Exam & Vacancy Alerts',
                  desc: isHindi ? 'फॉर्म डेट, एडमिट कार्ड और रिजल्ट' : 'Application dates, admit cards & results',
                },
                {
                  key: 'liveReminders',
                  title: isHindi ? 'लाइव क्लास रिमाइंडर' : 'Live Class Reminders',
                  desc: isHindi ? 'क्लास शुरू होने से पहले सूचना' : 'Alerts before scheduled live classes',
                },
                {
                  key: 'notesAndMocks',
                  title: isHindi ? 'नए नोट्स व मॉक टेस्ट' : 'New Notes & Mock Tests',
                  desc: isHindi ? 'नई पीडीएफ और टेस्ट अपलोड' : 'Fresh study PDFs & CBT test uploads',
                },
              ] as const
            ).map((item) => {
              const enabled = notifPreferences[item.key];
              return (
                <div
                  key={item.key}
                  className="p-3.5 flex items-center justify-between gap-3 bg-white"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-slate-900">{item.title}</div>
                    <div className="text-[11px] text-slate-500">{item.desc}</div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    onClick={() => toggleNotifPreference(item.key)}
                    className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
                      enabled ? 'bg-[#0B2A63]' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                        enabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. Reading & Study Comfort */}
        <div className="space-y-3">
          <div className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
            {isHindi ? 'पढ़ाई और रीडिंग कम्फर्ट' : 'Reading & Study Comfort'}
          </div>

          <div className="p-3.5 rounded-2xl border border-slate-200 bg-white space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900">
              <Type className="w-3.5 h-3.5 text-[#0B2A63]" />
              <span>{isHindi ? 'फ़ॉन्ट / टेक्स्ट साइज' : 'Text / Font Size'}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'small', label: isHindi ? 'छोटा' : 'Small' },
                  { id: 'normal', label: isHindi ? 'सामान्य' : 'Normal' },
                  { id: 'large', label: isHindi ? 'बड़ा' : 'Large' },
                ] as { id: FontSizePreference; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFontSize(opt.id)}
                  className={`py-2 rounded-xl border text-xs font-extrabold transition ${
                    fontSize === opt.id
                      ? 'border-[#0B2A63] bg-indigo-50 text-[#0B2A63]'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl border border-slate-200 bg-white space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900">
              <Video className="w-3.5 h-3.5 text-[#0B2A63]" />
              <span>{isHindi ? 'वीडियो क्वालिटी व डेटा सेवर' : 'Default Video Quality / Data Saver'}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'auto', label: 'Auto (Recommended)' },
                  { id: '360p', label: 'Data Saver 360p' },
                  { id: '480p', label: 'Standard 480p' },
                  { id: '720p', label: 'HD 720p' },
                ] as { id: VideoQualityPreference; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setVideoQuality(opt.id)}
                  className={`py-2 px-2.5 rounded-xl border text-[11px] font-extrabold transition text-center ${
                    videoQuality === opt.id
                      ? 'border-[#0B2A63] bg-indigo-50 text-[#0B2A63]'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 4. Storage & Maintenance */}
        <div className="space-y-3 pt-1">
          <div className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
            {isHindi ? 'स्टोरेज व मेंटेनेंस' : 'Storage & Maintenance'}
          </div>
          <button
            type="button"
            onClick={handleClearCache}
            className="w-full py-3 px-4 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-extrabold flex items-center justify-center gap-2 transition active:scale-[0.99]"
          >
            <Trash2 className="w-4 h-4 text-[#DC2626]" />
            <span>{isHindi ? 'ऐप कैश साफ़ करें' : 'Clear App Cache'}</span>
          </button>

          <p className="text-center text-[11px] font-semibold text-slate-400 pt-1">
            Lo Samajh Lo v1.0.10
          </p>
        </div>
      </div>
    </div>,
          document.body
        )
      : null;

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
        <div className="rounded-3xl bg-slate-900 p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/10 animate-pulse shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-6 bg-white/15 rounded-lg w-44 animate-pulse" />
              <div className="h-3.5 bg-white/10 rounded-lg w-56 animate-pulse" />
              <div className="h-4 bg-white/10 rounded-lg w-36 animate-pulse" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 rounded-2xl bg-white/10 animate-pulse" />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-14 rounded-2xl shimmer-box" />
          ))}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="zepto-card p-4 space-y-3">
              <div className="aspect-video shimmer-box" />
              <div className="h-4 shimmer-box w-4/5" />
              <div className="h-9 shimmer-box rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-5">
        {/* Guest Profile Card with Login / Sign Up */}
        <div className="zepto-card bg-gradient-to-br from-white via-[#F8FAFF] to-indigo-50/40 rounded-3xl p-5 sm:p-7 space-y-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-indigo-50 border-2 border-white shadow-sm flex items-center justify-center shrink-0 overflow-hidden">
              <Icon3D name="profile-avatar" alt="Guest Student" className="w-full h-full object-cover" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900">
                {isHindi ? 'लो समझ लो में स्वागत है!' : 'Welcome to Lo Samajh Lo!'}
              </h1>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                {isHindi
                  ? 'अपने कोर्स, मॉक टेस्ट स्कोर व बुकमार्क सेव करने के लिए लॉग इन करें'
                  : 'Sign in or create an account to save your courses, mock scores & bookmarks'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Link
              to="/login"
              className="py-3 px-4 rounded-2xl bg-[#0B2A63] hover:bg-[#081f4b] text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-sm transition active:scale-[0.98]"
            >
              <LogIn className="w-4 h-4" />
              <span>{isHindi ? 'लॉग इन' : 'Sign In'}</span>
            </Link>
            <Link
              to="/register"
              className="py-3 px-4 rounded-2xl bg-indigo-50 hover:bg-indigo-100 text-[#0B2A63] border border-indigo-200/80 font-extrabold text-xs flex items-center justify-center gap-2 transition active:scale-[0.98]"
            >
              <UserPlus className="w-4 h-4" />
              <span>{isHindi ? 'खाता बनाएं' : 'Sign Up'}</span>
            </Link>
          </div>
        </div>

        {/* Merged Profile Utilities: Language, Wishlist, Notifications, Social Media & Support */}
        <div className="space-y-2.5">
          <h2 className="text-base font-black text-slate-900 tracking-tight px-0.5">
            {isHindi ? 'सेटिंग्स और विकल्प' : 'Preferences & Quick Links'}
          </h2>
          <div className="zepto-card overflow-hidden divide-y divide-slate-100">
            <div className="bg-white p-3.5 sm:p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-[#0B2A63] flex items-center justify-center shrink-0">
                  <Globe className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                    {isHindi ? 'ऐप की भाषा' : 'App Language'}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">Hindi / English switch</div>
                </div>
              </div>
              <LanguageSwitcher variant="compact" />
            </div>

            <Link
              to="/wishlist"
              className="bg-white hover:bg-slate-50/80 p-3.5 sm:p-4 flex items-center justify-between gap-3 transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-rose-50 text-[#DC2626] flex items-center justify-center shrink-0">
                  <Heart className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                    {isHindi ? 'पसंदीदा कोर्स (Wishlist)' : 'Wishlist'}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">Saved courses & batches</div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {wishlistCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-50 text-[#DC2626] text-[10px] font-black">
                    {wishlistCount}
                  </span>
                )}
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </div>
            </Link>

            <Link
              to="/notifications"
              className="bg-white hover:bg-slate-50/80 p-3.5 sm:p-4 flex items-center justify-between gap-3 transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon3D name="alerts" alt="Notifications" className="w-9 h-9 object-contain shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                    {isHindi ? 'सूचनाएं व परीक्षा अपडेट्स' : 'Notifications & Exam Alerts'}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">Class schedule & exam dates</div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </Link>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('lsl:open-social-sheet'))}
              className="w-full bg-white hover:bg-slate-50/80 p-3.5 sm:p-4 flex items-center justify-between gap-3 text-left transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#0B2A63] flex items-center justify-center shrink-0">
                  <Share2 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                    {isHindi ? 'सोशल मीडिया व सहायता' : 'Social Media & Support'}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">WhatsApp, YouTube, Telegram & Instagram</div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => setAppSettingsOpen(true)}
              className="w-full bg-white hover:bg-slate-50/80 p-3.5 sm:p-4 flex items-center justify-between gap-3 text-left transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon3D name="settings-gear" alt="Settings" className="w-9 h-9 object-contain shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                    {isHindi ? 'ऐप सेटिंग्स' : 'App Settings'}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {isHindi ? 'थीम, नोटिफिकेशन और ऐप कंट्रोल' : 'Theme, preferences & app controls'}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>

            <Link
              to="/privacy"
              className="bg-white hover:bg-slate-50/80 p-3.5 sm:p-4 flex items-center justify-between gap-3 transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                  <Shield className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                    {isHindi ? 'गोपनीयता नीति' : 'Privacy Policy'}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">How your data is protected</div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </Link>

            <Link
              to="/terms"
              className="bg-white hover:bg-slate-50/80 p-3.5 sm:p-4 flex items-center justify-between gap-3 transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                    {isHindi ? 'नियम व शर्तें' : 'Terms & Conditions'}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">Platform usage & enrollment rules</div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </Link>
          </div>
        </div>
        {appSettingsModal}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 sm:space-y-8">
      {/* Hidden File Input for Profile Picture (DP) Upload */}
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleAvatarFileChange}
        className="hidden"
      />

      {/* 1. Soft White Profile Header Card */}
      <div className="zepto-card bg-gradient-to-br from-white via-[#F8FAFF] to-indigo-50/40 rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
            <div className="relative shrink-0">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-indigo-50 border-2 border-white shadow-sm flex items-center justify-center overflow-hidden">
                {currentUserAvatar ? (
                  <img
                    key={currentUserAvatar}
                    src={formatImageUrl(currentUserAvatar)}
                    alt={user?.name || 'Student'}
                    className="w-full h-full object-cover"
                    onError={handleImageError('/icons/3d/profile-avatar.svg')}
                  />
                ) : (
                  <Icon3D
                    name="profile-avatar"
                    alt={user?.name || 'Student'}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  openEditProfileModal();
                  avatarInputRef.current?.click();
                }}
                className="absolute -bottom-0.5 -right-0.5 w-7 h-7 rounded-full bg-[#0B2A63] hover:bg-[#6C63FF] text-white border-2 border-white shadow-md flex items-center justify-center transition active:scale-95"
                title={isHindi ? 'प्रोफ़ाइल फोटो बदलें' : 'Change Profile Photo'}
                aria-label="Change Profile Photo"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 truncate">
                {user?.name || 'Student'}
              </h1>
              <p className="text-xs text-slate-500 font-medium mt-0.5 truncate">{user?.email}</p>
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#0B2A63] border border-indigo-100">
                  Active Aspirant
                </span>
                {user?.emailVerified && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Verified</span>
                  </span>
                )}
                {user?.state && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                    <MapPin className="w-3 h-3 shrink-0 text-[#0B2A63]" />
                    <span className="truncate max-w-[160px]">{user.district ? `${user.district}, ` : ''}{user.state}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={openEditProfileModal}
            className="self-start sm:self-center inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-50 hover:bg-[#0B2A63] text-[#0B2A63] hover:text-white border border-indigo-100 text-xs font-extrabold transition shrink-0"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{isHindi ? 'प्रोफ़ाइल संपादित करें' : 'Edit Profile'}</span>
          </button>
        </div>
      </div>

      {/* 2. Soft Elevated 3D Stat Cards */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        <Link
          to="/my-courses"
          className="soft-3d-tile p-3.5 sm:p-5 flex flex-col items-center justify-center text-center gap-1.5"
        >
          <Icon3D name="courses" alt="Courses" className="w-9 h-9 sm:w-11 sm:h-11 object-contain" />
          <p className="text-lg sm:text-2xl font-black text-slate-900 leading-none">{enrolledCourses.length}</p>
          <span className="text-[11px] text-slate-500 font-bold">
            {isHindi ? 'कोर्स' : 'Courses'}
          </span>
        </Link>

        <Link
          to="/my-tests"
          className="soft-3d-tile p-3.5 sm:p-5 flex flex-col items-center justify-center text-center gap-1.5"
        >
          <Icon3D name="stats-chart" alt="Tests Taken" className="w-9 h-9 sm:w-11 sm:h-11 object-contain" />
          <p className="text-lg sm:text-2xl font-black text-[#0B2A63] leading-none">{testAttempts.length}</p>
          <span className="text-[11px] text-slate-500 font-bold">
            {isHindi ? 'टेस्ट दिए' : 'Tests Taken'}
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setOrdersModalOpen(true)}
          className="soft-3d-tile p-3.5 sm:p-5 flex flex-col items-center justify-center text-center gap-1.5"
        >
          <Icon3D name="trophy" alt="Orders" className="w-9 h-9 sm:w-11 sm:h-11 object-contain" />
          <p className="text-lg sm:text-2xl font-black text-[#6C63FF] leading-none">{orders.length}</p>
          <span className="text-[11px] text-slate-500 font-bold">
            {isHindi ? 'ऑर्डर' : 'Orders'}
          </span>
        </button>
      </div>

      {/* 3. Activity & Quick Actions (Soft Grouped List + 3D Icons) */}
      <div className="space-y-3">
        <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight px-0.5">
          {isHindi ? 'गतिविधि और त्वरित विकल्प' : 'Activity & Quick Actions'}
        </h2>

        <div className="zepto-card overflow-hidden divide-y divide-slate-100 grid grid-cols-1 lg:grid-cols-2 lg:divide-y-0 lg:gap-px lg:bg-slate-100">
          <Link
            to="/my-courses"
            className="bg-white hover:bg-slate-50/80 p-3.5 sm:p-4 flex items-center justify-between gap-3 text-left transition active:scale-[0.99]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Icon3D name="courses" alt="My Courses" className="w-9 h-9 object-contain shrink-0" />
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                  {isHindi ? 'मेरे कोर्स' : 'My Courses'}
                </div>
                <div className="text-[11px] text-slate-500 truncate">Access enrolled video batches</div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-[#0B2A63] text-[10px] font-black">
                {enrolledCourses.length}
              </span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </div>
          </Link>

          <Link
            to="/my-tests"
            className="bg-white hover:bg-slate-50/80 p-3.5 sm:p-4 flex items-center justify-between gap-3 text-left transition active:scale-[0.99]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Icon3D name="checklist" alt="My Tests" className="w-9 h-9 object-contain shrink-0" />
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                  {isHindi ? 'मेरे मॉक टेस्ट' : 'My Tests & Scores'}
                </div>
                <div className="text-[11px] text-slate-500 truncate">Review solutions & rankings</div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="px-2 py-0.5 rounded-full bg-rose-50 text-[#DC2626] text-[10px] font-black">
                {testAttempts.length}
              </span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </div>
          </Link>

          <Link
            to="/study-materials"
            className="bg-white hover:bg-slate-50/80 p-3.5 sm:p-4 flex items-center justify-between gap-3 text-left transition active:scale-[0.99]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Icon3D name="downloads" alt="Study Notes" className="w-9 h-9 object-contain shrink-0" />
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                  {isHindi ? 'डाउनलोडेड व फ्री नोट्स' : 'Notes & NCERT PDFs'}
                </div>
                <div className="text-[11px] text-slate-500 truncate">Handwritten notes, PYQs & NCERT</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </Link>

          <Link
            to="/saved-library"
            className="bg-white hover:bg-slate-50/80 p-3.5 sm:p-4 flex items-center justify-between gap-3 text-left transition active:scale-[0.99]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Icon3D name="bookmarks" alt="Bookmarks" className="w-9 h-9 object-contain shrink-0" />
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                  {isHindi ? 'बुकमार्क की गई सामग्री' : 'Bookmarks & Saved Library'}
                </div>
                <div className="text-[11px] text-slate-500 truncate">Your saved revision PDFs</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </Link>

          <div className="bg-white p-3.5 sm:p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-[#0B2A63] flex items-center justify-center shrink-0">
                <Globe className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                  {isHindi ? 'ऐप की भाषा' : 'App Language'}
                </div>
                <div className="text-[11px] text-slate-500 truncate">Hindi / English switch</div>
              </div>
            </div>
            <LanguageSwitcher variant="compact" />
          </div>

          <Link
            to="/wishlist"
            className="bg-white hover:bg-slate-50/80 p-3.5 sm:p-4 flex items-center justify-between gap-3 text-left transition active:scale-[0.99]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-rose-50 text-[#DC2626] flex items-center justify-center shrink-0">
                <Heart className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                  {isHindi ? 'पसंदीदा कोर्स (Wishlist)' : 'Wishlist'}
                </div>
                <div className="text-[11px] text-slate-500 truncate">Saved courses & batches</div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {wishlistCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-rose-50 text-[#DC2626] text-[10px] font-black">
                  {wishlistCount}
                </span>
              )}
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </div>
          </Link>

          <Link
            to="/notifications"
            className="bg-white hover:bg-slate-50/80 p-3.5 sm:p-4 flex items-center justify-between gap-3 text-left transition active:scale-[0.99]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Icon3D name="alerts" alt="Notifications" className="w-9 h-9 object-contain shrink-0" />
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                  {isHindi ? 'सूचनाएं व परीक्षा अपडेट्स' : 'Notifications & Exam Alerts'}
                </div>
                <div className="text-[11px] text-slate-500 truncate">Class schedule & exam dates</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </Link>

          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('lsl:open-social-sheet'))}
            className="bg-white hover:bg-slate-50/80 p-3.5 sm:p-4 flex items-center justify-between gap-3 text-left transition active:scale-[0.99]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#0B2A63] flex items-center justify-center shrink-0">
                <Share2 className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                  {isHindi ? 'सोशल मीडिया व कम्युनिटी' : 'Social Media & Community'}
                </div>
                <div className="text-[11px] text-slate-500 truncate">YouTube, Telegram, WhatsApp & more</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => setAppSettingsOpen(true)}
            className="bg-white hover:bg-slate-50/80 p-3.5 sm:p-4 flex items-center justify-between gap-3 text-left transition active:scale-[0.99]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Icon3D name="settings-gear" alt="Settings" className="w-9 h-9 object-contain shrink-0" />
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                  {isHindi ? 'ऐप सेटिंग्स' : 'App Settings'}
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  {isHindi ? 'थीम, नोटिफिकेशन और ऐप कंट्रोल' : 'Theme, preferences & app controls'}
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </button>

          <a
            href="https://wa.me/917392040017?text=Hello%20Lo%20Samajh%20Lo%20Team%2C%20I%20need%20help"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white hover:bg-slate-50/80 p-3.5 sm:p-4 flex items-center justify-between gap-3 text-left transition active:scale-[0.99]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Icon3D name="help-chat" alt="Help & Support" className="w-9 h-9 object-contain shrink-0" />
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                  {isHindi ? 'सहायता और सपोर्ट' : 'Help & Support'}
                </div>
                <div className="text-[11px] text-slate-500 truncate">24x7 WhatsApp student helpline</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </a>

          <Link
            to="/privacy"
            className="bg-white hover:bg-slate-50/80 p-3.5 sm:p-4 flex items-center justify-between gap-3 text-left transition active:scale-[0.99]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                <Shield className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                  {isHindi ? 'गोपनीयता नीति' : 'Privacy Policy'}
                </div>
                <div className="text-[11px] text-slate-500 truncate">How your data is protected</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </Link>

          <Link
            to="/terms"
            className="bg-white hover:bg-slate-50/80 p-3.5 sm:p-4 flex items-center justify-between gap-3 text-left transition active:scale-[0.99]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                  {isHindi ? 'नियम व शर्तें' : 'Terms & Conditions'}
                </div>
                <div className="text-[11px] text-slate-500 truncate">Platform usage & enrollment rules</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="bg-white hover:bg-rose-50/70 p-3.5 sm:p-4 flex items-center justify-between gap-3 text-left transition active:scale-[0.99] lg:col-span-2"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-rose-50 text-[#DC2626] flex items-center justify-center shrink-0">
                <LogOut className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-extrabold text-[#DC2626]">
                  {isHindi ? 'लॉग आउट' : 'Logout'}
                </div>
                <div className="text-[11px] text-slate-500 truncate">Sign out of your account</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-rose-400 shrink-0" />
          </button>
        </div>
      </div>

      {/* Order History Modal (Triggered from Orders stat card) */}
      {ordersModalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setOrdersModalOpen(false)}
          >
          <div
            className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-2xl space-y-4 max-h-[85dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#6C63FF]" />
                <h3 className="font-extrabold text-base text-slate-900">
                  {isHindi ? 'ऑर्डर और रसीद इतिहास' : 'Order History & Invoices'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOrdersModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {orders.length > 0 ? (
              <div className="space-y-3">
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="p-4 rounded-2xl border border-slate-200 flex items-start justify-between gap-3 bg-slate-50/40"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-xs text-slate-900">
                          Order #{ord.orderNumber}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-emerald-100 text-emerald-800">
                          {ord.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {new Date(ord.createdAt).toLocaleDateString()} • {ord.paymentProvider}
                      </p>
                      <div className="text-xs text-slate-700 font-medium pt-0.5">
                        {ord.items?.map((item, idx) => (
                          <span key={item.id}>
                            {item.course?.title}
                            {idx < ord.items.length - 1 ? ', ' : ''}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-base font-black text-slate-900">₹{ord.totalAmount}</span>
                      {ord.discount > 0 && (
                        <p className="text-[10px] text-emerald-600 font-semibold">
                          -₹{ord.discount}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center space-y-2">
                <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-xs font-semibold text-slate-500">
                  {isHindi ? 'अभी तक कोई ऑर्डर नहीं मिला।' : 'No order transactions found.'}
                </p>
              </div>
            )}
          </div>
        </div>,
          document.body
        )}

      {/* Edit Profile Modal (Portal + Sticky Header/Footer above Bottom Nav & FAB) */}
      {editProfileOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setEditProfileOpen(false)}
          >
            <div
              className="w-full max-w-md max-h-[88dvh] flex flex-col bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Sticky Modal Header */}
              <div className="shrink-0 flex items-center justify-between border-b border-slate-100 px-5 py-3.5 bg-white">
                <h3 className="font-extrabold text-base sm:text-lg text-slate-900">
                  Edit Profile Details
                </h3>
                <button
                  type="button"
                  onClick={() => setEditProfileOpen(false)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form
                onSubmit={handleUpdateProfile}
                className="flex flex-col flex-1 min-h-0 overflow-hidden"
              >
                {/* Scrollable Form Body */}
                <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-4 space-y-4">
                {/* Profile Picture (DP) Upload / Preview */}
                <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80">
                  <div className="relative shrink-0">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-indigo-50 border-2 border-white shadow-sm overflow-hidden flex items-center justify-center">
                      {avatarPreview ? (
                        <img
                          key={avatarPreview}
                          src={formatImageUrl(avatarPreview)}
                          alt={name || 'Profile Preview'}
                          className="w-full h-full object-cover"
                          onError={handleImageError('/icons/3d/profile-avatar.svg')}
                        />
                      ) : (
                        <Icon3D
                          name="profile-avatar"
                          alt="Profile Preview"
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => avatarInputRef.current?.click()}
                      disabled={processingAvatar}
                      className="absolute -bottom-0.5 -right-0.5 w-7 h-7 rounded-full bg-[#6C63FF] hover:bg-[#564ec9] text-white border-2 border-white shadow flex items-center justify-center transition active:scale-95 disabled:opacity-50"
                      title={isHindi ? 'फोटो चुनें' : 'Upload Photo'}
                      aria-label="Upload profile photo"
                    >
                      <Camera className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="text-xs font-extrabold text-slate-900">
                      {isHindi ? 'प्रोफ़ाइल फोटो (DP)' : 'Profile Picture'}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => avatarInputRef.current?.click()}
                        disabled={processingAvatar}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-indigo-50 text-[#0B2A63] border border-slate-200 hover:border-indigo-200 text-xs font-bold shadow-2xs transition active:scale-95 disabled:opacity-50"
                      >
                        <Camera className="w-3.5 h-3.5 text-[#6C63FF]" />
                        <span>
                          {processingAvatar
                            ? isHindi
                              ? 'प्रोसेस हो रहा है...'
                              : 'Processing...'
                            : isHindi
                              ? 'फोटो बदलें'
                              : 'Change Photo'}
                        </span>
                      </button>
                      {avatarPreview && (
                        <button
                          type="button"
                          onClick={handleRemoveAvatar}
                          className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-rose-600 hover:bg-rose-50 transition"
                        >
                          {isHindi ? 'हटाएं' : 'Remove'}
                        </button>
                      )}
                    </div>
                    <p className="text-[10.5px] text-slate-400">
                      JPG, PNG or WebP • Max 5 MB
                    </p>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-[#6C63FF]"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Mobile Number</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-[#6C63FF]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">State / UT</label>
                    <select
                      value={state}
                      onChange={(e) => {
                        setState(e.target.value);
                        setDistrict('');
                      }}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#6C63FF] bg-white cursor-pointer"
                    >
                      <option value="">Select State</option>
                      {ALL_INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">District</label>
                    <select
                      value={district}
                      disabled={!state}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#6C63FF] bg-white cursor-pointer disabled:opacity-50"
                    >
                      <option value="">{state ? 'Select District' : 'First Select State'}</option>
                      {state && getDistrictsForState(state).map((dst) => (
                        <option key={dst} value={dst}>{dst}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Gender</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {VALID_GENDERS.map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setGender(g)}
                        className={`py-2 px-2.5 rounded-xl border text-xs font-bold transition-all text-center ${
                          gender === g
                            ? 'border-[#6C63FF] bg-[#6C63FF]/10 text-[#6C63FF]'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider">
                    Change Password (Optional)
                  </h4>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600">Current Password</label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter current password"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#6C63FF]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600">New Password</label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#6C63FF]"
                    />
                  </div>
                </div>
              </div>

              {/* Sticky Modal Footer */}
              <div
                className="shrink-0 border-t border-slate-100 bg-white px-5 py-3.5 flex items-center gap-3"
                style={{ paddingBottom: 'max(14px, env(safe-area-inset-bottom))' }}
              >
                <button
                  type="button"
                  onClick={() => setEditProfileOpen(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingProfile || processingAvatar}
                  className="flex-1 px-5 py-2.5 rounded-xl bg-[#6C63FF] hover:bg-[#564ec9] text-white font-bold text-xs shadow transition-all disabled:opacity-50"
                >
                  {updatingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>,
          document.body
        )}

      {/* App Settings Modal */}
      {appSettingsModal}
    </div>
  );
};

export default DashboardPage;
