import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Clock,
  Star,
  Heart,
  CheckCircle2,
  PlayCircle,
  ShoppingBag,
  Check,
} from 'lucide-react';
import { Course } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useLanguage } from '../../context/LanguageContext';
import { useRazorpayCheckout } from '../../hooks/useRazorpayCheckout';
import { formatImageUrl, handleImageError, DEFAULT_COURSE_THUMBNAIL } from '../../utils/image';

interface CourseCardProps {
  course: Course;
  compact?: boolean;
}

export const CourseCard: React.FC<CourseCardProps> = ({ course, compact = false }) => {
  const { user } = useAuth();
  const { addToCart, isInCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const { isHindi } = useLanguage();
  const { startCheckout, isProcessing } = useRazorpayCheckout();
  const navigate = useNavigate();

  const [isEnrolledLocally, setIsEnrolledLocally] = useState(false);

  useEffect(() => {
    const onEnrolled = (e: Event) => {
      const detail = (e as CustomEvent)?.detail;
      if (
        detail?.itemId === course.id ||
        (Array.isArray(detail?.courseIds) && detail.courseIds.includes(course.id))
      ) {
        setIsEnrolledLocally(true);
      }
    };
    window.addEventListener('lsl:enrollment-updated', onEnrolled);
    return () => window.removeEventListener('lsl:enrollment-updated', onEnrolled);
  }, [course.id]);

  const wishlisted = isWishlisted(course.id) || course.isWishlisted;
  const inCart = isInCart(course.id);
  const isEnrolled = isEnrolledLocally || course.isEnrolled;

  const currentPrice =
    course.discountedPrice !== null && course.discountedPrice !== undefined
      ? course.discountedPrice
      : course.price;

  const discountPercent =
    course.discountedPrice && course.price > course.discountedPrice
      ? Math.round(((course.price - course.discountedPrice) / course.price) * 100)
      : 0;

  const handleEnrollNow = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      navigate('/login?redirect=' + encodeURIComponent(`/courses/${course.slug}`));
      return;
    }

    await startCheckout({
      itemType: 'COURSE',
      itemId: course.id,
      title: course.title,
      amount: currentPrice,
      onSuccess: () => {
        setIsEnrolledLocally(true);
      },
    });
  };

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      navigate('/login?redirect=' + encodeURIComponent(`/courses/${course.slug}`));
      return;
    }
    if (inCart) {
      navigate('/cart');
      return;
    }
    await addToCart(course.id);
  };

  return (
    <div className="zepto-card group overflow-hidden flex flex-col justify-between h-full">
      <div>
        {/* Thumbnail & Badges */}
        <Link to={`/courses/${course.slug}`} className="block relative aspect-video overflow-hidden bg-slate-100">
          <img
            src={formatImageUrl(course.thumbnail)}
            alt={course.title}
            onError={handleImageError(DEFAULT_COURSE_THUMBNAIL)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />

          {course.category && (
            <span
              className="absolute top-2 left-2 px-2 py-0.5 rounded-lg text-[10px] font-bold text-white shadow-xs max-w-[70%] truncate"
              style={{ backgroundColor: course.category.color || '#0B2A63' }}
            >
              {course.category.name}
            </span>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist(course.id);
            }}
            className={`absolute top-2 right-2 p-1.5 rounded-xl backdrop-blur-md transition-all ${
              wishlisted
                ? 'bg-rose-500 text-white shadow-sm'
                : 'bg-black/35 text-white hover:bg-black/55'
            }`}
            title={wishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
          >
            <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-current' : ''}`} />
          </button>

          {!isEnrolled && discountPercent > 0 && (
            <span className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-extrabold shadow-xs">
              {discountPercent}% OFF
            </span>
          )}
        </Link>

        {/* Content */}
        <div className={compact ? 'p-2.5 sm:p-4 space-y-1.5' : 'p-3 sm:p-4 space-y-2'}>
          <div className="flex items-center justify-between text-[10px] sm:text-xs text-slate-500">
            <span className="flex items-center gap-1 font-medium truncate">
              <Clock className="w-3 h-3 text-[#6C63FF] shrink-0" />
              <span className="truncate">{course.duration || '60+ Hrs'}</span>
            </span>
            <div className="flex items-center gap-0.5 font-bold text-amber-500 shrink-0">
              <Star className="w-3 h-3 fill-current" />
              <span>4.9</span>
            </div>
          </div>

          <Link to={`/courses/${course.slug}`}>
            <h3 className="font-bold text-xs sm:text-sm text-slate-900 line-clamp-2 hover:text-[#0B2A63] transition-colors leading-snug min-h-[2.2em]">
              {course.title}
            </h3>
          </Link>

          <p className="hidden sm:line-clamp-2 text-xs text-slate-500 leading-relaxed">
            {course.shortDescription}
          </p>

          <div className="flex items-center justify-between text-[10px] sm:text-[11px] text-slate-500 pt-0.5">
            <span className="font-semibold text-slate-700 truncate pr-1">
              {course.instructorName || 'Atul Agrahari'}
            </span>
            <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold shrink-0">
              {course.validityDays || 365}d
            </span>
          </div>
        </div>
      </div>

      {/* Pricing & Zepto-Style Actions */}
      <div
        className={`${
          compact ? 'px-2.5 pb-2.5 pt-2' : 'px-3 sm:px-4 pb-3 sm:pb-4 pt-2.5'
        } border-t border-slate-100 flex ${
          compact ? 'flex-col sm:flex-row sm:items-center gap-2' : 'items-center justify-between gap-2'
        }`}
      >
        <div className="min-w-0 flex items-center justify-between sm:block">
          {isEnrolled ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] sm:text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
              <span className="truncate">{isHindi ? 'नामांकित' : 'Enrolled'}</span>
            </span>
          ) : currentPrice === 0 ? (
            <span className="text-sm sm:text-base font-black text-emerald-600">
              {isHindi ? 'मुफ़्त' : 'FREE'}
            </span>
          ) : (
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className="text-sm sm:text-base font-black text-slate-900">₹{currentPrice}</span>
              {course.discountedPrice && course.price > course.discountedPrice && (
                <span className="text-[10px] sm:text-xs text-slate-400 line-through">
                  ₹{course.price}
                </span>
              )}
            </div>
          )}
        </div>

        <div className={`flex items-center gap-1.5 ${compact ? 'w-full sm:w-auto sm:ml-auto' : 'shrink-0'}`}>
          {isEnrolled ? (
            <Link
              to={`/courses/${course.slug}/learn`}
              className={`inline-flex items-center justify-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] sm:text-xs font-bold shadow-xs whitespace-nowrap ${
                compact ? 'w-full sm:w-auto' : ''
              }`}
            >
              <PlayCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{isHindi ? 'कोर्स खोलें' : 'Go to Course'}</span>
            </Link>
          ) : (
            <>
              {currentPrice > 0 && (
                <button
                  type="button"
                  onClick={handleAddToCart}
                  title={inCart ? 'Go to Cart' : 'Add to Cart'}
                  className={`p-1.5 rounded-xl border text-xs transition active:scale-95 shrink-0 ${
                    inCart
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-[#6C63FF] hover:text-[#6C63FF]'
                  }`}
                >
                  {inCart ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <ShoppingBag className="w-3.5 h-3.5" />
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={handleEnrollNow}
                disabled={isProcessing}
                className={`px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-[#0B2A63] hover:bg-[#1D4ED8] text-white text-[11px] sm:text-xs font-bold shadow-xs transition active:scale-95 disabled:opacity-50 ${
                  compact ? 'flex-1 sm:flex-none text-center' : ''
                }`}
              >
                {isProcessing
                  ? '...'
                  : currentPrice === 0
                  ? isHindi
                    ? 'फ्री जुड़ें'
                    : 'Join Free'
                  : isHindi
                  ? 'जॉइन'
                  : 'Enroll'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
