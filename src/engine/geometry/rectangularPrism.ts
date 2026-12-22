import type { SolidMetrics } from '../types';
import { assertPositiveLength } from '../validation';

/**
 * Measures a rectangular prism (cuboid).
 *
 * @param length Length `l` of the base, greater than zero.
 * @param width Width `w` of the base, greater than zero.
 * @param height Height `h`, greater than zero.
 *
 * The base is the `l × w` face. All lengths are in the same unit; volume in
 * that unit cubed, areas in that unit squared.
 *
 * Formulas:
 * - volume `V = lwh`
 * - total surface area `A = 2(lw + lh + wh)`
 * - lateral surface area `A_lat = 2h(l + w)`
 * - base area `A_base = lw`
 * - base perimeter `P = 2(l + w)`
 */
export function rectangularPrismMetrics(
  length: number,
  width: number,
  height: number,
): SolidMetrics {
  const l = assertPositiveLength(length, 'length');
  const w = assertPositiveLength(width, 'width');
  const h = assertPositiveLength(height, 'height');
  const baseArea = l * w;
  return {
    volume: baseArea * h,
    totalSurfaceArea: 2 * (baseArea + l * h + w * h),
    lateralSurfaceArea: 2 * h * (l + w),
    baseArea,
    basePerimeter: 2 * (l + w),
  };
}
