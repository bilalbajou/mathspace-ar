import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useTheme } from '../theme';
import { Text } from './Text';

export interface SectionHeaderProps {
  label: string;
  trailing?: ReactNode;
}

export function SectionHeader({ label, trailing }: SectionHeaderProps) {
  const theme = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: theme.spacing.sm,
      }}
    >
      <Text variant="label" tone="muted">
        {label}
      </Text>
      {trailing}
    </View>
  );
}
