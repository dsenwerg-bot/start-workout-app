export type Goal = 'fitness' | 'fatloss' | 'strength' | 'habit';
export type Location = 'gym' | 'home';
export type Feeling = 'easy' | 'ok' | 'hard';
export type ProgramPhase = 'adaptation' | 'progress' | 'deload' | 'consolidation';
export type ProgramStatus = 'active' | 'completed' | 'replaced';
export type SessionStatus = 'active' | 'completed' | 'exited';

export type MovementPattern =
  | 'squat'
  | 'lunge'
  | 'hinge'
  | 'push_h'
  | 'push_v'
  | 'pull_h'
  | 'pull_v'
  | 'core'
  | 'arms'
  | 'shoulders'
  | 'calves'
  | 'cardio';

export type ExerciseType = 'compound' | 'isolation' | 'core' | 'cardio';

export type Equipment =
  | 'bodyweight'
  | 'barbell'
  | 'dumbbell'
  | 'machine'
  | 'cable'
  | 'pullup_bar'
  | 'dip_bars'
  | 'band'
  | 'bench'
  | 'mat';

export type ExerciseId = string;

export interface Exercise {
  id: ExerciseId;
  name: string;
  location: Location[];
  equipment: Equipment[];
  pattern: MovementPattern;
  primary: string[];
  secondary: string[];
  type: ExerciseType;
  difficulty: 1 | 2 | 3;
  isBodyweight: boolean;
  metric?: 'reps' | 'seconds' | 'minutes';
  unilateral?: boolean;
  repMin: number;
  repMax: number;
  restSec: number;
  weightIncrementKg?: number;
  technique: string[];
  cues: string[];
  mistakes: string[];
  easierId?: ExerciseId;
  harderId?: ExerciseId;
}

export interface HomeAbility {
  id: string;
  name: string;
  description: string;
  exerciseIds: ExerciseId[];
  recommended?: boolean;
}

export interface Profile {
  name?: string;
  goal: Goal;
  location: Location;
  homeAbilities: ExerciseId[];
  daysPerWeek: 2 | 3 | 4;
  trainingDays: number[];
  weeks: 4 | 8 | 12;
  createdAt: string;
}

export interface ExercisePrescription {
  exerciseId: ExerciseId;
  sets: number;
  repMin: number;
  repMax: number;
  restSec: number;
  note?: string;
}

export interface WorkoutTemplate {
  id: string;
  title: string;
  focus: string[];
  estimatedMinutes: number;
  blocks: ExercisePrescription[];
  finisher?: ExercisePrescription;
}

export interface ProgramDay {
  weekday: number;
  kind: 'rest' | 'workout';
  template?: WorkoutTemplate;
}

export interface ProgramWeek {
  index: number;
  phase: ProgramPhase;
  days: ProgramDay[];
}

export interface Program {
  id: string;
  createdAt: string;
  profile: Profile;
  weeks: ProgramWeek[];
  status: ProgramStatus;
}

export interface SetEntry {
  exerciseId: ExerciseId;
  setIndex: number;
  weightKg?: number;
  reps: number;
  completed: boolean;
  skipped?: boolean;
}

export interface WorkoutSession {
  id: string;
  programId: string;
  weekIndex: number;
  weekday: number;
  template: WorkoutTemplate;
  startedAt: string;
  finishedAt?: string;
  status: SessionStatus;
  entries: SetEntry[];
  feeling?: Feeling;
  note?: string;
  durationSec?: number;
}

export interface BodyWeightEntry {
  id: string;
  date: string;
  kg: number;
}

export interface Settings {
  sound: boolean;
  vibration: boolean;
}

export interface AppState {
  schemaVersion: number;
  profile: Profile | null;
  program: Program | null;
  sessions: WorkoutSession[];
  bodyWeights: BodyWeightEntry[];
  settings: Settings;
  exerciseWeights: Record<ExerciseId, number>;
}

export interface Backup {
  app: 'start';
  version: number;
  exportedAt: string;
  data: AppState;
}

export interface WeightSuggestion {
  weightKg?: number;
  reps?: number;
  reason: 'first-time' | 'easy' | 'ok' | 'hard' | 'bodyweight';
}
