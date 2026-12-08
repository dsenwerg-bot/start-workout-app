import { describe, expect, test } from 'vitest';
import { dayIndex, daysBetween, formatDateKey, startOfDay } from './dates';

describe('dates', () => {
  test('dayIndex counts from Monday', () => {
    expect(dayIndex(new Date(2026, 11, 7))).toBe(0);
    expect(dayIndex(new Date(2026, 11, 8))).toBe(1);
    expect(dayIndex(new Date(2026, 11, 13))).toBe(6);
  });

  test('formatDateKey is local and zero-padded', () => {
    expect(formatDateKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });

  test('daysBetween compares calendar days, not hours', () => {
    expect(daysBetween(new Date(2026, 11, 7, 23, 0), new Date(2026, 11, 8, 1, 0))).toBe(1);
    expect(daysBetween(new Date(2026, 11, 8, 1, 0), new Date(2026, 11, 7, 23, 0))).toBe(-1);
  });

  test('startOfDay drops the time', () => {
    const value = startOfDay(new Date(2026, 11, 8, 17, 45, 12));
    expect([value.getHours(), value.getMinutes(), value.getSeconds(), value.getMilliseconds()]).toEqual([0, 0, 0, 0]);
  });
});
