import * as React from 'react';
import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import { useFormControl } from '../FormControl/FormControl';
import './Checkbox.css';
import { useUiSound } from '../../theme/ThemeProvider';

export interface CheckboxProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'onChange' | 'defaultChecked' | 'color'> {
  checked?: boolean;
  defaultChecked?: boolean;
  /** MUI signature: (event, checked). */
  onChange?: (event: React.ChangeEvent<HTMLInputElement>, checked: boolean) => void;
  /** Mixed state: drawn with UI-CheckBox-Check-Disabled (the grey tick). */
  indeterminate?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  name?: string;
  value?: string;
  id?: string;
  size?: 'small' | 'medium' | 'large';
  inputRef?: React.Ref<HTMLInputElement>;
  /** MUI compatibility; WoW checkboxes are always gold. */
  color?: string;
  sx?: SxProps;
}

/**
 * UICheckButtonTemplate: UI-CheckBox-Up/Down, UI-CheckBox-Highlight (ADD),
 * UI-CheckBox-Check and UI-CheckBox-Check-Disabled.
 */
export const Checkbox = React.forwardRef<HTMLSpanElement, CheckboxProps>(function Checkbox(
  {
    checked,
    defaultChecked,
    onChange,
    indeterminate,
    disabled,
    readOnly,
    required,
    name,
    value,
    id,
    size = 'medium',
    inputRef,
    color: _color,
    sx,
    className,
    style,
    ...rest
  },
  ref,
) {
  const fc = useFormControl();
  const play = useUiSound();
  return (
    <BaseCheckbox.Root
      ref={ref}
      checked={checked}
      defaultChecked={defaultChecked}
      indeterminate={indeterminate}
      disabled={disabled ?? fc?.disabled}
      readOnly={readOnly}
      required={required ?? fc?.required}
      name={name}
      value={value}
      id={id}
      inputRef={inputRef}
      onCheckedChange={(next, details) => {
        play(next ? 'igMainMenuOptionCheckBoxOn' : 'igMainMenuOptionCheckBoxOff');
        onChange?.(details.event as unknown as React.ChangeEvent<HTMLInputElement>, next);
      }}
      className={cx('rc-checkbox', 'rc-focusable', `rc-checkbox--${size}`, className)}
      style={sxToStyle(sx, style)}
      {...rest}
    >
      <BaseCheckbox.Indicator className="rc-checkbox__check" keepMounted />
    </BaseCheckbox.Root>
  );
});
