/**
 * Tolerance comparisons, shared by `numeric` and `validation`.
 *
 * This module deliberately imports nothing but the constants, so both of those
 * can use it: `numeric` throws `EngineError` from `validation`, and
 * `validation` compares numbers with `nearlyEqual`. Keeping the comparison
 * helpers here means neither has to import the other, which is what used to
 * make a `numeric -> validation -> numeric` require cycle.
 */
import { NUMERICAL_TOLERANCE } from './constants';

/**
 * Compares two numbers with an absolute-then-relative tolerance.
 *
 * `nearlyEqual(0.1 + 0.2, 0.3)` is true: the gap is 5.5e-17, far below 1e-9.
 */
export function nearlyEqual(
  a: number,
  b: number,
  tolerance: number = NUMERICAL_TOLERANCE,
): boolean {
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
