import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { Alert, Switch, View } from 'react-native';
import { Button } from '../src/components/Button';
import { Hairline } from '../src/components/Hairline';
import { IconButton } from '../src/components/IconButton';
import { Screen } from '../src/components/Screen';
import { SectionHeader } from '../src/components/SectionHeader';
import { Tag } from '../src/components/Tag';
import { Text } from '../src/components/Text';
import { ArrowLeftIcon } from '../src/components/icons';
import { APP, STACK } from '../src/constants/app';
import { useARSupport } from '../src/hooks/useARSupport';
import { resetLocalData } from '../src/services/localData';
import { usePreferencesStore } from '../src/store/preferences';
import { useTheme } from '../src/theme';

export default function SettingsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { support } = useARSupport();
  const reducedMotion = usePreferencesStore((state) => state.reducedMotion);
  const setReducedMotion = usePreferencesStore((state) => state.setReducedMotion);
  const showGuides = usePreferencesStore((state) => state.showGuides);
  const setShowGuides = usePreferencesStore((state) => state.setShowGuides);
  const resetPreferences = usePreferencesStore((state) => state.resetPreferences);

  const confirmReset = () => {
    Alert.alert('Reset local data?', 'Preferences and progress stored on this phone are removed.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: () => {
          resetLocalData()
            .catch(() => undefined)
            .finally(() => resetPreferences());
        },
      },
    ]);
  };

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
        <IconButton accessibilityLabel="Close settings" onPress={() => router.back()}>
          <ArrowLeftIcon />
        </IconButton>
        <Text variant="label" tone="muted">
          Settings
        </Text>
      </View>

      <Text variant="title" style={{ marginTop: theme.spacing.lg }}>
        Reading comfort
      </Text>

      <View style={{ marginTop: theme.spacing.md }}>
        <SettingRow
          title="Reduce motion"
          detail="Keeps transitions still, on top of the system setting."
          value={reducedMotion}
          onChange={setReducedMotion}
        />
        <Hairline />
        <SettingRow
          title="Construction guides"
          detail="Draws the axes and baselines behind each figure."
          value={showGuides}
          onChange={setShowGuides}
        />
        <Hairline />
      </View>

      <View style={{ marginTop: theme.spacing.xl }}>
        <SectionHeader label="AR" trailing={<Tag label={support.status} tone="neutral" />} />
        <Text variant="body" tone="muted">
          {support.detail}
        </Text>
        <Text variant="caption" tone="faint" style={{ marginTop: theme.spacing.xs }}>
          {`ViroReact ${STACK.viroReact} on Expo SDK ${STACK.expo} · React Native ${STACK.reactNative}`}
        </Text>
      </View>

      <View style={{ marginTop: theme.spacing.xl }}>
        <SectionHeader label="Local data" />
        <Text variant="body" tone="muted">
          Everything stays on this phone: no account, no server, no analytics.
        </Text>
        <Button
          label="Reset local data"
          variant="secondary"
          onPress={confirmReset}
          style={{ marginTop: theme.spacing.md }}
        />
      </View>

      <View style={{ marginTop: theme.spacing.xl }}>
        <Hairline />
        <Text variant="caption" tone="faint" style={{ marginTop: theme.spacing.md }}>
          {`${APP.name} ${APP.version} · Expo ${Constants.expoConfig?.sdkVersion ?? STACK.expo}`}
        </Text>
      </View>
    </Screen>
  );
}

function SettingRow({
  title,
  detail,
  value,
  onChange,
}: {
  title: string;
  detail: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md, paddingVertical: theme.spacing.md }}>
      <View style={{ flex: 1 }}>
        <Text variant="bodyStrong">{title}</Text>
        <Text variant="caption" tone="muted" style={{ marginTop: 2 }}>
          {detail}
        </Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        accessibilityLabel={title}
        trackColor={{ false: theme.colors.borderStrong, true: theme.colors.sage }}
        thumbColor={theme.colors.surface}
      />
    </View>
  );
}
