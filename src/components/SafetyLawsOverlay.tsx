import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  SAFETY_LAW_PAGES,
  loadSafetyLawsLang,
  saveSafetyLawsLang,
  type SafetyLawLang,
} from '../data/safetyLaws';
import { AccessibleOverlay } from './AccessibleOverlay';

interface SafetyLawsOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

function CoverShieldAlertArt() {
  return (
    <svg
      width="74"
      height="78"
      viewBox="0 0 74 78"
      fill="none"
      aria-hidden="true"
      className="mx-auto shrink-0"
    >
      <path
        d="M37 6L10 17V36C10 53.5 21.6 66.8 37 72C52.4 66.8 64 53.5 64 36V17L37 6Z"
        fill="#1F1B12"
        stroke="#F59E0B"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M37 14L18 22V36C18 49.4 26.5 59.8 37 64.2C47.5 59.8 56 49.4 56 36V22L37 14Z"
        fill="#141923"
        stroke="#4D3A16"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <rect x="34.2" y="25" width="5.6" height="19" rx="2.8" fill="#F59E0B" />
      <circle cx="37" cy="51.5" r="3.4" fill="#F59E0B" />
    </svg>
  );
}

/**
 * Always-dark solid matte full-screen swipeable reader for Safety Guidance: 10 Safety Laws.
 * Cover + Laws 01–10 (11 horizontal scroll-snap pages), live English | Hinglish toggle,
 * amber safety theme with coral highlight on Law 05 red flags, zero blur, zero drop-shadow.
 */
export function SafetyLawsOverlay({ isOpen, onClose }: SafetyLawsOverlayProps) {
  const [lang, setLang] = useState<SafetyLawLang>(() => loadSafetyLawsLang());
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const totalPages = SAFETY_LAW_PAGES.length; // 11 (Cover + 10 Laws)
  const totalLaws = totalPages - 1; // 10

  // Sync saved language preference and start cleanly on Cover whenever opened
  useEffect(() => {
    if (!isOpen) return;
    setLang(loadSafetyLawsLang());
    setActiveIndex(0);
    const id = window.requestAnimationFrame(() => {
      if (scrollerRef.current) {
        scrollerRef.current.scrollLeft = 0;
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, [isOpen]);

  // Match browser theme-color to solid matte dark reader while open
  useEffect(() => {
    if (!isOpen) return;
    const meta = document.querySelector('meta[name="theme-color"]');
    const prev = meta?.getAttribute('content') ?? null;
    meta?.setAttribute('content', '#0B0D12');
    return () => {
      if (meta && prev) meta.setAttribute('content', prev);
    };
  }, [isOpen]);

  const handleSetLang = useCallback((next: SafetyLawLang) => {
    setLang(next);
    saveSafetyLawsLang(next);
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
      id="safety-laws-overlay"
      ariaLabelledBy="safety-laws-title"
      closeOnBack
      bare
      className="fixed inset-0 flex flex-col"
    >
      <div
        className="w-full h-[100dvh] flex flex-col overflow-hidden"
        style={{ backgroundColor: '#0B0D12', color: '#F8FAFC' }}
      >
        {/* Top Bar: SAFETY GUIDANCE eyebrow + counter (left) | English | Hinglish + × Close (right) */}
        <div
          className="px-4 pb-2.5 flex items-center justify-between gap-2 shrink-0"
          style={{ paddingTop: 'calc(env(safe-area-inset-top) + 12px)' }}
        >
          <div className="min-w-0">
            <p
              className="text-[11px] font-extrabold tracking-[0.14em] uppercase leading-none"
              style={{ color: '#F59E0B' }}
            >
              SAFETY GUIDANCE
            </p>
            <span
              id="safety-laws-counter"
              className="block text-[12.5px] font-bold tracking-wide tabular-nums whitespace-nowrap mt-1 leading-none"
              style={{ color: '#CBD5E1' }}
            >
              {pageLabel}
            </span>
          </div>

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
                id="safety-lang-en"
                type="button"
                aria-pressed={lang === 'en'}
                onClick={() => handleSetLang('en')}
                className="h-8 px-2.5 rounded-full text-[12px] font-semibold tap-bounce whitespace-nowrap"
                style={
                  lang === 'en'
                    ? { backgroundColor: '#F59E0B', color: '#0B0D12' }
                    : { color: '#94A3B8' }
                }
              >
                English
              </button>
              <button
                id="safety-lang-hi"
                type="button"
                aria-pressed={lang === 'hi'}
                onClick={() => handleSetLang('hi')}
                className="h-8 px-2.5 rounded-full text-[12px] font-semibold tap-bounce whitespace-nowrap"
                style={
                  lang === 'hi'
                    ? { backgroundColor: '#F59E0B', color: '#0B0D12' }
                    : { color: '#94A3B8' }
                }
              >
                Hinglish
              </button>
            </div>

            <button
              id="safety-close-btn"
              type="button"
              onClick={onClose}
              aria-label="Close Safety Guidance"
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

        {/* Thin flat amber progress bar (compositor-only scaleX) */}
        <div
          className="w-full h-[3px] shrink-0 overflow-hidden"
          style={{ backgroundColor: '#1A202D' }}
          aria-hidden="true"
        >
          <div
            className="h-full w-full origin-left"
            style={{
              backgroundColor: '#F59E0B',
              transform: `scaleX(${progressScale})`,
              transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />
        </div>

        {/* Horizontal CSS Scroll-Snap Pages (guarded from edge swipe-back close) */}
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
          {SAFETY_LAW_PAGES.map((page, idx) => {
            const copy = page[lang];
            const isActive = idx === activeIndex;
            const accentColor = page.isRedFlag ? '#E5484D' : '#F59E0B';
            const badgeBg = page.isRedFlag ? '#2A181C' : '#261E11';
            const badgeBorder = page.isRedFlag ? '#4F242C' : '#4D3A16';
            const badgeText = page.isRedFlag ? '#FF7075' : '#FBBF24';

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
                      border: '1px solid rgba(245, 158, 11, 0.42)',
                    }}
                  >
                    {copy.category && (
                      <p
                        className="text-[12.5px] font-extrabold tracking-[0.16em] uppercase"
                        style={{ color: '#F59E0B' }}
                      >
                        {copy.category}
                      </p>
                    )}

                    <CoverShieldAlertArt />

                    <div className="space-y-3">
                      <h2
                        id={isActive ? 'safety-laws-title' : undefined}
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
                          border: '1px solid rgba(245, 158, 11, 0.35)',
                          color: '#FDE68A',
                        }}
                      >
                        {copy.pill}
                      </span>
                    )}

                    <div
                      className="w-full rounded-[16px] px-4 py-3 text-center"
                      style={{
                        backgroundColor: '#0F141D',
                        border: '1px solid #212A3A',
                        borderLeft: '3px solid #F59E0B',
                      }}
                    >
                      <p
                        className="text-[14px] font-semibold leading-[1.45]"
                        style={{ color: '#F1F5F9' }}
                      >
                        {copy.takeaway}
                      </p>
                    </div>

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
                    border: page.isRedFlag
                      ? '1px solid rgba(229, 72, 77, 0.5)'
                      : '1px solid rgba(245, 158, 11, 0.42)',
                  }}
                >
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="inline-flex items-center px-3 py-1 rounded-full text-[12px] font-extrabold tracking-[0.12em] uppercase tabular-nums"
                        style={{
                          backgroundColor: badgeBg,
                          border: `1px solid ${badgeBorder}`,
                          color: badgeText,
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
                            color: page.isRedFlag ? '#FCA5A5' : '#CBD5E1',
                          }}
                        >
                          {copy.category}
                        </span>
                      )}
                    </div>

                    <h2
                      id={isActive ? 'safety-laws-title' : undefined}
                      className="font-display text-[22px] sm:text-[24px] font-bold leading-[1.22] tracking-tight"
                      style={{ color: '#F8FAFC' }}
                    >
                      {copy.title}
                    </h2>

                    <p
                      className="text-[15.5px] sm:text-[16.5px] leading-[1.6] whitespace-pre-line"
                      style={{ color: '#CBD5E1' }}
                    >
                      {copy.body}
                    </p>
                  </div>

                  <div
                    className="rounded-[16px] px-4 py-3.5"
                    style={{
                      backgroundColor: '#0F141D',
                      border: '1px solid #212A3A',
                      borderLeft: `3px solid ${accentColor}`,
                    }}
                  >
                    <p
                      className="text-[14.5px] font-semibold leading-[1.48]"
                      style={{ color: '#F1F5F9' }}
                    >
                      {copy.takeaway}
                    </p>
                  </div>
                </article>
              </section>
            );
          })}
        </div>

        {/* Bottom Navigation Footer: 11 Dots + Prev / Next (or Done) */}
        <footer
          className="px-5 pt-2 shrink-0 max-w-[480px] w-full mx-auto space-y-3"
          style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 18px)' }}
        >
          <div
            className="flex items-center justify-center gap-[6px]"
            role="tablist"
            aria-label="Safety Pages"
          >
            {SAFETY_LAW_PAGES.map((page, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={page.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={idx === 0 ? 'Safety intro page' : `Safety law ${idx}`}
                  onClick={() => goToPage(idx)}
                  className="h-[6px] rounded-full shrink-0"
                  style={{
                    width: active ? '18px' : '6px',
                    backgroundColor: active ? '#F59E0B' : '#334155',
                    transition: 'background-color 160ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                />
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              id="safety-prev-btn"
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
              id="safety-next-btn"
              type="button"
              onClick={() => {
                if (isLast) onClose();
                else goToPage(activeIndex + 1);
              }}
              className="flex-1 min-h-[44px] px-4 rounded-full flex items-center justify-center gap-1.5 text-[14px] font-bold tap-bounce"
              style={{
                backgroundColor: '#F59E0B',
                color: '#0B0D12',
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
