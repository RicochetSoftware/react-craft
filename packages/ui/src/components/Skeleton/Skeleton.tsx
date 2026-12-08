import * as React from 'react';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx, u } from '../../utils';
import './Skeleton.css';

export interface SkeletonProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'text' | 'rectangular' | 'rounded' | 'circular';
  animation?: 'pulse' | 'wave' | false;
  /** WoW units when a number. */
  width?: number | string;
  height?: number | string;
  component?: React.ElementType;
  sx?: SxProps;
}

/** MUI `Skeleton`: a dim, shimmering placeholder (like an uncached item tooltip). */
export const Skeleton = React.forwardRef<HTMLSpanElement, SkeletonProps>(function Skeleton(
  { variant = 'text', animation = 'pulse', width, height, component: Comp = 'span', sx, className, style, children, ...rest },
  ref,
) {
  return (
    <Comp
      ref={ref}
      aria-hidden
      className={cx(
        'rc-skeleton',
        `rc-skeleton--${variant}`,
        animation && `rc-skeleton--${animation}`,
        children != null && 'rc-skeleton--with-children',
        className,
      )}
      style={sxToStyle(sx, { width: u(width), height: u(height), ...style })}
      {...rest}
    >
      {children}
    </Comp>
  );
});
