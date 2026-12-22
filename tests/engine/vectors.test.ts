import { vector2, vector3 } from '../../src/engine/vectors';
import { expectEngineError } from './engineHelpers';

describe('vectors', () => {
  describe('2D', () => {
    const a = vector2.create(3, 4);
    const b = vector2.create(-1, 2);

    it('adds, subtracts and scales', () => {
      expect(vector2.add(a, b)).toEqual({ x: 2, y: 6 });
      expect(vector2.subtract(a, b)).toEqual({ x: 4, y: 2 });
      expect(vector2.scalarMultiply(a, -2)).toEqual({ x: -6, y: -8 });
      expect(vector2.negate(a)).toEqual({ x: -3, y: -4 });
    });

    it('measures magnitude, distance and normalises', () => {
      expect(vector2.magnitude(a)).toBe(5);
      expect(vector2.distance(a, b)).toBeCloseTo(Math.sqrt(20), 12); // (4, 2)
    });

    it('computes the dot and cross products', () => {
      expect(vector2.dot(a, b)).toBe(5); // -3 + 8
      expect(vector2.cross(vector2.create(1, 0), vector2.create(0, 1))).toBe(1);
      expect(vector2.cross(b, a)).toBe(-10); // -1·4 - 2·3
    });

    it('projects one vector onto another', () => {
      expect(vector2.project(vector2.create(3, 4), vector2.create(1, 0))).toEqual({ x: 3, y: 0 });
    });

    it('measures the angle between two vectors', () => {
      expect(vector2.angleBetween(vector2.create(1, 0), vector2.create(0, 1))).toBeCloseTo(Math.PI / 2, 12);
      expect(vector2.angleBetween(vector2.create(1, 0), vector2.create(-1, 0))).toBeCloseTo(Math.PI, 12);
    });

    it('refuses the zero vector where a direction is needed', () => {
      expectEngineError(() => vector2.normalize(vector2.create(0, 0)), 'UNDEFINED_RESULT');
      expectEngineError(() => vector2.project(a, vector2.create(0, 0)), 'UNDEFINED_RESULT');
      expectEngineError(() => vector2.angleBetween(vector2.create(0, 0), a), 'UNDEFINED_RESULT');
    });

    it('refuses a non-finite component', () => {
      expectEngineError(() => vector2.create(Number.POSITIVE_INFINITY, 0), 'NOT_FINITE');
      expectEngineError(() => vector2.add(a, { x: Number.NaN, y: 0 }), 'NOT_FINITE');
    });

    it('compares and interpolates', () => {
      expect(vector2.equals(a, vector2.create(3, 4))).toBe(true);
      expect(vector2.equals(a, vector2.create(3, 4.001))).toBe(false);
      expect(vector2.isZero(vector2.create(0, 0))).toBe(true);
      expect(vector2.interpolate(vector2.create(0, 0), vector2.create(10, 20), 0.5)).toEqual({ x: 5, y: 10 });
    });
  });

  describe('3D', () => {
    const a = vector3.create(1, 2, 3);
    const b = vector3.create(4, 5, 6);

    it('adds, subtracts and scales', () => {
      expect(vector3.add(a, b)).toEqual({ x: 5, y: 7, z: 9 });
      expect(vector3.subtract(b, a)).toEqual({ x: 3, y: 3, z: 3 });
      expect(vector3.scalarMultiply(a, 2)).toEqual({ x: 2, y: 4, z: 6 });
    });

    it('measures magnitude and distance', () => {
      expect(vector3.magnitude(vector3.create(0, 3, 4))).toBe(5);
      expect(vector3.distance(vector3.create(1, 1, 1), vector3.create(1, 1, 6))).toBe(5);
    });

    it('computes a right-handed cross product', () => {
      expect(vector3.cross(vector3.create(1, 0, 0), vector3.create(0, 1, 0))).toEqual({ x: 0, y: 0, z: 1 });
      expect(vector3.cross(vector3.create(0, 1, 0), vector3.create(1, 0, 0))).toEqual({ x: 0, y: 0, z: -1 });
      expect(vector3.dot(vector3.create(1, 0, 0), vector3.create(0, 1, 0))).toBe(0);
    });

    it('measures the volume of the parallelepiped with the triple product', () => {
      expect(vector3.tripleProduct(vector3.create(1, 0, 0), vector3.create(0, 1, 0), vector3.create(0, 0, 1))).toBe(1);
      expect(vector3.tripleProduct(vector3.create(1, 0, 0), vector3.create(0, 1, 0), vector3.create(0, 0, 2))).toBe(2);
    });

    it('normalises and projects', () => {
      expect(vector3.magnitude(vector3.normalize(a))).toBeCloseTo(1, 12);
      expect(vector3.project(vector3.create(2, 3, 4), vector3.create(1, 0, 0))).toEqual({ x: 2, y: 0, z: 0 });
      expect(vector3.angleBetween(vector3.create(1, 0, 0), vector3.create(1, 0, 0))).toBeCloseTo(0, 12);
    });

    it('refuses the zero vector where a direction is needed', () => {
      expectEngineError(() => vector3.normalize(vector3.create(0, 0, 0)), 'UNDEFINED_RESULT');
      expectEngineError(() => vector3.project(a, vector3.create(0, 0, 0)), 'UNDEFINED_RESULT');
    });
  });
});
