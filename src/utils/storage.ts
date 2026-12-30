import type {
  ActiveWorkoutSession,
  AppSettings,
  BodyProfile,
  Exercise,
  ExerciseOverride,
  SavedWorkoutGuide,
  WorkoutLog,
  WorkoutSession,
} from '../types/workout';

// Keep legacy keys so zero previously saved workouts are lost!
const STORAGE_KEY = 'fitpop_pwa_state_v1';
const SESSIONS_STORAGE_KEY = 'grow_day_workout_sessions_v1';
const ACTIVE_SESSION_KEY = 'grow_day_active_session_v1';
const SAVED_GUIDES_KEY = 'savedWorkoutGuides';

const IDB_NAME = 'fitpop_pwa_db';
const IDB_VERSION = 2; // v2 adds separate 'sessions' store without touching 'state'
const IDB_STORE = 'state';
const IDB_SESSIONS_STORE = 'sessions';
const IDB_KEY = 'main';
const IDB_SESSIONS_KEY = 'all_sessions';

const USER_NAME_KEY = 'grow_day_user_name_v1';
const CURRENT_THEME_VERSION = 3; // One-time default switch to Soft-White Light (theme_v2)

export interface PersistedState {
  exerciseOverrides: Record<string, ExerciseOverride>;
  customExercises: Exercise[];
  logs: WorkoutLog[];
  settings: AppSettings;
}

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  themeVersion: CURRENT_THEME_VERSION,
  userName: null,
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

export function loadSavedUserName(): string | null {
  try {
    const direct = localStorage.getItem(USER_NAME_KEY);
    if (direct && direct.trim()) return direct.trim();
  } catch {
    // ignore
  }
  return null;
}

export function saveUserNameDirect(name: string | null): void {
  try {
    if (name && name.trim()) {
      localStorage.setItem(USER_NAME_KEY, name.trim());
    } else {
      localStorage.removeItem(USER_NAME_KEY);
    }
  } catch {
    // ignore
  }
}

function normalizeState(raw: Partial<PersistedState> | null | undefined): PersistedState {
  if (!raw || typeof raw !== 'object') {
    const empty = createEmptyState();
    empty.settings.userName = loadSavedUserName();
    return empty;
  }
  const rawSettings: Partial<AppSettings> =
    raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
  const needsSoftWhiteBump = (rawSettings.themeVersion ?? 1) < CURRENT_THEME_VERSION;
  const resolvedName =
    (typeof rawSettings.userName === 'string' && rawSettings.userName.trim()) ||
    loadSavedUserName() ||
    null;

  return {
    exerciseOverrides:
      raw.exerciseOverrides && typeof raw.exerciseOverrides === 'object'
        ? raw.exerciseOverrides
        : {},
    customExercises: Array.isArray(raw.customExercises) ? raw.customExercises : [],
    logs: Array.isArray(raw.logs) ? raw.logs : [],
    settings: {
      ...DEFAULT_SETTINGS,
      ...rawSettings,
      theme: needsSoftWhiteBump ? 'light' : (rawSettings.theme ?? 'light'),
      themeVersion: CURRENT_THEME_VERSION,
      userName: resolvedName,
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
    // IndexedDB fallback below preserves full data
  }
  void writeStateToIDB(state);
}

/* =========================================================
   Strictly Separate Live Workout Sessions Storage
   ========================================================= */
export function loadSessionsSync(): WorkoutSession[] {
  try {
    const raw = localStorage.getItem(SESSIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSessionsSync(sessions: WorkoutSession[]): void {
  try {
    localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
  } catch {
    // IndexedDB fallback preserves full history
  }
  void writeSessionsToIDB(sessions);
}

export function loadActiveSessionDraft(): ActiveWorkoutSession | null {
  try {
    const raw = localStorage.getItem(ACTIVE_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ActiveWorkoutSession;
    if (parsed && typeof parsed.id === 'string' && Array.isArray(parsed.exercises)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveActiveSessionDraft(draft: ActiveWorkoutSession | null): void {
  try {
    if (!draft) {
      localStorage.removeItem(ACTIVE_SESSION_KEY);
    } else {
      localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(draft));
    }
  } catch {
    // ignore storage errors
  }
}

/* =========================================================
   Saved Deterministic Workout Guides (separate localStorage key)
   ========================================================= */
export function loadSavedGuidesSync(): SavedWorkoutGuide[] {
  try {
    const raw = localStorage.getItem(SAVED_GUIDES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (g): g is SavedWorkoutGuide =>
        Boolean(g && typeof g === 'object' && typeof g.key === 'string' && Array.isArray(g.entries))
    );
  } catch {
    return [];
  }
}

export function saveSavedGuidesSync(guides: SavedWorkoutGuide[]): void {
  try {
    localStorage.setItem(SAVED_GUIDES_KEY, JSON.stringify(guides));
  } catch {
    // ignore storage errors
  }
}

/* =========================================================
   Weekly Routines Storage (ONLY builtin_modified_push_pull seeded!)
   ========================================================= */
import {
  BUILTIN_ROUTINE_ID,
  ensureBuiltinRoutine,
  isFixedRoutineCustomized,
  normalizeFixedRoutineOverride,
} from '../data/weeklyRoutines';
import type { WeeklyRoutine } from '../types/workout';

const WEEKLY_ROUTINES_KEY = 'weeklyRoutines_v1';
const FIXED_ROUTINE_OVERRIDE_KEY = 'fixedWeeklyRoutineOverride_v1';
const ACTIVE_ROUTINE_KEY = 'activeWeeklyRoutineId';

export function loadFixedRoutineOverrideSync(): WeeklyRoutine | null {
  try {
    const raw = localStorage.getItem(FIXED_ROUTINE_OVERRIDE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WeeklyRoutine;
    const normalized = normalizeFixedRoutineOverride(parsed);
    return normalized && isFixedRoutineCustomized(normalized) ? normalized : null;
  } catch {
    return null;
  }
}

export function saveFixedRoutineOverrideSync(override: WeeklyRoutine | null): void {
  try {
    const normalized = normalizeFixedRoutineOverride(override);
    if (!normalized || !isFixedRoutineCustomized(normalized)) {
      localStorage.removeItem(FIXED_ROUTINE_OVERRIDE_KEY);
    } else {
      localStorage.setItem(FIXED_ROUTINE_OVERRIDE_KEY, JSON.stringify(normalized));
    }
  } catch {
    // ignore storage errors
  }
}

export function loadWeeklyRoutinesSync(): WeeklyRoutine[] {
  const fixedOverride = loadFixedRoutineOverrideSync();
  try {
    const raw = localStorage.getItem(WEEKLY_ROUTINES_KEY);
    if (!raw) return ensureBuiltinRoutine([], fixedOverride);
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return ensureBuiltinRoutine([], fixedOverride);
    const valid = parsed.filter(
      (r): r is WeeklyRoutine =>
        Boolean(r && typeof r === 'object' && typeof r.id === 'string' && Array.isArray(r.days))
    );
    return ensureBuiltinRoutine(valid, fixedOverride);
  } catch {
    return ensureBuiltinRoutine([], fixedOverride);
  }
}

export function saveWeeklyRoutinesSync(routines: WeeklyRoutine[]): void {
  try {
    const fixed = routines.find((r) => r.id === BUILTIN_ROUTINE_ID) ?? null;
    const fixedToStore = fixed && isFixedRoutineCustomized(fixed) ? fixed : null;
    saveFixedRoutineOverrideSync(fixedToStore);
    const customsOnly = routines.filter((r) => !r.isFixed && r.id !== BUILTIN_ROUTINE_ID);
    localStorage.setItem(WEEKLY_ROUTINES_KEY, JSON.stringify(customsOnly));
  } catch {
    // ignore storage errors
  }
}

export function loadActiveRoutineIdSync(): string {
  try {
    const raw = localStorage.getItem(ACTIVE_ROUTINE_KEY);
    if (raw && raw.trim()) return raw.trim();
  } catch {
    // ignore
  }
  return BUILTIN_ROUTINE_ID;
}

export function saveActiveRoutineIdSync(id: string): void {
  try {
    localStorage.setItem(ACTIVE_ROUTINE_KEY, id);
  } catch {
    // ignore
  }
}

/* =========================================================
   Body Profile Storage (weight, height, optional age/sex)
   ========================================================= */
export const BODY_PROFILE_KEY = 'userBodyProfile_v1';
export const ONBOARDING_PROFILE_DONE_KEY = 'onboardingProfileDone_v2';

export const DEFAULT_BODY_PROFILE: BodyProfile = {
  weightKg: null,
  weightUnit: 'kg',
  heightCm: null,
  heightUnit: 'cm',
  age: null,
  sex: null,
  bodyFatPct: null,
};

export function hasCoreBodyProfile(profile: BodyProfile | null | undefined): boolean {
  if (!profile) return false;
  return profile.weightKg != null && profile.heightCm != null && profile.age != null;
}

export function getMissingCoreProfileFields(profile: BodyProfile | null | undefined): string[] {
  const missing: string[] = [];
  if (!profile || profile.age == null) missing.push('Age');
  if (!profile || profile.weightKg == null) missing.push('Weight');
  if (!profile || profile.heightCm == null) missing.push('Height');
  return missing;
}

export function isOnboardingDoneV2(): boolean {
  try {
    return localStorage.getItem(ONBOARDING_PROFILE_DONE_KEY) === '1';
  } catch {
    return false;
  }
}

export function markOnboardingDoneV2(): void {
  try {
    localStorage.setItem(ONBOARDING_PROFILE_DONE_KEY, '1');
  } catch {
    // ignore storage errors
  }
}

export function normalizeBodyProfile(raw: unknown): BodyProfile {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_BODY_PROFILE };
  const obj = raw as Partial<BodyProfile>;
  const weightUnit = obj.weightUnit === 'lbs' ? 'lbs' : 'kg';
  const heightUnit = obj.heightUnit === 'ft_in' ? 'ft_in' : 'cm';

  const rawWeight = typeof obj.weightKg === 'number' && Number.isFinite(obj.weightKg) ? obj.weightKg : null;
  const weightKg =
    rawWeight !== null && rawWeight >= 25 && rawWeight <= 250
      ? Math.round(rawWeight * 10) / 10
      : null;

  const rawHeight = typeof obj.heightCm === 'number' && Number.isFinite(obj.heightCm) ? obj.heightCm : null;
  const heightCm =
    rawHeight !== null && rawHeight >= 100 && rawHeight <= 240
      ? Math.round(rawHeight * 10) / 10
      : null;

  const rawAge = typeof obj.age === 'number' && Number.isFinite(obj.age) ? Math.round(obj.age) : null;
  const age = rawAge !== null && rawAge >= 10 && rawAge <= 110 ? rawAge : null;

  const sex = obj.sex === 'male' || obj.sex === 'female' ? obj.sex : null;

  const rawBf =
    typeof obj.bodyFatPct === 'number' && Number.isFinite(obj.bodyFatPct) ? obj.bodyFatPct : null;
  const bodyFatPct =
    rawBf !== null && rawBf >= 5 && rawBf <= 55 ? Math.round(rawBf * 10) / 10 : null;

  return { weightKg, weightUnit, heightCm, heightUnit, age, sex, bodyFatPct };
}

export function loadBodyProfileSync(): BodyProfile {
  try {
    const raw = localStorage.getItem(BODY_PROFILE_KEY);
    if (!raw) return { ...DEFAULT_BODY_PROFILE };
    return normalizeBodyProfile(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_BODY_PROFILE };
  }
}

export function saveBodyProfileSync(profile: BodyProfile): void {
  try {
    const normalized = normalizeBodyProfile(profile);
    if (
      normalized.weightKg === null &&
      normalized.heightCm === null &&
      normalized.age === null &&
      normalized.sex === null &&
      normalized.bodyFatPct === null
    ) {
      localStorage.removeItem(BODY_PROFILE_KEY);
    } else {
      localStorage.setItem(BODY_PROFILE_KEY, JSON.stringify(normalized));
    }
  } catch {
    // ignore storage errors
  }
}

function openDB(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    try {
      const req = indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
        if (!db.objectStoreNames.contains(IDB_SESSIONS_STORE)) {
          db.createObjectStore(IDB_SESSIONS_STORE);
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

export async function readSessionsFromIDB(): Promise<WorkoutSession[] | null> {
  const db = await openDB();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_SESSIONS_STORE, 'readonly');
      const store = tx.objectStore(IDB_SESSIONS_STORE);
      const req = store.get(IDB_SESSIONS_KEY);
      req.onsuccess = () => {
        resolve(Array.isArray(req.result) ? (req.result as WorkoutSession[]) : null);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function writeSessionsToIDB(sessions: WorkoutSession[]): Promise<void> {
  const db = await openDB();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_SESSIONS_STORE, 'readwrite');
      const store = tx.objectStore(IDB_SESSIONS_STORE);
      store.put(sessions, IDB_SESSIONS_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}
