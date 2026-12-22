import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Text } from '../../components/Text';
import { fitPoints, getPolyhedron, pathFromEdges, projectAll } from '../../engine';
import { useTheme } from '../../theme';

const WIDTH = 320;
const HEIGHT = 176;

export interface FigurePanelProps {
  showGuides?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** The hero figure: a real icosahedron, projected by the math engine. */
export function FigurePanel({ showGuides = true, style }: FigurePanelProps) {
  const theme = useTheme();
  const polyhedron = getPolyhedron('icosahedron');
  const projected = fitPoints(projectAll(polyhedron.vertices), {
    width: WIDTH,
    height: HEIGHT,
    padding: 22,
  });
  const edges = pathFromEdges(projected, polyhedron.edges);

  return (
    <View
      style={[
        {
          backgroundColor: theme.colors.surface,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.sm,
          paddingTop: theme.spacing.md,
        },
        style,
      ]}
    >
      <Svg width="100%" height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        {showGuides ? (
          <>
            <Path d={`M16 ${HEIGHT - 24}H${WIDTH - 16}`} stroke={theme.colors.border} strokeWidth={1} />
            <Path
              d={`M16 ${HEIGHT / 2}H${WIDTH - 16}`}
              stroke={theme.colors.border}
              strokeWidth={1}
              strokeDasharray="1 6"
            />
          </>
        ) : null}
        <Path d={edges} stroke={theme.colors.ink} strokeWidth={1.1} fill="none" />
        {projected.map((point, index) => (
          <Circle key={index} cx={point.x} cy={point.y} r={1.9} fill={theme.colors.sage} />
        ))}
      </Svg>
      <Text
        variant="caption"
        tone="muted"
        style={{ paddingHorizontal: theme.spacing.lg, paddingBottom: theme.spacing.md }}
      >
        {`Figure 1 — ${polyhedron.name}, ${polyhedron.vertices.length} vertices, ${polyhedron.edges.length} edges.`}
      </Text>
    </View>
  );
}
