import { POLYHEDRA, POLYHEDRON_IDS, getPolyhedron } from '../../src/engine/polyhedra';
import { distance, length } from '../../src/engine/vector3';

describe('Platonic solids', () => {
  it('has the expected vertex, edge and face counts', () => {
    const expected = {
      tetrahedron: { vertices: 4, edges: 6, faces: 4 },
      cube: { vertices: 8, edges: 12, faces: 6 },
      octahedron: { vertices: 6, edges: 12, faces: 8 },
      dodecahedron: { vertices: 20, edges: 30, faces: 12 },
      icosahedron: { vertices: 12, edges: 30, faces: 20 },
    } as const;

    for (const id of POLYHEDRON_IDS) {
      const solid = POLYHEDRA[id];
      expect({ id, vertices: solid.vertices.length }).toEqual({ id, vertices: expected[id].vertices });
      expect({ id, edges: solid.edges.length }).toEqual({ id, edges: expected[id].edges });
      expect({ id, faces: solid.faceCount }).toEqual({ id, faces: expected[id].faces });
    }
  });

  it('keeps every vertex on the unit sphere', () => {
    for (const id of POLYHEDRON_IDS) {
      for (const vertex of POLYHEDRA[id].vertices) {
        expect(length(vertex)).toBeCloseTo(1, 6);
      }
    }
  });

  it('gives every edge the same length and never repeats one', () => {
    for (const id of POLYHEDRON_IDS) {
      const solid = POLYHEDRA[id];
      const lengths = solid.edges.map(([a, b]) => distance(solid.vertices[a], solid.vertices[b]));
      const [first] = lengths;
      lengths.forEach((value) => expect(value).toBeCloseTo(first, 6));
      const keys = solid.edges.map(([a, b]) => `${Math.min(a, b)}-${Math.max(a, b)}`);
      expect(new Set(keys).size).toBe(keys.length);
    }
  });

  it('satisfies Euler’s relation V - E + F = 2', () => {
    for (const id of POLYHEDRON_IDS) {
      const solid = getPolyhedron(id);
      expect(solid.vertices.length - solid.edges.length + solid.faceCount).toBe(2);
    }
  });
});
