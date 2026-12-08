import { describe, expect, test } from 'vitest';
import { exerciseWord, pluralRu, workoutWord } from './plural';

describe('pluralRu', () => {
  test('picks the correct Russian form', () => {
    expect([1, 21, 101].map((n) => `${n} ${workoutWord(n)}`)).toEqual([
      '1 тренировка',
      '21 тренировка',
      '101 тренировка',
    ]);
    expect([2, 3, 4, 22, 34].map((n) => `${n} ${workoutWord(n)}`)).toEqual([
      '2 тренировки',
      '3 тренировки',
      '4 тренировки',
      '22 тренировки',
      '34 тренировки',
    ]);
    expect([0, 5, 11, 12, 14, 25].map((n) => `${n} ${workoutWord(n)}`)).toEqual([
      '0 тренировок',
      '5 тренировок',
      '11 тренировок',
      '12 тренировок',
      '14 тренировок',
      '25 тренировок',
    ]);
  });

  test('declines exercises', () => {
    expect(exerciseWord(1)).toBe('упражнение');
    expect(exerciseWord(2)).toBe('упражнения');
    expect(exerciseWord(5)).toBe('упражнений');
    expect(pluralRu(3, 'подход', 'подхода', 'подходов')).toBe('подхода');
  });
});
