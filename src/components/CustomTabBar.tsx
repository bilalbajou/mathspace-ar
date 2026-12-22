import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { Compass, House, Target, UserRound, type LucideIcon } from './icons';
import { Text } from './Text';

export type TabKey = 'home' | 'explore' | 'challenges' | 'profile';

export interface TabDefinition {
  key: TabKey;
  label: string;
  href: string;
  Icon: LucideIcon;
}

export const TABS: readonly TabDefinition[] = [
  { key: 'home', label: 'Home', href: '/home', Icon: House },
  { key: 'explore', label: 'Explore', href: '/explore', Icon: Compass },
  { key: 'challenges', label: 'Challenges', href: '/challenges', Icon: Target },
  { key: 'profile', label: 'Profile', href: '/profile', Icon: UserRound },
];

export const TAB_BAR_HEIGHT = 58;

export interface CustomTabBarProps {
  active: TabKey;
  onNavigate: (tab: TabDefinition) => void;
}

/**
 * Four tabs, one hairline, no icons competing with content. The active tab is
 * marked by a small ink dot, not by a colour block.
 */
export function CustomTabBar({ active, onNavigate }: CustomTabBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        backgroundColor: theme.colors.background,
        borderTopWidth: 1,
        borderTopColor: theme.colors.border,
        paddingBottom: insets.bottom,
      }}
    >
      {TABS.map((tab) => {
        const selected = tab.key === active;
        const color = selected ? theme.colors.ink : theme.colors.inkFaint;
        return (
          <Pressable
            key={tab.key}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={tab.label}
            onPress={() => onNavigate(tab)}
            style={({ pressed }) => ({
              flex: 1,
              height: TAB_BAR_HEIGHT,
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
              opacity: pressed ? 0.55 : 1,
            })}
          >
            <tab.Icon size={19} color={color} strokeWidth={1.6} />
            <Text
              variant="caption"
              style={{ color, fontSize: 10, lineHeight: 12, letterSpacing: 0.4 }}
            >
              {tab.label}
            </Text>
            <View
              style={{
                width: 3,
                height: 3,
                borderRadius: 2,
                backgroundColor: selected ? theme.colors.ink : 'transparent',
              }}
            />
          </Pressable>
        );
      })}
    </View>
  );
}
