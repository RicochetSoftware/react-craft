import * as React from 'react';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import './Divider.css';

export interface DividerProps extends React.HTMLAttributes<HTMLElement> {
  orientation?: 'horizontal' | 'vertical';
  /** `fullWidth`, or `inset`/`middle` margins as in MUI. */
  variant?: 'fullWidth' | 'inset' | 'middle';
  /** For vertical dividers inside a flex container. */
  flexItem?: boolean;
  textAlign?: 'center' | 'left' | 'right';
  /** `ornate`: UI-DialogBox-Divider art; `line`: a thin gold rule. */
  look?: 'ornate' | 'line';
  component?: React.ElementType;
  sx?: SxProps;
}

/** MUI `Divider` drawn with UI-DialogBox-Divider (StaticPopup separator). */
export const Divider = React.forwardRef<HTMLElement, DividerProps>(function Divider(
  {
    orientation = 'horizontal',
    variant = 'fullWidth',
    flexItem,
    textAlign = 'center',
    look = 'ornate',
    component,
    sx,
    className,
    style,
    children,
    ...rest
  },
  ref,
) {
  const hasText = children != null && children !== false;
  const Comp = component ?? (hasText || orientation === 'vertical' ? 'div' : 'hr');
  return (
    <Comp
      ref={ref}
      role={Comp === 'hr' ? undefined : 'separator'}
      aria-orientation={orientation === 'vertical' ? 'vertical' : undefined}
      className={cx(
        'rc-divider',
        `rc-divider--${orientation}`,
        `rc-divider--${variant}`,
        `rc-divider--${look}`,
        flexItem && 'rc-divider--flex-item',
        hasText && `rc-divider--text rc-divider--text-${textAlign}`,
        className,
      )}
      style={sxToStyle(sx, style)}
      {...rest}
    >
      {hasText ? <span className="rc-divider__text">{children}</span> : null}
    </Comp>
  );
});
