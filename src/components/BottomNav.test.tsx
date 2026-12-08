import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, test } from 'vitest';
import { BottomNav } from './BottomNav';

function renderNav() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<div>Главная</div>} />
        <Route path="/nutrition" element={<div>Питание</div>} />
      </Routes>
      <BottomNav />
    </MemoryRouter>,
  );
}

describe('BottomNav', () => {
  test('exposes every main tab including nutrition', () => {
    renderNav();
    const nav = screen.getByRole('navigation', { name: 'Основная навигация' });

    for (const label of ['Сегодня', 'План', 'Прогресс', 'Питание', 'Профиль']) {
      expect(screen.getByRole('link', { name: label })).toBeInTheDocument();
    }
    expect(nav.querySelectorAll('a')).toHaveLength(5);
  });

  test('marks the active tab and follows navigation', () => {
    renderNav();

    expect(screen.getByRole('link', { name: 'Сегодня' })).toHaveAttribute('aria-current', 'page');
    fireEvent.click(screen.getByRole('link', { name: 'Питание' }));
    expect(screen.getByRole('link', { name: 'Питание' })).toHaveAttribute('aria-current', 'page');
  });
});
