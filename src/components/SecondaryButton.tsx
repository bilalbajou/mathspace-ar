import { Button, type ButtonProps } from './Button';

export type SecondaryButtonProps = Omit<ButtonProps, 'variant'>;

/** A quieter action: white panel, one hairline border. */
export function SecondaryButton(props: SecondaryButtonProps) {
  return <Button {...props} variant="secondary" />;
}
