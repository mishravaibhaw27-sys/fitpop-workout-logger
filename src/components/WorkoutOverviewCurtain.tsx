import { useEffect, useRef, useState } from 'react';
import { ChevronUp, Clock, Flame, Layers, Timer, Pencil } from 'lucide-react';
import { drawNextPreWorkoutNote } from '../data/preWorkoutNotes';
import type { BodyProfile, ThemeMode } from '../types/workout';
import {
  formatDurationCompact,
  formatHeightForProfile,
  formatWeightForProfile,
  type WorkoutPace,
  type WorkoutSummaryResult,
} from '../utils/workoutSummary';
import { AccessibleOverlay } from './AccessibleOverlay';
import { BackButton } from './BackButton';
import { TactileNumber } from './motion';

interface WorkoutOverviewCurtainProps {
  isOpen: boolean;
  theme: ThemeMode;
  eyebrow: string;
  title: string;
  actionLabel: string; // e.g. "Swipe up to view exercises" or "Swipe up to start workout"
  summary: WorkoutSummaryResult;
  bodyProfile: BodyProfile;
  pace?: WorkoutPace;
  onChangePace?: (pace: WorkoutPace) => void;
  onEditBodyProfile: () => void;
  onReveal: () => void;
  onClose: () => void;
}

const CAPTURE_START_PX = 8;
const UNLOCK_DISTANCE_PX = 85;
const FLICK_MIN_PX = 35;
const FLICK_VELOCITY_PX_MS = 0.45; // positive upward speed
const MAX_RUBBER_DOWN_PX = 12;

export function WorkoutOverviewCurtain({
  isOpen,
  theme,
  eyebrow,
  title,
  actionLabel,
  summary,
  bodyProfile,
  pace = 'normal',
  onChangePace,
  onEditBodyProfile,
  onReveal,
  onClose,
}: WorkoutOverviewCurtainProps) {
  const isDark = theme === 'dark';
  const curtainRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const [note, setNote] = useState<string>('');
  const [isExiting, setIsExiting] = useState(false);

  // Direct DOM pointer drag state (zero React re-renders per pixel)
  const pointerIdRef = useRef<number | null>(null);
  const capturedRef = useRef(false);
  const didDragRef = useRef(false);
  const startYRef = useRef(0);
  const lastYRef = useRef(0);
  const lastTimeRef = useRef(0);
  const upwardVelRef = useRef(0);
  const unlockingRef = useRef(false);

  // Draw a fresh pre-workout note on every open and run crisp GPU entrance slide-up
  useEffect(() => {
    if (!isOpen) return;
    unlockingRef.current = false;
    setIsExiting(false);
    setNote(drawNextPreWorkoutNote());

    const el = curtainRef.current;
    if (!el) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      el.style.transition = 'none';
      el.style.transform = 'translate3d(0, 0, 0)';
      return;
    }

    el.style.transition = 'none';
    el.style.transform = 'translate3d(0, 100%, 0)';
    // Force one layout frame so transition animates cleanly upward
    void el.offsetHeight;
    el.style.transition = 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)';
    el.style.transform = 'translate3d(0, 0, 0)';

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isOpen]);

  const animateUnlockAndReveal = () => {
    if (unlockingRef.current) return;
    unlockingRef.current = true;
    setIsExiting(true);

    const el = curtainRef.current;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const durationMs = prefersReduced ? 100 : 280;
    if (el) {
      el.style.transition = prefersReduced
        ? 'opacity 100ms ease'
        : 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)';
      el.style.transform = 'translate3d(0, -100%, 0)';
    }

    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      onReveal();
    }, durationMs);
  };

  const resetPositionSmoothly = () => {
    const el = curtainRef.current;
    if (!el) return;
    el.style.transition = 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)';
    el.style.transform = 'translate3d(0, 0, 0)';
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (unlockingRef.current || pointerIdRef.current !== null) return;
    pointerIdRef.current = e.pointerId;
    capturedRef.current = false;
    didDragRef.current = false;
    startYRef.current = e.clientY;
    lastYRef.current = e.clientY;
    lastTimeRef.current = e.timeStamp;
    upwardVelRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (unlockingRef.current || pointerIdRef.current !== e.pointerId) return;
    const deltaY = e.clientY - startYRef.current;
    const dt = e.timeStamp - lastTimeRef.current;
    if (dt > 0) {
      // positive upward velocity (px/ms)
      upwardVelRef.current = (lastYRef.current - e.clientY) / dt;
      lastYRef.current = e.clientY;
      lastTimeRef.current = e.timeStamp;
    }

    if (!capturedRef.current && Math.abs(deltaY) > CAPTURE_START_PX) {
      capturedRef.current = true;
      didDragRef.current = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Safe fallback
      }
      const el = curtainRef.current;
      if (el) el.style.transition = 'none';
    }

    if (!capturedRef.current) return;

    const clamped = deltaY <= 0 ? deltaY : Math.min(MAX_RUBBER_DOWN_PX, deltaY * 0.14);
    const el = curtainRef.current;
    if (el) {
      el.style.transform = `translate3d(0, ${clamped}px, 0)`;
    }
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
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

    const totalDeltaY = e.clientY - startYRef.current;
    const isFlickUp =
      wasCaptured &&
      -totalDeltaY >= FLICK_MIN_PX &&
      upwardVelRef.current > FLICK_VELOCITY_PX_MS;

    if (wasCaptured && (totalDeltaY <= -UNLOCK_DISTANCE_PX || isFlickUp)) {
      animateUnlockAndReveal();
      return;
    }

    if (wasCaptured) {
      resetPositionSmoothly();
    }
  };

  const handleRevealButtonKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      animateUnlockAndReveal();
    }
  };

  const weightLabel = summary.isUsingDefaultWeight
    ? '70 kg avg'
    : formatWeightForProfile(bodyProfile) ?? `${summary.weightUsedKg} kg`;
  const heightLabel = formatHeightForProfile(bodyProfile);
  const basisLabel =
    summary.isUsingDefaultWeight
      ? `Based on ${weightLabel} · Add your details`
      : `Based on ${weightLabel}${heightLabel ? `, ${heightLabel}` : ''} · Edit`;

  const bgColor = isDark ? '#0B0D12' : '#F7F8FA';
  const cardBg = isDark ? '#141821' : '#FFFFFF';
  const softBg = isDark ? '#1E2430' : '#ECEFF4';
  const borderCol = isDark ? '#262E3D' : '#E6E9EF';

  return (
    <AccessibleOverlay
      isOpen={isOpen}
      onClose={onClose}
      bare
      closeOnBack
      id="workout-overview-curtain"
    >
      <div
        ref={curtainRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="overview-curtain-title"
        className="fixed inset-0 z-[100] flex flex-col justify-between overflow-hidden"
        style={{
          height: '100dvh',
          backgroundColor: bgColor,
          color: 'var(--text-primary)',
          touchAction: 'none',
          paddingTop: 'calc(env(safe-area-inset-top) + 10px)',
          paddingBottom: 'calc(env(safe-area-inset-bottom) + 22px)',
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        {/* Top bar: Consistent Apple-style Top-Left BackButton + Eyebrow */}
        <div className="px-4 flex items-center justify-between gap-3 shrink-0">
          <BackButton
            id="overview-curtain-back-btn"
            onClick={onClose}
            ariaLabel="Go back"
          />

          <span
            className="px-3 py-1 rounded-full text-[11.5px] font-semibold truncate"
            style={{
              backgroundColor: isDark ? '#2B1F23' : '#FCEAEA',
              color: '#E5484D',
            }}
          >
            {eyebrow}
          </span>
        </div>

        {/* Center Summary Content */}
        <div className="flex-1 flex flex-col justify-center px-5 max-w-md w-full mx-auto space-y-3.5">
          <div className="text-center space-y-1">
            <p className="text-[11.5px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
              Workout Overview
            </p>
            <h1
              id="overview-curtain-title"
              className="font-display font-bold leading-tight tracking-tight"
              style={{ fontSize: 'clamp(1.6rem, 6.5vw, 2.2rem)', color: 'var(--text-primary)' }}
            >
              {title}
            </h1>
          </div>

          {/* Hero Calorie Burn Card (Multi-Factor Total / Active / EPOC) */}
          <div
            className="rounded-[28px] p-4.5 text-center space-y-2"
            style={{
              backgroundColor: isDark ? '#2A171B' : '#FCEAEA',
              border: `1px solid ${isDark ? '#4F242B' : '#F8D4D5'}`,
            }}
          >
            <div className="inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wide" style={{ color: '#E5484D' }}>
              <Flame className="w-4 h-4" aria-hidden="true" />
              Est. Total Burn
            </div>
            <p
              className="font-display font-extrabold tabular-nums leading-none"
              style={{ fontSize: 'clamp(2.35rem, 9.6vw, 3.1rem)', color: isDark ? '#FFFFFF' : '#14171F' }}
            >
              ~<TactileNumber value={summary.totalCalories} />{' '}
              <span className="text-[17px] font-bold" style={{ color: isDark ? '#FDA4AF' : '#B4232C' }}>
                kcal
              </span>
            </p>

            {/* Active Net & EPOC Sub-Pills */}
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <span
                className="px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold tabular-nums"
                style={{
                  backgroundColor: isDark ? '#141821' : '#FFFFFF',
                  color: 'var(--text-primary)',
                }}
              >
                Active: ~{summary.activeNetCalories} kcal
              </span>
              <span
                className="px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold tabular-nums"
                style={{
                  backgroundColor: isDark ? '#1E2430' : '#FFF1F2',
                  color: isDark ? '#FCA5A5' : '#C9373D',
                }}
              >
                EPOC: +~{summary.epocCalories} kcal
              </span>
            </div>

            <p className="text-[11.5px] font-semibold tabular-nums" style={{ color: isDark ? '#CBD5E1' : '#525866' }}>
              Range: {summary.minTotalCalories}–{summary.maxTotalCalories} kcal · {summary.confidenceLabel}
            </p>

            {/* Pace Nudge Toggle (Easy | Normal | Hard) */}
            {onChangePace && (
              <div
                className="inline-grid grid-cols-3 gap-0.5 p-1 rounded-full mx-auto"
                style={{ backgroundColor: softBg }}
                role="group"
                aria-label="Workout pace"
              >
                {(
                  [
                    { id: 'easy', label: 'Easy' },
                    { id: 'normal', label: 'Normal' },
                    { id: 'hard', label: 'Hard' },
                  ] as Array<{ id: WorkoutPace; label: string }>
                ).map((p) => {
                  const active = pace === p.id;
                  return (
                    <button
                      key={p.id}
                      id={`overview-pace-${p.id}`}
                      type="button"
                      onClick={() => onChangePace(p.id)}
                      className="h-7 px-3.5 rounded-full text-[11.5px] font-semibold tap-bounce"
                      style={
                        active
                          ? { backgroundColor: '#E5484D', color: '#FFFFFF' }
                          : { color: 'var(--text-secondary)' }
                      }
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex flex-col items-center gap-1 pt-0.5">
              <button
                id="overview-edit-profile-btn"
                type="button"
                onClick={onEditBodyProfile}
                className="inline-flex items-center gap-1.5 px-3.5 h-8 rounded-full text-[12px] font-semibold tap-bounce"
                style={{
                  backgroundColor: isDark ? '#141821' : '#FFFFFF',
                  color: 'var(--text-primary)',
                  border: `1px solid ${borderCol}`,
                }}
              >
                <span>{basisLabel}</span>
                <Pencil className="w-3 h-3" style={{ color: '#E5484D' }} aria-hidden="true" />
              </button>

              {summary.usedLoggedWeightsCount > 0 && (
                <p className="text-[11.5px] font-semibold" style={{ color: isDark ? '#6EE7B7' : '#047857' }}>
                  Personalized from your logged weights
                </p>
              )}
            </div>
          </div>

          {/* 3 Clean Stat Tiles: Total Time, Total Sets, Total Rest */}
          <div className="grid grid-cols-3 gap-2.5">
            <div
              className="rounded-[22px] p-3 text-center space-y-0.5"
              style={{ backgroundColor: cardBg, border: `1px solid ${borderCol}` }}
            >
              <Clock className="w-4 h-4 mx-auto mb-1" style={{ color: '#2563EB' }} aria-hidden="true" />
              <p className="font-display text-[17px] font-bold tabular-nums leading-tight">
                <TactileNumber value={formatDurationCompact(summary.totalDurationMin)} />
              </p>
              <p className="text-[11.5px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                Total Time
              </p>
              <p className="text-[11px] font-medium tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                Active ~{Math.max(1, summary.totalActiveMin)}m
              </p>
            </div>

            <div
              className="rounded-[22px] p-3 text-center space-y-0.5"
              style={{ backgroundColor: cardBg, border: `1px solid ${borderCol}` }}
            >
              <Layers className="w-4 h-4 mx-auto mb-1" style={{ color: '#059669' }} aria-hidden="true" />
              <p className="font-display text-[17px] font-bold tabular-nums leading-tight">
                <TactileNumber value={summary.totalSets} />
              </p>
              <p className="text-[11.5px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                {summary.rounds ? `Sets (${summary.rounds} rds)` : 'Total Sets'}
              </p>
              <p className="text-[11px] font-medium tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                {summary.exerciseCount} exercises
              </p>
            </div>

            <div
              className="rounded-[22px] p-3 text-center space-y-0.5"
              style={{ backgroundColor: cardBg, border: `1px solid ${borderCol}` }}
            >
              <Timer className="w-4 h-4 mx-auto mb-1" style={{ color: '#D97706' }} aria-hidden="true" />
              <p className="font-display text-[17px] font-bold tabular-nums leading-tight">
                ~<TactileNumber value={Math.max(0, summary.totalRestMin)} /> min
              </p>
              <p className="text-[11.5px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                Total Rest
              </p>
              <p className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                Between sets
              </p>
            </div>
          </div>

          <p className="text-[11px] text-center leading-snug" style={{ color: 'var(--text-secondary)' }}>
            Estimate based on sets, rest, intensity &amp; body weight.
          </p>

          {note && (
            <p
              className="text-[13px] font-medium text-center leading-relaxed px-3 pt-1"
              style={{ color: isDark ? '#CBD5E1' : '#475569' }}
            >
              {note}
            </p>
          )}
        </div>

        {/* Bottom Safe-Area Swipe-Up Cue (accessible button + keyboard ArrowUp) */}
        <div className="px-6 pt-2 flex flex-col items-center shrink-0">
          <button
            id="overview-curtain-reveal-btn"
            type="button"
            disabled={isExiting}
            onClick={() => {
              if (!didDragRef.current) animateUnlockAndReveal();
            }}
            onKeyDown={handleRevealButtonKeyDown}
            className="flex flex-col items-center gap-1 py-2 px-6 rounded-full tap-bounce outline-none"
            style={{ color: 'var(--text-secondary)' }}
          >
            <ChevronUp
              className="w-5 h-5 animate-swipe-chevron"
              style={{ color: '#E5484D' }}
              aria-hidden="true"
            />
            <span className="text-[12.5px] font-semibold tracking-wide" style={{ color: 'var(--text-primary)' }}>
              {actionLabel}
            </span>
          </button>
        </div>
      </div>
    </AccessibleOverlay>
  );
}
