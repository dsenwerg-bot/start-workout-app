import { ChevronDown, Moon } from 'lucide-react';
import { useState } from 'react';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { Sheet } from '@/components/Sheet';
import { EXERCISES } from '@/data/exercises';
import { PHASE_HINTS, PHASE_LABELS } from '@/features/program/labels';
import { getCurrentWeekIndex } from '@/features/store/selectors';
import { useAppStore } from '@/features/store/useAppStore';
import { addDays, dayIndex, startOfDay, startOfWeek, WEEKDAY_LONG } from '@/lib/dates';
import type { ExercisePrescription, ProgramDay } from '@/types';

type DayStatus = 'rest' | 'done' | 'today' | 'ahead' | 'before' | 'missed';

const STATUS_META: Record<Exclude<DayStatus, 'rest'>, { label: string; className: string }> = {
  done: { label: 'Выполнено', className: 'bg-success/15 text-success' },
  today: { label: 'Сегодня', className: 'bg-violet/25 text-[#d9d1ff]' },
  ahead: { label: 'Впереди', className: 'bg-white/[0.06] text-muted' },
  before: { label: 'До старта', className: 'bg-white/[0.06] text-ink/70' },
  missed: { label: 'Пропущено', className: 'bg-warning/12 text-warning' },
};

const dayMonth = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' });

function formatDayMonth(date: Date): string {
  return dayMonth.format(date);
}

function formatTarget(block: ExercisePrescription): string {
  const exercise = EXERCISES[block.exerciseId];
  const unit = exercise?.metric === 'seconds' ? 'с' : exercise?.metric === 'minutes' ? 'мин' : 'повт.';
  return `${block.sets} × ${block.repMin}–${block.repMax} ${unit}`;
}

export function PlanPage({ now = new Date() }: { now?: Date }) {
  const state = useAppStore();
  const { program, sessions } = state;

  const [selectedWeek, setSelectedWeek] = useState(() =>
    program ? getCurrentWeekIndex(program, now) : 0,
  );
  const [expandedDay, setExpandedDay] = useState<number | null>(null);
  const [transferFrom, setTransferFrom] = useState<number | null>(null);

  if (!program) return null;

  const safeWeek = Math.min(Math.max(selectedWeek, 0), program.weeks.length - 1);
  const week = program.weeks[safeWeek];
  const currentWeek = getCurrentWeekIndex(program, now);
  const todayWeekday = dayIndex(now);
  const todayStart = startOfDay(now).getTime();
  const createdAt = new Date(program.createdAt);
  const programStart = startOfDay(createdAt).getTime();
  const start = startOfWeek(createdAt);

  const dateFor = (weekday: number) => addDays(start, safeWeek * 7 + weekday);

  const doneDays = new Set(
    sessions
      .filter(
        (session) =>
          session.programId === program.id &&
          session.status === 'completed' &&
          session.weekIndex === safeWeek,
      )
      .map((session) => session.weekday),
  );

  const statusFor = (day: ProgramDay): DayStatus => {
    if (day.kind === 'rest') return 'rest';
    if (doneDays.has(day.weekday)) return 'done';
    if (safeWeek === currentWeek && day.weekday === todayWeekday) return 'today';
    const date = dateFor(day.weekday).getTime();
    if (date < programStart) return 'before';
    if (date < todayStart) return 'missed';
    return 'ahead';
  };

  const freeDays = week.days.filter(
    (day) => day.kind === 'rest' && dateFor(day.weekday).getTime() >= todayStart,
  );

  const selectWeek = (index: number) => {
    setSelectedWeek(index);
    setExpandedDay(null);
    setTransferFrom(null);
  };

  const transfer = (targetWeekday: number) => {
    if (transferFrom === null) return;
    state.transferWorkout(safeWeek, transferFrom, targetWeekday);
    setTransferFrom(null);
    setExpandedDay(null);
  };

  const weeksText = program.weeks.length === 4 ? '4 недели' : `${program.weeks.length} недель`;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="План"
        title="План"
        subtitle={`${weeksText} · ${program.profile.daysPerWeek} тренировки в неделю`}
      />

      <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
        {program.weeks.map((item, index) => {
          const active = index === safeWeek;
          return (
            <button
              key={item.index}
              type="button"
              aria-label={`Неделя ${index + 1}`}
              aria-pressed={active}
              onClick={() => selectWeek(index)}
              className={`tap grid size-11 shrink-0 place-items-center rounded-full border font-display text-sm font-bold transition ${
                active
                  ? 'border-transparent bg-accent-gradient text-white shadow-[0_8px_24px_rgba(94,110,255,0.3)]'
                  : 'border-line bg-white/4 text-muted hover:text-ink'
              }`}
            >
              {index + 1}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="font-display text-lg font-bold">
          Неделя {safeWeek + 1} из {program.weeks.length}
        </p>
        <span className="rounded-full border border-cyan/25 bg-cyan/10 px-3 py-1 text-xs font-semibold text-cyan">
          {PHASE_LABELS[week.phase]}
        </span>
      </div>

      <Card className="p-4">
        <p className="text-xs leading-relaxed text-muted">{PHASE_HINTS[week.phase]}</p>
      </Card>

      <div className="space-y-2.5">
        {week.days.map((day) => {
          const status = statusFor(day);
          const date = dateFor(day.weekday);

          if (day.kind === 'rest' || !day.template) {
            return (
              <Card key={day.weekday} className="flex items-center justify-between gap-3 px-4 py-3.5">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/4 text-muted">
                    <Moon size={16} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{WEEKDAY_LONG[day.weekday]}</p>
                    <p className="truncate text-xs text-muted">
                      {formatDayMonth(date)} · восстановление
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-white/4 px-2.5 py-1 text-[10px] font-semibold text-ink/70">
                  Отдых
                </span>
              </Card>
            );
          }

          const template = day.template;
          const expanded = expandedDay === day.weekday;
          const canTransfer = status === 'today' || status === 'ahead';

          return (
            <Card key={day.weekday} className="overflow-hidden p-0">
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setExpandedDay(expanded ? null : day.weekday)}
                className="tap flex w-full items-center gap-3 px-4 py-4 text-left transition hover:bg-white/[0.02]"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/5 font-display text-sm font-bold">
                  {date.getDate()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-[15px] font-bold">
                      {WEEKDAY_LONG[day.weekday]}
                    </span>
                    <StatusBadge status={status} />
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-muted">
                    {template.title} · ~{template.estimatedMinutes} мин
                  </span>
                </span>
                <ChevronDown
                  size={18}
                  className={`shrink-0 text-muted transition duration-200 ${
                    expanded ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {expanded ? (
                <div className="animate-fade-up space-y-2 border-t border-line px-4 py-3">
                  {template.blocks.map((block, index) => (
                    <div
                      key={`${block.exerciseId}-${index}`}
                      className="flex items-baseline justify-between gap-3"
                    >
                      <span className="text-sm">{EXERCISES[block.exerciseId]?.name}</span>
                      <span className="shrink-0 text-xs tabular-nums text-muted">
                        {formatTarget(block)}
                      </span>
                    </div>
                  ))}
                  {template.finisher ? (
                    <div className="flex items-baseline justify-between gap-3 border-t border-line pt-2">
                      <span className="text-sm">{EXERCISES[template.finisher.exerciseId]?.name}</span>
                      <span className="shrink-0 text-xs text-muted">финишер</span>
                    </div>
                  ) : null}
                </div>
              ) : null}

              <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-2.5">
                <p className="truncate text-[11px] text-muted">{template.focus.join(' · ')}</p>
                {canTransfer ? (
                  <button
                    type="button"
                    onClick={() => setTransferFrom(day.weekday)}
                    aria-label={`Перенести тренировку: ${WEEKDAY_LONG[day.weekday]}`}
                    className="tap shrink-0 text-[11px] font-semibold text-cyan"
                  >
                    Перенести
                  </button>
                ) : null}
              </div>
            </Card>
          );
        })}
      </div>

      <Sheet
        open={transferFrom !== null}
        onClose={() => setTransferFrom(null)}
        title="Перенести тренировку"
      >
        <p className="text-sm leading-relaxed text-muted">
          Выбери свободный день этой недели. Тренировка сохранит упражнения и подходы.
        </p>
        <div className="mt-4 grid gap-2">
          {freeDays.map((day) => (
            <button
              key={day.weekday}
              type="button"
              onClick={() => transfer(day.weekday)}
              className="tap flex min-h-12 items-center justify-between rounded-2xl border border-line bg-white/4 px-4 text-sm transition hover:border-cyan/40"
            >
              <span className="font-semibold">{WEEKDAY_LONG[day.weekday]}</span>
              <span className="text-xs text-muted">{formatDayMonth(dateFor(day.weekday))}</span>
            </button>
          ))}
          {freeDays.length === 0 ? (
            <p className="text-sm text-muted">На этой неделе нет свободных дней.</p>
          ) : null}
        </div>
      </Sheet>
    </div>
  );
}

function StatusBadge({ status }: { status: DayStatus }) {
  if (status === 'rest') return null;
  const meta = STATUS_META[status];
  return (
    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${meta.className}`}>
      {meta.label}
    </span>
  );
}
