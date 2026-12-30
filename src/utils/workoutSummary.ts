import type {
  BodyProfile,
  Exercise,
  GuideCircuitMeta,
  GuideExerciseEntry,
  GuideFocus,
  GuideIntensity,
  GuideLevel,
  WeeklyRoutineExercise,
  WorkoutLog,
  WorkoutMode,
  WorkoutSession,
} from '../types/workout';

export type WorkoutPace = 'easy' | 'normal' | 'hard';
export type CalorieFormulaUsed = 'katch-mcardle' | 'mifflin-st-jeor' | 'weight-basic' | 'default-70kg';

export interface SummaryExerciseInput {
  exerciseId: string;
  name?: string;
  sets: number;
  repsText?: string;
  setBreakdown?: string;
  restSeconds?: number;
  workSeconds?: number;
  isFinisher?: boolean;
  movementRole?: Exercise['movementRole'];
  /** Optional exact logged per-set weight/reps (used in completed Session summaries) */
  loggedSets?: Array<{ weightKg: number | null; reps: number | null }>;
  setTags?: Array<'top' | 'backoff' | 'work'>;
  rir?: string;
}

export interface WorkoutSummaryContext {
  intensity?: GuideIntensity;
  focus?: GuideFocus;
  level?: GuideLevel;
  pace?: WorkoutPace;
  circuitMeta?: GuideCircuitMeta;
  mode?: WorkoutMode | 'mixed' | 'home';
  exerciseMap?: Map<string, Exercise>;
  /** Optional historical logs for 90-day median working weight lookups in Guide/Plan */
  logs?: WorkoutLog[];
  /** Optional actual logged workout duration override in seconds (for completed Sessions) */
  actualDurationSec?: number;
}

export interface WorkoutSummaryResult {
  // Primary multi-factor physiological outputs
  totalCalories: number;
  activeNetCalories: number;
  restingBaselineCalories: number;
  epocCalories: number;
  minTotalCalories: number;
  maxTotalCalories: number;
  avgMET: number;
  confidenceLabel: string;
  formulaUsed: CalorieFormulaUsed;
  usedLoggedWeightsCount: number;

  // Backward-compatible aliases
  avgCalories: number;
  minCalories: number;
  maxCalories: number;

  totalSets: number;
  exerciseCount: number;
  rounds?: number;
  warmupSec: number;
  cooldownSec: number;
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
export const DEFAULT_REFERENCE_HEIGHT_CM = 170;
export const DEFAULT_REFERENCE_AGE = 25;

// ============================================================
// Layer B — Biomechanical MET Categories (11 Exact Classes)
// ============================================================
type BiomechClass =
  | 'cardio_high'
  | 'full_body_explosive'
  | 'standing_heavy_compound'
  | 'cardio_mod'
  | 'high_rep_calisthenics'
  | 'loaded_carry'
  | 'supported_compound'
  | 'standing_isolation'
  | 'cardio_low'
  | 'seated_isolation'
  | 'isometric_hold';

const BIOMECH_MET: Record<BiomechClass, number> = {
  cardio_high: 9.8,
  full_body_explosive: 8.8,
  standing_heavy_compound: 8.5,
  cardio_mod: 7.4,
  high_rep_calisthenics: 7.2,
  loaded_carry: 6.8,
  supported_compound: 6.6,
  standing_isolation: 5.4,
  cardio_low: 4.1,
  seated_isolation: 4.4,
  isometric_hold: 4.0,
};

const CARDIO_HIGH_IDS = new Set(['full-burpees', 'jump-squats', 'high-knees']);
const FULL_BODY_EXPLOSIVE_IDS = new Set(['db-thrusters', 'db-swing', 'mountain-climbers', 'half-burpees']);
const STANDING_HEAVY_IDS = new Set([
  'barbell-squat', 'front-squat', 'deadlift', 'romanian-deadlift', 'db-rdl', 'glute-bias-rdl',
  'goblet-squat', 'bulgarian-split-squat', 'bulgarian-split-squat-bw', 'bent-over-row',
  'bent-over-db-row', 't-bar-row', 'overhead-press', 'pull-ups', 'chin-ups', 'assisted-pull-ups',
  'negative-chin-ups', 'hip-thrust', 'smith-hip-thrust', 'db-hip-thrust',
]);
const CARDIO_MOD_IDS = new Set(['jumping-jacks', 'shadow-boxing', 'skater-steps']);
const CALISTHENICS_IDS = new Set([
  'push-ups', 'wide-push-ups', 'incline-push-ups', 'decline-push-ups', 'archer-push-ups',
  'diamond-push-ups', 'reverse-lunges', 'db-reverse-lunges', 'lunges', 'chest-dips', 'tricep-dips',
  'bench-dips', 'inverted-row', 'pike-push-ups', 'elevated-pike-push-up', 'bodyweight-squat',
  'bodyweight-tricep-ext', 'jugaad-backpack-squat', 'jugaad-backpack-row', 'jugaad-backpack-pushups',
  'jugaad-bucket-row', 'jugaad-stair-step-up',
]);
const LOADED_CARRY_IDS = new Set(['farmers-walk', 'db-suitcase-carry', 'jugaad-bucket-hold-wrist']);
const SUPPORTED_COMPOUND_IDS = new Set([
  'bench-press', 'incline-bench-press', 'decline-bench-press', 'flat-db-press', 'incline-db-press',
  'db-squeeze-press', 'machine-chest-press', 'close-grip-bench', 'leg-press', 'hack-squat',
  'lat-pulldown', 'close-grip-pulldown', 'straight-arm-pulldown', 'seated-cable-row',
  'chest-supported-row', 'machine-row', 'single-arm-row', 'db-pullover', 'seated-db-shoulder-press',
  'arnold-press', 'machine-shoulder-press', 'skull-crushers', 'db-skull-crusher',
]);
const CARDIO_LOW_IDS = new Set([
  'march-in-place', 'step-jacks', 'wall-push-ups', 'side-step-touch', 'standing-knee-to-elbow',
]);
const SEATED_ISO_IDS = new Set([
  'concentration-curl', 'preacher-curl', 'db-wrist-curl', 'barbell-wrist-curl', 'cable-wrist-curl',
  'reverse-wrist-curl', 'seated-calf-raise', 'seated-db-calf-raise', 'pec-deck', 'leg-extension',
  'leg-curl', 'reverse-pec-deck', 'hip-abduction-machine', 'cable-glute-kickback',
  'dumbbell-fly', 'incline-db-fly', 'jugaad-leg-towel-curl', 'jugaad-towel-hamstring-curl',
  'jugaad-towel-floor-pull', 'crunches', 'cable-crunch', 'weighted-db-crunch', 'reverse-crunches',
  'glute-bridge', 'single-leg-glute-bridge',
]);
const ISOMETRIC_HOLD_IDS = new Set([
  'plank', 'side-plank', 'hollow-body-hold', 'wall-sit', 'dead-hang', 'superman-hold',
  'prone-w-hold', 'towel-isometric-curl', 'towel-squeeze-hold', 'jugaad-towel-wring',
]);

const UNILATERAL_IDS = new Set([
  'single-arm-row', 'single-arm-oh-ext', 'concentration-curl', 'db-kickback', 'reverse-lunges',
  'db-reverse-lunges', 'lunges', 'bulgarian-split-squat', 'bulgarian-split-squat-bw',
  'single-leg-glute-bridge', 'single-leg-calf-raise', 'single-leg-db-calf-raise',
  'jugaad-bucket-row', 'jugaad-stair-step-up', 'jugaad-backpack-calf-raise', 'cable-glute-kickback',
  'side-plank', 'jugaad-leg-towel-curl',
]);

function classifyBiomech(
  id: string,
  ex: Exercise | undefined,
  intensity: GuideIntensity | undefined
): BiomechClass {
  if (id === 'incline-treadmill') {
    return intensity === 'low' ? 'cardio_low' : 'cardio_mod';
  }
  if (CARDIO_HIGH_IDS.has(id)) {
    if (id === 'high-knees' && intensity === 'low') return 'cardio_low';
    if (id === 'high-knees' && intensity === 'medium') return 'cardio_mod';
    return 'cardio_high';
  }
  if (FULL_BODY_EXPLOSIVE_IDS.has(id)) return 'full_body_explosive';
  if (CARDIO_MOD_IDS.has(id)) return 'cardio_mod';
  if (CARDIO_LOW_IDS.has(id)) return 'cardio_low';
  if (ISOMETRIC_HOLD_IDS.has(id)) return 'isometric_hold';
  if (LOADED_CARRY_IDS.has(id)) return 'loaded_carry';
  if (STANDING_HEAVY_IDS.has(id)) return 'standing_heavy_compound';
  if (CALISTHENICS_IDS.has(id)) return 'high_rep_calisthenics';
  if (SUPPORTED_COMPOUND_IDS.has(id)) return 'supported_compound';
  if (SEATED_ISO_IDS.has(id)) return 'seated_isolation';

  // Fallback heuristics for custom exercises
  const name = ex?.name ?? id;
  if (/burpee|jump squat|sprint/i.test(name)) return 'cardio_high';
  if (/thruster|swing|mountain climb/i.test(name)) return 'full_body_explosive';
  if (/jack|box|skater|treadmill/i.test(name)) return 'cardio_mod';
  if (/squat|deadlift|pull-?up|chin-?up|barbell row/i.test(name)) return 'standing_heavy_compound';
  if (/bench|press|pulldown|cable row|leg press/i.test(name)) return 'supported_compound';
  if (/plank|hold|wall sit|hang/i.test(name)) return 'isometric_hold';
  if (/push-?up|dip|lunge/i.test(name)) return 'high_rep_calisthenics';
  if (/curl|raise|fly|pushdown|shrug|calf/i.test(name)) return 'standing_isolation';
  return 'standing_isolation';
}

function getRomFactor(id: string, name: string): number {
  if (/overhead|shoulder press|ohp|arnold|thruster|pike/i.test(id + ' ' + name)) return 0.34;
  if (/squat|leg-press|leg press|rdl|deadlift|lunge|hip-thrust|hip thrust/i.test(id + ' ' + name)) return 0.30;
  if (/row|pulldown|pull-up|pullup|chin-up|chinup|shrug|swing/i.test(id + ' ' + name)) return 0.26;
  if (/bench|press|curl|pushdown|tricep|skull|dip|extension/i.test(id + ' ' + name)) return 0.23;
  return 0.16;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function parseRangeMidpoint(text: string): number | null {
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

function parseHoldSeconds(text: string | undefined, bClass: BiomechClass): number | null {
  if (text && (/\d+\s*[–-]?\s*\d*\s*(?:s|sec)\b/i.test(text) || /hold/i.test(text))) {
    const mid = parseRangeMidpoint(text);
    if (mid !== null) return clamp(Math.round(mid), 15, 120);
  }
  if (bClass === 'isometric_hold') return 40;
  return null;
}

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
      if (parts.length > 0) return parts.reduce((a, b) => a + b, 0) / parts.length;
    }
    return parseRangeMidpoint(repsText);
  }
  return null;
}

function getDefaultRestSec(bClass: BiomechClass, isFinisher?: boolean): number {
  if (isFinisher) return 60;
  if (bClass === 'standing_heavy_compound') return 120;
  if (bClass === 'supported_compound' || bClass === 'high_rep_calisthenics') return 85;
  if (bClass === 'loaded_carry') return 60;
  return 60;
}

function getActiveSecPerSet(
  item: SummaryExerciseInput,
  bClass: BiomechClass
): number {
  if (typeof item.workSeconds === 'number' && item.workSeconds > 0) {
    return item.workSeconds;
  }
  if (item.isFinisher) return 45;

  const holdSec = parseHoldSeconds(item.repsText, bClass);
  if (holdSec !== null) return holdSec;

  const avgReps = parseAverageReps(item.repsText, item.setBreakdown);
  if (avgReps !== null) {
    if (avgReps <= 5) return 22;
    if (avgReps >= 18) return clamp(Math.round(avgReps * 2.1), 40, 80);
    return clamp(Math.round(avgReps * 2.9), 28, 52);
  }

  if (bClass === 'standing_heavy_compound' || bClass === 'supported_compound') return 36;
  return 32;
}

function getRecentMedianWeightKg(exerciseId: string, logs: WorkoutLog[] | undefined): number | null {
  if (!logs || logs.length === 0) return null;
  const cutoffMs = Date.now() - 90 * 24 * 60 * 60 * 1000;
  const weights: number[] = [];
  for (const log of logs) {
    if (log.exerciseId !== exerciseId || log.isBodyweight || !log.weight || log.weight <= 0) continue;
    const t = Date.parse(log.timestamp || log.date);
    if (Number.isFinite(t) && t < cutoffMs) continue;
    const kg = log.unit === 'lbs' ? log.weight / 2.20462 : log.weight;
    if (Number.isFinite(kg) && kg > 0) weights.push(kg);
  }
  if (weights.length === 0) return null;
  weights.sort((a, b) => a - b);
  const mid = Math.floor(weights.length / 2);
  return weights.length % 2 === 0 ? (weights[mid - 1] + weights[mid]) / 2 : weights[mid];
}

function getFallbackWorkingWeightKg(
  ex: Exercise | undefined,
  bClass: BiomechClass,
  weightKg: number,
  level: GuideLevel | undefined
): number {
  if (!ex || ex.isBodyweight || ex.equipment === 'bodyweight' || ex.equipment === 'pullup-bar' || ex.equipment === 'chair-bench') {
    return 0;
  }
  const lvlMult = level === 'advanced' ? 1.35 : level === 'intermediate' ? 1.0 : 0.65;
  if (bClass === 'standing_heavy_compound') return weightKg * 0.55 * lvlMult;
  if (bClass === 'supported_compound') return weightKg * 0.45 * lvlMult;
  if (bClass === 'loaded_carry') return weightKg * 0.30 * lvlMult;
  if (bClass === 'standing_isolation' || bClass === 'seated_isolation') return weightKg * 0.14 * lvlMult;
  return 0;
}

// ============================================================
// Layer A — Personalized RMR (Katch-McArdle / Mifflin-St Jeor)
// ============================================================
export function computeRmrDetails(profile: BodyProfile): {
  rmrDay: number;
  formulaUsed: CalorieFormulaUsed;
  confidenceLabel: string;
  spreadPct: number;
} {
  const W = profile.weightKg ?? DEFAULT_REFERENCE_WEIGHT_KG;
  const H = profile.heightCm ?? DEFAULT_REFERENCE_HEIGHT_CM;
  const A = profile.age ?? DEFAULT_REFERENCE_AGE;
  const bf = profile.bodyFatPct;

  if (profile.weightKg != null && bf != null && bf >= 5 && bf <= 55) {
    const leanMassKg = W * (1 - bf / 100);
    return {
      rmrDay: Math.round(370 + 21.6 * leanMassKg),
      formulaUsed: 'katch-mcardle',
      confidenceLabel: 'High · Katch-McArdle (±12%)',
      spreadPct: 0.12,
    };
  }

  if (profile.weightKg != null && profile.heightCm != null && profile.age != null) {
    const sexOffset = profile.sex === 'male' ? 5 : profile.sex === 'female' ? -161 : -78;
    return {
      rmrDay: Math.round(10 * W + 6.25 * H - 5 * A + sexOffset),
      formulaUsed: 'mifflin-st-jeor',
      confidenceLabel: 'Personalized · Mifflin-St Jeor (±15%)',
      spreadPct: 0.15,
    };
  }

  if (profile.weightKg != null) {
    return {
      rmrDay: Math.round(24 * W),
      formulaUsed: 'weight-basic',
      confidenceLabel: 'Basic · Weight only (±20%)',
      spreadPct: 0.20,
    };
  }

  return {
    rmrDay: Math.round(24 * DEFAULT_REFERENCE_WEIGHT_KG),
    formulaUsed: 'default-70kg',
    confidenceLabel: 'Estimate · 70 kg avg (±22%)',
    spreadPct: 0.22,
  };
}

/**
 * Resting daily BMR/RMR (kcal/day) using best available formula.
 */
export function computeBmr(profile: BodyProfile): number | null {
  if (profile.weightKg === null) return null;
  if (profile.bodyFatPct != null && profile.bodyFatPct >= 5 && profile.bodyFatPct <= 55) {
    return computeRmrDetails(profile).rmrDay;
  }
  if (profile.heightCm !== null && profile.age != null) {
    return computeRmrDetails(profile).rmrDay;
  }
  return null;
}

export function computeBmi(profile: BodyProfile): { value: number; label: string } | null {
  if (profile.weightKg === null || profile.heightCm === null || profile.heightCm <= 0) {
    return null;
  }
  const hM = profile.heightCm / 100;
  const value = Math.round((profile.weightKg / (hM * hM)) * 10) / 10;
  let label = 'Healthy range';
  if (value < 18.5) label = 'Underweight range';
  else if (value < 25) label = 'Healthy range';
  else if (value < 30) label = 'Above typical range';
  else label = 'Elevated range';
  return { value, label };
}

function getPaceMultiplier(pace: WorkoutPace | undefined): number {
  if (pace === 'easy') return 0.90;
  if (pace === 'hard') return 1.12;
  return 1.00;
}

function getEffortMultiplier(
  item: SummaryExerciseInput,
  intensity: GuideIntensity | undefined,
  focus: GuideFocus | undefined,
  level: GuideLevel | undefined
): number {
  if (item.isFinisher || item.setTags?.includes('top')) return 1.10;
  if (item.rir && /0\s*[–-]\s*1/.test(item.rir)) return 1.10;
  if (focus === 'strength' && intensity === 'high') return 1.10;
  if (intensity === 'low' || (level === 'beginner' && intensity !== 'high')) return 0.88;
  return 1.00;
}

/**
 * Layer C — Exponential Post-Set VO2 Recovery Decay (tau = 48s).
 */
function calcRecoveryNetKcal(activeMET: number, restSec: number, stdRestKcalPerMin: number): number {
  if (restSec <= 0) return 0;
  const peakRecoveryNet = Math.max(0, activeMET - 1.0) * 0.28;
  const tau = 48;
  const baselineRestNet = 0.25;
  const avgRecoveryNetMET =
    baselineRestNet + peakRecoveryNet * ((tau * (1 - Math.exp(-restSec / tau))) / restSec);
  return avgRecoveryNetMET * stdRestKcalPerMin * (restSec / 60);
}

/**
 * Layer D — Mechanical Lifted-Load Work (weighted resistance sets only; BW = 0).
 */
function calcMechanicalKcal(loadKg: number, heightCm: number, romFactor: number, reps: number): number {
  if (loadKg <= 0 || reps <= 0) return 0;
  const d = romFactor * (heightCm / 100);
  const mechanicalJ = loadKg * 9.81 * d * reps * 1.35;
  return clamp(mechanicalJ / 0.23 / 4184, 0, 16);
}

/**
 * Pure deterministic 5-layer physiological workout calorie burn estimator.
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
    bodyFatPct: null,
  };
  const isUsingDefaultWeight = safeProfile.weightKg === null;
  const weightUsedKg = safeProfile.weightKg ?? DEFAULT_REFERENCE_WEIGHT_KG;
  const heightUsedCm = safeProfile.heightCm ?? DEFAULT_REFERENCE_HEIGHT_CM;
  const rmr = computeRmrDetails(safeProfile);
  const rmrKcalPerMin = rmr.rmrDay / 1440;
  const stdRestKcalPerMin = (3.5 * weightUsedKg) / 200;
  const paceMult = getPaceMultiplier(context.pace);

  const validItems = items.filter((it) => it && it.sets > 0);
  const exerciseCount = validItems.length;

  // === FAT LOSS TIMED CIRCUIT PATH ===
  if (context.focus === 'fat_loss' && context.circuitMeta) {
    const cm = context.circuitMeta;
    const rounds = cm.rounds;
    const totalWorkSec = exerciseCount * rounds * cm.workSec;
    const intraRestSec = Math.max(0, exerciseCount - 1) * rounds * cm.restSec;
    const betweenRoundsSec = Math.max(0, rounds - 1) * cm.roundBreakSec;
    const totalRestSec = intraRestSec + betweenRoundsSec;
    const warmupSec = cm.warmupSec;
    const cooldownSec = cm.cooldownSec;
    const warmCoolSec = warmupSec + cooldownSec;
    const totalDurationSec = totalWorkSec + totalRestSec + warmCoolSec;

    let activeNetKcal = 0;
    let weightedMetSec = 0;

    validItems.forEach((item) => {
      const ex = context.exerciseMap?.get(item.exerciseId);
      const bClass = classifyBiomech(item.exerciseId, ex, context.intensity);
      const baseMET = BIOMECH_MET[bClass];
      const intensityScale =
        context.intensity === 'low' ? 0.90 : context.intensity === 'high' ? 1.08 : 1.0;
      const effMET = baseMET * intensityScale * paceMult;
      const workSec = item.workSeconds ?? cm.workSec;
      const itemSec = rounds * workSec;
      activeNetKcal += Math.max(0, effMET - 1.0) * stdRestKcalPerMin * (itemSec / 60);
      weightedMetSec += effMET * itemSec;
    });

    const meanActiveMET = totalWorkSec > 0 ? weightedMetSec / totalWorkSec : 5.5;
    // Post-set VO2 decay during intra-round rest + round water breaks
    const avgIntraRest = Math.max(0, exerciseCount - 1) * rounds;
    for (let i = 0; i < avgIntraRest; i++) {
      activeNetKcal += calcRecoveryNetKcal(meanActiveMET, cm.restSec, stdRestKcalPerMin);
    }
    for (let r = 0; r < Math.max(0, rounds - 1); r++) {
      activeNetKcal += calcRecoveryNetKcal(meanActiveMET, cm.roundBreakSec, stdRestKcalPerMin);
    }

    // Warm-up / Cool-down net activity (2.8 - 3.2 MET)
    const wcMET = context.intensity === 'high' ? 3.2 : context.intensity === 'low' ? 2.6 : 2.9;
    activeNetKcal += Math.max(0, wcMET - 1.0) * stdRestKcalPerMin * (warmCoolSec / 60);

    const restingBaselineCalories = Math.round(rmrKcalPerMin * (totalDurationSec / 60));
    const activeNetCalories = Math.max(0, Math.round(activeNetKcal));
    const totalCalories = activeNetCalories + restingBaselineCalories;

    const baseEpoc = context.intensity === 'low' ? 0.03 : context.intensity === 'high' ? 0.10 : 0.06;
    const durScale = clamp((totalDurationSec / 60) / 45, 0.75, 1.2);
    const epocFactor = clamp(baseEpoc * durScale, 0.02, 0.12);
    const epocCalories = Math.round(activeNetCalories * epocFactor);

    const minTotalCalories = Math.max(0, Math.round(totalCalories * (1 - rmr.spreadPct)));
    const maxTotalCalories = Math.max(0, Math.round(totalCalories * (1 + rmr.spreadPct)));

    return {
      totalCalories,
      activeNetCalories,
      restingBaselineCalories,
      epocCalories,
      minTotalCalories,
      maxTotalCalories,
      avgMET: Math.round(meanActiveMET * 10) / 10,
      confidenceLabel: rmr.confidenceLabel,
      formulaUsed: rmr.formulaUsed,
      usedLoggedWeightsCount: 0,
      avgCalories: totalCalories,
      minCalories: minTotalCalories,
      maxCalories: maxTotalCalories,
      totalSets: exerciseCount * rounds,
      exerciseCount,
      rounds,
      warmupSec,
      cooldownSec,
      totalActiveSec: totalWorkSec + warmCoolSec,
      totalRestSec,
      totalDurationSec,
      totalActiveMin: Math.round(totalWorkSec / 60),
      totalRestMin: Math.round(totalRestSec / 60),
      totalDurationMin: Math.round(totalDurationSec / 60),
      weightUsedKg,
      isUsingDefaultWeight,
      bmrFactor: 1,
    };
  }

  // === RESISTANCE / GUIDE / PLAN / COMPLETED SESSION PATH ===
  let totalSets = 0;
  let totalActiveSec = 0;
  let totalRestSec = 0;
  let activeNetKcal = 0;
  let weightedMetSec = 0;
  let usedLoggedWeightsCount = 0;
  let hasHeavyCompound = false;

  validItems.forEach((item, idx) => {
    const sets = Math.max(1, Math.round(item.sets));
    const ex = context.exerciseMap?.get(item.exerciseId);
    const label = item.name ?? ex?.name ?? item.exerciseId;
    const bClass = classifyBiomech(item.exerciseId, ex, context.intensity);
    if (bClass === 'standing_heavy_compound') hasHeavyCompound = true;

    const effortMult = getEffortMultiplier(item, context.intensity, context.focus, context.level);
    const effectiveMET = BIOMECH_MET[bClass] * effortMult * paceMult;

    const restSec =
      typeof item.restSeconds === 'number' && Number.isFinite(item.restSeconds) && item.restSeconds > 0
        ? Math.round(item.restSeconds)
        : getDefaultRestSec(bClass, item.isFinisher);

    const isUnilateral = UNILATERAL_IDS.has(item.exerciseId);
    const baseSecPerSet = getActiveSecPerSet(item, bClass);
    const activePerSet = isUnilateral ? Math.round(baseSecPerSet * 1.45) : baseSecPerSet;
    const itemActiveSec = sets * activePerSet;

    totalSets += sets;
    totalActiveSec += itemActiveSec;
    weightedMetSec += effectiveMET * itemActiveSec;

    // Net metabolic expenditure for active time
    activeNetKcal += Math.max(0, effectiveMET - 1.0) * stdRestKcalPerMin * (itemActiveSec / 60);

    // Layer D — Actual Mechanical Lifted-Load Work (weighted sets only; BW = 0)
    const isBw = Boolean(
      ex?.isBodyweight ||
        ex?.equipment === 'bodyweight' ||
        ex?.equipment === 'pullup-bar' ||
        ex?.equipment === 'chair-bench'
    );
    if (!isBw) {
      const rom = getRomFactor(item.exerciseId, label);
      if (item.loggedSets && item.loggedSets.length > 0) {
        let countedAny = false;
        for (const s of item.loggedSets) {
          if (s.weightKg && s.weightKg > 0 && s.reps && s.reps > 0) {
            activeNetKcal += calcMechanicalKcal(s.weightKg, heightUsedCm, rom, s.reps);
            countedAny = true;
          }
        }
        if (countedAny) usedLoggedWeightsCount += 1;
      } else {
        const medianKg = getRecentMedianWeightKg(item.exerciseId, context.logs);
        const avgReps = parseAverageReps(item.repsText, item.setBreakdown) ?? 10;
        const loadKg =
          medianKg !== null
            ? medianKg
            : getFallbackWorkingWeightKg(ex, bClass, weightUsedKg, context.level);
        if (medianKg !== null) usedLoggedWeightsCount += 1;
        if (loadKg > 0) {
          activeNetKcal += calcMechanicalKcal(loadKg, heightUsedCm, rom, avgReps) * sets * 0.55;
        }
      }
    }

    // Layer C — Post-set VO2 decay during intra-exercise rests + transition rest
    if (sets > 1) {
      totalRestSec += (sets - 1) * restSec;
      activeNetKcal += calcRecoveryNetKcal(effectiveMET, restSec, stdRestKcalPerMin) * (sets - 1);
    }
    if (idx < validItems.length - 1) {
      totalRestSec += restSec;
      activeNetKcal += calcRecoveryNetKcal(effectiveMET, restSec, stdRestKcalPerMin);
    }
  });

  // If completed session reports actual elapsed wall duration, use it for resting baseline
  const computedDurationSec = totalActiveSec + totalRestSec;
  const totalDurationSec =
    typeof context.actualDurationSec === 'number' && context.actualDurationSec > totalActiveSec
      ? Math.round(context.actualDurationSec)
      : computedDurationSec;
  const effectiveRestSec = Math.max(totalRestSec, totalDurationSec - totalActiveSec);

  const avgMET = totalActiveSec > 0 ? weightedMetSec / totalActiveSec : 5.5;
  const restingBaselineCalories = Math.round(rmrKcalPerMin * (totalDurationSec / 60));
  const activeNetCalories = Math.max(0, Math.round(activeNetKcal));
  const totalCalories = activeNetCalories + restingBaselineCalories;

  // Layer E — Separate EPOC afterburn
  const baseEpoc =
    context.intensity === 'high' || (hasHeavyCompound && context.focus === 'strength')
      ? 0.10
      : context.intensity === 'low'
      ? 0.03
      : 0.06;
  const durScale = clamp((totalDurationSec / 60) / 45, 0.75, 1.2);
  const epocFactor = clamp(baseEpoc * durScale, 0.02, 0.12);
  const epocCalories = Math.round(activeNetCalories * epocFactor);

  const minTotalCalories = Math.max(0, Math.round(totalCalories * (1 - rmr.spreadPct)));
  const maxTotalCalories = Math.max(0, Math.round(totalCalories * (1 + rmr.spreadPct)));

  return {
    totalCalories,
    activeNetCalories,
    restingBaselineCalories,
    epocCalories,
    minTotalCalories,
    maxTotalCalories,
    avgMET: Math.round(avgMET * 10) / 10,
    confidenceLabel: rmr.confidenceLabel,
    formulaUsed: rmr.formulaUsed,
    usedLoggedWeightsCount,
    avgCalories: totalCalories,
    minCalories: minTotalCalories,
    maxCalories: maxTotalCalories,
    totalSets,
    exerciseCount,
    warmupSec: 0,
    cooldownSec: 0,
    totalActiveSec,
    totalRestSec: effectiveRestSec,
    totalDurationSec,
    totalActiveMin: Math.round(totalActiveSec / 60),
    totalRestMin: Math.round(effectiveRestSec / 60),
    totalDurationMin: Math.round(totalDurationSec / 60),
    weightUsedKg,
    isUsingDefaultWeight,
    bmrFactor: 1,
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
      workSeconds: e.workSeconds,
      setTags: e.setTags,
      rir: e.rir,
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

export function sessionToSummaryInputs(
  session: WorkoutSession,
  exerciseMap?: Map<string, Exercise>
): SummaryExerciseInput[] {
  return session.exercises
    .map((row) => {
      const doneSets = row.sets.filter((s) => s.completed);
      if (doneSets.length === 0) return null;
      const ex = exerciseMap?.get(row.exerciseId);
      const avgReps =
        doneSets.reduce((acc, s) => acc + (s.reps ?? 10), 0) / Math.max(1, doneSets.length);
      return {
        exerciseId: row.exerciseId,
        name: row.name,
        sets: doneSets.length,
        repsText: `${Math.round(avgReps)} reps`,
        movementRole: ex?.movementRole,
        loggedSets: doneSets.map((s) => ({
          weightKg:
            s.weight && s.weight > 0
              ? s.weightUnit === 'lbs'
                ? s.weight / 2.20462
                : s.weight
              : null,
          reps: s.reps ?? null,
        })),
      } as SummaryExerciseInput;
    })
    .filter((x): x is SummaryExerciseInput => x !== null);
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

export function formatHeightForProfile(profile: BodyProfile): string | null {
  if (profile.heightCm === null) return null;
  if (profile.heightUnit === 'ft_in') {
    const totalIn = Math.round(profile.heightCm / 2.54);
    const ft = Math.floor(totalIn / 12);
    const inches = totalIn % 12;
    return `${ft}'${inches}"`;
  }
  return `${Math.round(profile.heightCm)} cm`;
}
