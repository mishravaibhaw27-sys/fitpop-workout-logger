import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { getBodyTypeInfo } from '../data/bodyTypes';
import { drawNextLaunchQuote } from '../data/launchQuotes';
import type { BodyProfile, BodyTypeId, HeightUnit, WeightUnit } from '../types/workout';
import {
  hasCoreBodyProfile,
  isOnboardingDoneV2,
  markOnboardingDoneV2,
  normalizeBodyProfile,
} from '../utils/storage';
import { AccessibleOverlay } from './AccessibleOverlay';
import { BodyTypeSilhouette } from './BodyTypeReferenceOverlay';

interface LaunchIntroProps {
  savedName: string | null;
  savedProfile: BodyProfile;
  appTheme: 'light' | 'dark';
  onSaveOnboarding: (name: string | null, profile: BodyProfile) => void;
  onOpenBodyTypeGuide?: () => void;
  onOpenAppGuide?: () => void;
  onStartAppReveal: () => void;
  onComplete: () => void;
}

const SWIPE_THRESHOLD_PX = 72;
const FLICK_VELOCITY_PX_MS = -0.45;
const FLICK_MIN_PX = 28;
const CAPTURE_START_PX = 10;
const MAX_PULL_DOWN_PX = 22;

const KG_TO_LB = 2.20462;
const LB_TO_KG = 1 / KG_TO_LB;
const CM_TO_IN = 1 / 2.54;

function kgToDisplay(kg: number | null, unit: WeightUnit): string {
  if (kg === null) return '';
  if (unit === 'lbs') return String(Math.round(kg * KG_TO_LB * 10) / 10);
  return String(Number.isInteger(kg) ? kg : Math.round(kg * 10) / 10);
}

function cmToFtIn(cm: number | null): { ft: string; inches: string } {
  if (cm === null) return { ft: '', inches: '' };
  const totalIn = Math.round(cm * CM_TO_IN);
  return { ft: String(Math.floor(totalIn / 12)), inches: String(totalIn % 12) };
}

export function LaunchIntro({
  savedName,
  savedProfile,
  appTheme,
  onSaveOnboarding,
  onOpenBodyTypeGuide,
  onOpenAppGuide,
  onStartAppReveal,
  onComplete,
}: LaunchIntroProps) {
  const shouldShowOnboarding =
    !savedName || (!hasCoreBodyProfile(savedProfile) && !isOnboardingDoneV2());

  const [phase, setPhase] = useState<'ask' | 'curtain' | 'unlocking'>(
    shouldShowOnboarding ? 'ask' : 'curtain'
  );
  const [displayName, setDisplayName] = useState<string>(savedName ?? 'Athlete');
  const [quote, setQuote] = useState<string>(() => drawNextLaunchQuote());

  // Pre-fill existing saved name & body profile fields safely
  const [nameInput, setNameInput] = useState<string>(savedName ?? '');
  const [ageInput, setAgeInput] = useState<string>(
    savedProfile.age != null ? String(savedProfile.age) : ''
  );
  const [sex, setSex] = useState<'male' | 'female' | null>(savedProfile.sex ?? null);
  const [weightUnit, setWeightUnit] = useState<WeightUnit>(savedProfile.weightUnit);
  const [weightInput, setWeightInput] = useState<string>(() =>
    kgToDisplay(savedProfile.weightKg, savedProfile.weightUnit)
  );
  const [heightUnit, setHeightUnit] = useState<HeightUnit>(savedProfile.heightUnit);
  const [cmInput, setCmInput] = useState<string>(() =>
    savedProfile.heightCm !== null ? String(Math.round(savedProfile.heightCm)) : ''
  );
  const initFtIn = cmToFtIn(savedProfile.heightCm);
  const [ftInput, setFtInput] = useState<string>(initFtIn.ft);
  const [inInput, setInInput] = useState<string>(initFtIn.inches);
  const [bodyTypeDraft, setBodyTypeDraft] = useState<BodyTypeId | null>(savedProfile.bodyType ?? null);
  const [showBodyFat, setShowBodyFat] = useState<boolean>(savedProfile.bodyFatPct != null);
  const [bodyFatInput, setBodyFatInput] = useState<string>(
    savedProfile.bodyFatPct != null ? String(savedProfile.bodyFatPct) : ''
  );
  const [formError, setFormError] = useState<string | null>(null);

  // Sync bodyType when picked from stacked BodyTypeReferenceOverlay
  useEffect(() => {
    if (savedProfile.bodyType != null) {
      setBodyTypeDraft(savedProfile.bodyType);
    }
  }, [savedProfile.bodyType]);

  // GPU-only drag transform state & gentle tap-nudge cue
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [nudgeCount, setNudgeCount] = useState(0);

  const timersRef = useRef<number[]>([]);
  const finishedRef = useRef(false);
  const revealStartedRef = useRef(false);
  const appThemeRef = useRef(appTheme);
  appThemeRef.current = appTheme;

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

  useEffect(() => {
    const meta = document.getElementById('meta-theme-color');
    if (meta) meta.setAttribute('content', '#0B0D12');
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

  const switchWeightUnit = (nextUnit: WeightUnit) => {
    if (nextUnit === weightUnit) return;
    const trimmed = weightInput.trim();
    if (trimmed) {
      const n = Number(trimmed);
      if (Number.isFinite(n) && n > 0) {
        const kg = weightUnit === 'lbs' ? n * LB_TO_KG : n;
        setWeightInput(kgToDisplay(kg, nextUnit));
      }
    }
    setWeightUnit(nextUnit);
    setFormError(null);
  };

  const switchHeightUnit = (nextUnit: HeightUnit) => {
    if (nextUnit === heightUnit) return;
    let cm: number | null = null;
    if (heightUnit === 'cm' && cmInput.trim()) {
      const n = Number(cmInput.trim());
      if (Number.isFinite(n) && n > 0) cm = n;
    } else if (heightUnit === 'ft_in' && (ftInput.trim() || inInput.trim())) {
      const ft = ftInput.trim() ? Number(ftInput.trim()) : 0;
      const inc = inInput.trim() ? Number(inInput.trim()) : 0;
      if (Number.isFinite(ft) && Number.isFinite(inc) && inc >= 0 && inc < 12) {
        cm = (ft * 12 + inc) * 2.54;
      }
    }
    if (cm !== null) {
      if (nextUnit === 'cm') {
        setCmInput(String(Math.round(cm)));
      } else {
        const fi = cmToFtIn(cm);
        setFtInput(fi.ft);
        setInInput(fi.inches);
      }
    }
    setHeightUnit(nextUnit);
    setFormError(null);
  };

  const moveToCurtain = (resolvedName: string | null) => {
    markOnboardingDoneV2();
    setDisplayName(resolvedName?.trim() || savedName || 'Athlete');
    if (!quote) setQuote(drawNextLaunchQuote());
    setPhase('curtain');
  };

  const handleSaveAndContinue = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanedName = nameInput.trim() || savedName || null;

    // Validate filled optional fields
    let ageVal: number | null = null;
    if (ageInput.trim()) {
      const a = Number(ageInput.trim());
      if (!Number.isFinite(a) || a < 10 || a > 95) {
        setFormError('Please enter a valid age between 10 and 95.');
        return;
      }
      ageVal = Math.round(a);
    }

    let weightKg: number | null = null;
    if (weightInput.trim()) {
      const w = Number(weightInput.trim());
      const kg = weightUnit === 'lbs' ? w * LB_TO_KG : w;
      if (!Number.isFinite(kg) || kg < 25 || kg > 250) {
        setFormError(
          weightUnit === 'lbs'
            ? 'Please enter a valid weight between 55 and 551 lb.'
            : 'Please enter a valid weight between 25 and 250 kg.'
        );
        return;
      }
      weightKg = Math.round(kg * 10) / 10;
    }

    let heightCm: number | null = null;
    if (heightUnit === 'cm') {
      if (cmInput.trim()) {
        const c = Number(cmInput.trim());
        if (!Number.isFinite(c) || c < 100 || c > 240) {
          setFormError('Please enter a valid height between 100 and 240 cm.');
          return;
        }
        heightCm = Math.round(c * 10) / 10;
      }
    } else if (ftInput.trim() || inInput.trim()) {
      const ft = ftInput.trim() ? Number(ftInput.trim()) : 0;
      const inc = inInput.trim() ? Number(inInput.trim()) : 0;
      const c = (ft * 12 + inc) * 2.54;
      if (!Number.isFinite(ft) || !Number.isFinite(inc) || inc < 0 || inc >= 12 || c < 100 || c > 240) {
        setFormError("Please enter a valid height between 3'3\" and 7'10\" (in 0–11).");
        return;
      }
      heightCm = Math.round(c * 10) / 10;
    }

    let bfVal: number | null = null;
    if (bodyFatInput.trim()) {
      const bf = Number(bodyFatInput.trim());
      if (!Number.isFinite(bf) || bf < 5 || bf > 55) {
        setFormError('Body fat % should be between 5 and 55%.');
        return;
      }
      bfVal = Math.round(bf * 10) / 10;
    }

    const nextProfile = normalizeBodyProfile({
      weightKg,
      weightUnit,
      heightCm,
      heightUnit,
      age: ageVal,
      sex,
      bodyFatPct: bfVal,
      bodyType: bodyTypeDraft,
    });

    onSaveOnboarding(cleanedName, nextProfile);
    moveToCurtain(cleanedName);
  };

  const handleSkip = () => {
    // Preserve any already-saved userName / body profile fields untouched
    const cleanedName = nameInput.trim() || savedName || null;
    if (cleanedName && cleanedName !== savedName) {
      onSaveOnboarding(cleanedName, savedProfile);
    }
    moveToCurtain(cleanedName);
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
    const fieldStyle: React.CSSProperties = {
      backgroundColor: '#141923',
      color: '#FFFFFF',
      border: '1px solid #252D3D',
      fontSize: '16px',
    };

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
          className="fixed inset-0 z-[100] overflow-y-auto overscroll-contain"
          style={{
            backgroundColor: '#0B0D12',
            color: '#FFFFFF',
            paddingTop: 'calc(env(safe-area-inset-top) + 20px)',
            paddingBottom: 'calc(env(safe-area-inset-bottom) + 24px)',
            paddingLeft: '20px',
            paddingRight: '20px',
          }}
        >
          <form
            onSubmit={handleSaveAndContinue}
            className="w-full max-w-sm mx-auto flex flex-col gap-4 py-2"
          >
            {/* Header */}
            <div className="space-y-1">
              <p className="text-[11.5px] font-bold uppercase tracking-[0.14em]" style={{ color: '#E5484D' }}>
                Grow Day By Day
              </p>
              <h1
                id="name-setup-heading"
                className="font-display font-bold leading-tight tracking-tight"
                style={{ fontSize: 'clamp(1.55rem, 6.2vw, 2rem)', color: '#FFFFFF' }}
              >
                {savedName ? `Welcome back, ${savedName}` : 'Welcome — tell us about you'}
              </h1>
              <p className="text-[13px] leading-snug" style={{ color: '#94A3B8' }}>
                {savedName
                  ? 'Add your age, weight & height once for more accurate workout calories.'
                  : 'Used only on your phone for more accurate workout calories.'}
              </p>
            </div>

            {/* Name */}
            <div className="space-y-1.5">
              <label htmlFor="name-setup-input" className="text-[12px] font-semibold" style={{ color: '#CBD5E1' }}>
                Your Name
              </label>
              <input
                id="name-setup-input"
                type="text"
                aria-label="Your name"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Enter your name"
                maxLength={40}
                autoComplete="given-name"
                className="w-full h-[46px] rounded-[16px] px-3.5 font-semibold outline-none"
                style={fieldStyle}
              />
            </div>

            {/* 2-Column Row: Age & Sex */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="onb-age-input" className="text-[12px] font-semibold" style={{ color: '#CBD5E1' }}>
                  Age
                </label>
                <input
                  id="onb-age-input"
                  type="number"
                  inputMode="numeric"
                  aria-label="Age in years"
                  value={ageInput}
                  onChange={(e) => {
                    setAgeInput(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="e.g. 22"
                  className="w-full h-[46px] rounded-[16px] px-3.5 font-semibold tabular-nums outline-none"
                  style={fieldStyle}
                />
              </div>

              <div className="space-y-1.5">
                <span className="text-[12px] font-semibold block" style={{ color: '#CBD5E1' }}>
                  Sex
                </span>
                <div
                  className="h-[46px] rounded-[16px] p-1 grid grid-cols-3 gap-0.5"
                  style={{ backgroundColor: '#141923', border: '1px solid #252D3D' }}
                  role="group"
                  aria-label="Sex"
                >
                  {(
                    [
                      { id: 'male', label: 'M' },
                      { id: 'female', label: 'F' },
                      { id: null, label: 'Skip' },
                    ] as Array<{ id: 'male' | 'female' | null; label: string }>
                  ).map((opt) => {
                    const active = sex === opt.id;
                    return (
                      <button
                        key={String(opt.id)}
                        type="button"
                        onClick={() => setSex(opt.id)}
                        aria-label={opt.id === 'male' ? 'Male' : opt.id === 'female' ? 'Female' : 'Skip sex'}
                        className="rounded-[12px] text-[11.5px] font-bold"
                        style={
                          active
                            ? { backgroundColor: '#FFFFFF', color: '#0B0D12' }
                            : { color: '#94A3B8' }
                        }
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Body Weight */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="onb-weight-input" className="text-[12px] font-semibold" style={{ color: '#CBD5E1' }}>
                  Body Weight
                </label>
                <div
                  className="inline-flex p-0.5 rounded-full"
                  style={{ backgroundColor: '#141923', border: '1px solid #252D3D' }}
                  role="group"
                  aria-label="Weight unit"
                >
                  {(['kg', 'lbs'] as WeightUnit[]).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => switchWeightUnit(u)}
                      className="h-6 px-2.5 rounded-full text-[11px] font-bold"
                      style={
                        weightUnit === u
                          ? { backgroundColor: '#FFFFFF', color: '#0B0D12' }
                          : { color: '#94A3B8' }
                      }
                    >
                      {u === 'lbs' ? 'lb' : 'kg'}
                    </button>
                  ))}
                </div>
              </div>
              <div className="relative">
                <input
                  id="onb-weight-input"
                  type="number"
                  inputMode="decimal"
                  step="any"
                  aria-label={`Body weight in ${weightUnit === 'lbs' ? 'pounds' : 'kilograms'}`}
                  value={weightInput}
                  onChange={(e) => {
                    setWeightInput(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder={weightUnit === 'lbs' ? 'e.g. 154' : 'e.g. 70'}
                  className="w-full h-[46px] rounded-[16px] px-3.5 pr-11 font-semibold tabular-nums outline-none"
                  style={fieldStyle}
                />
                <span
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[12px] font-semibold pointer-events-none"
                  style={{ color: '#64748B' }}
                >
                  {weightUnit === 'lbs' ? 'lb' : 'kg'}
                </span>
              </div>
            </div>

            {/* Height */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor={heightUnit === 'cm' ? 'onb-height-cm' : 'onb-height-ft'}
                  className="text-[12px] font-semibold"
                  style={{ color: '#CBD5E1' }}
                >
                  Height
                </label>
                <div
                  className="inline-flex p-0.5 rounded-full"
                  style={{ backgroundColor: '#141923', border: '1px solid #252D3D' }}
                  role="group"
                  aria-label="Height unit"
                >
                  {(
                    [
                      { id: 'cm', label: 'cm' },
                      { id: 'ft_in', label: 'ft & in' },
                    ] as Array<{ id: HeightUnit; label: string }>
                  ).map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => switchHeightUnit(u.id)}
                      className="h-6 px-2.5 rounded-full text-[11px] font-bold"
                      style={
                        heightUnit === u.id
                          ? { backgroundColor: '#FFFFFF', color: '#0B0D12' }
                          : { color: '#94A3B8' }
                      }
                    >
                      {u.label}
                    </button>
                  ))}
                </div>
              </div>

              {heightUnit === 'cm' ? (
                <div className="relative">
                  <input
                    id="onb-height-cm"
                    type="number"
                    inputMode="numeric"
                    aria-label="Height in centimeters"
                    value={cmInput}
                    onChange={(e) => {
                      setCmInput(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    placeholder="e.g. 172"
                    className="w-full h-[46px] rounded-[16px] px-3.5 pr-11 font-semibold tabular-nums outline-none"
                    style={fieldStyle}
                  />
                  <span
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[12px] font-semibold pointer-events-none"
                    style={{ color: '#64748B' }}
                  >
                    cm
                  </span>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="relative">
                    <input
                      id="onb-height-ft"
                      type="number"
                      inputMode="numeric"
                      aria-label="Height feet"
                      value={ftInput}
                      onChange={(e) => {
                        setFtInput(e.target.value);
                        if (formError) setFormError(null);
                      }}
                      placeholder="5"
                      className="w-full h-[46px] rounded-[16px] px-3.5 pr-9 font-semibold tabular-nums outline-none"
                      style={fieldStyle}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[12px] font-semibold pointer-events-none" style={{ color: '#64748B' }}>
                      ft
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      id="onb-height-in"
                      type="number"
                      inputMode="numeric"
                      aria-label="Height inches"
                      value={inInput}
                      onChange={(e) => {
                        setInInput(e.target.value);
                        if (formError) setFormError(null);
                      }}
                      placeholder="8"
                      className="w-full h-[46px] rounded-[16px] px-3.5 pr-9 font-semibold tabular-nums outline-none"
                      style={fieldStyle}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[12px] font-semibold pointer-events-none" style={{ color: '#64748B' }}>
                      in
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Optional Body Type Selector */}
            <div
              className="rounded-[18px] p-3.5 space-y-2.5"
              style={{
                backgroundColor: '#141923',
                border: '1px solid #252D3D',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[12.5px] font-bold" style={{ color: '#F1F5F9' }}>
                  What&apos;s your body type?
                </p>
                {bodyTypeDraft && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: '#2A181C', color: '#FF8A8E' }}>
                    <BodyTypeSilhouette id={bodyTypeDraft} sex={sex} isDark active size={12} />
                    {getBodyTypeInfo(bodyTypeDraft)?.en.label}
                  </span>
                )}
              </div>

              {!bodyTypeDraft && (
                <p className="text-[11.5px] leading-snug" style={{ color: '#94A3B8' }}>
                  Choose your frame so Guide suggests smarter starting workouts.
                </p>
              )}

              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'ectomorph', label: 'Slim' },
                    { id: 'mesomorph', label: 'Athletic' },
                    { id: 'endomorph', label: 'Broad' },
                  ] as Array<{ id: BodyTypeId; label: string }>
                ).map((opt) => {
                  const active = bodyTypeDraft === opt.id;
                  return (
                    <button
                      key={opt.id}
                      id={`onb-bt-${opt.id}`}
                      type="button"
                      onClick={() => setBodyTypeDraft(opt.id)}
                      className="min-h-[38px] rounded-full text-[12px] font-semibold tap-bounce"
                      style={
                        active
                          ? { backgroundColor: '#E5484D', color: '#FFFFFF' }
                          : { backgroundColor: '#0F141D', color: '#CBD5E1', border: '1px solid #252D3D' }
                      }
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {onOpenBodyTypeGuide && (
                <button
                  id="onb-bt-explore-btn"
                  type="button"
                  onClick={onOpenBodyTypeGuide}
                  className="w-full py-1 text-[12px] font-semibold text-center tap-bounce"
                  style={{ color: '#FF7075' }}
                >
                  Explore all 6 types →
                </button>
              )}
            </div>

            {/* Collapsible Optional Body Fat % */}
            <div className="space-y-2">
              <button
                type="button"
                aria-expanded={showBodyFat}
                onClick={() => setShowBodyFat((v) => !v)}
                className="w-full flex items-center justify-between text-[12.5px] font-semibold py-1"
                style={{ color: '#94A3B8' }}
              >
                <span>More accuracy · Body Fat %</span>
                {showBodyFat ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {showBodyFat && (
                <div className="space-y-1">
                  <div className="relative">
                    <input
                      id="onb-bf-input"
                      type="number"
                      inputMode="decimal"
                      step="any"
                      aria-label="Body fat percentage"
                      value={bodyFatInput}
                      onChange={(e) => {
                        setBodyFatInput(e.target.value);
                        if (formError) setFormError(null);
                      }}
                      placeholder="e.g. 16"
                      className="w-full h-[44px] rounded-[16px] px-3.5 pr-10 font-semibold tabular-nums outline-none"
                      style={fieldStyle}
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[12px] font-semibold pointer-events-none" style={{ color: '#64748B' }}>
                      %
                    </span>
                  </div>
                  <p className="text-[11px]" style={{ color: '#64748B' }}>
                    Switches to Katch-McArdle athletic formula
                  </p>
                </div>
              )}
            </div>

            {formError && (
              <p
                role="alert"
                className="text-[12.5px] font-semibold px-3.5 py-2.5 rounded-[14px]"
                style={{ backgroundColor: '#2E161B', color: '#FCA5A5' }}
              >
                {formError}
              </p>
            )}

            {/* Primary Save + Secondary Skip */}
            <div className="space-y-2 pt-2">
              <button
                id="name-setup-continue-btn"
                type="submit"
                className="w-full h-[50px] rounded-full font-display font-semibold text-[16px] text-white tap-bounce"
                style={{ backgroundColor: '#E5484D' }}
              >
                Save &amp; Continue
              </button>
              <button
                id="name-setup-skip-btn"
                type="button"
                onClick={handleSkip}
                className="w-full h-[42px] rounded-full text-[13.5px] font-semibold tap-bounce"
                style={{ color: '#94A3B8' }}
              >
                Skip for now
              </button>
              {onOpenAppGuide && (
                <button
                  id="name-setup-tour-btn"
                  type="button"
                  onClick={onOpenAppGuide}
                  className="w-full h-[40px] rounded-full text-[13px] font-semibold tap-bounce"
                  style={{ color: '#7DD3FC' }}
                >
                  Quick App Tour (30 sec) →
                </button>
              )}
            </div>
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
