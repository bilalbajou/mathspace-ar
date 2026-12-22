import { z } from 'zod';
import { lessonSchema, type Lesson } from './types';

/**
 * Six lessons, written to be read on a phone in one sitting. The numbers in
 * them are checked by tests against the solids the engine actually builds.
 */
const CATALOGUE: Lesson[] = [
  {
    slug: 'five-solids',
    moduleSlug: 'geometry',
    title: 'The five solids',
    summary: 'Why three dimensions allow exactly five regular solids, and no more.',
    minutes: 6,
    difficulty: 'beginner',
    steps: [
      {
        title: 'A rule strict enough to leave five',
        body: 'A Platonic solid uses the same regular polygon for every face, and the same number of faces meet at every vertex. That sounds like a mild constraint. In three dimensions it leaves exactly five shapes, and every other attempt to build one closes up crooked or never closes at all.',
        figure: null,
        figureCaption: null,
      },
      {
        title: 'Faces',
        body: 'Four triangles make a tetrahedron. Six squares make a cube. Eight triangles make an octahedron. Twelve pentagons make a dodecahedron. Twenty triangles make an icosahedron. Nothing else works, and the next steps show why.',
        figure: 'polyhedron',
        figureCaption: 'Icosahedron: twenty triangular faces, five meeting at every vertex.',
      },
      {
        title: 'Edges, counted honestly',
        body: 'Take the cube. Each of its six faces has four edges, which is twenty-four edge-ends. Every edge is shared by two faces, so the cube has twelve edges, not twenty-four. The same bookkeeping gives the tetrahedron six edges and the icosahedron thirty.',
        figure: null,
        figureCaption: null,
      },
      {
        title: 'Why the list stops at five',
        body: 'At any vertex, at least three faces meet, and the angles around that point must add up to less than a full turn of 360 degrees, or the shape lies flat. Triangles give 180, 240 and 300 degrees for three, four and five faces, and 360 for six, which is flat. Squares give 270 for three faces and 360 for four. Pentagons give 324 for three. Hexagons give 360 immediately. That is the whole list.',
        figure: null,
        figureCaption: null,
      },
    ],
    takeaway: 'The five solids are not a convention. They are what the angle sum at a vertex allows.',
  },
  {
    slug: 'euler-relation',
    moduleSlug: 'geometry',
    title: "Euler's relation",
    summary: 'Vertices minus edges plus faces equals two, for every convex solid.',
    minutes: 8,
    difficulty: 'intermediate',
    steps: [
      {
        title: 'Count three things',
        body: 'For any convex polyhedron, the number of vertices V, minus the number of edges E, plus the number of faces F, always equals 2. It is one of the few formulas in school mathematics that holds for every such solid, without exception.',
        figure: null,
        figureCaption: null,
      },
      {
        title: 'Check it on the five',
        body: 'The tetrahedron: 4 − 6 + 4 = 2. The cube: 8 − 12 + 6 = 2. The octahedron: 6 − 12 + 8 = 2. The dodecahedron: 20 − 30 + 12 = 2. The icosahedron: 12 − 30 + 20 = 2. Five different solids, one answer.',
        figure: 'polyhedron',
        figureCaption: 'Turn the solid and count the same three numbers from another side.',
      },
      {
        title: 'Why edges sit between faces',
        body: 'Every edge belongs to exactly two faces, so twice the number of edges equals the total number of sides counted around every face. For the dodecahedron: 12 pentagons give 60 sides, so 2E = 60 and E = 30. This is how the edge count in the previous step was found without drawing anything.',
        figure: null,
        figureCaption: null,
      },
      {
        title: 'Where the two comes from',
        body: 'The value depends on the shape of the surface, not on its size or its angles. Flatten the solid, and the number stays 2. Bend it into a ring with a hole through it, and the same count gives 0. That is why V − E + F is called a topological invariant: it sees the hole, not the length.',
        figure: null,
        figureCaption: null,
      },
    ],
    takeaway: 'V − E + F = 2 holds for every convex solid you will meet, and the 2 is information about the shape of the surface.',
  },
  {
    slug: 'reading-curves',
    moduleSlug: 'functions',
    title: 'Reading a curve',
    summary: 'Amplitude, period and shift read straight from the equation.',
    minutes: 7,
    difficulty: 'beginner',
    steps: [
      {
        title: 'The shape is in the numbers',
        body: 'Take y = a sin(bx) + c. Three numbers, three separate effects on the curve, and each one can be read off without plotting a single point.',
        figure: null,
        figureCaption: null,
      },
      {
        title: 'Amplitude is a',
        body: 'The curve rises to a and falls to −a, so the amplitude is the distance from the middle line to a peak: |a|. Doubling a doubles how tall the wave is, and changes nothing else.',
        figure: 'curve',
        figureCaption: 'The peak and the trough sit at the same height on either side of the middle line.',
      },
      {
        title: 'Period is two pi over b',
        body: 'The sine repeats every 2π, so sin(bx) repeats when bx has grown by 2π, which happens every 2π/b. A larger b packs more waves into the same width: the period shrinks.',
        figure: null,
        figureCaption: null,
      },
      {
        title: 'The shift is c',
        body: 'Adding c moves the whole curve up by c, and the middle line with it. The amplitude does not change, because the distance from the middle line to a peak has not changed.',
        figure: null,
        figureCaption: null,
      },
    ],
    takeaway: 'Read a, b and c and you have the picture before you plot a single point.',
  },
  {
    slug: 'parameter-shift',
    moduleSlug: 'functions',
    title: 'Shifting a parameter',
    summary: 'Vertex form, and why the sign inside the bracket does the opposite of what it looks like.',
    minutes: 9,
    difficulty: 'intermediate',
    steps: [
      {
        title: 'Vertex form',
        body: 'Write a parabola as y = (x − h)² + k. The lowest point of the curve is then exactly (h, k), which is why this form is worth the trouble: the vertex is readable, not something to be found by trial.',
        figure: null,
        figureCaption: null,
      },
      {
        title: 'The sign that flips',
        body: 'In y = (x − 3)², the vertex sits at x = 3, to the right. The minus sign inside the bracket moves the curve in the positive direction. It is the value of x that makes the bracket zero that matters, not the sign you see.',
        figure: null,
        figureCaption: null,
      },
      {
        title: 'Two curves in one space',
        body: 'Compare y = x² with y = (x − 3)² + 1. The second is the first moved three to the right and one up. Every point travels by the same amount, so the shape is identical: only the position changed.',
        figure: 'curve',
        figureCaption: 'Same width, same opening, different position.',
      },
      {
        title: 'Stretching comes from outside',
        body: 'In y = a(x − h)² + k, the number a changes the width. Larger than 1 and the curve is narrower; between 0 and 1 it is wider; negative and it opens downwards. Inside the bracket the curve moves, outside the bracket it changes shape.',
        figure: null,
        figureCaption: null,
      },
    ],
    takeaway: 'Inside the bracket moves the curve, outside the bracket changes its shape.',
  },
  {
    slug: 'adding-vectors',
    moduleSlug: 'vectors',
    title: 'Adding vectors',
    summary: 'Head to tail, then read the coordinates.',
    minutes: 6,
    difficulty: 'beginner',
    steps: [
      {
        title: 'An arrow with two numbers',
        body: 'A vector in the plane carries a direction and a length. Writing it as a pair, (3, 2) means three to the right and two up. The pair is the whole vector: no starting point is stored in it.',
        figure: null,
        figureCaption: null,
      },
      {
        title: 'Head to tail',
        body: 'To add two vectors, put the tail of the second on the head of the first, then draw the arrow from the first tail to the second head. In coordinates this is simply component by component: (3, 2) + (1, 4) = (4, 6).',
        figure: 'vectors',
        figureCaption: 'The dashed sides complete the parallelogram; the sum is its diagonal.',
      },
      {
        title: 'Length, and multiplying by a number',
        body: 'The length of (x, y) is the square root of x² + y², which is Pythagoras applied to the two components. Multiplying by a number changes only the length, never the direction, unless the number is negative, which turns the arrow around.',
        figure: null,
        figureCaption: null,
      },
    ],
    takeaway: 'Addition in coordinates is what head-to-tail addition looks like in numbers.',
  },
  {
    slug: 'rotation-symmetry',
    moduleSlug: 'transformations',
    title: 'Rotation and symmetry',
    summary: 'One matrix turns every point, and some turns leave a shape where it started.',
    minutes: 10,
    difficulty: 'advanced',
    steps: [
      {
        title: 'One matrix for every point',
        body: 'A rotation by an angle t sends each point (x, y) to (x cos t − y sin t, x sin t + y cos t). The same two expressions work for every point of the shape, which is why a rotation can be applied to a whole figure at once.',
        figure: null,
        figureCaption: null,
      },
      {
        title: 'Ninety degrees, concretely',
        body: 'At t = 90°, cos t is 0 and sin t is 1. The point (1, 0) goes to (0, 1), and (0, 1) goes to (−1, 0). Nothing surprising: the axes swap and one of them changes sign.',
        figure: 'transform',
        figureCaption: 'The square turns; the dots mark where its corners land.',
      },
      {
        title: 'Turns that leave a shape alone',
        body: 'A square looks unchanged after a quarter turn, a half turn or three quarters. A regular hexagon looks unchanged after a sixth of a turn. These are the symmetry angles of the shape, and they are the rotations that map it onto itself.',
        figure: null,
        figureCaption: null,
      },
      {
        title: 'Why the set matters',
        body: 'The symmetry rotations of a shape form a closed set: doing one and then another is the same as doing a third from the set. That is the beginning of group theory, and it is why a shape can be classified by its symmetries rather than by its drawing.',
        figure: null,
        figureCaption: null,
      },
    ],
    takeaway: 'A rotation is one matrix applied to every point; a symmetry is a rotation that lands the shape on itself.',
  },
];

export const LESSONS: readonly Lesson[] = z.array(lessonSchema).parse(CATALOGUE);

export function getLesson(slug: string): Lesson | undefined {
  return LESSONS.find((lesson) => lesson.slug === slug);
}

export function lessonsForModule(moduleSlug: string): Lesson[] {
  return LESSONS.filter((lesson) => lesson.moduleSlug === moduleSlug);
}

export function getAdjacentLesson(slug: string, direction: 1 | -1): Lesson | undefined {
  const index = LESSONS.findIndex((lesson) => lesson.slug === slug);
  if (index === -1) {
    return undefined;
  }
  return LESSONS[index + direction];
}
