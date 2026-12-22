import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../theme';

export interface HairlineProps {
  inset?: number;
  style?: StyleProp<ViewStyle>;
}

export function Hairline({ inset = 0, style }: HairlineProps) {
  const theme = useTheme();
  return (
    <View
      style={[
        { height: StyleSheet.hairlineWidth, backgroundColor: theme.colors.border, marginLeft: inset },
        style,
      ]}
    />
  );
}
