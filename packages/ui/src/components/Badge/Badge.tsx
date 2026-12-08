import * as React from 'react';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx, resolveColor, type Color } from '../../utils';
import './Badge.css';

export interface BadgeProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'color'> {
  badgeContent?: React.ReactNode;
  /**
   * - `standard`: a bare outlined number, like a bag item's stack count
   * - `pill`: count on a dark gem (MUI's bubble look)
   * - `dot`: a small glowing gem
   */
  variant?: 'standard' | 'pill' | 'dot';
  /** Default bottom-right, where WoW draws stack counts. */
  anchorOrigin?: { vertical: 'top' | 'bottom'; horizontal: 'left' | 'right' };
  max?: number;
  showZero?: boolean;
  invisible?: boolean;
  color?: Color | (string & {});
  sx?: SxProps;
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  {
    badgeContent,
    variant = 'standard',
    anchorOrigin = { vertical: 'bottom', horizontal: 'right' },
    max = 99,
    showZero = false,
    invisible: invisibleProp,
    color,
    sx,
    className,
    style,
    children,
    ...rest
  },
  ref,
) {
  let content = badgeContent;
  if (typeof content === 'number' && content > max) content = `${max}+`;
  const invisible =
    invisibleProp ??
    (variant !== 'dot' && (content == null || content === false || (badgeContent === 0 && !showZero)));
  return (
    <span ref={ref} className={cx('rc-badge', className)} style={sxToStyle(sx, style)} {...rest}>
      {children}
      <span
        className={cx(
          'rc-badge__badge',
          `rc-badge__badge--${variant}`,
          `rc-badge__badge--${anchorOrigin.vertical}-${anchorOrigin.horizontal}`,
          invisible && 'rc-badge__badge--invisible',
          !children && 'rc-badge__badge--standalone',
        )}
        style={color ? { ['--badge-color' as string]: resolveColor(color) } : undefined}
      >
        {variant === 'dot' ? null : content}
      </span>
    </span>
  );
});
