import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { EXERCISES } from '@/data/exercises';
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

  test('covers every exercise via patterns and skips unknown ids', () => {
    for (const id of ['lat-pulldown', 'db-bench-press', 'plank', 'db-rdl', 'goblet-squat', 'pushup', 'treadmill-walk', 'db-curl']) {
      expect(hasExerciseIllustration(id)).toBe(true);
    }
    expect(hasExerciseIllustration('not-a-real-exercise')).toBe(false);
    const view = render(<ExerciseIllustration exerciseId="not-a-real-exercise" />);
    expect(view.container).toBeEmptyDOMElement();
  });

  test('renders a labelled illustration for a cardio exercise', () => {
    render(<ExerciseIllustration exerciseId="treadmill-walk" />);
    expect(screen.getByRole('img', { name: /Иллюстрация техники/ })).toBeInTheDocument();
  });

  test('shows equipment in both the start and motion panels', () => {
    const { container } = render(<ExerciseIllustration exerciseId="leg-press" />);
    const panels = container.querySelectorAll('[data-illustration-pose]');

    expect(panels).toHaveLength(2);
    for (const panel of panels) {
      expect(panel.querySelectorAll('[data-equipment]').length).toBeGreaterThan(0);
    }
  });

  test('provides an illustration mapping for every exercise in the catalogue', () => {
    for (const exercise of Object.values(EXERCISES)) {
      expect(hasExerciseIllustration(exercise.id)).toBe(true);
    }
  });
});
