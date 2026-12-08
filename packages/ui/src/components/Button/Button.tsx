import * as React from 'react';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import './Button.css';

export type ButtonVariant = 'contained' | 'outlined' | 'text';
export type ButtonSize = 'small' | 'medium' | 'large';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * - `contained`: UIPanelButtonTemplate (the red button)
   * - `outlined`: UI-Silver-Button (TBC+; classic falls back to the panel button)
   * - `text`: bare gold label with the list highlight on hover
   */
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  /** Render as a link. */
  href?: string;
  component?: React.ElementType;
  /** Draws UI-Panel-Button-Glow behind the button, like a tutorial highlight. */
  glow?: boolean;
  sx?: SxProps;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'contained',
    size = 'medium',
    fullWidth,
    startIcon,
    endIcon,
    href,
    component,
    glow,
    disabled,
    type,
    sx,
    className,
    style,
    children,
    ...rest
  },
  ref,
) {
  const Comp: React.ElementType = component ?? (href ? 'a' : 'button');
  const isButton = Comp === 'button';
  return (
    <Comp
      ref={ref}
      href={href}
      type={isButton ? (type ?? 'button') : undefined}
      disabled={isButton ? disabled : undefined}
      aria-disabled={!isButton && disabled ? true : undefined}
      data-disabled={disabled ? '' : undefined}
      className={cx(
        'rc-button',
        'rc-focusable',
        `rc-button--${variant}`,
        `rc-button--${size}`,
        fullWidth && 'rc-button--full',
        glow && 'rc-button--glow',
        className,
      )}
      style={sxToStyle(sx, style)}
      {...rest}
    >
      {startIcon && <span className="rc-button__icon rc-button__icon--start">{startIcon}</span>}
      <span className="rc-button__label">{children}</span>
      {endIcon && <span className="rc-button__icon rc-button__icon--end">{endIcon}</span>}
    </Comp>
  );
});
