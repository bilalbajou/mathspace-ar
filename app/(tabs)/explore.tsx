import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';
import { Hairline } from '../../src/components/Hairline';
import { LessonCard } from '../../src/components/LessonCard';
import { MathematicalIllustration } from '../../src/components/MathematicalIllustration';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { SectionHeader } from '../../src/components/SectionHeader';
import { Text } from '../../src/components/Text';
import { ChevronRight } from '../../src/components/icons';
import { MODULES, type LearningModule } from '../../src/features/catalog/modules';
import { DIFFICULTY_LABELS, lessonsForModule } from '../../src/features/curriculum';
import { isCompleted, moduleProgress } from '../../src/features/progress/selectors';
import { pluralize } from '../../src/utils/format';
import { useLearnerStore } from '../../src/store/learner';
import { useTheme } from '../../src/theme';

const [featured, ...rest] = MODULES;

export default function ExploreScreen() {
  const router = useRouter();
  const theme = useTheme();
  const lessons = useLearnerStore((state) => state.lessons);
  const profile = useLearnerStore((state) => state.profile);
  const chosen = profile?.subjects ?? [];

  const openModule = (module: LearningModule) =>
    router.push({ pathname: '/modules/[slug]', params: { slug: module.slug } });

  const featuredProgress = moduleProgress(featured.slug, lessons);

  return (
    <ScreenContainer edges={['top']}>
      <ScreenHeader label="Explore" />

      <View style={{ marginTop: theme.spacing.sm }}>
        <Text variant="title">Four ways in</Text>
        <Text variant="body" tone="muted" style={{ marginTop: theme.spacing.xs }}>
          Each module is a short set of lessons and one 3D scene. Start anywhere; nothing here
          unlocks in a fixed order.
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${featured.title}. ${featured.description}`}
        onPress={() => openModule(featured)}
        style={({ pressed }) => ({ marginTop: theme.spacing.xl, opacity: pressed ? 0.75 : 1 })}
      >
        <View
          style={{
            borderWidth: 1,
            borderColor: theme.colors.border,
            borderRadius: theme.radii.sm,
            backgroundColor: theme.colors.surface,
            paddingTop: theme.spacing.sm,
          }}
        >
          <MathematicalIllustration
            variant={featured.visual}
            height={168}
            showGuides={false}
            spin
            solid="icosahedron"
          />
          <View style={{ padding: theme.spacing.lg, paddingTop: theme.spacing.sm }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text variant="title">{featured.title}</Text>
              <ChevronRight size={18} color={theme.colors.inkFaint} strokeWidth={1.5} />
            </View>
            <Text variant="caption" tone="muted" style={{ marginTop: theme.spacing.xxs }}>
              {featured.description}
            </Text>
            <Text variant="label" tone="faint" style={{ marginTop: theme.spacing.md }}>
              {`${DIFFICULTY_LABELS[featured.difficulty]} · ${pluralize(featuredProgress.total, 'lesson')}${featuredProgress.completed > 0 ? ` · ${featuredProgress.completed} done` : ''}${featured.arReady ? ' · AR ready' : ''}`}
            </Text>
          </View>
        </View>
      </Pressable>

      <View style={{ marginTop: theme.spacing.xl }}>
        <SectionHeader label="More modules" />
        {rest.map((module, index) => {
          const progress = moduleProgress(module.slug, lessons);
          return (
            <View key={module.slug}>
              {index > 0 ? <Hairline /> : null}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${module.title}. ${module.subtitle}.`}
                onPress={() => openModule(module)}
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: theme.spacing.md,
                  paddingVertical: theme.spacing.md,
                  opacity: pressed ? 0.6 : 1,
                })}
              >
                <View
                  style={{
                    width: 64,
                    height: 64,
                    borderWidth: 1,
                    borderColor: theme.colors.border,
                    borderRadius: theme.radii.xs,
                    backgroundColor: theme.colors.surface,
                    justifyContent: 'center',
                    overflow: 'hidden',
                  }}
                >
                  <MathematicalIllustration
                    variant={module.visual}
                    height={62}
                    width={62}
                    showGuides={false}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs }}>
                    <Text variant="heading">{module.title}</Text>
                    {chosen.includes(module.slug) ? (
                      <Text variant="label" tone="accent" style={{ fontSize: 9, letterSpacing: 1.2 }}>
                        Chosen
                      </Text>
                    ) : null}
                  </View>
                  <Text variant="caption" tone="muted" style={{ marginTop: 2 }}>
                    {module.subtitle}
                  </Text>
                  <Text variant="caption" tone="faint" style={{ marginTop: 2 }}>
                    {`${DIFFICULTY_LABELS[module.difficulty]} · ${pluralize(progress.total, 'lesson')}`}
                  </Text>
                </View>
                <ChevronRight size={18} color={theme.colors.inkFaint} strokeWidth={1.5} />
              </Pressable>
            </View>
          );
        })}
      </View>

      <View style={{ marginTop: theme.spacing.xl, marginBottom: theme.spacing.lg }}>
        <SectionHeader label="Lessons" />
        {MODULES.map((module, moduleIndex) => {
          const moduleLessons = lessonsForModule(module.slug);
          return (
            <View key={module.slug} style={{ marginTop: moduleIndex === 0 ? 0 : theme.spacing.lg }}>
              <Text variant="caption" tone="muted" style={{ marginBottom: theme.spacing.xxs }}>
                {module.title}
              </Text>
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
          );
        })}
      </View>
    </ScreenContainer>
  );
}
