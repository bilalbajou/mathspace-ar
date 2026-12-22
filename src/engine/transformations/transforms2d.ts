/**
 * 2D affine transformations as 3×3 homogeneous matrices.
 *
 * A point is a column vector, so `apply2D(t, p)` computes `t · [x, y, 1]ᵀ`.
 * Composition therefore reads right to left: `compose2D(rotate, translate)`
 * translates first, then rotates.
 */
import { DEGENERACY_TOLERANCE, IDENTITY_MATRIX_3 } from '../constants';
import type { Transform2D, Vec2 } from '../types';
import { EngineError, assertFiniteNumber } from '../validation';
import { multiply3 } from './matrices';

/** The axes of a 2D frame: where its origin sits and how its axes point. */
export interface Frame2D {
  readonly origin: Vec2;
  readonly xAxis: Vec2;
  readonly yAxis: Vec2;
}

function assertPoint(point: Vec2, name: string): void {
  assertFiniteNumber(point.x, `${name}.x`);
  assertFiniteNumber(point.y, `${name}.y`);
}

/** The identity transform. */
export function identity2D(): Transform2D {
  return IDENTITY_MATRIX_3;
}

/** Moves every point by `(tx, ty)`. */
export function translation2D(tx: number, ty: number): Transform2D {
  assertFiniteNumber(tx, 'tx');
  assertFiniteNumber(ty, 'ty');
  return [1, 0, tx, 0, 1, ty, 0, 0, 1];
}

/**
 * Rotates by `angle` radians, counter-clockwise, about `center` (the origin by
 * default).
 */
export function rotation2D(angle: number, center: Vec2 = { x: 0, y: 0 }): Transform2D {
  assertFiniteNumber(angle, 'angle');
  assertPoint(center, 'center');
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const rotation: Transform2D = [cos, -sin, 0, sin, cos, 0, 0, 0, 1];
  if (center.x === 0 && center.y === 0) {
    return rotation;
  }
  return compose2D(
    translation2D(center.x, center.y),
    rotation,
    translation2D(-center.x, -center.y),
  );
}

/**
 * Scales by `(sx, sy)` about `center` (the origin by default).
 *
 * @throws EngineError `INVALID_ARGUMENT` when a factor is zero: the transform
 * would flatten the plane and could not be inverted.
 */
export function scaling2D(sx: number, sy: number, center: Vec2 = { x: 0, y: 0 }): Transform2D {
  assertFiniteNumber(sx, 'sx');
  assertFiniteNumber(sy, 'sy');
  assertPoint(center, 'center');
  if (Math.abs(sx) <= DEGENERACY_TOLERANCE || Math.abs(sy) <= DEGENERACY_TOLERANCE) {
    throw new EngineError('INVALID_ARGUMENT', 'a scale factor of zero is not invertible');
  }
  const scaling: Transform2D = [sx, 0, 0, 0, sy, 0, 0, 0, 1];
  if (center.x === 0 && center.y === 0) {
    return scaling;
  }
  return compose2D(
    translation2D(center.x, center.y),
    scaling,
    translation2D(-center.x, -center.y),
  );
}

export type ReflectionAxis2D = 'xAxis' | 'yAxis' | 'origin' | 'lineYEqualsX' | 'lineYEqualsMinusX';

/** Reflects across an axis, the origin, or one of the two diagonals. */
export function reflection2D(axis: ReflectionAxis2D): Transform2D {
  switch (axis) {
    case 'xAxis':
      return [1, 0, 0, 0, -1, 0, 0, 0, 1];
    case 'yAxis':
      return [-1, 0, 0, 0, 1, 0, 0, 0, 1];
    case 'origin':
      return [-1, 0, 0, 0, -1, 0, 0, 0, 1];
    case 'lineYEqualsX':
      return [0, 1, 0, 1, 0, 0, 0, 0, 1];
    case 'lineYEqualsMinusX':
      return [0, -1, 0, -1, 0, 0, 0, 0, 1];
    default: {
      const unreachable: never = axis;
      return unreachable;
    }
  }
}

/**
 * Reflects across the line through `through` at `angle` radians.
 *
 * The mirror itself is `[[cos 2θ, sin 2θ], [sin 2θ, −cos 2θ]]`; the point moves
 * the line into place around it.
 */
export function reflectionAboutLine2D(
  angle: number,
  through: Vec2 = { x: 0, y: 0 },
): Transform2D {
  assertFiniteNumber(angle, 'angle');
  assertPoint(through, 'through');
  const cos = Math.cos(2 * angle);
  const sin = Math.sin(2 * angle);
  const mirror: Transform2D = [cos, sin, 0, sin, -cos, 0, 0, 0, 1];
  if (through.x === 0 && through.y === 0) {
    return mirror;
  }
  return compose2D(
    translation2D(through.x, through.y),
    mirror,
    translation2D(-through.x, -through.y),
  );
}

/** `a · b`: the transform that applies `b`, then `a`. */
export function multiply2D(a: Transform2D, b: Transform2D): Transform2D {
  return multiply3(a, b);
}

/**
 * Composition in reading order: `compose2D(first, second, third)` applies
 * `third`, then `second`, then `first`.
 */
export function compose2D(...transforms: readonly Transform2D[]): Transform2D {
  return transforms.reduce<Transform2D>((result, transform) => multiply3(result, transform), IDENTITY_MATRIX_3);
}

/** Applies a transform to a point, translation included. */
export function apply2D(transform: Transform2D, point: Vec2): Vec2 {
  assertPoint(point, 'point');
  return {
    x: transform[0] * point.x + transform[1] * point.y + transform[2],
    y: transform[3] * point.x + transform[4] * point.y + transform[5],
  };
}

/** Applies the linear part of a transform to a direction, ignoring translation. */
export function applyDirection2D(transform: Transform2D, direction: Vec2): Vec2 {
  assertPoint(direction, 'direction');
  return {
    x: transform[0] * direction.x + transform[1] * direction.y,
    y: transform[3] * direction.x + transform[4] * direction.y,
  };
}

/** Determinant of the homogeneous matrix; non-zero means invertible. */
export function determinant2D(transform: Transform2D): number {
  return (
    transform[0] * (transform[4] * transform[8] - transform[5] * transform[7]) -
    transform[1] * (transform[3] * transform[8] - transform[5] * transform[6]) +
    transform[2] * (transform[3] * transform[7] - transform[4] * transform[6])
  );
}

/**
 * Inverse of an affine transform.
 *
 * @throws EngineError `DEGENERATE` when the transform collapses the plane.
 */
export function invert2D(transform: Transform2D): Transform2D {
  const a = transform[0];
  const b = transform[1];
  const tx = transform[2];
  const d = transform[3];
  const e = transform[4];
  const ty = transform[5];
  const determinant = a * e - b * d;
  if (Math.abs(determinant) <= DEGENERACY_TOLERANCE) {
    throw new EngineError('DEGENERATE', 'the transform is not invertible: its determinant is zero');
  }
  const invA = e / determinant;
  const invB = -b / determinant;
  const invD = -d / determinant;
  const invE = a / determinant;
  return [invA, invB, -(invA * tx + invB * ty), invD, invE, -(invD * tx + invE * ty), 0, 0, 1];
}

/**
 * The transform that maps coordinates in a local frame to world coordinates.
 *
 * The frame's axes become the matrix columns, so a point `(u, v)` in the frame
 * lands at `origin + u·xAxis + v·yAxis`.
 *
 * @throws EngineError `DEGENERATE` when the axes are parallel.
 */
export function frameToWorld2D(frame: Frame2D): Transform2D {
  assertPoint(frame.origin, 'origin');
  assertPoint(frame.xAxis, 'xAxis');
  assertPoint(frame.yAxis, 'yAxis');
  const determinant = frame.xAxis.x * frame.yAxis.y - frame.yAxis.x * frame.xAxis.y;
  if (Math.abs(determinant) <= DEGENERACY_TOLERANCE) {
    throw new EngineError('DEGENERATE', 'the frame axes are parallel: no coordinate system');
  }
  return [
    frame.xAxis.x,
    frame.yAxis.x,
    frame.origin.x,
    frame.xAxis.y,
    frame.yAxis.y,
    frame.origin.y,
    0,
    0,
    1,
  ];
}

/** The transform that maps world coordinates into a local frame. */
export function worldToFrame2D(frame: Frame2D): Transform2D {
  return invert2D(frameToWorld2D(frame));
}
