/**
 * Ориентиры по белку и воде для взрослого, тренирующегося новичка.
 * Источники: ISSN/ACSM position stands (белок 1,2–2,0 г/кг),
 * EFSA/WHO (вода примерно 25–35 мл/кг в зависимости от массы и активности).
 * Это не персональная диета и не медицинская рекомендация.
 */
export interface NutritionTargets {
  proteinMin: number;
  proteinMax: number;
  waterMin: number;
  waterMax: number;
}

/** Доли тарелки по Harvard Healthy Eating Plate. */
export const PLATE_SHARES = {
  vegetables: 0.5,
  grains: 0.25,
  protein: 0.25,
} as const;

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function nutritionTargets(weightKg: number | null): NutritionTargets | null {
  if (weightKg == null || !Number.isFinite(weightKg) || weightKg < 20 || weightKg > 300) {
    return null;
  }

  return {
    proteinMin: round1(weightKg * 1.2),
    proteinMax: round1(weightKg * 2),
    waterMin: round1((weightKg * 25) / 1000),
    waterMax: round1((weightKg * 35) / 1000),
  };
}
