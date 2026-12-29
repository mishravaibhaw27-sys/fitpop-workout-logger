import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Pencil,
  Trash2,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { getMuscleTheme } from '../data/muscleThemes';
import type { Exercise, ThemeMode, WorkoutLog } from '../types/workout';
import { formatFriendlyDate, parseLocalDate } from '../utils/date';
import { triggerHaptic } from '../utils/haptics';
import { ExerciseCartoon } from './ExerciseCartoon';
import { SparklineChart } from './SparklineChart';

type ProgressView = 'recent' | 'exercise' | 'prs';
type Timeframe = '7d' | '30d' | 'all';

interface ProgressTabProps {
  exercises: Exercise[];
  logs: WorkoutLog[];
  theme: ThemeMode;
  onOpenExerciseHistory: (exercise: Exercise) => void;
  onEditLog: (log: WorkoutLog) => void;
  onDeleteLog: (logId: string) => void;
}

function getCutoffDateStr(tf: Timeframe): string | null {
  if (tf === 'all') return null;
  const d = new Date();
  d.setDate(d.getDate() - (tf === '7d' ? 6 : 29));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function ProgressTab({
  exercises,
  logs,
  theme,
  onOpenExerciseHistory,
  onEditLog,
  onDeleteLog,
}: ProgressTabProps) {
  const isDark = theme === 'dark';
  const [view, setView] = useState<ProgressView>('recent');
  const [timeframe, setTimeframe] = useState<Timeframe>('30d');

  const exerciseMap = useMemo(() => new Map(exercises.map((e) => [e.id, e])), [exercises]);

  const cutoff = useMemo(() => getCutoffDateStr(timeframe), [timeframe]);

  const filteredLogs = useMemo(() => {
    const base = cutoff ? logs.filter((l) => l.date >= cutoff) : logs;
    return [...base].sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [logs, cutoff]);

  // Compute comparison badge vs the immediately prior log for the same exercise
  const comparisonMap = useMemo(() => {
    const map = new Map<string, { label: string; kind: 'pr' | 'up' | 'same' | 'down' }>();
    const asc = [...logs].sort((a, b) => a.timestamp.localeCompare(b.timestamp));
    const prevByEx = new Map<string, WorkoutLog>();
    const bestByEx = new Map<string, number>();

    for (const log of asc) {
      const prev = prevByEx.get(log.exerciseId);
      const best = bestByEx.get(log.exerciseId) ?? 0;

      if (log.isPR || (!log.isBodyweight && log.weight > 0 && best > 0 && log.weight > best + 0.01)) {
        map.set(log.id, { label: 'PR 🏆', kind: 'pr' });
      } else if (prev) {
        if (log.isBodyweight || prev.isBodyweight || log.weight === 0 || prev.weight === 0) {
          const repDiff = log.reps - prev.reps;
          if (repDiff > 0) map.set(log.id, { label: `↑ +${repDiff} reps`, kind: 'up' });
          else if (repDiff === 0) map.set(log.id, { label: 'Same', kind: 'same' });
          else map.set(log.id, { label: `${repDiff} reps`, kind: 'down' });
        } else {
          const diff = Math.round((log.weight - prev.weight) * 10) / 10;
          if (diff > 0) map.set(log.id, { label: `↑ +${diff} ${log.unit}`, kind: 'up' });
          else if (diff === 0) map.set(log.id, { label: 'Same', kind: 'same' });
          else map.set(log.id, { label: `${diff} ${log.unit}`, kind: 'down' });
        }
      }

      prevByEx.set(log.exerciseId, log);
      if (!log.isBodyweight && log.weight > best) bestByEx.set(log.exerciseId, log.weight);
    }
    return map;
  }, [logs]);

  // Grouped by date for Recent view
  const groupedRecent = useMemo(() => {
    const map = new Map<string, WorkoutLog[]>();
    for (const log of filteredLogs) {
      const list = map.get(log.date) ?? [];
      list.push(log);
      map.set(log.date, list);
    }
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filteredLogs]);

  // PRs only
  const prLogs = useMemo(() => filteredLogs.filter((l) => l.isPR || comparisonMap.get(l.id)?.kind === 'pr'), [filteredLogs, comparisonMap]);

  // By Exercise stats with mini SVG sparkline points
  const byExercise = useMemo(() => {
    const map = new Map<string, WorkoutLog[]>();
    for (const log of filteredLogs) {
      const arr = map.get(log.exerciseId) ?? [];
      arr.push(log);
      map.set(log.exerciseId, arr);
    }

    return Array.from(map.entries())
      .map(([exId, exLogs]) => {
        const ex = exerciseMap.get(exId);
        if (!ex) return null;
        const sortedDesc = [...exLogs].sort((a, b) => b.timestamp.localeCompare(a.timestamp));
        const last = sortedDesc[0];
        const sessions = new Set(exLogs.map((l) => l.date)).size;
        const weighted = exLogs.filter((l) => !l.isBodyweight && l.weight > 0);
        const bestLog =
          weighted.length > 0
            ? weighted.reduce((b, l) => (l.weight > b.weight || (l.weight === b.weight && l.reps > b.reps) ? l : b))
            : exLogs.reduce((b, l) => (l.reps > b.reps ? l : b));

        // Sparkline: best value per date ascending
        const byDate = new Map<string, number>();
        for (const l of exLogs) {
          const val = l.isBodyweight || l.weight === 0 ? l.reps : l.weight;
          const prev = byDate.get(l.date) ?? -1;
          if (val > prev) byDate.set(l.date, val);
        }
        const points = Array.from(byDate.entries())
          .sort((a, b) => a[0].localeCompare(b[0]))
          .slice(-10)
          .map(([d, v]) => ({
            label: parseLocalDate(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
            value: v,
          }));

        return { ex, last, bestLog, sessions, totalSets: exLogs.length, points };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .sort((a, b) => b.totalSets - a.totalSets);
  }, [filteredLogs, exerciseMap]);

  return (
    <div className="pb-28">
      {/* Airy Soft Light Glass Header */}
      <header className="sticky top-0 z-30 glass-header pt-safe px-4 pb-3">
        <div className="max-w-lg mx-auto pt-2.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display text-[26px] font-bold leading-none flex items-center gap-2">
                <TrendingUp className="w-6 h-6 text-violet-500" />
                Progress
              </h1>
              <p className="text-[12.5px] font-medium mt-0.5" style={{ color: 'var(--text-muted)' }}>
                Your quick logs, PRs & trends
              </p>
            </div>

            {/* Compact timeframe selector */}
            <div className="surface-soft rounded-full p-0.5 flex items-center gap-0.5">
              {(['7d', '30d', 'all'] as Timeframe[]).map((tf) => {
                const active = timeframe === tf;
                return (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => {
                      triggerHaptic('tap');
                      setTimeframe(tf);
                    }}
                    className={`px-2.5 h-8 rounded-full text-[11.5px] font-extrabold uppercase transition-colors ${
                      active ? 'bg-white dark:bg-[#1a1f2e] shadow-sm text-violet-600 dark:text-violet-300' : ''
                    }`}
                    style={active ? undefined : { color: 'var(--text-muted)' }}
                  >
                    {tf}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Segmented View Filter Pills */}
          <div className="grid grid-cols-3 gap-1.5 surface-soft p-1 rounded-2xl">
            {(
              [
                { id: 'recent', label: 'Recent' },
                { id: 'exercise', label: 'By Exercise' },
                { id: 'prs', label: 'PRs Only' },
              ] as Array<{ id: ProgressView; label: string }>
            ).map((pill) => {
              const active = view === pill.id;
              return (
                <button
                  key={pill.id}
                  id={`progress-view-${pill.id}`}
                  type="button"
                  onClick={() => {
                    triggerHaptic('tap');
                    setView(pill.id);
                  }}
                  className="relative min-h-[38px] rounded-xl text-[12.5px] font-bold"
                  style={{ color: active ? 'var(--text-primary)' : 'var(--text-muted)' }}
                >
                  {active && (
                    <motion.span
                      layoutId="progress-view-pill"
                      transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-white dark:bg-[#1a1f2e] shadow-sm"
                    />
                  )}
                  <span className="relative">{pill.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="px-4 pt-3.5 max-w-lg mx-auto space-y-4">
        {filteredLogs.length === 0 ? (
          <div className="surface-card rounded-[28px] p-8 text-center space-y-2">
            <TrendingUp className="w-8 h-8 mx-auto text-violet-400" />
            <h2 className="font-display text-lg font-bold">No logs in this timeframe</h2>
            <p className="text-[13.5px]" style={{ color: 'var(--text-secondary)' }}>
              Log a set from Workouts or switch timeframe to “All”.
            </p>
          </div>
        ) : view === 'recent' ? (
          groupedRecent.map(([dateStr, dayLogs]) => {
            const friendly = formatFriendlyDate(dateStr);
            const fullLabel =
              friendly === 'Today' || friendly === 'Yesterday'
                ? friendly
                : parseLocalDate(dateStr).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  });

            return (
              <section key={dateStr} className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <h2 className="font-display text-[17px] font-bold">{fullLabel}</h2>
                  <span className="text-xs font-bold tabular-nums" style={{ color: 'var(--text-muted)' }}>
                    {dayLogs.length} set{dayLogs.length === 1 ? '' : 's'}
                  </span>
                </div>

                <div className="surface-card rounded-[26px] divide-y overflow-hidden" style={{ borderColor: 'var(--border-subtle)' }}>
                  {dayLogs.map((log) => {
                    const ex = exerciseMap.get(log.exerciseId);
                    const mTheme = getMuscleTheme(ex?.muscleGroup ?? 'Chest');
                    const cmp = comparisonMap.get(log.id);

                    return (
                      <div
                        key={log.id}
                        className="px-3.5 py-2.5 flex items-center gap-3"
                        style={{ borderColor: 'var(--border-subtle)' }}
                      >
                        <div
                          className="w-11 h-11 rounded-2xl p-1 shrink-0"
                          style={{
                            backgroundColor: isDark ? mTheme.softDark : mTheme.softLight,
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
                          <div className="flex items-center gap-1.5">
                            <p className="font-display text-[15px] font-bold truncate">
                              {ex?.name ?? 'Exercise'}
                            </p>
                            {cmp && (
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10.5px] font-extrabold shrink-0 ${
                                  cmp.kind === 'pr'
                                    ? 'bg-amber-400/25 text-amber-700 dark:text-amber-300'
                                    : cmp.kind === 'up'
                                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                    : cmp.kind === 'same'
                                    ? 'bg-slate-200/80 dark:bg-slate-700/70 text-slate-600 dark:text-slate-300'
                                    : 'bg-rose-500/12 text-rose-600 dark:text-rose-300'
                                }`}
                              >
                                {cmp.label}
                              </span>
                            )}
                          </div>
                          <p className="text-[14px] font-extrabold tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                            {log.isBodyweight || log.weight === 0
                              ? `Bodyweight × ${log.reps} reps`
                              : `${log.weight} ${log.unit} × ${log.reps} reps`}
                          </p>
                        </div>

                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => onEditLog(log)}
                            className="w-9 h-9 rounded-xl flex items-center justify-center tap-bounce"
                            style={{ color: '#2563EB' }}
                            aria-label="Edit log"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteLog(log.id)}
                            className="w-9 h-9 rounded-xl flex items-center justify-center tap-bounce"
                            style={{ color: '#E11D48' }}
                            aria-label="Delete log"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })
        ) : view === 'exercise' ? (
          <div className="space-y-3">
            {byExercise.map(({ ex, last, bestLog, sessions, totalSets, points }, idx) => {
              const mTheme = getMuscleTheme(ex.muscleGroup);
              return (
                <motion.button
                  key={ex.id}
                  type="button"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(idx * 0.025, 0.25), type: 'spring', stiffness: 420, damping: 32 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    triggerHaptic('tap');
                    onOpenExerciseHistory(ex);
                  }}
                  className="surface-card rounded-[26px] p-3.5 w-full text-left flex items-center gap-3"
                >
                  <div
                    className="w-14 h-12 rounded-2xl p-1 shrink-0"
                    style={{ backgroundColor: isDark ? mTheme.softDark : mTheme.softLight }}
                  >
                    <ExerciseCartoon
                      animationKey={ex.animationKey}
                      muscleGroup={ex.muscleGroup}
                      gifUrl={ex.gifUrl}
                      alt={ex.name}
                    />
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-display text-[16px] font-bold truncate">{ex.name}</h3>
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-40" />
                    </div>
                    <div className="flex items-center gap-2 flex-wrap text-[12px] font-bold tabular-nums">
                      <span style={{ color: 'var(--text-secondary)' }}>
                        Last:{' '}
                        <strong>
                          {last.isBodyweight || last.weight === 0 ? `BW×${last.reps}` : `${last.weight}${last.unit}×${last.reps}`}
                        </strong>
                      </span>
                      <span style={{ color: mTheme.primary }}>
                        PR:{' '}
                        <strong>
                          {bestLog.isBodyweight || bestLog.weight === 0 ? `BW×${bestLog.reps}` : `${bestLog.weight}${bestLog.unit}`}
                        </strong>
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                      {sessions} day{sessions === 1 ? '' : 's'} · {totalSets} set{totalSets === 1 ? '' : 's'}
                    </p>
                  </div>

                  <div className="w-[82px] h-[42px] shrink-0">
                    <SparklineChart
                      points={points}
                      color={mTheme.primary}
                      secondary={mTheme.secondary}
                      width={82}
                      height={42}
                    />
                  </div>
                </motion.button>
              );
            })}
          </div>
        ) : prLogs.length === 0 ? (
          <div className="surface-card rounded-[28px] p-8 text-center space-y-2">
            <Trophy className="w-8 h-8 mx-auto text-amber-500" />
            <h2 className="font-display text-lg font-bold">No PRs in this period yet</h2>
            <p className="text-[13.5px]" style={{ color: 'var(--text-secondary)' }}>
              Beat your previous weight on any exercise to unlock a PR badge!
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {prLogs.map((log, idx) => {
              const ex = exerciseMap.get(log.exerciseId);
              const mTheme = getMuscleTheme(ex?.muscleGroup ?? 'Chest');
              return (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(idx * 0.03, 0.24) }}
                  className="surface-card rounded-[24px] p-3.5 flex items-center gap-3"
                >
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-sm"
                    style={{ background: 'linear-gradient(135deg, #D97706 0%, #FACC15 100%)' }}
                  >
                    <Trophy className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-display text-[16px] font-bold truncate">{ex?.name ?? 'Exercise'}</p>
                    <p className="text-[13px] font-extrabold tabular-nums" style={{ color: mTheme.primary }}>
                      {log.isBodyweight || log.weight === 0
                        ? `BW × ${log.reps} reps`
                        : `${log.weight} ${log.unit} × ${log.reps} reps`}
                    </p>
                  </div>
                  <span className="text-[11.5px] font-bold shrink-0" style={{ color: 'var(--text-muted)' }}>
                    {formatFriendlyDate(log.date)}
                  </span>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
