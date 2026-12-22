import type { TextStyle } from 'react-native';

/** Loaded in app/_layout.tsx through @expo-google-fonts/inter. */
export const fontFamily = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
} as const;

export type TextVariant =
  | 'display'
  | 'title'
  | 'heading'
  | 'body'
  | 'bodyStrong'
  | 'label'
  | 'caption';

/**
 * An editorial scale: one display size for the hero, then tight, quiet sizes.
 * Tracking opens up on small caps and closes on large text.
 */
export const typeScale: Record<TextVariant, TextStyle> = {
  display: { fontFamily: fontFamily.semibold, fontSize: 40, lineHeight: 45, letterSpacing: -1.2 },
  title: { fontFamily: fontFamily.semibold, fontSize: 26, lineHeight: 32, letterSpacing: -0.6 },
  heading: { fontFamily: fontFamily.semibold, fontSize: 17, lineHeight: 23, letterSpacing: -0.2 },
  body: { fontFamily: fontFamily.regular, fontSize: 15, lineHeight: 23 },
  bodyStrong: { fontFamily: fontFamily.medium, fontSize: 15, lineHeight: 23 },
  label: {
    fontFamily: fontFamily.medium,
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  caption: { fontFamily: fontFamily.regular, fontSize: 12.5, lineHeight: 18, letterSpacing: 0.1 },
};
