import { ActivityIndicator, View } from 'react-native';
import { useTheme } from '../theme';
import { Text } from './Text';

export interface LoadingStateProps {
  label?: string;
}

export function LoadingState({ label = 'Loading' }: LoadingStateProps) {
  const theme = useTheme();
  return (
    <View
      style={{ paddingVertical: theme.spacing.xl, alignItems: 'center', gap: theme.spacing.sm }}
      accessibilityRole="progressbar"
      accessibilityLabel={label}
    >
      <ActivityIndicator size="small" color={theme.colors.accent} />
      <Text variant="caption" tone="muted">
        {label}
      </Text>
    </View>
  );
}
