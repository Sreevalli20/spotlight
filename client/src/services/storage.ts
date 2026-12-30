import { createInitialSeedState, SEEDED_VERSION } from '../data/seedData';
import { StoredAppState } from '../types';

const STORAGE_KEY = 'skillsphere_state_v2';

/**
 * Storage repository abstraction.
 * Designed so a Serverpod RPC client can later replace these local methods
 * without changing UI components or domain calculation modules.
 */
export const storageService = {
  load(): StoredAppState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = createInitialSeedState();
        this.save(seeded);
        return seeded;
      }
      const parsed = JSON.parse(raw) as Partial<StoredAppState>;
      if (!parsed || parsed.seededVersion !== SEEDED_VERSION || !Array.isArray(parsed.users)) {
        const seeded = createInitialSeedState();
        this.save(seeded);
        return seeded;
      }
      return parsed as StoredAppState;
    } catch {
      const seeded = createInitialSeedState();
      this.save(seeded);
      return seeded;
    }
  },

  save(state: StoredAppState): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues safely and keep runtime state responsive
    }
  },

  reset(): StoredAppState {
    const seeded = createInitialSeedState();
    this.save(seeded);
    return seeded;
  },

  generateId(prefix: string): string {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  },
};
