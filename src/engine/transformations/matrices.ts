/**
 * Matrix arithmetic for the square matrices the transformations are written in.
 * Row-major throughout, matching `Matrix2`, `Matrix3` and `Matrix4`.
 */
import type { Matrix2, Matrix3, Matrix4 } from '../types';

function multiplySquare(a: readonly number[], b: readonly number[], size: number): number[] {
  const result = new Array<number>(size * size).fill(0);
  for (let row = 0; row < size; row += 1) {
    for (let column = 0; column < size; column += 1) {
      let sum = 0;
      for (let index = 0; index < size; index += 1) {
        sum += a[row * size + index] * b[index * size + column];
      }
      result[row * size + column] = sum;
    }
  }
  return result;
}

/** `a · b` for 2×2 matrices. */
export function multiply2(a: Matrix2, b: Matrix2): Matrix2 {
  return multiplySquare(a, b, 2) as unknown as Matrix2;
}

/** `a · b` for 3×3 matrices. */
export function multiply3(a: Matrix3, b: Matrix3): Matrix3 {
  return multiplySquare(a, b, 3) as unknown as Matrix3;
}

/** `a · b` for 4×4 matrices. */
export function multiply4(a: Matrix4, b: Matrix4): Matrix4 {
  return multiplySquare(a, b, 4) as unknown as Matrix4;
}

/** `a·d − b·c`, the signed area scaling of a 2×2 matrix. */
export function determinant2(m: Matrix2): number {
  return m[0] * m[3] - m[1] * m[2];
}

/** Determinant of a 3×3 matrix, by cofactor expansion along the first row. */
export function determinant3(m: Matrix3): number {
  return (
    m[0] * (m[4] * m[8] - m[5] * m[7]) -
    m[1] * (m[3] * m[8] - m[5] * m[6]) +
    m[2] * (m[3] * m[7] - m[4] * m[6])
  );
}
