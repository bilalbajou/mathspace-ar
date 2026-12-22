/**
 * The vocabulary shared by the calculation engine.
 *
 * Every type here is plain data: no classes, no React, no units baked in. A
 * length is whatever unit the caller passes, and the documentation of each
 * function says which unit the result comes back in.
 */
import type { Vec3 } from './vector3';

/** A point or vector in the plane. */
export interface Vec2 {
  readonly x: number;
  readonly y: number;
}

export type { Vec3 };

/** Row-major 2×2 matrix, stored as `[a, b, c, d]` for the matrix `[[a,b],[c,d]]`. */
export type Matrix2 = readonly [number, number, number, number];

/** Row-major 3×3 matrix, nine numbers in reading order. */
export type Matrix3 = readonly [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
];

/** Row-major 4×4 matrix, sixteen numbers in reading order. */
export type Matrix4 = readonly [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
];

/**
 * A 2D affine transform, written as a row-major 3×3 homogeneous matrix:
 *
 * ```
 * [ m00 m01 m02 ]
 * [ m10 m11 m12 ]   the last row is always [0, 0, 1]
 * [  0   0   1  ]
 * ```
 */
export type Transform2D = Matrix3;

/**
 * A 3D affine transform, written as a row-major 4×4 homogeneous matrix:
 *
 * ```
 * [ m00 m01 m02 m03 ]
 * [ m10 m11 m12 m13 ]
 * [ m20 m21 m22 m23 ]   the last row is always [0, 0, 0, 1]
 * [  0   0   0   1  ]
 * ```
 */
export type Transform3D = Matrix4;

/** The solids the geometry module can measure. */
export type SolidId =
  | 'cube'
  | 'sphere'
  | 'cylinder'
  | 'cone'
  | 'rectangularPrism'
  | 'triangularPrism'
  | 'pyramid';

/**
 * The measurements of a solid.
 *
 * A `null` means the quantity does not exist for that solid (a sphere has no
 * base, for example); it never means zero.
 */
export interface SolidMetrics {
  /** Interior space, in the cube of the length unit. */
  readonly volume: number;
  /** Every face added together, in the square of the length unit. */
  readonly totalSurfaceArea: number;
  /** Faces that are not bases, in the square of the length unit. */
  readonly lateralSurfaceArea: number | null;
  /** Area of one base, in the square of the length unit. */
  readonly baseArea: number | null;
  /** Perimeter of one base, in the length unit. */
  readonly basePerimeter: number | null;
}

/** A solid given by the dimensions it needs, one shape per `id`. */
export type Solid =
  | { readonly id: 'cube'; readonly side: number }
  | { readonly id: 'sphere'; readonly radius: number }
  | { readonly id: 'cylinder'; readonly radius: number; readonly height: number }
  | { readonly id: 'cone'; readonly radius: number; readonly height: number }
  | {
      readonly id: 'rectangularPrism';
      readonly length: number;
      readonly width: number;
      readonly height: number;
    }
  | {
      readonly id: 'triangularPrism';
      readonly sideA: number;
      readonly sideB: number;
      readonly sideC: number;
      readonly length: number;
    }
  | {
      readonly id: 'pyramid';
      readonly baseLength: number;
      readonly baseWidth: number;
      readonly height: number;
    };
