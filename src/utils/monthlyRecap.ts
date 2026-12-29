import type { Exercise, WeightUnit, WorkoutLog } from '../types/workout';

export interface ExerciseMonthStat {
  exerciseId: string;
  name: string;
  muscleGroup: Exercise['muscleGroup'];
  sets: number;
  bestWeight: number;
  bestReps: number;
  unit: WeightUnit;
  isBodyweight: boolean;
}

export interface MonthSummary {
  monthKey: string; // YYYY-MM
  label: string; // e.g. "November 2026"
  shortLabel: string; // e.g. "Nov"
  days: number;
  sets: number;
  volume: number;
  exercises: ExerciseMonthStat[];
}

export interface RewardTier {
  id: 'gold' | 'silver' | 'bronze' | 'rising' | 'fresh';
  title: string;
  subtitle: string;
  gradient: string;
  emoji: string;
}

export interface ExerciseComparisonRow {
  exerciseId: string;
  name: string;
  muscleGroup: Exercise['muscleGroup'];
  prev: ExerciseMonthStat | null;
  curr: ExerciseMonthStat | null;
  deltaWeight: number | null; // curr - prev (null if BW or missing)
  status: 'up' | 'same' | 'down' | 'new' | 'prev_only';
}

export interface MonthlyRecapData {
  prevMonth: MonthSummary;
  currMonth: MonthSummary;
  tier: RewardTier;
  daysDiff: number;
  setsDiff: number;
  volumeDiff: number;
  comparisons: ExerciseComparisonRow[];
}

export function getMonthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function getPreviousMonthKey(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, (m || 1) - 2, 1);
  return getMonthKey(d);
}

export function formatMonthKey(monthKey: string, short = false): string {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, (m || 1) - 1, 1);
  return d.toLocaleDateString('en-IN', short ? { month: 'short' } : { month: 'long', year: 'numeric' });
}

export function getRewardTier(days: number): RewardTier {
  if (days >= 16) {
    return {
      id: 'gold',
      title: 'Gold Legend',
      subtitle: 'Unstoppable consistency! 16+ gym days logged.',
      gradient: 'linear-gradient(135deg, #D97706 0%, #FACC15 100%)',
      emoji: '🏆',
    };
  }
  if (days >= 10) {
    return {
      id: 'silver',
      title: 'Silver Crusher',
      subtitle: 'Awesome discipline! Keep climbing toward Gold.',
      gradient: 'linear-gradient(135deg, #475569 0%, #94A3B8 100%)',
      emoji: '🥈',
    };
  }
  if (days >= 4) {
    return {
      id: 'bronze',
      title: 'Bronze Hustler',
      subtitle: 'Great habit building! Every set adds up.',
      gradient: 'linear-gradient(135deg, #EA580C 0%, #FB923C 100%)',
      emoji: '🥉',
    };
  }
  if (days >= 1) {
    return {
      id: 'rising',
      title: 'Rising Star',
      subtitle: 'You showed up and logged! Momentum is growing.',
      gradient: 'linear-gradient(135deg, #6D4AFF 0%, #A78BFA 100%)',
      emoji: '⭐',
    };
  }
  return {
    id: 'fresh',
    title: 'Fresh Start',
    subtitle: 'Log workouts this month to unlock your trophy!',
    gradient: 'linear-gradient(135deg, #059669 0%, #34D399 100%)',
    emoji: '🌱',
  };
}

export function summarizeMonth(
  monthKey: string,
  logs: WorkoutLog[],
  exerciseMap: Map<string, Exercise>
): MonthSummary {
  const monthLogs = logs.filter((l) => l.date.startsWith(monthKey));
  const uniqueDays = new Set(monthLogs.map((l) => l.date));
  const volume = Math.round(monthLogs.reduce((sum, l) => sum + l.weight * l.reps, 0));

  const exStats = new Map<string, ExerciseMonthStat>();
  for (const l of monthLogs) {
    const ex = exerciseMap.get(l.exerciseId);
    const prev = exStats.get(l.exerciseId);
    const isBW = Boolean(l.isBodyweight || l.weight === 0);
    if (!prev) {
      exStats.set(l.exerciseId, {
        exerciseId: l.exerciseId,
        name: ex?.name ?? 'Workout Move',
        muscleGroup: ex?.muscleGroup ?? 'Chest',
        sets: 1,
        bestWeight: l.weight,
        bestReps: l.reps,
        unit: l.unit,
        isBodyweight: isBW,
      });
    } else {
      prev.sets += 1;
      if (isBW && prev.isBodyweight) {
        if (l.reps > prev.bestReps) prev.bestReps = l.reps;
      } else if (l.weight > prev.bestWeight || (l.weight === prev.bestWeight && l.reps > prev.bestReps)) {
        prev.bestWeight = l.weight;
        prev.bestReps = l.reps;
        prev.unit = l.unit;
        prev.isBodyweight = isBW;
      }
    }
  }

  const exercises = Array.from(exStats.values()).sort((a, b) => b.sets - a.sets || a.name.localeCompare(b.name));

  return {
    monthKey,
    label: formatMonthKey(monthKey),
    shortLabel: formatMonthKey(monthKey, true),
    days: uniqueDays.size,
    sets: monthLogs.length,
    volume,
    exercises,
  };
}

export function buildMonthlyRecap(
  currMonthKey: string,
  logs: WorkoutLog[],
  exercises: Exercise[]
): MonthlyRecapData {
  const exMap = new Map(exercises.map((e) => [e.id, e]));
  const prevKey = getPreviousMonthKey(currMonthKey);
  const prevMonth = summarizeMonth(prevKey, logs, exMap);
  const currMonth = summarizeMonth(currMonthKey, logs, exMap);

  // Reward badge reflects the completed previous month if it has logs, otherwise current month progress
  const tierDays = prevMonth.days > 0 ? prevMonth.days : currMonth.days;
  const tier = getRewardTier(tierDays);

  const prevExMap = new Map(prevMonth.exercises.map((e) => [e.exerciseId, e]));
  const currExMap = new Map(currMonth.exercises.map((e) => [e.exerciseId, e]));
  const allIds = new Set([...prevExMap.keys(), ...currExMap.keys()]);

  const comparisons: ExerciseComparisonRow[] = [];
  for (const id of allIds) {
    const p = prevExMap.get(id) ?? null;
    const c = currExMap.get(id) ?? null;
    const name = c?.name ?? p?.name ?? 'Exercise';
    const muscleGroup = c?.muscleGroup ?? p?.muscleGroup ?? 'Chest';

    let status: ExerciseComparisonRow['status'] = 'same';
    let deltaWeight: number | null = null;

    if (c && !p) {
      status = 'new';
    } else if (p && !c) {
      status = 'prev_only';
    } else if (p && c) {
      if (p.isBodyweight && c.isBodyweight) {
        const repDiff = c.bestReps - p.bestReps;
        status = repDiff > 0 ? 'up' : repDiff < 0 ? 'down' : 'same';
      } else {
        const diff = Math.round((c.bestWeight - p.bestWeight) * 10) / 10;
        deltaWeight = diff;
        status = diff > 0 ? 'up' : diff < 0 ? 'down' : 'same';
      }
    }

    comparisons.push({ exerciseId: id, name, muscleGroup, prev: p, curr: c, deltaWeight, status });
  }

  comparisons.sort((a, b) => {
    const rank = { up: 0, new: 1, same: 2, down: 3, prev_only: 4 };
    return rank[a.status] - rank[b.status] || a.name.localeCompare(b.name);
  });

  return {
    prevMonth,
    currMonth,
    tier,
    daysDiff: currMonth.days - prevMonth.days,
    setsDiff: currMonth.sets - prevMonth.sets,
    volumeDiff: currMonth.volume - prevMonth.volume,
    comparisons,
  };
}
