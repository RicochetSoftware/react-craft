import * as React from 'react';
import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup } from '@base-ui/react/toggle-group';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import './ToggleButton.css';
import { useUiSound } from '../../theme/ThemeProvider';

interface GroupCtx {
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  fullWidth?: boolean;
}
const ToggleGroupContext = React.createContext<GroupCtx | null>(null);

export interface ToggleButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'value' | 'color'> {
  /** Identifies the button inside a ToggleButtonGroup. */
  value: string;
  selected?: boolean;
  defaultSelected?: boolean;
  /** MUI signature: (event, value). */
  onChange?: (event: React.MouseEvent<HTMLElement>, value: string) => void;
  size?: 'small' | 'medium' | 'large';
  fullWidth?: boolean;
  color?: string;
  sx?: SxProps;
}

/**
 * An action-button style toggle: thin tooltip edge, dark slot, and the
 * CheckButtonHilight gold frame (what WoW draws on an active/auto-repeat
 * action button) when pressed.
 */
export const ToggleButton = React.forwardRef<HTMLButtonElement, ToggleButtonProps>(function ToggleButton(
  { value, selected, defaultSelected, onChange, size, fullWidth, disabled, color: _color, sx, className, style, children, ...rest },
  ref,
) {
  const group = React.useContext(ToggleGroupContext);
  const play = useUiSound();
  const sz = size ?? group?.size ?? 'medium';
  return (
    <Toggle
      ref={ref}
      value={value}
      pressed={group ? undefined : selected}
      defaultPressed={group ? undefined : defaultSelected}
      onPressedChange={
        group
          ? undefined
          : (p, details) => {
              play(p ? 'igMainMenuOptionCheckBoxOn' : 'igMainMenuOptionCheckBoxOff');
              onChange?.(details.event as unknown as React.MouseEvent<HTMLElement>, value);
            }
      }
      disabled={disabled ?? group?.disabled}
      className={cx(
        'rc-toggle',
        'rc-focusable',
        `rc-toggle--${sz}`,
        (fullWidth ?? group?.fullWidth) && 'rc-toggle--full',
        className,
      )}
      style={sxToStyle(sx, style)}
      {...rest}
    >
      <span className="rc-toggle__content">{children}</span>
    </Toggle>
  );
});

export interface ToggleButtonGroupProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** With `exclusive`, a single value (or null); otherwise an array. */
  value?: string | string[] | null;
  defaultValue?: string | string[] | null;
  /** MUI signature: (event, value). */
  onChange?: (event: React.MouseEvent<HTMLElement>, value: string | string[] | null) => void;
  exclusive?: boolean;
  orientation?: 'horizontal' | 'vertical';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  fullWidth?: boolean;
  color?: string;
  sx?: SxProps;
}

const toArray = (v: string | string[] | null | undefined) => (v == null ? undefined : Array.isArray(v) ? v : [v]);

export const ToggleButtonGroup = React.forwardRef<HTMLDivElement, ToggleButtonGroupProps>(function ToggleButtonGroup(
  {
    value,
    defaultValue,
    onChange,
    exclusive,
    orientation = 'horizontal',
    size,
    disabled,
    fullWidth,
    color: _color,
    sx,
    className,
    style,
    children,
    ...rest
  },
  ref,
) {
  const ctx = React.useMemo(() => ({ size, disabled, fullWidth }), [size, disabled, fullWidth]);
  const play = useUiSound();
  return (
    <ToggleGroupContext.Provider value={ctx}>
      <ToggleGroup
        ref={ref}
        value={value === null ? [] : toArray(value)}
        defaultValue={toArray(defaultValue)}
        onValueChange={(next, details) => {
          play('igMainMenuOptionCheckBoxOn');
          const ev = details.event as unknown as React.MouseEvent<HTMLElement>;
          onChange?.(ev, exclusive ? (next[0] ?? null) : next);
        }}
        multiple={!exclusive}
        orientation={orientation}
        disabled={disabled}
        className={cx('rc-togglegroup', `rc-togglegroup--${orientation}`, fullWidth && 'rc-togglegroup--full', className)}
        style={sxToStyle(sx, style)}
        {...rest}
      >
        {children}
      </ToggleGroup>
    </ToggleGroupContext.Provider>
  );
});
