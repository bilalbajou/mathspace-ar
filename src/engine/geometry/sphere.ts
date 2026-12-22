import type { SolidMetrics } from '../types';
import { assertPositiveLength } from '../validation';

/**
 * Measures a sphere.
 *
 * @param radius Radius `r` in any length unit, greater than zero. The volume
 * comes back in that unit cubed, the surface in that unit squared.
 *
 * A sphere has no base and no separate lateral surface, so `baseArea`,
 * `basePerimeter` and `lateralSurfaceArea` are `null`; the whole surface is the
 * total surface area.
 *
 * Formulas:
 * - volume `V = (4/3)πr³`
 * - surface area `A = 4πr²`
 */
export function sphereMetrics(radius: number): SolidMetrics {
  const r = assertPositiveLength(radius, 'radius');
  const surface = 4 * Math.PI * r * r;
  return {
    volume: (4 / 3) * Math.PI * r ** 3,
    totalSurfaceArea: surface,
    lateralSurfaceArea: null,
    baseArea: null,
    basePerimeter: null,
  };
}
