import { Pressable, View } from 'react-native';
import type { Lesson } from '../features/curriculum/types';
import { DIFFICULTY_LABELS } from '../features/curriculum/types';
import { useTheme } from '../theme';
import { padIndex } from '../utils/format';
import { Check } from './icons';
import { Text } from './Text';

export interface LessonCardProps {
  lesson: Lesson;
  index: number;
  completed: boolean;
  inProgress: boolean;
  onPress: () => void;
}

export function LessonCard({ lesson, index, completed, inProgress, onPress }: LessonCardProps) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${lesson.title}. ${lesson.minutes} minutes. ${completed ? 'Completed.' : inProgress ? 'In progress.' : ''}`}
      onPress={onPress}
      style={({ pressed }) => ({
        paddingVertical: theme.spacing.md,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
        <View style={{ width: 22, paddingTop: 2 }}>
          {completed ? (
            <Check size={16} color={theme.colors.sage} strokeWidth={2} />
          ) : (
            <Text variant="caption" tone="faint">
              {padIndex(index)}
            </Text>
          )}
        </View>
        <View style={{ flex: 1 }}>
          <Text variant="bodyStrong">{lesson.title}</Text>
          <Text variant="caption" tone="muted" style={{ marginTop: 2 }}>
            {`${DIFFICULTY_LABELS[lesson.difficulty]} · ${lesson.minutes} min`}
            {inProgress ? ' · in progress' : ''}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}
