import { Activity, ArrowRight, Dumbbell, Flame, Target, Trophy } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { EXERCISES } from '@/data/exercises';
import {
  getCurrentWeekIndex,
  selectPRs,
  selectStreak,
  selectVolumeByWeek,
} from '@/features/store/selectors';
import { useAppStore } from '@/features/store/useAppStore';
import { addDays, startOfDay, startOfWeek } from '@/lib/dates';
import { workoutWord } from '@/lib/plural';
import { BodyWeightCard } from '@/features/profile/BodyWeightCard';
import { Heatmap } from './Heatmap';
import { VolumeChart } from './VolumeChart';

const shortDate = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' });

export function ProgressPage({ now = new Date() }: { now?: Date }) {
  const state = useAppStore();
  const { program, sessions } = state;

  if (!program) return null;

  const currentWeek = getCurrentWeekIndex(program, now);
  const completed = sessions.filter((session) => session.status === 'completed');
  const currentCompleted = completed.filter((session) => session.programId === program.id);
  const streak = selectStreak(state, now);
  const volume = selectVolumeByWeek(state, now);
  const prs = Object.values(selectPRs(state))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  const createdAt = new Date(program.createdAt);
  const start = startOfWeek(createdAt);
  const programStart = startOfDay(createdAt).getTime();
  const today = startOfDay(now).getTime();
  const completedKeys = new Set(
    currentCompleted.map((session) => `${session.weekIndex}:${session.weekday}`),
  );
  let planned = 0;
  let done = 0;
  for (const week of program.weeks) {
    for (const day of week.days) {
      if (day.kind !== 'workout') continue;
      const date = addDays(start, week.index * 7 + day.weekday);
      if (date.getTime() >= programStart && date.getTime() <= today) {
        planned += 1;
        if (completedKeys.has(`${week.index}:${day.weekday}`)) done += 1;
      }
    }
  }
  const percent = planned > 0 ? Math.round((done / planned) * 100) : 0;
  const hasWorkouts = currentCompleted.length > 0;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Статистика"
        title="Прогресс"
        subtitle={
          hasWorkouts
            ? `Неделя ${currentWeek + 1} из ${program.weeks.length} · двигаемся спокойно`
            : 'Здесь появится твой путь. Первая тренировка — начало.'
        }
      />

      <div className="grid grid-cols-3 gap-2">
        <MetricCard
          icon={<Flame size={15} />}
          label="Серия"
          value={String(streak)}
          hint={streak === 1 ? 'тренировка' : 'подряд'}
        />
        <MetricCard
          icon={<Activity size={15} />}
          label="Всего"
          value={String(completed.length)}
          hint={workoutWord(completed.length)}
        />
        <MetricCard
          icon={<Target size={15} />}
          label="Выполнение"
          value={planned > 0 ? `${percent}%` : '—'}
          hint={planned > 0 ? `${done} из ${planned}` : 'пока нет'}
        />
      </div>

      {hasWorkouts ? (
        <>
          <Card className="p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-base font-bold">Посещения</h2>
              <span className="text-[11px] text-muted">{program.weeks.length} недель</span>
            </div>
            <div className="mt-4">
              <Heatmap program={program} sessions={sessions} now={now} />
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-base font-bold">Объём по неделям</h2>
              <span className="rounded-full bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-ink/70">
                неделя {currentWeek + 1}
              </span>
            </div>
            <div className="mt-3">
              <VolumeChart buckets={volume} />
            </div>
          </Card>

          {prs.length > 0 ? (
            <Card className="overflow-hidden p-0">
              <div className="flex items-center gap-2 px-4 py-3.5">
                <Trophy size={16} className="text-warning" />
                <h2 className="font-display text-base font-bold">Личные рекорды</h2>
              </div>
              <div className="divide-y divide-line border-t border-line">
                {prs.map((record) => {
                  const exercise = EXERCISES[record.exerciseId];
                  const unit = exercise?.metric === 'seconds' ? 'сек' : 'повт.';
                  return (
                    <div
                      key={record.exerciseId}
                      className="flex items-center justify-between gap-3 px-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {exercise?.name ?? record.exerciseId}
                        </p>
                        <p className="text-[11px] text-muted">
                          {shortDate.format(new Date(record.date))}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-warning/10 px-2.5 py-1 text-[11px] font-semibold text-warning">
                        {record.bodyweight
                          ? `${record.reps} ${unit}`
                          : `${record.weightKg} кг × ${record.reps}`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </Card>
          ) : null}
        </>
      ) : (
        <Card className="p-6 text-center">
          <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-violet/12 text-[#c4b8ff]">
            <Dumbbell size={22} />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold">Пока нет тренировок</h2>
          <p className="mx-auto mt-2 max-w-[16rem] text-sm leading-relaxed text-muted">
            Заверши первую тренировку — здесь появятся серия, графики и личные рекорды.
          </p>
          <Link
            to="/"
            className="tap mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-accent-gradient px-5 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(94,110,255,0.3)]"
          >
            Начать тренировку
            <ArrowRight size={16} />
          </Link>
        </Card>
      )}

      <BodyWeightCard now={now} />
    </div>
  );
}

function MetricCard({
  icon,
  label,
  value,
  hint,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-2xl border border-line bg-white/3 px-2.5 py-3.5 text-center">
      <span className="mx-auto grid size-7 place-items-center rounded-lg bg-white/6 text-muted">
        {icon}
      </span>
      <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted">
        {label}
      </p>
      <p className="mt-0.5 font-display text-xl font-extrabold leading-none">{value}</p>
      <p className="mt-1 text-[10px] text-muted">{hint}</p>
    </div>
  );
}
