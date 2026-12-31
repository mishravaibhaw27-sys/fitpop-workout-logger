import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { AppTourOverlay } from './components/AppTourOverlay';
import { BackupTab } from './components/BackupTab';
import { BodyProfileSheet } from './components/BodyProfileSheet';
import { BodyTypeReferenceOverlay } from './components/BodyTypeReferenceOverlay';
import { BottomNav } from './components/BottomNav';
import { CalendarTab } from './components/CalendarTab';
import { DietTrackerOverlay } from './components/DietTrackerOverlay';
import { ExerciseLawsOverlay } from './components/ExerciseLawsOverlay';
import { ExerciseModal } from './components/ExerciseModal';
import { GuideTab } from './components/GuideTab';
import { HeaderGuideProvider } from './components/HeaderMoreControls';
import { HomeTab } from './components/HomeTab';
import { LanguageOverlay } from './components/LanguageOverlay';
import { LaunchIntro } from './components/LaunchIntro';
import { MonthlyRewardModal } from './components/MonthlyRewardModal';
import { MoreMenuOverlay } from './components/MoreMenuOverlay';
import { PlanTab } from './components/PlanTab';
import { ProgressTab } from './components/ProgressTab';
import { QuickLoggerSheet } from './components/QuickLoggerSheet';
import { SafetyLawsOverlay } from './components/SafetyLawsOverlay';
import { SessionTab } from './components/SessionTab';
import { Toast } from './components/Toast';
import { VoiceOverlay } from './components/VoiceOverlay';
import { WorkoutOverviewCurtain } from './components/WorkoutOverviewCurtain';
import { computeDietTargets, resolveLoggedItemMacros } from './data/dietFoods';
import { SEEDED_EXERCISES } from './data/exercises';
import {
  BUILTIN_ROUTINE_ID,
  cloneOriginalFixedRoutine,
  ensureBuiltinRoutine,
} from './data/weeklyRoutines';
import {
  getGuideFocusLabel,
  getGuideIntensityLabel,
  getGuideModeLabel,
} from './data/workoutGuides';
import { useAutoHideBars } from './hooks/useAutoHideBars';
import { I18nProvider } from './i18n';
import type {
  ActiveWorkoutSession,
  AppLocale,
  AppTab,
  BackupPayload,
  BodyProfile,
  DietFavorites,
  DietGoals,
  DietLogsMap,
  Exercise,
  SavedWorkoutGuide,
  SessionExercise,
  ToastData,
  WeeklyRoutine,
  WeeklyRoutineDay,
  WeightUnit,
  WorkoutLog,
  WorkoutSession,
} from './types/workout';
import {
  applyBackupMerge,
  applyBackupReplace,
  mergeDietLogs,
  mergeSavedGuides,
  mergeWeeklyRoutines,
  mergeWorkoutSessions,
} from './utils/backup';
import { createId, daysSince, formatFriendlyDate, getTodayStr } from './utils/date';
import { formatTimeDisplay } from './utils/haptics';
import { buildMonthlyRecap, getMonthKey } from './utils/monthlyRecap';
import {
  DEFAULT_BODY_PROFILE,
  DEFAULT_DIET_GOALS,
  createEmptyState,
  hasCoreBodyProfile,
  loadActiveRoutineIdSync,
  loadActiveSessionDraft,
  loadAppLanguageSync,
  loadBodyProfileSync,
  loadDietFavoritesSync,
  loadDietGoalsSync,
  loadDietLogsSync,
  loadSavedGuidesSync,
  loadSessionsSync,
  loadStateSync,
  loadWeeklyRoutinesSync,
  markOnboardingDoneV2,
  mergeDietFavorites,
  readSessionsFromIDB,
  readStateFromIDB,
  saveActiveRoutineIdSync,
  saveActiveSessionDraft,
  saveAppLanguageSync,
  saveBodyProfileSync,
  saveDietFavoritesSync,
  saveDietGoalsSync,
  saveDietLogsSync,
  saveFixedRoutineOverrideSync,
  saveSavedGuidesSync,
  saveSessionsSync,
  saveStateSync,
  saveUserNameDirect,
  saveWeeklyRoutinesSync,
  type PersistedState,
} from './utils/storage';
import { initOverlayStack } from './utils/overlayStack';
import {
  installAudioUnlock,
  isSoundEnabled,
  playSoftConfirm,
  playSoftTick,
  setSoundEnabled,
} from './utils/sound';
import { parseVoiceCommand } from './utils/voiceParser';
import {
  calculateWorkoutSummary,
  guideEntriesToSummaryInputs,
  planExercisesToSummaryInputs,
  type WorkoutPace,
} from './utils/workoutSummary';

function computeUsageMap(logs: WorkoutLog[]): Map<string, { count: number; last: string }> {
  const map = new Map<string, { count: number; last: string }>();
  for (const log of logs) {
    const cur = map.get(log.exerciseId);
    if (!cur) {
      map.set(log.exerciseId, { count: 1, last: log.timestamp });
    } else {
      cur.count += 1;
      if (log.timestamp > cur.last) cur.last = log.timestamp;
    }
  }
  return map;
}

export function App() {
  const [state, setState] = useState<PersistedState>(() => loadStateSync());
  const [workoutSessions, setWorkoutSessions] = useState<WorkoutSession[]>(() => loadSessionsSync());
  const [savedGuides, setSavedGuides] = useState<SavedWorkoutGuide[]>(() => loadSavedGuidesSync());
  const [weeklyRoutines, setWeeklyRoutines] = useState<WeeklyRoutine[]>(() => loadWeeklyRoutinesSync());
  const [activeRoutineId, setActiveRoutineId] = useState<string>(() => loadActiveRoutineIdSync());
  const [activeDraft, setActiveDraft] = useState<ActiveWorkoutSession | null>(() =>
    loadActiveSessionDraft()
  );

  const [activeTab, setActiveTab] = useState<AppTab>('workouts');
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayStr());

  // Exercise Detail / Quick Logger sheet state
  const [loggerOpen, setLoggerOpen] = useState(false);
  const [loggerExerciseId, setLoggerExerciseId] = useState<string | null>(null);
  const [loggerDate, setLoggerDate] = useState<string>(() => getTodayStr());
  const [loggerMode, setLoggerMode] = useState<'log' | 'history'>('log');
  const [loggerPrefill, setLoggerPrefill] = useState<{
    weight?: number | null;
    unit?: WeightUnit;
    reps?: number | null;
    isBodyweight?: boolean;
    voiceNote?: string | null;
  }>({});
  const [editingLog, setEditingLog] = useState<WorkoutLog | null>(null);

  const [voiceOpen, setVoiceOpen] = useState(false);
  const [rewardModalOpen, setRewardModalOpen] = useState(false);
  const autoRewardCheckedRef = useRef(false);
  const [exerciseModalOpen, setExerciseModalOpen] = useState(false);
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null);

  // Body Profile & Pre-Workout Summary Curtain state
  const [bodyProfile, setBodyProfile] = useState<BodyProfile>(() => loadBodyProfileSync());
  const [dietGoals, setDietGoals] = useState<DietGoals>(() => loadDietGoalsSync());
  const [dietLogs, setDietLogs] = useState<DietLogsMap>(() => loadDietLogsSync());
  const [dietFavorites, setDietFavorites] = useState<DietFavorites>(() => loadDietFavoritesSync());
  const [appLanguage, setAppLanguage] = useState<AppLocale>(() => loadAppLanguageSync());
  const needsBodyProfileBadge = !hasCoreBodyProfile(bodyProfile);
  const [bodyProfileSheetOpen, setBodyProfileSheetOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [dietOpen, setDietOpen] = useState(false);
  const [bodyTypeOpen, setBodyTypeOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const [lawsOpen, setLawsOpen] = useState(false);
  const [safetyLawsOpen, setSafetyLawsOpen] = useState(false);
  const [appTourOpen, setAppTourOpen] = useState(false);
  const [backupInitialSubTab, setBackupInitialSubTab] = useState<'profile' | 'backup'>('backup');
  const [overviewPace, setOverviewPace] = useState<WorkoutPace>('normal');
  const [overviewCurtain, setOverviewCurtain] = useState<
    | { kind: 'guide'; guide: SavedWorkoutGuide }
    | { kind: 'plan'; routine: WeeklyRoutine; day: WeeklyRoutineDay }
    | null
  >(null);
  const [revealedGuideSignal, setRevealedGuideSignal] = useState<{
    guide: SavedWorkoutGuide;
    seq: number;
  } | null>(null);
  const revealSeqRef = useRef(0);

  const [toast, setToast] = useState<ToastData | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Ask-once name setup & fresh-open Swipe-Up Launch Curtain
  const [introMounted, setIntroMounted] = useState(true);
  const [appRevealed, setAppRevealed] = useState(false);

  // Subtle offline Web Audio sound effects (default ON, persisted separately)
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(() =>
    typeof state.settings.soundEnabled === 'boolean'
      ? state.settings.soundEnabled
      : isSoundEnabled()
  );

  useEffect(() => {
    initOverlayStack();
    return installAudioUnlock();
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabledState((prev) => {
      const next = !prev;
      setSoundEnabled(next);
      setState((cur) => ({
        ...cur,
        settings: { ...cur.settings, soundEnabled: next },
      }));
      return next;
    });
  }, []);

  // Hydrate from IndexedDB if localStorage was evicted
  useEffect(() => {
    let active = true;
    void readStateFromIDB().then((idbState) => {
      if (!active || !idbState) return;
      setState((prev) => {
        if (prev.logs.length === 0 && idbState.logs.length > 0) {
          saveStateSync(idbState);
          return idbState;
        }
        return prev;
      });
    });
    void readSessionsFromIDB().then((idbSessions) => {
      if (!active || !idbSessions) return;
      setWorkoutSessions((prev) => {
        if (prev.length === 0 && idbSessions.length > 0) {
          saveSessionsSync(idbSessions);
          return idbSessions;
        }
        return prev;
      });
    });
    return () => {
      active = false;
    };
  }, []);

  // Persist quick logs/settings and saved live sessions
  useEffect(() => {
    saveStateSync(state);
  }, [state]);

  useEffect(() => {
    saveSessionsSync(workoutSessions);
  }, [workoutSessions]);

  useEffect(() => {
    saveSavedGuidesSync(savedGuides);
  }, [savedGuides]);

  useEffect(() => {
    saveWeeklyRoutinesSync(weeklyRoutines);
  }, [weeklyRoutines]);

  useEffect(() => {
    saveActiveRoutineIdSync(activeRoutineId);
  }, [activeRoutineId]);

  useEffect(() => {
    saveBodyProfileSync(bodyProfile);
  }, [bodyProfile]);

  useEffect(() => {
    saveDietGoalsSync(dietGoals);
  }, [dietGoals]);

  useEffect(() => {
    saveDietLogsSync(dietLogs);
  }, [dietLogs]);

  useEffect(() => {
    saveDietFavoritesSync(dietFavorites);
  }, [dietFavorites]);

  useEffect(() => {
    saveAppLanguageSync(appLanguage);
  }, [appLanguage]);

  // Debounced draft persistence (250ms on rapid typing, instant flush on discrete actions/pagehide)
  const draftTimerRef = useRef<number | null>(null);
  const latestDraftRef = useRef<ActiveWorkoutSession | null>(activeDraft);
  latestDraftRef.current = activeDraft;

  const updateActiveDraft = useCallback((next: ActiveWorkoutSession | null, flushNow = false) => {
    setActiveDraft(next);
    latestDraftRef.current = next;
    if (draftTimerRef.current) {
      window.clearTimeout(draftTimerRef.current);
      draftTimerRef.current = null;
    }
    if (flushNow || next === null) {
      saveActiveSessionDraft(next);
    } else {
      draftTimerRef.current = window.setTimeout(() => {
        saveActiveSessionDraft(latestDraftRef.current);
        draftTimerRef.current = null;
      }, 250);
    }
  }, []);

  // Flush draft & pause SVG animations when tab/app goes into background
  useEffect(() => {
    const onVisibilityChange = () => {
      document.documentElement.classList.toggle('page-hidden', document.hidden);
      if (document.hidden && draftTimerRef.current) {
        window.clearTimeout(draftTimerRef.current);
        draftTimerRef.current = null;
        saveActiveSessionDraft(latestDraftRef.current);
      }
    };
    const onPageHide = () => {
      if (draftTimerRef.current) {
        window.clearTimeout(draftTimerRef.current);
        draftTimerRef.current = null;
      }
      saveActiveSessionDraft(latestDraftRef.current);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, []);

  // Apply TRUE Light / Dark mode class, colorScheme, and Android status bar theme-color
  useEffect(() => {
    const isDark = state.settings.theme === 'dark';
    const root = document.documentElement;
    root.classList.toggle('dark', isDark);
    root.style.colorScheme = isDark ? 'dark' : 'light';
    if (introMounted && !appRevealed) return;
    const meta = document.getElementById('meta-theme-color');
    if (meta) {
      meta.setAttribute('content', isDark ? '#141821' : '#FFFFFF');
    }
  }, [state.settings.theme, introMounted, appRevealed]);

  const showToast = useCallback((next: Omit<ToastData, 'id'>, durationMs = 4200) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ ...next, id: createId() });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, durationMs);
  }, []);

  const allExercises = useMemo(() => {
    const usageMap = computeUsageMap(state.logs);
    const combine = (ex: Exercise): Exercise => {
      const ov = state.exerciseOverrides[ex.id];
      const u = usageMap.get(ex.id);
      return {
        ...ex,
        gifUrl: ov?.gifUrl ?? ex.gifUrl,
        usageCount: u?.count ?? ov?.usageCount ?? 0,
        lastLoggedAt: u?.last ?? ov?.lastLoggedAt ?? null,
      };
    };
    return [...SEEDED_EXERCISES.map(combine), ...state.customExercises.map(combine)];
  }, [state.customExercises, state.exerciseOverrides, state.logs]);

  const exerciseMap = useMemo(() => new Map(allExercises.map((e) => [e.id, e])), [allExercises]);

  const currentMonthKey = useMemo(() => getMonthKey(new Date()), []);
  const monthlyRecap = useMemo(
    () => buildMonthlyRecap(currentMonthKey, state.logs, allExercises),
    [currentMonthKey, state.logs, allExercises]
  );

  useEffect(() => {
    if (introMounted || autoRewardCheckedRef.current) return;
    const prevKey = monthlyRecap.prevMonth.monthKey;
    if (monthlyRecap.prevMonth.sets > 0 && state.settings.lastSeenRewardMonth !== prevKey) {
      autoRewardCheckedRef.current = true;
      const t = window.setTimeout(() => setRewardModalOpen(true), 450);
      return () => window.clearTimeout(t);
    }
  }, [introMounted, monthlyRecap.prevMonth.monthKey, monthlyRecap.prevMonth.sets, state.settings.lastSeenRewardMonth]);

  const closeRewardModal = () => {
    setRewardModalOpen(false);
    const prevKey = monthlyRecap.prevMonth.monthKey;
    if (monthlyRecap.prevMonth.sets > 0 && state.settings.lastSeenRewardMonth !== prevKey) {
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, lastSeenRewardMonth: prevKey },
      }));
    }
  };

  const showBackupReminder = useMemo(() => {
    if (state.logs.length === 0 && workoutSessions.length === 0) return false;
    const dismissedDays = daysSince(state.settings.backupReminderDismissedAt);
    if (dismissedDays !== null && dismissedDays < 3) return false;
    const lastBackup = state.settings.lastBackupAt;
    if (!lastBackup) return state.logs.length + workoutSessions.length >= 3;
    const elapsedDays = daysSince(lastBackup) ?? 0;
    const hasNew =
      state.logs.some((l) => l.timestamp > lastBackup) ||
      workoutSessions.some((s) => s.endTime > lastBackup);
    return elapsedDays >= 7 && hasNew;
  }, [state.logs, workoutSessions, state.settings.lastBackupAt, state.settings.backupReminderDismissedAt]);

  const saveWorkoutSet = useCallback(
    (data: {
      exerciseId: string;
      date: string;
      weight: number;
      unit: WeightUnit;
      reps: number;
      isBodyweight: boolean;
      editingLogId?: string;
      keepOpen: boolean;
    }) => {
      const ex = exerciseMap.get(data.exerciseId);
      const nowIso = new Date().toISOString();
      const createdLogId = data.editingLogId ?? createId();
      let isPR = false;

      setState((prev) => {
        const priorWeighted = prev.logs.filter(
          (l) =>
            l.exerciseId === data.exerciseId &&
            l.id !== data.editingLogId &&
            !l.isBodyweight &&
            l.weight > 0
        );
        if (!data.isBodyweight && data.weight > 0 && priorWeighted.length > 0) {
          const prevBest = Math.max(
            ...priorWeighted.map((l) =>
              l.unit === data.unit
                ? l.weight
                : l.unit === 'lbs'
                ? l.weight * 0.453592
                : l.weight * 2.20462
            )
          );
          if (data.weight > prevBest + 0.01) isPR = true;
        }

        const nextLogs = data.editingLogId
          ? prev.logs.map((l) =>
              l.id === data.editingLogId
                ? {
                    ...l,
                    exerciseId: data.exerciseId,
                    date: data.date,
                    weight: data.isBodyweight ? 0 : data.weight,
                    unit: data.unit,
                    reps: data.reps,
                    isBodyweight: data.isBodyweight,
                    isPR,
                  }
                : l
            )
          : [
              {
                id: createdLogId,
                exerciseId: data.exerciseId,
                date: data.date,
                timestamp: nowIso,
                weight: data.isBodyweight ? 0 : data.weight,
                unit: data.unit,
                reps: data.reps,
                isBodyweight: data.isBodyweight,
                isPR,
              },
              ...prev.logs,
            ];

        const usageMap = computeUsageMap(nextLogs);
        const info = usageMap.get(data.exerciseId);
        const prevOv = prev.exerciseOverrides[data.exerciseId] ?? { usageCount: 0, lastLoggedAt: null };

        return {
          ...prev,
          logs: nextLogs,
          exerciseOverrides: {
            ...prev.exerciseOverrides,
            [data.exerciseId]: {
              ...prevOv,
              usageCount: info?.count ?? prevOv.usageCount + 1,
              lastLoggedAt: info?.last ?? nowIso,
            },
          },
          settings: { ...prev.settings, defaultUnit: data.unit },
        };
      });

      if (isPR) {
        playSoftConfirm();
      } else {
        playSoftTick();
      }

      const weightLabel =
        data.isBodyweight || data.weight === 0 ? 'Bodyweight' : `${data.weight} ${data.unit}`;

      showToast({
        title: data.editingLogId
          ? `Updated: ${ex?.name ?? 'Set'}`
          : `${ex?.name ?? 'Set'} — ${weightLabel} × ${data.reps}`,
        subtitle: isPR ? 'Personal record beaten!' : formatFriendlyDate(data.date),
        tone: 'success',
        isPR,
        logId: createdLogId,
        canUndo: !data.editingLogId,
        canEdit: true,
      });

      if (!data.keepOpen) {
        setLoggerOpen(false);
        setEditingLog(null);
        setLoggerPrefill({});
      }
    },
    [exerciseMap, showToast]
  );

  const handleDeleteLog = useCallback(
    (logId: string) => {
      const removed = state.logs.find((l) => l.id === logId);
      setState((prev) => {
        const nextLogs = prev.logs.filter((l) => l.id !== logId);
        const nextOverrides = { ...prev.exerciseOverrides };
        if (removed) {
          const usage = computeUsageMap(nextLogs).get(removed.exerciseId);
          const prevOv = nextOverrides[removed.exerciseId];
          nextOverrides[removed.exerciseId] = {
            gifUrl: prevOv?.gifUrl,
            usageCount: usage?.count ?? 0,
            lastLoggedAt: usage?.last ?? null,
          };
        }
        return { ...prev, logs: nextLogs, exerciseOverrides: nextOverrides };
      });
      setToast(null);
      if (removed) {
        showToast({ title: 'Set removed', subtitle: exerciseMap.get(removed.exerciseId)?.name, tone: 'info' }, 2400);
      }
    },
    [state.logs, exerciseMap, showToast]
  );

  const handleDuplicateLog = useCallback(
    (log: WorkoutLog) => {
      saveWorkoutSet({
        exerciseId: log.exerciseId,
        date: log.date,
        weight: log.weight,
        unit: log.unit,
        reps: log.reps,
        isBodyweight: Boolean(log.isBodyweight || log.weight === 0),
        keepOpen: false,
      });
    },
    [saveWorkoutSet]
  );

  const handleEditLogById = useCallback(
    (logId: string) => {
      const target = state.logs.find((l) => l.id === logId);
      if (!target) return;
      setToast(null);
      setEditingLog(target);
      setLoggerExerciseId(target.exerciseId);
      setLoggerDate(target.date);
      setLoggerMode('log');
      setLoggerPrefill({});
      setLoggerOpen(true);
    },
    [state.logs]
  );

  const handleVoiceTranscript = useCallback(
    (transcript: string) => {
      setVoiceOpen(false);
      const parsed = parseVoiceCommand(transcript, allExercises, state.settings.defaultUnit);
      if (parsed.confidence === 'high' && parsed.matchedExercise && parsed.reps !== null && parsed.weight !== null) {
        saveWorkoutSet({
          exerciseId: parsed.matchedExercise.id,
          date: getTodayStr(),
          weight: parsed.weight,
          unit: parsed.unit,
          reps: parsed.reps,
          isBodyweight: parsed.isBodyweight,
          keepOpen: false,
        });
        return;
      }
      setEditingLog(null);
      setLoggerExerciseId(parsed.matchedExercise?.id ?? allExercises[0]?.id ?? null);
      setLoggerDate(getTodayStr());
      setLoggerMode('log');
      setLoggerPrefill({
        weight: parsed.weight,
        unit: parsed.unit,
        reps: parsed.reps,
        isBodyweight: parsed.isBodyweight,
        voiceNote: `Heard “${transcript}” — ${parsed.reason}`,
      });
      setLoggerOpen(true);
    },
    [allExercises, state.settings.defaultUnit, saveWorkoutSet]
  );

  const openQuickLoggerForExercise = (exercise: Exercise, mode: 'log' | 'history' = 'log') => {
    setEditingLog(null);
    setLoggerExerciseId(exercise.id);
    setLoggerDate(getTodayStr());
    setLoggerMode(mode);
    setLoggerPrefill({});
    setLoggerOpen(true);
  };

  const openQuickLoggerForDate = (dateStr: string) => {
    setEditingLog(null);
    setLoggerExerciseId(null);
    setLoggerDate(dateStr);
    setLoggerMode('log');
    setLoggerPrefill({});
    setLoggerOpen(true);
  };

  const handleRestoreMerge = (payload: BackupPayload) => {
    setState((prev) => {
      const merged = applyBackupMerge(prev, payload);
      if (merged.settings.userName) saveUserNameDirect(merged.settings.userName);
      return merged;
    });
    if (payload.workoutSessions && payload.workoutSessions.length > 0) {
      setWorkoutSessions((prev) => mergeWorkoutSessions(prev, payload.workoutSessions));
    }
    if (payload.savedWorkoutGuides && payload.savedWorkoutGuides.length > 0) {
      setSavedGuides((prev) => mergeSavedGuides(prev, payload.savedWorkoutGuides));
    }
    if (payload.weeklyRoutines && payload.weeklyRoutines.length > 0 || payload.fixedWeeklyRoutineOverride) {
      setWeeklyRoutines((prev) =>
        mergeWeeklyRoutines(prev, payload.weeklyRoutines ?? [], payload.fixedWeeklyRoutineOverride)
      );
    }
    if (payload.bodyProfile) {
      const inc = payload.bodyProfile;
      setBodyProfile((prev) => {
        const merged: BodyProfile = {
          weightKg: prev.weightKg ?? inc.weightKg ?? null,
          weightUnit: prev.weightKg !== null ? prev.weightUnit : inc.weightUnit ?? prev.weightUnit,
          heightCm: prev.heightCm ?? inc.heightCm ?? null,
          heightUnit: prev.heightCm !== null ? prev.heightUnit : inc.heightUnit ?? prev.heightUnit,
          age: prev.age ?? inc.age ?? null,
          sex: prev.sex ?? inc.sex ?? null,
          bodyFatPct: prev.bodyFatPct ?? inc.bodyFatPct ?? null,
          bodyType: prev.bodyType ?? inc.bodyType ?? null,
        };
        if (hasCoreBodyProfile(merged)) markOnboardingDoneV2();
        return merged;
      });
    }
    if (payload.dietGoals) {
      setDietGoals((prev) => ({
        ...prev,
        ...payload.dietGoals,
        customTargetKcal: prev.customTargetKcal ?? payload.dietGoals?.customTargetKcal ?? null,
      }));
    }
    if (payload.dietLogs) {
      setDietLogs((prev) => mergeDietLogs(prev, payload.dietLogs ?? {}));
    }
    if (payload.dietFavorites) {
      setDietFavorites((prev) => mergeDietFavorites(prev, payload.dietFavorites!));
    }
    if (payload.appLanguage) {
      setAppLanguage(payload.appLanguage);
    }
  };

  const handleRestoreReplace = (payload: BackupPayload) => {
    const replaced = applyBackupReplace(payload);
    if (replaced.settings.userName) saveUserNameDirect(replaced.settings.userName);
    setState(replaced);
    if (Array.isArray(payload.workoutSessions)) {
      setWorkoutSessions(
        [...payload.workoutSessions].sort((a, b) => b.startTime.localeCompare(a.startTime))
      );
    }
    if (Array.isArray(payload.savedWorkoutGuides)) {
      setSavedGuides(
        [...payload.savedWorkoutGuides].sort((a, b) => b.lastViewedAt.localeCompare(a.lastViewedAt))
      );
    }
    if (Array.isArray(payload.weeklyRoutines) || payload.fixedWeeklyRoutineOverride) {
      setWeeklyRoutines(
        ensureBuiltinRoutine(payload.weeklyRoutines ?? [], payload.fixedWeeklyRoutineOverride)
      );
      if (payload.activeWeeklyRoutineId) setActiveRoutineId(payload.activeWeeklyRoutineId);
    }
    if (payload.bodyProfile) {
      setBodyProfile(payload.bodyProfile);
      if (hasCoreBodyProfile(payload.bodyProfile)) markOnboardingDoneV2();
    }
    if (payload.dietGoals) setDietGoals(payload.dietGoals);
    if (payload.dietLogs) setDietLogs(payload.dietLogs);
    if (payload.dietFavorites) setDietFavorites(payload.dietFavorites);
    if (payload.appLanguage) setAppLanguage(payload.appLanguage);
  };

  const handleSaveRoutine = useCallback((routine: WeeklyRoutine) => {
    const isFixed = routine.isFixed || routine.id === BUILTIN_ROUTINE_ID;
    const normalized: WeeklyRoutine = isFixed
      ? { ...routine, id: BUILTIN_ROUTINE_ID, isFixed: true }
      : { ...routine, isFixed: false };

    setWeeklyRoutines((prev) => {
      if (isFixed) {
        const customs = prev.filter((r) => !r.isFixed && r.id !== BUILTIN_ROUTINE_ID);
        return [normalized, ...customs];
      }
      const exists = prev.some((r) => r.id === normalized.id);
      const next = exists
        ? prev.map((r) => (r.id === normalized.id ? normalized : r))
        : [...prev, normalized];
      return ensureBuiltinRoutine(
        next,
        prev.find((r) => r.id === BUILTIN_ROUTINE_ID) ?? null
      );
    });
    showToast({ title: `Saved ${normalized.name}`, tone: 'success' }, 2200);
  }, [showToast]);

  const handleResetFixedRoutine = useCallback(() => {
    saveFixedRoutineOverrideSync(null);
    const freshOriginal = cloneOriginalFixedRoutine();
    setWeeklyRoutines((prev) => {
      const customs = prev.filter((r) => !r.isFixed && r.id !== BUILTIN_ROUTINE_ID);
      return [freshOriginal, ...customs];
    });
    setActiveRoutineId(BUILTIN_ROUTINE_ID);
    showToast({ title: 'Fixed routine restored to original', tone: 'success' }, 2600);
  }, [showToast]);

  const handleDeleteRoutine = useCallback((id: string) => {
    if (id === BUILTIN_ROUTINE_ID) return;
    setWeeklyRoutines((prev) =>
      ensureBuiltinRoutine(
        prev.filter((r) => r.id !== id),
        prev.find((r) => r.id === BUILTIN_ROUTINE_ID) ?? null
      )
    );
    setActiveRoutineId((cur) => (cur === id ? BUILTIN_ROUTINE_ID : cur));
    showToast({ title: 'Routine deleted', tone: 'info' }, 2200);
  }, [showToast]);

  const handleStartPlanDayInSession = useCallback(
    (routine: WeeklyRoutine, day: WeeklyRoutineDay) => {
      const now = new Date();
      const preloaded: SessionExercise[] = [];
      for (const item of day.exercises) {
        const ex = exerciseMap.get(item.exerciseId);
        if (!ex) continue;
        const setsCount = Math.max(1, Math.min(10, item.sets));
        preloaded.push({
          id: createId(),
          exerciseId: ex.id,
          name: ex.name,
          muscleGroup: ex.muscleGroup,
          animationKey: ex.animationKey,
          gifUrl: ex.gifUrl,
          sets: Array.from({ length: setsCount }, (_, i) => ({
            id: createId(),
            setNumber: i + 1,
            reps: null,
            weight: null,
            weightUnit: state.settings.defaultUnit,
            completed: false,
            completedAt: null,
            label: item.isFinisher ? item.repNote || '1 Set to Failure' : undefined,
          })),
        });
      }
      const draft: ActiveWorkoutSession = {
        id: createId(),
        title: `${day.title}`,
        date: getTodayStr(),
        startTime: now.toISOString(),
        startTimeDisplay: formatTimeDisplay(now),
        exercises: preloaded,
        note: `${routine.name} · ${day.dayLabel}`,
      };
      updateActiveDraft(draft, true);
      setActiveTab('session');
      showToast(
        {
          title: `Loaded ${day.title}`,
          subtitle: `${preloaded.length} exercises ready in Live Session`,
          tone: 'info',
        },
        3000
      );
    },
    [exerciseMap, state.settings.defaultUnit, updateActiveDraft, showToast]
  );

  const handleSaveGuide = useCallback((guide: SavedWorkoutGuide) => {
    setSavedGuides((prev) => {
      const existing = prev.find((g) => g.key === guide.key);
      const shouldReplace =
        existing && (guide.engineVersion ?? 0) > (existing.engineVersion ?? 0);
      const next = existing
        ? prev.map((g) =>
            g.key === guide.key
              ? shouldReplace
                ? guide
                : { ...existing, lastViewedAt: guide.lastViewedAt }
              : g
          )
        : [guide, ...prev];
      return next.sort((a, b) => b.lastViewedAt.localeCompare(a.lastViewedAt));
    });
  }, []);

  const handleDeleteGuide = useCallback((key: string) => {
    setSavedGuides((prev) => prev.filter((g) => g.key !== key));
  }, []);

  const handleStartGuideInSession = useCallback(
    (guide: SavedWorkoutGuide) => {
      const now = new Date();
      const preloaded: SessionExercise[] = [];
      for (const entry of guide.entries) {
        const ex = exerciseMap.get(entry.exerciseId);
        if (!ex) continue;
        const setsCount = Math.max(1, Math.min(8, entry.sets));
        preloaded.push({
          id: createId(),
          exerciseId: ex.id,
          name: ex.name,
          muscleGroup: ex.muscleGroup,
          animationKey: ex.animationKey,
          gifUrl: ex.gifUrl,
          sets: Array.from({ length: setsCount }, (_, i) => ({
            id: createId(),
            setNumber: i + 1,
            reps: null,
            weight: null,
            weightUnit: state.settings.defaultUnit,
            completed: false,
            completedAt: null,
            tag: entry.setTags?.[i],
            label:
              guide.focus === 'fat_loss' && entry.workSeconds
                ? entry.repCue
                  ? `Rd ${i + 1} · ${entry.workSeconds}s · ${entry.repCue}`
                  : `Rd ${i + 1} · ${entry.workSeconds}s work`
                : entry.repCue,
          })),
        });
      }
      const modeLabel =
        guide.location === 'home_bodyweight'
          ? 'Bodyweight'
          : guide.location === 'home_dumbbells'
          ? 'Dumbbells'
          : guide.location === 'home'
          ? 'Home'
          : 'Gym';
      const noteParts = [
        modeLabel,
        guide.level,
        guide.intensity,
        guide.focus === 'strength'
          ? 'Strength'
          : guide.focus === 'muscle'
          ? 'Muscle'
          : guide.focus === 'fat_loss'
          ? `Fat Loss${guide.circuitMeta ? ` · ${guide.circuitMeta.rounds} rds (${guide.circuitMeta.workSec}s/${guide.circuitMeta.restSec}s)` : ''}`
          : null,
      ].filter(Boolean);
      const draft: ActiveWorkoutSession = {
        id: createId(),
        title: guide.title,
        date: getTodayStr(),
        startTime: now.toISOString(),
        startTimeDisplay: formatTimeDisplay(now),
        exercises: preloaded,
        note: noteParts.join(' · '),
      };
      updateActiveDraft(draft, true);
      setActiveTab('session');
      showToast(
        {
          title: `Loaded ${guide.title}`,
          subtitle:
            guide.focus === 'fat_loss' && guide.circuitMeta
              ? `${preloaded.length} ex · ${guide.circuitMeta.rounds} rounds ready in Live Session`
              : `${preloaded.length} exercises ready in Live Session`,
          tone: 'info',
        },
        2800
      );
    },
    [exerciseMap, state.settings.defaultUnit, updateActiveDraft, showToast]
  );

  const saveUserName = useCallback((name: string) => {
    const cleaned = name.trim();
    if (!cleaned) return;
    saveUserNameDirect(cleaned);
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, userName: cleaned },
    }));
  }, []);

  const toggleVoiceLang = () =>
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        voiceLang: prev.settings.voiceLang === 'hi-IN' ? 'en-IN' : 'hi-IN',
      },
    }));

  const overviewMeta = useMemo(() => {
    if (!overviewCurtain) return null;
    if (overviewCurtain.kind === 'guide') {
      const g = overviewCurtain.guide;
      const summary = calculateWorkoutSummary(
        guideEntriesToSummaryInputs(g.entries, exerciseMap),
        bodyProfile,
        {
          intensity: g.intensity,
          focus: g.focus,
          level: g.level,
          pace: overviewPace,
          circuitMeta: g.circuitMeta,
          mode: g.location,
          exerciseMap,
          logs: state.logs,
        }
      );
      const eyebrowParts = [
        getGuideModeLabel(g.location),
        getGuideIntensityLabel(g.intensity),
        getGuideFocusLabel(g.focus),
      ].filter(Boolean);
      return {
        eyebrow: eyebrowParts.join(' · ') || 'Workout Guide',
        title: g.title,
        actionLabel: g.focus === 'fat_loss' ? 'Swipe up to view circuit' : 'Swipe up to view exercises',
        summary,
      };
    }
    const { routine, day } = overviewCurtain;
    const summary = calculateWorkoutSummary(
      planExercisesToSummaryInputs(day.exercises, exerciseMap),
      bodyProfile,
      {
        intensity: 'medium',
        pace: overviewPace,
        mode: routine.mode,
        exerciseMap,
        logs: state.logs,
      }
    );
    return {
      eyebrow: `${routine.name} · ${day.shortLabel}`,
      title: day.title,
      actionLabel: 'Swipe up to start workout',
      summary,
    };
  }, [overviewCurtain, exerciseMap, bodyProfile, overviewPace, state.logs]);

  const handleRevealOverview = useCallback(() => {
    const current = overviewCurtain;
    setOverviewCurtain(null);
    if (!current) return;
    if (current.kind === 'guide') {
      revealSeqRef.current += 1;
      setRevealedGuideSignal({ guide: current.guide, seq: revealSeqRef.current });
      setActiveTab('guide');
    } else {
      handleStartPlanDayInSession(current.routine, current.day);
    }
  }, [overviewCurtain, handleStartPlanDayInSession]);

  const anyOverlayOpen =
    introMounted ||
    loggerOpen ||
    voiceOpen ||
    rewardModalOpen ||
    exerciseModalOpen ||
    bodyProfileSheetOpen ||
    moreMenuOpen ||
    dietOpen ||
    bodyTypeOpen ||
    languageOpen ||
    lawsOpen ||
    safetyLawsOpen ||
    appTourOpen ||
    Boolean(overviewCurtain);
  useAutoHideBars(anyOverlayOpen);

  const todayDietSummary = useMemo(() => {
    const todayKey = getTodayStr();
    const day = dietLogs[todayKey];
    const kcal = day
      ? Math.round(day.items.reduce((sum, it) => sum + resolveLoggedItemMacros(it).kcal, 0))
      : 0;
    const targets = computeDietTargets(bodyProfile, dietGoals);
    return {
      kcal,
      targetKcal: targets.targetKcal,
      hasItems: Boolean(day && day.items.length > 0),
    };
  }, [dietLogs, bodyProfile, dietGoals]);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  }, []);

  return (
    <I18nProvider externalLocale={appLanguage} onLocaleChange={setAppLanguage}>
    <HeaderGuideProvider onOpenAppGuide={() => setAppTourOpen(true)}>
    <MotionConfig reducedMotion="user">
      <div id="app-shell">
      <div
        className="app-shell overflow-x-clip"
        style={
          !appRevealed && introMounted
            ? { opacity: 0, pointerEvents: 'none' }
            : undefined
        }
      >
        {/* Crisp zero-scale, zero-lag tab view with lightweight CSS transition */}
        <div key={activeTab} className="min-h-[100dvh] animate-tab-switch">
          {activeTab === 'workouts' && (
            <HomeTab
              exercises={allExercises}
              logs={state.logs}
              theme={state.settings.theme}
              onToggleTheme={toggleTheme}
              onOpenVoice={() => setVoiceOpen(true)}
              onQuickLog={(ex) => openQuickLoggerForExercise(ex, 'log')}
              onOpenExerciseModal={(ex) => {
                setEditingExercise(ex ?? null);
                setExerciseModalOpen(true);
              }}
              onJumpToProgress={() => setActiveTab('progress')}
              onOpenBackup={() => {
                setBackupInitialSubTab(needsBodyProfileBadge ? 'profile' : 'backup');
                setActiveTab('backup');
              }}
              onOpenMoreMenu={() => setMoreMenuOpen(true)}
              showBackupReminder={showBackupReminder}
              needsBodyProfileBadge={needsBodyProfileBadge}
            />
          )}

          {activeTab === 'session' && (
            <SessionTab
              exercises={allExercises}
              sessions={workoutSessions}
              activeDraft={activeDraft}
              bodyProfile={bodyProfile}
              theme={state.settings.theme}
              defaultUnit={state.settings.defaultUnit}
              onToggleTheme={toggleTheme}
              onOpenMoreMenu={() => setMoreMenuOpen(true)}
              needsBodyProfileBadge={needsBodyProfileBadge}
              onUpdateDraft={updateActiveDraft}
              onSaveSession={(session) => {
                setWorkoutSessions((prev) =>
                  [session, ...prev.filter((s) => s.id !== session.id)].sort((a, b) =>
                    b.startTime.localeCompare(a.startTime)
                  )
                );
                showToast({
                  title: `Session saved: ${session.title}`,
                  subtitle: `${session.summary.completedSets} sets done`,
                  tone: 'success',
                });
              }}
              onUpdateSavedSession={(updated) => {
                setWorkoutSessions((prev) =>
                  prev
                    .map((s) => (s.id === updated.id ? updated : s))
                    .sort((a, b) => b.startTime.localeCompare(a.startTime))
                );
              }}
              onDeleteSavedSession={(sessionId) => {
                setWorkoutSessions((prev) => prev.filter((s) => s.id !== sessionId));
                showToast({ title: 'Session deleted', tone: 'info' }, 2400);
              }}
              onOpenCustomExercise={() => {
                setEditingExercise(null);
                setExerciseModalOpen(true);
              }}
            />
          )}

          {activeTab === 'plan' && (
            <PlanTab
              exercises={allExercises}
              routines={weeklyRoutines}
              activeRoutineId={activeRoutineId}
              theme={state.settings.theme}
              onToggleTheme={toggleTheme}
              onOpenMoreMenu={() => setMoreMenuOpen(true)}
              needsBodyProfileBadge={needsBodyProfileBadge}
              onSelectRoutine={setActiveRoutineId}
              onSaveRoutine={handleSaveRoutine}
              onDeleteRoutine={handleDeleteRoutine}
              onResetFixedRoutine={handleResetFixedRoutine}
              onOpenExerciseDetail={(ex) => openQuickLoggerForExercise(ex, 'history')}
              onStartDayInSession={(routine, day) => {
                setOverviewCurtain({ kind: 'plan', routine, day });
              }}
              onNotify={(title, subtitle, tone) => showToast({ title, subtitle, tone: tone ?? 'info' })}
            />
          )}

          {activeTab === 'guide' && (
            <GuideTab
              exercises={allExercises}
              savedGuides={savedGuides}
              bodyProfile={bodyProfile}
              theme={state.settings.theme}
              revealedGuideSignal={revealedGuideSignal}
              onToggleTheme={toggleTheme}
              onOpenMoreMenu={() => setMoreMenuOpen(true)}
              needsBodyProfileBadge={needsBodyProfileBadge}
              onSaveGuide={handleSaveGuide}
              onDeleteGuide={handleDeleteGuide}
              onOpenExerciseDetail={(ex) => openQuickLoggerForExercise(ex, 'history')}
              onQuickLogExercise={(ex) => openQuickLoggerForExercise(ex, 'log')}
              onStartInSession={handleStartGuideInSession}
              onOpenBodyProfile={() => setBodyProfileSheetOpen(true)}
              onOpenBodyType={() => setBodyTypeOpen(true)}
              onOpenDiet={() => setDietOpen(true)}
              onOpenLaws={() => setLawsOpen(true)}
              onShowGuideOverview={(guide) => {
                setOverviewCurtain({ kind: 'guide', guide });
              }}
            />
          )}

          {activeTab === 'progress' && (
            <ProgressTab
              exercises={allExercises}
              logs={state.logs}
              theme={state.settings.theme}
              onToggleTheme={toggleTheme}
              onOpenMoreMenu={() => setMoreMenuOpen(true)}
              needsBodyProfileBadge={needsBodyProfileBadge}
              onOpenExerciseHistory={(ex) => openQuickLoggerForExercise(ex, 'history')}
              onEditLog={(log) => {
                setEditingLog(log);
                setLoggerExerciseId(log.exerciseId);
                setLoggerDate(log.date);
                setLoggerMode('log');
                setLoggerPrefill({});
                setLoggerOpen(true);
              }}
              onDeleteLog={handleDeleteLog}
            />
          )}

          {activeTab === 'calendar' && (
            <CalendarTab
              exercises={allExercises}
              logs={state.logs}
              theme={state.settings.theme}
              selectedDate={selectedDate}
              monthlyRecap={monthlyRecap}
              onToggleTheme={toggleTheme}
              onOpenMoreMenu={() => setMoreMenuOpen(true)}
              needsBodyProfileBadge={needsBodyProfileBadge}
              onSelectDate={setSelectedDate}
              onAddWorkoutForDate={openQuickLoggerForDate}
              onOpenVoice={() => setVoiceOpen(true)}
              onOpenMonthlyReward={() => setRewardModalOpen(true)}
              onEditLog={(log) => {
                setEditingLog(log);
                setLoggerExerciseId(log.exerciseId);
                setLoggerDate(log.date);
                setLoggerMode('log');
                setLoggerPrefill({});
                setLoggerOpen(true);
              }}
              onDuplicateLog={handleDuplicateLog}
              onDeleteLog={handleDeleteLog}
            />
          )}

          {activeTab === 'backup' && (
            <BackupTab
              state={state}
              workoutSessions={workoutSessions}
              savedWorkoutGuides={savedGuides}
              weeklyRoutines={weeklyRoutines}
              activeWeeklyRoutineId={activeRoutineId}
              bodyProfile={bodyProfile}
              dietGoals={dietGoals}
              dietLogs={dietLogs}
              dietFavorites={dietFavorites}
              appLanguage={appLanguage}
              initialSubTab={backupInitialSubTab}
              allExercises={allExercises}
              theme={state.settings.theme}
              showReminder={showBackupReminder}
              userName={state.settings.userName ?? null}
              voiceLang={state.settings.voiceLang}
              soundEnabled={soundEnabled}
              onToggleTheme={toggleTheme}
              onOpenMoreMenu={() => setMoreMenuOpen(true)}
              onOpenBodyTypeGuide={() => setBodyTypeOpen(true)}
              onToggleVoiceLang={toggleVoiceLang}
              onToggleSound={toggleSound}
              onChangeName={saveUserName}
              onSaveBodyProfile={setBodyProfile}
              onDismissReminder={() =>
                setState((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, backupReminderDismissedAt: new Date().toISOString() },
                }))
              }
              onMarkBackupDone={() =>
                setState((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, lastBackupAt: new Date().toISOString() },
                }))
              }
              onRestoreMerge={handleRestoreMerge}
              onRestoreReplace={handleRestoreReplace}
              onResetAll={() => {
                saveUserNameDirect(null);
                setState(createEmptyState());
                setWorkoutSessions([]);
                setSavedGuides([]);
                setWeeklyRoutines(ensureBuiltinRoutine([]));
                setActiveRoutineId(BUILTIN_ROUTINE_ID);
                setBodyProfile({ ...DEFAULT_BODY_PROFILE });
                setDietGoals({ ...DEFAULT_DIET_GOALS });
                setDietLogs({});
                setDietFavorites({ foodIds: [], customFoods: [] });
                updateActiveDraft(null, true);
              }}
              onNotify={(title, subtitle, tone) => showToast({ title, subtitle, tone })}
            />
          )}
        </div>
      </div>

      {/* Top Dynamic Island Floating Confirmation Toast */}
      <Toast
        toast={toast}
        onUndo={handleDeleteLog}
        onEdit={handleEditLogById}
        onDismiss={() => setToast(null)}
      />

      {/* Crisp solid 6-tab floating Dynamic Island bottom navigation bar */}
      {(appRevealed || !introMounted) && (
        <BottomNav
          activeTab={activeTab}
          onChange={setActiveTab}
          showBackupReminder={showBackupReminder}
          hasActiveSession={Boolean(activeDraft)}
        />
      )}

      <MonthlyRewardModal
        isOpen={rewardModalOpen}
        recap={monthlyRecap}
        theme={state.settings.theme}
        onClose={closeRewardModal}
      />

      <QuickLoggerSheet
        isOpen={loggerOpen}
        onClose={() => {
          setLoggerOpen(false);
          setEditingLog(null);
          setLoggerPrefill({});
        }}
        exercises={allExercises}
        logs={state.logs}
        theme={state.settings.theme}
        initialExerciseId={loggerExerciseId}
        initialDate={loggerDate}
        initialMode={loggerMode}
        initialWeight={loggerPrefill.weight}
        initialUnit={loggerPrefill.unit}
        initialReps={loggerPrefill.reps}
        initialBodyweight={loggerPrefill.isBodyweight}
        editingLog={editingLog}
        voiceNote={loggerPrefill.voiceNote}
        defaultUnit={state.settings.defaultUnit}
        weightStep={state.settings.weightStep}
        onChangeWeightStep={(step) =>
          setState((prev) => ({ ...prev, settings: { ...prev.settings, weightStep: step } }))
        }
        onEditExercise={(ex) => {
          setLoggerOpen(false);
          setEditingExercise(ex);
          setExerciseModalOpen(true);
        }}
        onSaveSet={saveWorkoutSet}
      />

      <VoiceOverlay
        isOpen={voiceOpen}
        voiceLang={state.settings.voiceLang}
        theme={state.settings.theme}
        onChangeLang={(lang) =>
          setState((prev) => ({ ...prev, settings: { ...prev.settings, voiceLang: lang } }))
        }
        onClose={() => setVoiceOpen(false)}
        onSubmitTranscript={handleVoiceTranscript}
      />

      <ExerciseModal
        isOpen={exerciseModalOpen}
        editingExercise={editingExercise}
        theme={state.settings.theme}
        onClose={() => {
          setExerciseModalOpen(false);
          setEditingExercise(null);
        }}
        onSaveCustom={(ex) => {
          setState((prev) => {
            const exists = prev.customExercises.some((c) => c.id === ex.id);
            return {
              ...prev,
              customExercises: exists
                ? prev.customExercises.map((c) => (c.id === ex.id ? ex : c))
                : [...prev.customExercises, ex],
            };
          });
          showToast(
            { title: editingExercise ? 'Exercise updated' : `Added ${ex.name}!`, tone: 'success' },
            2500
          );
        }}
        onSaveBuiltInOverride={(exerciseId, gifUrl) => {
          setState((prev) => {
            const cur = prev.exerciseOverrides[exerciseId] ?? { usageCount: 0, lastLoggedAt: null };
            return {
              ...prev,
              exerciseOverrides: {
                ...prev.exerciseOverrides,
                [exerciseId]: { ...cur, gifUrl: gifUrl || undefined },
              },
            };
          });
          showToast(
            { title: gifUrl ? 'Custom GIF saved!' : 'Reverted to cartoon SVG', tone: 'info' },
            2500
          );
        }}
        onDeleteCustom={(exerciseId) => {
          setState((prev) => ({
            ...prev,
            customExercises: prev.customExercises.filter((c) => c.id !== exerciseId),
          }));
          showToast({ title: 'Custom exercise deleted', tone: 'info' }, 2500);
        }}
      />

      </div>

      {overviewMeta && overviewCurtain && (
        <WorkoutOverviewCurtain
          isOpen
          theme={state.settings.theme}
          eyebrow={overviewMeta.eyebrow}
          title={overviewMeta.title}
          actionLabel={overviewMeta.actionLabel}
          summary={overviewMeta.summary}
          bodyProfile={bodyProfile}
          pace={overviewPace}
          onChangePace={setOverviewPace}
          onEditBodyProfile={() => setBodyProfileSheetOpen(true)}
          onReveal={handleRevealOverview}
          onClose={() => setOverviewCurtain(null)}
        />
      )}

      <BodyProfileSheet
        isOpen={bodyProfileSheetOpen}
        profile={bodyProfile}
        theme={state.settings.theme}
        onOpenBodyTypeGuide={() => setBodyTypeOpen(true)}
        onSave={(next) => {
          setBodyProfile(next);
          if (next.weightKg !== null) {
            showToast({ title: 'Body profile saved', subtitle: 'Calorie estimates updated.', tone: 'success' }, 2200);
          } else {
            showToast({ title: 'Body profile cleared', subtitle: 'Using 70 kg average reference.', tone: 'info' }, 2200);
          }
        }}
        onClose={() => setBodyProfileSheetOpen(false)}
      />

      <MoreMenuOverlay
        isOpen={moreMenuOpen}
        theme={state.settings.theme}
        bodyType={bodyProfile.bodyType}
        needsBodyProfileBadge={needsBodyProfileBadge}
        todayDietKcal={todayDietSummary.kcal}
        todayDietTargetKcal={todayDietSummary.targetKcal}
        hasDietItemsToday={todayDietSummary.hasItems}
        onClose={() => setMoreMenuOpen(false)}
        onOpenAppGuide={() => setAppTourOpen(true)}
        onOpenDiet={() => setDietOpen(true)}
        onOpenBodyType={() => setBodyTypeOpen(true)}
        onOpenLaws={() => setLawsOpen(true)}
        onOpenSafety={() => setSafetyLawsOpen(true)}
        onOpenLanguage={() => setLanguageOpen(true)}
        onOpenProfileBackup={() => {
          setBackupInitialSubTab(needsBodyProfileBadge ? 'profile' : 'backup');
          setActiveTab('backup');
        }}
        onOpenAddCustomExercise={() => {
          setEditingExercise(null);
          setExerciseModalOpen(true);
        }}
      />

      <DietTrackerOverlay
        isOpen={dietOpen}
        theme={state.settings.theme}
        bodyProfile={bodyProfile}
        dietGoals={dietGoals}
        dietLogs={dietLogs}
        dietFavorites={dietFavorites}
        onChangeGoals={setDietGoals}
        onChangeLogs={setDietLogs}
        onChangeFavorites={setDietFavorites}
        onOpenBodyProfile={() => setBodyProfileSheetOpen(true)}
        onClose={() => setDietOpen(false)}
      />

      <BodyTypeReferenceOverlay
        isOpen={bodyTypeOpen}
        selectedBodyType={bodyProfile.bodyType}
        sex={bodyProfile.sex}
        theme={state.settings.theme}
        appLocale={appLanguage}
        onSelect={(btId) => {
          setBodyProfile((prev) => ({ ...prev, bodyType: btId }));
          showToast({ title: 'Body type saved', tone: 'success' }, 2000);
        }}
        onClose={() => setBodyTypeOpen(false)}
      />

      <LanguageOverlay isOpen={languageOpen} onClose={() => setLanguageOpen(false)} />

      <AppTourOverlay
        isOpen={appTourOpen}
        onClose={() => setAppTourOpen(false)}
        onOpenLaws={() => setLawsOpen(true)}
        onOpenSafety={() => setSafetyLawsOpen(true)}
      />

      <ExerciseLawsOverlay isOpen={lawsOpen} onClose={() => setLawsOpen(false)} />

      <SafetyLawsOverlay isOpen={safetyLawsOpen} onClose={() => setSafetyLawsOpen(false)} />

      {introMounted && (
        <LaunchIntro
          savedName={state.settings.userName ?? null}
          savedProfile={bodyProfile}
          appTheme={state.settings.theme}
          onSaveOnboarding={(name, nextProfile) => {
            if (name) saveUserName(name);
            setBodyProfile(nextProfile);
          }}
          onOpenBodyTypeGuide={() => setBodyTypeOpen(true)}
          onOpenAppGuide={() => setAppTourOpen(true)}
          onStartAppReveal={() => setAppRevealed(true)}
          onComplete={() => {
            setAppRevealed(true);
            setIntroMounted(false);
          }}
        />
      )}
    </MotionConfig>
    </HeaderGuideProvider>
    </I18nProvider>
  );
}

export default App;
