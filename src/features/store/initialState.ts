import type { AppState } from '@/types';

export const SCHEMA_VERSION = 1;
export const STORAGE_KEY = 'start.app.v1';

export function createInitialState(): AppState {
  return {
    schemaVersion: SCHEMA_VERSION,
    profile: null,
    program: null,
    sessions: [],
    bodyWeights: [],
    settings: {
      sound: true,
      vibration: true,
    },
    exerciseWeights: {},
  };
}
