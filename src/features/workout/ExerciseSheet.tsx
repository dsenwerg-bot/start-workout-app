import { AlertTriangle, ExternalLink, Info, Lightbulb } from 'lucide-react';
import { MotionDiagram } from '@/components/MotionDiagram';
import { Sheet } from '@/components/Sheet';
import type { Exercise, ExercisePrescription } from '@/types';
import { ExerciseIllustration, hasExerciseIllustration } from './ExerciseIllustration';
import { ExercisePhoto, getExercisePhoto } from './ExercisePhoto';

interface ExerciseSheetProps {
  open: boolean;
  exercise: Exercise | null;
  prescription?: ExercisePrescription;
  onClose: () => void;
}

function repUnit(exercise: Exercise): string {
  if (exercise.metric === 'seconds') return 'сек';
  if (exercise.metric === 'minutes') return 'мин';
  return 'повт.';
}

export function ExerciseSheet({ open, exercise, prescription, onClose }: ExerciseSheetProps) {
  if (!exercise) return null;

  return (
    <Sheet open={open} onClose={onClose} title={exercise.name}>
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="rounded-full border border-line bg-white/4 px-3 py-1.5 text-muted">
            {exercise.primary.join(', ')}
          </span>
          {prescription ? (
            <span className="rounded-full border border-cyan/25 bg-cyan/10 px-3 py-1.5 font-semibold text-cyan">
              {prescription.sets} × {prescription.repMin}–{prescription.repMax} {repUnit(exercise)} ·
              отдых {prescription.restSec} с
            </span>
          ) : null}
        </div>

        {getExercisePhoto(exercise.id) ? (
          <ExercisePhoto exerciseId={exercise.id} />
        ) : hasExerciseIllustration(exercise.id) ? (
          <ExerciseIllustration exerciseId={exercise.id} />
        ) : (
          <MotionDiagram pattern={exercise.pattern} />
        )}

        <a
          href="https://www.acefitness.org/resources/everyone/exercise-library/"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan underline decoration-cyan/30 underline-offset-2"
        >
          Фото-инструкция ACE
          <ExternalLink size={13} />
        </a>

        <section>
          <h3 className="flex items-center gap-2 font-display text-sm font-bold">
            <Info size={16} className="text-cyan" />
            Как выполнять
          </h3>
          <ol className="mt-2 space-y-2">
            {exercise.technique.map((step, index) => (
              <li key={step} className="flex gap-2.5 text-sm leading-relaxed text-muted">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-white/6 text-[10px] font-bold text-ink">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h3 className="flex items-center gap-2 font-display text-sm font-bold">
            <Lightbulb size={16} className="text-warning" />
            Подсказки
          </h3>
          <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-muted">
            {exercise.cues.map((cue) => (
              <li key={cue} className="flex gap-2">
                <span className="text-warning">•</span>
                {cue}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3 className="flex items-center gap-2 font-display text-sm font-bold">
            <AlertTriangle size={16} className="text-danger" />
            Частые ошибки
          </h3>
          <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-muted">
            {exercise.mistakes.map((mistake) => (
              <li key={mistake} className="flex gap-2">
                <span className="text-danger">•</span>
                {mistake}
              </li>
            ))}
          </ul>
        </section>

        {exercise.easierId || exercise.harderId ? (
          <p className="rounded-2xl border border-line bg-white/4 p-3.5 text-xs leading-relaxed text-muted">
            Если движение даётся тяжело — сделай меньше повторов или выбери более простой вариант.
            Боль — сигнал остановиться.
          </p>
        ) : null}

        <button
          type="button"
          onClick={onClose}
          className="tap min-h-12 w-full rounded-2xl bg-white/8 text-sm font-semibold text-ink transition hover:bg-white/12"
        >
          Понятно
        </button>
      </div>
    </Sheet>
  );
}
