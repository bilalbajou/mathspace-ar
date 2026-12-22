import { StyleSheet, TextInput, View } from 'react-native';
import { useTheme } from '../theme';
import { Text } from './Text';

export interface FieldProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  hint?: string;
  error?: string | null;
  maxLength?: number;
  autoFocus?: boolean;
  onSubmitEditing?: () => void;
}

/** One editorial input: a label, a rule, and the value above it. */
export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  hint,
  error,
  maxLength,
  autoFocus,
  onSubmitEditing,
}: FieldProps) {
  const theme = useTheme();
  return (
    <View>
      <Text variant="label" tone="muted">
        {label}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.inkFaint}
        maxLength={maxLength}
        autoFocus={autoFocus}
        onSubmitEditing={onSubmitEditing}
        accessibilityLabel={label}
        style={{
          marginTop: theme.spacing.xs,
          paddingVertical: theme.spacing.xs,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: error ? theme.colors.danger : theme.colors.borderStrong,
          color: theme.colors.ink,
          fontFamily: theme.fontFamily.regular,
          fontSize: 19,
          lineHeight: 26,
        }}
      />
      {error ? (
        <Text variant="caption" tone="danger" style={{ marginTop: theme.spacing.xxs }}>
          {error}
        </Text>
      ) : hint ? (
        <Text variant="caption" tone="faint" style={{ marginTop: theme.spacing.xxs }}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
}
