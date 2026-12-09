import React, { useState, useEffect, useRef } from 'react';
import {
  Mail,
  ShieldCheck,
  RotateCcw,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { api } from '../../services/api';

interface OtpVerificationWidgetProps {
  email: string;
  maskedEmail: string;
  initialCooldownSeconds?: number;
  emailDelivered?: boolean;
  onSuccess: (userData: any, token: string) => void;
  onBackToEdit: () => void;
}

export const OtpVerificationWidget: React.FC<OtpVerificationWidgetProps> = ({
  email,
  maskedEmail,
  initialCooldownSeconds = 60,
  emailDelivered = true,
  onSuccess,
  onBackToEdit,
}) => {
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [cooldown, setCooldown] = useState<number>(initialCooldownSeconds);
  const [verifying, setVerifying] = useState<boolean>(false);
  const [resending, setResending] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [attemptsRemaining, setAttemptsRemaining] = useState<number | null>(null);
  const [deliveryWarning, setDeliveryWarning] = useState<boolean>(emailDelivered === false);

  // References to the 6 input elements for auto-focus and navigation
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  // Countdown timer for cooldown
  useEffect(() => {
    if (cooldown <= 0) return;
    const interval = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [cooldown]);

  // Focus the first digit input on mount
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleDigitChange = (index: number, value: string) => {
    setErrorMsg('');

    // Handle single character input (digits only)
    const cleaned = value.replace(/\D/g, '');
    if (!cleaned) {
      const updated = [...digits];
      updated[index] = '';
      setDigits(updated);
      return;
    }

    const digit = cleaned.slice(-1); // Take latest entered char
    const updated = [...digits];
    updated[index] = digit;
    setDigits(updated);

    // Auto-advance to next box if not last
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-verify if all 6 digits are filled
    const allFilled = updated.every((d) => d !== '');
    if (allFilled) {
      triggerVerification(updated.join(''));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (digits[index] === '' && index > 0) {
        // Move focus to previous box on backspace if current is empty
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').trim();
    const numbersOnly = pasteData.replace(/\D/g, '').slice(0, 6);

    if (!numbersOnly) return;

    const updated = ['', '', '', '', '', ''];
    for (let i = 0; i < numbersOnly.length; i++) {
      updated[i] = numbersOnly[i];
    }
    setDigits(updated);

    // Focus the box following the last pasted digit or the last box
    const nextIndex = Math.min(numbersOnly.length, 5);
    inputRefs.current[nextIndex]?.focus();

    if (numbersOnly.length === 6) {
      triggerVerification(numbersOnly);
    }
  };

  const triggerVerification = async (otpCode: string) => {
    if (verifying) return;
    setErrorMsg('');
    try {
      setVerifying(true);
      const res = await api.auth.verifyRegistrationOtp({
        email,
        otp: otpCode,
      });

      if (res.success && res.token) {
        setSuccessMsg(res.message || 'Email verified successfully! Welcome to Lo Samajh Lo.');
        setTimeout(() => {
          onSuccess(res.user, res.token);
        }, 1200);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Verification failed. Please check the code.');
      if (err.data?.attemptsRemaining !== undefined) {
        setAttemptsRemaining(err.data.attemptsRemaining);
      }
      // Focus the first box for easy re-entry
      inputRefs.current[0]?.focus();
    } finally {
      setVerifying(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const otpCode = digits.join('');
    if (otpCode.length !== 6) {
      setErrorMsg('Please enter all 6 digits of the verification code.');
      return;
    }
    triggerVerification(otpCode);
  };

  const handleResend = async () => {
    if (cooldown > 0 || resending) return;
    setErrorMsg('');
    try {
      setResending(true);
      const res = await api.auth.resendRegistrationOtp(email);
      if (res.success) {
        setCooldown(res.cooldownSeconds || 60);
        setDigits(['', '', '', '', '', '']);
        setAttemptsRemaining(null);
        setDeliveryWarning(res.emailDelivered === false);
        inputRefs.current[0]?.focus();
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to resend code. Please try again.');
    } finally {
      setResending(false);
    }
  };

  // Format seconds to mm:ss
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 sm:p-9 space-y-6 animate-scale-in">
      {/* Brand & Security Badge */}
      <div className="text-center space-y-2">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#0B2A63] to-[#1D4ED8] text-white flex items-center justify-center mx-auto shadow-lg shadow-[#0B2A63]/20 mb-3">
          <ShieldCheck className="w-8 h-8 text-blue-200" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 tracking-tight">
          Verify Your Email Address
        </h2>
        <p className="text-xs text-slate-500 font-medium max-w-sm mx-auto leading-relaxed">
          We have dispatched a 6-digit one-time password (OTP) via Gmail to:
        </p>
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/60 text-xs font-mono font-bold text-[#0B2A63]">
          <Mail className="w-3.5 h-3.5 text-blue-600" />
          <span>{maskedEmail || email}</span>
        </div>
      </div>

      {/* Delivery Warning Banner if Server Gmail OAuth Token Expired */}
      {deliveryWarning && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">Email Delivery Delayed or Blocked</p>
            <p className="text-[11px] text-amber-800 font-normal leading-relaxed">
              The server generated your OTP, but Gmail could not deliver the email right now (Admin Gmail OAuth token may need reconnection in Storage Settings). Please try <strong>Resend Code</strong> or contact the administrator.
            </p>
          </div>
        </div>
      )}

      {/* Success Notification */}
      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold text-center flex items-center justify-center gap-2 animate-scale-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Error Notification */}
      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold text-center flex items-center justify-center gap-2 animate-shake">
          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
          <span>
            {errorMsg}
            {attemptsRemaining !== null && ` (${attemptsRemaining} attempts left)`}
          </span>
        </div>
      )}

      {/* OTP 6-Digit Form */}
      <form onSubmit={handleManualSubmit} className="space-y-6">
        <div className="flex items-center justify-center gap-2 sm:gap-3">
          {digits.map((digit, idx) => (
            <input
              key={idx}
              ref={(el) => (inputRefs.current[idx] = el)}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={1}
              value={digit}
              disabled={verifying || Boolean(successMsg)}
              onChange={(e) => handleDigitChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              onPaste={handlePaste}
              aria-label={`Digit ${idx + 1} of 6`}
              className={`w-11 h-14 sm:w-13 sm:h-16 text-center text-xl sm:text-2xl font-black font-mono rounded-2xl border-2 transition-all outline-none ${
                digit
                  ? 'border-[#0B2A63] bg-blue-50/40 text-[#0B2A63] shadow-sm'
                  : 'border-slate-200 bg-slate-50/50 text-slate-800 focus:border-[#1D4ED8] focus:bg-white focus:ring-4 focus:ring-[#1D4ED8]/10'
              } disabled:opacity-50`}
            />
          ))}
        </div>

        {/* Submit CTA */}
        <button
          type="submit"
          disabled={verifying || digits.some((d) => d === '') || Boolean(successMsg)}
          className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[#0B2A63] to-[#1D4ED8] hover:from-[#081d45] hover:to-[#173ea6] text-white font-extrabold text-sm shadow-lg shadow-[#0B2A63]/25 transition-all hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 disabled:opacity-50 disabled:pointer-events-none"
        >
          {verifying ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Verifying Code...</span>
            </>
          ) : (
            <>
              <span>Verify & Complete Registration</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      {/* Resend & Edit Navigation */}
      <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <button
          type="button"
          onClick={onBackToEdit}
          disabled={verifying || Boolean(successMsg)}
          className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-800 font-semibold transition-colors disabled:opacity-50"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Change Email / Edit Details</span>
        </button>

        <div className="flex items-center gap-2">
          {cooldown > 0 ? (
            <div className="inline-flex items-center gap-1.5 text-slate-500 font-medium">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>Resend code in <strong className="font-mono text-[#0B2A63]">{formatTime(cooldown)}</strong></span>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              disabled={resending || verifying}
              className="inline-flex items-center gap-1 text-[#1D4ED8] hover:text-[#0B2A63] font-bold hover:underline transition-colors disabled:opacity-50"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
              <span>{resending ? 'Sending...' : 'Resend Code'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Instructions & Security Reminder */}
      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-[11px] text-slate-500 space-y-1 leading-relaxed">
        <p className="font-semibold text-slate-700 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-amber-500" />
          <span>Didn't receive the email?</span>
        </p>
        <p>
          Check your <strong>Spam or Promotions</strong> folder. Please ensure your email address is spelled correctly. Verification codes expire in 10 minutes.
        </p>
      </div>
    </div>
  );
};

export default OtpVerificationWidget;
