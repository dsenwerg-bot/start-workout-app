import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, test } from 'vitest';
import { useAppStore } from '@/features/store/useAppStore';
import { OnboardingPage } from './OnboardingPage';

function renderOnboarding() {
  return render(
    <MemoryRouter initialEntries={['/onboarding']}>
      <OnboardingPage />
    </MemoryRouter>,
  );
}

function click(name: string | RegExp) {
  fireEvent.click(screen.getByRole('button', { name }));
}

function next() {
  click('Продолжить');
}

beforeEach(() => {
  localStorage.clear();
  useAppStore.getState().resetAll();
});

describe('OnboardingPage', () => {
  test('goal and location are required, name is optional', () => {
    renderOnboarding();

    click('Начать настройку');
    expect(screen.getByRole('heading', { name: 'Как тебя зовут?' })).toBeInTheDocument();
    next();

    expect(screen.getByRole('heading', { name: 'Какая цель?' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Продолжить' })).toBeDisabled();
    click(/Прийти в форму/);
    expect(screen.getByRole('button', { name: 'Продолжить' })).toBeEnabled();
    next();

    expect(screen.getByRole('heading', { name: 'Где будешь тренироваться?' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Продолжить' })).toBeDisabled();
    click(/^Зал/);
    expect(screen.getByRole('button', { name: 'Продолжить' })).toBeEnabled();
  });

  test('gym skips the home abilities step', () => {
    renderOnboarding();
    click('Начать настройку');
    next();
    click(/Прийти в форму/);
    next();
    click(/^Зал/);
    next();

    expect(screen.getByRole('heading', { name: 'Сколько раз в неделю?' })).toBeInTheDocument();
  });

  test('home requires at least one ability', () => {
    renderOnboarding();
    click('Начать настройку');
    next();
    click(/Прийти в форму/);
    next();
    click(/^Дом/);
    next();

    expect(screen.getByRole('heading', { name: 'Что ты можешь делать?' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Продолжить' })).toBeDisabled();
    click(/^Приседания/);
    expect(screen.getByRole('button', { name: 'Продолжить' })).toBeEnabled();
  });

  test('summary reflects choices and creates a home program without auto-added exercises', () => {
    renderOnboarding();
    click('Начать настройку');
    fireEvent.change(screen.getByLabelText('Имя'), { target: { value: 'Аня' } });
    next();

    click(/Похудеть/);
    next();
    click(/^Дом/);
    next();

    click(/^Приседания/);
    click(/^Планка/);
    next();
    click('2 дня');
    next();
    click('12 недель');
    next();

    expect(screen.getByRole('heading', { name: 'Твоя программа' })).toBeInTheDocument();
    expect(screen.getByText(/2 тренировки в неделю/)).toBeInTheDocument();
    expect(screen.getByText(/12 недель/)).toBeInTheDocument();
    expect(screen.getByText(/Дом/)).toBeInTheDocument();

    click('Создать программу');

    const state = useAppStore.getState();
    expect(state.profile?.name).toBe('Аня');
    expect(state.profile?.goal).toBe('fatloss');
    expect(state.profile?.location).toBe('home');
    expect([...(state.profile?.homeAbilities ?? [])].sort()).toEqual(['plank', 'squat']);
    expect(state.program?.weeks).toHaveLength(12);
    for (const week of state.program!.weeks) {
      expect(week.days.filter((day) => day.kind === 'workout')).toHaveLength(2);
    }
    expect(screen.getByRole('heading', { name: 'Программа готова' })).toBeInTheDocument();
  });

  test('base movements are offered but only added after confirmation', () => {
    renderOnboarding();
    click('Начать настройку');
    next();
    click(/Прийти в форму/);
    next();
    click(/^Дом/);
    next();
    click(/^Подтягивания/);

    expect(screen.getByRole('button', { name: /Добавить базовые/ })).toBeInTheDocument();
    click(/Добавить базовые/);

    expect(screen.getByRole('button', { name: 'Приседания' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Отжимания' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Планка' })).toHaveAttribute('aria-pressed', 'true');
  });
});
