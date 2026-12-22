import type { SolidMetrics } from '../types';
import { assertPositiveLength } from '../validation';

/**
 * Measures a cube.
 *
 * All lengths are in the same unit; the volume comes back in that unit cubed
 * and every area in that unit squared.
 *
 * @param side Edge length `a`, greater than zero.
 *
 * Formulas:
 * - volume `V = a³`
 * - total surface area `A = 6a²`
 * - lateral surface area `A_lat = 4a²`
 * - base area `A_base = a²`
 * - base perimeter `P = 4a`
 */
export function cubeMetrics(side: number): SolidMetrics {
  const a = assertPositiveLength(side, 'side');
  const baseArea = a * a;
  return {
    volume: baseArea * a,
    totalSurfaceArea: 6 * baseArea,
    lateralSurfaceArea: 4 * baseArea,
    baseArea,
    basePerimeter: 4 * a,
  };
}
