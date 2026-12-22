import { View } from 'react-native';
import { useTheme } from '../theme';
import { Text } from './Text';

export interface ProgressIndicatorProps {
  /** 0 to 1. Values outside the range are clamped. */
  value: number;
  label?: string;
  detail?: string;
  tone?: 'accent' | 'sage' | 'sand' | 'ink';
  thickness?: number;
}

/** A hairline track with a filled portion. The only progress affordance. */
export function ProgressIndicator({
  value,
  label,
  detail,
  tone = 'accent',
  thickness = 3,
}: ProgressIndicatorProps) {
  const theme = useTheme();
  const ratio = Number.isFinite(value) ? Math.min(Math.max(value, 0), 1) : 0;
  const fill = {
    accent: theme.colors.accent,
    sage: theme.colors.sage,
    sand: theme.colors.sand,
    ink: theme.colors.ink,
  }[tone];

  return (
    <View>
      {label || detail ? (
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            marginBottom: theme.spacing.xxs,
            gap: theme.spacing.sm,
          }}
        >
          {label ? <Text variant="caption">{label}</Text> : <View />}
          {detail ? (
            <Text variant="caption" tone="faint">
              {detail}
            </Text>
          ) : null}
        </View>
      ) : null}
      <View
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: 100, now: Math.round(ratio * 100) }}
        style={{ height: thickness, backgroundColor: theme.colors.border, borderRadius: thickness }}
      >
        <View
          style={{
            width: `${ratio * 100}%`,
            height: thickness,
            backgroundColor: fill,
            borderRadius: thickness,
          }}
        />
      </View>
    </View>
  );
}
