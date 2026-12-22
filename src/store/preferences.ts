import { create } from 'zustand';
import { persist, type PersistStorage } from 'zustand/middleware';
import { z } from 'zod';
import { STORAGE_KEYS } from '../services/storage/keys';
import { createZustandStorage } from '../services/storage/zustandStorage';

/** The part of the store that is written to disk. */
export const preferencesSchema = z.object({
  reducedMotion: z.boolean(),
  showGuides: z.boolean(),
  lastOpenedModule: z.string().nullable(),
});

export type Preferences = z.infer<typeof preferencesSchema>;

export const PREFERENCES_DEFAULTS: Preferences = {
  reducedMotion: false,
  showGuides: true,
  lastOpenedModule: null,
};

export interface PreferencesActions {
  setReducedMotion(value: boolean): void;
  setShowGuides(value: boolean): void;
  recordModuleOpen(slug: string): void;
  resetPreferences(): void;
}

export type PreferencesStore = Preferences & PreferencesActions;

/**
 * Persisted state is untrusted input: an older version of the app, or a hand
 * edited value, must not crash the first screen. Fields are checked one by one,
 * so one bad value does not throw away the rest of the user's settings.
 */
export function mergePersistedPreferences(
  persisted: unknown,
  current: PreferencesStore,
): PreferencesStore {
  if (typeof persisted !== 'object' || persisted === null) {
    return current;
  }

  const candidate = persisted as Record<string, unknown>;
  const restored: Partial<Preferences> = {};

  const reducedMotion = z.boolean().safeParse(candidate.reducedMotion);
  if (reducedMotion.success) {
    restored.reducedMotion = reducedMotion.data;
  }

  const showGuides = z.boolean().safeParse(candidate.showGuides);
  if (showGuides.success) {
    restored.showGuides = showGuides.data;
  }

  const lastOpenedModule = z.string().nullable().safeParse(candidate.lastOpenedModule);
  if (lastOpenedModule.success) {
    restored.lastOpenedModule = lastOpenedModule.data;
  }

  return { ...current, ...restored };
}

export function createPreferencesStore(
  storage: PersistStorage<Preferences> = createZustandStorage<Preferences>(),
) {
  return create<PreferencesStore>()(
    persist<PreferencesStore, [], [], Preferences>(
      (set) => ({
        ...PREFERENCES_DEFAULTS,
        setReducedMotion: (value) => set({ reducedMotion: value }),
        setShowGuides: (value) => set({ showGuides: value }),
        recordModuleOpen: (slug) => set({ lastOpenedModule: slug }),
        resetPreferences: () => set({ ...PREFERENCES_DEFAULTS }),
      }),
      {
        name: STORAGE_KEYS.preferences,
        version: 1,
        storage,
        partialize: (state) => ({
          reducedMotion: state.reducedMotion,
          showGuides: state.showGuides,
          lastOpenedModule: state.lastOpenedModule,
        }),
        merge: mergePersistedPreferences,
      },
    ),
  );
}

export const usePreferencesStore = createPreferencesStore();
