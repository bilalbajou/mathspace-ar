import { createContext, useContext, type ReactNode } from 'react';
import type { TextStyle } from 'react-native';
import { colors, derived, palette, type ColorName } from './colors';
import { layout, radii, spacing, type SpacingName } from './spacing';
import { fontFamily, typeScale, type TextVariant } from './typography';

export interface Theme {
  colors: typeof colors;
  palette: typeof palette;
  spacing: typeof spacing;
  radii: typeof radii;
  layout: typeof layout;
  fontFamily: typeof fontFamily;
  typeScale: Record<TextVariant, TextStyle>;
}

export const theme: Theme = { colors, palette, spacing, radii, layout, fontFamily, typeScale };

const ThemeContext = createContext<Theme>(theme);

/**
 * MathSpace AR ships a single light identity. The provider exists so screens
 * never import tokens directly and a second identity can be added later
 * without touching every component.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  return useContext(ThemeContext);
}

export { colors, derived, palette, spacing, radii, layout, fontFamily, typeScale };
export type { ColorName, SpacingName, TextVariant };
