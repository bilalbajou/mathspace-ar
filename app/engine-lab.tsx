import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Line, Path } from 'react-native-svg';
import { Field } from '../src/components/Field';
import { ScreenContainer } from '../src/components/ScreenContainer';
import { ScreenHeader } from '../src/components/ScreenHeader';
import { SectionHeader } from '../src/components/SectionHeader';
import { Surface } from '../src/components/Surface';
import { Text } from '../src/components/Text';
import { algebra, functions, geometry, numeric, type Solid, type SolidId } from '../src/engine';
import { useTheme } from '../src/theme';

/**
 * A demonstration screen for the calculation engine.
 *
 * It calls the engine and prints what comes back; it holds no formula of its
 * own and has no connection to the AR stage. The palette is the project's own.
 */

interface DimensionField {
  readonly key: string;
  readonly label: string;
  readonly initial: string;
}

interface SolidEntry {
  readonly id: SolidId;
  readonly label: string;
  readonly fields: readonly DimensionField[];
}

const SOLIDS: readonly SolidEntry[] = [
  { id: 'cube', label: 'Cube', fields: [{ key: 'side', label: 'Edge (cm)', initial: '3' }] },
  { id: 'sphere', label: 'Sphere', fields: [{ key: 'radius', label: 'Radius (cm)', initial: '3' }] },
  {
    id: 'cylinder',
    label: 'Cylinder',
    fields: [
      { key: 'radius', label: 'Radius (cm)', initial: '2' },
      { key: 'height', label: 'Height (cm)', initial: '5' },
    ],
  },
  {
    id: 'cone',
    label: 'Cone',
    fields: [
      { key: 'radius', label: 'Radius (cm)', initial: '3' },
      { key: 'height', label: 'Height (cm)', initial: '4' },
    ],
  },
  {
    id: 'rectangularPrism',
    label: 'Rect. prism',
    fields: [
      { key: 'length', label: 'Length (cm)', initial: '2' },
      { key: 'width', label: 'Width (cm)', initial: '3' },
      { key: 'height', label: 'Height (cm)', initial: '4' },
    ],
  },
  {
    id: 'triangularPrism',
    label: 'Tri. prism',
    fields: [
      { key: 'sideA', label: 'Side a (cm)', initial: '3' },
      { key: 'sideB', label: 'Side b (cm)', initial: '4' },
      { key: 'sideC', label: 'Side c (cm)', initial: '5' },
      { key: 'length', label: 'Length (cm)', initial: '10' },
    ],
  },
  {
    id: 'pyramid',
    label: 'Pyramid',
    fields: [
      { key: 'baseLength', label: 'Base (cm)', initial: '6' },
      { key: 'baseWidth', label: 'Depth (cm)', initial: '6' },
      { key: 'height', label: 'Height (cm)', initial: '4' },
    ],
  },
];

function toNumber(value: string): number {
  return Number.parseFloat(value.replace(',', '.'));
}

function buildSolid(entry: SolidEntry, values: Record<string, string>): Solid {
  const read = (key: string): number => toNumber(values[key] ?? '');
  switch (entry.id) {
    case 'cube':
      return { id: 'cube', side: read('side') };
    case 'sphere':
      return { id: 'sphere', radius: read('radius') };
    case 'cylinder':
      return { id: 'cylinder', radius: read('radius'), height: read('height') };
    case 'cone':
      return { id: 'cone', radius: read('radius'), height: read('height') };
    case 'rectangularPrism':
      return { id: 'rectangularPrism', length: read('length'), width: read('width'), height: read('height') };
    case 'triangularPrism':
      return {
        id: 'triangularPrism',
        sideA: read('sideA'),
        sideB: read('sideB'),
        sideC: read('sideC'),
        length: read('length'),
      };
    case 'pyramid':
      return { id: 'pyramid', baseLength: read('baseLength'), baseWidth: read('baseWidth'), height: read('height') };
    default: {
      const unreachable: never = entry.id;
      return unreachable;
    }
  }
}

function formatNumber(value: number | null, unit: string): string {
  if (value === null) {
    return 'not applicable';
  }
  const rounded = numeric.roundTo(value, 2);
  return `${rounded.toLocaleString('en-US', { maximumFractionDigits: 2 })} ${unit}`.trim();
}

function plotPath(samples: readonly { x: number; y: number }[]): string {
  const width = 320;
  const height = 120;
  const xs = samples.map((point) => point.x);
  const ys = samples.map((point) => point.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const spanX = maxX - minX || 1;
  const spanY = maxY - minY || 1;
  return samples
    .map((point, index) => {
      const px = ((point.x - minX) / spanX) * width;
      const py = height - ((point.y - minY) / spanY) * height;
      return `${index === 0 ? 'M' : 'L'}${px.toFixed(2)} ${py.toFixed(2)}`;
    })
    .join(' ');
}

export default function EngineLabScreen() {
  const router = useRouter();
  const theme = useTheme();

  const [solidId, setSolidId] = useState<SolidId>('cube');
  const [values, setValues] = useState<Record<string, string>>({});
  const [expression, setExpression] = useState('2x^2 - 3x + 1');
  const [expressionX, setExpressionX] = useState('2');

  const entry = SOLIDS.find((item) => item.id === solidId) ?? SOLIDS[0];

  const dimensions = { ...Object.fromEntries(entry.fields.map((field) => [field.key, field.initial])), ...values };

  let metrics: ReturnType<typeof geometry.computeSolidMetrics> | null = null;
  let metricsError: string | null = null;
  try {
    metrics = geometry.computeSolidMetrics(buildSolid(entry, dimensions));
  } catch (error) {
    metricsError = error instanceof Error ? error.message : 'invalid dimensions';
  }

  const sampleFunction = functions.createQuadraticFunction(1, -2, 0);
  const curve = functions.evaluateFunctionTable(sampleFunction, -1.5, 3.5, 61);

  let expressionResult: string;
  try {
    const parsed = algebra.parseExpression(expression);
    const value = parsed.evaluate({ x: toNumber(expressionX) });
    expressionResult = `f(${expressionX}) = ${numeric.roundTo(value, 6)}`;
  } catch (error) {
    expressionResult = error instanceof Error ? error.message : 'invalid expression';
  }

  return (
    <ScreenContainer>
      <ScreenHeader label="Engine lab" onBack={() => router.back()} />

      <Text variant="title" style={{ marginTop: theme.spacing.sm }}>
        Calculations, checked
      </Text>
      <Text variant="body" tone="muted" style={{ marginTop: theme.spacing.xs }}>
        Every number below comes from src/engine. The screen holds no formula, and nothing here is
        connected to the AR stage.
      </Text>

      <View style={{ marginTop: theme.spacing.xl }}>
        <SectionHeader label="Solid" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.xs }}>
          {SOLIDS.map((solid) => {
            const selected = solid.id === solidId;
            return (
              <Pressable
                key={solid.id}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => {
                  setSolidId(solid.id);
                  setValues({});
                }}
                style={{
                  paddingVertical: theme.spacing.xs,
                  paddingHorizontal: theme.spacing.sm,
                  borderWidth: 1,
                  borderColor: selected ? theme.colors.accent : theme.colors.border,
                  backgroundColor: selected ? theme.colors.accentSurface : theme.colors.surface,
                  borderRadius: theme.radii.xs,
                }}
              >
                <Text variant="caption" tone={selected ? 'accent' : 'muted'}>
                  {solid.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={{ marginTop: theme.spacing.md, gap: theme.spacing.md }}>
          {entry.fields.map((field) => (
            <Field
              key={field.key}
              label={field.label}
              value={dimensions[field.key] ?? ''}
              onChangeText={(next) => setValues((current) => ({ ...current, [field.key]: next }))}
            />
          ))}
        </View>

        <Surface muted style={{ marginTop: theme.spacing.lg }}>
          {metricsError ? (
            <Text variant="body" tone="danger">
              {metricsError}
            </Text>
          ) : metrics ? (
            <View style={{ gap: theme.spacing.sm }}>
              {[
                ['Volume', formatNumber(metrics.volume, 'cm³')],
                ['Total surface', formatNumber(metrics.totalSurfaceArea, 'cm²')],
                ['Lateral surface', formatNumber(metrics.lateralSurfaceArea, 'cm²')],
                ['Base area', formatNumber(metrics.baseArea, 'cm²')],
                ['Base perimeter', formatNumber(metrics.basePerimeter, 'cm')],
              ].map(([label, value]) => (
                <View key={label} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text variant="caption" tone="muted">
                    {label}
                  </Text>
                  <Text variant="bodyStrong">{value}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </Surface>

        <Text variant="caption" tone="faint" style={{ marginTop: theme.spacing.sm }}>
          {geometry.SOLID_FORMULAS[entry.id].join('   ·   ')}
        </Text>
      </View>

      <View style={{ marginTop: theme.spacing.xxl }}>
        <SectionHeader label="Expression" />
        <Field label="Expression in x" value={expression} onChangeText={setExpression} />
        <View style={{ marginTop: theme.spacing.md }}>
          <Field label="x" value={expressionX} onChangeText={setExpressionX} />
        </View>
        <Text variant="bodyStrong" tone={expressionResult.startsWith('f(') ? 'default' : 'danger'} style={{ marginTop: theme.spacing.md }}>
          {expressionResult}
        </Text>
      </View>

      <View style={{ marginTop: theme.spacing.xxl, marginBottom: theme.spacing.xxl }}>
        <SectionHeader label="Curve of x² − 2x" />
        <Surface padded={false}>
          <View style={{ padding: theme.spacing.sm }}>
            <Svg width="100%" height={130} viewBox="0 0 320 120">
              <Line x1={0} y1={120} x2={320} y2={120} stroke={theme.colors.border} strokeWidth={1} />
              <Line x1={0} y1={0} x2={0} y2={120} stroke={theme.colors.border} strokeWidth={1} />
              <Path d={plotPath(curve)} stroke={theme.colors.accent} strokeWidth={2} fill="none" />
            </Svg>
          </View>
        </Surface>
        <Text variant="caption" tone="faint" style={{ marginTop: theme.spacing.sm }}>
          61 samples on [−1.5, 3.5], drawn from evaluateFunctionTable. Vertex at (1, −1).
        </Text>
      </View>
    </ScreenContainer>
  );
}
