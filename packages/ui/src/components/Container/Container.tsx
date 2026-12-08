import * as React from 'react';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import './Container.css';

export type Breakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Max width: MUI's breakpoints in WoW UI units (sm 600, md 900, lg 1200, xl 1536), or false for none. */
  maxWidth?: Breakpoint | false;
  /** Width snaps to the breakpoint instead of being fluid. */
  fixed?: boolean;
  disableGutters?: boolean;
  component?: React.ElementType;
  sx?: SxProps;
}

/** MUI Container: centers content horizontally with side gutters. */
export const Container = React.forwardRef<HTMLDivElement, ContainerProps>(function Container(
  { maxWidth = 'lg', fixed, disableGutters, component: Comp = 'div', className, style, sx, ...rest },
  ref,
) {
  return (
    <Comp
      ref={ref}
      className={cx(
        'rc-container',
        maxWidth && `rc-container--${maxWidth}`,
        fixed && 'rc-container--fixed',
        disableGutters && 'rc-container--no-gutters',
        className,
      )}
      style={sxToStyle(sx, style)}
      {...rest}
    />
  );
});
