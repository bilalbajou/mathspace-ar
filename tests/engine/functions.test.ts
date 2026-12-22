import {
  createExponentialFunction,
  createLinearFunction,
  createPolynomialFunction,
  createQuadraticFunction,
  createTrigonometricFunction,
  evaluateFunction,
  evaluateFunctionTable,
} from '../../src/engine/functions';
import { expectEngineError } from './engineHelpers';

describe('functions', () => {
  it('evaluates a line', () => {
    const line = createLinearFunction(2, 3);
    expect(evaluateFunction(line, 4)).toBe(11);
    expect(evaluateFunction(line, 0)).toBe(3);
    expect(evaluateFunction(line, -1)).toBe(1);
  });

  it('evaluates a quadratic', () => {
    // x² - 4x + 3
    const parabola = createQuadraticFunction(1, -4, 3);
    expect(evaluateFunction(parabola, 2)).toBe(-1);
    expect(evaluateFunction(parabola, 1)).toBe(0);
    expect(evaluateFunction(parabola, 3)).toBe(0);
  });

  it('evaluates a polynomial given in ascending powers', () => {
    const polynomial = createPolynomialFunction([1, 0, -1]);
    expect(evaluateFunction(polynomial, 3)).toBe(-8); // 1 - 9
    expect(evaluateFunction(polynomial, 0)).toBe(1);
  });

  it('evaluates an exponential with its offset', () => {
    const exponential = createExponentialFunction({ base: 2, coefficient: 3, verticalOffset: 1 });
    expect(evaluateFunction(exponential, 2)).toBe(13); // 3·4 + 1
    expect(evaluateFunction(exponential, 0)).toBe(4);
  });

  it('evaluates the three waves', () => {
    const sine = createTrigonometricFunction({ wave: 'sine', amplitude: 2, verticalShift: 1 });
    expect(evaluateFunction(sine, Math.PI / 2)).toBeCloseTo(3, 12);
    const cosine = createTrigonometricFunction({ wave: 'cosine' });
    expect(evaluateFunction(cosine, 0)).toBeCloseTo(1, 12);
    const tangent = createTrigonometricFunction({ wave: 'tangent' });
    expect(evaluateFunction(tangent, Math.PI / 4)).toBeCloseTo(1, 12);
  });

  it('refuses a tangent at an odd multiple of π/2', () => {
    const tangent = createTrigonometricFunction({ wave: 'tangent' });
    expectEngineError(() => evaluateFunction(tangent, Math.PI / 2), 'UNDEFINED_RESULT');
  });

  it('refuses degenerate definitions', () => {
    expectEngineError(() => createQuadraticFunction(0, 1, 1), 'INVALID_ARGUMENT');
    expectEngineError(() => createExponentialFunction({ base: 0 }), 'INVALID_ARGUMENT');
    expectEngineError(() => createExponentialFunction({ base: 1 }), 'INVALID_ARGUMENT');
    expectEngineError(() => createTrigonometricFunction({ wave: 'sine', frequency: 0 }), 'INVALID_ARGUMENT');
    expectEngineError(() => createPolynomialFunction([]), 'INVALID_ARGUMENT');
    expectEngineError(() => evaluateFunction(createLinearFunction(1, 1), Number.NaN), 'NOT_FINITE');
  });

  it('samples an interval, endpoints included', () => {
    const table = evaluateFunctionTable(createLinearFunction(1, 0), 0, 1, 5);
    expect(table).toHaveLength(5);
    expect(table[0]).toEqual({ x: 0, y: 0 });
    expect(table[4]).toEqual({ x: 1, y: 1 });
    expect(table[2].x).toBeCloseTo(0.5, 12);
  });

  it('refuses an impossible interval', () => {
    const line = createLinearFunction(1, 0);
    expectEngineError(() => evaluateFunctionTable(line, 1, 1, 5), 'INVALID_ARGUMENT');
    expectEngineError(() => evaluateFunctionTable(line, 0, 1, 1), 'INVALID_ARGUMENT');
  });
});
