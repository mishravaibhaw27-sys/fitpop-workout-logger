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
    primary: '#FF6B4A',
    secondary: '#FF9A5C',
    gradient: 'linear-gradient(135deg, #FF6B4A 0%, #FF9A5C 100%)',
    softLight: '#FFF1EC',
    softDark: '#2E1E1A',
    borderLight: '#FFD5C7',
    borderDark: '#593329',
    textLight: '#D94322',
    textDark: '#FF9C82',
    dot: '#FF6B4A',
    emoji: '🔥',
  },
  Back: {
    id: 'Back',
    label: 'Back',
    hindiLabel: 'पीठ',
    primary: '#2563EB',
    secondary: '#38BDF8',
    gradient: 'linear-gradient(135deg, #2563EB 0%, #38BDF8 100%)',
    softLight: '#EBF5FF',
    softDark: '#16253A',
    borderLight: '#BFDBFE',
    borderDark: '#25446E',
    textLight: '#1D4ED8',
    textDark: '#7DD3FC',
    dot: '#2D8CFF',
    emoji: '⚡',
  },
  Legs: {
    id: 'Legs',
    label: 'Legs',
    hindiLabel: 'पैर',
    primary: '#10B981',
    secondary: '#34D399',
    gradient: 'linear-gradient(135deg, #059669 0%, #34D399 100%)',
    softLight: '#E7FAF2',
    softDark: '#122A22',
    borderLight: '#A7F3D0',
    borderDark: '#1E5240',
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
    gradient: 'linear-gradient(135deg, #6D4AFF 0%, #A78BFA 100%)',
    softLight: '#F2EEFF',
    softDark: '#211C3B',
    borderLight: '#DDD6FE',
    borderDark: '#3E3370',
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
    gradient: 'linear-gradient(135deg, #DB2777 0%, #F472B6 100%)',
    softLight: '#FDF0F7',
    softDark: '#32192A',
    borderLight: '#FBCFE8',
    borderDark: '#61294E',
    textLight: '#BE185D',
    textDark: '#F9A8D4',
    dot: '#EC4899',
    emoji: '💪',
  },
  Core: {
    id: 'Core',
    label: 'Core',
    hindiLabel: 'कोर',
    primary: '#F59E0B',
    secondary: '#FACC15',
    gradient: 'linear-gradient(135deg, #EA8C00 0%, #FACC15 100%)',
    softLight: '#FFF8E5',
    softDark: '#2E2511',
    borderLight: '#FDE68A',
    borderDark: '#5E491B',
    textLight: '#B45309',
    textDark: '#FDE047',
    dot: '#F59E0B',
    emoji: '⭐',
  },
};

export function getMuscleTheme(group: MuscleGroup): MuscleTheme {
  return MUSCLE_THEMES[group] || MUSCLE_THEMES.Chest;
}
