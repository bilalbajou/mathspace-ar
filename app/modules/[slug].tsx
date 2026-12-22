import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';
import { Button } from '../../src/components/Button';
import { Hairline } from '../../src/components/Hairline';
import { IconButton } from '../../src/components/IconButton';
import { Screen } from '../../src/components/Screen';
import { SectionHeader } from '../../src/components/SectionHeader';
import { Tag } from '../../src/components/Tag';
import { Text } from '../../src/components/Text';
import { ArrowLeftIcon, ARIcon } from '../../src/components/icons';
import { ModuleFigure } from '../../src/features/catalog/ModuleFigure';
import { getModule } from '../../src/features/catalog/modules';
import { usePreferencesStore } from '../../src/store/preferences';
import { useTheme } from '../../src/theme';
import { padIndex } from '../../src/utils/format';

export default function ModuleScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const module = getModule(slug ?? '');
  const showGuides = usePreferencesStore((state) => state.showGuides);
  const recordModuleOpen = usePreferencesStore((state) => state.recordModuleOpen);

  useEffect(() => {
    if (module) {
      recordModuleOpen(module.slug);
    }
  }, [module, recordModuleOpen]);

  if (!module) {
    return (
      <Screen>
        <View style={{ paddingTop: theme.spacing.lg }}>
          <Text variant="title">Module not found</Text>
          <Button
            label="Back to the modules"
            variant="secondary"
            onPress={() => router.replace('/')}
            style={{ marginTop: theme.spacing.lg }}
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.xs,
          paddingTop: theme.spacing.xs,
        }}
      >
        <IconButton accessibilityLabel="Back" onPress={() => router.back()}>
          <ArrowLeftIcon />
        </IconButton>
        <Text variant="label" tone="muted">
          {`Module ${padIndex(module.index)}`}
        </Text>
      </View>

      <View style={{ marginTop: theme.spacing.lg }}>
        <Text variant="title">{module.title}</Text>
        <Text variant="body" tone="muted" style={{ marginTop: theme.spacing.xs }}>
          {module.subtitle}
        </Text>
      </View>

      <ModuleFigure module={module} showGuides={showGuides} />

      <Text variant="body" style={{ marginTop: theme.spacing.lg }}>
        {module.description}
      </Text>

      <View style={{ marginTop: theme.spacing.xl }}>
        <SectionHeader
          label="Objectives"
          trailing={<Tag label={module.arReady ? 'AR ready' : '3D preview'} tone={module.arReady ? 'sage' : 'neutral'} />}
        />
        {module.objectives.map((objective, index) => (
          <View key={objective}>
            {index > 0 ? <Hairline /> : null}
            <View style={{ flexDirection: 'row', gap: theme.spacing.md, paddingVertical: theme.spacing.sm }}>
              <Text variant="caption" tone="faint" style={{ width: 18 }}>
                {padIndex(index + 1)}
              </Text>
              <Text variant="body" style={{ flex: 1 }}>
                {objective}
              </Text>
            </View>
          </View>
        ))}
      </View>

      <View style={{ marginTop: theme.spacing.xl, gap: theme.spacing.sm }}>
        <Button
          label="Enter AR"
          icon={<ARIcon size={18} color={theme.colors.onInk} />}
          onPress={() => router.push({ pathname: '/ar/[scene]', params: { scene: 'polyhedron' } })}
        />
        <Text variant="caption" tone="faint" style={{ textAlign: 'center' }}>
          The educational content for this module arrives in the next phase.
        </Text>
      </View>
    </Screen>
  );
}
