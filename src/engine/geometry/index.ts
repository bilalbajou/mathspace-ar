/**
 * Geometry: volume, surface areas, base area and base perimeter for the seven
 * solids of the curriculum.
 *
 * Every function is pure, validates its dimensions and returns `SolidMetrics`
 * in the unit the caller passed in (volume in that unit cubed, areas in that
 * unit squared). A quantity that does not exist for a solid is `null`, never
 * zero.
 */
import type { Solid, SolidMetrics } from '../types';
import { coneMetrics } from './cone';
import { cubeMetrics } from './cube';
import { cylinderMetrics } from './cylinder';
import { pyramidMetrics } from './pyramid';
import { rectangularPrismMetrics } from './rectangularPrism';
import { sphereMetrics } from './sphere';
import { triangularPrismMetrics } from './triangularPrism';

export { cubeMetrics } from './cube';
export { sphereMetrics } from './sphere';
export { cylinderMetrics } from './cylinder';
export { coneMetrics, type ConeMetrics } from './cone';
export { rectangularPrismMetrics } from './rectangularPrism';
export { triangularPrismMetrics, type TriangularPrismMetrics } from './triangularPrism';
export { pyramidMetrics, type PyramidMetrics } from './pyramid';
export { SOLID_FORMULAS } from './formulas';

/**
 * Measures any solid in the `Solid` union.
 *
 * The switch is exhaustive: adding a solid to the union without handling it here
 * is a type error, not a silent `undefined`.
 */
export function computeSolidMetrics(solid: Solid): SolidMetrics {
  switch (solid.id) {
    case 'cube':
      return cubeMetrics(solid.side);
    case 'sphere':
      return sphereMetrics(solid.radius);
    case 'cylinder':
      return cylinderMetrics(solid.radius, solid.height);
    case 'cone':
      return coneMetrics(solid.radius, solid.height);
    case 'rectangularPrism':
      return rectangularPrismMetrics(solid.length, solid.width, solid.height);
    case 'triangularPrism':
      return triangularPrismMetrics(solid.sideA, solid.sideB, solid.sideC, solid.length);
    case 'pyramid':
      return pyramidMetrics(solid.baseLength, solid.baseWidth, solid.height);
    default: {
      const unreachable: never = solid;
      return unreachable;
    }
  }
}
