import { memo, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Clock,
  Play,
  Plus,
  RotateCcw,
  Search,
  Timer,
  Trash2,
  X,
} from 'lucide-react';
import { getMuscleTheme } from '../data/muscleThemes';
import type {
  ActiveWorkoutSession,
  Exercise,
  SessionExercise,
  SessionSet,
  ThemeMode,
  WeightUnit,
  WorkoutSession,
} from '../types/workout';
import { createId, getTodayStr, parseLocalDate } from '../utils/date';
import {
  computeSessionSummary,
  formatDuration,
  formatDurationShort,
  formatTimeDisplay,
} from '../utils/haptics';
import { scoreExerciseMatch, smartSortScore } from '../utils/search';
import { playSoftConfirm, playSoftTick } from '../utils/sound';
import { ExerciseStageBackdrop } from './ExerciseStageBackdrop';

interface SessionTabProps {
  exercises: Exercise[];
  sessions: WorkoutSession[];
  activeDraft: ActiveWorkoutSession | null;
  theme: ThemeMode;
  defaultUnit: WeightUnit;
  onUpdateDraft: (draft: ActiveWorkoutSession | null, flushNow?: boolean) => void;
  onSaveSession: (session: WorkoutSession) => void;
  onUpdateSavedSession: (session: WorkoutSession) => void;
  onDeleteSavedSession: (sessionId: string) => void;
  onOpenCustomExercise: () => void;
}

const QUICK_TITLES = ['Push', 'Pull', 'Legs', 'Upper', 'Shoulders', 'Full Body'];

const SessionTimer = memo(function SessionTimer({
  startTime,
  startTimeDisplay,
  completedSets,
}: {
  startTime: string;
  startTimeDisplay: string;
  completedSets: number;
}) {
  const [elapsedSec, setElapsedSec] = useState(() =>
    Math.max(0, Math.floor((Date.now() - new Date(startTime).getTime()) / 1000))
  );

  useEffect(() => {
    const tick = () => {
      setElapsedSec(Math.max(0, Math.floor((Date.now() - new Date(startTime).getTime()) / 1000)));
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [startTime]);

  return (
    <p className="text-[12px] font-bold tabular-nums mt-1" style={{ color: 'var(--text-muted)' }}>
      {formatDuration(elapsedSec)} · Started {startTimeDisplay} · {completedSets} Done
    </p>
  );
});

function AnimatedSetCheck({ checked }: { checked: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
      {checked ? (
        <path
          d="M5 13l4 4L19 7"
          stroke="currentColor"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-check-draw"
        />
      ) : (
        <circle cx="12" cy="12" r="7" stroke="currentColor" strokeWidth="2.2" opacity="0.45" />
      )}
    </svg>
  );
}

function formatReadableDate(dateStr: string): string {
  return parseLocalDate(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function SessionTab({
  exercises,
  sessions,
  activeDraft,
  theme,
  defaultUnit,
  onUpdateDraft,
  onSaveSession,
  onUpdateSavedSession,
  onDeleteSavedSession,
  onOpenCustomExercise,
}: SessionTabProps) {
  const isDark = theme === 'dark';
  const [subTab, setSubTab] = useState<'live' | 'history'>('live');
  const [titleInput, setTitleInput] = useState('');

  // Add Exercise picker sheet
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');

  // Rest timer (optional & dismissible)
  const [restActive, setRestActive] = useState(false);
  const [restMode, setRestMode] = useState<'60' | '90' | 'up'>('60');
  const [restSec, setRestSec] = useState(0);

  // Confirm dialogs & summary sheets
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);
  const [uncheckedFinishOpen, setUncheckedFinishOpen] = useState(false);
  const [completedSummary, setCompletedSummary] = useState<WorkoutSession | null>(null);

  // History state
  const [historySearch, setHistorySearch] = useState('');
  const [monthFilter, setMonthFilter] = useState<string>('all');
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const selectedSession = useMemo(
    () => sessions.find((s) => s.id === selectedSessionId) ?? null,
    [sessions, selectedSessionId]
  );

  // Rest timer ticking
  useEffect(() => {
    if (!restActive) return;
    const id = window.setInterval(() => {
      setRestSec((prev) => {
        if (restMode === 'up') return prev + 1;
        if (prev <= 1) {
          setRestActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [restActive, restMode]);

  const sortedExercises = useMemo(
    () =>
      [...exercises].sort(
        (a, b) => smartSortScore(b) - smartSortScore(a) || a.name.localeCompare(b.name)
      ),
    [exercises]
  );

  const filteredPicker = useMemo(() => {
    const q = pickerSearch.trim();
    if (!q) return sortedExercises;
    return sortedExercises
      .map((ex) => ({ ex, score: scoreExerciseMatch(q, ex) }))
      .filter(({ score }) => score >= 38)
      .sort((a, b) => b.score - a.score)
      .map(({ ex }) => ex);
  }, [sortedExercises, pickerSearch]);

  const activeSummary = useMemo(
    () => (activeDraft ? computeSessionSummary(activeDraft.exercises) : null),
    [activeDraft]
  );

  const startNewSession = (customTitle?: string, preloadExercises?: SessionExercise[]) => {
    const now = new Date();
    const chosenTitle = (customTitle ?? titleInput).trim() || 'Workout Session';
    const draft: ActiveWorkoutSession = {
      id: createId(),
      title: chosenTitle,
      date: getTodayStr(),
      startTime: now.toISOString(),
      startTimeDisplay: formatTimeDisplay(now),
      exercises: preloadExercises ?? [],
      note: '',
    };
    onUpdateDraft(draft, true);
    setTitleInput('');
    setSubTab('live');
    setRestActive(false);
  };

  const addExerciseToDraft = (ex: Exercise) => {
    if (!activeDraft) return;
    const newRow: SessionExercise = {
      id: createId(),
      exerciseId: ex.id,
      name: ex.name,
      muscleGroup: ex.muscleGroup,
      animationKey: ex.animationKey,
      gifUrl: ex.gifUrl,
      sets: [
        {
          id: createId(),
          setNumber: 1,
          reps: null,
          weight: null,
          weightUnit: defaultUnit,
          completed: false,
          completedAt: null,
        },
      ],
    };
    onUpdateDraft({
      ...activeDraft,
      exercises: [...activeDraft.exercises, newRow],
    });
    setPickerOpen(false);
    setPickerSearch('');
  };

  const updateSetField = (
    exRowId: string,
    setId: string,
    patch: Partial<SessionSet>,
    flushNow = false
  ) => {
    if (!activeDraft) return;
    const nextExercises = activeDraft.exercises.map((ex) => {
      if (ex.id !== exRowId) return ex;
      return {
        ...ex,
        sets: ex.sets.map((s) => (s.id === setId ? { ...s, ...patch } : s)),
      };
    });
    onUpdateDraft({ ...activeDraft, exercises: nextExercises }, flushNow);
  };

  const toggleSetDone = (exRowId: string, setRow: SessionSet) => {
    const nextDone = !setRow.completed;
    if (nextDone) playSoftTick();
    updateSetField(exRowId, setRow.id, {
      completed: nextDone,
      completedAt: nextDone ? new Date().toISOString() : null,
    }, true);
    if (nextDone) {
      // Gently offer rest timer
      setRestSec(restMode === 'up' ? 0 : Number(restMode));
      setRestActive(true);
    }
  };

  const addSetToExercise = (exRowId: string) => {
    if (!activeDraft) return;
    const nextExercises = activeDraft.exercises.map((ex) => {
      if (ex.id !== exRowId) return ex;
      const prevSet = ex.sets[ex.sets.length - 1];
      const nextSet: SessionSet = {
        id: createId(),
        setNumber: ex.sets.length + 1,
        reps: null,
        weight: prevSet?.weight ?? null, // auto-copy previous weight!
        weightUnit: prevSet?.weightUnit ?? defaultUnit,
        completed: false,
        completedAt: null,
      };
      return { ...ex, sets: [...ex.sets, nextSet] };
    });
    onUpdateDraft({ ...activeDraft, exercises: nextExercises }, true);
  };

  const deleteSetFromExercise = (exRowId: string, setId: string) => {
    if (!activeDraft) return;
    const nextExercises = activeDraft.exercises.map((ex) => {
      if (ex.id !== exRowId) return ex;
      const filtered = ex.sets
        .filter((s) => s.id !== setId)
        .map((s, i) => ({ ...s, setNumber: i + 1 }));
      return { ...ex, sets: filtered };
    });
    onUpdateDraft({ ...activeDraft, exercises: nextExercises }, true);
  };

  const moveExercise = (index: number, delta: -1 | 1) => {
    if (!activeDraft) return;
    const target = index + delta;
    if (target < 0 || target >= activeDraft.exercises.length) return;
    const copy = [...activeDraft.exercises];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    onUpdateDraft({ ...activeDraft, exercises: copy });
  };

  const removeExercise = (exRowId: string) => {
    if (!activeDraft) return;
    onUpdateDraft({
      ...activeDraft,
      exercises: activeDraft.exercises.filter((e) => e.id !== exRowId),
    });
  };

  const finalizeSession = () => {
    if (!activeDraft) return;
    const now = new Date();
    const cleanedExercises = activeDraft.exercises
      .map((ex) => ({
        ...ex,
        sets: ex.sets
          .filter((s) => s.completed)
          .map((s, i) => ({ ...s, setNumber: i + 1 })),
      }))
      .filter((ex) => ex.sets.length > 0);

    const summary = computeSessionSummary(cleanedExercises);
    const durationSeconds = Math.max(
      1,
      Math.floor((now.getTime() - new Date(activeDraft.startTime).getTime()) / 1000)
    );

    const saved: WorkoutSession = {
      id: activeDraft.id,
      title: activeDraft.title || 'Workout Session',
      date: activeDraft.date,
      startTime: activeDraft.startTime,
      startTimeDisplay: activeDraft.startTimeDisplay,
      endTime: now.toISOString(),
      endTimeDisplay: formatTimeDisplay(now),
      durationSeconds,
      exercises: cleanedExercises,
      note: activeDraft.note,
      summary,
    };
    playSoftConfirm();
    onSaveSession(saved);
    onUpdateDraft(null, true);
    setRestActive(false);
    setUncheckedFinishOpen(false);
    setCompletedSummary(saved);
  };

  const handleFinishTap = () => {
    if (!activeDraft) return;
    const hasUnchecked = activeDraft.exercises.some((e) => e.sets.some((s) => !s.completed));
    if (hasUnchecked) {
      setUncheckedFinishOpen(true);
    } else {
      finalizeSession();
    }
  };

  const repeatSession = (session: WorkoutSession) => {
    const preloaded: SessionExercise[] = session.exercises.map((ex) => ({
      id: createId(),
      exerciseId: ex.exerciseId,
      name: ex.name,
      muscleGroup: ex.muscleGroup,
      animationKey: ex.animationKey,
      gifUrl: ex.gifUrl,
      sets: ex.sets.map((s, i) => ({
        id: createId(),
        setNumber: i + 1,
        reps: s.reps,
        weight: s.weight,
        weightUnit: s.weightUnit,
        completed: false,
        completedAt: null,
      })),
    }));
    setSelectedSessionId(null);
    startNewSession(session.title, preloaded);
  };

  // History filtering
  const availableMonths = useMemo(() => {
    const set = new Set(sessions.map((s) => s.date.slice(0, 7)));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [sessions]);

  const filteredHistory = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    return sessions
      .filter((s) => (monthFilter === 'all' ? true : s.date.startsWith(monthFilter)))
      .filter((s) => {
        if (!q) return true;
        return (
          s.title.toLowerCase().includes(q) ||
          s.exercises.some((e) => e.name.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => b.startTime.localeCompare(a.startTime));
  }, [sessions, historySearch, monthFilter]);

  const latestSession = sessions[0] ?? null;

  return (
    <div className="pb-island-nav">
      {/* Frosted Sticky Header with Segmented Switch */}
      <header className="sticky top-0 z-30 glass-header pt-safe px-4 pb-3">
        <div className="max-w-lg mx-auto pt-2.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="font-display text-[26px] font-bold leading-none flex items-center gap-2">
                {activeDraft && subTab === 'live' ? (
                  <>
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="truncate max-w-[180px]">{activeDraft.title}</span>
                  </>
                ) : (
                  'Live Session'
                )}
              </h1>
              {activeDraft && subTab === 'live' ? (
                <SessionTimer
                  startTime={activeDraft.startTime}
                  startTimeDisplay={activeDraft.startTimeDisplay}
                  completedSets={activeSummary?.completedSets ?? 0}
                />
              ) : (
                <p className="text-[12px] font-medium mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  Separate live gym tracker with set checkmarks
                </p>
              )}
            </div>

            {activeDraft && subTab === 'live' && (
              <motion.button
                type="button"
                id="session-finish-btn"
                whileTap={{ scale: 0.94 }}
                onClick={handleFinishTap}
                className="px-4 h-11 rounded-2xl text-white font-display text-[15px] font-bold shadow-md shrink-0"
                style={{ background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)' }}
              >
                Finish
              </motion.button>
            )}
          </div>

          {/* Segmented Control: Live / History */}
          <div className="grid grid-cols-2 gap-1.5 surface-soft p-1 rounded-2xl">
            {(
              [
                { id: 'live', label: activeDraft ? 'Live • Running' : 'Live' },
                { id: 'history', label: `History (${sessions.length})` },
              ] as Array<{ id: 'live' | 'history'; label: string }>
            ).map((tab) => {
              const active = subTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`session-subtab-${tab.id}`}
                  type="button"
                  onClick={() => {
                    setSubTab(tab.id);
                  }}
                  className="relative min-h-[38px] rounded-xl text-[13px] font-bold"
                  style={{ color: active ? 'var(--text-primary)' : 'var(--text-muted)' }}
                >
                  {active && (
                    <motion.span
                      layoutId="session-subtab-pill"
                      transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                      className="absolute inset-0 rounded-xl surface-well shadow-sm"
                    />
                  )}
                  <span className="relative">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="px-4 pt-3.5 max-w-lg mx-auto space-y-4">
        {subTab === 'live' ? (
          !activeDraft ? (
            /* A. NO SESSION ACTIVE */
            <div className="space-y-4">
              <div className="surface-card rounded-[30px] p-5 space-y-4">
                <div className="space-y-1">
                  <h2 className="font-display text-[22px] font-bold">Start a Gym Session</h2>
                  <p className="text-[13.5px]" style={{ color: 'var(--text-secondary)' }}>
                    Track sets live with Done ✓ checkmarks, auto-save draft, and start/end time. Saved separately from quick logs.
                  </p>
                </div>

                <input
                  id="session-title-input"
                  type="text"
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  placeholder="Session name (e.g. Morning Push)"
                  className="w-full h-[48px] rounded-2xl surface-soft px-4 font-semibold outline-none border"
                  style={{ borderColor: 'var(--border-subtle)' }}
                />

                <div className="flex flex-wrap gap-1.5">
                  {QUICK_TITLES.map((t) => (
                    <motion.button
                      key={t}
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={() => setTitleInput(t === titleInput ? '' : `${t} Day`)}
                      className="px-3.5 min-h-[34px] rounded-full text-xs font-bold"
                      style={
                        titleInput === `${t} Day`
                          ? { background: '#0EA5E9', color: '#FFFFFF' }
                          : { backgroundColor: 'var(--bg-surface-2)', color: 'var(--text-secondary)' }
                      }
                    >
                      {t}
                    </motion.button>
                  ))}
                </div>

                <motion.button
                  type="button"
                  id="start-workout-btn"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => startNewSession()}
                  className="w-full min-h-[56px] rounded-2xl text-white font-display text-[19px] font-bold flex items-center justify-center gap-2 shadow-lg"
                  style={{
                    background: 'linear-gradient(135deg, #0EA5E9 0%, #2563EB 100%)',
                    boxShadow: '0 12px 26px -8px rgba(14, 165, 233, 0.5)',
                  }}
                >
                  <Play className="w-5 h-5" fill="currentColor" />
                  Start Workout
                </motion.button>
              </div>

              {latestSession && (
                <button
                  type="button"
                  onClick={() => setSelectedSessionId(latestSession.id)}
                  className="surface-card rounded-[26px] p-4 w-full text-left space-y-1.5 tap-bounce"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wide text-sky-600 dark:text-sky-400">
                      Most Recent Session
                    </span>
                    <span className="text-xs font-bold tabular-nums" style={{ color: 'var(--text-muted)' }}>
                      {formatReadableDate(latestSession.date)}
                    </span>
                  </div>
                  <p className="font-display text-[18px] font-bold">{latestSession.title}</p>
                  <p className="text-[12.5px] font-semibold tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                    {latestSession.startTimeDisplay} – {latestSession.endTimeDisplay} · {formatDurationShort(latestSession.durationSeconds)} · {latestSession.summary.completedSets} sets done
                  </p>
                </button>
              )}
            </div>
          ) : (
            /* B. LIVE SESSION RUNNING */
            <div className="space-y-3.5">
              {/* Optional Dismissible Rest Timer */}
              <AnimatePresence>
                {restActive && (
                  <motion.div
                    initial={{ opacity: 0, y: -12, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.96 }}
                    className="surface-card rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 border-l-4"
                    style={{ borderLeftColor: '#0EA5E9' }}
                  >
                    <div className="flex items-center gap-2">
                      <Timer className="w-4.5 h-4.5 text-sky-500" />
                      <span className="font-display text-[15px] font-bold tabular-nums">
                        Rest: {formatDuration(restSec)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      {(['60', '90', 'up'] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => {
                            setRestMode(m);
                            setRestSec(m === 'up' ? 0 : Number(m));
                          }}
                          className={`px-2 py-1 rounded-lg text-[11px] font-bold ${
                            restMode === m ? 'bg-sky-500 text-white' : 'surface-soft'
                          }`}
                        >
                          {m === 'up' ? 'Up' : `${m}s`}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setRestActive(false)}
                        className="w-7 h-7 rounded-full surface-soft flex items-center justify-center ml-1"
                        aria-label="Dismiss rest timer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Exercises inside active session */}
              {activeDraft.exercises.length === 0 ? (
                <div className="surface-card rounded-[28px] p-7 text-center space-y-2">
                  <p className="font-display text-lg font-bold">Ready for your first move!</p>
                  <p className="text-[13.5px]" style={{ color: 'var(--text-secondary)' }}>
                    Tap <strong>+ Add Exercise</strong> below to start ticking off sets.
                  </p>
                </div>
              ) : (
                activeDraft.exercises.map((ex, idx) => {
                  const mTheme = getMuscleTheme(ex.muscleGroup);
                  const doneCount = ex.sets.filter((s) => s.completed).length;

                  return (
                    <motion.div
                      key={ex.id}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="surface-card rounded-[28px] p-3.5 space-y-3"
                    >
                      {/* Exercise Header */}
                      <div className="flex items-center gap-2.5">
                        <ExerciseStageBackdrop
                          animationKey={ex.animationKey}
                          muscleGroup={ex.muscleGroup}
                          isDark={isDark}
                          variant="thumb"
                          gifUrl={ex.gifUrl}
                          alt={ex.name}
                          className="w-12 h-11 rounded-[15px] p-1 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-display text-[17px] font-bold truncate">{ex.name}</h3>
                          <span className="text-[11.5px] font-bold tabular-nums" style={{ color: mTheme.primary }}>
                            {ex.muscleGroup} · {doneCount}/{ex.sets.length} done
                          </span>
                        </div>

                        <div className="flex items-center gap-0.5 shrink-0">
                          {idx > 0 && (
                            <button
                              type="button"
                              onClick={() => moveExercise(idx, -1)}
                              className="w-8 h-8 rounded-xl surface-soft flex items-center justify-center"
                              aria-label="Move up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {idx < activeDraft.exercises.length - 1 && (
                            <button
                              type="button"
                              onClick={() => moveExercise(idx, 1)}
                              className="w-8 h-8 rounded-xl surface-soft flex items-center justify-center"
                              aria-label="Move down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => removeExercise(ex.id)}
                            className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center"
                            aria-label={`Remove ${ex.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Column Headers */}
                      <div
                        className="grid grid-cols-[34px_1fr_1fr_54px_26px] gap-2 px-1 text-[10.5px] font-bold uppercase"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        <span className="text-center">Set</span>
                        <span>Weight (opt.)</span>
                        <span>Reps</span>
                        <span className="text-center">Done</span>
                        <span />
                      </div>

                      {/* Set Rows */}
                      <div className="space-y-2">
                        {ex.sets.map((s) => (
                          <motion.div
                            key={s.id}
                            animate={{
                              backgroundColor: s.completed
                                ? isDark
                                  ? 'rgba(16, 185, 129, 0.16)'
                                  : 'rgba(16, 185, 129, 0.11)'
                                : isDark
                                ? 'rgba(38, 45, 65, 0.55)'
                                : 'rgba(236, 239, 246, 0.7)',
                            }}
                            transition={{ duration: 0.2 }}
                            className="grid grid-cols-[34px_1fr_1fr_54px_26px] gap-2 items-center rounded-2xl p-1.5"
                          >
                            <div className="flex flex-col items-center justify-center gap-0.5">
                              <span
                                className="w-8 h-8 mx-auto rounded-full text-xs font-extrabold flex items-center justify-center tabular-nums"
                                style={{
                                  backgroundColor: s.completed
                                    ? '#10B981'
                                    : s.tag === 'top'
                                    ? isDark
                                      ? '#3B2A14'
                                      : '#FEF3C7'
                                    : s.tag === 'backoff'
                                    ? isDark
                                      ? '#182436'
                                      : '#DBEAFE'
                                    : 'var(--bg-surface-solid)',
                                  color: s.completed
                                    ? '#FFFFFF'
                                    : s.tag === 'top'
                                    ? isDark
                                      ? '#FCD34D'
                                      : '#B45309'
                                    : s.tag === 'backoff'
                                    ? isDark
                                      ? '#93C5FD'
                                      : '#1D4ED8'
                                    : 'var(--text-secondary)',
                                }}
                              >
                                {s.setNumber}
                              </span>
                              {s.tag === 'top' && (
                                <span
                                  className="text-[8px] font-bold tracking-wider uppercase leading-none"
                                  style={{ color: isDark ? '#FCD34D' : '#B45309' }}
                                >
                                  TOP
                                </span>
                              )}
                              {s.tag === 'backoff' && (
                                <span
                                  className="text-[8px] font-bold tracking-wider uppercase leading-none"
                                  style={{ color: isDark ? '#93C5FD' : '#1D4ED8' }}
                                >
                                  BO
                                </span>
                              )}
                              {s.label && (
                                <span
                                  className="text-[7.5px] font-bold tracking-wider uppercase leading-none"
                                  style={{ color: '#E5484D' }}
                                  title={s.label}
                                >
                                  FAIL
                                </span>
                              )}
                            </div>

                            <div className="relative">
                              <input
                                type="number"
                                inputMode="decimal"
                                min="0"
                                step="0.5"
                                placeholder="BW"
                                value={s.weight === null ? '' : String(s.weight)}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  updateSetField(ex.id, s.id, {
                                    weight: v === '' ? null : Number(v),
                                  });
                                }}
                                aria-label={`Set ${s.setNumber} weight`}
                                className="w-full h-11 rounded-xl surface-well px-2 text-center font-bold tabular-nums outline-none border"
                                style={{ borderColor: 'var(--border-subtle)' }}
                              />
                            </div>

                            <input
                              type="number"
                              inputMode="numeric"
                              min="0"
                              placeholder="Reps"
                              value={s.reps === null ? '' : String(s.reps)}
                              onChange={(e) => {
                                const v = e.target.value;
                                updateSetField(ex.id, s.id, {
                                  reps: v === '' ? null : Math.max(0, parseInt(v, 10) || 0),
                                });
                              }}
                              aria-label={`Set ${s.setNumber} reps`}
                              className="w-full h-11 rounded-xl surface-well px-2 text-center font-bold tabular-nums outline-none border"
                              style={{ borderColor: 'var(--border-subtle)' }}
                            />

                            <div className="relative">
                              {s.completed && (
                                <span
                                  key={`burst-${s.id}`}
                                  className="absolute inset-0 rounded-xl border-2 border-emerald-500 pointer-events-none animate-burst-ring"
                                />
                              )}
                              <motion.button
                                type="button"
                                id={`session-done-${idx}-${s.setNumber}`}
                                whileTap={{ scale: 0.82 }}
                                animate={s.completed ? { scale: [1, 1.2, 1], rotate: [0, -6, 4, 0] } : { scale: 1, rotate: 0 }}
                                transition={{ type: 'spring', stiffness: 560, damping: 20 }}
                                onClick={() => toggleSetDone(ex.id, s)}
                                className="relative w-full h-11 rounded-xl flex items-center justify-center shadow-sm"
                                style={{
                                  backgroundColor: s.completed ? '#10B981' : 'var(--bg-surface-solid)',
                                  color: s.completed ? '#FFFFFF' : 'var(--text-muted)',
                                  border: s.completed ? 'none' : '1px solid var(--border-strong)',
                                }}
                                aria-label={s.completed ? 'Mark set incomplete' : 'Mark set done'}
                              >
                                <AnimatedSetCheck checked={s.completed} />
                              </motion.button>
                            </div>

                            <button
                              type="button"
                              onClick={() => deleteSetFromExercise(ex.id, s.id)}
                              className="w-6 h-8 flex items-center justify-center opacity-50 hover:opacity-100"
                              aria-label="Delete set"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </motion.div>
                        ))}
                      </div>

                      <motion.button
                        type="button"
                        id={`session-add-set-${idx}`}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => addSetToExercise(ex.id)}
                        className="w-full min-h-[42px] rounded-2xl text-[13px] font-bold flex items-center justify-center gap-1"
                        style={{
                          backgroundColor: isDark ? mTheme.softDark : mTheme.softLight,
                          color: isDark ? mTheme.textDark : mTheme.textLight,
                        }}
                      >
                        <Plus className="w-4 h-4" strokeWidth={2.8} />
                        Add Set
                      </motion.button>
                    </motion.div>
                  );
                })
              )}

              {/* + Add Exercise */}
              <motion.button
                type="button"
                id="session-add-exercise-btn"
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  setPickerOpen(true);
                }}
                className="w-full min-h-[54px] rounded-2xl text-white font-display text-[17px] font-bold flex items-center justify-center gap-2 shadow-lg"
                style={{ background: 'linear-gradient(135deg, #0EA5E9 0%, #2563EB 100%)' }}
              >
                <Plus className="w-5 h-5" strokeWidth={3} />
                Add Exercise
              </motion.button>

              {/* Subtle Cancel Session */}
              <button
                type="button"
                onClick={() => setCancelConfirmOpen(true)}
                className="w-full py-2.5 text-xs font-bold text-rose-500 opacity-80 hover:opacity-100"
              >
                Cancel Session
              </button>
            </div>
          )
        ) : (
          /* HISTORY SUB-TAB */
          <div className="space-y-3.5">
            <div className="flex items-center gap-2">
              <div className="surface-card rounded-2xl flex items-center gap-2 px-3 h-[46px] flex-1 min-w-0">
                <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
                <input
                  type="search"
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  placeholder="Search sessions or exercises..."
                  className="flex-1 bg-transparent outline-none font-semibold min-w-0"
                />
              </div>

              {availableMonths.length > 0 && (
                <select
                  value={monthFilter}
                  onChange={(e) => setMonthFilter(e.target.value)}
                  aria-label="Filter by month"
                  className="surface-card rounded-2xl h-[46px] px-2.5 font-bold text-xs outline-none"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <option value="all">All</option>
                  {availableMonths.map((mk) => (
                    <option key={mk} value={mk}>
                      {mk}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {filteredHistory.length === 0 ? (
              <div className="surface-card rounded-[28px] p-8 text-center space-y-2">
                <Clock className="w-8 h-8 mx-auto text-sky-400" />
                <h2 className="font-display text-lg font-bold">No saved sessions yet</h2>
                <p className="text-[13.5px]" style={{ color: 'var(--text-secondary)' }}>
                  Tap <strong>Live</strong> → <strong>Start Workout</strong> to log a full gym session separately!
                </p>
              </div>
            ) : (
              filteredHistory.map((session, idx) => (
                <motion.button
                  key={session.id}
                  id={`session-history-card-${idx}`}
                  type="button"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    setSelectedSessionId(session.id);
                  }}
                  className="surface-card rounded-[26px] p-4 w-full text-left space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-[18px] font-bold leading-snug">
                      {session.title}
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full surface-soft text-[11.5px] font-bold tabular-nums shrink-0">
                      {formatReadableDate(session.date)}
                    </span>
                  </div>

                  <p className="text-[12.5px] font-semibold tabular-nums flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                    <Clock className="w-3.5 h-3.5 text-sky-500" />
                    {session.startTimeDisplay} – {session.endTimeDisplay} · {formatDurationShort(session.durationSeconds)}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    <span className="px-2.5 py-1 rounded-full bg-sky-500/12 text-sky-700 dark:text-sky-300 text-[11.5px] font-bold tabular-nums">
                      {session.summary.totalExercises} Exercises
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 text-[11.5px] font-bold tabular-nums">
                      {session.summary.completedSets} Sets Done
                    </span>
                    <span className="px-2.5 py-1 rounded-full surface-soft text-[11.5px] font-bold tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                      {session.summary.totalReps} Reps
                    </span>
                  </div>
                </motion.button>
              ))
            )}
          </div>
        )}
      </main>

      {/* ADD EXERCISE SEARCHABLE SHEET */}
      <AnimatePresence>
        {pickerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/45 flex items-end justify-center"
            onClick={() => setPickerOpen(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              className="w-full max-w-lg rounded-[30px] max-h-[82dvh] flex flex-col p-4 pb-safe surface-solid m-2"
              style={{ backgroundColor: 'var(--bg-surface-solid)' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-xl font-bold">Add Exercise</h2>
                <button
                  type="button"
                  onClick={() => setPickerOpen(false)}
                  className="w-9 h-9 rounded-full surface-soft flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center gap-2 surface-soft rounded-2xl px-3 h-[46px] mb-3">
                <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
                <input
                  type="search"
                  autoFocus
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  placeholder="Search: shoulder press, शोल्डर, bench..."
                  className="flex-1 bg-transparent outline-none font-semibold"
                />
              </div>

              <div className="overflow-y-auto space-y-1.5 flex-1">
                {filteredPicker.map((ex) => {
                  const t = getMuscleTheme(ex.muscleGroup);
                  return (
                    <button
                      key={ex.id}
                      id={`session-pick-${ex.id}`}
                      type="button"
                      onClick={() => addExerciseToDraft(ex)}
                      className="w-full rounded-2xl p-2 flex items-center gap-3 text-left hover:bg-slate-100/80 dark:hover:bg-slate-800/60 tap-bounce"
                    >
                      <ExerciseStageBackdrop
                        animationKey={ex.animationKey}
                        muscleGroup={ex.muscleGroup}
                        isDark={isDark}
                        variant="thumb"
                        gifUrl={ex.gifUrl}
                        alt={ex.name}
                        className="w-12 h-11 rounded-[15px] p-1 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-display text-[15.5px] font-bold truncate">{ex.name}</p>
                        <p className="text-xs font-semibold" style={{ color: t.primary }}>
                          {ex.muscleGroup}
                        </p>
                      </div>
                      <Plus className="w-5 h-5 text-sky-500 shrink-0 mr-1" />
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setPickerOpen(false);
                    onOpenCustomExercise();
                  }}
                  className="w-full mt-2 min-h-[46px] rounded-2xl surface-soft font-bold text-sm text-sky-600 dark:text-sky-400"
                >
                  + Create Quick Custom Exercise
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* UNCHECKED SETS FINISH CONFIRM */}
      <AnimatePresence>
        {uncheckedFinishOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
            onClick={() => setUncheckedFinishOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="surface-solid rounded-[28px] p-5 w-full max-w-sm space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="font-display text-lg font-bold">Some sets aren’t ticked Done</h3>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Save only the completed sets, or go back to finish them?
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setUncheckedFinishOpen(false)}
                  className="min-h-[46px] rounded-2xl surface-soft font-bold text-sm"
                >
                  Keep Going
                </button>
                <button
                  type="button"
                  id="session-confirm-finish-btn"
                  onClick={finalizeSession}
                  className="min-h-[46px] rounded-2xl bg-emerald-500 text-white font-bold text-sm"
                >
                  Save Completed
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CANCEL SESSION CONFIRM */}
      <AnimatePresence>
        {cancelConfirmOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
            onClick={() => setCancelConfirmOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="surface-solid rounded-[28px] p-5 w-full max-w-sm space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="font-display text-lg font-bold">Discard live session?</h3>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Unsaved progress in this session will be removed.
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setCancelConfirmOpen(false)}
                  className="min-h-[46px] rounded-2xl surface-soft font-bold text-sm"
                >
                  Keep
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateDraft(null, true);
                    setRestActive(false);
                    setCancelConfirmOpen(false);
                  }}
                  className="min-h-[46px] rounded-2xl bg-rose-600 text-white font-bold text-sm"
                >
                  Discard
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SESSION COMPLETE SUMMARY SHEET */}
      <AnimatePresence>
        {completedSummary && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center"
            onClick={() => {
              setCompletedSummary(null);
              setSubTab('history');
            }}
          >
            <motion.div
              initial={{ y: '100%', scale: 0.96 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: '100%', scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              className="w-full max-w-lg rounded-[30px] max-h-[90dvh] overflow-y-auto surface-solid p-5 pb-safe space-y-4 m-2"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-center space-y-2 pt-1">
                <motion.div
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 18 }}
                  className="w-16 h-16 mx-auto rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg"
                >
                  <Check className="w-8 h-8" strokeWidth={3} />
                </motion.div>
                <h2 className="font-display text-[24px] font-bold">Session Saved!</h2>
                <p className="font-display text-[17px] font-bold text-emerald-600 dark:text-emerald-400">
                  {completedSummary.title}
                </p>
                <p className="text-xs font-semibold tabular-nums" style={{ color: 'var(--text-muted)' }}>
                  {formatReadableDate(completedSummary.date)} · {completedSummary.startTimeDisplay} – {completedSummary.endTimeDisplay} ({formatDurationShort(completedSummary.durationSeconds)})
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="surface-soft rounded-2xl p-2.5 text-center">
                  <p className="font-display text-xl font-bold tabular-nums">{completedSummary.summary.totalExercises}</p>
                  <p className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>Exercises</p>
                </div>
                <div className="surface-soft rounded-2xl p-2.5 text-center">
                  <p className="font-display text-xl font-bold tabular-nums">{completedSummary.summary.completedSets}</p>
                  <p className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>Sets Done</p>
                </div>
                <div className="surface-soft rounded-2xl p-2.5 text-center">
                  <p className="font-display text-xl font-bold tabular-nums">{completedSummary.summary.totalReps}</p>
                  <p className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>Total Reps</p>
                </div>
              </div>

              {completedSummary.summary.totalVolume > 0 && (
                <p className="text-center text-xs font-bold tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                  Total Volume: {completedSummary.summary.totalVolume.toLocaleString()} {defaultUnit}
                </p>
              )}

              <div className="space-y-2">
                {completedSummary.exercises.map((ex) => (
                  <div key={ex.id} className="surface-soft rounded-2xl p-3 space-y-1">
                    <p className="font-display text-[15px] font-bold">{ex.name}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {ex.sets.map((s) => (
                        <span
                          key={s.id}
                          className="px-2.5 py-0.5 rounded-full surface-well text-xs font-bold tabular-nums"
                        >
                          {s.weight ? `${s.weight} ${s.weightUnit} × ` : ''}
                          {s.reps ?? 0} reps ✓
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <motion.button
                type="button"
                id="session-summary-done-btn"
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  setCompletedSummary(null);
                  setSubTab('history');
                }}
                className="w-full min-h-[52px] rounded-2xl text-white font-display text-[17px] font-bold"
                style={{ background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)' }}
              >
                View in History
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SAVED SESSION DETAIL / EDIT SHEET */}
      <AnimatePresence>
        {selectedSession && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/45 flex items-end justify-center"
            onClick={() => setSelectedSessionId(null)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              className="w-full max-w-lg rounded-[30px] max-h-[90dvh] overflow-y-auto surface-solid p-5 pb-safe space-y-4 m-2"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 space-y-1.5">
                  <input
                    type="text"
                    value={selectedSession.title}
                    onChange={(e) =>
                      onUpdateSavedSession({ ...selectedSession, title: e.target.value })
                    }
                    aria-label="Session title"
                    className="w-full font-display text-[21px] font-bold bg-transparent outline-none"
                  />
                  <div className="flex items-center gap-2 flex-wrap">
                    <input
                      type="date"
                      value={selectedSession.date}
                      onChange={(e) =>
                        onUpdateSavedSession({
                          ...selectedSession,
                          date: e.target.value || selectedSession.date,
                        })
                      }
                      className="rounded-xl surface-soft px-2.5 py-1 text-xs font-bold tabular-nums outline-none"
                    />
                    <span className="text-xs font-semibold tabular-nums" style={{ color: 'var(--text-muted)' }}>
                      {selectedSession.startTimeDisplay} – {selectedSession.endTimeDisplay} · {formatDurationShort(selectedSession.durationSeconds)}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSessionId(null)}
                  className="w-9 h-9 rounded-full surface-soft flex items-center justify-center shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <textarea
                value={selectedSession.note ?? ''}
                onChange={(e) =>
                  onUpdateSavedSession({ ...selectedSession, note: e.target.value })
                }
                placeholder="Add a short session note (optional)..."
                rows={2}
                className="w-full rounded-2xl surface-soft px-3.5 py-2 font-medium outline-none border"
                style={{ borderColor: 'var(--border-subtle)' }}
              />

              <div className="space-y-2.5">
                {selectedSession.exercises.map((ex) => {
                  const mTheme = getMuscleTheme(ex.muscleGroup);
                  return (
                    <div key={ex.id} className="surface-soft rounded-2xl p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="font-display text-[16px] font-bold">{ex.name}</p>
                        <span className="text-[11px] font-bold" style={{ color: mTheme.primary }}>
                          {ex.muscleGroup}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        {ex.sets.map((s) => (
                          <div key={s.id} className="flex items-center justify-between gap-2 text-[13.5px] font-bold tabular-nums surface-well rounded-xl px-3 py-2">
                            <span>
                              Set {s.setNumber} —{' '}
                              {s.weight ? `${s.weight} ${s.weightUnit} × ` : ''}
                              {s.reps ?? 0} reps ✓
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                const updatedExercises = selectedSession.exercises
                                  .map((item) =>
                                    item.id === ex.id
                                      ? {
                                          ...item,
                                          sets: item.sets
                                            .filter((st) => st.id !== s.id)
                                            .map((st, idx) => ({ ...st, setNumber: idx + 1 })),
                                        }
                                      : item
                                  )
                                  .filter((item) => item.sets.length > 0);
                                onUpdateSavedSession({
                                  ...selectedSession,
                                  exercises: updatedExercises,
                                  summary: computeSessionSummary(updatedExercises),
                                });
                              }}
                              className="text-rose-500 p-1"
                              aria-label="Delete saved set"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-[1fr_52px] gap-2.5 pt-1">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => repeatSession(selectedSession)}
                  className="min-h-[50px] rounded-2xl text-white font-display text-[16px] font-bold flex items-center justify-center gap-2"
                  style={{ background: 'linear-gradient(135deg, #0EA5E9 0%, #2563EB 100%)' }}
                >
                  <RotateCcw className="w-4 h-4" />
                  Repeat Session
                </motion.button>
                <button
                  type="button"
                  onClick={() => setDeleteConfirmId(selectedSession.id)}
                  className="h-[50px] rounded-2xl bg-rose-500/12 text-rose-600 flex items-center justify-center"
                  aria-label="Delete entire session"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DELETE SAVED SESSION CONFIRM */}
      <AnimatePresence>
        {deleteConfirmId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/45 flex items-center justify-center p-4"
            onClick={() => setDeleteConfirmId(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="surface-solid rounded-[28px] p-5 w-full max-w-sm space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="font-display text-lg font-bold">Delete saved session?</h3>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                This removes the workout session from History permanently.
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmId(null)}
                  className="min-h-[44px] rounded-2xl surface-soft font-bold text-sm"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteSavedSession(deleteConfirmId);
                    setDeleteConfirmId(null);
                    setSelectedSessionId(null);
                  }}
                  className="min-h-[44px] rounded-2xl bg-rose-600 text-white font-bold text-sm"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
