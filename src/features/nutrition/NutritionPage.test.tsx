import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, test } from 'vitest';
import { useAppStore } from '@/features/store/useAppStore';
import type { Profile } from '@/types';
import { NutritionPage } from './NutritionPage';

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

function renderNutrition() {
  return render(
    <MemoryRouter>
      <NutritionPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  localStorage.clear();
  useAppStore.getState().resetAll();
  useAppStore.getState().saveProfile(profile);
});

describe('NutritionPage', () => {
  test('asks for weight instead of showing invalid numbers', () => {
    renderNutrition();

    expect(screen.getByRole('heading', { name: 'Питание' })).toBeInTheDocument();
    expect(screen.getByLabelText('Вес, кг')).toBeInTheDocument();
    expect(screen.getByText(/Укажи вес от 20 до 300 кг/)).toBeInTheDocument();
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Тарелка питания/ })).toBeInTheDocument();
  });

  test('shows protein and water targets for a known body weight', () => {
    useAppStore.getState().updateBodyWeight(70, monday);
    renderNutrition();

    expect(screen.getByText('84–140 г')).toBeInTheDocument();
    expect(screen.getByText('1,8–2,5 л')).toBeInTheDocument();
    expect(screen.getByText(/1,2–2,0 г на кг веса/)).toBeInTheDocument();
  });

  test('recalculates from a typed weight and links verified sources safely', () => {
    renderNutrition();
    fireEvent.change(screen.getByLabelText('Вес, кг'), { target: { value: '80' } });

    expect(screen.getByText('96–160 г')).toBeInTheDocument();
    expect(screen.getByText('2–2,8 л')).toBeInTheDocument();

    const who = screen.getByRole('link', { name: /WHO/ });
    expect(who).toHaveAttribute('href', 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet');
    expect(who).toHaveAttribute('rel', 'noreferrer');
    expect(screen.getByText(/не медицинская рекомендация/i)).toBeInTheDocument();
  });
});
