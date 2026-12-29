import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  Check,
  ChevronDown,
  Minus,
  Pause,
  Pencil,
  Play,
  Plus,
  Search,
  Trophy,
  X,
} from 'lucide-react';
import { getMuscleTheme } from '../data/muscleThemes';
import type { Exercise, ThemeMode, WeightUnit, WorkoutLog } from '../types/workout';
import { getTodayStr, getYesterdayStr, parseLocalDate } from '../utils/date';
import { triggerHaptic } from '../utils/haptics';
import { scoreExerciseMatch, smartSortScore } from '../utils/search';
import { ExerciseStageBackdrop } from './ExerciseStageBackdrop';
import { SparklineChart } from './SparklineChart';

interface QuickLoggerSheetProps {
  isOpen: boolean;
  onClose: () => void;
  exercises: Exercise[];
  logs: WorkoutLog[];
  theme: ThemeMode;
  initialExerciseId: string | null;
  initialDate: string;
  initialMode?: 'log' | 'history';
  initialWeight?: number | null;
  initialUnit?: WeightUnit;
  initialReps?: number | null;
  initialBodyweight?: boolean;
  editingLog?: WorkoutLog | null;
  voiceNote?: string | null;
  defaultUnit: WeightUnit;
  weightStep: 1 | 2.5 | 5;
  onChangeWeightStep: (step: 1 | 2.5 | 5) => void;
  onEditExercise?: (exercise: Exercise) => void;
  onSaveSet: (data: {
    exerciseId: string;
    date: string;
    weight: number;
    unit: WeightUnit;
    reps: number;
    isBodyweight: boolean;
    editingLogId?: string;
    keepOpen: boolean;
  }) => void;
}

const REP_PILLS = Array.from({ length: 30 }, (_, i) => i + 1);

export function QuickLoggerSheet({
  isOpen,
  onClose,
  exercises,
  logs,
  theme,
  initialExerciseId,
  initialDate,
  initialMode = 'log',
  initialWeight,
  initialUnit,
  initialReps,
  initialBodyweight,
  editingLog,
  voiceNote,
  defaultUnit,
  weightStep,
  onChangeWeightStep,
  onEditExercise,
  onSaveSet,
}: QuickLoggerSheetProps) {
  const isDark = theme === 'dark';
  const todayStr = getTodayStr();
  const yesterdayStr = getYesterdayStr();

  const sortedExercises = useMemo(
    () =>
      [...exercises].sort(
        (a, b) => smartSortScore(b) - smartSortScore(a) || a.name.localeCompare(b.name)
      ),
    [exercises]
  );

  const [sheetMode, setSheetMode] = useState<'log' | 'history'>(initialMode);
  const [animPaused, setAnimPaused] = useState(false);
  const [animSpeed, setAnimSpeed] = useState<0.5 | 1>(1);

  const [exerciseId, setExerciseId] = useState<string>(initialExerciseId ?? sortedExercises[0]?.id ?? '');
  const [date, setDate] = useState<string>(initialDate || todayStr);
  const [weight, setWeight] = useState<number>(20);
  const [weightText, setWeightText] = useState<string>('20');
  const [unit, setUnit] = useState<WeightUnit>(defaultUnit);
  const [isBodyweight, setIsBodyweight] = useState<boolean>(false);
  const [reps, setReps] = useState<number>(10);
  const [repsText, setRepsText] = useState<string>('10');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [dropdownSearch, setDropdownSearch] = useState('');
  const [sessionSetsAdded, setSessionSetsAdded] = useState(0);

  const selectedExercise = useMemo(
    () => exercises.find((e) => e.id === exerciseId) ?? sortedExercises[0],
    [exercises, exerciseId, sortedExercises]
  );

  const exerciseLogs = useMemo(
    () =>
      logs
        .filter((l) => l.exerciseId === exerciseId)
        .sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
    [logs, exerciseId]
  );

  const lastLogForEx = exerciseLogs[0] ?? null;

  const previousBestWeight = useMemo(() => {
    let max = 0;
    for (const log of logs) {
      if (log.exerciseId === exerciseId && log.id !== editingLog?.id && !log.isBodyweight) {
        const normalized =
          log.unit === unit
            ? log.weight
            : log.unit === 'lbs'
            ? log.weight * 0.453592
            : log.weight * 2.20462;
        if (normalized > max) max = normalized;
      }
    }
    return max;
  }, [logs, exerciseId, editingLog?.id, unit]);

  const allTimeBestLog = useMemo(() => {
    const weighted = exerciseLogs.filter((l) => !l.isBodyweight && l.weight > 0);
    if (weighted.length > 0) {
      return weighted.reduce((b, l) =>
        l.weight > b.weight || (l.weight === b.weight && l.reps > b.reps) ? l : b
      );
    }
    if (exerciseLogs.length > 0) {
      return exerciseLogs.reduce((b, l) => (l.reps > b.reps ? l : b));
    }
    return null;
  }, [exerciseLogs]);

  // History chart points & plain-English insight
  const historyAnalysis = useMemo(() => {
    const byDate = new Map<string, WorkoutLog[]>();
    for (const l of exerciseLogs) {
      const list = byDate.get(l.date) ?? [];
      list.push(l);
      byDate.set(l.date, list);
    }
    const sortedDates = Array.from(byDate.entries()).sort((a, b) => a[0].localeCompare(b[0]));
    const points = sortedDates.slice(-12).map(([d, list]) => {
      const bestVal = Math.max(
        ...list.map((l) => (l.isBodyweight || l.weight === 0 ? l.reps : l.weight))
      );
      return {
        label: parseLocalDate(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        value: bestVal,
      };
    });

    let insight = 'Log your first set to start tracking your progress curve.';
    if (exerciseLogs.length >= 2 && points.length >= 2) {
      const first = points[0].value;
      const last = points[points.length - 1].value;
      const diff = Math.round((last - first) * 10) / 10;
      if (allTimeBestLog && !allTimeBestLog.isBodyweight && allTimeBestLog.weight > 0) {
        if (diff > 0) {
          insight = `Up +${diff} ${allTimeBestLog.unit} since ${points[0].label}. Try ${allTimeBestLog.weight} ${allTimeBestLog.unit} × ${allTimeBestLog.reps + 1} next!`;
        } else {
          insight = `Best hit: ${allTimeBestLog.weight} ${allTimeBestLog.unit} × ${allTimeBestLog.reps} — push for ${allTimeBestLog.reps + 1} reps next!`;
        }
      } else if (diff > 0) {
        insight = `Up +${diff} reps since ${points[0].label}. Awesome progress!`;
      }
    } else if (lastLogForEx) {
      insight = lastLogForEx.isBodyweight
        ? `Last logged: Bodyweight × ${lastLogForEx.reps} reps — aim for ${lastLogForEx.reps + 1}!`
        : `Last logged: ${lastLogForEx.weight} ${lastLogForEx.unit} × ${lastLogForEx.reps} — build momentum next session.`;
    }

    const tableRows = Array.from(byDate.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([d, list]) => {
        const sortedSets = [...list].sort((a, b) => a.timestamp.localeCompare(b.timestamp));
        const best = sortedSets.reduce((b, l) =>
          l.weight > b.weight || (l.weight === b.weight && l.reps > b.reps) ? l : b
        );
        return { dateStr: d, sets: sortedSets, best };
      });

    return { points, insight, tableRows };
  }, [exerciseLogs, allTimeBestLog, lastLogForEx]);

  const willBePR =
    !isBodyweight &&
    weight > 0 &&
    logs.some((l) => l.exerciseId === exerciseId && l.id !== editingLog?.id && !l.isBodyweight) &&
    weight > previousBestWeight + 0.01;

  useEffect(() => {
    if (!isOpen) return;
    setSessionSetsAdded(0);
    setDropdownOpen(false);
    setDropdownSearch('');
    setSheetMode(initialMode);
    setAnimPaused(false);
    setAnimSpeed(1);

    if (editingLog) {
      setExerciseId(editingLog.exerciseId);
      setDate(editingLog.date);
      setWeight(editingLog.weight);
      setWeightText(String(editingLog.weight));
      setUnit(editingLog.unit);
      setIsBodyweight(Boolean(editingLog.isBodyweight || editingLog.weight === 0));
      setReps(editingLog.reps);
      setRepsText(String(editingLog.reps));
      return;
    }

    const exId = initialExerciseId ?? sortedExercises[0]?.id ?? '';
    const ex = exercises.find((e) => e.id === exId);
    setExerciseId(exId);
    setDate(initialDate || todayStr);

    const lastLog = logs
      .filter((l) => l.exerciseId === exId)
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp))[0];

    const bw =
      initialBodyweight !== undefined
        ? initialBodyweight
        : initialWeight === 0
        ? true
        : lastLog
        ? Boolean(lastLog.isBodyweight || lastLog.weight === 0)
        : Boolean(ex?.isBodyweight);

    const w =
      initialWeight !== null && initialWeight !== undefined
        ? initialWeight
        : bw
        ? 0
        : lastLog?.weight ?? 20;

    const r =
      initialReps !== null && initialReps !== undefined
        ? initialReps
        : lastLog?.reps ?? 10;

    const u = initialUnit ?? lastLog?.unit ?? ex?.defaultUnit ?? defaultUnit;

    setIsBodyweight(bw);
    setWeight(w);
    setWeightText(String(w));
    setUnit(u);
    setReps(r);
    setRepsText(String(r));
  }, [
    isOpen,
    editingLog,
    initialExerciseId,
    initialDate,
    initialMode,
    initialWeight,
    initialUnit,
    initialReps,
    initialBodyweight,
  ]);

  if (!selectedExercise) return null;

  const mTheme = getMuscleTheme(selectedExercise.muscleGroup);

  const handleSelectExercise = (ex: Exercise) => {
    triggerHaptic('tap');
    setExerciseId(ex.id);
    setDropdownOpen(false);
    setDropdownSearch('');
    const lastLog = logs
      .filter((l) => l.exerciseId === ex.id)
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp))[0];
    if (lastLog) {
      const bw = Boolean(lastLog.isBodyweight || lastLog.weight === 0);
      setIsBodyweight(bw);
      setWeight(lastLog.weight);
      setWeightText(String(lastLog.weight));
      setUnit(lastLog.unit);
      setReps(lastLog.reps);
      setRepsText(String(lastLog.reps));
    } else if (ex.isBodyweight) {
      setIsBodyweight(true);
      setWeight(0);
      setWeightText('0');
    } else {
      setIsBodyweight(false);
    }
  };

  const applyWeight = (next: number) => {
    triggerHaptic('tap');
    const clamped = Math.max(0, Math.min(500, Math.round(next * 10) / 10));
    setWeight(clamped);
    setWeightText(String(clamped));
    if (clamped > 0 && isBodyweight) setIsBodyweight(false);
  };

  const applyReps = (next: number) => {
    triggerHaptic('tap');
    const clamped = Math.max(1, Math.min(500, Math.round(next)));
    setReps(clamped);
    setRepsText(String(clamped));
  };

  const filteredDropdown = dropdownSearch.trim()
    ? sortedExercises.filter((e) => scoreExerciseMatch(dropdownSearch, e) >= 38)
    : sortedExercises;

  const sliderMax =
    unit === 'kg'
      ? Math.max(150, Math.ceil((weight + 20) / 25) * 25)
      : Math.max(300, Math.ceil((weight + 40) / 50) * 50);

  const submit = (keepOpen: boolean) => {
    const safeReps = Math.max(1, Math.min(500, Math.round(Number(repsText) || reps || 1)));
    const safeWeight = isBodyweight ? 0 : Math.max(0, Math.min(500, Number(weightText) || 0));

    onSaveSet({
      exerciseId: selectedExercise.id,
      date,
      weight: safeWeight,
      unit,
      reps: safeReps,
      isBodyweight: isBodyweight || safeWeight === 0,
      editingLogId: editingLog?.id,
      keepOpen,
    });

    if (keepOpen) {
      setSessionSetsAdded((c) => c + 1);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 bg-black/45 flex items-end justify-center p-2"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Exercise detail and workout logger"
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.4 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 110 || info.velocity.y > 500) {
                onClose();
              }
            }}
            className="w-full max-w-lg rounded-[30px] max-h-[92dvh] flex flex-col overflow-hidden surface-solid"
            style={{
              backgroundColor: 'var(--bg-surface-solid)',
              color: 'var(--text-primary)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Rubber-band Drag Handle */}
            <div className="pt-2.5 pb-1.5 flex justify-center shrink-0">
              <div className="w-11 h-1.5 rounded-full bg-slate-300/80 dark:bg-slate-600/80" />
            </div>

            <div className="overflow-y-auto px-4 pb-6 space-y-3.5">
              {/* Top Title + Close */}
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className="px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold text-white"
                      style={{ background: mTheme.gradient }}
                    >
                      {selectedExercise.muscleGroup}
                    </span>
                    {willBePR && (
                      <motion.span
                        initial={{ scale: 0.7 }}
                        animate={{ scale: 1 }}
                        className="inline-flex items-center gap-0.5 px-2.5 py-0.5 rounded-full bg-amber-400 text-amber-950 text-[10.5px] font-extrabold"
                      >
                        <Trophy className="w-3 h-3" /> NEW PR!
                      </motion.span>
                    )}
                  </div>
                  <button
                    type="button"
                    id="logger-exercise-picker-btn"
                    onClick={() => setDropdownOpen((v) => !v)}
                    className="mt-1 flex items-center gap-1 font-display text-[22px] font-bold leading-tight text-left max-w-full"
                  >
                    <span className="truncate">{selectedExercise.name}</span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {onEditExercise && (
                    <button
                      type="button"
                      id="logger-edit-exercise-btn"
                      onClick={() => {
                        triggerHaptic('tap');
                        onEditExercise(selectedExercise);
                      }}
                      className="w-9 h-9 rounded-full surface-soft flex items-center justify-center tap-bounce"
                      style={{ color: 'var(--text-secondary)' }}
                      title="Edit exercise or custom GIF"
                      aria-label={`Edit ${selectedExercise.name}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  )}
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    onClick={onClose}
                    className="w-9 h-9 rounded-full surface-soft flex items-center justify-center"
                    aria-label="Close logger"
                  >
                    <X className="w-5 h-5" />
                  </motion.button>
                </div>
              </div>

              {/* Searchable Exercise Dropdown */}
              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div
                      className="surface-soft rounded-3xl p-3 space-y-2 border"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    >
                      <div className="flex items-center gap-2 surface-well rounded-2xl px-3 h-[44px]">
                        <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
                        <input
                          type="text"
                          value={dropdownSearch}
                          onChange={(e) => setDropdownSearch(e.target.value)}
                          placeholder="Switch exercise (English / हिंदी)..."
                          className="flex-1 bg-transparent outline-none font-semibold"
                        />
                      </div>
                      <div className="max-h-44 overflow-y-auto space-y-1">
                        {filteredDropdown.map((ex) => {
                          const t = getMuscleTheme(ex.muscleGroup);
                          const active = ex.id === selectedExercise.id;
                          return (
                            <button
                              key={ex.id}
                              type="button"
                              onClick={() => handleSelectExercise(ex)}
                              className="w-full px-3 py-2 min-h-[42px] rounded-2xl flex items-center justify-between text-left"
                              style={{
                                backgroundColor: active ? (isDark ? t.softDark : t.softLight) : 'transparent',
                              }}
                            >
                              <span className="font-bold text-sm truncate flex items-center gap-2">
                                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: t.dot }} />
                                {ex.name}
                              </span>
                              <span className="text-[11px] font-bold shrink-0" style={{ color: 'var(--text-muted)' }}>
                                {ex.muscleGroup}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Elevated Larger Studio Animation Stage with Play/Pause + 0.5x Slow-Mo */}
              <ExerciseStageBackdrop
                animationKey={selectedExercise.animationKey}
                muscleGroup={selectedExercise.muscleGroup}
                isDark={isDark}
                variant="detail"
                gifUrl={selectedExercise.gifUrl}
                alt={selectedExercise.name}
                paused={animPaused}
                speed={animSpeed}
                className="rounded-[22px] h-[166px] p-2"
                cartoonClassName="max-w-[232px] pb-3"
              >
                {/* Clean Solid Animation Controls */}
                <div className="absolute bottom-2.5 right-2.5 z-20 flex items-center gap-1.5">
                  <motion.button
                    type="button"
                    id="anim-speed-toggle"
                    whileTap={{ scale: 0.9 }}
                    onClick={() => {
                      triggerHaptic('tap');
                      setAnimSpeed((s) => (s === 1 ? 0.5 : 1));
                    }}
                    className="h-8 px-2.5 rounded-full text-[11.5px] font-extrabold tabular-nums shadow-sm"
                    style={{
                      backgroundColor:
                        animSpeed === 0.5 ? mTheme.primary : isDark ? '#161B24' : '#FFFFFF',
                      color: animSpeed === 0.5 ? '#FFFFFF' : 'var(--text-primary)',
                      border:
                        animSpeed === 0.5
                          ? 'none'
                          : `1px solid ${isDark ? '#262E3D' : 'rgba(16,24,40,0.08)'}`,
                    }}
                  >
                    {animSpeed === 0.5 ? '0.5× Slow' : '1×'}
                  </motion.button>
                  <motion.button
                    type="button"
                    id="anim-play-pause-btn"
                    whileTap={{ scale: 0.9 }}
                    onClick={() => {
                      triggerHaptic('tap');
                      setAnimPaused((p) => !p);
                    }}
                    className="w-8 h-8 rounded-full flex items-center justify-center shadow-sm"
                    style={{
                      backgroundColor: isDark ? '#161B24' : '#FFFFFF',
                      color: mTheme.primary,
                      border: `1px solid ${isDark ? '#262E3D' : 'rgba(16,24,40,0.08)'}`,
                    }}
                    aria-label={animPaused ? 'Play animation' : 'Pause animation'}
                  >
                    {animPaused ? (
                      <Play className="w-4 h-4 ml-0.5" fill="currentColor" />
                    ) : (
                      <Pause className="w-4 h-4" fill="currentColor" />
                    )}
                  </motion.button>
                </div>

                {selectedExercise.tip && (
                  <p
                    className="absolute bottom-2.5 left-3 right-28 z-20 text-[11px] font-semibold line-clamp-1"
                    style={{ color: isDark ? mTheme.textDark : mTheme.textLight }}
                  >
                    {selectedExercise.tip}
                  </p>
                )}
              </ExerciseStageBackdrop>

              {/* 3-Pill Summary: Last · Best PR · Total Logged */}
              <div className="grid grid-cols-3 gap-2">
                <div className="surface-soft rounded-2xl py-2 px-2.5 text-center">
                  <p className="text-[10.5px] font-bold uppercase" style={{ color: 'var(--text-muted)' }}>
                    Last
                  </p>
                  <p className="font-display text-[14.5px] font-bold tabular-nums truncate">
                    {lastLogForEx
                      ? lastLogForEx.isBodyweight || lastLogForEx.weight === 0
                        ? `BW × ${lastLogForEx.reps}`
                        : `${lastLogForEx.weight} ${lastLogForEx.unit}`
                      : '—'}
                  </p>
                </div>
                <div className="surface-soft rounded-2xl py-2 px-2.5 text-center">
                  <p className="text-[10.5px] font-bold uppercase" style={{ color: 'var(--text-muted)' }}>
                    Best PR
                  </p>
                  <p className="font-display text-[14.5px] font-bold tabular-nums truncate" style={{ color: mTheme.primary }}>
                    {allTimeBestLog
                      ? allTimeBestLog.isBodyweight || allTimeBestLog.weight === 0
                        ? `BW × ${allTimeBestLog.reps}`
                        : `${allTimeBestLog.weight} ${allTimeBestLog.unit}`
                      : '—'}
                  </p>
                </div>
                <div className="surface-soft rounded-2xl py-2 px-2.5 text-center">
                  <p className="text-[10.5px] font-bold uppercase" style={{ color: 'var(--text-muted)' }}>
                    Logged
                  </p>
                  <p className="font-display text-[14.5px] font-bold tabular-nums">
                    {exerciseLogs.length} set{exerciseLogs.length === 1 ? '' : 's'}
                  </p>
                </div>
              </div>

              {/* Mode Switch: Log Set / History & Chart */}
              <div className="grid grid-cols-2 gap-1.5 surface-soft p-1 rounded-2xl">
                {(['log', 'history'] as const).map((m) => {
                  const active = sheetMode === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      id={`sheet-mode-${m}`}
                      onClick={() => {
                        triggerHaptic('tap');
                        setSheetMode(m);
                      }}
                      className="relative min-h-[38px] rounded-xl text-[13px] font-bold"
                      style={{ color: active ? 'var(--text-primary)' : 'var(--text-muted)' }}
                    >
                      {active && (
                        <motion.span
                          layoutId="sheet-mode-pill"
                          transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                          className="absolute inset-0 rounded-xl surface-well shadow-sm"
                        />
                      )}
                      <span className="relative">{m === 'log' ? 'Log Set' : 'History & Chart'}</span>
                    </button>
                  );
                })}
              </div>

              {/* Voice low-confidence hint banner */}
              {voiceNote && sheetMode === 'log' && (
                <div
                  className="rounded-2xl px-3.5 py-2.5 text-xs font-bold border"
                  style={{
                    backgroundColor: isDark ? '#2E2511' : '#FFF8E5',
                    borderColor: isDark ? '#785A1D' : '#FDE68A',
                    color: isDark ? '#FDE047' : '#92400E',
                  }}
                >
                  {voiceNote}
                </div>
              )}

              {sheetMode === 'history' ? (
                <div className="space-y-3 pb-safe">
                  {/* Full Progression Chart */}
                  <div className="surface-soft rounded-[24px] p-3.5 space-y-2">
                    <SparklineChart
                      points={historyAnalysis.points}
                      color={mTheme.primary}
                      secondary={mTheme.secondary}
                      full
                      unit={selectedExercise.isBodyweight ? 'reps' : unit}
                    />
                    <p className="text-[12.5px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      {historyAnalysis.insight}
                    </p>
                  </div>

                  {/* Date-by-Date Table */}
                  {historyAnalysis.tableRows.length === 0 ? (
                    <p className="text-center text-sm font-semibold py-4" style={{ color: 'var(--text-muted)' }}>
                      No saved sets yet for {selectedExercise.name}.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {historyAnalysis.tableRows.map((row) => (
                        <div key={row.dateStr} className="surface-soft rounded-2xl p-3 space-y-1.5">
                          <div className="flex items-center justify-between text-xs font-bold">
                            <span>
                              {parseLocalDate(row.dateStr).toLocaleDateString('en-IN', {
                                weekday: 'short',
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </span>
                            <span className="tabular-nums" style={{ color: mTheme.primary }}>
                              Best:{' '}
                              {row.best.isBodyweight || row.best.weight === 0
                                ? `BW × ${row.best.reps}`
                                : `${row.best.weight} ${row.best.unit} × ${row.best.reps}`}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {row.sets.map((s) => (
                              <span
                                key={s.id}
                                className="px-2.5 py-1 rounded-full surface-well text-[12px] font-bold tabular-nums"
                              >
                                {s.isBodyweight || s.weight === 0
                                  ? `BW × ${s.reps}`
                                  : `${s.weight} ${s.unit} × ${s.reps}`}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {/* Date Selector Pills */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      id="logger-date-today"
                      onClick={() => setDate(todayStr)}
                      className="min-h-[40px] px-4 rounded-full text-xs font-bold"
                      style={
                        date === todayStr
                          ? { background: mTheme.gradient, color: '#FFFFFF' }
                          : { backgroundColor: 'var(--bg-surface-2)', color: 'var(--text-secondary)' }
                      }
                    >
                      Today
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      id="logger-date-yesterday"
                      onClick={() => setDate(yesterdayStr)}
                      className="min-h-[40px] px-4 rounded-full text-xs font-bold"
                      style={
                        date === yesterdayStr
                          ? { background: mTheme.gradient, color: '#FFFFFF' }
                          : { backgroundColor: 'var(--bg-surface-2)', color: 'var(--text-secondary)' }
                      }
                    >
                      Yesterday
                    </motion.button>
                    <label className="relative flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full surface-soft text-xs font-bold flex-1 min-w-[140px]">
                      <Calendar className="w-3.5 h-3.5 shrink-0" style={{ color: mTheme.primary }} />
                      <input
                        id="logger-date-input"
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value || todayStr)}
                        className="bg-transparent outline-none font-bold flex-1 min-w-0 tabular-nums"
                        style={{ color: 'var(--text-primary)' }}
                      />
                    </label>
                  </div>

                  {/* Weight Control */}
                  <div className="surface-soft rounded-[26px] p-3.5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                        Weight
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          id="logger-bodyweight-toggle"
                          onClick={() => {
                            const next = !isBodyweight;
                            setIsBodyweight(next);
                            if (next) {
                              setWeight(0);
                              setWeightText('0');
                            } else if (weight === 0) {
                              applyWeight(10);
                            }
                          }}
                          className="px-3 min-h-[32px] rounded-full text-[11px] font-bold"
                          style={
                            isBodyweight
                              ? { background: mTheme.gradient, color: '#FFFFFF' }
                              : { backgroundColor: 'var(--bg-surface-solid)', color: 'var(--text-secondary)' }
                          }
                        >
                          Bodyweight
                        </button>
                        <button
                          type="button"
                          onClick={() => setUnit(unit === 'kg' ? 'lbs' : 'kg')}
                          className="px-3 min-h-[32px] rounded-full text-[11px] font-bold surface-well"
                          style={{ color: mTheme.primary }}
                        >
                          {unit.toUpperCase()}
                        </button>
                      </div>
                    </div>

                    {!isBodyweight ? (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.88 }}
                            id="logger-weight-minus"
                            onClick={() => applyWeight(weight - weightStep)}
                            className="w-13 h-13 rounded-2xl surface-well shadow-sm flex items-center justify-center"
                            aria-label="Decrease weight"
                          >
                            <Minus className="w-6 h-6" strokeWidth={2.6} />
                          </motion.button>

                          <motion.div
                            key={weight}
                            initial={{ scale: 0.9, opacity: 0.7 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ type: 'spring', stiffness: 520, damping: 28 }}
                            className="flex items-baseline justify-center gap-1 flex-1"
                          >
                            <input
                              id="logger-weight-input"
                              type="number"
                              inputMode="decimal"
                              step="0.5"
                              min="0"
                              value={weightText}
                              onChange={(e) => {
                                setWeightText(e.target.value);
                                const num = parseFloat(e.target.value);
                                if (Number.isFinite(num) && num >= 0) setWeight(num);
                              }}
                              className="w-24 text-center font-display text-[36px] font-bold bg-transparent outline-none leading-none tabular-nums"
                              style={{ color: 'var(--text-primary)' }}
                            />
                            <span className="font-display text-lg font-bold" style={{ color: 'var(--text-muted)' }}>
                              {unit}
                            </span>
                          </motion.div>

                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.88 }}
                            id="logger-weight-plus"
                            onClick={() => applyWeight(weight + weightStep)}
                            className="w-13 h-13 rounded-2xl text-white shadow-md flex items-center justify-center"
                            style={{ background: mTheme.gradient }}
                            aria-label="Increase weight"
                          >
                            <Plus className="w-6 h-6" strokeWidth={2.6} />
                          </motion.button>
                        </div>

                        <input
                          type="range"
                          min={0}
                          max={sliderMax}
                          step={weightStep}
                          value={Math.min(weight, sliderMax)}
                          onChange={(e) => applyWeight(Number(e.target.value))}
                          className="fitpop-slider w-full"
                          style={{
                            ['--slider-accent' as string]: mTheme.primary,
                            background: `linear-gradient(to right, ${mTheme.primary} 0%, ${mTheme.secondary} ${(Math.min(weight, sliderMax) / sliderMax) * 100}%, ${isDark ? '#2c3552' : '#d8deed'} ${(Math.min(weight, sliderMax) / sliderMax) * 100}%)`,
                          }}
                        />

                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-1">
                            {([1, 2.5, 5] as const).map((step) => (
                              <button
                                key={step}
                                type="button"
                                onClick={() => onChangeWeightStep(step)}
                                className="px-2.5 min-h-[32px] rounded-xl text-[11px] font-bold"
                                style={
                                  weightStep === step
                                    ? { backgroundColor: mTheme.primary, color: '#FFFFFF' }
                                    : { backgroundColor: 'var(--bg-surface-solid)', color: 'var(--text-muted)' }
                                }
                              >
                                ±{step}
                              </button>
                            ))}
                          </div>
                          <div className="flex items-center gap-1.5">
                            {[2.5, 5, 10].map((add) => (
                              <motion.button
                                key={add}
                                type="button"
                                whileTap={{ scale: 0.9 }}
                                onClick={() => applyWeight(weight + add)}
                                className="px-3 min-h-[32px] rounded-xl surface-well text-[12px] font-bold tabular-nums"
                                style={{ color: mTheme.primary }}
                              >
                                +{add}
                              </motion.button>
                            ))}
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="py-2 text-center font-display text-lg font-bold" style={{ color: mTheme.primary }}>
                        Bodyweight Set (0 {unit})
                      </div>
                    )}
                  </div>

                  {/* Reps Control */}
                  <div className="surface-soft rounded-[26px] p-3.5 space-y-3">
                    <span className="text-xs font-bold uppercase tracking-wide block" style={{ color: 'var(--text-muted)' }}>
                      Reps
                    </span>

                    <div className="flex items-center justify-between gap-2">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.88 }}
                        id="logger-reps-minus"
                        onClick={() => applyReps(reps - 1)}
                        className="w-13 h-13 rounded-2xl surface-well shadow-sm flex items-center justify-center"
                        aria-label="Decrease reps"
                      >
                        <Minus className="w-6 h-6" strokeWidth={2.6} />
                      </motion.button>

                      <motion.div
                        key={reps}
                        initial={{ scale: 0.9, opacity: 0.7 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 520, damping: 28 }}
                        className="flex items-baseline justify-center gap-1 flex-1"
                      >
                        <input
                          id="logger-reps-input"
                          type="number"
                          inputMode="numeric"
                          min="1"
                          max="500"
                          value={repsText}
                          onChange={(e) => {
                            setRepsText(e.target.value);
                            const num = parseInt(e.target.value, 10);
                            if (Number.isFinite(num) && num >= 1) setReps(num);
                          }}
                          className="w-20 text-center font-display text-[36px] font-bold bg-transparent outline-none leading-none tabular-nums"
                          style={{ color: 'var(--text-primary)' }}
                        />
                        <span className="font-display text-lg font-bold" style={{ color: 'var(--text-muted)' }}>
                          reps
                        </span>
                      </motion.div>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.88 }}
                        id="logger-reps-plus"
                        onClick={() => applyReps(reps + 1)}
                        className="w-13 h-13 rounded-2xl text-white shadow-md flex items-center justify-center"
                        style={{ background: mTheme.gradient }}
                        aria-label="Increase reps"
                      >
                        <Plus className="w-6 h-6" strokeWidth={2.6} />
                      </motion.button>
                    </div>

                    <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                      {REP_PILLS.map((r) => {
                        const active = reps === r;
                        return (
                          <button
                            key={r}
                            type="button"
                            onClick={() => applyReps(r)}
                            className="shrink-0 w-10 h-10 rounded-xl font-bold text-sm tabular-nums tap-bounce"
                            style={
                              active
                                ? { background: mTheme.gradient, color: '#FFFFFF' }
                                : { backgroundColor: 'var(--bg-surface-solid)', color: 'var(--text-secondary)' }
                            }
                          >
                            {r}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Save Buttons */}
                  <div className="space-y-2 pb-safe">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      id="logger-save-btn"
                      onClick={() => submit(false)}
                      className="w-full min-h-[54px] rounded-2xl text-white font-display text-[18px] font-bold flex items-center justify-center gap-2 shadow-lg"
                      style={{ background: mTheme.gradient }}
                    >
                      <Check className="w-5 h-5" strokeWidth={3} />
                      {editingLog ? 'Update Set' : 'Save Set'}
                    </motion.button>

                    {!editingLog && (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        id="logger-save-another-btn"
                        onClick={() => submit(true)}
                        className="w-full min-h-[46px] rounded-2xl font-bold text-sm flex items-center justify-center gap-1.5"
                        style={{
                          backgroundColor: isDark ? mTheme.softDark : mTheme.softLight,
                          color: isDark ? mTheme.textDark : mTheme.textLight,
                          border: `1px solid ${isDark ? mTheme.borderDark : mTheme.borderLight}`,
                        }}
                      >
                        <Plus className="w-4 h-4" strokeWidth={3} />
                        Save & Add Another Set
                        {sessionSetsAdded > 0 && ` (${sessionSetsAdded} logged)`}
                      </motion.button>
                    )}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
