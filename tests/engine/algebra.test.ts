import {
  derivativeOfPolynomial,
  evaluateExpression,
  evaluatePolynomial,
  formatPolynomial,
  leadingCoefficient,
  parseExpression,
  polynomialDegree,
  solveEquation,
  solveLinear,
  solveLinearSystem2x2,
  solveQuadratic,
} from '../../src/engine/algebra';
import { expectEngineError } from './engineHelpers';

describe('algebra', () => {
  describe('polynomials', () => {
    it('evaluates coefficients given in ascending powers', () => {
      // 1 + 2x + 3x² at x = 2 is 1 + 4 + 12.
      expect(evaluatePolynomial([1, 2, 3], 2)).toBe(17);
      expect(evaluatePolynomial([5], 100)).toBe(5);
      expect(evaluatePolynomial([0, 1], -4)).toBe(-4);
    });

    it('reports degree and leading coefficient, ignoring zero coefficients', () => {
      expect(polynomialDegree([1, 2, 3])).toBe(2);
      expect(polynomialDegree([1, 2, 0])).toBe(1);
      expect(polynomialDegree([0, 0, 0])).toBe(0);
      expect(leadingCoefficient([1, 2, 3])).toBe(3);
      expect(leadingCoefficient([7])).toBe(7);
    });

    it('differentiates', () => {
      expect(derivativeOfPolynomial([1, 2, 3])).toEqual([2, 6]);
      expect(derivativeOfPolynomial([4])).toEqual([0]);
    });

    it('formats a polynomial for display', () => {
      expect(formatPolynomial([-1, 0, 2])).toBe('2x^2 - 1');
      expect(formatPolynomial([1, 1])).toBe('x + 1');
      expect(formatPolynomial([0, 0])).toBe('0');
      expect(formatPolynomial([-1])).toBe('-1');
      expect(formatPolynomial([1, 2, 3], 't')).toBe('3t^2 + 2t + 1');
    });

    it('refuses an empty coefficient list', () => {
      expectEngineError(() => evaluatePolynomial([], 1), 'INVALID_ARGUMENT');
    });
  });

  describe('linear equations', () => {
    it('solves 2x + 4 = 0', () => {
      expect(solveLinear(2, 4)).toEqual({ kind: 'unique', root: -2 });
    });

    it('separates no solution from every solution', () => {
      expect(solveLinear(0, 5)).toEqual({ kind: 'none', root: null });
      expect(solveLinear(0, 0)).toEqual({ kind: 'infinite', root: null });
    });
  });

  describe('quadratic equations', () => {
    it('finds the two roots of x² - 3x + 2', () => {
      const solution = solveQuadratic(1, -3, 2);
      expect(solution.kind).toBe('two-real');
      expect(solution.discriminant).toBe(1);
      expect(solution.roots).toEqual([1, 2]);
      expect(solution.vertex.x).toBeCloseTo(1.5, 12);
      expect(solution.vertex.y).toBeCloseTo(-0.25, 12);
      expect(solution.axisOfSymmetry).toBeCloseTo(1.5, 12);
    });

    it('reports one repeated root when the discriminant vanishes', () => {
      const solution = solveQuadratic(1, 2, 1);
      expect(solution.kind).toBe('one-real');
      expect(solution.roots).toEqual([-1]);
      expect(solution.complexRoots).toBeNull();
    });

    it('reports complex roots when the parabola misses the axis', () => {
      const solution = solveQuadratic(1, 0, 1);
      expect(solution.kind).toBe('complex');
      expect(solution.roots).toEqual([]);
      expect(solution.complexRoots).toEqual([
        { real: 0, imaginary: -1 },
        { real: 0, imaginary: 1 },
      ]);
    });

    it('refuses a zero leading coefficient', () => {
      expectEngineError(() => solveQuadratic(0, 2, 1), 'INVALID_ARGUMENT');
    });
  });

  describe('solveEquation', () => {
    it('dispatches by degree', () => {
      expect(solveEquation([4, 2])).toEqual({ degree: 1, kind: 'unique', roots: [-2], complexRoots: null });
      expect(solveEquation([2, -3, 1]).kind).toBe('two-real');
      expect(solveEquation([0]).kind).toBe('infinite');
      expect(solveEquation([7]).kind).toBe('none');
    });

    it('refuses a degree above two rather than approximating', () => {
      expectEngineError(() => solveEquation([1, 0, 0, 1]), 'UNSUPPORTED');
    });
  });

  describe('2x2 systems', () => {
    it('solves 2x + y = 5 and x - y = 1', () => {
      expect(solveLinearSystem2x2(2, 1, 5, 1, -1, 1)).toEqual({ kind: 'unique', x: 2, y: 1 });
    });

    it('separates parallel lines from the same line', () => {
      expect(solveLinearSystem2x2(1, 1, 1, 1, 1, 2)).toEqual({ kind: 'none', x: null, y: null });
      expect(solveLinearSystem2x2(1, 1, 1, 2, 2, 2)).toEqual({ kind: 'infinite', x: null, y: null });
    });
  });

  describe('expression parser', () => {
    it('respects operator precedence', () => {
      expect(evaluateExpression('2 + 3 * 4')).toBe(14);
      expect(evaluateExpression('(2 + 3) * 4')).toBe(20);
      expect(evaluateExpression('10 - 2 - 3')).toBe(5);
      expect(evaluateExpression('8 / 4 / 2')).toBe(1);
    });

    it('makes exponentiation right associative and tighter than unary minus', () => {
      expect(evaluateExpression('2^3^2')).toBe(512);
      expect(evaluateExpression('-2^2')).toBe(-4);
      expect(evaluateExpression('(-2)^2')).toBe(4);
      expect(evaluateExpression('2^-1')).toBe(0.5);
    });

    it('accepts implicit multiplication', () => {
      expect(evaluateExpression('2x', { x: 3 })).toBe(6);
      expect(evaluateExpression('3(x + 1)', { x: 2 })).toBe(9);
      expect(evaluateExpression('2 sin(0)')).toBe(0);
    });

    it('knows the constants', () => {
      expect(evaluateExpression('pi')).toBeCloseTo(Math.PI, 12);
      expect(evaluateExpression('e')).toBeCloseTo(Math.E, 12);
      expect(evaluateExpression('tau')).toBeCloseTo(2 * Math.PI, 12);
      expect(evaluateExpression('sin(pi / 2)')).toBeCloseTo(1, 12);
    });

    it('evaluates the function library', () => {
      expect(evaluateExpression('sqrt(16)')).toBe(4);
      expect(evaluateExpression('abs(-3)')).toBe(3);
      expect(evaluateExpression('log(100)')).toBeCloseTo(2, 12);
      expect(evaluateExpression('ln(e)')).toBeCloseTo(1, 12);
      expect(evaluateExpression('max(2, 7, 4)')).toBe(7);
      expect(evaluateExpression('min(2, 7, 4)')).toBe(2);
      expect(evaluateExpression('round(2.6)')).toBe(3);
      expect(evaluateExpression('pow(2, 10)')).toBe(1024);
    });

    it('reports the free variables it found', () => {
      expect(parseExpression('2x + y - 1').variables).toEqual(['x', 'y']);
      expect(parseExpression('sin(pi)').variables).toEqual([]);
    });

    it('reuses a parsed expression', () => {
      const expression = parseExpression('x^2 + 1');
      expect(expression.evaluate({ x: 3 })).toBe(10);
      expect(expression.evaluate({ x: -3 })).toBe(10);
      expect(expression.source).toBe('x^2 + 1');
    });

    it('accepts the characters a phone keyboard produces', () => {
      expect(evaluateExpression('2 × 3')).toBe(6);
      expect(evaluateExpression('6 ÷ 3')).toBe(2);
      expect(evaluateExpression('5 − 2')).toBe(3);
      expect(evaluateExpression('π')).toBeCloseTo(Math.PI, 12);
      expect(evaluateExpression('x²', { x: 3 })).toBe(9);
    });

    it('refuses malformed input with a position', () => {
      expectEngineError(() => evaluateExpression('2 +'), 'PARSE_ERROR');
      expectEngineError(() => evaluateExpression('(1 + 2'), 'PARSE_ERROR');
      expectEngineError(() => evaluateExpression(''), 'PARSE_ERROR');
      expectEngineError(() => evaluateExpression('2 @ 3'), 'PARSE_ERROR');
      expectEngineError(() => evaluateExpression('1.2.3'), 'PARSE_ERROR');
      expectEngineError(() => evaluateExpression('sin()'), 'PARSE_ERROR');
      expectEngineError(() => evaluateExpression('nope(2)'), 'PARSE_ERROR');
    });

    it('refuses undefined results instead of returning NaN', () => {
      expectEngineError(() => evaluateExpression('1 / 0'), 'DIVISION_BY_ZERO');
      expectEngineError(() => evaluateExpression('sqrt(-1)'), 'UNDEFINED_RESULT');
      expectEngineError(() => evaluateExpression('ln(0)'), 'UNDEFINED_RESULT');
      expectEngineError(() => evaluateExpression('tan(pi / 2)'), 'UNDEFINED_RESULT');
      expectEngineError(() => evaluateExpression('asin(2)'), 'UNDEFINED_RESULT');
    });

    it('asks for a missing variable by name', () => {
      expectEngineError(() => evaluateExpression('x + 1'), 'INVALID_ARGUMENT');
    });
  });
});
