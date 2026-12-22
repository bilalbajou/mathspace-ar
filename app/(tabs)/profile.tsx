import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { ConfirmDialog } from '../../src/components/ConfirmDialog';
import { EmptyState } from '../../src/components/EmptyState';
import { Hairline } from '../../src/components/Hairline';
import { IconButton } from '../../src/components/IconButton';
import { PrimaryButton } from '../../src/components/PrimaryButton';
import { ProgressIndicator } from '../../src/components/ProgressIndicator';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { SectionHeader } from '../../src/components/SectionHeader';
import { Text } from '../../src/components/Text';
import { ChevronRight, Settings } from '../../src/components/icons';
import { getModule, MODULES } from '../../src/features/catalog/modules';
import { completedLessons, moduleProgress, overallProgress } from '../../src/features/progress/selectors';
import { LEVEL_LABELS, useLearnerStore } from '../../src/store/learner';
import { useTheme } from '../../src/theme';

export default function ProfileScreen() {
  const router = useRouter();
  const theme = useTheme();
  const profile = useLearnerStore((state) => state.profile);
  const lessons = useLearnerStore((state) => state.lessons);
  const attempts = useLearnerStore((state) => state.attempts);
  const resetProgress = useLearnerStore((state) => state.resetProgress);
  const [confirming, setConfirming] = useState(false);

  const overall = overallProgress(lessons);
  const done = completedLessons(lessons);

  if (!profile) {
    return (
      <ScreenContainer edges={['top']}>
        <ScreenHeader label="Profile" />
        <View style={{ marginTop: theme.spacing.xl }}>
          <Text variant="title">No profile yet</Text>
          <Text variant="body" tone="muted" style={{ marginTop: theme.spacing.xs }}>
            A name, a level and a couple of objectives are all the dashboard needs.
          </Text>
          <View style={{ marginTop: theme.spacing.lg }}>
            <PrimaryButton label="Set up your profile" onPress={() => router.push('/profile-setup')} />
          </View>
        </View>
      </ScreenContainer>
    );
  }

  const initial = profile.displayName.trim().charAt(0).toUpperCase();

  return (
    <ScreenContainer edges={['top']}>
      <ScreenHeader
        label="Profile"
        right={
          <IconButton accessibilityLabel="Settings" onPress={() => router.push('/settings')}>
            <Settings size={20} color={theme.colors.ink} strokeWidth={1.5} />
          </IconButton>
        }
      />

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md, marginTop: theme.spacing.sm }}>
        <View
          style={{
            width: 64,
            height: 64,
            borderRadius: 32,
            backgroundColor: theme.colors.sandSurface,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text variant="title" tone="default">
            {initial}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text variant="title">{profile.displayName}</Text>
          <Text variant="caption" tone="muted" style={{ marginTop: 2 }}>
            {LEVEL_LABELS[profile.level]}
          </Text>
        </View>
      </View>

      <View
        style={{
          flexDirection: 'row',
          marginTop: theme.spacing.xl,
          borderTopWidth: 1,
          borderBottomWidth: 1,
          borderColor: theme.colors.border,
        }}
      >
        <View style={{ flex: 1, paddingVertical: theme.spacing.md }}>
          <Text variant="title">{`${overall.completed}/${overall.total}`}</Text>
          <Text variant="caption" tone="muted">
            Lessons complete
          </Text>
        </View>
        <View style={{ width: 1, backgroundColor: theme.colors.border }} />
        <View style={{ flex: 1, paddingVertical: theme.spacing.md, paddingLeft: theme.spacing.md }}>
          <Text variant="title">{`${attempts.length}`}</Text>
          <Text variant="caption" tone="muted">
            Quizzes taken
          </Text>
        </View>
      </View>

      <View style={{ marginTop: theme.spacing.xl }}>
        <SectionHeader label="Progress" />
        {MODULES.map((module, index) => {
          const progress = moduleProgress(module.slug, lessons);
          return (
            <View key={module.slug} style={{ marginTop: index === 0 ? 0 : theme.spacing.md }}>
              <ProgressIndicator
                value={progress.ratio}
                label={module.title}
                detail={`${progress.completed}/${progress.total}`}
                tone="sage"
              />
            </View>
          );
        })}
      </View>

      <View style={{ marginTop: theme.spacing.xl }}>
        <SectionHeader label="Completed lessons" />
        {done.length === 0 ? (
          <EmptyState
            title="None yet"
            body="Finish a lesson and it is listed here, with its module."
            actionLabel="Open the modules"
            onAction={() => router.push('/explore')}
          />
        ) : (
          done.map(({ lesson }, index) => (
            <View key={lesson.slug}>
              {index > 0 ? <Hairline /> : null}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={lesson.title}
                onPress={() =>
                  router.push({ pathname: '/lesson/[slug]', params: { slug: lesson.slug } })
                }
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingVertical: theme.spacing.sm,
                  opacity: pressed ? 0.6 : 1,
                })}
              >
                <View style={{ flex: 1 }}>
                  <Text variant="bodyStrong">{lesson.title}</Text>
                  <Text variant="caption" tone="muted">
                    {getModule(lesson.moduleSlug)?.title ?? ''}
                  </Text>
                </View>
                <ChevronRight size={16} color={theme.colors.inkFaint} strokeWidth={1.5} />
              </Pressable>
            </View>
          ))
        )}
      </View>

      <View style={{ marginTop: theme.spacing.xl }}>
        <SectionHeader label="Learning preferences" actionLabel="Edit" onAction={() => router.push('/profile-setup')} />
        <PreferenceRow label="Level" value={LEVEL_LABELS[profile.level]} />
        <Hairline />
        <PreferenceRow
          label="Subjects"
          value={profile.subjects.map((slug) => getModule(slug)?.title ?? slug).join(', ')}
        />
        <Hairline />
        <PreferenceRow
          label="Objectives"
          value={profile.goals.length > 0 ? profile.goals.join(' · ') : 'None chosen'}
        />
        <Hairline />
      </View>

      <View style={{ marginTop: theme.spacing.xl }}>
        <SectionHeader label="Settings" />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open settings"
          onPress={() => router.push('/settings')}
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingVertical: theme.spacing.md,
            opacity: pressed ? 0.6 : 1,
          })}
        >
          <View>
            <Text variant="bodyStrong">Reading comfort and AR</Text>
            <Text variant="caption" tone="muted">
              Motion, guides, AR status, local data
            </Text>
          </View>
          <ChevronRight size={18} color={theme.colors.inkFaint} strokeWidth={1.5} />
        </Pressable>
        <Hairline />
      </View>

      <View style={{ marginTop: theme.spacing.xl, marginBottom: theme.spacing.lg }}>
        <SectionHeader label="Reset" />
        <Text variant="caption" tone="muted">
          Clears completed lessons and quiz results. Your name and preferences stay.
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Reset progress"
          onPress={() => setConfirming(true)}
          style={({ pressed }) => ({ marginTop: theme.spacing.md, opacity: pressed ? 0.6 : 1 })}
        >
          <Text variant="caption" tone="danger">
            Reset progress
          </Text>
        </Pressable>
      </View>

      <ConfirmDialog
        visible={confirming}
        title="Reset progress?"
        message="Completed lessons and quiz results are removed from this phone. Your profile stays."
        confirmLabel="Reset progress"
        onConfirm={() => {
          resetProgress();
          setConfirming(false);
        }}
        onCancel={() => setConfirming(false)}
      />
    </ScreenContainer>
  );
}

function PreferenceRow({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  return (
    <View style={{ paddingVertical: theme.spacing.sm }}>
      <Text variant="caption" tone="faint">
        {label}
      </Text>
      <Text variant="body" style={{ marginTop: 2 }}>
        {value}
      </Text>
    </View>
  );
}
