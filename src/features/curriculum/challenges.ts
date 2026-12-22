import { z } from 'zod';
import { challengeSchema, type Challenge } from './types';

const CATALOGUE: Challenge[] = [
  {
    id: 'face-count',
    title: 'Counting a solid',
    blurb: 'Four questions on faces, edges and vertices, straight from the solids.',
    quizId: 'geometry-counts',
    difficulty: 'beginner',
    estimateMinutes: 4,
  },
  {
    id: 'euler-check',
    title: 'Euler check',
    blurb: 'Use V − E + F to find a count you were not given.',
    quizId: 'geometry-euler',
    difficulty: 'intermediate',
    estimateMinutes: 3,
  },
  {
    id: 'curve-reading',
    title: 'Reading a curve',
    blurb: 'Amplitude, period, shift and vertex, from the equation alone.',
    quizId: 'function-shapes',
    difficulty: 'intermediate',
    estimateMinutes: 5,
  },
  {
    id: 'vector-arithmetic',
    title: 'Vector arithmetic',
    blurb: 'Add, scale and measure vectors without drawing them.',
    quizId: 'vector-basics',
    difficulty: 'beginner',
    estimateMinutes: 4,
  },
  {
    id: 'symmetry-turn',
    title: 'Symmetry angles',
    blurb: 'The turns that leave a shape exactly where it started.',
    quizId: 'symmetry-angles',
    difficulty: 'advanced',
    estimateMinutes: 3,
  },
];

export const CHALLENGES: readonly Challenge[] = z.array(challengeSchema).parse(CATALOGUE);

export function getChallenge(id: string): Challenge | undefined {
  return CHALLENGES.find((challenge) => challenge.id === id);
}
