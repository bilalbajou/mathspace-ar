/**
 * Unit conversion for lengths, areas, volumes and angles.
 *
 * Each factor is defined once against the SI base unit (metre, square metre,
 * cubic metre, radian), and every conversion goes through it. That keeps
 * `convertLength(2, 'foot', 'inch')` at exactly 24 and stops a table of pairwise
 * factors from drifting.
 */
import { EngineError } from './validation';

export type LengthUnit = 'millimetre' | 'centimetre' | 'metre' | 'kilometre' | 'inch' | 'foot';

export type AreaUnit =
  | 'squareMillimetre'
  | 'squareCentimetre'
  | 'squareMetre'
  | 'squareInch'
  | 'squareFoot';

export type VolumeUnit =
  | 'cubicMillimetre'
  | 'cubicCentimetre'
  | 'millilitre'
  | 'litre'
  | 'cubicMetre'
  | 'cubicInch'
  | 'cubicFoot';

export type AngleUnit = 'degree' | 'radian';

/** How many metres one unit is worth. */
export const LENGTH_IN_METRES: Readonly<Record<LengthUnit, number>> = {
  millimetre: 0.001,
  centimetre: 0.01,
  metre: 1,
  kilometre: 1000,
  inch: 0.0254,
  foot: 0.3048,
};

/** How many square metres one unit is worth. */
export const AREA_IN_SQUARE_METRES: Readonly<Record<AreaUnit, number>> = {
  squareMillimetre: 1e-6,
  squareCentimetre: 1e-4,
  squareMetre: 1,
  squareInch: 0.0254 ** 2,
  squareFoot: 0.3048 ** 2,
};

/** How many cubic metres one unit is worth. */
export const VOLUME_IN_CUBIC_METRES: Readonly<Record<VolumeUnit, number>> = {
  cubicMillimetre: 1e-9,
  cubicCentimetre: 1e-6,
  millilitre: 1e-6,
  litre: 0.001,
  cubicMetre: 1,
  cubicInch: 0.0254 ** 3,
  cubicFoot: 0.3048 ** 3,
};

function assertKnownUnit(unit: string, table: Readonly<Record<string, number>>, kind: string): void {
  if (!Object.prototype.hasOwnProperty.call(table, unit)) {
    throw new EngineError('INVALID_ARGUMENT', `unknown ${kind} unit: ${unit}`);
  }
}

/** Converts a length between two units of length. */
export function convertLength(value: number, from: LengthUnit, to: LengthUnit): number {
  assertKnownUnit(from, LENGTH_IN_METRES, 'length');
  assertKnownUnit(to, LENGTH_IN_METRES, 'length');
  return (value * LENGTH_IN_METRES[from]) / LENGTH_IN_METRES[to];
}

/** Converts an area between two units of area. */
export function convertArea(value: number, from: AreaUnit, to: AreaUnit): number {
  assertKnownUnit(from, AREA_IN_SQUARE_METRES, 'area');
  assertKnownUnit(to, AREA_IN_SQUARE_METRES, 'area');
  return (value * AREA_IN_SQUARE_METRES[from]) / AREA_IN_SQUARE_METRES[to];
}

/** Converts a volume between two units of volume. */
export function convertVolume(value: number, from: VolumeUnit, to: VolumeUnit): number {
  assertKnownUnit(from, VOLUME_IN_CUBIC_METRES, 'volume');
  assertKnownUnit(to, VOLUME_IN_CUBIC_METRES, 'volume');
  return (value * VOLUME_IN_CUBIC_METRES[from]) / VOLUME_IN_CUBIC_METRES[to];
}

/** Converts an angle between degrees and radians. */
export function convertAngle(value: number, from: AngleUnit, to: AngleUnit): number {
  if (from !== 'degree' && from !== 'radian') {
    throw new EngineError('INVALID_ARGUMENT', `unknown angle unit: ${from}`);
  }
  if (to !== 'degree' && to !== 'radian') {
    throw new EngineError('INVALID_ARGUMENT', `unknown angle unit: ${to}`);
  }
  if (from === to) {
    return value;
  }
  return from === 'degree' ? (value * Math.PI) / 180 : (value * 180) / Math.PI;
}

/** The area unit that matches a length unit, for reporting a surface area. */
export function areaUnitOf(unit: LengthUnit): AreaUnit {
  const table: Record<LengthUnit, AreaUnit> = {
    millimetre: 'squareMillimetre',
    centimetre: 'squareCentimetre',
    metre: 'squareMetre',
    kilometre: 'squareMetre',
    inch: 'squareInch',
    foot: 'squareFoot',
  };
  return table[unit];
}

/** The volume unit that matches a length unit, for reporting a volume. */
export function volumeUnitOf(unit: LengthUnit): VolumeUnit {
  const table: Record<LengthUnit, VolumeUnit> = {
    millimetre: 'cubicMillimetre',
    centimetre: 'cubicCentimetre',
    metre: 'cubicMetre',
    kilometre: 'cubicMetre',
    inch: 'cubicInch',
    foot: 'cubicFoot',
  };
  return table[unit];
}
