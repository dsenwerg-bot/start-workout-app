import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, test } from 'vitest';
import { useAppStore } from '@/features/store/useAppStore';
import type { Profile } from '@/types';
import { TodayPage } from './TodayPage';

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

function renderToday(now: Date) {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<TodayPage now={now} />} />
        <Route path="/workout/:sessionId" element={<div>Экран тренировки</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  localStorage.clear();
  setup();
});

describe('TodayPage', () => {
  test('shows the workout card on a training day and starts a session', () => {
    renderToday(monday);

    expect(screen.getByText('Доброе утро, Аня')).toBeInTheDocument();
    expect(screen.getByText('Всё тело A')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Начать тренировку' }));

    const active = useAppStore.getState().sessions.find((session) => session.status === 'active');
    expect(active).toBeTruthy();
    expect(active?.weekIndex).toBe(0);
    expect(active?.weekday).toBe(0);
    expect(screen.getByText('Экран тренировки')).toBeInTheDocument();
  });

  test('shows recovery and the next workout date on a rest day', () => {
    renderToday(tuesday);

    expect(screen.getByText('День восстановления')).toBeInTheDocument();
    expect(screen.getByText(/Следующая тренировка/)).toBeInTheDocument();
    expect(screen.getByText(/9 декабря/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Начать тренировку' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Открыть план' })).toBeInTheDocument();
  });

  test('offers to resume an active session', () => {
    useAppStore.getState().startSession(0, 0, monday)!;

    renderToday(tuesday);

    expect(screen.getByText('Тренировка в процессе')).toBeInTheDocument();
    expect(screen.getByText('Всё тело A')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Продолжить/ }));

    expect(screen.getByText('Экран тренировки')).toBeInTheDocument();
  });

  test('marks a finished workout instead of offering it again', () => {
    const id = useAppStore.getState().startSession(0, 0, monday)!;
    useAppStore.getState().finishSession(id, {
      feeling: 'ok',
      now: new Date(monday.getTime() + 40 * 60 * 1000),
    });

    renderToday(monday);

    expect(screen.getAllByText(/Выполнено/).length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: 'Начать тренировку' })).not.toBeInTheDocument();
  });
});
