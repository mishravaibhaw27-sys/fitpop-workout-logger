import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackupTab } from './components/BackupTab';
import { BottomNav } from './components/BottomNav';
import { CalendarTab } from './components/CalendarTab';
import { ExerciseModal } from './components/ExerciseModal';
import { HomeTab } from './components/HomeTab';
import { MonthlyRewardModal } from './components/MonthlyRewardModal';
import { QuickLoggerSheet } from './components/QuickLoggerSheet';
import { Toast } from './components/Toast';
import { VoiceOverlay } from './components/VoiceOverlay';
import { SEEDED_EXERCISES } from './data/exercises';
import type {
  AppTab,
  BackupPayload,
  Exercise,
  ToastData,
  WeightUnit,
  WorkoutLog,
} from './types/workout';
import { applyBackupMerge, applyBackupReplace } from './utils/backup';
import { createId, daysSince, formatFriendlyDate, getTodayStr } from './utils/date';
import { buildMonthlyRecap, getMonthKey } from './utils/monthlyRecap';
import {
  createEmptyState,
  loadStateSync,
  readStateFromIDB,
  saveStateSync,
  type PersistedState,
} from './utils/storage';
import { parseVoiceCommand } from './utils/voiceParser';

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
  const [activeTab, setActiveTab] = useState<AppTab>('workouts');
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayStr());

  // Quick Logger sheet state
  const [loggerOpen, setLoggerOpen] = useState(false);
  const [loggerExerciseId, setLoggerExerciseId] = useState<string | null>(null);
  const [loggerDate, setLoggerDate] = useState<string>(() => getTodayStr());
  const [loggerPrefill, setLoggerPrefill] = useState<{
    weight?: number | null;
    unit?: WeightUnit;
    reps?: number | null;
    isBodyweight?: boolean;
    voiceNote?: string | null;
  }>({});
  const [editingLog, setEditingLog] = useState<WorkoutLog | null>(null);

  // Voice overlay state
  const [voiceOpen, setVoiceOpen] = useState(false);

  // Monthly reward modal state
  const [rewardModalOpen, setRewardModalOpen] = useState(false);
  const autoRewardCheckedRef = useRef(false);

  // Custom exercise / GIF override modal state
  const [exerciseModalOpen, setExerciseModalOpen] = useState(false);
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null);

  // Toast notification state
  const [toast, setToast] = useState<ToastData | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Hydrate from IndexedDB if localStorage was empty/evicted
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
    return () => {
      active = false;
    };
  }, []);

  // Persist every state change immediately to localStorage + IndexedDB
  useEffect(() => {
    saveStateSync(state);
  }, [state]);

  // Apply light/dark theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.theme]);

  const showToast = useCallback((next: Omit<ToastData, 'id'>, durationMs = 4200) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ ...next, id: createId() });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, durationMs);
  }, []);

  // Merge seeded + custom exercises + overrides + computed usageCount/lastLoggedAt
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
    return [
      ...SEEDED_EXERCISES.map(combine),
      ...state.customExercises.map(combine),
    ];
  }, [state.customExercises, state.exerciseOverrides, state.logs]);

  const exerciseMap = useMemo(
    () => new Map(allExercises.map((e) => [e.id, e])),
    [allExercises]
  );

  // Build Monthly Reward Recap comparing last month vs current month
  const currentMonthKey = useMemo(() => getMonthKey(new Date()), []);
  const monthlyRecap = useMemo(
    () => buildMonthlyRecap(currentMonthKey, state.logs, allExercises),
    [currentMonthKey, state.logs, allExercises]
  );

  // Automatically show the Monthly Reward modal once when a new month starts & previous month had workouts
  useEffect(() => {
    if (autoRewardCheckedRef.current) return;
    const prevKey = monthlyRecap.prevMonth.monthKey;
    if (monthlyRecap.prevMonth.sets > 0 && state.settings.lastSeenRewardMonth !== prevKey) {
      autoRewardCheckedRef.current = true;
      const t = window.setTimeout(() => {
        setRewardModalOpen(true);
      }, 650);
      return () => window.clearTimeout(t);
    }
  }, [monthlyRecap.prevMonth.monthKey, monthlyRecap.prevMonth.sets, state.settings.lastSeenRewardMonth]);

  const closeRewardModal = () => {
    setRewardModalOpen(false);
    const prevKey = monthlyRecap.prevMonth.monthKey;
    if (monthlyRecap.prevMonth.sets > 0 && state.settings.lastSeenRewardMonth !== prevKey) {
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          lastSeenRewardMonth: prevKey,
        },
      }));
    }
  };

  // Backup reminder: 7+ days since lastBackupAt and there are sets logged after backup
  const showBackupReminder = useMemo(() => {
    if (state.logs.length === 0) return false;
    const dismissedDays = daysSince(state.settings.backupReminderDismissedAt);
    if (dismissedDays !== null && dismissedDays < 3) return false;

    const lastBackup = state.settings.lastBackupAt;
    if (!lastBackup) {
      return state.logs.length >= 3;
    }
    const elapsedDays = daysSince(lastBackup) ?? 0;
    const hasNewSetsAfterBackup = state.logs.some((l) => l.timestamp > lastBackup);
    return elapsedDays >= 7 && hasNewSetsAfterBackup;
  }, [state.logs, state.settings.lastBackupAt, state.settings.backupReminderDismissedAt]);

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
          if (data.weight > prevBest + 0.01) {
            isPR = true;
          }
        }

        let nextLogs: WorkoutLog[];
        if (data.editingLogId) {
          nextLogs = prev.logs.map((l) =>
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
          );
        } else {
          const newLog: WorkoutLog = {
            id: createdLogId,
            exerciseId: data.exerciseId,
            date: data.date,
            timestamp: nowIso,
            weight: data.isBodyweight ? 0 : data.weight,
            unit: data.unit,
            reps: data.reps,
            isBodyweight: data.isBodyweight,
            isPR,
          };
          nextLogs = [newLog, ...prev.logs];
        }

        const usageMap = computeUsageMap(nextLogs);
        const info = usageMap.get(data.exerciseId);
        const prevOv = prev.exerciseOverrides[data.exerciseId] ?? {
          usageCount: 0,
          lastLoggedAt: null,
        };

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
          settings: {
            ...prev.settings,
            defaultUnit: data.unit,
          },
        };
      });

      const weightLabel =
        data.isBodyweight || data.weight === 0
          ? 'Bodyweight'
          : `${data.weight} ${data.unit}`;

      showToast({
        title: data.editingLogId
          ? `Updated: ${ex?.name ?? 'Set'}`
          : `Added: ${ex?.name ?? 'Set'} — ${weightLabel} × ${data.reps} reps (${formatFriendlyDate(data.date)})`,
        subtitle: isPR ? 'Personal record beaten!' : undefined,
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
        showToast(
          {
            title: 'Set removed',
            subtitle: exerciseMap.get(removed.exerciseId)?.name,
            tone: 'info',
          },
          2500
        );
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

  const openQuickLoggerForExercise = (exercise: Exercise) => {
    setEditingLog(null);
    setLoggerExerciseId(exercise.id);
    setLoggerDate(getTodayStr());
    setLoggerPrefill({});
    setLoggerOpen(true);
  };

  const openQuickLoggerForDate = (dateStr: string) => {
    setEditingLog(null);
    setLoggerExerciseId(null);
    setLoggerDate(dateStr);
    setLoggerPrefill({});
    setLoggerOpen(true);
  };

  const handleRestoreMerge = (payload: BackupPayload) => {
    setState((prev) => applyBackupMerge(prev, payload));
  };

  const handleRestoreReplace = (payload: BackupPayload) => {
    setState(applyBackupReplace(payload));
  };

  const toggleVoiceLang = () =>
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        voiceLang: prev.settings.voiceLang === 'hi-IN' ? 'en-IN' : 'hi-IN',
      },
    }));

  return (
    <div className="app-shell">
      <div key={activeTab} className="animate-tab-in">
        {activeTab === 'workouts' && (
          <HomeTab
            exercises={allExercises}
            logs={state.logs}
            theme={state.settings.theme}
            voiceLang={state.settings.voiceLang}
            onToggleTheme={() =>
              setState((prev) => ({
                ...prev,
                settings: {
                  ...prev.settings,
                  theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
                },
              }))
            }
            onToggleVoiceLang={toggleVoiceLang}
            onOpenVoice={() => setVoiceOpen(true)}
            onQuickLog={openQuickLoggerForExercise}
            onOpenExerciseModal={(ex) => {
              setEditingExercise(ex ?? null);
              setExerciseModalOpen(true);
            }}
          />
        )}

        {activeTab === 'calendar' && (
          <CalendarTab
            exercises={allExercises}
            logs={state.logs}
            theme={state.settings.theme}
            selectedDate={selectedDate}
            monthlyRecap={monthlyRecap}
            onSelectDate={setSelectedDate}
            onAddWorkoutForDate={openQuickLoggerForDate}
            onOpenVoice={() => setVoiceOpen(true)}
            onOpenMonthlyReward={() => setRewardModalOpen(true)}
            onEditLog={(log) => {
              setEditingLog(log);
              setLoggerExerciseId(log.exerciseId);
              setLoggerDate(log.date);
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
            allExercises={allExercises}
            theme={state.settings.theme}
            showReminder={showBackupReminder}
            onDismissReminder={() =>
              setState((prev) => ({
                ...prev,
                settings: {
                  ...prev.settings,
                  backupReminderDismissedAt: new Date().toISOString(),
                },
              }))
            }
            onMarkBackupDone={() =>
              setState((prev) => ({
                ...prev,
                settings: {
                  ...prev.settings,
                  lastBackupAt: new Date().toISOString(),
                },
              }))
            }
            onRestoreMerge={handleRestoreMerge}
            onRestoreReplace={handleRestoreReplace}
            onResetAll={() => setState(createEmptyState())}
            onNotify={(title, subtitle, tone) => showToast({ title, subtitle, tone })}
          />
        )}
      </div>

      {/* Toast Notification */}
      <Toast
        toast={toast}
        onUndo={handleDeleteLog}
        onEdit={handleEditLogById}
        onDismiss={() => setToast(null)}
      />

      {/* 3-Tab Bottom Navigation */}
      <BottomNav
        activeTab={activeTab}
        onChange={setActiveTab}
        showBackupReminder={showBackupReminder}
      />

      {/* Monthly Reward Recap Modal */}
      <MonthlyRewardModal
        isOpen={rewardModalOpen}
        recap={monthlyRecap}
        theme={state.settings.theme}
        onClose={closeRewardModal}
      />

      {/* Tactile Quick Logger Bottom Sheet */}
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
        initialWeight={loggerPrefill.weight}
        initialUnit={loggerPrefill.unit}
        initialReps={loggerPrefill.reps}
        initialBodyweight={loggerPrefill.isBodyweight}
        editingLog={editingLog}
        voiceNote={loggerPrefill.voiceNote}
        defaultUnit={state.settings.defaultUnit}
        weightStep={state.settings.weightStep}
        onChangeWeightStep={(step) =>
          setState((prev) => ({
            ...prev,
            settings: { ...prev.settings, weightStep: step },
          }))
        }
        onSaveSet={saveWorkoutSet}
      />

      {/* Voice Overlay */}
      <VoiceOverlay
        isOpen={voiceOpen}
        voiceLang={state.settings.voiceLang}
        theme={state.settings.theme}
        onChangeLang={(lang) =>
          setState((prev) => ({
            ...prev,
            settings: { ...prev.settings, voiceLang: lang },
          }))
        }
        onClose={() => setVoiceOpen(false)}
        onSubmitTranscript={handleVoiceTranscript}
      />

      {/* Custom Exercise / GIF Override Modal */}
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
            {
              title: editingExercise ? 'Exercise updated' : `Added ${ex.name}!`,
              tone: 'success',
            },
            2500
          );
        }}
        onSaveBuiltInOverride={(exerciseId, gifUrl) => {
          setState((prev) => {
            const cur = prev.exerciseOverrides[exerciseId] ?? {
              usageCount: 0,
              lastLoggedAt: null,
            };
            return {
              ...prev,
              exerciseOverrides: {
                ...prev.exerciseOverrides,
                [exerciseId]: { ...cur, gifUrl: gifUrl || undefined },
              },
            };
          });
          showToast(
            {
              title: gifUrl ? 'Custom GIF saved!' : 'Reverted to cartoon SVG',
              tone: 'info',
            },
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
  );
}

export default App;
