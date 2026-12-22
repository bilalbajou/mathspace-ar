/**
 * Three-dimensional vectors. The arithmetic mirrors `vector2`, with a vector
 * cross product instead of a signed area.
 */
import { DEGENERACY_TOLERANCE } from '../constants';
import { nearlyEqual } from '../numeric';
import type { Vec3 } from '../types';
import { EngineError, assertFiniteNumber } from '../validation';

/** The zero vector. */
export const ZERO_3D: Vec3 = { x: 0, y: 0, z: 0 };

/** Validates all three components and returns the vector unchanged. */
export function assertVector3(vector: Vec3, name = 'vector'): Vec3 {
  assertFiniteNumber(vector.x, `${name}.x`);
  assertFiniteNumber(vector.y, `${name}.y`);
  assertFiniteNumber(vector.z, `${name}.z`);
  return vector;
}

/** Creates a vector from three coordinates. */
export function create(x: number, y: number, z: number): Vec3 {
  assertFiniteNumber(x, 'x');
  assertFiniteNumber(y, 'y');
  assertFiniteNumber(z, 'z');
  return { x, y, z };
}

/** `a + b`, componentwise. */
export function add(a: Vec3, b: Vec3): Vec3 {
  assertVector3(a, 'a');
  assertVector3(b, 'b');
  return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z };
}

/** `a - b`, componentwise. */
export function subtract(a: Vec3, b: Vec3): Vec3 {
  assertVector3(a, 'a');
  assertVector3(b, 'b');
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

/** `k · v`. */
export function scalarMultiply(v: Vec3, factor: number): Vec3 {
  assertVector3(v, 'v');
  assertFiniteNumber(factor, 'factor');
  return { x: v.x * factor, y: v.y * factor, z: v.z * factor };
}

/** `-v`. */
export function negate(v: Vec3): Vec3 {
  assertVector3(v, 'v');
  return { x: -v.x, y: -v.y, z: -v.z };
}

/** Euclidean norm `‖v‖ = √(x² + y² + z²)`. */
export function magnitude(v: Vec3): number {
  assertVector3(v, 'v');
  return Math.hypot(v.x, v.y, v.z);
}

/**
 * Unit vector in the direction of `v`.
 *
 * @throws EngineError `UNDEFINED_RESULT` for the zero vector.
 */
export function normalize(v: Vec3): Vec3 {
  const length = magnitude(v);
  if (length <= DEGENERACY_TOLERANCE) {
    throw new EngineError('UNDEFINED_RESULT', 'the zero vector has no direction to normalise to');
  }
  return { x: v.x / length, y: v.y / length, z: v.z / length };
}

/** Scalar (dot) product `a · b`. */
export function dot(a: Vec3, b: Vec3): number {
  assertVector3(a, 'a');
  assertVector3(b, 'b');
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

/**
 * Vector (cross) product `a × b`, right-handed:
 * `(a.y·b.z − a.z·b.y, a.z·b.x − a.x·b.z, a.x·b.y − a.y·b.x)`.
 */
export function cross(a: Vec3, b: Vec3): Vec3 {
  assertVector3(a, 'a');
  assertVector3(b, 'b');
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

/** Distance `‖a - b‖` between two points. */
export function distance(a: Vec3, b: Vec3): number {
  return magnitude(subtract(a, b));
}

/**
 * Projection of `vector` onto `onto`.
 *
 * @throws EngineError `UNDEFINED_RESULT` when `onto` is the zero vector.
 */
export function project(vector: Vec3, onto: Vec3): Vec3 {
  const denominator = dot(onto, onto);
  if (denominator <= DEGENERACY_TOLERANCE) {
    throw new EngineError('UNDEFINED_RESULT', 'cannot project onto the zero vector');
  }
  return scalarMultiply(onto, dot(vector, onto) / denominator);
}

/**
 * Angle between two non-zero vectors, in radians on `[0, π]`.
 *
 * @throws EngineError `UNDEFINED_RESULT` when either vector is zero.
 */
export function angleBetween(a: Vec3, b: Vec3): number {
  const denominator = magnitude(a) * magnitude(b);
  if (denominator <= DEGENERACY_TOLERANCE) {
    throw new EngineError('UNDEFINED_RESULT', 'the angle is undefined when a vector is zero');
  }
  const cosine = Math.min(1, Math.max(-1, dot(a, b) / denominator));
  return Math.acos(cosine);
}

/** Scalar triple product `a · (b × c)`, the signed volume of the parallelepiped. */
export function tripleProduct(a: Vec3, b: Vec3, c: Vec3): number {
  return dot(a, cross(b, c));
}

/** Componentwise equality within `tolerance`. */
export function equals(a: Vec3, b: Vec3, tolerance = DEGENERACY_TOLERANCE): boolean {
  return (
    nearlyEqual(a.x, b.x, tolerance) &&
    nearlyEqual(a.y, b.y, tolerance) &&
    nearlyEqual(a.z, b.z, tolerance)
  );
}

/** True when all three components are zero within `tolerance`. */
export function isZero(v: Vec3, tolerance = DEGENERACY_TOLERANCE): boolean {
  return nearlyEqual(v.x, 0, tolerance) && nearlyEqual(v.y, 0, tolerance) && nearlyEqual(v.z, 0, tolerance);
}

/** Linear interpolation `a + (b - a)·t`; `t` is not clamped. */
export function interpolate(a: Vec3, b: Vec3, t: number): Vec3 {
  assertFiniteNumber(t, 't');
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t,
  };
}
