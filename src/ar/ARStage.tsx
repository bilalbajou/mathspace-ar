import { View } from 'react-native';
import { Button } from '../components/Button';
import { Surface } from '../components/Surface';
import { Text } from '../components/Text';
import { ARIcon } from '../components/icons';
import { useTheme } from '../theme';
import type { ARStageProps } from './types';

/**
 * Non-Android fallback. The Android build swaps this file for
 * ARStage.android.tsx, which mounts a ViroReact AR scene instead.
 */
export function ARStage({ onExit }: ARStageProps) {
  const theme = useTheme();

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.colors.background,
        padding: theme.layout.screenPadding,
        justifyContent: 'center',
      }}
    >
      <Surface>
        <ARIcon size={26} />
        <Text variant="title" style={{ marginTop: theme.spacing.md }}>
          AR needs an Android phone
        </Text>
        <Text variant="body" tone="muted" style={{ marginTop: theme.spacing.sm }}>
          This build renders the AR scene through ARCore on Android. Everywhere else the app keeps its 3D
          previews, so the maths is still there.
        </Text>
        <Button
          label="Back to the module"
          variant="secondary"
          onPress={onExit}
          style={{ marginTop: theme.spacing.lg }}
        />
      </Surface>
    </View>
  );
}
