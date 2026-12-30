import { SEEDED_EXERCISES } from './exercises';
import { GUIDE_MUSCLE_META, GUIDE_MUSCLE_ORDER } from './muscleThemes';
import type {
  Exercise,
  GuideExerciseEntry,
  GuideFocus,
  GuideIntensity,
  GuideLevel,
  GuideLocation,
  GuideMuscle,
  MovementRole,
  SavedWorkoutGuide,
  WorkoutMode,
} from '../types/workout';

const EXERCISE_BY_ID = new Map<string, Exercise>(SEEDED_EXERCISES.map((ex) => [ex.id, ex]));

const LARGE_MUSCLES = new Set<GuideMuscle>(['Chest', 'Back', 'Shoulders', 'Legs']);

// Secondary small muscles scaled down by 1 exercise on Medium/High when paired with primary mover
const SYNERGIST_PAIRS: Array<[GuideMuscle, GuideMuscle]> = [
  ['Back', 'Biceps'],
  ['Chest', 'Triceps'],
  ['Shoulders', 'Triceps'],
  ['Back', 'Traps'],
  ['Legs', 'Glutes'],
];

const HOLD_EXERCISE_IDS = new Set<string>([
  'plank',
  'side-plank',
  'hollow-body-hold',
  'dead-hang',
  'superman-hold',
  'prone-w-hold',
  'towel-isometric-curl',
  'towel-squeeze-hold',
  'wall-sit',
  'db-suitcase-carry',
]);

const HARD_BW_IDS = new Set<string>([
  'pull-ups',
  'chin-ups',
  'negative-chin-ups',
  'decline-push-ups',
  'archer-push-ups',
  'diamond-push-ups',
  'bodyweight-tricep-ext',
  'pike-push-ups',
  'elevated-pike-push-up',
  'bulgarian-split-squat-bw',
  'single-leg-glute-bridge',
]);

interface SubRegionSlot {
  subRegion: string;
  label: string;
  beginner: string[];
  intermediate: string[];
  advanced: string[];
  strengthFirst?: string[];
}

// ============================================================
// 1. GYM SLOTS (unchanged proven sub-region coverage)
// ============================================================
const GYM_SLOTS: Record<GuideMuscle, SubRegionSlot[]> = {
  Chest: [
    { subRegion: 'mid', label: 'Mid Chest', beginner: ['machine-chest-press', 'flat-db-press', 'pec-deck'], intermediate: ['bench-press', 'flat-db-press', 'pec-deck'], advanced: ['bench-press', 'flat-db-press', 'pec-deck'], strengthFirst: ['bench-press', 'flat-db-press', 'machine-chest-press'] },
    { subRegion: 'upper', label: 'Upper Chest', beginner: ['incline-db-press', 'incline-db-fly', 'low-cable-fly'], intermediate: ['incline-db-press', 'incline-bench-press', 'low-cable-fly'], advanced: ['incline-bench-press', 'incline-db-press', 'low-cable-fly'], strengthFirst: ['incline-bench-press', 'incline-db-press', 'low-cable-fly'] },
    { subRegion: 'lower', label: 'Lower Chest', beginner: ['cable-fly', 'push-ups', 'decline-bench-press'], intermediate: ['chest-dips', 'decline-bench-press', 'cable-fly'], advanced: ['decline-bench-press', 'chest-dips', 'cable-fly'], strengthFirst: ['decline-bench-press', 'chest-dips', 'cable-fly'] },
    { subRegion: 'mid', label: 'Stretch / Fly', beginner: ['pec-deck', 'dumbbell-fly'], intermediate: ['pec-deck', 'dumbbell-fly', 'cable-fly'], advanced: ['cable-fly', 'dumbbell-fly', 'pec-deck'] },
    { subRegion: 'upper', label: 'Upper Chest Fly', beginner: ['low-cable-fly', 'incline-db-fly'], intermediate: ['low-cable-fly', 'incline-db-fly'], advanced: ['low-cable-fly', 'incline-db-fly'] },
  ],
  Back: [
    { subRegion: 'lats', label: 'Lats', beginner: ['lat-pulldown', 'assisted-pull-ups', 'close-grip-pulldown'], intermediate: ['pull-ups', 'lat-pulldown', 'close-grip-pulldown'], advanced: ['pull-ups', 'close-grip-pulldown', 'straight-arm-pulldown'], strengthFirst: ['pull-ups', 'lat-pulldown', 'chin-ups'] },
    { subRegion: 'mid-back', label: 'Mid Back', beginner: ['seated-cable-row', 'machine-row', 'single-arm-row'], intermediate: ['bent-over-row', 'seated-cable-row', 'chest-supported-row'], advanced: ['bent-over-row', 't-bar-row', 'chest-supported-row'], strengthFirst: ['bent-over-row', 't-bar-row', 'seated-cable-row'] },
    { subRegion: 'lower-back', label: 'Lower Back', beginner: ['back-extension'], intermediate: ['back-extension', 'deadlift'], advanced: ['deadlift', 'back-extension'], strengthFirst: ['back-extension', 'deadlift'] },
    { subRegion: 'lats', label: 'Lat Isolation', beginner: ['close-grip-pulldown', 'straight-arm-pulldown'], intermediate: ['straight-arm-pulldown', 'close-grip-pulldown', 'lat-pulldown'], advanced: ['straight-arm-pulldown', 'chin-ups', 'lat-pulldown'] },
    { subRegion: 'mid-back', label: 'Upper / Mid Row', beginner: ['face-pulls', 'machine-row', 'chest-supported-row'], intermediate: ['face-pulls', 'chest-supported-row', 'single-arm-row'], advanced: ['face-pulls', 'single-arm-row', 'machine-row'] },
  ],
  Shoulders: [
    { subRegion: 'front-delt', label: 'Front Delt', beginner: ['machine-shoulder-press', 'seated-db-shoulder-press', 'front-raises'], intermediate: ['overhead-press', 'seated-db-shoulder-press', 'arnold-press'], advanced: ['overhead-press', 'seated-db-shoulder-press', 'arnold-press'], strengthFirst: ['overhead-press', 'seated-db-shoulder-press', 'machine-shoulder-press'] },
    { subRegion: 'side-delt', label: 'Side Delt', beginner: ['lateral-raises', 'cable-lateral-raise'], intermediate: ['lateral-raises', 'cable-lateral-raise', 'upright-row'], advanced: ['cable-lateral-raise', 'lateral-raises', 'upright-row'] },
    { subRegion: 'rear-delt', label: 'Rear Delt', beginner: ['reverse-pec-deck', 'rear-delt-fly', 'face-pulls'], intermediate: ['rear-delt-fly', 'reverse-pec-deck', 'face-pulls'], advanced: ['reverse-pec-deck', 'face-pulls', 'rear-delt-fly'] },
    { subRegion: 'side-delt', label: 'Side Delt Cable', beginner: ['cable-lateral-raise', 'upright-row'], intermediate: ['cable-lateral-raise', 'upright-row', 'lateral-raises'], advanced: ['upright-row', 'lateral-raises', 'cable-lateral-raise'] },
    { subRegion: 'rear-delt', label: 'Rear Delt Extra', beginner: ['face-pulls', 'rear-delt-fly'], intermediate: ['face-pulls', 'reverse-pec-deck'], advanced: ['rear-delt-fly', 'reverse-pec-deck', 'face-pulls'] },
  ],
  Traps: [
    { subRegion: 'upper-traps', label: 'Upper Traps', beginner: ['db-shrugs', 'barbell-shrugs', 'cable-shrugs'], intermediate: ['barbell-shrugs', 'trap-bar-shrug', 'db-shrugs'], advanced: ['trap-bar-shrug', 'barbell-shrugs', 'farmers-walk'], strengthFirst: ['barbell-shrugs', 'trap-bar-shrug', 'db-shrugs'] },
    { subRegion: 'mid-traps', label: 'Mid Traps', beginner: ['kelso-shrug', 'face-pulls'], intermediate: ['kelso-shrug', 'face-pulls'], advanced: ['kelso-shrug', 'face-pulls'] },
    { subRegion: 'upper-traps', label: 'Trap Carry / Hold', beginner: ['farmers-walk', 'cable-shrugs'], intermediate: ['farmers-walk', 'cable-shrugs', 'db-shrugs'], advanced: ['farmers-walk', 'cable-shrugs', 'db-shrugs'] },
    { subRegion: 'mid-traps', label: 'Mid Traps Support', beginner: ['face-pulls'], intermediate: ['face-pulls'], advanced: ['face-pulls'] },
  ],
  Biceps: [
    { subRegion: 'short-head', label: 'Short Head', beginner: ['ez-bar-curl', 'bicep-curls', 'preacher-curl'], intermediate: ['barbell-curl', 'preacher-curl', 'alternating-db-curl'], advanced: ['barbell-curl', 'preacher-curl', 'concentration-curl'], strengthFirst: ['barbell-curl', 'ez-bar-curl', 'bicep-curls'] },
    { subRegion: 'long-head', label: 'Long Head', beginner: ['cable-bicep-curl', 'incline-db-curl'], intermediate: ['incline-db-curl', 'cable-bicep-curl', 'spider-curl'], advanced: ['incline-db-curl', 'spider-curl', 'cable-bicep-curl'] },
    { subRegion: 'brachialis', label: 'Brachialis', beginner: ['hammer-curls', 'reverse-curl'], intermediate: ['hammer-curls', 'reverse-curl'], advanced: ['hammer-curls', 'reverse-curl'] },
    { subRegion: 'short-head', label: 'Peak Isolation', beginner: ['concentration-curl', 'preacher-curl'], intermediate: ['concentration-curl', 'alternating-db-curl', 'preacher-curl'], advanced: ['concentration-curl', 'ez-bar-curl', 'bicep-curls'] },
  ],
  Triceps: [
    { subRegion: 'lateral-medial', label: 'Lateral & Medial', beginner: ['tricep-pushdown', 'straight-bar-pushdown', 'bench-dips'], intermediate: ['tricep-pushdown', 'tricep-dips', 'straight-bar-pushdown'], advanced: ['tricep-dips', 'straight-bar-pushdown', 'tricep-pushdown'], strengthFirst: ['close-grip-bench', 'tricep-dips', 'tricep-pushdown'] },
    { subRegion: 'long-head', label: 'Long Head', beginner: ['overhead-db-tricep', 'overhead-cable-tricep', 'single-arm-oh-ext'], intermediate: ['overhead-cable-tricep', 'overhead-db-tricep', 'single-arm-oh-ext'], advanced: ['overhead-cable-tricep', 'single-arm-oh-ext', 'overhead-db-tricep'] },
    { subRegion: 'compound', label: 'All Heads', beginner: ['bench-dips', 'skull-crushers', 'close-grip-bench'], intermediate: ['skull-crushers', 'close-grip-bench', 'tricep-dips'], advanced: ['close-grip-bench', 'skull-crushers', 'tricep-dips'], strengthFirst: ['close-grip-bench', 'skull-crushers', 'tricep-dips'] },
    { subRegion: 'lateral-medial', label: 'Lockout Finisher', beginner: ['straight-bar-pushdown', 'db-kickback'], intermediate: ['db-kickback', 'straight-bar-pushdown'], advanced: ['straight-bar-pushdown', 'db-kickback'] },
  ],
  Forearms: [
    { subRegion: 'flexors', label: 'Flexors', beginner: ['db-wrist-curl', 'barbell-wrist-curl', 'cable-wrist-curl'], intermediate: ['barbell-wrist-curl', 'cable-wrist-curl', 'db-wrist-curl'], advanced: ['barbell-wrist-curl', 'cable-wrist-curl', 'db-wrist-curl'] },
    { subRegion: 'extensors', label: 'Extensors', beginner: ['reverse-wrist-curl', 'reverse-bb-curl'], intermediate: ['reverse-bb-curl', 'reverse-wrist-curl'], advanced: ['reverse-bb-curl', 'reverse-wrist-curl'] },
    { subRegion: 'grip', label: 'Grip', beginner: ['dead-hang', 'farmers-walk'], intermediate: ['farmers-walk', 'dead-hang'], advanced: ['farmers-walk', 'dead-hang'] },
  ],
  Abs: [
    { subRegion: 'upper-abs', label: 'Upper Abs', beginner: ['crunches', 'cable-crunch'], intermediate: ['cable-crunch', 'crunches'], advanced: ['cable-crunch', 'crunches'] },
    { subRegion: 'lower-abs', label: 'Lower Abs', beginner: ['captains-chair-knee-raise', 'reverse-crunches', 'hanging-leg-raise'], intermediate: ['hanging-leg-raise', 'captains-chair-knee-raise', 'reverse-crunches'], advanced: ['hanging-leg-raise', 'reverse-crunches', 'captains-chair-knee-raise'] },
    { subRegion: 'obliques', label: 'Obliques', beginner: ['russian-twists', 'side-plank', 'cable-woodchop'], intermediate: ['cable-woodchop', 'russian-twists', 'side-plank'], advanced: ['cable-woodchop', 'side-plank', 'russian-twists'] },
    { subRegion: 'stability', label: 'Core Stability', beginner: ['plank', 'hollow-body-hold'], intermediate: ['plank', 'hollow-body-hold', 'ab-wheel-rollout'], advanced: ['ab-wheel-rollout', 'hollow-body-hold', 'plank'] },
  ],
  Legs: [
    { subRegion: 'quads', label: 'Quads Compound', beginner: ['leg-press', 'goblet-squat', 'barbell-squat'], intermediate: ['barbell-squat', 'hack-squat', 'leg-press'], advanced: ['barbell-squat', 'front-squat', 'hack-squat'], strengthFirst: ['barbell-squat', 'front-squat', 'leg-press'] },
    { subRegion: 'hamstrings', label: 'Hamstrings Hinge', beginner: ['romanian-deadlift', 'leg-curl'], intermediate: ['romanian-deadlift', 'deadlift'], advanced: ['deadlift', 'romanian-deadlift'], strengthFirst: ['romanian-deadlift', 'deadlift'] },
    { subRegion: 'quads', label: 'Quads Isolation', beginner: ['leg-extension', 'goblet-squat'], intermediate: ['leg-extension', 'bulgarian-split-squat', 'lunges'], advanced: ['bulgarian-split-squat', 'leg-extension', 'lunges'] },
    { subRegion: 'hamstrings', label: 'Hamstrings Curl', beginner: ['leg-curl'], intermediate: ['leg-curl'], advanced: ['leg-curl'] },
    { subRegion: 'quads', label: 'Unilateral / Press', beginner: ['lunges', 'goblet-squat', 'leg-press'], intermediate: ['leg-press', 'lunges', 'hack-squat'], advanced: ['leg-press', 'hack-squat', 'lunges'] },
  ],
  Glutes: [
    { subRegion: 'glute-max', label: 'Glute Max', beginner: ['hip-thrust', 'glute-bridge', 'smith-hip-thrust'], intermediate: ['hip-thrust', 'smith-hip-thrust', 'glute-bias-rdl'], advanced: ['hip-thrust', 'glute-bias-rdl', 'smith-hip-thrust'], strengthFirst: ['hip-thrust', 'smith-hip-thrust', 'glute-bias-rdl'] },
    { subRegion: 'glute-med', label: 'Glute Med', beginner: ['hip-abduction-machine', 'cable-glute-kickback'], intermediate: ['hip-abduction-machine', 'cable-glute-kickback'], advanced: ['cable-glute-kickback', 'hip-abduction-machine'] },
    { subRegion: 'glute-max', label: 'Glute Stretch / Hinge', beginner: ['glute-bridge', 'glute-bias-rdl'], intermediate: ['glute-bias-rdl', 'bulgarian-split-squat'], advanced: ['bulgarian-split-squat', 'glute-bias-rdl'] },
    { subRegion: 'glute-med', label: 'Glute Med Finisher', beginner: ['cable-glute-kickback'], intermediate: ['cable-glute-kickback', 'hip-abduction-machine'], advanced: ['hip-abduction-machine', 'cable-glute-kickback'] },
  ],
  Calves: [
    { subRegion: 'gastrocnemius', label: 'Standing · Gastroc', beginner: ['standing-calf-raise', 'leg-press-calf-press', 'smith-calf-raise'], intermediate: ['standing-calf-raise', 'smith-calf-raise', 'leg-press-calf-press'], advanced: ['standing-calf-raise', 'smith-calf-raise', 'leg-press-calf-press'], strengthFirst: ['standing-calf-raise', 'smith-calf-raise', 'leg-press-calf-press'] },
    { subRegion: 'soleus', label: 'Seated · Soleus', beginner: ['seated-calf-raise', 'seated-db-calf-raise'], intermediate: ['seated-calf-raise', 'seated-db-calf-raise'], advanced: ['seated-calf-raise', 'seated-db-calf-raise'] },
    { subRegion: 'gastrocnemius', label: 'Calf Press Angle', beginner: ['leg-press-calf-press', 'smith-calf-raise'], intermediate: ['leg-press-calf-press', 'smith-calf-raise'], advanced: ['leg-press-calf-press', 'smith-calf-raise'] },
  ],
};

// ============================================================
// 2. HOME BODYWEIGHT SLOTS (STRICTLY 35 PURE BODYWEIGHT MOVES)
// ============================================================
const HOME_BW_SLOTS: Record<GuideMuscle, SubRegionSlot[]> = {
  Chest: [
    { subRegion: 'mid', label: 'Mid Chest', beginner: ['push-ups', 'incline-push-ups'], intermediate: ['push-ups', 'archer-push-ups'], advanced: ['archer-push-ups', 'push-ups'], strengthFirst: ['archer-push-ups', 'push-ups'] },
    { subRegion: 'upper', label: 'Upper Chest', beginner: ['incline-push-ups', 'decline-push-ups'], intermediate: ['decline-push-ups', 'incline-push-ups'], advanced: ['decline-push-ups', 'wide-push-ups'], strengthFirst: ['decline-push-ups', 'push-ups'] },
    { subRegion: 'lower', label: 'Lower Chest', beginner: ['incline-push-ups', 'wide-push-ups'], intermediate: ['incline-push-ups', 'wide-push-ups'], advanced: ['incline-push-ups', 'wide-push-ups'] },
    { subRegion: 'mid', label: 'Outer Chest', beginner: ['wide-push-ups'], intermediate: ['wide-push-ups'], advanced: ['wide-push-ups'] },
    { subRegion: 'mid', label: 'Unilateral Strength', beginner: ['archer-push-ups'], intermediate: ['archer-push-ups'], advanced: ['push-ups'] },
  ],
  Back: [
    { subRegion: 'lats', label: 'Lats', beginner: ['inverted-row', 'pull-ups', 'chin-ups'], intermediate: ['pull-ups', 'chin-ups', 'inverted-row'], advanced: ['pull-ups', 'chin-ups', 'inverted-row'], strengthFirst: ['pull-ups', 'chin-ups', 'inverted-row'] },
    { subRegion: 'mid-back', label: 'Mid Back', beginner: ['inverted-row', 'reverse-snow-angels'], intermediate: ['inverted-row', 'reverse-snow-angels'], advanced: ['inverted-row', 'reverse-snow-angels'] },
    { subRegion: 'lower-back', label: 'Lower Back', beginner: ['superman-hold'], intermediate: ['superman-hold'], advanced: ['superman-hold'] },
    { subRegion: 'lats', label: 'Lats / Biceps Pull', beginner: ['chin-ups'], intermediate: ['chin-ups'], advanced: ['chin-ups'] },
    { subRegion: 'mid-back', label: 'Upper Back Floor', beginner: ['reverse-snow-angels'], intermediate: ['reverse-snow-angels'], advanced: ['reverse-snow-angels'] },
  ],
  Shoulders: [
    { subRegion: 'front-delt', label: 'Front Delt', beginner: ['pike-push-ups'], intermediate: ['pike-push-ups', 'elevated-pike-push-up'], advanced: ['elevated-pike-push-up', 'pike-push-ups'], strengthFirst: ['elevated-pike-push-up', 'pike-push-ups'] },
    { subRegion: 'rear-delt', label: 'Side & Rear Delt', beginner: ['prone-ytw-raises'], intermediate: ['prone-ytw-raises'], advanced: ['prone-ytw-raises'] },
    { subRegion: 'front-delt', label: 'Upper Delt', beginner: ['elevated-pike-push-up'], intermediate: ['elevated-pike-push-up', 'pike-push-ups'], advanced: ['pike-push-ups'] },
  ],
  Traps: [
    { subRegion: 'upper-traps', label: 'Upper / Mid Traps', beginner: ['scapular-wall-shrugs'], intermediate: ['scapular-wall-shrugs'], advanced: ['scapular-wall-shrugs'] },
    { subRegion: 'mid-traps', label: 'Mid Traps', beginner: ['prone-w-hold'], intermediate: ['prone-w-hold'], advanced: ['prone-w-hold'] },
  ],
  Biceps: [
    { subRegion: 'short-head', label: 'Eccentric · Biceps', beginner: ['negative-chin-ups'], intermediate: ['negative-chin-ups'], advanced: ['negative-chin-ups'] },
    { subRegion: 'short-head', label: 'Zero-Bar Tension', beginner: ['towel-isometric-curl'], intermediate: ['towel-isometric-curl'], advanced: ['towel-isometric-curl'] },
  ],
  Triceps: [
    { subRegion: 'lateral-medial', label: 'Inner / Medial', beginner: ['diamond-push-ups'], intermediate: ['diamond-push-ups'], advanced: ['diamond-push-ups'], strengthFirst: ['diamond-push-ups', 'bodyweight-tricep-ext'] },
    { subRegion: 'lateral-medial', label: 'Lateral & Medial', beginner: ['bench-dips'], intermediate: ['bench-dips'], advanced: ['bench-dips'] },
    { subRegion: 'long-head', label: 'Long Head', beginner: ['bodyweight-tricep-ext'], intermediate: ['bodyweight-tricep-ext'], advanced: ['bodyweight-tricep-ext'] },
  ],
  Forearms: [
    { subRegion: 'grip', label: 'Grip · Bar', beginner: ['dead-hang'], intermediate: ['dead-hang'], advanced: ['dead-hang'] },
    { subRegion: 'grip', label: 'Grip · Zero Bar', beginner: ['towel-squeeze-hold'], intermediate: ['towel-squeeze-hold'], advanced: ['towel-squeeze-hold'] },
  ],
  Abs: [
    { subRegion: 'upper-abs', label: 'Upper Abs', beginner: ['crunches'], intermediate: ['crunches'], advanced: ['crunches'] },
    { subRegion: 'lower-abs', label: 'Lower Abs', beginner: ['lying-leg-raise'], intermediate: ['lying-leg-raise'], advanced: ['lying-leg-raise'] },
    { subRegion: 'obliques', label: 'Obliques', beginner: ['side-plank'], intermediate: ['side-plank'], advanced: ['side-plank'] },
    { subRegion: 'stability', label: 'Core Stability', beginner: ['plank'], intermediate: ['plank'], advanced: ['plank'] },
    { subRegion: 'stability', label: 'Dynamic Core', beginner: ['mountain-climbers'], intermediate: ['mountain-climbers'], advanced: ['mountain-climbers'] },
  ],
  Legs: [
    { subRegion: 'quads', label: 'Quads Compound', beginner: ['bodyweight-squat'], intermediate: ['bulgarian-split-squat-bw', 'bodyweight-squat'], advanced: ['bulgarian-split-squat-bw', 'bodyweight-squat'], strengthFirst: ['bulgarian-split-squat-bw', 'reverse-lunges'] },
    { subRegion: 'quads', label: 'Quads / Glutes', beginner: ['reverse-lunges'], intermediate: ['reverse-lunges'], advanced: ['reverse-lunges'] },
    { subRegion: 'quads', label: 'Quads Unilateral', beginner: ['bulgarian-split-squat-bw'], intermediate: ['bodyweight-squat'], advanced: ['bodyweight-squat'] },
    { subRegion: 'quads', label: 'Quads Isometric', beginner: ['wall-sit'], intermediate: ['wall-sit'], advanced: ['wall-sit'] },
  ],
  Glutes: [
    { subRegion: 'glute-max', label: 'Glute Max', beginner: ['glute-bridge'], intermediate: ['single-leg-glute-bridge', 'glute-bridge'], advanced: ['single-leg-glute-bridge', 'glute-bridge'], strengthFirst: ['single-leg-glute-bridge', 'glute-bridge'] },
    { subRegion: 'glute-med', label: 'Glute Max / Med', beginner: ['single-leg-glute-bridge'], intermediate: ['glute-bridge'], advanced: ['glute-bridge'] },
  ],
  Calves: [
    { subRegion: 'gastrocnemius', label: 'Standing · Gastroc', beginner: ['single-leg-calf-raise'], intermediate: ['single-leg-calf-raise'], advanced: ['single-leg-calf-raise'] },
    { subRegion: 'soleus', label: 'Bent · Soleus', beginner: ['bent-knee-calf-raise'], intermediate: ['bent-knee-calf-raise'], advanced: ['bent-knee-calf-raise'] },
  ],
};

// ============================================================
// 2. HOME BODYWEIGHT + DESI JUGAAD SLOTS (v3)
// ============================================================
const HOME_BW_JUGAAD_SLOTS: Record<GuideMuscle, SubRegionSlot[]> = {
  Chest: [
    { subRegion: 'mid', label: 'Mid Chest', beginner: ['push-ups', 'incline-push-ups'], intermediate: ['push-ups', 'wide-push-ups'], advanced: ['jugaad-backpack-pushups', 'push-ups'], strengthFirst: ['jugaad-backpack-pushups', 'archer-push-ups', 'push-ups'] },
    { subRegion: 'upper', label: 'Upper Chest', beginner: ['incline-push-ups', 'decline-push-ups'], intermediate: ['decline-push-ups', 'incline-push-ups'], advanced: ['decline-push-ups', 'push-ups'], strengthFirst: ['decline-push-ups', 'jugaad-backpack-pushups'] },
    { subRegion: 'lower', label: 'Lower Chest', beginner: ['incline-push-ups', 'wide-push-ups'], intermediate: ['incline-push-ups', 'wide-push-ups'], advanced: ['incline-push-ups', 'wide-push-ups'] },
    { subRegion: 'mid', label: 'Outer Chest', beginner: ['wide-push-ups'], intermediate: ['wide-push-ups'], advanced: ['wide-push-ups'] },
    { subRegion: 'mid', label: 'Unilateral Strength', beginner: ['archer-push-ups'], intermediate: ['archer-push-ups'], advanced: ['archer-push-ups', 'push-ups'] },
  ],
  Back: [
    { subRegion: 'lats', label: 'Lats', beginner: ['inverted-row', 'jugaad-bucket-row', 'pull-ups'], intermediate: ['pull-ups', 'jugaad-bucket-row', 'inverted-row'], advanced: ['pull-ups', 'jugaad-bucket-row', 'chin-ups'], strengthFirst: ['pull-ups', 'jugaad-bucket-row', 'inverted-row'] },
    { subRegion: 'mid-back', label: 'Mid Back', beginner: ['jugaad-backpack-row', 'inverted-row', 'reverse-snow-angels'], intermediate: ['jugaad-backpack-row', 'inverted-row', 'reverse-snow-angels'], advanced: ['jugaad-backpack-row', 'inverted-row', 'reverse-snow-angels'] },
    { subRegion: 'lats', label: 'Lats · Floor', beginner: ['jugaad-towel-floor-pull', 'superman-hold'], intermediate: ['jugaad-towel-floor-pull', 'chin-ups'], advanced: ['jugaad-towel-floor-pull', 'chin-ups'] },
    { subRegion: 'lower-back', label: 'Lower Back', beginner: ['superman-hold'], intermediate: ['superman-hold'], advanced: ['superman-hold'] },
    { subRegion: 'mid-back', label: 'Upper Back Floor', beginner: ['reverse-snow-angels'], intermediate: ['reverse-snow-angels'], advanced: ['reverse-snow-angels'] },
  ],
  Shoulders: [
    { subRegion: 'front-delt', label: 'Front Delt', beginner: ['pike-push-ups'], intermediate: ['pike-push-ups', 'elevated-pike-push-up'], advanced: ['elevated-pike-push-up', 'pike-push-ups'], strengthFirst: ['elevated-pike-push-up', 'pike-push-ups'] },
    { subRegion: 'side-delt', label: 'Side Delt', beginner: ['jugaad-bottle-lateral-raise', 'prone-ytw-raises'], intermediate: ['jugaad-bottle-lateral-raise', 'prone-ytw-raises'], advanced: ['jugaad-bottle-lateral-raise', 'prone-ytw-raises'] },
    { subRegion: 'rear-delt', label: 'Rear Delt', beginner: ['jugaad-bottle-rear-delt-fly', 'prone-ytw-raises'], intermediate: ['jugaad-bottle-rear-delt-fly', 'prone-ytw-raises'], advanced: ['jugaad-bottle-rear-delt-fly', 'prone-ytw-raises'] },
    { subRegion: 'front-delt', label: 'Upper Delt', beginner: ['elevated-pike-push-up'], intermediate: ['elevated-pike-push-up', 'pike-push-ups'], advanced: ['pike-push-ups'] },
    { subRegion: 'rear-delt', label: 'Posture / Rear Delt', beginner: ['prone-ytw-raises'], intermediate: ['prone-ytw-raises'], advanced: ['prone-ytw-raises'] },
  ],
  Traps: [
    { subRegion: 'upper-traps', label: 'Upper Traps', beginner: ['jugaad-bucket-shrugs', 'scapular-wall-shrugs'], intermediate: ['jugaad-bucket-shrugs', 'scapular-wall-shrugs'], advanced: ['jugaad-bucket-shrugs', 'scapular-wall-shrugs'] },
    { subRegion: 'mid-traps', label: 'Mid Traps', beginner: ['prone-w-hold'], intermediate: ['prone-w-hold'], advanced: ['prone-w-hold'] },
    { subRegion: 'upper-traps', label: 'Wall Shrug Support', beginner: ['scapular-wall-shrugs'], intermediate: ['scapular-wall-shrugs'], advanced: ['scapular-wall-shrugs'] },
  ],
  Biceps: [
    { subRegion: 'short-head', label: 'Short Head', beginner: ['jugaad-backpack-curl', 'negative-chin-ups'], intermediate: ['jugaad-backpack-curl', 'negative-chin-ups'], advanced: ['jugaad-backpack-curl', 'negative-chin-ups'], strengthFirst: ['jugaad-backpack-curl', 'negative-chin-ups'] },
    { subRegion: 'brachialis', label: 'Brachialis', beginner: ['jugaad-bucket-curl', 'towel-isometric-curl'], intermediate: ['jugaad-bucket-curl', 'towel-isometric-curl'], advanced: ['jugaad-bucket-curl', 'towel-isometric-curl'] },
    { subRegion: 'long-head', label: 'Long Head', beginner: ['jugaad-leg-towel-curl', 'towel-isometric-curl'], intermediate: ['jugaad-leg-towel-curl', 'towel-isometric-curl'], advanced: ['jugaad-leg-towel-curl', 'towel-isometric-curl'] },
    { subRegion: 'short-head', label: 'Eccentric · Bar', beginner: ['negative-chin-ups'], intermediate: ['negative-chin-ups'], advanced: ['negative-chin-ups'] },
  ],
  Triceps: [
    { subRegion: 'lateral-medial', label: 'Inner / Medial', beginner: ['diamond-push-ups'], intermediate: ['diamond-push-ups'], advanced: ['diamond-push-ups'], strengthFirst: ['diamond-push-ups', 'jugaad-backpack-oh-tricep'] },
    { subRegion: 'long-head', label: 'Long Head', beginner: ['jugaad-backpack-oh-tricep', 'bodyweight-tricep-ext'], intermediate: ['jugaad-backpack-oh-tricep', 'bodyweight-tricep-ext'], advanced: ['jugaad-backpack-oh-tricep', 'bodyweight-tricep-ext'] },
    { subRegion: 'lateral-medial', label: 'Chair / Bench', beginner: ['bench-dips'], intermediate: ['bench-dips'], advanced: ['bench-dips'] },
    { subRegion: 'long-head', label: 'BW Extension', beginner: ['bodyweight-tricep-ext'], intermediate: ['bodyweight-tricep-ext'], advanced: ['bodyweight-tricep-ext'] },
  ],
  Forearms: [
    { subRegion: 'flexors', label: 'Flexors · Grip', beginner: ['jugaad-towel-wring', 'towel-squeeze-hold'], intermediate: ['jugaad-towel-wring', 'towel-squeeze-hold'], advanced: ['jugaad-towel-wring', 'towel-squeeze-hold'] },
    { subRegion: 'grip', label: 'Grip & Wrist', beginner: ['jugaad-bucket-hold-wrist', 'dead-hang'], intermediate: ['jugaad-bucket-hold-wrist', 'dead-hang'], advanced: ['jugaad-bucket-hold-wrist', 'dead-hang'] },
    { subRegion: 'grip', label: 'Bar Hang', beginner: ['dead-hang'], intermediate: ['dead-hang'], advanced: ['dead-hang'] },
  ],
  Abs: [
    { subRegion: 'upper-abs', label: 'Upper Abs', beginner: ['crunches'], intermediate: ['crunches'], advanced: ['crunches'] },
    { subRegion: 'lower-abs', label: 'Lower Abs', beginner: ['lying-leg-raise'], intermediate: ['lying-leg-raise'], advanced: ['lying-leg-raise'] },
    { subRegion: 'obliques', label: 'Obliques', beginner: ['side-plank'], intermediate: ['side-plank'], advanced: ['side-plank'] },
    { subRegion: 'stability', label: 'Core Stability', beginner: ['plank'], intermediate: ['plank'], advanced: ['plank'] },
    { subRegion: 'stability', label: 'Dynamic Core', beginner: ['mountain-climbers'], intermediate: ['mountain-climbers'], advanced: ['mountain-climbers'] },
  ],
  Legs: [
    { subRegion: 'quads', label: 'Quads Compound', beginner: ['bodyweight-squat', 'jugaad-backpack-squat'], intermediate: ['bodyweight-squat', 'jugaad-backpack-squat'], advanced: ['jugaad-backpack-squat', 'bodyweight-squat'], strengthFirst: ['jugaad-backpack-squat', 'bulgarian-split-squat-bw'] },
    { subRegion: 'hamstrings', label: 'Hamstrings', beginner: ['jugaad-towel-hamstring-curl'], intermediate: ['jugaad-towel-hamstring-curl'], advanced: ['jugaad-towel-hamstring-curl'] },
    { subRegion: 'quads', label: 'Quads / Glutes', beginner: ['reverse-lunges'], intermediate: ['bulgarian-split-squat-bw', 'reverse-lunges'], advanced: ['bulgarian-split-squat-bw', 'reverse-lunges'] },
    { subRegion: 'quads', label: 'Quads Finisher', beginner: ['wall-sit'], intermediate: ['reverse-lunges', 'wall-sit'], advanced: ['bodyweight-squat', 'reverse-lunges'] },
    { subRegion: 'quads', label: 'Quads Isometric', beginner: ['bulgarian-split-squat-bw'], intermediate: ['wall-sit'], advanced: ['wall-sit'] },
  ],
  Glutes: [
    { subRegion: 'glute-max', label: 'Glute Max', beginner: ['glute-bridge'], intermediate: ['glute-bridge', 'jugaad-stair-step-up'], advanced: ['jugaad-stair-step-up', 'single-leg-glute-bridge'] },
    { subRegion: 'glute-max', label: 'Unilateral Step / Bridge', beginner: ['jugaad-stair-step-up', 'single-leg-glute-bridge'], intermediate: ['jugaad-stair-step-up', 'single-leg-glute-bridge'], advanced: ['single-leg-glute-bridge', 'glute-bridge'] },
    { subRegion: 'glute-med', label: 'Glute Med / Max', beginner: ['single-leg-glute-bridge'], intermediate: ['single-leg-glute-bridge'], advanced: ['glute-bridge'] },
  ],
  Calves: [
    { subRegion: 'gastrocnemius', label: 'Standing · Gastroc', beginner: ['single-leg-calf-raise'], intermediate: ['jugaad-backpack-calf-raise', 'single-leg-calf-raise'], advanced: ['jugaad-backpack-calf-raise', 'single-leg-calf-raise'] },
    { subRegion: 'soleus', label: 'Bent · Soleus', beginner: ['bent-knee-calf-raise'], intermediate: ['bent-knee-calf-raise'], advanced: ['bent-knee-calf-raise'] },
    { subRegion: 'gastrocnemius', label: 'Unloaded Finisher', beginner: ['jugaad-backpack-calf-raise'], intermediate: ['single-leg-calf-raise'], advanced: ['single-leg-calf-raise'] },
  ],
};

// ============================================================
// 3. HOME DUMBBELLS MIXED POOL (DB lifts + pure BW partners, ZERO Jugaad/gym machines!)
// ============================================================
interface MixedPool {
  db: Record<GuideLevel, string[]>;
  bw: Record<GuideLevel, string[]>;
  avoidPairs?: Array<[string, string]>; // never select both in the same plan
}

const HOME_DB_MIX_POOLS: Record<GuideMuscle, MixedPool> = {
  Chest: {
    db: {
      beginner: ['flat-db-press', 'incline-db-press', 'dumbbell-fly', 'db-squeeze-press'],
      intermediate: ['flat-db-press', 'incline-db-press', 'dumbbell-fly', 'db-squeeze-press'],
      advanced: ['flat-db-press', 'incline-db-press', 'dumbbell-fly', 'db-squeeze-press'],
    },
    bw: {
      beginner: ['push-ups', 'incline-push-ups', 'wide-push-ups'],
      intermediate: ['push-ups', 'decline-push-ups', 'wide-push-ups'],
      advanced: ['decline-push-ups', 'wide-push-ups', 'push-ups', 'diamond-push-ups'],
    },
  },
  Back: {
    db: {
      beginner: ['bent-over-db-row', 'single-arm-row', 'db-pullover', 'chest-supported-row'],
      intermediate: ['bent-over-db-row', 'single-arm-row', 'db-pullover', 'chest-supported-row'],
      advanced: ['bent-over-db-row', 'single-arm-row', 'db-pullover', 'chest-supported-row'],
    },
    bw: {
      beginner: ['inverted-row', 'superman-hold', 'reverse-snow-angels'],
      intermediate: ['pull-ups', 'inverted-row', 'superman-hold'],
      advanced: ['pull-ups', 'superman-hold', 'chin-ups', 'inverted-row'],
    },
  },
  Shoulders: {
    db: {
      beginner: ['seated-db-shoulder-press', 'lateral-raises', 'rear-delt-fly', 'arnold-press'],
      intermediate: ['seated-db-shoulder-press', 'lateral-raises', 'rear-delt-fly', 'arnold-press'],
      advanced: ['seated-db-shoulder-press', 'lateral-raises', 'rear-delt-fly', 'arnold-press'],
    },
    bw: {
      beginner: ['pike-push-ups', 'prone-ytw-raises'],
      intermediate: ['pike-push-ups', 'prone-ytw-raises', 'elevated-pike-push-up'],
      advanced: ['pike-push-ups', 'prone-ytw-raises', 'elevated-pike-push-up'],
    },
  },
  Traps: {
    db: {
      beginner: ['db-shrugs', 'db-upright-row'],
      intermediate: ['db-shrugs', 'db-upright-row'],
      advanced: ['db-shrugs', 'db-upright-row'],
    },
    bw: {
      beginner: ['prone-w-hold', 'scapular-wall-shrugs'],
      intermediate: ['prone-w-hold', 'scapular-wall-shrugs'],
      advanced: ['prone-w-hold', 'scapular-wall-shrugs'],
    },
  },
  Biceps: {
    db: {
      beginner: ['alternating-db-curl', 'hammer-curls', 'concentration-curl'],
      intermediate: ['alternating-db-curl', 'hammer-curls', 'concentration-curl'],
      advanced: ['alternating-db-curl', 'hammer-curls', 'concentration-curl'],
    },
    bw: {
      beginner: ['towel-isometric-curl', 'negative-chin-ups'],
      intermediate: ['chin-ups', 'towel-isometric-curl', 'negative-chin-ups'],
      advanced: ['chin-ups', 'towel-isometric-curl', 'negative-chin-ups'],
    },
  },
  Triceps: {
    db: {
      beginner: ['overhead-db-tricep', 'db-kickback', 'db-skull-crusher'],
      intermediate: ['overhead-db-tricep', 'db-kickback', 'db-skull-crusher'],
      advanced: ['overhead-db-tricep', 'db-skull-crusher', 'db-kickback'],
    },
    bw: {
      beginner: ['bench-dips', 'diamond-push-ups', 'bodyweight-tricep-ext'],
      intermediate: ['diamond-push-ups', 'bench-dips', 'bodyweight-tricep-ext'],
      advanced: ['diamond-push-ups', 'bench-dips', 'bodyweight-tricep-ext'],
    },
  },
  Forearms: {
    db: {
      beginner: ['db-wrist-curl', 'reverse-wrist-curl'],
      intermediate: ['db-wrist-curl', 'reverse-wrist-curl'],
      advanced: ['db-wrist-curl', 'reverse-wrist-curl'],
    },
    bw: {
      beginner: ['towel-squeeze-hold', 'dead-hang'],
      intermediate: ['towel-squeeze-hold', 'dead-hang'],
      advanced: ['dead-hang', 'towel-squeeze-hold'],
    },
  },
  Abs: {
    db: {
      beginner: ['weighted-db-crunch', 'db-russian-twist', 'db-suitcase-carry'],
      intermediate: ['weighted-db-crunch', 'db-russian-twist', 'db-suitcase-carry'],
      advanced: ['weighted-db-crunch', 'db-russian-twist', 'db-suitcase-carry'],
    },
    bw: {
      beginner: ['plank', 'crunches', 'side-plank', 'lying-leg-raise'],
      intermediate: ['plank', 'lying-leg-raise', 'side-plank', 'mountain-climbers'],
      advanced: ['plank', 'lying-leg-raise', 'mountain-climbers', 'side-plank'],
    },
    avoidPairs: [['weighted-db-crunch', 'crunches']],
  },
  Legs: {
    db: {
      beginner: ['goblet-squat', 'db-rdl', 'db-reverse-lunges', 'bulgarian-split-squat'],
      intermediate: ['goblet-squat', 'db-rdl', 'db-reverse-lunges', 'bulgarian-split-squat'],
      advanced: ['goblet-squat', 'db-rdl', 'db-reverse-lunges', 'bulgarian-split-squat'],
    },
    bw: {
      beginner: ['wall-sit', 'bodyweight-squat', 'glute-bridge'],
      intermediate: ['bulgarian-split-squat-bw', 'wall-sit', 'bodyweight-squat'],
      advanced: ['bulgarian-split-squat-bw', 'wall-sit', 'bodyweight-squat'],
    },
    avoidPairs: [
      ['db-reverse-lunges', 'reverse-lunges'],
      ['bulgarian-split-squat', 'bulgarian-split-squat-bw'],
    ],
  },
  Glutes: {
    db: {
      beginner: ['db-hip-thrust'],
      intermediate: ['db-hip-thrust'],
      advanced: ['db-hip-thrust'],
    },
    bw: {
      beginner: ['single-leg-glute-bridge', 'glute-bridge'],
      intermediate: ['single-leg-glute-bridge', 'glute-bridge'],
      advanced: ['single-leg-glute-bridge', 'glute-bridge'],
    },
  },
  Calves: {
    db: {
      beginner: ['seated-db-calf-raise', 'single-leg-db-calf-raise'],
      intermediate: ['seated-db-calf-raise', 'single-leg-db-calf-raise'],
      advanced: ['seated-db-calf-raise', 'single-leg-db-calf-raise'],
    },
    bw: {
      beginner: ['single-leg-calf-raise', 'bent-knee-calf-raise'],
      intermediate: ['bent-knee-calf-raise', 'single-leg-calf-raise'],
      advanced: ['bent-knee-calf-raise', 'single-leg-calf-raise'],
    },
    avoidPairs: [['single-leg-db-calf-raise', 'single-leg-calf-raise']],
  },
};

export const GUIDE_ENGINE_VERSION = 4;

const PUSHUP_HIGH_REP_IDS = new Set<string>([
  'push-ups',
  'wide-push-ups',
  'incline-push-ups',
  'decline-push-ups',
  'diamond-push-ups',
]);

const BEGINNER_LOW_AVOID_IDS = new Set<string>([
  'decline-push-ups',
  'diamond-push-ups',
  'archer-push-ups',
  'elevated-pike-push-up',
]);

const JUGAAD_LOADED_IDS = new Set<string>([
  'jugaad-backpack-curl',
  'jugaad-bucket-curl',
  'jugaad-backpack-row',
  'jugaad-bucket-row',
  'jugaad-bottle-lateral-raise',
  'jugaad-bottle-rear-delt-fly',
  'jugaad-bucket-shrugs',
  'jugaad-backpack-oh-tricep',
  'jugaad-backpack-pushups',
  'jugaad-backpack-squat',
  'jugaad-stair-step-up',
  'jugaad-backpack-calf-raise',
]);

const JUGAAD_TENSION_SLIDE_IDS = new Set<string>([
  'jugaad-leg-towel-curl',
  'jugaad-towel-hamstring-curl',
  'jugaad-towel-floor-pull',
]);

const JUGAAD_TIMED_GRIP_IDS = new Set<string>([
  'jugaad-towel-wring',
  'jugaad-bucket-hold-wrist',
]);

function matchesMode(ex: Exercise | undefined, mode: WorkoutMode, includeJugaad = true): ex is Exercise {
  if (!ex) return false;
  if (mode === 'gym') return ex.location === 'gym' || ex.location === 'both';
  if (mode === 'home_bodyweight') {
    if (!ex.modes?.includes('home_bodyweight')) return false;
    if (!includeJugaad && ex.isJugaad) return false;
    return true;
  }
  return Boolean(ex.modes?.includes(mode));
}

function getSetPattern(
  isLarge: boolean,
  muscle: GuideMuscle,
  level: GuideLevel,
  intensity: GuideIntensity,
  targetCount: number
): number[] {
  // Dedicated Beginner + Low calibration: 2 ex × 2 sets (large = 4 sets) / 1 ex × 2 sets (small = 2 sets)
  if (level === 'beginner' && intensity === 'low') {
    return Array(targetCount).fill(2);
  }
  let raw: number[];
  if (isLarge) {
    if (intensity === 'low') raw = [2, 1, 1];
    else if (intensity === 'medium') raw = [2, 2, 2, 2]; // Hard cap: max 4 ex × 2 sets = 8 sets
    else raw = level === 'beginner' ? [4, 3, 3, 3, 3] : [4, 4, 3, 3, 3]; // 16 or 17 sets
  } else {
    if (intensity === 'low') raw = [2, 1];
    else if (intensity === 'medium') raw = [2, 2, 2]; // Max 6 sets
    else {
      const highEx = muscle === 'Calves' || muscle === 'Forearms' || muscle === 'Traps' ? 3 : level === 'beginner' ? 3 : 4;
      raw = Array(highEx).fill(3);
    }
  }
  return raw.slice(0, targetCount);
}

function getBaseExerciseCount(
  isLarge: boolean,
  muscle: GuideMuscle,
  level: GuideLevel,
  intensity: GuideIntensity
): number {
  // Dedicated Beginner + Low calibration across all 3 modes
  if (level === 'beginner' && intensity === 'low') {
    return isLarge ? 2 : 1;
  }
  if (isLarge) {
    if (intensity === 'low') return 3;
    if (intensity === 'medium') return 4;
    return 5;
  }
  if (intensity === 'low') return 2;
  if (intensity === 'medium') return 3;
  if (muscle === 'Calves' || muscle === 'Forearms' || muscle === 'Traps') return 3;
  return level === 'beginner' ? 3 : 4;
}

function getDefaultRir(intensity: GuideIntensity): string {
  if (intensity === 'low') return '3–4 RIR';
  if (intensity === 'medium') return '2–3 RIR';
  return '0–2 RIR';
}

function getMixedHomeDbTargets(
  isLarge: boolean,
  level: GuideLevel,
  intensity: GuideIntensity,
  totalCount: number
): { dbTarget: number; bwTarget: number } {
  if (level === 'beginner' && intensity === 'low') {
    return isLarge
      ? { dbTarget: 1, bwTarget: Math.max(0, totalCount - 1) } // 1 DB + 1 BW = 2 ex
      : { dbTarget: totalCount, bwTarget: 0 }; // 1 DB = 1 ex
  }
  if (isLarge) {
    if (intensity === 'low') return { dbTarget: Math.min(2, totalCount), bwTarget: Math.max(0, totalCount - 2) };
    if (intensity === 'medium') return { dbTarget: Math.min(3, totalCount), bwTarget: Math.max(0, totalCount - 3) };
    return { dbTarget: Math.min(3, totalCount), bwTarget: Math.max(0, totalCount - 3) }; // High 5 ex: 3 DB + 2 BW
  }
  if (intensity === 'low') return { dbTarget: Math.min(1, totalCount), bwTarget: Math.max(0, totalCount - 1) };
  if (intensity === 'medium') return { dbTarget: Math.min(2, totalCount), bwTarget: Math.max(0, totalCount - 2) };
  return { dbTarget: Math.min(2, totalCount), bwTarget: Math.max(0, totalCount - 2) }; // High 3-4 ex: 2 DB + 1-2 BW
}

function pickModeExercises(
  mode: WorkoutMode,
  muscle: GuideMuscle,
  level: GuideLevel,
  intensity: GuideIntensity,
  focus: GuideFocus,
  count: number,
  isLarge: boolean,
  includeJugaad: boolean
): Array<{ ex: Exercise; subRegion: string; subRegionLabel: string }> {
  const isBegLow = level === 'beginner' && intensity === 'low';

  // === HOME DUMBBELLS: BALANCED DB + PURE BODYWEIGHT MIX (NO JUGAAD) ===
  if (mode === 'home_dumbbells') {
    const pool = HOME_DB_MIX_POOLS[muscle];
    const { dbTarget, bwTarget } = getMixedHomeDbTargets(isLarge, level, intensity, count);
    const usedIds = new Set<string>();
    const blockedIds = new Set<string>();
    const picked: Array<{ ex: Exercise; subRegion: string; subRegionLabel: string }> = [];

    const markBlocked = (id: string) => {
      if (!pool.avoidPairs) return;
      for (const [a, b] of pool.avoidPairs) {
        if (a === id) blockedIds.add(b);
        if (b === id) blockedIds.add(a);
      }
    };

    // 1. Pick DB exercises
    const dbCandidates = pool.db[level];
    let dbCount = 0;
    for (const id of dbCandidates) {
      if (dbCount >= dbTarget) break;
      if (usedIds.has(id) || blockedIds.has(id)) continue;
      const ex = EXERCISE_BY_ID.get(id);
      if (!ex || ex.isJugaad || !ex.modes?.includes('home_dumbbells')) continue;
      usedIds.add(id);
      markBlocked(id);
      picked.push({ ex, subRegion: ex.subRegion ?? 'general', subRegionLabel: ex.subRegionLabel ?? muscle });
      dbCount++;
    }

    // 2. Pick pure BW complementary exercises (skipping avoidPairs & hard moves on Beginner+Low)
    const rawBw = pool.bw[level];
    const bwCandidates =
      isBegLow && muscle === 'Chest'
        ? ['incline-push-ups', 'push-ups', ...rawBw]
        : isBegLow && muscle === 'Shoulders'
        ? ['prone-ytw-raises', ...rawBw]
        : rawBw;
    let bwCount = 0;
    for (const id of bwCandidates) {
      if (bwCount >= bwTarget || picked.length >= count) break;
      if (usedIds.has(id) || blockedIds.has(id)) continue;
      if (isBegLow && BEGINNER_LOW_AVOID_IDS.has(id)) continue;
      const ex = EXERCISE_BY_ID.get(id);
      if (!ex || ex.isJugaad || !ex.modes?.includes('home_bodyweight')) continue;
      usedIds.add(id);
      markBlocked(id);
      picked.push({ ex, subRegion: ex.subRegion ?? 'general', subRegionLabel: ex.subRegionLabel ?? muscle });
      bwCount++;
    }

    // 3. Top up if one side was short (e.g. Glutes has 1 DB + 2 BW) without duplicates or avoidPair conflicts
    if (picked.length < count) {
      for (const id of [...dbCandidates, ...bwCandidates]) {
        if (picked.length >= count) break;
        if (usedIds.has(id) || blockedIds.has(id)) continue;
        if (isBegLow && BEGINNER_LOW_AVOID_IDS.has(id)) continue;
        const ex = EXERCISE_BY_ID.get(id);
        if (!ex || ex.isJugaad) continue;
        if (!ex.modes?.includes('home_dumbbells') && !ex.modes?.includes('home_bodyweight')) continue;
        usedIds.add(id);
        markBlocked(id);
        picked.push({ ex, subRegion: ex.subRegion ?? 'general', subRegionLabel: ex.subRegionLabel ?? muscle });
      }
    }

    return picked;
  }

  // === GYM & HOME BODYWEIGHT (WITH OR WITHOUT DESI JUGAAD) ===
  const slots =
    mode === 'home_bodyweight'
      ? includeJugaad
        ? HOME_BW_JUGAAD_SLOTS[muscle]
        : HOME_BW_SLOTS[muscle]
      : GYM_SLOTS[muscle];

  const usedIds = new Set<string>();
  const picked: Array<{ ex: Exercise; subRegion: string; subRegionLabel: string }> = [];

  // On Home Bodyweight Beginner + Low Chest, strictly prefer Incline Push-Ups first then Standard Push-Ups
  if (mode === 'home_bodyweight' && isBegLow && muscle === 'Chest') {
    const chestOrder: Array<{ id: string; subRegion: string; label: string }> = [
      { id: 'incline-push-ups', subRegion: 'upper', label: 'Upper / Easy Angle' },
      { id: 'push-ups', subRegion: 'mid', label: 'Mid Chest · Knee/Wall OK' },
    ];
    for (const item of chestOrder) {
      if (picked.length >= count) break;
      const ex = EXERCISE_BY_ID.get(item.id);
      if (ex && matchesMode(ex, mode, includeJugaad)) {
        usedIds.add(ex.id);
        picked.push({ ex, subRegion: item.subRegion, subRegionLabel: item.label });
      }
    }
    return picked;
  }

  // On Home Bodyweight Beginner + Low Triceps, prefer Bent-Knee Chair Dips over Diamond Push-Ups
  if (mode === 'home_bodyweight' && isBegLow && muscle === 'Triceps') {
    const ex = EXERCISE_BY_ID.get('bench-dips');
    if (ex && matchesMode(ex, mode, includeJugaad)) {
      return [{ ex, subRegion: 'lateral-medial', subRegionLabel: 'Chair Dips (Bent Knees)' }];
    }
  }

  // On Home Bodyweight Beginner + Low Shoulders, prefer Prone Y-T-W Raises over Pike Push-Ups
  if (mode === 'home_bodyweight' && isBegLow && muscle === 'Shoulders') {
    const shoulderOrder: Array<{ id: string; subRegion: string; label: string }> = [
      { id: 'prone-ytw-raises', subRegion: 'rear-delt', label: 'Side & Rear Delt' },
      ...(includeJugaad
        ? [{ id: 'jugaad-bottle-lateral-raise', subRegion: 'side-delt', label: 'Side Delt' }]
        : []),
      { id: 'pike-push-ups', subRegion: 'front-delt', label: 'Front Delt (Shallow)' },
    ];
    for (const item of shoulderOrder) {
      if (picked.length >= count) break;
      const ex = EXERCISE_BY_ID.get(item.id);
      if (ex && matchesMode(ex, mode, includeJugaad)) {
        usedIds.add(ex.id);
        picked.push({ ex, subRegion: item.subRegion, subRegionLabel: item.label });
      }
    }
    return picked;
  }

  for (const slot of slots) {
    if (picked.length >= count) break;
    const candidates =
      focus === 'strength' && slot.strengthFirst
        ? [...slot.strengthFirst, ...slot[level]]
        : slot[level];

    for (const id of candidates) {
      if (usedIds.has(id)) continue;
      if (isBegLow && BEGINNER_LOW_AVOID_IDS.has(id)) continue;
      const ex = EXERCISE_BY_ID.get(id);
      if (!matchesMode(ex, mode, includeJugaad)) continue;
      usedIds.add(id);
      picked.push({
        ex,
        subRegion: slot.subRegion,
        subRegionLabel: slot.label,
      });
      break;
    }
  }

  if (picked.length < count) {
    for (const ex of SEEDED_EXERCISES) {
      if (picked.length >= count) break;
      if (ex.muscleGroup !== muscle || usedIds.has(ex.id) || !matchesMode(ex, mode, includeJugaad)) continue;
      if (isBegLow && BEGINNER_LOW_AVOID_IDS.has(ex.id)) continue;
      usedIds.add(ex.id);
      picked.push({
        ex,
        subRegion: ex.subRegion ?? 'general',
        subRegionLabel: ex.subRegionLabel ?? muscle,
      });
    }
  }

  return picked;
}

/**
 * Calibrated Bodyweight & Desi Jugaad prescription engine.
 * Used for ALL exercises in Home Bodyweight AND for pure Bodyweight finishers
 * mixed inside Home Dumbbells plans.
 */
export function getBodyweightPrescription(params: {
  ex: Exercise;
  isLarge: boolean;
  index: number;
  sets: number;
  level: GuideLevel;
  intensity: GuideIntensity;
  focus: GuideFocus;
}): Omit<GuideExerciseEntry, 'exerciseId' | 'muscleGroup' | 'subRegion' | 'subRegionLabel'> {
  const { ex, isLarge, index, sets, level, intensity, focus } = params;
  const id = ex.id;

  // 1. Timed grip / towel twists (Desi Jugaad)
  if (JUGAAD_TIMED_GRIP_IDS.has(id)) {
    const holdRange = level === 'advanced' && intensity === 'high' ? '45–60s hold' : '30–45s hold';
    return {
      sets,
      reps: holdRange,
      restSeconds: 45,
      rir: getDefaultRir(intensity),
      setTags: Array(sets).fill('work'),
    };
  }

  // 2. Pure bodyweight isometric holds
  if (HOLD_EXERCISE_IDS.has(id)) {
    const holdRange =
      level === 'beginner' ? '25–35s hold' : level === 'intermediate' ? '35–45s hold' : '45–60s hold';
    return {
      sets,
      reps: holdRange,
      restSeconds: 60,
      rir: getDefaultRir(intensity),
      setTags: Array(sets).fill('work'),
    };
  }

  // 3. Tension / floor slide Desi Jugaad moves
  if (JUGAAD_TENSION_SLIDE_IDS.has(id)) {
    const reps = level === 'beginner' ? '8–10 reps' : level === 'intermediate' ? '10–12 reps' : '12–15 reps';
    return {
      sets,
      reps,
      restSeconds: 60,
      rir: getDefaultRir(intensity),
      setTags: Array(sets).fill('work'),
      coachNote: 'Hold a 2s squeeze and control the return.',
    };
  }

  // 4. Loaded household Desi Jugaad moves (NEVER absurd 4-rep barbell sets!)
  if (JUGAAD_LOADED_IDS.has(id)) {
    const isStrength = focus === 'strength';
    let reps: string;
    if (level === 'beginner') {
      reps = '8–12 reps';
    } else if (level === 'intermediate') {
      reps = isStrength ? '8–12 reps' : '10–15 reps';
    } else {
      reps = isStrength ? '10–14 reps' : '12–18 reps';
    }
    const restSec = isLarge ? 75 : 60;
    const coachNote =
      isStrength && level === 'advanced'
        ? 'Use a heavier loaded bag/bucket with a slow 3s lower.'
        : isStrength && level === 'intermediate'
        ? 'Slow 2–3s lower for stronger control.'
        : undefined;
    return {
      sets,
      reps,
      restSeconds: restSec,
      rir: getDefaultRir(intensity),
      setTags: Array(sets).fill('work'),
      coachNote,
    };
  }

  // 5. Push-up high-rep calisthenics family (Beginner calibrated down; Intermediate >= 10, Advanced High 25–30 untouched!)
  if (PUSHUP_HIGH_REP_IDS.has(id)) {
    let reps: string;
    let coachNote: string | undefined;

    if (id === 'diamond-push-ups' && level === 'beginner' && intensity === 'low') {
      reps = '3–5 reps';
      coachNote = 'Or switch to incline / knee push-ups with full control.';
    } else if (level === 'beginner') {
      if (intensity === 'low') {
        reps = '5–6 reps';
        coachNote = 'Or do knee/wall push-ups with full control';
      } else if (intensity === 'medium') {
        reps = id === 'incline-push-ups' && focus !== 'strength' ? '8–10 reps' : '6–8 reps';
        coachNote =
          focus === 'strength' ? 'Pause gently for 1s at the bottom with clean form.' : undefined;
      } else {
        // Beginner + High
        reps = id === 'decline-push-ups' ? '6–10 reps' : '10–12 reps';
        coachNote = focus === 'strength' ? 'Control 2–3s on the way down.' : undefined;
      }
    } else if (level === 'intermediate') {
      reps = focus === 'strength' ? '10–14 reps' : intensity === 'high' ? '15–20 reps' : '12–18 reps';
      coachNote = focus === 'strength' ? 'Control 2–3s on the way down for real bodyweight strength.' : undefined;
    } else {
      // Advanced
      reps =
        focus === 'strength'
          ? '12–16 reps'
          : intensity === 'high'
          ? '25–30 reps'
          : intensity === 'medium'
          ? '18–22 reps'
          : '15–20 reps';
      coachNote =
        focus === 'strength'
          ? 'Control 2–3s on the way down for real bodyweight strength.'
          : intensity === 'high'
          ? 'Aim for crisp full-depth reps; pause briefly if needed.'
          : undefined;
    }
    return {
      sets,
      reps,
      restSeconds: intensity === 'high' ? 90 : 75,
      rir: getDefaultRir(intensity),
      setTags: Array(sets).fill('work'),
      coachNote,
    };
  }

  // Gentle inverted-row calibration on Beginner + Low
  if (id === 'inverted-row' && level === 'beginner' && intensity === 'low') {
    return {
      sets,
      reps: '5–6 reps',
      restSeconds: 75,
      rir: getDefaultRir(intensity),
      setTags: Array(sets).fill('work'),
      coachNote: 'Use an easy upright angle with full control.',
    };
  }

  // 6. Hard bodyweight / pull / dip / unilateral progressions
  if (HARD_BW_IDS.has(id)) {
    let reps: string;
    let coachNote: string | undefined = index === 0 ? 'Control 2–3s on the way down.' : undefined;
    if (level === 'beginner' && intensity === 'low') {
      if (id === 'pull-ups' || id === 'chin-ups' || id === 'negative-chin-ups') {
        reps = '3–5 slow reps';
        coachNote = 'Slow lower or use an easy-angle inverted row instead.';
      } else if (id === 'pike-push-ups' || id === 'elevated-pike-push-up') {
        reps = '4–6 shallow reps';
        coachNote = 'Keep range comfortable and elbows controlled.';
      } else {
        reps = focus === 'strength' ? '5–6 reps' : '5–8 reps';
      }
    } else {
      reps =
        focus === 'strength'
          ? level === 'beginner'
            ? '5–8 reps'
            : level === 'intermediate'
            ? '6–10 reps'
            : '8–12 reps'
          : level === 'beginner'
          ? '6–10 reps'
          : level === 'intermediate'
          ? '8–12 reps'
          : '10–15 reps';
    }
    return {
      sets,
      reps,
      restSeconds: isLarge && index === 0 ? 120 : 90,
      rir: getDefaultRir(intensity),
      setTags: Array(sets).fill('work'),
      coachNote,
    };
  }

  // 7. Standard pure bodyweight movements
  const reps =
    level === 'beginner'
      ? '10–15 reps'
      : level === 'intermediate'
      ? '12–18 reps'
      : intensity === 'high'
      ? '20–25 reps'
      : '15–22 reps';
  return {
    sets,
    reps,
    restSeconds: 60,
    rir: getDefaultRir(intensity),
    setTags: Array(sets).fill('work'),
  };
}

function prescribeExercise(params: {
  mode: WorkoutMode;
  ex: Exercise;
  muscle: GuideMuscle;
  isLarge: boolean;
  index: number;
  sets: number;
  level: GuideLevel;
  intensity: GuideIntensity;
  focus: GuideFocus;
  isSoloSmallMuscle: boolean;
}): Omit<GuideExerciseEntry, 'exerciseId' | 'muscleGroup' | 'subRegion' | 'subRegionLabel'> {
  const { mode, ex, isLarge, index, sets, level, intensity, focus, isSoloSmallMuscle } = params;
  const role: MovementRole = ex.movementRole ?? (index === 0 ? 'primary' : index === 1 ? 'secondary' : 'isolation');

  // === HOME BODYWEIGHT (all moves) ===
  if (mode === 'home_bodyweight') {
    return getBodyweightPrescription({ ex, isLarge, index, sets, level, intensity, focus });
  }

  // === HOME DUMBBELLS: Pure BW finishers MUST run through getBodyweightPrescription! ===
  if (mode === 'home_dumbbells') {
    const isPureBwPartner = !ex.modes?.includes('home_dumbbells') && Boolean(ex.modes?.includes('home_bodyweight'));
    if (isPureBwPartner) {
      return getBodyweightPrescription({ ex, isLarge, index, sets, level, intensity, focus });
    }

    if (HOLD_EXERCISE_IDS.has(ex.id)) {
      return getBodyweightPrescription({ ex, isLarge, index, sets, level, intensity, focus });
    }

    if (focus === 'strength') {
      const isPrimaryLarge = isLarge && index === 0;
      if (isPrimaryLarge) {
        if (level === 'beginner') {
          return {
            sets,
            reps: '6–8 reps',
            restSeconds: 135,
            rir: '2–3 RIR',
            setTags: Array(sets).fill('work'),
            coachNote: 'Use your heaviest controlled dumbbells with a slow 3s lower.',
          };
        }
        return {
          sets,
          reps: sets >= 2 ? '5–8 / 8–10 reps' : '5–8 reps',
          restSeconds: 150,
          rir: '1–2 / 2–3 RIR',
          setBreakdown: sets >= 2 ? `1 Top × 5–8 · ${sets - 1} Back-off × 8–10` : '1 Top × 5–8',
          setTags: sets >= 2 ? ['top', ...Array(sets - 1).fill('backoff')] : ['top'],
          coachNote: 'Use your heaviest controlled dumbbells with a slow 3s lower.',
        };
      }
      if (role === 'primary' || role === 'secondary') {
        return {
          sets,
          reps: '8–10 reps',
          restSeconds: 120,
          rir: '2 RIR',
          setTags: Array(sets).fill('work'),
        };
      }
      return {
        sets,
        reps: '10–12 reps',
        restSeconds: 75,
        rir: getDefaultRir(intensity),
        setTags: Array(sets).fill('work'),
      };
    }
    return {
      sets,
      reps: role === 'isolation' ? '10–12 reps' : '8–12 reps',
      restSeconds: role === 'isolation' ? 60 : role === 'primary' ? 105 : 75,
      rir: getDefaultRir(intensity),
      setTags: Array(sets).fill('work'),
    };
  }

  // ============ GYM RULES (completely unchanged!) ============
  if (HOLD_EXERCISE_IDS.has(ex.id)) {
    const holdRange =
      level === 'beginner' ? '25–35s hold' : level === 'intermediate' ? '35–45s hold' : '45–60s hold';
    return {
      sets,
      reps: holdRange,
      restSeconds: 60,
      rir: getDefaultRir(intensity),
      setTags: Array(sets).fill('work'),
    };
  }

  if (focus === 'strength') {
    const isPrimaryLarge = isLarge && index === 0;
    if (isPrimaryLarge) {
      if (level === 'beginner') {
        return {
          sets,
          reps: '5–6 reps',
          restSeconds: 135,
          rir: '2–3 RIR',
          setTags: Array(sets).fill('work'),
          coachNote: 'Heavy focus · learn clean form first',
        };
      }
      if (level === 'intermediate') {
        if (intensity === 'high' && sets >= 3) {
          return {
            sets,
            reps: '3–4 / 5–6 reps',
            restSeconds: 180,
            rir: '1–2 RIR',
            setBreakdown: `1 Top × 3–4 · ${sets - 1} Back-off × 5–6`,
            setTags: ['top', ...Array(sets - 1).fill('backoff')],
          };
        }
        return {
          sets,
          reps: sets >= 2 ? '3–5 / 6–8 reps' : '3–5 reps',
          restSeconds: 180,
          rir: sets >= 2 ? '1–2 / 2–3 RIR' : '1–2 RIR',
          setBreakdown: sets >= 2 ? `1 Top × 3–5 · ${sets - 1} Back-off × 6–8` : '1 Top × 3–5',
          setTags: sets >= 2 ? ['top', ...Array(sets - 1).fill('backoff')] : ['top'],
        };
      }
      if (intensity === 'high' && sets >= 3) {
        return {
          sets,
          reps: '2–3 / 4–6 reps',
          restSeconds: 210,
          rir: '1–2 RIR',
          setBreakdown: `1 Top × 2–3 · ${sets - 1} Back-off × 4–6`,
          setTags: ['top', ...Array(sets - 1).fill('backoff')],
        };
      }
      return {
        sets,
        reps: sets >= 2 ? '2–4 / 5–6 reps' : '2–4 reps',
        restSeconds: 195,
        rir: sets >= 2 ? '1–2 / 2 RIR' : '1–2 RIR',
        setBreakdown: sets >= 2 ? `1 Top × 2–4 · ${sets - 1} Back-off × 5–6` : '1 Top × 2–4',
        setTags: sets >= 2 ? ['top', ...Array(sets - 1).fill('backoff')] : ['top'],
      };
    }

    if (role === 'secondary' || (isLarge && index === 1 && role === 'primary')) {
      return {
        sets,
        reps: '6–8 reps',
        restSeconds: 135,
        rir: intensity === 'low' ? '3 RIR' : '2 RIR',
        setTags: Array(sets).fill('work'),
      };
    }

    if (isSoloSmallMuscle && index === 0 && role !== 'isolation') {
      return {
        sets,
        reps: '6–8 reps',
        restSeconds: 105,
        rir: intensity === 'low' ? '3 RIR' : '2 RIR',
        setTags: Array(sets).fill('work'),
      };
    }

    return {
      sets,
      reps: '10–12 reps',
      restSeconds: 75,
      rir: getDefaultRir(intensity),
      setTags: Array(sets).fill('work'),
    };
  }

  // Gym Muscle Build
  if (role === 'primary') {
    return {
      sets,
      reps: '8–10 reps',
      restSeconds: level === 'beginner' ? 90 : 105,
      rir: getDefaultRir(intensity),
      setTags: Array(sets).fill('work'),
    };
  }
  if (role === 'secondary') {
    return {
      sets,
      reps: '8–12 reps',
      restSeconds: 75,
      rir: getDefaultRir(intensity),
      setTags: Array(sets).fill('work'),
    };
  }
  return {
    sets,
    reps: '10–12 reps',
    restSeconds: 60,
    rir: getDefaultRir(intensity),
    setTags: Array(sets).fill('work'),
  };
}

export function buildGuideKey(
  level: GuideLevel,
  intensity: GuideIntensity,
  focus: GuideFocus,
  muscleGroups: GuideMuscle[],
  mode: WorkoutMode = 'gym',
  includeJugaad = true
): string {
  const sorted = [...new Set(muscleGroups)].sort((a, b) => a.localeCompare(b));
  const base = `${mode}__${level}__${intensity}__${focus}__${sorted.map((m) => m.toLowerCase()).join('+')}`;
  return mode === 'home_bodyweight' && !includeJugaad ? `${base}__nojug` : base;
}

export function formatGuideTitle(muscleGroups: Array<GuideMuscle | 'Core'>): string {
  const normalized = [...new Set(muscleGroups.map((m) => (m === 'Core' ? 'Abs' : m)))];
  const ordered = GUIDE_MUSCLE_ORDER.filter((m) => normalized.includes(m));
  const label = (m: GuideMuscle) => GUIDE_MUSCLE_META[m].displayLabel;
  if (ordered.length === 0) return 'Workout Guide';
  if (ordered.length === 1) return label(ordered[0]);
  if (ordered.length === 2) return `${label(ordered[0])} & ${label(ordered[1])}`;
  return `${ordered.slice(0, -1).map(label).join(', ')} & ${label(ordered[ordered.length - 1])}`;
}

export function getGuideModeLabel(location: GuideLocation): string {
  if (location === 'home_bodyweight') return 'Bodyweight';
  if (location === 'home_dumbbells') return 'Dumbbells';
  if (location === 'home') return 'Home';
  return 'Gym';
}

export function getGuideFocusLabel(focus?: GuideFocus): string | null {
  if (focus === 'muscle') return 'Muscle Build';
  if (focus === 'strength') return 'Strength Build';
  if (focus === 'fat_loss') return 'Fat Loss';
  return null;
}

export function getGuideIntensityLabel(intensity?: GuideIntensity): string | null {
  if (intensity === 'low') return 'Low';
  if (intensity === 'medium') return 'Medium';
  if (intensity === 'high') return 'High';
  return null;
}

export function getFatLossTargetMinutes(level: GuideLevel): 20 | 40 | 60 {
  if (level === 'beginner') return 20;
  if (level === 'intermediate') return 40;
  return 60;
}

/**
 * Returns true if an older saved snapshot should be deterministically refreshed to v4
 * (all home_bodyweight / home_dumbbells / fat_loss / beginner+low entries).
 */
export function isGuideStale(guide: SavedWorkoutGuide): boolean {
  if ((guide.engineVersion ?? 0) >= GUIDE_ENGINE_VERSION) return false;
  if (guide.focus === 'fat_loss') return true;
  if (guide.location === 'home_bodyweight' || guide.location === 'home_dumbbells') return true;
  if (guide.level === 'beginner' && guide.intensity === 'low') return true;
  return false;
}

interface FatLossTimingSpec {
  warmupSec: number;
  cooldownSec: number;
  exCount: number;
  rounds: number;
  workSec: number;
  restSec: number;
  roundBreakSec: number;
  targetMinutes: 20 | 40 | 60;
}

// Verified math:
// Beg: 20.0 / 20.0 / 20.0 min
// Int: 39.8 / 39.7 / 40.0 min
// Adv: 60.0 / 59.9 / 59.7 min
const FAT_LOSS_TIMING: Record<GuideLevel, Record<GuideIntensity, FatLossTimingSpec>> = {
  beginner: {
    low: { warmupSec: 120, cooldownSec: 120, exCount: 6, rounds: 2, workSec: 35, restSec: 45, roundBreakSec: 90, targetMinutes: 20 },
    medium: { warmupSec: 120, cooldownSec: 120, exCount: 6, rounds: 2, workSec: 40, restSec: 40, roundBreakSec: 80, targetMinutes: 20 },
    high: { warmupSec: 120, cooldownSec: 120, exCount: 6, rounds: 3, workSec: 30, restSec: 20, roundBreakSec: 60, targetMinutes: 20 },
  },
  intermediate: {
    low: { warmupSec: 240, cooldownSec: 240, exCount: 6, rounds: 4, workSec: 35, restSec: 40, roundBreakSec: 90, targetMinutes: 40 },
    medium: { warmupSec: 240, cooldownSec: 240, exCount: 7, rounds: 4, workSec: 40, restSec: 25, roundBreakSec: 60, targetMinutes: 40 },
    high: { warmupSec: 240, cooldownSec: 240, exCount: 7, rounds: 4, workSec: 45, restSec: 20, roundBreakSec: 60, targetMinutes: 40 },
  },
  advanced: {
    low: { warmupSec: 300, cooldownSec: 300, exCount: 7, rounds: 5, workSec: 40, restSec: 40, roundBreakSec: 100, targetMinutes: 60 },
    medium: { warmupSec: 300, cooldownSec: 300, exCount: 8, rounds: 5, workSec: 45, restSec: 25, roundBreakSec: 80, targetMinutes: 60 },
    high: { warmupSec: 300, cooldownSec: 300, exCount: 8, rounds: 5, workSec: 45, restSec: 20, roundBreakSec: 120, targetMinutes: 60 },
  },
};

interface FatLossSlot {
  id: string;
  label: string;
  repCue?: string;
}

function getFatLossPool(mode: WorkoutMode, level: GuideLevel, intensity: GuideIntensity): FatLossSlot[] {
  // === 1. HOME BODYWEIGHT ===
  if (mode === 'home_bodyweight') {
    if (intensity === 'low') {
      // Zero jumps, zero floor push-ups!
      const base: FatLossSlot[] = [
        { id: 'march-in-place', label: 'Warm Cardio' },
        { id: 'step-jacks', label: 'Zero-Jump Jacks' },
        { id: 'wall-push-ups', label: 'Wall Push', repCue: '2–5 easy reps or slow 35–40s' },
        { id: 'side-step-touch', label: 'Lateral Rhythm' },
        { id: 'bodyweight-squat', label: 'Chair-Friendly Squat', repCue: 'Shallow, steady control' },
        { id: 'standing-knee-to-elbow', label: 'Standing Core' },
      ];
      if (level === 'advanced') {
        base.push({ id: 'glute-bridge', label: 'Glute Recovery' });
      }
      return base;
    }

    if (intensity === 'medium') {
      if (level === 'beginner') {
        return [
          { id: 'jumping-jacks', label: 'Full-Body Cardio', repCue: 'Step-jack ok anytime' },
          { id: 'bodyweight-squat', label: 'Lower Body' },
          { id: 'incline-push-ups', label: 'Easy Push', repCue: '3–5 reps · Knee/Wall ok' },
          { id: 'standing-knee-to-elbow', label: 'Standing Core' },
          { id: 'shadow-boxing', label: 'Upper Cardio' },
          { id: 'glute-bridge', label: 'Posterior Burn' },
        ];
      }
      if (level === 'intermediate') {
        return [
          { id: 'jumping-jacks', label: 'Full-Body Cardio' },
          { id: 'bodyweight-squat', label: 'Lower Body' },
          { id: 'incline-push-ups', label: 'Upper Push', repCue: '6–10 reps · Knee/Std ok' },
          { id: 'mountain-climbers', label: 'Core Cardio' },
          { id: 'shadow-boxing', label: 'Upper Cardio' },
          { id: 'skater-steps', label: 'Lateral Agility' },
          { id: 'reverse-lunges', label: 'Legs / Glutes' },
        ];
      }
      return [
        { id: 'jumping-jacks', label: 'Full-Body Cardio' },
        { id: 'bodyweight-squat', label: 'Lower Body' },
        { id: 'push-ups', label: 'Upper Push', repCue: '12–16 reps' },
        { id: 'mountain-climbers', label: 'Core Cardio' },
        { id: 'shadow-boxing', label: 'Upper Cardio' },
        { id: 'skater-steps', label: 'Lateral Agility' },
        { id: 'reverse-lunges', label: 'Legs / Glutes' },
        { id: 'half-burpees', label: 'Conditioning', repCue: 'Step-back option ok' },
      ];
    }

    // High intensity
    if (level === 'beginner') {
      return [
        { id: 'jumping-jacks', label: 'Full-Body Cardio', repCue: 'Step-jack ok anytime' },
        { id: 'bodyweight-squat', label: 'Lower Body' },
        { id: 'push-ups', label: 'Upper Push', repCue: '1–3 reps · Knee/Wall ok' },
        { id: 'half-burpees', label: 'Conditioning', repCue: 'Step-back zero-jump ok' },
        { id: 'high-knees', label: 'Brisk Cardio', repCue: 'Steady march ok if winded' },
        { id: 'mountain-climbers', label: 'Core Cardio' },
      ];
    }
    if (level === 'intermediate') {
      return [
        { id: 'half-burpees', label: 'Conditioning' },
        { id: 'jumping-jacks', label: 'Full-Body Cardio' },
        { id: 'push-ups', label: 'Upper Push', repCue: '8–12 reps' },
        { id: 'bodyweight-squat', label: 'Fast Tempo Squat' },
        { id: 'high-knees', label: 'Brisk Cardio' },
        { id: 'mountain-climbers', label: 'Core Cardio' },
        { id: 'skater-steps', label: 'Lateral Agility' },
      ];
    }
    return [
      { id: 'full-burpees', label: 'Peak Burn' },
      { id: 'jump-squats', label: 'Power Squat', repCue: 'Soft landing' },
      { id: 'push-ups', label: 'Upper Push', repCue: '15–25 reps' },
      { id: 'high-knees', label: 'Fast Knees' },
      { id: 'mountain-climbers', label: 'Core Sprint' },
      { id: 'skater-steps', label: 'Skater Hops' },
      { id: 'shadow-boxing', label: 'Fast Flurry' },
      { id: 'jumping-jacks', label: 'Finisher Jacks' },
    ];
  }

  // === 2. HOME DUMBBELLS ===
  if (mode === 'home_dumbbells') {
    if (intensity === 'low') {
      // Zero jumps, zero floor push-ups!
      const base: FatLossSlot[] = [
        { id: 'db-suitcase-carry', label: 'Light DB Carry', repCue: 'Slow tall walk' },
        { id: 'goblet-squat', label: 'Light Goblet Squat', repCue: 'Shallow or BW squat ok' },
        { id: 'march-in-place', label: 'Low-Impact Cardio' },
        { id: 'step-jacks', label: 'Zero-Jump Jacks' },
        { id: 'wall-push-ups', label: 'Wall Push', repCue: '2–5 easy reps or slow pace' },
        { id: 'side-step-touch', label: 'Lateral Rhythm' },
      ];
      if (level === 'advanced') {
        base.push({ id: 'standing-knee-to-elbow', label: 'Standing Core' });
      }
      return base;
    }

    if (intensity === 'medium') {
      const pushSlot: FatLossSlot =
        level === 'beginner'
          ? { id: 'incline-push-ups', label: 'Easy Push', repCue: '3–5 reps · Knee/Wall ok' }
          : level === 'intermediate'
          ? { id: 'incline-push-ups', label: 'Upper Push', repCue: '6–10 reps · Knee/Std ok' }
          : { id: 'push-ups', label: 'Upper Push', repCue: '12–16 reps' };
      const base: FatLossSlot[] = [
        { id: 'db-thrusters', label: 'DB Conditioning', repCue: 'Light-to-mod DBs' },
        { id: 'db-swing', label: 'Hip-Hinge Cardio' },
        { id: 'db-reverse-lunges', label: 'Legs & Glutes' },
        { id: 'jumping-jacks', label: 'Full-Body Cardio', repCue: level === 'beginner' ? 'Step-jack ok' : undefined },
        { id: 'shadow-boxing', label: 'Upper Cardio' },
        pushSlot,
        { id: 'mountain-climbers', label: 'Core Cardio' },
        { id: 'db-suitcase-carry', label: 'Carry Finisher' },
      ];
      return base;
    }

    // High intensity
    const burpeeSlot: FatLossSlot =
      level === 'advanced'
        ? { id: 'full-burpees', label: 'Peak Burn' }
        : { id: 'half-burpees', label: 'Conditioning', repCue: level === 'beginner' ? 'Step-back ok' : undefined };
    const pushRep = level === 'beginner' ? '1–3 reps · Knee/Wall ok' : level === 'intermediate' ? '8–12 reps' : '15–25 reps';
    return [
      { id: 'db-thrusters', label: 'DB Conditioning' },
      { id: 'db-swing', label: 'Hip-Hinge Cardio' },
      { id: 'goblet-squat', label: 'Strength Cardio' },
      burpeeSlot,
      { id: 'push-ups', label: 'Upper Push', repCue: pushRep },
      { id: 'high-knees', label: 'Brisk Cardio', repCue: level === 'beginner' ? 'March ok if winded' : undefined },
      { id: 'mountain-climbers', label: 'Core Sprint' },
      { id: 'jumping-jacks', label: 'Finisher Jacks' },
    ];
  }

  // === 3. GYM ===
  if (intensity === 'low') {
    // Zero jumps, zero floor push-ups!
    const base: FatLossSlot[] = [
      { id: 'incline-treadmill', label: 'Incline Walk', repCue: 'Brisk 3–5% incline walk' },
      { id: 'farmers-walk', label: 'Light Carry' },
      { id: 'march-in-place', label: 'Low-Impact Cardio' },
      { id: 'step-jacks', label: 'Zero-Jump Jacks' },
      { id: 'wall-push-ups', label: 'Wall Push', repCue: '2–5 easy reps or slow pace' },
      { id: 'bodyweight-squat', label: 'Chair-Friendly Squat', repCue: 'Shallow, steady control' },
    ];
    if (level === 'advanced') {
      base.push({ id: 'standing-knee-to-elbow', label: 'Standing Core' });
    }
    return base;
  }

  if (intensity === 'medium') {
    const pushSlot: FatLossSlot =
      level === 'beginner'
        ? { id: 'incline-push-ups', label: 'Easy Push', repCue: '3–5 reps · Knee/Wall ok' }
        : level === 'intermediate'
        ? { id: 'incline-push-ups', label: 'Upper Push', repCue: '6–10 reps · Knee/Std ok' }
        : { id: 'push-ups', label: 'Upper Push', repCue: '12–16 reps' };
    return [
      { id: 'incline-treadmill', label: 'Gym Cardio', repCue: 'Power walk / light jog' },
      { id: 'db-thrusters', label: 'DB Conditioning' },
      { id: 'db-swing', label: 'Hip-Hinge Cardio' },
      { id: 'jumping-jacks', label: 'Full-Body Cardio', repCue: level === 'beginner' ? 'Step-jack ok' : undefined },
      pushSlot,
      { id: 'mountain-climbers', label: 'Core Cardio' },
      { id: 'shadow-boxing', label: 'Upper Cardio' },
      { id: 'reverse-lunges', label: 'Legs & Glutes' },
    ];
  }

  // Gym High
  const burpeeSlot: FatLossSlot =
    level === 'advanced'
      ? { id: 'full-burpees', label: 'Peak Burn' }
      : { id: 'half-burpees', label: 'Conditioning', repCue: level === 'beginner' ? 'Step-back ok' : undefined };
  const pushRep = level === 'beginner' ? '1–3 reps · Knee/Wall ok' : level === 'intermediate' ? '8–12 reps' : '15–25 reps';
  return [
    { id: 'incline-treadmill', label: 'Incline Intervals', repCue: 'Brisk incline intervals' },
    { id: 'db-thrusters', label: 'DB Conditioning' },
    { id: 'db-swing', label: 'Hip-Hinge Cardio' },
    burpeeSlot,
    { id: 'push-ups', label: 'Upper Push', repCue: pushRep },
    { id: 'mountain-climbers', label: 'Core Sprint' },
    { id: 'jump-squats', label: 'Power Squat', repCue: 'Soft landing' },
    { id: 'high-knees', label: 'Brisk Cardio', repCue: level === 'beginner' ? 'March ok if winded' : undefined },
  ];
}

/**
 * Deterministic Fat Loss Circuit Engine across all 3 modes (20 / 40 / 60 min).
 */
export function buildFatLossPlan(
  mode: WorkoutMode,
  level: GuideLevel,
  intensity: GuideIntensity
): SavedWorkoutGuide {
  const timing = FAT_LOSS_TIMING[level][intensity];
  const pool = getFatLossPool(mode, level, intensity).slice(0, timing.exCount);
  const nowIso = new Date().toISOString();
  const key = `${mode}__${level}__${intensity}__fat_loss__fullbody`;

  const entries: GuideExerciseEntry[] = pool.map((slot) => ({
    exerciseId: slot.id,
    muscleGroup: 'Full Body',
    sets: timing.rounds,
    reps: `${timing.workSec}s work`,
    workSeconds: timing.workSec,
    restSeconds: timing.restSec,
    repCue: slot.repCue,
    subRegion: 'fat-loss-circuit',
    subRegionLabel: slot.label,
    setTags: Array(timing.rounds).fill('work'),
    coachNote: slot.repCue,
  }));

  const totalSets = entries.length * timing.rounds;
  const totalSec =
    timing.warmupSec +
    entries.length * timing.rounds * timing.workSec +
    Math.max(0, entries.length - 1) * timing.rounds * timing.restSec +
    Math.max(0, timing.rounds - 1) * timing.roundBreakSec +
    timing.cooldownSec;

  const estimatedMinutes = Math.round(totalSec / 60);

  return {
    key,
    location: mode,
    level,
    intensity,
    focus: 'fat_loss',
    engineVersion: GUIDE_ENGINE_VERSION,
    circuitMeta: {
      rounds: timing.rounds,
      warmupSec: timing.warmupSec,
      cooldownSec: timing.cooldownSec,
      workSec: timing.workSec,
      restSec: timing.restSec,
      roundBreakSec: timing.roundBreakSec,
      targetMinutes: timing.targetMinutes,
    },
    muscleGroups: [],
    title: `Fat Loss · ${timing.targetMinutes} min`,
    entries,
    totalSets,
    estimatedMinutes,
    warmupNote:
      intensity === 'low'
        ? `Gentle ${Math.round(timing.warmupSec / 60)}-min warm-up · Zero jumping, zero floor push-ups.`
        : intensity === 'medium'
        ? `Easy ${Math.round(timing.warmupSec / 60)}-min warm-up · Steady pace, rest anytime.`
        : `Dynamic ${Math.round(timing.warmupSec / 60)}-min warm-up · Push hard cleanly, keep water nearby.`,
    rirLegend: 'Move safely at your own pace — pause anytime for water. Calorie burn varies with weight, pace, and heart rate.',
    createdAt: nowIso,
    lastViewedAt: nowIso,
  };
}

/**
 * Strictly deterministic 3-mode lookup engine (Gym / Home Bodyweight + Desi Jugaad / Home Dumbbells DB+BW mix / Fat Loss).
 */
export function buildDeterministicGuide(
  level: GuideLevel,
  intensity: GuideIntensity,
  focus: GuideFocus,
  selectedMuscles: GuideMuscle[],
  mode: WorkoutMode = 'gym',
  includeJugaad = true
): SavedWorkoutGuide {
  if (focus === 'fat_loss') {
    return buildFatLossPlan(mode, level, intensity);
  }

  const orderedMuscles = GUIDE_MUSCLE_ORDER.filter((m) => selectedMuscles.includes(m));
  const muscleSet = new Set<GuideMuscle>(orderedMuscles);
  const key = buildGuideKey(level, intensity, focus, orderedMuscles, mode, includeJugaad);
  const nowIso = new Date().toISOString();

  const scaledDown = new Set<GuideMuscle>();
  if (intensity === 'medium' || intensity === 'high') {
    for (const [primary, secondary] of SYNERGIST_PAIRS) {
      if (muscleSet.has(primary) && muscleSet.has(secondary)) {
        scaledDown.add(secondary);
      }
    }
  }

  const entries: GuideExerciseEntry[] = [];
  let totalSets = 0;
  let totalSeconds = 180;
  const isBegLow = level === 'beginner' && intensity === 'low';

  for (const muscle of orderedMuscles) {
    const isLarge = LARGE_MUSCLES.has(muscle);
    let count = getBaseExerciseCount(isLarge, muscle, level, intensity);
    if (scaledDown.has(muscle)) {
      count = Math.max(2, count - 1);
    }
    if (muscle === 'Calves' && !isBegLow) {
      count = Math.max(2, count);
    }

    const picked = pickModeExercises(mode, muscle, level, intensity, focus, count, isLarge, includeJugaad);
    const setPattern = getSetPattern(isLarge, muscle, level, intensity, picked.length);
    const isSoloSmallMuscle = !isLarge && orderedMuscles.length === 1;

    picked.forEach((item, idx) => {
      const sets = setPattern[idx] ?? (isBegLow ? 2 : intensity === 'low' ? 1 : intensity === 'medium' ? 2 : 3);
      const rx = prescribeExercise({
        mode,
        ex: item.ex,
        muscle,
        isLarge,
        index: idx,
        sets,
        level,
        intensity,
        focus,
        isSoloSmallMuscle,
      });

      entries.push({
        exerciseId: item.ex.id,
        muscleGroup: muscle,
        subRegion: item.subRegion,
        subRegionLabel: item.subRegionLabel,
        ...rx,
      });

      totalSets += rx.sets;
      totalSeconds += rx.sets * 40 + Math.max(0, rx.sets - 1) * rx.restSeconds + 45;
    });
  }

  const estimatedMinutes = Math.max(10, Math.round(totalSeconds / 60 / 5) * 5);

  const warmupNote =
    mode === 'home_bodyweight'
      ? includeJugaad
        ? 'Warm up 3–4 min first. Test every step/table stability and wrap cloth on bucket handles.'
        : focus === 'strength'
        ? 'Without weights, strength uses harder leverage & slower 3s lowering. Warm up joints 3–4 min first.'
        : 'Warm up shoulders, wrists & hips 3–4 min. Control 2–3s on the way down.'
      : mode === 'home_dumbbells'
      ? focus === 'strength'
        ? 'Use your heaviest controlled dumbbells with a slow 3s lower. Do 1–2 light warm-up sets first.'
        : 'Warm up 4 min + 1–2 light dumbbell feeler sets on your first lift.'
      : focus === 'strength'
      ? 'Warm up 5 min + 2–3 light ramp-up sets on your first compound lift before working sets.'
      : 'Warm up 4–5 min + 1–2 light feeler sets on your first exercise before working sets.';

  return {
    key,
    location: mode,
    level,
    intensity,
    focus,
    engineVersion: mode === 'gym' && !isBegLow ? undefined : GUIDE_ENGINE_VERSION,
    includeJugaad: mode === 'home_bodyweight' ? includeJugaad : undefined,
    muscleGroups: orderedMuscles,
    title: formatGuideTitle(orderedMuscles),
    entries,
    totalSets,
    estimatedMinutes,
    warmupNote,
    rirLegend: 'Tip: keep clean posture and stop a couple clean reps short of failure.',
    createdAt: nowIso,
    lastViewedAt: nowIso,
  };
}
