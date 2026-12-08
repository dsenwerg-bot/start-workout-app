import { EXERCISES } from '@/data/exercises';
import { addDays, dayIndex, daysBetween, startOfDay, startOfWeek } from '@/lib/dates';
import type { AppState, ExerciseId, Program, ProgramDay } from '@/types';

export interface NextWorkout {
  weekIndex: number;
  weekday: number;
  day: ProgramDay;
}

export interface TodayView {
  weekIndex: number;
  day: ProgramDay;
  next?: NextWorkout;
}

export interface WeekProgress {
  weekIndex: number;
  done: number;
  total: number;
}

export interface VolumeBucket {
  weekIndex: number;
  sessions: number;
  reps: number;
  tonnage: number;
}

export interface PersonalRecord {
  exerciseId: ExerciseId;
  weightKg: number;
  reps: number;
  date: string;
  bodyweight: boolean;
}

export function getCurrentWeekIndex(program: Program, now: Date): number {
  const createdAt = new Date(program.createdAt);
  if (Number.isNaN(createdAt.getTime())) return 0;
  const start = startOfWeek(createdAt);
  const diff = Math.floor(daysBetween(start, now) / 7);
  return Math.min(Math.max(diff, 0), program.weeks.length - 1);
}

function findNextWorkout(program: Program, weekIndex: number, weekday: number): NextWorkout | undefined {
  for (let week = weekIndex; week < program.weeks.length; week += 1) {
    const start = week === weekIndex ? weekday + 1 : 0;
    for (let dayIndexInWeek = start; dayIndexInWeek < 7; dayIndexInWeek += 1) {
      const day = program.weeks[week]?.days[dayIndexInWeek];
      if (day?.kind === 'workout') {
        return { weekIndex: week, weekday: dayIndexInWeek, day };
      }
    }
  }
  return undefined;
}

/** Что показывать на экране «Сегодня»: текущую неделю, день и следующий тренировочный день. */
export function selectToday(state: AppState, now: Date = new Date()): TodayView | null {
  const program = state.program;
  if (!program || program.weeks.length === 0) return null;

  const weekIndex = getCurrentWeekIndex(program, now);
  const weekday = dayIndex(now);
  const day = program.weeks[weekIndex]?.days[weekday];
  if (!day) return null;

  const next = findNextWorkout(program, weekIndex, weekday);
  return next ? { weekIndex, day, next } : { weekIndex, day };
}

/** Прогресс текущей недели: сколько тренировок выполнено из запланированных. */
export function selectWeekProgress(
  state: AppState,
  now: Date = new Date(),
): WeekProgress | null {
  const program = state.program;
  if (!program || program.weeks.length === 0) return null;

  const weekIndex = getCurrentWeekIndex(program, now);
  const week = program.weeks[weekIndex];
  if (!week) return null;

  const createdAt = new Date(program.createdAt);
  const start = startOfWeek(createdAt);
  const programStart = Number.isNaN(createdAt.getTime())
    ? Number.NEGATIVE_INFINITY
    : startOfDay(createdAt).getTime();
  const total = week.days.filter(
    (day) =>
      day.kind === 'workout' &&
      addDays(start, weekIndex * 7 + day.weekday).getTime() >= programStart,
  ).length;
  const completedDays = new Set(
    state.sessions
      .filter(
        (session) =>
          session.programId === program.id &&
          session.status === 'completed' &&
          session.weekIndex === weekIndex,
      )
      .map((session) => session.weekday),
  );

  return { weekIndex, done: completedDays.size, total };
}

/**
 * Серия завершённых тренировок подряд.
 * Дни отдыха не прерывают серию, а незавершённая тренировка «сегодня» ещё не считается пропуском.
 */
export function selectStreak(state: AppState, now: Date = new Date()): number {
  const program = state.program;
  if (!program || program.weeks.length === 0) return 0;

  const createdAt = new Date(program.createdAt);
  if (Number.isNaN(createdAt.getTime())) return 0;
  const start = startOfWeek(createdAt);

  const completed = new Set(
    state.sessions
      .filter((session) => session.programId === program.id && session.status === 'completed')
      .map((session) => `${session.weekIndex}:${session.weekday}`),
  );

  let streak = 0;
  for (let offset = 0; offset < 400; offset += 1) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const diff = daysBetween(start, date);
    if (diff < 0) break;

    const weekIndex = Math.floor(diff / 7);
    if (weekIndex >= program.weeks.length) break;

    const weekday = dayIndex(date);
    const day = program.weeks[weekIndex]?.days[weekday];
    if (!day || day.kind !== 'workout') continue;

    if (completed.has(`${weekIndex}:${weekday}`)) {
      streak += 1;
      continue;
    }

    if (offset === 0) continue;
    break;
  }

  return streak;
}

/** Объём по неделям программы от старта до текущей недели включительно. */
export function selectVolumeByWeek(state: AppState, now: Date = new Date()): VolumeBucket[] {
  const program = state.program;
  if (!program || program.weeks.length === 0) return [];

  const weekIndex = getCurrentWeekIndex(program, now);
  const sessions = state.sessions.filter(
    (session) => session.programId === program.id && session.status === 'completed',
  );

  return Array.from({ length: weekIndex + 1 }, (_, index) => {
    const weekSessions = sessions.filter((session) => session.weekIndex === index);
    let reps = 0;
    let tonnage = 0;

    for (const session of weekSessions) {
      for (const entry of session.entries) {
        if (!entry.completed) continue;
        reps += entry.reps;
        if (entry.weightKg) tonnage += entry.reps * entry.weightKg;
      }
    }

    return { weekIndex: index, sessions: weekSessions.length, reps, tonnage };
  });
}

/** Личные рекорды по завершённым подходам: вес для снарядов, повторы для своего веса. */
export function selectPRs(state: AppState): Record<ExerciseId, PersonalRecord> {
  const records: Record<ExerciseId, PersonalRecord> = {};

  for (const session of state.sessions) {
    if (session.status !== 'completed') continue;

    for (const entry of session.entries) {
      if (!entry.completed) continue;
      const exercise = EXERCISES[entry.exerciseId];
      if (!exercise) continue;

      const bodyweight = exercise.isBodyweight;
      if (!bodyweight && (!entry.weightKg || entry.weightKg <= 0)) continue;

      const candidate: PersonalRecord = {
        exerciseId: entry.exerciseId,
        weightKg: bodyweight ? 0 : entry.weightKg ?? 0,
        reps: entry.reps,
        date: session.finishedAt ?? session.startedAt,
        bodyweight,
      };

      const current = records[entry.exerciseId];
      const better = bodyweight
        ? candidate.reps > current?.reps
        : candidate.weightKg > current?.weightKg ||
          (candidate.weightKg === current?.weightKg && candidate.reps > current?.reps);

      if (!current || better) records[entry.exerciseId] = candidate;
    }
  }

  return records;
}
