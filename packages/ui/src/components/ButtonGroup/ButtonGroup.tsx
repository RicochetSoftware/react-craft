import * as React from 'react';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import type { ButtonSize, ButtonVariant } from '../Button/Button';
import './ButtonGroup.css';

export interface ButtonGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  orientation?: 'horizontal' | 'vertical';
  disabled?: boolean;
  fullWidth?: boolean;
  sx?: SxProps;
}

/**
 * MUI ButtonGroup. WoW never fuses buttons into one bar, so the group keeps
 * each panel button whole and packs them edge to edge, like the
 * Accept/Decline pairs on StaticPopup. Group props are forwarded to every
 * child that doesn't set its own.
 */
export const ButtonGroup = React.forwardRef<HTMLDivElement, ButtonGroupProps>(function ButtonGroup(
  { variant, size, orientation = 'horizontal', disabled, fullWidth, sx, className, style, children, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      role="group"
      className={cx(
        'rc-btngroup',
        `rc-btngroup--${orientation}`,
        fullWidth && 'rc-btngroup--full',
        className,
      )}
      style={sxToStyle(sx, style)}
      {...rest}
    >
      {React.Children.map(children, (child) => {
        if (!React.isValidElement<Record<string, unknown>>(child)) return child;
        const p = child.props;
        return React.cloneElement(child, {
          variant: p.variant ?? variant,
          size: p.size ?? size,
          disabled: p.disabled ?? disabled,
          fullWidth: p.fullWidth ?? (fullWidth || undefined),
        });
      })}
    </div>
  );
});
