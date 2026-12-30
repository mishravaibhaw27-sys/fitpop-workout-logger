import type { Exercise, GuideMuscle, MuscleGroup } from '../types/workout';

export type ResolvedMuscleGroup = Exclude<MuscleGroup, 'Arms' | 'Core'>;
export type ProgressCategory = 'All' | ResolvedMuscleGroup;

export interface StagePalette {
  top: string;
  bottom: string;
  floor: string;
  horizon: string;
  arch: string;
  archOpacity: number;
  detailColor: string;
}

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
  stageLight: StagePalette;
  stageDark: StagePalette;
}

export const GUIDE_MUSCLE_ORDER: GuideMuscle[] = [
  'Chest',
  'Back',
  'Shoulders',
  'Traps',
  'Biceps',
  'Triceps',
  'Forearms',
  'Abs',
  'Legs',
  'Glutes',
  'Calves',
];

export const GUIDE_MUSCLE_META: Record<GuideMuscle, { displayLabel: string; subLabel: string }> = {
  Chest: { displayLabel: 'Chest', subLabel: 'Upper · Mid · Lower' },
  Back: { displayLabel: 'Back', subLabel: 'Lats · Mid · Lower' },
  Shoulders: { displayLabel: 'Shoulders', subLabel: 'Front · Side · Rear' },
  Traps: { displayLabel: 'Traps', subLabel: 'Upper · Mid' },
  Biceps: { displayLabel: 'Biceps', subLabel: 'Long · Short · Brachialis' },
  Triceps: { displayLabel: 'Triceps', subLabel: 'Long · Lateral · Medial' },
  Forearms: { displayLabel: 'Forearms', subLabel: 'Flexors · Extensors' },
  Abs: { displayLabel: 'Abs / Core', subLabel: 'Upper · Lower · Obliques' },
  Legs: { displayLabel: 'Legs', subLabel: 'Quads · Hamstrings' },
  Glutes: { displayLabel: 'Glutes', subLabel: 'Max · Med' },
  Calves: { displayLabel: 'Calves', subLabel: 'Standing · Seated' },
};

export const MUSCLE_ORDER: ResolvedMuscleGroup[] = [
  'Chest',
  'Back',
  'Shoulders',
  'Traps',
  'Biceps',
  'Triceps',
  'Forearms',
  'Abs',
  'Legs',
  'Glutes',
  'Calves',
];

export const PROGRESS_CATEGORY_ORDER: ProgressCategory[] = [
  'All',
  ...MUSCLE_ORDER,
];

const ARMS_STAGE_LIGHT: StagePalette = {
  top: '#FDF2F8',
  bottom: '#F9DCEB',
  floor: '#F2C6DD',
  horizon: 'rgba(190, 24, 93, 0.14)',
  arch: '#FFFFFF',
  archOpacity: 0.50,
  detailColor: '#BE185D',
};

const ARMS_STAGE_DARK: StagePalette = {
  top: '#261B26',
  bottom: '#1D151E',
  floor: '#18111A',
  horizon: 'rgba(244, 114, 182, 0.16)',
  arch: '#3D273B',
  archOpacity: 0.85,
  detailColor: '#F472B6',
};

const LEGS_STAGE_LIGHT: StagePalette = {
  top: '#EFFDF5',
  bottom: '#D5F5E3',
  floor: '#BDEBD1',
  horizon: 'rgba(4, 120, 87, 0.14)',
  arch: '#FFFFFF',
  archOpacity: 0.50,
  detailColor: '#047857',
};

const LEGS_STAGE_DARK: StagePalette = {
  top: '#162622',
  bottom: '#121E1C',
  floor: '#0F1917',
  horizon: 'rgba(52, 211, 153, 0.16)',
  arch: '#213B34',
  archOpacity: 0.88,
  detailColor: '#34D399',
};

const CORE_STAGE_LIGHT: StagePalette = {
  top: '#FFFBEB',
  bottom: '#FEF0C3',
  floor: '#FBE29D',
  horizon: 'rgba(180, 83, 9, 0.13)',
  arch: '#FFFFFF',
  archOpacity: 0.50,
  detailColor: '#B45309',
};

const CORE_STAGE_DARK: StagePalette = {
  top: '#262118',
  bottom: '#1E1A13',
  floor: '#19150F',
  horizon: 'rgba(245, 158, 11, 0.16)',
  arch: '#3D3422',
  archOpacity: 0.86,
  detailColor: '#F59E0B',
};

const BACK_STAGE_LIGHT: StagePalette = {
  top: '#F0F7FF',
  bottom: '#DCEBFF',
  floor: '#CBE0FB',
  horizon: 'rgba(29, 78, 216, 0.14)',
  arch: '#FFFFFF',
  archOpacity: 0.54,
  detailColor: '#1D4ED8',
};

const BACK_STAGE_DARK: StagePalette = {
  top: '#182230',
  bottom: '#131B27',
  floor: '#101722',
  horizon: 'rgba(96, 165, 250, 0.16)',
  arch: '#25374D',
  archOpacity: 0.88,
  detailColor: '#60A5FA',
};

export const MUSCLE_THEMES: Record<MuscleGroup, MuscleTheme> = {
  Chest: {
    id: 'Chest',
    label: 'Chest',
    hindiLabel: 'छाती',
    primary: '#E5484D',
    secondary: '#FF8A7A',
    gradient: 'linear-gradient(135deg, #E5484D 0%, #F97362 100%)',
    softLight: '#FFF4F0',
    softDark: '#241C20',
    borderLight: '#FFE0D8',
    borderDark: '#3A272D',
    textLight: '#C9373D',
    textDark: '#FCA5A5',
    dot: '#E5484D',
    emoji: '🔥',
    stageLight: {
      top: '#FFF4F0',
      bottom: '#FFE5DC',
      floor: '#F9D6C9',
      horizon: 'rgba(201, 55, 61, 0.14)',
      arch: '#FFFFFF',
      archOpacity: 0.52,
      detailColor: '#C9373D',
    },
    stageDark: {
      top: '#241C20',
      bottom: '#1B161B',
      floor: '#171217',
      horizon: 'rgba(255, 138, 122, 0.16)',
      arch: '#3A272D',
      archOpacity: 0.85,
      detailColor: '#FF8A7A',
    },
  },
  Back: {
    id: 'Back',
    label: 'Back',
    hindiLabel: 'पीठ',
    primary: '#2563EB',
    secondary: '#60A5FA',
    gradient: 'linear-gradient(135deg, #2563EB 0%, #3B82F6 100%)',
    softLight: '#F0F7FF',
    softDark: '#182230',
    borderLight: '#D8E7FF',
    borderDark: '#25374D',
    textLight: '#1D4ED8',
    textDark: '#93C5FD',
    dot: '#2563EB',
    emoji: '⚡',
    stageLight: BACK_STAGE_LIGHT,
    stageDark: BACK_STAGE_DARK,
  },
  Shoulders: {
    id: 'Shoulders',
    label: 'Shoulders',
    hindiLabel: 'कंधे',
    primary: '#7C5CFF',
    secondary: '#A78BFA',
    gradient: 'linear-gradient(135deg, #6D4AFF 0%, #8B70FF 100%)',
    softLight: '#F5F3FF',
    softDark: '#1F1D30',
    borderLight: '#E6E1FF',
    borderDark: '#302C4A',
    textLight: '#5B39E6',
    textDark: '#C4B5FD',
    dot: '#7C5CFF',
    emoji: '🎯',
    stageLight: {
      top: '#F5F3FF',
      bottom: '#E4DFFF',
      floor: '#D4CCFC',
      horizon: 'rgba(91, 57, 230, 0.14)',
      arch: '#FFFFFF',
      archOpacity: 0.54,
      detailColor: '#5B39E6',
    },
    stageDark: {
      top: '#1F1D30',
      bottom: '#181726',
      floor: '#141320',
      horizon: 'rgba(167, 139, 250, 0.16)',
      arch: '#302C4A',
      archOpacity: 0.90,
      detailColor: '#A78BFA',
    },
  },
  Traps: {
    id: 'Traps',
    label: 'Traps',
    hindiLabel: 'ट्रैप्स',
    primary: '#4F46E5',
    secondary: '#818CF8',
    gradient: 'linear-gradient(135deg, #4338CA 0%, #6366F1 100%)',
    softLight: '#EEF2FF',
    softDark: '#1A1C30',
    borderLight: '#E0E7FF',
    borderDark: '#2A2F4F',
    textLight: '#4338CA',
    textDark: '#A5B4FC',
    dot: '#4F46E5',
    emoji: '⛰️',
    stageLight: BACK_STAGE_LIGHT,
    stageDark: BACK_STAGE_DARK,
  },
  Biceps: {
    id: 'Biceps',
    label: 'Biceps',
    hindiLabel: 'बाइसेप्स',
    primary: '#EC4899',
    secondary: '#F472B6',
    gradient: 'linear-gradient(135deg, #DB2777 0%, #EC4899 100%)',
    softLight: '#FDF2F8',
    softDark: '#261B26',
    borderLight: '#FADAE9',
    borderDark: '#3D273B',
    textLight: '#BE185D',
    textDark: '#F9A8D4',
    dot: '#EC4899',
    emoji: '💪',
    stageLight: ARMS_STAGE_LIGHT,
    stageDark: ARMS_STAGE_DARK,
  },
  Triceps: {
    id: 'Triceps',
    label: 'Triceps',
    hindiLabel: 'ट्राइसेप्स',
    primary: '#0D9488',
    secondary: '#2DD4BF',
    gradient: 'linear-gradient(135deg, #0F766E 0%, #0D9488 100%)',
    softLight: '#F0FDFA',
    softDark: '#142626',
    borderLight: '#CCFBF1',
    borderDark: '#1F3E3D',
    textLight: '#0F766E',
    textDark: '#5EEAD4',
    dot: '#0D9488',
    emoji: '🦾',
    stageLight: ARMS_STAGE_LIGHT,
    stageDark: ARMS_STAGE_DARK,
  },
  Forearms: {
    id: 'Forearms',
    label: 'Forearms',
    hindiLabel: 'फोरआर्म्स',
    primary: '#EA580C',
    secondary: '#FB923C',
    gradient: 'linear-gradient(135deg, #C2410C 0%, #EA580C 100%)',
    softLight: '#FFF7ED',
    softDark: '#271E18',
    borderLight: '#FFEDD5',
    borderDark: '#422E21',
    textLight: '#C2410C',
    textDark: '#FDBA74',
    dot: '#EA580C',
    emoji: '✊',
    stageLight: CORE_STAGE_LIGHT,
    stageDark: CORE_STAGE_DARK,
  },
  Abs: {
    id: 'Abs',
    label: 'Abs / Core',
    hindiLabel: 'एब्स / कोर',
    primary: '#D97706',
    secondary: '#F59E0B',
    gradient: 'linear-gradient(135deg, #D97706 0%, #F59E0B 100%)',
    softLight: '#FFFBEB',
    softDark: '#262118',
    borderLight: '#FCEFC0',
    borderDark: '#3D3422',
    textLight: '#B45309',
    textDark: '#FCD34D',
    dot: '#F59E0B',
    emoji: '⭐',
    stageLight: CORE_STAGE_LIGHT,
    stageDark: CORE_STAGE_DARK,
  },
  Legs: {
    id: 'Legs',
    label: 'Legs',
    hindiLabel: 'पैर',
    primary: '#10B981',
    secondary: '#34D399',
    gradient: 'linear-gradient(135deg, #059669 0%, #10B981 100%)',
    softLight: '#EFFDF5',
    softDark: '#162622',
    borderLight: '#CCF6E2',
    borderDark: '#213B34',
    textLight: '#047857',
    textDark: '#6EE7B7',
    dot: '#10B981',
    emoji: '🦵',
    stageLight: LEGS_STAGE_LIGHT,
    stageDark: LEGS_STAGE_DARK,
  },
  Glutes: {
    id: 'Glutes',
    label: 'Glutes',
    hindiLabel: 'ग्लूट्स',
    primary: '#E11D48',
    secondary: '#FB7185',
    gradient: 'linear-gradient(135deg, #BE123C 0%, #E11D48 100%)',
    softLight: '#FFF1F2',
    softDark: '#271A20',
    borderLight: '#FFE4E6',
    borderDark: '#422631',
    textLight: '#BE123C',
    textDark: '#FDA4AF',
    dot: '#E11D48',
    emoji: '🍑',
    stageLight: LEGS_STAGE_LIGHT,
    stageDark: LEGS_STAGE_DARK,
  },
  Calves: {
    id: 'Calves',
    label: 'Calves',
    hindiLabel: 'काव्स',
    primary: '#059669',
    secondary: '#10B981',
    gradient: 'linear-gradient(135deg, #047857 0%, #10B981 100%)',
    softLight: '#ECFDF5',
    softDark: '#132420',
    borderLight: '#D1FAE5',
    borderDark: '#1E3A32',
    textLight: '#047857',
    textDark: '#6EE7B7',
    dot: '#059669',
    emoji: '🦶',
    stageLight: LEGS_STAGE_LIGHT,
    stageDark: LEGS_STAGE_DARK,
  },
  'Full Body': {
    id: 'Full Body',
    label: 'Full Body',
    hindiLabel: 'कार्डियो',
    primary: '#F97316',
    secondary: '#FB923C',
    gradient: 'linear-gradient(135deg, #EA580C 0%, #F97316 100%)',
    softLight: '#FFF7ED',
    softDark: '#271E17',
    borderLight: '#FFEDD5',
    borderDark: '#442E1D',
    textLight: '#C2410C',
    textDark: '#FDBA74',
    dot: '#F97316',
    emoji: '🔥',
    stageLight: {
      top: '#FFF7ED',
      bottom: '#FFEAD5',
      floor: '#FCD8B6',
      horizon: 'rgba(194, 65, 12, 0.14)',
      arch: '#FFFFFF',
      archOpacity: 0.54,
      detailColor: '#C2410C',
    },
    stageDark: {
      top: '#271E17',
      bottom: '#1F1812',
      floor: '#1A140F',
      horizon: 'rgba(251, 146, 60, 0.16)',
      arch: '#3D2E21',
      archOpacity: 0.88,
      detailColor: '#FB923C',
    },
  },
  Arms: {
    id: 'Arms',
    label: 'Arms',
    hindiLabel: 'बाजू',
    primary: '#EC4899',
    secondary: '#F472B6',
    gradient: 'linear-gradient(135deg, #DB2777 0%, #EC4899 100%)',
    softLight: '#FDF2F8',
    softDark: '#261B26',
    borderLight: '#FADAE9',
    borderDark: '#3D273B',
    textLight: '#BE185D',
    textDark: '#F9A8D4',
    dot: '#EC4899',
    emoji: '💪',
    stageLight: ARMS_STAGE_LIGHT,
    stageDark: ARMS_STAGE_DARK,
  },
  Core: {
    id: 'Core',
    label: 'Abs / Core',
    hindiLabel: 'कोर',
    primary: '#D97706',
    secondary: '#F59E0B',
    gradient: 'linear-gradient(135deg, #D97706 0%, #F59E0B 100%)',
    softLight: '#FFFBEB',
    softDark: '#262118',
    borderLight: '#FCEFC0',
    borderDark: '#3D3422',
    textLight: '#B45309',
    textDark: '#FCD34D',
    dot: '#F59E0B',
    emoji: '⭐',
    stageLight: CORE_STAGE_LIGHT,
    stageDark: CORE_STAGE_DARK,
  },
};

const BICEPS_HINT_RE =
  /(bicep|biceps|curl|curls|hammer|preacher|concentration|बाइसेप|बाइसेप्स|कर्ल|हैमर|कंसंट्रेशन)/i;
const TRICEPS_HINT_RE =
  /(tricep|triceps|pushdown|push\s*down|skull\s*crusher|skullcrusher|extension|kickback|dip|dips|ट्राइसेप|ट्राइसेप्स|स्कल|पुशडाउन|एक्सटेंशन)/i;

export function resolveExerciseCategories(
  ex: Pick<Exercise, 'id' | 'name' | 'muscleGroup' | 'animationKey' | 'aliases'>
): ResolvedMuscleGroup[] {
  if (ex.muscleGroup === 'Core') {
    return ['Abs'];
  }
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

export function getDisplayMuscleGroup(
  ex: Pick<Exercise, 'id' | 'name' | 'muscleGroup' | 'animationKey' | 'aliases'>
): MuscleGroup {
  if (ex.muscleGroup === 'Core') return 'Abs';
  if (ex.muscleGroup !== 'Arms') return ex.muscleGroup;
  const resolved = resolveExerciseCategories(ex);
  return resolved.length === 1 ? resolved[0] : 'Arms';
}

export function normalizeToGuideMuscle(group: GuideMuscle | 'Core'): GuideMuscle {
  return group === 'Core' ? 'Abs' : group;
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
