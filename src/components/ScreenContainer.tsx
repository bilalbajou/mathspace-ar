import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { useTheme } from '../theme';

export interface ScreenContainerProps {
  children: ReactNode;
  scroll?: boolean;
  /** Safe-area edges to respect. Tab screens leave the bottom to the tab bar. */
  edges?: readonly Edge[];
  /** Horizontal padding and the centred reading column. */
  padded?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
}

/**
 * Page frame: safe areas, the warm paper background, and a centred reading
 * column that stays readable on a tablet or in a browser.
 */
export function ScreenContainer({
  children,
  scroll = true,
  edges = ['top', 'bottom'],
  padded = true,
  contentStyle,
}: ScreenContainerProps) {
  const theme = useTheme();

  const content = (
    <View
      style={[
        {
          width: '100%',
          maxWidth: padded ? theme.layout.contentMaxWidth : undefined,
          alignSelf: 'center',
          paddingHorizontal: padded ? theme.layout.screenPadding : 0,
          flexGrow: 1,
        },
        contentStyle,
      ]}
    >
      {children}
    </View>
  );

  return (
    <SafeAreaView edges={edges} style={{ flex: 1, backgroundColor: theme.colors.background }}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {content}
        </ScrollView>
      ) : (
        content
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scrollContent: { flexGrow: 1, paddingBottom: 8 },
});
