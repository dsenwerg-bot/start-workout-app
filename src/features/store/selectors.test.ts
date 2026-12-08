import { beforeEach, describe, expect, test } from 'vitest';
import type { Feeling, Profile } from '@/types';
import { useAppStore } from './useAppStore';
import {
  getCurrentWeekIndex,
  selectPRs,
  selectStreak,
  selectToday,
  selectVolumeByWeek,
  selectWeekProgress,
} from './selectors';

const monday = new Date(2026, 11, 7, 9, 0, 0);
const tuesday = new Date(2026, 11, 8, 12, 0, 0);
const wednesday = new Date(2026, 11, 9, 12, 0, 0);
const friday = new Date(2026, 11, 11, 12, 0, 0);

const profile: Profile = {
  goal: 'fitness',
  location: 'gym',
  homeAbilities: [],
  daysPerWeek: 3,
  trainingDays: [0, 2, 4],
  weeks: 8,
  createdAt: monday.toISOString(),
};

function setup() {
  useAppStore.getState().resetAll();
  useAppStore.getState().saveProfile(profile);
  useAppStore.getState().generateNewProgram(profile, monday);
}

function complete(weekday: number, startedAt: Date, feeling: Feeling = 'ok') {
  const id = useAppStore.getState().startSession(0, weekday, startedAt)!;
  const block = useAppStore.getState().program!.weeks[0].days[weekday].template!.blocks[0];
  useAppStore.getState().logSet(id, {
    exerciseId: block.exerciseId,
    setIndex: 0,
    reps: 10,
    weightKg: 20,
    completed: true,
  });
  useAppStore.getState().finishSession(id, {
    feeling,
    now: new Date(startedAt.getTime() + 40 * 60 * 1000),
  });
}

beforeEach(() => {
  localStorage.clear();
  setup();
});

describe('selectToday', () => {
  test('shows the scheduled workout today', () => {
    const view = selectToday(useAppStore.getState(), monday);
    expect(view?.day.kind).toBe('workout');
    expect(view?.day.template?.title).toBeTruthy();
    expect(view?.weekIndex).toBe(0);
  });

  test('on a rest day shows the next workout', () => {
    const view = selectToday(useAppStore.getState(), tuesday);
    expect(view?.day.kind).toBe('rest');
    expect(view?.next?.weekday).toBe(2);
    expect(view?.next?.weekIndex).toBe(0);
  });

  test('returns null without a program', () => {
    useAppStore.getState().resetAll();
    expect(selectToday(useAppStore.getState(), monday)).toBeNull();
  });
});

describe('selectWeekProgress', () => {
  test('counts only completed sessions of the current program week', () => {
    complete(0, monday);
    const progress = selectWeekProgress(useAppStore.getState(), monday);
    expect(progress).toMatchObject({ weekIndex: 0, done: 1, total: 3 });
  });
});

describe('selectStreak', () => {
  test('allows rest days and does not break because today is not done yet', () => {
    complete(0, monday);
    complete(2, wednesday);
    const fridayMorning = new Date(2026, 11, 11, 9, 0, 0);
    expect(selectStreak(useAppStore.getState(), fridayMorning)).toBe(2);
    complete(4, friday);
    expect(selectStreak(useAppStore.getState(), friday)).toBe(3);
  });
});

describe('selectVolumeByWeek', () => {
  test('reports sessions, reps and tonnage for the current week', () => {
    complete(0, monday);
    const buckets = selectVolumeByWeek(useAppStore.getState(), monday);
    const current = buckets[buckets.length - 1];
    expect(current.sessions).toBe(1);
    expect(current.reps).toBe(10);
    expect(current.tonnage).toBe(200);
  });
});

describe('getCurrentWeekIndex', () => {
  test('anchors the program to Monday even when it starts midweek', () => {
    useAppStore.getState().resetAll();
    useAppStore.getState().generateNewProgram(profile, tuesday);

    const program = useAppStore.getState().program!;
    expect(getCurrentWeekIndex(program, tuesday)).toBe(0);
    expect(getCurrentWeekIndex(program, new Date(2026, 11, 14, 9, 0, 0))).toBe(1);
  });

  test('does not count workouts before the start date in the first week', () => {
    useAppStore.getState().resetAll();
    useAppStore.getState().generateNewProgram(profile, tuesday);

    expect(selectWeekProgress(useAppStore.getState(), tuesday)?.total).toBe(2);
  });
});

describe('selectPRs', () => {
  test('keeps the best completed set per exercise', () => {
    const id = useAppStore.getState().startSession(0, 0, monday)!;
    const bench = [
      { exerciseId: 'db-bench-press', setIndex: 0, reps: 8, weightKg: 10, completed: true },
      { exerciseId: 'db-bench-press', setIndex: 1, reps: 6, weightKg: 12.5, completed: true },
      { exerciseId: 'db-bench-press', setIndex: 2, reps: 1, weightKg: 30, completed: false },
      { exerciseId: 'pushup', setIndex: 0, reps: 15, completed: true },
      { exerciseId: 'pushup', setIndex: 1, reps: 20, completed: true },
    ];
    for (const entry of bench) useAppStore.getState().logSet(id, entry);
    useAppStore.getState().finishSession(id, { feeling: 'ok', now: friday });

    const prs = selectPRs(useAppStore.getState());
    expect(prs['db-bench-press']).toMatchObject({ weightKg: 12.5, reps: 6, bodyweight: false });
    expect(prs['pushup']).toMatchObject({ weightKg: 0, reps: 20, bodyweight: true });
  });

  test('ignores weighted sets without a positive weight', () => {
    const id = useAppStore.getState().startSession(0, 0, monday)!;
    useAppStore.getState().logSet(id, {
      exerciseId: 'db-rdl',
      setIndex: 0,
      reps: 10,
      completed: true,
    });
    useAppStore.getState().finishSession(id, { feeling: 'ok', now: friday });

    const prs = selectPRs(useAppStore.getState());
    expect(prs['db-rdl']).toBeUndefined();
  });
});
