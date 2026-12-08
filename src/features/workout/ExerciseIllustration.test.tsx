import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { ExerciseIllustration, hasExerciseIllustration } from './ExerciseIllustration';

describe('ExerciseIllustration', () => {
  test('shows start and motion poses with the real exercise name', () => {
    render(<ExerciseIllustration exerciseId="leg-press" />);

    expect(
      screen.getByRole('img', { name: 'Иллюстрация техники: Жим ногами. Исходное положение и рабочее движение.' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Старт')).toBeInTheDocument();
    expect(screen.getByText('Движение')).toBeInTheDocument();
  });

  test('covers common exercises and skips unsupported ones', () => {
    for (const id of ['lat-pulldown', 'db-bench-press', 'plank', 'db-rdl', 'goblet-squat', 'pushup']) {
      expect(hasExerciseIllustration(id)).toBe(true);
    }
    const view = render(<ExerciseIllustration exerciseId="treadmill-walk" />);
    expect(view.container).toBeEmptyDOMElement();
  });
});
