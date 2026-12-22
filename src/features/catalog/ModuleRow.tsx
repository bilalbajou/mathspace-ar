import { Pressable, View } from 'react-native';
import { ChevronRightIcon } from '../../components/icons';
import { Tag } from '../../components/Tag';
import { Text } from '../../components/Text';
import { useTheme } from '../../theme';
import { padIndex } from '../../utils/format';
import type { LearningModule } from './modules';

export interface ModuleRowProps {
  module: LearningModule;
  onPress: () => void;
}

export function ModuleRow({ module, onPress }: ModuleRowProps) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${module.title}. ${module.subtitle}`}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.md,
        paddingVertical: theme.spacing.md,
        opacity: pressed ? 0.55 : 1,
      })}
    >
      <Text variant="caption" tone="faint" style={{ width: 20 }}>
        {padIndex(module.index)}
      </Text>
      <View style={{ flex: 1 }}>
        <Text variant="heading">{module.title}</Text>
        <Text variant="caption" tone="muted" style={{ marginTop: 2 }}>
          {module.subtitle}
        </Text>
      </View>
      {module.arReady ? <Tag label="AR" tone="sage" /> : null}
      <ChevronRightIcon />
    </Pressable>
  );
}
