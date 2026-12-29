export type MuscleGroup =
  | 'Chest'
  | 'Back'
  | 'Legs'
  | 'Shoulders'
  | 'Arms'
  | 'Core';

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
export type AppTab = 'workouts' | 'calendar' | 'backup';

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

export interface AppSettings {
  theme: ThemeMode;
  voiceLang: VoiceLang;
  defaultUnit: WeightUnit;
  weightStep: 1 | 2.5 | 5;
  lastBackupAt: string | null;
  backupReminderDismissedAt: string | null;
  lastSeenRewardMonth?: string | null;
}

export interface BackupPayload {
  schemaVersion: 1;
  app: 'FitPop';
  exportedAt: string;
  exercises: Record<string, ExerciseOverride>;
  customExercises: Exercise[];
  logs: WorkoutLog[];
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
