import type { Quiz } from '../curriculum';

export interface AnswerResult {
  questionId: string;
  chosenIndex: number | null;
  correctIndex: number;
  correct: boolean;
}

export interface QuizScore {
  score: number;
  total: number;
  ratio: number;
  results: AnswerResult[];
}

/** Scores a finished attempt. An unanswered question counts as wrong, not skipped. */
export function scoreQuiz(quiz: Quiz, answers: readonly (number | null)[]): QuizScore {
  const results = quiz.questions.map((question, index) => {
    const chosenIndex = answers[index] ?? null;
    return {
      questionId: question.id,
      chosenIndex,
      correctIndex: question.correctIndex,
      correct: chosenIndex === question.correctIndex,
    };
  });

  const score = results.filter((result) => result.correct).length;
  const total = quiz.questions.length;

  return { score, total, ratio: total > 0 ? score / total : 0, results };
}

/** Answers travel in the route as "1,0,2"; an empty slot stays empty. */
export function encodeAnswers(answers: readonly (number | null)[]): string {
  return answers.map((answer) => (answer === null ? '' : `${answer}`)).join(',');
}

export function decodeAnswers(value: string | string[] | undefined): (number | null)[] {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) {
    return [];
  }
  return raw.split(',').map((part) => {
    const parsed = Number.parseInt(part, 10);
    return Number.isInteger(parsed) && parsed >= 0 ? parsed : null;
  });
}
