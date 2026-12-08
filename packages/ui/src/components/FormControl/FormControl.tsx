import * as React from 'react';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import './FormControl.css';

/* ------------------------------------------------------------------------ */
/* FormControl context: shares disabled/error/required/id with its parts.    */
/* ------------------------------------------------------------------------ */

export interface FormControlState {
  disabled?: boolean;
  error?: boolean;
  required?: boolean;
  fullWidth?: boolean;
  size?: 'small' | 'medium';
  /** id of the input inside, for label htmlFor */
  inputId?: string;
  /** id of the helper text, for aria-describedby */
  helperId?: string;
}

const FormControlContext = React.createContext<FormControlState | null>(null);

export function useFormControl(): FormControlState | null {
  return React.useContext(FormControlContext);
}

export interface FormControlProps extends React.HTMLAttributes<HTMLDivElement> {
  disabled?: boolean;
  error?: boolean;
  required?: boolean;
  fullWidth?: boolean;
  size?: 'small' | 'medium';
  margin?: 'none' | 'dense' | 'normal';
  /** MUI compatibility; all variants share the InputBoxTemplate look. */
  variant?: 'outlined' | 'filled' | 'standard';
  component?: React.ElementType;
  sx?: SxProps;
}

export const FormControl = React.forwardRef<HTMLDivElement, FormControlProps>(function FormControl(
  {
    disabled,
    error,
    required,
    fullWidth,
    size = 'medium',
    margin = 'none',
    variant: _variant,
    component: Comp = 'div',
    sx,
    className,
    style,
    id,
    ...rest
  },
  ref,
) {
  const auto = React.useId();
  const base = id ?? `rc-fc${auto.replace(/:/g, '')}`;
  const value = React.useMemo<FormControlState>(
    () => ({ disabled, error, required, fullWidth, size, inputId: `${base}-input`, helperId: `${base}-helper` }),
    [disabled, error, required, fullWidth, size, base],
  );
  return (
    <FormControlContext.Provider value={value}>
      <Comp
        ref={ref}
        id={id}
        className={cx(
          'rc-formcontrol',
          `rc-formcontrol--margin-${margin}`,
          fullWidth && 'rc-formcontrol--full',
          disabled && 'rc-formcontrol--disabled',
          error && 'rc-formcontrol--error',
          className,
        )}
        style={sxToStyle(sx, style)}
        {...rest}
      />
    </FormControlContext.Provider>
  );
});

/* ------------------------------------------------------------------------ */

export interface FormLabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  disabled?: boolean;
  error?: boolean;
  required?: boolean;
  focused?: boolean;
  component?: React.ElementType;
  sx?: SxProps;
}

/** Gold GameFontNormal label, red when the control has an error. */
export const FormLabel = React.forwardRef<HTMLLabelElement, FormLabelProps>(function FormLabel(
  { disabled, error, required, focused: _focused, component: Comp = 'label', sx, className, style, children, ...rest },
  ref,
) {
  const fc = useFormControl();
  const isDisabled = disabled ?? fc?.disabled;
  const isError = error ?? fc?.error;
  const isRequired = required ?? fc?.required;
  return (
    <Comp
      ref={ref}
      className={cx(
        'rc-formlabel',
        'rc-font-GameFontNormal',
        isDisabled && 'rc-formlabel--disabled',
        isError && 'rc-formlabel--error',
        className,
      )}
      style={sxToStyle(sx, {
        // inline: must beat the generated font-object color
        color: isError ? 'var(--rc-color-red)' : isDisabled ? 'var(--rc-color-gray)' : undefined,
        ...style,
      })}
      {...rest}
    >
      {children}
      {isRequired && (
        <span aria-hidden className="rc-formlabel__asterisk">
          {' *'}
        </span>
      )}
    </Comp>
  );
});

/* ------------------------------------------------------------------------ */

export interface FormHelperTextProps extends React.HTMLAttributes<HTMLParagraphElement> {
  error?: boolean;
  disabled?: boolean;
  component?: React.ElementType;
  sx?: SxProps;
}

export const FormHelperText = React.forwardRef<HTMLParagraphElement, FormHelperTextProps>(function FormHelperText(
  { error, disabled, component: Comp = 'p', sx, className, style, id, ...rest },
  ref,
) {
  const fc = useFormControl();
  const isError = error ?? fc?.error;
  const isDisabled = disabled ?? fc?.disabled;
  return (
    <Comp
      ref={ref}
      id={id ?? fc?.helperId}
      className={cx('rc-helpertext', isError && 'rc-helpertext--error', isDisabled && 'rc-helpertext--disabled', className)}
      style={sxToStyle(sx, style)}
      {...rest}
    />
  );
});

/* ------------------------------------------------------------------------ */

export interface FormGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  row?: boolean;
  sx?: SxProps;
}

export const FormGroup = React.forwardRef<HTMLDivElement, FormGroupProps>(function FormGroup(
  { row, sx, className, style, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      role="group"
      className={cx('rc-formgroup', row && 'rc-formgroup--row', className)}
      style={sxToStyle(sx, style)}
      {...rest}
    />
  );
});

/* ------------------------------------------------------------------------ */

export interface FormControlLabelProps extends Omit<React.LabelHTMLAttributes<HTMLLabelElement>, 'onChange'> {
  /** A Checkbox, Radio or Switch element. */
  control: React.ReactElement<Record<string, unknown>>;
  label: React.ReactNode;
  labelPlacement?: 'end' | 'start' | 'top' | 'bottom';
  disabled?: boolean;
  required?: boolean;
  /** Forwarded to the control (e.g. a Radio's value inside a RadioGroup). */
  value?: unknown;
  checked?: boolean;
  name?: string;
  onChange?: (event: React.SyntheticEvent, checked: boolean) => void;
  inputRef?: React.Ref<HTMLInputElement>;
  slotProps?: { typography?: React.HTMLAttributes<HTMLSpanElement> };
  sx?: SxProps;
}

/**
 * Wraps a control with its text, like UICheckButtonTemplate's $parentText
 * (GameFontNormalSmall, anchored to the right of the box).
 */
export const FormControlLabel = React.forwardRef<HTMLLabelElement, FormControlLabelProps>(function FormControlLabel(
  {
    control,
    label,
    labelPlacement = 'end',
    disabled,
    required,
    value,
    checked,
    name,
    onChange,
    inputRef,
    slotProps,
    sx,
    className,
    style,
    ...rest
  },
  ref,
) {
  const fc = useFormControl();
  const cp = control.props;
  const isDisabled = (cp.disabled as boolean | undefined) ?? disabled ?? fc?.disabled;
  const forwarded: Record<string, unknown> = { disabled: isDisabled };
  if (value !== undefined && cp.value === undefined) forwarded.value = value;
  if (checked !== undefined && cp.checked === undefined) forwarded.checked = checked;
  if (name !== undefined && cp.name === undefined) forwarded.name = name;
  if (onChange && cp.onChange === undefined) forwarded.onChange = onChange;
  if (inputRef && cp.inputRef === undefined) forwarded.inputRef = inputRef;
  if (required && cp.required === undefined) forwarded.required = required;

  return (
    <label
      ref={ref}
      className={cx(
        'rc-fcl',
        `rc-fcl--${labelPlacement}`,
        isDisabled && 'rc-fcl--disabled',
        className,
      )}
      style={sxToStyle(sx, style)}
      {...rest}
    >
      {React.cloneElement(control, forwarded)}
      <span
        {...slotProps?.typography}
        className={cx('rc-fcl__label', 'rc-font-GameFontNormal', slotProps?.typography?.className)}
        style={{ color: isDisabled ? 'var(--rc-color-gray)' : undefined, ...slotProps?.typography?.style }}
      >
        {label}
        {required && <span aria-hidden className="rc-formlabel__asterisk">{' *'}</span>}
      </span>
    </label>
  );
});
