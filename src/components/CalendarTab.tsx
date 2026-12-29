import { useMemo, useState } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Copy,
  Pencil,
  Plus,
  Trash2,
  Trophy,
} from 'lucide-react';
import { getMuscleTheme } from '../data/muscleThemes';
import type { Exercise, MuscleGroup, ThemeMode, WorkoutLog } from '../types/workout';
import {
  formatFriendlyDate,
  formatMonthYear,
  getCalendarDays,
  getTodayStr,
} from '../utils/date';
import { ExerciseCartoon } from './ExerciseCartoon';

interface CalendarTabProps {
  exercises: Exercise[];
  logs: WorkoutLog[];
  theme: ThemeMode;
  selectedDate: string;
  onSelectDate: (dateStr: string) => void;
  onAddWorkoutForDate: (dateStr: string) => void;
  onEditLog: (log: WorkoutLog) => void;
  onDuplicateLog: (log: WorkoutLog) => void;
  onDeleteLog: (logId: string) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function CalendarTab({
  exercises,
  logs,
  theme,
  selectedDate,
  onSelectDate,
  onAddWorkoutForDate,
  onEditLog,
  onDuplicateLog,
  onDeleteLog,
}: CalendarTabProps) {
  const isDark = theme === 'dark';
  const todayStr = getTodayStr();
  const [viewYear, setViewYear] = useState(() => Number(selectedDate.slice(0, 4)));
  const [viewMonth, setViewMonth] = useState(() => Number(selectedDate.slice(5, 7)) - 1);

  const exerciseMap = useMemo(
    () => new Map(exercises.map((e) => [e.id, e])),
    [exercises]
  );

  const logsByDate = useMemo(() => {
    const map = new Map<string, WorkoutLog[]>();
    for (const log of logs) {
      const list = map.get(log.date) ?? [];
      list.push(log);
      map.set(log.date, list);
    }
    return map;
  }, [logs]);

  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
  const monthStats = useMemo(() => {
    const monthLogs = logs.filter((l) => l.date.startsWith(monthPrefix));
    const uniqueDays = new Set(monthLogs.map((l) => l.date));
    const totalVolume = monthLogs.reduce((sum, l) => sum + l.weight * l.reps, 0);
    return {
      workouts: uniqueDays.size,
      sets: monthLogs.length,
      volume: Math.round(totalVolume),
    };
  }, [logs, monthPrefix]);

  const calendarCells = useMemo(
    () => getCalendarDays(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const selectedDayLogs = useMemo(() => {
    const list = logsByDate.get(selectedDate) ?? [];
    return [...list].sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  }, [logsByDate, selectedDate]);

  const groupedByExercise = useMemo(() => {
    const map = new Map<string, WorkoutLog[]>();
    for (const log of selectedDayLogs) {
      const arr = map.get(log.exerciseId) ?? [];
      arr.push(log);
      map.set(log.exerciseId, arr);
    }
    return Array.from(map.entries());
  }, [selectedDayLogs]);

  const shiftMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  const jumpToToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    onSelectDate(todayStr);
  };

  return (
    <div className="pb-28">
      {/* Vibrant Blue Header */}
      <header
        className="pt-safe px-4 pb-5 rounded-b-[32px] text-white"
        style={{
          background: isDark
            ? 'linear-gradient(135deg, #16253A 0%, #1E2542 100%)'
            : 'linear-gradient(135deg, #2563EB 0%, #38BDF8 100%)',
        }}
      >
        <div className="max-w-lg mx-auto pt-3 flex items-center justify-between">
          <div>
            <h1 className="font-display text-[26px] font-bold leading-none flex items-center gap-2">
              <CalendarDays className="w-6 h-6" />
              Workout Calendar
            </h1>
            <p className="text-[12.5px] font-semibold text-white/90 mt-1">
              Tap any day to review or log sets
            </p>
          </div>
          {selectedDate !== todayStr && (
            <button
              type="button"
              onClick={jumpToToday}
              className="px-3.5 py-2 min-h-[40px] rounded-full bg-white/25 hover:bg-white/35 text-xs font-extrabold active:scale-95 transition-transform"
            >
              Today
            </button>
          )}
        </div>

        {/* Monthly Stats Strip */}
        <div className="max-w-lg mx-auto grid grid-cols-3 gap-2.5 mt-4">
          <div className="rounded-2xl bg-white/18 backdrop-blur-sm py-2.5 px-3 text-center">
            <p className="font-display text-xl font-bold leading-tight">{monthStats.workouts}</p>
            <p className="text-[11px] font-bold text-white/85">Days</p>
          </div>
          <div className="rounded-2xl bg-white/18 backdrop-blur-sm py-2.5 px-3 text-center">
            <p className="font-display text-xl font-bold leading-tight">{monthStats.sets}</p>
            <p className="text-[11px] font-bold text-white/85">Sets</p>
          </div>
          <div className="rounded-2xl bg-white/18 backdrop-blur-sm py-2.5 px-3 text-center">
            <p className="font-display text-xl font-bold leading-tight">
              {monthStats.volume >= 1000
                ? `${(monthStats.volume / 1000).toFixed(1)}k`
                : monthStats.volume}
            </p>
            <p className="text-[11px] font-bold text-white/85">Volume</p>
          </div>
        </div>
      </header>

      <main className="px-4 -mt-3 max-w-lg mx-auto space-y-4">
        {/* Calendar Card */}
        <section className="surface-card rounded-[28px] p-4">
          <div className="flex items-center justify-between mb-3">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              className="w-11 h-11 rounded-2xl surface-soft flex items-center justify-center active:scale-90 transition-transform"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="font-display text-lg font-bold">
              {formatMonthYear(viewYear, viewMonth)}
            </h2>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              className="w-11 h-11 rounded-2xl surface-soft flex items-center justify-center active:scale-90 transition-transform"
              aria-label="Next month"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-1">
            {WEEKDAYS.map((wd) => (
              <div
                key={wd}
                className="text-center text-[11px] font-extrabold py-1"
                style={{ color: 'var(--text-muted)' }}
              >
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {calendarCells.map((cell) => {
              const dayLogs = logsByDate.get(cell.dateStr) ?? [];
              const isSelected = cell.dateStr === selectedDate;
              const isToday = cell.dateStr === todayStr;

              const uniqueMuscles: MuscleGroup[] = [];
              for (const l of dayLogs) {
                const ex = exerciseMap.get(l.exerciseId);
                if (ex && !uniqueMuscles.includes(ex.muscleGroup)) {
                  uniqueMuscles.push(ex.muscleGroup);
                }
                if (uniqueMuscles.length >= 4) break;
              }

              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  id={`cal-day-${cell.dateStr}`}
                  onClick={() => {
                    onSelectDate(cell.dateStr);
                    if (!cell.inCurrentMonth) {
                      setViewYear(Number(cell.dateStr.slice(0, 4)));
                      setViewMonth(Number(cell.dateStr.slice(5, 7)) - 1);
                    }
                  }}
                  className="relative flex flex-col items-center justify-center rounded-2xl h-[48px] transition-all active:scale-90"
                  style={{
                    opacity: cell.inCurrentMonth ? 1 : 0.35,
                    background: isSelected
                      ? 'linear-gradient(135deg, #2563EB 0%, #38BDF8 100%)'
                      : isToday
                      ? isDark
                        ? '#1E2A44'
                        : '#EBF5FF'
                      : 'transparent',
                    color: isSelected
                      ? '#FFFFFF'
                      : isToday
                      ? '#2563EB'
                      : 'var(--text-primary)',
                    border: isToday && !isSelected ? '1.5px solid #38BDF8' : '1.5px solid transparent',
                  }}
                >
                  <span className="text-[14px] font-extrabold leading-none">{cell.day}</span>
                  <div className="flex items-center justify-center gap-0.5 mt-1 h-2">
                    {uniqueMuscles.map((m) => (
                      <span
                        key={m}
                        className="w-[6px] h-[6px] rounded-full"
                        style={{
                          backgroundColor: isSelected ? '#FFFFFF' : getMuscleTheme(m).dot,
                        }}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Prominent Add Workout to Selected Date Button */}
        <button
          type="button"
          id="calendar-add-workout-btn"
          onClick={() => onAddWorkoutForDate(selectedDate)}
          className="w-full min-h-[54px] rounded-2xl text-white font-display text-[17px] font-bold flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition-transform"
          style={{
            background: 'linear-gradient(135deg, #FF6B4A 0%, #EC4899 100%)',
            boxShadow: '0 10px 22px -6px rgba(255, 107, 74, 0.5)',
          }}
        >
          <Plus className="w-5 h-5" strokeWidth={3} />
          Add Workout to {formatFriendlyDate(selectedDate)}
        </button>

        {/* Selected Day Workout List */}
        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-display text-lg font-bold">
              {formatFriendlyDate(selectedDate)}
              <span className="text-xs font-sans font-bold ml-2" style={{ color: 'var(--text-muted)' }}>
                {selectedDate}
              </span>
            </h3>
            <span
              className="px-2.5 py-1 rounded-full text-xs font-extrabold surface-soft"
              style={{ color: 'var(--text-secondary)' }}
            >
              {selectedDayLogs.length} set{selectedDayLogs.length === 1 ? '' : 's'}
            </span>
          </div>

          {groupedByExercise.length === 0 ? (
            <div className="surface-card rounded-3xl p-6 text-center">
              <p className="font-display text-base font-bold mb-1">Rest Day or Ready to Lift!</p>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                No sets logged for {formatFriendlyDate(selectedDate)} yet. Tap the button above to add sets.
              </p>
            </div>
          ) : (
            groupedByExercise.map(([exerciseId, exLogs]) => {
              const ex = exerciseMap.get(exerciseId);
              const mTheme = getMuscleTheme(ex?.muscleGroup ?? 'Chest');

              return (
                <div key={exerciseId} className="surface-card rounded-3xl p-3.5 space-y-2.5">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-14 h-12 rounded-2xl p-1 shrink-0"
                      style={{
                        backgroundColor: isDark ? mTheme.softDark : mTheme.softLight,
                        border: `1px solid ${isDark ? mTheme.borderDark : mTheme.borderLight}`,
                      }}
                    >
                      <ExerciseCartoon
                        animationKey={ex?.animationKey ?? 'bench_press'}
                        muscleGroup={ex?.muscleGroup ?? 'Chest'}
                        gifUrl={ex?.gifUrl}
                        alt={ex?.name ?? 'Exercise'}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-display text-[16px] font-bold truncate">
                        {ex?.name ?? 'Deleted Exercise'}
                      </h4>
                      <span
                        className="inline-block px-2 py-0.5 rounded-full text-[10px] font-extrabold text-white"
                        style={{ background: mTheme.gradient }}
                      >
                        {ex?.muscleGroup ?? 'Other'} • {exLogs.length} set{exLogs.length === 1 ? '' : 's'}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    {exLogs.map((log, idx) => (
                      <div
                        key={log.id}
                        className="rounded-2xl px-3 py-2 flex items-center justify-between gap-2 surface-soft"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="w-7 h-7 rounded-full text-white text-xs font-extrabold flex items-center justify-center shrink-0"
                            style={{ background: mTheme.gradient }}
                          >
                            {idx + 1}
                          </span>
                          <span className="font-extrabold text-[15px] truncate">
                            {log.isBodyweight || log.weight === 0
                              ? `BW × ${log.reps} reps`
                              : `${log.weight} ${log.unit} × ${log.reps} reps`}
                          </span>
                          {log.isPR && (
                            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-amber-400/25 text-amber-700 dark:text-amber-300 text-[10px] font-extrabold shrink-0">
                              <Trophy className="w-3 h-3" /> PR
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onDuplicateLog(log)}
                            className="w-9 h-9 rounded-xl flex items-center justify-center active:scale-90 transition-transform"
                            style={{ color: 'var(--text-secondary)' }}
                            title="Duplicate set"
                            aria-label="Duplicate set"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditLog(log)}
                            className="w-9 h-9 rounded-xl flex items-center justify-center active:scale-90 transition-transform"
                            style={{ color: '#2563EB' }}
                            title="Edit set"
                            aria-label="Edit set"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteLog(log.id)}
                            className="w-9 h-9 rounded-xl flex items-center justify-center active:scale-90 transition-transform"
                            style={{ color: '#E11D48' }}
                            title="Delete set"
                            aria-label="Delete set"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </section>
      </main>
    </div>
  );
}
