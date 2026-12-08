import type { ReactNode } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  Dumbbell,
  Layers3,
  Scale,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Card } from '@/components/Card';
import { GradientButton } from '@/components/GradientButton';
import { EXERCISES } from '@/data/exercises';
import { useAppStore } from '@/features/store/useAppStore';
import { exerciseWord } from '@/lib/plural';
import type { Feeling } from '@/types';

const FEELING_META: Record<Feeling, { label: string; hint: string }> = {
  easy: {
    label: 'Легко',
    hint: 'В следующий раз добавим немного веса или повторов.',
  },
  ok: {
    label: 'Нормально',
    hint: 'Оставим нагрузку и закрепим технику.',
  },
  hard: {
    label: 'Тяжело',
    hint: 'Следующая тренировка будет чуть легче — восстановление важнее.',
  },
};

function formatDuration(seconds?: number): string {
  if (seconds == null || !Number.isFinite(seconds)) return '—';
  const safe = Math.max(0, Math.round(seconds));
  const minutes = Math.round(safe / 60);
  if (minutes < 60) return `${minutes} мин`;
  return `${Math.floor(minutes / 60)} ч ${minutes % 60} мин`;
}

const dateFormat = new Intl.DateTimeFormat('ru-RU', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const value = dateFormat.format(date);
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function WorkoutSummaryPage() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const session = useAppStore((state) => state.sessions.find((item) => item.id === sessionId));

  if (!session) {
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center px-6 text-center">
        <Trophy size={32} className="text-muted" />
        <h1 className="mt-4 font-display text-2xl font-extrabold">Итоги не найдены</h1>
        <p className="mt-2 text-sm text-muted">Тренировка не сохранилась на этом устройстве.</p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="tap mt-6 min-h-12 rounded-2xl bg-white/8 px-6 text-sm font-semibold"
        >
          На главную
        </button>
      </div>
    );
  }

  if (session.status === 'active') {
    return <Navigate to={`/workout/${session.id}`} replace />;
  }

  if (session.status === 'exited') {
    return <Navigate to="/" replace />;
  }

  const doneEntries = session.entries.filter((entry) => entry.completed);
  const tonnage = doneEntries.reduce(
    (total, entry) => total + (entry.weightKg ?? 0) * entry.reps,
    0,
  );
  const feeling = session.feeling ? FEELING_META[session.feeling] : null;
  const duration =
    session.durationSec ??
    (session.finishedAt
      ? Math.max(
          0,
          Math.round(
            (new Date(session.finishedAt).getTime() - new Date(session.startedAt).getTime()) / 1000,
          ),
        )
      : undefined);

  const groups = session.template.blocks.map((block) => {
    const entries = doneEntries
      .filter((entry) => entry.exerciseId === block.exerciseId)
      .sort((a, b) => a.setIndex - b.setIndex);
    const best = entries.reduce<(typeof entries)[number] | undefined>(
      (current, entry) =>
        !current ||
        (entry.weightKg ?? 0) > (current.weightKg ?? 0) ||
        ((entry.weightKg ?? 0) === (current.weightKg ?? 0) && entry.reps > current.reps)
          ? entry
          : current,
      undefined,
    );
    return { block, entries, best, exercise: EXERCISES[block.exerciseId] };
  });
  const trainedCount = groups.filter((group) => group.entries.length > 0).length;

  return (
    <div className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 size-96 -translate-x-1/2 rounded-full bg-cyan/12 blur-3xl"
      />

      <main className="animate-fade-up relative z-10 flex-1 px-5 pb-8 pt-[calc(env(safe-area-inset-top,0px)+2rem)]">
        <div className="grid size-16 place-items-center rounded-full bg-accent-gradient text-white shadow-[0_18px_50px_rgba(53,224,208,0.32)]">
          <Check size={30} strokeWidth={2.5} />
        </div>

        <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.24em] text-muted">
          {session.template.title}
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold leading-tight tracking-tight">
          Тренировка завершена
        </h1>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
          <CalendarDays size={15} />
          {formatDate(session.finishedAt ?? session.startedAt)}
        </p>

        <div className="mt-6 grid grid-cols-3 gap-2">
          <SummaryStat icon={<Clock3 size={15} />} label="Время" value={formatDuration(duration)} />
          <SummaryStat
            icon={<Layers3 size={15} />}
            label="Подходы"
            value={String(doneEntries.length)}
          />
          <SummaryStat
            icon={<Scale size={15} />}
            label="Тоннаж"
            value={tonnage > 0 ? `${Math.round(tonnage)} кг` : '—'}
          />
        </div>

        {feeling ? (
          <Card className="mt-4 border border-cyan/20 bg-cyan/[0.06] p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
                Самочувствие
              </p>
              <span className="rounded-full bg-cyan/15 px-3 py-1 text-xs font-semibold text-cyan">
                {feeling.label}
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted">{feeling.hint}</p>
          </Card>
        ) : null}

        <Card className="mt-4 overflow-hidden p-0">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              Что сделано
            </p>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted">
              <Dumbbell size={13} />
              {trainedCount} {exerciseWord(trainedCount)}
            </span>
          </div>
          <div className="divide-y divide-line border-t border-line">
            {groups.map((group) => (
              <div key={group.block.exerciseId} className="px-4 py-3">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-sm font-semibold">
                    {group.exercise?.name ?? group.block.exerciseId}
                  </p>
                  <p className="shrink-0 text-xs text-muted">
                    {group.entries.length} из {group.block.sets} подходов
                  </p>
                </div>
                {group.best ? (
                  <p className="mt-0.5 text-xs text-muted">
                    Лучший подход:{' '}
                    <span className="font-semibold text-ink">
                      {group.best.weightKg != null ? `${group.best.weightKg} кг × ` : ''}
                      {group.best.reps}{' '}
                      {group.exercise?.metric === 'seconds' ? 'сек' : 'повт.'}
                    </span>
                  </p>
                ) : (
                  <p className="mt-0.5 text-xs text-muted">Упражнение пропущено</p>
                )}
              </div>
            ))}
          </div>
        </Card>

        {session.note ? (
          <Card className="mt-4 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              Заметка
            </p>
            <p className="mt-1.5 text-sm leading-relaxed">{session.note}</p>
          </Card>
        ) : null}

        <p className="mt-5 flex items-start gap-2 px-1 text-[11px] leading-relaxed text-muted">
          <ShieldCheck size={15} className="mt-0.5 shrink-0 text-cyan/70" />
          Если после тренировки болит сустав или боль не проходит — отдохни и обратись к врачу.
          Мышцы могут быть уставшими, но не травмированными.
        </p>
      </main>

      <footer className="relative z-10 space-y-2.5 px-5 pb-[calc(env(safe-area-inset-bottom,0px)+1.25rem)] pt-2">
        <GradientButton onClick={() => navigate('/')}>На главную</GradientButton>
        <Link
          to="/progress"
          className="tap flex min-h-12 items-center justify-between rounded-2xl border border-line bg-white/4 px-4 text-sm font-semibold text-ink transition hover:border-white/20"
        >
          Посмотреть прогресс
          <ArrowRight size={17} className="text-muted" />
        </Link>
      </footer>
    </div>
  );
}

function SummaryStat({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-line bg-white/3 px-2 py-3 text-center">
      <span className="mx-auto grid size-7 place-items-center rounded-lg bg-white/6 text-muted">
        {icon}
      </span>
      <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted">
        {label}
      </p>
      <p className="mt-0.5 font-display text-sm font-extrabold leading-tight">{value}</p>
    </div>
  );
}
