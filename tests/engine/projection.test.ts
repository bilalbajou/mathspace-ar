import { fitPoints, pathFromEdges, projectAll, projectPoint } from '../../src/engine/projection';
import { sampleFunction, sineWave } from '../../src/engine/sampling';
import { vec3 } from '../../src/engine/vector3';

describe('projection', () => {
  it('projects the origin to the centre of the screen', () => {
    expect(projectPoint(vec3(0, 0, 0))).toEqual({ x: 0, y: -0 });
  });

  it('is deterministic for a given orientation', () => {
    const point = vec3(1, 2, 3);
    expect(projectPoint(point)).toEqual(projectPoint(point));
    expect(projectPoint(point).x).toBeCloseTo(projectPoint(point).x);
  });

  it('keeps every fitted point inside the box', () => {
    const points = projectAll([vec3(1, 1, 1), vec3(-1, -1, -1), vec3(1, -1, 0)]);
    const fitted = fitPoints(points, { width: 200, height: 100, padding: 10 });
    for (const point of fitted) {
      expect(point.x).toBeGreaterThanOrEqual(0);
      expect(point.x).toBeLessThanOrEqual(200);
      expect(point.y).toBeGreaterThanOrEqual(0);
      expect(point.y).toBeLessThanOrEqual(100);
    }
  });

  it('returns the input untouched for an empty set', () => {
    expect(fitPoints([], { width: 10, height: 10 })).toEqual([]);
  });

  it('writes one path segment per edge', () => {
    const path = pathFromEdges(
      [
        { x: 0, y: 0 },
        { x: 10, y: 10 },
      ],
      [[0, 1]],
    );
    expect(path).toBe('M0 0L10 10');
  });
});

describe('sampling', () => {
  it('starts and ends exactly on the bounds', () => {
    const samples = sampleFunction((x) => x * 2, { from: -1, to: 1, samples: 5 });
    expect(samples).toHaveLength(5);
    expect(samples[0]).toEqual({ x: -1, y: -2 });
    expect(samples[4]).toEqual({ x: 1, y: 2 });
  });

  it('rejects an unusable range', () => {
    expect(() => sampleFunction(sineWave, { from: 1, to: 1, samples: 4 })).toThrow(RangeError);
    expect(() => sampleFunction(sineWave, { from: 0, to: 1, samples: 1 })).toThrow(RangeError);
    expect(() => sampleFunction(sineWave, { from: Number.NaN, to: 1, samples: 4 })).toThrow(RangeError);
  });
});
