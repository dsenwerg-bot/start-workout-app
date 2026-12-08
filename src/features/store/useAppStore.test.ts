import { beforeEach, describe, expect, test } from 'vitest';
import type { AppState, Feeling, Profile } from '@/types';
import { useAppStore } from './useAppStore';
import { exportBackup } from '@/lib/validateBackup';
import { validateBackup } from '@/lib/validateBackup';

const monday = new Date(2026, 11, 7, 9, 0, 0);

const profile: Profile = {
  name: 'Тест',
  goal: 'fitness',
  location: 'gym',
  homeAbilities: [],
  daysPerWeek: 3,
  trainingDays: [0, 2, 4],
  weeks: 8,
  createdAt: monday.toISOString(),
};

function startFresh() {
  useAppStore.getState().resetAll();
  useAppStore.getState().saveProfile(profile);
  useAppStore.getState().generateNewProgram(profile, monday);
}

function completeWorkout(weekIndex: number, weekday: number, date: Date, feeling: Feeling = 'ok') {
  const id = useAppStore.getState().startSession(weekIndex, weekday, date);
  expect(id).toBeTruthy();
  useAppStore.getState().finishSession(id!, {
    feeling,
    note: '',
    now: new Date(date.getTime() + 45 * 60 * 1000),
  });
  return id!;
}

function stateSnapshot(state: AppState): AppState {
  return {
    schemaVersion: state.schemaVersion,
    profile: state.profile,
    program: state.program,
    sessions: state.sessions,
    bodyWeights: state.bodyWeights,
    settings: state.settings,
    exerciseWeights: state.exerciseWeights,
  };
}

beforeEach(() => {
  localStorage.clear();
  startFresh();
});

describe('store', () => {
  test('startSession is idempotent while a session is active', () => {
    const first = useAppStore.getState().startSession(0, 0, monday);
    const second = useAppStore.getState().startSession(0, 0, monday);
    expect(first).toBe(second);
    expect(useAppStore.getState().sessions.filter((session) => session.status === 'active')).toHaveLength(1);
  });

  test('logSet replaces the same set instead of duplicating it', () => {
    const id = useAppStore.getState().startSession(0, 0, monday)!;
    const exerciseId = useAppStore.getState().program!.weeks[0].days[0].template!.blocks[0].exerciseId;
    useAppStore.getState().logSet(id, { exerciseId, setIndex: 0, reps: 8, weightKg: 10, completed: true });
    useAppStore.getState().logSet(id, { exerciseId, setIndex: 0, reps: 9, weightKg: 10, completed: true });
    const session = useAppStore.getState().sessions.find((item) => item.id === id)!;
    expect(session.entries).toHaveLength(1);
    expect(session.entries[0].reps).toBe(9);
  });

  test('finishSession is idempotent and does not duplicate history', () => {
    const id = useAppStore.getState().startSession(0, 0, monday)!;
    useAppStore.getState().finishSession(id, { feeling: 'ok', now: new Date(monday.getTime() + 3600_000) });
    const finishedAt = useAppStore.getState().sessions.find((item) => item.id === id)!.finishedAt;
    useAppStore.getState().finishSession(id, {
      feeling: 'hard',
      now: new Date(monday.getTime() + 7200_000),
    });
    const session = useAppStore.getState().sessions.find((item) => item.id === id)!;
    expect(session.status).toBe('completed');
    expect(session.feeling).toBe('ok');
    expect(session.finishedAt).toBe(finishedAt);
    expect(useAppStore.getState().sessions.filter((item) => item.status === 'completed')).toHaveLength(1);
  });

  test('export and import round-trip preserves the data', () => {
    completeWorkout(0, 0, monday);
    const snapshot = stateSnapshot(useAppStore.getState());
    const backup = exportBackup(snapshot);
    const parsed = JSON.parse(JSON.stringify(backup));
    const result = validateBackup(parsed);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    useAppStore.getState().resetAll();
    useAppStore.getState().importBackup(result.data);
    expect(stateSnapshot(useAppStore.getState())).toEqual(snapshot);
  });

  test('invalid import does not destroy current data', () => {
    const before = stateSnapshot(useAppStore.getState());
    const result = validateBackup({ app: 'start', version: 1, data: { profile: null, sessions: 'nope' } });
    expect(result.ok).toBe(false);
    if (!result.ok) useAppStore.getState().importBackup(result.data as never);
    expect(stateSnapshot(useAppStore.getState())).toEqual(before);
  });

  test('body weight replaces the entry for the same day', () => {
    const first = new Date(2026, 11, 8, 10);
    const later = new Date(2026, 11, 8, 20);
    useAppStore.getState().updateBodyWeight(80, first);
    useAppStore.getState().updateBodyWeight(79.5, later);
    expect(useAppStore.getState().bodyWeights.filter((entry) => entry.date === '2026-12-08')).toHaveLength(1);
    expect(useAppStore.getState().bodyWeights.find((entry) => entry.date === '2026-12-08')?.kg).toBe(79.5);
  });

  test('transferWorkout moves a workout only to a rest day', () => {
    useAppStore.getState().transferWorkout(0, 0, 1);
    const week = useAppStore.getState().program!.weeks[0];
    expect(week.days[0].kind).toBe('rest');
    expect(week.days[1].kind).toBe('workout');
    useAppStore.getState().transferWorkout(0, 1, 2);
    expect(useAppStore.getState().program!.weeks[0].days[1].kind).toBe('workout');
  });

  test('setFeeling updates only the requested session', () => {
    const id = useAppStore.getState().startSession(0, 0, monday)!;
    useAppStore.getState().setFeeling(id, 'hard');
    const session = useAppStore.getState().sessions.find((item) => item.id === id)!;
    expect(session.feeling).toBe('hard');
    expect(session.status).toBe('active');
  });

  test('abandonSession keeps the log, closes the session and allows a new one', () => {
    const id = useAppStore.getState().startSession(0, 0, monday)!;
    const exerciseId = useAppStore.getState().program!.weeks[0].days[0].template!.blocks[0].exerciseId;
    useAppStore.getState().logSet(id, { exerciseId, setIndex: 0, reps: 8, weightKg: 10, completed: true });
    useAppStore.getState().abandonSession(id);
    const session = useAppStore.getState().sessions.find((item) => item.id === id)!;
    expect(session.status).toBe('exited');
    expect(session.entries).toHaveLength(1);
    useAppStore.getState().abandonSession(id);
    expect(useAppStore.getState().sessions.find((item) => item.id === id)!.status).toBe('exited');
    const next = useAppStore.getState().startSession(0, 0, monday);
    expect(next).toBeTruthy();
    expect(next).not.toBe(id);
  });
});
