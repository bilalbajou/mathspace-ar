import { MODULE_SLUGS } from '../../src/features/catalog/modules';
import {
  CHALLENGES,
  LESSONS,
  QUIZZES,
  getAdjacentLesson,
  getChallenge,
  getLesson,
  getQuiz,
  lessonsForModule,
  quizzesForModule,
} from '../../src/features/curriculum';
import { SOLIDS, eulerCheck } from '../../src/features/geometry/solids';

describe('curriculum integrity', () => {
  it('gives every lesson a unique slug that resolves', () => {
    const slugs = LESSONS.map((lesson) => lesson.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) {
      expect(getLesson(slug)?.slug).toBe(slug);
    }
    expect(getLesson('missing')).toBeUndefined();
  });

  it('attaches every lesson to a real module that has at least one lesson', () => {
    for (const moduleSlug of MODULE_SLUGS) {
      expect(lessonsForModule(moduleSlug).length).toBeGreaterThan(0);
    }
    for (const lesson of LESSONS) {
      expect(MODULE_SLUGS).toContain(lesson.moduleSlug);
    }
  });

  it('writes at least three readable steps into every lesson', () => {
    for (const lesson of LESSONS) {
      expect(lesson.steps.length).toBeGreaterThanOrEqual(3);
      for (const step of lesson.steps) {
        expect(step.title.length).toBeGreaterThan(3);
        expect(step.body.length).toBeGreaterThan(80);
        expect(step.figure === null || typeof step.figure === 'string').toBe(true);
      }
    }
  });

  it('points every quiz answer at an existing option', () => {
    for (const quiz of QUIZZES) {
      expect(quiz.questions.length).toBeGreaterThan(0);
      for (const question of quiz.questions) {
        expect(question.correctIndex).toBeGreaterThanOrEqual(0);
        expect(question.correctIndex).toBeLessThan(question.options.length);
        expect(new Set(question.options).size).toBe(question.options.length);
        expect(question.explanation.length).toBeGreaterThan(20);
      }
    }
  });

  it('keeps quiz and question ids unique', () => {
    const quizIds = QUIZZES.map((quiz) => quiz.id);
    expect(new Set(quizIds).size).toBe(quizIds.length);
    const questionIds = QUIZZES.flatMap((quiz) => quiz.questions.map((question) => question.id));
    expect(new Set(questionIds).size).toBe(questionIds.length);
  });

  it('makes every challenge point at a quiz that exists', () => {
    for (const challenge of CHALLENGES) {
      expect(getQuiz(challenge.quizId)).toBeDefined();
      expect(getChallenge(challenge.id)?.id).toBe(challenge.id);
    }
    const ids = CHALLENGES.map((challenge) => challenge.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('offers quizzes for every module', () => {
    for (const moduleSlug of MODULE_SLUGS) {
      expect(quizzesForModule(moduleSlug).length).toBeGreaterThan(0);
    }
  });

  it('walks to the next lesson and stops at the end', () => {
    const first = LESSONS[0];
    expect(getAdjacentLesson(first.slug, 1)?.slug).toBe(LESSONS[1].slug);
    expect(getAdjacentLesson(first.slug, -1)).toBeUndefined();
    expect(getAdjacentLesson(LESSONS[LESSONS.length - 1].slug, 1)).toBeUndefined();
  });
});

describe('solid reference', () => {
  it('lists the five solids with the counts Euler predicts', () => {
    expect(SOLIDS).toHaveLength(5);
    for (const solid of SOLIDS) {
      const check = eulerCheck(solid.id);
      expect(check.value).toBe(2);
      expect(check.holds).toBe(true);
    }
  });

  it('matches the counts the lesson quotes', () => {
    const byId = Object.fromEntries(SOLIDS.map((solid) => [solid.id, solid]));
    expect(byId.cube).toMatchObject({ vertices: 8, edges: 12, faces: 6 });
    expect(byId.tetrahedron).toMatchObject({ vertices: 4, edges: 6, faces: 4 });
    expect(byId.dodecahedron).toMatchObject({ vertices: 20, edges: 30, faces: 12 });
    expect(byId.icosahedron).toMatchObject({ vertices: 12, edges: 30, faces: 20 });
    expect(byId.octahedron).toMatchObject({ vertices: 6, edges: 12, faces: 8 });
  });
});
