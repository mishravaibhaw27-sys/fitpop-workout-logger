import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Flame,
  Mic,
  Moon,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Sun,
  Trophy,
  X,
} from 'lucide-react';
import { MUSCLE_ORDER, getMuscleTheme } from '../data/muscleThemes';
import type { Exercise, MuscleGroup, ThemeMode, VoiceLang, WorkoutLog } from '../types/workout';
import { getTodayStr } from '../utils/date';
import { triggerHaptic } from '../utils/haptics';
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
  onJumpToCalendar: () => void;
  onJumpToProgress: () => void;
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
  onJumpToCalendar,
  onJumpToProgress,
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
        ? `${exerciseMap.get(latestPR.exerciseId)?.name.split(' ')[0] ?? 'PR'} ${latestPR.weight}${latestPR.unit}`
        : '—',
    };
  }, [logs, todayStr, exerciseMap]);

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

    return list
      .map((ex) => ({ ex, score: scoreExerciseMatch(q, ex) }))
      .filter(({ score }) => score >= 40)
      .sort((a, b) => b.score - a.score || smartSortScore(b.ex) - smartSortScore(a.ex))
      .map((item) => item.ex);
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
      gradient: 'linear-gradient(135deg, #6366F1 0%, #38BDF8 100%)',
    },
    ...MUSCLE_ORDER.map((m) => {
      const t = getMuscleTheme(m);
      return { id: m as ChipFilter, label: t.label, color: t.primary, gradient: t.gradient };
    }),
  ];

  return (
    <div className="pb-28">
      {/* Sticky Apple-Inspired Soft Light Frosted Header */}
      <header className="sticky top-0 z-30 glass-header pt-safe px-4 pb-2.5">
        <div className="max-w-lg mx-auto pt-2.5 space-y-2.5">
          {/* Brand Row */}
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h1 className="font-display text-[23px] font-bold leading-none tracking-tight flex items-center gap-1.5">
                <span className="truncate">Grow Day By Day</span>
              </h1>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <motion.button
                type="button"
                id="header-lang-toggle"
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  triggerHaptic('tap');
                  onToggleVoiceLang();
                }}
                className="h-10 px-2.5 rounded-2xl surface-soft text-[12px] font-extrabold"
                style={{ color: '#FF6B4A' }}
                title="Voice language"
                aria-label="Toggle voice language"
              >
                {voiceLang === 'hi-IN' ? 'HI' : 'EN'}
              </motion.button>
              <motion.button
                type="button"
                id="add-custom-exercise-btn"
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  triggerHaptic('tap');
                  onOpenExerciseModal();
                }}
                className="w-10 h-10 rounded-2xl surface-soft flex items-center justify-center"
                title="Add custom exercise"
                aria-label="Add custom exercise"
              >
                <Plus className="w-5 h-5" strokeWidth={2.5} />
              </motion.button>
              <motion.button
                type="button"
                id="theme-toggle-btn"
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  triggerHaptic('tap');
                  onToggleTheme();
                }}
                className="w-10 h-10 rounded-2xl surface-soft flex items-center justify-center"
                title={isDark ? 'Switch to Soft Light mode' : 'Switch to Dark mode'}
                aria-label="Toggle color theme"
              >
                {isDark ? <Sun className="w-4.5 h-4.5 text-amber-300" /> : <Moon className="w-4.5 h-4.5 text-slate-600" />}
              </motion.button>
            </div>
          </div>

          {/* Search Bar + Clean Non-Overlapping Voice Mic */}
          <div className="flex items-center gap-2">
            <div className="surface-card rounded-2xl flex items-center gap-2.5 px-3.5 h-[48px] flex-1 min-w-0">
              <Search className="w-4.5 h-4.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
              <input
                id="exercise-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search bench, बेंच, squat..."
                className="flex-1 bg-transparent outline-none font-semibold placeholder:font-medium min-w-0"
                style={{ color: 'var(--text-primary)' }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="w-7 h-7 rounded-full surface-soft flex items-center justify-center shrink-0"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="relative shrink-0">
              <span
                className="absolute inset-0 rounded-2xl pointer-events-none animate-mic-ripple"
                style={{ border: '2px solid #EC4899' }}
              />
              <motion.button
                type="button"
                id="search-voice-mic-btn"
                whileTap={{ scale: 0.88, rotate: -6 }}
                onClick={() => {
                  triggerHaptic('tap');
                  onOpenVoice();
                }}
                className="relative w-[48px] h-[48px] rounded-2xl text-white flex items-center justify-center shadow-md"
                style={{
                  background: 'linear-gradient(135deg, #FF6B4A 0%, #EC4899 60%, #7C5CFF 100%)',
                }}
                title="Voice log workout"
                aria-label="Open voice workout logger"
              >
                <Mic className="w-5.5 h-5.5" strokeWidth={2.4} />
              </motion.button>
            </div>
          </div>

          {/* Muscle Filter Chips */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5 -mx-4 px-4">
            {chips.map((chip) => {
              const active = selectedChip === chip.id && !searchQuery.trim();
              return (
                <motion.button
                  key={chip.id}
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  animate={active ? { scale: 1.03 } : { scale: 1 }}
                  transition={{ type: 'spring', stiffness: 520, damping: 24 }}
                  id={`chip-${chip.id.toLowerCase().replace(/\s+/g, '-')}`}
                  onClick={() => {
                    triggerHaptic('tap');
                    setSelectedChip(chip.id);
                    if (searchQuery) setSearchQuery('');
                  }}
                  className="relative shrink-0 min-h-[38px] px-3.5 rounded-full text-[13px] font-bold flex items-center gap-1.5"
                  style={
                    active
                      ? {
                          background: chip.gradient,
                          color: '#FFFFFF',
                          boxShadow: `0 6px 14px -5px ${chip.color}70`,
                        }
                      : {
                          backgroundColor: isDark ? '#191f2e' : '#FFFFFF',
                          color: 'var(--text-secondary)',
                          border: '1px solid var(--border-subtle)',
                        }
                  }
                >
                  {chip.id === 'Top Used' && <Sparkles className="w-3.5 h-3.5 animate-badge-bounce" />}
                  {chip.label}
                </motion.button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="px-4 pt-3 max-w-lg mx-auto space-y-3">
        {/* Compact Quick Glance Strip */}
        <div className="grid grid-cols-3 gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              triggerHaptic('tap');
              onJumpToProgress();
            }}
            className="surface-card rounded-2xl px-2.5 py-2 text-left"
          >
            <p className="text-[10.5px] font-bold uppercase tracking-wide flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
              <Flame className="w-3 h-3 text-orange-500" /> Today
            </p>
            <p className="font-display text-[15px] font-bold tabular-nums mt-0.5 truncate">
              {glance.todaySets} set{glance.todaySets === 1 ? '' : 's'}
            </p>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              triggerHaptic('tap');
              onJumpToCalendar();
            }}
            className="surface-card rounded-2xl px-2.5 py-2 text-left"
          >
            <p className="text-[10.5px] font-bold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
              7-Day Active
            </p>
            <p className="font-display text-[15px] font-bold tabular-nums mt-0.5 truncate">
              {glance.weekDays} day{glance.weekDays === 1 ? '' : 's'}
            </p>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              triggerHaptic('tap');
              onJumpToProgress();
            }}
            className="surface-card rounded-2xl px-2.5 py-2 text-left"
          >
            <p className="text-[10.5px] font-bold uppercase tracking-wide flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
              <Trophy className="w-3 h-3 text-amber-500" /> Latest PR
            </p>
            <p className="font-display text-[14.5px] font-bold tabular-nums mt-0.5 truncate">
              {glance.latestPRLabel}
            </p>
          </motion.button>
        </div>

        {searchQuery.trim() && (
          <p className="text-[12.5px] font-bold px-1" style={{ color: 'var(--text-muted)' }}>
            {filteredExercises.length} result{filteredExercises.length === 1 ? '' : 's'} for “{searchQuery.trim()}”
          </p>
        )}

        {/* Animated Exercise Grid with Smooth layout Reordering */}
        {filteredExercises.length === 0 ? (
          <div className="surface-card rounded-3xl p-8 text-center mt-2">
            <p className="font-display text-lg font-bold mb-1">No matching exercise</p>
            <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
              Try English, Hinglish, or Hindi — or add a custom exercise.
            </p>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => onOpenExerciseModal()}
              className="inline-flex items-center gap-2 px-5 py-3 min-h-[46px] rounded-2xl text-white font-bold text-sm"
              style={{ background: 'linear-gradient(135deg, #FF6B4A 0%, #EC4899 100%)' }}
            >
              <Plus className="w-4 h-4" strokeWidth={3} />
              Add Exercise
            </motion.button>
          </div>
        ) : (
          <div
            key={`${selectedChip}-${searchQuery.trim() ? 's' : 'b'}`}
            className="grid grid-cols-2 gap-3"
          >
            {filteredExercises.map((ex, idx) => {
              const mTheme = getMuscleTheme(ex.muscleGroup);
              const lastLog = lastLogByExercise.get(ex.id);
              const bestWeight = bestWeightByExercise.get(ex.id) ?? 0;

              return (
                <div
                  key={ex.id}
                  id={`exercise-card-${ex.id}`}
                  style={{ ['--stagger' as string]: Math.min(idx, 10) }}
                  onClick={() => {
                    triggerHaptic('tap');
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
                  className="surface-card gpu-card rounded-[26px] p-2.5 flex flex-col justify-between cursor-pointer tap-bounce animate-card-pop"
                >
                  {/* Soft-Tinted Showcase Stage */}
                  <div
                    className="relative rounded-[20px] h-[112px] overflow-hidden flex items-center justify-center p-1.5"
                    style={{
                      backgroundColor: isDark ? mTheme.softDark : mTheme.softLight,
                      border: `1px solid ${isDark ? mTheme.borderDark : mTheme.borderLight}`,
                    }}
                  >
                    <ExerciseCartoon
                      animationKey={ex.animationKey}
                      muscleGroup={ex.muscleGroup}
                      gifUrl={ex.gifUrl}
                      alt={`${ex.name} animation`}
                    />

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenExerciseModal(ex);
                      }}
                      className="absolute top-1.5 left-1.5 w-7 h-7 rounded-full flex items-center justify-center opacity-70 hover:opacity-100 tap-bounce"
                      style={{
                        backgroundColor: isDark ? '#191f2e' : '#FFFFFF',
                        color: 'var(--text-secondary)',
                      }}
                      title="Edit exercise or GIF"
                      aria-label={`Edit ${ex.name}`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>

                    <span
                      className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full text-[10px] font-extrabold text-white tracking-wide shadow-sm"
                      style={{ background: mTheme.gradient }}
                    >
                      {ex.muscleGroup}
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="pt-2.5 px-0.5 flex flex-col gap-1.5 flex-1">
                    <div className="flex items-start justify-between gap-1.5">
                      <h2 className="font-display text-[16px] font-bold leading-tight line-clamp-2">
                        {ex.name}
                      </h2>
                      <motion.button
                        type="button"
                        id={`quick-add-${ex.id}`}
                        whileTap={{ scale: 0.82, rotate: 90 }}
                        transition={{ type: 'spring', stiffness: 520, damping: 22 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          triggerHaptic('tap');
                          onQuickLog(ex);
                        }}
                        className="w-9 h-9 rounded-2xl text-white flex items-center justify-center shrink-0 shadow-sm"
                        style={{ background: mTheme.gradient }}
                        aria-label={`Log ${ex.name}`}
                      >
                        <Plus className="w-4.5 h-4.5" strokeWidth={2.8} />
                      </motion.button>
                    </div>

                    <div className="mt-auto">
                      {lastLog ? (
                        <div
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11.5px] font-bold tabular-nums max-w-full truncate"
                          style={{
                            backgroundColor: isDark ? mTheme.softDark : mTheme.softLight,
                            color: isDark ? mTheme.textDark : mTheme.textLight,
                          }}
                        >
                          {bestWeight > 0 && lastLog.weight === bestWeight && !lastLog.isBodyweight && (
                            <Trophy className="w-3 h-3 shrink-0" />
                          )}
                          <span className="truncate">
                            {lastLog.isBodyweight || lastLog.weight === 0
                              ? `BW × ${lastLog.reps}`
                              : `${lastLog.weight} ${lastLog.unit} × ${lastLog.reps}`}
                          </span>
                        </div>
                      ) : (
                        <span
                          className="inline-block px-2.5 py-1 rounded-full text-[11.5px] font-semibold surface-soft"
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
