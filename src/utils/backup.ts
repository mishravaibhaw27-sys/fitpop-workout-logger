import type {
  AppLocale,
  BackupPayload,
  BodyProfile,
  DietFavorites,
  DietGoals,
  DietLogsMap,
  Exercise,
  ExerciseOverride,
  SavedWorkoutGuide,
  WeeklyRoutine,
  WorkoutLog,
  WorkoutSession,
} from '../types/workout';
import {
  BUILTIN_ROUTINE_ID,
  ensureBuiltinRoutine,
  isFixedRoutineCustomized,
  normalizeFixedRoutineOverride,
} from '../data/weeklyRoutines';
import {
  createEmptyState,
  normalizeAppLocale,
  normalizeBodyProfile,
  normalizeDietFavorites,
  normalizeDietGoals,
  normalizeDietLogsMap,
  type PersistedState,
} from './storage';

// Keep WLK1: prefix for 100% backward compatibility with older backups!
const TRANSFER_PREFIX = 'WLK1:';

export interface BackupPreview {
  payload: BackupPayload;
  customExerciseCount: number;
  logCount: number;
  newLogsCount: number;
  duplicateLogsCount: number;
  sessionCount: number;
  newSessionsCount: number;
  duplicateSessionsCount: number;
  savedGuideCount: number;
  dateRange: string;
}

function utf8ToBase64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64ToUtf8(b64: string): string {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function buildBackupPayload(
  state: PersistedState,
  workoutSessions: WorkoutSession[] = [],
  savedWorkoutGuides: SavedWorkoutGuide[] = [],
  weeklyRoutines: WeeklyRoutine[] = [],
  activeWeeklyRoutineId: string | null = null,
  bodyProfile?: BodyProfile | null,
  dietGoals?: DietGoals | null,
  dietLogs?: DietLogsMap | null,
  appLanguage?: AppLocale | null,
  dietFavorites?: DietFavorites | null
): BackupPayload {
  const fixed = weeklyRoutines.find((r) => r.id === BUILTIN_ROUTINE_ID) ?? null;
  const fixedOverride = fixed && isFixedRoutineCustomized(fixed) ? fixed : null;
  const customRoutines = weeklyRoutines.filter((r) => !r.isFixed && r.id !== BUILTIN_ROUTINE_ID);
  const hasBodyProfile = Boolean(
    bodyProfile &&
      (bodyProfile.weightKg !== null ||
        bodyProfile.heightCm !== null ||
        bodyProfile.age != null ||
        bodyProfile.sex != null ||
        bodyProfile.bodyFatPct != null ||
        bodyProfile.bodyType != null)
  );
  const prunedDietLogs = dietLogs ? normalizeDietLogsMap(dietLogs) : {};
  const hasDietLogs = Object.keys(prunedDietLogs).length > 0;
  const normFavs = dietFavorites ? normalizeDietFavorites(dietFavorites) : null;
  const hasFavs = Boolean(normFavs && (normFavs.foodIds.length > 0 || normFavs.customFoods.length > 0));
  return {
    schemaVersion: 1,
    app: 'Grow Day By Day',
    exportedAt: new Date().toISOString(),
    exercises: state.exerciseOverrides,
    customExercises: state.customExercises,
    logs: state.logs,
    workoutSessions,
    savedWorkoutGuides,
    weeklyRoutines: customRoutines.length > 0 ? customRoutines : undefined,
    fixedWeeklyRoutineOverride: fixedOverride,
    activeWeeklyRoutineId,
    bodyProfile: hasBodyProfile ? bodyProfile : undefined,
    dietGoals: dietGoals ? normalizeDietGoals(dietGoals) : undefined,
    dietLogs: hasDietLogs ? prunedDietLogs : undefined,
    dietFavorites: hasFavs ? normFavs : undefined,
    appLanguage: appLanguage ? normalizeAppLocale(appLanguage) : undefined,
    settings: state.settings,
  };
}

export function encodeTransferCode(
  state: PersistedState,
  workoutSessions: WorkoutSession[] = [],
  savedWorkoutGuides: SavedWorkoutGuide[] = [],
  weeklyRoutines: WeeklyRoutine[] = [],
  activeWeeklyRoutineId: string | null = null,
  bodyProfile?: BodyProfile | null,
  dietGoals?: DietGoals | null,
  dietLogs?: DietLogsMap | null,
  appLanguage?: AppLocale | null,
  dietFavorites?: DietFavorites | null
): string {
  const payload = buildBackupPayload(
    state,
    workoutSessions,
    savedWorkoutGuides,
    weeklyRoutines,
    activeWeeklyRoutineId,
    bodyProfile,
    dietGoals,
    dietLogs,
    appLanguage,
    dietFavorites
  );
  const json = JSON.stringify(payload);
  return `${TRANSFER_PREFIX}${utf8ToBase64(json)}`;
}

export function parseBackupInput(rawInput: string): {
  payload: BackupPayload | null;
  error: string | null;
} {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      payload: null,
      error: 'Please paste a transfer code or select a backup file first.',
    };
  }

  let jsonString = trimmed;
  if (trimmed.startsWith(TRANSFER_PREFIX)) {
    const encoded = trimmed.slice(TRANSFER_PREFIX.length).replace(/\s+/g, '');
    if (!encoded) {
      return { payload: null, error: 'Transfer code appears empty after WLK1:.' };
    }
    try {
      jsonString = base64ToUtf8(encoded);
    } catch {
      return {
        payload: null,
        error:
          'Transfer code looks corrupted or cut off. Please copy the complete WLK1: code again.',
      };
    }
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonString);
  } catch {
    return {
      payload: null,
      error:
        'Invalid backup format. Expected a WLK1: transfer code or a valid Grow Day By Day .json file.',
    };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { payload: null, error: 'Backup content is not a valid object.' };
  }

  const obj = parsed as Partial<BackupPayload>;
  if (obj.schemaVersion !== 1) {
    return {
      payload: null,
      error: `Unsupported backup version (${String(obj.schemaVersion ?? 'missing')}). Expected schemaVersion 1.`,
    };
  }

  if (!Array.isArray(obj.logs)) {
    return { payload: null, error: 'Backup is missing workout logs data.' };
  }

  const validLogs: WorkoutLog[] = [];
  for (const item of obj.logs) {
    if (
      item &&
      typeof item === 'object' &&
      typeof item.id === 'string' &&
      typeof item.exerciseId === 'string' &&
      typeof item.date === 'string' &&
      typeof item.reps === 'number' &&
      typeof item.weight === 'number'
    ) {
      validLogs.push(item);
    }
  }

  // Backward-compatible: older backups without workoutSessions still restore cleanly
  const validSessions: WorkoutSession[] = Array.isArray(obj.workoutSessions)
    ? obj.workoutSessions.filter(
        (s): s is WorkoutSession =>
          Boolean(
            s &&
              typeof s === 'object' &&
              typeof s.id === 'string' &&
              typeof s.date === 'string' &&
              Array.isArray(s.exercises)
          )
      )
    : [];

  // Backward-compatible: older backups without savedWorkoutGuides still restore cleanly
  const validGuides: SavedWorkoutGuide[] = Array.isArray(obj.savedWorkoutGuides)
    ? obj.savedWorkoutGuides.filter(
        (g): g is SavedWorkoutGuide =>
          Boolean(
            g &&
              typeof g === 'object' &&
              typeof g.key === 'string' &&
              Array.isArray(g.entries)
          )
      )
    : [];

  // Backward-compatible: older backups without weeklyRoutines still restore cleanly
  const validRoutines: WeeklyRoutine[] = Array.isArray(obj.weeklyRoutines)
    ? obj.weeklyRoutines.filter(
        (r): r is WeeklyRoutine =>
          Boolean(
            r &&
              typeof r === 'object' &&
              typeof r.id === 'string' &&
              Array.isArray(r.days)
          )
      )
    : [];

  const validCustom: Exercise[] = Array.isArray(obj.customExercises)
    ? obj.customExercises.filter(
        (ex): ex is Exercise =>
          Boolean(
            ex &&
              typeof ex.id === 'string' &&
              typeof ex.name === 'string' &&
              typeof ex.muscleGroup === 'string'
          )
      )
    : [];

  const overrides: Record<string, ExerciseOverride> =
    obj.exercises && typeof obj.exercises === 'object' ? obj.exercises : {};

  const validFixedOverride =
    obj.fixedWeeklyRoutineOverride && typeof obj.fixedWeeklyRoutineOverride === 'object'
      ? normalizeFixedRoutineOverride(obj.fixedWeeklyRoutineOverride as WeeklyRoutine)
      : null;

  const validBodyProfile =
    obj.bodyProfile && typeof obj.bodyProfile === 'object'
      ? normalizeBodyProfile(obj.bodyProfile)
      : undefined;

  const validDietGoals =
    obj.dietGoals && typeof obj.dietGoals === 'object'
      ? normalizeDietGoals(obj.dietGoals)
      : undefined;

  const validDietLogs =
    obj.dietLogs && typeof obj.dietLogs === 'object'
      ? normalizeDietLogsMap(obj.dietLogs)
      : undefined;

  const validDietFavorites =
    obj.dietFavorites && typeof obj.dietFavorites === 'object'
      ? normalizeDietFavorites(obj.dietFavorites)
      : undefined;

  const validAppLanguage =
    typeof obj.appLanguage === 'string'
      ? normalizeAppLocale(obj.appLanguage)
      : undefined;

  const fallback = createEmptyState().settings;
  const payload: BackupPayload = {
    schemaVersion: 1,
    app: typeof obj.app === 'string' ? obj.app : 'Grow Day By Day',
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
    exercises: overrides,
    customExercises: validCustom,
    logs: validLogs,
    workoutSessions: validSessions,
    savedWorkoutGuides: validGuides,
    weeklyRoutines: validRoutines.length > 0 ? validRoutines : undefined,
    fixedWeeklyRoutineOverride: validFixedOverride,
    activeWeeklyRoutineId:
      typeof obj.activeWeeklyRoutineId === 'string' ? obj.activeWeeklyRoutineId : null,
    bodyProfile: validBodyProfile,
    dietGoals: validDietGoals,
    dietLogs: validDietLogs && Object.keys(validDietLogs).length > 0 ? validDietLogs : undefined,
    dietFavorites:
      validDietFavorites &&
      (validDietFavorites.foodIds.length > 0 || validDietFavorites.customFoods.length > 0)
        ? validDietFavorites
        : undefined,
    appLanguage: validAppLanguage,
    settings: {
      ...fallback,
      ...(obj.settings && typeof obj.settings === 'object' ? obj.settings : {}),
    },
  };

  return { payload, error: null };
}

export function buildBackupPreview(
  payload: BackupPayload,
  currentLogs: WorkoutLog[],
  currentSessions: WorkoutSession[] = []
): BackupPreview {
  const existingLogIds = new Set(currentLogs.map((l) => l.id));
  let duplicateLogsCount = 0;
  let newLogsCount = 0;
  for (const log of payload.logs) {
    if (existingLogIds.has(log.id)) duplicateLogsCount++;
    else newLogsCount++;
  }

  const incomingSessions = payload.workoutSessions ?? [];
  const existingSessionIds = new Set(currentSessions.map((s) => s.id));
  let duplicateSessionsCount = 0;
  let newSessionsCount = 0;
  for (const s of incomingSessions) {
    if (existingSessionIds.has(s.id)) duplicateSessionsCount++;
    else newSessionsCount++;
  }

  const sortedDates = [
    ...payload.logs.map((l) => l.date),
    ...incomingSessions.map((s) => s.date),
  ]
    .filter(Boolean)
    .sort();

  let dateRange = 'No workouts yet';
  if (sortedDates.length === 1) {
    dateRange = sortedDates[0];
  } else if (sortedDates.length > 1) {
    dateRange = `${sortedDates[0]} → ${sortedDates[sortedDates.length - 1]}`;
  }

  return {
    payload,
    customExerciseCount: payload.customExercises.length,
    logCount: payload.logs.length,
    newLogsCount,
    duplicateLogsCount,
    sessionCount: incomingSessions.length,
    newSessionsCount,
    duplicateSessionsCount,
    savedGuideCount: payload.savedWorkoutGuides?.length ?? 0,
    dateRange,
  };
}

export function applyBackupMerge(
  current: PersistedState,
  payload: BackupPayload
): PersistedState {
  const logMap = new Map<string, WorkoutLog>();
  for (const l of current.logs) logMap.set(l.id, l);
  for (const l of payload.logs) {
    if (!logMap.has(l.id)) logMap.set(l.id, l);
  }
  const mergedLogs = Array.from(logMap.values()).sort((a, b) =>
    b.timestamp.localeCompare(a.timestamp)
  );

  const customMap = new Map<string, Exercise>();
  for (const ex of current.customExercises) customMap.set(ex.id, ex);
  for (const ex of payload.customExercises) {
    if (!customMap.has(ex.id)) customMap.set(ex.id, ex);
  }

  const overrides: Record<string, ExerciseOverride> = {};
  const allOverrideKeys = new Set([
    ...Object.keys(current.exerciseOverrides),
    ...Object.keys(payload.exercises || {}),
  ]);
  for (const key of allOverrideKeys) {
    const cur = current.exerciseOverrides[key];
    const inc = payload.exercises?.[key];
    overrides[key] = {
      gifUrl: cur?.gifUrl || inc?.gifUrl,
      usageCount: 0,
      lastLoggedAt: null,
    };
  }
  for (const log of mergedLogs) {
    const prev = overrides[log.exerciseId] ?? { usageCount: 0, lastLoggedAt: null };
    prev.usageCount += 1;
    if (!prev.lastLoggedAt || log.timestamp > prev.lastLoggedAt) {
      prev.lastLoggedAt = log.timestamp;
    }
    overrides[log.exerciseId] = prev;
  }

  return {
    exerciseOverrides: overrides,
    customExercises: Array.from(customMap.values()),
    logs: mergedLogs,
    settings: {
      ...current.settings,
      userName: current.settings.userName || payload.settings?.userName || null,
    },
  };
}

export function mergeWorkoutSessions(
  current: WorkoutSession[],
  incoming: WorkoutSession[] = []
): WorkoutSession[] {
  const map = new Map<string, WorkoutSession>();
  for (const s of current) map.set(s.id, s);
  for (const s of incoming) {
    if (!map.has(s.id)) map.set(s.id, s);
  }
  return Array.from(map.values()).sort((a, b) => b.startTime.localeCompare(a.startTime));
}

export function mergeSavedGuides(
  current: SavedWorkoutGuide[],
  incoming: SavedWorkoutGuide[] = []
): SavedWorkoutGuide[] {
  const map = new Map<string, SavedWorkoutGuide>();
  for (const g of current) map.set(g.key, g);
  for (const g of incoming) {
    if (!map.has(g.key)) map.set(g.key, g);
  }
  return Array.from(map.values()).sort((a, b) => b.lastViewedAt.localeCompare(a.lastViewedAt));
}

export function mergeDietLogs(
  current: DietLogsMap,
  incoming: DietLogsMap = {}
): DietLogsMap {
  const merged: DietLogsMap = { ...current };
  for (const [dateKey, incDay] of Object.entries(incoming)) {
    const curDay = merged[dateKey];
    if (!curDay) {
      merged[dateKey] = incDay;
      continue;
    }
    const existingIds = new Set(curDay.items.map((i) => i.id));
    const items = [...curDay.items];
    for (const it of incDay.items) {
      if (!existingIds.has(it.id)) items.push(it);
    }
    merged[dateKey] = {
      items,
      waterGlasses: Math.max(curDay.waterGlasses, incDay.waterGlasses),
    };
  }
  return normalizeDietLogsMap(merged);
}

export function mergeWeeklyRoutines(
  current: WeeklyRoutine[],
  incoming: WeeklyRoutine[] = [],
  incomingFixedOverride?: WeeklyRoutine | null
): WeeklyRoutine[] {
  const map = new Map<string, WeeklyRoutine>();
  let currentFixed: WeeklyRoutine | null = null;
  for (const r of current) {
    if (r.id === BUILTIN_ROUTINE_ID) {
      currentFixed = r;
    } else if (!r.isFixed) {
      map.set(r.id, r);
    }
  }
  for (const r of incoming) {
    if (!r.isFixed && r.id !== BUILTIN_ROUTINE_ID && !map.has(r.id)) map.set(r.id, r);
  }
  const resolvedFixed =
    currentFixed && isFixedRoutineCustomized(currentFixed)
      ? currentFixed
      : incomingFixedOverride ?? null;
  return ensureBuiltinRoutine(Array.from(map.values()), resolvedFixed);
}

export function applyBackupReplace(payload: BackupPayload): PersistedState {
  const logs = [...payload.logs].sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  const overrides: Record<string, ExerciseOverride> = {};
  for (const [k, v] of Object.entries(payload.exercises || {})) {
    overrides[k] = {
      gifUrl: v?.gifUrl,
      usageCount: v?.usageCount ?? 0,
      lastLoggedAt: v?.lastLoggedAt ?? null,
    };
  }
  const countMap = new Map<string, { count: number; last: string }>();
  for (const l of logs) {
    const cur = countMap.get(l.exerciseId);
    if (!cur) {
      countMap.set(l.exerciseId, { count: 1, last: l.timestamp });
    } else {
      cur.count += 1;
      if (l.timestamp > cur.last) cur.last = l.timestamp;
    }
  }
  for (const [id, info] of countMap.entries()) {
    overrides[id] = {
      gifUrl: overrides[id]?.gifUrl,
      usageCount: info.count,
      lastLoggedAt: info.last,
    };
  }

  return {
    exerciseOverrides: overrides,
    customExercises: payload.customExercises,
    logs,
    settings: {
      ...createEmptyState().settings,
      ...payload.settings,
      themeVersion: 3,
    },
  };
}

export function exportLogsToCSV(logs: WorkoutLog[], exercises: Exercise[]): string {
  const exMap = new Map(exercises.map((e) => [e.id, e]));
  const escapeCsv = (val: string | number) => {
    const s = String(val);
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const rows = [['Date', 'Exercise', 'Muscle Group', 'Weight', 'Unit', 'Reps', 'Bodyweight', 'PR']];
  const sorted = [...logs].sort(
    (a, b) => a.date.localeCompare(b.date) || a.timestamp.localeCompare(b.timestamp)
  );

  for (const log of sorted) {
    const ex = exMap.get(log.exerciseId);
    rows.push([
      log.date,
      ex?.name ?? log.exerciseId,
      ex?.muscleGroup ?? 'Other',
      String(log.weight),
      log.unit,
      String(log.reps),
      log.isBodyweight ? 'Yes' : 'No',
      log.isPR ? 'Yes' : 'No',
    ]);
  }

  return rows.map((r) => r.map(escapeCsv).join(',')).join('\n');
}

export function triggerFileDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
