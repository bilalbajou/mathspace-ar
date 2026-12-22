import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { PrimaryButton } from '../src/components/PrimaryButton';
import { ScreenContainer } from '../src/components/ScreenContainer';
import { SecondaryButton } from '../src/components/SecondaryButton';
import { Text } from '../src/components/Text';
import { useTheme } from '../src/theme';

export default function NotFoundScreen() {
  const router = useRouter();
  const theme = useTheme();

  return (
    <ScreenContainer scroll={false}>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Text variant="label" tone="muted">
          404
        </Text>
        <Text variant="title" style={{ marginTop: theme.spacing.xs }}>
          This page does not exist.
        </Text>
        <Text variant="body" tone="muted" style={{ marginTop: theme.spacing.xs }}>
          The link may be out of date. Everything in the app is one of four modules, five solids or
          five challenges.
        </Text>
        <View style={{ marginTop: theme.spacing.xl, gap: theme.spacing.sm }}>
          <PrimaryButton label="Back to the dashboard" onPress={() => router.replace('/home')} />
          <SecondaryButton label="Browse the modules" onPress={() => router.replace('/explore')} />
        </View>
      </View>
    </ScreenContainer>
  );
}
