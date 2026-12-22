import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';
import { MathematicalIllustration } from '../src/components/MathematicalIllustration';
import { PrimaryButton } from '../src/components/PrimaryButton';
import { ScreenContainer } from '../src/components/ScreenContainer';
import { Text } from '../src/components/Text';
import { APP } from '../src/constants/app';
import { useLearnerStore } from '../src/store/learner';
import { useTheme } from '../src/theme';

export default function WelcomeScreen() {
  const router = useRouter();
  const theme = useTheme();
  const profile = useLearnerStore((state) => state.profile);

  const start = () => {
    router.push(profile ? '/home' : '/profile-setup');
  };

  return (
    <ScreenContainer scroll={false}>
      <View style={{ flex: 1, paddingTop: theme.spacing.xs }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text variant="label" tone="muted">
            {APP.name}
          </Text>
          <Text variant="caption" tone="faint">
            {APP.version}
          </Text>
        </View>

        <View style={{ flex: 1, justifyContent: 'center', marginTop: -theme.spacing.lg }}>
          <MathematicalIllustration variant="polyhedron" height={220} spin showGuides={false} />
          <Text variant="display" style={{ marginTop: theme.spacing.lg }}>
            Mathematics,{'\n'}made visible.
          </Text>
          <Text
            variant="body"
            tone="muted"
            style={{ marginTop: theme.spacing.md, maxWidth: 340 }}
          >
            Geometry, functions, vectors and transformations you can turn, measure and stand
            inside. Built for Android, in 3D and in augmented reality.
          </Text>
        </View>

        <View style={{ paddingBottom: theme.spacing.md, gap: theme.spacing.md }}>
          <PrimaryButton
            label={profile ? `Continue as ${profile.displayName}` : 'Start learning'}
            onPress={start}
            accessibilityHint="Opens your dashboard, or asks for your name first"
          />
          {profile ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Edit your profile"
              onPress={() => router.push('/profile-setup')}
              style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
            >
              <Text variant="caption" tone="faint" align="center">
                Edit your profile
              </Text>
            </Pressable>
          ) : (
            <Text variant="caption" tone="faint" align="center">
              No account, no server. Your name and progress stay on this phone.
            </Text>
          )}
        </View>
      </View>
    </ScreenContainer>
  );
}
