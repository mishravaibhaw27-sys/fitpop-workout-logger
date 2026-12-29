import { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  ChevronDown,
  Minus,
  Plus,
  Search,
  Trophy,
  X,
} from 'lucide-react';
import { getMuscleTheme } from '../data/muscleThemes';
import type { Exercise, ThemeMode, WeightUnit, WorkoutLog } from '../types/workout';
import { getTodayStr, getYesterdayStr } from '../utils/date';
import { scoreExerciseMatch, smartSortScore } from '../utils/search';
import { ExerciseCartoon } from './ExerciseCartoon';

interface QuickLoggerSheetProps {
  isOpen: boolean;
  onClose: () => void;
  exercises: Exercise[];
  logs: WorkoutLog[];
  theme: ThemeMode;
  initialExerciseId: string | null;
  initialDate: string;
  initialWeight?: number | null;
  initialUnit?: WeightUnit;
  initialReps?: number | null;
  initialBodyweight?: boolean;
  editingLog?: WorkoutLog | null;
  voiceNote?: string | null;
  defaultUnit: WeightUnit;
  weightStep: 1 | 2.5 | 5;
  onChangeWeightStep: (step: 1 | 2.5 | 5) => void;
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
  initialWeight,
  initialUnit,
  initialReps,
  initialBodyweight,
  editingLog,
  voiceNote,
  defaultUnit,
  weightStep,
  onChangeWeightStep,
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

  const previousBestWeight = useMemo(() => {
    let max = 0;
    for (const log of logs) {
      if (log.exerciseId === exerciseId && log.id !== editingLog?.id && !log.isBodyweight) {
        const normalized = log.unit === unit ? log.weight : log.unit === 'lbs' ? log.weight * 0.453592 : log.weight * 2.20462;
        if (normalized > max) max = normalized;
      }
    }
    return max;
  }, [logs, exerciseId, editingLog?.id, unit]);

  const willBePR =
    !isBodyweight &&
    weight > 0 &&
    logs.some((l) => l.exerciseId === exerciseId && l.id !== editingLog?.id && !l.isBodyweight) &&
    weight > previousBestWeight + 0.01;

  // Initialize form whenever sheet opens
  useEffect(() => {
    if (!isOpen) return;
    setSessionSetsAdded(0);
    setDropdownOpen(false);
    setDropdownSearch('');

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

    // Find last log for this exercise to pre-fill nicely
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
    initialWeight,
    initialUnit,
    initialReps,
    initialBodyweight,
  ]);

  if (!isOpen || !selectedExercise) return null;

  const mTheme = getMuscleTheme(selectedExercise.muscleGroup);

  const handleSelectExercise = (ex: Exercise) => {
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
    const clamped = Math.max(0, Math.min(500, Math.round(next * 10) / 10));
    setWeight(clamped);
    setWeightText(String(clamped));
    if (clamped > 0 && isBodyweight) setIsBodyweight(false);
  };

  const applyReps = (next: number) => {
    const clamped = Math.max(1, Math.min(500, Math.round(next)));
    setReps(clamped);
    setRepsText(String(clamped));
  };

  const filteredDropdown = dropdownSearch.trim()
    ? sortedExercises.filter((e) => scoreExerciseMatch(dropdownSearch, e) >= 38)
    : sortedExercises;

  const sliderMax = unit === 'kg' ? Math.max(150, Math.ceil((weight + 20) / 25) * 25) : Math.max(300, Math.ceil((weight + 40) / 50) * 50);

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
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end justify-center animate-backdrop-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Log workout set"
    >
      <div
        className="w-full max-w-lg rounded-t-[32px] animate-sheet-up max-h-[92dvh] flex flex-col overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-surface)',
          color: 'var(--text-primary)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag Handle */}
        <div className="pt-2.5 pb-1 flex justify-center shrink-0">
          <div className="w-12 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto px-4 pb-6 space-y-4">
          {/* Header with Animated Cartoon */}
          <div className="flex items-center gap-3">
            <div
              className="w-[92px] h-[74px] rounded-[22px] p-1 shrink-0"
              style={{
                backgroundColor: isDark ? mTheme.softDark : mTheme.softLight,
                border: `1.5px solid ${isDark ? mTheme.borderDark : mTheme.borderLight}`,
              }}
            >
              <ExerciseCartoon
                animationKey={selectedExercise.animationKey}
                muscleGroup={selectedExercise.muscleGroup}
                gifUrl={selectedExercise.gifUrl}
                alt={selectedExercise.name}
              />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span
                  className="px-2 py-0.5 rounded-full text-[10px] font-extrabold text-white"
                  style={{ background: mTheme.gradient }}
                >
                  {selectedExercise.muscleGroup}
                </span>
                {willBePR && (
                  <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-amber-400 text-amber-950 text-[10px] font-extrabold animate-pop-in">
                    <Trophy className="w-3 h-3" /> NEW PR!
                  </span>
                )}
              </div>
              <button
                type="button"
                id="logger-exercise-picker-btn"
                onClick={() => setDropdownOpen((v) => !v)}
                className="mt-1 flex items-center gap-1.5 font-display text-[20px] font-bold leading-tight text-left max-w-full"
              >
                <span className="truncate">{selectedExercise.name}</span>
                <ChevronDown className={`w-5 h-5 shrink-0 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
              </button>
              {selectedExercise.tip && (
                <p className="text-[11px] font-medium line-clamp-1 mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  {selectedExercise.tip}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-full surface-soft flex items-center justify-center shrink-0 active:scale-90"
              aria-label="Close logger"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Voice low-confidence hint banner */}
          {voiceNote && (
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

          {/* Searchable Exercise Dropdown */}
          {dropdownOpen && (
            <div className="surface-soft rounded-3xl p-3 space-y-2 border animate-dropdown-in" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center gap-2 bg-white dark:bg-[#181E32] rounded-2xl px-3 h-[44px]">
                <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  value={dropdownSearch}
                  onChange={(e) => setDropdownSearch(e.target.value)}
                  placeholder="Switch exercise (English / हिंदी)..."
                  className="flex-1 bg-transparent outline-none font-semibold"
                />
              </div>
              <div className="max-h-48 overflow-y-auto space-y-1">
                {filteredDropdown.map((ex) => {
                  const t = getMuscleTheme(ex.muscleGroup);
                  const active = ex.id === selectedExercise.id;
                  return (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => handleSelectExercise(ex)}
                      className="w-full px-3 py-2.5 min-h-[44px] rounded-2xl flex items-center justify-between text-left transition-colors"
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
          )}

          {/* Date Selector Pills */}
          <div className="space-y-1.5">
            <label className="text-xs font-extrabold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
              Workout Date
            </label>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                id="logger-date-today"
                onClick={() => setDate(todayStr)}
                className="min-h-[42px] px-4 rounded-full text-xs font-extrabold active:scale-95 transition-all"
                style={
                  date === todayStr
                    ? { background: mTheme.gradient, color: '#FFFFFF' }
                    : { backgroundColor: 'var(--bg-surface-2)', color: 'var(--text-secondary)' }
                }
              >
                Today
              </button>
              <button
                type="button"
                id="logger-date-yesterday"
                onClick={() => setDate(yesterdayStr)}
                className="min-h-[42px] px-4 rounded-full text-xs font-extrabold active:scale-95 transition-all"
                style={
                  date === yesterdayStr
                    ? { background: mTheme.gradient, color: '#FFFFFF' }
                    : { backgroundColor: 'var(--bg-surface-2)', color: 'var(--text-secondary)' }
                }
              >
                Yesterday
              </button>
              <label className="relative flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-full surface-soft text-xs font-extrabold flex-1 min-w-[140px]">
                <Calendar className="w-3.5 h-3.5 shrink-0" style={{ color: mTheme.primary }} />
                <input
                  id="logger-date-input"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value || todayStr)}
                  className="bg-transparent outline-none font-bold flex-1 min-w-0"
                  style={{ color: 'var(--text-primary)' }}
                />
              </label>
            </div>
          </div>

          {/* WEIGHT CONTROL */}
          <div className="surface-soft rounded-[26px] p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-extrabold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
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
                  className="px-3 min-h-[34px] rounded-full text-[11px] font-extrabold transition-all"
                  style={
                    isBodyweight
                      ? { background: mTheme.gradient, color: '#FFFFFF' }
                      : { backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)' }
                  }
                >
                  Bodyweight
                </button>
                <button
                  type="button"
                  onClick={() => setUnit(unit === 'kg' ? 'lbs' : 'kg')}
                  className="px-3 min-h-[34px] rounded-full text-[11px] font-extrabold bg-white dark:bg-[#181E32]"
                  style={{ color: mTheme.primary }}
                >
                  {unit.toUpperCase()}
                </button>
              </div>
            </div>

            {!isBodyweight ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    id="logger-weight-minus"
                    onClick={() => applyWeight(weight - weightStep)}
                    className="w-13 h-13 rounded-2xl bg-white dark:bg-[#181E32] shadow-sm flex items-center justify-center active:scale-90 transition-transform"
                    aria-label="Decrease weight"
                  >
                    <Minus className="w-6 h-6" strokeWidth={2.8} />
                  </button>

                  <div className="flex items-baseline justify-center gap-1 flex-1">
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
                      className="w-24 text-center font-display text-[36px] font-bold bg-transparent outline-none leading-none"
                      style={{ color: 'var(--text-primary)' }}
                    />
                    <span className="font-display text-lg font-bold" style={{ color: 'var(--text-muted)' }}>
                      {unit}
                    </span>
                  </div>

                  <button
                    type="button"
                    id="logger-weight-plus"
                    onClick={() => applyWeight(weight + weightStep)}
                    className="w-13 h-13 rounded-2xl text-white shadow-md flex items-center justify-center active:scale-90 transition-transform"
                    style={{ background: mTheme.gradient }}
                    aria-label="Increase weight"
                  >
                    <Plus className="w-6 h-6" strokeWidth={2.8} />
                  </button>
                </div>

                {/* Smooth Range Slider */}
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
                    background: `linear-gradient(to right, ${mTheme.primary} 0%, ${mTheme.secondary} ${(Math.min(weight, sliderMax) / sliderMax) * 100}%, ${isDark ? '#323B5B' : '#DCE2F2'} ${(Math.min(weight, sliderMax) / sliderMax) * 100}%)`,
                  }}
                />

                {/* Step toggle + Quick-add chips */}
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1">
                    {([1, 2.5, 5] as const).map((step) => (
                      <button
                        key={step}
                        type="button"
                        onClick={() => onChangeWeightStep(step)}
                        className="px-2.5 min-h-[34px] rounded-xl text-[11px] font-extrabold transition-colors"
                        style={
                          weightStep === step
                            ? { backgroundColor: mTheme.primary, color: '#FFFFFF' }
                            : { backgroundColor: 'var(--bg-surface)', color: 'var(--text-muted)' }
                        }
                      >
                        ±{step}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {[2.5, 5, 10].map((add) => (
                      <button
                        key={add}
                        type="button"
                        onClick={() => applyWeight(weight + add)}
                        className="px-3 min-h-[34px] rounded-xl bg-white dark:bg-[#181E32] text-[12px] font-extrabold active:scale-90 transition-transform"
                        style={{ color: mTheme.primary }}
                      >
                        +{add}
                      </button>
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

          {/* REPS CONTROL */}
          <div className="surface-soft rounded-[26px] p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                Reps
              </span>
              <span className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                Tap a pill or use +/-
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                id="logger-reps-minus"
                onClick={() => applyReps(reps - 1)}
                className="w-13 h-13 rounded-2xl bg-white dark:bg-[#181E32] shadow-sm flex items-center justify-center active:scale-90 transition-transform"
                aria-label="Decrease reps"
              >
                <Minus className="w-6 h-6" strokeWidth={2.8} />
              </button>

              <div className="flex items-baseline justify-center gap-1 flex-1">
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
                  className="w-20 text-center font-display text-[36px] font-bold bg-transparent outline-none leading-none"
                  style={{ color: 'var(--text-primary)' }}
                />
                <span className="font-display text-lg font-bold" style={{ color: 'var(--text-muted)' }}>
                  reps
                </span>
              </div>

              <button
                type="button"
                id="logger-reps-plus"
                onClick={() => applyReps(reps + 1)}
                className="w-13 h-13 rounded-2xl text-white shadow-md flex items-center justify-center active:scale-90 transition-transform"
                style={{ background: mTheme.gradient }}
                aria-label="Increase reps"
              >
                <Plus className="w-6 h-6" strokeWidth={2.8} />
              </button>
            </div>

            {/* Quick-tap colorful rep pills (1-30 scrollable) */}
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {REP_PILLS.map((r) => {
                const active = reps === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => applyReps(r)}
                    className="shrink-0 w-10 h-10 rounded-xl font-extrabold text-sm transition-all active:scale-90"
                    style={
                      active
                        ? { background: mTheme.gradient, color: '#FFFFFF', boxShadow: `0 4px 10px -2px ${mTheme.primary}80` }
                        : { backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)' }
                    }
                  >
                    {r}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2 pb-safe">
            <button
              type="button"
              id="logger-save-btn"
              onClick={() => submit(false)}
              className="w-full min-h-[54px] rounded-2xl text-white font-display text-[18px] font-bold flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition-transform"
              style={{ background: mTheme.gradient }}
            >
              <Check className="w-5 h-5" strokeWidth={3} />
              {editingLog ? 'Update Set' : 'Save Set'}
            </button>

            {!editingLog && (
              <button
                type="button"
                id="logger-save-another-btn"
                onClick={() => submit(true)}
                className="w-full min-h-[46px] rounded-2xl font-extrabold text-sm flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"
                style={{
                  backgroundColor: isDark ? mTheme.softDark : mTheme.softLight,
                  color: isDark ? mTheme.textDark : mTheme.textLight,
                  border: `1.5px solid ${isDark ? mTheme.borderDark : mTheme.borderLight}`,
                }}
              >
                <Plus className="w-4 h-4" strokeWidth={3} />
                Save & Add Another Set
                {sessionSetsAdded > 0 && ` (${sessionSetsAdded} logged)`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
