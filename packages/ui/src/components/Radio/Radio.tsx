import * as React from 'react';
import { Radio as BaseRadio } from '@base-ui/react/radio';
import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import { useFormControl } from '../FormControl/FormControl';
import './Radio.css';
import { useUiSound } from '../../theme/ThemeProvider';

export interface RadioProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'color'> {
  /** Required inside a RadioGroup (FormControlLabel forwards its `value`). */
  value?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  id?: string;
  size?: 'small' | 'medium' | 'large';
  inputRef?: React.Ref<HTMLInputElement>;
  color?: string;
  sx?: SxProps;
}

/**
 * UIRadioButtonTemplate: one 64x16 atlas, sliced by texCoords into
 * Normal (ring), Checked (gold dot) and Highlight (blue, ADD).
 */
export const Radio = React.forwardRef<HTMLSpanElement, RadioProps>(function Radio(
  { value, disabled, readOnly, required, id, size = 'medium', inputRef, color: _color, sx, className, style, ...rest },
  ref,
) {
  const fc = useFormControl();
  return (
    <BaseRadio.Root
      ref={ref}
      value={value}
      disabled={disabled ?? fc?.disabled}
      readOnly={readOnly}
      required={required}
      id={id}
      inputRef={inputRef}
      className={cx('rc-radio', 'rc-focusable', `rc-radio--${size}`, className)}
      style={sxToStyle(sx, style)}
      {...rest}
    >
      <BaseRadio.Indicator className="rc-radio__dot" keepMounted />
    </BaseRadio.Root>
  );
});

export interface RadioGroupProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  value?: string | null;
  defaultValue?: string;
  /** MUI signature: (event, value). */
  onChange?: (event: React.ChangeEvent<HTMLInputElement>, value: string) => void;
  name?: string;
  row?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  sx?: SxProps;
}

export const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(function RadioGroup(
  { value, defaultValue, onChange, name, row, disabled, readOnly, required, sx, className, style, ...rest },
  ref,
) {
  const fc = useFormControl();
  const play = useUiSound();
  return (
    <BaseRadioGroup
      ref={ref}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(v, details) => {
        play('igMainMenuOptionCheckBoxOn');
        onChange?.(details.event as unknown as React.ChangeEvent<HTMLInputElement>, v as string);
      }}
      name={name}
      disabled={disabled ?? fc?.disabled}
      readOnly={readOnly}
      required={required ?? fc?.required}
      className={cx('rc-radiogroup', row && 'rc-radiogroup--row', className)}
      style={sxToStyle(sx, style)}
      {...rest}
    />
  );
});
