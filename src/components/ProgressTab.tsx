import { useDeferredValue, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Pencil,
  Search,
  Trash2,
  TrendingUp,
  Trophy,
  X,
} from 'lucide-react';
import {
  PROGRESS_CATEGORY_ORDER,
  getDisplayMuscleGroup,
  getMuscleTheme,
  matchesMuscleCategory,
  type ProgressCategory,
} from '../data/muscleThemes';
import type { Exercise, ThemeMode, WorkoutLog } from '../types/workout';
import {
  formatWeekdayDateLong,
  formatWeekdayDateMedium,
  formatWeekdayDateShort,
  getTodayStr,
  getYesterdayStr,
  parseLocalDate,
} from '../utils/date';
import { triggerHaptic } from '../utils/haptics';
import { logMatchesParsedQuery, parseProgressQuery } from '../utils/progressFilter';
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

function formatWeightReps(log: WorkoutLog): string {
  return log.isBodyweight || log.weight === 0
    ? `Bodyweight × ${log.reps} reps`
    : `${log.weight} ${log.unit} × ${log.reps} reps`;
}

function formatCompactWeightReps(log: WorkoutLog): string {
  return log.isBodyweight || log.weight === 0
    ? `BW × ${log.reps}`
    : `${log.weight} ${log.unit} × ${log.reps}`;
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
  const [searchQuery, setSearchQuery] = useState('');
  const deferredQuery = useDeferredValue(searchQuery);
  const [selectedCategory, setSelectedCategory] = useState<ProgressCategory>('All');

  const todayStr = useMemo(() => getTodayStr(), []);
  const yesterdayStr = useMemo(() => getYesterdayStr(), []);

  const exerciseMap = useMemo(() => new Map(exercises.map((e) => [e.id, e])), [exercises]);

  const parsedQuery = useMemo(() => parseProgressQuery(deferredQuery), [deferredQuery]);

  // Searching a month (e.g. "December", "Oct", "2026-10", "दिसंबर") automatically searches ALL saved logs
  const monthOverrideActive = Boolean(parsedQuery.month);
  const cutoff = useMemo(
    () => (monthOverrideActive ? null : getCutoffDateStr(timeframe)),
    [monthOverrideActive, timeframe]
  );

  // Combined timeframe + month/weekday/exercise search + separate muscle category filter
  const filteredLogs = useMemo(() => {
    const base = cutoff ? logs.filter((l) => l.date >= cutoff) : logs;
    return base
      .filter((log) => {
        const ex = exerciseMap.get(log.exerciseId);
        if (selectedCategory !== 'All') {
          if (!ex || !matchesMuscleCategory(ex, selectedCategory)) return false;
        }
        if (parsedQuery.raw && !logMatchesParsedQuery(log, ex, parsedQuery)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [logs, cutoff, exerciseMap, selectedCategory, parsedQuery]);

  // Compute comparison badge vs the immediately prior log for the same exercise (over ALL logs)
  const comparisonMap = useMemo(() => {
    const map = new Map<string, { label: string; kind: 'pr' | 'up' | 'same' | 'down' }>();
    const asc = [...logs].sort((a, b) => a.timestamp.localeCompare(b.timestamp));
    const prevByEx = new Map<string, WorkoutLog>();
    const bestByEx = new Map<string, number>();

    for (const log of asc) {
      const prev = prevByEx.get(log.exerciseId);
      const best = bestByEx.get(log.exerciseId) ?? 0;

      if (log.isPR || (!log.isBodyweight && log.weight > 0 && best > 0 && log.weight > best + 0.01)) {
        map.set(log.id, { label: 'PR', kind: 'pr' });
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

  // Day-by-day grouping for Recent view (newest first)
  const groupedRecent = useMemo(() => {
    const map = new Map<string, WorkoutLog[]>();
    for (const log of filteredLogs) {
      const list = map.get(log.date) ?? [];
      list.push(log);
      map.set(log.date, list);
    }
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filteredLogs]);

  // PRs only (already filtered by search + category)
  const prLogs = useMemo(
    () => filteredLogs.filter((l) => l.isPR || comparisonMap.get(l.id)?.kind === 'pr'),
    [filteredLogs, comparisonMap]
  );

  // By Exercise summary (already filtered by search + category)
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
            ? weighted.reduce((b, l) =>
                l.weight > b.weight || (l.weight === b.weight && l.reps > b.reps) ? l : b
              )
            : exLogs.reduce((b, l) => (l.reps > b.reps ? l : b));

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

  // Slim summary line when a search query or muscle category filter is active
  const hasActiveFilter = Boolean(parsedQuery.raw) || selectedCategory !== 'All';
  const filterSummaryText = useMemo(() => {
    if (!hasActiveFilter) return '';
    const parts: string[] = [];
    if (parsedQuery.month) parts.push(parsedQuery.month.label);
    if (parsedQuery.weekdayLabel) parts.push(parsedQuery.weekdayLabel);
    if (selectedCategory !== 'All') parts.push(selectedCategory);
    if (parsedQuery.exerciseQuery) parts.push(`“${parsedQuery.exerciseQuery}”`);

    const countLabel =
      view === 'prs'
        ? `${prLogs.length} PR${prLogs.length === 1 ? '' : 's'} found`
        : view === 'exercise'
        ? `${byExercise.length} exercise${byExercise.length === 1 ? '' : 's'} · ${filteredLogs.length} set${filteredLogs.length === 1 ? '' : 's'}`
        : `${filteredLogs.length} set${filteredLogs.length === 1 ? '' : 's'} found`;

    return parts.length > 0 ? `${parts.join(' · ')} · ${countLabel}` : countLabel;
  }, [hasActiveFilter, parsedQuery, selectedCategory, view, prLogs.length, byExercise.length, filteredLogs.length]);

  const clearFilters = () => {
    triggerHaptic('tap');
    setSearchQuery('');
    setSelectedCategory('All');
  };

  return (
    <div className="pb-28">
      {/* Clean Solid Zero-Blur Sticky Header */}
      <header className="sticky top-0 z-30 glass-header pt-safe px-4 pb-3" style={{ borderBottom: 'none' }}>
        <div className="max-w-lg mx-auto pt-2.5 space-y-2.5">
          {/* Row 1: Title + Timeframe */}
          <div className="flex items-center justify-between gap-2">
            <h1 className="font-display text-[22px] font-semibold leading-none tracking-tight">
              Progress
            </h1>

            <div className="surface-soft rounded-full p-0.5 flex items-center gap-0.5">
              {(['7d', '30d', 'all'] as Timeframe[]).map((tf) => {
                const active = monthOverrideActive ? tf === 'all' : timeframe === tf;
                return (
                  <button
                    key={tf}
                    id={`progress-tf-${tf}`}
                    type="button"
                    onClick={() => {
                      triggerHaptic('tap');
                      setTimeframe(tf);
                    }}
                    className={`px-2.5 h-7 rounded-full text-[11px] font-semibold uppercase tap-bounce ${
                      active ? 'shadow-sm' : ''
                    }`}
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--bg-surface)',
                            color: 'var(--text-primary)',
                          }
                        : { color: 'var(--text-secondary)' }
                    }
                  >
                    {tf}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 2: Segmented Switch (Recent | By Exercise | PRs Only) */}
          <div className="grid grid-cols-3 gap-1 surface-soft p-1 rounded-full">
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
                  className={`h-[34px] rounded-full text-[12.5px] font-semibold tap-bounce ${
                    active ? 'shadow-sm' : ''
                  }`}
                  style={
                    active
                      ? {
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--text-primary)',
                        }
                      : { color: 'var(--text-secondary)' }
                  }
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          {/* Row 3: Dedicated Borderless Search Bar (Month, Exercise, or Day) */}
          <div
            className="rounded-full flex items-center gap-2 pl-3.5 pr-2 h-[42px]"
            style={{ backgroundColor: 'var(--bg-subtle)', border: 'none' }}
          >
            <Search className="w-[16px] h-[16px] shrink-0" style={{ color: 'var(--text-secondary)' }} />
            <input
              id="progress-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search month (e.g. December), exercise, or day..."
              className="flex-1 bg-transparent outline-none font-medium min-w-0"
              style={{ color: 'var(--text-primary)', fontSize: '16px' }}
            />
            {searchQuery && (
              <button
                type="button"
                id="progress-search-clear"
                onClick={() => {
                  triggerHaptic('tap');
                  setSearchQuery('');
                }}
                className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 tap-bounce"
                style={{ color: 'var(--text-secondary)' }}
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Row 4: Separate Borderless Muscle Category Chips (including Biceps & Triceps) */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4">
            {PROGRESS_CATEGORY_ORDER.map((cat) => {
              const active = selectedCategory === cat;
              const chipColor = cat === 'All' ? '#1A1D24' : getMuscleTheme(cat).primary;
              return (
                <button
                  key={cat}
                  id={`progress-cat-${cat.toLowerCase()}`}
                  type="button"
                  onClick={() => {
                    triggerHaptic('tap');
                    setSelectedCategory(cat);
                  }}
                  className="shrink-0 h-[32px] px-3.5 rounded-full text-[12.5px] font-medium flex items-center tap-bounce"
                  style={
                    active
                      ? {
                          backgroundColor: cat === 'All' && isDark ? '#F3F4F6' : chipColor,
                          color: cat === 'All' && isDark ? '#14171F' : '#FFFFFF',
                        }
                      : {
                          backgroundColor: 'var(--bg-subtle)',
                          color: isDark ? '#AEB6C4' : '#475467',
                          border: 'none',
                        }
                  }
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="px-4 pt-3 max-w-lg mx-auto">
        {/* Slim Result Summary Line when Search or Category Filter is active */}
        {hasActiveFilter && (
          <div className="flex items-center justify-between gap-2 px-0.5 pb-2.5">
            <p
              id="progress-filter-summary"
              className="text-[12.5px] font-medium tabular-nums truncate"
              style={{ color: 'var(--text-secondary)' }}
            >
              {filterSummaryText}
              {monthOverrideActive && timeframe !== 'all' ? ' (all saved logs)' : ''}
            </p>
            <button
              type="button"
              id="progress-clear-filters"
              onClick={clearFilters}
              className="text-[12px] font-semibold shrink-0 tap-bounce"
              style={{ color: '#E5484D' }}
            >
              Clear
            </button>
          </div>
        )}

        {filteredLogs.length === 0 ? (
          <div className="surface-card rounded-2xl p-8 text-center space-y-2 mt-1">
            <TrendingUp className="w-7 h-7 mx-auto opacity-40" style={{ color: 'var(--text-secondary)' }} />
            <h2 className="font-display text-[17px] font-semibold">
              {hasActiveFilter ? 'No matching workouts found' : 'No logs in this timeframe'}
            </h2>
            <p className="text-[13px]" style={{ color: 'var(--text-secondary)' }}>
              {hasActiveFilter
                ? 'Try another month name, muscle category, or clear your filters.'
                : 'Log a set from Workouts or switch timeframe to “All”.'}
            </p>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-2 inline-flex items-center px-4 h-9 rounded-full text-xs font-semibold text-white tap-bounce"
                style={{ backgroundColor: '#E5484D' }}
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : view === 'recent' ? (
          /* Day-by-Day Grouping with Crisp Horizontal Divider Lines */
          <div>
            {groupedRecent.map(([dateStr, dayLogs], groupIndex) => {
              const isToday = dateStr === todayStr;
              const isYesterday = dateStr === yesterdayStr;
              const headerDate = formatWeekdayDateLong(dateStr);

              return (
                <section
                  key={dateStr}
                  className={groupIndex > 0 ? 'pt-4 mt-4 border-t' : ''}
                  style={groupIndex > 0 ? { borderColor: 'var(--border)' } : undefined}
                >
                  {/* Day & Date Header */}
                  <div className="flex items-center justify-between gap-2 px-0.5 mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <h2 className="font-display text-[15.5px] font-bold truncate">
                        {headerDate}
                      </h2>
                      {(isToday || isYesterday) && (
                        <span
                          className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold shrink-0"
                          style={{
                            backgroundColor: isDark ? '#2B1F23' : '#FCEAEA',
                            color: '#E5484D',
                          }}
                        >
                          {isToday ? 'Today' : 'Yesterday'}
                        </span>
                      )}
                    </div>
                    <span
                      className="text-[12px] font-medium tabular-nums shrink-0"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {dayLogs.length} {dayLogs.length === 1 ? 'set' : 'sets'}
                    </span>
                  </div>

                  {/* Flat White Card containing that day's sets */}
                  <div className="surface-card rounded-2xl overflow-hidden">
                    {dayLogs.map((log, rowIndex) => {
                      const ex = exerciseMap.get(log.exerciseId);
                      const displayGroup = ex ? getDisplayMuscleGroup(ex) : 'Chest';
                      const mTheme = getMuscleTheme(displayGroup);
                      const cmp = comparisonMap.get(log.id);
                      const shortDayDate = formatWeekdayDateShort(log.date);

                      return (
                        <div
                          key={log.id}
                          className={`px-3 py-2.5 flex items-center gap-2.5 ${
                            rowIndex > 0 ? 'border-t' : ''
                          }`}
                          style={rowIndex > 0 ? { borderColor: 'var(--border)' } : undefined}
                        >
                          {/* Mini animated/colored exercise icon */}
                          <div
                            className="w-10 h-10 rounded-xl p-1 shrink-0 flex items-center justify-center"
                            style={{
                              backgroundColor: isDark ? mTheme.softDark : mTheme.softLight,
                            }}
                          >
                            <ExerciseCartoon
                              animationKey={ex?.animationKey ?? 'bench_press'}
                              muscleGroup={displayGroup}
                              gifUrl={ex?.gifUrl}
                              alt={ex?.name ?? 'Exercise'}
                            />
                          </div>

                          {/* Exercise name + Weight/Reps & Weekday, Date */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <p className="font-display text-[14.5px] font-semibold truncate">
                                {ex?.name ?? 'Exercise'}
                              </p>
                              {cmp?.kind === 'pr' ? (
                                <span
                                  className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold shrink-0"
                                  style={{
                                    backgroundColor: isDark ? '#3A2E14' : '#FEF3C7',
                                    color: isDark ? '#FCD34D' : '#B45309',
                                  }}
                                >
                                  <Trophy className="w-2.5 h-2.5" />
                                  PR
                                </span>
                              ) : cmp?.kind === 'up' ? (
                                <span
                                  className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold shrink-0"
                                  style={{
                                    backgroundColor: isDark ? '#142B22' : '#ECFDF5',
                                    color: isDark ? '#6EE7B7' : '#047857',
                                  }}
                                >
                                  {cmp.label}
                                </span>
                              ) : null}
                            </div>
                            <p
                              className="text-[12.5px] font-medium tabular-nums truncate mt-0.5"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              {formatWeightReps(log)}
                              <span className="mx-1.5 opacity-45">·</span>
                              {shortDayDate}
                            </p>
                          </div>

                          {/* Edit & Delete actions */}
                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => onEditLog(log)}
                              className="w-8 h-8 rounded-full flex items-center justify-center tap-bounce"
                              style={{ color: 'var(--text-secondary)' }}
                              aria-label={`Edit ${ex?.name ?? 'log'}`}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteLog(log.id)}
                              className="w-8 h-8 rounded-full flex items-center justify-center tap-bounce"
                              style={{ color: '#E5484D' }}
                              aria-label={`Delete ${ex?.name ?? 'log'}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        ) : view === 'exercise' ? (
          /* By Exercise View with Weekday + Date beside Last & PR */
          <div className="space-y-3">
            {byExercise.map(({ ex, last, bestLog, sessions, totalSets, points }) => {
              const displayGroup = getDisplayMuscleGroup(ex);
              const mTheme = getMuscleTheme(displayGroup);
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic('tap');
                    onOpenExerciseHistory(ex);
                  }}
                  className="surface-card rounded-2xl p-3 w-full text-left flex items-center gap-3 tap-bounce"
                >
                  <div
                    className="w-12 h-12 rounded-xl p-1 shrink-0 flex items-center justify-center"
                    style={{ backgroundColor: isDark ? mTheme.softDark : mTheme.softLight }}
                  >
                    <ExerciseCartoon
                      animationKey={ex.animationKey}
                      muscleGroup={displayGroup}
                      gifUrl={ex.gifUrl}
                      alt={ex.name}
                    />
                  </div>

                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-display text-[15px] font-semibold truncate">{ex.name}</h3>
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-35" />
                    </div>
                    <p
                      className="text-[11.5px] font-medium tabular-nums truncate"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Last: <strong style={{ color: 'var(--text-primary)' }}>{formatCompactWeightReps(last)}</strong>
                      <span className="mx-1 opacity-45">·</span>
                      {formatWeekdayDateShort(last.date)}
                    </p>
                    <p
                      className="text-[11.5px] font-medium tabular-nums truncate"
                      style={{ color: mTheme.primary }}
                    >
                      PR: <strong>{formatCompactWeightReps(bestLog)}</strong>
                      <span className="mx-1 opacity-45">·</span>
                      {formatWeekdayDateShort(bestLog.date)}
                    </p>
                    <p className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                      {displayGroup} · {sessions} day{sessions === 1 ? '' : 's'} · {totalSets} set{totalSets === 1 ? '' : 's'}
                    </p>
                  </div>

                  <div className="w-[70px] h-[38px] shrink-0">
                    <SparklineChart
                      points={points}
                      color={mTheme.primary}
                      secondary={mTheme.secondary}
                      width={70}
                      height={38}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        ) : prLogs.length === 0 ? (
          <div className="surface-card rounded-2xl p-8 text-center space-y-2 mt-1">
            <Trophy className="w-7 h-7 mx-auto text-amber-500 opacity-80" />
            <h2 className="font-display text-[17px] font-semibold">No PRs match this filter</h2>
            <p className="text-[13px]" style={{ color: 'var(--text-secondary)' }}>
              Beat your previous weight on any exercise to unlock a PR badge!
            </p>
          </div>
        ) : (
          /* PRs Only View with full Weekday, Date & Weight/Reps */
          <div className="surface-card rounded-2xl overflow-hidden">
            {prLogs.map((log, index) => {
              const ex = exerciseMap.get(log.exerciseId);
              const displayGroup = ex ? getDisplayMuscleGroup(ex) : 'Chest';
              const mTheme = getMuscleTheme(displayGroup);
              return (
                <div
                  key={log.id}
                  className={`px-3.5 py-3 flex items-center gap-3 ${index > 0 ? 'border-t' : ''}`}
                  style={index > 0 ? { borderColor: 'var(--border)' } : undefined}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: isDark ? '#3A2E14' : '#FEF3C7',
                      color: isDark ? '#FCD34D' : '#D97706',
                    }}
                  >
                    <Trophy className="w-4.5 h-4.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-display text-[15px] font-semibold truncate">
                      {ex?.name ?? 'Exercise'}
                    </p>
                    <p
                      className="text-[12.5px] font-semibold tabular-nums truncate mt-0.5"
                      style={{ color: mTheme.primary }}
                    >
                      {formatWeightReps(log)}
                    </p>
                    <p
                      className="text-[11.5px] font-medium truncate mt-0.5"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {formatWeekdayDateMedium(log.date)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
