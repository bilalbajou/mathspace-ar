import { add, cross, distance, dot, equals, length, lerp, normalize, scale, subtract, vec3 } from '../../src/engine/vector3';

describe('vector3', () => {
  it('adds and subtracts componentwise', () => {
    expect(add(vec3(1, 2, 3), vec3(4, -5, 6))).toEqual(vec3(5, -3, 9));
    expect(subtract(vec3(1, 2, 3), vec3(4, -5, 6))).toEqual(vec3(-3, 7, -3));
  });

  it('scales and measures length', () => {
    expect(scale(vec3(1, -2, 2), 3)).toEqual(vec3(3, -6, 6));
    expect(length(vec3(3, 4, 0))).toBeCloseTo(5);
  });

  it('computes a right-handed cross product', () => {
    expect(cross(vec3(1, 0, 0), vec3(0, 1, 0))).toEqual(vec3(0, 0, 1));
    expect(dot(vec3(1, 0, 0), vec3(0, 1, 0))).toBe(0);
  });

  it('normalises to unit length and leaves the zero vector alone', () => {
    expect(length(normalize(vec3(0, 3, 4)))).toBeCloseTo(1);
    expect(normalize(vec3(0, 0, 0))).toEqual(vec3(0, 0, 0));
  });

  it('measures distance and interpolates', () => {
    expect(distance(vec3(0, 0, 0), vec3(0, 3, 4))).toBeCloseTo(5);
    expect(lerp(vec3(0, 0, 0), vec3(10, 0, 0), 0.25)).toEqual(vec3(2.5, 0, 0));
    expect(equals(vec3(1, 1, 1), vec3(1, 1, 1))).toBe(true);
    expect(equals(vec3(1, 1, 1), vec3(1, 1, 1.5))).toBe(false);
  });
});
