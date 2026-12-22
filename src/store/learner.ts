import { create } from 'zustand';
import { persist, type PersistStorage } from 'zustand/middleware';
import { z } from 'zod';
import { MODULE_SLUGS } from '../features/catalog/modules';
import { STORAGE_KEYS } from '../services/storage/keys';
import { createZustandStorage } from '../services/storage/zustandStorage';

export const LEVELS = ['middle-school', 'high-school', 'preparatory', 'university'] as const;

export type Level = (typeof LEVELS)[number];

export const LEVEL_LABELS: Record<Level, string> = {
  'middle-school': 'Middle school',
  'high-school': 'High school',
  preparatory: 'Preparatory classes',
  university: 'University',
};

export const GOALS = [
  'Understand the basics',
  'Prepare for an exam',
  'Revise quickly',
  'Go further',
] as const;

export type Goal = (typeof GOALS)[number];

export const learnerProfileSchema = z.object({
  displayName: z.string().trim().min(2).max(40),
  level: z.enum(LEVELS),
  subjects: z.array(z.enum(MODULE_SLUGS)).min(1),
  goals: z.array(z.enum(GOALS)).max(3),
  createdAt: z.string(),
});

export type LearnerProfile = z.infer<typeof learnerProfileSchema>;

export type ProfileDraft = Omit<LearnerProfile, 'createdAt'>;

export const lessonProgressSchema = z.object({
  /** Furthest step reached, zero based. */
  step: z.number().int().min(0),
  completedAt: z.string().nullable(),
  updatedAt: z.string(),
});

export type LessonProgress = z.infer<typeof lessonProgressSchema>;

export type LessonProgressMap = Record<string, LessonProgress>;

export const quizAttemptSchema = z.object({
  quizId: z.string().min(1),
  score: z.number().int().min(0),
  total: z.number().int().min(1),
  at: z.string(),
});

export type QuizAttempt = z.infer<typeof quizAttemptSchema>;

export const persistedLearnerSchema = z.object({
  profile: learnerProfileSchema.nullable(),
  lessons: z.record(z.string(), lessonProgressSchema),
  attempts: z.array(quizAttemptSchema),
});

export type PersistedLearner = z.infer<typeof persistedLearnerSchema>;

export interface LearnerActions {
  saveProfile(draft: ProfileDraft): void;
  clearProfile(): void;
  setLessonStep(slug: string, step: number): void;
  completeLesson(slug: string): void;
  recordAttempt(input: { quizId: string; score: number; total: number }): void;
  resetProgress(): void;
}

export type LearnerStore = PersistedLearner & LearnerActions;

export const LEARNER_DEFAULTS: PersistedLearner = {
  profile: null,
  lessons: {},
  attempts: [],
};

const MAX_ATTEMPTS = 50;

/**
 * Everything written by a previous version is untrusted. Each part is checked
 * on its own, so one unreadable lesson entry cannot wipe a student's profile.
 */
export function mergePersistedLearner(
  persisted: unknown,
  current: LearnerStore,
): LearnerStore {
  if (typeof persisted !== 'object' || persisted === null) {
    return current;
  }

  const candidate = persisted as Record<string, unknown>;
  const restored: Partial<PersistedLearner> = {};

  const profile = learnerProfileSchema.nullable().safeParse(candidate.profile);
  if (profile.success) {
    restored.profile = profile.data;
  }

  const lessons = z.record(z.string(), lessonProgressSchema).safeParse(candidate.lessons);
  if (lessons.success) {
    restored.lessons = lessons.data;
  }

  const attempts = z.array(quizAttemptSchema).safeParse(candidate.attempts);
  if (attempts.success) {
    restored.attempts = attempts.data;
  }

  return { ...current, ...restored };
}

export function createLearnerStore(
  storage: PersistStorage<PersistedLearner> = createZustandStorage<PersistedLearner>(),
) {
  return create<LearnerStore>()(
    persist<LearnerStore, [], [], PersistedLearner>(
      (set) => ({
        ...LEARNER_DEFAULTS,

        saveProfile: (draft) =>
          set((state) => ({
            profile: {
              ...draft,
              displayName: draft.displayName.trim(),
              createdAt: state.profile?.createdAt ?? new Date().toISOString(),
            },
          })),

        clearProfile: () => set({ profile: null }),

        setLessonStep: (slug, step) =>
          set((state) => {
            const now = new Date().toISOString();
            const existing = state.lessons[slug];
            const nextStep = Math.max(step, existing?.step ?? 0);
            return {
              lessons: {
                ...state.lessons,
                [slug]: {
                  step: nextStep,
                  completedAt: existing?.completedAt ?? null,
                  updatedAt: now,
                },
              },
            };
          }),

        completeLesson: (slug) =>
          set((state) => {
            const now = new Date().toISOString();
            const existing = state.lessons[slug];
            return {
              lessons: {
                ...state.lessons,
                [slug]: {
                  step: existing?.step ?? 0,
                  completedAt: existing?.completedAt ?? now,
                  updatedAt: now,
                },
              },
            };
          }),

        recordAttempt: ({ quizId, score, total }) =>
          set((state) => ({
            attempts: [
              { quizId, score, total, at: new Date().toISOString() },
              ...state.attempts,
            ].slice(0, MAX_ATTEMPTS),
          })),

        resetProgress: () => set({ lessons: {}, attempts: [] }),
      }),
      {
        name: STORAGE_KEYS.learner,
        version: 1,
        storage,
        partialize: (state) => ({
          profile: state.profile,
          lessons: state.lessons,
          attempts: state.attempts,
        }),
        merge: mergePersistedLearner,
      },
    ),
  );
}

export const useLearnerStore = createLearnerStore();
