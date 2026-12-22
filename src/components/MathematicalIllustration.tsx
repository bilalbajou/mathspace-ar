import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import {
  fitPoints,
  getPolyhedron,
  pathFromEdges,
  pathFromPoints,
  projectAll,
  sampleFunction,
  sineWave,
  type PolyhedronId,
} from '../engine';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useTheme } from '../theme';

export type IllustrationVariant = 'polyhedron' | 'curve' | 'vectors' | 'transform' | 'grid';

export interface MathematicalIllustrationProps {
  variant: IllustrationVariant;
  height?: number;
  /** Drawing width in points. Set it when the figure is not full width. */
  width?: number;
  showGuides?: boolean;
  /** Slowly turns the solid. Off for reduced motion. */
  spin?: boolean;
  solid?: PolyhedronId;
}

const VIEW_WIDTH = 320;

/**
 * The app's illustration language: every figure is drawn from the maths engine,
 * so a picture and the numbers behind it can never disagree. Proportions are
 * relative to the box, so the same figure works at 64 points and at 320.
 */
export function MathematicalIllustration({
  variant,
  height = 160,
  width = VIEW_WIDTH,
  showGuides = true,
  spin = false,
  solid = 'icosahedron',
}: MathematicalIllustrationProps) {
  const reducedMotion = useReducedMotion();
  const angle = useSpin(spin && !reducedMotion);

  return (
    <View style={{ height }}>
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        {variant === 'polyhedron' ? (
          <PolyhedronFigure width={width} height={height} solid={solid} angle={angle} showGuides={showGuides} />
        ) : null}
        {variant === 'curve' ? (
          <CurveFigure width={width} height={height} showGuides={showGuides} />
        ) : null}
        {variant === 'vectors' ? (
          <VectorsFigure width={width} height={height} showGuides={showGuides} />
        ) : null}
        {variant === 'transform' ? (
          <TransformFigure width={width} height={height} showGuides={showGuides} />
        ) : null}
        {variant === 'grid' ? (
          <GridFigure width={width} height={height} showGuides={showGuides} />
        ) : null}
      </Svg>
    </View>
  );
}

/** A slow turn, stepped rather than smooth so a cheap phone keeps up. */
function useSpin(active: boolean): number {
  const [angle, setAngle] = useState(0);

  useEffect(() => {
    if (!active) {
      return;
    }
    let frame = 0;
    let last = 0;
    const tick = (time: number) => {
      if (time - last >= 48) {
        last = time;
        setAngle((value) => (value + 0.03) % (Math.PI * 2));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active]);

  return angle;
}

interface FigureProps {
  width: number;
  height: number;
  showGuides: boolean;
}

function PolyhedronFigure({
  width,
  height,
  solid,
  angle,
  showGuides,
}: FigureProps & { solid: PolyhedronId; angle: number }) {
  const theme = useTheme();
  const polyhedron = getPolyhedron(solid);
  const points = fitPoints(projectAll(polyhedron.vertices, { yaw: 0.6 + angle, pitch: 0.34 }), {
    width,
    height,
    padding: Math.min(width, height) * 0.14,
  });

  return (
    <>
      {showGuides && height > 90 ? (
        <Line
          x1={width * 0.06}
          y1={height - 14}
          x2={width * 0.94}
          y2={height - 14}
          stroke={theme.colors.border}
          strokeWidth={1}
        />
      ) : null}
      <Path d={pathFromEdges(points, polyhedron.edges)} stroke={theme.colors.ink} strokeWidth={1.1} fill="none" />
      {points.map((point, index) => (
        <Circle key={index} cx={point.x} cy={point.y} r={1.8} fill={theme.colors.sage} />
      ))}
    </>
  );
}

function CurveFigure({ width, height, showGuides }: FigureProps) {
  const theme = useTheme();
  const from = -Math.PI * 2;
  const to = Math.PI * 2;
  const samples = sampleFunction(sineWave, { from, to, samples: 121 });
  const midY = height / 2;
  const amplitude = height * 0.3;
  const inset = width * 0.08;
  const points = samples.map((sample) => ({
    x: ((sample.x - from) / (to - from)) * (width - inset * 2) + inset,
    y: midY - sample.y * amplitude,
  }));

  const peak = points.reduce((best, point) => (point.y < best.y ? point : best), points[0]);
  const trough = points.reduce((best, point) => (point.y > best.y ? point : best), points[0]);

  return (
    <>
      {showGuides ? (
        <>
          <Line x1={inset} y1={midY} x2={width - inset} y2={midY} stroke={theme.colors.border} strokeWidth={1} />
          <Line x1={width / 2} y1={height * 0.1} x2={width / 2} y2={height * 0.9} stroke={theme.colors.border} strokeWidth={1} />
        </>
      ) : null}
      <Path d={pathFromPoints(points)} stroke={theme.colors.accent} strokeWidth={1.6} fill="none" />
      <Circle cx={peak.x} cy={peak.y} r={2.4} fill={theme.colors.sand} />
      <Circle cx={trough.x} cy={trough.y} r={2.4} fill={theme.colors.sand} />
    </>
  );
}

function VectorsFigure({ width, height, showGuides }: FigureProps) {
  const theme = useTheme();
  const origin = { x: width * 0.2, y: height * 0.82 };
  const a = { x: width * 0.44, y: -height * 0.2 };
  const b = { x: width * 0.18, y: -height * 0.52 };
  const sum = { x: a.x + b.x, y: a.y + b.y };

  const tipA = { x: origin.x + a.x, y: origin.y + a.y };
  const tipB = { x: origin.x + b.x, y: origin.y + b.y };
  const tipSum = { x: origin.x + sum.x, y: origin.y + sum.y };

  return (
    <>
      {showGuides ? (
        <>
          <Line x1={width * 0.08} y1={origin.y} x2={width * 0.92} y2={origin.y} stroke={theme.colors.border} strokeWidth={1} />
          <Line x1={origin.x} y1={height * 0.1} x2={origin.x} y2={height * 0.94} stroke={theme.colors.border} strokeWidth={1} />
        </>
      ) : null}
      <Line x1={tipA.x} y1={tipA.y} x2={tipSum.x} y2={tipSum.y} stroke={theme.colors.borderStrong} strokeWidth={1} strokeDasharray="3 4" />
      <Line x1={tipB.x} y1={tipB.y} x2={tipSum.x} y2={tipSum.y} stroke={theme.colors.borderStrong} strokeWidth={1} strokeDasharray="3 4" />
      <Line x1={origin.x} y1={origin.y} x2={tipA.x} y2={tipA.y} stroke={theme.colors.accent} strokeWidth={1.8} />
      <Line x1={origin.x} y1={origin.y} x2={tipB.x} y2={tipB.y} stroke={theme.colors.sage} strokeWidth={1.8} />
      <Line x1={origin.x} y1={origin.y} x2={tipSum.x} y2={tipSum.y} stroke={theme.colors.ink} strokeWidth={1.8} />
      <Circle cx={origin.x} cy={origin.y} r={2.4} fill={theme.colors.ink} />
      <Circle cx={tipSum.x} cy={tipSum.y} r={2.4} fill={theme.colors.ink} />
    </>
  );
}

function TransformFigure({ width, height, showGuides }: FigureProps) {
  const theme = useTheme();
  const centre = { x: width / 2, y: height / 2 };
  const size = Math.min(width, height) * 0.26;
  const turn = Math.PI / 6;

  const square = [
    { x: -size, y: -size },
    { x: size, y: -size },
    { x: size, y: size },
    { x: -size, y: size },
  ];
  const rotated = square.map((point) => ({
    x: point.x * Math.cos(turn) - point.y * Math.sin(turn),
    y: point.x * Math.sin(turn) + point.y * Math.cos(turn),
  }));
  const place = (point: { x: number; y: number }) => ({ x: centre.x + point.x, y: centre.y + point.y });

  return (
    <>
      {showGuides ? <Circle cx={centre.x} cy={centre.y} r={2} fill={theme.colors.inkFaint} /> : null}
      <Path d={pathFromPoints(square.map(place), true)} stroke={theme.colors.borderStrong} strokeWidth={1.2} fill="none" />
      <Path d={pathFromPoints(rotated.map(place), true)} stroke={theme.colors.accent} strokeWidth={1.8} fill="none" />
      {rotated.map((point, index) => (
        <Circle key={index} cx={place(point).x} cy={place(point).y} r={2} fill={theme.colors.sage} />
      ))}
    </>
  );
}

function GridFigure({ width, height, showGuides }: FigureProps) {
  const theme = useTheme();
  const centre = { x: width / 2, y: height / 2 };
  const radius = Math.min(width, height) * 0.34;
  const step = Math.max(9, Math.min(width, height) / 7);
  const dots: { x: number; y: number }[] = [];
  for (let x = centre.x % step; x < width; x += step) {
    for (let y = centre.y % step; y < height; y += step) {
      dots.push({ x, y });
    }
  }

  return (
    <>
      {dots.map((dot, index) => (
        <Circle key={index} cx={dot.x} cy={dot.y} r={0.9} fill={theme.colors.border} />
      ))}
      {showGuides ? (
        <>
          <Line x1={centre.x - radius} y1={centre.y} x2={centre.x + radius} y2={centre.y} stroke={theme.colors.borderStrong} strokeWidth={1} />
          <Line x1={centre.x} y1={centre.y - radius} x2={centre.x} y2={centre.y + radius} stroke={theme.colors.borderStrong} strokeWidth={1} />
        </>
      ) : null}
      <Circle cx={centre.x} cy={centre.y} r={radius} stroke={theme.colors.accent} strokeWidth={1.6} fill="none" />
      <Line
        x1={centre.x}
        y1={centre.y}
        x2={centre.x + radius * Math.cos(-Math.PI / 6)}
        y2={centre.y + radius * Math.sin(-Math.PI / 6)}
        stroke={theme.colors.sage}
        strokeWidth={1.6}
      />
      <Circle cx={centre.x} cy={centre.y} r={2.2} fill={theme.colors.ink} />
    </>
  );
}
