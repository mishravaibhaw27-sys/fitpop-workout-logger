import { useMemo, useState } from 'react';
import {
  ArrowDown,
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
  Search,
  Sparkles,
  Trash2,
  Utensils,
  Wind,
  X,
} from 'lucide-react';
import { MUSCLE_ORDER, getMuscleTheme, resolveExerciseCategories } from '../data/muscleThemes';
import {
  BUILTIN_MODIFIED_PUSH_PULL,
  BUILTIN_ROUTINE_ID,
  createBlankWeekDays,
  getDayTotalSets,
  getRoutineTotalSets,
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

interface PlanTabProps {
  exercises: Exercise[];
  routines: WeeklyRoutine[];
  activeRoutineId: string;
  theme: ThemeMode;
  onSelectRoutine: (id: string) => void;
  onSaveRoutine: (routine: WeeklyRoutine) => void;
  onDeleteRoutine: (id: string) => void;
  onOpenExerciseDetail: (exercise: Exercise) => void;
  onStartDayInSession: (routine: WeeklyRoutine, day: WeeklyRoutineDay) => void;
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

export function PlanTab({
  exercises,
  routines,
  activeRoutineId,
  theme,
  onSelectRoutine,
  onSaveRoutine,
  onDeleteRoutine,
  onOpenExerciseDetail,
  onStartDayInSession,
}: PlanTabProps) {
  const isDark = theme === 'dark';
  const todayWeekday = useMemo(() => getTodayWeekday(), []);

  const activeRoutine = useMemo(
    () => routines.find((r) => r.id === activeRoutineId) ?? routines[0] ?? BUILTIN_MODIFIED_PUSH_PULL,
    [routines, activeRoutineId]
  );

  const [selectedWeekday, setSelectedWeekday] = useState<0 | 1 | 2 | 3 | 4 | 5 | 6>(todayWeekday);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Add / Edit Routine Bottom Sheet state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [draftSubtitle, setDraftSubtitle] = useState('');
  const [draftDays, setDraftDays] = useState<WeeklyRoutineDay[]>(() => createBlankWeekDays());
  const [editorDay, setEditorDay] = useState<0 | 1 | 2 | 3 | 4 | 5 | 6>(1);
  const [editorError, setEditorError] = useState<string | null>(null);

  // Searchable Exercise Picker inside editor (or quick inline add for custom routine)
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerQuery, setPickerQuery] = useState('');
  const [pickerMode, setPickerMode] = useState<'all' | WorkoutMode>('all');
  const [pickerMuscle, setPickerMuscle] = useState<'All' | MuscleGroup>('All');
  const [quickAddInline, setQuickAddInline] = useState(false);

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
        const cats = resolveExerciseCategories(ex);
        if (!cats.includes(pickerMuscle as never) && ex.muscleGroup !== pickerMuscle) return false;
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
    setEditorError(null);
    if (starter === 'copy_builtin') {
      setDraftName(`${BUILTIN_MODIFIED_PUSH_PULL.name} Copy`);
      setDraftSubtitle(BUILTIN_MODIFIED_PUSH_PULL.subtitle);
      setDraftDays(cloneDays(BUILTIN_MODIFIED_PUSH_PULL.days));
    } else {
      setDraftName('');
      setDraftSubtitle('Custom Weekly Split');
      setDraftDays(createBlankWeekDays());
    }
    setEditorDay(1);
    setQuickAddInline(false);
    setPickerOpen(false);
    setEditorOpen(true);
  };

  const openDuplicateRoutine = (source: WeeklyRoutine) => {
    setEditingId(null);
    setEditorError(null);
    setDraftName(`${source.name} Copy`);
    setDraftSubtitle(source.subtitle);
    setDraftDays(cloneDays(source.days));
    setEditorDay(selectedWeekday);
    setQuickAddInline(false);
    setPickerOpen(false);
    setEditorOpen(true);
  };

  const openEditRoutine = (source: WeeklyRoutine) => {
    if (source.isFixed) {
      openDuplicateRoutine(source);
      return;
    }
    setEditingId(source.id);
    setEditorError(null);
    setDraftName(source.name);
    setDraftSubtitle(source.subtitle);
    setDraftDays(source.days.map((d) => ({ ...d, exercises: d.exercises.map((e) => ({ ...e })) })));
    setEditorDay(selectedWeekday);
    setQuickAddInline(false);
    setPickerOpen(false);
    setEditorOpen(true);
  };

  const updateDraftDay = (weekday: 0 | 1 | 2 | 3 | 4 | 5 | 6, updater: (d: WeeklyRoutineDay) => WeeklyRoutineDay) => {
    setDraftDays((prev) => prev.map((d) => (d.weekday === weekday ? updater(d) : d)));
  };

  const handleAddExerciseToDraft = (ex: Exercise) => {
    if (quickAddInline && !activeRoutine.isFixed) {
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
      setPickerOpen(false);
      setQuickAddInline(false);
      setPickerQuery('');
      return;
    }

    updateDraftDay(editorDay, (d) => ({
      ...d,
      isRestDay: false,
      exercises: [...d.exercises, { id: createId(), exerciseId: ex.id, sets: 3 }],
    }));
    setPickerOpen(false);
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
    const routine: WeeklyRoutine = {
      id: editingId ?? `custom_${createId()}`,
      name: cleanName,
      subtitle: draftSubtitle.trim() || 'Custom Weekly Plan',
      mode: 'mixed',
      isFixed: false,
      days: draftDays,
      createdAt:
        editingId
          ? routines.find((r) => r.id === editingId)?.createdAt ?? nowIso
          : nowIso,
      updatedAt: nowIso,
    };
    onSaveRoutine(routine);
    onSelectRoutine(routine.id);
    setEditorOpen(false);
  };

  const daySets = getDayTotalSets(currentDay);
  const routineSets = getRoutineTotalSets(activeRoutine);

  return (
    <div className="pb-island-nav">
      <header className="sticky top-0 z-30 glass-header pt-safe px-4 pb-3" style={{ borderBottom: 'none' }}>
        <div className="max-w-lg mx-auto pt-2.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h1 className="font-display text-[24px] font-bold leading-none truncate">
                Plan
              </h1>
              <p className="text-[12px] font-medium mt-0.5 truncate tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                {activeRoutine.subtitle} · {routineSets} sets/wk
              </p>
            </div>
            <button
              id="plan-add-routine-top-btn"
              type="button"
              onClick={() => openNewRoutineEditor('blank')}
              className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-white tap-bounce"
              style={{ backgroundColor: '#E5484D' }}
              aria-label="Add new weekly routine"
            >
              <Plus className="w-5 h-5" strokeWidth={2.5} />
            </button>
          </div>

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
                    className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full"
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
                  <span
                    className="text-[9px] font-medium leading-none tabular-nums opacity-70"
                  >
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
                  className="text-[11px] font-bold uppercase tracking-wider"
                  style={{ color: '#E5484D' }}
                >
                  {currentDay.dayLabel}
                </span>
                {selectedWeekday === todayWeekday && (
                  <span
                    className="text-[10px] font-bold px-2 py-0.5 rounded-full"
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
                    className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <Lock className="w-2.5 h-2.5" /> Fixed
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

          {/* Action Row: Fixed => Duplicate & Edit | Custom => Edit / Duplicate / Delete */}
          <div className="flex flex-wrap items-center gap-2">
            {activeRoutine.isFixed ? (
              <button
                id="plan-duplicate-fixed-btn"
                type="button"
                onClick={() => openDuplicateRoutine(activeRoutine)}
                className="h-9 px-3.5 rounded-full surface-soft text-[12px] font-semibold flex items-center gap-1.5 tap-bounce"
                style={{ color: 'var(--text-primary)' }}
              >
                <Copy className="w-3.5 h-3.5" />
                Duplicate &amp; Edit
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openEditRoutine(activeRoutine)}
                  className="h-9 px-3.5 rounded-full surface-soft text-[12px] font-semibold flex items-center gap-1.5 tap-bounce"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => openDuplicateRoutine(activeRoutine)}
                  className="h-9 px-3.5 rounded-full surface-soft text-[12px] font-semibold flex items-center gap-1.5 tap-bounce"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Duplicate
                </button>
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
              </>
            )}
          </div>

          {/* Inline Delete Confirm for Custom Routine */}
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
                      className="py-2.5 flex items-center gap-2.5"
                      style={idx > 0 ? { borderColor: 'var(--border)' } : undefined}
                    >
                      <span
                        className="w-5 text-center text-[11.5px] font-bold tabular-nums shrink-0"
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
                            className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full"
                            style={{
                              backgroundColor: isDark ? '#232936' : mTheme.softLight,
                              color: isDark ? mTheme.textDark : mTheme.textLight,
                            }}
                          >
                            {ex.muscleGroup}
                          </span>
                          {ex.requiresBar ? (
                            <span
                              className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full"
                              style={{
                                backgroundColor: isDark ? '#262118' : '#FEF3C7',
                                color: isDark ? '#FCD34D' : '#B45309',
                              }}
                            >
                              Pull-up bar
                            </span>
                          ) : eqLabel ? (
                            <span className="text-[10px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                              {eqLabel}
                            </span>
                          ) : null}
                          {item.isFinisher && (
                            <span
                              className="inline-flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full"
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
                              className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full tabular-nums"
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

                      <span
                        className="shrink-0 px-2.5 py-1 rounded-full text-[11.5px] font-bold tabular-nums"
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
                {!activeRoutine.isFixed && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuickAddInline(true);
                      setPickerQuery('');
                      setPickerOpen(true);
                    }}
                    className="w-full h-10 rounded-full surface-soft text-[13px] font-semibold flex items-center justify-center gap-1.5 tap-bounce"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <Plus className="w-4 h-4" />
                    Add Exercise
                  </button>
                )}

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

      {/* ================= + ADD / EDIT ROUTINE BOTTOM SHEET ================= */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center p-2"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.45)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditorOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={editingId ? 'Edit weekly routine' : 'New weekly routine'}
            className="w-full max-w-lg max-h-[90dvh] rounded-[30px] flex flex-col overflow-hidden"
            style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
          >
            <div className="px-4 pt-4 pb-3 border-b flex items-center justify-between gap-2" style={{ borderColor: 'var(--border)' }}>
              <h2 className="font-display text-[18px] font-bold">
                {editingId ? 'Edit Weekly Routine' : 'New Weekly Routine'}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="w-9 h-9 rounded-full surface-soft flex items-center justify-center tap-bounce"
                aria-label="Close routine editor"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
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

              {/* Editor Mon–Sun selector */}
              <div className="grid grid-cols-7 gap-1 surface-soft p-1 rounded-full">
                {draftDays.map((d) => {
                  const active = d.weekday === editorDay;
                  return (
                    <button
                      key={d.weekday}
                      type="button"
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

              {/* Training vs Rest toggle */}
              <div className="grid grid-cols-2 gap-1.5 surface-soft p-1 rounded-full">
                <button
                  type="button"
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
                  value={editorCurrentDay.title}
                  onChange={(e) => updateDraftDay(editorDay, (d) => ({ ...d, title: e.target.value }))}
                  placeholder="Day title"
                  className="h-10 rounded-xl surface-soft px-3 text-[14px] font-semibold outline-none"
                  style={{ color: 'var(--text-primary)' }}
                />
                <input
                  type="text"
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
                            onClick={() =>
                              updateDraftDay(editorDay, (d) => ({
                                ...d,
                                exercises: d.exercises.map((x) =>
                                  x.id === item.id ? { ...x, isFinisher: !x.isFinisher } : x
                                ),
                              }))
                            }
                            className="h-7 px-2.5 rounded-full text-[10.5px] font-bold"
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
                    onClick={() => {
                      setQuickAddInline(false);
                      setPickerQuery('');
                      setPickerOpen(true);
                    }}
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
        </div>
      )}

      {/* ================= SEARCHABLE EXERCISE PICKER SHEET ================= */}
      {pickerOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center p-2"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setPickerOpen(false);
              setQuickAddInline(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Add exercise to routine"
            className="w-full max-w-lg max-h-[82dvh] rounded-[30px] flex flex-col overflow-hidden"
            style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
          >
            <div className="px-4 pt-4 pb-2.5 space-y-2.5 border-b" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center justify-between">
                <h3 className="font-display text-[17px] font-bold">Add Exercise</h3>
                <button
                  type="button"
                  onClick={() => {
                    setPickerOpen(false);
                    setQuickAddInline(false);
                  }}
                  className="w-8 h-8 rounded-full surface-soft flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="rounded-full surface-soft h-10 px-3 flex items-center gap-2">
                <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--text-secondary)' }} />
                <input
                  type="search"
                  value={pickerQuery}
                  onChange={(e) => setPickerQuery(e.target.value)}
                  placeholder="Search English or Hindi..."
                  className="flex-1 bg-transparent outline-none text-[15px]"
                  style={{ color: 'var(--text-primary)' }}
                />
              </div>

              {/* Mode filter */}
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

              {/* Muscle filter */}
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                {(['All', ...MUSCLE_ORDER] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPickerMuscle(m)}
                    className="shrink-0 h-7 px-2.5 rounded-full text-[11px] font-semibold"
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

            <div className="flex-1 overflow-y-auto px-3 py-2 divide-y" style={{ borderColor: 'var(--border)' }}>
              {filteredPickerExercises.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => handleAddExerciseToDraft(ex)}
                  className="w-full py-2.5 px-1 flex items-center justify-between gap-2 text-left tap-bounce"
                >
                  <div className="min-w-0">
                    <p className="font-display text-[14px] font-semibold truncate">{ex.name}</p>
                    <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                      {ex.muscleGroup}
                      {ex.requiresBar ? ' · Pull-up bar' : ex.equipment ? ` · ${EQUIPMENT_LABELS[ex.equipment] ?? ex.equipment}` : ''}
                    </p>
                  </div>
                  <Plus className="w-4 h-4 shrink-0" style={{ color: '#E5484D' }} />
                </button>
              ))}
              {filteredPickerExercises.length === 0 && (
                <p className="text-center text-[13px] py-8" style={{ color: 'var(--text-secondary)' }}>
                  No matching exercises.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
