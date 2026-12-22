/**
 * A small, safe arithmetic parser.
 *
 * The engine never calls `eval` or `new Function`: the source is turned into a
 * token list, the token list into a syntax tree, and the tree is walked by this
 * module. A string typed by a learner can therefore only ever compute a number.
 *
 * Grammar, loosest binding first:
 *
 * ```
 * expression := term (('+' | '-') term)*
 * term       := unary (('*' | '/' | implicit) unary)*
 * unary      := ('-' | '+') unary | power
 * power      := primary ('^' unary)?          right associative
 * primary    := number | constant | variable | name '(' arguments ')' | '(' expression ')'
 * ```
 *
 * Implicit multiplication is accepted where it cannot be ambiguous: `2x`,
 * `3(x + 1)`, `2 sin(x)`.
 */
import { safeSqrt } from '../numeric';
import { EngineError } from '../validation';

/** Values for the free variables of an expression, keyed by name. */
export type ExpressionVariables = Readonly<Record<string, number>>;

type BinaryOperator = '+' | '-' | '*' | '/' | '^';

type ExpressionNode =
  | { readonly kind: 'number'; readonly value: number }
  | { readonly kind: 'variable'; readonly name: string }
  | { readonly kind: 'negate'; readonly operand: ExpressionNode }
  | {
      readonly kind: 'binary';
      readonly operator: BinaryOperator;
      readonly left: ExpressionNode;
      readonly right: ExpressionNode;
    }
  | { readonly kind: 'call'; readonly name: string; readonly args: readonly ExpressionNode[] };

/** Named constants, resolved while parsing. They cannot be used as variables. */
const CONSTANTS: Readonly<Record<string, number>> = {
  pi: Math.PI,
  e: Math.E,
  tau: Math.PI * 2,
};

interface FunctionDefinition {
  readonly minArgs: number;
  readonly maxArgs: number;
  readonly apply: (args: readonly number[]) => number;
}

function requirePositiveDomain(value: number, name: string): number {
  if (!(value > 0)) {
    throw new EngineError('UNDEFINED_RESULT', `${name} is undefined for ${value}`);
  }
  return value;
}

const FUNCTIONS: Readonly<Record<string, FunctionDefinition>> = {
  sin: { minArgs: 1, maxArgs: 1, apply: ([x]) => Math.sin(x) },
  cos: { minArgs: 1, maxArgs: 1, apply: ([x]) => Math.cos(x) },
  tan: {
    minArgs: 1,
    maxArgs: 1,
    apply: ([x]) => {
      if (Math.abs(Math.cos(x)) < 1e-12) {
        throw new EngineError('UNDEFINED_RESULT', 'tan is undefined at an odd multiple of π/2');
      }
      return Math.tan(x);
    },
  },
  asin: {
    minArgs: 1,
    maxArgs: 1,
    apply: ([x]) => {
      if (x < -1 || x > 1) {
        throw new EngineError('UNDEFINED_RESULT', `asin is defined on [-1, 1], received ${x}`);
      }
      return Math.asin(x);
    },
  },
  acos: {
    minArgs: 1,
    maxArgs: 1,
    apply: ([x]) => {
      if (x < -1 || x > 1) {
        throw new EngineError('UNDEFINED_RESULT', `acos is defined on [-1, 1], received ${x}`);
      }
      return Math.acos(x);
    },
  },
  atan: { minArgs: 1, maxArgs: 1, apply: ([x]) => Math.atan(x) },
  sqrt: { minArgs: 1, maxArgs: 1, apply: ([x]) => safeSqrt(x) },
  abs: { minArgs: 1, maxArgs: 1, apply: ([x]) => Math.abs(x) },
  ln: { minArgs: 1, maxArgs: 1, apply: ([x]) => Math.log(requirePositiveDomain(x, 'ln')) },
  log: { minArgs: 1, maxArgs: 1, apply: ([x]) => Math.log10(requirePositiveDomain(x, 'log')) },
  log2: { minArgs: 1, maxArgs: 1, apply: ([x]) => Math.log2(requirePositiveDomain(x, 'log2')) },
  exp: { minArgs: 1, maxArgs: 1, apply: ([x]) => Math.exp(x) },
  floor: { minArgs: 1, maxArgs: 1, apply: ([x]) => Math.floor(x) },
  ceil: { minArgs: 1, maxArgs: 1, apply: ([x]) => Math.ceil(x) },
  round: { minArgs: 1, maxArgs: 1, apply: ([x]) => Math.round(x) },
  min: { minArgs: 2, maxArgs: Number.POSITIVE_INFINITY, apply: (args) => Math.min(...args) },
  max: { minArgs: 2, maxArgs: Number.POSITIVE_INFINITY, apply: (args) => Math.max(...args) },
  pow: {
    minArgs: 2,
    maxArgs: 2,
    apply: ([base, exponent]) => power(base, exponent),
  },
};

type TokenKind = 'number' | 'identifier' | 'operator' | 'lparen' | 'rparen' | 'comma' | 'end';

interface Token {
  readonly kind: TokenKind;
  readonly text: string;
  readonly position: number;
}

function parseError(message: string, position: number): EngineError {
  return new EngineError('PARSE_ERROR', `${message} at position ${position}`);
}

/** Folds the typographic characters a phone keyboard produces into ASCII. */
function normalize(source: string): string {
  return source
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, 'pi')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3');
}

function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let index = 0;
  while (index < source.length) {
    const character = source[index];
    if (/\s/.test(character)) {
      index += 1;
      continue;
    }
    if (/[0-9.]/.test(character)) {
      const start = index;
      let dots = 0;
      while (index < source.length && /[0-9.]/.test(source[index])) {
        if (source[index] === '.') {
          dots += 1;
        }
        index += 1;
      }
      const text = source.slice(start, index);
      if (dots > 1 || text === '.') {
        throw parseError(`malformed number "${text}"`, start);
      }
      tokens.push({ kind: 'number', text, position: start });
      continue;
    }
    if (/[a-zA-Z_]/.test(character)) {
      const start = index;
      while (index < source.length && /[a-zA-Z0-9_]/.test(source[index])) {
        index += 1;
      }
      tokens.push({ kind: 'identifier', text: source.slice(start, index), position: start });
      continue;
    }
    if ('+-*/^'.includes(character)) {
      tokens.push({ kind: 'operator', text: character, position: index });
      index += 1;
      continue;
    }
    if (character === '(') {
      tokens.push({ kind: 'lparen', text: character, position: index });
      index += 1;
      continue;
    }
    if (character === ')') {
      tokens.push({ kind: 'rparen', text: character, position: index });
      index += 1;
      continue;
    }
    if (character === ',') {
      tokens.push({ kind: 'comma', text: character, position: index });
      index += 1;
      continue;
    }
    throw parseError(`unexpected character "${character}"`, index);
  }
  tokens.push({ kind: 'end', text: '', position: source.length });
  return tokens;
}

class ExpressionParser {
  private index = 0;

  constructor(private readonly tokens: readonly Token[]) {}

  parse(): ExpressionNode {
    if (this.peek().kind === 'end') {
      throw new EngineError('PARSE_ERROR', 'the expression is empty');
    }
    const node = this.parseExpression();
    const token = this.peek();
    if (token.kind !== 'end') {
      throw parseError(`unexpected "${token.text}"`, token.position);
    }
    return node;
  }

  private peek(): Token {
    return this.tokens[this.index] ?? this.tokens[this.tokens.length - 1];
  }

  private advance(): Token {
    const token = this.peek();
    this.index += 1;
    return token;
  }

  private parseExpression(): ExpressionNode {
    let node = this.parseTerm();
    for (;;) {
      const token = this.peek();
      if (token.kind === 'operator' && (token.text === '+' || token.text === '-')) {
        this.advance();
        node = { kind: 'binary', operator: token.text, left: node, right: this.parseTerm() };
        continue;
      }
      return node;
    }
  }

  private parseTerm(): ExpressionNode {
    let node = this.parseUnary();
    for (;;) {
      const token = this.peek();
      if (token.kind === 'operator' && (token.text === '*' || token.text === '/')) {
        this.advance();
        node = { kind: 'binary', operator: token.text, left: node, right: this.parseUnary() };
        continue;
      }
      // Implicit multiplication: 2x, 3(x + 1), 2 sin(x).
      if (token.kind === 'identifier' || token.kind === 'lparen') {
        node = { kind: 'binary', operator: '*', left: node, right: this.parseUnary() };
        continue;
      }
      return node;
    }
  }

  private parseUnary(): ExpressionNode {
    const token = this.peek();
    if (token.kind === 'operator' && (token.text === '-' || token.text === '+')) {
      this.advance();
      const operand = this.parseUnary();
      return token.text === '-' ? { kind: 'negate', operand } : operand;
    }
    return this.parsePower();
  }

  private parsePower(): ExpressionNode {
    const base = this.parsePrimary();
    const token = this.peek();
    if (token.kind === 'operator' && token.text === '^') {
      this.advance();
      return { kind: 'binary', operator: '^', left: base, right: this.parseUnary() };
    }
    return base;
  }

  private parsePrimary(): ExpressionNode {
    const token = this.peek();

    if (token.kind === 'number') {
      this.advance();
      const value = Number.parseFloat(token.text);
      if (!Number.isFinite(value)) {
        throw parseError(`malformed number "${token.text}"`, token.position);
      }
      return { kind: 'number', value };
    }

    if (token.kind === 'lparen') {
      this.advance();
      const inner = this.parseExpression();
      const closing = this.peek();
      if (closing.kind !== 'rparen') {
        throw parseError('missing ")"', closing.position);
      }
      this.advance();
      return inner;
    }

    if (token.kind === 'identifier') {
      this.advance();
      if (this.peek().kind === 'lparen') {
        return this.parseCall(token);
      }
      const constant = CONSTANTS[token.text];
      if (constant !== undefined) {
        return { kind: 'number', value: constant };
      }
      return { kind: 'variable', name: token.text };
    }

    throw parseError(token.kind === 'end' ? 'unexpected end of expression' : `unexpected "${token.text}"`, token.position);
  }

  private parseCall(name: Token): ExpressionNode {
    const definition = FUNCTIONS[name.text];
    if (definition === undefined) {
      throw parseError(`unknown function "${name.text}"`, name.position);
    }
    this.advance(); // the "("
    const args: ExpressionNode[] = [];
    if (this.peek().kind !== 'rparen') {
      for (;;) {
        args.push(this.parseExpression());
        const token = this.peek();
        if (token.kind === 'comma') {
          this.advance();
          continue;
        }
        break;
      }
    }
    const closing = this.peek();
    if (closing.kind !== 'rparen') {
      throw parseError('missing ")"', closing.position);
    }
    this.advance();
    if (args.length < definition.minArgs || args.length > definition.maxArgs) {
      const expected = definition.minArgs === definition.maxArgs ? String(definition.minArgs) : `at least ${definition.minArgs}`;
      throw parseError(`${name.text} takes ${expected} argument(s), received ${args.length}`, name.position);
    }
    return { kind: 'call', name: name.text, args };
  }
}

/** `base ** exponent` with the two cases JavaScript answers with `NaN` or `Infinity` refused. */
function power(base: number, exponent: number): number {
  if (base === 0 && exponent < 0) {
    throw new EngineError('DIVISION_BY_ZERO', '0 raised to a negative power is undefined');
  }
  const result = base ** exponent;
  if (!Number.isFinite(result)) {
    throw new EngineError('UNDEFINED_RESULT', `${base} ^ ${exponent} is not a finite number`);
  }
  return result;
}

function evaluateNode(node: ExpressionNode, variables: ExpressionVariables): number {
  switch (node.kind) {
    case 'number':
      return node.value;
    case 'variable': {
      const value = variables[node.name];
      if (value === undefined) {
        throw new EngineError('INVALID_ARGUMENT', `no value given for "${node.name}"`);
      }
      if (!Number.isFinite(value)) {
        throw new EngineError('NOT_FINITE', `the value of "${node.name}" must be finite`);
      }
      return value;
    }
    case 'negate':
      return -evaluateNode(node.operand, variables);
    case 'binary': {
      const left = evaluateNode(node.left, variables);
      const right = evaluateNode(node.right, variables);
      switch (node.operator) {
        case '+':
          return left + right;
        case '-':
          return left - right;
        case '*':
          return left * right;
        case '/':
          if (right === 0) {
            throw new EngineError('DIVISION_BY_ZERO', 'division by zero');
          }
          return left / right;
        case '^':
          return power(left, right);
        default: {
          const unreachable: never = node.operator;
          return unreachable;
        }
      }
    }
    case 'call': {
      const definition = FUNCTIONS[node.name];
      const args = node.args.map((argument) => evaluateNode(argument, variables));
      const result = definition.apply(args);
      if (!Number.isFinite(result)) {
        throw new EngineError('UNDEFINED_RESULT', `${node.name}(${args.join(', ')}) is not a finite number`);
      }
      return result;
    }
    default: {
      const unreachable: never = node;
      return unreachable;
    }
  }
}

function collectVariables(node: ExpressionNode, found: Set<string>): void {
  switch (node.kind) {
    case 'variable':
      found.add(node.name);
      return;
    case 'negate':
      collectVariables(node.operand, found);
      return;
    case 'binary':
      collectVariables(node.left, found);
      collectVariables(node.right, found);
      return;
    case 'call':
      node.args.forEach((argument) => collectVariables(argument, found));
      return;
    default:
      return;
  }
}

/** A parsed expression, ready to be evaluated as often as needed. */
export interface ParsedExpression {
  /** The source as it was given, before normalisation. */
  readonly source: string;
  /** Free variable names, sorted. Constants and function names are not included. */
  readonly variables: readonly string[];
  /** Evaluates the expression. Every free variable must be supplied. */
  evaluate(variables?: ExpressionVariables): number;
}

/**
 * Parses an arithmetic expression.
 *
 * Supported: `+ - * / ^`, parentheses, decimal numbers, the constants `pi`,
 * `e`, `tau`, implicit multiplication (`2x`), and the functions `sin cos tan
 * asin acos atan sqrt abs ln log log2 exp floor ceil round min max pow`.
 * Angles are in radians.
 *
 * @throws EngineError `PARSE_ERROR` with the offending position.
 */
export function parseExpression(source: string): ParsedExpression {
  if (typeof source !== 'string') {
    throw new EngineError('PARSE_ERROR', 'the expression must be a string');
  }
  const tokens = tokenize(normalize(source));
  const tree = new ExpressionParser(tokens).parse();
  const found = new Set<string>();
  collectVariables(tree, found);
  const variables = [...found].sort();

  return {
    source,
    variables,
    evaluate(given: ExpressionVariables = {}): number {
      const result = evaluateNode(tree, given);
      if (!Number.isFinite(result)) {
        throw new EngineError('UNDEFINED_RESULT', 'the expression is not a finite number');
      }
      return result;
    },
  };
}

/**
 * Parses and evaluates in one call, for a single value.
 *
 * @throws EngineError `PARSE_ERROR`, `INVALID_ARGUMENT` for a missing variable,
 * `DIVISION_BY_ZERO`, or `UNDEFINED_RESULT`.
 */
export function evaluateExpression(source: string, variables: ExpressionVariables = {}): number {
  return parseExpression(source).evaluate(variables);
}
