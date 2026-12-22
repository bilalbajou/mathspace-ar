/** Spacing, radii and layout constants. Values are points, not pixels. */
export const spacing = {
  none: 0,
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 44,
  xxxl: 64,
} as const;

export const radii = {
  none: 0,
  xs: 2,
  sm: 4,
  md: 8,
  pill: 999,
} as const;

export const layout = {
  /** Reading width on tablets and web. */
  contentMaxWidth: 560,
  screenPadding: spacing.lg,
  controlHeight: 48,
  iconButtonSize: 44,
} as const;

export type SpacingName = keyof typeof spacing;
