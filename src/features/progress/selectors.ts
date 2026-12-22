import { LESSONS, type Lesson } from '../curriculum';
import type { LessonProgress, LessonProgressMap, QuizAttempt } from '../../store/learner';

export interface ProgressSummary {
  total: number;
  completed: number;
  ratio: number;
}

export interface LessonEntry {
  lesson: Lesson;
  entry: LessonProgress;
}

export function summarize(total: number, completed: number): ProgressSummary {
  return { total, completed, ratio: total > 0 ? completed / total : 0 };
}

export function isCompleted(progress: LessonProgressMap, slug: string): boolean {
  return Boolean(progress[slug]?.completedAt);
}

export function moduleProgress(moduleSlug: string, progress: LessonProgressMap): ProgressSummary {
  const lessons = LESSONS.filter((lesson) => lesson.moduleSlug === moduleSlug);
  const completed = lessons.filter((lesson) => isCompleted(progress, lesson.slug)).length;
  return summarize(lessons.length, completed);
}

export function overallProgress(progress: LessonProgressMap): ProgressSummary {
  const completed = LESSONS.filter((lesson) => isCompleted(progress, lesson.slug)).length;
  return summarize(LESSONS.length, completed);
}

/** Every lesson with an entry, newest first. Used for "recent" and "continue". */
export function lessonEntries(progress: LessonProgressMap): LessonEntry[] {
  return Object.entries(progress)
    .map(([slug, entry]) => {
      const lesson = LESSONS.find((candidate) => candidate.slug === slug);
      return lesson ? { lesson, entry } : null;
    })
    .filter((value): value is LessonEntry => value !== null)
    .sort((a, b) => b.entry.updatedAt.localeCompare(a.entry.updatedAt));
}

export function recentLessons(progress: LessonProgressMap, limit = 3): LessonEntry[] {
  return lessonEntries(progress).slice(0, limit);
}

/** The lesson to offer on the home screen: started, not finished. */
export function continueLesson(progress: LessonProgressMap): LessonEntry | null {
  const open = lessonEntries(progress).find(({ entry }) => !entry.completedAt);
  return open ?? null;
}

/** The first lesson in catalogue order that has not been completed. */
export function nextUnfinishedLesson(progress: LessonProgressMap): Lesson | null {
  return LESSONS.find((lesson) => !isCompleted(progress, lesson.slug)) ?? null;
}

export function completedLessons(progress: LessonProgressMap): LessonEntry[] {
  return lessonEntries(progress).filter(({ entry }) => entry.completedAt !== null);
}

export function attemptsForQuiz(attempts: readonly QuizAttempt[], quizId: string): QuizAttempt[] {
  return attempts.filter((attempt) => attempt.quizId === quizId);
}

export function bestScore(attempts: readonly QuizAttempt[], quizId: string): QuizAttempt | null {
  const own = attemptsForQuiz(attempts, quizId);
  if (own.length === 0) {
    return null;
  }
  return own.reduce((best, attempt) =>
    attempt.score / attempt.total > best.score / best.total ? attempt : best,
  );
}
