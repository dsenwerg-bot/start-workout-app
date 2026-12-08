import { Check, Clock3, Layers3 } from 'lucide-react';
import { Card } from '@/components/Card';
import { GradientButton } from '@/components/GradientButton';
import { PHASE_LABELS } from '@/features/program/labels';
import type { ProgramPhase, WorkoutTemplate } from '@/types';

interface WorkoutCardProps {
  template: WorkoutTemplate;
  weekIndex: number;
  phase: ProgramPhase;
  completed?: boolean;
  onStart?: () => void;
}

export function WorkoutCard({
  template,
  weekIndex,
  phase,
  completed = false,
  onStart,
}: WorkoutCardProps) {
  const sets = template.blocks.reduce((total, block) => total + block.sets, 0);

  return (
    <Card className="relative overflow-hidden p-5">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-14 size-40 rounded-full bg-violet/25 blur-3xl"
      />
      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
            Неделя {weekIndex + 1} · {PHASE_LABELS[phase]}
          </p>
          {completed ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2.5 py-1 text-[11px] font-semibold text-success">
              <Check size={12} strokeWidth={3} />
              Выполнено
            </span>
          ) : null}
        </div>

        <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight">
          {template.title}
        </h2>

        <div className="mt-2 flex flex-wrap gap-1.5">
          {template.focus.slice(0, 3).map((item) => (
            <span
              key={item}
              className="rounded-full border border-line bg-white/4 px-2.5 py-1 text-[11px] text-muted"
            >
              {item}
            </span>
          ))}
        </div>

        <div className="mt-5 flex items-center gap-4 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Clock3 size={15} />
            ~{template.estimatedMinutes} мин
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Layers3 size={15} />
            {template.blocks.length} упражнений · {sets} подходов
          </span>
        </div>

        {!completed && onStart ? (
          <div className="mt-5">
            <GradientButton onClick={onStart}>Начать тренировку</GradientButton>
          </div>
        ) : null}
      </div>
    </Card>
  );
}
