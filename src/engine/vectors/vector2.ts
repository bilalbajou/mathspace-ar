/**
 * Two-dimensional vectors: creation, arithmetic, magnitude, normalisation,
 * dot and cross product, distance, projection and the angle between two.
 *
 * Coordinates are in whatever unit the caller works in; a result in the same
 * unit (length, distance), in that unit squared (dot product) or a pure number
 * (angle, cosine) says so in its own documentation.
 */
import { DEGENERACY_TOLERANCE } from '../constants';
import { nearlyEqual } from '../numeric';
import type { Vec2 } from '../types';
import { EngineError, assertFiniteNumber } from '../validation';

/** The zero vector. */
export const ZERO_2D: Vec2 = { x: 0, y: 0 };

/** Validates both components and returns the vector unchanged. */
export function assertVector2(vector: Vec2, name = 'vector'): Vec2 {
  assertFiniteNumber(vector.x, `${name}.x`);
  assertFiniteNumber(vector.y, `${name}.y`);
  return vector;
}

/** Creates a vector from two coordinates. */
export function create(x: number, y: number): Vec2 {
  assertFiniteNumber(x, 'x');
  assertFiniteNumber(y, 'y');
  return { x, y };
}

/** `a + b`, componentwise. */
export function add(a: Vec2, b: Vec2): Vec2 {
  assertVector2(a, 'a');
  assertVector2(b, 'b');
  return { x: a.x + b.x, y: a.y + b.y };
}

/** `a - b`, componentwise. */
export function subtract(a: Vec2, b: Vec2): Vec2 {
  assertVector2(a, 'a');
  assertVector2(b, 'b');
  return { x: a.x - b.x, y: a.y - b.y };
}

/** `k · v`: each component multiplied by the real number `k`. */
export function scalarMultiply(v: Vec2, factor: number): Vec2 {
  assertVector2(v, 'v');
  assertFiniteNumber(factor, 'factor');
  return { x: v.x * factor, y: v.y * factor };
}

/** `-v`. */
export function negate(v: Vec2): Vec2 {
  assertVector2(v, 'v');
  return { x: -v.x, y: -v.y };
}

/** Euclidean norm `‖v‖ = √(x² + y²)`. */
export function magnitude(v: Vec2): number {
  assertVector2(v, 'v');
  return Math.hypot(v.x, v.y);
}

/**
 * Unit vector in the direction of `v`.
 *
 * @throws EngineError `UNDEFINED_RESULT` for the zero vector, which has no
 * direction.
 */
export function normalize(v: Vec2): Vec2 {
  const length = magnitude(v);
  if (length <= DEGENERACY_TOLERANCE) {
    throw new EngineError('UNDEFINED_RESULT', 'the zero vector has no direction to normalise to');
  }
  return { x: v.x / length, y: v.y / length };
}

/** Scalar (dot) product `a · b = a.x·b.x + a.y·b.y`. */
export function dot(a: Vec2, b: Vec2): number {
  assertVector2(a, 'a');
  assertVector2(b, 'b');
  return a.x * b.x + a.y * b.y;
}

/**
 * Cross product of two plane vectors, as the signed area of the parallelogram
 * they span: `a.x·b.y - a.y·b.x`. It is the z component of the 3D cross product.
 */
export function cross(a: Vec2, b: Vec2): number {
  assertVector2(a, 'a');
  assertVector2(b, 'b');
  return a.x * b.y - a.y * b.x;
}

/** Distance `‖a - b‖` between two points. */
export function distance(a: Vec2, b: Vec2): number {
  return magnitude(subtract(a, b));
}

/**
 * Projection of `vector` onto `onto`, the vector `((v·u) / (u·u))·u`.
 *
 * @throws EngineError `UNDEFINED_RESULT` when `onto` is the zero vector.
 */
export function project(vector: Vec2, onto: Vec2): Vec2 {
  const denominator = dot(onto, onto);
  if (denominator <= DEGENERACY_TOLERANCE) {
    throw new EngineError('UNDEFINED_RESULT', 'cannot project onto the zero vector');
  }
  return scalarMultiply(onto, dot(vector, onto) / denominator);
}

/**
 * Angle between two non-zero vectors, in radians on `[0, π]`, from
 * `cos θ = (a·b) / (‖a‖‖b‖)`.
 *
 * @throws EngineError `UNDEFINED_RESULT` when either vector is zero.
 */
export function angleBetween(a: Vec2, b: Vec2): number {
  const denominator = magnitude(a) * magnitude(b);
  if (denominator <= DEGENERACY_TOLERANCE) {
    throw new EngineError('UNDEFINED_RESULT', 'the angle is undefined when a vector is zero');
  }
  const cosine = Math.min(1, Math.max(-1, dot(a, b) / denominator));
  return Math.acos(cosine);
}

/** Componentwise equality within `tolerance`. */
export function equals(a: Vec2, b: Vec2, tolerance = DEGENERACY_TOLERANCE): boolean {
  return nearlyEqual(a.x, b.x, tolerance) && nearlyEqual(a.y, b.y, tolerance);
}

/** True when both components are zero within `tolerance`. */
export function isZero(v: Vec2, tolerance = DEGENERACY_TOLERANCE): boolean {
  return nearlyEqual(v.x, 0, tolerance) && nearlyEqual(v.y, 0, tolerance);
}

/** Linear interpolation `a + (b - a)·t`; `t` is not clamped. */
export function interpolate(a: Vec2, b: Vec2, t: number): Vec2 {
  assertFiniteNumber(t, 't');
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}
