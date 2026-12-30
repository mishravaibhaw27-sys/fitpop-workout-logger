import type {
  BodyProfile,
  Exercise,
  GuideCircuitMeta,
  GuideExerciseEntry,
  GuideFocus,
  GuideIntensity,
  WeeklyRoutineExercise,
  WorkoutMode,
} from '../types/workout';

export interface SummaryExerciseInput {
  exerciseId: string;
  name?: string;
  sets: number;
  repsText?: string;
  setBreakdown?: string;
  restSeconds?: number;
  isFinisher?: boolean;
  movementRole?: Exercise['movementRole'];
}

export interface WorkoutSummaryContext {
  intensity?: GuideIntensity;
  focus?: GuideFocus;
  circuitMeta?: GuideCircuitMeta;
  mode?: WorkoutMode | 'mixed' | 'home';
  exerciseMap?: Map<string, Exercise>;
}

export interface WorkoutSummaryResult {
  avgCalories: number;
  minCalories: number;
  maxCalories: number;
  totalSets: number;
  exerciseCount: number;
  rounds?: number;
  totalActiveSec: number;
  totalRestSec: number;
  totalDurationSec: number;
  totalActiveMin: number;
  totalRestMin: number;
  totalDurationMin: number;
  weightUsedKg: number;
  isUsingDefaultWeight: boolean;
  bmrFactor: number;
}

export const DEFAULT_REFERENCE_WEIGHT_KG = 70;

const HEAVY_COMPOUND_IDS = new Set<string>([
  'bench-press',
  'incline-bench-press',
  'decline-bench-press',
  'deadlift',
  'romanian-deadlift',
  'barbell-squat',
  'front-squat',
  'hack-squat',
  'leg-press',
  'overhead-press',
  'bent-over-row',
  't-bar-row',
  'pull-ups',
  'chin-ups',
  'chest-dips',
  'close-grip-bench',
  'hip-thrust',
]);

const MODERATE_COMPOUND_IDS = new Set<string>([
  'incline-db-press',
  'flat-db-press',
  'db-squeeze-press',
  'machine-chest-press',
  'seated-db-shoulder-press',
  'arnold-press',
  'machine-shoulder-press',
  'lat-pulldown',
  'close-grip-pulldown',
  'assisted-pull-ups',
  'seated-cable-row',
  'chest-supported-row',
  'machine-row',
  'single-arm-row',
  'bent-over-db-row',
  'goblet-squat',
  'bulgarian-split-squat',
  'bulgarian-split-squat-bw',
  'lunges',
  'db-reverse-lunges',
  'reverse-lunges',
  'db-rdl',
  'glute-bias-rdl',
  'smith-hip-thrust',
  'db-hip-thrust',
  'push-ups',
  'wide-push-ups',
  'incline-push-ups',
  'decline-push-ups',
  'archer-push-ups',
  'pike-push-ups',
  'elevated-pike-push-up',
  'inverted-row',
  'tricep-dips',
]);

const JUGAAD_HEAVY_IDS = new Set<string>([
  'jugaad-backpack-squat',
  'jugaad-backpack-row',
  'jugaad-bucket-row',
  'jugaad-backpack-pushups',
  'jugaad-stair-step-up',
]);

const JUGAAD_MOD_ISOLATION_IDS = new Set<string>([
  'jugaad-backpack-curl',
  'jugaad-bucket-curl',
  'jugaad-leg-towel-curl',
  'jugaad-towel-floor-pull',
  'jugaad-bottle-lateral-raise',
  'jugaad-bottle-rear-delt-fly',
  'jugaad-bucket-shrugs',
  'jugaad-backpack-oh-tricep',
  'jugaad-towel-hamstring-curl',
  'jugaad-backpack-calf-raise',
]);

const JUGAAD_GRIP_IDS = new Set<string>([
  'jugaad-towel-wring',
  'jugaad-bucket-hold-wrist',
]);

const HEAVY_COMPOUND_REGEX =
  /\b(squat|deadlift|bench press|overhead press|barbell row|bent-over row|t-bar|leg press|pull-?up|chin-?up|hip thrust)\b/i;

const MODERATE_COMPOUND_REGEX =
  /\b(db press|dumbbell press|shoulder press|arnold press|pulldown|cable row|single-arm row|machine row|push-?up|lunge|dip|split squat|inverted row)\b/i;

const HOLD_REGEX = /\bhold\b|\bsit\b|\bplank\b|\bhang\b|\bs\s*(?:hold)?$/i;

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function parseRangeMidpoint(text: string): number | null {
  // Handle "8–12", "8-12", "30-45s"
  const rangeMatch = text.match(/(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)/);
  if (rangeMatch) {
    const a = Number(rangeMatch[1]);
    const b = Number(rangeMatch[2]);
    if (Number.isFinite(a) && Number.isFinite(b)) return (a + b) / 2;
  }
  const singleMatch = text.match(/(\d+(?:\.\d+)?)/);
  if (singleMatch) {
    const a = Number(singleMatch[1]);
    if (Number.isFinite(a)) return a;
  }
  return null;
}

/**
 * Estimates whether a text prescription is a timed isometric hold in seconds.
 */
function parseHoldSeconds(text: string | undefined, name: string | undefined): number | null {
  const combined = text ?? '';
  if (/\d+\s*[–-]?\s*\d*\s*s\b/i.test(combined) || /hold/i.test(combined)) {
    const mid = parseRangeMidpoint(combined);
    if (mid !== null) return clamp(Math.round(mid), 15, 120);
  }
  if (name && HOLD_REGEX.test(name) && !/crunch|raise|curl|extension/i.test(name)) {
    return 40;
  }
  return null;
}

/**
 * Parses average reps per set from rep strings like "8–12 reps", "25–30 reps", or
 * multi-part set breakdowns like "1 Top × 3–5 · 2 Back-off × 6–8".
 */
function parseAverageReps(repsText?: string, setBreakdown?: string): number | null {
  if (setBreakdown && setBreakdown.includes('×')) {
    const segmentRegex = /(\d+)\s*[^×]*×\s*(\d+(?:[–-]\d+)?)/g;
    let totalWeighted = 0;
    let totalCount = 0;
    let match: RegExpExecArray | null;
    while ((match = segmentRegex.exec(setBreakdown)) !== null) {
      const setCount = Number(match[1]);
      const mid = parseRangeMidpoint(match[2]);
      if (Number.isFinite(setCount) && setCount > 0 && mid !== null) {
        totalWeighted += setCount * mid;
        totalCount += setCount;
      }
    }
    if (totalCount > 0) return totalWeighted / totalCount;
  }

  if (repsText && repsText.trim()) {
    if (repsText.includes('/')) {
      const parts = repsText
        .split('/')
        .map((p) => parseRangeMidpoint(p))
        .filter((n): n is number => n !== null);
      if (parts.length > 0) {
        return parts.reduce((a, b) => a + b, 0) / parts.length;
      }
    }
    return parseRangeMidpoint(repsText);
  }
  return null;
}

function classifyMovement(
  item: SummaryExerciseInput,
  ex?: Exercise
): 'heavy' | 'moderate' | 'isolation' {
  const id = item.exerciseId;
  const label = item.name ?? ex?.name ?? id;

  if (HEAVY_COMPOUND_IDS.has(id)) return 'heavy';
  if (MODERATE_COMPOUND_IDS.has(id)) return 'moderate';
  if (ex?.movementRole === 'primary' && !/curl|raise|fly|pushdown|calf|shrug|kickback/i.test(label)) {
    return 'heavy';
  }
  if (HEAVY_COMPOUND_REGEX.test(label) && !/db|dumbbell|cable|machine|goblet|bulgarian|split/i.test(label)) {
    return 'heavy';
  }
  if (MODERATE_COMPOUND_REGEX.test(label)) return 'moderate';
  if (ex?.movementRole === 'secondary') return 'moderate';
  return 'isolation';
}

function getDefaultRestSec(
  id: string,
  kind: 'heavy' | 'moderate' | 'isolation',
  isFinisher?: boolean
): number {
  if (isFinisher) return 60;
  if (JUGAAD_HEAVY_IDS.has(id)) return 75;
  if (JUGAAD_MOD_ISOLATION_IDS.has(id)) return 60;
  if (JUGAAD_GRIP_IDS.has(id)) return 45;
  if (kind === 'heavy') return 120;
  if (kind === 'moderate') return 90;
  return 60;
}

function getExerciseActiveMet(id: string, fallbackActiveMET: number): number {
  if (JUGAAD_HEAVY_IDS.has(id)) return 8.4;
  if (JUGAAD_MOD_ISOLATION_IDS.has(id)) return 7.0;
  if (JUGAAD_GRIP_IDS.has(id)) return 6.2;
  return fallbackActiveMET;
}

function getActiveSecPerSet(
  item: SummaryExerciseInput,
  kind: 'heavy' | 'moderate' | 'isolation',
  name?: string
): number {
  if (item.isFinisher) return 48;

  const holdSec = parseHoldSeconds(item.repsText, name);
  if (holdSec !== null) return holdSec;

  const avgReps = parseAverageReps(item.repsText, item.setBreakdown);
  if (avgReps !== null) {
    if (avgReps <= 5) return 22;
    if (avgReps >= 18) return clamp(Math.round(avgReps * 2.2), 40, 85);
    return clamp(Math.round(avgReps * 3.0), 30, 55);
  }

  // Realistic defaults when repsText isn't specified (e.g. Plan routines)
  if (kind === 'heavy' || kind === 'moderate') return 38;
  return 35;
}

/**
 * Optional Mifflin-St Jeor daily resting BMR (kcal/day) when age & sex are entered.
 */
export function computeBmr(profile: BodyProfile): number | null {
  if (
    profile.weightKg === null ||
    profile.heightCm === null ||
    profile.age == null ||
    !profile.sex
  ) {
    return null;
  }
  const base = 10 * profile.weightKg + 6.25 * profile.heightCm - 5 * profile.age;
  return Math.round(profile.sex === 'male' ? base + 5 : base - 161);
}

/**
 * Computes BMI value and neutral label when weight & height are provided.
 */
export function computeBmi(profile: BodyProfile): { value: number; label: string } | null {
  if (profile.weightKg === null || profile.heightCm === null || profile.heightCm <= 0) {
    return null;
  }
  const hM = profile.heightCm / 100;
  const raw = profile.weightKg / (hM * hM);
  const value = Math.round(raw * 10) / 10;
  let label = 'Healthy range';
  if (value < 18.5) label = 'Underweight range';
  else if (value < 25) label = 'Healthy range';
  else if (value < 30) label = 'Above typical range';
  else label = 'Elevated range';
  return { value, label };
}

function getBmrScaleFactor(profile: BodyProfile): number {
  const bmr = computeBmr(profile);
  if (bmr === null || profile.weightKg === null) return 1.0;
  // Standard reference BMR for a 70 kg adult (~1650 kcal) scaled by weight ratio
  const expectedRef = 1650 * (profile.weightKg / DEFAULT_REFERENCE_WEIGHT_KG);
  if (expectedRef <= 0) return 1.0;
  return clamp(bmr / expectedRef, 0.85, 1.15);
}

function getMetPair(intensity: GuideIntensity | undefined): { activeMET: number; restMET: number } {
  if (intensity === 'high') return { activeMET: 9.2, restMET: 2.3 };
  if (intensity === 'low') return { activeMET: 6.2, restMET: 1.9 };
  return { activeMET: 7.8, restMET: 2.1 };
}

/**
 * Pure deterministic workout calorie burn, duration, set, and rest estimator.
 * Never double-counts trailing rest after the final set (N total sets => N - 1 rest intervals).
 */
export function calculateWorkoutSummary(
  items: SummaryExerciseInput[],
  profile: BodyProfile | null | undefined,
  context: WorkoutSummaryContext = {}
): WorkoutSummaryResult {
  const safeProfile: BodyProfile = profile ?? {
    weightKg: null,
    weightUnit: 'kg',
    heightCm: null,
    heightUnit: 'cm',
    age: null,
    sex: null,
  };
  const isUsingDefaultWeight = safeProfile.weightKg === null;
  const weightUsedKg = safeProfile.weightKg ?? DEFAULT_REFERENCE_WEIGHT_KG;
  const bmrFactor = getBmrScaleFactor(safeProfile);
  const { activeMET, restMET } = getMetPair(context.intensity);

  const validItems = items.filter((it) => it && it.sets > 0);
  const exerciseCount = validItems.length;

  // Dedicated exact Cardio Circuit MET estimator for Fat Loss mode (20 / 40 / 60 min)
  if (context.focus === 'fat_loss' && context.circuitMeta) {
    const cm = context.circuitMeta;
    const totalWorkSec = exerciseCount * cm.rounds * cm.workSec;
    const intraRestSec = Math.max(0, exerciseCount - 1) * cm.rounds * cm.restSec;
    const betweenRoundsSec = Math.max(0, cm.rounds - 1) * cm.roundBreakSec;
    const totalRestSec = intraRestSec + betweenRoundsSec;
    const warmCoolSec = cm.warmupSec + cm.cooldownSec;
    const totalActiveSec = totalWorkSec + warmCoolSec;
    const totalDurationSec = totalWorkSec + totalRestSec + warmCoolSec;

    const cardioMets =
      context.intensity === 'low'
        ? { activeMET: 4.0, restMET: 1.9, wcMET: 2.8 }
        : context.intensity === 'high'
        ? { activeMET: 8.6, restMET: 2.6, wcMET: 3.2 }
        : { activeMET: 6.4, restMET: 2.2, wcMET: 3.0 };

    const kcalFactor = (3.5 * weightUsedKg) / 200;
    const rawCalories =
      ((totalWorkSec / 60) * cardioMets.activeMET +
        (totalRestSec / 60) * cardioMets.restMET +
        (warmCoolSec / 60) * cardioMets.wcMET) *
      kcalFactor *
      bmrFactor;

    return {
      avgCalories: Math.max(0, Math.round(rawCalories)),
      minCalories: Math.max(0, Math.round(rawCalories * 0.85)),
      maxCalories: Math.max(0, Math.round(rawCalories * 1.15)),
      totalSets: exerciseCount * cm.rounds,
      exerciseCount,
      rounds: cm.rounds,
      totalActiveSec,
      totalRestSec,
      totalDurationSec,
      totalActiveMin: Math.round(totalWorkSec / 60),
      totalRestMin: Math.round(totalRestSec / 60),
      totalDurationMin: Math.round(totalDurationSec / 60),
      weightUsedKg,
      isUsingDefaultWeight,
      bmrFactor,
    };
  }

  let totalSets = 0;
  let totalActiveSec = 0;
  let totalRestSec = 0;
  let weightedActiveMetMin = 0;

  validItems.forEach((item, idx) => {
    const sets = Math.max(1, Math.round(item.sets));
    const ex = context.exerciseMap?.get(item.exerciseId);
    const kind = classifyMovement(item, ex);
    const restSec =
      typeof item.restSeconds === 'number' && Number.isFinite(item.restSeconds) && item.restSeconds > 0
        ? Math.round(item.restSeconds)
        : getDefaultRestSec(item.exerciseId, kind, item.isFinisher);
    const activePerSet = getActiveSecPerSet(item, kind, item.name ?? ex?.name);
    const itemActiveSec = sets * activePerSet;

    totalSets += sets;
    totalActiveSec += itemActiveSec;
    weightedActiveMetMin += (itemActiveSec / 60) * getExerciseActiveMet(item.exerciseId, activeMET);

    // Intra-exercise rest between sets of this exercise
    if (sets > 1) {
      totalRestSec += (sets - 1) * restSec;
    }
    // Single transition rest to the next exercise (NEVER after the very last exercise)
    if (idx < validItems.length - 1) {
      totalRestSec += restSec;
    }
  });

  const totalDurationSec = totalActiveSec + totalRestSec;
  const totalActiveMin = totalActiveSec / 60;
  const totalRestMin = totalRestSec / 60;
  const totalDurationMin = totalDurationSec / 60;

  // ACSM MET formula: kcal = MET * 3.5 * weightKg / 200 * minutes
  const kcalFactor = (3.5 * weightUsedKg) / 200;
  const rawCalories = (weightedActiveMetMin + restMET * totalRestMin) * kcalFactor * bmrFactor;

  const avgCalories = Math.max(0, Math.round(rawCalories));
  const minCalories = Math.max(0, Math.round(rawCalories * 0.85));
  const maxCalories = Math.max(0, Math.round(rawCalories * 1.15));

  return {
    avgCalories,
    minCalories,
    maxCalories,
    totalSets,
    exerciseCount,
    totalActiveSec,
    totalRestSec,
    totalDurationSec,
    totalActiveMin: Math.round(totalActiveMin),
    totalRestMin: Math.round(totalRestMin),
    totalDurationMin: Math.round(totalDurationMin),
    weightUsedKg,
    isUsingDefaultWeight,
    bmrFactor,
  };
}

export function guideEntriesToSummaryInputs(
  entries: GuideExerciseEntry[],
  exerciseMap?: Map<string, Exercise>
): SummaryExerciseInput[] {
  return entries.map((e) => {
    const ex = exerciseMap?.get(e.exerciseId);
    return {
      exerciseId: e.exerciseId,
      name: ex?.name,
      sets: e.sets,
      repsText: e.reps,
      setBreakdown: e.setBreakdown,
      restSeconds: e.restSeconds,
      movementRole: ex?.movementRole,
    };
  });
}

export function planExercisesToSummaryInputs(
  exercises: WeeklyRoutineExercise[],
  exerciseMap?: Map<string, Exercise>
): SummaryExerciseInput[] {
  return exercises.map((item) => {
    const ex = exerciseMap?.get(item.exerciseId);
    return {
      exerciseId: item.exerciseId,
      name: ex?.name,
      sets: item.sets,
      repsText: item.isFinisher ? undefined : item.repNote,
      isFinisher: item.isFinisher,
      movementRole: ex?.movementRole,
    };
  });
}

export function formatDurationCompact(totalMinutes: number): string {
  const mins = Math.max(1, Math.round(totalMinutes));
  if (mins < 60) return `~${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `~${h}h` : `~${h}h ${String(m).padStart(2, '0')}m`;
}

export function formatWeightForProfile(profile: BodyProfile): string | null {
  if (profile.weightKg === null) return null;
  if (profile.weightUnit === 'lbs') {
    const lb = Math.round(profile.weightKg * 2.20462);
    return `${lb} lb`;
  }
  return `${Number.isInteger(profile.weightKg) ? profile.weightKg : profile.weightKg.toFixed(1)} kg`;
}
