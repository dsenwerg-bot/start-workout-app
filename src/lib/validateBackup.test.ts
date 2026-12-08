import { describe, expect, test } from 'vitest';
import { createInitialState } from '@/features/store/initialState';
import { exportBackup, parseBackup, validateBackup } from './validateBackup';

describe('backup validation', () => {
  test('accepts a freshly exported backup', () => {
    const backup = exportBackup(createInitialState());
    const result = validateBackup(JSON.parse(JSON.stringify(backup)));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.profile).toBeNull();
      expect(result.data.sessions).toEqual([]);
    }
  });

  test('rejects a different app or version', () => {
    const backup = exportBackup(createInitialState());
    expect(validateBackup({ ...backup, app: 'other' }).ok).toBe(false);
    expect(validateBackup({ ...backup, version: 99 }).ok).toBe(false);
  });

  test('rejects broken collections without touching the caller', () => {
    const backup = exportBackup(createInitialState());
    const broken = { ...backup, data: { ...backup.data, sessions: 'nope' } };
    const result = validateBackup(broken);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBeTruthy();
  });

  test('rejects a profile with an unknown location', () => {
    const backup = exportBackup(createInitialState());
    const broken = {
      ...backup,
      data: {
        ...backup.data,
        profile: { location: 'moon', goal: 'fitness', trainingDays: [0], daysPerWeek: 3, weeks: 8 },
      },
    };
    expect(validateBackup(broken).ok).toBe(false);
  });

  test('parseBackup handles broken JSON without throwing', () => {
    const result = parseBackup('{ not valid json');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/JSON/i);
  });

  test('parseBackup accepts a round-tripped export', () => {
    expect(parseBackup(JSON.stringify(exportBackup(createInitialState()))).ok).toBe(true);
  });
});
