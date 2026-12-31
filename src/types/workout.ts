export type MuscleGroup =
  | 'Chest'
  | 'Back'
  | 'Shoulders'
  | 'Traps'
  | 'Biceps'
  | 'Triceps'
  | 'Forearms'
  | 'Abs'
  | 'Legs'
  | 'Glutes'
  | 'Calves'
  | 'Full Body'
  | 'Arms' // Legacy backward-compatible alias
  | 'Core'; // Legacy backward-compatible alias

export type GuideMuscle =
  | 'Chest'
  | 'Back'
  | 'Shoulders'
  | 'Traps'
  | 'Biceps'
  | 'Triceps'
  | 'Forearms'
  | 'Abs'
  | 'Legs'
  | 'Glutes'
  | 'Calves';

export type WorkoutMode = 'gym' | 'home_bodyweight' | 'home_dumbbells';
export type GuideLocation = 'home' | 'gym' | 'home_bodyweight' | 'home_dumbbells';
export type GuideLevel = 'beginner' | 'intermediate' | 'advanced';
export type GuideIntensity = 'low' | 'medium' | 'high';
export type GuideFocus = 'muscle' | 'strength' | 'fat_loss';

export type ExerciseLocation = 'gym' | 'home' | 'both';
export type ExerciseEquipment =
  | 'bodyweight'
  | 'dumbbell'
  | 'barbell'
  | 'cable'
  | 'machine'
  | 'band'
  | 'bench'
  | 'chair-bench'
  | 'pullup-bar';
export type ExerciseDifficulty = 'beginner' | 'intermediate' | 'advanced';
export type MovementRole = 'primary' | 'secondary' | 'isolation';

export type AnimationKey =
  | 'bench_press'
  | 'incline_bench'
  | 'pushup'
  | 'cable_fly'
  | 'db_fly'
  | 'pullup'
  | 'lat_pulldown'
  | 'bent_row'
  | 'seated_row'
  | 'single_arm_row'
  | 'squat'
  | 'leg_press'
  | 'rdl'
  | 'deadlift'
  | 'lunges'
  | 'leg_curl'
  | 'ohp'
  | 'lateral_raise'
  | 'rear_delt_fly'
  | 'front_raise'
  | 'bicep_curl'
  | 'hammer_curl'
  | 'tricep_pushdown'
  | 'skull_crusher'
  | 'concentration_curl'
  | 'plank'
  | 'crunches'
  | 'hanging_leg_raise'
  | 'jumping_jacks'
  | 'high_knees'
  | 'shadow_boxing'
  | 'burpee'
  | 'treadmill_walk';

export type WeightUnit = 'kg' | 'lbs';
export type HeightUnit = 'cm' | 'ft_in';
export type VoiceLang = 'hi-IN' | 'en-IN';
export type ThemeMode = 'light' | 'dark';
export type AppTab = 'workouts' | 'session' | 'plan' | 'guide' | 'progress' | 'calendar' | 'backup';

export type BodyTypeId =
  | 'ectomorph'
  | 'ecto_mesomorph'
  | 'mesomorph'
  | 'meso_endomorph'
  | 'endomorph'
  | 'ecto_endomorph';

export type AppLocale = 'en-US' | 'en-GB' | 'hi' | 'hi-Latn' | 'zh-CN' | 'ja';

export type DietMealSlot = 'morning' | 'afternoon' | 'evening' | 'night';
export type DietGoalType = 'fat_loss' | 'maintain' | 'muscle_gain';
export type DietActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type DietPreference = 'veg' | 'eggetarian' | 'non_veg';
export type FoodStateLabel = 'cooked' | 'raw' | 'ready';
export type FoodMeasureUnit = 'g' | 'ml';

export interface MacroPer100g {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface DietGoals {
  goal: DietGoalType;
  activity: DietActivityLevel;
  dietPref: DietPreference;
  customTargetKcal?: number | null;
}

export interface DietLogItem {
  id: string;
  foodId?: string;
  mealSlot?: DietMealSlot; // Legacy field kept optional for backward compatibility
  name: string;
  servingLabel: string;
  qty: number;
  weightGrams?: number | null;
  measureUnit?: FoodMeasureUnit;
  unitLabel?: string;
  stateLabel?: FoodStateLabel;
  defaultGramsPerUnit?: number;
  per100g?: MacroPer100g;
  iconKey?: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  isCustom?: boolean;
}

export interface FavoriteCustomFood {
  id: string;
  name: string;
  unitLabel: string;
  defaultGramsPerUnit: number;
  measureUnit?: FoodMeasureUnit;
  stateLabel: FoodStateLabel;
  per100g?: MacroPer100g;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  foodType: 'veg' | 'egg' | 'non_veg';
  iconKey?: string;
}

export interface DietFavorites {
  foodIds: string[];
  customFoods: FavoriteCustomFood[];
}

export interface DietDayLog {
  items: DietLogItem[];
  waterGlasses: number;
}

export type DietLogsMap = Record<string, DietDayLog>;

export interface BodyProfile {
  weightKg: number | null;
  weightUnit: WeightUnit;
  heightCm: number | null;
  heightUnit: HeightUnit;
  age?: number | null;
  sex?: 'male' | 'female' | null;
  bodyFatPct?: number | null;
  bodyType?: BodyTypeId | null;
}

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  animationKey: AnimationKey;
  aliases: string[];
  isBodyweight?: boolean;
  defaultUnit?: WeightUnit;
  gifUrl?: string;
  tip?: string;
  formCue?: string;
  location?: ExerciseLocation;
  modes?: WorkoutMode[];
  requiresBar?: boolean;
  equipment?: ExerciseEquipment;
  isEssential?: boolean;
  difficulty?: ExerciseDifficulty;
  subRegion?: string;
  subRegionLabel?: string;
  movementRole?: MovementRole;
  isCustom?: boolean;
  isJugaad?: boolean;
  jugaadItem?: string;
  isCardio?: boolean;
  cardioTier?: 'low' | 'medium' | 'high';
  impact?: 'none' | 'low' | 'high';
  usageCount?: number;
  lastLoggedAt?: string | null;
}

export interface ExerciseOverride {
  gifUrl?: string;
  usageCount: number;
  lastLoggedAt: string | null;
}

export interface WorkoutLog {
  id: string;
  exerciseId: string;
  date: string; // YYYY-MM-DD (local date)
  timestamp: string; // ISO timestamp
  weight: number; // 0 for bodyweight
  unit: WeightUnit;
  reps: number;
  isBodyweight?: boolean;
  isPR?: boolean;
  note?: string;
}

/* =========================================================
   Guide — Deterministic Saved Workout Reference Lists
   ========================================================= */
export interface GuideCircuitMeta {
  rounds: number;
  warmupSec: number;
  cooldownSec: number;
  workSec: number;
  restSec: number;
  roundBreakSec: number;
  targetMinutes: number;
}

export interface GuideExerciseEntry {
  exerciseId: string;
  muscleGroup: GuideMuscle | 'Core' | 'Full Body'; // 'Core' legacy, 'Full Body' fat_loss circuits
  sets: number;
  reps: string; // e.g. "8–10 reps", "25–35s hold", or "35s work"
  restSeconds: number;
  workSeconds?: number;
  repCue?: string;
  subRegion?: string;
  subRegionLabel?: string;
  rir?: string;
  setBreakdown?: string; // e.g. "1 Top × 3–5 · 1 Back-off × 6–8"
  setTags?: Array<'top' | 'backoff' | 'work'>;
  coachNote?: string;
}

export interface SavedWorkoutGuide {
  key: string; // canonical: mode__level__intensity__focus__sortedMuscles (or __fat_loss__fullbody)
  location: GuideLocation;
  level: GuideLevel;
  intensity?: GuideIntensity;
  focus?: GuideFocus;
  engineVersion?: number;
  includeJugaad?: boolean;
  circuitMeta?: GuideCircuitMeta;
  muscleGroups: Array<GuideMuscle | 'Core'>;
  title: string; // e.g. "Back & Biceps" or "Fat Loss · 40 min"
  entries: GuideExerciseEntry[];
  totalSets?: number;
  estimatedMinutes?: number;
  warmupNote?: string;
  rirLegend?: string;
  createdAt: string;
  lastViewedAt: string;
}

/* =========================================================
   Live Workout Sessions (Strictly Separate from Quick Logs)
   ========================================================= */
export interface SessionSet {
  id: string;
  setNumber: number;
  reps: number | null;
  weight: number | null; // Optional / nullable for reps-only sets
  weightUnit: WeightUnit;
  completed: boolean;
  completedAt: string | null;
  tag?: 'top' | 'backoff' | 'work';
  label?: string; // e.g. "1 Set to Failure"
}

export interface SessionExercise {
  id: string; // unique row instance inside the session
  exerciseId: string;
  name: string;
  muscleGroup: MuscleGroup;
  animationKey: AnimationKey;
  gifUrl?: string;
  sets: SessionSet[];
}

export interface SessionSummary {
  totalExercises: number;
  completedSets: number;
  totalReps: number;
  totalVolume: number; // sum of weight * reps where weight is entered
}

export interface WorkoutSession {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD (local date)
  startTime: string; // ISO timestamp
  startTimeDisplay: string; // e.g. "07:15 AM"
  endTime: string; // ISO timestamp
  endTimeDisplay: string; // e.g. "08:12 AM"
  durationSeconds: number;
  exercises: SessionExercise[];
  note?: string;
  summary: SessionSummary;
}

export interface ActiveWorkoutSession {
  id: string;
  title: string;
  date: string;
  startTime: string; // ISO timestamp
  startTimeDisplay: string;
  exercises: SessionExercise[];
  note?: string;
}

/* =========================================================
   Weekly Routine Planner (Plan Tab)
   ========================================================= */
export interface WeeklyRoutineExercise {
  id: string;
  exerciseId: string;
  sets: number;
  repNote?: string;
  isFinisher?: boolean;
}

export interface WeeklyRoutineDay {
  weekday: 1 | 2 | 3 | 4 | 5 | 6 | 0; // 1=Mon ... 6=Sat, 0=Sun
  dayLabel: string;
  shortLabel: string;
  title: string;
  focus?: string;
  isRestDay?: boolean;
  restQuote?: string;
  restTips?: string[];
  exercises: WeeklyRoutineExercise[];
}

export interface WeeklyRoutine {
  id: string;
  name: string;
  subtitle: string;
  tag?: string;
  mode: WorkoutMode | 'mixed';
  isFixed: boolean;
  days: WeeklyRoutineDay[];
  createdAt: string;
  updatedAt: string;
}

export interface AppSettings {
  theme: ThemeMode;
  themeVersion?: number;
  userName?: string | null;
  soundEnabled?: boolean;
  voiceLang: VoiceLang;
  defaultUnit: WeightUnit;
  weightStep: 1 | 2.5 | 5;
  lastBackupAt: string | null;
  backupReminderDismissedAt: string | null;
  lastSeenRewardMonth?: string | null;
}

export interface BackupPayload {
  schemaVersion: 1;
  app: string; // 'Grow Day By Day' or legacy 'FitPop'
  exportedAt: string;
  exercises: Record<string, ExerciseOverride>;
  customExercises: Exercise[];
  logs: WorkoutLog[];
  workoutSessions?: WorkoutSession[];
  savedWorkoutGuides?: SavedWorkoutGuide[];
  weeklyRoutines?: WeeklyRoutine[];
  fixedWeeklyRoutineOverride?: WeeklyRoutine | null;
  activeWeeklyRoutineId?: string | null;
  bodyProfile?: BodyProfile | null;
  dietGoals?: DietGoals | null;
  dietLogs?: DietLogsMap | null;
  dietFavorites?: DietFavorites | null;
  appLanguage?: AppLocale | null;
  settings: AppSettings;
}

export interface ParsedVoiceResult {
  rawTranscript: string;
  normalizedText: string;
  matchedExercise: Exercise | null;
  exerciseScore: number;
  weight: number | null;
  unit: WeightUnit;
  reps: number | null;
  isBodyweight: boolean;
  confidence: 'high' | 'medium' | 'low';
  reason: string;
}

export interface ToastData {
  id: string;
  title: string;
  subtitle?: string;
  tone: 'success' | 'info' | 'warning' | 'error';
  isPR?: boolean;
  logId?: string;
  canUndo?: boolean;
  canEdit?: boolean;
}
