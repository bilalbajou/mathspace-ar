/**
 * 3D affine transformations as 4×4 homogeneous matrices, row-major.
 *
 * A point is a column vector, so `apply3D(t, p)` computes `t · [x, y, z, 1]ᵀ`.
 * Composition reads right to left: `compose3D(rotate, translate)` translates
 * first, then rotates.
 */
import { DEGENERACY_TOLERANCE, IDENTITY_MATRIX_4 } from '../constants';
import type { Transform3D, Vec3 } from '../types';
import { EngineError, assertFiniteNumber } from '../validation';
import { multiply4 } from './matrices';

/** The axes of a 3D frame: where its origin sits and how its axes point. */
export interface Frame3D {
  readonly origin: Vec3;
  readonly xAxis: Vec3;
  readonly yAxis: Vec3;
  readonly zAxis: Vec3;
}

function assertPoint(point: Vec3, name: string): void {
  assertFiniteNumber(point.x, `${name}.x`);
  assertFiniteNumber(point.y, `${name}.y`);
  assertFiniteNumber(point.z, `${name}.z`);
}

/** The identity transform. */
export function identity3D(): Transform3D {
  return IDENTITY_MATRIX_4;
}

/** Moves every point by `(tx, ty, tz)`. */
export function translation3D(tx: number, ty: number, tz: number): Transform3D {
  assertFiniteNumber(tx, 'tx');
  assertFiniteNumber(ty, 'ty');
  assertFiniteNumber(tz, 'tz');
  return [1, 0, 0, tx, 0, 1, 0, ty, 0, 0, 1, tz, 0, 0, 0, 1];
}

export type RotationAxis3D = 'x' | 'y' | 'z';

/**
 * Rotates by `angle` radians about a coordinate axis, right-handed, about
 * `center` (the origin by default).
 */
export function rotation3D(
  axis: RotationAxis3D,
  angle: number,
  center: Vec3 = { x: 0, y: 0, z: 0 },
): Transform3D {
  assertFiniteNumber(angle, 'angle');
  assertPoint(center, 'center');
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  let rotation: Transform3D;
  switch (axis) {
    case 'x':
      rotation = [1, 0, 0, 0, 0, cos, -sin, 0, 0, sin, cos, 0, 0, 0, 0, 1];
      break;
    case 'y':
      rotation = [cos, 0, sin, 0, 0, 1, 0, 0, -sin, 0, cos, 0, 0, 0, 0, 1];
      break;
    case 'z':
      rotation = [cos, -sin, 0, 0, sin, cos, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
      break;
    default: {
      const unreachable: never = axis;
      return unreachable;
    }
  }
  if (center.x === 0 && center.y === 0 && center.z === 0) {
    return rotation;
  }
  return compose3D(
    translation3D(center.x, center.y, center.z),
    rotation,
    translation3D(-center.x, -center.y, -center.z),
  );
}

/**
 * Rotates by `angle` radians about an arbitrary axis through the origin, using
 * Rodrigues' formula `R = I·cos θ + sin θ·[k]× + (1 − cos θ)·kkᵀ`.
 *
 * @throws EngineError `UNDEFINED_RESULT` when `axis` is the zero vector.
 */
export function rotationAboutAxis3D(axis: Vec3, angle: number): Transform3D {
  assertPoint(axis, 'axis');
  assertFiniteNumber(angle, 'angle');
  const length = Math.hypot(axis.x, axis.y, axis.z);
  if (length <= DEGENERACY_TOLERANCE) {
    throw new EngineError('UNDEFINED_RESULT', 'a rotation needs a non-zero axis');
  }
  const x = axis.x / length;
  const y = axis.y / length;
  const z = axis.z / length;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const oneMinusCos = 1 - cos;

  return [
    cos + x * x * oneMinusCos,
    x * y * oneMinusCos - z * sin,
    x * z * oneMinusCos + y * sin,
    0,
    y * x * oneMinusCos + z * sin,
    cos + y * y * oneMinusCos,
    y * z * oneMinusCos - x * sin,
    0,
    z * x * oneMinusCos - y * sin,
    z * y * oneMinusCos + x * sin,
    cos + z * z * oneMinusCos,
    0,
    0,
    0,
    0,
    1,
  ];
}

/**
 * Scales by `(sx, sy, sz)` about `center` (the origin by default).
 *
 * @throws EngineError `INVALID_ARGUMENT` when a factor is zero.
 */
export function scaling3D(
  sx: number,
  sy: number,
  sz: number,
  center: Vec3 = { x: 0, y: 0, z: 0 },
): Transform3D {
  assertFiniteNumber(sx, 'sx');
  assertFiniteNumber(sy, 'sy');
  assertFiniteNumber(sz, 'sz');
  assertPoint(center, 'center');
  if (
    Math.abs(sx) <= DEGENERACY_TOLERANCE ||
    Math.abs(sy) <= DEGENERACY_TOLERANCE ||
    Math.abs(sz) <= DEGENERACY_TOLERANCE
  ) {
    throw new EngineError('INVALID_ARGUMENT', 'a scale factor of zero is not invertible');
  }
  const scaling: Transform3D = [sx, 0, 0, 0, 0, sy, 0, 0, 0, 0, sz, 0, 0, 0, 0, 1];
  if (center.x === 0 && center.y === 0 && center.z === 0) {
    return scaling;
  }
  return compose3D(
    translation3D(center.x, center.y, center.z),
    scaling,
    translation3D(-center.x, -center.y, -center.z),
  );
}

export type ReflectionPlane3D = 'xy' | 'xz' | 'yz' | 'origin';

/** Reflects across a coordinate plane, or through the origin. */
export function reflection3D(plane: ReflectionPlane3D): Transform3D {
  switch (plane) {
    case 'xy':
      return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1];
    case 'xz':
      return [1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    case 'yz':
      return [-1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    case 'origin':
      return [-1, 0, 0, 0, 0, -1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1];
    default: {
      const unreachable: never = plane;
      return unreachable;
    }
  }
}

/** `a · b`: the transform that applies `b`, then `a`. */
export function multiply3D(a: Transform3D, b: Transform3D): Transform3D {
  return multiply4(a, b);
}

/**
 * Composition in reading order: `compose3D(first, second, third)` applies
 * `third`, then `second`, then `first`.
 */
export function compose3D(...transforms: readonly Transform3D[]): Transform3D {
  return transforms.reduce<Transform3D>(
    (result, transform) => multiply4(result, transform),
    IDENTITY_MATRIX_4,
  );
}

/** Applies a transform to a point, translation included. */
export function apply3D(transform: Transform3D, point: Vec3): Vec3 {
  assertPoint(point, 'point');
  return {
    x: transform[0] * point.x + transform[1] * point.y + transform[2] * point.z + transform[3],
    y: transform[4] * point.x + transform[5] * point.y + transform[6] * point.z + transform[7],
    z: transform[8] * point.x + transform[9] * point.y + transform[10] * point.z + transform[11],
  };
}

/** Applies the linear part of a transform to a direction, ignoring translation. */
export function applyDirection3D(transform: Transform3D, direction: Vec3): Vec3 {
  assertPoint(direction, 'direction');
  return {
    x: transform[0] * direction.x + transform[1] * direction.y + transform[2] * direction.z,
    y: transform[4] * direction.x + transform[5] * direction.y + transform[6] * direction.z,
    z: transform[8] * direction.x + transform[9] * direction.y + transform[10] * direction.z,
  };
}

/** Determinant of the linear part: the factor volumes are multiplied by. */
export function determinant3D(transform: Transform3D): number {
  return (
    transform[0] * (transform[5] * transform[10] - transform[6] * transform[9]) -
    transform[1] * (transform[4] * transform[10] - transform[6] * transform[8]) +
    transform[2] * (transform[4] * transform[9] - transform[5] * transform[8])
  );
}

/**
 * Inverse of an affine 3D transform: the linear part is inverted by its
 * adjugate, and the translation is carried back through it.
 *
 * @throws EngineError `DEGENERATE` when the determinant is zero.
 */
export function invert3D(transform: Transform3D): Transform3D {
  const a = transform[0];
  const b = transform[1];
  const c = transform[2];
  const d = transform[4];
  const e = transform[5];
  const f = transform[6];
  const g = transform[8];
  const h = transform[9];
  const i = transform[10];
  const tx = transform[3];
  const ty = transform[7];
  const tz = transform[11];

  const determinant = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
  if (Math.abs(determinant) <= DEGENERACY_TOLERANCE) {
    throw new EngineError('DEGENERATE', 'the transform is not invertible: its determinant is zero');
  }

  const inv: [number, number, number, number, number, number, number, number, number] = [
    (e * i - f * h) / determinant,
    (c * h - b * i) / determinant,
    (b * f - c * e) / determinant,
    (f * g - d * i) / determinant,
    (a * i - c * g) / determinant,
    (c * d - a * f) / determinant,
    (d * h - e * g) / determinant,
    (b * g - a * h) / determinant,
    (a * e - b * d) / determinant,
  ];

  return [
    inv[0],
    inv[1],
    inv[2],
    -(inv[0] * tx + inv[1] * ty + inv[2] * tz),
    inv[3],
    inv[4],
    inv[5],
    -(inv[3] * tx + inv[4] * ty + inv[5] * tz),
    inv[6],
    inv[7],
    inv[8],
    -(inv[6] * tx + inv[7] * ty + inv[8] * tz),
    0,
    0,
    0,
    1,
  ];
}

/**
 * The transform that maps coordinates in a local frame to world coordinates:
 * a point `(u, v, w)` lands at `origin + u·xAxis + v·yAxis + w·zAxis`.
 *
 * @throws EngineError `DEGENERATE` when the axes are coplanar.
 */
export function frameToWorld3D(frame: Frame3D): Transform3D {
  assertPoint(frame.origin, 'origin');
  assertPoint(frame.xAxis, 'xAxis');
  assertPoint(frame.yAxis, 'yAxis');
  assertPoint(frame.zAxis, 'zAxis');
  const determinant =
    frame.xAxis.x * (frame.yAxis.y * frame.zAxis.z - frame.yAxis.z * frame.zAxis.y) -
    frame.yAxis.x * (frame.xAxis.y * frame.zAxis.z - frame.xAxis.z * frame.zAxis.y) +
    frame.zAxis.x * (frame.xAxis.y * frame.yAxis.z - frame.xAxis.z * frame.yAxis.y);
  if (Math.abs(determinant) <= DEGENERACY_TOLERANCE) {
    throw new EngineError('DEGENERATE', 'the frame axes are coplanar: no coordinate system');
  }
  return [
    frame.xAxis.x,
    frame.yAxis.x,
    frame.zAxis.x,
    frame.origin.x,
    frame.xAxis.y,
    frame.yAxis.y,
    frame.zAxis.y,
    frame.origin.y,
    frame.xAxis.z,
    frame.yAxis.z,
    frame.zAxis.z,
    frame.origin.z,
    0,
    0,
    0,
    1,
  ];
}

/** The transform that maps world coordinates into a local frame. */
export function worldToFrame3D(frame: Frame3D): Transform3D {
  return invert3D(frameToWorld3D(frame));
}
