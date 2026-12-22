/**
 * Functions: the five families of the curriculum, each one evaluable at any x.
 *
 * A function is plain data, not a closure, so it can be stored, compared and
 * sent to a screen without carrying behaviour. `evaluateFunction` is the only
 * place that knows how each family is computed.
 */
import { DEGENERACY_TOLERANCE } from '../constants';
import { evaluatePolynomial } from '../algebra/polynomial';
import { EngineError, assertFiniteNumber } from '../validation';

/** `f(x) = slope·x + intercept` */
export interface LinearFunction {
  readonly kind: 'linear';
  readonly slope: number;
  readonly intercept: number;
}

/** `f(x) = a·x² + b·x + c` */
export interface QuadraticFunction {
  readonly kind: 'quadratic';
  readonly a: number;
  readonly b: number;
  readonly c: number;
}

/** `f(x) = c0 + c1·x + … + cn·xⁿ`, coefficients in ascending powers. */
export interface PolynomialFunction {
  readonly kind: 'polynomial';
  readonly coefficients: readonly number[];
}

/** `f(x) = coefficient·baseˣ + verticalOffset`, with `base > 0` and `base ≠ 1`. */
export interface ExponentialFunction {
  readonly kind: 'exponential';
  readonly coefficient: number;
  readonly base: number;
  readonly verticalOffset: number;
}

/** `f(x) = verticalShift + amplitude · sin(frequency·x + phase)`, and the cosine/tangent variants. */
export interface TrigonometricFunction {
  readonly kind: 'trigonometric';
  readonly wave: 'sine' | 'cosine' | 'tangent';
  readonly amplitude: number;
  /** Angular frequency in radians per unit of x. Never zero. */
  readonly frequency: number;
  /** Phase shift, in radians. */
  readonly phase: number;
  readonly verticalShift: number;
}

export type RealFunction =
  | LinearFunction
  | QuadraticFunction
  | PolynomialFunction
  | ExponentialFunction
  | TrigonometricFunction;

/** A point of a function table. */
export interface FunctionSample {
  readonly x: number;
  readonly y: number;
}

/** Builds `f(x) = slope·x + intercept`. */
export function createLinearFunction(slope: number, intercept: number): LinearFunction {
  return {
    kind: 'linear',
    slope: assertFiniteNumber(slope, 'slope'),
    intercept: assertFiniteNumber(intercept, 'intercept'),
  };
}

/**
 * Builds `f(x) = a·x² + b·x + c`.
 *
 * @throws EngineError `INVALID_ARGUMENT` when `a` is zero: that is a line.
 */
export function createQuadraticFunction(a: number, b: number, c: number): QuadraticFunction {
  assertFiniteNumber(a, 'a');
  if (Math.abs(a) <= DEGENERACY_TOLERANCE) {
    throw new EngineError('INVALID_ARGUMENT', 'a must not be zero: a quadratic needs an x² term');
  }
  return { kind: 'quadratic', a, b: assertFiniteNumber(b, 'b'), c: assertFiniteNumber(c, 'c') };
}

/** Builds a polynomial from coefficients in ascending powers. */
export function createPolynomialFunction(
  coefficients: readonly number[],
): PolynomialFunction {
  if (coefficients.length === 0) {
    throw new EngineError('INVALID_ARGUMENT', 'a polynomial needs at least one coefficient');
  }
  coefficients.forEach((coefficient, power) => assertFiniteNumber(coefficient, `coefficient of x^${power}`));
  return { kind: 'polynomial', coefficients: [...coefficients] };
}

/**
 * Builds `f(x) = coefficient·baseˣ + verticalOffset`.
 *
 * @param options.base Growth base, greater than zero and not 1 (a base of 1 is a
 * constant function).
 * @param options.coefficient Multiplier, 1 by default.
 * @param options.verticalOffset Shift along y, 0 by default.
 */
export function createExponentialFunction(options: {
  base: number;
  coefficient?: number;
  verticalOffset?: number;
}): ExponentialFunction {
  const base = assertFiniteNumber(options.base, 'base');
  if (base <= 0) {
    throw new EngineError('INVALID_ARGUMENT', `base must be greater than zero, received ${base}`);
  }
  if (Math.abs(base - 1) <= DEGENERACY_TOLERANCE) {
    throw new EngineError('INVALID_ARGUMENT', 'base must not be 1: that is a constant function');
  }
  return {
    kind: 'exponential',
    coefficient: assertFiniteNumber(options.coefficient ?? 1, 'coefficient'),
    base,
    verticalOffset: assertFiniteNumber(options.verticalOffset ?? 0, 'verticalOffset'),
  };
}

/**
 * Builds a trigonometric function.
 *
 * @param options.wave Which wave: `sine`, `cosine` or `tangent`.
 * @param options.amplitude Height of the wave, 1 by default.
 * @param options.frequency Radians per unit of x, 1 by default. Must not be zero.
 * @param options.phase Phase shift in radians, 0 by default.
 * @param options.verticalShift Shift along y, 0 by default.
 */
export function createTrigonometricFunction(options: {
  wave: 'sine' | 'cosine' | 'tangent';
  amplitude?: number;
  frequency?: number;
  phase?: number;
  verticalShift?: number;
}): TrigonometricFunction {
  const frequency = assertFiniteNumber(options.frequency ?? 1, 'frequency');
  if (Math.abs(frequency) <= DEGENERACY_TOLERANCE) {
    throw new EngineError('INVALID_ARGUMENT', 'frequency must not be zero: that is a constant function');
  }
  if (options.wave !== 'sine' && options.wave !== 'cosine' && options.wave !== 'tangent') {
    throw new EngineError('INVALID_ARGUMENT', `unknown wave: ${String(options.wave)}`);
  }
  return {
    kind: 'trigonometric',
    wave: options.wave,
    amplitude: assertFiniteNumber(options.amplitude ?? 1, 'amplitude'),
    frequency,
    phase: assertFiniteNumber(options.phase ?? 0, 'phase'),
    verticalShift: assertFiniteNumber(options.verticalShift ?? 0, 'verticalShift'),
  };
}

/**
 * Evaluates a function at `x`.
 *
 * @throws EngineError `UNDEFINED_RESULT` for a tangent at an odd multiple of
 * π/2, and `NOT_FINITE` when the result overflows.
 */
export function evaluateFunction(fn: RealFunction, x: number): number {
  assertFiniteNumber(x, 'x');
  let result: number;
  switch (fn.kind) {
    case 'linear':
      result = fn.slope * x + fn.intercept;
      break;
    case 'quadratic':
      result = fn.a * x * x + fn.b * x + fn.c;
      break;
    case 'polynomial':
      result = evaluatePolynomial(fn.coefficients, x);
      break;
    case 'exponential':
      result = fn.coefficient * fn.base ** x + fn.verticalOffset;
      break;
    case 'trigonometric': {
      const angle = fn.frequency * x + fn.phase;
      if (fn.wave === 'sine') {
        result = fn.verticalShift + fn.amplitude * Math.sin(angle);
      } else if (fn.wave === 'cosine') {
        result = fn.verticalShift + fn.amplitude * Math.cos(angle);
      } else {
        if (Math.abs(Math.cos(angle)) < 1e-12) {
          throw new EngineError('UNDEFINED_RESULT', 'the tangent is undefined at an odd multiple of π/2');
        }
        result = fn.verticalShift + fn.amplitude * Math.tan(angle);
      }
      break;
    }
    default: {
      const unreachable: never = fn;
      return unreachable;
    }
  }
  if (!Number.isFinite(result)) {
    throw new EngineError('NOT_FINITE', `f(${x}) is not a finite number`);
  }
  return result;
}

/**
 * Evaluates a function on a closed interval, endpoints included.
 *
 * @param from Left bound.
 * @param to Right bound, greater than `from`.
 * @param steps Number of points, an integer of at least 2.
 */
export function evaluateFunctionTable(
  fn: RealFunction,
  from: number,
  to: number,
  steps: number,
): FunctionSample[] {
  assertFiniteNumber(from, 'from');
  assertFiniteNumber(to, 'to');
  if (!Number.isInteger(steps) || steps < 2) {
    throw new EngineError('INVALID_ARGUMENT', `steps must be an integer of at least 2, received ${steps}`);
  }
  if (to <= from) {
    throw new EngineError('INVALID_ARGUMENT', 'to must be greater than from');
  }
  const step = (to - from) / (steps - 1);
  return Array.from({ length: steps }, (_, index) => {
    const x = index === steps - 1 ? to : from + step * index;
    return { x, y: evaluateFunction(fn, x) };
  });
}
