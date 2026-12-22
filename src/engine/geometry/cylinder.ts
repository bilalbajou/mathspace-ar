import type { SolidMetrics } from '../types';
import { assertPositiveLength } from '../validation';

/**
 * Measures a right circular cylinder.
 *
 * @param radius Base radius `r`, greater than zero.
 * @param height Height `h` between the two bases, greater than zero.
 *
 * Both lengths are in the same unit; volume in that unit cubed, areas in that
 * unit squared.
 *
 * Formulas:
 * - volume `V = πr²h`
 * - total surface area `A = 2πr(r + h)`
 * - lateral surface area `A_lat = 2πrh`
 * - base area `A_base = πr²`
 * - base perimeter (circumference) `P = 2πr`
 */
export function cylinderMetrics(radius: number, height: number): SolidMetrics {
  const r = assertPositiveLength(radius, 'radius');
  const h = assertPositiveLength(height, 'height');
  const baseArea = Math.PI * r * r;
  const lateral = 2 * Math.PI * r * h;
  return {
    volume: baseArea * h,
    totalSurfaceArea: lateral + 2 * baseArea,
    lateralSurfaceArea: lateral,
    baseArea,
    basePerimeter: 2 * Math.PI * r,
  };
}
