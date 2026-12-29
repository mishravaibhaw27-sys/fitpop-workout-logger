import type { WeeklyRoutine, WeeklyRoutineDay } from '../types/workout';

export const BUILTIN_ROUTINE_ID = 'builtin_modified_push_pull';

const BASE_ISO = '2026-01-01T00:00:00.000Z';

export const BUILTIN_MODIFIED_PUSH_PULL: WeeklyRoutine = {
  id: BUILTIN_ROUTINE_ID,
  name: 'Modified Push/Pull Split',
  subtitle: 'Hypertrophy & Strength · Gym 6-Day',
  tag: 'Discipline builds a better you',
  mode: 'gym',
  isFixed: true,
  createdAt: BASE_ISO,
  updatedAt: BASE_ISO,
  days: [
    {
      weekday: 1,
      dayLabel: 'Monday',
      shortLabel: 'Mon',
      title: 'Chest & Triceps',
      focus: 'Upper Chest Focus',
      exercises: [
        { id: 'mpp-mon-1', exerciseId: 'incline-bench-press', sets: 2 },
        { id: 'mpp-mon-2', exerciseId: 'incline-db-press', sets: 2 },
        { id: 'mpp-mon-3', exerciseId: 'bench-press', sets: 1 },
        { id: 'mpp-mon-4', exerciseId: 'pec-deck', sets: 2 },
        { id: 'mpp-mon-5', exerciseId: 'straight-bar-pushdown', sets: 3 },
        { id: 'mpp-mon-6', exerciseId: 'overhead-cable-tricep', sets: 3 },
        { id: 'mpp-mon-7', exerciseId: 'v-bar-pushdown', sets: 1, isFinisher: true, repNote: '1 Set to Failure' },
      ],
    },
    {
      weekday: 2,
      dayLabel: 'Tuesday',
      shortLabel: 'Tue',
      title: 'Back & Biceps',
      focus: 'Deadlift Day',
      exercises: [
        { id: 'mpp-tue-1', exerciseId: 'deadlift', sets: 2 },
        { id: 'mpp-tue-2', exerciseId: 'straight-arm-pulldown', sets: 2 },
        { id: 'mpp-tue-3', exerciseId: 'lat-pulldown', sets: 3 },
        { id: 'mpp-tue-4', exerciseId: 'bent-over-row', sets: 2 },
        { id: 'mpp-tue-5', exerciseId: 't-bar-row', sets: 2 },
        { id: 'mpp-tue-6', exerciseId: 'bicep-curls', sets: 2 },
        { id: 'mpp-tue-7', exerciseId: 'hammer-curls', sets: 2 },
        { id: 'mpp-tue-8', exerciseId: 'ez-bar-curl', sets: 1 },
      ],
    },
    {
      weekday: 3,
      dayLabel: 'Wednesday',
      shortLabel: 'Wed',
      title: 'Shoulder & Traps',
      focus: '3D Delts',
      exercises: [
        { id: 'mpp-wed-1', exerciseId: 'seated-db-shoulder-press', sets: 4 },
        { id: 'mpp-wed-2', exerciseId: 'lateral-raises', sets: 3 },
        { id: 'mpp-wed-3', exerciseId: 'reverse-pec-deck', sets: 4 },
        { id: 'mpp-wed-4', exerciseId: 'db-shrugs', sets: 5 },
      ],
    },
    {
      weekday: 4,
      dayLabel: 'Thursday',
      shortLabel: 'Thu',
      title: 'Legs (Poore Pair)',
      focus: 'Leg Day',
      exercises: [
        { id: 'mpp-thu-1', exerciseId: 'barbell-squat', sets: 2 },
        { id: 'mpp-thu-2', exerciseId: 'leg-press', sets: 2 },
        { id: 'mpp-thu-3', exerciseId: 'leg-extension', sets: 2 },
        { id: 'mpp-thu-4', exerciseId: 'leg-curl', sets: 2 },
        { id: 'mpp-thu-5', exerciseId: 'standing-calf-raise', sets: 2 },
      ],
    },
    {
      weekday: 5,
      dayLabel: 'Friday',
      shortLabel: 'Fri',
      title: 'Chest & Triceps',
      focus: 'Flat Chest Focus',
      exercises: [
        { id: 'mpp-fri-1', exerciseId: 'bench-press', sets: 2 },
        { id: 'mpp-fri-2', exerciseId: 'flat-db-press', sets: 2 },
        { id: 'mpp-fri-3', exerciseId: 'incline-bench-press', sets: 1 },
        { id: 'mpp-fri-4', exerciseId: 'pec-deck', sets: 2 },
        { id: 'mpp-fri-5', exerciseId: 'close-grip-bench', sets: 2 },
        { id: 'mpp-fri-6', exerciseId: 'straight-bar-pushdown', sets: 2 },
        { id: 'mpp-fri-7', exerciseId: 'overhead-cable-tricep', sets: 2 },
        { id: 'mpp-fri-8', exerciseId: 'v-bar-pushdown', sets: 1, isFinisher: true, repNote: '1 Set to Failure' },
      ],
    },
    {
      weekday: 6,
      dayLabel: 'Saturday',
      shortLabel: 'Sat',
      title: 'Back & Biceps',
      focus: 'Lats Focus',
      exercises: [
        { id: 'mpp-sat-1', exerciseId: 'straight-arm-pulldown', sets: 2 },
        { id: 'mpp-sat-2', exerciseId: 'pull-ups', sets: 2 },
        { id: 'mpp-sat-3', exerciseId: 'lat-pulldown', sets: 2 },
        { id: 'mpp-sat-4', exerciseId: 'close-grip-pulldown', sets: 2 },
        { id: 'mpp-sat-5', exerciseId: 'bent-over-row', sets: 3 },
        { id: 'mpp-sat-6', exerciseId: 'bicep-curls', sets: 2 },
        { id: 'mpp-sat-7', exerciseId: 'hammer-curls', sets: 2 },
        { id: 'mpp-sat-8', exerciseId: 'ez-bar-curl', sets: 1 },
        { id: 'mpp-sat-9', exerciseId: 'lateral-raises', sets: 2 },
      ],
    },
    {
      weekday: 0,
      dayLabel: 'Sunday',
      shortLabel: 'Sun',
      title: 'Recovery / Rest',
      isRestDay: true,
      restQuote: 'Rest today, stronger tomorrow.',
      restTips: [
        'Get Enough Sleep',
        'Good Nutrition',
        'Stay Hydrated',
        'Light Stretching',
        'Come Back Stronger',
      ],
      exercises: [],
    },
  ],
};

// STRICTLY ONLY ONE built-in weekly routine (no pre-generated home bodyweight or dumbbell routines!)
export const BUILTIN_WEEKLY_ROUTINES: WeeklyRoutine[] = [BUILTIN_MODIFIED_PUSH_PULL];

export function createBlankWeekDays(): WeeklyRoutineDay[] {
  const defs: Array<[1 | 2 | 3 | 4 | 5 | 6 | 0, string, string]> = [
    [1, 'Monday', 'Mon'],
    [2, 'Tuesday', 'Tue'],
    [3, 'Wednesday', 'Wed'],
    [4, 'Thursday', 'Thu'],
    [5, 'Friday', 'Fri'],
    [6, 'Saturday', 'Sat'],
    [0, 'Sunday', 'Sun'],
  ];
  return defs.map(([weekday, dayLabel, shortLabel]) => ({
    weekday,
    dayLabel,
    shortLabel,
    title: weekday === 0 ? 'Recovery / Rest' : `Day ${weekday}`,
    focus: '',
    isRestDay: weekday === 0,
    restQuote: weekday === 0 ? 'Rest today, stronger tomorrow.' : undefined,
    restTips:
      weekday === 0
        ? ['Get Enough Sleep', 'Good Nutrition', 'Stay Hydrated', 'Light Stretching', 'Come Back Stronger']
        : undefined,
    exercises: [],
  }));
}

/**
 * Ensures ONLY the single fixed built-in Modified Push/Pull Split is always present
 * alongside whatever custom routines the user created. Strips any stale unauthorized built-ins.
 */
export function ensureBuiltinRoutine(routines: WeeklyRoutine[]): WeeklyRoutine[] {
  const customs = routines.filter((r) => !r.isFixed && r.id !== BUILTIN_ROUTINE_ID);
  return [BUILTIN_MODIFIED_PUSH_PULL, ...customs];
}

export function getRoutineTotalSets(routine: WeeklyRoutine): number {
  let total = 0;
  for (const day of routine.days) {
    if (day.isRestDay) continue;
    for (const ex of day.exercises) total += ex.sets || 0;
  }
  return total;
}

export function getDayTotalSets(day: WeeklyRoutineDay): number {
  if (day.isRestDay) return 0;
  return day.exercises.reduce((acc, ex) => acc + (ex.sets || 0), 0);
}
