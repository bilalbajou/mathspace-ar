import { Slot, usePathname, useRouter } from 'expo-router';
import { View } from 'react-native';
import { CustomTabBar, type TabDefinition, type TabKey } from '../../src/components/CustomTabBar';
import { useTheme } from '../../src/theme';

function activeTab(pathname: string): TabKey {
  if (pathname.startsWith('/explore')) {
    return 'explore';
  }
  if (pathname.startsWith('/challenges')) {
    return 'challenges';
  }
  if (pathname.startsWith('/profile')) {
    return 'profile';
  }
  return 'home';
}

export default function TabsLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const theme = useTheme();

  const navigate = (tab: TabDefinition) => {
    router.replace(tab.href);
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <Slot />
      <CustomTabBar active={activeTab(pathname)} onNavigate={navigate} />
    </View>
  );
}
