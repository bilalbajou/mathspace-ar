import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../theme';
import { Text } from './Text';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  icon,
  style,
  accessibilityHint,
}: ButtonProps) {
  const theme = useTheme();
  const inactive = disabled || loading;

  const background =
    variant === 'primary'
      ? theme.colors.ink
      : variant === 'secondary'
        ? theme.colors.surface
        : 'transparent';
  const border =
    variant === 'secondary' ? theme.colors.borderStrong : 'transparent';
  const textTone = variant === 'primary' ? 'onInk' : 'default';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      accessibilityHint={accessibilityHint}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        {
          minHeight: theme.layout.controlHeight,
          paddingHorizontal: theme.spacing.lg,
          borderRadius: theme.radii.sm,
          borderWidth: variant === 'secondary' ? 1 : 0,
          borderColor: border,
          backgroundColor: background,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: theme.spacing.xs,
          opacity: inactive ? 0.45 : pressed ? 0.72 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={variant === 'primary' ? theme.colors.onInk : theme.colors.ink} />
      ) : (
        <>
          {icon}
          <Text variant="bodyStrong" tone={textTone}>
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}
