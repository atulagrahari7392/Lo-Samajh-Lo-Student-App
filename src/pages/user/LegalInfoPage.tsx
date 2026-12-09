import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, FileText, ArrowLeft } from 'lucide-react';

interface LegalInfoPageProps {
  mode: 'terms' | 'privacy';
}

export const LegalInfoPage: React.FC<LegalInfoPageProps> = ({ mode }) => {
  const isTerms = mode === 'terms';

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 sm:py-10 space-y-5">
      <Link
        to="/register"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B2A63] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </Link>

      <div className="zepto-card p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#0B2A63]/10 text-[#0B2A63] flex items-center justify-center">
            {isTerms ? <FileText className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900">
              {isTerms ? 'Terms of Service' : 'Privacy Policy'}
            </h1>
            <p className="text-xs text-slate-500">Lo Samajh Lo Student Learning App</p>
          </div>
        </div>

        <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
          {isTerms ? (
            <>
              <p>
                By using the Lo Samajh Lo Student App, you agree to use courses, recorded lectures,
                live classes, mock tests, and PDF/HTML study materials strictly for personal educational preparation.
              </p>
              <p>
                Account sharing, screen recording, redistribution, or unauthorized copying of protected video
                lectures and study materials is strictly prohibited.
              </p>
              <p>
                All payments are processed securely via Razorpay (UPI, Cards, NetBanking). Course validity
                and access terms apply as displayed on each batch page.
              </p>
            </>
          ) : (
            <>
              <p>
                Lo Samajh Lo collects only essential student details (Name, Email, Mobile Number, State, District)
                to create your account, send OTP verification, track mock test analytics, and provide enrolled course access.
              </p>
              <p>
                Your authentication token is stored locally on your device solely to keep you signed in securely
                and sync progress with our backend server.
              </p>
              <p>
                For any account or data support queries, reach out via our official WhatsApp or support email
                listed in the Help & Connect section.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default LegalInfoPage;
