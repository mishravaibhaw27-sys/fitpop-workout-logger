import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  Check,
  ChevronRight,
  Clock,
  Droplets,
  Dumbbell,
  Flame,
  Info,
  PersonStanding,
  Play,
  Plus,
  Scale,
  Trash2,
  Utensils,
} from 'lucide-react';
import { getBodyTypeInfo } from '../data/bodyTypes';
import {
  GUIDE_MUSCLE_META,
  GUIDE_MUSCLE_ORDER,
  getMuscleTheme,
  normalizeToGuideMuscle,
} from '../data/muscleThemes';
import {
  buildDeterministicGuide,
  getFatLossTargetMinutes,
  getGuideFocusLabel,
  getGuideIntensityLabel,
  getGuideModeLabel,
  isGuideStale,
} from '../data/workoutGuides';
import type {
  BodyProfile,
  Exercise,
  GuideFocus,
  GuideIntensity,
  GuideLevel,
  GuideMuscle,
  SavedWorkoutGuide,
  ThemeMode,
  WorkoutMode,
} from '../types/workout';
import {
  calculateWorkoutSummary,
  formatDurationCompact,
  formatWeightForProfile,
  guideEntriesToSummaryInputs,
} from '../utils/workoutSummary';
import { ExerciseStageBackdrop } from './ExerciseStageBackdrop';
import { BackButton } from './BackButton';
import { HeaderMoreControls } from './HeaderMoreControls';
import { MuscleIcon } from './MuscleIcon';
import { SlidingSegmented, TactileNumber } from './motion';
import { useBackHandler } from '../hooks/useBackHandler';
import { useTranslation } from '../i18n';
import {
  formatPlainGuideText,
  formatRirPlain,
  formatSetBreakdownPlain,
  getPlainHowToDo,
} from '../utils/guidePlainEnglish';
import { hasCoreBodyProfile } from '../utils/storage';

interface GuideTabProps {
  exercises: Exercise[];
  savedGuides: SavedWorkoutGuide[];
  bodyProfile: BodyProfile;
  theme: ThemeMode;
  revealedGuideSignal?: { guide: SavedWorkoutGuide; seq: number } | null;
  onToggleTheme: () => void;
  onOpenMoreMenu: () => void;
  needsBodyProfileBadge?: boolean;
  onSaveGuide: (guide: SavedWorkoutGuide) => void;
  onDeleteGuide: (key: string) => void;
  onOpenExerciseDetail: (exercise: Exercise) => void;
  onQuickLogExercise: (exercise: Exercise) => void;
  onStartInSession: (guide: SavedWorkoutGuide) => void;
  onOpenBodyProfile: () => void;
  onOpenBodyType: () => void;
  onOpenDiet: () => void;
  onOpenLaws: () => void;
  onShowGuideOverview: (guide: SavedWorkoutGuide) => void;
}

const MODES: Array<{ id: WorkoutMode; label: string; sub: string; icon: typeof Building2 }> = [
  { id: 'gym', label: 'Gym', sub: 'Full machines & weights', icon: Building2 },
  { id: 'home_bodyweight', label: 'Bodyweight', sub: 'No dumbbells', icon: PersonStanding },
  { id: 'home_dumbbells', label: 'Dumbbells', sub: 'DBs + bodyweight', icon: Dumbbell },
];

const LEVELS: Array<{ id: GuideLevel; label: string; fatLossMin: 20 | 40 | 60 }> = [
  { id: 'beginner', label: 'Beginner', fatLossMin: 20 },
  { id: 'intermediate', label: 'Intermediate', fatLossMin: 40 },
  { id: 'advanced', label: 'Advanced', fatLossMin: 60 },
];

const INTENSITIES: Array<{ id: GuideIntensity; label: string; hint: string }> = [
  { id: 'low', label: 'Low', hint: 'Light · 1–2 sets' },
  { id: 'medium', label: 'Medium', hint: 'Balanced · max 2 sets' },
  { id: 'high', label: 'High', hint: 'Hard · 3–4 sets' },
];

const FAT_LOSS_INTENSITY_HELP: Record<GuideIntensity, string> = {
  low: 'Very gentle · Zero jumping · Under 5 push-ups friendly',
  medium: 'Steady cardio + controlled strength burn',
  high: 'Maximum calorie burn circuit with recovery breaks',
};

const FOCUSES: Array<{ id: GuideFocus; label: string; hint: string }> = [
  { id: 'muscle', label: 'Muscle Build', hint: '8–12 reps' },
  { id: 'strength', label: 'Strength Build', hint: 'Heavy / leverage' },
  { id: 'fat_loss', label: 'Fat Loss', hint: 'Calorie Burn' },
];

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

function cap(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

export function GuideTab({
  exercises,
  savedGuides,
  bodyProfile,
  theme,
  revealedGuideSignal,
  onToggleTheme,
  onOpenMoreMenu,
  needsBodyProfileBadge = false,
  onSaveGuide,
  onDeleteGuide,
  onOpenExerciseDetail,
  onQuickLogExercise,
  onStartInSession,
  onOpenBodyProfile,
  onOpenBodyType,
  onOpenDiet,
  onOpenLaws,
  onShowGuideOverview,
}: GuideTabProps) {
  const { t, locale } = useTranslation();
  const isDark = theme === 'dark';
  const bodyTypeInfo = useMemo(() => getBodyTypeInfo(bodyProfile.bodyType), [bodyProfile.bodyType]);
  const btLang = locale === 'hi-Latn' || locale === 'hi' ? 'hi' : 'en';

  const [subTab, setSubTab] = useState<'find' | 'saved'>('find');

  // Fresh 5-step selector:
  // 1. Mode (Gym / Home Bodyweight / Home Dumbbells) -> 2. Level -> 3. Intensity -> 4. Muscle(s) -> 5. Focus
  const [mode, setMode] = useState<WorkoutMode>('gym');
  const [includeJugaad, setIncludeJugaad] = useState<boolean>(true);
  const [level, setLevel] = useState<GuideLevel | null>(null);
  const [intensity, setIntensity] = useState<GuideIntensity | null>(null);
  const [selectedMuscles, setSelectedMuscles] = useState<GuideMuscle[]>([]);
  const [focus, setFocus] = useState<GuideFocus | null>(null);

  const [activeGuide, setActiveGuide] = useState<SavedWorkoutGuide | null>(null);
  const [openedFromSaved, setOpenedFromSaved] = useState(false);
  const needsBodyProfileDot = !hasCoreBodyProfile(bodyProfile);

  const handleCloseActiveGuide = () => {
    setActiveGuide(null);
    if (openedFromSaved) {
      setOpenedFromSaved(false);
      setSubTab('saved');
    }
  };

  useBackHandler(Boolean(activeGuide), handleCloseActiveGuide, 'guide-detail-subview');

  useEffect(() => {
    if (!revealedGuideSignal) return;
    setOpenedFromSaved(false);
    setActiveGuide(revealedGuideSignal.guide);
    setSubTab('find');
  }, [revealedGuideSignal]);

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
    setLevel(null);
    setIntensity(null);
    setSelectedMuscles([]);
    setFocus(null);
    setActiveGuide(null);
    setSubTab('find');
  };

  const isFatLoss = focus === 'fat_loss';
  const canShow = Boolean(
    mode && level && intensity && focus && (isFatLoss || selectedMuscles.length > 0)
  );

  const handleSelectFocus = (next: GuideFocus) => {
    setFocus(next);
    if (next === 'fat_loss') {
      // Immediately clear muscles whenever Fat Loss is selected
      setSelectedMuscles([]);
    }
  };

  const handleShowExercises = () => {
    if (!level || !intensity || !focus) return;
    if (focus !== 'fat_loss' && selectedMuscles.length === 0) return;
    const guide = buildDeterministicGuide(
      level,
      intensity,
      focus,
      focus === 'fat_loss' ? [] : selectedMuscles,
      mode,
      includeJugaad
    );

    const existing = savedGuides.find((g) => g.key === guide.key);
    const nowIso = new Date().toISOString();
    const isFreshExisting = existing && !isGuideStale(existing);
    const finalGuide: SavedWorkoutGuide = isFreshExisting
      ? { ...existing, lastViewedAt: nowIso }
      : { ...guide, createdAt: existing?.createdAt ?? nowIso, lastViewedAt: nowIso };

    onSaveGuide(finalGuide);
    onShowGuideOverview(finalGuide);
  };

  const handleOpenSavedGuide = (guide: SavedWorkoutGuide) => {
    const nowIso = new Date().toISOString();
    const stale = isGuideStale(guide);

    let nextGuide: SavedWorkoutGuide;
    if (stale) {
      const normalizedMuscles = [
        ...new Set(guide.muscleGroups.map((m) => normalizeToGuideMuscle(m))),
      ];
      const inferJugaad =
        guide.location === 'home_bodyweight'
          ? guide.includeJugaad !== false && !guide.key.endsWith('__nojug')
          : true;
      const rebuilt = buildDeterministicGuide(
        guide.level,
        guide.intensity ?? 'medium',
        guide.focus ?? 'muscle',
        guide.focus === 'fat_loss' ? [] : normalizedMuscles,
        (guide.location === 'home' ? 'home_bodyweight' : guide.location) as WorkoutMode,
        inferJugaad
      );
      nextGuide = { ...rebuilt, key: guide.key, createdAt: guide.createdAt, lastViewedAt: nowIso };
    } else {
      nextGuide = { ...guide, lastViewedAt: nowIso };
    }

    onSaveGuide(nextGuide);
    setOpenedFromSaved(true);
    setActiveGuide(nextGuide);
    setSubTab('find');
  };

  const activeGuideSummary = useMemo(() => {
    if (!activeGuide) return null;
    return calculateWorkoutSummary(
      guideEntriesToSummaryInputs(activeGuide.entries, exerciseMap),
      bodyProfile,
      {
        intensity: activeGuide.intensity,
        focus: activeGuide.focus,
        level: activeGuide.level,
        circuitMeta: activeGuide.circuitMeta,
        mode: activeGuide.location,
        exerciseMap,
      }
    );
  }, [activeGuide, exerciseMap, bodyProfile]);

  const formattedWeight = formatWeightForProfile(bodyProfile);

  const groupedEntries = useMemo(() => {
    if (!activeGuide || activeGuide.focus === 'fat_loss') return [];
    const map = new Map<GuideMuscle, typeof activeGuide.entries>();
    for (const entry of activeGuide.entries) {
      if (entry.muscleGroup === 'Full Body') continue;
      const m = normalizeToGuideMuscle(entry.muscleGroup);
      const list = map.get(m) ?? [];
      list.push(entry);
      map.set(m, list);
    }
    return GUIDE_MUSCLE_ORDER.filter((m) => map.has(m)).map((m) => ({
      muscle: m,
      items: map.get(m)!,
    }));
  }, [activeGuide]);

  const activeTotalSets = useMemo(() => {
    if (!activeGuide) return 0;
    if (typeof activeGuide.totalSets === 'number') return activeGuide.totalSets;
    return activeGuide.entries.reduce((acc, e) => acc + (e.sets || 0), 0);
  }, [activeGuide]);

  return (
    <div className="pb-island-nav">
      <header className="sticky top-0 z-30 glass-header pt-safe px-4 pb-3" style={{ borderBottom: 'none' }}>
        <div className="max-w-lg mx-auto pt-2.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h1 className="font-display text-[22px] sm:text-[24px] font-bold leading-none flex items-center gap-2">
                <BookOpen className="w-5.5 h-5.5 shrink-0" style={{ color: '#E5484D' }} />
                <span className="truncate">{t('guideTitle')}</span>
              </h1>
              <p className="text-[12px] font-medium mt-0.5 truncate" style={{ color: 'var(--text-secondary)' }}>
                {t('guideSubtitle')}
              </p>
            </div>
            <HeaderMoreControls
              isDark={isDark}
              onToggleTheme={onToggleTheme}
              onOpenMoreMenu={onOpenMoreMenu}
              showRedDot={needsBodyProfileBadge}
            />
          </div>

          <SlidingSegmented
            value={subTab}
            ariaLabel="Guide view"
            options={[
              { id: 'find', label: 'Find', domId: 'guide-subtab-find' },
              { id: 'saved', label: `Saved (${sortedSaved.length})`, domId: 'guide-subtab-saved' },
            ]}
            onChange={(next) => {
              if (next === 'find') {
                if (subTab === 'saved') resetFinderFresh();
                else setSubTab('find');
              } else {
                setSubTab('saved');
              }
            }}
          />
        </div>
      </header>

      <main className="px-4 pt-3 max-w-lg mx-auto space-y-4">
        {subTab === 'saved' ? (
          sortedSaved.length === 0 ? (
            <div className="surface-card rounded-[26px] p-8 text-center space-y-2">
              <BookOpen className="w-8 h-8 mx-auto opacity-35" style={{ color: 'var(--text-secondary)' }} />
              <h2 className="font-display text-[17px] font-semibold">No saved guides yet</h2>
              <p className="text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                Pick mode, level, intensity, muscles, and focus in <strong>Find</strong> — every lookup is auto-saved here and never changes.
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
              {sortedSaved.map((guide) => {
                const isCardioGuide = guide.focus === 'fat_loss';
                const iconMuscles = [...new Set(guide.muscleGroups.map(normalizeToGuideMuscle))].slice(0, 3);
                const modeLabel = getGuideModeLabel(guide.location);
                const intensityLabel = getGuideIntensityLabel(guide.intensity);
                const focusLabel = getGuideFocusLabel(guide.focus);
                const metaParts = [
                  modeLabel,
                  !isCardioGuide &&
                  guide.location === 'home_bodyweight' &&
                  (guide.includeJugaad === false || guide.key.endsWith('__nojug'))
                    ? 'Pure BW'
                    : null,
                  cap(guide.level),
                  intensityLabel,
                  isCardioGuide
                    ? null
                    : focusLabel,
                  isCardioGuide && guide.circuitMeta
                    ? `${guide.circuitMeta.rounds} rds`
                    : `${guide.entries.length} ex`,
                ].filter(Boolean);

                return (
                  <div
                    key={guide.key}
                    className="surface-card rounded-[26px] p-3.5 flex items-center gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => handleOpenSavedGuide(guide)}
                      className="flex-1 min-w-0 text-left flex items-center gap-3 tap-bounce"
                    >
                      <div className="flex items-center -space-x-2 shrink-0">
                        {isCardioGuide ? (
                          <div
                            className="w-9 h-9 rounded-full flex items-center justify-center border"
                            style={{
                              backgroundColor: isDark ? '#2B1F16' : '#FFF7ED',
                              borderColor: 'var(--bg-surface)',
                            }}
                          >
                            <MuscleIcon muscle="Full Body" isDark={isDark} size={22} />
                          </div>
                        ) : (
                          iconMuscles.map((m, i) => (
                            <div
                              key={`${guide.key}-${m}`}
                              className="w-9 h-9 rounded-full flex items-center justify-center border"
                              style={{
                                backgroundColor: isDark ? '#1E2430' : '#F4F6F9',
                                borderColor: 'var(--bg-surface)',
                                zIndex: 3 - i,
                              }}
                            >
                              <MuscleIcon muscle={m} isDark={isDark} size={22} />
                            </div>
                          ))
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <h3 className="font-display text-[15.5px] font-semibold truncate">
                            {guide.title}
                          </h3>
                          {isCardioGuide && (
                            <span
                              className="shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums"
                              style={{
                                backgroundColor: isDark ? '#2B1F16' : '#FFEDD5',
                                color: isDark ? '#FDBA74' : '#C2410C',
                              }}
                            >
                              Fat Loss · {guide.circuitMeta?.targetMinutes ?? getFatLossTargetMinutes(guide.level)} min
                            </span>
                          )}
                        </div>
                        <p
                          className="text-[11.5px] font-medium tabular-nums truncate mt-0.5"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {metaParts.join(' · ')}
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
                );
              })}
            </div>
          )
        ) : activeGuide ? (
          <div className="space-y-4">
            <div className="surface-card rounded-[26px] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 -mt-1 -mb-1">
                <BackButton
                  id="guide-result-back-btn"
                  onClick={handleCloseActiveGuide}
                  label={openedFromSaved ? 'Saved' : 'Back'}
                  ariaLabel={openedFromSaved ? 'Back to saved guides' : 'Back to guide finder'}
                />
                <span
                  className="inline-flex items-center gap-1 px-3 h-7 rounded-full text-[11px] font-semibold shrink-0"
                  style={{
                    backgroundColor: isDark ? '#142B22' : '#ECFDF5',
                    color: isDark ? '#6EE7B7' : '#047857',
                  }}
                >
                  <Check className="w-3 h-3" strokeWidth={2.8} />
                  Saved
                </span>
              </div>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
                      style={{
                        backgroundColor: isDark ? '#2B1F23' : '#FCEAEA',
                        color: '#E5484D',
                      }}
                    >
                      {getGuideModeLabel(activeGuide.location)} · {cap(activeGuide.level)}
                    </span>
                    {activeGuide.intensity && (
                      <span
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
                        style={{
                          backgroundColor: isDark ? '#262118' : '#FEF3C7',
                          color: isDark ? '#FCD34D' : '#B45309',
                        }}
                      >
                        <Flame className="w-3 h-3" />
                        {getGuideIntensityLabel(activeGuide.intensity)}
                      </span>
                    )}
                    {activeGuide.focus && (
                      <span
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
                        style={{
                          backgroundColor: isDark ? '#182230' : '#DBEAFE',
                          color: isDark ? '#93C5FD' : '#1D4ED8',
                        }}
                      >
                        <Dumbbell className="w-3 h-3" />
                        {getGuideFocusLabel(activeGuide.focus)}
                      </span>
                    )}
                  </div>

                  <h2 className="font-display text-[21px] font-bold leading-snug mt-1.5">
                    {activeGuide.title}
                  </h2>

                  <div
                    className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11.5px] font-medium mt-0.5 tabular-nums"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <span>Fixed List · Won&apos;t Change</span>
                    <span>· {activeGuide.entries.length} ex</span>
                    <span>· {activeTotalSets} sets</span>
                    {activeGuide.estimatedMinutes && (
                      <span className="inline-flex items-center gap-1">
                        · <Clock className="w-3 h-3" /> ~{activeGuide.estimatedMinutes} min
                      </span>
                    )}
                  </div>
                  {activeGuideSummary && (
                    <button
                      id="guide-result-summary-pill"
                      type="button"
                      onClick={() => onShowGuideOverview(activeGuide)}
                      className="mt-2 inline-flex items-center gap-1.5 px-3 h-8 rounded-full text-[12px] font-semibold tabular-nums tap-bounce"
                      style={{
                        backgroundColor: isDark ? '#2A171B' : '#FCEAEA',
                        color: '#E5484D',
                        border: `1px solid ${isDark ? '#4F242B' : '#F8D4D5'}`,
                      }}
                      aria-label="Open workout calorie and time overview"
                    >
                      <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        ~{activeGuideSummary.avgCalories} kcal · {formatDurationCompact(activeGuideSummary.totalDurationMin)} · {activeTotalSets} sets
                      </span>
                    </button>
                  )}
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

              {(activeGuide.warmupNote || activeGuide.rirLegend || activeGuide.location === 'home_dumbbells') && (
                <div
                  className="rounded-[18px] p-3 space-y-1.5 text-[13px] leading-snug"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {activeGuide.location === 'home_dumbbells' && (
                    <p className="font-semibold" style={{ color: isDark ? '#93C5FD' : '#1D4ED8' }}>
                      Includes bodyweight finishers alongside dumbbell lifts for complete training.
                    </p>
                  )}
                  {activeGuide.warmupNote && (
                    <p className="font-medium" style={{ color: 'var(--text-primary)' }}>
                      {formatPlainGuideText(activeGuide.warmupNote)}
                    </p>
                  )}
                  {activeGuide.rirLegend && (
                    <p className="flex items-start gap-1.5">
                      <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>
                        {activeGuide.rirLegend.includes('Reps In Reserve')
                          ? 'Tip: keep clean posture and stop a couple clean reps short of failure.'
                          : formatPlainGuideText(activeGuide.rirLegend)}
                      </span>
                    </p>
                  )}
                </div>
              )}

              {bodyTypeInfo && (
                <div
                  id="guide-result-bodytype-tip"
                  className="rounded-[16px] px-3 py-2 text-[12px] leading-snug flex items-start gap-2"
                  style={{
                    backgroundColor: isDark ? '#1E2438' : '#EEF2FF',
                    color: isDark ? '#C7D2FE' : '#3730A3',
                    border: `1px solid ${isDark ? '#313B5E' : '#C7D2FE'}`,
                  }}
                >
                  <PersonStanding className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <strong>{bodyTypeInfo[btLang].label}:</strong> {bodyTypeInfo[btLang].tip}
                  </span>
                </div>
              )}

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

            {activeGuide.focus === 'fat_loss' && activeGuide.circuitMeta ? (
              <div className="space-y-3">
                {/* Warm-up Card */}
                <div
                  className="surface-card rounded-[22px] p-3.5 flex items-center justify-between gap-3"
                  style={{
                    backgroundColor: isDark ? '#1A2420' : '#ECFDF5',
                    border: `1px solid ${isDark ? '#254238' : '#A7F3D0'}`,
                  }}
                >
                  <div className="min-w-0">
                    <p
                      className="text-[11px] font-bold uppercase tracking-wider"
                      style={{ color: isDark ? '#6EE7B7' : '#047857' }}
                    >
                      Warm-Up
                    </p>
                    <p className="font-display text-[14.5px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                      Arm circles, light march &amp; hip swings
                    </p>
                  </div>
                  <span
                    className="shrink-0 px-3 h-8 rounded-full text-[12px] font-bold flex items-center tabular-nums"
                    style={{
                      backgroundColor: isDark ? '#142B22' : '#FFFFFF',
                      color: isDark ? '#6EE7B7' : '#047857',
                    }}
                  >
                    {Math.round(activeGuide.circuitMeta.warmupSec / 60)} min
                  </span>
                </div>

                {/* Circuit Header */}
                <div className="flex items-center justify-between px-1">
                  <h3 className="font-display text-[16.5px] font-bold flex items-center gap-2">
                    <Flame className="w-4.5 h-4.5" style={{ color: '#F97316' }} />
                    Circuit · {activeGuide.circuitMeta.rounds} Rounds
                  </h3>
                  <span className="text-[11.5px] font-medium tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                    {activeGuide.entries.length} ex · {activeGuide.circuitMeta.workSec}s / {activeGuide.circuitMeta.restSec}s
                  </span>
                </div>

                {/* Numbered Circuit Rows */}
                <div className="surface-card rounded-[26px] overflow-hidden">
                  {activeGuide.entries.map((entry, idx) => {
                    const ex = exerciseMap.get(entry.exerciseId);
                    if (!ex) return null;
                    const cTheme = getMuscleTheme('Full Body');
                    const rounds = activeGuide.circuitMeta!.rounds;
                    const workSec = entry.workSeconds ?? activeGuide.circuitMeta!.workSec;
                    return (
                      <div
                        key={`circuit-${entry.exerciseId}-${idx}`}
                        className={`p-3.5 space-y-2.5 ${idx > 0 ? 'border-t' : ''}`}
                        style={idx > 0 ? { borderColor: 'var(--border)' } : undefined}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className="w-6.5 h-6.5 rounded-full text-[12px] font-bold flex items-center justify-center shrink-0 tabular-nums"
                            style={{
                              backgroundColor: isDark ? '#2B1F16' : '#FFEDD5',
                              color: isDark ? '#FDBA74' : '#C2410C',
                            }}
                          >
                            {idx + 1}
                          </span>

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
                            <p className="font-display text-[15.5px] font-semibold leading-snug">
                              {ex.name}
                            </p>
                            <p
                              className="text-[13.5px] font-semibold tabular-nums leading-snug"
                              style={{ color: cTheme.primary }}
                            >
                              {rounds} rds × {workSec}s
                              <span style={{ color: 'var(--text-secondary)' }}>
                                {' '}· Rest {entry.restSeconds}s
                              </span>
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                              {entry.subRegionLabel && (
                                <span
                                  className="inline-flex items-center px-2 py-0.5 rounded-full text-[11.5px] font-semibold"
                                  style={{
                                    backgroundColor: isDark ? '#232936' : cTheme.softLight,
                                    color: isDark ? cTheme.textDark : cTheme.textLight,
                                  }}
                                >
                                  {entry.subRegionLabel}
                                </span>
                              )}
                              {entry.repCue && (
                                <span
                                  className="inline-flex items-center px-2 py-0.5 rounded-full text-[11.5px] font-semibold"
                                  style={{
                                    backgroundColor: isDark ? '#262118' : '#FEF3C7',
                                    color: isDark ? '#FCD34D' : '#B45309',
                                  }}
                                >
                                  {formatPlainGuideText(entry.repCue)}
                                </span>
                              )}
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => onQuickLogExercise(ex)}
                            className="px-3.5 h-9 rounded-full text-[12.5px] font-semibold shrink-0 flex items-center gap-1 tap-bounce"
                            style={{
                              backgroundColor: isDark ? '#232936' : cTheme.stageLight.bottom,
                              color: cTheme.primary,
                            }}
                            aria-label={`Log ${ex.name}`}
                          >
                            <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
                            Log
                          </button>
                        </div>

                        <p
                          className="pl-2.5 text-[13.5px] leading-[1.48]"
                          style={{
                            borderLeft: `2px solid ${isDark ? 'rgba(249,115,22,0.5)' : 'rgba(249,115,22,0.45)'}`,
                            color: isDark ? '#E2E8F0' : '#334155',
                          }}
                        >
                          <span className="font-bold" style={{ color: isDark ? '#FDBA74' : '#C2410C' }}>
                            How to do:{' '}
                          </span>
                          {getPlainHowToDo(ex)}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Water Break Banner */}
                <div
                  className="surface-card rounded-[20px] p-3 flex items-center justify-center gap-2 text-[12.5px] font-semibold tabular-nums"
                  style={{
                    backgroundColor: isDark ? '#182230' : '#EFF6FF',
                    color: isDark ? '#93C5FD' : '#1D4ED8',
                    border: `1px solid ${isDark ? '#25374D' : '#BFDBFE'}`,
                  }}
                >
                  <Droplets className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Water Break: {activeGuide.circuitMeta.roundBreakSec}s between rounds</span>
                </div>

                {/* Cool-down Card */}
                <div
                  className="surface-card rounded-[22px] p-3.5 flex items-center justify-between gap-3"
                  style={{
                    backgroundColor: isDark ? '#1A1C30' : '#EEF2FF',
                    border: `1px solid ${isDark ? '#2A2F4F' : '#C7D2FE'}`,
                  }}
                >
                  <div className="min-w-0">
                    <p
                      className="text-[11px] font-bold uppercase tracking-wider"
                      style={{ color: isDark ? '#A5B4FC' : '#4338CA' }}
                    >
                      Cool-Down
                    </p>
                    <p className="font-display text-[14.5px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                      Slow breathing, gentle calf &amp; chest stretch
                    </p>
                  </div>
                  <span
                    className="shrink-0 px-3 h-8 rounded-full text-[12px] font-bold flex items-center tabular-nums"
                    style={{
                      backgroundColor: isDark ? '#141821' : '#FFFFFF',
                      color: isDark ? '#A5B4FC' : '#4338CA',
                    }}
                  >
                    {Math.round(activeGuide.circuitMeta.cooldownSec / 60)} min
                  </span>
                </div>
              </div>
            ) : (
            groupedEntries.map(({ muscle, items }) => {
              const mTheme = getMuscleTheme(muscle);
              const meta = GUIDE_MUSCLE_META[muscle];
              const muscleSets = items.reduce((s, it) => s + it.sets, 0);
              return (
                <section key={muscle} className="space-y-2">
                  <div className="px-1">
                    <div className="flex items-center justify-between">
                      <h3
                        className="font-display text-[16.5px] font-bold flex items-center gap-2"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        <span
                          className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                          style={{ backgroundColor: isDark ? '#1E2430' : '#FFFFFF' }}
                        >
                          <MuscleIcon muscle={muscle} isDark={isDark} size={22} />
                        </span>
                        {meta.displayLabel}
                      </h3>
                      <span
                        className="text-[11.5px] font-medium tabular-nums"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {items.length} ex · {muscleSets} sets
                      </span>
                    </div>
                    {muscle === 'Legs' && (
                      <p
                        className="text-[11px] font-medium mt-1 pl-10"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        Want calves or glutes too? Select Calves / Glutes.
                      </p>
                    )}
                  </div>

                  <div className="surface-card rounded-[26px] overflow-hidden">
                    {items.map((entry, idx) => {
                      const ex = exerciseMap.get(entry.exerciseId);
                      if (!ex) return null;
                      const regionLabel = entry.subRegionLabel ?? ex.subRegionLabel;
                      const equipLabel = ex.equipment ? EQUIPMENT_LABELS[ex.equipment] ?? ex.equipment : null;
                      const isBwInsideDb =
                        activeGuide.location === 'home_dumbbells' &&
                        !ex.modes?.includes('home_dumbbells') &&
                        Boolean(ex.modes?.includes('home_bodyweight'));
                      const plainRir = formatRirPlain(entry.rir);
                      const plainBreakdown = formatSetBreakdownPlain(entry.setBreakdown);
                      return (
                        <div
                          key={`${muscle}-${entry.exerciseId}`}
                          className={`p-3.5 space-y-2.5 ${idx > 0 ? 'border-t' : ''}`}
                          style={idx > 0 ? { borderColor: 'var(--border)' } : undefined}
                        >
                          <div className="flex items-center gap-3">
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
                              className="flex-1 min-w-0 text-left space-y-1 tap-bounce"
                            >
                              <p className="font-display text-[15.5px] font-semibold leading-snug">
                                {ex.name}
                              </p>

                              <p
                                className="text-[13.5px] font-semibold tabular-nums leading-snug"
                                style={{ color: mTheme.primary }}
                              >
                                {plainBreakdown
                                  ? plainBreakdown
                                  : `${entry.sets} sets × ${entry.reps}`}
                                <span style={{ color: 'var(--text-secondary)' }}>
                                  {' '}· Rest {entry.restSeconds}s
                                </span>
                              </p>

                              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                                {regionLabel && (
                                  <span
                                    className="inline-flex items-center px-2 py-0.5 rounded-full text-[11.5px] font-semibold"
                                    style={{
                                      backgroundColor: isDark ? '#232936' : mTheme.softLight,
                                      color: isDark ? mTheme.textDark : mTheme.textLight,
                                    }}
                                  >
                                    {regionLabel}
                                  </span>
                                )}
                                {ex.isJugaad && (
                                  <span
                                    className="inline-flex items-center px-2 py-0.5 rounded-full text-[11.5px] font-bold"
                                    style={{
                                      backgroundColor: isDark ? '#2B2212' : '#FEF3C7',
                                      color: isDark ? '#FCD34D' : '#B45309',
                                    }}
                                  >
                                    Jugaad{ex.jugaadItem ? ` · ${ex.jugaadItem}` : ''}
                                  </span>
                                )}
                                {isBwInsideDb && (
                                  <span
                                    className="inline-flex items-center px-2 py-0.5 rounded-full text-[11.5px] font-bold"
                                    style={{
                                      backgroundColor: isDark ? '#142B22' : '#ECFDF5',
                                      color: isDark ? '#6EE7B7' : '#047857',
                                    }}
                                  >
                                    Bodyweight
                                  </span>
                                )}
                                {ex.requiresBar && (
                                  <span
                                    className="inline-flex items-center px-2 py-0.5 rounded-full text-[11.5px] font-semibold"
                                    style={{
                                      backgroundColor: isDark ? '#262118' : '#FEF3C7',
                                      color: isDark ? '#FCD34D' : '#B45309',
                                    }}
                                  >
                                    Pull-up bar
                                  </span>
                                )}
                                {equipLabel && !ex.requiresBar && !ex.isJugaad && !isBwInsideDb && (
                                  <span
                                    className="text-[11.5px] font-medium"
                                    style={{ color: 'var(--text-secondary)' }}
                                  >
                                    {equipLabel}
                                  </span>
                                )}
                              </div>

                              {plainRir && (
                                <p
                                  className="text-[12px] font-semibold leading-snug"
                                  style={{ color: 'var(--text-secondary)' }}
                                >
                                  {plainRir}
                                </p>
                              )}

                              {entry.coachNote && (
                                <p
                                  className="text-[12.5px] font-medium leading-snug pt-0.5"
                                  style={{ color: isDark ? '#FCD34D' : '#B45309' }}
                                >
                                  {formatPlainGuideText(entry.coachNote)}
                                </p>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => onQuickLogExercise(ex)}
                              className="px-3.5 h-9 rounded-full text-[12.5px] font-semibold shrink-0 flex items-center gap-1 tap-bounce"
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

                          <p
                            className="pl-2.5 text-[13.5px] leading-[1.48]"
                            style={{
                              borderLeft: `2px solid ${isDark ? 'rgba(229,72,77,0.52)' : 'rgba(229,72,77,0.42)'}`,
                              color: isDark ? '#E2E8F0' : '#334155',
                            }}
                          >
                            <span className="font-bold" style={{ color: isDark ? '#FCA5A5' : '#C9373D' }}>
                              How to do:{' '}
                            </span>
                            {getPlainHowToDo(ex)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })
            )}
          </div>
        ) : (
          /* ================= 5-STEP 3-MODE LOOKUP PICKER ================= */
          <div className="space-y-4">
            {/* Slim Body Profile shortcut for personalized calorie estimates */}
            <div className="flex justify-end">
              <button
                id="guide-body-profile-shortcut"
                type="button"
                onClick={onOpenBodyProfile}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full surface-card text-[11.5px] font-semibold tabular-nums tap-bounce"
                style={{ color: 'var(--text-secondary)' }}
              >
                <Scale className="w-3.5 h-3.5" style={{ color: '#E5484D' }} aria-hidden="true" />
                <span>
                  {formattedWeight
                    ? `${formattedWeight} · Edit Body Profile`
                    : 'Add weight & height for calories'}
                </span>
                {needsBodyProfileDot && (
                  <span
                    aria-hidden="true"
                    className="w-[7px] h-[7px] rounded-full shrink-0"
                    style={{ backgroundColor: '#FF3B30' }}
                  />
                )}
              </button>
            </div>

            {/* Sleek entry banner for 15 Basic Laws to Improve Your Body */}
            <button
              id="guide-laws-banner"
              type="button"
              onClick={onOpenLaws}
              className="w-full surface-card rounded-[22px] px-3.5 py-3 flex items-center gap-3 text-left tap-bounce"
              style={{
                border: `1px solid ${isDark ? '#2A3346' : '#E2E6EF'}`,
              }}
            >
              <span
                className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: isDark ? '#2A181C' : '#FCEAEA',
                  color: '#E5484D',
                }}
              >
                <BookOpen className="w-[19px] h-[19px]" strokeWidth={2.2} aria-hidden="true" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block font-display text-[14.5px] font-bold leading-tight truncate" style={{ color: 'var(--text-primary)' }}>
                  {t('lawsBannerTitle')}
                </span>
                <span className="block text-[12px] font-medium leading-tight mt-0.5 truncate" style={{ color: 'var(--text-secondary)' }}>
                  {t('lawsBannerSub')}
                </span>
              </span>
              <ChevronRight className="w-4.5 h-4.5 shrink-0" style={{ color: 'var(--text-secondary)' }} aria-hidden="true" />
            </button>

            {/* Body Type Smart Match Bar (or slim selector pill if unset) */}
            {bodyTypeInfo ? (
              <div
                id="guide-bodytype-match-bar"
                className="w-full surface-card rounded-[18px] px-3.5 py-2.5 flex items-center justify-between gap-2"
                style={{
                  border: `1px solid ${isDark ? '#313B5E' : '#DCE3F8'}`,
                  backgroundColor: isDark ? '#181E2E' : '#F4F6FD',
                }}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[12.5px] font-bold leading-tight truncate" style={{ color: 'var(--text-primary)' }}>
                    {bodyTypeInfo[btLang].label} · {t('bodyTypeSuggestedPrefix')}: {bodyTypeInfo[btLang].workoutFocusLabel}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    id="guide-bodytype-apply-btn"
                    type="button"
                    onClick={() => handleSelectFocus(bodyTypeInfo.recommendedFocus)}
                    className="h-7 px-2.5 rounded-full text-[11.5px] font-bold text-white tap-bounce"
                    style={{ backgroundColor: '#E5484D' }}
                  >
                    {t('apply')}
                  </button>
                  <button
                    type="button"
                    onClick={onOpenBodyType}
                    className="h-7 px-2 rounded-full text-[11.5px] font-semibold tap-bounce"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {t('change')}
                  </button>
                </div>
              </div>
            ) : (
              <button
                id="guide-bodytype-unset-pill"
                type="button"
                onClick={onOpenBodyType}
                className="w-full surface-card rounded-[18px] px-3.5 py-2.5 flex items-center justify-between gap-2 text-left tap-bounce"
              >
                <span className="flex items-center gap-2 min-w-0 text-[12.5px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  <PersonStanding className="w-4 h-4 shrink-0" style={{ color: '#4F46E5' }} aria-hidden="true" />
                  <span className="truncate">
                    {t('bodyTypeQuestion')} · {t('bodyTypePillHint')}
                  </span>
                </span>
                <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--text-secondary)' }} aria-hidden="true" />
              </button>
            )}

            {/* Slim Diet & Calories Quick-Entry Card */}
            <button
              id="guide-diet-shortcut"
              type="button"
              onClick={onOpenDiet}
              className="w-full surface-card rounded-[18px] px-3.5 py-2.5 flex items-center justify-between gap-2 text-left tap-bounce"
            >
              <span className="flex items-center gap-2 min-w-0 text-[12.5px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                <Utensils className="w-4 h-4 shrink-0" style={{ color: '#059669' }} aria-hidden="true" />
                <span className="truncate">{t('menuDiet')}</span>
              </span>
              <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--text-secondary)' }} aria-hidden="true" />
            </button>

            {/* Step 1: Workout Mode (Gym / Home Bodyweight / Home Dumbbells) */}
            <section className="surface-card rounded-[26px] p-4 space-y-3">
              <p className="text-[11.5px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                1 · Workout Mode
              </p>
              <div className="grid grid-cols-3 gap-2">
                {MODES.map((opt) => {
                  const Icon = opt.icon;
                  const active = mode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      id={`guide-mode-${opt.id}`}
                      type="button"
                      onClick={() => setMode(opt.id)}
                      className="rounded-[20px] py-2.5 px-2 text-center flex flex-col items-center gap-1 tap-bounce"
                      style={
                        active
                          ? { backgroundColor: '#E5484D', color: '#FFFFFF' }
                          : { backgroundColor: 'var(--bg-subtle)', color: 'var(--text-primary)' }
                      }
                    >
                      <Icon className="w-4 h-4" />
                      <p className="text-[12.5px] font-semibold leading-tight">{opt.label}</p>
                      <p
                        className="text-[11px] font-medium leading-tight"
                        style={{ color: active ? 'rgba(255,255,255,0.9)' : 'var(--text-secondary)' }}
                      >
                        {opt.sub}
                      </p>
                    </button>
                  );
                })}
              </div>

              {mode === 'home_bodyweight' && !isFatLoss && (
                <button
                  id="guide-jugaad-toggle"
                  type="button"
                  role="switch"
                  aria-checked={includeJugaad}
                  onClick={() => setIncludeJugaad((v) => !v)}
                  className="w-full rounded-[18px] px-3.5 py-2.5 flex items-center justify-between gap-3 tap-bounce"
                  style={{
                    backgroundColor: includeJugaad
                      ? isDark
                        ? '#2B2212'
                        : '#FEF3C7'
                      : 'var(--bg-subtle)',
                    border: includeJugaad
                      ? `1px solid ${isDark ? '#785A1D' : '#FCD34D'}`
                      : '1px solid transparent',
                  }}
                >
                  <div className="text-left min-w-0">
                    <p
                      className="text-[12.5px] font-bold leading-tight"
                      style={{
                        color: includeJugaad
                          ? isDark
                            ? '#FDE047'
                            : '#92400E'
                          : 'var(--text-primary)',
                      }}
                    >
                      Include Desi Jugaad
                    </p>
                    <p
                      className="text-[11.5px] font-medium truncate mt-0.5"
                      style={{
                        color: includeJugaad
                          ? isDark
                            ? '#FCD34D'
                            : '#B45309'
                          : 'var(--text-secondary)',
                      }}
                    >
                      {includeJugaad
                        ? 'Backpack, bucket, bottles, towel & stairs ON'
                        : 'Strictly zero-item bodyweight only'}
                    </p>
                  </div>
                  <span
                    className="relative w-10 h-6 rounded-full shrink-0"
                    style={{
                      backgroundColor: includeJugaad
                        ? '#D97706'
                        : isDark
                        ? '#2D3545'
                        : '#CBD5E1',
                      transition: 'background-color 180ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                    aria-hidden="true"
                  >
                    <span
                      className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm"
                      style={{
                        transform: includeJugaad ? 'translate3d(16px, 0, 0)' : 'translate3d(0, 0, 0)',
                        transition: 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    />
                  </span>
                </button>
              )}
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
                      className="rounded-full py-2.5 px-2 text-center tap-bounce flex flex-col items-center justify-center gap-0.5"
                      style={
                        active
                          ? { backgroundColor: isDark ? '#F3F4F6' : '#14171F', color: isDark ? '#14171F' : '#FFFFFF' }
                          : { backgroundColor: 'var(--bg-subtle)', color: 'var(--text-primary)' }
                      }
                    >
                      <p className="text-[12.5px] font-semibold leading-tight">{lv.label}</p>
                      {isFatLoss && (
                        <span
                          className="text-[11px] font-bold tabular-nums leading-none"
                          style={{
                            color: active
                              ? isDark
                                ? 'rgba(20,23,31,0.78)'
                                : 'rgba(255,255,255,0.88)'
                              : '#EA580C',
                          }}
                        >
                          {lv.fatLossMin} min
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 3: Intensity */}
            <section className="surface-card rounded-[26px] p-4 space-y-3">
              <p className="text-[11.5px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                3 · Intensity
              </p>
              <div className="grid grid-cols-3 gap-2">
                {INTENSITIES.map((it) => {
                  const active = intensity === it.id;
                  return (
                    <button
                      key={it.id}
                      id={`guide-intensity-${it.id}`}
                      type="button"
                      onClick={() => setIntensity(it.id)}
                      className="rounded-[20px] py-2.5 px-2 text-center space-y-0.5 tap-bounce"
                      style={
                        active
                          ? { backgroundColor: '#E5484D', color: '#FFFFFF' }
                          : { backgroundColor: 'var(--bg-subtle)', color: 'var(--text-primary)' }
                      }
                    >
                      <p className="text-[13px] font-semibold leading-tight">{it.label}</p>
                      <p
                        className="text-[11px] font-medium leading-tight"
                        style={{ color: active ? 'rgba(255,255,255,0.9)' : 'var(--text-secondary)' }}
                      >
                        {isFatLoss
                          ? it.id === 'low'
                            ? 'Zero jump'
                            : it.id === 'medium'
                            ? 'Steady burn'
                            : 'Max circuit'
                          : it.hint}
                      </p>
                    </button>
                  );
                })}
              </div>
              {isFatLoss && intensity && (
                <p className="text-[12px] font-medium px-1" style={{ color: 'var(--text-secondary)' }}>
                  {FAT_LOSS_INTENSITY_HELP[intensity]}
                </p>
              )}
            </section>

            {/* Step 4: 11 Muscle Groups OR Calm Full-Body Fat Loss Banner */}
            {isFatLoss ? (
              <section
                id="guide-fatloss-banner"
                className="surface-card rounded-[26px] p-4 flex items-center gap-3.5"
                style={{
                  backgroundColor: isDark ? '#271E17' : '#FFF7ED',
                  border: `1px solid ${isDark ? '#4A311E' : '#FED7AA'}`,
                }}
              >
                <div
                  className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
                  style={{ backgroundColor: isDark ? '#141821' : '#FFFFFF' }}
                >
                  <MuscleIcon muscle="Full Body" isDark={isDark} size={26} />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-[15.5px] font-bold leading-snug" style={{ color: 'var(--text-primary)' }}>
                    Full-Body Calorie Burn
                  </p>
                  <p className="text-[12px] font-medium leading-snug mt-0.5 tabular-nums" style={{ color: isDark ? '#FDBA74' : '#C2410C' }}>
                    No muscle selection needed · Duration matches your level ({level ? getFatLossTargetMinutes(level) : '20 / 40 / 60'} min).
                  </p>
                </div>
              </section>
            ) : (
              <section className="surface-card rounded-[26px] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-[11.5px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                    4 · Muscle Group(s)
                  </p>
                  {selectedMuscles.length > 0 && (
                    <span className="text-[11.5px] font-semibold tabular-nums" style={{ color: '#E5484D' }}>
                      <TactileNumber value={selectedMuscles.length} /> selected
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {GUIDE_MUSCLE_ORDER.map((m) => {
                    const active = selectedMuscles.includes(m);
                    const meta = GUIDE_MUSCLE_META[m];
                    return (
                      <button
                        key={m}
                        id={`guide-muscle-${m.toLowerCase()}`}
                        type="button"
                        onClick={() => toggleMuscle(m)}
                        className="rounded-[20px] p-2.5 text-left flex items-center gap-2.5 min-h-[54px]"
                        style={
                          active
                            ? { backgroundColor: '#E5484D', color: '#FFFFFF' }
                            : { backgroundColor: 'var(--bg-subtle)', color: 'var(--text-primary)' }
                        }
                      >
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: active ? 'rgba(255,255,255,0.18)' : 'var(--bg-surface)',
                          }}
                        >
                          <MuscleIcon muscle={m} isDark={isDark} active={active} size={24} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] font-semibold leading-tight truncate">
                            {meta.displayLabel}
                          </p>
                          <p
                            className="text-[11px] font-medium leading-tight truncate mt-0.5"
                            style={{
                              color: active ? 'rgba(255,255,255,0.9)' : 'var(--text-secondary)',
                            }}
                          >
                            {meta.subLabel}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Step 5: Focus */}
            <section className="surface-card rounded-[26px] p-4 space-y-3">
              <p className="text-[11.5px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                5 · Focus
              </p>
              <div className="grid grid-cols-3 gap-2">
                {FOCUSES.map((fc) => {
                  const active = focus === fc.id;
                  const isBurn = fc.id === 'fat_loss';
                  return (
                    <button
                      key={fc.id}
                      id={`guide-focus-${fc.id}`}
                      type="button"
                      onClick={() => handleSelectFocus(fc.id)}
                      className="rounded-[20px] py-2.5 px-2 text-center flex flex-col items-center justify-center gap-0.5 tap-bounce"
                      style={
                        active
                          ? isBurn
                            ? { backgroundColor: '#F97316', color: '#FFFFFF' }
                            : { backgroundColor: isDark ? '#F3F4F6' : '#14171F', color: isDark ? '#14171F' : '#FFFFFF' }
                          : { backgroundColor: 'var(--bg-subtle)', color: 'var(--text-primary)' }
                      }
                    >
                      <p className="font-display text-[12.5px] font-semibold leading-tight">
                        {fc.label}
                      </p>
                      <p
                        className="text-[11px] font-medium leading-tight"
                        style={{
                          color: active
                            ? isBurn
                              ? 'rgba(255,255,255,0.92)'
                              : isDark
                              ? 'rgba(20,23,31,0.78)'
                              : 'rgba(255,255,255,0.88)'
                            : 'var(--text-secondary)',
                        }}
                      >
                        {fc.hint}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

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

            {sortedSaved.length > 0 && (
              <div className="space-y-2 pt-1">
                <p className="text-[11.5px] font-semibold px-1" style={{ color: 'var(--text-secondary)' }}>
                  Recently Checked
                </p>
                <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4">
                  {sortedSaved.slice(0, 6).map((guide) => {
                    const firstMuscle = guide.muscleGroups[0];
                    return (
                      <button
                        key={guide.key}
                        type="button"
                        onClick={() => handleOpenSavedGuide(guide)}
                        className="shrink-0 h-9 px-3 rounded-full surface-card text-[12px] font-semibold flex items-center gap-1.5 tap-bounce"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {guide.focus === 'fat_loss' ? (
                          <MuscleIcon muscle="Full Body" isDark={isDark} size={18} />
                        ) : firstMuscle ? (
                          <MuscleIcon muscle={firstMuscle} isDark={isDark} size={18} />
                        ) : null}
                        <span>{guide.title}</span>
                        <span className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                          {getGuideModeLabel(guide.location)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
