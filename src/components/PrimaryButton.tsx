import { Button, type ButtonProps } from './Button';

export type PrimaryButtonProps = Omit<ButtonProps, 'variant'>;

/** The one loud control on a screen: charcoal fill, white label. */
export function PrimaryButton(props: PrimaryButtonProps) {
  return <Button {...props} variant="primary" />;
}
