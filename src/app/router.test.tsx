import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, test } from 'vitest';
import { AppRoutes } from './router';
import { useAppStore } from '@/features/store/useAppStore';
import type { Profile } from '@/types';

const profile: Profile = {
  name: 'Аня',
  goal: 'fitness',
  location: 'gym',
  homeAbilities: [],
  daysPerWeek: 3,
  trainingDays: [0, 2, 4],
  weeks: 8,
  createdAt: new Date(2026, 11, 7, 9, 0, 0).toISOString(),
};

function renderRoutes(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  localStorage.clear();
  useAppStore.getState().resetAll();
});

describe('AppRoutes', () => {
  test('sends a visitor without a profile to onboarding', () => {
    renderRoutes('/nutrition');
    expect(screen.getByRole('button', { name: 'Начать настройку' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Питание' })).not.toBeInTheDocument();
  });

  test('shows protected screens with their tabs when a profile exists', () => {
    useAppStore.getState().generateNewProgram(profile);
    renderRoutes('/nutrition');

    expect(screen.getByRole('heading', { name: 'Питание' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Основная навигация' })).toBeInTheDocument();
  });
});
