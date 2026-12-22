import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme';
import { Text } from './Text';

export type TagTone = 'neutral' | 'accent' | 'sage' | 'sand';

export interface TagProps {
  label: string;
  tone?: TagTone;
}

/** A small bordered label. Used for module state, never for navigation. */
export function Tag({ label, tone = 'neutral' }: TagProps) {
  const theme = useTheme();
  const border = {
    neutral: theme.colors.borderStrong,
    accent: theme.colors.accent,
    sage: theme.colors.sage,
    sand: theme.colors.sand,
  }[tone];

  return (
    <View
      style={{
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: border,
        borderRadius: theme.radii.xs,
        paddingHorizontal: theme.spacing.xs,
        paddingVertical: 3,
      }}
    >
      <Text variant="label" tone="muted" style={{ fontSize: 9, letterSpacing: 1.2, lineHeight: 12 }}>
        {label}
      </Text>
    </View>
  );
}
