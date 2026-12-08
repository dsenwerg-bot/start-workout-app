import { describe, expect, test } from 'vitest';
import { EXERCISES } from './exercises';
import { HOME_ABILITIES } from './abilities';

describe('exercise database', () => {
  test('contains a full beginner library', () => {
    expect(Object.keys(EXERCISES).length).toBeGreaterThanOrEqual(40);
  });

  test('every exercise is complete and consistent', () => {
    for (const [key, exercise] of Object.entries(EXERCISES)) {
      expect(exercise.id).toBe(key);
      expect(exercise.name.trim().length).toBeGreaterThan(2);
      expect(exercise.technique.length).toBeGreaterThanOrEqual(3);
      expect(exercise.cues.length).toBeGreaterThanOrEqual(2);
      expect(exercise.mistakes.length).toBeGreaterThanOrEqual(2);
      expect([1, 2, 3]).toContain(exercise.difficulty);
      expect(exercise.location.length).toBeGreaterThan(0);
      expect(exercise.repMin).toBeGreaterThan(0);
      expect(exercise.repMax).toBeGreaterThanOrEqual(exercise.repMin);
      if (exercise.type !== 'cardio') expect(exercise.restSec).toBeGreaterThanOrEqual(30);
      if (exercise.easierId) expect(EXERCISES[exercise.easierId]).toBeDefined();
      if (exercise.harderId) expect(EXERCISES[exercise.harderId]).toBeDefined();
      if (exercise.isBodyweight) expect(exercise.weightIncrementKg ?? 0).toBe(0);
    }
  });
});

describe('home abilities', () => {
  test('cover the movements promised in onboarding', () => {
    const names = HOME_ABILITIES.map((ability) => ability.name.toLowerCase()).join(' ');
    for (const expected of ['приседания', 'выпады', 'отжимания', 'планка', 'подтягивания', 'брусь', 'гантел', 'эспандер']) {
      expect(names).toContain(expected);
    }
  });

  test('every ability points to real home exercises', () => {
    const ids = new Set<string>();
    for (const ability of HOME_ABILITIES) {
      expect(ability.exerciseIds.length).toBeGreaterThan(0);
      for (const id of ability.exerciseIds) {
        const exercise = EXERCISES[id];
        expect(exercise, `${ability.id} → ${id}`).toBeDefined();
        expect(exercise.location).toContain('home');
        expect(ids.has(id)).toBe(false);
        ids.add(id);
      }
    }
  });
});
