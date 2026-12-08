import * as React from 'react';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import './IconButton.css';
import { useUiSound } from '../../theme/ThemeProvider';
import type { UiSound } from '../../theme/sound';

export type IconButtonVariant =
  | 'default'
  | 'close'
  | 'plus'
  | 'minus'
  | 'prev'
  | 'next'
  | 'scrollUp'
  | 'scrollDown';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * Which stock WoW button to draw. `default` renders `children` (an icon)
   * with UI-Common-MouseHilight on hover.
   * - `close`: UIPanelCloseButton
   * - `plus` / `minus`: UI-PlusButton / UI-MinusButton (quest log headers)
   * - `prev` / `next`: UI-SpellbookIcon-PrevPage / NextPage
   * - `scrollUp` / `scrollDown`: UIPanelScrollUp/DownButtonTemplate
   */
  variant?: IconButtonVariant;
  size?: 'small' | 'medium' | 'large';
  /** MUI compatibility; WoW buttons have no edge offset. */
  edge?: 'start' | 'end' | false;
  color?: string;
  href?: string;
  /**
   * Click sound: a UI sound name, or `false` for none. Defaults follow the stock
   * buttons: plus/minus the options +/- (CheckBoxOn), prev/next a page turn,
   * scroll arrows UChatScrollButton, `default` igMainMenuOption; `close` plays
   * nothing itself (the panel it closes does).
   */
  sound?: UiSound | false;
  sx?: SxProps;
}

const DEFAULT_SOUND: Record<IconButtonVariant, UiSound | false> = {
  default: 'igMainMenuOption',
  close: false,
  plus: 'igMainMenuOptionCheckBoxOn',
  minus: 'igMainMenuOptionCheckBoxOn',
  prev: 'igAbiliityPageTurn',
  next: 'igAbiliityPageTurn',
  scrollUp: 'UChatScrollButton',
  scrollDown: 'UChatScrollButton',
};

/** Accessible names for the stock art variants when none is given. */
const DEFAULT_LABEL: Partial<Record<IconButtonVariant, string>> = {
  close: 'Close',
  plus: 'Expand',
  minus: 'Collapse',
  prev: 'Previous page',
  next: 'Next page',
  scrollUp: 'Scroll up',
  scrollDown: 'Scroll down',
};

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { variant = 'default', size = 'medium', edge: _edge, color, href, disabled, type, sound, onClick, sx, className, style, children, ...rest },
  ref,
) {
  const play = useUiSound();
  const click = (e: React.MouseEvent<HTMLButtonElement & HTMLAnchorElement>) => {
    const s = sound ?? DEFAULT_SOUND[variant];
    if (!disabled && s) play(s);
    onClick?.(e);
  };
  const label = rest['aria-label'] ?? (children ? undefined : DEFAULT_LABEL[variant]);
  const common = {
    className: cx(
      'rc-iconbtn',
      'rc-focusable',
      `rc-iconbtn--${variant}`,
      `rc-iconbtn--${size}`,
      className,
    ),
    style: sxToStyle(sx, { color, ...style }),
    'data-disabled': disabled ? '' : undefined,
    'aria-label': label,
    onClick: click,
  };
  if (href) {
    return (
      <a
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={disabled ? undefined : href}
        aria-disabled={disabled || undefined}
        {...common}
        {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {children}
      </a>
    );
  }
  return (
    <button ref={ref} type={type ?? 'button'} disabled={disabled} {...rest} {...common}>
      {children}
    </button>
  );
});
