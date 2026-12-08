import { describe, expect, test } from 'vitest';
import { HOME_ABILITIES } from '@/data/abilities';
import { EXERCISES } from '@/data/exercises';
import type { Profile } from '@/types';
import { generateProgram, phaseForWeek } from './generator';

function profile(overrides: Partial<Profile> = {}): Profile {
  return {
    name: 'Тест',
    goal: 'fitness',
    location: 'gym',
    homeAbilities: [],
    daysPerWeek: 3,
    trainingDays: [0, 2, 4],
    weeks: 8,
    createdAt: '2026-12-08T10:00:00.000Z',
    ...overrides,
  };
}

function workouts(program: ReturnType<typeof generateProgram>) {
  return program.weeks.flatMap((week) => week.days.filter((day) => day.kind === 'workout'));
}

describe('generateProgram', () => {
  test.each([2, 3, 4] as const)('schedules %i training days per week', (daysPerWeek) => {
    const p = generateProgram(profile({ daysPerWeek, trainingDays: [0, 2, 4, 5].slice(0, daysPerWeek) }));
    for (const week of p.weeks) {
      expect(week.days.filter((day) => day.kind === 'workout')).toHaveLength(daysPerWeek);
      expect(week.days).toHaveLength(7);
    }
  });

  test('gym workouts are balanced and equipment-free of surprises', () => {
    const p = generateProgram(profile());
    const sessions = workouts(p);
    expect(sessions.length).toBeGreaterThan(0);
    for (const day of sessions) {
      const blocks = day.template!.blocks;
      expect(blocks.length).toBeGreaterThanOrEqual(5);
      expect(blocks.length).toBeLessThanOrEqual(6);
      const patterns = new Set(blocks.map((block) => EXERCISES[block.exerciseId].pattern));
      expect(patterns.size).toBeGreaterThanOrEqual(4);
      expect(patterns.has('squat') || patterns.has('lunge')).toBe(true);
      expect([...patterns].some((pattern) => pattern.startsWith('push'))).toBe(true);
      expect([...patterns].some((pattern) => pattern.startsWith('pull'))).toBe(true);
      expect(patterns.has('core')).toBe(true);
      const ids = blocks.map((block) => block.exerciseId);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  test('home program uses only selected abilities and their variants', () => {
    const selected = ['squat', 'pushup', 'pullup'];
    const p = generateProgram(
      profile({
        location: 'home',
        homeAbilities: selected,
        daysPerWeek: 3,
        trainingDays: [0, 2, 4],
        weeks: 4,
      }),
    );
    const allowed = new Set(
      HOME_ABILITIES.filter((ability) => selected.includes(ability.id)).flatMap((ability) => ability.exerciseIds),
    );
    for (const day of workouts(p)) {
      expect(day.template!.blocks.length).toBeGreaterThanOrEqual(3);
      for (const block of day.template!.blocks) {
        if (EXERCISES[block.exerciseId].type === 'cardio') continue;
        expect(allowed.has(block.exerciseId), block.exerciseId).toBe(true);
        expect(EXERCISES[block.exerciseId].location).toContain('home');
      }
    }
  });

  test.each([4, 8, 12] as const)('creates %i weeks with phases', (weeks) => {
    const p = generateProgram(profile({ weeks }));
    expect(p.weeks).toHaveLength(weeks);
    expect(p.weeks[0].phase).toBe('adaptation');
    expect(p.weeks[weeks - 1].phase).toBe('consolidation');
    if (weeks >= 8) expect(p.weeks[3].phase).toBe('deload');
  });

  test('fatloss goal adds a cardio finisher', () => {
    const p = generateProgram(profile({ goal: 'fatloss' }));
    for (const day of workouts(p)) {
      expect(day.template!.finisher?.exerciseId).toBe('treadmill-walk');
    }
  });

  test('strength goal for home adds a bodyweight press finisher', () => {
    const p = generateProgram(profile({ goal: 'strength', location: 'home', homeAbilities: ['pushup'] }));
    for (const day of workouts(p)) {
      expect(day.template!.finisher?.exerciseId).toBe('pushup');
    }
  });

  test('deterministic: same profile yields same exercise ids', () => {
    const a = generateProgram(profile());
    const b = generateProgram(profile());
    const ids = (program: ReturnType<typeof generateProgram>) =>
      program.weeks[0].days.flatMap((day) => day.template?.blocks.map((block) => block.exerciseId) ?? []);
    expect(ids(a)).toEqual(ids(b));
  });
});

describe('phaseForWeek', () => {
  test('adaptation, deloads and consolidation', () => {
    expect(phaseForWeek(0, 8)).toBe('adaptation');
    expect(phaseForWeek(1, 8)).toBe('adaptation');
    expect(phaseForWeek(2, 8)).toBe('progress');
    expect(phaseForWeek(3, 8)).toBe('deload');
    expect(phaseForWeek(7, 8)).toBe('consolidation');
    expect(phaseForWeek(3, 4)).toBe('consolidation');
    expect(phaseForWeek(7, 12)).toBe('deload');
    expect(phaseForWeek(11, 12)).toBe('consolidation');
  });
});
