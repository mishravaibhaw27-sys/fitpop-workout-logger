import { useEffect, useRef, useState } from 'react';
import { triggerHaptic } from '../utils/haptics';

interface LaunchIntroProps {
  savedName: string | null;
  appTheme: 'light' | 'dark';
  onSaveName: (name: string) => void;
  onStartAppReveal: () => void;
  onComplete: () => void;
}

export function LaunchIntro({
  savedName,
  appTheme,
  onSaveName,
  onStartAppReveal,
  onComplete,
}: LaunchIntroProps) {
  const [phase, setPhase] = useState<'ask' | 'enter' | 'exit' | 'skip'>(
    savedName ? 'enter' : 'ask'
  );
  const [displayName, setDisplayName] = useState<string>(savedName ?? '');
  const [inputValue, setInputValue] = useState('');
  const [shake, setShake] = useState(false);

  const timersRef = useRef<number[]>([]);
  const finishedRef = useRef(false);
  const revealStartedRef = useRef(false);
  const sequenceStartedRef = useRef(false);
  const appThemeRef = useRef(appTheme);
  appThemeRef.current = appTheme;
  const inputRef = useRef<HTMLInputElement>(null);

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

  const startRevealSequence = () => {
    if (sequenceStartedRef.current) return;
    sequenceStartedRef.current = true;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      const tReveal = window.setTimeout(() => triggerRevealOnce(), 320);
      const tDone = window.setTimeout(() => finishOnce(), 450);
      timersRef.current.push(tReveal, tDone);
      return;
    }

    // 1550ms: begin 330ms zoom-through exit (1550 -> 1880ms)
    const tExit = window.setTimeout(() => {
      setPhase('exit');
    }, 1550);

    // 1720ms: start main app pop-in (overlaps final 160ms of exit for zero dead gap)
    const tReveal = window.setTimeout(() => {
      triggerRevealOnce();
    }, 1720);

    // 1880ms: unmount overlay cleanly
    const tDone = window.setTimeout(() => {
      finishOnce();
    }, 1880);

    timersRef.current.push(tExit, tReveal, tDone);
  };

  // Ensure Android status bar matches dark intro canvas while mounted & clean up timers on unmount only
  useEffect(() => {
    const meta = document.getElementById('meta-theme-color');
    if (meta) {
      meta.setAttribute('content', '#0B0D12');
    }
    if (savedName) {
      startRevealSequence();
    } else {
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

  const handleSubmitName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inputValue.trim();
    if (!cleaned) {
      triggerHaptic('error');
      setShake(false);
      window.requestAnimationFrame(() => setShake(true));
      return;
    }
    triggerHaptic('done');
    onSaveName(cleaned);
    setDisplayName(cleaned);
    setPhase('enter');
    startRevealSequence();
  };

  const handleSkip = () => {
    if (phase === 'ask' || phase === 'skip') return;
    triggerHaptic('tap');
    clearAllTimers();
    setPhase('skip');
    triggerRevealOnce();
    const tDone = window.setTimeout(() => finishOnce(), 180);
    timersRef.current.push(tDone);
  };

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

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

  const stageClass = prefersReduced
    ? 'animate-intro-reduced'
    : phase === 'exit'
    ? 'animate-intro-stage-exit'
    : phase === 'skip'
    ? 'animate-intro-skip-exit'
    : 'animate-intro-stage-zoom';

  return (
    <div
      id="launch-greeting-screen"
      role="status"
      aria-live="polite"
      onClick={handleSkip}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden select-none cursor-pointer ${stageClass}`}
      style={{
        background: 'radial-gradient(circle at 50% 48%, #161B26 0%, #0B0D12 68%)',
        color: '#FFFFFF',
      }}
    >
      {/* Subtle very low-opacity flat dark gym silhouettes */}
      <svg
        viewBox="0 0 390 844"
        className="absolute inset-0 w-full h-full pointer-events-none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {/* Rack uprights */}
        <rect x="34" y="180" width="8" height="470" rx="4" fill="#FFFFFF" opacity="0.06" />
        <rect x="348" y="180" width="8" height="470" rx="4" fill="#FFFFFF" opacity="0.06" />
        <rect x="28" y="250" width="20" height="6" rx="3" fill="#FFFFFF" opacity="0.06" />
        <rect x="342" y="250" width="20" height="6" rx="3" fill="#FFFFFF" opacity="0.06" />
        {/* Faint barbell plates in background corners */}
        <circle cx="56" cy="640" r="34" fill="#FFFFFF" opacity="0.06" />
        <circle cx="56" cy="640" r="12" fill="#0B0D12" />
        <circle cx="334" cy="640" r="40" fill="#FFFFFF" opacity="0.06" />
        <circle cx="334" cy="640" r="14" fill="#0B0D12" />
        {/* Floor line */}
        <rect x="40" y="672" width="310" height="3" rx="1.5" fill="#FFFFFF" opacity="0.08" />
      </svg>

      {/* Center Content Stack: Greeting slightly above cartoon lifter */}
      <div className="relative flex flex-col items-center justify-center px-6 w-full max-w-md -mt-4">
        <div
          className="text-center mb-5 max-w-full animate-intro-text"
          style={{ zIndex: 2 }}
        >
          <p
            className="font-medium leading-tight mb-1"
            style={{
              fontSize: 'clamp(1rem, 3.8vw, 1.35rem)',
              color: '#A1ABB8',
            }}
          >
            Hello,
          </p>
          <h1
            className="font-display font-bold tracking-tight leading-[1.08] break-words"
            style={{
              fontSize: 'clamp(2.3rem, 9.5vw, 4.1rem)',
              color: '#FFFFFF',
            }}
          >
            {displayName}
          </h1>
        </div>

        {/* Lively flat-cartoon dark gym lifter performing 2 smooth dumbbell reps */}
        <div
          className="w-[230px] h-[180px] pointer-events-none animate-intro-lifter"
          style={{ opacity: 0.56 }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 220 170" className="w-full h-full">
            {/* Floor mat shadow */}
            <ellipse cx="110" cy="156" rx="68" ry="6" fill="#000000" opacity="0.5" />
            <rect x="46" y="152" width="128" height="4" rx="2" fill="#283344" opacity="0.7" />

            {/* Legs */}
            <path d="M 96 108 L 91 148" stroke="#1F2937" strokeWidth="14" strokeLinecap="round" />
            <path d="M 124 108 L 129 148" stroke="#1F2937" strokeWidth="14" strokeLinecap="round" />
            {/* Shoes with coral accent */}
            <path d="M 79 149 C 79 144 85 142 94 142 L 99 152 L 79 152 Z" fill="#E5484D" />
            <path d="M 141 149 C 141 144 135 142 126 142 L 121 152 L 141 152 Z" fill="#E5484D" />

            {/* Shorts */}
            <rect x="85" y="96" width="50" height="22" rx="9" fill="#283344" />

            {/* Subtle breathing torso + head */}
            <g className="intro-body-squeeze">
              <path
                d="M 78 58 C 78 50 86 46 110 46 C 134 46 142 50 142 58 L 134 102 L 86 102 Z"
                fill="#1F2937"
              />
              {/* Head */}
              <circle cx="110" cy="30" r="16" fill="#283344" />
              {/* Coral headband */}
              <rect x="94" y="21" width="32" height="5.5" rx="2.75" fill="#E5484D" />
              <circle cx="127" cy="24" r="3" fill="#E5484D" />
              {/* Eyes focused */}
              <circle cx="104" cy="32" r="2" fill="#9AA4B2" />
              <circle cx="116" cy="32" r="2" fill="#9AA4B2" />

              {/* Left upper arm */}
              <path d="M 80 56 L 68 82" stroke="#283344" strokeWidth="13" strokeLinecap="round" />
              {/* Left animated forearm + dumbbell */}
              <g className="intro-arm-l" style={{ transformOrigin: '68px 82px' }}>
                <path d="M 68 82 L 42 82" stroke="#283344" strokeWidth="11.5" strokeLinecap="round" />
                {/* Coral wristband */}
                <rect x="44" y="76" width="6" height="12" rx="3" fill="#E5484D" />
                {/* Left Dumbbell */}
                <g transform="translate(36, 82)">
                  <rect x="-4" y="-14" width="8" height="28" rx="3" fill="#3B475C" />
                  <rect x="-12" y="-18" width="7" height="36" rx="3" fill="#3B475C" />
                  <rect x="5" y="-18" width="7" height="36" rx="3" fill="#3B475C" />
                </g>
              </g>

              {/* Right upper arm */}
              <path d="M 140 56 L 152 82" stroke="#283344" strokeWidth="13" strokeLinecap="round" />
              {/* Right animated forearm + dumbbell */}
              <g className="intro-arm-r" style={{ transformOrigin: '152px 82px' }}>
                <path d="M 152 82 L 178 82" stroke="#283344" strokeWidth="11.5" strokeLinecap="round" />
                {/* Coral wristband */}
                <rect x="170" y="76" width="6" height="12" rx="3" fill="#E5484D" />
                {/* Right Dumbbell */}
                <g transform="translate(184, 82)">
                  <rect x="-4" y="-14" width="8" height="28" rx="3" fill="#3B475C" />
                  <rect x="-12" y="-18" width="7" height="36" rx="3" fill="#3B475C" />
                  <rect x="5" y="-18" width="7" height="36" rx="3" fill="#3B475C" />
                </g>
              </g>

              {/* Playful amber pop-line effort ticks at top of each rep */}
              <g className="intro-pop-tick" style={{ transformOrigin: '60px 42px' }}>
                <line x1="54" y1="36" x2="46" y2="28" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
                <line x1="65" y1="32" x2="64" y2="22" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
              </g>
              <g className="intro-pop-tick" style={{ transformOrigin: '160px 42px' }}>
                <line x1="166" y1="36" x2="174" y2="28" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
                <line x1="155" y1="32" x2="156" y2="22" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
              </g>
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}
