import { POLYHEDRON_IDS, getPolyhedron, type PolyhedronId } from '../../engine';

export interface SolidFact {
  id: PolyhedronId;
  name: string;
  faceShape: string;
  vertices: number;
  edges: number;
  faces: number;
  note: string;
}

const NOTES: Record<PolyhedronId, string> = {
  tetrahedron: 'The simplest solid: four triangles, and every vertex joins three of them.',
  cube: 'Six squares. Every edge has the same length, which makes it the easiest one to check by hand.',
  octahedron: 'Eight triangles, the cube turned inside out: six vertices and twelve edges, the cube reversed.',
  dodecahedron: 'Twelve pentagons. No pentagon tiles the plane, which is why this one feels rounder than it is.',
  icosahedron: 'Twenty triangles. The most faces of the five, and the closest to a sphere.',
};

/** Counts read from the same vertices and edges the AR scene renders. */
export const SOLIDS: readonly SolidFact[] = POLYHEDRON_IDS.map((id) => {
  const polyhedron = getPolyhedron(id);
  return {
    id,
    name: polyhedron.name,
    faceShape: { tetrahedron: 'Triangle', cube: 'Square', octahedron: 'Triangle', dodecahedron: 'Pentagon', icosahedron: 'Triangle' }[id],
    vertices: polyhedron.vertices.length,
    edges: polyhedron.edges.length,
    faces: polyhedron.faceCount,
    note: NOTES[id],
  };
});

export interface EulerCheck {
  vertices: number;
  edges: number;
  faces: number;
  value: number;
  holds: boolean;
}

export function eulerCheck(id: PolyhedronId): EulerCheck {
  const solid = SOLIDS.find((candidate) => candidate.id === id);
  if (!solid) {
    throw new Error(`Unknown solid: ${id}`);
  }
  const value = solid.vertices - solid.edges + solid.faces;
  return { vertices: solid.vertices, edges: solid.edges, faces: solid.faces, value, holds: value === 2 };
}

export function getSolid(id: string): SolidFact | undefined {
  return SOLIDS.find((solid) => solid.id === id);
}
