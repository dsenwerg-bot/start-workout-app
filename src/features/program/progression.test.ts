import { describe, expect, test } from 'vitest';
import { suggestNextWeight } from './progression';

describe('suggestNextWeight', () => {
  test('first time returns a calm starting point', () => {
    expect(
      suggestNextWeight({
        lastWeight: undefined,
        allSetsDone: true,
        feeling: 'ok',
        isBodyweight: false,
        exerciseId: 'db-bench-press',
      }),
    ).toEqual({ reason: 'first-time' });
  });

  test('easy workout adds one weight increment', () => {
    const result = suggestNextWeight({
      lastWeight: 10,
      allSetsDone: true,
      feeling: 'easy',
      isBodyweight: false,
      exerciseId: 'db-bench-press',
    });
    expect(result.weightKg).toBe(12);
    expect(result.reason).toBe('easy');
  });

  test('normal workout keeps the weight', () => {
    const result = suggestNextWeight({
      lastWeight: 10,
      allSetsDone: true,
      feeling: 'ok',
      isBodyweight: false,
      exerciseId: 'db-bench-press',
    });
    expect(result.weightKg).toBe(10);
    expect(result.reason).toBe('ok');
  });

  test('hard workout keeps the weight, repeated hard lowers it by 5%', () => {
    const first = suggestNextWeight({
      lastWeight: 20,
      allSetsDone: false,
      feeling: 'hard',
      isBodyweight: false,
      exerciseId: 'leg-press',
    });
    expect(first.weightKg).toBe(20);

    const repeated = suggestNextWeight({
      lastWeight: 20,
      allSetsDone: false,
      feeling: 'hard',
      previousFeeling: 'hard',
      isBodyweight: false,
      exerciseId: 'leg-press',
    });
    expect(repeated.weightKg).toBe(19);
  });

  test('bodyweight progression suggests extra reps, not kilos', () => {
    const result = suggestNextWeight({
      lastWeight: undefined,
      allSetsDone: true,
      feeling: 'easy',
      isBodyweight: true,
      exerciseId: 'pushup',
    });
    expect(result.weightKg).toBeUndefined();
    expect(result.reps).toBe(2);
    expect(result.reason).toBe('bodyweight');
  });

  test('skipped sets keep the weight regardless of feeling', () => {
    const result = suggestNextWeight({
      lastWeight: 30,
      allSetsDone: false,
      feeling: 'easy',
      isBodyweight: false,
      exerciseId: 'leg-press',
    });
    expect(result.weightKg).toBe(30);
    expect(result.reason).toBe('hard');
  });
});
