/**
 * Input checks and the single error type the engine throws.
 *
 * The engine refuses impossible input instead of returning `NaN`: a screen can
 * catch an `EngineError`, read its `code`, and show a sentence that matches the
 * problem. Every message names the parameter that failed.
 */
import { nearlyEqual } from './comparison';
import { DEGENERACY_TOLERANCE, NUMERICAL_TOLERANCE } from './constants';

export type EngineErrorCode =
  | 'NOT_FINITE'
  | 'NEGATIVE_DIMENSION'
  | 'ZERO_DIMENSION'
  | 'DEGENERATE'
  | 'DIVISION_BY_ZERO'
  | 'UNDEFINED_RESULT'
  | 'OUT_OF_RANGE'
  | 'INVALID_ARGUMENT'
  | 'PARSE_ERROR'
  | 'UNSUPPORTED';

/** The only error the engine throws. `code` is meant to be switched on. */
export class EngineError extends Error {
  readonly code: EngineErrorCode;

  constructor(code: EngineErrorCode, message: string) {
    super(message);
    this.name = 'EngineError';
    this.code = code;
    // Keeps `instanceof` working when the class is transpiled to ES5.
    Object.setPrototypeOf(this, EngineError.prototype);
  }
}

export function isEngineError(value: unknown): value is EngineError {
  return value instanceof EngineError;
}

/** True for a real, finite number (rejects `NaN`, `Infinity` and non-numbers). */
export function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/** Returns `value` when it is finite, otherwise throws `NOT_FINITE`. */
export function assertFiniteNumber(value: number, name: string): number {
  if (!isFiniteNumber(value)) {
    throw new EngineError('NOT_FINITE', `${name} must be a finite number, received ${String(value)}`);
  }
  return value;
}

/**
 * Returns `value` when it is a strictly positive length, otherwise throws:
 * a negative one is `NEGATIVE_DIMENSION`, a zero one is `ZERO_DIMENSION`.
 */
export function assertPositiveLength(value: number, name: string): number {
  assertFiniteNumber(value, name);
  if (value < 0) {
    throw new EngineError('NEGATIVE_DIMENSION', `${name} must not be negative, received ${value}`);
  }
  if (value === 0) {
    throw new EngineError('ZERO_DIMENSION', `${name} must be greater than zero`);
  }
  return value;
}

/** Returns `value` when it is finite and zero or positive, otherwise throws. */
export function assertNonNegative(value: number, name: string): number {
  assertFiniteNumber(value, name);
  if (value < 0) {
    throw new EngineError('NEGATIVE_DIMENSION', `${name} must not be negative, received ${value}`);
  }
  return value;
}

/** Returns `value` when it is not zero (within `tolerance`), otherwise throws. */
export function assertNonZero(
  value: number,
  name: string,
  tolerance: number = NUMERICAL_TOLERANCE,
): number {
  assertFiniteNumber(value, name);
  if (Math.abs(value) <= tolerance) {
    throw new EngineError('DIVISION_BY_ZERO', `${name} must not be zero`);
  }
  return value;
}

/** Returns `value` when it lies inside `[min, max]`, otherwise throws. */
export function assertInRange(value: number, min: number, max: number, name: string): number {
  assertFiniteNumber(value, name);
  if (value < min || value > max) {
    throw new EngineError('OUT_OF_RANGE', `${name} must lie between ${min} and ${max}, received ${value}`);
  }
  return value;
}

/** Returns `value` when it is one of `allowed`, otherwise throws. */
export function assertOneOf<T extends string>(value: T, allowed: readonly T[], name: string): T {
  if (!allowed.includes(value)) {
    throw new EngineError('INVALID_ARGUMENT', `${name} must be one of ${allowed.join(', ')}, received ${value}`);
  }
  return value;
}

/**
 * Checks the three sides of a triangle.
 *
 * A triangle exists when every side is shorter than the sum of the other two,
 * with `DEGENERACY_TOLERANCE` of slack so a right triangle built from rounded
 * decimals is not rejected.
 */
export function assertTriangleSides(
  sideA: number,
  sideB: number,
  sideC: number,
  tolerance: number = DEGENERACY_TOLERANCE,
): void {
  const pairs: [string, number, number, number][] = [
    ['sideA', sideA, sideB, sideC],
    ['sideB', sideB, sideA, sideC],
    ['sideC', sideC, sideA, sideB],
  ];
  for (const [name, side, first, second] of pairs) {
    if (side >= first + second - tolerance * Math.max(1, first, second)) {
      throw new EngineError(
        'DEGENERATE',
        `${name} is too long for a triangle: ${side} must be less than ${first} + ${second}`,
      );
    }
  }
}

/** True when both numbers are equal within `tolerance`. */
export function isWithinTolerance(
  a: number,
  b: number,
  tolerance: number = NUMERICAL_TOLERANCE,
): boolean {
  return nearlyEqual(a, b, tolerance);
}
