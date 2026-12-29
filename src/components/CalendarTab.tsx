import { useMemo, useState } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Copy,
  Mic,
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
import type { MonthlyRecapData } from '../utils/monthlyRecap';
import { ExerciseCartoon } from './ExerciseCartoon';

interface CalendarTabProps {
  exercises: Exercise[];
  logs: WorkoutLog[];
  theme: ThemeMode;
  selectedDate: string;
  monthlyRecap: MonthlyRecapData;
  onSelectDate: (dateStr: string) => void;
  onAddWorkoutForDate: (dateStr: string) => void;
  onOpenVoice: () => void;
  onOpenMonthlyReward: () => void;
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
  monthlyRecap,
  onSelectDate,
  onAddWorkoutForDate,
  onOpenVoice,
  onOpenMonthlyReward,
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
    <div className="pb-24">
      {/* Vibrant Blue Animated Header */}
      <header
        className="pt-safe px-4 pb-5 rounded-b-[32px] text-white relative overflow-hidden"
        style={{
          background: isDark
            ? 'linear-gradient(135deg, #16253A 0%, #1E2542 100%)'
            : 'linear-gradient(135deg, #2563EB 0%, #38BDF8 100%)',
        }}
      >
        <div
          className="absolute -top-8 -right-8 w-36 h-36 rounded-full opacity-20 pointer-events-none animate-float-orb"
          style={{ background: 'radial-gradient(circle, #FFFFFF 0%, transparent 70%)' }}
        />

        <div className="relative max-w-lg mx-auto pt-3 flex items-center justify-between gap-2">
          <h1 className="font-display text-[28px] font-bold leading-none flex items-center gap-2">
            <CalendarDays className="w-6 h-6" />
            Calendar
          </h1>

          <div className="flex items-center gap-2">
            {selectedDate !== todayStr && (
              <button
                type="button"
                onClick={jumpToToday}
                className="px-3.5 py-2 min-h-[42px] rounded-full bg-white/25 hover:bg-white/35 text-[13px] font-extrabold tap-bounce"
              >
                Today
              </button>
            )}
            <button
              type="button"
              id="calendar-voice-mic-btn"
              onClick={onOpenVoice}
              className="w-11 h-11 rounded-2xl bg-white/22 hover:bg-white/32 flex items-center justify-center tap-bounce"
              aria-label="Open voice workout logger"
              title="Voice log"
            >
              <Mic className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Monthly Stats Strip */}
        <div className="relative max-w-lg mx-auto grid grid-cols-3 gap-2.5 mt-4">
          <div className="rounded-2xl bg-white/18 backdrop-blur-sm py-2.5 px-3 text-center">
            <p className="font-display text-[22px] font-bold leading-tight">{monthStats.workouts}</p>
            <p className="text-[12px] font-bold text-white/90">Days</p>
          </div>
          <div className="rounded-2xl bg-white/18 backdrop-blur-sm py-2.5 px-3 text-center">
            <p className="font-display text-[22px] font-bold leading-tight">{monthStats.sets}</p>
            <p className="text-[12px] font-bold text-white/90">Sets</p>
          </div>
          <div className="rounded-2xl bg-white/18 backdrop-blur-sm py-2.5 px-3 text-center">
            <p className="font-display text-[22px] font-bold leading-tight">
              {monthStats.volume >= 1000
                ? `${(monthStats.volume / 1000).toFixed(1)}k`
                : monthStats.volume}
            </p>
            <p className="text-[12px] font-bold text-white/90">Volume</p>
          </div>
        </div>
      </header>

      <main className="px-4 -mt-3 max-w-lg mx-auto space-y-4">
        {/* Monthly Reward Card */}
        <button
          type="button"
          id="open-monthly-reward-btn"
          onClick={onOpenMonthlyReward}
          className="w-full rounded-[26px] p-3.5 text-white flex items-center gap-3 text-left shadow-lg tap-bounce animate-pop-in shimmer-card"
          style={{ background: monthlyRecap.tier.gradient }}
        >
          <div className="w-12 h-12 rounded-2xl bg-white/25 flex items-center justify-center shrink-0 animate-icon-wiggle">
            <Trophy className="w-6 h-6" strokeWidth={2.4} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-display text-[17px] font-bold leading-tight">
              Monthly Reward • {monthlyRecap.tier.title}
            </p>
            <p className="text-[12.5px] font-semibold text-white/92 truncate">
              Compare {monthlyRecap.prevMonth.shortLabel} ({monthlyRecap.prevMonth.sets} sets) vs {monthlyRecap.currMonth.shortLabel} ({monthlyRecap.currMonth.sets} sets)
            </p>
          </div>
          <ChevronRight className="w-5 h-5 shrink-0 opacity-90" />
        </button>

        {/* Calendar Card */}
        <section className="surface-card rounded-[28px] p-4 animate-pop-in">
          <div className="flex items-center justify-between mb-3">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              className="w-11 h-11 rounded-2xl surface-soft flex items-center justify-center tap-bounce"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="font-display text-[20px] font-bold">
              {formatMonthYear(viewYear, viewMonth)}
            </h2>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              className="w-11 h-11 rounded-2xl surface-soft flex items-center justify-center tap-bounce"
              aria-label="Next month"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-1">
            {WEEKDAYS.map((wd) => (
              <div
                key={wd}
                className="text-center text-[12px] font-extrabold py-1"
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
                  className={`relative flex flex-col items-center justify-center rounded-2xl h-[50px] tap-bounce ${
                    isSelected ? 'animate-chip-pop' : ''
                  }`}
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
                  <span className="text-[15.5px] font-extrabold leading-none">{cell.day}</span>
                  <div className="flex items-center justify-center gap-0.5 mt-1 h-2">
                    {uniqueMuscles.map((m) => (
                      <span
                        key={m}
                        className="w-[6.5px] h-[6.5px] rounded-full"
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

        {/* Add Workout Button */}
        <button
          type="button"
          id="calendar-add-workout-btn"
          onClick={() => onAddWorkoutForDate(selectedDate)}
          className="w-full min-h-[56px] rounded-2xl text-white font-display text-[19px] font-bold flex items-center justify-center gap-2 shadow-lg tap-bounce"
          style={{
            background: 'linear-gradient(135deg, #FF6B4A 0%, #EC4899 100%)',
            boxShadow: '0 10px 22px -6px rgba(255, 107, 74, 0.5)',
          }}
        >
          <Plus className="w-5 h-5" strokeWidth={3} />
          Add Workout to {formatFriendlyDate(selectedDate)}
        </button>

        {/* Selected Day Workout List */}
        <section key={selectedDate} className="space-y-3 animate-tab-in">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-display text-[20px] font-bold">
              {formatFriendlyDate(selectedDate)}
              <span className="text-[13px] font-sans font-bold ml-2" style={{ color: 'var(--text-muted)' }}>
                {selectedDate}
              </span>
            </h3>
            <span
              className="px-3 py-1 rounded-full text-[13px] font-extrabold surface-soft"
              style={{ color: 'var(--text-secondary)' }}
            >
              {selectedDayLogs.length} set{selectedDayLogs.length === 1 ? '' : 's'}
            </span>
          </div>

          {groupedByExercise.length === 0 ? (
            <div className="surface-card rounded-3xl p-6 text-center">
              <p className="font-display text-lg font-bold mb-1">Rest Day or Ready!</p>
              <p className="text-[14px]" style={{ color: 'var(--text-secondary)' }}>
                No sets logged for {formatFriendlyDate(selectedDate)} yet.
              </p>
            </div>
          ) : (
            groupedByExercise.map(([exerciseId, exLogs], idx) => {
              const ex = exerciseMap.get(exerciseId);
              const mTheme = getMuscleTheme(ex?.muscleGroup ?? 'Chest');

              return (
                <div
                  key={exerciseId}
                  className="surface-card rounded-3xl p-3.5 space-y-2.5 animate-card-enter"
                  style={{ ['--stagger' as string]: idx }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-15 h-13 rounded-2xl p-1 shrink-0"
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
                      <h4 className="font-display text-[18px] font-bold truncate">
                        {ex?.name ?? 'Deleted Exercise'}
                      </h4>
                      <span
                        className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-extrabold text-white"
                        style={{ background: mTheme.gradient }}
                      >
                        {ex?.muscleGroup ?? 'Other'} • {exLogs.length} set{exLogs.length === 1 ? '' : 's'}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    {exLogs.map((log, setIdx) => (
                      <div
                        key={log.id}
                        className="rounded-2xl px-3 py-2 flex items-center justify-between gap-2 surface-soft"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="w-7 h-7 rounded-full text-white text-xs font-extrabold flex items-center justify-center shrink-0"
                            style={{ background: mTheme.gradient }}
                          >
                            {setIdx + 1}
                          </span>
                          <span className="font-extrabold text-[16px] truncate">
                            {log.isBodyweight || log.weight === 0
                              ? `BW × ${log.reps} reps`
                              : `${log.weight} ${log.unit} × ${log.reps} reps`}
                          </span>
                          {log.isPR && (
                            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-amber-400/25 text-amber-700 dark:text-amber-300 text-[11px] font-extrabold shrink-0">
                              <Trophy className="w-3 h-3" /> PR
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onDuplicateLog(log)}
                            className="w-9 h-9 rounded-xl flex items-center justify-center tap-bounce"
                            style={{ color: 'var(--text-secondary)' }}
                            title="Duplicate set"
                            aria-label="Duplicate set"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditLog(log)}
                            className="w-9 h-9 rounded-xl flex items-center justify-center tap-bounce"
                            style={{ color: '#2563EB' }}
                            title="Edit set"
                            aria-label="Edit set"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteLog(log.id)}
                            className="w-9 h-9 rounded-xl flex items-center justify-center tap-bounce"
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
