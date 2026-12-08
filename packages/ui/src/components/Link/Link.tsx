import * as React from 'react';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx, resolveColor, type Color } from '../../utils';
import './Link.css';

export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /** MUI: when to underline. Default `hover`. */
  underline?: 'none' | 'hover' | 'always';
  /** Palette name, item quality or CSS color. Default gold (NORMAL_FONT_COLOR). */
  color?: Color | (string & {});
  /** Render the label in [brackets], like an item or quest link in chat. */
  bracketed?: boolean;
  component?: React.ElementType;
  sx?: SxProps;
}

/** Gold text link that turns white on hover, like WoW's hyperlinks. */
export const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { underline = 'hover', color, bracketed, component: Comp = 'a', className, style, sx, children, ...rest },
  ref,
) {
  const hasColor = color && color !== 'primary';
  return (
    <Comp
      ref={ref}
      className={cx('rc-link', 'rc-focusable', `rc-link--underline-${underline}`, hasColor && 'rc-link--colored', className)}
      style={sxToStyle(sx, { ...(hasColor ? { ['--rc-link-color' as string]: resolveColor(color) } : null), ...style })}
      {...rest}
    >
      {bracketed ? <>[{children}]</> : children}
    </Comp>
  );
});
