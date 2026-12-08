import { Minus, Plus } from 'lucide-react';
import { useRef, useState } from 'react';
import { GradientButton } from '@/components/GradientButton';
import type { Exercise, ExercisePrescription, SetEntry } from '@/types';

interface PreviousResult {
  weightKg?: number;
  reps?: number;
}

interface SetLoggerProps {
  exercise: Exercise;
  prescription: ExercisePrescription;
  setIndex: number;
  previous?: PreviousResult;
  suggestedWeightKg?: number;
  suggestedReps?: number;
  onComplete: (entry: SetEntry) => void;
}

export function SetLogger({
  exercise,
  prescription,
  setIndex,
  previous,
  suggestedWeightKg,
  suggestedReps,
  onComplete,
}: SetLoggerProps) {
  const showWeight =
    !exercise.isBodyweight && exercise.metric === undefined && !exercise.equipment.includes('band');
  const repLabel =
    exercise.metric === 'seconds' ? 'Секунды' : exercise.metric === 'minutes' ? 'Минуты' : 'Повторы';
  const step = exercise.weightIncrementKg ?? 2.5;

  const [weight, setWeight] = useState<string>(
    suggestedWeightKg != null
      ? String(suggestedWeightKg)
      : previous?.weightKg != null
        ? String(previous.weightKg)
        : '',
  );
  const [reps, setReps] = useState<string>(
    String(suggestedReps ?? previous?.reps ?? prescription.repMin),
  );
  const [error, setError] = useState('');
  const submitted = useRef(false);

  const adjustWeight = (delta: number) => {
    const current = Number(weight) || 0;
    setWeight(String(Math.max(0, Math.round((current + delta) * 2) / 2)));
  };

  const adjustReps = (delta: number) => {
    const current = Number(reps) || 0;
    setReps(String(Math.max(1, current + delta)));
  };

  const submit = () => {
    if (submitted.current) return;
    const repsValue = Number(reps);
    if (!Number.isFinite(repsValue) || repsValue <= 0) {
      setError('Укажи повторы — хотя бы одно повторение.');
      return;
    }
    let weightValue: number | undefined;
    if (showWeight && weight.trim() !== '') {
      const parsed = Number(weight);
      if (!Number.isFinite(parsed) || parsed < 0) {
        setError('Проверь вес.');
        return;
      }
      weightValue = parsed;
    }

    setError('');
    submitted.current = true;
    onComplete({
      exerciseId: exercise.id,
      setIndex,
      reps: Math.round(repsValue),
      ...(weightValue != null ? { weightKg: weightValue } : {}),
      completed: true,
    });
  };

  return (
    <div className="space-y-3">
      {previous ? (
        <p className="text-xs text-muted">
          Прошлый раз:{' '}
          <span className="font-semibold text-ink">
            {previous.weightKg != null ? `${previous.weightKg} кг × ` : ''}
            {previous.reps ?? prescription.repMin} {exercise.metric === 'seconds' ? 'с' : 'повт.'}
          </span>
        </p>
      ) : (
        <p className="text-xs text-muted">Первый раз — начни с комфортного веса и техники.</p>
      )}

      <div className={`grid gap-2.5 ${showWeight ? 'grid-cols-2' : 'grid-cols-1'}`}>
        {showWeight ? (
          <div>
            <label
              htmlFor="set-weight"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted"
            >
              Вес, кг
            </label>
            <div className="flex items-center rounded-2xl border border-line bg-white/4">
              <button
                type="button"
                aria-label="Меньше вес"
                onClick={() => adjustWeight(-step)}
                className="tap grid w-11 shrink-0 place-items-center text-muted transition hover:text-ink"
              >
                <Minus size={16} />
              </button>
              <input
                id="set-weight"
                type="number"
                inputMode="decimal"
                min={0}
                step={step}
                value={weight}
                onChange={(event) => setWeight(event.target.value)}
                placeholder="—"
                className="min-w-0 flex-1 bg-transparent py-3 text-center font-display text-lg font-bold tabular-nums outline-none"
              />
              <button
                type="button"
                aria-label="Больше вес"
                onClick={() => adjustWeight(step)}
                className="tap grid w-11 shrink-0 place-items-center text-muted transition hover:text-ink"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>
        ) : null}

        <div>
          <label
            htmlFor="set-reps"
            className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted"
          >
            {repLabel}
          </label>
          <div className="flex items-center rounded-2xl border border-line bg-white/4">
            <button
              type="button"
              aria-label="Меньше повторов"
              onClick={() => adjustReps(-1)}
              className="tap grid w-11 shrink-0 place-items-center text-muted transition hover:text-ink"
            >
              <Minus size={16} />
            </button>
            <input
              id="set-reps"
              type="number"
              inputMode="numeric"
              min={1}
              value={reps}
              onChange={(event) => setReps(event.target.value)}
              className="min-w-0 flex-1 bg-transparent py-3 text-center font-display text-lg font-bold tabular-nums outline-none"
            />
            <button
              type="button"
              aria-label="Больше повторов"
              onClick={() => adjustReps(1)}
              className="tap grid w-11 shrink-0 place-items-center text-muted transition hover:text-ink"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>
      </div>

      <p className="text-center text-[11px] text-muted">
        Цель: {prescription.repMin}–{prescription.repMax}{' '}
        {exercise.metric === 'seconds' ? 'секунд' : 'повторений'}
      </p>

      {error ? <p className="text-center text-xs font-medium text-danger">{error}</p> : null}

      <GradientButton onClick={submit}>Подход выполнен</GradientButton>
    </div>
  );
}
