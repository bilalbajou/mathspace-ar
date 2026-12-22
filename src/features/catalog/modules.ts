import { z } from 'zod';

export const MODULE_SLUGS = ['geometry', 'functions', 'vectors', 'transformations'] as const;

export type ModuleSlug = (typeof MODULE_SLUGS)[number];

export const DIFFICULTY_VALUES = ['beginner', 'intermediate', 'advanced'] as const;

export const learningModuleSchema = z.object({
  slug: z.enum(MODULE_SLUGS),
  index: z.number().int().positive(),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  description: z.string().min(1),
  objectives: z.array(z.string().min(1)).min(1),
  visual: z.enum(['polyhedron', 'curve', 'vectors', 'transform']),
  difficulty: z.enum(DIFFICULTY_VALUES),
  arReady: z.boolean(),
});

export type LearningModule = z.infer<typeof learningModuleSchema>;

/**
 * The catalogue is validated when it is imported, so a typo or a missing
 * objective fails at test time instead of on a student's screen.
 */
const CATALOGUE: LearningModule[] = [
  {
    slug: 'geometry',
    index: 1,
    title: 'Geometry',
    subtitle: 'Solids, faces and vertices',
    description:
      'Turn a Platonic solid in your hand and count what the formula counts: vertices, edges and faces, all visible at once.',
    objectives: [
      'Recognise the five Platonic solids by their faces',
      'Count vertices, edges and faces on a solid you can turn',
      'Check Euler’s relation V − E + F = 2',
    ],
    visual: 'polyhedron',
    difficulty: 'beginner',
    arReady: true,
  },
  {
    slug: 'functions',
    index: 2,
    title: 'Functions',
    subtitle: 'Curves you can walk around',
    description:
      'Plot a function, then stand inside its graph. The curve keeps the shape it has on paper, with the axes underneath it.',
    objectives: [
      'Read a curve’s shape from its equation',
      'Link a parameter change to the curve’s movement',
      'Compare two functions in the same space',
    ],
    visual: 'curve',
    difficulty: 'intermediate',
    arReady: false,
  },
  {
    slug: 'vectors',
    index: 3,
    title: 'Vectors',
    subtitle: 'Direction and length in space',
    description:
      'Place vectors in the room and see addition, subtraction and scalar multiplication as arrows rather than as rows of numbers.',
    objectives: [
      'Add two vectors head to tail',
      'Separate a vector into direction and length',
      'Read a scalar product as a change of length',
    ],
    visual: 'vectors',
    difficulty: 'beginner',
    arReady: false,
  },
  {
    slug: 'transformations',
    index: 4,
    title: 'Transformations',
    subtitle: 'Rotation, scaling, symmetry',
    description:
      'Turn a shape around a point and watch the coordinates change with it, then find the angle where the shape lands on itself again.',
    objectives: [
      'Apply a rotation to a set of points',
      'Spot the symmetry angles of a square and a hexagon',
      'Predict a coordinate after a scaling',
    ],
    visual: 'transform',
    difficulty: 'advanced',
    arReady: false,
  },
];

export const MODULES: readonly LearningModule[] = z.array(learningModuleSchema).parse(CATALOGUE);

export function getModule(slug: string): LearningModule | undefined {
  return MODULES.find((module) => module.slug === slug);
}
