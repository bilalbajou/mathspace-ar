import { z } from 'zod';
import { quizSchema, type Quiz } from './types';

/** Five short quizzes. Every answer is checked against the lesson it comes from. */
const CATALOGUE: Quiz[] = [
  {
    id: 'geometry-counts',
    title: 'Counting faces, edges and vertices',
    moduleSlug: 'geometry',
    difficulty: 'beginner',
    questions: [
      {
        id: 'cube-faces',
        prompt: 'How many faces does a cube have?',
        options: ['4', '6', '8', '12'],
        correctIndex: 1,
        explanation: 'A cube is six squares: top, bottom, and four sides.',
      },
      {
        id: 'icosa-edges',
        prompt: 'How many edges does an icosahedron have?',
        options: ['12', '20', '30', '36'],
        correctIndex: 2,
        explanation: 'Twenty triangles give sixty edge-ends, and each edge is shared by two faces, so there are thirty edges.',
      },
      {
        id: 'octa-faces',
        prompt: 'Which solid is made of eight triangles?',
        options: ['Tetrahedron', 'Octahedron', 'Dodecahedron', 'Icosahedron'],
        correctIndex: 1,
        explanation: 'Octa means eight: the octahedron is eight equilateral triangles.',
      },
      {
        id: 'dodeca-vertices',
        prompt: 'How many vertices does a dodecahedron have?',
        options: ['12', '20', '30', '60'],
        correctIndex: 1,
        explanation: 'The dodecahedron has twenty vertices and twelve pentagonal faces, with three faces meeting at each vertex.',
      },
    ],
  },
  {
    id: 'geometry-euler',
    title: "Euler's relation",
    moduleSlug: 'geometry',
    difficulty: 'intermediate',
    questions: [
      {
        id: 'euler-value',
        prompt: 'For a convex polyhedron, what is V − E + F?',
        options: ['0', '1', '2', '3'],
        correctIndex: 2,
        explanation: 'It is 2 for every convex polyhedron, whatever its shape.',
      },
      {
        id: 'euler-faces',
        prompt: 'A solid has 12 vertices and 30 edges. How many faces does it have?',
        options: ['18', '20', '22', '24'],
        correctIndex: 1,
        explanation: '12 − 30 + F = 2, so F = 20. These are the counts of the dodecahedron.',
      },
      {
        id: 'euler-tetra',
        prompt: 'A tetrahedron has 4 vertices and 6 edges. How many faces?',
        options: ['3', '4', '5', '6'],
        correctIndex: 1,
        explanation: '4 − 6 + F = 2, so F = 4.',
      },
    ],
  },
  {
    id: 'function-shapes',
    title: 'Reading a curve',
    moduleSlug: 'functions',
    difficulty: 'intermediate',
    questions: [
      {
        id: 'amplitude',
        prompt: 'What is the amplitude of y = 3 sin(x)?',
        options: ['1', '3', 'π', '6'],
        correctIndex: 1,
        explanation: 'The curve reaches 3 and −3, so the amplitude is 3.',
      },
      {
        id: 'period',
        prompt: 'What is the period of y = sin(2x)?',
        options: ['π/2', 'π', '2π', '4π'],
        correctIndex: 1,
        explanation: 'The period is 2π/b, and b is 2, so the period is π.',
      },
      {
        id: 'vertical-shift',
        prompt: 'What does adding 2 do to y = sin(x)?',
        options: ['Moves it up by 2', 'Moves it down by 2', 'Moves it left by 2', 'Makes it taller'],
        correctIndex: 0,
        explanation: 'A number added outside the sine moves the whole curve, and its middle line, upwards.',
      },
      {
        id: 'vertex',
        prompt: 'Where is the vertex of y = (x − 3)² + 1?',
        options: ['(3, 1)', '(−3, 1)', '(3, −1)', '(1, 3)'],
        correctIndex: 0,
        explanation: 'The bracket is zero at x = 3, and the curve then sits at y = 1.',
      },
    ],
  },
  {
    id: 'vector-basics',
    title: 'Vector arithmetic',
    moduleSlug: 'vectors',
    difficulty: 'beginner',
    questions: [
      {
        id: 'vector-sum',
        prompt: 'What is (2, 1) + (1, 3)?',
        options: ['(3, 4)', '(2, 3)', '(1, 2)', '(3, 2)'],
        correctIndex: 0,
        explanation: 'Add the components: 2 + 1 = 3 and 1 + 3 = 4.',
      },
      {
        id: 'vector-length',
        prompt: 'What is the length of the vector (3, 4)?',
        options: ['5', '7', '12', '25'],
        correctIndex: 0,
        explanation: 'The length is the square root of 9 + 16, which is 5.',
      },
      {
        id: 'vector-scale',
        prompt: 'What is 2 × (1, −2)?',
        options: ['(2, −4)', '(2, −2)', '(−2, 4)', '(1, −4)'],
        correctIndex: 0,
        explanation: 'Multiply each component by 2. The direction is unchanged and the length doubles.',
      },
      {
        id: 'vector-diagonal',
        prompt: 'Adding two vectors head to tail lands on which part of the parallelogram they span?',
        options: ['Its diagonal', 'Its shorter side', 'A perpendicular', 'The origin'],
        correctIndex: 0,
        explanation: 'The sum runs from the shared tail to the opposite corner, which is the diagonal.',
      },
    ],
  },
  {
    id: 'symmetry-angles',
    title: 'Symmetry angles',
    moduleSlug: 'transformations',
    difficulty: 'advanced',
    questions: [
      {
        id: 'square-symmetry',
        prompt: 'Which rotation leaves a square looking exactly as it was?',
        options: ['45°', '90°', '60°', '30°'],
        correctIndex: 1,
        explanation: 'A quarter turn maps each corner onto the next one, so the square lands on itself.',
      },
      {
        id: 'hexagon-symmetry',
        prompt: 'What is the smallest non-zero rotation that leaves a regular hexagon unchanged?',
        options: ['30°', '45°', '60°', '90°'],
        correctIndex: 2,
        explanation: 'Six equal sides mean a sixth of a turn, which is 60°.',
      },
      {
        id: 'rotation-90',
        prompt: 'Rotating the point (1, 0) by 90° counter-clockwise gives:',
        options: ['(0, 1)', '(1, 0)', '(−1, 0)', '(0, −1)'],
        correctIndex: 0,
        explanation: 'At 90°, cos is 0 and sin is 1, so (1, 0) becomes (0, 1).',
      },
    ],
  },
];

export const QUIZZES: readonly Quiz[] = z.array(quizSchema).parse(CATALOGUE);

export function getQuiz(id: string): Quiz | undefined {
  return QUIZZES.find((quiz) => quiz.id === id);
}

export function quizzesForModule(moduleSlug: string): Quiz[] {
  return QUIZZES.filter((quiz) => quiz.moduleSlug === moduleSlug);
}
