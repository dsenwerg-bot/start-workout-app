/** Русское склонение по числу: 1 тренировка, 2 тренировки, 5 тренировок. */
export function pluralRu(count: number, one: string, few: string, many: string): string {
  const abs = Math.abs(Math.trunc(count));
  const mod10 = abs % 10;
  const mod100 = abs % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

export function workoutWord(count: number): string {
  return pluralRu(count, 'тренировка', 'тренировки', 'тренировок');
}

export function exerciseWord(count: number): string {
  return pluralRu(count, 'упражнение', 'упражнения', 'упражнений');
}
