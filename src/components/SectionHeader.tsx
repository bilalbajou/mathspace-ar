import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { useTheme } from '../theme';
import { Text } from './Text';

export interface SectionHeaderProps {
  label: string;
  /** A real action, never decoration. */
  actionLabel?: string;
  onAction?: () => void;
  trailing?: ReactNode;
}

export function SectionHeader({ label, actionLabel, onAction, trailing }: SectionHeaderProps) {
  const theme = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: theme.spacing.sm,
        gap: theme.spacing.sm,
      }}
    >
      <Text variant="label" tone="muted">
        {label}
      </Text>
      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          onPress={onAction}
          hitSlop={8}
          style={({ pressed }) => ({ opacity: pressed ? 0.55 : 1 })}
        >
          <Text variant="caption" tone="accent">
            {actionLabel}
          </Text>
        </Pressable>
      ) : (
        trailing
      )}
    </View>
  );
}
