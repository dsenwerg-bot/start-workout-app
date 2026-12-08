import { HOME_ABILITIES } from '@/data/abilities';
import { EXERCISES } from '@/data/exercises';
import type {
  Exercise,
  ExercisePrescription,
  Goal,
  MovementPattern,
  Profile,
  Program,
  ProgramDay,
  ProgramPhase,
  ProgramWeek,
  WorkoutTemplate,
} from '@/types';

type Slot = MovementPattern;

interface TemplateDef {
  id: string;
  title: string;
  slots: Slot[];
}

const FULL_BODY_A: TemplateDef = {
  id: 'fb-a',
  title: 'Всё тело A',
  slots: ['squat', 'push_h', 'pull_v', 'hinge', 'core'],
};

const FULL_BODY_B: TemplateDef = {
  id: 'fb-b',
  title: 'Всё тело B',
  slots: ['hinge', 'pull_h', 'push_h', 'squat', 'core'],
};

const FULL_BODY_C: TemplateDef = {
  id: 'fb-c',
  title: 'Всё тело C',
  slots: ['lunge', 'push_h', 'pull_v', 'hinge', 'core'],
};

const UPPER_A: TemplateDef = {
  id: 'upper-a',
  title: 'Верх тела A',
  slots: ['push_h', 'pull_v', 'push_v', 'pull_h', 'arms', 'core'],
};

const LOWER_A: TemplateDef = {
  id: 'lower-a',
  title: 'Низ тела A',
  slots: ['squat', 'hinge', 'calves', 'core', 'squat'],
};

const UPPER_B: TemplateDef = {
  id: 'upper-b',
  title: 'Верх тела B',
  slots: ['pull_h', 'push_h', 'pull_v', 'shoulders', 'arms', 'core'],
};

const LOWER_B: TemplateDef = {
  id: 'lower-b',
  title: 'Низ тела B',
  slots: ['hinge', 'squat', 'calves', 'core', 'lunge'],
};

const SPLITS: Record<2 | 3 | 4, TemplateDef[]> = {
  2: [FULL_BODY_A, FULL_BODY_B],
  3: [FULL_BODY_A, FULL_BODY_B, FULL_BODY_C],
  4: [UPPER_A, LOWER_A, UPPER_B, LOWER_B],
};

const FILL_ORDER: Slot[] = [
  'squat',
  'push_h',
  'pull_h',
  'hinge',
  'core',
  'lunge',
  'push_v',
  'pull_v',
  'shoulders',
  'arms',
  'calves',
];

const ISOLATION_PATTERNS = new Set<Slot>(['arms', 'shoulders', 'calves']);

function makeId(prefix: string): string {
  const uuid = globalThis.crypto?.randomUUID?.();
  return uuid ? `${prefix}-${uuid}` : `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function phaseForWeek(weekIndex: number, totalWeeks: number): ProgramPhase {
  if (totalWeeks <= 4) {
    if (weekIndex < 2) return 'adaptation';
    if (weekIndex === totalWeeks - 1) return 'consolidation';
    return 'progress';
  }
  if (weekIndex === totalWeeks - 1) return 'consolidation';
  if ((weekIndex + 1) % 4 === 0) return 'deload';
  if (weekIndex < 2) return 'adaptation';
  return 'progress';
}

function availablePool(profile: Profile): Exercise[] {
  if (profile.location === 'gym') {
    return Object.values(EXERCISES).filter((exercise) => exercise.location.includes('gym'));
  }
  const allowed = new Set(
    HOME_ABILITIES.filter((ability) => profile.homeAbilities.includes(ability.id)).flatMap(
      (ability) => ability.exerciseIds,
    ),
  );
  return Object.values(EXERCISES).filter((exercise) => allowed.has(exercise.id));
}

function preferredType(pattern: Slot): Exercise['type'] {
  if (pattern === 'core') return 'core';
  if (ISOLATION_PATTERNS.has(pattern)) return 'isolation';
  return 'compound';
}

interface PickOptions {
  pool: Exercise[];
  pattern: Slot;
  targetDifficulty: 1 | 2;
  usedInWorkout: Set<string>;
  usedThisWeek: Set<string>;
  slotIndex: number;
}

function pickExercise(options: PickOptions): Exercise | undefined {
  const { pool, pattern, targetDifficulty, usedInWorkout, usedThisWeek, slotIndex } = options;
  let candidates = pool.filter((exercise) => exercise.pattern === pattern && exercise.type !== 'cardio');
  if (candidates.length === 0) return undefined;

  const typed = candidates.filter((exercise) => exercise.type === preferredType(pattern));
  if (typed.length > 0) candidates = typed;

  const notInWorkout = candidates.filter((exercise) => !usedInWorkout.has(exercise.id));
  if (notInWorkout.length > 0) candidates = notInWorkout;

  const freshThisWeek = candidates.filter((exercise) => !usedThisWeek.has(exercise.id));
  if (freshThisWeek.length > 0) candidates = freshThisWeek;

  const beginnerSafe = candidates.filter((exercise) => exercise.difficulty <= 2);
  if (beginnerSafe.length > 0) candidates = beginnerSafe;

  candidates = [...candidates].sort(
    (a, b) =>
      Math.abs(a.difficulty - targetDifficulty) - Math.abs(b.difficulty - targetDifficulty) ||
      a.difficulty - b.difficulty ||
      a.id.localeCompare(b.id),
  );

  return candidates[slotIndex % candidates.length];
}

function prescriptionFor(exercise: Exercise, phase: ProgramPhase, goal: Goal): ExercisePrescription {
  const isCompound = exercise.type === 'compound';
  let sets: number;
  if (phase === 'adaptation') sets = 2;
  else if (phase === 'deload') sets = 2;
  else if (isCompound) sets = 3;
  else if (exercise.type === 'core') sets = 2;
  else sets = 2;

  let repMin = exercise.repMin;
  let repMax = exercise.repMax;
  let restSec = exercise.restSec;

  if (goal === 'strength' && isCompound) {
    repMin = Math.max(6, Math.min(8, exercise.repMin - 2));
    repMax = Math.max(repMin + 2, 10);
    restSec = 120;
  }
  if (goal === 'fatloss' && isCompound) {
    repMin = Math.min(exercise.repMax, exercise.repMin + 2);
    repMax = exercise.repMax + 2;
    restSec = Math.max(45, restSec - 15);
  }
  if (phase === 'adaptation' || phase === 'deload') {
    repMax = Math.min(repMax, repMin + 2);
  }

  return {
    exerciseId: exercise.id,
    sets,
    repMin,
    repMax,
    restSec,
  };
}

function estimateMinutes(blocks: ExercisePrescription[], finisher?: ExercisePrescription): number {
  const work = blocks.reduce(
    (total, block) => total + block.sets * (40 + block.restSec),
    0,
  );
  const finisherMinutes = finisher ? finisher.repMax : 0;
  return Math.max(20, Math.round((10 + work / 60 + finisherMinutes) / 5) * 5);
}

function makeWorkout(
  definition: TemplateDef,
  pool: Exercise[],
  weekIndex: number,
  phase: ProgramPhase,
  goal: Goal,
  profile: Profile,
  usedThisWeek: Set<string>,
): WorkoutTemplate {
  const targetDifficulty: 1 | 2 = phase === 'adaptation' || phase === 'deload' ? 1 : 2;
  const usedInWorkout = new Set<string>();
  const blocks: ExercisePrescription[] = [];

  const push = (exercise: Exercise | undefined) => {
    if (!exercise || usedInWorkout.has(exercise.id)) return;
    usedInWorkout.add(exercise.id);
    usedThisWeek.add(exercise.id);
    blocks.push(prescriptionFor(exercise, phase, goal));
  };

  definition.slots.forEach((pattern, slotIndex) => {
    push(
      pickExercise({
        pool,
        pattern,
        targetDifficulty,
        usedInWorkout,
        usedThisWeek,
        slotIndex: slotIndex + weekIndex,
      }),
    );
  });

  if (blocks.length < 5) {
    const covered = new Set(blocks.map((block) => EXERCISES[block.exerciseId].pattern));
    let slotIndex = 0;
    for (const pattern of FILL_ORDER) {
      if (blocks.length >= 5) break;
      if (covered.has(pattern)) continue;
      const exercise = pickExercise({
        pool,
        pattern,
        targetDifficulty,
        usedInWorkout,
        usedThisWeek,
        slotIndex: slotIndex + weekIndex,
      });
      if (exercise) {
        covered.add(exercise.pattern);
        push(exercise);
      }
      slotIndex += 1;
    }
    for (const pattern of FILL_ORDER) {
      if (blocks.length >= 5) break;
      push(
        pickExercise({
          pool,
          pattern,
          targetDifficulty,
          usedInWorkout,
          usedThisWeek,
          slotIndex: slotIndex + weekIndex,
        }),
      );
      slotIndex += 1;
    }
  }

  const finisher: ExercisePrescription | undefined =
    goal === 'fatloss'
      ? {
          exerciseId: pool.find((exercise) => exercise.type === 'cardio')?.id ?? 'brisk-walk',
          sets: 1,
          repMin: 8,
          repMax: 10,
          restSec: 0,
          note: 'Спокойный темп, можешь говорить',
        }
      : goal === 'strength' && profile.location === 'home'
        ? {
            exerciseId: 'pushup',
            sets: 1,
            repMin: 5,
            repMax: 8,
            restSec: 0,
            note: 'Отжимания — работа силы с собственным весом',
          }
        : undefined;

  const focus = [...new Set(blocks.map((block) => EXERCISES[block.exerciseId].primary[0]))]
    .filter(Boolean)
    .slice(0, 3);

  return {
    id: makeId(definition.id),
    title: definition.title,
    focus,
    estimatedMinutes: estimateMinutes(blocks, finisher),
    blocks,
    ...(finisher ? { finisher } : {}),
  };
}

function normalizeTrainingDays(profile: Profile): number[] {
  const defaults = [0, 2, 4, 1];
  const days = [...new Set(profile.trainingDays)].filter((day) => day >= 0 && day <= 6).sort((a, b) => a - b);
  for (const fallback of defaults) {
    if (days.length >= profile.daysPerWeek) break;
    if (!days.includes(fallback)) days.push(fallback);
  }
  return days.slice(0, profile.daysPerWeek).sort((a, b) => a - b);
}

export function generateProgram(profile: Profile, now: Date = new Date()): Program {
  const pool = availablePool(profile);
  if (pool.length === 0) {
    throw new Error('Нет доступных упражнений для выбранных условий');
  }

  const split = SPLITS[profile.daysPerWeek];
  const trainingDays = normalizeTrainingDays(profile);
  const weeks: ProgramWeek[] = [];

  for (let weekIndex = 0; weekIndex < profile.weeks; weekIndex += 1) {
    const phase = phaseForWeek(weekIndex, profile.weeks);
    const usedThisWeek = new Set<string>();
    const days: ProgramDay[] = Array.from({ length: 7 }, (_, weekday) => ({
      weekday,
      kind: 'rest' as const,
    }));

    trainingDays.forEach((weekday, dayIndex) => {
      const definition = split[dayIndex % split.length];
      days[weekday] = {
        weekday,
        kind: 'workout',
        template: makeWorkout(definition, pool, weekIndex, phase, profile.goal, profile, usedThisWeek),
      };
    });

    weeks.push({ index: weekIndex, phase, days });
  }

  return {
    id: makeId('program'),
    createdAt: now.toISOString(),
    profile: {
      ...profile,
      homeAbilities: [...profile.homeAbilities],
      trainingDays: [...profile.trainingDays],
    },
    weeks,
    status: 'active',
  };
}
