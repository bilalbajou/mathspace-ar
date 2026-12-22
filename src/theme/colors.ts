/**
 * Colour tokens for MathSpace AR.
 *
 * One light identity, taken from the design brief: warm paper, charcoal ink and
 * two muted accents. Everything else is derived from those eight colours, so a
 * screen never invents a new hue on its own.
 */
export const palette = {
  warmWhite: '#F8F9F7',
  white: '#FFFFFF',
  softBlue: '#7895AD',
  paleBlue: '#E8EEF2',
  sageGreen: '#8DAA9B',
  warmSand: '#D9BD91',
  charcoal: '#303B42',
  softGrey: '#849098',
} as const;

/** Neutrals derived from the palette. Tuned in one place. */
export const derived = {
  hairline: '#E3E7E4',
  hairlineStrong: '#CDD4D0',
  inkFaint: '#A9B2B6',
  terracotta: '#A0594A',
} as const;

export const colors = {
  background: palette.warmWhite,
  surface: palette.white,
  surfaceMuted: palette.paleBlue,
  border: derived.hairline,
  borderStrong: derived.hairlineStrong,
  ink: palette.charcoal,
  inkMuted: palette.softGrey,
  inkFaint: derived.inkFaint,
  accent: palette.softBlue,
  accentSurface: palette.paleBlue,
  sage: palette.sageGreen,
  sand: palette.warmSand,
  danger: derived.terracotta,
  onInk: palette.white,
} as const;

export type ColorName = keyof typeof colors;
