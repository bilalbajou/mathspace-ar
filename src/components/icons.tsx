import type { ReactNode } from 'react';
import Svg, { Circle, Path } from 'react-native-svg';
import { useTheme } from '../theme';

export interface IconProps {
  size?: number;
  color?: string;
}

function Frame({ size = 20, color, children }: IconProps & { children: ReactNode }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </Svg>
  );
}

export function ChevronRightIcon({ size, color }: IconProps) {
  const theme = useTheme();
  return (
    <Frame size={size} color={color ?? theme.colors.inkFaint}>
      <Path d="M9 5l7 7-7 7" />
    </Frame>
  );
}

export function ArrowLeftIcon({ size, color }: IconProps) {
  const theme = useTheme();
  return (
    <Frame size={size} color={color ?? theme.colors.ink}>
      <Path d="M15 5l-7 7 7 7" />
    </Frame>
  );
}

export function SettingsIcon({ size, color }: IconProps) {
  const theme = useTheme();
  return (
    <Frame size={size} color={color ?? theme.colors.ink}>
      <Circle cx="12" cy="12" r="3" />
      <Path d="M12 3v2.4M12 18.6V21M3 12h2.4M18.6 12H21M5.6 5.6l1.7 1.7M16.7 16.7l1.7 1.7M18.4 5.6l-1.7 1.7M7.3 16.7l-1.7 1.7" />
    </Frame>
  );
}

export function ARIcon({ size, color }: IconProps) {
  const theme = useTheme();
  return (
    <Frame size={size} color={color ?? theme.colors.ink}>
      <Path d="M4 9V6.5A2.5 2.5 0 0 1 6.5 4H9M15 4h2.5A2.5 2.5 0 0 1 20 6.5V9M20 15v2.5A2.5 2.5 0 0 1 17.5 20H15M9 20H6.5A2.5 2.5 0 0 1 4 17.5V15" />
      <Path d="M12 10l3 1.7v3.4L12 17l-3-1.9v-3.4L12 10z" />
    </Frame>
  );
}
