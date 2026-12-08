import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import { EXERCISES } from '@/data/exercises';
import type { ExercisePrescription } from '@/types';
import { SetLogger } from './SetLogger';

const pushupPrescription: ExercisePrescription = {
  exerciseId: 'pushup',
  sets: 3,
  repMin: 8,
  repMax: 12,
  restSec: 75,
};

const legPressPrescription: ExercisePrescription = {
  exerciseId: 'leg-press',
  sets: 3,
  repMin: 10,
  repMax: 12,
  restSec: 90,
};

describe('SetLogger', () => {
  test('hides weight for bodyweight exercises and requires reps', () => {
    const onComplete = vi.fn();
    render(
      <SetLogger
        exercise={EXERCISES['pushup']}
        prescription={pushupPrescription}
        setIndex={0}
        onComplete={onComplete}
      />,
    );

    expect(screen.queryByLabelText(/Вес/)).not.toBeInTheDocument();
    const reps = screen.getByLabelText('Повторы');

    fireEvent.change(reps, { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'Подход выполнен' }));
    expect(onComplete).not.toHaveBeenCalled();
    expect(screen.getByText(/Укажи повторы/)).toBeInTheDocument();

    fireEvent.change(reps, { target: { value: '10' } });
    fireEvent.click(screen.getByRole('button', { name: 'Подход выполнен' }));
    fireEvent.click(screen.getByRole('button', { name: 'Подход выполнен' }));

    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith(
      expect.objectContaining({
        exerciseId: 'pushup',
        setIndex: 0,
        reps: 10,
        completed: true,
      }),
    );
  });

  test('logs weight for weighted exercises and shows the previous result', () => {
    const onComplete = vi.fn();
    render(
      <SetLogger
        exercise={EXERCISES['leg-press']}
        prescription={legPressPrescription}
        setIndex={0}
        previous={{ weightKg: 20, reps: 10 }}
        suggestedWeightKg={22.5}
        onComplete={onComplete}
      />,
    );

    expect(screen.getByText(/Прошлый раз/)).toBeInTheDocument();
    const weight = screen.getByLabelText(/Вес/);
    fireEvent.change(weight, { target: { value: '30' } });
    fireEvent.change(screen.getByLabelText('Повторы'), { target: { value: '11' } });
    fireEvent.click(screen.getByRole('button', { name: 'Подход выполнен' }));

    expect(onComplete).toHaveBeenCalledWith(
      expect.objectContaining({ exerciseId: 'leg-press', weightKg: 30, reps: 11, completed: true }),
    );
  });
});
