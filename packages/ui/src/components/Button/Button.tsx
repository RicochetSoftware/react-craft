import * as React from 'react';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import './Button.css';
import { useUiSound } from '../../theme/ThemeProvider';
import type { UiSound } from '../../theme/sound';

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
  /** Link attributes, used with `href` (as in MUI). */
  target?: React.AnchorHTMLAttributes<HTMLAnchorElement>['target'];
  rel?: string;
  download?: React.AnchorHTMLAttributes<HTMLAnchorElement>['download'];
  component?: React.ElementType;
  /** Draws UI-Panel-Button-Glow behind the button, like a tutorial highlight. */
  glow?: boolean;
  /** Click sound: a UI sound name, or `false` for none. Default igMainMenuOption. */
  sound?: UiSound | false;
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
    sound,
    disabled,
    type,
    onClick,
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
  const play = useUiSound();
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
      onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
        if (!disabled) play('igMainMenuOption', sound);
        onClick?.(e);
      }}
      {...rest}
    >
      {startIcon && <span className="rc-button__icon rc-button__icon--start">{startIcon}</span>}
      <span className="rc-button__label">{children}</span>
      {endIcon && <span className="rc-button__icon rc-button__icon--end">{endIcon}</span>}
    </Comp>
  );
});
