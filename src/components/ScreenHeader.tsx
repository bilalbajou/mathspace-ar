import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useTheme } from '../theme';
import { ArrowLeft } from './icons';
import { IconButton } from './IconButton';
import { Text } from './Text';

export interface ScreenHeaderProps {
  label: string;
  onBack?: () => void;
  backLabel?: string;
  right?: ReactNode;
}

/** The top line of a pushed screen: a way back, a section label, one action. */
export function ScreenHeader({ label, onBack, backLabel = 'Back', right }: ScreenHeaderProps) {
  const theme = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.xxs,
        minHeight: theme.layout.iconButtonSize,
      }}
    >
      {onBack ? (
        <IconButton accessibilityLabel={backLabel} onPress={onBack}>
          <ArrowLeft size={20} color={theme.colors.ink} strokeWidth={1.5} />
        </IconButton>
      ) : null}
      <Text variant="label" tone="muted" style={{ flex: 1 }}>
        {label}
      </Text>
      {right}
    </View>
  );
}
