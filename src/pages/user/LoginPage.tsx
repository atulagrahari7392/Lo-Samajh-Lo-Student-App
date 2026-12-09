import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Lock,
  Mail,
  ArrowRight,
  Eye,
  EyeOff,
  User,
  Phone,
  GraduationCap,
  BookOpen,
  AlertCircle,
  CheckCircle,
  KeyRound,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';

export const LoginPage: React.FC = () => {
  const { isHindi, t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const { login } = useAuth();

  useEffect(() => {
    if (searchParams.get('mode') === 'register') {
      navigate('/register', { replace: true });
    }
  }, [searchParams, navigate]);

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Status & errors
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Forgot Password Modal state
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotStep, setForgotStep] = useState<'email' | 'otp' | 'success'>('email');
  const [forgotOtp, setForgotOtp] = useState('');
  const [forgotNewPass, setForgotNewPass] = useState('');
  const [forgotConfirmPass, setForgotConfirmPass] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState('');
  const [forgotMessage, setForgotMessage] = useState('');

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      setLoading(true);
      await login({ email: loginEmail, password: loginPassword });
      navigate('/');
    } catch (err: any) {
      if (err.data?.code === 'EMAIL_NOT_VERIFIED') {
        setErrorMsg(
          err.data.message ||
            'Your email is not verified yet. Please complete registration verification.'
        );
      } else {
        setErrorMsg(err.message || 'Invalid email or password');
      }
    } finally {
      setLoading(false);
    }
  };


  const handleSendForgotOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError('');
    try {
      setForgotLoading(true);
      const res = await api.auth.sendForgotPasswordOtp(forgotEmail);
      if (res.success) {
        setForgotMessage(res.message);
        setForgotStep('otp');
      }
    } catch (err: any) {
      setForgotError(err.message || 'Failed to send OTP.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleVerifyForgotReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError('');
    if (forgotNewPass !== forgotConfirmPass) {
      setForgotError('New passwords do not match.');
      return;
    }
    try {
      setForgotLoading(true);
      const res = await api.auth.verifyResetPassword({
        email: forgotEmail,
        otp: forgotOtp,
        newPassword: forgotNewPass,
        confirmPassword: forgotConfirmPass,
      });
      if (res.success) {
        setForgotStep('success');
      }
    } catch (err: any) {
      setForgotError(err.message || 'Verification failed. Please check the code.');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100dvh-140px)] flex flex-col items-center py-6 sm:py-10 px-4 sm:px-6 bg-[#F8FAFC]">
      <div className="my-auto max-w-md w-full bg-white rounded-3xl border border-[#e6ebf5] shadow-[0_14px_38px_-12px_rgba(11,42,99,0.12)] p-6 sm:p-7 space-y-5">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-block group">
            <img
              src="/logo.png"
              alt="Lo Samajh Lo"
              className="h-20 w-20 sm:h-24 sm:w-24 aspect-square rounded-full object-cover border-2 border-[#e6ebf5] shadow-sm mx-auto group-hover:scale-105 transition-transform duration-200"
            />
          </Link>
          <div className="space-y-0.5">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Welcome Back!
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              Login to continue your Sarkari Exam preparation
            </p>
          </div>
        </div>

        {/* Compact Mode Tabs */}
        <div className="flex rounded-2xl bg-[#F3F5FA] p-1.5 text-xs font-bold border border-slate-200/60">
          <button
            type="button"
            className="flex-1 py-2 rounded-xl transition-all bg-white text-[#0B2A63] shadow-xs text-center font-bold"
          >
            {t('nav.login', isHindi ? 'लॉग इन' : 'Sign In')}
          </button>
          <Link
            to="/register"
            className="flex-1 py-2 rounded-xl transition-all text-slate-600 hover:text-slate-900 text-center flex items-center justify-center font-bold"
          >
            {t('nav.register', isHindi ? 'खाता बनाएं' : 'Sign Up')}
          </Link>
        </div>

        {errorMsg && (
          <div className="py-2.5 px-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 text-center animate-shake">
            {errorMsg}
          </div>
        )}

        {/* ================= LOGIN FORM ================= */}
        <form onSubmit={handleLoginSubmit} className="space-y-3.5">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Email Address / User ID</label>
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl border border-slate-200/80 focus-within:bg-white focus-within:border-[#0B2A63] focus-within:ring-2 focus-within:ring-[#0B2A63]/10 bg-[#F4F6FA] transition">
              <Mail className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="student@example.com / teacher@gmail.com"
                className="w-full min-w-0 bg-transparent text-xs text-slate-800 outline-none font-medium"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-700">Password</label>
              <button
                type="button"
                onClick={() => {
                  setForgotEmail(loginEmail);
                  setForgotModalOpen(true);
                  setForgotStep('email');
                  setForgotError('');
                }}
                className="text-[11px] text-[#0B2A63] font-semibold hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl border border-slate-200/80 focus-within:bg-white focus-within:border-[#0B2A63] focus-within:ring-2 focus-within:ring-[#0B2A63]/10 bg-[#F4F6FA] transition">
              <Lock className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full min-w-0 bg-transparent text-xs text-slate-800 outline-none"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-2xl bg-[#0B2A63] hover:bg-[#081f4b] text-white font-extrabold text-xs shadow-md shadow-[#0B2A63]/20 transition-all hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <span>{loading ? 'Signing in...' : 'Sign In to Lo Samajh Lo'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center pt-2 border-t border-slate-100">
          <p className="text-xs text-slate-500">
            {t('auth.noAccount', 'New to Lo Samajh Lo?')}{' '}
            <Link
              to="/register"
              className="font-bold text-[#0B2A63] hover:underline"
            >
              {t('nav.register', isHindi ? 'खाता बनाएं' : 'Create Student Account')}
            </Link>
          </p>
        </div>
      </div>

      {/* ================= FORGOT PASSWORD MODAL ================= */}
      {forgotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200 relative">
            <button
              onClick={() => setForgotModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-[#0B2A63]/10 text-[#0B2A63] mx-auto flex items-center justify-center">
                <KeyRound className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Reset Password</h3>
              <p className="text-xs text-slate-500">
                Securely reset your password using Gmail 6-digit OTP verification
              </p>
            </div>

            {forgotError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 text-center">
                {forgotError}
              </div>
            )}

            {forgotStep === 'email' && (
              <form onSubmit={handleSendForgotOtp} className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Enter Registered Email</label>
                  <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200 focus-within:border-[#0B2A63] bg-slate-50/50">
                    <Mail className="w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="teacher@gmail.com / student@example.com"
                      className="w-full bg-transparent text-xs text-slate-800 outline-none"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="w-full py-2.5 rounded-xl bg-[#0B2A63] hover:bg-[#071c42] text-white font-bold text-xs shadow-md transition-all disabled:opacity-50"
                >
                  {forgotLoading ? 'Sending OTP...' : 'Send Verification OTP'}
                </button>
              </form>
            )}

            {forgotStep === 'otp' && (
              <form onSubmit={handleVerifyForgotReset} className="space-y-3">
                <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-medium text-center">
                  {forgotMessage || 'OTP sent! Please check your email inbox.'}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Enter 6-Digit OTP</label>
                  <input
                    type="text"
                    maxLength={6}
                    value={forgotOtp}
                    onChange={(e) => setForgotOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456"
                    className="w-full text-center tracking-widest text-lg font-mono font-bold py-2 rounded-xl border border-slate-300 focus:border-[#0B2A63] outline-none"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">New Password</label>
                    <input
                      type="password"
                      value={forgotNewPass}
                      onChange={(e) => setForgotNewPass(e.target.value)}
                      placeholder="••••••"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:border-[#0B2A63] outline-none"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">Confirm Password</label>
                    <input
                      type="password"
                      value={forgotConfirmPass}
                      onChange={(e) => setForgotConfirmPass(e.target.value)}
                      placeholder="••••••"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:border-[#0B2A63] outline-none"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all disabled:opacity-50"
                >
                  {forgotLoading ? 'Updating Password...' : 'Verify OTP & Reset Password'}
                </button>
              </form>
            )}

            {forgotStep === 'success' && (
              <div className="text-center space-y-3 py-2">
                <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto animate-bounce-slow" />
                <h4 className="text-base font-bold text-slate-900">Password Reset Complete!</h4>
                <p className="text-xs text-slate-600">
                  Your password has been securely updated. You can now log in using your new credentials.
                </p>
                <button
                  onClick={() => {
                    setForgotModalOpen(false);
                  }}
                  className="px-6 py-2 rounded-xl bg-[#0B2A63] text-white font-bold text-xs"
                >
                  Return to Login
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginPage;
