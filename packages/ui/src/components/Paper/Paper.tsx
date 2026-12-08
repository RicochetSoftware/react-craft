import * as React from 'react';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import './Paper.css';

export type PaperVariant = 'dialog' | 'dark' | 'tooltip' | 'box' | 'parchment' | 'plain';

export interface PaperProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Which WoW backdrop to draw:
   * - `dialog`: UI-DialogBox (StaticPopup, most panels)
   * - `dark`: dialog border over UI-DialogBox-Background-Dark (dropdown lists)
   * - `tooltip`: GameTooltip
   * - `box`: OptionsBox, a thin border with no fill
   * - `parchment`: quest/book paper
   * - `plain`: no backdrop
   */
  variant?: PaperVariant;
  /** MUI compatibility: 0 removes the backdrop's drop shadow. */
  elevation?: number;
  /** Remove the default inner padding. */
  disablePadding?: boolean;
  component?: React.ElementType;
  sx?: SxProps;
}

export const Paper = React.forwardRef<HTMLDivElement, PaperProps>(function Paper(
  { variant = 'dialog', elevation = 1, disablePadding, component: Comp = 'div', sx, className, style, ...rest },
  ref,
) {
  return (
    <Comp
      ref={ref}
      className={cx(
        'rc-paper',
        `rc-paper--${variant}`,
        variant === 'dialog' && 'rc-bd rc-bd--dialog',
        variant === 'dark' && 'rc-bd rc-bd--dialog rc-bd--dark',
        variant === 'tooltip' && 'rc-bd rc-bd--tooltip rc-bd--tinted',
        variant === 'box' && 'rc-bd rc-bd--box',
        elevation === 0 && 'rc-paper--flat',
        disablePadding && 'rc-paper--no-padding',
        className,
      )}
      style={sxToStyle(sx, style)}
      {...rest}
    />
  );
});
