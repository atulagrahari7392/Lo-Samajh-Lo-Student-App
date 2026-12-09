import React, { createContext, useContext, useEffect, useState } from 'react';

export type ThemeMode = 'light' | 'dark' | 'system';
export type FontSizePreference = 'small' | 'normal' | 'large';
export type VideoQualityPreference = 'auto' | '360p' | '480p' | '720p';

export interface NotificationPreferences {
  examAlerts: boolean;
  liveReminders: boolean;
  notesAndMocks: boolean;
}

interface AppSettingsState {
  themeMode: ThemeMode;
  fontSize: FontSizePreference;
  videoQuality: VideoQualityPreference;
  notifPreferences: NotificationPreferences;
}

interface AppSettingsContextValue extends AppSettingsState {
  resolvedTheme: 'light' | 'dark';
  setThemeMode: (mode: ThemeMode) => void;
  setFontSize: (size: FontSizePreference) => void;
  setVideoQuality: (quality: VideoQualityPreference) => void;
  toggleNotifPreference: (key: keyof NotificationPreferences) => void;
  clearAppCache: () => number;
}

const STORAGE_KEY = 'lsl_app_settings';
const PRESERVED_LOCAL_KEYS = new Set([
  'lsl_token',
  'lsl_user',
  'losamajhlo-language',
  STORAGE_KEY,
]);

const DEFAULT_SETTINGS: AppSettingsState = {
  themeMode: 'light',
  fontSize: 'normal',
  videoQuality: 'auto',
  notifPreferences: {
    examAlerts: true,
    liveReminders: true,
    notesAndMocks: true,
  },
};

const loadStoredSettings = (): AppSettingsState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      themeMode:
        parsed?.themeMode === 'dark' || parsed?.themeMode === 'system'
          ? parsed.themeMode
          : 'light',
      fontSize:
        parsed?.fontSize === 'small' || parsed?.fontSize === 'large'
          ? parsed.fontSize
          : 'normal',
      videoQuality:
        parsed?.videoQuality === '360p' ||
        parsed?.videoQuality === '480p' ||
        parsed?.videoQuality === '720p'
          ? parsed.videoQuality
          : 'auto',
      notifPreferences: {
        examAlerts: parsed?.notifPreferences?.examAlerts ?? true,
        liveReminders: parsed?.notifPreferences?.liveReminders ?? true,
        notesAndMocks: parsed?.notifPreferences?.notesAndMocks ?? true,
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
};

const AppSettingsContext = createContext<AppSettingsContextValue | undefined>(undefined);

export const AppSettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettingsState>(loadStoredSettings);
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const resolvedTheme: 'light' | 'dark' =
    settings.themeMode === 'system' ? (systemDark ? 'dark' : 'light') : settings.themeMode;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage quota errors
    }

    const root = document.documentElement;
    root.classList.toggle('lsl-dark', resolvedTheme === 'dark');
    root.classList.toggle('dark', resolvedTheme === 'dark');
    root.setAttribute('data-font-size', settings.fontSize);
    root.setAttribute('data-video-quality', settings.videoQuality);
  }, [settings, resolvedTheme]);

  const setThemeMode = (themeMode: ThemeMode) =>
    setSettings((prev) => ({ ...prev, themeMode }));

  const setFontSize = (fontSize: FontSizePreference) =>
    setSettings((prev) => ({ ...prev, fontSize }));

  const setVideoQuality = (videoQuality: VideoQualityPreference) =>
    setSettings((prev) => ({ ...prev, videoQuality }));

  const toggleNotifPreference = (key: keyof NotificationPreferences) =>
    setSettings((prev) => ({
      ...prev,
      notifPreferences: {
        ...prev.notifPreferences,
        [key]: !prev.notifPreferences[key],
      },
    }));

  const clearAppCache = (): number => {
    let removed = 0;
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && !PRESERVED_LOCAL_KEYS.has(key) && !key.startsWith('lsl_auth')) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((k) => {
        localStorage.removeItem(k);
        removed += 1;
      });
      if (typeof sessionStorage !== 'undefined') {
        removed += sessionStorage.length;
        sessionStorage.clear();
      }
    } catch {
      // ignore storage cleanup errors
    }
    return removed;
  };

  return (
    <AppSettingsContext.Provider
      value={{
        ...settings,
        resolvedTheme,
        setThemeMode,
        setFontSize,
        setVideoQuality,
        toggleNotifPreference,
        clearAppCache,
      }}
    >
      {children}
    </AppSettingsContext.Provider>
  );
};

export const useAppSettings = () => {
  const ctx = useContext(AppSettingsContext);
  if (!ctx) {
    throw new Error('useAppSettings must be used within AppSettingsProvider');
  }
  return ctx;
};
