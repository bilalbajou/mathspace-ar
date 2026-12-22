import { distance, normalize, type Vec3 } from './vector3';

export type PolyhedronId =
  | 'tetrahedron'
  | 'cube'
  | 'octahedron'
  | 'dodecahedron'
  | 'icosahedron';

export interface Polyhedron {
  id: PolyhedronId;
  name: string;
  /** Vertices on the unit sphere, in a right-handed coordinate system. */
  vertices: Vec3[];
  edges: [number, number][];
  faceCount: number;
}

const PHI = (1 + Math.sqrt(5)) / 2;

interface Definition {
  name: string;
  faceCount: number;
  vertices: Vec3[];
}

const DEFINITIONS: Record<PolyhedronId, Definition> = {
  tetrahedron: {
    name: 'Tetrahedron',
    faceCount: 4,
    vertices: [
      { x: 1, y: 1, z: 1 },
      { x: -1, y: -1, z: 1 },
      { x: -1, y: 1, z: -1 },
      { x: 1, y: -1, z: -1 },
    ],
  },
  cube: {
    name: 'Cube',
    faceCount: 6,
    vertices: [
      { x: -1, y: -1, z: -1 },
      { x: 1, y: -1, z: -1 },
      { x: 1, y: 1, z: -1 },
      { x: -1, y: 1, z: -1 },
      { x: -1, y: -1, z: 1 },
      { x: 1, y: -1, z: 1 },
      { x: 1, y: 1, z: 1 },
      { x: -1, y: 1, z: 1 },
    ],
  },
  octahedron: {
    name: 'Octahedron',
    faceCount: 8,
    vertices: [
      { x: 1, y: 0, z: 0 },
      { x: -1, y: 0, z: 0 },
      { x: 0, y: 1, z: 0 },
      { x: 0, y: -1, z: 0 },
      { x: 0, y: 0, z: 1 },
      { x: 0, y: 0, z: -1 },
    ],
  },
  dodecahedron: {
    name: 'Dodecahedron',
    faceCount: 12,
    vertices: [
      { x: 1, y: 1, z: 1 },
      { x: 1, y: 1, z: -1 },
      { x: 1, y: -1, z: 1 },
      { x: 1, y: -1, z: -1 },
      { x: -1, y: 1, z: 1 },
      { x: -1, y: 1, z: -1 },
      { x: -1, y: -1, z: 1 },
      { x: -1, y: -1, z: -1 },
      { x: 0, y: 1 / PHI, z: PHI },
      { x: 0, y: 1 / PHI, z: -PHI },
      { x: 0, y: -1 / PHI, z: PHI },
      { x: 0, y: -1 / PHI, z: -PHI },
      { x: 1 / PHI, y: PHI, z: 0 },
      { x: 1 / PHI, y: -PHI, z: 0 },
      { x: -1 / PHI, y: PHI, z: 0 },
      { x: -1 / PHI, y: -PHI, z: 0 },
      { x: PHI, y: 0, z: 1 / PHI },
      { x: PHI, y: 0, z: -1 / PHI },
      { x: -PHI, y: 0, z: 1 / PHI },
      { x: -PHI, y: 0, z: -1 / PHI },
    ],
  },
  icosahedron: {
    name: 'Icosahedron',
    faceCount: 20,
    vertices: [
      { x: 0, y: 1, z: PHI },
      { x: 0, y: 1, z: -PHI },
      { x: 0, y: -1, z: PHI },
      { x: 0, y: -1, z: -PHI },
      { x: 1, y: PHI, z: 0 },
      { x: 1, y: -PHI, z: 0 },
      { x: -1, y: PHI, z: 0 },
      { x: -1, y: -PHI, z: 0 },
      { x: PHI, y: 0, z: 1 },
      { x: PHI, y: 0, z: -1 },
      { x: -PHI, y: 0, z: 1 },
      { x: -PHI, y: 0, z: -1 },
    ],
  },
};

/**
 * Edges are derived, not hand-written: every pair of vertices sitting at the
 * shortest pairwise distance is an edge, which is true for all five Platonic
 * solids and keeps the data honest if a vertex is ever moved.
 */
function buildEdges(vertices: Vec3[]): [number, number][] {
  let shortest = Number.POSITIVE_INFINITY;
  for (let i = 0; i < vertices.length; i += 1) {
    for (let j = i + 1; j < vertices.length; j += 1) {
      const d = distance(vertices[i], vertices[j]);
      if (d < shortest) {
        shortest = d;
      }
    }
  }

  const tolerance = shortest * 1.01;
  const edges: [number, number][] = [];
  for (let i = 0; i < vertices.length; i += 1) {
    for (let j = i + 1; j < vertices.length; j += 1) {
      if (distance(vertices[i], vertices[j]) <= tolerance) {
        edges.push([i, j]);
      }
    }
  }
  return edges;
}

function build(id: PolyhedronId): Polyhedron {
  const definition = DEFINITIONS[id];
  const vertices = definition.vertices.map(normalize);
  return {
    id,
    name: definition.name,
    vertices,
    edges: buildEdges(vertices),
    faceCount: definition.faceCount,
  };
}

export const POLYHEDRON_IDS: PolyhedronId[] = [
  'tetrahedron',
  'cube',
  'octahedron',
  'dodecahedron',
  'icosahedron',
];

export const POLYHEDRA: Record<PolyhedronId, Polyhedron> = POLYHEDRON_IDS.reduce(
  (collection, id) => {
    collection[id] = build(id);
    return collection;
  },
  {} as Record<PolyhedronId, Polyhedron>,
);

export function getPolyhedron(id: PolyhedronId): Polyhedron {
  return POLYHEDRA[id];
}
