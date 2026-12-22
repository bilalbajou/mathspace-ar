import { getQuiz } from '../../src/features/curriculum';
import { decodeAnswers, encodeAnswers, scoreQuiz } from '../../src/features/quiz/scoring';

const quiz = getQuiz('geometry-counts');

if (!quiz) {
  throw new Error('the geometry-counts quiz is missing from the catalogue');
}

describe('quiz scoring', () => {
  it('counts only the answers that match', () => {
    const answers = quiz.questions.map((question) => question.correctIndex);
    const result = scoreQuiz(quiz, answers);
    expect(result.score).toBe(quiz.questions.length);
    expect(result.ratio).toBe(1);
    expect(result.results.every((entry) => entry.correct)).toBe(true);
  });

  it('marks an unanswered question wrong rather than skipped', () => {
    const result = scoreQuiz(quiz, []);
    expect(result.score).toBe(0);
    expect(result.total).toBe(quiz.questions.length);
    expect(result.results.every((entry) => entry.chosenIndex === null)).toBe(true);
  });

  it('scores a mixed attempt', () => {
    const answers = quiz.questions.map((question, index) =>
      index === 0 ? question.correctIndex : (question.correctIndex + 1) % question.options.length,
    );
    const result = scoreQuiz(quiz, answers);
    expect(result.score).toBe(1);
    expect(result.results[0].correct).toBe(true);
    expect(result.results[1].correct).toBe(false);
    expect(result.results[1].correctIndex).toBe(quiz.questions[1].correctIndex);
  });

  it('round trips answers through the route parameter', () => {
    const answers = [1, null, 0, 3];
    const encoded = encodeAnswers(answers);
    expect(encoded).toBe('1,,0,3');
    expect(decodeAnswers(encoded)).toEqual(answers);
    expect(decodeAnswers(undefined)).toEqual([]);
    expect(decodeAnswers('x,-2')).toEqual([null, null]);
  });
});
