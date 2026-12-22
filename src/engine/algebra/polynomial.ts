import { DEGENERACY_TOLERANCE } from '../constants';
import { isNearlyZero } from '../numeric';
import { EngineError, assertFiniteNumber } from '../validation';

/**
 * Coefficients of a polynomial in ascending powers:
 * `[c0, c1, c2]` is `c0 + c1·x + c2·x²`.
 *
 * Ascending order matches the index of the power, which keeps `coefficients[3]`
 * the coefficient of `x³` without arithmetic.
 */
export type PolynomialCoefficients = readonly number[];

function assertCoefficients(coefficients: PolynomialCoefficients): void {
  if (coefficients.length === 0) {
    throw new EngineError('INVALID_ARGUMENT', 'a polynomial needs at least one coefficient');
  }
  coefficients.forEach((coefficient, power) => {
    assertFiniteNumber(coefficient, `coefficient of x^${power}`);
  });
}

/**
 * Evaluates a polynomial with Horner's method, which needs `n` multiplications
 * instead of `n(n+1)/2`.
 *
 * @param coefficients Coefficients in ascending powers.
 * @param x The point to evaluate at.
 */
export function evaluatePolynomial(coefficients: PolynomialCoefficients, x: number): number {
  assertCoefficients(coefficients);
  assertFiniteNumber(x, 'x');
  let result = 0;
  for (let power = coefficients.length - 1; power >= 0; power -= 1) {
    result = result * x + coefficients[power];
  }
  return result;
}

/** The highest power with a coefficient that is not zero, or `0` for the zero polynomial. */
export function polynomialDegree(
  coefficients: PolynomialCoefficients,
  tolerance: number = DEGENERACY_TOLERANCE,
): number {
  assertCoefficients(coefficients);
  for (let power = coefficients.length - 1; power > 0; power -= 1) {
    if (!isNearlyZero(coefficients[power], tolerance)) {
      return power;
    }
  }
  return 0;
}

/** The coefficient of the highest power present, `0` for the zero polynomial. */
export function leadingCoefficient(coefficients: PolynomialCoefficients): number {
  assertCoefficients(coefficients);
  const degree = polynomialDegree(coefficients);
  return coefficients[degree] ?? 0;
}

/** Derivative of a polynomial, with the same ascending-power convention. */
export function derivativeOfPolynomial(
  coefficients: PolynomialCoefficients,
): PolynomialCoefficients {
  assertCoefficients(coefficients);
  if (coefficients.length === 1) {
    return [0];
  }
  return coefficients.slice(1).map((coefficient, index) => coefficient * (index + 1));
}

/**
 * Writes a polynomial the way a textbook would: `2x^2 + 3x - 1`.
 *
 * Display only; it rounds nothing, so `0.30000000000000004` stays visible and
 * the caller can decide to round with `roundTo`.
 */
export function formatPolynomial(
  coefficients: PolynomialCoefficients,
  variable = 'x',
): string {
  assertCoefficients(coefficients);
  const parts: string[] = [];
  for (let power = coefficients.length - 1; power >= 0; power -= 1) {
    const coefficient = coefficients[power];
    if (coefficient === 0) {
      continue;
    }
    const magnitude = Math.abs(coefficient);
    const factor = magnitude === 1 && power > 0 ? '' : String(magnitude);
    const term =
      power === 0 ? String(magnitude) : power === 1 ? `${factor}${variable}` : `${factor}${variable}^${power}`;
    if (parts.length === 0) {
      parts.push(coefficient < 0 ? `-${term}` : term);
    } else {
      parts.push(coefficient < 0 ? `- ${term}` : `+ ${term}`);
    }
  }
  return parts.length === 0 ? '0' : parts.join(' ');
}
