import { DEGENERACY_TOLERANCE } from '../constants';
import { nearlyEqual } from '../numeric';
import { EngineError, assertFiniteNumber } from '../validation';
import { polynomialDegree, type PolynomialCoefficients } from './polynomial';

/** The outcome of a linear equation `ax + b = 0`. */
export interface LinearSolution {
  /** `unique` has one root, `none` has no solution, `infinite` is true for every x. */
  readonly kind: 'unique' | 'none' | 'infinite';
  /** The root when `kind` is `unique`, otherwise `null`. */
  readonly root: number | null;
}

/** The outcome of a quadratic equation `ax² + bx + c = 0`. */
export interface QuadraticSolution {
  /** `two-real` and `one-real` have real roots; `complex` has a conjugate pair. */
  readonly kind: 'two-real' | 'one-real' | 'complex';
  readonly discriminant: number;
  /** Real roots, ascending. Empty when the roots are complex. */
  readonly roots: readonly number[];
  /** The conjugate pair, or `null` when both roots are real. */
  readonly complexRoots: readonly { readonly real: number; readonly imaginary: number }[] | null;
  /** Turning point of the parabola, `(-b/2a, c - b²/4a)`. */
  readonly vertex: { readonly x: number; readonly y: number };
  /** The line `x = -b/2a` the parabola is symmetric about. */
  readonly axisOfSymmetry: number;
}

/** The outcome of `solveEquation`, whatever the degree. */
export interface EquationSolution {
  readonly degree: number;
  readonly kind: 'unique' | 'two-real' | 'one-real' | 'complex' | 'none' | 'infinite';
  readonly roots: readonly number[];
  readonly complexRoots: readonly { readonly real: number; readonly imaginary: number }[] | null;
}

/**
 * Solves `ax + b = 0`.
 *
 * @param a Coefficient of x. When it is zero within `DEGENERACY_TOLERANCE` the
 * equation is not linear: `b = 0` gives every x as a solution, `b ≠ 0` gives
 * none.
 * @param b Constant term.
 */
export function solveLinear(a: number, b: number): LinearSolution {
  assertFiniteNumber(a, 'a');
  assertFiniteNumber(b, 'b');
  if (Math.abs(a) <= DEGENERACY_TOLERANCE) {
    return nearlyEqual(b, 0, DEGENERACY_TOLERANCE)
      ? { kind: 'infinite', root: null }
      : { kind: 'none', root: null };
  }
  return { kind: 'unique', root: -b / a };
}

/**
 * Solves `ax² + bx + c = 0` in the real numbers, reporting complex roots when
 * the discriminant is negative.
 *
 * Roots are computed with the quadratic formula `x = (-b ± √Δ) / 2a`, `Δ = b² − 4ac`.
 *
 * @param a Coefficient of x². Must not be zero; use `solveLinear` for that case.
 * @param b Coefficient of x.
 * @param c Constant term.
 * @throws EngineError `INVALID_ARGUMENT` when `a` is zero.
 */
export function solveQuadratic(a: number, b: number, c: number): QuadraticSolution {
  assertFiniteNumber(a, 'a');
  assertFiniteNumber(b, 'b');
  assertFiniteNumber(c, 'c');
  if (Math.abs(a) <= DEGENERACY_TOLERANCE) {
    throw new EngineError('INVALID_ARGUMENT', 'a must not be zero: the equation is linear, use solveLinear');
  }

  const discriminant = b * b - 4 * a * c;
  const rawAxis = -b / (2 * a);
  // `-0` would reach the caller as a distinguishable value; report plain zero.
  const axisOfSymmetry = Object.is(rawAxis, -0) ? 0 : rawAxis;
  const vertexY = a * axisOfSymmetry * axisOfSymmetry + b * axisOfSymmetry + c;
  const vertex = { x: axisOfSymmetry, y: vertexY };

  if (discriminant > DEGENERACY_TOLERANCE) {
    const root = Math.sqrt(discriminant);
    const first = (-b - root) / (2 * a);
    const second = (-b + root) / (2 * a);
    return {
      kind: 'two-real',
      discriminant,
      roots: [Math.min(first, second), Math.max(first, second)],
      complexRoots: null,
      vertex,
      axisOfSymmetry,
    };
  }

  if (Math.abs(discriminant) <= DEGENERACY_TOLERANCE) {
    return {
      kind: 'one-real',
      discriminant: 0,
      roots: [axisOfSymmetry],
      complexRoots: null,
      vertex,
      axisOfSymmetry,
    };
  }

  const realPart = axisOfSymmetry;
  const imaginaryPart = Math.sqrt(-discriminant) / (2 * Math.abs(a));
  return {
    kind: 'complex',
    discriminant,
    roots: [],
    complexRoots: [
      { real: realPart, imaginary: -imaginaryPart },
      { real: realPart, imaginary: imaginaryPart },
    ],
    vertex,
    axisOfSymmetry,
  };
}

/**
 * Solves a polynomial equation given in ascending powers, for degrees up to 2.
 *
 * Degrees above 2 are refused rather than approximated: a numeric root finder
 * belongs in its own module with its own tolerances, and this engine does not
 * pretend to have one.
 *
 * @throws EngineError `UNSUPPORTED` above degree 2.
 */
export function solveEquation(coefficients: PolynomialCoefficients): EquationSolution {
  const degree = polynomialDegree(coefficients);
  const at = (power: number): number => coefficients[power] ?? 0;

  if (degree === 0) {
    const constant = at(0);
    return nearlyEqual(constant, 0, DEGENERACY_TOLERANCE)
      ? { degree: 0, kind: 'infinite', roots: [], complexRoots: null }
      : { degree: 0, kind: 'none', roots: [], complexRoots: null };
  }

  if (degree === 1) {
    const linear = solveLinear(at(1), at(0));
    return linear.kind === 'unique'
      ? { degree: 1, kind: 'unique', roots: [linear.root as number], complexRoots: null }
      : { degree: 1, kind: linear.kind, roots: [], complexRoots: null };
  }

  if (degree === 2) {
    const quadratic = solveQuadratic(at(2), at(1), at(0));
    return {
      degree: 2,
      kind: quadratic.kind,
      roots: quadratic.roots,
      complexRoots: quadratic.complexRoots,
    };
  }

  throw new EngineError(
    'UNSUPPORTED',
    `solving degree ${degree} equations is not supported: use degree 1 or 2`,
  );
}

/** The outcome of a 2×2 linear system. */
export interface LinearSystemSolution {
  readonly kind: 'unique' | 'none' | 'infinite';
  readonly x: number | null;
  readonly y: number | null;
}

/**
 * Solves the system `a1·x + b1·y = c1`, `a2·x + b2·y = c2` with Cramer's rule.
 *
 * The determinant `a1·b2 − a2·b1` decides everything: non-zero gives one
 * solution, zero gives either no solution or a whole line of them.
 */
export function solveLinearSystem2x2(
  a1: number,
  b1: number,
  c1: number,
  a2: number,
  b2: number,
  c2: number,
): LinearSystemSolution {
  const values: [number, string][] = [
    [a1, 'a1'],
    [b1, 'b1'],
    [c1, 'c1'],
    [a2, 'a2'],
    [b2, 'b2'],
    [c2, 'c2'],
  ];
  values.forEach(([value, name]) => assertFiniteNumber(value, name));

  const determinant = a1 * b2 - a2 * b1;
  if (Math.abs(determinant) > DEGENERACY_TOLERANCE) {
    return {
      kind: 'unique',
      x: (c1 * b2 - c2 * b1) / determinant,
      y: (a1 * c2 - a2 * c1) / determinant,
    };
  }

  // Parallel lines: they are the same line only when the constants agree too.
  const consistent = Math.abs(a1 * c2 - a2 * c1) <= DEGENERACY_TOLERANCE &&
    Math.abs(b1 * c2 - b2 * c1) <= DEGENERACY_TOLERANCE;
  return { kind: consistent ? 'infinite' : 'none', x: null, y: null };
}
