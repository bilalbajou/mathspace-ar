import { matrices } from '../../src/engine/transformations';
import * as t2 from '../../src/engine/transformations/transforms2d';
import * as t3 from '../../src/engine/transformations/transforms3d';
import { expectEngineError } from './engineHelpers';

describe('transformations', () => {
  describe('2D', () => {
    it('translates a point', () => {
      expect(t2.apply2D(t2.translation2D(3, -2), { x: 1, y: 1 })).toEqual({ x: 4, y: -1 });
    });

    it('rotates a quarter turn about the origin', () => {
      const rotated = t2.apply2D(t2.rotation2D(Math.PI / 2), { x: 1, y: 0 });
      expect(rotated.x).toBeCloseTo(0, 12);
      expect(rotated.y).toBeCloseTo(1, 12);
    });

    it('rotates about a centre that is not the origin', () => {
      const rotated = t2.apply2D(t2.rotation2D(Math.PI, { x: 1, y: 1 }), { x: 2, y: 1 });
      expect(rotated.x).toBeCloseTo(0, 12);
      expect(rotated.y).toBeCloseTo(1, 12);
    });

    it('scales, including about a centre', () => {
      expect(t2.apply2D(t2.scaling2D(2, 3), { x: 1, y: 1 })).toEqual({ x: 2, y: 3 });
      expect(t2.apply2D(t2.scaling2D(2, 2, { x: 1, y: 1 }), { x: 2, y: 2 })).toEqual({ x: 3, y: 3 });
    });

    it('reflects across the axes, the diagonals and the origin', () => {
      expect(t2.apply2D(t2.reflection2D('xAxis'), { x: 2, y: 3 })).toEqual({ x: 2, y: -3 });
      expect(t2.apply2D(t2.reflection2D('yAxis'), { x: 2, y: 3 })).toEqual({ x: -2, y: 3 });
      expect(t2.apply2D(t2.reflection2D('lineYEqualsX'), { x: 2, y: 3 })).toEqual({ x: 3, y: 2 });
      expect(t2.apply2D(t2.reflection2D('lineYEqualsMinusX'), { x: 2, y: 3 })).toEqual({ x: -3, y: -2 });
      expect(t2.apply2D(t2.reflection2D('origin'), { x: 2, y: 3 })).toEqual({ x: -2, y: -3 });
    });

    it('reflects across a line at an angle', () => {
      const reflected = t2.apply2D(t2.reflectionAboutLine2D(Math.PI / 4), { x: 2, y: 3 });
      expect(reflected.x).toBeCloseTo(3, 12);
      expect(reflected.y).toBeCloseTo(2, 12);
    });

    it('composes in reading order: the last transform is applied first', () => {
      const composed = t2.compose2D(t2.translation2D(1, 0), t2.rotation2D(Math.PI / 2));
      const point = t2.apply2D(composed, { x: 1, y: 0 });
      expect(point.x).toBeCloseTo(1, 12);
      expect(point.y).toBeCloseTo(1, 12);
    });

    it('multiplies matrices the same way as composing', () => {
      const first = t2.translation2D(1, 0);
      const second = t2.rotation2D(Math.PI / 2);
      const point = { x: 1, y: 0 };
      const composed = t2.apply2D(t2.multiply2D(first, second), point);
      expect(composed).toEqual(t2.apply2D(t2.compose2D(first, second), point));
    });

    it('inverts a transform', () => {
      const transform = t2.compose2D(t2.rotation2D(0.7, { x: 3, y: -1 }), t2.scaling2D(2, 0.5));
      const point = { x: 2, y: 5 };
      const roundTrip = t2.apply2D(t2.invert2D(transform), t2.apply2D(transform, point));
      expect(roundTrip.x).toBeCloseTo(point.x, 10);
      expect(roundTrip.y).toBeCloseTo(point.y, 10);
      expect(t2.determinant2D(transform)).toBeCloseTo(1, 12); // 2 · 0.5
    });

    it('refuses a transform it cannot invert', () => {
      expectEngineError(() => t2.invert2D([1, 2, 0, 2, 4, 0, 0, 0, 1]), 'DEGENERATE');
      expectEngineError(() => t2.scaling2D(0, 1), 'INVALID_ARGUMENT');
    });

    it('moves between a local frame and the world', () => {
      const frame = {
        origin: { x: 10, y: 20 },
        xAxis: { x: 0, y: 1 },
        yAxis: { x: -1, y: 0 },
      };
      const world = t2.apply2D(t2.frameToWorld2D(frame), { x: 2, y: 3 });
      expect(world.x).toBeCloseTo(7, 12); // 10 + 0·2 - 1·3
      expect(world.y).toBeCloseTo(22, 12); // 20 + 1·2 + 0·3
      const back = t2.apply2D(t2.worldToFrame2D(frame), world);
      expect(back.x).toBeCloseTo(2, 12);
      expect(back.y).toBeCloseTo(3, 12);
    });

    it('refuses a frame with parallel axes', () => {
      expectEngineError(
        () => t2.frameToWorld2D({ origin: { x: 0, y: 0 }, xAxis: { x: 1, y: 1 }, yAxis: { x: 2, y: 2 } }),
        'DEGENERATE',
      );
    });
  });

  describe('3D', () => {
    it('translates a point and leaves directions alone', () => {
      const transform = t3.translation3D(1, 2, 3);
      expect(t3.apply3D(transform, { x: 0, y: 0, z: 0 })).toEqual({ x: 1, y: 2, z: 3 });
      expect(t3.applyDirection3D(transform, { x: 1, y: 0, z: 0 })).toEqual({ x: 1, y: 0, z: 0 });
    });

    it('rotates right-handed about each axis', () => {
      const aboutZ = t3.apply3D(t3.rotation3D('z', Math.PI / 2), { x: 1, y: 0, z: 0 });
      expect(aboutZ.x).toBeCloseTo(0, 12);
      expect(aboutZ.y).toBeCloseTo(1, 12);
      const aboutX = t3.apply3D(t3.rotation3D('x', Math.PI / 2), { x: 0, y: 1, z: 0 });
      expect(aboutX.y).toBeCloseTo(0, 12);
      expect(aboutX.z).toBeCloseTo(1, 12);
      const aboutY = t3.apply3D(t3.rotation3D('y', Math.PI / 2), { x: 0, y: 0, z: 1 });
      expect(aboutY.z).toBeCloseTo(0, 12);
      expect(aboutY.x).toBeCloseTo(1, 12);
    });

    it('rotates about a centre', () => {
      const rotated = t3.apply3D(t3.rotation3D('z', Math.PI, { x: 1, y: 1, z: 0 }), { x: 2, y: 1, z: 0 });
      expect(rotated.x).toBeCloseTo(0, 12);
      expect(rotated.y).toBeCloseTo(1, 12);
    });

    it('matches Rodrigues with the coordinate rotations', () => {
      const viaAxis = t3.rotationAboutAxis3D({ x: 0, y: 0, z: 1 }, Math.PI / 3);
      const viaCoordinate = t3.rotation3D('z', Math.PI / 3);
      const point = { x: 2, y: -1, z: 4 };
      const first = t3.apply3D(viaAxis, point);
      const second = t3.apply3D(viaCoordinate, point);
      expect(first.x).toBeCloseTo(second.x, 12);
      expect(first.y).toBeCloseTo(second.y, 12);
      expect(first.z).toBeCloseTo(second.z, 12);
    });

    it('scales and reports the volume factor', () => {
      const transform = t3.scaling3D(2, 3, 4);
      expect(t3.apply3D(transform, { x: 1, y: 1, z: 1 })).toEqual({ x: 2, y: 3, z: 4 });
      expect(t3.determinant3D(transform)).toBeCloseTo(24, 12);
      expectEngineError(() => t3.scaling3D(1, 0, 1), 'INVALID_ARGUMENT');
    });

    it('reflects across the coordinate planes', () => {
      expect(t3.apply3D(t3.reflection3D('xy'), { x: 1, y: 2, z: 3 })).toEqual({ x: 1, y: 2, z: -3 });
      expect(t3.apply3D(t3.reflection3D('xz'), { x: 1, y: 2, z: 3 })).toEqual({ x: 1, y: -2, z: 3 });
      expect(t3.apply3D(t3.reflection3D('yz'), { x: 1, y: 2, z: 3 })).toEqual({ x: -1, y: 2, z: 3 });
      expect(t3.apply3D(t3.reflection3D('origin'), { x: 1, y: 2, z: 3 })).toEqual({ x: -1, y: -2, z: -3 });
    });

    it('inverts a composed transform', () => {
      const transform = t3.compose3D(
        t3.translation3D(2, -3, 5),
        t3.rotation3D('x', 0.4),
        t3.scaling3D(2, 2, 2),
      );
      const point = { x: 1, y: 2, z: 3 };
      const back = t3.apply3D(t3.invert3D(transform), t3.apply3D(transform, point));
      expect(back.x).toBeCloseTo(point.x, 10);
      expect(back.y).toBeCloseTo(point.y, 10);
      expect(back.z).toBeCloseTo(point.z, 10);
    });

    it('refuses a singular transform', () => {
      expectEngineError(
        () => t3.invert3D([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1]),
        'DEGENERATE',
      );
    });

    it('moves between a local frame and the world', () => {
      const frame = {
        origin: { x: 1, y: 2, z: 3 },
        xAxis: { x: 0, y: 1, z: 0 },
        yAxis: { x: -1, y: 0, z: 0 },
        zAxis: { x: 0, y: 0, z: 1 },
      };
      const world = t3.apply3D(t3.frameToWorld3D(frame), { x: 2, y: 5, z: 7 });
      expect(world.x).toBeCloseTo(-4, 12); // 1 + 0·2 - 1·5
      expect(world.y).toBeCloseTo(4, 12); // 2 + 1·2 + 0·5
      expect(world.z).toBeCloseTo(10, 12); // 3 + 0 + 0 + 7
      const back = t3.apply3D(t3.worldToFrame3D(frame), world);
      expect(back.x).toBeCloseTo(2, 12);
      expect(back.y).toBeCloseTo(5, 12);
      expect(back.z).toBeCloseTo(7, 12);
    });

    it('refuses a frame with coplanar axes', () => {
      expectEngineError(
        () =>
          t3.frameToWorld3D({
            origin: { x: 0, y: 0, z: 0 },
            xAxis: { x: 1, y: 0, z: 0 },
            yAxis: { x: 0, y: 1, z: 0 },
            zAxis: { x: 1, y: 1, z: 0 },
          }),
        'DEGENERATE',
      );
    });
  });

  describe('matrices', () => {
    it('multiplies and measures determinants', () => {
      expect(matrices.multiply2([1, 2, 3, 4], [5, 6, 7, 8])).toEqual([19, 22, 43, 50]);
      expect(matrices.determinant2([1, 2, 3, 4])).toBe(-2);
      expect(matrices.determinant3([2, 0, 0, 0, 3, 0, 0, 0, 4])).toBe(24);
      expect(matrices.multiply3([1, 0, 0, 0, 1, 0, 0, 0, 1], [1, 2, 3, 4, 5, 6, 7, 8, 9])).toEqual([
        1, 2, 3, 4, 5, 6, 7, 8, 9,
      ]);
    });
  });
});
