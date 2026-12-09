import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SliderBanner } from '../../types';
import { api } from '../../services/api';
import { formatImageUrl, handleImageError } from '../../utils/image';
import { useAutoRefreshOnFocus } from '../../hooks/useAutoRefreshOnFocus';

const getSlideTarget = (linkUrl?: string | null) => {
  const trimmed = linkUrl?.trim();
  if (!trimmed || trimmed === '#') return null;
  const isExternal = /^https?:\/\//i.test(trimmed);
  return {
    href: isExternal ? trimmed : trimmed.startsWith('/') ? trimmed : `/${trimmed}`,
    isExternal,
  };
};

export const HeroSlider: React.FC = () => {
  const [slides, setSlides] = useState<SliderBanner[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const touchDeltaXRef = useRef<number>(0);
  const swipeLockRef = useRef<'none' | 'horizontal' | 'vertical'>('none');
  const didSwipeRef = useRef<boolean>(false);

  const fetchSliders = useCallback(async (isInitial = false) => {
    try {
      const res = await api.sliders.getAll();
      if (res.success && Array.isArray(res.sliders)) {
        setSlides(res.sliders);
      }
    } catch {
      if (isInitial) setSlides([]);
    } finally {
      if (isInitial) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSliders(true);
  }, [fetchSliders]);

  useAutoRefreshOnFocus(() => fetchSliders(false));

  const totalSlides = slides.length;

  const nextSlide = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  };

  const prevSlide = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  useEffect(() => {
    if (totalSlides <= 1 || isPaused) return;
    timerRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % totalSlides);
    }, 4500);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [totalSlides, isPaused, currentIndex]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (totalSlides <= 1 || e.touches.length !== 1) return;
    const touch = e.touches[0];
    touchStartXRef.current = touch.clientX;
    touchStartYRef.current = touch.clientY;
    touchDeltaXRef.current = 0;
    swipeLockRef.current = 'none';
    didSwipeRef.current = false;
    setIsPaused(true);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (
      totalSlides <= 1 ||
      touchStartXRef.current === null ||
      touchStartYRef.current === null ||
      e.touches.length !== 1
    ) {
      return;
    }

    const touch = e.touches[0];
    const dx = touch.clientX - touchStartXRef.current;
    const dy = touch.clientY - touchStartYRef.current;

    if (swipeLockRef.current === 'none') {
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
        swipeLockRef.current =
          Math.abs(dx) > Math.abs(dy) * 1.15 ? 'horizontal' : 'vertical';
      }
    }

    if (swipeLockRef.current === 'horizontal') {
      touchDeltaXRef.current = dx;
      setDragOffset(dx * 0.85);
    }
  };

  const finishTouchSwipe = () => {
    if (swipeLockRef.current === 'horizontal' && totalSlides > 1) {
      const dx = touchDeltaXRef.current;
      if (dx <= -40) {
        didSwipeRef.current = true;
        setCurrentIndex((prev) => (prev + 1) % totalSlides);
      } else if (dx >= 40) {
        didSwipeRef.current = true;
        setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
      }
      if (didSwipeRef.current) {
        setTimeout(() => {
          didSwipeRef.current = false;
        }, 120);
      }
    }

    touchStartXRef.current = null;
    touchStartYRef.current = null;
    touchDeltaXRef.current = 0;
    swipeLockRef.current = 'none';
    setDragOffset(0);
    setIsPaused(false);
  };

  const handleClickCapture = (e: React.MouseEvent) => {
    if (didSwipeRef.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  if (loading) {
    return (
      <div className="w-full aspect-[16/7] sm:h-[260px] md:h-[310px] rounded-2xl shimmer-box border border-slate-200/80" />
    );
  }

  if (totalSlides === 0) return null;

  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl shadow-[0_6px_24px_rgba(11,42,99,0.1)] border border-slate-200/90 bg-[#061530] group select-none"
      style={{ touchAction: 'pan-y' }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={finishTouchSwipe}
      onTouchCancel={finishTouchSwipe}
      onClickCapture={handleClickCapture}
    >
      <div className="relative aspect-[16/7] sm:aspect-auto sm:h-[260px] md:h-[320px] w-full overflow-hidden">
        <div
          className="flex w-full h-full transition-transform ease-out will-change-transform"
          style={{
            transform: `translate3d(calc(-${currentIndex * 100}% + ${dragOffset}px), 0, 0)`,
            transitionDuration: dragOffset !== 0 ? '0ms' : '320ms',
          }}
        >
          {slides.map((slide) => {
            const target = getSlideTarget(slide.linkUrl);
            const formattedSrc = formatImageUrl(slide.imageUrl);

            const posterContent = (
              <>
                <img
                  src={formattedSrc}
                  alt=""
                  aria-hidden="true"
                  onError={handleImageError()}
                  draggable={false}
                  className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-50 pointer-events-none"
                />
                <img
                  src={formattedSrc}
                  alt={slide.title}
                  onError={handleImageError()}
                  draggable={false}
                  className="relative z-10 w-full h-full object-contain object-center"
                />
              </>
            );

            const slideWrapperClass = 'relative w-full h-full shrink-0 block overflow-hidden';

            if (target?.isExternal) {
              return (
                <a
                  key={slide.id}
                  href={target.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={slide.title}
                  className={slideWrapperClass}
                >
                  {posterContent}
                </a>
              );
            }

            if (target) {
              return (
                <Link
                  key={slide.id}
                  to={target.href}
                  aria-label={slide.title}
                  className={slideWrapperClass}
                >
                  {posterContent}
                </Link>
              );
            }

            return (
              <div key={slide.id} className={slideWrapperClass}>
                {posterContent}
              </div>
            );
          })}
        </div>
      </div>

      {totalSlides > 1 && (
        <>
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous Slide"
            className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-xl bg-black/40 hover:bg-black/70 text-white items-center justify-center backdrop-blur-sm transition active:scale-95"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next Slide"
            className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-xl bg-black/40 hover:bg-black/70 text-white items-center justify-center backdrop-blur-sm transition active:scale-95"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </>
      )}

      {totalSlides > 1 && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 bg-black/45 backdrop-blur-md px-2.5 py-1 rounded-full">
          {slides.map((_, dotIdx) => (
            <button
              key={dotIdx}
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setCurrentIndex(dotIdx);
              }}
              aria-label={`Slide ${dotIdx + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                dotIdx === currentIndex ? 'w-5 bg-white' : 'w-1.5 bg-white/45'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default HeroSlider;
