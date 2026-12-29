import type { MuscleGroup } from '../types/workout';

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

export const MUSCLE_ORDER: MuscleGroup[] = [
  'Chest',
  'Back',
  'Legs',
  'Shoulders',
  'Arms',
  'Core',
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

export function getMuscleTheme(group: MuscleGroup): MuscleTheme {
  return MUSCLE_THEMES[group] || MUSCLE_THEMES.Chest;
}
