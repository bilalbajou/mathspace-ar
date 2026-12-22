/**
 * Numerical helpers: comparisons with a tolerance, clamping, safe roots and
 * angle conversion. Nothing here throws except `safeSqrt`, which refuses a
 * negative radicand instead of returning `NaN`.
 */
import { DEFAULT_ROUNDING_DIGITS, NUMERICAL_TOLERANCE } from './constants';
import { EngineError } from './validation';

/**
 * Compares two numbers with an absolute-then-relative tolerance.
 *
 * `nearlyEqual(0.1 + 0.2, 0.3)` is true: the gap is 5.5e-17, far below 1e-9.
 */
export function nearlyEqual(a: number, b: number, tolerance: number = NUMERICAL_TOLERANCE): boolean {
  if (a === b) {
    return true;
  }
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    return false;
  }
  const scale = Math.max(1, Math.abs(a), Math.abs(b));
  return Math.abs(a - b) <= tolerance * scale;
}

/** True when `value` is zero within `tolerance`. */
export function isNearlyZero(value: number, tolerance: number = NUMERICAL_TOLERANCE): boolean {
  return Math.abs(value) <= tolerance;
}

/** Clamps `value` into `[min, max]`. */
export function clamp(value: number, min: number, max: number): number {
  if (min > max) {
    throw new EngineError('INVALID_ARGUMENT', `clamp needs min <= max, received ${min} and ${max}`);
  }
  return Math.min(Math.max(value, min), max);
}

/** -1, 0 or 1, with values inside `tolerance` reported as 0. */
export function signOf(value: number, tolerance: number = NUMERICAL_TOLERANCE): -1 | 0 | 1 {
  if (isNearlyZero(value, tolerance)) {
    return 0;
  }
  return value < 0 ? -1 : 1;
}

/**
 * Square root of a non-negative number.
 *
 * A radicand within `tolerance` of zero returns 0, so a length that should be
 * zero but came out as `-2e-16` does not fail.
 */
export function safeSqrt(value: number, tolerance: number = NUMERICAL_TOLERANCE): number {
  if (value < 0) {
    if (Math.abs(value) <= tolerance) {
      return 0;
    }
    throw new EngineError('UNDEFINED_RESULT', `cannot take the square root of ${value}`);
  }
  return Math.sqrt(value);
}

/** Euclidean length of a 2D vector, without overflow for large components. */
export function hypot2(x: number, y: number): number {
  return Math.hypot(x, y);
}

/** Euclidean length of a 3D vector, without overflow for large components. */
export function hypot3(x: number, y: number, z: number): number {
  return Math.hypot(x, y, z);
}

/** Rounds to `digits` decimals, for display only. */
export function roundTo(value: number, digits: number = DEFAULT_ROUNDING_DIGITS): number {
  if (!Number.isInteger(digits) || digits < 0) {
    throw new EngineError('INVALID_ARGUMENT', `digits must be a non-negative integer, received ${digits}`);
  }
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

/** Sum of a list of numbers. An empty list sums to 0. */
export function sumOf(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

/** Arithmetic mean. Throws on an empty list, which has no mean. */
export function meanOf(values: readonly number[]): number {
  if (values.length === 0) {
    throw new EngineError('INVALID_ARGUMENT', 'the mean of an empty list is undefined');
  }
  return sumOf(values) / values.length;
}

/** Degrees to radians. */
export function degreesToRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/** Radians to degrees. */
export function radiansToDegrees(radians: number): number {
  return (radians * 180) / Math.PI;
}

/** Maps an angle in radians into `[-π, π)`. */
export function normalizeAngle(radians: number): number {
  const twoPi = Math.PI * 2;
  const wrapped = ((radians + Math.PI) % twoPi + twoPi) % twoPi - Math.PI;
  return wrapped;
}

/** Linear interpolation from `a` to `b`; `t` is not clamped. */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
