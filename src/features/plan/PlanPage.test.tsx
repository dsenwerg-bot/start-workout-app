import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, test } from 'vitest';
import { EXERCISES } from '@/data/exercises';
import { useAppStore } from '@/features/store/useAppStore';
import type { Profile } from '@/types';
import { PlanPage } from './PlanPage';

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

function renderPlan(now: Date) {
  return render(
    <MemoryRouter>
      <PlanPage now={now} />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  localStorage.clear();
  setup();
});

describe('PlanPage', () => {
  test('shows missed, upcoming and rest days of the current week', () => {
    renderPlan(tuesday);

    expect(screen.getByRole('heading', { name: 'План' })).toBeInTheDocument();
    expect(screen.getByText('Неделя 1 из 8')).toBeInTheDocument();
    expect(screen.getByText('Пропущено')).toBeInTheDocument();
    expect(screen.getAllByText('Впереди').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Отдых').length).toBeGreaterThan(0);
  });

  test('does not mark days before the program start as missed', () => {
    useAppStore.getState().resetAll();
    useAppStore.getState().generateNewProgram(profile, tuesday);

    renderPlan(tuesday);

    expect(screen.queryByText('Пропущено')).not.toBeInTheDocument();
    expect(screen.getByText('До старта')).toBeInTheDocument();
  });

  test('expands a workout to show its exercises', () => {
    const state = useAppStore.getState();
    const template = state.program!.weeks[0].days[0].template!;
    const firstExercise = EXERCISES[template.blocks[0].exerciseId].name;

    renderPlan(monday);
    const dayButton = screen.getByRole('button', { name: /Всё тело A/ });
    fireEvent.click(dayButton);
    expect(screen.getByText(firstExercise)).toBeInTheDocument();
    fireEvent.click(dayButton);
    expect(screen.queryByText(firstExercise)).not.toBeInTheDocument();
  });

  test('switches weeks and clears past statuses', () => {
    renderPlan(tuesday);
    fireEvent.click(screen.getByRole('button', { name: 'Неделя 2' }));

    expect(screen.getByText('Неделя 2 из 8')).toBeInTheDocument();
    expect(screen.queryByText('Пропущено')).not.toBeInTheDocument();
  });

  test('moves an upcoming workout to a free day', () => {
    renderPlan(tuesday);

    fireEvent.click(screen.getByRole('button', { name: 'Перенести тренировку: Среда' }));
    const dialog = screen.getByRole('dialog', { name: 'Перенести тренировку' });
    fireEvent.click(within(dialog).getByRole('button', { name: /Вторник/ }));

    const days = useAppStore.getState().program!.weeks[0].days;
    expect(days[1].kind).toBe('workout');
    expect(days[2].kind).toBe('rest');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
