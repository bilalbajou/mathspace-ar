/**
 * Algebra: polynomials, linear and quadratic equations, small linear systems,
 * and a parser that evaluates arithmetic without `eval`.
 */
export {
  evaluatePolynomial,
  polynomialDegree,
  leadingCoefficient,
  derivativeOfPolynomial,
  formatPolynomial,
  type PolynomialCoefficients,
} from './polynomial';
export {
  solveLinear,
  solveQuadratic,
  solveEquation,
  solveLinearSystem2x2,
  type LinearSolution,
  type QuadraticSolution,
  type EquationSolution,
  type LinearSystemSolution,
} from './equations';
export {
  parseExpression,
  evaluateExpression,
  type ParsedExpression,
  type ExpressionVariables,
} from './expression';
