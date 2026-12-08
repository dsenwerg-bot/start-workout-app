import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { generateProgram } from '@/features/program/generator';
import { formatDateKey } from '@/lib/dates';
import { isAppState } from '@/lib/validateBackup';
import type { AppState, Feeling, Profile, SetEntry, Settings, WorkoutSession } from '@/types';
import { createInitialState, SCHEMA_VERSION, STORAGE_KEY } from './initialState';

export interface AppActions {
  saveProfile: (profile: Profile) => void;
  generateNewProgram: (profile: Profile, now?: Date) => void;
  startSession: (weekIndex: number, weekday: number, date?: Date) => string | null;
  logSet: (sessionId: string, entry: SetEntry) => void;
  setFeeling: (sessionId: string, feeling: Feeling) => void;
  finishSession: (
    sessionId: string,
    options?: { feeling?: Feeling; note?: string; now?: Date },
  ) => void;
  abandonSession: (sessionId: string) => void;
  updateBodyWeight: (kg: number, date?: Date) => void;
  removeBodyWeight: (id: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  restartOnboarding: () => void;
  transferWorkout: (weekIndex: number, fromWeekday: number, toWeekday: number) => void;
  importBackup: (data?: AppState) => void;
  resetAll: () => void;
}

export type AppStore = AppState & AppActions;

function makeId(prefix: string): string {
  const uuid = globalThis.crypto?.randomUUID?.();
  return uuid ? `${prefix}-${uuid}` : `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      ...createInitialState(),

      saveProfile: (profile) => {
        set({ profile });
      },

      generateNewProgram: (profile, now = new Date()) => {
        const program = generateProgram(profile, now);
        set({ profile, program });
      },

      startSession: (weekIndex, weekday, date = new Date()) => {
        const state = get();
        const active = state.sessions.find((session) => session.status === 'active');
        if (active) return active.id;

        const program = state.program;
        const day = program?.weeks[weekIndex]?.days[weekday];
        if (!program || !day || day.kind !== 'workout' || !day.template) return null;

        const session: WorkoutSession = {
          id: makeId('session'),
          programId: program.id,
          weekIndex,
          weekday,
          template: day.template,
          startedAt: date.toISOString(),
          status: 'active',
          entries: [],
        };

        set((current) => ({ sessions: [...current.sessions, session] }));
        return session.id;
      },

      logSet: (sessionId, entry) => {
        set((state) => ({
          sessions: state.sessions.map((session) => {
            if (session.id !== sessionId) return session;
            const index = session.entries.findIndex(
              (item) => item.exerciseId === entry.exerciseId && item.setIndex === entry.setIndex,
            );
            const entries =
              index >= 0
                ? session.entries.map((item, itemIndex) => (itemIndex === index ? entry : item))
                : [...session.entries, entry];
            return { ...session, entries };
          }),
        }));
      },

      setFeeling: (sessionId, feeling) => {
        set((state) => ({
          sessions: state.sessions.map((session) =>
            session.id === sessionId ? { ...session, feeling } : session,
          ),
        }));
      },

      finishSession: (sessionId, options = {}) => {
        const { feeling, note, now = new Date() } = options;
        set((state) => ({
          sessions: state.sessions.map((session) => {
            if (session.id !== sessionId || session.status !== 'active') return session;
            const startedAt = new Date(session.startedAt).getTime();
            const durationSec = Number.isFinite(startedAt)
              ? Math.max(0, Math.round((now.getTime() - startedAt) / 1000))
              : undefined;
            return {
              ...session,
              status: 'completed',
              finishedAt: now.toISOString(),
              durationSec,
              ...(feeling ? { feeling } : {}),
              ...(note !== undefined ? { note } : {}),
            };
          }),
        }));
      },

      abandonSession: (sessionId) => {
        const now = new Date().toISOString();
        set((state) => ({
          sessions: state.sessions.map((session) =>
            session.id === sessionId && session.status === 'active'
              ? { ...session, status: 'exited', finishedAt: session.finishedAt ?? now }
              : session,
          ),
        }));
      },

      updateBodyWeight: (kg, date = new Date()) => {
        if (!Number.isFinite(kg) || kg <= 0) return;
        const dateKey = formatDateKey(date);
        set((state) => {
          const existing = state.bodyWeights.find((entry) => entry.date === dateKey);
          const entry = { id: existing?.id ?? makeId('weight'), date: dateKey, kg };
          const bodyWeights = [
            ...state.bodyWeights.filter((item) => item.date !== dateKey),
            entry,
          ].sort((a, b) => a.date.localeCompare(b.date));
          return { bodyWeights };
        });
      },

      removeBodyWeight: (id) => {
        set((state) => ({
          bodyWeights: state.bodyWeights.filter((entry) => entry.id !== id),
        }));
      },

      updateSettings: (patch) => {
        set((state) => ({ settings: { ...state.settings, ...patch } }));
      },

      restartOnboarding: () => {
        set({ profile: null, program: null });
      },

      transferWorkout: (weekIndex, fromWeekday, toWeekday) => {
        set((state) => {
          const program = state.program;
          const week = program?.weeks[weekIndex];
          if (!program || !week) return {};
          const from = week.days[fromWeekday];
          const to = week.days[toWeekday];
          if (!from || !to || from.kind !== 'workout' || to.kind !== 'rest') return {};

          const days = week.days.map((day, index) => {
            if (index === fromWeekday) return { weekday: fromWeekday, kind: 'rest' as const };
            if (index === toWeekday) {
              return { ...to, kind: 'workout' as const, template: from.template };
            }
            return day;
          });

          return {
            program: {
              ...program,
              weeks: program.weeks.map((item, index) =>
                index === weekIndex ? { ...item, days } : item,
              ),
            },
          };
        });
      },

      importBackup: (data) => {
        if (!isAppState(data)) return;
        set({
          schemaVersion: data.schemaVersion,
          profile: data.profile,
          program: data.program,
          sessions: data.sessions,
          bodyWeights: data.bodyWeights,
          settings: data.settings,
          exerciseWeights: data.exerciseWeights,
        });
      },

      resetAll: () => {
        set(createInitialState());
      },
    }),
    {
      name: STORAGE_KEY,
      version: SCHEMA_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: (state): AppState => ({
        schemaVersion: state.schemaVersion,
        profile: state.profile,
        program: state.program,
        sessions: state.sessions,
        bodyWeights: state.bodyWeights,
        settings: state.settings,
        exerciseWeights: state.exerciseWeights,
      }),
    },
  ),
);
