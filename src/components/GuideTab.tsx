import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  Check,
  Home,
  Play,
  Plus,
  Trash2,
} from 'lucide-react';
import { MUSCLE_ORDER, getMuscleTheme } from '../data/muscleThemes';
import { buildDeterministicGuide } from '../data/workoutGuides';
import type {
  Exercise,
  GuideLevel,
  GuideLocation,
  GuideMuscle,
  SavedWorkoutGuide,
  ThemeMode,
} from '../types/workout';
import { ExerciseStageBackdrop } from './ExerciseStageBackdrop';

interface GuideTabProps {
  exercises: Exercise[];
  savedGuides: SavedWorkoutGuide[];
  theme: ThemeMode;
  onSaveGuide: (guide: SavedWorkoutGuide) => void;
  onDeleteGuide: (key: string) => void;
  onOpenExerciseDetail: (exercise: Exercise) => void;
  onQuickLogExercise: (exercise: Exercise) => void;
  onStartInSession: (guide: SavedWorkoutGuide) => void;
}

const LEVELS: Array<{ id: GuideLevel; label: string; desc: string }> = [
  { id: 'beginner', label: 'Beginner', desc: 'Safe basics' },
  { id: 'intermediate', label: 'Intermediate', desc: 'Balanced volume' },
  { id: 'advanced', label: 'Advanced', desc: 'High intensity' },
];

const EQUIPMENT_LABELS: Record<string, string> = {
  bodyweight: 'Bodyweight',
  dumbbell: 'Dumbbell',
  barbell: 'Barbell',
  cable: 'Cable',
  machine: 'Machine',
  band: 'Band',
  bench: 'Bench',
  'pullup-bar': 'Pull-up Bar',
};

function cap(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

export function GuideTab({
  exercises,
  savedGuides,
  theme,
  onSaveGuide,
  onDeleteGuide,
  onOpenExerciseDetail,
  onQuickLogExercise,
  onStartInSession,
}: GuideTabProps) {
  const isDark = theme === 'dark';

  const [subTab, setSubTab] = useState<'find' | 'saved'>('find');

  // Fresh 3-step selector state (always starts clean whenever entering Find or tapping New Lookup)
  const [location, setLocation] = useState<GuideLocation | null>(null);
  const [level, setLevel] = useState<GuideLevel | null>(null);
  const [selectedMuscles, setSelectedMuscles] = useState<GuideMuscle[]>([]);

  // Active frozen result view (null = showing fresh Step 1-3 picker)
  const [activeGuide, setActiveGuide] = useState<SavedWorkoutGuide | null>(null);

  const exerciseMap = useMemo(() => new Map(exercises.map((e) => [e.id, e])), [exercises]);

  const sortedSaved = useMemo(
    () => [...savedGuides].sort((a, b) => b.lastViewedAt.localeCompare(a.lastViewedAt)),
    [savedGuides]
  );

  const toggleMuscle = (m: GuideMuscle) => {
    setSelectedMuscles((prev) =>
      prev.includes(m) ? prev.filter((item) => item !== m) : [...prev, m]
    );
  };

  const resetFinderFresh = () => {
    setLocation(null);
    setLevel(null);
    setSelectedMuscles([]);
    setActiveGuide(null);
    setSubTab('find');
  };

  const canShow = Boolean(location && level && selectedMuscles.length > 0);

  const handleShowExercises = () => {
    if (!location || !level || selectedMuscles.length === 0) return;
    const guide = buildDeterministicGuide(location, level, selectedMuscles);

    // If this canonical combo was already saved, reuse its frozen snapshot & bump lastViewedAt
    const existing = savedGuides.find((g) => g.key === guide.key);
    const nowIso = new Date().toISOString();
    const finalGuide: SavedWorkoutGuide = existing
      ? { ...existing, lastViewedAt: nowIso }
      : { ...guide, createdAt: nowIso, lastViewedAt: nowIso };

    onSaveGuide(finalGuide);
    setActiveGuide(finalGuide);
  };

  const handleOpenSavedGuide = (guide: SavedWorkoutGuide) => {
    const bumped: SavedWorkoutGuide = {
      ...guide,
      lastViewedAt: new Date().toISOString(),
    };
    onSaveGuide(bumped);
    setActiveGuide(bumped);
    setSubTab('find');
  };

  // Group active guide entries cleanly by muscle group (in fixed MUSCLE_ORDER)
  const groupedEntries = useMemo(() => {
    if (!activeGuide) return [];
    const map = new Map<GuideMuscle, typeof activeGuide.entries>();
    for (const entry of activeGuide.entries) {
      const list = map.get(entry.muscleGroup) ?? [];
      list.push(entry);
      map.set(entry.muscleGroup, list);
    }
    return MUSCLE_ORDER.filter((m) => map.has(m)).map((m) => ({
      muscle: m,
      items: map.get(m)!,
    }));
  }, [activeGuide]);

  return (
    <div className="pb-island-nav">
      {/* Crisp Solid Header (Zero Blur!) */}
      <header className="sticky top-0 z-30 glass-header pt-safe px-4 pb-3" style={{ borderBottom: 'none' }}>
        <div className="max-w-lg mx-auto pt-2.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="font-display text-[24px] font-bold leading-none flex items-center gap-2">
                <BookOpen className="w-5.5 h-5.5" style={{ color: '#E5484D' }} />
                Guide
              </h1>
              <p className="text-[12px] font-medium mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                Fixed Home &amp; Gym workout reference
              </p>
            </div>
          </div>

          {/* Full-Pill Segmented Switch: Find | Saved (N) */}
          <div className="grid grid-cols-2 gap-1 surface-soft p-1 rounded-full">
            <button
              id="guide-subtab-find"
              type="button"
              onClick={() => {
                if (subTab === 'saved') {
                  resetFinderFresh();
                } else {
                  setSubTab('find');
                }
              }}
              className={`h-[34px] rounded-full text-[13px] font-semibold tap-bounce ${
                subTab === 'find' ? 'shadow-sm' : ''
              }`}
              style={
                subTab === 'find'
                  ? { backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }
                  : { color: 'var(--text-secondary)' }
              }
            >
              Find
            </button>
            <button
              id="guide-subtab-saved"
              type="button"
              onClick={() => setSubTab('saved')}
              className={`h-[34px] rounded-full text-[13px] font-semibold tap-bounce tabular-nums ${
                subTab === 'saved' ? 'shadow-sm' : ''
              }`}
              style={
                subTab === 'saved'
                  ? { backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }
                  : { color: 'var(--text-secondary)' }
              }
            >
              Saved ({sortedSaved.length})
            </button>
          </div>
        </div>
      </header>

      <main className="px-4 pt-3 max-w-lg mx-auto space-y-4">
        {subTab === 'saved' ? (
          /* ================= SAVED SUB-TAB ================= */
          sortedSaved.length === 0 ? (
            <div className="surface-card rounded-[26px] p-8 text-center space-y-2">
              <BookOpen className="w-8 h-8 mx-auto opacity-35" style={{ color: 'var(--text-secondary)' }} />
              <h2 className="font-display text-[17px] font-semibold">No saved guides yet</h2>
              <p className="text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                Pick Home or Gym, level, and muscle groups in <strong>Find</strong> — every lookup is auto-saved here and never changes.
              </p>
              <button
                type="button"
                onClick={resetFinderFresh}
                className="mt-2 px-5 h-10 rounded-full text-xs font-semibold text-white tap-bounce"
                style={{ backgroundColor: '#E5484D' }}
              >
                Start a Lookup
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {sortedSaved.map((guide) => (
                <div
                  key={guide.key}
                  className="surface-card rounded-[26px] p-3.5 flex items-center gap-3"
                >
                  <button
                    type="button"
                    onClick={() => handleOpenSavedGuide(guide)}
                    className="flex-1 min-w-0 text-left flex items-center gap-3 tap-bounce"
                  >
                    <div
                      className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: isDark ? '#2B1F23' : '#FCEAEA',
                        color: '#E5484D',
                      }}
                    >
                      {guide.location === 'home' ? (
                        <Home className="w-5 h-5" />
                      ) : (
                        <Building2 className="w-5 h-5" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-display text-[15.5px] font-semibold truncate">
                        {guide.title}
                      </h3>
                      <p
                        className="text-[12px] font-medium tabular-nums truncate mt-0.5"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {cap(guide.location)} · {cap(guide.level)} · {guide.entries.length} exercises
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteGuide(guide.key)}
                    className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 tap-bounce"
                    style={{
                      backgroundColor: isDark ? '#2B1F23' : '#FCEAEA',
                      color: '#E5484D',
                    }}
                    aria-label={`Delete saved guide ${guide.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )
        ) : activeGuide ? (
          /* ================= FIXED DETERMINISTIC RESULT VIEW ================= */
          <div className="space-y-4">
            <div className="surface-card rounded-[26px] p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
                    style={{
                      backgroundColor: isDark ? '#2B1F23' : '#FCEAEA',
                      color: '#E5484D',
                    }}
                  >
                    {cap(activeGuide.location)} · {cap(activeGuide.level)}
                  </span>
                  <h2 className="font-display text-[21px] font-bold leading-snug mt-1">
                    {activeGuide.title}
                  </h2>
                  <p className="text-[11.5px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                    Fixed List · Won&apos;t Change · {activeGuide.entries.length} exercises
                  </p>
                </div>

                <span
                  className="inline-flex items-center gap-1 px-3 h-8 rounded-full text-[11.5px] font-semibold shrink-0"
                  style={{
                    backgroundColor: isDark ? '#142B22' : '#ECFDF5',
                    color: isDark ? '#6EE7B7' : '#047857',
                  }}
                >
                  <Check className="w-3.5 h-3.5" strokeWidth={2.8} />
                  Saved
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  id="guide-new-lookup-btn"
                  type="button"
                  onClick={resetFinderFresh}
                  className="h-11 rounded-full surface-soft text-[13px] font-semibold flex items-center justify-center gap-1.5 tap-bounce"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <ArrowLeft className="w-4 h-4" />
                  New Lookup
                </button>
                <button
                  id="guide-start-session-btn"
                  type="button"
                  onClick={() => onStartInSession(activeGuide)}
                  className="h-11 rounded-full text-white text-[13px] font-semibold flex items-center justify-center gap-1.5 tap-bounce"
                  style={{ backgroundColor: '#E5484D' }}
                >
                  <Play className="w-3.5 h-3.5" fill="currentColor" />
                  Start in Session
                </button>
              </div>
            </div>

            {groupedEntries.map(({ muscle, items }) => {
              const mTheme = getMuscleTheme(muscle);
              return (
                <section key={muscle} className="space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <h3
                      className="font-display text-[16px] font-bold flex items-center gap-2"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: mTheme.primary }}
                      />
                      {muscle}
                    </h3>
                    <span
                      className="text-[11.5px] font-medium tabular-nums"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {items.length} exercises
                    </span>
                  </div>

                  <div className="surface-card rounded-[26px] overflow-hidden">
                    {items.map((entry, idx) => {
                      const ex = exerciseMap.get(entry.exerciseId);
                      if (!ex) return null;
                      return (
                        <div
                          key={`${muscle}-${entry.exerciseId}`}
                          className={`p-3 flex items-center gap-3 ${idx > 0 ? 'border-t' : ''}`}
                          style={idx > 0 ? { borderColor: 'var(--border)' } : undefined}
                        >
                          <button
                            type="button"
                            onClick={() => onOpenExerciseDetail(ex)}
                            className="shrink-0 tap-bounce"
                            aria-label={`View ${ex.name} form and animation`}
                          >
                            <ExerciseStageBackdrop
                              animationKey={ex.animationKey}
                              muscleGroup={ex.muscleGroup}
                              isDark={isDark}
                              variant="thumb"
                              gifUrl={ex.gifUrl}
                              alt={ex.name}
                              className="w-12 h-12 rounded-[16px] p-1"
                            />
                          </button>

                          <button
                            type="button"
                            onClick={() => onOpenExerciseDetail(ex)}
                            className="flex-1 min-w-0 text-left space-y-0.5 tap-bounce"
                          >
                            <p className="font-display text-[14.5px] font-semibold truncate">
                              {ex.name}
                            </p>
                            <p
                              className="text-[12px] font-semibold tabular-nums truncate"
                              style={{ color: mTheme.primary }}
                            >
                              {entry.sets} sets × {entry.reps} · {entry.restSeconds}s rest
                            </p>
                            <p
                              className="text-[11px] font-medium truncate"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              {ex.equipment ? EQUIPMENT_LABELS[ex.equipment] ?? ex.equipment : ex.muscleGroup}
                              {ex.formCue ? ` · ${ex.formCue}` : ''}
                            </p>
                          </button>

                          <button
                            type="button"
                            onClick={() => onQuickLogExercise(ex)}
                            className="px-3 h-8 rounded-full text-[11.5px] font-semibold shrink-0 flex items-center gap-1 tap-bounce"
                            style={{
                              backgroundColor: isDark ? '#232936' : mTheme.stageLight.bottom,
                              color: mTheme.primary,
                            }}
                            aria-label={`Log ${ex.name}`}
                          >
                            <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
                            Log
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          /* ================= FRESH 3-STEP LOOKUP PICKER ================= */
          <div className="space-y-4">
            {/* Step 1: Workout Location */}
            <section className="surface-card rounded-[26px] p-4 space-y-3">
              <p className="text-[11.5px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                1 · Workout Location
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {(
                  [
                    { id: 'home', label: 'Home Workout', sub: 'Bodyweight / DB / Band', icon: Home },
                    { id: 'gym', label: 'Gym Workout', sub: 'Full machines & weights', icon: Building2 },
                  ] as const
                ).map((opt) => {
                  const Icon = opt.icon;
                  const active = location === opt.id;
                  return (
                    <button
                      key={opt.id}
                      id={`guide-loc-${opt.id}`}
                      type="button"
                      onClick={() => setLocation(opt.id)}
                      className="rounded-[22px] p-3.5 text-left space-y-2 tap-bounce"
                      style={
                        active
                          ? { backgroundColor: '#E5484D', color: '#FFFFFF' }
                          : { backgroundColor: 'var(--bg-subtle)', color: 'var(--text-primary)' }
                      }
                    >
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center"
                        style={{
                          backgroundColor: active
                            ? 'rgba(255,255,255,0.22)'
                            : 'var(--bg-surface)',
                        }}
                      >
                        <Icon className="w-4.5 h-4.5" />
                      </div>
                      <div>
                        <p className="font-display text-[14.5px] font-semibold leading-tight">
                          {opt.label}
                        </p>
                        <p
                          className="text-[11px] font-medium mt-0.5 leading-snug"
                          style={{
                            color: active ? 'rgba(255,255,255,0.86)' : 'var(--text-secondary)',
                          }}
                        >
                          {opt.sub}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 2: Experience Level */}
            <section className="surface-card rounded-[26px] p-4 space-y-3">
              <p className="text-[11.5px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                2 · Experience Level
              </p>
              <div className="grid grid-cols-3 gap-2">
                {LEVELS.map((lv) => {
                  const active = level === lv.id;
                  return (
                    <button
                      key={lv.id}
                      id={`guide-level-${lv.id}`}
                      type="button"
                      onClick={() => setLevel(lv.id)}
                      className="rounded-full py-2.5 px-2 text-center tap-bounce"
                      style={
                        active
                          ? { backgroundColor: isDark ? '#F3F4F6' : '#14171F', color: isDark ? '#14171F' : '#FFFFFF' }
                          : { backgroundColor: 'var(--bg-subtle)', color: 'var(--text-primary)' }
                      }
                    >
                      <p className="text-[12.5px] font-semibold leading-tight">{lv.label}</p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 3: Muscle Group(s) Multi-Select */}
            <section className="surface-card rounded-[26px] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[11.5px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                  3 · Muscle Group(s)
                </p>
                {selectedMuscles.length > 0 && (
                  <span className="text-[11px] font-semibold" style={{ color: '#E5484D' }}>
                    {selectedMuscles.length} selected
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {MUSCLE_ORDER.map((m) => {
                  const active = selectedMuscles.includes(m);
                  const mTheme = getMuscleTheme(m);
                  return (
                    <button
                      key={m}
                      id={`guide-muscle-${m.toLowerCase()}`}
                      type="button"
                      onClick={() => toggleMuscle(m)}
                      className="h-[36px] px-4 rounded-full text-[13px] font-semibold flex items-center gap-1.5 tap-bounce"
                      style={
                        active
                          ? { backgroundColor: mTheme.primary, color: '#FFFFFF' }
                          : { backgroundColor: 'var(--bg-subtle)', color: isDark ? '#AEB6C4' : '#475467' }
                      }
                    >
                      {active && <Check className="w-3.5 h-3.5" strokeWidth={2.8} />}
                      {m}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Prominent Full-Pill Show Exercises CTA */}
            <button
              id="guide-show-btn"
              type="button"
              disabled={!canShow}
              onClick={handleShowExercises}
              className="w-full h-[54px] rounded-full text-white font-display text-[17px] font-semibold flex items-center justify-center gap-2 tap-bounce disabled:opacity-40"
              style={{
                backgroundColor: '#E5484D',
                boxShadow: canShow ? '0 8px 20px -6px rgba(229, 72, 77, 0.45)' : 'none',
              }}
            >
              Show Exercises
            </button>

            {/* Quiet Recently Checked Strip */}
            {sortedSaved.length > 0 && (
              <div className="space-y-2 pt-1">
                <p className="text-[11.5px] font-semibold px-1" style={{ color: 'var(--text-secondary)' }}>
                  Recently Checked
                </p>
                <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4">
                  {sortedSaved.slice(0, 6).map((guide) => (
                    <button
                      key={guide.key}
                      type="button"
                      onClick={() => handleOpenSavedGuide(guide)}
                      className="shrink-0 h-9 px-3.5 rounded-full surface-card text-[12px] font-semibold flex items-center gap-1.5 tap-bounce"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      <span>{guide.title}</span>
                      <span className="text-[10.5px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                        {cap(guide.location)} · {cap(guide.level).slice(0, 3)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
