import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, test } from 'vitest';
import { useAppStore } from '@/features/store/useAppStore';
import type { Profile } from '@/types';
import { WorkoutSummaryPage } from './WorkoutSummaryPage';

const monday = new Date(2026, 11, 7, 9, 0, 0);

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

function completedSession() {
  const id = useAppStore.getState().startSession(0, 0, monday)!;
  const block = useAppStore.getState().program!.weeks[0].days[0].template!.blocks[0];
  useAppStore.getState().logSet(id, {
    exerciseId: block.exerciseId,
    setIndex: 0,
    weightKg: 40,
    reps: 10,
    completed: true,
  });
  useAppStore.getState().finishSession(id, {
    feeling: 'easy',
    note: 'Колено не беспокоило',
    now: new Date(monday.getTime() + 40 * 60 * 1000),
  });
  return id;
}

function renderSummary(sessionId: string) {
  return render(
    <MemoryRouter initialEntries={[`/workout/${sessionId}/summary`]}>
      <Routes>
        <Route path="/workout/:sessionId/summary" element={<WorkoutSummaryPage />} />
        <Route path="/" element={<div>Главная</div>} />
        <Route path="/progress" element={<div>Экран прогресса</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  localStorage.clear();
  setup();
});

describe('WorkoutSummaryPage', () => {
  test('shows the result, feeling, note and links onward', () => {
    const id = completedSession();
    renderSummary(id);

    expect(screen.getByRole('heading', { name: 'Тренировка завершена' })).toBeInTheDocument();
    expect(screen.getByText('Легко')).toBeInTheDocument();
    expect(screen.getByText('Колено не беспокоило')).toBeInTheDocument();
    expect(screen.getByText('400 кг')).toBeInTheDocument();
    expect(screen.getByText(/В следующий раз добавим немного веса/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /Посмотреть прогресс/ }));
    expect(screen.getByText('Экран прогресса')).toBeInTheDocument();
  });

  test('returns to the main screen', () => {
    const id = completedSession();
    renderSummary(id);

    fireEvent.click(screen.getByRole('button', { name: 'На главную' }));
    expect(screen.getByText('Главная')).toBeInTheDocument();
  });
});
