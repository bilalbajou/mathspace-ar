import { Pressable, View } from 'react-native';
import type { LearningModule } from '../features/catalog/modules';
import { useTheme } from '../theme';
import { padIndex } from '../utils/format';
import { ChevronRight } from './icons';
import { ProgressIndicator } from './ProgressIndicator';
import { Text } from './Text';

export interface ModuleListItemProps {
  module: LearningModule;
  completed: number;
  total: number;
  onPress: () => void;
}

/** One module, as a row: number, name, what it holds, and how far you are. */
export function ModuleListItem({ module, completed, total, onPress }: ModuleListItemProps) {
  const theme = useTheme();
  const ratio = total > 0 ? completed / total : 0;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${module.title}. ${module.subtitle}. ${completed} of ${total} lessons complete.`}
      onPress={onPress}
      style={({ pressed }) => ({
        paddingVertical: theme.spacing.md,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
        <Text variant="caption" tone="faint" style={{ width: 20 }}>
          {padIndex(module.index)}
        </Text>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs }}>
            <Text variant="heading">{module.title}</Text>
            {module.arReady ? (
              <Text variant="label" tone="muted" style={{ fontSize: 9, letterSpacing: 1.2 }}>
                AR
              </Text>
            ) : null}
          </View>
          <Text variant="caption" tone="muted" style={{ marginTop: 2 }}>
            {`${module.subtitle} · ${total} ${total === 1 ? 'lesson' : 'lessons'}`}
          </Text>
          {completed > 0 ? (
            <View style={{ marginTop: theme.spacing.xs }}>
              <ProgressIndicator value={ratio} tone="sage" thickness={2} />
            </View>
          ) : null}
        </View>
        <ChevronRight size={18} color={theme.colors.inkFaint} strokeWidth={1.5} />
      </View>
    </Pressable>
  );
}
