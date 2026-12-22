import { useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';
import { Chip } from '../../src/components/Chip';
import { ErrorState } from '../../src/components/ErrorState';
import { Hairline } from '../../src/components/Hairline';
import { MathematicalIllustration } from '../../src/components/MathematicalIllustration';
import { PrimaryButton } from '../../src/components/PrimaryButton';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { SectionHeader } from '../../src/components/SectionHeader';
import { SecondaryButton } from '../../src/components/SecondaryButton';
import { Text } from '../../src/components/Text';
import { getSolid, SOLIDS } from '../../src/features/geometry/solids';
import { useTheme } from '../../src/theme';

export default function GeometryDetailScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { solid: solidId } = useLocalSearchParams<{ solid: string }>();
  const solid = getSolid(solidId ?? '');

  if (!solid) {
    return (
      <ScreenContainer>
        <ScreenHeader label="Solid" onBack={() => router.back()} />
        <View style={{ marginTop: theme.spacing.xl }}>
          <ErrorState
            title="Unknown solid"
            body="The five Platonic solids are the tetrahedron, the cube, the octahedron, the dodecahedron and the icosahedron."
            actionLabel="Open the icosahedron"
            onAction={() =>
              router.replace({ pathname: '/geometry/[solid]', params: { solid: 'icosahedron' } })
            }
          />
        </View>
      </ScreenContainer>
    );
  }

  const euler = solid.vertices - solid.edges + solid.faces;

  return (
    <ScreenContainer>
      <ScreenHeader label="Solid reference" onBack={() => router.back()} />

      <View style={{ marginTop: theme.spacing.sm }}>
        <Text variant="title">{solid.name}</Text>
        <Text variant="caption" tone="muted" style={{ marginTop: theme.spacing.xxs }}>
          {`Faces: regular ${solid.faceShape.toLowerCase()}s`}
        </Text>
      </View>

      <View
        style={{
          marginTop: theme.spacing.lg,
          borderWidth: 1,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.sm,
          backgroundColor: theme.colors.surface,
          paddingTop: theme.spacing.sm,
        }}
      >
        <MathematicalIllustration variant="polyhedron" solid={solid.id} height={200} spin />
      </View>

      <View style={{ marginTop: theme.spacing.xl }}>
        <SectionHeader label="Counts" />
        <Row label="Vertices (V)" value={`${solid.vertices}`} />
        <Hairline />
        <Row label="Edges (E)" value={`${solid.edges}`} />
        <Hairline />
        <Row label="Faces (F)" value={`${solid.faces}`} />
        <Hairline />
        <Row label="V − E + F" value={`${euler}${euler === 2 ? ' · holds' : ''}`} accent={euler === 2} />
        <Hairline />
      </View>

      <Text variant="body" tone="muted" style={{ marginTop: theme.spacing.lg }}>
        {solid.note}
      </Text>

      <View style={{ marginTop: theme.spacing.xl }}>
        <SectionHeader label="The five" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.xs }}>
          {SOLIDS.map((candidate) => (
            <Chip
              key={candidate.id}
              label={candidate.name}
              selected={candidate.id === solid.id}
              onPress={() =>
                router.setParams({ solid: candidate.id })
              }
            />
          ))}
        </View>
      </View>

      <View style={{ marginTop: theme.spacing.xl, gap: theme.spacing.sm, marginBottom: theme.spacing.lg }}>
        <PrimaryButton
          label="Turn it in 3D"
          onPress={() =>
            router.push({ pathname: '/viewer3d/[scene]', params: { scene: solid.id } })
          }
        />
        <SecondaryButton
          label="View in AR"
          onPress={() => router.push({ pathname: '/ar/[scene]', params: { scene: 'polyhedron' } })}
        />
      </View>
    </ScreenContainer>
  );
}

function Row({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  const theme = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'baseline',
        justifyContent: 'space-between',
        paddingVertical: theme.spacing.sm,
      }}
    >
      <Text variant="body">{label}</Text>
      <Text variant="bodyStrong" tone={accent ? 'sage' : 'default'}>
        {value}
      </Text>
    </View>
  );
}
