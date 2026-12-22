import { createMemoryBackend } from '../../src/services/storage/backend';
import { createZustandStorage } from '../../src/services/storage/zustandStorage';
import {
  PREFERENCES_DEFAULTS,
  createPreferencesStore,
  mergePersistedPreferences,
  preferencesSchema,
} from '../../src/store/preferences';

function createStore() {
  return createPreferencesStore(createZustandStorage(createMemoryBackend()));
}

describe('preferences store', () => {
  it('starts from the documented defaults', () => {
    const store = createStore();
    expect(store.getState().reducedMotion).toBe(PREFERENCES_DEFAULTS.reducedMotion);
    expect(store.getState().showGuides).toBe(PREFERENCES_DEFAULTS.showGuides);
    expect(store.getState().lastOpenedModule).toBeNull();
  });

  it('updates and resets preferences', () => {
    const store = createStore();
    store.getState().setReducedMotion(true);
    store.getState().setShowGuides(false);
    store.getState().recordModuleOpen('vectors');
    expect(store.getState().reducedMotion).toBe(true);
    expect(store.getState().showGuides).toBe(false);
    expect(store.getState().lastOpenedModule).toBe('vectors');

    store.getState().resetPreferences();
    expect(store.getState().reducedMotion).toBe(false);
    expect(store.getState().showGuides).toBe(true);
    expect(store.getState().lastOpenedModule).toBeNull();
  });

  it('keeps valid persisted fields and ignores corrupt ones', () => {
    const store = createStore();
    const current = store.getState();

    const merged = mergePersistedPreferences({ reducedMotion: true, showGuides: 'yes' }, current);
    expect(merged.reducedMotion).toBe(true);
    expect(merged.showGuides).toBe(PREFERENCES_DEFAULTS.showGuides);

    expect(mergePersistedPreferences(null, current).showGuides).toBe(PREFERENCES_DEFAULTS.showGuides);
    expect(mergePersistedPreferences('nonsense', current).reducedMotion).toBe(false);
  });

  it('validates the persisted shape', () => {
    expect(preferencesSchema.safeParse({ reducedMotion: true, showGuides: true, lastOpenedModule: null }).success).toBe(true);
    expect(preferencesSchema.safeParse({ reducedMotion: 'true' }).success).toBe(false);
  });
});
