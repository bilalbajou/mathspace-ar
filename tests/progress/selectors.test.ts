import { LESSONS } from '../../src/features/curriculum';
import {
  attemptsForQuiz,
  bestScore,
  completedLessons,
  continueLesson,
  isCompleted,
  lessonEntries,
  moduleProgress,
  nextUnfinishedLesson,
  overallProgress,
  recentLessons,
} from '../../src/features/progress/selectors';
import type { LessonProgressMap, QuizAttempt } from '../../src/store/learner';

const at = (minutes: number) => new Date(2026, 11, 22, 9, minutes).toISOString();

const progress: LessonProgressMap = {
  'five-solids': { step: 3, completedAt: at(10), updatedAt: at(10) },
  'euler-relation': { step: 1, completedAt: null, updatedAt: at(20) },
  'reading-curves': { step: 0, completedAt: null, updatedAt: at(5) },
};

describe('progress selectors', () => {
  it('counts a module against the lessons that exist', () => {
    const geometry = moduleProgress('geometry', progress);
    expect(geometry.total).toBe(LESSONS.filter((lesson) => lesson.moduleSlug === 'geometry').length);
    expect(geometry.completed).toBe(1);
    expect(geometry.ratio).toBeCloseTo(0.5);
  });

  it('counts the whole catalogue', () => {
    const overall = overallProgress(progress);
    expect(overall.total).toBe(LESSONS.length);
    expect(overall.completed).toBe(1);
  });

  it('treats a lesson as complete only with a completion date', () => {
    expect(isCompleted(progress, 'five-solids')).toBe(true);
    expect(isCompleted(progress, 'euler-relation')).toBe(false);
    expect(isCompleted(progress, 'unknown')).toBe(false);
  });

  it('orders recent lessons by the last update', () => {
    expect(lessonEntries(progress).map(({ lesson }) => lesson.slug)).toEqual([
      'euler-relation',
      'five-solids',
      'reading-curves',
    ]);
    expect(recentLessons(progress, 2)).toHaveLength(2);
  });

  it('offers the most recently touched unfinished lesson to continue', () => {
    expect(continueLesson(progress)?.lesson.slug).toBe('euler-relation');
    expect(continueLesson({})).toBeNull();
  });

  it('suggests the first lesson that is still open', () => {
    expect(nextUnfinishedLesson(progress)?.slug).toBe('euler-relation');
    expect(nextUnfinishedLesson({})?.slug).toBe(LESSONS[0].slug);
    const allDone = Object.fromEntries(
      LESSONS.map((lesson) => [lesson.slug, { step: 1, completedAt: at(1), updatedAt: at(1) }]),
    );
    expect(nextUnfinishedLesson(allDone)).toBeNull();
  });

  it('lists only completed lessons', () => {
    expect(completedLessons(progress).map(({ lesson }) => lesson.slug)).toEqual(['five-solids']);
  });

  it('ignores entries for lessons that are no longer in the catalogue', () => {
    const stale = { ...progress, 'removed-lesson': { step: 1, completedAt: at(1), updatedAt: at(1) } };
    expect(lessonEntries(stale)).toHaveLength(3);
    expect(overallProgress(stale).completed).toBe(1);
  });

  it('picks the best attempt by ratio, not by raw score', () => {
    const attempts: QuizAttempt[] = [
      // Two of three beats three of five, even though the raw score is lower.
      { quizId: 'a', score: 2, total: 3, at: at(1) },
      { quizId: 'a', score: 3, total: 5, at: at(2) },
      { quizId: 'b', score: 1, total: 1, at: at(3) },
    ];
    expect(attemptsForQuiz(attempts, 'a')).toHaveLength(2);
    expect(bestScore(attempts, 'a')?.at).toBe(at(1));
    expect(bestScore(attempts, 'b')?.score).toBe(1);
    expect(bestScore(attempts, 'missing')).toBeNull();
  });
});
