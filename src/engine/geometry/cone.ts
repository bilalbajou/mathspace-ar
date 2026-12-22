import type { SolidMetrics } from '../types';
import { assertPositiveLength } from '../validation';

/** A cone's measurements plus the slant height the formulas use. */
export interface ConeMetrics extends SolidMetrics {
  /** Distance from the rim to the apex, in the same length unit. */
  readonly slantHeight: number;
}

/**
 * Measures a right circular cone.
 *
 * @param radius Base radius `r`, greater than zero.
 * @param height Height `h` from the centre of the base to the apex, greater than
 * zero.
 *
 * Formulas:
 * - slant height `l = √(r² + h²)`
 * - volume `V = (1/3)πr²h`
 * - total surface area `A = πr(r + l)`
 * - lateral surface area `A_lat = πrl`
 * - base area `A_base = πr²`
 * - base perimeter (circumference) `P = 2πr`
 */
export function coneMetrics(radius: number, height: number): ConeMetrics {
  const r = assertPositiveLength(radius, 'radius');
  const h = assertPositiveLength(height, 'height');
  const slantHeight = Math.hypot(r, h);
  const baseArea = Math.PI * r * r;
  const lateral = Math.PI * r * slantHeight;
  return {
    volume: (baseArea * h) / 3,
    totalSurfaceArea: lateral + baseArea,
    lateralSurfaceArea: lateral,
    baseArea,
    basePerimeter: 2 * Math.PI * r,
    slantHeight,
  };
}
