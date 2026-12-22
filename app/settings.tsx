import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Switch, View } from 'react-native';
import { ConfirmDialog } from '../src/components/ConfirmDialog';
import { Hairline } from '../src/components/Hairline';
import { ScreenContainer } from '../src/components/ScreenContainer';
import { ScreenHeader } from '../src/components/ScreenHeader';
import { SectionHeader } from '../src/components/SectionHeader';
import { Tag } from '../src/components/Tag';
import { Text } from '../src/components/Text';
import { APP, STACK } from '../src/constants/app';
import { AR_STATUS_LABELS } from '../src/ar/status';
import { useARSupport } from '../src/hooks/useARSupport';
import { resetLocalData } from '../src/services/localData';
import { useLearnerStore } from '../src/store/learner';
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
  const resetProgress = useLearnerStore((state) => state.resetProgress);
  const [confirming, setConfirming] = useState(false);

  const resetEverything = () => {
    resetLocalData()
      .catch(() => undefined)
      .finally(() => {
        resetPreferences();
        resetProgress();
        setConfirming(false);
      });
  };

  return (
    <ScreenContainer>
      <ScreenHeader label="Settings" onBack={() => router.back()} backLabel="Close settings" />

      <Text variant="title" style={{ marginTop: theme.spacing.sm }}>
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
        <SectionHeader label="Augmented reality" trailing={<Tag label={AR_STATUS_LABELS[support.status]} tone="neutral" />} />
        <Text variant="body" tone="muted">
          {support.detail}
        </Text>
        {support.reason ? (
          <Text variant="caption" tone="faint" style={{ marginTop: theme.spacing.xs }}>
            {support.reason}
          </Text>
        ) : null}
        <Text variant="caption" tone="faint" style={{ marginTop: theme.spacing.xs }}>
          {`ViroReact ${STACK.viroReact} on Expo SDK ${STACK.expo} · React Native ${STACK.reactNative}`}
        </Text>
      </View>

      <View style={{ marginTop: theme.spacing.xl }}>
        <SectionHeader label="Local data" />
        <Text variant="body" tone="muted">
          Everything stays on this phone: no account, no server, no analytics. Resetting removes
          your profile, progress and settings.
        </Text>
        <Text
          variant="caption"
          tone="danger"
          accessibilityRole="button"
          onPress={() => setConfirming(true)}
          style={{ marginTop: theme.spacing.md }}
        >
          Reset local data
        </Text>
      </View>

      <View style={{ marginTop: theme.spacing.xl, marginBottom: theme.spacing.lg }}>
        <SectionHeader label="About" />
        <Hairline />
        <AboutRow label="Version" value={`${APP.version} · Expo ${Constants.expoConfig?.sdkVersion ?? STACK.expo}`} />
        <Hairline />
        <AboutRow label="Repository" value="github.com/bilalbajou/mathspace-ar" />
        <Hairline />
        <AboutRow label="Platform" value={APP.platform} />
        <Hairline />
      </View>

      <ConfirmDialog
        visible={confirming}
        title="Reset local data?"
        message="Profile, progress and reading settings are removed from this phone. This cannot be undone."
        confirmLabel="Reset everything"
        onConfirm={resetEverything}
        onCancel={() => setConfirming(false)}
      />
    </ScreenContainer>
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

function AboutRow({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'baseline',
        justifyContent: 'space-between',
        gap: theme.spacing.md,
        paddingVertical: theme.spacing.sm,
      }}
    >
      <Text variant="caption" tone="muted">
        {label}
      </Text>
      <Text variant="caption" align="right" style={{ flex: 1 }}>
        {value}
      </Text>
    </View>
  );
}
