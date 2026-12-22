import type { Point2D } from './projection';

export interface SampleRange {
  from: number;
  to: number;
  samples: number;
}

/**
 * Samples a real function on an interval. The first and last sample sit exactly
 * on the bounds, which is what a plotted curve needs.
 */
export function sampleFunction(fn: (x: number) => number, range: SampleRange): Point2D[] {
  const { from, to, samples } = range;

  if (!Number.isFinite(from) || !Number.isFinite(to)) {
    throw new RangeError('sample bounds must be finite numbers');
  }
  if (!Number.isInteger(samples) || samples < 2) {
    throw new RangeError('samples must be an integer of at least 2');
  }
  if (to <= from) {
    throw new RangeError('to must be greater than from');
  }

  const step = (to - from) / (samples - 1);
  return Array.from({ length: samples }, (_, index) => {
    const x = index === samples - 1 ? to : from + step * index;
    return { x, y: fn(x) };
  });
}

/** The curve used on the Functions module card. */
export function sineWave(x: number): number {
  return Math.sin(x);
}
