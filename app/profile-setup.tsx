import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Chip } from '../src/components/Chip';
import { Field } from '../src/components/Field';
import { PrimaryButton } from '../src/components/PrimaryButton';
import { ScreenContainer } from '../src/components/ScreenContainer';
import { ScreenHeader } from '../src/components/ScreenHeader';
import { SectionHeader } from '../src/components/SectionHeader';
import { Text } from '../src/components/Text';
import { MODULES, MODULE_SLUGS, type ModuleSlug } from '../src/features/catalog/modules';
import {
  GOALS,
  LEVELS,
  LEVEL_LABELS,
  learnerProfileSchema,
  useLearnerStore,
  type Goal,
  type Level,
} from '../src/store/learner';
import { useTheme } from '../src/theme';

const MAX_GOALS = 3;

export default function ProfileSetupScreen() {
  const router = useRouter();
  const theme = useTheme();
  const profile = useLearnerStore((state) => state.profile);
  const saveProfile = useLearnerStore((state) => state.saveProfile);

  const [displayName, setDisplayName] = useState(profile?.displayName ?? '');
  const [level, setLevel] = useState<Level | null>(profile?.level ?? null);
  const [subjects, setSubjects] = useState<ModuleSlug[]>(profile?.subjects ?? []);
  const [goals, setGoals] = useState<Goal[]>(profile?.goals ?? []);
  const [error, setError] = useState<string | null>(null);

  const toggleSubject = (slug: ModuleSlug) => {
    setSubjects((current) =>
      current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug],
    );
  };

  const toggleGoal = (goal: Goal) => {
    setGoals((current) => {
      if (current.includes(goal)) {
        return current.filter((item) => item !== goal);
      }
      return current.length >= MAX_GOALS ? current : [...current, goal];
    });
  };

  const save = () => {
    const candidate = {
      displayName: displayName.trim(),
      level,
      subjects,
      goals,
    };

    const parsed = learnerProfileSchema.safeParse({ ...candidate, createdAt: new Date().toISOString() });
    if (!parsed.success || !level) {
      if (candidate.displayName.length < 2) {
        setError('A name of at least two letters, so the greeting reads properly.');
      } else if (!level) {
        setError('Choose the level you are studying at.');
      } else if (subjects.length === 0) {
        setError('Pick at least one subject to start with.');
      } else {
        setError('Something in the form is not readable. Check the fields above.');
      }
      return;
    }

    setError(null);
    saveProfile({ displayName: parsed.data.displayName, level, subjects, goals });
    router.replace('/home');
  };

  return (
    <ScreenContainer>
      <ScreenHeader label="Profile" onBack={() => router.back()} backLabel="Back to welcome" />

      <View style={{ marginTop: theme.spacing.lg }}>
        <Text variant="title">Set up your workspace</Text>
        <Text variant="body" tone="muted" style={{ marginTop: theme.spacing.xs }}>
          Four short answers. They shape the dashboard and nothing leaves this phone.
        </Text>
      </View>

      <View style={{ marginTop: theme.spacing.xl }}>
        <Field
          label="What should we call you?"
          value={displayName}
          onChangeText={setDisplayName}
          placeholder="Your first name"
          maxLength={40}
          hint="Used in the greeting on your dashboard."
        />
      </View>

      <View style={{ marginTop: theme.spacing.xl }}>
        <SectionHeader label="Level" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.xs }}>
          {LEVELS.map((candidate) => (
            <Chip
              key={candidate}
              label={LEVEL_LABELS[candidate]}
              selected={level === candidate}
              onPress={() => setLevel(candidate)}
            />
          ))}
        </View>
      </View>

      <View style={{ marginTop: theme.spacing.xl }}>
        <SectionHeader label="Subjects" trailing={<Text variant="caption" tone="faint">{`${subjects.length} chosen`}</Text>} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.xs }}>
          {MODULES.map((module) => (
            <Chip
              key={module.slug}
              label={module.title}
              selected={subjects.includes(module.slug)}
              onPress={() => toggleSubject(module.slug)}
            />
          ))}
        </View>
        <Text variant="caption" tone="faint" style={{ marginTop: theme.spacing.xs }}>
          {'All four modules stay open. Your choices are marked in Explore.'}
        </Text>
      </View>

      <View style={{ marginTop: theme.spacing.xl }}>
        <SectionHeader
          label="Learning objectives"
          trailing={<Text variant="caption" tone="faint">{`${goals.length} of ${MAX_GOALS}`}</Text>}
        />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.xs }}>
          {GOALS.map((goal) => (
            <Chip
              key={goal}
              label={goal}
              selected={goals.includes(goal)}
              onPress={() => toggleGoal(goal)}
            />
          ))}
        </View>
        <Text variant="caption" tone="faint" style={{ marginTop: theme.spacing.xs }}>
          Choose up to three. They are shown on your dashboard, not scored.
        </Text>
      </View>

      {error ? (
        <Text variant="caption" tone="danger" style={{ marginTop: theme.spacing.lg }}>
          {error}
        </Text>
      ) : null}

      <View style={{ marginTop: theme.spacing.xl, paddingBottom: theme.spacing.lg }}>
        <PrimaryButton label={profile ? 'Save changes' : 'Save profile'} onPress={save} />
        <Text variant="caption" tone="faint" align="center" style={{ marginTop: theme.spacing.sm }}>
          {`Subjects available: ${MODULE_SLUGS.length}. No registration, no password.`}
        </Text>
      </View>
    </ScreenContainer>
  );
}
