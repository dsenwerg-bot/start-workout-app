import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Dumbbell,
  Footprints,
  HeartPulse,
  ShieldCheck,
  Sparkles,
  TimerReset,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Card } from '@/components/Card';
import { GradientButton } from '@/components/GradientButton';
import { Sheet } from '@/components/Sheet';
import { EXERCISES } from '@/data/exercises';
import { suggestNextWeight } from '@/features/program/progression';
import { useAppStore } from '@/features/store/useAppStore';
import { vibrate } from '@/lib/feedback';
import type {
  ExercisePrescription,
  Feeling,
  SetEntry,
  WorkoutSession,
  WorkoutTemplate,
} from '@/types';
import { ExerciseSheet } from './ExerciseSheet';
import { RestOverlay } from './RestOverlay';
import { SetLogger } from './SetLogger';

interface PlannedSet {
  block: ExercisePrescription;
  blockIndex: number;
  setIndex: number;
}

const FEELINGS: Array<{ value: Feeling; label: string; hint: string }> = [
  { value: 'easy', label: 'Легко', hint: 'Было с запасом' },
  { value: 'ok', label: 'Нормально', hint: 'В самый раз' },
  { value: 'hard', label: 'Тяжело', hint: 'На пределе, но без боли' },
];

const WARMUP_STEPS = [
  '2–3 минуты спокойной ходьбы или лёгкого кардио',
  'Круговые движения плечами, локтями и тазом',
  '5–8 приседаний без веса и наклоны корпуса',
  'Первый подход — с лёгким весом, только техника',
];

const COOLDOWN_STEPS = [
  '2–3 минуты спокойной ходьбы, пока не восстановится дыхание',
  'Мягкое растяжение мышц, которые работали: 20–30 секунд на группу',
  'Стакан воды и спокойный выход из зала',
];

function keyOf(set: PlannedSet): string {
  return `${set.block.exerciseId}:${set.setIndex}`;
}

function repUnit(exerciseId: string): string {
  const exercise = EXERCISES[exerciseId];
  if (exercise?.metric === 'seconds') return 'сек';
  if (exercise?.metric === 'minutes') return 'мин';
  return 'повт.';
}

function buildPlannedSets(template: WorkoutTemplate): PlannedSet[] {
  return template.blocks.flatMap((block, blockIndex) =>
    Array.from({ length: block.sets }, (_, setIndex) => ({ block, blockIndex, setIndex })),
  );
}

interface HistoryResult {
  entry: SetEntry;
  feeling?: Feeling;
}

function findLastResult(
  sessions: WorkoutSession[],
  currentSessionId: string,
  exerciseId: string,
): HistoryResult | null {
  const completed = sessions
    .filter(
      (session) =>
        session.id !== currentSessionId &&
        session.status === 'completed' &&
        session.entries.some((entry) => entry.exerciseId === exerciseId && entry.completed),
    )
    .sort((a, b) =>
      (b.finishedAt ?? b.startedAt).localeCompare(a.finishedAt ?? a.startedAt),
    );

  const session = completed[0];
  if (!session) return null;
  const entries = session.entries
    .filter((entry) => entry.exerciseId === exerciseId && entry.completed)
    .sort((a, b) => b.setIndex - a.setIndex);
  if (entries.length === 0) return null;
  return { entry: entries[0], feeling: session.feeling };
}

function formatDuration(startedAt: string): string {
  const started = new Date(startedAt).getTime();
  if (!Number.isFinite(started)) return '—';
  const minutes = Math.max(1, Math.round((Date.now() - started) / 60_000));
  if (minutes < 60) return `${minutes} мин`;
  const hours = Math.floor(minutes / 60);
  return `${hours} ч ${minutes % 60} мин`;
}

export function WorkoutPage() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const state = useAppStore();
  const session = state.sessions.find((item) => item.id === sessionId);

  const [warmupDone, setWarmupDone] = useState(() => (session?.entries.length ?? 0) > 0);
  const [rest, setRest] = useState<{ seconds: number; nextLabel: string } | null>(null);
  const [techniqueOpen, setTechniqueOpen] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const [feeling, setFeeling] = useState<Feeling>('ok');
  const [note, setNote] = useState('');
  const [finishing, setFinishing] = useState(false);

  if (!session) {
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center px-6 text-center">
        <Dumbbell size={32} className="text-muted" />
        <h1 className="mt-4 font-display text-2xl font-extrabold">Тренировка не найдена</h1>
        <p className="mt-2 text-sm text-muted">Возможно, она уже завершена или удалена.</p>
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

  if (session.status === 'completed') {
    return <Navigate to={`/workout/${session.id}/summary`} replace />;
  }

  if (session.status === 'exited') {
    return <Navigate to="/" replace />;
  }

  const planned = buildPlannedSets(session.template);
  const doneKeys = new Set(
    session.entries.filter((entry) => entry.completed).map((entry) => `${entry.exerciseId}:${entry.setIndex}`),
  );
  const doneCount = planned.filter((set) => doneKeys.has(keyOf(set))).length;
  const current = planned.find((set) => !doneKeys.has(keyOf(set)));
  const exercise = current ? EXERCISES[current.block.exerciseId] : undefined;

  const completeSet = (entry: SetEntry) => {
    state.logSet(session.id, entry);
    const position = current ? planned.indexOf(current) : -1;
    const next = position >= 0 ? planned[position + 1] : undefined;
    if (current && next) {
      const nextExercise = EXERCISES[next.block.exerciseId];
      setRest({
        seconds: current.block.restSec,
        nextLabel: `${nextExercise?.name ?? next.block.exerciseId} · подход ${next.setIndex + 1}`,
      });
    }
  };

  const finish = () => {
    if (finishing) return;
    setFinishing(true);
    state.finishSession(session.id, {
      feeling,
      note: note.trim() ? note.trim() : undefined,
    });
    navigate(`/workout/${session.id}/summary`);
  };

  const abandon = () => {
    state.abandonSession(session.id);
    navigate('/', { replace: true });
  };

  const exitSheet = (
    <Sheet open={exitOpen} onClose={() => setExitOpen(false)} title="Прервать тренировку?">
      <p className="text-sm leading-relaxed text-muted">
        Уже выполненные подходы сохранятся, но тренировка не засчитается в прогрессе. Вернуться к
        ней можно будет только начав заново.
      </p>
      <div className="mt-5 grid gap-2.5">
        <GradientButton onClick={() => setExitOpen(false)}>Продолжить тренировку</GradientButton>
        <button
          type="button"
          onClick={abandon}
          className="tap min-h-12 rounded-2xl border border-danger/30 bg-danger/10 text-sm font-semibold text-danger transition hover:bg-danger/15"
        >
          Прервать
        </button>
      </div>
    </Sheet>
  );

  if (!warmupDone) {
    return (
      <div className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-[calc(env(safe-area-inset-bottom,0px)+1.5rem)] pt-[calc(env(safe-area-inset-top,0px)+1rem)]">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setExitOpen(true)}
            aria-label="Выйти из тренировки"
            className="tap grid size-11 place-items-center rounded-full border border-line bg-white/4 text-muted transition hover:text-ink"
          >
            <X size={20} />
          </button>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
            {session.template.title}
          </p>
          <span className="w-11" />
        </div>

        <main className="animate-fade-up flex flex-1 flex-col justify-center py-8">
          <div className="grid size-14 place-items-center rounded-2xl bg-cyan/12 text-cyan">
            <HeartPulse size={26} />
          </div>
          <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.24em] text-muted">
            5 минут
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight">Разминка</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Сначала разогрей тело. Это снижает риск травм и помогает почувствовать рабочий вес.
          </p>

          <Card className="mt-6 divide-y divide-line p-0">
            {WARMUP_STEPS.map((step) => (
              <div key={step} className="flex items-start gap-3 px-4 py-3.5">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-cyan/12 text-cyan">
                  <Check size={13} strokeWidth={3} />
                </span>
                <p className="text-sm leading-relaxed">{step}</p>
              </div>
            ))}
          </Card>

          <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted">
            <ShieldCheck size={15} className="mt-0.5 shrink-0 text-cyan/70" />
            Не растягивайся до боли. Если движение вызывает боль — пропусти его и скажи об этом
            тренеру или врачу.
          </p>
        </main>

        <GradientButton onClick={() => setWarmupDone(true)}>Начать тренировку</GradientButton>
        {exitSheet}
      </div>
    );
  }

  if (!current || !exercise) {
    const doneEntries = session.entries.filter((entry) => entry.completed);
    const tonnage = doneEntries.reduce(
      (total, entry) => total + (entry.weightKg ?? 0) * entry.reps,
      0,
    );

    return (
      <div className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-[calc(env(safe-area-inset-bottom,0px)+1.5rem)] pt-[calc(env(safe-area-inset-top,0px)+1rem)]">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setExitOpen(true)}
            aria-label="Выйти из тренировки"
            className="tap grid size-11 place-items-center rounded-full border border-line bg-white/4 text-muted transition hover:text-ink"
          >
            <X size={20} />
          </button>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
            {session.template.title}
          </p>
          <span className="w-11" />
        </div>

        <main className="animate-fade-up flex-1 py-7">
          <div className="grid size-14 place-items-center rounded-2xl bg-success/12 text-success">
            <Sparkles size={26} />
          </div>
          <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.24em] text-muted">
            Готово
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight">Заминка</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Основная работа сделана. Осталось успокоить дыхание и зафиксировать результат.
          </p>

          <div className="mt-6 grid grid-cols-3 gap-2">
            <ResultStat label="Подходы" value={String(doneEntries.length)} />
            <ResultStat label="Время" value={formatDuration(session.startedAt)} />
            <ResultStat label="Тоннаж" value={tonnage > 0 ? `${Math.round(tonnage)} кг` : '—'} />
          </div>

          <Card className="mt-4 divide-y divide-line p-0">
            {COOLDOWN_STEPS.map((step) => (
              <div key={step} className="flex items-start gap-3 px-4 py-3.5">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-success/12 text-success">
                  <Check size={13} strokeWidth={3} />
                </span>
                <p className="text-sm leading-relaxed">{step}</p>
              </div>
            ))}
          </Card>

          <section className="mt-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              Как прошло?
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {FEELINGS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  aria-label={item.label}
                  aria-pressed={feeling === item.value}
                  onClick={() => setFeeling(item.value)}
                  className={`tap flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl border px-2 text-center transition ${
                    feeling === item.value
                      ? 'border-cyan/45 bg-cyan/10 text-ink'
                      : 'border-line bg-white/4 text-muted hover:border-white/20'
                  }`}
                >
                  <span className="text-sm font-semibold">{item.label}</span>
                  <span className="text-[10px] leading-tight">{item.hint}</span>
                </button>
              ))}
            </div>
          </section>

          <label htmlFor="workout-note" className="mt-5 block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              Заметка
            </span>
            <textarea
              id="workout-note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={2}
              maxLength={280}
              placeholder="Например: комфортный вес, колено не беспокоило"
              className="w-full resize-none rounded-2xl border border-line bg-white/4 px-4 py-3 text-sm text-ink outline-none transition placeholder:text-muted/60 focus:border-cyan/60"
            />
          </label>

          <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted">
            <ShieldCheck size={15} className="mt-0.5 shrink-0 text-cyan/70" />
            Следующая тренировка подстроится под самочувствие. Боль — повод остановиться и
            обратиться к врачу.
          </p>
        </main>

        <GradientButton onClick={finish} disabled={finishing}>
          Завершить тренировку
        </GradientButton>
        {exitSheet}
      </div>
    );
  }

  const prescription = current.block;
  const currentExercise = exercise;
  const blockSets = planned.filter((set) => set.blockIndex === current.blockIndex);
  const doneInBlock = new Set(
    session.entries
      .filter((entry) => entry.exerciseId === currentExercise.id && entry.completed)
      .map((entry) => entry.setIndex),
  );

  const currentEntries = session.entries
    .filter((entry) => entry.exerciseId === currentExercise.id && entry.completed)
    .sort((a, b) => b.setIndex - a.setIndex);
  const history = findLastResult(state.sessions, session.id, currentExercise.id);
  const previous = currentEntries[0] ?? history?.entry;
  const suggestion =
    currentEntries.length === 0 && history
      ? suggestNextWeight({
          lastWeight: history.entry.weightKg,
          allSetsDone: true,
          feeling: history.feeling,
          isBodyweight: currentExercise.isBodyweight,
          exerciseId: currentExercise.id,
        })
      : undefined;
  const suggestedWeightKg = currentEntries[0]?.weightKg ?? suggestion?.weightKg;
  const suggestedReps =
    currentEntries[0]?.reps ??
    (suggestion?.reps && history
      ? (history.entry.reps ?? prescription.repMin) + suggestion.reps
      : undefined);

  const progressRatio = planned.length > 0 ? doneCount / planned.length : 0;
  const target = `${prescription.repMin}–${prescription.repMax} ${repUnit(currentExercise.id)}`;

  const nextBlock = current ? planned[planned.indexOf(current) + 1] : undefined;
  const nextBlockExercise = nextBlock ? EXERCISES[nextBlock.block.exerciseId] : undefined;

  const handleComplete = (entry: SetEntry) => {
    completeSet(entry);
    if (state.settings.vibration) vibrate(45);
  };

  return (
    <div className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-[calc(env(safe-area-inset-bottom,0px)+1rem)] pt-[calc(env(safe-area-inset-top,0px)+1rem)]">
      <header className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setExitOpen(true)}
          aria-label="Выйти из тренировки"
          className="tap grid size-11 shrink-0 place-items-center rounded-full border border-line bg-white/4 text-muted transition hover:text-ink"
        >
          <X size={20} />
        </button>
        <div className="min-w-0 text-center">
          <p className="truncate text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
            {session.template.title}
          </p>
          <p className="text-xs font-semibold">
            {doneCount} из {planned.length} подходов
          </p>
        </div>
        <span className="w-11 shrink-0 text-right font-display text-sm font-bold text-cyan">
          {Math.round(progressRatio * 100)}%
        </span>
      </header>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/6">
        <div
          className="h-full rounded-full bg-accent-gradient transition-[width] duration-500"
          style={{ width: `${Math.max(3, progressRatio * 100)}%` }}
        />
      </div>

      <main key={keyOf(current)} className="animate-fade-up mt-5 flex-1 space-y-4">
        <Card className="relative overflow-hidden p-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-14 -top-16 size-44 rounded-full bg-violet/20 blur-3xl"
          />
          <div className="relative">
            <div className="flex items-start justify-between gap-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
                Упражнение {current.blockIndex + 1} из {session.template.blocks.length}
              </p>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-line bg-white/4 px-2.5 py-1 text-[10px] font-semibold text-muted">
                <TimerReset size={12} />
                {prescription.restSec} с
              </span>
            </div>

            <h1 className="mt-2 font-display text-[26px] font-extrabold leading-tight tracking-tight">
              {currentExercise.name}
            </h1>

            <p className="mt-1 text-sm text-muted">
              {prescription.sets} подхода · {target}
            </p>

            <div className="mt-4 flex items-center gap-2">
              {blockSets.map((set) => {
                const done = doneInBlock.has(set.setIndex);
                const active = set === current;
                return (
                  <span
                    key={set.setIndex}
                    aria-label={`Подход ${set.setIndex + 1}${done ? ' выполнен' : active ? ' текущий' : ''}`}
                    className={`grid size-7 place-items-center rounded-lg text-[10px] font-bold transition ${
                      done
                        ? 'bg-cyan/15 text-cyan'
                        : active
                          ? 'bg-accent-gradient text-white'
                          : 'bg-white/6 text-muted'
                    }`}
                  >
                    {done ? <Check size={13} strokeWidth={3} /> : set.setIndex + 1}
                  </span>
                );
              })}
            </div>

            <ul className="mt-4 space-y-1.5">
              {currentExercise.cues.slice(0, 2).map((cue) => (
                <li key={cue} className="flex gap-2 text-xs leading-relaxed text-muted">
                  <span className="text-cyan">•</span>
                  {cue}
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => setTechniqueOpen(true)}
              className="tap mt-3 inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-white/4 px-4 text-xs font-semibold text-ink transition hover:border-cyan/40"
            >
              <BookOpen size={15} className="text-cyan" />
              Техника
              <ChevronRight size={14} className="text-muted" />
            </button>
          </div>
        </Card>

        <Card className="p-5">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
            Подход {doneInBlock.size + 1} из {prescription.sets}
          </p>
          <SetLogger
            key={`${currentExercise.id}:${current.setIndex}`}
            exercise={currentExercise}
            prescription={prescription}
            setIndex={current.setIndex}
            previous={previous ? { weightKg: previous.weightKg, reps: previous.reps } : undefined}
            suggestedWeightKg={suggestedWeightKg}
            suggestedReps={suggestedReps}
            onComplete={handleComplete}
          />
        </Card>

        {nextBlockExercise ? (
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-white/3 px-4 py-3">
            <Footprints size={16} className="shrink-0 text-muted" />
            <p className="min-w-0 flex-1 truncate text-xs text-muted">
              Далее: {nextBlockExercise.name}
              {nextBlock ? ` · подход ${nextBlock.setIndex + 1}` : ''}
            </p>
            <ArrowRight size={15} className="shrink-0 text-muted" />
          </div>
        ) : null}

        <p className="flex items-start gap-2 px-1 text-[11px] leading-relaxed text-muted">
          <ShieldCheck size={15} className="mt-0.5 shrink-0 text-cyan/70" />
          Оставь 1–2 повтора в запасе. Не работай до отказа и остановись при боли.
        </p>
      </main>

      <ExerciseSheet
        open={techniqueOpen}
        exercise={currentExercise}
        prescription={prescription}
        onClose={() => setTechniqueOpen(false)}
      />

      {rest ? (
        <RestOverlay
          seconds={rest.seconds}
          nextLabel={rest.nextLabel}
          onDone={() => setRest(null)}
        />
      ) : null}

      {exitSheet}
    </div>
  );
}

function ResultStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line bg-white/3 px-2 py-3 text-center">
      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">{label}</p>
      <p className="mt-1 font-display text-base font-extrabold leading-tight">{value}</p>
    </div>
  );
}
