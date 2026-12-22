import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useTheme } from '../theme';
import { Text } from './Text';

export interface EmptyStateProps {
  title: string;
  body: string;
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
}

/** Shown when there is honestly nothing yet, with the next step attached. */
export function EmptyState({ title, body, icon, actionLabel, onAction }: EmptyStateProps) {
  const theme = useTheme();
  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderStyle: 'dashed',
        borderRadius: theme.radii.sm,
        padding: theme.spacing.lg,
      }}
    >
      {icon ? <View style={{ marginBottom: theme.spacing.sm }}>{icon}</View> : null}
      <Text variant="bodyStrong">{title}</Text>
      <Text variant="caption" tone="muted" style={{ marginTop: theme.spacing.xxs }}>
        {body}
      </Text>
      {actionLabel && onAction ? (
        <View style={{ marginTop: theme.spacing.md }}>
          <Text variant="caption" tone="accent" onPress={onAction} accessibilityRole="button">
            {actionLabel}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
