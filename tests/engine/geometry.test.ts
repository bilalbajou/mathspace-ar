import {
  computeSolidMetrics,
  coneMetrics,
  cubeMetrics,
  cylinderMetrics,
  pyramidMetrics,
  rectangularPrismMetrics,
  SOLID_FORMULAS,
  sphereMetrics,
  triangularPrismMetrics,
} from '../../src/engine/geometry';
import { expectEngineError } from './engineHelpers';

// Expected values below are worked out by hand from the formulas in the
// documentation, not copied from the implementation.
describe('geometry', () => {
  describe('cube', () => {
    it('measures a 3 cm cube', () => {
      const metrics = cubeMetrics(3);
      expect(metrics.volume).toBe(27);
      expect(metrics.totalSurfaceArea).toBe(54);
      expect(metrics.lateralSurfaceArea).toBe(36);
      expect(metrics.baseArea).toBe(9);
      expect(metrics.basePerimeter).toBe(12);
    });

    it('refuses a negative or zero edge', () => {
      expectEngineError(() => cubeMetrics(-2), 'NEGATIVE_DIMENSION');
      expectEngineError(() => cubeMetrics(0), 'ZERO_DIMENSION');
      expectEngineError(() => cubeMetrics(Number.NaN), 'NOT_FINITE');
    });
  });

  describe('sphere', () => {
    it('measures a sphere of radius 3, with no base', () => {
      const metrics = sphereMetrics(3);
      expect(metrics.volume).toBeCloseTo(113.09733552923255, 10); // (4/3)π·27
      expect(metrics.totalSurfaceArea).toBeCloseTo(113.09733552923255, 10); // 4π·9
      expect(metrics.lateralSurfaceArea).toBeNull();
      expect(metrics.baseArea).toBeNull();
      expect(metrics.basePerimeter).toBeNull();
    });

    it('refuses a negative radius', () => {
      expectEngineError(() => sphereMetrics(-1), 'NEGATIVE_DIMENSION');
    });
  });

  describe('cylinder', () => {
    it('measures a cylinder of radius 2 and height 5', () => {
      const metrics = cylinderMetrics(2, 5);
      expect(metrics.volume).toBeCloseTo(62.83185307179586, 10); // 20π
      expect(metrics.totalSurfaceArea).toBeCloseTo(87.96459430051421, 10); // 28π
      expect(metrics.lateralSurfaceArea).toBeCloseTo(62.83185307179586, 10); // 20π
      expect(metrics.baseArea).toBeCloseTo(12.566370614359172, 10); // 4π
      expect(metrics.basePerimeter).toBeCloseTo(12.566370614359172, 10); // 4π
    });

    it('refuses a negative height', () => {
      expectEngineError(() => cylinderMetrics(1, -3), 'NEGATIVE_DIMENSION');
    });
  });

  describe('cone', () => {
    it('measures a 3-4-5 cone: slant height 5', () => {
      const metrics = coneMetrics(3, 4);
      expect(metrics.slantHeight).toBeCloseTo(5, 12);
      expect(metrics.volume).toBeCloseTo(37.69911184307752, 10); // 12π
      expect(metrics.totalSurfaceArea).toBeCloseTo(75.39822368615503, 10); // 24π
      expect(metrics.lateralSurfaceArea).toBeCloseTo(47.12388980384689, 10); // 15π
      expect(metrics.baseArea).toBeCloseTo(28.274333882308138, 10); // 9π
    });

    it('refuses a zero radius', () => {
      expectEngineError(() => coneMetrics(0, 2), 'ZERO_DIMENSION');
    });
  });

  describe('rectangular prism', () => {
    it('measures a 2 × 3 × 4 prism', () => {
      const metrics = rectangularPrismMetrics(2, 3, 4);
      expect(metrics.volume).toBe(24);
      expect(metrics.totalSurfaceArea).toBe(52); // 2(6 + 8 + 12)
      expect(metrics.lateralSurfaceArea).toBe(40); // 2·4·(2 + 3)
      expect(metrics.baseArea).toBe(6);
      expect(metrics.basePerimeter).toBe(10);
    });

    it('refuses a negative width', () => {
      expectEngineError(() => rectangularPrismMetrics(2, -3, 4), 'NEGATIVE_DIMENSION');
    });
  });

  describe('triangular prism', () => {
    it('measures a 3-4-5 triangle extruded 10 units', () => {
      const metrics = triangularPrismMetrics(3, 4, 5, 10);
      expect(metrics.baseArea).toBeCloseTo(6, 12); // Heron: √(6·3·2·1)
      expect(metrics.basePerimeter).toBe(12);
      expect(metrics.volume).toBeCloseTo(60, 12);
      expect(metrics.lateralSurfaceArea).toBeCloseTo(120, 12);
      expect(metrics.totalSurfaceArea).toBeCloseTo(132, 12);
      expect(metrics.semiPerimeter).toBe(6);
      expect(metrics.baseTriangleHeight).toBeCloseTo(4, 12); // 2·6/3
    });

    it('refuses three sides that cannot close', () => {
      expectEngineError(() => triangularPrismMetrics(1, 2, 10, 3), 'DEGENERATE');
      expectEngineError(() => triangularPrismMetrics(1, 2, 3, 3), 'DEGENERATE');
    });

    it('refuses a negative side', () => {
      expectEngineError(() => triangularPrismMetrics(-3, 4, 5, 10), 'NEGATIVE_DIMENSION');
    });
  });

  describe('pyramid', () => {
    it('measures a 6 × 6 square pyramid of height 4', () => {
      const metrics = pyramidMetrics(6, 6, 4);
      expect(metrics.baseArea).toBe(36);
      expect(metrics.slantHeightAlongLength).toBeCloseTo(5, 12); // √(16 + 9)
      expect(metrics.lateralSurfaceArea).toBeCloseTo(60, 12); // 6·5 + 6·5
      expect(metrics.totalSurfaceArea).toBeCloseTo(96, 12);
      expect(metrics.volume).toBeCloseTo(48, 12);
      expect(metrics.basePerimeter).toBe(24);
    });

    it('measures a 4 × 6 rectangular pyramid of height 5', () => {
      const metrics = pyramidMetrics(4, 6, 5);
      expect(metrics.baseArea).toBe(24);
      expect(metrics.slantHeightAlongLength).toBeCloseTo(Math.sqrt(34), 12);
      expect(metrics.slantHeightAlongWidth).toBeCloseTo(Math.sqrt(29), 12);
      expect(metrics.lateralSurfaceArea).toBeCloseTo(4 * Math.sqrt(34) + 6 * Math.sqrt(29), 12);
      expect(metrics.volume).toBeCloseTo(40, 12);
    });

    it('refuses a negative height', () => {
      expectEngineError(() => pyramidMetrics(4, 6, -5), 'NEGATIVE_DIMENSION');
    });
  });

  describe('computeSolidMetrics', () => {
    it('dispatches each solid to its own formula', () => {
      expect(computeSolidMetrics({ id: 'cube', side: 2 }).volume).toBe(8);
      expect(computeSolidMetrics({ id: 'sphere', radius: 1 }).totalSurfaceArea).toBeCloseTo(4 * Math.PI, 12);
      expect(computeSolidMetrics({ id: 'cylinder', radius: 1, height: 1 }).volume).toBeCloseTo(Math.PI, 12);
      expect(computeSolidMetrics({ id: 'cone', radius: 1, height: 3 }).volume).toBeCloseTo(Math.PI, 12);
      expect(
        computeSolidMetrics({ id: 'rectangularPrism', length: 1, width: 2, height: 3 }).volume,
      ).toBe(6);
      expect(
        computeSolidMetrics({ id: 'triangularPrism', sideA: 3, sideB: 4, sideC: 5, length: 2 })
          .volume,
      ).toBeCloseTo(12, 12);
      expect(
        computeSolidMetrics({ id: 'pyramid', baseLength: 3, baseWidth: 3, height: 1 }).volume,
      ).toBeCloseTo(3, 12);
    });

    it('keeps a formula list for every solid', () => {
      const ids = ['cube', 'sphere', 'cylinder', 'cone', 'rectangularPrism', 'triangularPrism', 'pyramid'] as const;
      ids.forEach((id) => {
        expect(SOLID_FORMULAS[id].length).toBeGreaterThan(0);
      });
    });
  });
});
