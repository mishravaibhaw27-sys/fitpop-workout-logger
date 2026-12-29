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

export type GuideLocation = 'home' | 'gym';
export type GuideLevel = 'beginner' | 'intermediate' | 'advanced';
export type GuideIntensity = 'low' | 'medium' | 'high';
export type GuideFocus = 'muscle' | 'strength';

export type ExerciseLocation = 'gym' | 'home' | 'both';
export type ExerciseEquipment =
  | 'bodyweight'
  | 'dumbbell'
  | 'barbell'
  | 'cable'
  | 'machine'
  | 'band'
  | 'bench'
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
  | 'hanging_leg_raise';

export type WeightUnit = 'kg' | 'lbs';
export type VoiceLang = 'hi-IN' | 'en-IN';
export type ThemeMode = 'light' | 'dark';
export type AppTab = 'workouts' | 'session' | 'guide' | 'progress' | 'calendar' | 'backup';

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
  equipment?: ExerciseEquipment;
  isEssential?: boolean;
  difficulty?: ExerciseDifficulty;
  subRegion?: string;
  subRegionLabel?: string;
  movementRole?: MovementRole;
  isCustom?: boolean;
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
export interface GuideExerciseEntry {
  exerciseId: string;
  muscleGroup: GuideMuscle | 'Core'; // 'Core' kept for legacy saved guides
  sets: number;
  reps: string; // e.g. "8–10 reps" or "25–35s hold"
  restSeconds: number;
  subRegion?: string;
  subRegionLabel?: string;
  rir?: string;
  setBreakdown?: string; // e.g. "1 Top × 3–5 · 1 Back-off × 6–8"
  setTags?: Array<'top' | 'backoff' | 'work'>;
  coachNote?: string;
}

export interface SavedWorkoutGuide {
  key: string; // canonical: gym__level__intensity__focus__sortedMuscles (legacy keys still readable)
  location: GuideLocation;
  level: GuideLevel;
  intensity?: GuideIntensity;
  focus?: GuideFocus;
  muscleGroups: Array<GuideMuscle | 'Core'>;
  title: string; // e.g. "Back & Biceps"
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
