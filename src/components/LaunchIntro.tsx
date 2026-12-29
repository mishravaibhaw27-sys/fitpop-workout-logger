import { useEffect, useRef, useState } from 'react';
import { drawNextLaunchQuote } from '../data/launchQuotes';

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

  // GPU-only drag transform state
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const timersRef = useRef<number[]>([]);
  const finishedRef = useRef(false);
  const revealStartedRef = useRef(false);
  const appThemeRef = useRef(appTheme);
  appThemeRef.current = appTheme;
  const inputRef = useRef<HTMLInputElement>(null);

  // Active pointer tracking for swipe-up gesture
  const pointerIdRef = useRef<number | null>(null);
  const startYRef = useRef(0);
  const lastYRef = useRef(0);
  const lastTimeRef = useRef(0);
  const velocityYRef = useRef(0);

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

  // Match Android status bar to dark curtain while mounted, clean up on unmount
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
    // Keep the drawn quote fresh (already drawn once on mount)
    if (!quote) {
      setQuote(drawNextLaunchQuote());
    }
    setPhase('curtain');
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase !== 'curtain' || pointerIdRef.current !== null) return;
    pointerIdRef.current = e.pointerId;
    startYRef.current = e.clientY;
    lastYRef.current = e.clientY;
    lastTimeRef.current = e.timeStamp;
    velocityYRef.current = 0;
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Safe fallback
    }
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

    if (rawDelta <= 0) {
      setDragY(rawDelta);
    } else {
      // Subtle rubber-band clamp on downward drag
      setDragY(Math.min(MAX_PULL_DOWN_PX, rawDelta * 0.14));
    }
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    pointerIdRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Safe fallback
    }

    const totalDelta = e.clientY - startYRef.current;
    const isFlickUp =
      totalDelta <= -FLICK_MIN_PX && velocityYRef.current <= FLICK_VELOCITY_PX_MS;

    if (totalDelta <= -SWIPE_THRESHOLD_PX || isFlickUp) {
      unlockCurtain();
    } else {
      setIsDragging(false);
      setDragY(0);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (phase !== 'curtain') return;
    if (e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      unlockCurtain();
    }
  };

  if (phase === 'ask') {
    return (
      <div
        id="name-setup-screen"
        role="dialog"
        aria-modal="true"
        aria-label="What's your name?"
        className="fixed inset-0 z-[100] flex flex-col items-center justify-center px-6"
        style={{ backgroundColor: '#0B0D12', color: '#FFFFFF' }}
      >
        <form
          onSubmit={handleSubmitName}
          className={`w-full max-w-xs flex flex-col items-center gap-5 ${shake ? 'animate-shake-x' : ''}`}
          onAnimationEnd={() => setShake(false)}
        >
          <h1
            className="font-display font-bold text-center tracking-tight"
            style={{ fontSize: 'clamp(1.7rem, 7vw, 2.2rem)', color: '#FFFFFF' }}
          >
            What&apos;s your name?
          </h1>

          <input
            ref={inputRef}
            id="name-setup-input"
            type="text"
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
    );
  }

  const isUnlocking = phase === 'unlocking';
  const dragOpacity =
    isUnlocking
      ? 0
      : dragY < 0
      ? Math.max(0.72, 1 - Math.abs(dragY) / 560)
      : 1;

  return (
    <div
      id="launch-greeting-screen"
      role="dialog"
      aria-modal="true"
      aria-label={`Hello, ${displayName}. Swipe up to open`}
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={handleKeyDown}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden select-none outline-none"
      style={{
        background: 'radial-gradient(circle at 50% 44%, #151A24 0%, #0B0D12 72%)',
        color: '#FFFFFF',
        touchAction: 'none',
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
      {/* Center Block: Name + One Short English Quote (optically centered slightly above middle) */}
      <div className="flex flex-col items-center text-center px-5 -mt-12 w-full max-w-sm animate-intro-text">
        <p
          className="font-medium leading-tight mb-1"
          style={{
            fontSize: 'clamp(0.95rem, 3.6vw, 1.2rem)',
            color: '#9AA4B2',
          }}
        >
          Hello,
        </p>

        <h1
          className="font-display font-bold tracking-tight leading-[1.08] break-words max-w-full"
          style={{
            fontSize: 'clamp(2rem, 8.5vw, 3.4rem)',
            color: '#FFFFFF',
          }}
        >
          {displayName}
        </h1>

        <p
          id="launch-quote-text"
          className="mt-6"
          style={{
            maxWidth: '330px',
            fontSize: 'clamp(0.95rem, 3.95vw, 1.12rem)',
            fontWeight: 400,
            lineHeight: 1.48,
            color: '#CBD5E1',
            textWrap: 'balance',
          }}
        >
          {quote}
        </p>
      </div>

      {/* Minimal Swipe-Up Cue (Bottom Safe Area) */}
      <div
        className="absolute left-0 right-0 flex flex-col items-center gap-1.5 pointer-events-none"
        style={{ bottom: 'calc(env(safe-area-inset-bottom) + 28px)' }}
        aria-hidden="true"
      >
        <svg
          width="20"
          height="12"
          viewBox="0 0 20 12"
          fill="none"
          className="animate-swipe-chevron"
        >
          <path
            d="M2.5 9.5L10 2.5L17.5 9.5"
            stroke="#9AA4B2"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span
          style={{
            fontSize: '11.5px',
            letterSpacing: '0.18em',
            color: '#6B7280',
            fontWeight: 500,
          }}
        >
          Swipe up
        </span>
      </div>
    </div>
  );
}
