import type { ReactNode } from 'react';
import { Pressable } from 'react-native';
import { useTheme } from '../theme';

export interface IconButtonProps {
  onPress: () => void;
  accessibilityLabel: string;
  children: ReactNode;
}

export function IconButton({ onPress, accessibilityLabel, children }: IconButtonProps) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => ({
        width: theme.layout.iconButtonSize,
        height: theme.layout.iconButtonSize,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: theme.radii.pill,
        opacity: pressed ? 0.55 : 1,
      })}
    >
      {children}
    </Pressable>
  );
}
