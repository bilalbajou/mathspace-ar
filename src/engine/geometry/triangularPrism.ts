import type { SolidMetrics } from '../types';
import { assertPositiveLength, assertTriangleSides } from '../validation';

/** A triangular prism's measurements plus the base triangle it was built from. */
export interface TriangularPrismMetrics extends SolidMetrics {
  /** Half of the base triangle's perimeter, in the length unit. */
  readonly semiPerimeter: number;
  /** Height of the base triangle, in the length unit. */
  readonly baseTriangleHeight: number;
}

/**
 * Measures a triangular prism from its base triangle's three sides.
 *
 * Taking the sides instead of one height lets any triangle be the base, and
 * Heron's formula keeps the area exact for oblique triangles too.
 *
 * @param sideA First side of the base triangle, greater than zero.
 * @param sideB Second side of the base triangle, greater than zero.
 * @param sideC Third side of the base triangle, greater than zero. The three
 * sides must satisfy the triangle inequality.
 * @param length Distance between the two triangular faces, greater than zero.
 *
 * Formulas, with `s = (a + b + c) / 2`:
 * - base area `A_base = √(s(s − a)(s − b)(s − c))` (Heron)
 * - base perimeter `P = a + b + c`
 * - volume `V = A_base × length`
 * - lateral surface area `A_lat = P × length`
 * - total surface area `A = 2A_base + A_lat`
 */
export function triangularPrismMetrics(
  sideA: number,
  sideB: number,
  sideC: number,
  length: number,
): TriangularPrismMetrics {
  const a = assertPositiveLength(sideA, 'sideA');
  const b = assertPositiveLength(sideB, 'sideB');
  const c = assertPositiveLength(sideC, 'sideC');
  const l = assertPositiveLength(length, 'length');
  assertTriangleSides(a, b, c);

  const semiPerimeter = (a + b + c) / 2;
  const baseArea = Math.sqrt(
    semiPerimeter *
      (semiPerimeter - a) *
      (semiPerimeter - b) *
      (semiPerimeter - c),
  );
  const basePerimeter = a + b + c;
  const lateral = basePerimeter * l;
  return {
    volume: baseArea * l,
    totalSurfaceArea: 2 * baseArea + lateral,
    lateralSurfaceArea: lateral,
    baseArea,
    basePerimeter,
    semiPerimeter,
    baseTriangleHeight: (2 * baseArea) / a,
  };
}
