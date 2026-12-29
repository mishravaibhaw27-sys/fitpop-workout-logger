import { useEffect, useRef, useState } from 'react';
import { drawNextLaunchQuote } from '../data/launchQuotes';
import { AccessibleOverlay } from './AccessibleOverlay';

interface LaunchIntroProps {
  savedName: string | null;
  appTheme: 'light' | 'dark';
  onSaveName: (name: string) => void;
  onStartAppReveal: () => void;
  onComplete: () => void;
}

const SWIPE_THRESHOLD_PX = 72;
const FLICK_VELOCITY_PX_MS = -0.45;
const FLICK_MIN_PX = 28;
const CAPTURE_START_PX = 10;
const MAX_PULL_DOWN_PX = 22;

export function LaunchIntro({
  savedName,
  appTheme,
  onSaveName,
  onStartAppReveal,
  onComplete,
}: LaunchIntroProps) {
  const [phase, setPhase] = useState<'ask' | 'curtain' | 'unlocking'>(
    savedName ? 'curtain' : 'ask'
  );
  const [displayName, setDisplayName] = useState<string>(savedName ?? '');
  const [quote, setQuote] = useState<string>(() => drawNextLaunchQuote());
  const [inputValue, setInputValue] = useState('');
  const [shake, setShake] = useState(false);

  // GPU-only drag transform state & gentle tap-nudge cue
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [nudgeCount, setNudgeCount] = useState(0);

  const timersRef = useRef<number[]>([]);
  const finishedRef = useRef(false);
  const revealStartedRef = useRef(false);
  const appThemeRef = useRef(appTheme);
  appThemeRef.current = appTheme;
  const inputRef = useRef<HTMLInputElement>(null);

  // Active pointer tracking for swipe-up gesture
  const pointerIdRef = useRef<number | null>(null);
  const capturedRef = useRef(false);
  const startYRef = useRef(0);
  const lastYRef = useRef(0);
  const lastTimeRef = useRef(0);
  const velocityYRef = useRef(0);
  const didDragRef = useRef(false);

  const clearAllTimers = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  };

  const restoreThemeColor = () => {
    const meta = document.getElementById('meta-theme-color');
    if (meta) {
      meta.setAttribute('content', appThemeRef.current === 'dark' ? '#141821' : '#FFFFFF');
    }
  };

  const triggerRevealOnce = () => {
    if (revealStartedRef.current) return;
    revealStartedRef.current = true;
    restoreThemeColor();
    onStartAppReveal();
  };

  const finishOnce = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    clearAllTimers();
    restoreThemeColor();
    onComplete();
  };

  // Match Android status bar to solid dark curtain while mounted, clean up on unmount
  useEffect(() => {
    const meta = document.getElementById('meta-theme-color');
    if (meta) {
      meta.setAttribute('content', '#0B0D12');
    }
    if (!savedName) {
      const tFocus = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 120);
      timersRef.current.push(tFocus);
    }
    return () => {
      clearAllTimers();
      restoreThemeColor();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const unlockCurtain = () => {
    if (phase !== 'curtain' || finishedRef.current) return;
    setIsDragging(false);
    setPhase('unlocking');
    triggerRevealOnce();

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const exitMs = prefersReduced ? 140 : 290;

    const tDone = window.setTimeout(() => {
      finishOnce();
    }, exitMs);
    timersRef.current.push(tDone);
  };

  const handleSubmitName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inputValue.trim();
    if (!cleaned) {
      setShake(false);
      window.requestAnimationFrame(() => setShake(true));
      return;
    }
    onSaveName(cleaned);
    setDisplayName(cleaned);
    if (!quote) {
      setQuote(drawNextLaunchQuote());
    }
    setPhase('curtain');
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase !== 'curtain' || pointerIdRef.current !== null) return;
    pointerIdRef.current = e.pointerId;
    capturedRef.current = false;
    didDragRef.current = false;
    startYRef.current = e.clientY;
    lastYRef.current = e.clientY;
    lastTimeRef.current = e.timeStamp;
    velocityYRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase !== 'curtain' || pointerIdRef.current !== e.pointerId) return;
    const rawDelta = e.clientY - startYRef.current;
    const dt = e.timeStamp - lastTimeRef.current;
    if (dt > 0) {
      velocityYRef.current = (e.clientY - lastYRef.current) / dt;
      lastYRef.current = e.clientY;
      lastTimeRef.current = e.timeStamp;
    }

    // Only begin active drag & pointer capture after deliberate vertical movement
    // so simple taps on Name, Quote, or bottom button pass through cleanly.
    if (!capturedRef.current && Math.abs(rawDelta) > CAPTURE_START_PX) {
      capturedRef.current = true;
      didDragRef.current = true;
      setIsDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Safe fallback
      }
    }

    if (!capturedRef.current) return;

    if (rawDelta <= 0) {
      setDragY(rawDelta);
    } else {
      setDragY(Math.min(MAX_PULL_DOWN_PX, rawDelta * 0.14));
    }
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    pointerIdRef.current = null;
    const wasCaptured = capturedRef.current;
    capturedRef.current = false;

    if (wasCaptured) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Safe fallback
      }
    }

    const totalDelta = e.clientY - startYRef.current;
    const isFlickUp =
      wasCaptured &&
      totalDelta <= -FLICK_MIN_PX &&
      velocityYRef.current <= FLICK_VELOCITY_PX_MS;

    if (wasCaptured && (totalDelta <= -SWIPE_THRESHOLD_PX || isFlickUp)) {
      unlockCurtain();
      return;
    }

    setIsDragging(false);
    setDragY(0);
  };

  const handleSurfaceClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (phase !== 'curtain' || didDragRef.current) return;
    // Let the bottom unlock button handle its own click without double-triggering
    if ((e.target as HTMLElement | null)?.closest('button')) return;
    setNudgeCount((c) => c + 1);
  };

  const handleButtonKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (phase !== 'curtain') return;
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      unlockCurtain();
    }
  };

  if (phase === 'ask') {
    return (
      <AccessibleOverlay
        isOpen
        bare
        closeOnBack={false}
        dismissible={false}
        manageFocus={false}
        id="launch-name-setup"
        onClose={() => {}}
      >
        <div
          id="name-setup-screen"
          role="dialog"
          aria-modal="true"
          aria-labelledby="name-setup-heading"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center px-6"
          style={{ backgroundColor: '#0B0D12', color: '#FFFFFF' }}
        >
          <form
            onSubmit={handleSubmitName}
            className={`w-full max-w-xs flex flex-col items-center gap-5 ${shake ? 'animate-shake-x' : ''}`}
            onAnimationEnd={() => setShake(false)}
          >
            <h1
              id="name-setup-heading"
              className="font-display font-bold text-center tracking-tight"
              style={{ fontSize: 'clamp(1.7rem, 7vw, 2.2rem)', color: '#FFFFFF' }}
            >
              What&apos;s your name?
            </h1>

            <input
              ref={inputRef}
              id="name-setup-input"
              type="text"
              aria-label="Your name"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Your name"
              maxLength={40}
              autoComplete="given-name"
              className="w-full h-[52px] rounded-2xl px-4 text-center font-semibold outline-none"
              style={{
                backgroundColor: '#1E2430',
                color: '#FFFFFF',
                fontSize: '16px',
                border: 'none',
              }}
            />

            <button
              id="name-setup-continue-btn"
              type="submit"
              className="px-9 h-[48px] rounded-full font-display font-semibold text-[16px] text-white tap-bounce"
              style={{ backgroundColor: '#E5484D' }}
            >
              Continue
            </button>
          </form>
        </div>
      </AccessibleOverlay>
    );
  }

  const isUnlocking = phase === 'unlocking';
  const dragOpacity =
    isUnlocking
      ? 0
      : dragY < 0
      ? Math.max(0.75, 1 - Math.abs(dragY) / 560)
      : 1;

  return (
    <AccessibleOverlay
      isOpen
      bare
      closeOnBack={false}
      dismissible={false}
      manageFocus={false}
      id="launch-curtain-overlay"
      onClose={() => {}}
    >
    <div
      id="launch-greeting-screen"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome screen"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClick={handleSurfaceClick}
      className="fixed inset-x-0 top-0 z-[100] flex flex-col justify-between overflow-hidden launch-curtain-height"
      style={{
        backgroundColor: '#0B0D12',
        color: '#FFFFFF',
        touchAction: 'none',
        userSelect: isDragging ? 'none' : undefined,
        transform: isUnlocking
          ? 'translate3d(0, -100%, 0)'
          : `translate3d(0, ${dragY}px, 0)`,
        opacity: dragOpacity,
        transition: isDragging
          ? 'none'
          : isUnlocking
          ? 'transform 290ms cubic-bezier(0.22, 1, 0.36, 1), opacity 260ms ease-out'
          : 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease-out',
        willChange: 'transform, opacity',
      }}
    >
      {/* Top Section: User's Name in upper area (one semantic h1 for TalkBack) */}
      <header
        className="w-full text-center px-6 animate-intro-text"
        style={{ paddingTop: 'calc(env(safe-area-inset-top) + 36px)' }}
      >
        <h1
          id="launch-greeting-heading"
          className="font-display tracking-tight break-words max-w-full"
          style={{ color: '#FFFFFF' }}
        >
          <span
            className="block leading-tight mb-1"
            style={{
              fontSize: 'clamp(1.1rem, 4.2vw, 1.35rem)',
              color: '#A1ABB8',
              fontWeight: 400,
            }}
          >
            Hello,{' '}
          </span>
          <span
            className="block leading-[1.08]"
            style={{
              fontSize: 'clamp(2.3rem, 9.8vw, 3.8rem)',
              color: '#FFFFFF',
              fontWeight: 700,
            }}
          >
            {displayName}
          </span>
        </h1>
      </header>

      {/* Middle Section: Large Simple English Quote (plain semantic p) */}
      <main className="w-full px-6 flex items-center justify-center animate-intro-text">
        <p
          id="launch-quote-text"
          className="text-center"
          style={{
            maxWidth: '380px',
            margin: '0 auto',
            fontSize: 'clamp(1.5rem, 6.2vw, 2.05rem)',
            fontWeight: 600,
            lineHeight: 1.35,
            color: '#F1F5F9',
            textWrap: 'balance',
          }}
        >
          {quote}
        </p>
      </main>

      {/* Bottom Section: Minimal TalkBack-Friendly Swipe-Up Button */}
      <div
        className="w-full flex justify-center"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 28px)' }}
      >
        <button
          id="launch-open-btn"
          type="button"
          onClick={unlockCurtain}
          onKeyDown={handleButtonKeyDown}
          aria-label="Open Grow Day By Day app. Double tap or swipe up."
          className="flex flex-col items-center gap-1.5 px-6 py-2 bg-transparent border-0 outline-none select-none cursor-pointer focus-visible:ring-2 focus-visible:ring-slate-500 rounded-full"
        >
          <span
            key={nudgeCount}
            className={nudgeCount > 0 ? 'animate-swipe-nudge' : undefined}
            aria-hidden="true"
          >
            <svg
              width="22"
              height="13"
              viewBox="0 0 22 13"
              fill="none"
              className="animate-swipe-chevron"
              aria-hidden="true"
            >
              <path
                d="M2.5 10.5L11 2.5L19.5 10.5"
                stroke="#94A3B8"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span
            aria-hidden="true"
            style={{
              fontSize: '12.5px',
              letterSpacing: '0.06em',
              color: '#94A3B8',
              fontWeight: 500,
            }}
          >
            Swipe up
          </span>
        </button>
      </div>
    </div>
    </AccessibleOverlay>
  );
}
