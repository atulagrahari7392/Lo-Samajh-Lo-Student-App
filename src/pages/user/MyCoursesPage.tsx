import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, PlayCircle } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { Course } from '../../types';
import { DEFAULT_COURSE_THUMBNAIL, formatImageUrl, handleImageError } from '../../utils/image';
import { Icon3D } from '../../components/common/Icon3D';

export const MyCoursesPage: React.FC = () => {
  const { user } = useAuth();
  const { isHindi } = useLanguage();
  const navigate = useNavigate();

  const [enrolledCourses, setEnrolledCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchMyCourses = async () => {
      try {
        setLoading(true);
        const res = await api.courses.getAll();
        if (res.success) {
          const enrolled = (res.courses || []).filter((c: Course) => c.isEnrolled);
          setEnrolledCourses(enrolled);
        }
      } catch (err) {
        console.error('Failed to fetch enrolled courses:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMyCourses();
    const onEnrolled = () => {
      fetchMyCourses();
    };
    window.addEventListener('lsl:enrollment-updated', onEnrolled);
    return () => window.removeEventListener('lsl:enrollment-updated', onEnrolled);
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
            {isHindi ? 'मेरे कोर्स' : 'My Courses'}
          </h1>
          <p className="text-xs text-slate-500">
            {user
              ? `${enrolledCourses.length} ${isHindi ? 'सक्रिय बैच' : 'enrolled video batches'}`
              : isHindi
              ? 'अपने बैच देखने के लिए साइन इन करें'
              : 'Sign in to access your enrolled courses'}
          </p>
        </div>
        <Icon3D name="courses" alt="My Courses" className="w-10 h-10 object-contain shrink-0" />
      </div>

      {!user ? (
        <div className="zepto-card max-w-md mx-auto p-8 text-center space-y-4">
          <Icon3D name="courses" alt="Courses" className="w-14 h-14 object-contain mx-auto" />
          <h2 className="font-black text-lg text-slate-900">
            {isHindi ? 'कृपया लॉग इन करें' : 'Please Sign In'}
          </h2>
          <p className="text-xs text-slate-500">
            {isHindi
              ? 'अपने खरीदे गए या नामांकित कोर्स देखने के लिए साइन इन करें।'
              : 'Sign in to view and continue your enrolled batches.'}
          </p>
          <Link
            to="/login"
            className="inline-block px-6 py-2.5 rounded-xl bg-[#0B2A63] text-white font-bold text-xs shadow-sm"
          >
            {isHindi ? 'लॉग इन करें' : 'Sign In'}
          </Link>
        </div>
      ) : loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="zepto-card p-4 space-y-3">
              <div className="aspect-video shimmer-box" />
              <div className="h-4 shimmer-box w-4/5" />
              <div className="h-9 shimmer-box rounded-xl" />
            </div>
          ))}
        </div>
      ) : enrolledCourses.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {enrolledCourses.map((course) => (
            <div
              key={course.id}
              className="zepto-card overflow-hidden flex flex-col justify-between"
            >
              <div>
                <img
                  src={formatImageUrl(course.thumbnail)}
                  alt={course.title}
                  onError={handleImageError(DEFAULT_COURSE_THUMBNAIL)}
                  className="w-full aspect-video object-cover"
                />
                <div className="p-5 space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6C63FF] bg-indigo-50 px-2.5 py-0.5 rounded">
                    {course.category?.name || 'Enrolled Course'}
                  </span>
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 line-clamp-2 leading-snug">
                    {course.title}
                  </h3>
                  <p className="text-xs text-slate-500">Instructor: {course.instructorName}</p>
                </div>
              </div>

              <div className="p-5 pt-3 border-t border-slate-100">
                <Link
                  to={`/courses/${course.slug}/learn`}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow transition-all"
                >
                  <PlayCircle className="w-4 h-4" />
                  <span>{isHindi ? 'पढ़ाई जारी रखें' : 'Continue Learning'}</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="zepto-card max-w-md mx-auto p-8 sm:p-10 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-[#6C63FF] mx-auto flex items-center justify-center">
            <BookOpen className="w-8 h-8" />
          </div>
          <h2 className="font-black text-xl text-slate-900">
            {isHindi ? 'कोई कोर्स नामांकित नहीं है' : 'No Enrolled Courses Yet'}
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            {isHindi
              ? 'हमारे सरकारी परीक्षा बैच देखें और आज ही तैयारी शुरू करें।'
              : 'Explore our government exam video batches and enroll today.'}
          </p>
          <Link
            to="/courses"
            className="inline-block px-6 py-2.5 rounded-xl bg-[#0B2A63] hover:bg-[#081f4b] text-white font-bold text-xs shadow-sm transition"
          >
            {isHindi ? 'कोर्स देखें' : 'Browse Courses'}
          </Link>
        </div>
      )}
    </div>
  );
};

export default MyCoursesPage;
