import { ViroARSceneNavigator } from '@reactvision/react-viro';
import { Pressable, View } from 'react-native';
import { Text } from '../components/Text';
import { useTheme } from '../theme';
import { PolyhedronScene } from './scenes/PolyhedronScene';
import type { ARStageProps } from './types';

const INITIAL_SCENE = { scene: PolyhedronScene };

/** Android AR stage: ARCore session, camera feed, and the engine's geometry. */
export function ARStage({ onExit }: ARStageProps) {
  const theme = useTheme();

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.ink }}>
      <ViroARSceneNavigator autofocus initialScene={INITIAL_SCENE} style={{ flex: 1 }} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Leave the AR view"
        onPress={onExit}
        style={{
          position: 'absolute',
          top: theme.spacing.xxl,
          left: theme.layout.screenPadding,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.xs,
          borderRadius: theme.radii.sm,
          backgroundColor: 'rgba(48, 59, 66, 0.72)',
        }}
      >
        <Text variant="bodyStrong" tone="onInk">
          Close
        </Text>
      </Pressable>
    </View>
  );
}
