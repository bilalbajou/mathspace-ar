import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Chip } from '../../src/components/Chip';
import { EmptyState } from '../../src/components/EmptyState';
import { Hairline } from '../../src/components/Hairline';
import { PrimaryButton } from '../../src/components/PrimaryButton';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { SectionHeader } from '../../src/components/SectionHeader';
import { Tag } from '../../src/components/Tag';
import { Text } from '../../src/components/Text';
import { ChevronRight } from '../../src/components/icons';
import { challengeForDate } from '../../src/features/challenges/daily';
import { CHALLENGES, DIFFICULTIES, DIFFICULTY_LABELS, getQuiz, type Difficulty } from '../../src/features/curriculum';
import { bestScore } from '../../src/features/progress/selectors';
import { useLearnerStore } from '../../src/store/learner';
import { useTheme } from '../../src/theme';
import { formatShortDate } from '../../src/utils/date';

type Filter = 'all' | Difficulty;

export default function ChallengesScreen() {
  const router = useRouter();
  const theme = useTheme();
  const attempts = useLearnerStore((state) => state.attempts);
  const [filter, setFilter] = useState<Filter>('all');

  const now = useMemo(() => new Date(), []);
  const daily = challengeForDate(now);
  const dailyQuiz = getQuiz(daily.quizId);

  const visible = CHALLENGES.filter((challenge) =>
    filter === 'all' ? true : challenge.difficulty === filter,
  );

  const openQuiz = (quizId: string) =>
    router.push({ pathname: '/quiz/[id]/instructions', params: { id: quizId } });

  return (
    <ScreenContainer edges={['top']}>
      <ScreenHeader label="Challenges" />

      <View style={{ marginTop: theme.spacing.sm }}>
        <Text variant="title">Test what you read</Text>
        <Text variant="body" tone="muted" style={{ marginTop: theme.spacing.xs }}>
          Short quizzes with an explanation after every answer. Nothing is timed, and nothing is
          locked.
        </Text>
      </View>

      <View style={{ marginTop: theme.spacing.xl }}>
        <SectionHeader label="Difficulty" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.xs }}>
          <Chip label="All" selected={filter === 'all'} onPress={() => setFilter('all')} />
          {DIFFICULTIES.map((difficulty) => (
            <Chip
              key={difficulty}
              label={DIFFICULTY_LABELS[difficulty]}
              selected={filter === difficulty}
              onPress={() => setFilter(difficulty)}
            />
          ))}
        </View>
      </View>

      <View style={{ marginTop: theme.spacing.xl }}>
        <SectionHeader label="Today" />
        <View
          style={{
            backgroundColor: theme.colors.sandSurface,
            borderRadius: theme.radii.sm,
            padding: theme.spacing.lg,
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text variant="label" tone="muted">
              Daily challenge
            </Text>
            <Tag label={daily.difficulty} tone="sand" />
          </View>
          <Text variant="heading" style={{ marginTop: theme.spacing.xs }}>
            {daily.title}
          </Text>
          <Text variant="caption" tone="muted" style={{ marginTop: theme.spacing.xxs }}>
            {`${dailyQuiz ? `${dailyQuiz.questions.length} questions` : 'Quiz'} · about ${daily.estimateMinutes} minutes`}
          </Text>
          <View style={{ marginTop: theme.spacing.md }}>
            <PrimaryButton label="Start" onPress={() => openQuiz(daily.quizId)} />
          </View>
        </View>
      </View>

      <View style={{ marginTop: theme.spacing.xl }}>
        <SectionHeader
          label="Available"
          trailing={<Text variant="caption" tone="faint">{`${visible.length} shown`}</Text>}
        />
        {visible.length === 0 ? (
          <EmptyState
            title="Nothing at this level"
            body="No challenge matches that difficulty yet. Show all of them."
            actionLabel="Show all"
            onAction={() => setFilter('all')}
          />
        ) : (
          visible.map((challenge, index) => {
            const best = bestScore(attempts, challenge.quizId);
            const quiz = getQuiz(challenge.quizId);
            return (
              <View key={challenge.id}>
                {index > 0 ? <Hairline /> : null}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${challenge.title}. ${challenge.blurb}`}
                  onPress={() => openQuiz(challenge.quizId)}
                  style={({ pressed }) => ({
                    paddingVertical: theme.spacing.md,
                    opacity: pressed ? 0.6 : 1,
                  })}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: theme.spacing.md }}>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs }}>
                        <Text variant="heading">{challenge.title}</Text>
                        {best ? (
                          <Text variant="caption" tone="sage">
                            {`best ${best.score}/${best.total}`}
                          </Text>
                        ) : null}
                      </View>
                      <Text variant="caption" tone="muted" style={{ marginTop: 2 }}>
                        {challenge.blurb}
                      </Text>
                      <Text variant="caption" tone="faint" style={{ marginTop: 2 }}>
                        {`${DIFFICULTY_LABELS[challenge.difficulty]} · ${quiz ? `${quiz.questions.length} questions` : ''} · ${challenge.estimateMinutes} min`}
                      </Text>
                    </View>
                    <ChevronRight size={18} color={theme.colors.inkFaint} strokeWidth={1.5} />
                  </View>
                </Pressable>
              </View>
            );
          })
        )}
      </View>

      <View style={{ marginTop: theme.spacing.xl, marginBottom: theme.spacing.lg }}>
        <SectionHeader label="Your results" />
        {attempts.length === 0 ? (
          <EmptyState
            title="No attempt yet"
            body="Every finished quiz is recorded here with its score and date."
            actionLabel="Start the daily challenge"
            onAction={() => openQuiz(daily.quizId)}
          />
        ) : (
          attempts.slice(0, 8).map((attempt, index) => {
            const quiz = getQuiz(attempt.quizId);
            return (
              <View key={`${attempt.quizId}-${attempt.at}-${index}`}>
                {index > 0 ? <Hairline /> : null}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingVertical: theme.spacing.sm,
                    gap: theme.spacing.md,
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text variant="bodyStrong">{quiz?.title ?? attempt.quizId}</Text>
                    <Text variant="caption" tone="muted">
                      {formatShortDate(attempt.at)}
                    </Text>
                  </View>
                  <Text variant="bodyStrong" tone={attempt.score === attempt.total ? 'accent' : 'default'}>
                    {`${attempt.score} / ${attempt.total}`}
                  </Text>
                </View>
              </View>
            );
          })
        )}
      </View>
    </ScreenContainer>
  );
}
