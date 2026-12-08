import type { HomeAbility } from '@/types';

/**
 * Домашние «умения» — то, что пользователь реально умеет и хочет делать.
 * Программа собирается только из упражнений выбранных умений.
 */
export const HOME_ABILITIES: HomeAbility[] = [
  {
    id: 'squat',
    name: 'Приседания',
    description: 'Без снарядов',
    recommended: true,
    exerciseIds: ['bw-squat', 'bw-sumo-squat', 'bw-tempo-squat'],
  },
  {
    id: 'lunge',
    name: 'Выпады',
    description: 'Без снарядов',
    exerciseIds: ['reverse-lunge', 'split-squat'],
  },
  {
    id: 'pushup',
    name: 'Отжимания',
    description: 'Без снарядов',
    recommended: true,
    exerciseIds: ['pushup-knee', 'pushup-incline', 'pushup', 'pushup-decline'],
  },
  {
    id: 'pullup',
    name: 'Подтягивания',
    description: 'Нужен турник',
    exerciseIds: ['pullup-negative', 'australian-row', 'pullup'],
  },
  {
    id: 'dips',
    name: 'Отжимания на брусьях',
    description: 'Нужны брусья или два стула',
    exerciseIds: ['dip-bench', 'dip-parallel'],
  },
  {
    id: 'plank',
    name: 'Планка',
    description: 'Коврик или пол',
    recommended: true,
    exerciseIds: ['plank', 'side-plank', 'dead-bug'],
  },
  {
    id: 'bridge',
    name: 'Ягодичный мост',
    description: 'Коврик или пол',
    recommended: true,
    exerciseIds: ['glute-bridge', 'single-leg-glute-bridge'],
  },
  {
    id: 'dumbbells',
    name: 'Гантели',
    description: 'Жим, тяга, приседания',
    exerciseIds: [
      'goblet-squat',
      'db-floor-press',
      'db-row',
      'db-rdl',
      'db-shoulder-press',
      'lateral-raise',
      'db-curl',
      'overhead-triceps',
    ],
  },
  {
    id: 'band',
    name: 'Эспандер',
    description: 'Тяга и разведения',
    exerciseIds: ['band-row', 'band-pull-apart'],
  },
];
