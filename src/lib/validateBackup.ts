import { SCHEMA_VERSION } from '@/features/store/initialState';
import type {
  AppState,
  Backup,
  ExercisePrescription,
  Goal,
  Location,
  Profile,
  Program,
  ProgramDay,
  ProgramPhase,
  ProgramWeek,
  SessionStatus,
  SetEntry,
  Settings,
  WorkoutSession,
  WorkoutTemplate,
} from '@/types';

export type BackupValidation =
  | { ok: true; data: AppState }
  | { ok: false; error: string; data?: undefined };

const GOALS: Goal[] = ['fitness', 'fatloss', 'strength', 'habit'];
const LOCATIONS: Location[] = ['gym', 'home'];
const SESSION_STATUSES: SessionStatus[] = ['active', 'completed', 'exited'];
const PHASES: ProgramPhase[] = ['adaptation', 'progress', 'deload', 'consolidation'];

export function exportBackup(state: AppState): Backup {
  return {
    app: 'start',
    version: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    data: state,
  };
}

export function validateBackup(value: unknown): BackupValidation {
  if (!isRecord(value)) {
    return { ok: false, error: 'Файл не похож на резервную копию' };
  }
  if (value.app !== 'start') {
    return { ok: false, error: 'Это резервная копия другого приложения' };
  }
  if (value.version !== SCHEMA_VERSION) {
    return { ok: false, error: 'Неподдерживаемая версия резервной копии' };
  }
  if (!isAppState(value.data)) {
    return { ok: false, error: 'Данные резервной копии повреждены или неполные' };
  }
  return { ok: true, data: value.data };
}

export function parseBackup(json: string): BackupValidation {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return { ok: false, error: 'Не удалось прочитать JSON' };
  }
  return validateBackup(parsed);
}

export function isAppState(value: unknown): value is AppState {
  if (!isRecord(value)) return false;
  if (typeof value.schemaVersion !== 'number') return false;
  if (value.profile !== null && !isProfile(value.profile)) return false;
  if (value.program !== null && !isProgram(value.program)) return false;
  if (!Array.isArray(value.sessions) || !value.sessions.every(isSession)) return false;
  if (!Array.isArray(value.bodyWeights) || !value.bodyWeights.every(isBodyWeight)) return false;
  if (!isSettings(value.settings)) return false;
  if (!isRecord(value.exerciseWeights)) return false;
  if (!Object.values(value.exerciseWeights).every((weight) => typeof weight === 'number')) return false;
  return true;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isGoal(value: unknown): value is Goal {
  return typeof value === 'string' && GOALS.includes(value as Goal);
}

function isLocation(value: unknown): value is Location {
  return typeof value === 'string' && LOCATIONS.includes(value as Location);
}

function isProfile(value: unknown): value is Profile {
  if (!isRecord(value)) return false;
  if (!isGoal(value.goal) || !isLocation(value.location)) return false;
  if (
    !Array.isArray(value.homeAbilities) ||
    !value.homeAbilities.every((id) => typeof id === 'string')
  ) {
    return false;
  }
  if (value.daysPerWeek !== 2 && value.daysPerWeek !== 3 && value.daysPerWeek !== 4) return false;
  if (
    !Array.isArray(value.trainingDays) ||
    !value.trainingDays.every(
      (day) => typeof day === 'number' && Number.isInteger(day) && day >= 0 && day <= 6,
    )
  ) {
    return false;
  }
  if (value.weeks !== 4 && value.weeks !== 8 && value.weeks !== 12) return false;
  if (typeof value.createdAt !== 'string' || Number.isNaN(Date.parse(value.createdAt))) return false;
  if (value.name !== undefined && typeof value.name !== 'string') return false;
  return true;
}

function isProgram(value: unknown): value is Program {
  if (!isRecord(value)) return false;
  if (typeof value.id !== 'string' || typeof value.createdAt !== 'string') return false;
  if (!isProfile(value.profile)) return false;
  if (!Array.isArray(value.weeks) || value.weeks.length === 0) return false;
  return value.weeks.every(isProgramWeek);
}

function isProgramWeek(value: unknown): value is ProgramWeek {
  if (!isRecord(value)) return false;
  if (typeof value.index !== 'number') return false;
  if (typeof value.phase !== 'string' || !PHASES.includes(value.phase as ProgramPhase)) return false;
  if (!Array.isArray(value.days) || value.days.length !== 7) return false;
  return value.days.every(isProgramDay);
}

function isProgramDay(value: unknown): value is ProgramDay {
  if (!isRecord(value)) return false;
  if (typeof value.weekday !== 'number' || value.weekday < 0 || value.weekday > 6) return false;
  if (value.kind === 'rest') return true;
  if (value.kind === 'workout') return isTemplate(value.template);
  return false;
}

function isTemplate(value: unknown): value is WorkoutTemplate {
  if (!isRecord(value)) return false;
  if (typeof value.id !== 'string' || typeof value.title !== 'string') return false;
  if (typeof value.estimatedMinutes !== 'number') return false;
  if (!Array.isArray(value.focus) || !value.focus.every((item) => typeof item === 'string')) {
    return false;
  }
  if (!Array.isArray(value.blocks) || !value.blocks.every(isPrescription)) return false;
  if (value.finisher !== undefined && !isPrescription(value.finisher)) return false;
  return true;
}

function isPrescription(value: unknown): value is ExercisePrescription {
  if (!isRecord(value)) return false;
  return (
    typeof value.exerciseId === 'string' &&
    typeof value.sets === 'number' &&
    typeof value.repMin === 'number' &&
    typeof value.repMax === 'number' &&
    typeof value.restSec === 'number'
  );
}

function isSession(value: unknown): value is WorkoutSession {
  if (!isRecord(value)) return false;
  if (typeof value.id !== 'string' || typeof value.programId !== 'string') return false;
  if (typeof value.status !== 'string') return false;
  if (!SESSION_STATUSES.includes(value.status as SessionStatus)) return false;
  if (typeof value.weekIndex !== 'number' || typeof value.weekday !== 'number') return false;
  if (typeof value.startedAt !== 'string' || Number.isNaN(Date.parse(value.startedAt))) return false;
  if (value.finishedAt !== undefined && typeof value.finishedAt !== 'string') return false;
  if (!isTemplate(value.template)) return false;
  if (!Array.isArray(value.entries) || !value.entries.every(isSetEntry)) return false;
  return true;
}

function isSetEntry(value: unknown): value is SetEntry {
  if (!isRecord(value)) return false;
  if (typeof value.exerciseId !== 'string') return false;
  if (typeof value.setIndex !== 'number' || typeof value.reps !== 'number') return false;
  if (typeof value.completed !== 'boolean') return false;
  if (value.weightKg !== undefined && typeof value.weightKg !== 'number') return false;
  return true;
}

function isBodyWeight(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.date === 'string' &&
    typeof value.kg === 'number' &&
    Number.isFinite(value.kg)
  );
}

function isSettings(value: unknown): value is Settings {
  if (!isRecord(value)) return false;
  return typeof value.sound === 'boolean' && typeof value.vibration === 'boolean';
}
