import { MUSCLE_ORDER } from './muscleThemes';
import type {
  GuideExerciseEntry,
  GuideLevel,
  GuideLocation,
  GuideMuscle,
  SavedWorkoutGuide,
} from '../types/workout';

type FixedItem = [exerciseId: string, sets: number, reps: string, restSeconds: number];

// Strictly fixed, deterministic ordered lists per (location, muscleGroup, level).
// ZERO Math.random(), ZERO shuffling, ZERO rotation. Compounds first -> isolations last.
const CURATED: Record<GuideLocation, Record<GuideMuscle, Record<GuideLevel, FixedItem[]>>> = {
  gym: {
    Chest: {
      beginner: [
        ['machine-chest-press', 3, '10–12 reps', 75],
        ['incline-db-press', 3, '10–12 reps', 75],
        ['pec-deck', 3, '12–15 reps', 60],
        ['push-ups', 3, '8–12 reps', 60],
      ],
      intermediate: [
        ['bench-press', 4, '8–10 reps', 90],
        ['incline-db-press', 3, '10–12 reps', 75],
        ['cable-fly', 3, '12–15 reps', 60],
        ['chest-dips', 3, '8–12 reps', 75],
        ['machine-chest-press', 3, '10–12 reps', 60],
      ],
      advanced: [
        ['bench-press', 4, '6–8 reps', 120],
        ['incline-bench-press', 4, '8–10 reps', 90],
        ['decline-bench-press', 3, '8–10 reps', 90],
        ['chest-dips', 4, '8–12 reps', 90],
        ['cable-fly', 3, '12–15 reps', 60],
        ['low-cable-fly', 3, '12–15 reps', 60],
      ],
    },
    Back: {
      beginner: [
        ['lat-pulldown', 3, '10–12 reps', 75],
        ['seated-cable-row', 3, '10–12 reps', 75],
        ['assisted-pull-ups', 3, '8–10 reps', 90],
        ['face-pulls', 3, '12–15 reps', 60],
      ],
      intermediate: [
        ['pull-ups', 4, '6–10 reps', 90],
        ['bent-over-row', 4, '8–10 reps', 90],
        ['lat-pulldown', 3, '10–12 reps', 75],
        ['seated-cable-row', 3, '10–12 reps', 75],
        ['face-pulls', 3, '12–15 reps', 60],
      ],
      advanced: [
        ['pull-ups', 4, '8–12 reps', 90],
        ['bent-over-row', 4, '6–8 reps', 120],
        ['t-bar-row', 4, '8–10 reps', 90],
        ['close-grip-pulldown', 3, '10–12 reps', 75],
        ['straight-arm-pulldown', 3, '12–15 reps', 60],
        ['face-pulls', 3, '15 reps', 60],
      ],
    },
    Biceps: {
      beginner: [
        ['bicep-curls', 3, '10–12 reps', 60],
        ['hammer-curls', 3, '10–12 reps', 60],
        ['ez-bar-curl', 3, '10–12 reps', 60],
        ['concentration-curl', 2, '12 reps', 60],
      ],
      intermediate: [
        ['barbell-curl', 3, '8–10 reps', 75],
        ['incline-db-curl', 3, '10–12 reps', 60],
        ['hammer-curls', 3, '10–12 reps', 60],
        ['preacher-curl', 3, '10–12 reps', 60],
        ['cable-bicep-curl', 3, '12–15 reps', 60],
      ],
      advanced: [
        ['barbell-curl', 4, '6–8 reps', 90],
        ['incline-db-curl', 4, '8–12 reps', 75],
        ['preacher-curl', 3, '10–12 reps', 60],
        ['spider-curl', 3, '10–12 reps', 60],
        ['hammer-curls', 3, '10–12 reps', 60],
        ['reverse-curl', 3, '12–15 reps', 60],
      ],
    },
    Triceps: {
      beginner: [
        ['tricep-pushdown', 3, '10–12 reps', 60],
        ['overhead-db-tricep', 3, '10–12 reps', 60],
        ['bench-dips', 3, '8–12 reps', 60],
        ['straight-bar-pushdown', 2, '12–15 reps', 60],
      ],
      intermediate: [
        ['close-grip-bench', 3, '8–10 reps', 90],
        ['skull-crushers', 3, '10–12 reps', 75],
        ['tricep-pushdown', 3, '10–12 reps', 60],
        ['overhead-cable-tricep', 3, '12 reps', 60],
        ['db-kickback', 3, '12–15 reps', 60],
      ],
      advanced: [
        ['close-grip-bench', 4, '6–8 reps', 120],
        ['tricep-dips', 4, '8–12 reps', 90],
        ['skull-crushers', 4, '8–10 reps', 75],
        ['overhead-cable-tricep', 3, '10–12 reps', 60],
        ['straight-bar-pushdown', 3, '12–15 reps', 60],
        ['single-arm-oh-ext', 3, '12 reps', 60],
      ],
    },
    Shoulders: {
      beginner: [
        ['machine-shoulder-press', 3, '10–12 reps', 75],
        ['seated-db-shoulder-press', 3, '10–12 reps', 75],
        ['lateral-raises', 3, '12–15 reps', 60],
        ['reverse-pec-deck', 3, '12–15 reps', 60],
      ],
      intermediate: [
        ['overhead-press', 4, '8–10 reps', 90],
        ['arnold-press', 3, '10–12 reps', 75],
        ['lateral-raises', 4, '12–15 reps', 60],
        ['rear-delt-fly', 3, '12–15 reps', 60],
        ['db-shrugs', 3, '12–15 reps', 60],
      ],
      advanced: [
        ['overhead-press', 4, '6–8 reps', 120],
        ['seated-db-shoulder-press', 4, '8–10 reps', 90],
        ['cable-lateral-raise', 4, '12–15 reps', 60],
        ['upright-row', 3, '10–12 reps', 75],
        ['reverse-pec-deck', 3, '12–15 reps', 60],
        ['barbell-shrugs', 4, '10–12 reps', 75],
      ],
    },
    Legs: {
      beginner: [
        ['leg-press', 3, '10–12 reps', 90],
        ['goblet-squat', 3, '10–12 reps', 75],
        ['leg-curl', 3, '12 reps', 60],
        ['leg-extension', 3, '12 reps', 60],
        ['standing-calf-raise', 3, '15 reps', 60],
      ],
      intermediate: [
        ['barbell-squat', 4, '8–10 reps', 120],
        ['romanian-deadlift', 3, '8–10 reps', 90],
        ['leg-press', 3, '10–12 reps', 90],
        ['leg-curl', 3, '10–12 reps', 60],
        ['standing-calf-raise', 4, '12–15 reps', 60],
      ],
      advanced: [
        ['barbell-squat', 4, '6–8 reps', 120],
        ['deadlift', 4, '5–6 reps', 120],
        ['hack-squat', 3, '8–10 reps', 90],
        ['bulgarian-split-squat', 3, '10 reps', 75],
        ['leg-curl', 4, '10–12 reps', 60],
        ['seated-calf-raise', 4, '12–15 reps', 60],
      ],
    },
    Core: {
      beginner: [
        ['plank', 3, '20–30s hold', 60],
        ['crunches', 3, '12–15 reps', 45],
        ['captains-chair-knee-raise', 3, '10–12 reps', 60],
        ['side-plank', 2, '20s / side', 45],
      ],
      intermediate: [
        ['hanging-leg-raise', 3, '10–12 reps', 60],
        ['cable-crunch', 3, '12–15 reps', 60],
        ['plank', 3, '40–50s hold', 60],
        ['reverse-crunches', 3, '12–15 reps', 45],
        ['russian-twists', 3, '16–20 reps', 45],
      ],
      advanced: [
        ['ab-wheel-rollout', 4, '10–12 reps', 75],
        ['hanging-leg-raise', 4, '12–15 reps', 60],
        ['cable-crunch', 4, '12–15 reps', 60],
        ['hollow-body-hold', 3, '40–50s hold', 60],
        ['side-plank', 3, '40s / side', 45],
      ],
    },
  },

  // HOME: strictly location === 'home' | 'both' exercises!
  home: {
    Chest: {
      beginner: [
        ['push-ups', 3, '8–12 reps', 60],
        ['wide-push-ups', 3, '8–12 reps', 60],
        ['flat-db-press', 3, '10–12 reps', 75],
        ['dumbbell-fly', 3, '12 reps', 60],
      ],
      intermediate: [
        ['incline-db-press', 4, '8–12 reps', 75],
        ['decline-push-ups', 3, '10–15 reps', 60],
        ['flat-db-press', 3, '10–12 reps', 75],
        ['incline-db-fly', 3, '12–15 reps', 60],
        ['push-ups', 3, '12–15 reps', 60],
      ],
      advanced: [
        ['chest-dips', 4, '10–15 reps', 90],
        ['decline-push-ups', 4, '12–15 reps', 60],
        ['incline-db-press', 4, '8–10 reps', 90],
        ['flat-db-press', 4, '8–10 reps', 75],
        ['incline-db-fly', 3, '12–15 reps', 60],
        ['wide-push-ups', 3, '15–20 reps', 60],
      ],
    },
    Back: {
      beginner: [
        ['doorway-band-row', 3, '12–15 reps', 60],
        ['single-arm-row', 3, '10–12 reps', 60],
        ['inverted-row', 3, '8–10 reps', 75],
        ['superman-hold', 3, '20–30s hold', 45],
      ],
      intermediate: [
        ['pull-ups', 3, '6–10 reps', 90],
        ['single-arm-row', 4, '10–12 reps', 75],
        ['chest-supported-row', 3, '10–12 reps', 60],
        ['doorway-band-row', 3, '12–15 reps', 60],
        ['back-extension', 3, '12–15 reps', 60],
      ],
      advanced: [
        ['pull-ups', 4, '8–12 reps', 90],
        ['chin-ups', 4, '8–12 reps', 90],
        ['single-arm-row', 4, '10–12 reps', 75],
        ['inverted-row', 4, '12–15 reps', 60],
        ['chest-supported-row', 3, '12 reps', 60],
        ['back-extension', 3, '15 reps', 60],
      ],
    },
    Biceps: {
      beginner: [
        ['bicep-curls', 3, '10–12 reps', 60],
        ['hammer-curls', 3, '10–12 reps', 60],
        ['band-curl', 3, '12–15 reps', 45],
        ['towel-isometric-curl', 2, '20s hold', 45],
      ],
      intermediate: [
        ['alternating-db-curl', 3, '10–12 reps', 60],
        ['incline-db-curl', 3, '10–12 reps', 60],
        ['hammer-curls', 3, '10–12 reps', 60],
        ['concentration-curl', 3, '12 reps', 60],
        ['band-curl', 3, '12–15 reps', 45],
      ],
      advanced: [
        ['incline-db-curl', 4, '8–12 reps', 75],
        ['alternating-db-curl', 4, '10–12 reps', 60],
        ['hammer-curls', 4, '10–12 reps', 60],
        ['reverse-curl', 3, '12–15 reps', 60],
        ['concentration-curl', 3, '12–15 reps', 45],
      ],
    },
    Triceps: {
      beginner: [
        ['close-grip-push-ups', 3, '8–12 reps', 60],
        ['bench-dips', 3, '10–12 reps', 60],
        ['band-tricep-pressdown', 3, '12–15 reps', 45],
        ['overhead-db-tricep', 3, '10–12 reps', 60],
      ],
      intermediate: [
        ['diamond-push-ups', 3, '10–12 reps', 60],
        ['overhead-db-tricep', 3, '10–12 reps', 60],
        ['skull-crushers', 3, '10–12 reps', 75],
        ['bench-dips', 3, '12–15 reps', 60],
        ['db-kickback', 3, '12–15 reps', 45],
      ],
      advanced: [
        ['diamond-push-ups', 4, '12–15 reps', 60],
        ['skull-crushers', 4, '8–12 reps', 75],
        ['single-arm-oh-ext', 4, '10–12 reps', 60],
        ['bench-dips', 4, '15 reps', 60],
        ['band-tricep-pressdown', 3, '15 reps', 45],
      ],
    },
    Shoulders: {
      beginner: [
        ['pike-push-ups', 3, '6–10 reps', 75],
        ['seated-db-shoulder-press', 3, '10–12 reps', 75],
        ['lateral-raises', 3, '12–15 reps', 60],
        ['band-pull-apart', 3, '15 reps', 45],
      ],
      intermediate: [
        ['arnold-press', 4, '8–12 reps', 75],
        ['pike-push-ups', 3, '10–12 reps', 75],
        ['lateral-raises', 4, '12–15 reps', 60],
        ['rear-delt-fly', 3, '12–15 reps', 60],
        ['db-shrugs', 3, '12–15 reps', 60],
      ],
      advanced: [
        ['elevated-pike-push-up', 4, '8–12 reps', 90],
        ['seated-db-shoulder-press', 4, '8–10 reps', 75],
        ['arnold-press', 3, '10–12 reps', 75],
        ['lateral-raises', 4, '12–15 reps', 60],
        ['rear-delt-fly', 4, '12–15 reps', 60],
        ['db-shrugs', 4, '15 reps', 60],
      ],
    },
    Legs: {
      beginner: [
        ['bodyweight-squat', 3, '12–15 reps', 60],
        ['reverse-lunges', 3, '10 / leg', 60],
        ['hip-thrust', 3, '12–15 reps', 60],
        ['single-leg-calf-raise', 3, '12–15 / leg', 45],
      ],
      intermediate: [
        ['goblet-squat', 4, '10–12 reps', 75],
        ['romanian-deadlift', 3, '10–12 reps', 75],
        ['bulgarian-split-squat', 3, '8–10 / leg', 75],
        ['lunges', 3, '10–12 / leg', 60],
        ['standing-calf-raise', 4, '15 reps', 45],
      ],
      advanced: [
        ['bulgarian-split-squat', 4, '10–12 / leg', 75],
        ['goblet-squat', 4, '12–15 reps', 75],
        ['romanian-deadlift', 4, '10–12 reps', 75],
        ['jump-squat', 4, '10–12 reps', 75],
        ['hip-thrust', 4, '15 reps', 60],
        ['single-leg-calf-raise', 4, '15–20 / leg', 45],
      ],
    },
    Core: {
      beginner: [
        ['plank', 3, '20–30s hold', 45],
        ['crunches', 3, '12–15 reps', 45],
        ['dead-bug', 3, '8–10 / side', 45],
        ['lying-leg-raise', 3, '10–12 reps', 45],
      ],
      intermediate: [
        ['bicycle-crunches', 3, '16–20 reps', 45],
        ['lying-leg-raise', 3, '12–15 reps', 45],
        ['plank', 3, '40–50s hold', 60],
        ['mountain-climbers', 3, '30s pace', 45],
        ['russian-twists', 3, '16–20 reps', 45],
      ],
      advanced: [
        ['hollow-body-hold', 4, '35–45s hold', 60],
        ['lying-leg-raise', 4, '15 reps', 45],
        ['bicycle-crunches', 4, '20–24 reps', 45],
        ['side-plank', 3, '40s / side', 45],
        ['mountain-climbers', 4, '40s pace', 45],
      ],
    },
  },
};

export function buildGuideKey(
  location: GuideLocation,
  level: GuideLevel,
  muscleGroups: GuideMuscle[]
): string {
  const sorted = [...new Set(muscleGroups)].sort((a, b) => a.localeCompare(b));
  return `${location}__${level}__${sorted.map((m) => m.toLowerCase()).join('+')}`;
}

export function formatGuideTitle(muscleGroups: GuideMuscle[]): string {
  const ordered = MUSCLE_ORDER.filter((m) => muscleGroups.includes(m));
  if (ordered.length === 0) return 'Workout Guide';
  if (ordered.length === 1) return ordered[0];
  if (ordered.length === 2) return `${ordered[0]} & ${ordered[1]}`;
  return `${ordered.slice(0, -1).join(', ')} & ${ordered[ordered.length - 1]}`;
}

/**
 * Strictly deterministic lookup engine:
 * Identical (location, level, muscleGroups) ALWAYS produces the exact same exercises,
 * exact same order, and exact same sets/reps/rest.
 */
export function buildDeterministicGuide(
  location: GuideLocation,
  level: GuideLevel,
  selectedMuscles: GuideMuscle[]
): SavedWorkoutGuide {
  const orderedMuscles = MUSCLE_ORDER.filter((m) => selectedMuscles.includes(m));
  const key = buildGuideKey(location, level, orderedMuscles);
  const nowIso = new Date().toISOString();

  // Cap cleanly per muscle when 3+ groups are picked so total session stays practical
  const capPerGroup =
    orderedMuscles.length >= 3
      ? level === 'beginner'
        ? 3
        : 4
      : orderedMuscles.length === 2
      ? level === 'beginner'
        ? 4
        : 5
      : 6;

  const entries: GuideExerciseEntry[] = [];
  for (const muscle of orderedMuscles) {
    const fixedList = CURATED[location][muscle][level].slice(0, capPerGroup);
    for (const [exerciseId, sets, reps, restSeconds] of fixedList) {
      entries.push({ exerciseId, muscleGroup: muscle, sets, reps, restSeconds });
    }
  }

  return {
    key,
    location,
    level,
    muscleGroups: orderedMuscles,
    title: formatGuideTitle(orderedMuscles),
    entries,
    createdAt: nowIso,
    lastViewedAt: nowIso,
  };
}
