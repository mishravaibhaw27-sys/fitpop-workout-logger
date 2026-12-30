import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Check, X } from 'lucide-react';
import {
  EXERCISE_LAW_PAGES,
  loadExerciseLawsLang,
  saveExerciseLawsLang,
  type ExerciseLawLang,
} from '../data/exerciseLaws';
import { AccessibleOverlay } from './AccessibleOverlay';

interface ExerciseLawsOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

function CoverBookArt() {
  return (
    <svg
      width="84"
      height="62"
      viewBox="0 0 92 68"
      fill="none"
      aria-hidden="true"
      className="mx-auto shrink-0"
    >
      <path
        d="M8 14C8 10.6863 10.6863 8 14 8H36C41.5228 8 46 12.4772 46 18V58C46 53.5817 42.4183 50 38 50H14C10.6863 50 8 47.3137 8 44V14Z"
        fill="#1C2332"
        stroke="#E5484D"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M84 14C84 10.6863 81.3137 8 78 8H56C50.4772 8 46 12.4772 46 18V58C46 53.5817 49.5817 50 54 50H78C81.3137 50 84 47.3137 84 44V14Z"
        fill="#1C2332"
        stroke="#E5484D"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <line x1="18" y1="22" x2="36" y2="22" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="18" y1="30" x2="34" y2="30" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="18" y1="38" x2="30" y2="38" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="56" y1="22" x2="74" y2="22" stroke="#E5484D" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="56" y1="30" x2="72" y2="30" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="56" y1="38" x2="68" y2="38" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M46 58V62" stroke="#E5484D" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Always-dark solid matte full-screen swipeable reader for the 15 Basic Laws to Improve Your Body.
 * Cover + Laws 01–15 (16 horizontal scroll-snap pages), instant English | Hinglish toggle,
 * stark minimal REALITY CHECK finale on Law 15, zero blur, zero drop-shadow, TalkBack-isolated.
 */
export function ExerciseLawsOverlay({ isOpen, onClose }: ExerciseLawsOverlayProps) {
  const [lang, setLang] = useState<ExerciseLawLang>(() => loadExerciseLawsLang());
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const totalPages = EXERCISE_LAW_PAGES.length; // 16 (Cover + 15 Laws)
  const totalLaws = totalPages - 1; // 15

  // Always start smoothly on Cover when reopened (keep saved language intact)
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

  // Temporarily match browser chrome theme-color to solid dark reader while open
  useEffect(() => {
    if (!isOpen) return;
    const meta = document.querySelector('meta[name="theme-color"]');
    const prev = meta?.getAttribute('content') ?? null;
    meta?.setAttribute('content', '#0B0D12');
    return () => {
      if (meta && prev) meta.setAttribute('content', prev);
    };
  }, [isOpen]);

  const handleSetLang = useCallback((next: ExerciseLawLang) => {
    setLang(next);
    saveExerciseLawsLang(next);
  }, []);

  const goToPage = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(totalPages - 1, index));
      const el = scrollerRef.current;
      if (!el) return;
      const width = el.clientWidth;
      if (width > 0) {
        el.scrollTo({ left: clamped * width, behavior: 'smooth' });
      }
      setActiveIndex(clamped);
    },
    [totalPages]
  );

  // Keyboard ArrowLeft / ArrowRight navigation (Escape handled by AccessibleOverlay)
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToPage(activeIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToPage(activeIndex - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, activeIndex, goToPage]);

  // Single lightweight passive scroll listener throttled with rAF
  const handleScroll = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const el = scrollerRef.current;
      if (!el || el.clientWidth <= 0) return;
      const next = Math.max(
        0,
        Math.min(totalPages - 1, Math.round(el.scrollLeft / el.clientWidth))
      );
      setActiveIndex((prev) => (prev === next ? prev : next));
    });
  }, [totalPages]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const pageLabel =
    activeIndex === 0
      ? lang === 'en'
        ? 'Intro'
        : 'Shuru'
      : `Law ${String(activeIndex).padStart(2, '0')} / ${totalLaws}`;

  const progressScale = totalPages > 1 ? (activeIndex + 1) / totalPages : 1;
  const isFirst = activeIndex === 0;
  const isLast = activeIndex === totalPages - 1;

  return (
    <AccessibleOverlay
      isOpen={isOpen}
      onClose={onClose}
      id="exercise-laws-overlay"
      ariaLabelledBy="exercise-laws-title"
      closeOnBack
      bare
      className="fixed inset-0 z-[70] flex flex-col"
    >
      <div
        className="w-full h-[100dvh] flex flex-col overflow-hidden"
        style={{ backgroundColor: '#0B0D12', color: '#F8FAFC' }}
      >
        {/* Top Bar: Page counter (left) | English | Hinglish toggle + × Close (right) */}
        <div
          className="px-4 pb-2.5 flex items-center justify-between gap-2 shrink-0"
          style={{ paddingTop: 'calc(env(safe-area-inset-top) + 12px)' }}
        >
          <span
            id="exercise-laws-counter"
            className="text-[13px] font-bold tracking-wide tabular-nums whitespace-nowrap"
            style={{ color: '#CBD5E1' }}
          >
            {pageLabel}
          </span>

          <div className="flex items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label="Language"
              className="flex items-center p-0.5 rounded-full"
              style={{
                backgroundColor: '#141923',
                border: '1px solid #252D3D',
              }}
            >
              <button
                id="laws-lang-en"
                type="button"
                aria-pressed={lang === 'en'}
                onClick={() => handleSetLang('en')}
                className="h-8 px-2.5 rounded-full text-[12px] font-semibold tap-bounce whitespace-nowrap"
                style={
                  lang === 'en'
                    ? { backgroundColor: '#E5484D', color: '#FFFFFF' }
                    : { color: '#94A3B8' }
                }
              >
                English
              </button>
              <button
                id="laws-lang-hi"
                type="button"
                aria-pressed={lang === 'hi'}
                onClick={() => handleSetLang('hi')}
                className="h-8 px-2.5 rounded-full text-[12px] font-semibold tap-bounce whitespace-nowrap"
                style={
                  lang === 'hi'
                    ? { backgroundColor: '#E5484D', color: '#FFFFFF' }
                    : { color: '#94A3B8' }
                }
              >
                Hinglish
              </button>
            </div>

            <button
              id="laws-close-btn"
              type="button"
              onClick={onClose}
              aria-label="Close Basic Laws"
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
        </div>

        {/* Thin flat coral progress bar (compositor-only scaleX) */}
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

        {/* Horizontal CSS Scroll-Snap Pages (guarded from left-edge swipe-back close) */}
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
          {EXERCISE_LAW_PAGES.map((page, idx) => {
            const copy = page[lang];
            const isActive = idx === activeIndex;

            if (page.isCover) {
              return (
                <section
                  key={page.id}
                  aria-label={copy.title}
                  className="shrink-0 w-full h-full px-5 py-4 flex items-center justify-center"
                  style={{
                    flex: '0 0 100%',
                    scrollSnapAlign: 'center',
                    scrollSnapStop: 'always',
                  }}
                >
                  <article
                    className="w-full max-w-[440px] max-h-full overflow-y-auto rounded-[24px] px-6 py-7 flex flex-col items-center text-center justify-center gap-4"
                    style={{
                      backgroundColor: '#141923',
                      border: '1px solid #252D3D',
                    }}
                  >
                    {copy.category && (
                      <p
                        className="text-[12px] font-extrabold tracking-[0.16em] uppercase"
                        style={{ color: '#E5484D' }}
                      >
                        {copy.category}
                      </p>
                    )}

                    <CoverBookArt />

                    <div className="space-y-3">
                      <h2
                        id={isActive ? 'exercise-laws-title' : undefined}
                        className="font-display text-[26px] sm:text-[28px] font-bold leading-[1.16] tracking-tight"
                        style={{ color: '#F8FAFC' }}
                      >
                        {copy.title}
                      </h2>
                      <p
                        className="text-[15.5px] leading-[1.55] max-w-[340px] mx-auto whitespace-pre-line"
                        style={{ color: '#CBD5E1' }}
                      >
                        {copy.body}
                      </p>
                    </div>

                    {copy.pill && (
                      <span
                        className="inline-flex items-center px-3.5 py-1.5 rounded-full text-[13px] font-semibold tabular-nums"
                        style={{
                          backgroundColor: '#0F141D',
                          border: '1px solid #252D3D',
                          color: '#E2E8F0',
                        }}
                      >
                        {copy.pill}
                      </span>
                    )}

                    {copy.takeaway && (
                      <div
                        className="w-full rounded-[16px] px-4 py-3 text-left"
                        style={{
                          backgroundColor: '#0F141D',
                          border: '1px solid #212A3A',
                          borderLeft: '3px solid #E5484D',
                        }}
                      >
                        <p
                          className="text-[14px] font-semibold leading-[1.45] text-center"
                          style={{ color: '#F1F5F9' }}
                        >
                          {copy.takeaway}
                        </p>
                      </div>
                    )}

                    <span
                      className="text-[13px] font-semibold pt-0.5"
                      style={{ color: '#94A3B8' }}
                    >
                      {lang === 'en' ? 'Swipe →' : 'Aage swipe karein →'}
                    </span>
                  </article>
                </section>
              );
            }

            if (page.isFinale) {
              return (
                <section
                  key={page.id}
                  aria-label={`${page.numberLabel}: ${copy.title}`}
                  className="shrink-0 w-full h-full px-5 py-4 flex items-center justify-center"
                  style={{
                    flex: '0 0 100%',
                    scrollSnapAlign: 'center',
                    scrollSnapStop: 'always',
                  }}
                >
                  <article
                    className="w-full max-w-[440px] max-h-full overflow-y-auto rounded-[24px] px-7 py-12 flex flex-col items-center justify-center text-center gap-6"
                    style={{
                      backgroundColor: '#181219',
                      border: '1px solid rgba(229, 72, 77, 0.55)',
                    }}
                  >
                    <p
                      className="text-[12.5px] font-extrabold tracking-[0.18em] uppercase tabular-nums"
                      style={{ color: '#FF7075' }}
                    >
                      {page.numberLabel}
                    </p>

                    <h2
                      id={isActive ? 'exercise-laws-title' : undefined}
                      className="font-display text-[32px] sm:text-[36px] font-black uppercase leading-[1.08] tracking-[0.04em]"
                      style={{ color: '#FFFFFF' }}
                    >
                      {copy.title}
                    </h2>

                    <div
                      aria-hidden="true"
                      className="w-[48px] h-[3px] rounded-full shrink-0"
                      style={{ backgroundColor: '#E5484D' }}
                    />

                    <p
                      className="text-[17px] sm:text-[18px] font-medium leading-[1.65] whitespace-pre-line max-w-[360px]"
                      style={{ color: '#F1F5F9' }}
                    >
                      {copy.body}
                    </p>
                  </article>
                </section>
              );
            }

            return (
              <section
                key={page.id}
                aria-label={`${page.numberLabel}: ${copy.title}`}
                className="shrink-0 w-full h-full px-5 py-4 flex items-center justify-center"
                style={{
                  flex: '0 0 100%',
                  scrollSnapAlign: 'center',
                  scrollSnapStop: 'always',
                }}
              >
                <article
                  className="w-full max-w-[440px] max-h-full overflow-y-auto rounded-[24px] px-6 py-7 flex flex-col justify-between gap-6"
                  style={{
                    backgroundColor: '#141923',
                    border: '1px solid #252D3D',
                  }}
                >
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="inline-flex items-center px-3 py-1 rounded-full text-[12px] font-extrabold tracking-[0.12em] uppercase tabular-nums"
                        style={{
                          backgroundColor: '#2A181C',
                          border: '1px solid #4A232B',
                          color: '#FF7075',
                        }}
                      >
                        {page.numberLabel}
                      </span>
                      {copy.category && (
                        <span
                          className="inline-flex items-center px-2.5 py-1 rounded-full text-[11.5px] font-semibold"
                          style={{
                            backgroundColor: '#0F141D',
                            border: '1px solid #252D3D',
                            color: '#94A3B8',
                          }}
                        >
                          {copy.category}
                        </span>
                      )}
                    </div>

                    <h2
                      id={isActive ? 'exercise-laws-title' : undefined}
                      className="font-display text-[23px] sm:text-[24px] font-bold leading-[1.22] tracking-tight"
                      style={{ color: '#F8FAFC' }}
                    >
                      {copy.title}
                    </h2>

                    <p
                      className="text-[16px] leading-[1.6] whitespace-pre-line"
                      style={{ color: '#CBD5E1' }}
                    >
                      {copy.body}
                    </p>
                  </div>

                  {copy.takeaway && (
                    <div
                      className="rounded-[16px] px-4 py-3.5"
                      style={{
                        backgroundColor: '#0F141D',
                        border: '1px solid #212A3A',
                        borderLeft: '3px solid #E5484D',
                      }}
                    >
                      <p
                        className="text-[14.5px] font-semibold leading-[1.48]"
                        style={{ color: '#F1F5F9' }}
                      >
                        {copy.takeaway}
                      </p>
                    </div>
                  )}
                </article>
              </section>
            );
          })}
        </div>

        {/* Bottom Navigation Footer: 16 Compact Dots + Prev / Next (or Done) */}
        <footer
          className="px-5 pt-2 shrink-0 max-w-[480px] w-full mx-auto space-y-3"
          style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 18px)' }}
        >
          {/* 16 Tappable Indicator Dots (fits cleanly on 360px) */}
          <div
            className="flex items-center justify-center gap-[5px]"
            role="tablist"
            aria-label="Pages"
          >
            {EXERCISE_LAW_PAGES.map((page, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={page.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={idx === 0 ? 'Intro page' : `Law ${idx}`}
                  onClick={() => goToPage(idx)}
                  className="h-[5px] rounded-full shrink-0"
                  style={{
                    width: active ? '16px' : '5px',
                    backgroundColor: active ? '#E5484D' : '#334155',
                    transition: 'background-color 160ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                />
              );
            })}
          </div>

          {/* Prev / Next / Done Controls */}
          <div className="flex items-center justify-between gap-3">
            <button
              id="laws-prev-btn"
              type="button"
              disabled={isFirst}
              onClick={() => goToPage(activeIndex - 1)}
              className="flex-1 min-h-[44px] px-4 rounded-full flex items-center justify-center gap-1.5 text-[14px] font-semibold tap-bounce disabled:opacity-35"
              style={{
                backgroundColor: '#141923',
                border: '1px solid #252D3D',
                color: '#E2E8F0',
              }}
            >
              <ChevronLeft className="w-4 h-4 shrink-0" strokeWidth={2.4} aria-hidden="true" />
              <span>{lang === 'en' ? 'Prev' : 'Peeche'}</span>
            </button>

            <button
              id="laws-next-btn"
              type="button"
              onClick={() => {
                if (isLast) onClose();
                else goToPage(activeIndex + 1);
              }}
              className="flex-1 min-h-[44px] px-4 rounded-full flex items-center justify-center gap-1.5 text-[14px] font-bold text-white tap-bounce"
              style={{
                backgroundColor: '#E5484D',
              }}
            >
              {isLast ? (
                <>
                  <span>{lang === 'en' ? 'Done' : 'Band Karein'}</span>
                  <Check className="w-4 h-4 shrink-0" strokeWidth={2.6} aria-hidden="true" />
                </>
              ) : (
                <>
                  <span>{lang === 'en' ? 'Next' : 'Aage'}</span>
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
