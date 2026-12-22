import { createMemoryBackend } from '../../src/services/storage/backend';
import { createZustandStorage } from '../../src/services/storage/zustandStorage';
import {
  LEARNER_DEFAULTS,
  createLearnerStore,
  learnerProfileSchema,
  mergePersistedLearner,
  persistedLearnerSchema,
} from '../../src/store/learner';

function createStore() {
  return createLearnerStore(createZustandStorage(createMemoryBackend()));
}

const draft = {
  displayName: '  Bilal ',
  level: 'preparatory' as const,
  subjects: ['geometry', 'vectors'] as const,
  goals: ['Understand the basics'] as const,
};

describe('learner store', () => {
  it('starts empty', () => {
    const store = createStore();
    expect(store.getState().profile).toBeNull();
    expect(store.getState().lessons).toEqual({});
    expect(store.getState().attempts).toEqual([]);
  });

  it('saves a trimmed profile and keeps its creation date on later edits', () => {
    const store = createStore();
    store.getState().saveProfile({ ...draft, subjects: [...draft.subjects], goals: [...draft.goals] });
    const first = store.getState().profile;
    expect(first?.displayName).toBe('Bilal');

    store.getState().saveProfile({
      ...draft,
      displayName: 'Bilal B.',
      subjects: [...draft.subjects],
      goals: [...draft.goals],
    });
    expect(store.getState().profile?.displayName).toBe('Bilal B.');
    expect(store.getState().profile?.createdAt).toBe(first?.createdAt);
  });

  it('records the furthest step reached without losing a completion', () => {
    const store = createStore();
    store.getState().setLessonStep('five-solids', 2);
    store.getState().completeLesson('five-solids');
    store.getState().setLessonStep('five-solids', 1);
    expect(store.getState().lessons['five-solids'].step).toBe(2);
    expect(store.getState().lessons['five-solids'].completedAt).not.toBeNull();
  });

  it('keeps quiz attempts newest first and capped', () => {
    const store = createStore();
    for (let index = 0; index < 60; index += 1) {
      store.getState().recordAttempt({ quizId: 'geometry-counts', score: index % 4, total: 4 });
    }
    const attempts = store.getState().attempts;
    expect(attempts).toHaveLength(50);
    expect(attempts[0].at >= attempts[attempts.length - 1].at).toBe(true);
  });

  it('resets progress but keeps the profile', () => {
    const store = createStore();
    store.getState().saveProfile({ ...draft, subjects: [...draft.subjects], goals: [...draft.goals] });
    store.getState().completeLesson('five-solids');
    store.getState().recordAttempt({ quizId: 'geometry-counts', score: 2, total: 4 });

    store.getState().resetProgress();
    expect(store.getState().lessons).toEqual({});
    expect(store.getState().attempts).toEqual([]);
    expect(store.getState().profile?.displayName).toBe('Bilal');
  });

  it('keeps readable persisted fields and drops corrupt ones', () => {
    const store = createStore();
    const current = store.getState();

    const merged = mergePersistedLearner(
      {
        profile: { displayName: 'Bilal', level: 'preparatory', subjects: ['geometry'], goals: [], createdAt: 'now' },
        lessons: { 'five-solids': { step: 1, completedAt: null, updatedAt: 'now' } },
        attempts: 'not an array',
      },
      current,
    );

    expect(merged.profile?.displayName).toBe('Bilal');
    expect(merged.lessons['five-solids'].step).toBe(1);
    expect(merged.attempts).toEqual(LEARNER_DEFAULTS.attempts);

    expect(mergePersistedLearner(null, current).profile).toBeNull();
    expect(mergePersistedLearner('nonsense', current).lessons).toEqual({});
  });

  it('validates the persisted shape', () => {
    expect(
      persistedLearnerSchema.safeParse({ profile: null, lessons: {}, attempts: [] }).success,
    ).toBe(true);
    expect(persistedLearnerSchema.safeParse({ profile: null, lessons: [] }).success).toBe(false);
  });

  it('refuses a profile with no subject', () => {
    expect(
      learnerProfileSchema.safeParse({
        displayName: 'Bilal',
        level: 'preparatory',
        subjects: [],
        goals: [],
        createdAt: 'now',
      }).success,
    ).toBe(false);
  });
});
