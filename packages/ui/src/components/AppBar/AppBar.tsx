import * as React from 'react';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import './AppBar.css';

/*
 * MainMenuBar (mainmenubar.xml): UI-MainMenuBar-Dwarf art, 44 units of panel
 * below a 10-unit XP strip; MainMenuBarLeftEndCap / RightEndCap gryphons
 * (128x128, art in the bottom 74 rows) overlap each end of the bar by 32 units.
 */

export interface AppBarProps extends React.HTMLAttributes<HTMLElement> {
  position?: 'fixed' | 'absolute' | 'sticky' | 'static' | 'relative';
  /** `bottom` puts it where the real MainMenuBar is. Only used with fixed/absolute/sticky. */
  edge?: 'top' | 'bottom';
  /** Gryphon (dwarf) or lion (human) endcaps at each end; `false` for none. */
  endcaps?: 'dwarf' | 'human' | false;
  /** `panel`: MainMenuBar stone; `transparent`: no art. */
  color?: 'panel' | 'transparent';
  component?: React.ElementType;
  sx?: SxProps;
}

export const AppBar = React.forwardRef<HTMLElement, AppBarProps>(function AppBar(
  { position = 'static', edge = 'top', endcaps = false, color = 'panel', component: Comp = 'header', sx, className, style, children, ...rest },
  ref,
) {
  return (
    <Comp
      ref={ref}
      className={cx(
        'rc-appbar',
        `rc-appbar--${position}`,
        `rc-appbar--${edge}`,
        `rc-appbar--${color}`,
        endcaps && 'rc-appbar--endcaps',
        className,
      )}
      style={sxToStyle(sx, style)}
      {...rest}
    >
      {children}
      {endcaps && (
        <>
          <span className={cx('rc-appbar__endcap', 'rc-appbar__endcap--left', `rc-appbar__endcap--${endcaps}`)} aria-hidden />
          <span className={cx('rc-appbar__endcap', 'rc-appbar__endcap--right', `rc-appbar__endcap--${endcaps}`)} aria-hidden />
        </>
      )}
    </Comp>
  );
});

export interface ToolbarProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'regular' | 'dense';
  disableGutters?: boolean;
  component?: React.ElementType;
  sx?: SxProps;
}

export const Toolbar = React.forwardRef<HTMLDivElement, ToolbarProps>(function Toolbar(
  { variant = 'regular', disableGutters, component: Comp = 'div', sx, className, style, ...rest },
  ref,
) {
  return (
    <Comp
      ref={ref}
      className={cx('rc-toolbar', `rc-toolbar--${variant}`, disableGutters && 'rc-toolbar--no-gutters', className)}
      style={sxToStyle(sx, style)}
      {...rest}
    />
  );
});
