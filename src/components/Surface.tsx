import { StyleSheet, View, type ViewProps } from 'react-native';
import { useTheme } from '../theme';

export interface SurfaceProps extends ViewProps {
  /** Adds the standard interior padding. Turn off for full-bleed content. */
  padded?: boolean;
  /** Uses the pale blue wash instead of white. */
  muted?: boolean;
}

/** A quiet panel: one hairline border, no shadow. */
export function Surface({ padded = true, muted = false, style, ...rest }: SurfaceProps) {
  const theme = useTheme();
  return (
    <View
      {...rest}
      style={[
        {
          backgroundColor: muted ? theme.colors.surfaceMuted : theme.colors.surface,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.sm,
          padding: padded ? theme.spacing.lg : 0,
        },
        style,
      ]}
    />
  );
}
