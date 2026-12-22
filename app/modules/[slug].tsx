import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';
import { ErrorState } from '../../src/components/ErrorState';
import { Hairline } from '../../src/components/Hairline';
import { LessonCard } from '../../src/components/LessonCard';
import { MathematicalIllustration } from '../../src/components/MathematicalIllustration';
import { PrimaryButton } from '../../src/components/PrimaryButton';
import { ProgressIndicator } from '../../src/components/ProgressIndicator';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { SectionHeader } from '../../src/components/SectionHeader';
import { SecondaryButton } from '../../src/components/SecondaryButton';
import { Tag } from '../../src/components/Tag';
import { Text } from '../../src/components/Text';
import { getModule } from '../../src/features/catalog/modules';
import { DIFFICULTY_LABELS, lessonsForModule } from '../../src/features/curriculum';
import { continueLesson, isCompleted, moduleProgress } from '../../src/features/progress/selectors';
import { usePreferencesStore } from '../../src/store/preferences';
import { useLearnerStore } from '../../src/store/learner';
import { useTheme } from '../../src/theme';
import { padIndex } from '../../src/utils/format';

export default function ModuleScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const module = getModule(slug ?? '');
  const lessons = useLearnerStore((state) => state.lessons);
  const showGuides = usePreferencesStore((state) => state.showGuides);
  const recordModuleOpen = usePreferencesStore((state) => state.recordModuleOpen);

  useEffect(() => {
    if (module) {
      recordModuleOpen(module.slug);
    }
  }, [module, recordModuleOpen]);

  if (!module) {
    return (
      <ScreenContainer>
        <ScreenHeader label="Module" onBack={() => router.back()} />
        <View style={{ marginTop: theme.spacing.xl }}>
          <ErrorState
            title="This module does not exist"
            body="The link points at a module that is not in the catalogue. The four modules are Geometry, Functions, Vectors and Transformations."
            actionLabel="Back to the modules"
            onAction={() => router.replace('/explore')}
          />
        </View>
      </ScreenContainer>
    );
  }

  const moduleLessons = lessonsForModule(module.slug);
  const progress = moduleProgress(module.slug, lessons);
  const open = continueLesson(lessons);
  const nextLesson = open && open.lesson.moduleSlug === module.slug ? open.lesson : moduleLessons[0];

  return (
    <ScreenContainer>
      <ScreenHeader label={`Module ${padIndex(module.index)}`} onBack={() => router.back()} />

      <View style={{ marginTop: theme.spacing.sm }}>
        <Text variant="title">{module.title}</Text>
        <Text variant="body" tone="muted" style={{ marginTop: theme.spacing.xs }}>
          {module.subtitle}
        </Text>
      </View>

      <View
        style={{
          marginTop: theme.spacing.lg,
          borderWidth: 1,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.sm,
          backgroundColor: theme.colors.surface,
          paddingTop: theme.spacing.sm,
        }}
      >
        <MathematicalIllustration
          variant={module.visual}
          height={180}
          showGuides={showGuides}
          spin={module.arReady}
        />
      </View>

      <Text variant="body" style={{ marginTop: theme.spacing.lg }}>
        {module.description}
      </Text>

      <View style={{ marginTop: theme.spacing.lg }}>
        <ProgressIndicator
          value={progress.ratio}
          label="Lessons complete"
          detail={`${progress.completed} of ${progress.total}`}
          tone="sage"
        />
      </View>

      <View style={{ marginTop: theme.spacing.xl }}>
        <SectionHeader
          label="Objectives"
          trailing={
            <Tag
              label={`${DIFFICULTY_LABELS[module.difficulty]}${module.arReady ? ' · AR ready' : ''}`}
              tone={module.arReady ? 'sage' : 'neutral'}
            />
          }
        />
        {module.objectives.map((objective, index) => (
          <View key={objective}>
            {index > 0 ? <Hairline /> : null}
            <View style={{ flexDirection: 'row', gap: theme.spacing.md, paddingVertical: theme.spacing.sm }}>
              <Text variant="caption" tone="faint" style={{ width: 18 }}>
                {padIndex(index + 1)}
              </Text>
              <Text variant="body" style={{ flex: 1 }}>
                {objective}
              </Text>
            </View>
          </View>
        ))}
      </View>

      <View style={{ marginTop: theme.spacing.xl }}>
        <SectionHeader label="Lessons" trailing={<Text variant="caption" tone="faint">{`${moduleLessons.length}`}</Text>} />
        {moduleLessons.map((lesson, index) => {
          const entry = lessons[lesson.slug];
          return (
            <View key={lesson.slug}>
              {index > 0 ? <Hairline /> : null}
              <LessonCard
                lesson={lesson}
                index={index + 1}
                completed={isCompleted(lessons, lesson.slug)}
                inProgress={Boolean(entry && !entry.completedAt && entry.step > 0)}
                onPress={() =>
                  router.push({ pathname: '/lesson/[slug]', params: { slug: lesson.slug } })
                }
              />
            </View>
          );
        })}
      </View>

      <View style={{ marginTop: theme.spacing.xl, gap: theme.spacing.sm, marginBottom: theme.spacing.lg }}>
        {nextLesson ? (
          <PrimaryButton
            label={progress.completed > 0 ? 'Continue this module' : 'Start the first lesson'}
            onPress={() =>
              router.push({ pathname: '/lesson/[slug]', params: { slug: nextLesson.slug } })
            }
          />
        ) : null}
        <SecondaryButton
          label={module.slug === 'geometry' ? 'Open the solids in 3D' : 'Open the 3D preview'}
          onPress={() =>
            router.push({
              pathname: '/viewer3d/[scene]',
              params: { scene: module.slug === 'geometry' ? 'icosahedron' : module.visual },
            })
          }
        />
        {module.slug === 'geometry' ? (
          <SecondaryButton
            label="Solid reference"
            onPress={() => router.push({ pathname: '/geometry/[solid]', params: { solid: 'icosahedron' } })}
          />
        ) : null}
        {module.arReady ? (
          <SecondaryButton
            label="View in AR"
            onPress={() => router.push({ pathname: '/ar/[scene]', params: { scene: 'polyhedron' } })}
          />
        ) : null}
      </View>
    </ScreenContainer>
  );
}
