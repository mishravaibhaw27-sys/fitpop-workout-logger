import { useMemo, useState } from 'react';
import {
  Flame,
  Moon,
  Plus,
  Search,
  Sparkles,
  Sun,
  X,
  Pencil,
  Trophy,
} from 'lucide-react';
import { MUSCLE_ORDER, getMuscleTheme } from '../data/muscleThemes';
import type { Exercise, MuscleGroup, ThemeMode, WorkoutLog } from '../types/workout';
import { getTodayStr } from '../utils/date';
import { scoreExerciseMatch, smartSortScore } from '../utils/search';
import { ExerciseCartoon } from './ExerciseCartoon';

type ChipFilter = 'Top Used' | 'All' | MuscleGroup;

interface HomeTabProps {
  exercises: Exercise[];
  logs: WorkoutLog[];
  theme: ThemeMode;
  onToggleTheme: () => void;
  onQuickLog: (exercise: Exercise) => void;
  onOpenExerciseModal: (exercise?: Exercise) => void;
}

export function HomeTab({
  exercises,
  logs,
  theme,
  onToggleTheme,
  onQuickLog,
  onOpenExerciseModal,
}: HomeTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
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

  const bestWeightByExercise = useMemo(() => {
    const map = new Map<string, number>();
    for (const log of logs) {
      const cur = map.get(log.exerciseId) ?? 0;
      if (log.weight > cur) map.set(log.exerciseId, log.weight);
    }
    return map;
  }, [logs]);

  const todaySetsCount = useMemo(
    () => logs.filter((l) => l.date === todayStr).length,
    [logs, todayStr]
  );

  const filteredExercises = useMemo(() => {
    const q = searchQuery.trim();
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
        list = list.filter((e) => e.muscleGroup === selectedChip);
        list.sort((a, b) => smartSortScore(b) - smartSortScore(a) || a.name.localeCompare(b.name));
      } else {
        list.sort((a, b) => smartSortScore(b) - smartSortScore(a) || a.name.localeCompare(b.name));
      }
      return list;
    }

    // Active fuzzy search across all exercises (English, Hindi, Hinglish)
    const scored = list
      .map((ex) => ({
        ex,
        score: scoreExerciseMatch(q, ex),
      }))
      .filter(({ score }) => score >= 40)
      .sort((a, b) => b.score - a.score || smartSortScore(b.ex) - smartSortScore(a.ex));

    return scored.map((item) => item.ex);
  }, [exercises, searchQuery, selectedChip]);

  const chips: Array<{ id: ChipFilter; label: string; color: string; gradient: string }> = [
    {
      id: 'Top Used',
      label: 'Top Used',
      color: '#FF6B4A',
      gradient: 'linear-gradient(135deg, #FF6B4A 0%, #F59E0B 100%)',
    },
    {
      id: 'All',
      label: 'All',
      color: '#6366F1',
      gradient: 'linear-gradient(135deg, #4F46E5 0%, #38BDF8 100%)',
    },
    ...MUSCLE_ORDER.map((m) => {
      const t = getMuscleTheme(m);
      return { id: m as ChipFilter, label: t.label, color: t.primary, gradient: t.gradient };
    }),
  ];

  return (
    <div className="pb-28">
      {/* Playful Gradient Top Header */}
      <header
        className="pt-safe px-4 pb-5 rounded-b-[32px] text-white relative overflow-hidden"
        style={{
          background: isDark
            ? 'linear-gradient(135deg, #1E2542 0%, #2B1F47 55%, #1D3549 100%)'
            : 'linear-gradient(135deg, #FF6B4A 0%, #EC4899 54%, #7C5CFF 100%)',
        }}
      >
        {/* Subtle decorative floating bubbles */}
        <div
          className="absolute -top-8 -right-8 w-36 h-36 rounded-full opacity-20 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #FFFFFF 0%, transparent 70%)' }}
        />
        <div
          className="absolute bottom-2 left-1/3 w-20 h-20 rounded-full opacity-15 pointer-events-none"
          style={{ background: '#FACC15' }}
        />

        <div className="relative flex items-center justify-between pt-3 mb-3.5 max-w-lg mx-auto">
          <div>
            <h1 className="font-display text-[28px] font-bold leading-none tracking-tight flex items-center gap-2">
              FitPop
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/20 text-[11px] font-sans font-extrabold tracking-wide">
                <Flame className="w-3.5 h-3.5 text-yellow-300" fill="currentColor" />
                {todaySetsCount} today
              </span>
            </h1>
            <p className="text-[12.5px] font-semibold text-white/90 mt-1">
              Tap an exercise or hold mic to log in Hindi / English
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              id="add-custom-exercise-btn"
              onClick={() => onOpenExerciseModal()}
              className="w-11 h-11 rounded-2xl bg-white/20 hover:bg-white/30 flex items-center justify-center backdrop-blur-sm active:scale-90 transition-transform"
              title="Add custom exercise"
              aria-label="Add custom exercise"
            >
              <Plus className="w-5 h-5" strokeWidth={2.8} />
            </button>
            <button
              type="button"
              id="theme-toggle-btn"
              onClick={onToggleTheme}
              className="w-11 h-11 rounded-2xl bg-white/20 hover:bg-white/30 flex items-center justify-center backdrop-blur-sm active:scale-90 transition-transform"
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label="Toggle color theme"
            >
              {isDark ? <Sun className="w-5 h-5 text-yellow-300" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Sticky Search Bar + Scrollable Muscle Chips */}
      <div
        className="sticky top-0 z-30 pt-2.5 pb-2 px-4 backdrop-blur-md"
        style={{
          backgroundColor: isDark ? 'rgba(15, 19, 32, 0.88)' : 'rgba(247, 248, 252, 0.88)',
        }}
      >
        <div className="max-w-lg mx-auto space-y-2.5">
          {/* Search Input */}
          <div
            className="surface-card rounded-2xl flex items-center gap-2.5 px-3.5 h-[50px] transition-all focus-within:ring-2"
            style={{
              ['--tw-ring-color' as string]: '#FF6B4A',
            }}
          >
            <Search className="w-5 h-5 shrink-0" style={{ color: 'var(--text-muted)' }} />
            <input
              id="exercise-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search: bench, बेंच, squat, स्क्वाट, pull up..."
              className="flex-1 bg-transparent outline-none text-[16px] font-semibold placeholder:font-medium min-w-0"
              style={{ color: 'var(--text-primary)' }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="w-8 h-8 rounded-full surface-soft flex items-center justify-center shrink-0 active:scale-90"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Horizontal Scrollable Muscle Chips */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4">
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
                  className="shrink-0 min-h-[40px] px-4 rounded-full text-[13px] font-extrabold tracking-tight transition-all active:scale-95 flex items-center gap-1.5"
                  style={
                    active
                      ? {
                          background: chip.gradient,
                          color: '#FFFFFF',
                          boxShadow: `0 6px 14px -4px ${chip.color}70`,
                        }
                      : {
                          backgroundColor: isDark ? '#181E32' : '#FFFFFF',
                          color: 'var(--text-secondary)',
                          border: '1.5px solid var(--border-subtle)',
                        }
                  }
                >
                  {chip.id === 'Top Used' && <Sparkles className="w-3.5 h-3.5" />}
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Animated Exercise Cards Grid */}
      <main className="px-4 pt-2 max-w-lg mx-auto">
        {searchQuery.trim() && (
          <p className="text-xs font-bold mb-2.5 px-1" style={{ color: 'var(--text-muted)' }}>
            Showing {filteredExercises.length} match{filteredExercises.length === 1 ? '' : 'es'} for “{searchQuery.trim()}”
          </p>
        )}

        {filteredExercises.length === 0 ? (
          <div className="surface-card rounded-3xl p-8 text-center mt-4">
            <p className="font-display text-lg font-bold mb-1">No matching exercise</p>
            <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
              Try searching in English, Hinglish, or Hindi — or add it as a custom exercise!
            </p>
            <button
              type="button"
              onClick={() => onOpenExerciseModal()}
              className="inline-flex items-center gap-2 px-5 py-3 min-h-[46px] rounded-2xl text-white font-extrabold text-sm active:scale-95 transition-transform"
              style={{ background: 'linear-gradient(135deg, #FF6B4A 0%, #EC4899 100%)' }}
            >
              <Plus className="w-4 h-4" strokeWidth={3} />
              Create Custom Exercise
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filteredExercises.map((ex) => {
              const mTheme = getMuscleTheme(ex.muscleGroup);
              const lastLog = lastLogByExercise.get(ex.id);
              const bestWeight = bestWeightByExercise.get(ex.id) ?? 0;
              const isFrequent = (ex.usageCount ?? 0) >= 2;

              return (
                <div
                  key={ex.id}
                  id={`exercise-card-${ex.id}`}
                  className="surface-card rounded-[26px] p-2.5 flex flex-col justify-between transition-transform active:scale-[0.97] animate-pop-in relative group"
                  onClick={() => onQuickLog(ex)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onQuickLog(ex);
                    }
                  }}
                >
                  {/* Animated Cartoon Preview Stage */}
                  <div
                    className="relative rounded-[20px] h-[112px] overflow-hidden flex items-center justify-center p-1.5"
                    style={{
                      backgroundColor: isDark ? mTheme.softDark : mTheme.softLight,
                      border: `1.5px solid ${isDark ? mTheme.borderDark : mTheme.borderLight}`,
                    }}
                  >
                    <ExerciseCartoon
                      animationKey={ex.animationKey}
                      muscleGroup={ex.muscleGroup}
                      gifUrl={ex.gifUrl}
                      alt={`${ex.name} animation`}
                    />

                    {/* Edit / GIF override tiny button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenExerciseModal(ex);
                      }}
                      className="absolute top-1.5 left-1.5 w-7 h-7 rounded-full flex items-center justify-center opacity-75 hover:opacity-100 active:scale-90 transition-all"
                      style={{
                        backgroundColor: isDark ? 'rgba(15,19,32,0.7)' : 'rgba(255,255,255,0.86)',
                        color: 'var(--text-secondary)',
                      }}
                      title="Edit exercise or custom GIF"
                      aria-label={`Edit ${ex.name}`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>

                    {/* Muscle Color Badge */}
                    <span
                      className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full text-[10px] font-extrabold text-white tracking-wide shadow-sm"
                      style={{ background: mTheme.gradient }}
                    >
                      {ex.muscleGroup}
                    </span>

                    {/* Most-used flame indicator */}
                    {isFrequent && (
                      <span
                        className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-extrabold shadow-sm"
                        style={{
                          backgroundColor: isDark ? 'rgba(15,19,32,0.8)' : 'rgba(255,255,255,0.9)',
                          color: mTheme.primary,
                        }}
                      >
                        <Flame className="w-2.5 h-2.5" fill="currentColor" />
                        {ex.usageCount}
                      </span>
                    )}
                  </div>

                  {/* Card Details & Quick + Button */}
                  <div className="pt-2.5 px-0.5 flex flex-col gap-1.5 flex-1">
                    <div className="flex items-start justify-between gap-1.5">
                      <div className="min-w-0">
                        <h2 className="font-display text-[15px] font-bold leading-tight line-clamp-2">
                          {ex.name}
                        </h2>
                        {ex.isCustom && (
                          <span className="text-[10px] font-bold" style={{ color: mTheme.primary }}>
                            Custom
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        id={`quick-add-${ex.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onQuickLog(ex);
                        }}
                        className="w-10 h-10 rounded-2xl text-white flex items-center justify-center shrink-0 shadow-md active:scale-90 transition-transform"
                        style={{ background: mTheme.gradient }}
                        aria-label={`Log ${ex.name}`}
                      >
                        <Plus className="w-5 h-5" strokeWidth={3} />
                      </button>
                    </div>

                    {/* Last Logged Set Pill */}
                    <div className="mt-auto pt-0.5">
                      {lastLog ? (
                        <div
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold max-w-full truncate"
                          style={{
                            backgroundColor: isDark ? mTheme.softDark : mTheme.softLight,
                            color: isDark ? mTheme.textDark : mTheme.textLight,
                          }}
                        >
                          {bestWeight > 0 && lastLog.weight === bestWeight && !lastLog.isBodyweight && (
                            <Trophy className="w-3 h-3 shrink-0" />
                          )}
                          <span className="truncate">
                            Last:{' '}
                            {lastLog.isBodyweight || lastLog.weight === 0
                              ? `BW × ${lastLog.reps}`
                              : `${lastLog.weight} ${lastLog.unit} × ${lastLog.reps}`}
                          </span>
                        </div>
                      ) : (
                        <span
                          className="inline-block px-2.5 py-1 rounded-full text-[11px] font-bold surface-soft"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {ex.isBodyweight ? 'Bodyweight • Tap +' : 'Tap + to log'}
                        </span>
                      )}
                    </div>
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
