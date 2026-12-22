import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { ErrorState } from '../../src/components/ErrorState';
import { Hairline } from '../../src/components/Hairline';
import { MathematicalIllustration } from '../../src/components/MathematicalIllustration';
import { PrimaryButton } from '../../src/components/PrimaryButton';
import { ProgressIndicator } from '../../src/components/ProgressIndicator';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { SecondaryButton } from '../../src/components/SecondaryButton';
import { Tag } from '../../src/components/Tag';
import { Text } from '../../src/components/Text';
import { Check } from '../../src/components/icons';
import { getModule } from '../../src/features/catalog/modules';
import { DIFFICULTY_LABELS, getAdjacentLesson, getLesson } from '../../src/features/curriculum';
import { useLearnerStore } from '../../src/store/learner';
import { useTheme } from '../../src/theme';

export default function LessonScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const lesson = getLesson(slug ?? '');
  const lessons = useLearnerStore((state) => state.lessons);
  const setLessonStep = useLearnerStore((state) => state.setLessonStep);
  const completeLesson = useLearnerStore((state) => state.completeLesson);

  const entry = lesson ? lessons[lesson.slug] : undefined;
  const [index, setIndex] = useState(entry?.step ?? 0);
  const [justCompleted, setJustCompleted] = useState(false);

  useEffect(() => {
    if (lesson) {
      setIndex(Math.min(entry?.step ?? 0, lesson.steps.length - 1));
    }
    // Only when the lesson changes: revisiting a step must not jump the reader.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson?.slug]);

  if (!lesson) {
    return (
      <ScreenContainer>
        <ScreenHeader label="Lesson" onBack={() => router.back()} />
        <View style={{ marginTop: theme.spacing.xl }}>
          <ErrorState
            title="This lesson does not exist"
            body="The link points at a lesson that is not in the catalogue."
            actionLabel="Back to the modules"
            onAction={() => router.replace('/explore')}
          />
        </View>
      </ScreenContainer>
    );
  }

  const module = getModule(lesson.moduleSlug);
  const step = lesson.steps[index];
  const isLast = index === lesson.steps.length - 1;
  const completed = Boolean(entry?.completedAt) || justCompleted;
  const nextLesson = getAdjacentLesson(lesson.slug, 1);

  const goTo = (next: number) => {
    const clamped = Math.min(Math.max(next, 0), lesson.steps.length - 1);
    setIndex(clamped);
    setLessonStep(lesson.slug, clamped);
  };

  const finish = () => {
    completeLesson(lesson.slug);
    setJustCompleted(true);
  };

  return (
    <ScreenContainer>
      <ScreenHeader label={module?.title ?? 'Lesson'} onBack={() => router.back()} />

      <View style={{ marginTop: theme.spacing.sm }}>
        <Text variant="title">{lesson.title}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs, marginTop: theme.spacing.xs }}>
          <Text variant="caption" tone="muted">
            {`${DIFFICULTY_LABELS[lesson.difficulty]} · ${lesson.minutes} min`}
          </Text>
          {completed ? <Tag label="Completed" tone="sage" /> : null}
        </View>
      </View>

      <View style={{ marginTop: theme.spacing.lg }}>
        <ProgressIndicator
          value={(index + 1) / lesson.steps.length}
          label={`Step ${index + 1} of ${lesson.steps.length}`}
          tone="accent"
        />
      </View>

      <View style={{ marginTop: theme.spacing.xl }}>
        <Text variant="label" tone="faint">
          {`0${index + 1}`}
        </Text>
        <Text variant="heading" style={{ marginTop: theme.spacing.xxs }}>
          {step.title}
        </Text>
        <Text variant="body" style={{ marginTop: theme.spacing.sm }}>
          {step.body}
        </Text>
      </View>

      {step.figure ? (
        <View style={{ marginTop: theme.spacing.lg }}>
          <View
            style={{
              borderWidth: 1,
              borderColor: theme.colors.border,
              borderRadius: theme.radii.sm,
              backgroundColor: theme.colors.surface,
              paddingVertical: theme.spacing.sm,
            }}
          >
            <MathematicalIllustration variant={step.figure} height={168} />
          </View>
          {step.figureCaption ? (
            <Text variant="caption" tone="faint" style={{ marginTop: theme.spacing.xs }}>
              {step.figureCaption}
            </Text>
          ) : null}
        </View>
      ) : null}

      {isLast ? (
        <View style={{ marginTop: theme.spacing.xl }}>
          <Hairline />
          <Text variant="label" tone="muted" style={{ marginTop: theme.spacing.md }}>
            To take away
          </Text>
          <Text variant="body" style={{ marginTop: theme.spacing.xxs }}>
            {lesson.takeaway}
          </Text>
        </View>
      ) : null}

      <View style={{ marginTop: theme.spacing.xl, gap: theme.spacing.sm, marginBottom: theme.spacing.lg }}>
        {isLast ? (
          completed ? (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs }}>
                <Check size={16} color={theme.colors.sage} strokeWidth={2} />
                <Text variant="caption" tone="sage">
                  Recorded on this phone
                </Text>
              </View>
              {nextLesson ? (
                <PrimaryButton
                  label={`Next: ${nextLesson.title}`}
                  onPress={() =>
                    router.replace({ pathname: '/lesson/[slug]', params: { slug: nextLesson.slug } })
                  }
                />
              ) : (
                <PrimaryButton label="Back to the module" onPress={() => router.back()} />
              )}
              <SecondaryButton label="Back to the module" onPress={() => router.back()} />
            </>
          ) : (
            <PrimaryButton label="Mark as complete" onPress={finish} />
          )
        ) : (
          <PrimaryButton label="Next step" onPress={() => goTo(index + 1)} />
        )}

        {!isLast ? (
          <SecondaryButton
            label={index === 0 ? 'Back to the module' : 'Previous step'}
            onPress={() => (index === 0 ? router.back() : goTo(index - 1))}
          />
        ) : null}
      </View>
    </ScreenContainer>
  );
}
