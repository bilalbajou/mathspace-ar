/**
 * The MathSpace AR calculation engine.
 *
 * Two layers live here and never mix with the interface:
 *
 * - the older 3D helpers (`vector3`, `matrix`, `polyhedra`, `projection`,
 *   `sampling`) that the 3D viewer and the AR scenes draw with;
 * - the calculation engine (`geometry`, `algebra`, `functions`, `vectors`,
 *   `transformations`, `units`) with its shared `numeric`, `validation`,
 *   `constants` and `types`.
 *
 * The second layer is exported as namespaces, because both layers legitimately
 * use words like `add` and `distance`. `geometry.cubeMetrics(3)` cannot be
 * confused with `vectors.vector3.add`.
 */
export * from './vector3';
export * from './matrix';
export * from './polyhedra';
export * from './projection';
export * from './sampling';

export * as algebra from './algebra';
export * as constants from './constants';
export * as functions from './functions';
export * as geometry from './geometry';
export * as numeric from './numeric';
export * as transformations from './transformations';
export * as units from './units';
export * as validation from './validation';
export * as vectors from './vectors';

export type {
  Matrix2,
  Matrix3,
  Matrix4,
  Solid,
  SolidId,
  SolidMetrics,
  Transform2D,
  Transform3D,
  Vec2,
} from './types';
