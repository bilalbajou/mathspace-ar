import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, View } from 'react-native';
import { EmptyState } from '../../src/components/EmptyState';
import { Hairline } from '../../src/components/Hairline';
import { IconButton } from '../../src/components/IconButton';
import { ModuleListItem } from '../../src/components/ModuleListItem';
import { PrimaryButton } from '../../src/components/PrimaryButton';
import { ProgressIndicator } from '../../src/components/ProgressIndicator';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { SectionHeader } from '../../src/components/SectionHeader';
import { SecondaryButton } from '../../src/components/SecondaryButton';
import { Surface } from '../../src/components/Surface';
import { Tag } from '../../src/components/Tag';
import { Text } from '../../src/components/Text';
import { Settings } from '../../src/components/icons';
import { APP } from '../../src/constants/app';
import { challengeForDate } from '../../src/features/challenges/daily';
import { getModule, MODULES } from '../../src/features/catalog/modules';
import { getQuiz } from '../../src/features/curriculum';
import {
  continueLesson,
  moduleProgress,
  nextUnfinishedLesson,
  overallProgress,
  recentLessons,
} from '../../src/features/progress/selectors';
import { useLearnerStore } from '../../src/store/learner';
import { useTheme } from '../../src/theme';
import { formatLongDate, greeting } from '../../src/utils/date';

export default function HomeScreen() {
  const router = useRouter();
  const theme = useTheme();
  const profile = useLearnerStore((state) => state.profile);
  const lessons = useLearnerStore((state) => state.lessons);

  const now = useMemo(() => new Date(), []);
  const open = continueLesson(lessons);
  const suggestion = open ? null : nextUnfinishedLesson(lessons);
  const overall = overallProgress(lessons);
  const recent = recentLessons(lessons, 3);
  const daily = challengeForDate(now);
  const dailyQuiz = getQuiz(daily.quizId);

  return (
    <ScreenContainer edges={['top']}>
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
          <Settings size={20} color={theme.colors.ink} strokeWidth={1.5} />
        </IconButton>
      </View>

      <View style={{ marginTop: theme.spacing.sm }}>
        <Text variant="title">
          {profile ? `${greeting(now)}, ${profile.displayName}.` : `${greeting(now)}.`}
        </Text>
        <Text variant="caption" tone="muted" style={{ marginTop: theme.spacing.xxs }}>
          {`${formatLongDate(now)} · ${overall.completed} of ${overall.total} lessons complete`}
        </Text>
      </View>

      <View style={{ marginTop: theme.spacing.xl }}>
        <SectionHeader label="Continue" />
        {open || suggestion ? (
          <Surface>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text variant="label" tone="accent">
                {open ? 'In progress' : 'Up next'}
              </Text>
              <Text variant="caption" tone="faint">
                {open
                  ? `Step ${Math.min(open.entry.step + 1, open.lesson.steps.length)} of ${open.lesson.steps.length}`
                  : `${(suggestion ?? open!.lesson).minutes} min`}
              </Text>
            </View>
            <Text variant="heading" style={{ marginTop: theme.spacing.xs }}>
              {(open?.lesson ?? suggestion)!.title}
            </Text>
            <Text variant="caption" tone="muted" style={{ marginTop: 2 }}>
              {`${getModule((open?.lesson ?? suggestion)!.moduleSlug)?.title ?? ''} · ${(open?.lesson ?? suggestion)!.minutes} min`}
            </Text>
            {open ? (
              <View style={{ marginTop: theme.spacing.md }}>
                <ProgressIndicator
                  value={(open.entry.step + 1) / open.lesson.steps.length}
                  tone="accent"
                />
              </View>
            ) : null}
            <View style={{ marginTop: theme.spacing.md }}>
              <PrimaryButton
                label={open ? 'Resume lesson' : 'Start lesson'}
                onPress={() =>
                  router.push({
                    pathname: '/lesson/[slug]',
                    params: { slug: (open?.lesson ?? suggestion)!.slug },
                  })
                }
              />
            </View>
          </Surface>
        ) : (
          <EmptyState
            title="Every lesson is complete"
            body="All six lessons are done on this phone. The challenges are the next step."
            actionLabel="Open the challenges"
            onAction={() => router.push('/challenges')}
          />
        )}
      </View>

      <View style={{ marginTop: theme.spacing.xl }}>
        <SectionHeader label="Modules" actionLabel="See all" onAction={() => router.push('/explore')} />
        {MODULES.map((module, index) => {
          const progress = moduleProgress(module.slug, lessons);
          return (
            <View key={module.slug}>
              {index > 0 ? <Hairline /> : null}
              <ModuleListItem
                module={module}
                completed={progress.completed}
                total={progress.total}
                onPress={() =>
                  router.push({ pathname: '/modules/[slug]', params: { slug: module.slug } })
                }
              />
            </View>
          );
        })}
      </View>

      <View style={{ marginTop: theme.spacing.xl }}>
        <SectionHeader
          label="Your objectives"
          actionLabel="Edit"
          onAction={() => router.push('/profile-setup')}
        />
        {profile && profile.goals.length > 0 ? (
          profile.goals.map((goal, index) => (
            <View key={goal}>
              {index > 0 ? <Hairline /> : null}
              <View style={{ flexDirection: 'row', gap: theme.spacing.md, paddingVertical: theme.spacing.sm }}>
                <Text variant="caption" tone="faint" style={{ width: 18 }}>
                  {`0${index + 1}`}
                </Text>
                <Text variant="body" style={{ flex: 1 }}>
                  {goal}
                </Text>
              </View>
            </View>
          ))
        ) : (
          <Text variant="caption" tone="muted">
            No objectives yet. Add up to three in your profile.
          </Text>
        )}
      </View>

      <View style={{ marginTop: theme.spacing.xl }}>
        <SectionHeader label="Recent lessons" />
        {recent.length > 0 ? (
          recent.map(({ lesson, entry }, index) => (
            <View key={lesson.slug}>
              {index > 0 ? <Hairline /> : null}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${lesson.title}, ${entry.completedAt ? 'completed' : 'in progress'}`}
                onPress={() =>
                  router.push({ pathname: '/lesson/[slug]', params: { slug: lesson.slug } })
                }
                style={({ pressed }) => ({
                  paddingVertical: theme.spacing.sm,
                  opacity: pressed ? 0.6 : 1,
                })}
              >
                <Text variant="bodyStrong">{lesson.title}</Text>
                <Text variant="caption" tone="muted" style={{ marginTop: 2 }}>
                  {`${getModule(lesson.moduleSlug)?.title ?? ''} · ${entry.completedAt ? 'Completed' : `Step ${entry.step + 1}`}`}
                </Text>
              </Pressable>
            </View>
          ))
        ) : (
          <Text variant="caption" tone="muted">
            Lessons you open appear here, newest first.
          </Text>
        )}
      </View>

      <View style={{ marginTop: theme.spacing.xl, marginBottom: theme.spacing.lg }}>
        <SectionHeader label="Daily challenge" />
        <View
          style={{
            backgroundColor: theme.colors.sandSurface,
            borderRadius: theme.radii.sm,
            padding: theme.spacing.lg,
            gap: theme.spacing.xs,
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text variant="label" tone="muted">
              {formatLongDate(now)}
            </Text>
            <Tag label={daily.difficulty} tone="sand" />
          </View>
          <Text variant="heading" style={{ marginTop: theme.spacing.xxs }}>
            {daily.title}
          </Text>
          <Text variant="caption" tone="muted">
            {`${daily.blurb} ${dailyQuiz ? `${dailyQuiz.questions.length} questions` : ''}, about ${daily.estimateMinutes} minutes.`}
          </Text>
          <View style={{ marginTop: theme.spacing.md }}>
            <SecondaryButton
              label="Start the challenge"
              onPress={() =>
                router.push({
                  pathname: '/quiz/[id]/instructions',
                  params: { id: daily.quizId },
                })
              }
            />
          </View>
        </View>
      </View>
    </ScreenContainer>
  );
}
