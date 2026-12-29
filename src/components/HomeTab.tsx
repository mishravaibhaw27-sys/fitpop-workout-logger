import { useMemo, useState } from 'react';
import {
  Flame,
  Mic,
  Moon,
  Plus,
  Search,
  Sparkles,
  Sun,
  Trophy,
  X,
  Pencil,
} from 'lucide-react';
import { MUSCLE_ORDER, getMuscleTheme } from '../data/muscleThemes';
import type { Exercise, MuscleGroup, ThemeMode, VoiceLang, WorkoutLog } from '../types/workout';
import { getTodayStr } from '../utils/date';
import { scoreExerciseMatch, smartSortScore } from '../utils/search';
import { ExerciseCartoon } from './ExerciseCartoon';

type ChipFilter = 'Top Used' | 'All' | MuscleGroup;

interface HomeTabProps {
  exercises: Exercise[];
  logs: WorkoutLog[];
  theme: ThemeMode;
  voiceLang: VoiceLang;
  onToggleTheme: () => void;
  onToggleVoiceLang: () => void;
  onOpenVoice: () => void;
  onQuickLog: (exercise: Exercise) => void;
  onOpenExerciseModal: (exercise?: Exercise) => void;
}

export function HomeTab({
  exercises,
  logs,
  theme,
  voiceLang,
  onToggleTheme,
  onToggleVoiceLang,
  onOpenVoice,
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
    <div className="pb-24">
      {/* Simplified, Lively Animated Gradient Header */}
      <header
        className="pt-safe px-4 pb-4 rounded-b-[30px] text-white relative overflow-hidden"
        style={{
          background: isDark
            ? 'linear-gradient(135deg, #1E2542 0%, #2B1F47 55%, #1D3549 100%)'
            : 'linear-gradient(135deg, #FF6B4A 0%, #EC4899 54%, #7C5CFF 100%)',
        }}
      >
        <div
          className="absolute -top-8 -right-6 w-36 h-36 rounded-full opacity-25 pointer-events-none animate-float-orb"
          style={{ background: 'radial-gradient(circle, #FFFFFF 0%, transparent 70%)' }}
        />
        <div
          className="absolute -bottom-6 left-1/4 w-24 h-24 rounded-full opacity-20 pointer-events-none animate-float-orb-alt"
          style={{ background: '#FACC15' }}
        />

        <div className="relative flex items-center justify-between pt-3 max-w-lg mx-auto gap-2">
          <div className="min-w-0">
            <h1 className="font-display text-[30px] font-bold leading-none tracking-tight flex items-center gap-2.5">
              FitPop
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/22 text-[12px] font-sans font-extrabold tracking-wide animate-badge-bounce">
                <Flame className="w-3.5 h-3.5 text-yellow-300" fill="currentColor" />
                {todaySetsCount} today
              </span>
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              id="header-lang-toggle"
              onClick={onToggleVoiceLang}
              className="h-11 px-3 rounded-2xl bg-white/20 hover:bg-white/30 text-[12.5px] font-extrabold backdrop-blur-sm tap-bounce"
              title="Voice language"
              aria-label="Toggle voice language"
            >
              {voiceLang === 'hi-IN' ? 'HI' : 'EN'}
            </button>
            <button
              type="button"
              id="add-custom-exercise-btn"
              onClick={() => onOpenExerciseModal()}
              className="w-11 h-11 rounded-2xl bg-white/20 hover:bg-white/30 flex items-center justify-center backdrop-blur-sm tap-bounce"
              title="Add custom exercise"
              aria-label="Add custom exercise"
            >
              <Plus className="w-5 h-5" strokeWidth={2.8} />
            </button>
            <button
              type="button"
              id="theme-toggle-btn"
              onClick={onToggleTheme}
              className="w-11 h-11 rounded-2xl bg-white/20 hover:bg-white/30 flex items-center justify-center backdrop-blur-sm tap-bounce"
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label="Toggle color theme"
            >
              {isDark ? <Sun className="w-5 h-5 text-yellow-300" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Sticky Search Bar + Cleanly Placed Voice Mic Button + Muscle Chips */}
      <div
        className="sticky top-0 z-30 pt-3 pb-2 px-4 backdrop-blur-md"
        style={{
          backgroundColor: isDark ? 'rgba(15, 19, 32, 0.9)' : 'rgba(247, 248, 252, 0.9)',
        }}
      >
        <div className="max-w-lg mx-auto space-y-2.5">
          <div className="flex items-center gap-2.5">
            <div
              className="surface-card rounded-2xl flex items-center gap-2.5 px-3.5 h-[54px] flex-1 min-w-0 focus-within:ring-2"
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
                placeholder="Search bench, बेंच, squat..."
                className="flex-1 bg-transparent outline-none text-[16.5px] font-semibold placeholder:font-medium min-w-0"
                style={{ color: 'var(--text-primary)' }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="w-8 h-8 rounded-full surface-soft flex items-center justify-center shrink-0 tap-bounce"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Clean, Non-Overlapping Voice Mic Button right beside Search */}
            <button
              type="button"
              id="search-voice-mic-btn"
              onClick={onOpenVoice}
              className="w-[54px] h-[54px] rounded-2xl text-white flex items-center justify-center shrink-0 tap-bounce animate-mic-glow"
              style={{
                background: 'linear-gradient(135deg, #FF6B4A 0%, #EC4899 58%, #7C5CFF 100%)',
              }}
              title="Voice log workout"
              aria-label="Open voice workout logger"
            >
              <Mic className="w-6 h-6" strokeWidth={2.5} />
            </button>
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
                  className={`shrink-0 min-h-[42px] px-4 rounded-full text-[13.5px] font-extrabold tracking-tight tap-bounce flex items-center gap-1.5 ${
                    active ? 'animate-chip-pop' : ''
                  }`}
                  style={
                    active
                      ? {
                          background: chip.gradient,
                          color: '#FFFFFF',
                          boxShadow: `0 6px 16px -4px ${chip.color}75`,
                        }
                      : {
                          backgroundColor: isDark ? '#181E32' : '#FFFFFF',
                          color: 'var(--text-secondary)',
                          border: '1.5px solid var(--border-subtle)',
                        }
                  }
                >
                  {chip.id === 'Top Used' && <Sparkles className="w-4 h-4" />}
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Simplified, Larger-Font Animated Exercise Cards Grid */}
      <main className="px-4 pt-2 max-w-lg mx-auto">
        {searchQuery.trim() && (
          <p className="text-[13px] font-bold mb-2.5 px-1 animate-pop-in" style={{ color: 'var(--text-muted)' }}>
            {filteredExercises.length} result{filteredExercises.length === 1 ? '' : 's'} for “{searchQuery.trim()}”
          </p>
        )}

        {filteredExercises.length === 0 ? (
          <div className="surface-card rounded-3xl p-8 text-center mt-4 animate-modal-pop">
            <p className="font-display text-xl font-bold mb-1.5">No matching exercise</p>
            <p className="text-[14px] mb-5" style={{ color: 'var(--text-secondary)' }}>
              Search in English, Hinglish, or Hindi — or add it yourself!
            </p>
            <button
              type="button"
              onClick={() => onOpenExerciseModal()}
              className="inline-flex items-center gap-2 px-5 py-3 min-h-[48px] rounded-2xl text-white font-extrabold text-[15px] tap-bounce"
              style={{ background: 'linear-gradient(135deg, #FF6B4A 0%, #EC4899 100%)' }}
            >
              <Plus className="w-5 h-5" strokeWidth={3} />
              Add Exercise
            </button>
          </div>
        ) : (
          <div
            key={`${selectedChip}-${searchQuery.trim() ? 's' : 'b'}`}
            className="grid grid-cols-2 gap-3.5"
          >
            {filteredExercises.map((ex, idx) => {
              const mTheme = getMuscleTheme(ex.muscleGroup);
              const lastLog = lastLogByExercise.get(ex.id);
              const bestWeight = bestWeightByExercise.get(ex.id) ?? 0;

              return (
                <div
                  key={ex.id}
                  id={`exercise-card-${ex.id}`}
                  className="surface-card rounded-[26px] p-2.5 flex flex-col justify-between card-lift animate-card-enter relative"
                  style={{ ['--stagger' as string]: Math.min(idx, 10) }}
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
                    className="relative rounded-[20px] h-[116px] overflow-hidden flex items-center justify-center p-1.5"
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

                    {/* Subtle Edit / GIF override button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenExerciseModal(ex);
                      }}
                      className="absolute top-1.5 left-1.5 w-7 h-7 rounded-full flex items-center justify-center opacity-70 hover:opacity-100 tap-bounce"
                      style={{
                        backgroundColor: isDark ? 'rgba(15,19,32,0.72)' : 'rgba(255,255,255,0.88)',
                        color: 'var(--text-secondary)',
                      }}
                      title="Edit exercise or custom GIF"
                      aria-label={`Edit ${ex.name}`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>

                    {/* Muscle Badge */}
                    <span
                      className="absolute top-1.5 right-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold text-white tracking-wide shadow-sm"
                      style={{ background: mTheme.gradient }}
                    >
                      {ex.muscleGroup}
                    </span>
                  </div>

                  {/* Simplified Card Body */}
                  <div className="pt-2.5 px-0.5 flex flex-col gap-2 flex-1">
                    <div className="flex items-start justify-between gap-1.5">
                      <h2 className="font-display text-[17px] font-bold leading-tight line-clamp-2">
                        {ex.name}
                      </h2>

                      <button
                        type="button"
                        id={`quick-add-${ex.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onQuickLog(ex);
                        }}
                        className="w-10 h-10 rounded-2xl text-white flex items-center justify-center shrink-0 shadow-md tap-bounce"
                        style={{ background: mTheme.gradient }}
                        aria-label={`Log ${ex.name}`}
                      >
                        <Plus className="w-5 h-5" strokeWidth={3} />
                      </button>
                    </div>

                    {/* Clean Last Logged Pill */}
                    <div className="mt-auto">
                      {lastLog ? (
                        <div
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[12px] font-extrabold max-w-full truncate"
                          style={{
                            backgroundColor: isDark ? mTheme.softDark : mTheme.softLight,
                            color: isDark ? mTheme.textDark : mTheme.textLight,
                          }}
                        >
                          {bestWeight > 0 && lastLog.weight === bestWeight && !lastLog.isBodyweight && (
                            <Trophy className="w-3.5 h-3.5 shrink-0" />
                          )}
                          <span className="truncate">
                            {lastLog.isBodyweight || lastLog.weight === 0
                              ? `BW × ${lastLog.reps}`
                              : `${lastLog.weight} ${lastLog.unit} × ${lastLog.reps}`}
                          </span>
                        </div>
                      ) : (
                        <span
                          className="inline-block px-2.5 py-1 rounded-full text-[12px] font-bold surface-soft"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {ex.isBodyweight ? 'Bodyweight' : 'Tap to log'}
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
