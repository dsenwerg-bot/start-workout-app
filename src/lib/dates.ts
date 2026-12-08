const DAY_MS = 86_400_000;

/** Начало календарного дня в локальном времени. */
export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Понедельник 00:00 недели, в которую попадает дата. */
export function startOfWeek(date: Date): Date {
  return addDays(date, -dayIndex(date));
}

/** Индекс дня недели, где понедельник = 0, воскресенье = 6. */
export function dayIndex(date: Date): number {
  return (date.getDay() + 6) % 7;
}

/** Разница в календарных днях (не в часах). */
export function daysBetween(from: Date, to: Date): number {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / DAY_MS);
}

/** Локальная дата в формате YYYY-MM-DD (для ключей и журналов). */
export function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(date: Date, days: number): Date {
  const next = startOfDay(date);
  next.setDate(next.getDate() + days);
  return next;
}

export const WEEKDAY_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'] as const;

export const WEEKDAY_LONG = [
  'Понедельник',
  'Вторник',
  'Среда',
  'Четверг',
  'Пятница',
  'Суббота',
  'Воскресенье',
] as const;
