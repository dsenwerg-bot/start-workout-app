import { EXERCISES } from '@/data/exercises';
import type { Feeling, WeightSuggestion } from '@/types';

interface Input {
  lastWeight?: number;
  allSetsDone: boolean;
  feeling?: Feeling;
  previousFeeling?: Feeling;
  isBodyweight: boolean;
  exerciseId: string;
}

function roundToHalf(value: number): number {
  return Math.max(0, Math.round(value * 2) / 2);
}

export function suggestNextWeight(input: Input): WeightSuggestion {
  const { lastWeight, allSetsDone, feeling, previousFeeling, isBodyweight, exerciseId } = input;

  if (isBodyweight) {
    if (allSetsDone && feeling === 'easy') return { reps: 2, reason: 'bodyweight' };
    if (allSetsDone && feeling === 'ok') return { reps: 1, reason: 'bodyweight' };
    return { reps: 0, reason: 'bodyweight' };
  }

  if (lastWeight == null) return { reason: 'first-time' };

  if (!allSetsDone || feeling === 'hard') {
    if (feeling === 'hard' && previousFeeling === 'hard') {
      return { weightKg: roundToHalf(lastWeight * 0.95), reason: 'hard' };
    }
    return { weightKg: lastWeight, reason: 'hard' };
  }

  if (feeling === 'easy') {
    const increment = EXERCISES[exerciseId]?.weightIncrementKg ?? 2.5;
    return { weightKg: roundToHalf(lastWeight + increment), reason: 'easy' };
  }

  return { weightKg: lastWeight, reason: 'ok' };
}
