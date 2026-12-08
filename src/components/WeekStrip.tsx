import { Check } from 'lucide-react';
import { addDays, dayIndex, startOfDay, startOfWeek, WEEKDAY_SHORT } from '@/lib/dates';
import type { Program, WorkoutSession } from '@/types';

interface WeekStripProps {
  program: Program;
  weekIndex: number;
  now: Date;
  sessions: WorkoutSession[];
}

export function WeekStrip({ program, weekIndex, now, sessions }: WeekStripProps) {
  const week = program.weeks[weekIndex];
  if (!week) return null;

  const start = startOfWeek(new Date(program.createdAt));
  const todayWeekday = dayIndex(now);
  const currentWeek = Math.min(
    Math.max(Math.floor((startOfDay(now).getTime() - startOfDay(start).getTime()) / 604_800_000), 0),
    program.weeks.length - 1,
  );
  const done = new Set(
    sessions
      .filter(
        (session) =>
          session.programId === program.id &&
          session.status === 'completed' &&
          session.weekIndex === weekIndex,
      )
      .map((session) => session.weekday),
  );

  return (
    <div className="grid grid-cols-7 gap-1.5" aria-label="Дни недели">
      {week.days.map((day) => {
        const date = addDays(start, weekIndex * 7 + day.weekday);
        const isToday = weekIndex === currentWeek && day.weekday === todayWeekday;
        const isDone = done.has(day.weekday);

        return (
          <div key={day.weekday} className="flex flex-col items-center gap-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-muted">
              {WEEKDAY_SHORT[day.weekday]}
            </span>
            <div
              className={`grid size-9 place-items-center rounded-xl text-xs font-bold transition ${
                isToday
                  ? 'bg-accent-gradient text-white shadow-[0_6px_18px_rgba(94,110,255,0.35)]'
                  : isDone
                    ? 'bg-cyan/12 text-cyan'
                    : day.kind === 'workout'
                      ? 'bg-white/6 text-ink'
                      : 'bg-white/3 text-muted'
              }`}
              aria-current={isToday ? 'date' : undefined}
            >
              {isDone ? <Check size={14} strokeWidth={3} /> : date.getDate()}
            </div>
            <span
              className={`size-1 rounded-full ${
                day.kind === 'workout' ? (isDone ? 'bg-cyan' : 'bg-white/30') : 'bg-transparent'
              }`}
            />
          </div>
        );
      })}
    </div>
  );
}
