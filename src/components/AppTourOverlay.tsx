import { useCallback, useEffect, useRef, useState } from 'react';
import { BookOpen, Check, ChevronLeft, ChevronRight, ShieldAlert, X } from 'lucide-react';
import { APP_TOUR_SLIDES, APP_TOUR_UI } from '../data/appTour';
import { useTranslation } from '../i18n';
import { AccessibleOverlay } from './AccessibleOverlay';
import { AppTourGraphic } from './AppTourGraphics';

interface AppTourOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenLaws: () => void;
  onOpenSafety: () => void;
}

/**
 * Big-font, 7-slide always-dark swipeable App Guide tour.
 * Features active-slide-only flat 2D inline SVG animations and a persistent bottom
 * quick-access bar (`15 Basic Laws` | `Safety · 10 Laws`) pinned on every slide.
 */
export function AppTourOverlay({
  isOpen,
  onClose,
  onOpenLaws,
  onOpenSafety,
}: AppTourOverlayProps) {
  const { locale } = useTranslation();
  const ui = APP_TOUR_UI[locale] ?? APP_TOUR_UI['en-US'];
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const totalSlides = APP_TOUR_SLIDES.length; // 7

  // Start cleanly on Slide 01 when opened
  useEffect(() => {
    if (!isOpen) return;
    setActiveIndex(0);
    const id = window.requestAnimationFrame(() => {
      if (scrollerRef.current) {
        scrollerRef.current.scrollLeft = 0;
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, [isOpen]);

  // Match browser theme-color to matte dark reader while open
  useEffect(() => {
    if (!isOpen) return;
    const meta = document.querySelector('meta[name="theme-color"]');
    const prev = meta?.getAttribute('content') ?? null;
    meta?.setAttribute('content', '#0B0D12');
    return () => {
      if (meta && prev) meta.setAttribute('content', prev);
    };
  }, [isOpen]);

  const goToSlide = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(totalSlides - 1, index));
      const el = scrollerRef.current;
      if (!el) return;
      const width = el.clientWidth;
      if (width > 0) {
        el.scrollTo({ left: clamped * width, behavior: 'smooth' });
      }
      setActiveIndex(clamped);
    },
    [totalSlides]
  );

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToSlide(activeIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToSlide(activeIndex - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, activeIndex, goToSlide]);

  const handleScroll = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const el = scrollerRef.current;
      if (!el || el.clientWidth <= 0) return;
      const next = Math.max(
        0,
        Math.min(totalSlides - 1, Math.round(el.scrollLeft / el.clientWidth))
      );
      setActiveIndex((prev) => (prev === next ? prev : next));
    });
  }, [totalSlides]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const progressScale = totalSlides > 1 ? (activeIndex + 1) / totalSlides : 1;
  const isFirst = activeIndex === 0;
  const isLast = activeIndex === totalSlides - 1;

  return (
    <AccessibleOverlay
      isOpen={isOpen}
      onClose={onClose}
      id="app-tour-overlay"
      ariaLabelledBy="app-tour-title"
      closeOnBack
      bare
      className="fixed inset-0 flex flex-col"
    >
      <div
        className="w-full h-[100dvh] flex flex-col overflow-hidden"
        style={{ backgroundColor: '#0B0D12', color: '#F8FAFC' }}
      >
        {/* Top Bar: Step counter (01 / 07) | × Close */}
        <div
          className="px-4 pb-2.5 flex items-center justify-between gap-2 shrink-0"
          style={{ paddingTop: 'calc(env(safe-area-inset-top) + 12px)' }}
        >
          <span
            id="app-tour-counter"
            className="text-[13.5px] font-extrabold tracking-[0.08em] tabular-nums"
            style={{ color: '#CBD5E1' }}
          >
            {String(activeIndex + 1).padStart(2, '0')} / {String(totalSlides).padStart(2, '0')}
          </span>

          <button
            id="app-tour-close-btn"
            type="button"
            onClick={onClose}
            aria-label={ui.closeAria}
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center shrink-0 tap-bounce"
            style={{
              backgroundColor: '#141923',
              border: '1px solid #252D3D',
              color: '#F8FAFC',
            }}
          >
            <X className="w-5 h-5" strokeWidth={2.3} aria-hidden="true" />
          </button>
        </div>

        {/* Thin flat coral progress strip */}
        <div
          className="w-full h-[3px] shrink-0 overflow-hidden"
          style={{ backgroundColor: '#1A202D' }}
          aria-hidden="true"
        >
          <div
            className="h-full w-full origin-left"
            style={{
              backgroundColor: '#E5484D',
              transform: `scaleX(${progressScale})`,
              transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />
        </div>

        {/* Horizontal CSS Scroll-Snap Slides (guarded from edge swipe-back close) */}
        <div
          ref={scrollerRef}
          data-no-edge-swipe-back="true"
          onScroll={handleScroll}
          className="flex-1 min-h-0 flex overflow-x-auto no-scrollbar"
          style={{
            scrollSnapType: 'x mandatory',
            WebkitOverflowScrolling: 'touch',
            overscrollBehaviorX: 'contain',
          }}
        >
          {APP_TOUR_SLIDES.map((slide, idx) => {
            const copy = slide.copy[locale] ?? slide.copy['en-US'];
            const isActive = idx === activeIndex;

            return (
              <section
                key={slide.id}
                aria-label={copy.title}
                className="shrink-0 w-full h-full px-4 py-3 flex items-center justify-center"
                style={{
                  flex: '0 0 100%',
                  scrollSnapAlign: 'center',
                  scrollSnapStop: 'always',
                }}
              >
                <article
                  className="w-full max-w-[440px] max-h-full overflow-y-auto rounded-[26px] px-5 py-6 flex flex-col items-center text-center justify-center gap-4"
                  style={{
                    backgroundColor: '#141923',
                    border: '1px solid #252D3D',
                  }}
                >
                  <AppTourGraphic slideId={slide.id} isActive={isActive && isOpen} />

                  <span
                    className="inline-flex items-center px-3 py-1 rounded-full text-[12px] font-extrabold tracking-[0.12em] uppercase"
                    style={{
                      backgroundColor: '#0F141D',
                      border: `1px solid ${slide.accent}`,
                      color: slide.accent,
                    }}
                  >
                    {copy.tag}
                  </span>

                  <h2
                    id={isActive ? 'app-tour-title' : undefined}
                    className="font-display text-[25px] sm:text-[29px] font-extrabold leading-[1.15] tracking-tight"
                    style={{ color: '#FFFFFF' }}
                  >
                    {copy.title}
                  </h2>

                  <p
                    className="text-[17px] sm:text-[18.5px] leading-[1.55] max-w-[360px]"
                    style={{ color: '#E2E8F0' }}
                  >
                    {copy.body}
                  </p>

                  {idx === 0 && (
                    <span className="text-[13px] font-semibold" style={{ color: '#94A3B8' }}>
                      {ui.swipeHint}
                    </span>
                  )}
                </article>
              </section>
            );
          })}
        </div>

        {/* PERSISTENT BOTTOM QUICK-ACCESS BAR + DOTS + PREV/NEXT (Visible on ALL 7 Slides) */}
        <footer
          className="px-3.5 pt-2 shrink-0 max-w-[480px] w-full mx-auto space-y-2.5"
          style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 14px)' }}
        >
          {/* Persistent 2-button quick-launch strip */}
          <div className="flex items-center gap-2">
            <button
              id="app-tour-open-laws-btn"
              type="button"
              onClick={onOpenLaws}
              className="flex-1 min-w-0 min-h-[44px] px-2.5 rounded-full flex items-center justify-center gap-1.5 text-[13px] sm:text-[13.5px] font-bold whitespace-nowrap tap-bounce"
              style={{
                backgroundColor: '#1F1317',
                border: '1px solid rgba(229, 72, 77, 0.55)',
                color: '#FF7075',
              }}
            >
              <BookOpen className="w-4 h-4 shrink-0" strokeWidth={2.3} aria-hidden="true" />
              <span className="truncate">{ui.lawsBtn}</span>
            </button>

            <button
              id="app-tour-open-safety-btn"
              type="button"
              onClick={onOpenSafety}
              className="flex-1 min-w-0 min-h-[44px] px-2.5 rounded-full flex items-center justify-center gap-1.5 text-[13px] sm:text-[13.5px] font-bold whitespace-nowrap tap-bounce"
              style={{
                backgroundColor: '#1F1A11',
                border: '1px solid rgba(245, 158, 11, 0.55)',
                color: '#FBBF24',
              }}
            >
              <ShieldAlert className="w-4 h-4 shrink-0" strokeWidth={2.3} aria-hidden="true" />
              <span className="truncate">{ui.safetyBtn}</span>
            </button>
          </div>

          {/* 7 Dots */}
          <div
            className="flex items-center justify-center gap-[7px]"
            role="tablist"
            aria-label="Guide Slides"
          >
            {APP_TOUR_SLIDES.map((slide, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => goToSlide(idx)}
                  className="h-[6px] rounded-full shrink-0"
                  style={{
                    width: active ? '20px' : '6px',
                    backgroundColor: active ? '#E5484D' : '#334155',
                    transition: 'background-color 160ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                />
              );
            })}
          </div>

          {/* Prev / Next / Start */}
          <div className="flex items-center justify-between gap-2.5">
            <button
              id="app-tour-prev-btn"
              type="button"
              disabled={isFirst}
              onClick={() => goToSlide(activeIndex - 1)}
              className="flex-1 min-h-[44px] px-4 rounded-full flex items-center justify-center gap-1.5 text-[14px] font-semibold tap-bounce disabled:opacity-35"
              style={{
                backgroundColor: '#141923',
                border: '1px solid #252D3D',
                color: '#E2E8F0',
              }}
            >
              <ChevronLeft className="w-4 h-4 shrink-0" strokeWidth={2.4} aria-hidden="true" />
              <span>{ui.prev}</span>
            </button>

            <button
              id="app-tour-next-btn"
              type="button"
              onClick={() => {
                if (isLast) onClose();
                else goToSlide(activeIndex + 1);
              }}
              className="flex-1 min-h-[44px] px-4 rounded-full flex items-center justify-center gap-1.5 text-[14px] font-bold text-white tap-bounce"
              style={{ backgroundColor: '#E5484D' }}
            >
              {isLast ? (
                <>
                  <span>{ui.start}</span>
                  <Check className="w-4 h-4 shrink-0" strokeWidth={2.6} aria-hidden="true" />
                </>
              ) : (
                <>
                  <span>{ui.next}</span>
                  <ChevronRight className="w-4 h-4 shrink-0" strokeWidth={2.4} aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </footer>
      </div>
    </AccessibleOverlay>
  );
}
