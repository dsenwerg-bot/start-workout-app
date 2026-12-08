import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import App from './App';

test('renders the app brand', () => {
  render(<App />);
  expect(screen.getAllByText('СТАРТ').length).toBeGreaterThan(0);
});
