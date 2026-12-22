import {
  clamp,
  degreesToRadians,
  hypot2,
  hypot3,
  isNearlyZero,
  lerp,
  meanOf,
  nearlyEqual,
  normalizeAngle,
  radiansToDegrees,
  roundTo,
  safeSqrt,
  signOf,
  sumOf,
} from '../../src/engine/numeric';
import {
  assertFiniteNumber,
  assertInRange,
  assertNonNegative,
  assertNonZero,
  assertOneOf,
  assertPositiveLength,
  assertTriangleSides,
  isEngineError,
  isFiniteNumber,
  isWithinTolerance,
} from '../../src/engine/validation';
import { expectEngineError } from './engineHelpers';

describe('numeric', () => {
  it('compares with an absolute-then-relative tolerance', () => {
    expect(nearlyEqual(0.1 + 0.2, 0.3)).toBe(true);
    expect(nearlyEqual(1e-12, 0)).toBe(true);
    expect(nearlyEqual(1, 1.001)).toBe(false);
    expect(nearlyEqual(Number.NaN, Number.NaN)).toBe(false);
    expect(isNearlyZero(1e-12)).toBe(true);
    expect(isWithinTolerance(2, 2 + 1e-10)).toBe(true);
  });

  it('clamps, signs and rounds', () => {
    expect(clamp(5, 0, 3)).toBe(3);
    expect(clamp(-1, 0, 3)).toBe(0);
    expect(signOf(-3)).toBe(-1);
    expect(signOf(1e-12)).toBe(0);
    expect(roundTo(1.23456, 2)).toBe(1.23);
    expectEngineError(() => clamp(1, 3, 0), 'INVALID_ARGUMENT');
  });

  it('takes a safe square root', () => {
    expect(safeSqrt(9)).toBe(3);
    expect(safeSqrt(-1e-12)).toBe(0);
    expectEngineError(() => safeSqrt(-4), 'UNDEFINED_RESULT');
  });

  it('sums, averages and interpolates', () => {
    expect(sumOf([1, 2, 3])).toBe(6);
    expect(sumOf([])).toBe(0);
    expect(meanOf([2, 4, 6])).toBe(4);
    expectEngineError(() => meanOf([]), 'INVALID_ARGUMENT');
    expect(lerp(0, 10, 0.25)).toBe(2.5);
  });

  it('measures lengths and converts angles', () => {
    expect(hypot2(3, 4)).toBe(5);
    expect(hypot3(2, 3, 6)).toBe(7);
    expect(degreesToRadians(180)).toBeCloseTo(Math.PI, 12);
    expect(radiansToDegrees(Math.PI)).toBeCloseTo(180, 12);
    expect(Math.abs(normalizeAngle(3 * Math.PI))).toBeCloseTo(Math.PI, 12); // the range is [-π, π)
    expect(normalizeAngle(-Math.PI / 2)).toBeCloseTo(-Math.PI / 2, 12);
  });
});

describe('validation', () => {
  it('rejects values that are not finite', () => {
    expect(isFiniteNumber(2)).toBe(true);
    expect(isFiniteNumber('2')).toBe(false);
    expect(isFiniteNumber(Number.NaN)).toBe(false);
    expectEngineError(() => assertFiniteNumber(Number.NaN, 'side'), 'NOT_FINITE');
  });

  it('separates a negative dimension from a zero one', () => {
    expect(assertPositiveLength(2, 'side')).toBe(2);
    expectEngineError(() => assertPositiveLength(-1, 'side'), 'NEGATIVE_DIMENSION');
    expectEngineError(() => assertPositiveLength(0, 'side'), 'ZERO_DIMENSION');
    expect(assertNonNegative(0, 'radius')).toBe(0);
  });

  it('refuses a zero divisor', () => {
    expect(assertNonZero(2, 'a')).toBe(2);
    expectEngineError(() => assertNonZero(0, 'a'), 'DIVISION_BY_ZERO');
    expectEngineError(() => assertNonZero(1e-12, 'a'), 'DIVISION_BY_ZERO');
  });

  it('checks ranges and enumerations', () => {
    expect(assertInRange(0.5, 0, 1, 'ratio')).toBe(0.5);
    expectEngineError(() => assertInRange(2, 0, 1, 'ratio'), 'OUT_OF_RANGE');
    expect(assertOneOf('sine', ['sine', 'cosine'] as const, 'wave')).toBe('sine');
    expectEngineError(() => assertOneOf('square', ['sine', 'cosine'] as const, 'wave'), 'INVALID_ARGUMENT');
  });

  it('checks the triangle inequality', () => {
    expect(() => assertTriangleSides(3, 4, 5)).not.toThrow();
    expectEngineError(() => assertTriangleSides(1, 1, 5), 'DEGENERATE');
  });

  it('recognises its own error type', () => {
    try {
      assertFiniteNumber(Number.NaN, 'side');
    } catch (error) {
      expect(isEngineError(error)).toBe(true);
      if (isEngineError(error)) {
        expect(error.name).toBe('EngineError');
        expect(error.message).toContain('side');
      }
    }
  });
});
