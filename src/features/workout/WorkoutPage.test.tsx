import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, test } from 'vitest';
import { EXERCISES } from '@/data/exercises';
import { useAppStore } from '@/features/store/useAppStore';
import type { Profile, WorkoutSession } from '@/types';
import { WorkoutPage } from './WorkoutPage';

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

let sessionId = '';

function setup() {
  useAppStore.getState().resetAll();
  useAppStore.getState().generateNewProgram(profile, monday);
  sessionId = useAppStore.getState().startSession(0, 0, monday)!;
}

function currentSession(): WorkoutSession {
  return useAppStore.getState().sessions.find((session) => session.id === sessionId)!;
}

function renderWorkout() {
  return render(
    <MemoryRouter initialEntries={[`/workout/${sessionId}`]}>
      <Routes>
        <Route path="/" element={<div>Главная</div>} />
        <Route path="/workout/:sessionId" element={<WorkoutPage />} />
        <Route path="/workout/:sessionId/summary" element={<div>Итоги тренировки</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  localStorage.clear();
  setup();
});

describe('WorkoutPage', () => {
  test('opens technique with a visual motion diagram', () => {
    renderWorkout();
    fireEvent.click(screen.getByRole('button', { name: 'Начать тренировку' }));

    const firstExercise = EXERCISES[currentSession().template.blocks[0].exerciseId];
    fireEvent.click(screen.getByRole('button', { name: 'Техника' }));

    const sheet = screen.getByRole('dialog', { name: firstExercise.name });
    expect(within(sheet).getByRole('img', { name: /Иллюстрация техники/ })).toBeInTheDocument();
    expect(within(sheet).getByText('Как выполнять')).toBeInTheDocument();
    expect(within(sheet).getByRole('link', { name: /Фото-инструкция ACE/ })).toHaveAttribute(
      'rel',
      'noreferrer',
    );
  });

  test('starts with a warm-up, logs a set and offers rest', () => {
    renderWorkout();

    expect(screen.getByRole('heading', { name: 'Разминка' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Начать тренировку' }));

    const template = currentSession().template;
    const firstExercise = EXERCISES[template.blocks[0].exerciseId];
    expect(screen.getByText(firstExercise.name)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Подход выполнен' }));

    expect(screen.getByRole('dialog', { name: 'Отдых' })).toBeInTheDocument();
    expect(screen.getByText(/Следующее/)).toBeInTheDocument();
    expect(currentSession().entries).toHaveLength(1);
    expect(currentSession().entries[0]).toMatchObject({
      exerciseId: firstExercise.id,
      setIndex: 0,
      completed: true,
    });

    fireEvent.click(screen.getByRole('button', { name: 'Пропустить отдых' }));
    expect(screen.queryByRole('dialog', { name: 'Отдых' })).not.toBeInTheDocument();
    expect(screen.getByText(/Подход 2/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Подход выполнен' }));
    expect(currentSession().entries).toHaveLength(2);
    expect(currentSession().entries[1]).toMatchObject({
      exerciseId: firstExercise.id,
      setIndex: 1,
      completed: true,
    });
  });

  test('does not log the same set twice', () => {
    renderWorkout();
    fireEvent.click(screen.getByRole('button', { name: 'Начать тренировку' }));

    const button = screen.getByRole('button', { name: 'Подход выполнен' });
    fireEvent.click(button);
    fireEvent.click(button);

    expect(currentSession().entries).toHaveLength(1);
  });

  test('finishes after all sets with a feeling and shows the summary', () => {
    const session = currentSession();
    for (const block of session.template.blocks) {
      for (let setIndex = 0; setIndex < block.sets; setIndex += 1) {
        useAppStore.getState().logSet(session.id, {
          exerciseId: block.exerciseId,
          setIndex,
          reps: block.repMin,
          completed: true,
        });
      }
    }

    renderWorkout();

    expect(screen.getByRole('heading', { name: 'Заминка' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Легко' }));
    fireEvent.click(screen.getByRole('button', { name: 'Завершить тренировку' }));

    expect(currentSession().status).toBe('completed');
    expect(currentSession().feeling).toBe('easy');
    expect(screen.getByText('Итоги тренировки')).toBeInTheDocument();
  });

  test('confirms before abandoning an active workout', () => {
    renderWorkout();

    fireEvent.click(screen.getByRole('button', { name: 'Выйти из тренировки' }));
    const dialog = screen.getByRole('dialog', { name: 'Прервать тренировку?' });
    fireEvent.click(screen.getByRole('button', { name: 'Прервать' }));

    expect(screen.getByText('Главная')).toBeInTheDocument();
    expect(currentSession().status).toBe('exited');
    expect(dialog).not.toBeInTheDocument();
  });
});
