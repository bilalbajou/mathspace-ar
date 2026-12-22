import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { Hairline } from '../src/components/Hairline';
import { IconButton } from '../src/components/IconButton';
import { Screen } from '../src/components/Screen';
import { SectionHeader } from '../src/components/SectionHeader';
import { Tag } from '../src/components/Tag';
import { Text } from '../src/components/Text';
import { SettingsIcon } from '../src/components/icons';
import { APP } from '../src/constants/app';
import { FigurePanel } from '../src/features/catalog/FigurePanel';
import { ModuleRow } from '../src/features/catalog/ModuleRow';
import { MODULES } from '../src/features/catalog/modules';
import { useARSupport } from '../src/hooks/useARSupport';
import { usePreferencesStore } from '../src/store/preferences';
import { useTheme } from '../src/theme';
import { padIndex } from '../src/utils/format';

export default function HomeScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { support } = useARSupport();
  const showGuides = usePreferencesStore((state) => state.showGuides);

  return (
    <Screen>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: theme.spacing.xs,
        }}
      >
        <Text variant="label" tone="muted">
          {APP.name}
        </Text>
        <IconButton accessibilityLabel="Settings" onPress={() => router.push('/settings')}>
          <SettingsIcon />
        </IconButton>
      </View>

      <View style={{ marginTop: theme.spacing.xl }}>
        <Text variant="display">
          Mathematics,{'\n'}made visible.
        </Text>
        <Text
          variant="body"
          tone="muted"
          style={{ marginTop: theme.spacing.md, maxWidth: 350 }}
        >
          Geometry, functions, vectors and transformations you can walk around. Built for Android, in
          3D and in augmented reality.
        </Text>
      </View>

      <FigurePanel showGuides={showGuides} style={{ marginTop: theme.spacing.xl }} />

      <View style={{ marginTop: theme.spacing.xl }}>
        <SectionHeader
          label="Modules"
          trailing={
            <Text variant="caption" tone="faint">
              {padIndex(MODULES.length)}
            </Text>
          }
        />
        {MODULES.map((module, index) => (
          <View key={module.slug}>
            {index > 0 ? <Hairline /> : null}
            <ModuleRow
              module={module}
              onPress={() =>
                router.push({ pathname: '/modules/[slug]', params: { slug: module.slug } })
              }
            />
          </View>
        ))}
      </View>

      <View style={{ marginTop: theme.spacing.xl }}>
        <Hairline />
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.md,
            paddingVertical: theme.spacing.md,
          }}
        >
          <View style={{ flex: 1 }}>
            <Text variant="bodyStrong">AR runtime</Text>
            <Text variant="caption" tone="muted" style={{ marginTop: 2 }}>
              {support.detail}
            </Text>
          </View>
          <Tag
            label={support.status === 'supported' ? 'Ready' : '3D only'}
            tone={support.status === 'supported' ? 'sage' : 'neutral'}
          />
        </View>
        <Hairline />
        <Text variant="caption" tone="faint" style={{ marginTop: theme.spacing.md }}>
          {`${APP.tagline} · Foundation build ${APP.version}`}
        </Text>
      </View>
    </Screen>
  );
}
