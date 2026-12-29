import type { Exercise, MuscleGroup } from '../types/workout';

export type ResolvedMuscleGroup = Exclude<MuscleGroup, 'Arms'>;
export type ProgressCategory = 'All' | ResolvedMuscleGroup;

export interface MuscleTheme {
  id: MuscleGroup;
  label: string;
  hindiLabel: string;
  primary: string;
  secondary: string;
  gradient: string;
  softLight: string;
  softDark: string;
  borderLight: string;
  borderDark: string;
  textLight: string;
  textDark: string;
  dot: string;
  emoji: string;
}

export const MUSCLE_ORDER: ResolvedMuscleGroup[] = [
  'Chest',
  'Back',
  'Biceps',
  'Triceps',
  'Shoulders',
  'Legs',
  'Core',
];

export const PROGRESS_CATEGORY_ORDER: ProgressCategory[] = [
  'All',
  ...MUSCLE_ORDER,
];

export const MUSCLE_THEMES: Record<MuscleGroup, MuscleTheme> = {
  Chest: {
    id: 'Chest',
    label: 'Chest',
    hindiLabel: 'छाती',
    primary: '#E5484D',
    secondary: '#FF8A7A',
    gradient: 'linear-gradient(135deg, #E5484D 0%, #F97362 100%)',
    softLight: '#FFF1EE',
    softDark: '#26191A',
    borderLight: '#FFE0D8',
    borderDark: '#3A2324',
    textLight: '#C9373D',
    textDark: '#FCA5A5',
    dot: '#E5484D',
    emoji: '🔥',
  },
  Back: {
    id: 'Back',
    label: 'Back',
    hindiLabel: 'पीठ',
    primary: '#2563EB',
    secondary: '#60A5FA',
    gradient: 'linear-gradient(135deg, #2563EB 0%, #3B82F6 100%)',
    softLight: '#EEF5FF',
    softDark: '#162033',
    borderLight: '#D8E7FF',
    borderDark: '#233352',
    textLight: '#1D4ED8',
    textDark: '#93C5FD',
    dot: '#2563EB',
    emoji: '⚡',
  },
  Biceps: {
    id: 'Biceps',
    label: 'Biceps',
    hindiLabel: 'बाइसेप्स',
    primary: '#EC4899',
    secondary: '#F472B6',
    gradient: 'linear-gradient(135deg, #DB2777 0%, #EC4899 100%)',
    softLight: '#FDF2F8',
    softDark: '#2B1825',
    borderLight: '#FADAE9',
    borderDark: '#47253B',
    textLight: '#BE185D',
    textDark: '#F9A8D4',
    dot: '#EC4899',
    emoji: '💪',
  },
  Triceps: {
    id: 'Triceps',
    label: 'Triceps',
    hindiLabel: 'ट्राइसेप्स',
    primary: '#0D9488',
    secondary: '#2DD4BF',
    gradient: 'linear-gradient(135deg, #0F766E 0%, #0D9488 100%)',
    softLight: '#F0FDFA',
    softDark: '#122726',
    borderLight: '#CCFBF1',
    borderDark: '#1C3F3D',
    textLight: '#0F766E',
    textDark: '#5EEAD4',
    dot: '#0D9488',
    emoji: '🦾',
  },
  Legs: {
    id: 'Legs',
    label: 'Legs',
    hindiLabel: 'पैर',
    primary: '#10B981',
    secondary: '#34D399',
    gradient: 'linear-gradient(135deg, #059669 0%, #10B981 100%)',
    softLight: '#ECFDF5',
    softDark: '#122620',
    borderLight: '#CCF6E2',
    borderDark: '#1D3D33',
    textLight: '#047857',
    textDark: '#6EE7B7',
    dot: '#10B981',
    emoji: '🦵',
  },
  Shoulders: {
    id: 'Shoulders',
    label: 'Shoulders',
    hindiLabel: 'कंधे',
    primary: '#7C5CFF',
    secondary: '#A78BFA',
    gradient: 'linear-gradient(135deg, #6D4AFF 0%, #8B70FF 100%)',
    softLight: '#F5F3FF',
    softDark: '#1E1A33',
    borderLight: '#E6E1FF',
    borderDark: '#302A52',
    textLight: '#5B39E6',
    textDark: '#C4B5FD',
    dot: '#7C5CFF',
    emoji: '🎯',
  },
  Arms: {
    id: 'Arms',
    label: 'Arms',
    hindiLabel: 'बाजू',
    primary: '#EC4899',
    secondary: '#F472B6',
    gradient: 'linear-gradient(135deg, #DB2777 0%, #EC4899 100%)',
    softLight: '#FDF2F8',
    softDark: '#2B1825',
    borderLight: '#FADAE9',
    borderDark: '#47253B',
    textLight: '#BE185D',
    textDark: '#F9A8D4',
    dot: '#EC4899',
    emoji: '💪',
  },
  Core: {
    id: 'Core',
    label: 'Core',
    hindiLabel: 'कोर',
    primary: '#D97706',
    secondary: '#F59E0B',
    gradient: 'linear-gradient(135deg, #D97706 0%, #F59E0B 100%)',
    softLight: '#FFFBEB',
    softDark: '#292112',
    borderLight: '#FCEFC0',
    borderDark: '#45361B',
    textLight: '#B45309',
    textDark: '#FCD34D',
    dot: '#F59E0B',
    emoji: '⭐',
  },
};

const BICEPS_HINT_RE =
  /(bicep|biceps|curl|curls|hammer|preacher|concentration|बाइसेप|बाइसेप्स|कर्ल|हैमर|कंसंट्रेशन)/i;
const TRICEPS_HINT_RE =
  /(tricep|triceps|pushdown|push\s*down|skull\s*crusher|skullcrusher|extension|kickback|dip|dips|ट्राइसेप|ट्राइसेप्स|स्कल|पुशडाउन|एक्सटेंशन)/i;

/**
 * Resolves an exercise into one or more concrete muscle categories.
 * Legacy custom exercises tagged "Arms" are inferred as Biceps/Triceps by name/id/aliases,
 * or returned under BOTH ['Biceps', 'Triceps'] if ambiguous so nothing disappears.
 */
export function resolveExerciseCategories(
  ex: Pick<Exercise, 'id' | 'name' | 'muscleGroup' | 'animationKey' | 'aliases'>
): ResolvedMuscleGroup[] {
  if (ex.muscleGroup !== 'Arms') {
    return [ex.muscleGroup];
  }
  const haystack = `${ex.id} ${ex.name} ${ex.animationKey} ${(ex.aliases || []).join(' ')}`;
  const isBiceps = BICEPS_HINT_RE.test(haystack);
  const isTriceps = TRICEPS_HINT_RE.test(haystack);
  if (isBiceps && !isTriceps) return ['Biceps'];
  if (isTriceps && !isBiceps) return ['Triceps'];
  return ['Biceps', 'Triceps'];
}

/** Primary display muscle group label (turns legacy "Arms" into "Biceps" or "Triceps" when clear). */
export function getDisplayMuscleGroup(
  ex: Pick<Exercise, 'id' | 'name' | 'muscleGroup' | 'animationKey' | 'aliases'>
): MuscleGroup {
  if (ex.muscleGroup !== 'Arms') return ex.muscleGroup;
  const resolved = resolveExerciseCategories(ex);
  return resolved.length === 1 ? resolved[0] : 'Arms';
}

export function matchesMuscleCategory(
  ex: Pick<Exercise, 'id' | 'name' | 'muscleGroup' | 'animationKey' | 'aliases'>,
  category: ProgressCategory
): boolean {
  if (category === 'All') return true;
  return resolveExerciseCategories(ex).includes(category);
}

export function getMuscleTheme(group: MuscleGroup): MuscleTheme {
  return MUSCLE_THEMES[group] || MUSCLE_THEMES.Chest;
}
