import { useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';
import { ErrorState } from '../../../src/components/ErrorState';
import { Hairline } from '../../../src/components/Hairline';
import { PrimaryButton } from '../../../src/components/PrimaryButton';
import { ProgressIndicator } from '../../../src/components/ProgressIndicator';
import { ScreenContainer } from '../../../src/components/ScreenContainer';
import { ScreenHeader } from '../../../src/components/ScreenHeader';
import { SectionHeader } from '../../../src/components/SectionHeader';
import { SecondaryButton } from '../../../src/components/SecondaryButton';
import { Text } from '../../../src/components/Text';
import { Check, X } from '../../../src/components/icons';
import { getQuiz } from '../../../src/features/curriculum';
import { decodeAnswers, scoreQuiz } from '../../../src/features/quiz/scoring';
import { useTheme } from '../../../src/theme';

const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];

function capitalise(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export default function QuizResultsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { id, answers } = useLocalSearchParams<{ id: string; answers?: string }>();
  const quiz = getQuiz(id ?? '');

  if (!quiz) {
    return (
      <ScreenContainer>
        <ScreenHeader label="Result" onBack={() => router.back()} />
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

  const result = scoreQuiz(quiz, decodeAnswers(answers));

  return (
    <ScreenContainer>
      <ScreenHeader label="Result" onBack={() => router.back()} />

      <View style={{ marginTop: theme.spacing.sm }}>
        <Text variant="label" tone="muted">
          {quiz.title}
        </Text>
        <Text variant="display" style={{ marginTop: theme.spacing.xs }}>
          {`${result.score} / ${result.total}`}
        </Text>
        <Text variant="body" tone="muted" style={{ marginTop: theme.spacing.xs }}>
          {result.score === result.total
            ? 'Every answer correct.'
            : `${capitalise(WORDS[result.score] ?? `${result.score}`)} correct out of ${WORDS[result.total] ?? result.total}.`}
        </Text>
      </View>

      <View style={{ marginTop: theme.spacing.lg }}>
        <ProgressIndicator value={result.ratio} tone={result.ratio === 1 ? 'sage' : 'accent'} />
      </View>

      <View style={{ marginTop: theme.spacing.xl }}>
        <SectionHeader label="Question by question" />
        {quiz.questions.map((question, index) => {
          const answer = result.results[index];
          return (
            <View key={question.id}>
              {index > 0 ? <Hairline /> : null}
              <View style={{ flexDirection: 'row', gap: theme.spacing.md, paddingVertical: theme.spacing.md }}>
                <View style={{ paddingTop: 2 }}>
                  {answer.correct ? (
                    <Check size={16} color={theme.colors.sage} strokeWidth={2} />
                  ) : (
                    <X size={16} color={theme.colors.danger} strokeWidth={2} />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="bodyStrong">{question.prompt}</Text>
                  <Text variant="caption" tone="muted" style={{ marginTop: 2 }}>
                    {answer.correct
                      ? `Your answer: ${question.options[question.correctIndex]}`
                      : answer.chosenIndex === null
                        ? `Not answered. The answer is ${question.options[question.correctIndex]}.`
                        : `Your answer: ${question.options[answer.chosenIndex]}. The answer is ${question.options[question.correctIndex]}.`}
                  </Text>
                  <Text variant="caption" tone="faint" style={{ marginTop: theme.spacing.xxs }}>
                    {question.explanation}
                  </Text>
                </View>
              </View>
            </View>
          );
        })}
      </View>

      <View style={{ marginTop: theme.spacing.xl, gap: theme.spacing.sm, marginBottom: theme.spacing.lg }}>
        <PrimaryButton
          label="Try again"
          onPress={() => router.replace({ pathname: '/quiz/[id]/play', params: { id: quiz.id } })}
        />
        <SecondaryButton label="Back to the challenges" onPress={() => router.replace('/challenges')} />
      </View>
    </ScreenContainer>
  );
}
