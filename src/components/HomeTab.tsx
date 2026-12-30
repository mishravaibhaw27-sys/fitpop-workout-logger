import { memo, useDeferredValue, useMemo, useState } from 'react';
import {
  Mic,
  Moon,
  Plus,
  Search,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import {
  MUSCLE_ORDER,
  getMuscleTheme,
  matchesMuscleCategory,
  type ResolvedMuscleGroup,
} from '../data/muscleThemes';
import { useInViewRef } from '../hooks/useInView';
import type { Exercise, ThemeMode, WorkoutLog } from '../types/workout';
import { getTodayStr } from '../utils/date';
import { scoreExerciseMatch, smartSortScore } from '../utils/search';
import { ExerciseStageBackdrop } from './ExerciseStageBackdrop';
import { LawsHeaderButton } from './LawsHeaderButton';

type ChipFilter = 'Top Used' | 'All' | ResolvedMuscleGroup;

interface ExerciseCardProps {
  exercise: Exercise;
  lastLog: WorkoutLog | undefined;
  isDark: boolean;
  onQuickLog: (exercise: Exercise) => void;
}

const ExerciseCard = memo(function ExerciseCard({
  exercise: ex,
  lastLog,
  isDark,
  onQuickLog,
}: ExerciseCardProps) {
  const ref = useInViewRef<HTMLDivElement>('grid');
  const mTheme = getMuscleTheme(ex.muscleGroup);

  const metaLine = lastLog
    ? lastLog.isBodyweight || lastLog.weight === 0
      ? `${ex.muscleGroup} · BW × ${lastLog.reps}`
      : `${ex.muscleGroup} · ${lastLog.weight} ${lastLog.unit} × ${lastLog.reps}`
    : ex.isBodyweight
    ? `${ex.muscleGroup} · Bodyweight`
    : `${ex.muscleGroup} · Tap to log`;

  return (
    <div
      ref={ref}
      id={`exercise-card-${ex.id}`}
      data-anim="running"
      onClick={() => {
        onQuickLog(ex);
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onQuickLog(ex);
        }
      }}
      className="surface-card virtual-card observe-anim in-view rounded-[26px] p-2.5 flex flex-col justify-between cursor-pointer"
    >
      {/* Clean unobstructed studio-lit stage (zero overlays, zero corner dots) */}
      <ExerciseStageBackdrop
        animationKey={ex.animationKey}
        muscleGroup={ex.muscleGroup}
        isDark={isDark}
        variant="card"
        gifUrl={ex.gifUrl}
        alt={`${ex.name} animation`}
        className="rounded-[20px] h-[116px]"
        cartoonClassName="p-1"
      />

      {/* Clean Card Footer */}
      <div className="pt-2.5 pb-0.5 px-0.5 flex items-center justify-between gap-1.5">
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-[14.5px] font-semibold leading-snug line-clamp-2">
            {ex.name}
          </h2>
          <p
            className="text-[11px] font-medium tracking-[-0.01em] tabular-nums truncate mt-0.5"
            style={{ color: 'var(--text-secondary)' }}
          >
            {metaLine}
          </p>
        </div>

        <button
          type="button"
          id={`quick-add-${ex.id}`}
          onClick={(e) => {
            e.stopPropagation();
            onQuickLog(ex);
          }}
          className="w-[36px] h-[36px] rounded-full flex items-center justify-center shrink-0 tap-bounce"
          style={{
            backgroundColor: isDark ? '#232936' : mTheme.stageLight.bottom,
            color: mTheme.primary,
          }}
          aria-label={`Log ${ex.name}`}
        >
          <Plus className="w-4 h-4" strokeWidth={2.6} />
        </button>
      </div>
    </div>
  );
});

interface HomeTabProps {
  exercises: Exercise[];
  logs: WorkoutLog[];
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenVoice: () => void;
  onQuickLog: (exercise: Exercise) => void;
  onOpenExerciseModal: (exercise?: Exercise) => void;
  onJumpToProgress: () => void;
  onOpenBackup: () => void;
  onOpenLaws: () => void;
  showBackupReminder?: boolean;
  needsBodyProfileBadge?: boolean;
}

export function HomeTab({
  exercises,
  logs,
  theme,
  onToggleTheme,
  onOpenVoice,
  onQuickLog,
  onOpenExerciseModal,
  onJumpToProgress,
  onOpenBackup,
  onOpenLaws,
  showBackupReminder = false,
  needsBodyProfileBadge = false,
}: HomeTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const deferredQuery = useDeferredValue(searchQuery);
  const [selectedChip, setSelectedChip] = useState<ChipFilter>('Top Used');

  const isDark = theme === 'dark';
  const todayStr = getTodayStr();

  const lastLogByExercise = useMemo(() => {
    const map = new Map<string, WorkoutLog>();
    for (const log of logs) {
      const existing = map.get(log.exerciseId);
      if (!existing || log.timestamp > existing.timestamp) {
        map.set(log.exerciseId, log);
      }
    }
    return map;
  }, [logs]);

  const exerciseMap = useMemo(() => new Map(exercises.map((e) => [e.id, e])), [exercises]);

  const glance = useMemo(() => {
    const todaySets = logs.filter((l) => l.date === todayStr).length;
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 6);
    const weekCutoff = `${weekStart.getFullYear()}-${String(weekStart.getMonth() + 1).padStart(2, '0')}-${String(weekStart.getDate()).padStart(2, '0')}`;
    const weekDays = new Set(logs.filter((l) => l.date >= weekCutoff).map((l) => l.date)).size;
    const latestPR = [...logs]
      .filter((l) => l.isPR && !l.isBodyweight && l.weight > 0)
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp))[0];
    return {
      todaySets,
      weekDays,
      latestPRLabel: latestPR
        ? `${exerciseMap.get(latestPR.exerciseId)?.name.split(' ')[0] ?? 'PR'} ${latestPR.weight} ${latestPR.unit}`
        : '—',
    };
  }, [logs, todayStr, exerciseMap]);

  const filteredExercises = useMemo(() => {
    const q = deferredQuery.trim();
    let list = [...exercises];

    if (!q) {
      if (selectedChip === 'Top Used') {
        const used = list.filter((e) => (e.usageCount ?? 0) > 0);
        if (used.length > 0) {
          used.sort((a, b) => smartSortScore(b) - smartSortScore(a));
          const rest = list
            .filter((e) => (e.usageCount ?? 0) === 0)
            .sort((a, b) => a.name.localeCompare(b.name));
          list = [...used, ...rest];
        }
      } else if (selectedChip !== 'All') {
        list = list.filter((e) => matchesMuscleCategory(e, selectedChip));
        list.sort((a, b) => smartSortScore(b) - smartSortScore(a) || a.name.localeCompare(b.name));
      } else {
        list.sort((a, b) => smartSortScore(b) - smartSortScore(a) || a.name.localeCompare(b.name));
      }
      return list;
    }

    return list
      .map((ex) => ({ ex, score: scoreExerciseMatch(q, ex) }))
      .filter(({ score }) => score >= 40)
      .sort((a, b) => b.score - a.score || smartSortScore(b.ex) - smartSortScore(a.ex))
      .map((item) => item.ex);
  }, [exercises, deferredQuery, selectedChip]);

  const chips: Array<{ id: ChipFilter; label: string; color: string }> = [
    { id: 'Top Used', label: 'Top Used', color: '#E5484D' },
    { id: 'All', label: 'All', color: '#1A1D24' },
    ...MUSCLE_ORDER.map((m) => {
      const t = getMuscleTheme(m);
      return { id: m as ChipFilter, label: t.label, color: t.primary };
    }),
  ];

  return (
    <div className="pb-island-nav">
      {/* Clean Airy Top Header + Single Floating Search Pill + Borderless Chips */}
      <header className="sticky top-0 z-30 glass-header pt-safe px-3.5 sm:px-4 pb-3" style={{ borderBottom: 'none' }}>
        <div className="max-w-lg mx-auto pt-2.5 space-y-2.5">
          {/* Row 1: Title + compact circular icon buttons (fits 360px cleanly) */}
          <div className="flex items-center justify-between gap-2">
            <h1 className="font-display text-[16.5px] sm:text-[20px] font-semibold leading-none tracking-tight min-w-0 truncate">
              Grow Day By Day
            </h1>

            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              <button
                type="button"
                id="add-custom-exercise-btn"
                onClick={() => {
                  onOpenExerciseModal();
                }}
                className="w-10 h-10 rounded-full surface-soft flex items-center justify-center tap-bounce"
                style={{ color: 'var(--text-primary)' }}
                title="Add custom exercise"
                aria-label="Add custom exercise"
              >
                <Plus className="w-[20px] h-[20px]" strokeWidth={2.3} />
              </button>
              <LawsHeaderButton id="header-laws-btn" isDark={isDark} onClick={onOpenLaws} />
              <button
                type="button"
                id="header-backup-btn"
                onClick={onOpenBackup}
                className="relative w-10 h-10 rounded-full surface-soft flex items-center justify-center tap-bounce"
                style={{ color: 'var(--text-primary)' }}
                title="Backup & Settings"
                aria-label={
                  needsBodyProfileBadge
                    ? 'Settings and Backup — Add your age, weight, and height for better calorie estimates'
                    : 'Open backup and settings'
                }
              >
                <ShieldCheck className="w-[19px] h-[19px]" strokeWidth={2.1} />
                {needsBodyProfileBadge ? (
                  <span
                    aria-hidden="true"
                    className="absolute top-0.5 right-0.5 rounded-full"
                    style={{
                      width: '9px',
                      height: '9px',
                      backgroundColor: '#FF3B30',
                      border: `2px solid ${isDark ? '#0B0D12' : '#F7F8FA'}`,
                    }}
                  />
                ) : showBackupReminder ? (
                  <span
                    className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
                    style={{ backgroundColor: '#F59E0B' }}
                    aria-hidden="true"
                  />
                ) : null}
              </button>
              <button
                type="button"
                id="theme-toggle-btn"
                onClick={() => {
                  onToggleTheme();
                }}
                className="w-10 h-10 rounded-full surface-soft flex items-center justify-center tap-bounce"
                style={{ color: isDark ? '#F59E0B' : 'var(--text-primary)' }}
                title={isDark ? 'Switch to Light mode' : 'Switch to Dark mode'}
                aria-label={isDark ? 'Switch to Light mode' : 'Switch to Dark mode'}
              >
                {isDark ? <Sun className="w-[19px] h-[19px]" /> : <Moon className="w-[19px] h-[19px]" />}
              </button>
            </div>
          </div>

          {/* Row 2: One clean floating 48px search pill with Voice Mic tucked inside */}
          <div className="floating-search-pill rounded-full flex items-center gap-2 pl-4 pr-1.5 h-[48px]">
            <Search className="w-[17px] h-[17px] shrink-0" style={{ color: 'var(--text-secondary)' }} />
            <input
              id="exercise-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search exercises..."
              className="flex-1 bg-transparent outline-none font-medium min-w-0"
              style={{ color: 'var(--text-primary)', fontSize: '16px' }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 tap-bounce"
                style={{ color: 'var(--text-secondary)' }}
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              id="search-voice-mic-btn"
              onClick={() => {
                onOpenVoice();
              }}
              className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 tap-bounce"
              style={{
                backgroundColor: isDark ? '#2B1F23' : '#FCEAEA',
                color: '#E5484D',
              }}
              title="Voice log workout"
              aria-label="Open voice workout logger"
            >
              <Mic className="w-[16px] h-[16px]" strokeWidth={2.4} />
            </button>
          </div>

          {/* Row 3: Borderless, sleek muscle chips */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4">
            {chips.map((chip) => {
              const active = selectedChip === chip.id && !searchQuery.trim();
              return (
                <button
                  key={chip.id}
                  type="button"
                  id={`chip-${chip.id.toLowerCase().replace(/\s+/g, '-')}`}
                  onClick={() => {
                    setSelectedChip(chip.id);
                    if (searchQuery) setSearchQuery('');
                  }}
                  className="shrink-0 h-[33px] px-3.5 rounded-full text-[13px] font-medium flex items-center tap-bounce"
                  style={
                    active
                      ? {
                          backgroundColor: chip.id === 'All' && isDark ? '#F3F4F6' : chip.color,
                          color: chip.id === 'All' && isDark ? '#14171F' : '#FFFFFF',
                        }
                      : {
                          backgroundColor: 'var(--bg-subtle)',
                          color: isDark ? '#AEB6C4' : '#475467',
                          border: 'none',
                        }
                  }
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="px-4 pt-2.5 max-w-lg mx-auto space-y-3">
        {/* One slim borderless summary line (tappable to Progress) */}
        <button
          type="button"
          id="home-summary-line"
          onClick={() => {
            onJumpToProgress();
          }}
          className="w-full text-left px-0.5 py-1 text-[13px] font-medium tabular-nums truncate tap-bounce"
          style={{ color: 'var(--text-secondary)' }}
        >
          {glance.todaySets} {glance.todaySets === 1 ? 'set' : 'sets'} today
          <span className="mx-2 opacity-50">·</span>
          {glance.weekDays} {glance.weekDays === 1 ? 'day' : 'days'} active
          <span className="mx-2 opacity-50">·</span>
          PR {glance.latestPRLabel}
        </button>

        {deferredQuery.trim() && (
          <p className="text-[12.5px] font-medium px-0.5" style={{ color: 'var(--text-secondary)' }}>
            {filteredExercises.length} result{filteredExercises.length === 1 ? '' : 's'} for “{deferredQuery.trim()}”
          </p>
        )}

        {filteredExercises.length === 0 ? (
          <div className="surface-card rounded-2xl p-8 text-center mt-2">
            <p className="font-display text-lg font-semibold mb-1">No matching exercise</p>
            <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
              Try English, Hinglish, or Hindi — or add a custom exercise.
            </p>
            <button
              type="button"
              onClick={() => onOpenExerciseModal()}
              className="inline-flex items-center gap-2 px-5 h-[44px] rounded-full text-white font-semibold text-sm tap-bounce"
              style={{ backgroundColor: '#E5484D' }}
            >
              <Plus className="w-4 h-4" strokeWidth={2.6} />
              Add Exercise
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-[14px]">
            {filteredExercises.map((ex) => (
              <ExerciseCard
                key={ex.id}
                exercise={ex}
                lastLog={lastLogByExercise.get(ex.id)}
                isDark={isDark}
                onQuickLog={onQuickLog}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
