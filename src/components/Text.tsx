import { Text as RNText, type TextProps as RNTextProps } from 'react-native';
import { useTheme, type TextVariant } from '../theme';

export type TextTone = 'default' | 'muted' | 'faint' | 'accent' | 'sage' | 'sand' | 'onInk' | 'danger';

export interface TextProps extends RNTextProps {
  variant?: TextVariant;
  tone?: TextTone;
  align?: 'left' | 'center' | 'right';
}

const toneColor = {
  default: 'ink',
  muted: 'inkMuted',
  faint: 'inkFaint',
  accent: 'accent',
  sage: 'sage',
  sand: 'sand',
  onInk: 'onInk',
  danger: 'danger',
} as const;

/** Typography primitive. Screens never set fontSize or fontFamily by hand. */
export function Text({ variant = 'body', tone = 'default', align, style, ...rest }: TextProps) {
  const theme = useTheme();
  return (
    <RNText
      {...rest}
      style={[
        theme.typeScale[variant],
        { color: theme.colors[toneColor[tone]] },
        align ? { textAlign: align } : null,
        style,
      ]}
    />
  );
}
