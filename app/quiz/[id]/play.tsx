import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { ErrorState } from '../../../src/components/ErrorState';
import { Hairline } from '../../../src/components/Hairline';
import { PrimaryButton } from '../../../src/components/PrimaryButton';
import { ProgressIndicator } from '../../../src/components/ProgressIndicator';
import { ScreenContainer } from '../../../src/components/ScreenContainer';
import { ScreenHeader } from '../../../src/components/ScreenHeader';
import { Text } from '../../../src/components/Text';
import { Check, X } from '../../../src/components/icons';
import { getQuiz } from '../../../src/features/curriculum';
import { encodeAnswers } from '../../../src/features/quiz/scoring';
import { useLearnerStore } from '../../../src/store/learner';
import { useTheme } from '../../../src/theme';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export default function QuizPlayScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const quiz = getQuiz(id ?? '');
  const recordAttempt = useLearnerStore((state) => state.recordAttempt);

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() =>
    quiz ? quiz.questions.map(() => null) : [],
  );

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

  const question = quiz.questions[index];
  const chosen = answers[index];
  const answered = chosen !== null;
  const isLast = index === quiz.questions.length - 1;

  const choose = (optionIndex: number) => {
    setAnswers((current) => current.map((value, position) => (position === index ? optionIndex : value)));
  };

  const finish = () => {
    const score = quiz.questions.reduce(
      (total, item, position) => (answers[position] === item.correctIndex ? total + 1 : total),
      0,
    );
    recordAttempt({ quizId: quiz.id, score, total: quiz.questions.length });
    router.replace({
      pathname: '/quiz/[id]/results',
      params: { id: quiz.id, answers: encodeAnswers(answers) },
    });
  };

  return (
    <ScreenContainer>
      <ScreenHeader label={quiz.title} onBack={() => router.back()} backLabel="Leave the quiz" />

      <View style={{ marginTop: theme.spacing.sm }}>
        <ProgressIndicator
          value={(index + 1) / quiz.questions.length}
          label={`Question ${index + 1} of ${quiz.questions.length}`}
          tone="accent"
        />
      </View>

      <Text variant="title" style={{ marginTop: theme.spacing.xl }}>
        {question.prompt}
      </Text>

      <View style={{ marginTop: theme.spacing.lg }}>
        {question.options.map((option, optionIndex) => {
          const isChosen = chosen === optionIndex;
          const isCorrect = optionIndex === question.correctIndex;
          const showCorrect = answered && isCorrect;
          const showWrong = answered && isChosen && !isCorrect;

          return (
            <View key={option}>
              {optionIndex > 0 ? <Hairline /> : null}
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ selected: isChosen, disabled: answered }}
                accessibilityLabel={`${LETTERS[optionIndex]}. ${option}`}
                disabled={answered}
                onPress={() => choose(optionIndex)}
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: theme.spacing.md,
                  paddingVertical: theme.spacing.md,
                  opacity: pressed && !answered ? 0.6 : 1,
                })}
              >
                <View
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: showCorrect
                      ? theme.colors.sage
                      : showWrong
                        ? theme.colors.danger
                        : isChosen
                          ? theme.colors.ink
                          : theme.colors.borderStrong,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {showCorrect ? (
                    <Check size={13} color={theme.colors.sage} strokeWidth={2.2} />
                  ) : showWrong ? (
                    <X size={13} color={theme.colors.danger} strokeWidth={2.2} />
                  ) : (
                    <Text variant="caption" tone="faint">
                      {LETTERS[optionIndex]}
                    </Text>
                  )}
                </View>
                <Text variant="body" style={{ flex: 1 }}>
                  {option}
                </Text>
              </Pressable>
            </View>
          );
        })}
        <Hairline />
      </View>

      {answered ? (
        <View
          style={{
            marginTop: theme.spacing.lg,
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.border,
            borderRadius: theme.radii.sm,
            padding: theme.spacing.md,
          }}
        >
          <Text variant="label" tone={chosen === question.correctIndex ? 'accent' : 'danger'}>
            {chosen === question.correctIndex ? 'Correct' : 'Not quite'}
          </Text>
          <Text variant="body" tone="muted" style={{ marginTop: theme.spacing.xxs }}>
            {question.explanation}
          </Text>
        </View>
      ) : (
        <Text variant="caption" tone="faint" style={{ marginTop: theme.spacing.md }}>
          Choose one answer. The explanation appears straight after.
        </Text>
      )}

      <View style={{ marginTop: theme.spacing.xl, marginBottom: theme.spacing.lg }}>
        {answered ? (
          isLast ? (
            <PrimaryButton label="See the result" onPress={finish} />
          ) : (
            <PrimaryButton label="Next question" onPress={() => setIndex(index + 1)} />
          )
        ) : (
          <PrimaryButton label="Choose an answer" onPress={() => undefined} disabled />
        )}
      </View>
    </ScreenContainer>
  );
}
