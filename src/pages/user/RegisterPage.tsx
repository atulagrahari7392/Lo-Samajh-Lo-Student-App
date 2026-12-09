import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  MapPin,
  AlertCircle,
  ArrowRight,
  GraduationCap,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import {
  ALL_INDIAN_STATES,
  getDistrictsForState,
} from '../../data/indiaGeography';
import OtpVerificationWidget from '../../components/auth/OtpVerificationWidget';

export const STUDENT_GENDERS = [
  { value: 'Male', label: 'Male (पुरुष)' },
  { value: 'Female', label: 'Female (महिला)' },
  { value: 'Other', label: 'Other (अन्य)' },
];

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  // Registration step: 'form' | 'otp'
  const [step, setStep] = useState<'form' | 'otp'>('form');

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [state, setState] = useState('Uttar Pradesh'); // Default to UP, largest student base
  const [district, setDistrict] = useState('');
  const [gender, setGender] = useState('Male');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(true);

  // UI state
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // OTP Verification state
  const [maskedEmail, setMaskedEmail] = useState('');
  const [cooldownSeconds, setCooldownSeconds] = useState(60);
  const [emailDelivered, setEmailDelivered] = useState<boolean>(true);

  // Available districts based on selected state
  const availableDistricts = state ? getDistrictsForState(state) : [];

  const handleStateChange = (newState: string) => {
    setState(newState);
    setDistrict(''); // Reset district when state changes
  };

  // Password strength calculation
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, label: 'None', color: 'bg-slate-200' };
    let score = 0;
    if (pass.length >= 8) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;

    switch (score) {
      case 1:
        return { score: 1, label: 'Weak', color: 'bg-rose-500' };
      case 2:
        return { score: 2, label: 'Fair', color: 'bg-amber-500' };
      case 3:
        return { score: 3, label: 'Good', color: 'bg-blue-500' };
      case 4:
        return { score: 4, label: 'Strong', color: 'bg-emerald-500' };
      default:
        return { score: 0, label: 'Weak', color: 'bg-rose-500' };
    }
  };

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    // Client-side validations
    if (!name.trim() || name.trim().length < 2) {
      setErrorMsg('Please enter your full name (minimum 2 characters).');
      return;
    }

    const cleanEmail = email.toLowerCase().trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    const cleanDigits = mobile.replace(/\D/g, '');
    if (cleanDigits.length !== 10 || !/^[6-9]/.test(cleanDigits)) {
      setErrorMsg('Please enter a valid 10-digit Indian mobile number (starting with 6, 7, 8, or 9).');
      return;
    }

    if (!state) {
      setErrorMsg('Please select your state.');
      return;
    }

    if (!district) {
      setErrorMsg('Please select your district.');
      return;
    }

    if (!gender) {
      setErrorMsg('Please select your gender.');
      return;
    }

    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    if (!termsAccepted) {
      setErrorMsg('You must accept the Terms of Service and Privacy Policy to continue.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.auth.register({
        name: name.trim(),
        email: cleanEmail,
        mobile: cleanDigits,
        state,
        district,
        gender,
        password,
        confirmPassword,
        termsAccepted,
      });

      if (res.success) {
        setMaskedEmail(res.email || cleanEmail);
        setCooldownSeconds(res.cooldownSeconds || 60);
        setEmailDelivered(res.emailDelivered !== false);
        setStep('otp');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed. Please check your information.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOtpSuccess = async (user: any, token: string) => {
    localStorage.setItem('lsl_token', token);
    await refreshUser();
    navigate('/dashboard');
  };

  return (
    <div className="min-h-[calc(100dvh-140px)] flex flex-col items-center py-6 sm:py-10 px-4 sm:px-6 bg-[#F8FAFC]">
      {step === 'otp' ? (
        <div className="my-auto w-full flex justify-center">
          <OtpVerificationWidget
            email={email.toLowerCase().trim()}
            maskedEmail={maskedEmail}
            initialCooldownSeconds={cooldownSeconds}
            emailDelivered={emailDelivered}
            onSuccess={handleOtpSuccess}
            onBackToEdit={() => setStep('form')}
          />
        </div>
      ) : (
        <div className="my-auto max-w-2xl w-full bg-white rounded-3xl border border-[#e6ebf5] shadow-[0_14px_38px_-12px_rgba(11,42,99,0.12)] p-6 sm:p-9 space-y-6">
          {/* Brand Header */}
          <div className="text-center space-y-2">
            <Link to="/" className="inline-block group">
              <img
                src="/logo.png"
                alt="Lo Samajh Lo"
                className="h-20 w-20 sm:h-24 sm:w-24 aspect-square rounded-full object-cover border-2 border-[#e6ebf5] shadow-sm mx-auto group-hover:scale-105 transition-transform duration-200"
              />
            </Link>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Create Student Account
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              Enter your details below to activate your learning dashboard via Gmail OTP.
            </p>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex rounded-2xl bg-[#F3F5FA] p-1.5 text-xs font-bold border border-slate-200/60">
            <Link
              to="/login"
              className="flex-1 py-2 rounded-xl transition-all text-slate-600 hover:text-slate-900 text-center flex items-center justify-center font-bold"
            >
              Sign In (लॉग इन)
            </Link>
            <button
              type="button"
              className="flex-1 py-2 rounded-xl transition-all bg-white text-[#0B2A63] shadow-xs text-center font-bold"
            >
              Sign Up / Register (पंजीकरण)
            </button>
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800 flex items-center gap-2 animate-shake">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Registration Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Row 1: Full Name & Gender */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Full Name *</label>
                <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-slate-200 focus-within:border-[#0B2A63] focus-within:ring-2 focus-within:ring-[#0B2A63]/10 bg-slate-50/50">
                  <User className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ravi Kumar"
                    className="w-full bg-transparent text-xs text-slate-800 outline-none font-medium"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Gender *</label>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 focus-within:border-[#0B2A63] focus-within:ring-2 focus-within:ring-[#0B2A63]/10 bg-slate-50/50">
                  <Users className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full py-1 bg-transparent text-xs text-slate-800 font-medium outline-none cursor-pointer"
                    required
                  >
                    {STUDENT_GENDERS.map((g) => (
                      <option key={g.value} value={g.value}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Row 2: Mobile Number & Email Address */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Mobile Number *</label>
                <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 focus-within:border-[#0B2A63] focus-within:ring-2 focus-within:ring-[#0B2A63]/10 bg-slate-50/50">
                  <span className="text-xs font-bold text-slate-500 font-mono">+91</span>
                  <Phone className="w-4 h-4 text-slate-400 flex-shrink-0 ml-1" />
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                    placeholder="9876543210"
                    className="w-full bg-transparent text-xs text-slate-800 outline-none font-mono"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Email Address (for Gmail OTP) *</label>
                <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-slate-200 focus-within:border-[#0B2A63] focus-within:ring-2 focus-within:ring-[#0B2A63]/10 bg-slate-50/50">
                  <Mail className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@example.com"
                    className="w-full bg-transparent text-xs text-slate-800 outline-none font-medium"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Row 3: State / UT & District */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#0B2A63]" />
                  <span>State / UT *</span>
                </label>
                <select
                  value={state}
                  onChange={(e) => handleStateChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#0B2A63] focus:ring-2 focus:ring-[#0B2A63]/10 bg-slate-50/50 text-xs text-slate-800 font-medium outline-none cursor-pointer"
                  required
                >
                  <option value="">Select State</option>
                  {ALL_INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>District *</span>
                </label>
                <select
                  value={district}
                  disabled={!state}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#0B2A63] focus:ring-2 focus:ring-[#0B2A63]/10 bg-slate-50/50 text-xs text-slate-800 font-medium outline-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  required
                >
                  <option value="">{state ? 'Select District' : 'First Select State'}</option>
                  {availableDistricts.map((dst) => (
                    <option key={dst} value={dst}>
                      {dst}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Row 4: Password & Confirm Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Password (Min. 8 chars) *</label>
                <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-slate-200 focus-within:border-[#0B2A63] focus-within:ring-2 focus-within:ring-[#0B2A63]/10 bg-slate-50/50">
                  <Lock className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-transparent text-xs text-slate-800 outline-none"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-slate-400 hover:text-slate-600"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Password Strength Indicator */}
                {password && (
                  <div className="pt-1 flex items-center gap-1.5">
                    <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden flex gap-1">
                      {[1, 2, 3, 4].map((stepNum) => (
                        <div
                          key={stepNum}
                          className={`flex-1 h-full rounded-full transition-colors ${
                            strength.score >= stepNum ? strength.color : 'bg-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase">{strength.label}</span>
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Confirm Password *</label>
                <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-slate-200 focus-within:border-[#0B2A63] focus-within:ring-2 focus-within:ring-[#0B2A63]/10 bg-slate-50/50">
                  <Lock className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-transparent text-xs text-slate-800 outline-none"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="text-slate-400 hover:text-slate-600"
                    tabIndex={-1}
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {confirmPassword && password !== confirmPassword && (
                  <p className="text-[11px] text-rose-500 font-medium">Passwords do not match</p>
                )}
              </div>
            </div>

            {/* Terms of Service Checkbox */}
            <div className="flex items-start gap-2.5 pt-1">
              <input
                type="checkbox"
                id="terms"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-slate-300 text-[#0B2A63] focus:ring-[#0B2A63]"
              />
              <label htmlFor="terms" className="text-xs text-slate-600 leading-relaxed cursor-pointer">
                I agree to the{' '}
                <Link to="/terms" className="font-bold text-[#0B2A63] hover:underline">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="font-bold text-[#0B2A63] hover:underline">
                  Privacy Policy
                </Link>{' '}
                of Lo Samajh Lo.
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#0B2A63] to-[#1D4ED8] hover:from-[#081d45] hover:to-[#173ea6] text-white font-extrabold text-sm shadow-md shadow-[#0B2A63]/25 transition-all hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{submitting ? 'Sending Verification Code...' : 'Create Student Account & Get OTP'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Bottom Navigation Links */}
          <div className="text-center pt-3 border-t border-slate-100">
            <p className="text-xs text-slate-500">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-[#0B2A63] hover:underline">
                Sign In (लॉग इन करें)
              </Link>
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default RegisterPage;
