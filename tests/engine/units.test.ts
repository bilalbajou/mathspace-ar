import {
  areaUnitOf,
  convertAngle,
  convertArea,
  convertLength,
  convertVolume,
  volumeUnitOf,
} from '../../src/engine/units';
import { expectEngineError } from './engineHelpers';

describe('units', () => {
  it('converts lengths through metres', () => {
    expect(convertLength(1, 'metre', 'centimetre')).toBeCloseTo(100, 12);
    expect(convertLength(2, 'foot', 'inch')).toBeCloseTo(24, 12);
    expect(convertLength(1, 'kilometre', 'metre')).toBeCloseTo(1000, 12);
    expect(convertLength(25.4, 'millimetre', 'inch')).toBeCloseTo(1, 12);
    expect(convertLength(3, 'metre', 'metre')).toBe(3);
  });

  it('converts areas and volumes', () => {
    expect(convertArea(1, 'squareMetre', 'squareCentimetre')).toBeCloseTo(10000, 8);
    expect(convertArea(1, 'squareFoot', 'squareInch')).toBeCloseTo(144, 8);
    expect(convertVolume(1, 'litre', 'millilitre')).toBeCloseTo(1000, 8);
    expect(convertVolume(1, 'cubicMetre', 'litre')).toBeCloseTo(1000, 8);
    expect(convertVolume(1, 'cubicFoot', 'cubicInch')).toBeCloseTo(1728, 8);
  });

  it('converts angles', () => {
    expect(convertAngle(180, 'degree', 'radian')).toBeCloseTo(Math.PI, 12);
    expect(convertAngle(Math.PI / 2, 'radian', 'degree')).toBeCloseTo(90, 12);
    expect(convertAngle(45, 'degree', 'degree')).toBe(45);
  });

  it('names the area and volume unit that matches a length unit', () => {
    expect(areaUnitOf('centimetre')).toBe('squareCentimetre');
    expect(volumeUnitOf('centimetre')).toBe('cubicCentimetre');
    expect(areaUnitOf('foot')).toBe('squareFoot');
  });

  it('refuses an unknown unit', () => {
    // @ts-expect-error the unit name is checked at compile time too
    expectEngineError(() => convertLength(1, 'cubit', 'metre'), 'INVALID_ARGUMENT');
  });
});
