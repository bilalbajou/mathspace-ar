import { Modal, Pressable, View } from 'react-native';
import { useTheme } from '../theme';
import { PrimaryButton } from './PrimaryButton';
import { SecondaryButton } from './SecondaryButton';
import { Text } from './Text';

export interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * A confirmation that works on Android and in the browser. React Native's
 * Alert has no web implementation, and a reset button must never look dead.
 */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const theme = useTheme();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={cancelLabel}
        onPress={onCancel}
        style={{ flex: 1, backgroundColor: theme.colors.scrim, justifyContent: 'center' }}
      >
        <Pressable
          onPress={(event) => event.stopPropagation()}
          style={{
            marginHorizontal: theme.spacing.lg,
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.border,
            borderRadius: theme.radii.sm,
            padding: theme.spacing.lg,
          }}
        >
          <Text variant="heading">{title}</Text>
          <Text variant="body" tone="muted" style={{ marginTop: theme.spacing.xs }}>
            {message}
          </Text>
          <View style={{ marginTop: theme.spacing.lg, gap: theme.spacing.xs }}>
            <PrimaryButton label={confirmLabel} onPress={onConfirm} />
            <SecondaryButton label={cancelLabel} onPress={onCancel} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
