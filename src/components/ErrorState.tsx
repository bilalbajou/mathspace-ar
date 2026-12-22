import { View } from 'react-native';
import { useTheme } from '../theme';
import { SecondaryButton } from './SecondaryButton';
import { Text } from './Text';

export interface ErrorStateProps {
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
}

/** A dead end always offers a way out of it. */
export function ErrorState({ title, body, actionLabel, onAction }: ErrorStateProps) {
  const theme = useTheme();
  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderRadius: theme.radii.sm,
        padding: theme.spacing.lg,
        backgroundColor: theme.colors.surface,
      }}
    >
      <Text variant="bodyStrong">{title}</Text>
      <Text variant="caption" tone="muted" style={{ marginTop: theme.spacing.xxs }}>
        {body}
      </Text>
      {actionLabel && onAction ? (
        <View style={{ marginTop: theme.spacing.md }}>
          <SecondaryButton label={actionLabel} onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}
