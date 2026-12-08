import { ArrowRight, Flame, Moon, ShieldCheck, Trophy, User } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { ProgressRing } from '@/components/ProgressRing';
import { WeekStrip } from '@/components/WeekStrip';
import { WorkoutCard } from '@/components/WorkoutCard';
import {
  selectStreak,
  selectToday,
  selectWeekProgress,
} from '@/features/store/selectors';
import { useAppStore } from '@/features/store/useAppStore';
import { addDays, dayIndex, startOfWeek, WEEKDAY_LONG } from '@/lib/dates';
import { workoutWord } from '@/lib/plural';
import type { Program } from '@/types';

const longDate = new Intl.DateTimeFormat('ru-RU', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

function formatLongDate(date: Date): string {
  const value = longDate.format(date);
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function programDate(program: Program, weekIndex: number, weekday: number): Date {
  return addDays(startOfWeek(new Date(program.createdAt)), weekIndex * 7 + weekday);
}

function greeting(now: Date, name?: string): string {
  const hour = now.getHours();
  const base = hour < 12 ? 'Доброе утро' : hour < 18 ? 'Добрый день' : 'Добрый вечер';
  return name ? `${base}, ${name}` : base;
}

export function TodayPage({ now = new Date() }: { now?: Date }) {
  const state = useAppStore();
  const navigate = useNavigate();
  const { profile, program } = state;

  if (!profile || !program) return null;

  const view = selectToday(state, now);
  if (!view) return null;

  const progress = selectWeekProgress(state, now);
  const streak = selectStreak(state, now);
  const weekday = dayIndex(now);
  const week = program.weeks[view.weekIndex];
  const doneToday = state.sessions.some(
    (session) =>
      session.programId === program.id &&
      session.weekIndex === view.weekIndex &&
      session.weekday === weekday &&
      session.status === 'completed',
  );
  const totalDone = state.sessions.filter(
    (session) => session.programId === program.id && session.status === 'completed',
  ).length;
  const activeSession = state.sessions.find((session) => session.status === 'active');
  const ratio = progress && progress.total > 0 ? progress.done / progress.total : 0;

  const start = () => {
    const sessionId = state.startSession(view.weekIndex, weekday, now);
    if (sessionId) navigate(`/workout/${sessionId}`);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Сегодня"
        title={greeting(now, profile.name)}
        subtitle={formatLongDate(now)}
        action={
          <div className="grid size-12 shrink-0 place-items-center rounded-2xl border border-line bg-white/5 font-display text-lg font-extrabold text-cyan">
            {profile.name?.trim() ? profile.name.trim().charAt(0).toUpperCase() : <User size={20} />}
          </div>
        }
      />

      <Card className="flex items-center justify-between gap-4 p-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
            Прогресс недели
          </p>
          <p className="mt-1 font-display text-lg font-bold">
            {progress?.done ?? 0} из {progress?.total ?? 0} тренировок
          </p>
          <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted">
            <Flame size={14} className="text-warning" />
            Серия: {streak} {workoutWord(streak)} подряд
          </p>
        </div>
        <ProgressRing value={ratio} size={72} stroke={7}>
          <span className="font-display text-sm font-extrabold">
            {progress?.done ?? 0}/{progress?.total ?? 0}
          </span>
        </ProgressRing>
      </Card>

      {activeSession ? (
        <Card className="flex items-center justify-between gap-3 border border-cyan/25 bg-cyan/[0.06] p-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan">
              Тренировка в процессе
            </p>
            <p className="mt-1 truncate font-display text-[15px] font-bold">
              {activeSession.template.title}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate(`/workout/${activeSession.id}`)}
            className="tap inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/8 px-4 text-xs font-semibold text-ink transition hover:bg-white/12"
          >
            Продолжить
            <ArrowRight size={14} />
          </button>
        </Card>
      ) : null}

      <WeekStrip program={program} weekIndex={view.weekIndex} now={now} sessions={state.sessions} />

      {view.day.kind === 'workout' && view.day.template ? (
        <WorkoutCard
          template={view.day.template}
          weekIndex={view.weekIndex}
          phase={week.phase}
          completed={doneToday}
          onStart={start}
        />
      ) : (
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-cyan/10 text-cyan">
              <Moon size={20} />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold">День восстановления</h2>
              <p className="text-xs text-muted">Мышцы растут, пока ты отдыхаешь.</p>
            </div>
          </div>

          {view.next ? (
            <div className="mt-5 rounded-2xl border border-line bg-white/4 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
                Следующая тренировка
              </p>
              <p className="mt-1 font-display text-[15px] font-bold">
                {WEEKDAY_LONG[view.next.weekday]},{' '}
                {programDate(program, view.next.weekIndex, view.next.weekday).toLocaleDateString(
                  'ru-RU',
                  { day: 'numeric', month: 'long' },
                )}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                {view.next.day.template?.title} · ~{view.next.day.template?.estimatedMinutes} мин
              </p>
            </div>
          ) : null}

          <Link
            to="/plan"
            className="tap mt-4 flex min-h-12 items-center justify-between rounded-2xl border border-line bg-white/4 px-4 text-sm font-semibold text-ink transition hover:border-white/20"
          >
            Открыть план
            <ArrowRight size={17} className="text-muted" />
          </Link>
        </Card>
      )}

      {doneToday && view.next ? (
        <Card className="flex items-center gap-3 p-4">
          <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-success/12 text-success">
            <Trophy size={17} />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-muted">Следующая тренировка</p>
            <p className="truncate text-sm font-semibold">
              {WEEKDAY_LONG[view.next.weekday]},{' '}
              {programDate(program, view.next.weekIndex, view.next.weekday).toLocaleDateString(
                'ru-RU',
                { day: 'numeric', month: 'long' },
              )}{' '}
              · {view.next.day.template?.title}
            </p>
          </div>
        </Card>
      ) : null}

      <div className="grid grid-cols-3 gap-2">
        <MiniStat label="Серия" value={String(streak)} hint="подряд" />
        <MiniStat label="Всего" value={String(totalDone)} hint="тренировок" />
        <MiniStat
          label="Неделя"
          value={String(view.weekIndex + 1)}
          hint={`из ${program.weeks.length}`}
        />
      </div>

      <p className="flex items-start gap-2 px-1 text-[11px] leading-relaxed text-muted">
        <ShieldCheck size={15} className="mt-0.5 shrink-0 text-cyan/70" />
        Остановись, если почувствуешь боль. Тяжесть — не цель, а инструмент. Лучше сделать меньше и
        вернуться на следующей тренировке.
      </p>
    </div>
  );
}

function MiniStat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-2xl border border-line bg-white/3 px-3 py-3 text-center">
      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">{label}</p>
      <p className="mt-1 font-display text-xl font-extrabold leading-none">{value}</p>
      <p className="mt-1 text-[10px] text-muted">{hint}</p>
    </div>
  );
}
