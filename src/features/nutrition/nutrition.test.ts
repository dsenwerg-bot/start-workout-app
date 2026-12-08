import { describe, expect, test } from 'vitest';
import { nutritionTargets, PLATE_SHARES } from './nutrition';

describe('nutritionTargets', () => {
  test('uses evidence-based ranges for body weight', () => {
    expect(nutritionTargets(70)).toEqual({
      proteinMin: 84,
      proteinMax: 140,
      waterMin: 1.8,
      waterMax: 2.5,
    });
  });

  test('rejects missing and unrealistic weights', () => {
    for (const value of [null, 0, -5, Number.NaN, 19.9, 301]) {
      expect(nutritionTargets(value)).toBeNull();
    }
  });

  test('plate shares follow the Harvard Healthy Eating Plate', () => {
    expect(PLATE_SHARES).toEqual({ vegetables: 0.5, grains: 0.25, protein: 0.25 });
    expect(PLATE_SHARES.vegetables + PLATE_SHARES.grains + PLATE_SHARES.protein).toBe(1);
  });
});
