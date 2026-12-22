/**
 * Tolerances and identity values shared by the engine.
 *
 * The tolerances are absolute-then-relative: a comparison passes when the gap
 * is within `tolerance * max(1, |a|, |b|)`. That keeps `1e-9` meaningful for
 * lengths around 1 and still usable for areas around 10⁶.
 */
import type { Matrix2, Matrix3, Matrix4 } from './types';

/** Default gap allowed between two numbers that should be equal. */
export const NUMERICAL_TOLERANCE = 1e-9;

/** Gap allowed when a determinant, a length or an area is tested for zero. */
export const DEGENERACY_TOLERANCE = 1e-9;

/** Gap allowed on an angle, in radians. */
export const ANGLE_TOLERANCE = 1e-9;

/** Row-major identity for 2×2 matrices. */
export const IDENTITY_MATRIX_2: Matrix2 = [1, 0, 0, 1];

/** Row-major identity for 3×3 matrices. */
export const IDENTITY_MATRIX_3: Matrix3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];

/** Row-major identity for 4×4 matrices. */
export const IDENTITY_MATRIX_4: Matrix4 = [
  1, 0, 0, 0,
  0, 1, 0, 0,
  0, 0, 1, 0,
  0, 0, 0, 1,
];

/** Digits kept by `roundTo` when a caller does not choose. */
export const DEFAULT_ROUNDING_DIGITS = 6;
