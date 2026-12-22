import { useState, type ReactElement } from 'react';
import { Pressable, View } from 'react-native';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenContainer } from '../components/ScreenContainer';
import { Surface } from '../components/Surface';
import { Text } from '../components/Text';
import { Scan } from '../components/icons';
import { useTheme } from '../theme';
import { AR_UNAVAILABLE_DETAIL, describeViroLoadFailure } from './status';
import type { ARStageProps } from './types';
import { loadViroModule, type ViroModule } from './viroModule';

declare const require: (id: string) => unknown;

type Stage =
  | { status: 'ready'; viro: ViroModule; scene: () => ReactElement }
  | { status: 'unavailable'; reason: string };

/**
 * Loads the AR pieces only when the screen actually opens: ViroReact first,
 * then the scene, which calls `ViroMaterials.createMaterials` as soon as it is
 * evaluated. Both are allowed to fail; a build without the native module ends
 * in the honest panel below instead of a crash at import time.
 */
function loadStage(): Stage {
  const viro = loadViroModule();
  if (viro.status === 'unavailable') {
    return { status: 'unavailable', reason: viro.reason };
  }
  try {
    const { PolyhedronScene } = require('./scenes/PolyhedronScene') as {
      PolyhedronScene: () => ReactElement;
    };
    return { status: 'ready', viro: viro.module, scene: PolyhedronScene };
  } catch (error) {
    return { status: 'unavailable', reason: describeViroLoadFailure(error) };
  }
}

/** Android AR stage: ARCore session, camera feed, and the engine's geometry. */
export function ARStage({ onExit }: ARStageProps) {
  const theme = useTheme();
  const [stage] = useState<Stage>(loadStage);

  if (stage.status === 'unavailable') {
    return <ARUnavailable reason={stage.reason} onExit={onExit} />;
  }

  const { ViroARSceneNavigator } = stage.viro;

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.ink }}>
      <ViroARSceneNavigator autofocus initialScene={{ scene: stage.scene }} style={{ flex: 1 }} />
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

/** Shown when this build has no native ViroReact module. */
function ARUnavailable({ reason, onExit }: { reason: string; onExit: () => void }) {
  const theme = useTheme();

  return (
    <ScreenContainer scroll={false}>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Surface>
          <Scan size={26} color={theme.colors.ink} strokeWidth={1.4} />
          <Text variant="title" style={{ marginTop: theme.spacing.md }}>
            AR needs a development build
          </Text>
          <Text variant="body" tone="muted" style={{ marginTop: theme.spacing.sm }}>
            {AR_UNAVAILABLE_DETAIL}
          </Text>
          <Text variant="caption" tone="faint" style={{ marginTop: theme.spacing.sm }}>
            {reason}
          </Text>
          <View style={{ marginTop: theme.spacing.lg }}>
            <PrimaryButton label="Back to the module" onPress={onExit} />
          </View>
        </Surface>
      </View>
    </ScreenContainer>
  );
}
