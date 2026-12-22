import { MODULES, MODULE_SLUGS, getModule, learningModuleSchema } from '../../src/features/catalog/modules';

describe('module catalogue', () => {
  it('validates against its schema', () => {
    expect(() => MODULES.forEach((module) => learningModuleSchema.parse(module))).not.toThrow();
  });

  it('covers every slug exactly once with a unique index', () => {
    expect(MODULES.map((module) => module.slug)).toEqual([...MODULE_SLUGS]);
    const indexes = MODULES.map((module) => module.index);
    expect(new Set(indexes).size).toBe(indexes.length);
  });

  it('gives every module a description and at least one objective', () => {
    for (const module of MODULES) {
      expect(module.description.length).toBeGreaterThan(20);
      expect(module.objectives.length).toBeGreaterThan(0);
    }
  });

  it('finds a module by slug and returns undefined otherwise', () => {
    expect(getModule('geometry')?.title).toBe('Geometry');
    expect(getModule('nope')).toBeUndefined();
  });
});
