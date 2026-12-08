import type { Goal, Location } from '@/types';

export type OnboardingStepId =
  | 'welcome'
  | 'name'
  | 'goal'
  | 'location'
  | 'home'
  | 'days'
  | 'weeks'
  | 'summary';

export interface OnboardingDraft {
  name: string;
  goal: Goal | null;
  location: Location | null;
  homeAbilities: string[];
  daysPerWeek: 2 | 3 | 4;
  trainingDays: number[];
  weeks: 4 | 8 | 12;
}

export const STEP_ORDER: OnboardingStepId[] = [
  'welcome',
  'name',
  'goal',
  'location',
  'home',
  'days',
  'weeks',
  'summary',
];

export const DEFAULT_DRAFT: OnboardingDraft = {
  name: '',
  goal: null,
  location: null,
  homeAbilities: [],
  daysPerWeek: 3,
  trainingDays: [0, 2, 4],
  weeks: 8,
};

export const GOAL_OPTIONS: Array<{ value: Goal; title: string; description: string }> = [
  { value: 'fitness', title: 'Прийти в форму', description: 'Стать крепче и выносливее' },
  { value: 'fatloss', title: 'Похудеть', description: 'Больше движения в ровном темпе' },
  { value: 'strength', title: 'Стать сильнее', description: 'Техника и работа с весами' },
  { value: 'habit', title: 'Просто привычка', description: 'Регулярность без давления' },
];

export const LOCATION_OPTIONS: Array<{
  value: Location;
  title: string;
  description: string;
}> = [
  { value: 'gym', title: 'Зал', description: 'Тренажёры, штанги и гантели' },
  { value: 'home', title: 'Дом', description: 'Свой вес, гантели или эспандер' },
];

export const WEEK_OPTIONS: Array<{ value: 4 | 8 | 12; label: string }> = [
  { value: 4, label: '4 недели' },
  { value: 8, label: '8 недель' },
  { value: 12, label: '12 недель' },
];

export const DAY_PRESETS: Record<2 | 3 | 4, number[]> = {
  2: [0, 3],
  3: [0, 2, 4],
  4: [0, 1, 3, 4],
};

export const BASE_ABILITY_IDS = ['squat', 'pushup', 'plank'];

export function visibleSteps(location: Location | null): OnboardingStepId[] {
  return STEP_ORDER.filter((step) => step !== 'home' || location === 'home');
}

export function isStepValid(step: OnboardingStepId, draft: OnboardingDraft): boolean {
  switch (step) {
    case 'goal':
      return draft.goal !== null;
    case 'location':
      return draft.location !== null;
    case 'home':
      return draft.homeAbilities.length > 0;
    case 'days':
      return draft.trainingDays.length === draft.daysPerWeek;
    case 'summary':
      return (
        draft.goal !== null &&
        draft.location !== null &&
        (draft.location !== 'home' || draft.homeAbilities.length > 0)
      );
    default:
      return true;
  }
}

export function goalLabel(goal: Goal | null): string {
  return GOAL_OPTIONS.find((option) => option.value === goal)?.title ?? '';
}

export function locationLabel(location: Location | null): string {
  if (location === 'gym') return 'Зал';
  if (location === 'home') return 'Дом';
  return '';
}

export function workoutCountLabel(count: number): string {
  return `${count} тренировки в неделю`;
}

export function weeksLabel(weeks: number): string {
  return weeks === 4 ? '4 недели' : `${weeks} недель`;
}
