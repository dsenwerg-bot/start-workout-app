import { Fragment } from 'react';
import { addDays, startOfDay, startOfWeek, WEEKDAY_LONG, WEEKDAY_SHORT } from '@/lib/dates';
import type { Program, WorkoutSession } from '@/types';

interface HeatmapProps {
  program: Program;
  sessions: WorkoutSession[];
  now: Date;
}

type CellStatus = 'done' | 'missed' | 'future' | 'rest';

export function Heatmap({ program, sessions, now }: HeatmapProps) {
  const weeks = program.weeks.slice(0, 12);
  const createdAt = new Date(program.createdAt);
  const start = startOfWeek(createdAt);
  const programStart = startOfDay(createdAt).getTime();
  const today = startOfDay(now).getTime();
  const completed = new Set(
    sessions
      .filter((session) => session.programId === program.id && session.status === 'completed')
      .map((session) => `${session.weekIndex}:${session.weekday}`),
  );

  return (
    <div>
      <div
        className="grid gap-1"
        style={{ gridTemplateColumns: `1.5rem repeat(${weeks.length}, minmax(0, 1fr))` }}
      >
        <span aria-hidden="true" />
        {weeks.map((week) => (
          <span
            key={week.index}
            className="text-center text-[9px] font-semibold text-muted"
            aria-hidden="true"
          >
            {week.index + 1}
          </span>
        ))}

        {WEEKDAY_SHORT.map((label, weekday) => (
          <Fragment key={label}>
            <span className="pr-1 text-[9px] font-semibold uppercase leading-none text-muted">
              {label}
            </span>
            {weeks.map((week) => {
              const day = week.days[weekday];
              const date = addDays(start, week.index * 7 + weekday);
              const isToday = date.getTime() === today;
              let status: CellStatus = 'rest';

              if (day.kind === 'workout') {
                if (completed.has(`${week.index}:${weekday}`)) status = 'done';
                else if (date.getTime() < programStart) status = 'rest';
                else if (date.getTime() < today) status = 'missed';
                else status = 'future';
              }

              const className =
                status === 'done'
                  ? 'bg-cyan'
                  : status === 'missed'
                    ? 'bg-danger/25'
                    : status === 'future'
                      ? 'bg-white/[0.07]'
                      : 'bg-white/[0.025]';

              return (
                <span
                  key={week.index}
                  role={status === 'rest' ? undefined : 'img'}
                  aria-label={
                    status === 'rest'
                      ? undefined
                      : `Неделя ${week.index + 1}, ${WEEKDAY_LONG[weekday]}: ${
                          status === 'done'
                            ? 'выполнена'
                            : status === 'missed'
                              ? 'пропущена'
                              : 'запланирована'
                        }`
                  }
                  className={`aspect-square rounded-[5px] ${className} ${
                    isToday ? 'ring-1 ring-cyan/70' : ''
                  }`}
                />
              );
            })}
          </Fragment>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3 text-[10px] text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-[3px] bg-cyan" />
          Выполнено
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-[3px] bg-danger/25" />
          Пропущено
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-[3px] bg-white/[0.09]" />
          Впереди
        </span>
      </div>
    </div>
  );
}
