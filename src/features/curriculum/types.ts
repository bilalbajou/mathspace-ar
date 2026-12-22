import { z } from 'zod';
import { MODULE_SLUGS } from '../catalog/modules';

export const DIFFICULTIES = ['beginner', 'intermediate', 'advanced'] as const;

export const difficultySchema = z.enum(DIFFICULTIES);

export type Difficulty = (typeof DIFFICULTIES)[number];

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

/** The illustration a lesson step or module asks for. */
export const FIGURE_VARIANTS = ['polyhedron', 'curve', 'vectors', 'transform', 'grid'] as const;

export const figureSchema = z.enum(FIGURE_VARIANTS);

export type FigureVariant = (typeof FIGURE_VARIANTS)[number];

export const lessonStepSchema = z.object({
  title: z.string().min(1),
  body: z.string().min(1),
  figure: figureSchema.nullable(),
  figureCaption: z.string().min(1).nullable(),
});

export type LessonStep = z.infer<typeof lessonStepSchema>;

export const lessonSchema = z.object({
  slug: z.string().min(1),
  moduleSlug: z.enum(MODULE_SLUGS),
  title: z.string().min(1),
  summary: z.string().min(1),
  minutes: z.number().int().positive(),
  difficulty: difficultySchema,
  steps: z.array(lessonStepSchema).min(1),
  takeaway: z.string().min(1),
});

export type Lesson = z.infer<typeof lessonSchema>;

export const quizQuestionSchema = z
  .object({
    id: z.string().min(1),
    prompt: z.string().min(1),
    options: z.array(z.string().min(1)).min(2),
    correctIndex: z.number().int().min(0),
    explanation: z.string().min(1),
  })
  .refine((question) => question.correctIndex < question.options.length, {
    message: 'correctIndex must point at one of the options',
    path: ['correctIndex'],
  });

export type QuizQuestion = z.infer<typeof quizQuestionSchema>;

export const quizSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  moduleSlug: z.enum(MODULE_SLUGS),
  difficulty: difficultySchema,
  questions: z.array(quizQuestionSchema).min(1),
});

export type Quiz = z.infer<typeof quizSchema>;

export const challengeSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  blurb: z.string().min(1),
  quizId: z.string().min(1),
  difficulty: difficultySchema,
  estimateMinutes: z.number().int().positive(),
});

export type Challenge = z.infer<typeof challengeSchema>;
