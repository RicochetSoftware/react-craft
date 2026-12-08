import * as React from 'react';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import { FormControl, FormHelperText, FormLabel, useFormControl } from '../FormControl/FormControl';
import './TextField.css';

/* ------------------------------------------------------------------------ */
/* Input: InputBoxTemplate (Common-Input-Border 3-slice, ChatFontNormal)      */
/* ------------------------------------------------------------------------ */

type NativeInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'>;

export interface InputProps extends Omit<NativeInputProps, 'onChange'> {
  onChange?: React.ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement>;
  error?: boolean;
  fullWidth?: boolean;
  size?: 'small' | 'medium';
  startAdornment?: React.ReactNode;
  endAdornment?: React.ReactNode;
  /** Renders a <textarea> inside the OptionsBox backdrop, like the macro editor. */
  multiline?: boolean;
  rows?: number;
  minRows?: number;
  maxRows?: number;
  inputRef?: React.Ref<HTMLInputElement | HTMLTextAreaElement>;
  inputProps?: Record<string, unknown>;
  /** Root (wrapper) props */
  slotProps?: { root?: React.HTMLAttributes<HTMLDivElement> };
  sx?: SxProps;
}

export const Input = React.forwardRef<HTMLDivElement, InputProps>(function Input(
  {
    error,
    fullWidth,
    size,
    startAdornment,
    endAdornment,
    multiline,
    rows,
    minRows,
    maxRows,
    inputRef,
    inputProps,
    slotProps,
    disabled,
    required,
    id,
    sx,
    className,
    style,
    ...rest
  },
  ref,
) {
  const fc = useFormControl();
  const isDisabled = disabled ?? fc?.disabled;
  const isError = error ?? fc?.error;
  const isFull = fullWidth ?? fc?.fullWidth;
  const sz = size ?? fc?.size ?? 'medium';
  const fieldId = id ?? fc?.inputId;
  const describedBy = fc?.helperId;

  const common = {
    id: fieldId,
    disabled: isDisabled,
    required: required ?? fc?.required,
    'aria-invalid': isError || undefined,
    'aria-describedby': rest['aria-describedby'] ?? describedBy,
    className: 'rc-input__field',
    ...inputProps,
  };

  return (
    <div
      ref={ref}
      {...slotProps?.root}
      className={cx(
        'rc-input',
        multiline ? 'rc-input--multiline rc-bd rc-bd--box' : 'rc-input--single',
        `rc-input--${sz}`,
        isFull && 'rc-input--full',
        isError && 'rc-input--error',
        isDisabled && 'rc-input--disabled',
        className,
      )}
      style={sxToStyle(sx, style)}
    >
      {startAdornment}
      {multiline ? (
        <textarea
          ref={inputRef as React.Ref<HTMLTextAreaElement>}
          rows={rows ?? minRows ?? 3}
          style={maxRows ? { maxHeight: `calc(${maxRows} * 1.3em + 2px)` } : undefined}
          {...(rest as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
          {...common}
        />
      ) : (
        <input ref={inputRef as React.Ref<HTMLInputElement>} {...rest} {...common} />
      )}
      {endAdornment}
    </div>
  );
});

/** MUI aliases: every variant draws the same WoW edit box. */
export const OutlinedInput = Input;
export const FilledInput = Input;

/* ------------------------------------------------------------------------ */

export interface InputLabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  error?: boolean;
  disabled?: boolean;
  required?: boolean;
  /** MUI compatibility; WoW labels always sit above the box. */
  shrink?: boolean;
  sx?: SxProps;
}

export const InputLabel = React.forwardRef<HTMLLabelElement, InputLabelProps>(function InputLabel(
  { shrink: _shrink, htmlFor, className, ...rest },
  ref,
) {
  const fc = useFormControl();
  return <FormLabel ref={ref} htmlFor={htmlFor ?? fc?.inputId} className={cx('rc-inputlabel', className)} {...rest} />;
});

/* ------------------------------------------------------------------------ */

export interface InputAdornmentProps extends React.HTMLAttributes<HTMLSpanElement> {
  position: 'start' | 'end';
  disablePointerEvents?: boolean;
  sx?: SxProps;
}

export const InputAdornment = React.forwardRef<HTMLSpanElement, InputAdornmentProps>(function InputAdornment(
  { position, disablePointerEvents, sx, className, style, ...rest },
  ref,
) {
  return (
    <span
      ref={ref}
      className={cx('rc-adornment', `rc-adornment--${position}`, className)}
      style={sxToStyle(sx, { pointerEvents: disablePointerEvents ? 'none' : undefined, ...style })}
      {...rest}
    />
  );
});

/* ------------------------------------------------------------------------ */
/* TextField = FormControl + InputLabel + Input + FormHelperText             */
/* ------------------------------------------------------------------------ */

export interface TextFieldProps extends Omit<InputProps, 'sx'> {
  label?: React.ReactNode;
  helperText?: React.ReactNode;
  variant?: 'outlined' | 'filled' | 'standard';
  margin?: 'none' | 'dense' | 'normal';
  /** MUI's InputProps/slotProps.input: props for the Input wrapper. */
  InputProps?: Partial<InputProps>;
  InputLabelProps?: Partial<InputLabelProps>;
  FormHelperTextProps?: Partial<React.HTMLAttributes<HTMLParagraphElement>>;
  sx?: SxProps;
}

export const TextField = React.forwardRef<HTMLDivElement, TextFieldProps>(function TextField(
  {
    label,
    helperText,
    variant: _variant,
    margin,
    error,
    disabled,
    required,
    fullWidth,
    size,
    id,
    InputProps,
    InputLabelProps,
    FormHelperTextProps,
    sx,
    className,
    style,
    ...inputRest
  },
  ref,
) {
  return (
    <FormControl
      ref={ref}
      id={id ? `${id}-root` : undefined}
      error={error}
      disabled={disabled}
      required={required}
      fullWidth={fullWidth}
      size={size === 'small' ? 'small' : 'medium'}
      margin={margin}
      className={cx('rc-textfield', className)}
      sx={sx}
      style={style}
    >
      {label != null && <InputLabel htmlFor={id} {...InputLabelProps}>{label}</InputLabel>}
      <Input id={id} {...inputRest} {...InputProps} />
      {helperText != null && <FormHelperText {...FormHelperTextProps}>{helperText}</FormHelperText>}
    </FormControl>
  );
});
