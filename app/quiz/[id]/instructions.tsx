import { useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';
import { ErrorState } from '../../../src/components/ErrorState';
import { Hairline } from '../../../src/components/Hairline';
import { PrimaryButton } from '../../../src/components/PrimaryButton';
import { ScreenContainer } from '../../../src/components/ScreenContainer';
import { ScreenHeader } from '../../../src/components/ScreenHeader';
import { SectionHeader } from '../../../src/components/SectionHeader';
import { Tag } from '../../../src/components/Tag';
import { Text } from '../../../src/components/Text';
import { getModule } from '../../../src/features/catalog/modules';
import { DIFFICULTY_LABELS, getQuiz } from '../../../src/features/curriculum';
import { bestScore } from '../../../src/features/progress/selectors';
import { useLearnerStore } from '../../../src/store/learner';
import { useTheme } from '../../../src/theme';

export default function QuizInstructionsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const quiz = getQuiz(id ?? '');
  const attempts = useLearnerStore((state) => state.attempts);

  if (!quiz) {
    return (
      <ScreenContainer>
        <ScreenHeader label="Quiz" onBack={() => router.back()} />
        <View style={{ marginTop: theme.spacing.xl }}>
          <ErrorState
            title="This quiz does not exist"
            body="The link points at a quiz that is not in the catalogue."
            actionLabel="Back to the challenges"
            onAction={() => router.replace('/challenges')}
          />
        </View>
      </ScreenContainer>
    );
  }

  const module = getModule(quiz.moduleSlug);
  const best = bestScore(attempts, quiz.id);

  return (
    <ScreenContainer>
      <ScreenHeader label={module?.title ?? 'Quiz'} onBack={() => router.back()} />

      <View style={{ marginTop: theme.spacing.sm }}>
        <Text variant="title">{quiz.title}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs, marginTop: theme.spacing.xs }}>
          <Tag label={DIFFICULTY_LABELS[quiz.difficulty]} tone="neutral" />
          <Text variant="caption" tone="muted">
            {`${quiz.questions.length} questions`}
          </Text>
        </View>
      </View>

      <View style={{ marginTop: theme.spacing.xl }}>
        <SectionHeader label="Before you start" />
        {[
          'One answer per question. You can change it until you move on.',
          'Every question is explained once you answer it.',
          'Nothing is timed, and you can leave at any point.',
          'The result stays on this phone and is shown in your history.',
        ].map((rule, index) => (
          <View key={rule}>
            {index > 0 ? <Hairline /> : null}
            <View style={{ flexDirection: 'row', gap: theme.spacing.md, paddingVertical: theme.spacing.sm }}>
              <Text variant="caption" tone="faint" style={{ width: 18 }}>
                {`0${index + 1}`}
              </Text>
              <Text variant="body" style={{ flex: 1 }}>
                {rule}
              </Text>
            </View>
          </View>
        ))}
      </View>

      {best ? (
        <View style={{ marginTop: theme.spacing.xl }}>
          <Text variant="caption" tone="muted">
            {`Your best so far: ${best.score} of ${best.total}.`}
          </Text>
        </View>
      ) : null}

      <View style={{ marginTop: theme.spacing.xl, marginBottom: theme.spacing.lg, gap: theme.spacing.sm }}>
        <PrimaryButton
          label={best ? 'Try it again' : 'Start the quiz'}
          onPress={() => router.push({ pathname: '/quiz/[id]/play', params: { id: quiz.id } })}
        />
        <Text variant="caption" tone="faint" align="center">
          {`${quiz.questions.length} questions · no timer`}
        </Text>
      </View>
    </ScreenContainer>
  );
}
