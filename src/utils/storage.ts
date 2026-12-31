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

import type {
  AppLocale,
  BodyTypeId,
  DietDayLog,
  DietFavorites,
  DietGoals,
  DietLogItem,
  DietLogsMap,
  FavoriteCustomFood,
  DietMealSlot,
} from '../types/workout';

const VALID_BODY_TYPES = new Set<BodyTypeId>([
  'ectomorph',
  'ecto_mesomorph',
  'mesomorph',
  'meso_endomorph',
  'endomorph',
  'ecto_endomorph',
]);

const VALID_MEAL_SLOTS = new Set<DietMealSlot>(['morning', 'afternoon', 'evening', 'night']);
const VALID_LOCALES = new Set<AppLocale>(['en-US', 'en-GB', 'hi', 'hi-Latn', 'zh-CN', 'ja']);

export const DEFAULT_BODY_PROFILE: BodyProfile = {
  weightKg: null,
  weightUnit: 'kg',
  heightCm: null,
  heightUnit: 'cm',
  age: null,
  sex: null,
  bodyFatPct: null,
  bodyType: null,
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

  const bodyType =
    typeof obj.bodyType === 'string' && VALID_BODY_TYPES.has(obj.bodyType as BodyTypeId)
      ? (obj.bodyType as BodyTypeId)
      : null;

  return { weightKg, weightUnit, heightCm, heightUnit, age, sex, bodyFatPct, bodyType };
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
      normalized.bodyFatPct === null &&
      normalized.bodyType === null
    ) {
      localStorage.removeItem(BODY_PROFILE_KEY);
    } else {
      localStorage.setItem(BODY_PROFILE_KEY, JSON.stringify(normalized));
    }
  } catch {
    // ignore storage errors
  }
}

/* =========================================================
   Diet Goals, Diet Logs (30-day rolling) & App Language
   ========================================================= */
export const DIET_GOALS_KEY = 'dietGoals_v1';
export const DIET_LOGS_KEY = 'dietLogs_v1';
export const APP_LANGUAGE_KEY = 'appLanguage_v1';

export const DEFAULT_DIET_GOALS: DietGoals = {
  goal: 'maintain',
  activity: 'moderate',
  dietPref: 'veg',
  customTargetKcal: null,
};

export function normalizeDietGoals(raw: unknown): DietGoals {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_DIET_GOALS };
  const obj = raw as Record<string, unknown>;
  const goal =
    obj.goal === 'fat_loss' || obj.goal === 'maintain' || obj.goal === 'muscle_gain'
      ? obj.goal
      : 'maintain';
  // Migrate legacy 'low' seamlessly to 'light'
  const rawAct = obj.activity === 'low' ? 'light' : obj.activity;
  const activity =
    rawAct === 'sedentary' ||
    rawAct === 'light' ||
    rawAct === 'moderate' ||
    rawAct === 'active' ||
    rawAct === 'very_active'
      ? rawAct
      : 'moderate';
  const dietPref =
    obj.dietPref === 'veg' || obj.dietPref === 'eggetarian' || obj.dietPref === 'non_veg'
      ? obj.dietPref
      : 'veg';
  const rawCustom =
    typeof obj.customTargetKcal === 'number' && Number.isFinite(obj.customTargetKcal)
      ? Math.round(obj.customTargetKcal)
      : null;
  const customTargetKcal =
    rawCustom !== null && rawCustom >= 1200 && rawCustom <= 6000 ? rawCustom : null;
  return { goal, activity, dietPref, customTargetKcal };
}

export function loadDietGoalsSync(): DietGoals {
  try {
    const raw = localStorage.getItem(DIET_GOALS_KEY);
    if (!raw) return { ...DEFAULT_DIET_GOALS };
    return normalizeDietGoals(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_DIET_GOALS };
  }
}

export function saveDietGoalsSync(goals: DietGoals): void {
  try {
    localStorage.setItem(DIET_GOALS_KEY, JSON.stringify(normalizeDietGoals(goals)));
  } catch {
    // ignore storage errors
  }
}

function getCutoffDateIso30(): string {
  const d = new Date();
  d.setDate(d.getDate() - 30);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function normalizeDietLogsMap(raw: unknown, pruneOld = true): DietLogsMap {
  if (!raw || typeof raw !== 'object') return {};
  const cutoff = pruneOld ? getCutoffDateIso30() : '';
  const out: DietLogsMap = {};
  for (const [dateKey, val] of Object.entries(raw as Record<string, unknown>)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) continue;
    if (pruneOld && dateKey < cutoff) continue;
    if (!val || typeof val !== 'object') continue;
    const dayObj = val as Partial<DietDayLog>;
    const rawItems = Array.isArray(dayObj.items) ? dayObj.items : [];
    const items: DietLogItem[] = [];
    for (const it of rawItems) {
      if (!it || typeof it !== 'object') continue;
      const o = it as Partial<DietLogItem>;
      if (typeof o.id !== 'string' || typeof o.name !== 'string') continue;
      const mealSlot: DietMealSlot | undefined =
        typeof o.mealSlot === 'string' && VALID_MEAL_SLOTS.has(o.mealSlot as DietMealSlot)
          ? (o.mealSlot as DietMealSlot)
          : undefined;
      const rawWeight =
        typeof o.weightGrams === 'number' && Number.isFinite(o.weightGrams) && o.weightGrams > 0
          ? Math.round(o.weightGrams * 10) / 10
          : null;
      const validState =
        o.stateLabel === 'cooked' || o.stateLabel === 'raw' || o.stateLabel === 'ready'
          ? o.stateLabel
          : undefined;
      const p100 =
        o.per100g &&
        typeof o.per100g === 'object' &&
        typeof o.per100g.kcal === 'number' &&
        Number.isFinite(o.per100g.kcal)
          ? {
              kcal: Math.max(0, o.per100g.kcal),
              protein: Math.max(0, Number(o.per100g.protein) || 0),
              carbs: Math.max(0, Number(o.per100g.carbs) || 0),
              fat: Math.max(0, Number(o.per100g.fat) || 0),
            }
          : undefined;
      items.push({
        id: o.id,
        foodId: typeof o.foodId === 'string' ? o.foodId : undefined,
        mealSlot,
        name: o.name,
        servingLabel: typeof o.servingLabel === 'string' ? o.servingLabel : '1 serving',
        qty: typeof o.qty === 'number' && Number.isFinite(o.qty) && o.qty > 0 ? o.qty : 1,
        weightGrams: rawWeight,
        measureUnit: o.measureUnit === 'ml' ? 'ml' : o.measureUnit === 'g' ? 'g' : undefined,
        unitLabel: typeof o.unitLabel === 'string' ? o.unitLabel : undefined,
        stateLabel: validState,
        defaultGramsPerUnit:
          typeof o.defaultGramsPerUnit === 'number' &&
          Number.isFinite(o.defaultGramsPerUnit) &&
          o.defaultGramsPerUnit > 0
            ? o.defaultGramsPerUnit
            : undefined,
        per100g: p100,
        iconKey: typeof o.iconKey === 'string' ? o.iconKey : undefined,
        kcal: typeof o.kcal === 'number' && Number.isFinite(o.kcal) && o.kcal >= 0 ? o.kcal : 0,
        protein: typeof o.protein === 'number' && Number.isFinite(o.protein) && o.protein >= 0 ? o.protein : 0,
        carbs: typeof o.carbs === 'number' && Number.isFinite(o.carbs) && o.carbs >= 0 ? o.carbs : 0,
        fat: typeof o.fat === 'number' && Number.isFinite(o.fat) && o.fat >= 0 ? o.fat : 0,
        isCustom: Boolean(o.isCustom),
      });
    }
    const waterGlasses =
      typeof dayObj.waterGlasses === 'number' && Number.isFinite(dayObj.waterGlasses) && dayObj.waterGlasses >= 0
        ? Math.min(30, Math.round(dayObj.waterGlasses))
        : 0;
    if (items.length > 0 || waterGlasses > 0) {
      out[dateKey] = { items, waterGlasses };
    }
  }
  return out;
}

export function loadDietLogsSync(): DietLogsMap {
  try {
    const raw = localStorage.getItem(DIET_LOGS_KEY);
    if (!raw) return {};
    // Prune >30-day entries strictly on initial load/mount
    return normalizeDietLogsMap(JSON.parse(raw), true);
  } catch {
    return {};
  }
}

export function saveDietLogsSync(logs: DietLogsMap): void {
  try {
    // Fast direct write without re-pruning on every tap
    localStorage.setItem(DIET_LOGS_KEY, JSON.stringify(logs));
  } catch {
    // ignore storage errors
  }
}

/* =========================================================
   Diet Favorites / Pinned Foods (dietFavorites_v1)
   ========================================================= */
export const DIET_FAVORITES_KEY = 'dietFavorites_v1';

export const DEFAULT_DIET_FAVORITES: DietFavorites = {
  foodIds: [],
  customFoods: [],
};

export function normalizeDietFavorites(raw: unknown): DietFavorites {
  if (!raw || typeof raw !== 'object') {
    return { foodIds: [], customFoods: [] };
  }
  const obj = raw as Record<string, unknown>;
  const seenIds = new Set<string>();
  const foodIds: string[] = [];
  if (Array.isArray(obj.foodIds)) {
    for (const id of obj.foodIds) {
      if (typeof id === 'string' && id.trim() && !seenIds.has(id)) {
        seenIds.add(id);
        foodIds.push(id);
      }
    }
  }
  const seenCustom = new Set<string>();
  const customFoods: FavoriteCustomFood[] = [];
  if (Array.isArray(obj.customFoods)) {
    for (const cf of obj.customFoods) {
      if (!cf || typeof cf !== 'object') continue;
      const c = cf as Record<string, unknown>;
      if (typeof c.id !== 'string' || !c.id.trim() || seenCustom.has(c.id)) continue;
      if (typeof c.name !== 'string' || !c.name.trim()) continue;
      seenCustom.add(c.id);
      const validState =
        c.stateLabel === 'cooked' || c.stateLabel === 'raw' || c.stateLabel === 'ready'
          ? c.stateLabel
          : 'ready';
      const validType =
        c.foodType === 'egg' || c.foodType === 'non_veg' ? c.foodType : 'veg';
      const p100 =
        c.per100g &&
        typeof c.per100g === 'object' &&
        typeof (c.per100g as Record<string, unknown>).kcal === 'number' &&
        Number.isFinite((c.per100g as Record<string, unknown>).kcal)
          ? {
              kcal: Math.max(0, Number((c.per100g as Record<string, unknown>).kcal) || 0),
              protein: Math.max(0, Number((c.per100g as Record<string, unknown>).protein) || 0),
              carbs: Math.max(0, Number((c.per100g as Record<string, unknown>).carbs) || 0),
              fat: Math.max(0, Number((c.per100g as Record<string, unknown>).fat) || 0),
            }
          : undefined;
      customFoods.push({
        id: c.id,
        name: c.name.trim(),
        unitLabel: typeof c.unitLabel === 'string' && c.unitLabel.trim() ? c.unitLabel : 'serving',
        defaultGramsPerUnit:
          typeof c.defaultGramsPerUnit === 'number' &&
          Number.isFinite(c.defaultGramsPerUnit) &&
          c.defaultGramsPerUnit > 0
            ? c.defaultGramsPerUnit
            : 100,
        measureUnit: c.measureUnit === 'ml' ? 'ml' : 'g',
        stateLabel: validState,
        per100g: p100,
        kcal: typeof c.kcal === 'number' && Number.isFinite(c.kcal) && c.kcal >= 0 ? c.kcal : 0,
        protein: typeof c.protein === 'number' && Number.isFinite(c.protein) && c.protein >= 0 ? c.protein : 0,
        carbs: typeof c.carbs === 'number' && Number.isFinite(c.carbs) && c.carbs >= 0 ? c.carbs : 0,
        fat: typeof c.fat === 'number' && Number.isFinite(c.fat) && c.fat >= 0 ? c.fat : 0,
        foodType: validType,
        iconKey: typeof c.iconKey === 'string' ? c.iconKey : 'custom_plate',
      });
    }
  }
  return { foodIds, customFoods };
}

export function mergeDietFavorites(base: DietFavorites, incoming: DietFavorites): DietFavorites {
  const seenIds = new Set<string>(base.foodIds);
  const foodIds = [...base.foodIds];
  for (const id of incoming.foodIds) {
    if (!seenIds.has(id)) {
      seenIds.add(id);
      foodIds.push(id);
    }
  }
  const seenCustom = new Set<string>(base.customFoods.map((c) => c.id));
  const customFoods = [...base.customFoods];
  for (const cf of incoming.customFoods) {
    if (!seenCustom.has(cf.id)) {
      seenCustom.add(cf.id);
      customFoods.push(cf);
    }
  }
  return { foodIds, customFoods };
}

export function loadDietFavoritesSync(): DietFavorites {
  try {
    const raw = localStorage.getItem(DIET_FAVORITES_KEY);
    if (!raw) return { foodIds: [], customFoods: [] };
    return normalizeDietFavorites(JSON.parse(raw));
  } catch {
    return { foodIds: [], customFoods: [] };
  }
}

export function saveDietFavoritesSync(favs: DietFavorites): void {
  try {
    localStorage.setItem(DIET_FAVORITES_KEY, JSON.stringify(favs));
  } catch {
    // ignore storage errors
  }
}

export function normalizeAppLocale(raw: unknown): AppLocale {
  if (typeof raw === 'string' && VALID_LOCALES.has(raw as AppLocale)) {
    return raw as AppLocale;
  }
  return 'en-US';
}

export function loadAppLanguageSync(): AppLocale {
  try {
    const raw = localStorage.getItem(APP_LANGUAGE_KEY);
    return normalizeAppLocale(raw);
  } catch {
    return 'en-US';
  }
}

export function saveAppLanguageSync(locale: AppLocale): void {
  try {
    localStorage.setItem(APP_LANGUAGE_KEY, normalizeAppLocale(locale));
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
