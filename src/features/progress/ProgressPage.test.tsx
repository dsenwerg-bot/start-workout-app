import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, test } from 'vitest';
import { EXERCISES } from '@/data/exercises';
import { useAppStore } from '@/features/store/useAppStore';
import type { Profile } from '@/types';
import { ProgressPage } from './ProgressPage';

const monday = new Date(2026, 11, 7, 9, 0, 0);
const tuesday = new Date(2026, 11, 8, 9, 0, 0);

const profile: Profile = {
  name: 'Аня',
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
  useAppStore.getState().generateNewProgram(profile, monday);
}

function completeMonday() {
  const state = useAppStore.getState();
  const id = state.startSession(0, 0, monday)!;
  const block = useAppStore.getState().program!.weeks[0].days[0].template!.blocks[0];
  useAppStore.getState().logSet(id, {
    exerciseId: block.exerciseId,
    setIndex: 0,
    weightKg: 20,
    reps: 10,
    completed: true,
  });
  useAppStore.getState().finishSession(id, {
    feeling: 'ok',
    now: new Date(monday.getTime() + 45 * 60 * 1000),
  });
  return block.exerciseId;
}

function renderProgress() {
  return render(
    <MemoryRouter>
      <ProgressPage now={tuesday} />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  localStorage.clear();
  setup();
});

describe('ProgressPage', () => {
  test('shows an empty state without drawing empty charts', () => {
    renderProgress();

    expect(screen.getByRole('heading', { name: 'Прогресс' })).toBeInTheDocument();
    expect(screen.getByText('Пока нет тренировок')).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: 'График объёма' })).not.toBeInTheDocument();
    expect(screen.queryByRole('img', { name: 'График веса тела' })).not.toBeInTheDocument();
  });

  test('shows metrics, heatmap, volume and records after a workout', () => {
    const exerciseId = completeMonday();
    renderProgress();

    expect(screen.queryByText('Пока нет тренировок')).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'График объёма' })).toBeInTheDocument();
    expect(screen.getByLabelText('Неделя 1, Понедельник: выполнена')).toBeInTheDocument();
    expect(screen.getByText('Личные рекорды')).toBeInTheDocument();
    expect(screen.getByText(EXERCISES[exerciseId].name)).toBeInTheDocument();
    expect(screen.getByText('Выполнение')).toBeInTheDocument();
  });

  test('logs and removes body weight entries', () => {
    renderProgress();

    fireEvent.change(screen.getByLabelText('Вес, кг'), { target: { value: '78.4' } });
    fireEvent.click(screen.getByRole('button', { name: 'Добавить вес' }));

    expect(useAppStore.getState().bodyWeights).toHaveLength(1);
    expect(screen.getByText('78,4 кг')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Удалить запись/ }));
    expect(useAppStore.getState().bodyWeights).toHaveLength(0);
  });
});
