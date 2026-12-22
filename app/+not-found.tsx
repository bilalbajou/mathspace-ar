import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { Button } from '../src/components/Button';
import { Screen } from '../src/components/Screen';
import { Text } from '../src/components/Text';
import { useTheme } from '../src/theme';

export default function NotFoundScreen() {
  const router = useRouter();
  const theme = useTheme();

  return (
    <Screen scroll={false}>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Text variant="label" tone="muted">
          404
        </Text>
        <Text variant="title" style={{ marginTop: theme.spacing.xs }}>
          This page does not exist.
        </Text>
        <Button
          label="Back to the home screen"
          onPress={() => router.replace('/')}
          style={{ marginTop: theme.spacing.lg }}
        />
      </View>
    </Screen>
  );
}
