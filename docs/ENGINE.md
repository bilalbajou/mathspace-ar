# The calculation engine

`src/engine` holds every mathematical rule the app uses. It imports no React, no
React Native and no storage: a screen passes numbers in and gets numbers back.

```
src/engine/
  types.ts          shared vocabulary: Vec2, Matrix2/3/4, Transform2D/3D, Solid, SolidMetrics
  constants.ts      tolerances and identity matrices
  numeric.ts        tolerance comparisons, clamping, safe roots, angle conversion
  validation.ts     input checks and the single EngineError type
  units.ts          length, area, volume and angle conversion
  geometry/         the seven solids of the curriculum
  algebra/          polynomials, equations, 2x2 systems, a safe expression parser
  functions/        linear, quadratic, polynomial, exponential, trigonometric
  vectors/          2D and 3D vector arithmetic
  transformations/  affine transforms in the plane and in space
```

The older 3D helpers (`vector3.ts`, `matrix.ts`, `polyhedra.ts`,
`projection.ts`, `sampling.ts`) stay where they are: the 3D viewer and the AR
scenes draw with them. The calculation engine is exported next to them as
namespaces, because both layers legitimately use words like `add` and
`distance`:

```ts
import { geometry, algebra, vectors, units } from '@/engine';

geometry.cubeMetrics(3);              // { volume: 27, totalSurfaceArea: 54, ... }
algebra.evaluateExpression('2x + 1', { x: 4 });   // 9
vectors.vector3.cross(a, b);
units.convertLength(2, 'foot', 'inch');           // 24
```

## Units

Nothing in the engine carries a unit. A length is a number in whatever unit the
caller uses, and:

- a **length** stays in that unit,
- an **area** is that unit squared,
- a **volume** is that unit cubed,
- an **angle** is in radians unless a function says `degrees`.

`units.convertLength`, `convertArea`, `convertVolume` and `convertAngle` move
between units, and `units.areaUnitOf` / `units.volumeUnitOf` name the matching
area and volume unit for a given length unit.

## Tolerances

`constants.NUMERICAL_TOLERANCE` is `1e-9`. Comparisons are absolute-then-relative:
`|a − b| ≤ tolerance · max(1, |a|, |b|)`. That keeps `1e-9` meaningful for a
length near 1 and still usable for an area near 10⁶. `numeric.nearlyEqual` and
`numeric.isNearlyZero` implement it; `constants.DEGENERACY_TOLERANCE` is what
"this determinant, length or area is zero" means.

## Errors

Every refusal is a `validation.EngineError` with a `code`:

| code | when |
| --- | --- |
| `NOT_FINITE` | `NaN`, `Infinity`, or a result that overflowed |
| `NEGATIVE_DIMENSION` | a length or factor below zero |
| `ZERO_DIMENSION` | a length of exactly zero |
| `DEGENERATE` | a triangle that cannot close, a singular matrix, coplanar axes |
| `DIVISION_BY_ZERO` | a zero divisor, or `0` raised to a negative power |
| `UNDEFINED_RESULT` | `√-1`, `ln 0`, `tan π/2`, normalising the zero vector |
| `OUT_OF_RANGE` | a value outside its allowed interval |
| `INVALID_ARGUMENT` | an unknown unit, a missing variable, a degenerate definition |
| `PARSE_ERROR` | an expression that does not parse, with the character position |
| `UNSUPPORTED` | an equation of degree above two |

A screen catches `EngineError` and shows `error.message`; the engine never
returns `NaN` for input it can refuse.

## Geometry

`geometry` measures seven solids. Every function validates its dimensions
(strictly positive, finite) and returns `SolidMetrics`:

```ts
interface SolidMetrics {
  volume: number;
  totalSurfaceArea: number;
  lateralSurfaceArea: number | null;
  baseArea: number | null;
  basePerimeter: number | null;
}
```

`null` means the quantity does not exist for that solid (a sphere has no base);
it never means zero.

| function | parameters | volume | total area | lateral area | base area | base perimeter |
| --- | --- | --- | --- | --- | --- | --- |
| `cubeMetrics(a)` | edge `a` | `a³` | `6a²` | `4a²` | `a²` | `4a` |
| `sphereMetrics(r)` | radius `r` | `(4/3)πr³` | `4πr²` | — | — | — |
| `cylinderMetrics(r, h)` | radius, height | `πr²h` | `2πr(r + h)` | `2πrh` | `πr²` | `2πr` |
| `coneMetrics(r, h)` | radius, height | `(1/3)πr²h` | `πr(r + l)` | `πrl` | `πr²` | `2πr` |
| `rectangularPrismMetrics(l, w, h)` | length, width, height | `lwh` | `2(lw + lh + wh)` | `2h(l + w)` | `lw` | `2(l + w)` |
| `triangularPrismMetrics(a, b, c, L)` | three base sides, length | `A_base·L` | `2A_base + P·L` | `P·L` | Heron | `a + b + c` |
| `pyramidMetrics(a, b, h)` | base length, base width, height | `(1/3)A_base·h` | `A_base + A_lat` | `a·l_a + b·l_b` | `ab` | `2(a + b)` |

The cone's slant height is `l = √(r² + h²)` and is returned as `slantHeight`.
The triangular prism uses Heron's formula with `s = (a + b + c)/2`, so any
triangle works as a base, and it rejects three sides that cannot close. The
pyramid's two slant heights are `l_a = √(h² + (b/2)²)` and `l_b = √(h² + (a/2)²)`.

`geometry.computeSolidMetrics(solid)` dispatches on the `Solid` union, which is
what a screen or a quiz stores:

```ts
geometry.computeSolidMetrics({ id: 'cone', radius: 3, height: 4 }).volume; // 37.699…
```

`geometry.SOLID_FORMULAS` holds the same formulas as display strings, so the
documentation, a demo screen and a test cannot drift apart.

## Algebra

### Polynomials

Coefficients are in **ascending powers**: `[c0, c1, c2]` is `c0 + c1·x + c2·x²`.

- `evaluatePolynomial(coefficients, x)` — Horner's method, `n` multiplications.
- `polynomialDegree(coefficients)` — highest non-zero power (`0` for the zero polynomial).
- `leadingCoefficient(coefficients)`.
- `derivativeOfPolynomial(coefficients)` — same convention.
- `formatPolynomial(coefficients, variable = 'x')` — `'2x^2 + 2x + 1'`, display only.

### Equations

- `solveLinear(a, b)` solves `ax + b = 0` and returns
  `{ kind: 'unique' | 'none' | 'infinite', root }`. `a = 0` with `b = 0` is
  `infinite`, `a = 0` with `b ≠ 0` is `none`.
- `solveQuadratic(a, b, c)` solves `ax² + bx + c = 0` with
  `Δ = b² − 4ac` and `x = (−b ± √Δ)/2a`. It returns the discriminant, the real
  roots in ascending order, the complex pair when `Δ < 0`, the vertex
  `(−b/2a, c − b²/4a)` and the axis of symmetry. `a = 0` is refused: that is a
  line, use `solveLinear`.
- `solveEquation(coefficients)` dispatches on the degree, up to 2, and refuses
  higher degrees with `UNSUPPORTED` rather than approximating them.
- `solveLinearSystem2x2(a1, b1, c1, a2, b2, c2)` solves two lines with Cramer's
  rule and reports `unique`, `none` (parallel) or `infinite` (the same line).

### Expressions

`algebra.parseExpression(source)` returns a parsed expression with `evaluate()`
and the list of free variables it found. `algebra.evaluateExpression(source,
variables)` parses and evaluates in one call.

There is **no `eval` and no `new Function`** anywhere in the engine: the source
becomes tokens, the tokens a tree, and the tree is walked here. A string typed
by a learner can only ever compute a number.

Supported:

- `+ - * / ^`, parentheses, decimal numbers;
- implicit multiplication: `2x`, `3(x + 1)`, `2 sin(x)`;
- constants `pi`, `e`, `tau`;
- functions `sin cos tan asin acos atan sqrt abs ln log log2 exp floor ceil
  round min max pow`;
- the characters a phone keyboard produces: `×`, `÷`, `−`, `π`, `²`, `³`.

Angles are in radians. `^` is right-associative (`2^3^2 = 512`) and binds
tighter than unary minus (`-2^2 = -4`). Parse failures are `PARSE_ERROR` with
the character position; `1/0`, `√-1`, `ln 0`, `tan(π/2)` and `asin(2)` are
refused instead of returning `Infinity` or `NaN`.

## Functions

A function is plain data (`RealFunction`), not a closure, so it can be stored
and passed to a screen:

| constructor | shape |
| --- | --- |
| `createLinearFunction(slope, intercept)` | `f(x) = slope·x + intercept` |
| `createQuadraticFunction(a, b, c)` | `f(x) = ax² + bx + c` (`a ≠ 0`) |
| `createPolynomialFunction(coefficients)` | ascending powers |
| `createExponentialFunction({ base, coefficient, verticalOffset })` | `f(x) = c·baseˣ + k`, `base > 0`, `base ≠ 1` |
| `createTrigonometricFunction({ wave, amplitude, frequency, phase, verticalShift })` | `f(x) = k + A·sin(ωx + φ)` and the cosine/tangent variants |

`evaluateFunction(fn, x)` evaluates any of them; a tangent at an odd multiple of
π/2 is `UNDEFINED_RESULT`. `evaluateFunctionTable(fn, from, to, steps)` samples a
closed interval with both endpoints exact, which is what a plot needs.

## Vectors

`vectors.vector2` and `vectors.vector3` expose the same surface:
`create`, `add`, `subtract`, `scalarMultiply`, `negate`, `magnitude`,
`normalize`, `dot`, `cross`, `distance`, `project`, `angleBetween`, `equals`,
`isZero`, `interpolate`. The 3D module adds `tripleProduct`.

`vector2.cross` is the signed area `a.x·b.y − a.y·b.x`; `vector3.cross` is the
right-handed vector product. Normalising the zero vector and projecting onto it
are `UNDEFINED_RESULT`: neither has a direction.

## Transformations

Transforms are homogeneous matrices, row-major: `Transform2D` is 3×3,
`Transform3D` is 4×4. A point is a column vector, so composition reads right to
left.

2D — `identity2D`, `translation2D(tx, ty)`, `rotation2D(angle, center?)`,
`scaling2D(sx, sy, center?)`, `reflection2D(axis)` for `xAxis`, `yAxis`,
`origin`, `lineYEqualsX`, `lineYEqualsMinusX`, `reflectionAboutLine2D(angle,
through?)`, `multiply2D`, `compose2D(...)`, `apply2D`, `applyDirection2D`,
`determinant2D`, `invert2D`.

3D — `identity3D`, `translation3D(tx, ty, tz)`, `rotation3D(axis, angle,
center?)` about `x`, `y` or `z`, `rotationAboutAxis3D(axis, angle)` (Rodrigues),
`scaling3D(sx, sy, sz, center?)`, `reflection3D(plane)` for `xy`, `xz`, `yz`,
`origin`, `multiply3D`, `compose3D(...)`, `apply3D`, `applyDirection3D`,
`determinant3D`, `invert3D`.

`compose2D(first, second, third)` applies `third` first. `applyDirection2D` and
`applyDirection3D` ignore the translation, which is what a normal or a velocity
needs.

A change of frame is a transform too: `frameToWorld2D({ origin, xAxis, yAxis })`
and `frameToWorld3D({ origin, xAxis, yAxis, zAxis })` map local coordinates to
world coordinates (the axes become the matrix columns), and `worldToFrame2D` /
`worldToFrame3D` invert them. Parallel 2D axes or coplanar 3D axes are
`DEGENERATE`: they are not a coordinate system.

## Tests

`tests/engine/` covers each module with normal cases, limits and refusals, and
expected values worked out by hand from the formulas above rather than copied
from the implementation. Run `npm test`; `npm run typecheck` type-checks the
whole project in strict mode.
