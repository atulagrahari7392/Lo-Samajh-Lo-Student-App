import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { api } from '../services/api';
import { useToast } from './ToastContext';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (credentials: any) => Promise<void>;
  register: (data: any) => Promise<any>;
  verifyOtpAndLogin: (email: string, otp: string) => Promise<any>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  updateUser: (patch: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const USER_CACHE_KEY = 'lsl_user';

function normalizeUserAvatar(u: any): User {
  if (!u) return u;
  const resolvedAvatar = u.avatar_url || u.avatar || null;
  return {
    ...u,
    avatar: resolvedAvatar,
    avatar_url: resolvedAvatar,
  };
}

function readCachedUser(): User | null {
  try {
    const token = localStorage.getItem('lsl_token');
    if (!token) return null;
    const raw = localStorage.getItem(USER_CACHE_KEY);
    if (!raw) return null;
    return normalizeUserAvatar(JSON.parse(raw) as User);
  } catch {
    return null;
  }
}

function writeCachedUser(nextUser: User | null) {
  try {
    if (nextUser) {
      localStorage.setItem(USER_CACHE_KEY, JSON.stringify(normalizeUserAvatar(nextUser)));
    } else {
      localStorage.removeItem(USER_CACHE_KEY);
    }
  } catch {
    // ignore storage quota errors
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => readCachedUser());
  const [token, setToken] = useState<string | null>(localStorage.getItem('lsl_token'));
  const [loading, setLoading] = useState<boolean>(true);
  const { success, error: toastError } = useToast();

  const refreshUser = async () => {
    const currentToken = localStorage.getItem('lsl_token');
    if (!currentToken) {
      setUser(null);
      writeCachedUser(null);
      setLoading(false);
      return;
    }

    try {
      const data = await api.auth.me();
      if (data.success && data.user) {
        const nextUser = normalizeUserAvatar(data.user);
        setUser(nextUser);
        writeCachedUser(nextUser);
      } else {
        logout();
      }
    } catch (err: any) {
      // Preserve session on transient server wake-up/network errors (status 0 / 502 / 503)
      if (err?.status === 401 || err?.status === 403) {
        logout();
      } else {
        console.warn('Could not refresh profile right now:', err?.message);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (credentials: any) => {
    try {
      const data = await api.auth.login(credentials);
      if (data.success && data.token) {
        localStorage.setItem('lsl_token', data.token);
        setToken(data.token);
        setUser(data.user);
        writeCachedUser(data.user);
        success(`Welcome back, ${data.user.name}!`);
      }
    } catch (err: any) {
      toastError(err.message || 'Login failed. Please check credentials.');
      throw err;
    }
  };

  const register = async (formData: any) => {
    try {
      const data = await api.auth.register(formData);
      if (data.success && data.token) {
        localStorage.setItem('lsl_token', data.token);
        setToken(data.token);
        setUser(data.user);
        writeCachedUser(data.user);
        success(`Account created successfully! Welcome, ${data.user.name}`);
      }
      return data;
    } catch (err: any) {
      toastError(err.message || 'Registration failed.');
      throw err;
    }
  };

  const verifyOtpAndLogin = async (email: string, otp: string) => {
    try {
      const data = await api.auth.verifyRegistrationOtp({ email, otp });
      if (data.success && data.token) {
        localStorage.setItem('lsl_token', data.token);
        setToken(data.token);
        setUser(data.user);
        writeCachedUser(data.user);
        success(data.message || `Welcome to Lo Samajh Lo, ${data.user.name}!`);
        return data;
      }
    } catch (err: any) {
      toastError(err.message || 'OTP verification failed.');
      throw err;
    }
  };

  const updateUser = (patch: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const merged = normalizeUserAvatar({ ...prev, ...patch });
      writeCachedUser(merged);
      return merged;
    });
  };

  const logout = () => {
    localStorage.removeItem('lsl_token');
    writeCachedUser(null);
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        verifyOtpAndLogin,
        logout,
        refreshUser,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
