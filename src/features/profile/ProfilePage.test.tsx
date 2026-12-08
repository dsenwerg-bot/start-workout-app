import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, test } from 'vitest';
import { useAppStore } from '@/features/store/useAppStore';
import { exportBackup } from '@/lib/validateBackup';
import type { AppState, Profile } from '@/types';
import { ProfilePage } from './ProfilePage';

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

function renderProfile() {
  return render(
    <MemoryRouter initialEntries={['/profile']}>
      <Routes>
        <Route path="/profile" element={<ProfilePage now={monday} />} />
        <Route path="/onboarding" element={<div>Онбординг</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

function currentState(): AppState {
  const state = useAppStore.getState();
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
  setup();
});

describe('ProfilePage', () => {
  test('shows the program summary and toggles settings', () => {
    renderProfile();

    expect(screen.getByRole('heading', { name: 'Аня' })).toBeInTheDocument();
    expect(screen.getByText('Прийти в форму · Зал')).toBeInTheDocument();
    expect(screen.getByText('Пн, Ср, Пт')).toBeInTheDocument();
    expect(screen.getByText('0 тренировок')).toBeInTheDocument();
    expect(screen.getByText('Неделя 1 из 8')).toBeInTheDocument();

    const sound = screen.getByRole('switch', { name: /Звук/ });
    expect(sound).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(sound);
    expect(sound).toHaveAttribute('aria-checked', 'false');
    expect(useAppStore.getState().settings.sound).toBe(false);

    const vibration = screen.getByRole('switch', { name: /Вибрация/ });
    fireEvent.click(vibration);
    expect(useAppStore.getState().settings.vibration).toBe(false);
  });

  test('restarts onboarding after confirmation but keeps history', () => {
    useAppStore.getState().updateBodyWeight(78.4, monday);

    renderProfile();
    fireEvent.click(screen.getByRole('button', { name: /Изменить программу/ }));
    expect(screen.getByRole('dialog', { name: 'Изменить программу' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Настроить заново/ }));

    expect(useAppStore.getState().profile).toBeNull();
    expect(useAppStore.getState().program).toBeNull();
    expect(useAppStore.getState().bodyWeights).toHaveLength(1);
    expect(screen.getByText('Онбординг')).toBeInTheDocument();
  });

  test('resets all data only after confirmation', () => {
    renderProfile();

    fireEvent.click(screen.getByRole('button', { name: 'Сбросить все данные' }));
    expect(screen.getByRole('dialog', { name: 'Сбросить всё?' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Удалить все данные' }));

    const state = useAppStore.getState();
    expect(state.profile).toBeNull();
    expect(state.program).toBeNull();
    expect(state.sessions).toHaveLength(0);
    expect(screen.getByText('Онбординг')).toBeInTheDocument();
  });

  test('reports invalid backup JSON and restores a valid one', () => {
    renderProfile();
    fireEvent.click(screen.getByRole('button', { name: 'Вставить JSON вручную' }));
    fireEvent.change(screen.getByLabelText('JSON резервной копии'), {
      target: { value: 'не json' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Импортировать' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Не удалось прочитать JSON');

    fireEvent.change(screen.getByLabelText('JSON резервной копии'), {
      target: { value: JSON.stringify(exportBackup(currentState())) },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Импортировать' }));

    expect(screen.getByText('Данные восстановлены из резервной копии')).toBeInTheDocument();
    expect(useAppStore.getState().program).not.toBeNull();
  });
});
