import { View } from 'react-native';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenContainer } from '../components/ScreenContainer';
import { Surface } from '../components/Surface';
import { Text } from '../components/Text';
import { Scan } from '../components/icons';
import { useTheme } from '../theme';
import type { ARStageProps } from './types';

/**
 * Non-Android fallback. The Android build swaps this file for
 * ARStage.android.tsx, which mounts a ViroReact AR scene instead.
 */
export function ARStage({ onExit }: ARStageProps) {
  const theme = useTheme();

  return (
    <ScreenContainer scroll={false}>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Surface>
          <Scan size={26} color={theme.colors.ink} strokeWidth={1.4} />
          <Text variant="title" style={{ marginTop: theme.spacing.md }}>
            AR needs an Android phone
          </Text>
          <Text variant="body" tone="muted" style={{ marginTop: theme.spacing.sm }}>
            This build renders the AR scene through ARCore on Android. Everywhere else the app keeps
            its 3D previews, so the maths is still there.
          </Text>
          <View style={{ marginTop: theme.spacing.lg }}>
            <PrimaryButton label="Back to the module" onPress={onExit} />
          </View>
        </Surface>
      </View>
    </ScreenContainer>
  );
}
