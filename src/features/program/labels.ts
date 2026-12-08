import type { ProgramPhase } from '@/types';

export const PHASE_LABELS: Record<ProgramPhase, string> = {
  adaptation: 'Адаптация',
  progress: 'Прогресс',
  deload: 'Разгрузка',
  consolidation: 'Закрепление',
};

export const PHASE_HINTS: Record<ProgramPhase, string> = {
  adaptation: 'Первые недели — техника и привычка. Без гонки за весом и отказных подходов.',
  progress: 'Рабочая неделя. Добавляй вес только при чистой технике и запасе повторов.',
  deload: 'Лёгкая неделя: меньше подходов, больше восстановления. Это часть плана.',
  consolidation: 'Закрепляем результат и готовим следующий цикл без спешки.',
};
