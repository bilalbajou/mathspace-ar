import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { PanResponder, StyleSheet, Switch, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { Chip } from '../../src/components/Chip';
import { IconButton } from '../../src/components/IconButton';
import { MathematicalIllustration } from '../../src/components/MathematicalIllustration';
import { SecondaryButton } from '../../src/components/SecondaryButton';
import { Text } from '../../src/components/Text';
import { RotateCcw, X } from '../../src/components/icons';
import { POLYHEDRON_IDS, getPolyhedron, fitPoints, pathFromEdges, projectAll, type PolyhedronId } from '../../src/engine';
import { SOLIDS } from '../../src/features/geometry/solids';
import { useReducedMotion } from '../../src/hooks/useReducedMotion';
import { useTheme } from '../../src/theme';

const SIZE = 320;
const MAX_PITCH = 1.25;

function isSolidId(value: string): value is PolyhedronId {
  return (POLYHEDRON_IDS as string[]).includes(value);
}

export default function Viewer3DScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { scene } = useLocalSearchParams<{ scene: string }>();
  const reducedMotion = useReducedMotion();

  const solid: PolyhedronId = isSolidId(scene ?? '') ? (scene as PolyhedronId) : 'icosahedron';
  const isSolid = isSolidId(scene ?? '');
  const [orientation, setOrientation] = useState({ yaw: 0.6, pitch: 0.34 });
  const [autoRotate, setAutoRotate] = useState(!reducedMotion);

  const orientationRef = useRef(orientation);
  orientationRef.current = orientation;
  const startRef = useRef(orientation);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        startRef.current = orientationRef.current;
      },
      onPanResponderMove: (_event, gesture) => {
        setOrientation({
          yaw: startRef.current.yaw + gesture.dx * 0.012,
          pitch: Math.min(Math.max(startRef.current.pitch - gesture.dy * 0.01, -MAX_PITCH), MAX_PITCH),
        });
      },
    }),
  ).current;

  useEffect(() => {
    if (!autoRotate || !isSolid) {
      return;
    }
    let frame = 0;
    let last = 0;
    const tick = (time: number) => {
      if (time - last >= 48) {
        last = time;
        setOrientation((current) => ({ ...current, yaw: current.yaw + 0.02 }));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [autoRotate, isSolid]);

  const polyhedron = getPolyhedron(solid);
  const points = fitPoints(projectAll(polyhedron.vertices, orientation), {
    width: SIZE,
    height: SIZE,
    padding: 46,
  });

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.xxs,
          paddingTop: theme.spacing.xl,
          paddingHorizontal: theme.spacing.md,
        }}
      >
        <IconButton accessibilityLabel="Close the 3D viewer" onPress={() => router.back()}>
          <X size={20} color={theme.colors.ink} strokeWidth={1.5} />
        </IconButton>
        <Text variant="label" tone="muted" style={{ flex: 1 }}>
          {isSolid ? polyhedron.name : '3D preview'}
        </Text>
        <IconButton
          accessibilityLabel="Reset the view"
          onPress={() => setOrientation({ yaw: 0.6, pitch: 0.34 })}
        >
          <RotateCcw size={18} color={theme.colors.ink} strokeWidth={1.5} />
        </IconButton>
      </View>

      <View
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
        {...(isSolid ? panResponder.panHandlers : {})}
      >
        {isSolid ? (
          <Svg width="100%" height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
            <Line
              x1={24}
              y1={SIZE - 28}
              x2={SIZE - 24}
              y2={SIZE - 28}
              stroke={theme.colors.border}
              strokeWidth={1}
            />
            <Path
              d={pathFromEdges(points, polyhedron.edges)}
              stroke={theme.colors.ink}
              strokeWidth={1.2}
              fill="none"
            />
            {points.map((point, index) => (
              <Circle key={index} cx={point.x} cy={point.y} r={2.2} fill={theme.colors.sage} />
            ))}
          </Svg>
        ) : (
          <MathematicalIllustration
            variant={
              scene === 'curve' || scene === 'vectors' || scene === 'transform' ? scene : 'grid'
            }
            height={240}
          />
        )}
      </View>

      <View style={{ paddingHorizontal: theme.spacing.lg, paddingBottom: theme.spacing.xl, gap: theme.spacing.md }}>
        {isSolid ? (
          <>
            <Text variant="caption" tone="faint" align="center">
              {`Drag to turn · ${polyhedron.vertices.length} vertices · ${polyhedron.edges.length} edges · ${polyhedron.faceCount} faces`}
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.xs, justifyContent: 'center' }}>
              {SOLIDS.map((candidate) => (
                <Chip
                  key={candidate.id}
                  label={candidate.name}
                  selected={candidate.id === solid}
                  onPress={() =>
                    router.setParams({ scene: candidate.id })
                  }
                />
              ))}
            </View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderTopWidth: StyleSheet.hairlineWidth,
                borderTopColor: theme.colors.border,
                paddingTop: theme.spacing.md,
              }}
            >
              <Text variant="body">Turn on its own</Text>
              <Switch
                value={autoRotate}
                onValueChange={setAutoRotate}
                accessibilityLabel="Turn the solid on its own"
                trackColor={{ false: theme.colors.borderStrong, true: theme.colors.sage }}
                thumbColor={theme.colors.surface}
              />
            </View>
          </>
        ) : (
          <>
            <Text variant="caption" tone="faint" align="center">
              This figure is a preview of the module. The interactive scene arrives with its AR
              work; the solids are turnable today.
            </Text>
            <SecondaryButton
              label="Turn a solid instead"
              onPress={() => router.setParams({ scene: 'icosahedron' })}
            />
          </>
        )}
      </View>
    </View>
  );
}
