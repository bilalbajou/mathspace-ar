import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import {
  fitPoints,
  getPolyhedron,
  pathFromEdges,
  pathFromPoints,
  projectAll,
  rotate,
  sampleFunction,
  sineWave,
  vec3,
} from '../../engine';
import { useTheme } from '../../theme';
import type { LearningModule } from './modules';

const WIDTH = 320;
const HEIGHT = 200;

export interface ModuleFigureProps {
  module: LearningModule;
  showGuides: boolean;
}

/** A small, honest preview of what the module will visualise. */
export function ModuleFigure({ module, showGuides }: ModuleFigureProps) {
  const theme = useTheme();

  return (
    <View
      style={{
        backgroundColor: theme.colors.surface,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: theme.colors.border,
        borderRadius: theme.radii.sm,
        paddingVertical: theme.spacing.md,
      }}
    >
      <Svg width="100%" height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        {showGuides ? (
          <Path
            d={`M16 ${HEIGHT / 2}H${WIDTH - 16}M${WIDTH / 2} 16V${HEIGHT - 16}`}
            stroke={theme.colors.border}
            strokeWidth={1}
          />
        ) : null}
        {module.visual === 'polyhedron' ? <PolyhedronShape /> : null}
        {module.visual === 'curve' ? <CurveShape /> : null}
        {module.visual === 'vectors' ? <VectorShape /> : null}
        {module.visual === 'transform' ? <TransformShape /> : null}
      </Svg>
    </View>
  );
}

function PolyhedronShape() {
  const theme = useTheme();
  const solid = getPolyhedron('octahedron');
  const points = fitPoints(projectAll(solid.vertices), {
    width: WIDTH,
    height: HEIGHT,
    padding: 30,
  });
  return (
    <>
      <Path d={pathFromEdges(points, solid.edges)} stroke={theme.colors.ink} strokeWidth={1.1} fill="none" />
      {points.map((point, index) => (
        <Circle key={index} cx={point.x} cy={point.y} r={2} fill={theme.colors.sage} />
      ))}
    </>
  );
}

function CurveShape() {
  const theme = useTheme();
  const samples = sampleFunction(sineWave, { from: -Math.PI * 2, to: Math.PI * 2, samples: 96 });
  const points = fitPoints(samples, { width: WIDTH, height: HEIGHT, padding: 28 });
  return <Path d={pathFromPoints(points)} stroke={theme.colors.accent} strokeWidth={1.6} fill="none" />;
}

function VectorShape() {
  const theme = useTheme();
  const origin = { x: WIDTH / 2, y: HEIGHT / 2 };
  const arrows = [vec3(1, 0.6, 0), vec3(0.2, 1, 0.4), vec3(-0.7, 0.5, 0)];
  return (
    <>
      {arrows.map((vector, index) => {
        const tip = projectAll([vector])[0];
        return (
          <Path
            key={index}
            d={`M${origin.x} ${origin.y}L${origin.x + tip.x * 80} ${origin.y + tip.y * 80}`}
            stroke={index === 1 ? theme.colors.sage : theme.colors.accent}
            strokeWidth={1.6}
          />
        );
      })}
      <Circle cx={origin.x} cy={origin.y} r={2.4} fill={theme.colors.ink} />
    </>
  );
}

function TransformShape() {
  const theme = useTheme();
  const square = [vec3(-1, -1, 0), vec3(1, -1, 0), vec3(1, 1, 0), vec3(-1, 1, 0)];
  const rotated = square.map((point) => rotate(point, { z: Math.PI / 6 }));
  const flatten = (points: { x: number; y: number }[]) =>
    fitPoints(points, { width: WIDTH, height: HEIGHT, padding: 34 });
  const base = flatten(square.map((point) => ({ x: point.x, y: -point.y })));
  const turned = flatten(rotated.map((point) => ({ x: point.x, y: -point.y })));
  return (
    <>
      <Path d={pathFromPoints(base, true)} stroke={theme.colors.borderStrong} strokeWidth={1.2} fill="none" />
      <Path d={pathFromPoints(turned, true)} stroke={theme.colors.accent} strokeWidth={1.6} fill="none" />
    </>
  );
}
