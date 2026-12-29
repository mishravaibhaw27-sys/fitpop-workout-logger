import type {
  BackupPayload,
  Exercise,
  ExerciseOverride,
  WorkoutLog,
} from '../types/workout';
import { createEmptyState, type PersistedState } from './storage';

const TRANSFER_PREFIX = 'WLK1:';

export interface BackupPreview {
  payload: BackupPayload;
  customExerciseCount: number;
  logCount: number;
  newLogsCount: number;
  duplicateLogsCount: number;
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

export function buildBackupPayload(state: PersistedState): BackupPayload {
  return {
    schemaVersion: 1,
    app: 'FitPop',
    exportedAt: new Date().toISOString(),
    exercises: state.exerciseOverrides,
    customExercises: state.customExercises,
    logs: state.logs,
    settings: state.settings,
  };
}

export function encodeTransferCode(state: PersistedState): string {
  const payload = buildBackupPayload(state);
  const json = JSON.stringify(payload);
  return `${TRANSFER_PREFIX}${utf8ToBase64(json)}`;
}

export function parseBackupInput(rawInput: string): {
  payload: BackupPayload | null;
  error: string | null;
} {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { payload: null, error: 'Please paste a transfer code or select a backup file first.' };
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
        error: 'Transfer code looks corrupted or cut off. Please copy the complete WLK1: code again.',
      };
    }
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonString);
  } catch {
    return {
      payload: null,
      error: 'Invalid backup format. Expected a WLK1: transfer code or a valid FitPop .json file.',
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

  // Validate individual log entries strictly enough to prevent crashes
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

  const validCustom: Exercise[] = Array.isArray(obj.customExercises)
    ? obj.customExercises.filter(
        (ex): ex is Exercise =>
          Boolean(ex && typeof ex.id === 'string' && typeof ex.name === 'string' && typeof ex.muscleGroup === 'string')
      )
    : [];

  const overrides: Record<string, ExerciseOverride> =
    obj.exercises && typeof obj.exercises === 'object' ? obj.exercises : {};

  const fallback = createEmptyState().settings;
  const payload: BackupPayload = {
    schemaVersion: 1,
    app: 'FitPop',
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
    exercises: overrides,
    customExercises: validCustom,
    logs: validLogs,
    settings: {
      ...fallback,
      ...(obj.settings && typeof obj.settings === 'object' ? obj.settings : {}),
    },
  };

  return { payload, error: null };
}

export function buildBackupPreview(
  payload: BackupPayload,
  currentLogs: WorkoutLog[]
): BackupPreview {
  const existingIds = new Set(currentLogs.map((l) => l.id));
  let duplicateLogsCount = 0;
  let newLogsCount = 0;
  for (const log of payload.logs) {
    if (existingIds.has(log.id)) duplicateLogsCount++;
    else newLogsCount++;
  }

  const sortedDates = payload.logs.map((l) => l.date).filter(Boolean).sort();
  let dateRange = 'No sets yet';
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
    dateRange,
  };
}

export function applyBackupMerge(
  current: PersistedState,
  payload: BackupPayload
): PersistedState {
  // Deduplicate logs by stable UUID
  const logMap = new Map<string, WorkoutLog>();
  for (const l of current.logs) logMap.set(l.id, l);
  for (const l of payload.logs) {
    if (!logMap.has(l.id)) logMap.set(l.id, l);
  }
  const mergedLogs = Array.from(logMap.values()).sort((a, b) =>
    b.timestamp.localeCompare(a.timestamp)
  );

  // Deduplicate custom exercises by ID
  const customMap = new Map<string, Exercise>();
  for (const ex of current.customExercises) customMap.set(ex.id, ex);
  for (const ex of payload.customExercises) {
    if (!customMap.has(ex.id)) customMap.set(ex.id, ex);
  }

  // Recompute exerciseOverrides usageCount & lastLoggedAt accurately from mergedLogs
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
    },
  };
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
  // Ensure usageCount & lastLoggedAt match actual logs cleanly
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
  const sorted = [...logs].sort((a, b) => a.date.localeCompare(b.date) || a.timestamp.localeCompare(b.timestamp));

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
