import type {
  AppSettings,
  Exercise,
  ExerciseOverride,
  WorkoutLog,
} from '../types/workout';

const STORAGE_KEY = 'fitpop_pwa_state_v1';
const IDB_NAME = 'fitpop_pwa_db';
const IDB_STORE = 'state';
const IDB_KEY = 'main';

export interface PersistedState {
  exerciseOverrides: Record<string, ExerciseOverride>;
  customExercises: Exercise[];
  logs: WorkoutLog[];
  settings: AppSettings;
}

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  voiceLang: 'hi-IN',
  defaultUnit: 'kg',
  weightStep: 2.5,
  lastBackupAt: null,
  backupReminderDismissedAt: null,
  lastSeenRewardMonth: null,
};

export function createEmptyState(): PersistedState {
  return {
    exerciseOverrides: {},
    customExercises: [],
    logs: [],
    settings: { ...DEFAULT_SETTINGS },
  };
}

function normalizeState(raw: Partial<PersistedState> | null | undefined): PersistedState {
  if (!raw || typeof raw !== 'object') return createEmptyState();
  return {
    exerciseOverrides: raw.exerciseOverrides && typeof raw.exerciseOverrides === 'object' ? raw.exerciseOverrides : {},
    customExercises: Array.isArray(raw.customExercises) ? raw.customExercises : [],
    logs: Array.isArray(raw.logs) ? raw.logs : [],
    settings: {
      ...DEFAULT_SETTINGS,
      ...(raw.settings && typeof raw.settings === 'object' ? raw.settings : {}),
    },
  };
}

export function loadStateSync(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyState();
    return normalizeState(JSON.parse(raw) as Partial<PersistedState>);
  } catch {
    return createEmptyState();
  }
}

export function saveStateSync(state: PersistedState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Quota reached — IndexedDB backup below still preserves full data
  }
  void writeStateToIDB(state);
}

function openDB(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function readStateFromIDB(): Promise<PersistedState | null> {
  const db = await openDB();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_KEY);
      req.onsuccess = () => {
        resolve(req.result ? normalizeState(req.result as Partial<PersistedState>) : null);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function writeStateToIDB(state: PersistedState): Promise<void> {
  const db = await openDB();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(state, IDB_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}
