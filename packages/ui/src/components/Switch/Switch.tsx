import * as React from 'react';
import { Switch as BaseSwitch } from '@base-ui/react/switch';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import { useFormControl } from '../FormControl/FormControl';
import './Switch.css';
import { useUiSound } from '../../theme/ThemeProvider';

export interface SwitchProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'onChange' | 'defaultChecked' | 'color'> {
  checked?: boolean;
  defaultChecked?: boolean;
  /** MUI signature: (event, checked). */
  onChange?: (event: React.ChangeEvent<HTMLInputElement>, checked: boolean) => void;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  name?: string;
  value?: string;
  id?: string;
  size?: 'small' | 'medium';
  inputRef?: React.Ref<HTMLInputElement>;
  /** Fill color when on: a power-bar color or any CSS color. Default: health green. */
  color?: 'health' | 'mana' | 'rage' | 'energy' | 'focus' | 'runic' | (string & {});
  sx?: SxProps;
}

const POWER = new Set(['health', 'mana', 'rage', 'energy', 'focus', 'runic']);

/**
 * WoW has no switch, so this is assembled from stock parts: the
 * OptionsSliderTemplate groove (slider backdrop) as the track, the
 * UI-StatusBar texture as the "on" fill, and the slider knob as the thumb.
 */
export const Switch = React.forwardRef<HTMLSpanElement, SwitchProps>(function Switch(
  {
    checked,
    defaultChecked,
    onChange,
    disabled,
    readOnly,
    required,
    name,
    value,
    id,
    size = 'medium',
    inputRef,
    color = 'health',
    sx,
    className,
    style,
    ...rest
  },
  ref,
) {
  const fc = useFormControl();
  const play = useUiSound();
  const fill = POWER.has(color) ? `var(--rc-power-${color})` : color;
  return (
    <BaseSwitch.Root
      ref={ref}
      checked={checked}
      defaultChecked={defaultChecked}
      disabled={disabled ?? fc?.disabled}
      readOnly={readOnly}
      required={required}
      name={name}
      value={value}
      id={id}
      inputRef={inputRef}
      onCheckedChange={(next, details) => {
        play(next ? 'igMainMenuOptionCheckBoxOn' : 'igMainMenuOptionCheckBoxOff');
        onChange?.(details.event as unknown as React.ChangeEvent<HTMLInputElement>, next);
      }}
      className={cx('rc-switch', 'rc-focusable', `rc-switch--${size}`, className)}
      style={sxToStyle(sx, { ['--sw-fill' as string]: fill, ...style })}
      {...rest}
    >
      <span className="rc-switch__track rc-bd rc-bd--slider" aria-hidden>
        <span className="rc-switch__fill" />
      </span>
      <BaseSwitch.Thumb className="rc-switch__thumb" />
    </BaseSwitch.Root>
  );
});
