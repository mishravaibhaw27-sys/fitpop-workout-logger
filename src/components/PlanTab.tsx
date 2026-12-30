import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  Copy,
  Droplets,
  Flame,
  Lock,
  Minus,
  Moon,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Utensils,
  Wind,
} from 'lucide-react';
import { MUSCLE_ORDER, getMuscleTheme, resolveExerciseCategories } from '../data/muscleThemes';
import {
  BUILTIN_ROUTINE_ID,
  cloneOriginalFixedRoutine,
  createBlankWeekDays,
  getDayTotalSets,
  getRoutineTotalSets,
  isFixedRoutineCustomized,
} from '../data/weeklyRoutines';
import type {
  Exercise,
  MuscleGroup,
  ThemeMode,
  WeeklyRoutine,
  WeeklyRoutineDay,
  WeeklyRoutineExercise,
  WorkoutMode,
} from '../types/workout';
import { createId } from '../utils/date';
import { scoreExerciseMatch } from '../utils/search';
import { ExerciseStageBackdrop } from './ExerciseStageBackdrop';
import { AccessibleOverlay } from './AccessibleOverlay';
import { BackButton } from './BackButton';
import { HeaderMoreControls } from './HeaderMoreControls';
import { useTranslation } from '../i18n';

interface PlanTabProps {
  exercises: Exercise[];
  routines: WeeklyRoutine[];
  activeRoutineId: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenMoreMenu: () => void;
  needsBodyProfileBadge?: boolean;
  onSelectRoutine: (id: string) => void;
  onSaveRoutine: (routine: WeeklyRoutine) => void;
  onDeleteRoutine: (id: string) => void;
  onResetFixedRoutine: () => void;
  onOpenExerciseDetail: (exercise: Exercise) => void;
  onStartDayInSession: (routine: WeeklyRoutine, day: WeeklyRoutineDay) => void;
  onNotify: (title: string, subtitle?: string, tone?: 'success' | 'info' | 'warning' | 'error') => void;
}

const EQUIPMENT_LABELS: Record<string, string> = {
  bodyweight: 'Bodyweight',
  dumbbell: 'Dumbbell',
  barbell: 'Barbell',
  cable: 'Cable',
  machine: 'Machine',
  band: 'Band',
  bench: 'Bench',
  'chair-bench': 'Chair / Bench',
  'pullup-bar': 'Pull-up Bar',
};

const REST_TIP_ICONS = [Moon, Utensils, Droplets, Wind, Sparkles];

function getTodayWeekday(): 0 | 1 | 2 | 3 | 4 | 5 | 6 {
  return new Date().getDay() as 0 | 1 | 2 | 3 | 4 | 5 | 6;
}

function getModePillLabel(mode: WorkoutMode | 'mixed'): string {
  if (mode === 'home_bodyweight') return 'Bodyweight';
  if (mode === 'home_dumbbells') return 'Dumbbells';
  if (mode === 'mixed') return 'Custom';
  return 'Gym';
}

function cloneDays(days: WeeklyRoutineDay[]): WeeklyRoutineDay[] {
  return days.map((d) => ({
    ...d,
    restTips: d.restTips ? [...d.restTips] : undefined,
    exercises: d.exercises.map((ex) => ({ ...ex, id: createId() })),
  }));
}

type PickerTarget =
  | { kind: 'add_editor' }
  | { kind: 'add_inline' }
  | { kind: 'swap_editor'; itemId: string }
  | { kind: 'swap_inline'; itemId: string };

export function PlanTab({
  exercises,
  routines,
  activeRoutineId,
  theme,
  onToggleTheme,
  onOpenMoreMenu,
  needsBodyProfileBadge = false,
  onSelectRoutine,
  onSaveRoutine,
  onDeleteRoutine,
  onResetFixedRoutine,
  onOpenExerciseDetail,
  onStartDayInSession,
  onNotify,
}: PlanTabProps) {
  const { t } = useTranslation();
  const isDark = theme === 'dark';
  const todayWeekday = useMemo(() => getTodayWeekday(), []);

  const activeRoutine = useMemo(
    () => routines.find((r) => r.id === activeRoutineId) ?? routines[0] ?? cloneOriginalFixedRoutine(),
    [routines, activeRoutineId]
  );

  const isFixedCustomized = useMemo(
    () => isFixedRoutineCustomized(activeRoutine),
    [activeRoutine]
  );

  const [selectedWeekday, setSelectedWeekday] = useState<0 | 1 | 2 | 3 | 4 | 5 | 6>(todayWeekday);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Strict 2-Step Reset Confirmation Dialog for fixed routine
  const [resetStep, setResetStep] = useState<0 | 1 | 2>(0);
  const [step2Ready, setStep2Ready] = useState(false);

  // Add / Edit Routine Bottom Sheet state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingIsFixed, setEditingIsFixed] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftSubtitle, setDraftSubtitle] = useState('');
  const [draftDays, setDraftDays] = useState<WeeklyRoutineDay[]>(() => createBlankWeekDays());
  const [editorDay, setEditorDay] = useState<0 | 1 | 2 | 3 | 4 | 5 | 6>(1);
  const [editorError, setEditorError] = useState<string | null>(null);

  // Searchable Exercise Picker (supports both Add and 1-tap Swap on fixed & custom routines)
  const [pickerTarget, setPickerTarget] = useState<PickerTarget | null>(null);
  const [pickerQuery, setPickerQuery] = useState('');
  const [pickerMode, setPickerMode] = useState<'all' | WorkoutMode>('all');
  const [pickerMuscle, setPickerMuscle] = useState<'All' | 'Cardio' | MuscleGroup>('All');

  // 300ms enable guard on entering Step 2 so rapid double-taps cannot skip reading
  useEffect(() => {
    if (resetStep !== 2) {
      setStep2Ready(false);
      return;
    }
    setStep2Ready(false);
    const t = window.setTimeout(() => setStep2Ready(true), 300);
    return () => window.clearTimeout(t);
  }, [resetStep]);

  const exerciseMap = useMemo(() => new Map(exercises.map((e) => [e.id, e])), [exercises]);

  const currentDay = useMemo(
    () => activeRoutine.days.find((d) => d.weekday === selectedWeekday) ?? activeRoutine.days[0],
    [activeRoutine, selectedWeekday]
  );

  const editorCurrentDay = useMemo(
    () => draftDays.find((d) => d.weekday === editorDay) ?? draftDays[0],
    [draftDays, editorDay]
  );

  const filteredPickerExercises = useMemo(() => {
    const q = pickerQuery.trim();
    const list = exercises.filter((ex) => {
      if (pickerMode !== 'all') {
        if (pickerMode === 'gym') {
          if (ex.location !== 'gym' && ex.location !== 'both') return false;
        } else if (!ex.modes?.includes(pickerMode)) {
          return false;
        }
      }
      if (pickerMuscle !== 'All') {
        if (pickerMuscle === 'Cardio') {
          if (!ex.isCardio && ex.muscleGroup !== 'Full Body') return false;
        } else {
          const cats = resolveExerciseCategories(ex);
          if (!cats.includes(pickerMuscle as never) && ex.muscleGroup !== pickerMuscle) return false;
        }
      }
      return true;
    });
    if (!q) return list;
    return list
      .map((ex) => ({ ex, score: scoreExerciseMatch(q, ex) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.ex);
  }, [exercises, pickerQuery, pickerMode, pickerMuscle]);

  const openNewRoutineEditor = (starter: 'blank' | 'copy_builtin' = 'blank') => {
    setEditingId(null);
    setEditingIsFixed(false);
    setEditorError(null);
    if (starter === 'copy_builtin') {
      const orig = cloneOriginalFixedRoutine();
      setDraftName(`${orig.name} Copy`);
      setDraftSubtitle(orig.subtitle);
      setDraftDays(cloneDays(orig.days));
    } else {
      setDraftName('');
      setDraftSubtitle('Custom Weekly Split');
      setDraftDays(createBlankWeekDays());
    }
    setEditorDay(1);
    setPickerTarget(null);
    setEditorOpen(true);
  };

  const openDuplicateRoutine = (source: WeeklyRoutine) => {
    setEditingId(null);
    setEditingIsFixed(false);
    setEditorError(null);
    setDraftName(`${source.name} Copy`);
    setDraftSubtitle(source.subtitle);
    setDraftDays(cloneDays(source.days));
    setEditorDay(selectedWeekday);
    setPickerTarget(null);
    setEditorOpen(true);
  };

  // Fixed routine IS now directly editable in-place (never deletable)!
  const openEditRoutine = (source: WeeklyRoutine) => {
    setEditingId(source.id);
    setEditingIsFixed(Boolean(source.isFixed));
    setEditorError(null);
    setDraftName(source.name);
    setDraftSubtitle(source.subtitle);
    setDraftDays(source.days.map((d) => ({ ...d, exercises: d.exercises.map((e) => ({ ...e })) })));
    setEditorDay(selectedWeekday);
    setPickerTarget(null);
    setEditorOpen(true);
  };

  const updateDraftDay = (weekday: 0 | 1 | 2 | 3 | 4 | 5 | 6, updater: (d: WeeklyRoutineDay) => WeeklyRoutineDay) => {
    setDraftDays((prev) => prev.map((d) => (d.weekday === weekday ? updater(d) : d)));
  };

  const openPicker = (target: PickerTarget) => {
    setPickerQuery('');
    setPickerTarget(target);
  };

  const handlePickExercise = (ex: Exercise) => {
    if (!pickerTarget) return;

    if (pickerTarget.kind === 'add_inline') {
      const nextDays = activeRoutine.days.map((d) =>
        d.weekday === selectedWeekday
          ? {
              ...d,
              isRestDay: false,
              exercises: [...d.exercises, { id: createId(), exerciseId: ex.id, sets: 3 }],
            }
          : d
      );
      onSaveRoutine({ ...activeRoutine, days: nextDays, updatedAt: new Date().toISOString() });
    } else if (pickerTarget.kind === 'swap_inline') {
      const nextDays = activeRoutine.days.map((d) =>
        d.weekday === selectedWeekday
          ? {
              ...d,
              exercises: d.exercises.map((item) =>
                item.id === pickerTarget.itemId ? { ...item, exerciseId: ex.id } : item
              ),
            }
          : d
      );
      onSaveRoutine({ ...activeRoutine, days: nextDays, updatedAt: new Date().toISOString() });
    } else if (pickerTarget.kind === 'add_editor') {
      updateDraftDay(editorDay, (d) => ({
        ...d,
        isRestDay: false,
        exercises: [...d.exercises, { id: createId(), exerciseId: ex.id, sets: 3 }],
      }));
    } else if (pickerTarget.kind === 'swap_editor') {
      updateDraftDay(editorDay, (d) => ({
        ...d,
        exercises: d.exercises.map((item) =>
          item.id === pickerTarget.itemId ? { ...item, exerciseId: ex.id } : item
        ),
      }));
    }

    setPickerTarget(null);
    setPickerQuery('');
  };

  const moveDraftExercise = (index: number, delta: -1 | 1) => {
    updateDraftDay(editorDay, (d) => {
      const target = index + delta;
      if (target < 0 || target >= d.exercises.length) return d;
      const arr = [...d.exercises];
      const [item] = arr.splice(index, 1);
      arr.splice(target, 0, item);
      return { ...d, exercises: arr };
    });
  };

  const handleSaveEditor = () => {
    const cleanName = draftName.trim();
    if (!cleanName) {
      setEditorError('Please enter a routine name.');
      return;
    }
    const nowIso = new Date().toISOString();
    const existing = editingId ? routines.find((r) => r.id === editingId) : undefined;
    const isFixed = editingIsFixed || editingId === BUILTIN_ROUTINE_ID;
    const routine: WeeklyRoutine = {
      id: editingId ?? `custom_${createId()}`,
      name: cleanName,
      subtitle: draftSubtitle.trim() || (isFixed ? 'Hypertrophy & Strength · Gym 6-Day' : 'Custom Weekly Plan'),
      tag: existing?.tag,
      mode: isFixed ? existing?.mode ?? 'gym' : 'mixed',
      isFixed,
      days: draftDays,
      createdAt: existing?.createdAt ?? nowIso,
      updatedAt: nowIso,
    };
    onSaveRoutine(routine);
    onSelectRoutine(routine.id);
    setEditorOpen(false);
  };

  const handleResetTap = () => {
    if (!isFixedCustomized) {
      onNotify('Already at default routine', 'Modified Push/Pull Split matches the original.', 'info');
      return;
    }
    setResetStep(1);
  };

  const handleConfirmResetFinal = () => {
    if (!step2Ready) return;
    setResetStep(0);
    onResetFixedRoutine();
  };

  const daySets = getDayTotalSets(currentDay);
  const routineSets = getRoutineTotalSets(activeRoutine);

  return (
    <div className="pb-island-nav">
      <header className="sticky top-0 z-30 glass-header pt-safe px-4 pb-3" style={{ borderBottom: 'none' }}>
        <div className="max-w-lg mx-auto pt-2.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h1 className="font-display text-[22px] sm:text-[24px] font-bold leading-none truncate">
                {t('planTitle')}
              </h1>
              <p className="text-[12px] font-medium mt-0.5 truncate tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                {activeRoutine.subtitle} · {routineSets} sets/wk
              </p>
            </div>
            <HeaderMoreControls
              isDark={isDark}
              onToggleTheme={onToggleTheme}
              onOpenMoreMenu={onOpenMoreMenu}
              showRedDot={needsBodyProfileBadge}
            />
          </div>

          {/* Compact Reset Fixed Routine pill row (kept clear above routine switcher) */}
          {activeRoutine.isFixed && (
            <div className="flex items-center justify-end gap-2">
              <button
                id="plan-reset-fixed-top-btn"
                type="button"
                onClick={handleResetTap}
                className="h-8 px-3 rounded-full text-[11.5px] font-semibold flex items-center gap-1.5 tap-bounce"
                style={
                  isFixedCustomized
                    ? {
                        backgroundColor: isDark ? '#2B1F23' : '#FCEAEA',
                        color: '#E5484D',
                        boxShadow: 'inset 0 0 0 1px rgba(229, 72, 77, 0.35)',
                      }
                    : {
                        backgroundColor: 'var(--bg-subtle)',
                        color: 'var(--text-secondary)',
                        opacity: 0.78,
                      }
                }
                aria-label="Reset Fixed Routine"
              >
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={2.4} />
                <span>{isFixedCustomized ? 'Reset Fixed' : 'Default'}</span>
              </button>
              <button
                id="plan-add-routine-top-btn"
                type="button"
                onClick={() => openNewRoutineEditor('blank')}
                className="h-8 px-3 rounded-full flex items-center gap-1 text-[11.5px] font-bold text-white tap-bounce"
                style={{ backgroundColor: '#E5484D' }}
                aria-label="Add new weekly routine"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
                <span>New</span>
              </button>
            </div>
          )}

          {/* Top Routine Switcher Row */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-0.5">
            {routines.map((r) => {
              const active = r.id === activeRoutine.id;
              return (
                <button
                  key={r.id}
                  id={`plan-routine-chip-${r.id}`}
                  type="button"
                  onClick={() => onSelectRoutine(r.id)}
                  className="shrink-0 h-[34px] px-3.5 rounded-full text-[12.5px] font-semibold flex items-center gap-1.5 tap-bounce"
                  style={
                    active
                      ? { backgroundColor: isDark ? '#F3F4F6' : '#14171F', color: isDark ? '#14171F' : '#FFFFFF' }
                      : { backgroundColor: 'var(--bg-subtle)', color: 'var(--text-primary)' }
                  }
                >
                  {r.isFixed && <Lock className="w-3 h-3 opacity-80" />}
                  <span className="truncate max-w-[165px]">{r.name.replace(' Split', '')}</span>
                  <span
                    className="text-[11px] font-semibold px-1.5 py-0.5 rounded-full"
                    style={
                      active
                        ? {
                            backgroundColor: isDark ? 'rgba(20,23,31,0.14)' : 'rgba(255,255,255,0.2)',
                          }
                        : { backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)' }
                    }
                  >
                    {getModePillLabel(r.mode)}
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => openNewRoutineEditor('blank')}
              className="shrink-0 w-[34px] h-[34px] rounded-full surface-soft flex items-center justify-center tap-bounce"
              style={{ color: '#E5484D' }}
              aria-label="Add new weekly routine"
            >
              <Plus className="w-4 h-4" strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </header>

      <main className="px-4 pt-2 max-w-lg mx-auto space-y-4">
        {/* 7-Day Selector Strip (Mon–Sun) */}
        <div className="grid grid-cols-7 gap-1 surface-card rounded-[24px] p-1.5">
          {activeRoutine.days.map((d) => {
            const active = d.weekday === selectedWeekday;
            const isToday = d.weekday === todayWeekday;
            return (
              <button
                key={d.weekday}
                id={`plan-day-${d.shortLabel.toLowerCase()}`}
                type="button"
                onClick={() => setSelectedWeekday(d.weekday)}
                className="relative h-[44px] rounded-full flex flex-col items-center justify-center gap-0.5 tap-bounce"
                style={{
                  backgroundColor: active ? '#E5484D' : 'transparent',
                  color: active ? '#FFFFFF' : d.isRestDay ? 'var(--text-secondary)' : 'var(--text-primary)',
                  boxShadow: !active && isToday ? 'inset 0 0 0 1.5px #E5484D' : undefined,
                }}
              >
                <span className="text-[11.5px] font-bold leading-none">{d.shortLabel}</span>
                {isToday ? (
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: active ? '#FFFFFF' : '#E5484D' }}
                    aria-label="Today"
                  />
                ) : (
                  <span className="text-[11px] font-medium leading-none tabular-nums opacity-80">
                    {d.isRestDay ? 'Off' : `${getDayTotalSets(d)}`}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Structured Day View Card */}
        <section className="surface-card rounded-[26px] p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className="text-[11.5px] font-bold uppercase tracking-wider"
                  style={{ color: '#E5484D' }}
                >
                  {currentDay.dayLabel}
                </span>
                {selectedWeekday === todayWeekday && (
                  <span
                    className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: isDark ? '#2B1F23' : '#FCEAEA',
                      color: '#E5484D',
                    }}
                  >
                    Today
                  </span>
                )}
                {activeRoutine.isFixed && (
                  <span
                    className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <Lock className="w-2.5 h-2.5" /> Fixed
                  </span>
                )}
                {activeRoutine.isFixed && isFixedCustomized && (
                  <span
                    id="plan-customized-pill"
                    className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: isDark ? '#262118' : '#FEF3C7',
                      color: isDark ? '#FCD34D' : '#B45309',
                    }}
                  >
                    Customized
                  </span>
                )}
              </div>
              <h2 className="font-display text-[21px] font-bold leading-snug mt-0.5">
                {currentDay.title}
              </h2>
              {currentDay.focus && (
                <p className="text-[12.5px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                  {currentDay.focus}
                </p>
              )}
              {activeRoutine.tag && activeRoutine.id === BUILTIN_ROUTINE_ID && (
                <p className="text-[11px] font-medium mt-0.5 opacity-75" style={{ color: 'var(--text-secondary)' }}>
                  {activeRoutine.tag}
                </p>
              )}
            </div>

            {!currentDay.isRestDay && (
              <span
                className="shrink-0 px-3 py-1 rounded-full text-[11.5px] font-semibold tabular-nums"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                {currentDay.exercises.length} ex · {daySets} sets
              </span>
            )}
          </div>

          {/* Action Row: Fixed => Edit Routine + Duplicate (NO Delete!) | Custom => Edit + Duplicate + Delete */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              id="plan-edit-routine-btn"
              type="button"
              onClick={() => openEditRoutine(activeRoutine)}
              className="h-9 px-3.5 rounded-full surface-soft text-[12px] font-semibold flex items-center gap-1.5 tap-bounce"
              style={{ color: 'var(--text-primary)' }}
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit Routine
            </button>
            <button
              id="plan-duplicate-routine-btn"
              type="button"
              onClick={() => openDuplicateRoutine(activeRoutine)}
              className="h-9 px-3.5 rounded-full surface-soft text-[12px] font-semibold flex items-center gap-1.5 tap-bounce"
              style={{ color: 'var(--text-primary)' }}
            >
              <Copy className="w-3.5 h-3.5" />
              Duplicate
            </button>
            {!activeRoutine.isFixed && (
              <button
                type="button"
                onClick={() => setConfirmDeleteId(activeRoutine.id)}
                className="h-9 px-3.5 rounded-full text-[12px] font-semibold flex items-center gap-1.5 tap-bounce"
                style={{
                  backgroundColor: isDark ? '#2B1F23' : '#FCEAEA',
                  color: '#E5484D',
                }}
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            )}
          </div>

          {/* Inline Delete Confirm for Custom Routine ONLY */}
          {confirmDeleteId === activeRoutine.id && !activeRoutine.isFixed && (
            <div
              className="rounded-[20px] p-3 flex items-center justify-between gap-2"
              style={{ backgroundColor: isDark ? '#2B1F23' : '#FCEAEA' }}
            >
              <p className="text-[12px] font-semibold" style={{ color: '#E5484D' }}>
                Delete &ldquo;{activeRoutine.name}&rdquo;?
              </p>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(null)}
                  className="h-8 px-3 rounded-full text-[11.5px] font-semibold"
                  style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteRoutine(activeRoutine.id);
                    setConfirmDeleteId(null);
                  }}
                  className="h-8 px-3 rounded-full text-[11.5px] font-semibold text-white"
                  style={{ backgroundColor: '#E5484D' }}
                >
                  Delete
                </button>
              </div>
            </div>
          )}

          {currentDay.isRestDay ? (
            <div className="space-y-3 pt-1">
              <div
                className="rounded-[22px] p-5 text-center space-y-1.5"
                style={{ backgroundColor: 'var(--bg-subtle)' }}
              >
                <Sparkles className="w-6 h-6 mx-auto" style={{ color: '#E5484D' }} />
                <p className="font-display text-[18px] font-bold">
                  {currentDay.restQuote ?? 'Rest today, stronger tomorrow.'}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {(currentDay.restTips ?? [
                  'Get Enough Sleep',
                  'Good Nutrition',
                  'Stay Hydrated',
                  'Light Stretching',
                  'Come Back Stronger',
                ]).map((tip, i) => {
                  const Icon = REST_TIP_ICONS[i % REST_TIP_ICONS.length];
                  return (
                    <div
                      key={tip}
                      className="rounded-[18px] px-3.5 py-2.5 flex items-center gap-3"
                      style={{ backgroundColor: 'var(--bg-subtle)' }}
                    >
                      <span
                        className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                        style={{ backgroundColor: 'var(--bg-surface)', color: '#E5484D' }}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <span className="text-[13.5px] font-semibold">{tip}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <>
              <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
                {currentDay.exercises.map((item, idx) => {
                  const ex = exerciseMap.get(item.exerciseId);
                  if (!ex) return null;
                  const mTheme = getMuscleTheme(ex.muscleGroup);
                  const eqLabel = ex.equipment ? EQUIPMENT_LABELS[ex.equipment] ?? ex.equipment : null;
                  return (
                    <div
                      key={item.id}
                      className="py-2.5 flex items-center gap-2"
                      style={idx > 0 ? { borderColor: 'var(--border)' } : undefined}
                    >
                      <span
                        className="w-4 text-center text-[11px] font-bold tabular-nums shrink-0"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {idx + 1}
                      </span>

                      <button
                        type="button"
                        onClick={() => onOpenExerciseDetail(ex)}
                        className="shrink-0 tap-bounce"
                        aria-label={`View ${ex.name} details`}
                      >
                        <ExerciseStageBackdrop
                          animationKey={ex.animationKey}
                          muscleGroup={ex.muscleGroup}
                          isDark={isDark}
                          variant="thumb"
                          gifUrl={ex.gifUrl}
                          alt={ex.name}
                          className="w-11 h-11 rounded-[14px] p-1"
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenExerciseDetail(ex)}
                        className="flex-1 min-w-0 text-left space-y-0.5 tap-bounce"
                      >
                        <p className="font-display text-[14px] font-semibold truncate">
                          {ex.name}
                        </p>
                        <div className="flex flex-wrap items-center gap-1">
                          <span
                            className="text-[11px] font-semibold px-1.5 py-0.5 rounded-full"
                            style={{
                              backgroundColor: isDark ? '#232936' : mTheme.softLight,
                              color: isDark ? mTheme.textDark : mTheme.textLight,
                            }}
                          >
                            {ex.muscleGroup}
                          </span>
                          {ex.requiresBar ? (
                            <span
                              className="text-[11px] font-semibold px-1.5 py-0.5 rounded-full"
                              style={{
                                backgroundColor: isDark ? '#262118' : '#FEF3C7',
                                color: isDark ? '#FCD34D' : '#B45309',
                              }}
                            >
                              Pull-up bar
                            </span>
                          ) : eqLabel ? (
                            <span className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                              {eqLabel}
                            </span>
                          ) : null}
                          {item.isFinisher && (
                            <span
                              className="inline-flex items-center gap-0.5 text-[11px] font-bold px-2 py-0.5 rounded-full"
                              style={{
                                backgroundColor: isDark ? '#3B1E22' : '#FEE2E2',
                                color: '#E5484D',
                              }}
                            >
                              <Flame className="w-2.5 h-2.5" />
                              Finisher · To Failure
                            </span>
                          )}
                          {item.repNote && !item.isFinisher && (
                            <span
                              className="text-[11px] font-semibold px-1.5 py-0.5 rounded-full tabular-nums"
                              style={{
                                backgroundColor: 'var(--bg-subtle)',
                                color: 'var(--text-primary)',
                              }}
                            >
                              {item.repNote}
                            </span>
                          )}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => openPicker({ kind: 'swap_inline', itemId: item.id })}
                        className="w-8 h-8 rounded-full surface-soft flex items-center justify-center shrink-0 tap-bounce"
                        style={{ color: 'var(--text-secondary)' }}
                        title="Swap exercise"
                        aria-label={`Swap ${ex.name}`}
                      >
                        <ArrowLeftRight className="w-3.5 h-3.5" />
                      </button>

                      <span
                        className="shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold tabular-nums"
                        style={{
                          backgroundColor: isDark ? '#232936' : 'var(--bg-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {item.sets} {item.sets === 1 ? 'set' : 'sets'}
                      </span>
                    </div>
                  );
                })}
              </div>

              {currentDay.exercises.length === 0 && (
                <p className="text-center text-[13px] py-4" style={{ color: 'var(--text-secondary)' }}>
                  No exercises scheduled yet.
                </p>
              )}

              <div className="space-y-2 pt-1">
                {/* Inline + Add Exercise available on BOTH custom and fixed routines */}
                <button
                  id="plan-inline-add-exercise-btn"
                  type="button"
                  onClick={() => openPicker({ kind: 'add_inline' })}
                  className="w-full h-10 rounded-full surface-soft text-[13px] font-semibold flex items-center justify-center gap-1.5 tap-bounce"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <Plus className="w-4 h-4" />
                  Add Exercise
                </button>

                {currentDay.exercises.length > 0 && (
                  <button
                    id="plan-start-workout-btn"
                    type="button"
                    onClick={() => onStartDayInSession(activeRoutine, currentDay)}
                    className="w-full h-[50px] rounded-full text-white font-display text-[15.5px] font-semibold flex items-center justify-center gap-2 tap-bounce"
                    style={{
                      backgroundColor: '#E5484D',
                      boxShadow: '0 8px 20px -6px rgba(229, 72, 77, 0.45)',
                    }}
                  >
                    <Play className="w-4 h-4" fill="currentColor" />
                    Start {selectedWeekday === todayWeekday ? "Today's" : currentDay.shortLabel} Workout
                  </button>
                )}
              </div>
            </>
          )}
        </section>
      </main>

      {/* ================= STRICT 2-STEP RESET FIXED ROUTINE DIALOG ================= */}
      <AccessibleOverlay
        isOpen={resetStep > 0}
        onClose={() => setResetStep(0)}
        onBack={() => {
          if (resetStep === 2) {
            setResetStep(1);
            return true;
          }
          return false;
        }}
        id="plan-reset-fixed-dialog"
        role="alertdialog"
        ariaLabelledBy="reset-fixed-title"
        ariaDescribedBy="reset-fixed-desc"
        className="fixed inset-0 z-[70] flex items-center justify-center p-5"
        backdropStyle={{ backgroundColor: 'rgba(0, 0, 0, 0.55)' }}
      >
        <div
          className="w-full max-w-sm rounded-[28px] p-5 space-y-4"
          style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
          onClick={(e) => e.stopPropagation()}
        >
          {resetStep === 1 ? (
            <>
              <div className="space-y-1.5">
                <span
                  className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full"
                  style={{
                    backgroundColor: isDark ? '#262118' : '#FEF3C7',
                    color: isDark ? '#FCD34D' : '#B45309',
                  }}
                >
                  Step 1 of 2
                </span>
                <h2 id="reset-fixed-title" className="font-display text-[20px] font-bold leading-tight">
                  Reset Fixed Routine?
                </h2>
                <p
                  id="reset-fixed-desc"
                  className="text-[13.5px] leading-relaxed"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Yes, do you want to reset &ldquo;Modified Push/Pull Split&rdquo;? All custom exercise and set changes you made inside it will be cleared.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setResetStep(0)}
                  className="h-11 rounded-full surface-soft text-[13.5px] font-semibold tap-bounce"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Cancel
                </button>
                <button
                  id="reset-fixed-step1-btn"
                  type="button"
                  onClick={() => setResetStep(2)}
                  className="h-11 rounded-full text-[13.5px] font-semibold text-white tap-bounce"
                  style={{ backgroundColor: '#E5484D' }}
                >
                  Yes, Reset
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-1.5">
                <div className="-mt-1 -mb-0.5">
                  <BackButton onClick={() => setResetStep(1)} label="Step 1" ariaLabel="Back to step 1" />
                </div>
                <span
                  className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full"
                  style={{
                    backgroundColor: isDark ? '#3B1E22' : '#FEE2E2',
                    color: '#E5484D',
                  }}
                >
                  Step 2 of 2 · Final check
                </span>
                <h2 id="reset-fixed-title" className="font-display text-[20px] font-bold leading-tight">
                  Are You Sure?
                </h2>
                <p
                  id="reset-fixed-desc"
                  className="text-[13.5px] leading-relaxed"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Confirm to restore the exact original Modified Push/Pull Split (6 days · 88 sets) just as it was. Your changes cannot be undone.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setResetStep(0)}
                  className="h-11 rounded-full surface-soft text-[13px] font-semibold tap-bounce"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Keep My Changes
                </button>
                <button
                  id="reset-fixed-step2-btn"
                  type="button"
                  disabled={!step2Ready}
                  onClick={handleConfirmResetFinal}
                  className="h-11 rounded-full text-[13px] font-semibold text-white tap-bounce disabled:opacity-45"
                  style={{ backgroundColor: '#DC2626' }}
                >
                  Confirm &amp; Restore
                </button>
              </div>
            </>
          )}
        </div>
      </AccessibleOverlay>

      {/* ================= + ADD / EDIT ROUTINE BOTTOM SHEET ================= */}
      <AccessibleOverlay
        isOpen={editorOpen}
        onClose={() => setEditorOpen(false)}
        id="plan-routine-editor"
        ariaLabelledBy="plan-editor-title"
        className="fixed inset-0 z-50 flex items-end justify-center p-2"
        backdropStyle={{ backgroundColor: 'rgba(0, 0, 0, 0.45)' }}
      >
        <div
          className="w-full max-w-lg max-h-[90dvh] rounded-[30px] flex flex-col overflow-hidden"
          style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-4 pt-3 pb-2.5 border-b flex items-center justify-between gap-2" style={{ borderColor: 'var(--border)' }}>
            <BackButton onClick={() => setEditorOpen(false)} ariaLabel="Close routine editor" />
            <div className="flex items-center justify-center gap-1.5 min-w-0 flex-1">
              <h2 id="plan-editor-title" className="font-display text-[17px] font-bold truncate">
                {editingId
                  ? editingIsFixed
                    ? 'Customize Fixed Routine'
                    : 'Edit Weekly Routine'
                  : 'New Weekly Routine'}
              </h2>
              {editingIsFixed && (
                <Lock className="w-3.5 h-3.5 shrink-0 opacity-65" style={{ color: 'var(--text-secondary)' }} aria-hidden="true" />
              )}
            </div>
            <div className="min-w-[44px]" aria-hidden="true" />
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-3 space-y-3">
              {!editingId && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => openNewRoutineEditor('blank')}
                    className="h-9 rounded-full surface-soft text-[12px] font-semibold tap-bounce"
                  >
                    Start Blank
                  </button>
                  <button
                    type="button"
                    onClick={() => openNewRoutineEditor('copy_builtin')}
                    className="h-9 rounded-full surface-soft text-[12px] font-semibold tap-bounce"
                  >
                    Copy Modified Push/Pull
                  </button>
                </div>
              )}

              <div className="space-y-2">
                <input
                  type="text"
                  aria-label="Routine name"
                  value={draftName}
                  onChange={(e) => {
                    setDraftName(e.target.value);
                    setEditorError(null);
                  }}
                  placeholder="Routine name (e.g. Home Pull/Push)"
                  maxLength={48}
                  className="w-full h-11 rounded-2xl surface-soft px-3.5 font-semibold outline-none"
                  style={{ fontSize: '16px', color: 'var(--text-primary)' }}
                />
                <input
                  type="text"
                  aria-label="Routine subtitle"
                  value={draftSubtitle}
                  onChange={(e) => setDraftSubtitle(e.target.value)}
                  placeholder="Subtitle (e.g. Dumbbells · 4-Day)"
                  maxLength={48}
                  className="w-full h-10 rounded-2xl surface-soft px-3.5 font-medium outline-none"
                  style={{ fontSize: '14px', color: 'var(--text-primary)' }}
                />
                {editorError && (
                  <p className="text-[12px] font-semibold" style={{ color: '#E5484D' }}>
                    {editorError}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-7 gap-1 surface-soft p-1 rounded-full" role="tablist" aria-label="Routine days">
                {draftDays.map((d) => {
                  const active = d.weekday === editorDay;
                  return (
                    <button
                      key={d.weekday}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={d.dayLabel}
                      onClick={() => setEditorDay(d.weekday)}
                      className="h-9 rounded-full text-[11px] font-bold tap-bounce"
                      style={
                        active
                          ? { backgroundColor: '#E5484D', color: '#FFFFFF' }
                          : { color: d.isRestDay ? 'var(--text-secondary)' : 'var(--text-primary)' }
                      }
                    >
                      {d.shortLabel}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-1.5 surface-soft p-1 rounded-full">
                <button
                  type="button"
                  aria-pressed={!editorCurrentDay.isRestDay}
                  onClick={() => updateDraftDay(editorDay, (d) => ({ ...d, isRestDay: false }))}
                  className="h-8 rounded-full text-[12px] font-semibold tap-bounce"
                  style={
                    !editorCurrentDay.isRestDay
                      ? { backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }
                      : { color: 'var(--text-secondary)' }
                  }
                >
                  Training Day
                </button>
                <button
                  type="button"
                  aria-pressed={Boolean(editorCurrentDay.isRestDay)}
                  onClick={() => updateDraftDay(editorDay, (d) => ({ ...d, isRestDay: true }))}
                  className="h-8 rounded-full text-[12px] font-semibold tap-bounce"
                  style={
                    editorCurrentDay.isRestDay
                      ? { backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }
                      : { color: 'var(--text-secondary)' }
                  }
                >
                  Rest Day
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  aria-label="Day title"
                  value={editorCurrentDay.title}
                  onChange={(e) => updateDraftDay(editorDay, (d) => ({ ...d, title: e.target.value }))}
                  placeholder="Day title"
                  className="h-10 rounded-xl surface-soft px-3 text-[14px] font-semibold outline-none"
                  style={{ color: 'var(--text-primary)' }}
                />
                <input
                  type="text"
                  aria-label="Day focus"
                  value={editorCurrentDay.focus ?? ''}
                  onChange={(e) => updateDraftDay(editorDay, (d) => ({ ...d, focus: e.target.value }))}
                  placeholder="Focus (opt.)"
                  className="h-10 rounded-xl surface-soft px-3 text-[14px] font-medium outline-none"
                  style={{ color: 'var(--text-primary)' }}
                />
              </div>

              {!editorCurrentDay.isRestDay && (
                <div className="space-y-2">
                  {editorCurrentDay.exercises.map((item: WeeklyRoutineExercise, idx) => {
                    const ex = exerciseMap.get(item.exerciseId);
                    return (
                      <div key={item.id} className="rounded-2xl surface-soft p-2.5 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-[13.5px] font-semibold truncate flex-1">
                            {idx + 1}. {ex?.name ?? item.exerciseId}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => openPicker({ kind: 'swap_editor', itemId: item.id })}
                              className="w-7 h-7 rounded-full flex items-center justify-center"
                              style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)' }}
                              title="Swap exercise"
                              aria-label="Swap exercise"
                            >
                              <ArrowLeftRight className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveDraftExercise(idx, -1)}
                              disabled={idx === 0}
                              className="w-7 h-7 rounded-full flex items-center justify-center disabled:opacity-30"
                              style={{ backgroundColor: 'var(--bg-surface)' }}
                              aria-label="Move up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveDraftExercise(idx, 1)}
                              disabled={idx === editorCurrentDay.exercises.length - 1}
                              className="w-7 h-7 rounded-full flex items-center justify-center disabled:opacity-30"
                              style={{ backgroundColor: 'var(--bg-surface)' }}
                              aria-label="Move down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateDraftDay(editorDay, (d) => ({
                                  ...d,
                                  exercises: d.exercises.filter((e) => e.id !== item.id),
                                }))
                              }
                              className="w-7 h-7 rounded-full flex items-center justify-center"
                              style={{ backgroundColor: isDark ? '#3B1E22' : '#FEE2E2', color: '#E5484D' }}
                              aria-label="Remove exercise"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <div className="flex items-center gap-1 rounded-full px-1.5 py-0.5" style={{ backgroundColor: 'var(--bg-surface)' }}>
                            <button
                              type="button"
                              onClick={() =>
                                updateDraftDay(editorDay, (d) => ({
                                  ...d,
                                  exercises: d.exercises.map((e) =>
                                    e.id === item.id ? { ...e, sets: Math.max(1, e.sets - 1) } : e
                                  ),
                                }))
                              }
                              className="w-6 h-6 rounded-full flex items-center justify-center"
                              aria-label="Decrease sets"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-[12px] font-bold tabular-nums px-1.5">
                              {item.sets} {item.sets === 1 ? 'set' : 'sets'}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateDraftDay(editorDay, (d) => ({
                                  ...d,
                                  exercises: d.exercises.map((e) =>
                                    e.id === item.id ? { ...e, sets: Math.min(10, e.sets + 1) } : e
                                  ),
                                }))
                              }
                              className="w-6 h-6 rounded-full flex items-center justify-center"
                              aria-label="Increase sets"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <input
                            type="text"
                            aria-label={`Reps or note for ${ex?.name ?? item.exerciseId}`}
                            value={item.repNote ?? ''}
                            onChange={(e) =>
                              updateDraftDay(editorDay, (d) => ({
                                ...d,
                                exercises: d.exercises.map((x) =>
                                  x.id === item.id ? { ...x, repNote: e.target.value } : x
                                ),
                              }))
                            }
                            placeholder="Reps / Note"
                            className="flex-1 min-w-[90px] h-7 rounded-full px-2.5 text-[11.5px] font-medium outline-none"
                            style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                          />

                          <button
                            type="button"
                            aria-pressed={Boolean(item.isFinisher)}
                            onClick={() =>
                              updateDraftDay(editorDay, (d) => ({
                                ...d,
                                exercises: d.exercises.map((x) =>
                                  x.id === item.id ? { ...x, isFinisher: !x.isFinisher } : x
                                ),
                              }))
                            }
                            className="h-7 px-2.5 rounded-full text-[11px] font-bold"
                            style={
                              item.isFinisher
                                ? { backgroundColor: '#E5484D', color: '#FFFFFF' }
                                : { backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)' }
                            }
                          >
                            Finisher
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => openPicker({ kind: 'add_editor' })}
                    className="w-full h-10 rounded-full surface-soft text-[13px] font-semibold flex items-center justify-center gap-1.5 tap-bounce"
                    style={{ color: '#E5484D' }}
                  >
                    <Plus className="w-4 h-4" />
                    Add Exercise
                  </button>
                </div>
              )}
            </div>

            <div className="px-4 py-3 border-t flex gap-2" style={{ borderColor: 'var(--border)' }}>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="flex-1 h-11 rounded-full surface-soft text-[14px] font-semibold tap-bounce"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEditor}
                className="flex-1 h-11 rounded-full text-white text-[14px] font-semibold tap-bounce"
                style={{ backgroundColor: '#E5484D' }}
              >
                Save Routine
              </button>
            </div>
        </div>
      </AccessibleOverlay>

      {/* ================= SEARCHABLE EXERCISE PICKER (ADD & SWAP) ================= */}
      <AccessibleOverlay
        isOpen={Boolean(pickerTarget)}
        onClose={() => setPickerTarget(null)}
        id="plan-exercise-picker"
        ariaLabelledBy="plan-picker-title"
        className="fixed inset-0 z-[60] flex items-end justify-center p-2"
        backdropStyle={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
      >
        <div
          className="w-full max-w-lg max-h-[82dvh] rounded-[30px] flex flex-col overflow-hidden"
          style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-4 pt-4 pb-2.5 space-y-2.5 border-b" style={{ borderColor: 'var(--border)' }}>
            <div className="flex items-center justify-between gap-2">
              <BackButton onClick={() => setPickerTarget(null)} ariaLabel="Close exercise picker" />
              <h3 id="plan-picker-title" className="font-display text-[17px] font-bold flex-1 text-center truncate">
                {pickerTarget?.kind.startsWith('swap') ? 'Swap Exercise' : 'Add Exercise'}
              </h3>
              <div className="min-w-[44px]" aria-hidden="true" />
            </div>

            <div className="rounded-full surface-soft h-10 px-3 flex items-center gap-2">
              <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--text-secondary)' }} aria-hidden="true" />
              <input
                type="search"
                aria-label="Search exercises"
                value={pickerQuery}
                onChange={(e) => setPickerQuery(e.target.value)}
                placeholder="Search English or Hindi..."
                className="flex-1 bg-transparent outline-none text-[15px]"
                style={{ color: 'var(--text-primary)', fontSize: '16px' }}
              />
            </div>

              <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                {(
                  [
                    ['all', 'All'],
                    ['gym', 'Gym'],
                    ['home_bodyweight', 'Bodyweight'],
                    ['home_dumbbells', 'Dumbbells'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPickerMode(id)}
                    className="shrink-0 h-7 px-3 rounded-full text-[11.5px] font-semibold"
                    style={
                      pickerMode === id
                        ? { backgroundColor: '#E5484D', color: '#FFFFFF' }
                        : { backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }
                    }
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                {(['All', 'Cardio', ...MUSCLE_ORDER] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPickerMuscle(m)}
                    className="shrink-0 h-7 px-2.5 rounded-full text-[11.5px] font-semibold"
                    style={
                      pickerMuscle === m
                        ? { backgroundColor: isDark ? '#F3F4F6' : '#14171F', color: isDark ? '#14171F' : '#FFFFFF' }
                        : { backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }
                    }
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-3 py-2 divide-y" style={{ borderColor: 'var(--border)' }}>
              {filteredPickerExercises.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => handlePickExercise(ex)}
                  className="w-full py-2.5 px-1 flex items-center justify-between gap-2 text-left tap-bounce"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <p className="font-display text-[14px] font-semibold truncate">{ex.name}</p>
                      {ex.isCardio && (
                        <span
                          className="shrink-0 text-[11px] font-bold px-1.5 py-0.5 rounded-full"
                          style={{
                            backgroundColor: isDark ? '#2B1F16' : '#FFEDD5',
                            color: isDark ? '#FDBA74' : '#C2410C',
                          }}
                        >
                          Cardio · Fat Loss
                        </span>
                      )}
                      {ex.isJugaad && (
                        <span
                          className="shrink-0 text-[11px] font-bold px-1.5 py-0.5 rounded-full"
                          style={{
                            backgroundColor: isDark ? '#262118' : '#FEF3C7',
                            color: isDark ? '#FCD34D' : '#B45309',
                          }}
                        >
                          Desi Jugaad
                        </span>
                      )}
                    </div>
                    <p className="text-[11.5px]" style={{ color: 'var(--text-secondary)' }}>
                      {ex.muscleGroup}
                      {ex.isJugaad && ex.jugaadItem
                        ? ` · ${ex.jugaadItem}`
                        : ex.requiresBar
                        ? ' · Pull-up bar'
                        : ex.equipment
                        ? ` · ${EQUIPMENT_LABELS[ex.equipment] ?? ex.equipment}`
                        : ''}
                    </p>
                  </div>
                  {pickerTarget?.kind.startsWith('swap') ? (
                    <ArrowLeftRight className="w-4 h-4 shrink-0" style={{ color: '#E5484D' }} aria-hidden="true" />
                  ) : (
                    <Plus className="w-4 h-4 shrink-0" style={{ color: '#E5484D' }} aria-hidden="true" />
                  )}
                </button>
              ))}
              {filteredPickerExercises.length === 0 && (
                <p className="text-center text-[13px] py-8" style={{ color: 'var(--text-secondary)' }}>
                  No matching exercises.
                </p>
              )}
            </div>
        </div>
      </AccessibleOverlay>
    </div>
  );
}
