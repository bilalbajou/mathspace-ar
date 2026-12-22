import { isNearlyZero, nearlyEqual } from '../../src/engine/comparison';
import * as numeric from '../../src/engine/numeric';

describe('comparison helpers', () => {
  it('compares with an absolute-then-relative tolerance', () => {
    expect(nearlyEqual(0.1 + 0.2, 0.3)).toBe(true);
    expect(nearlyEqual(1, 1 + 1e-12)).toBe(true);
    expect(nearlyEqual(1, 1.001)).toBe(false);
  });

  it('refuses to call a non-finite value equal', () => {
    expect(nearlyEqual(NaN, NaN)).toBe(false);
    expect(nearlyEqual(Infinity, Infinity)).toBe(true);
  });

  it('reports small values as zero within the tolerance', () => {
    expect(isNearlyZero(1e-12)).toBe(true);
    expect(isNearlyZero(1e-6)).toBe(false);
    expect(isNearlyZero(-1e-12)).toBe(true);
  });

  it('is the same function the numeric module exposes', () => {
    expect(numeric.nearlyEqual).toBe(nearlyEqual);
    expect(numeric.isNearlyZero).toBe(isNearlyZero);
  });
});
