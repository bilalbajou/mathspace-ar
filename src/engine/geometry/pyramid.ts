import type { SolidMetrics } from '../types';
import { assertPositiveLength } from '../validation';

/** A right pyramid's measurements plus the two slant heights. */
export interface PyramidMetrics extends SolidMetrics {
  /** Slant height of the faces over the `baseLength` edges. */
  readonly slantHeightAlongLength: number;
  /** Slant height of the faces over the `baseWidth` edges. */
  readonly slantHeightAlongWidth: number;
}

/**
 * Measures a right rectangular pyramid.
 *
 * @param baseLength Length `a` of the base, greater than zero.
 * @param baseWidth Width `b` of the base, greater than zero.
 * @param height Height `h` from the centre of the base to the apex, greater
 * than zero.
 *
 * A square pyramid is `baseLength === baseWidth`. Each face rises from one base
 * edge to the apex, so its slant height depends on the opposite half-width:
 * `l_a = √(h² + (b/2)²)` for the faces over the `a` edges.
 *
 * Formulas:
 * - base area `A_base = ab`
 * - base perimeter `P = 2(a + b)`
 * - lateral surface area `A_lat = a·l_a + b·l_b`
 * - total surface area `A = A_base + A_lat`
 * - volume `V = (1/3)A_base·h`
 */
export function pyramidMetrics(
  baseLength: number,
  baseWidth: number,
  height: number,
): PyramidMetrics {
  const a = assertPositiveLength(baseLength, 'baseLength');
  const b = assertPositiveLength(baseWidth, 'baseWidth');
  const h = assertPositiveLength(height, 'height');
  const slantHeightAlongLength = Math.hypot(h, b / 2);
  const slantHeightAlongWidth = Math.hypot(h, a / 2);
  const baseArea = a * b;
  const lateral = a * slantHeightAlongLength + b * slantHeightAlongWidth;
  return {
    volume: (baseArea * h) / 3,
    totalSurfaceArea: baseArea + lateral,
    lateralSurfaceArea: lateral,
    baseArea,
    basePerimeter: 2 * (a + b),
    slantHeightAlongLength,
    slantHeightAlongWidth,
  };
}
