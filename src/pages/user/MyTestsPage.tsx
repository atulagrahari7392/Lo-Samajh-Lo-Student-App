import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Award, BarChart3, CheckCircle2, Clock, Trophy, XCircle } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { TestAttempt } from '../../types';
import { Icon3D } from '../../components/common/Icon3D';

export const MyTestsPage: React.FC = () => {
  const { user } = useAuth();
  const { isHindi } = useLanguage();
  const navigate = useNavigate();

  const [testAttempts, setTestAttempts] = useState<TestAttempt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchAttempts = async () => {
      try {
        setLoading(true);
        const res = await api.tests.getMyAttempts();
        if (res.success) {
          setTestAttempts(res.attempts || []);
        }
      } catch (err) {
        console.error('Failed to fetch test attempts:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAttempts();
  }, [user]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6">
      {/* Header with Back Button */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-[#0B2A63] flex items-center justify-center shadow-2xs active:scale-95 transition shrink-0"
          aria-label="Back to Profile"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight truncate">
            {isHindi ? 'मेरे टेस्ट व स्कोर' : 'My Tests & Scores'}
          </h1>
          <p className="text-xs text-slate-500">
            {user
              ? `${testAttempts.length} ${isHindi ? 'परीक्षा प्रयास' : 'completed test attempts'}`
              : isHindi
              ? 'अपने टेस्ट स्कोर देखने के लिए साइन इन करें'
              : 'Sign in to view your test history & solutions'}
          </p>
        </div>
        <Icon3D name="checklist" alt="My Tests" className="w-10 h-10 object-contain shrink-0" />
      </div>

      {!user ? (
        <div className="zepto-card max-w-md mx-auto p-8 text-center space-y-4">
          <Icon3D name="mock-tests" alt="Tests" className="w-14 h-14 object-contain mx-auto" />
          <h2 className="font-black text-lg text-slate-900">
            {isHindi ? 'कृपया लॉग इन करें' : 'Please Sign In'}
          </h2>
          <p className="text-xs text-slate-500">
            {isHindi
              ? 'अपना स्कोरकार्ड, सटीकता और समाधान देखने के लिए लॉग इन करें।'
              : 'Sign in to review your mock test scores, accuracy, and solutions.'}
          </p>
          <Link
            to="/login"
            className="inline-block px-6 py-2.5 rounded-xl bg-[#0B2A63] text-white font-bold text-xs shadow-sm"
          >
            {isHindi ? 'लॉग इन करें' : 'Sign In'}
          </Link>
        </div>
      ) : loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="zepto-card p-5 space-y-3">
              <div className="h-5 shimmer-box w-2/3" />
              <div className="h-4 shimmer-box w-1/2" />
              <div className="h-10 shimmer-box rounded-xl" />
            </div>
          ))}
        </div>
      ) : testAttempts.length > 0 ? (
        <div className="space-y-4">
          {/* Mobile-First Cards + Desktop Friendly Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {testAttempts.map((att) => (
              <div key={att.id} className="zepto-card p-4 sm:p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-extrabold text-sm sm:text-base text-slate-900 line-clamp-2 leading-snug">
                      {att.test?.title || 'Mock Test'}
                    </h3>
                    {att.rank ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-black shrink-0">
                        <Trophy className="w-3 h-3" />
                        Rank #{att.rank}
                      </span>
                    ) : null}
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-center">
                      <span className="text-[10px] text-slate-500 font-semibold block">Score</span>
                      <span className="text-sm font-black text-[#0B2A63]">
                        {att.score}/{att.test?.totalMarks || 100}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-center">
                      <span className="text-[10px] text-slate-500 font-semibold block">Accuracy</span>
                      <span className="text-sm font-black text-emerald-600">{att.accuracy}%</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-center">
                      <span className="text-[10px] text-slate-500 font-semibold block">Percentile</span>
                      <span className="text-sm font-black text-[#6C63FF]">
                        {att.percentile !== null && att.percentile !== undefined
                          ? `${att.percentile}%`
                          : '—'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                    <span className="inline-flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-emerald-600 font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {att.correctCount}
                      </span>
                      <span className="inline-flex items-center gap-1 text-rose-500 font-bold">
                        <XCircle className="w-3.5 h-3.5" />
                        {att.incorrectCount}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(att.submittedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <Link
                  to={`/test-series/${att.testId}/result/${att.id}`}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#0B2A63] hover:bg-[#081f4b] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition"
                >
                  <BarChart3 className="w-4 h-4" />
                  <span>{isHindi ? 'विश्लेषण व समाधान देखें' : 'View Solution / Analysis'}</span>
                </Link>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="zepto-card max-w-md mx-auto p-8 sm:p-10 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 text-[#DC2626] mx-auto flex items-center justify-center">
            <Award className="w-8 h-8" />
          </div>
          <h2 className="font-black text-xl text-slate-900">
            {isHindi ? 'अभी तक कोई टेस्ट नहीं दिया गया' : 'No Test Attempts Yet'}
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            {isHindi
              ? 'अपनी तैयारी जांचने के लिए फ्री मॉक टेस्ट या प्रीवियस ईयर पेपर दें।'
              : 'Attempt our CBT mock tests or previous year papers to track your score and rank.'}
          </p>
          <Link
            to="/test-series"
            className="inline-block px-6 py-2.5 rounded-xl bg-[#0B2A63] hover:bg-[#081f4b] text-white font-bold text-xs shadow-sm transition"
          >
            {isHindi ? 'मॉक टेस्ट देखें' : 'Explore Mock Tests'}
          </Link>
        </div>
      )}
    </div>
  );
};

export default MyTestsPage;
