import * as React from 'react';
import { Select as BaseSelect } from '@base-ui/react/select';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import { ListKindContext, usePopupThemeProps } from '../Menu/context';
import { menuSurfaceClass } from '../Menu/Menu';
import '../Menu/Menu.css';
import './Select.css';
import { useUiSound } from '../../theme/ThemeProvider';

/** MUI's SelectChangeEvent shape: read `event.target.value`. */
export interface SelectChangeEvent<V = unknown> {
  target: { value: V; name?: string };
  currentTarget: { value: V; name?: string };
  /** The underlying DOM event, when there was one. */
  nativeEvent?: Event;
}

export interface SelectProps<V = unknown> {
  value?: V;
  defaultValue?: V;
  onChange?: (event: SelectChangeEvent<V>) => void;
  /** Select several values; `value` is then an array. */
  multiple?: boolean;
  /** Show `placeholder` (or renderValue output) when the value is empty. */
  displayEmpty?: boolean;
  placeholder?: React.ReactNode;
  /** Custom display of the selected value(s). */
  renderValue?: (value: V) => React.ReactNode;
  /** Gold label above the dropdown, like UIDropDownMenu's $parentLabel. */
  label?: React.ReactNode;
  name?: string;
  id?: string;
  disabled?: boolean;
  required?: boolean;
  fullWidth?: boolean;
  size?: 'small' | 'medium';
  /** Width of the dropdown in WoW UI units (UIDropDownMenu_SetWidth). */
  width?: number;
  open?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
  /** Surface of the list: `tooltip` (default) or `dark`. */
  menuVariant?: 'tooltip' | 'dark';
  className?: string;
  style?: React.CSSProperties;
  sx?: SxProps;
  children?: React.ReactNode;
}

type Item = { value: unknown; label: React.ReactNode };

function collectItems(children: React.ReactNode, out: Item[] = []): Item[] {
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return;
    const props = child.props as { value?: unknown; children?: React.ReactNode };
    if (child.type === React.Fragment) collectItems(props.children, out);
    else if (props.value !== undefined) out.push({ value: props.value, label: props.children });
  });
  return out;
}

const isEmpty = (v: unknown) => v == null || v === '' || (Array.isArray(v) && v.length === 0);

/**
 * MUI `Select` on Base UI Select, drawn as UIDropDownMenuTemplate.
 * Children are `MenuItem`s with a `value`.
 */
export const Select = React.forwardRef<HTMLButtonElement, SelectProps<any>>(function Select(
  {
    value,
    defaultValue,
    onChange,
    multiple,
    displayEmpty,
    placeholder,
    renderValue,
    label,
    name,
    id,
    disabled,
    required,
    fullWidth,
    size = 'medium',
    width,
    open,
    onOpen,
    onClose,
    menuVariant = 'tooltip',
    className,
    style,
    sx,
    children,
  },
  ref,
) {
  const portal = usePopupThemeProps('rc-menu-positioner');
  const items = React.useMemo(() => collectItems(children), [children]);
  const labelOf = (v: unknown) => items.find((i) => Object.is(i.value, v))?.label ?? String(v);

  // MUI uses '' / [] for "nothing selected", Base UI uses null
  const toBase = (v: unknown) => (v === undefined ? undefined : v === '' ? null : v);
  const empty = multiple ? [] : '';

  const display = (v: unknown) => {
    if (isEmpty(v)) {
      if (renderValue && displayEmpty) return renderValue(v);
      return placeholder != null ? <span className="rc-select__placeholder">{placeholder}</span> : null;
    }
    if (renderValue) return renderValue(v);
    if (Array.isArray(v)) {
      return v.map((x, i) => (
        <React.Fragment key={i}>
          {i > 0 && ', '}
          {labelOf(x)}
        </React.Fragment>
      ));
    }
    return labelOf(v);
  };

  const play = useUiSound();
  return (
    <BaseSelect.Root
      value={toBase(value) as any}
      defaultValue={toBase(defaultValue) as any}
      multiple={multiple as any}
      name={name}
      disabled={disabled}
      required={required}
      open={open}
      onOpenChange={(o) => {
        if (o) play('igMainMenuOptionCheckBoxOn'); // UIDropDownMenu arrow
        return o ? onOpen?.() : onClose?.();
      }}
      onValueChange={(v: unknown, details: { event?: Event }) => {
        play('UChatScrollButton'); // UIDropDownMenuButton_OnClick
        const next = (v ?? empty) as any;
        onChange?.({ target: { value: next, name }, currentTarget: { value: next, name }, nativeEvent: details?.event });
      }}
    >
      <div className={cx('rc-select-root', fullWidth && 'rc-select-root--full', className)} style={sxToStyle(sx, style)}>
        {label && <BaseSelect.Label className="rc-select-label rc-font-GameFontNormalSmall">{label}</BaseSelect.Label>}
        <BaseSelect.Trigger
          ref={ref}
          id={id}
          className={cx('rc-select', 'rc-focusable', size === 'small' && 'rc-select--small')}
          style={width ? { width: `calc(${width} * var(--rc-px))` } : undefined}
        >
          <BaseSelect.Value className="rc-select__value">{(v: unknown) => display(v ?? empty)}</BaseSelect.Value>
          <BaseSelect.Icon className="rc-select__button" />
        </BaseSelect.Trigger>
      </div>
      <BaseSelect.Portal>
        <BaseSelect.Positioner {...portal} side="bottom" align="start" sideOffset={2} alignItemWithTrigger={false}>
          <BaseSelect.Popup className={cx('rc-menu-popup rc-select-popup', menuSurfaceClass(menuVariant))}>
            <BaseSelect.List className="rc-menu-scroll">
              <ListKindContext.Provider value="select">{children}</ListKindContext.Provider>
            </BaseSelect.List>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
});

// ---------------------------------------------------------------------------

export interface NativeSelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  label?: React.ReactNode;
  fullWidth?: boolean;
  size?: 'small' | 'medium';
  width?: number;
  sx?: SxProps;
}

/** The platform <select>, dressed as a UIDropDownMenu. Children are <option>s. */
export const NativeSelect = React.forwardRef<HTMLSelectElement, NativeSelectProps>(function NativeSelect(
  { label, fullWidth, size = 'medium', width, disabled, className, style, sx, id, children, ...rest },
  ref,
) {
  const autoId = React.useId();
  const selectId = id ?? autoId;
  return (
    <div className={cx('rc-select-root', fullWidth && 'rc-select-root--full', className)} style={sxToStyle(sx, style)}>
      {label && (
        <label htmlFor={selectId} className="rc-select-label rc-font-GameFontNormalSmall">
          {label}
        </label>
      )}
      <span
        className={cx('rc-select rc-select-native', size === 'small' && 'rc-select--small', disabled && 'rc-select-native--disabled')}
        style={width ? { width: `calc(${width} * var(--rc-px))` } : undefined}
      >
        <select ref={ref} id={selectId} disabled={disabled} {...rest}>
          {children}
        </select>
        <span className="rc-select__button" aria-hidden />
      </span>
    </div>
  );
});
