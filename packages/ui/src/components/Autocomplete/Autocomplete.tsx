import * as React from 'react';
import { Combobox } from '@base-ui/react/combobox';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import { usePortalThemeProps, useTheme, useUiSound } from '../../theme/ThemeProvider';
import { FormControl, FormHelperText } from '../FormControl/FormControl';
import { InputLabel } from '../TextField/TextField';
import '../TextField/TextField.css';
import './Autocomplete.css';

export interface AutocompleteProps<T, Multiple extends boolean | undefined = false> {
  options: readonly T[];
  multiple?: Multiple;
  value?: Multiple extends true ? T[] : T | null;
  defaultValue?: Multiple extends true ? T[] : T | null;
  /** MUI signature: (event, value). */
  onChange?: (event: React.SyntheticEvent | Event | undefined, value: Multiple extends true ? T[] : T | null) => void;
  inputValue?: string;
  onInputChange?: (event: React.SyntheticEvent | Event | undefined, value: string) => void;
  open?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
  getOptionLabel?: (option: T) => string;
  isOptionEqualToValue?: (option: T, value: T) => boolean;
  /** Custom option content; the label string is still used for typing/filtering. */
  renderOption?: (option: T) => React.ReactNode;
  /** Replace the default "contains" filter; return false to hide an option. */
  filterOption?: (option: T, query: string) => boolean;
  disabled?: boolean;
  disableClearable?: boolean;
  label?: React.ReactNode;
  placeholder?: string;
  helperText?: React.ReactNode;
  error?: boolean;
  required?: boolean;
  fullWidth?: boolean;
  size?: 'small' | 'medium';
  noOptionsText?: React.ReactNode;
  id?: string;
  name?: string;
  className?: string;
  style?: React.CSSProperties;
  sx?: SxProps;
}

const defaultLabel = (o: unknown) =>
  o == null ? '' : typeof o === 'object' && 'label' in (o as object) ? String((o as { label: unknown }).label) : String(o);

/**
 * MUI Autocomplete on Base UI's Combobox. The field is the InputBoxTemplate
 * edit box with the UIDropDownMenu arrow; the list is a DropDownList
 * (tooltip-tinted backdrop) with UI-QuestTitleHighlight on the active row.
 */
export function Autocomplete<T, Multiple extends boolean | undefined = false>({
  options,
  multiple,
  value,
  defaultValue,
  onChange,
  inputValue,
  onInputChange,
  open,
  onOpen,
  onClose,
  getOptionLabel = defaultLabel,
  isOptionEqualToValue,
  renderOption,
  filterOption,
  disabled,
  disableClearable,
  label,
  placeholder,
  helperText,
  error,
  required,
  fullWidth,
  size = 'medium',
  noOptionsText = 'No options',
  id,
  name,
  className,
  style,
  sx,
}: AutocompleteProps<T, Multiple>) {
  const auto = React.useId();
  const inputId = id ?? `rc-ac${auto.replace(/:/g, '')}`;
  const portal = usePortalThemeProps();
  const ready = useTheme().data ? '' : undefined;

  const input = (
    <Combobox.Input id={inputId} placeholder={placeholder} className="rc-input__field rc-autocomplete__input" />
  );

  const play = useUiSound();
  return (
    <FormControl
      className={cx('rc-autocomplete', className)}
      error={error}
      disabled={disabled}
      required={required}
      fullWidth={fullWidth}
      size={size}
      style={sxToStyle(sx, style)}
    >
      {label != null && <InputLabel htmlFor={inputId}>{label}</InputLabel>}
      <Combobox.Root<T, Multiple extends true ? true : false>
        items={options as T[]}
        multiple={multiple as never}
        value={value as never}
        defaultValue={defaultValue as never}
        onValueChange={(v: unknown, details: { event?: Event }) => {
          play('UChatScrollButton');
          onChange?.(details.event, v as never);
        }}
        inputValue={inputValue}
        onInputValueChange={(v: string, details: { event?: Event }) => onInputChange?.(details.event, v)}
        open={open}
        onOpenChange={(o: boolean) => (o ? onOpen?.() : onClose?.())}
        itemToStringLabel={getOptionLabel as (v: unknown) => string}
        isItemEqualToValue={isOptionEqualToValue as never}
        filter={filterOption ? (item: T, q: string) => filterOption(item, q) : undefined}
        disabled={disabled}
        name={name}
      >
        <Combobox.InputGroup
          className={cx(
            'rc-input',
            'rc-input--single',
            `rc-input--${size}`,
            'rc-autocomplete__group',
            multiple && 'rc-autocomplete__group--multiple',
            fullWidth && 'rc-input--full',
            error && 'rc-input--error',
            disabled && 'rc-input--disabled',
          )}
        >
          {multiple ? (
            <Combobox.Chips className="rc-autocomplete__chips">
              <Combobox.Value>
                {(selected: T[]) => (
                  <>
                    {selected.map((v, i) => (
                      <Combobox.Chip key={`${getOptionLabel(v)}-${i}`} className="rc-autocomplete__chip">
                        {getOptionLabel(v)}
                        <Combobox.ChipRemove className="rc-autocomplete__chip-remove" aria-label={`Remove ${getOptionLabel(v)}`}>
                          ×
                        </Combobox.ChipRemove>
                      </Combobox.Chip>
                    ))}
                    {input}
                  </>
                )}
              </Combobox.Value>
            </Combobox.Chips>
          ) : (
            input
          )}
          {!disableClearable && (
            <Combobox.Clear className="rc-autocomplete__clear" aria-label="Clear">
              ×
            </Combobox.Clear>
          )}
          <Combobox.Trigger className="rc-autocomplete__trigger" aria-label="Open" />
        </Combobox.InputGroup>
        <Combobox.Portal>
          <Combobox.Positioner
            sideOffset={2}
            className={cx(portal.className, 'rc-autocomplete__positioner')}
            style={portal.style}
            data-rc-ready={ready}
          >
            <Combobox.Popup className="rc-autocomplete__popup rc-bd rc-bd--menu rc-bd--tinted">
              <Combobox.Empty className="rc-autocomplete__empty">{noOptionsText}</Combobox.Empty>
              <Combobox.List className="rc-autocomplete__list">
                {(item: T) => (
                  <Combobox.Item key={getOptionLabel(item)} value={item} className="rc-autocomplete__option">
                    <Combobox.ItemIndicator className="rc-autocomplete__check" keepMounted>
                      {/* empty child: suppress Base UI's default ✔️ glyph; the texture is the check */}
                      <span />
                    </Combobox.ItemIndicator>
                    <span className="rc-autocomplete__label">{renderOption ? renderOption(item) : getOptionLabel(item)}</span>
                  </Combobox.Item>
                )}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
      {helperText != null && <FormHelperText>{helperText}</FormHelperText>}
    </FormControl>
  );
}
