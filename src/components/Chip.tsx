import { Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../theme';
import { Text } from './Text';

export interface ChipProps {
  label: string;
  selected?: boolean;
  onPress: () => void;
  disabled?: boolean;
}

/** A selectable label used for levels, subjects and filters. */
export function Chip({ label, selected = false, onPress, disabled = false }: ChipProps) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        paddingHorizontal: theme.spacing.sm,
        paddingVertical: 7,
        borderRadius: theme.radii.xs,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: selected ? theme.colors.ink : theme.colors.borderStrong,
        backgroundColor: selected ? theme.colors.ink : 'transparent',
        opacity: disabled ? 0.45 : pressed ? 0.7 : 1,
      })}
    >
      <Text variant="caption" tone={selected ? 'onInk' : 'muted'}>
        {label}
      </Text>
    </Pressable>
  );
}
