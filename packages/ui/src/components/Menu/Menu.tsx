import * as React from 'react';
import { Menu as BaseMenu } from '@base-ui/react/menu';
import { Select as BaseSelect } from '@base-ui/react/select';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import { ListKindContext, usePopupThemeProps } from './context';
import './Menu.css';
import { useUiSound } from '../../theme/ThemeProvider';

export type MenuCloseReason = 'escapeKeyDown' | 'backdropClick' | 'itemClick' | 'tabKeyDown' | (string & {});

const REASONS: Record<string, MenuCloseReason> = {
  'escape-key': 'escapeKeyDown',
  'outside-press': 'backdropClick',
  'item-press': 'itemClick',
  'focus-out': 'tabKeyDown',
};

type Side = 'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end';
type Align = 'start' | 'center' | 'end';

export interface MenuProps {
  /** Controlled open state (MUI). */
  open?: boolean;
  defaultOpen?: boolean;
  /** Element the menu is positioned against (MUI `anchorEl`). */
  anchorEl?: Element | null | (() => Element | null);
  /** Called when the menu requests to close (MUI signature). */
  onClose?: (event: Event | React.SyntheticEvent | undefined, reason: MenuCloseReason) => void;
  /** Called on every open/close request. */
  onOpenChange?: (open: boolean) => void;
  /** Trigger element; clicking it toggles the menu. Alternative to anchorEl/open. */
  trigger?: React.ReactElement;
  /** Open on hover of the trigger. */
  openOnHover?: boolean;
  side?: Side;
  align?: Align;
  sideOffset?: number;
  /**
   * `tooltip`: UIDropDownList MenuBackdrop (tooltip edge, navy tint, the default)
   * `dark`: UIDropDownList Backdrop (dialog edge over UI-DialogBox-Background-Dark)
   */
  variant?: 'tooltip' | 'dark';
  /** Keep focus/scroll locked while open (default true, like MUI). */
  modal?: boolean;
  className?: string;
  style?: React.CSSProperties;
  sx?: SxProps;
  children?: React.ReactNode;
}

export function menuSurfaceClass(variant: 'tooltip' | 'dark' = 'tooltip') {
  return variant === 'dark' ? 'rc-bd rc-bd--dialog rc-bd--dark' : 'rc-bd rc-bd--menu rc-bd--tinted';
}

/**
 * MUI `Menu` on Base UI Menu, drawn as WoW's UIDropDownMenu list.
 * Use either `trigger`, or MUI's `anchorEl` + `open` + `onClose`.
 */
export function Menu({
  open,
  defaultOpen,
  anchorEl,
  onClose,
  onOpenChange,
  trigger,
  openOnHover,
  side = 'bottom',
  align = 'start',
  sideOffset = 2,
  variant = 'tooltip',
  modal,
  className,
  style,
  sx,
  children,
}: MenuProps) {
  const portal = usePopupThemeProps('rc-menu-positioner');
  const play = useUiSound();
  return (
    <BaseMenu.Root
      open={open}
      defaultOpen={defaultOpen}
      modal={modal}
      onOpenChange={(next, details) => {
        if (next) play('igMainMenuOptionCheckBoxOn'); // ToggleDropDownMenu
        onOpenChange?.(next);
        if (!next) onClose?.(details?.event, REASONS[details?.reason as string] ?? (details?.reason as string));
      }}
    >
      {trigger && <BaseMenu.Trigger render={trigger} openOnHover={openOnHover} />}
      <BaseMenu.Portal>
        <BaseMenu.Positioner
          {...portal}
          anchor={anchorEl ?? undefined}
          side={side}
          align={align}
          sideOffset={sideOffset}
        >
          <BaseMenu.Popup
            className={cx('rc-menu-popup', menuSurfaceClass(variant), className)}
            style={sxToStyle(sx, style)}
          >
            <ListKindContext.Provider value="menu">
              <div className="rc-menu-scroll">{children}</div>
            </ListKindContext.Provider>
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
}

// ---------------------------------------------------------------------------

export interface MenuItemProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onClick'> {
  /** Value when used inside a Select. */
  value?: unknown;
  /** Shows the check mark (UIDropDownMenu `checked`). In a Select this is automatic. */
  selected?: boolean;
  disabled?: boolean;
  /** Smaller left gutter (no check column). */
  dense?: boolean;
  /** Draws a divider under the item (MUI). */
  divider?: boolean;
  /** 16x16 icon left of the text, e.g. an <img> of a WoW icon. */
  icon?: React.ReactNode;
  /** Right-aligned secondary text, e.g. a keybinding. */
  secondary?: React.ReactNode;
  /** Close the menu on click (menus only; default true). */
  closeOnClick?: boolean;
  /** Text for typeahead when children aren't plain text. */
  label?: string;
  onClick?: (event: React.MouseEvent<HTMLDivElement>) => void;
  sx?: SxProps;
}

export const MenuItem = React.forwardRef<HTMLDivElement, MenuItemProps>(function MenuItem(
  {
    value,
    selected,
    disabled,
    dense,
    divider,
    icon,
    secondary,
    closeOnClick,
    label,
    onClick,
    sx,
    className,
    style,
    children,
    ...rest
  },
  ref,
) {
  const kind = React.useContext(ListKindContext);
  const play = useUiSound();
  // UIDropDownMenuButton_OnClick; Select items sound through the Select's onValueChange
  const click = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!disabled) play('UChatScrollButton');
    onClick?.(e);
  };
  const cls = cx('rc-menu-item', dense && 'rc-menu-item--dense', kind === 'static' && 'rc-menu-item--static', className);
  const st = sxToStyle(sx, style);
  const body = (
    <>
      {icon && <span className="rc-menu-item__icon">{icon}</span>}
      <span className="rc-menu-item__text">{children}</span>
      {secondary && <span className="rc-menu-item__secondary">{secondary}</span>}
    </>
  );

  let item: React.ReactElement;
  if (kind === 'select') {
    item = (
      <BaseSelect.Item ref={ref} value={value} disabled={disabled} label={label} className={cls} style={st} onClick={onClick} {...rest}>
        <BaseSelect.ItemIndicator className="rc-menu-item__check" />
        {icon && <span className="rc-menu-item__icon">{icon}</span>}
        <BaseSelect.ItemText className="rc-menu-item__text">{children}</BaseSelect.ItemText>
        {secondary && <span className="rc-menu-item__secondary">{secondary}</span>}
      </BaseSelect.Item>
    );
  } else if (kind === 'menu') {
    item = (
      <BaseMenu.Item
        ref={ref}
        disabled={disabled}
        label={label}
        closeOnClick={closeOnClick}
        onClick={click}
        className={cls}
        style={st}
        {...rest}
      >
        {selected && <span className="rc-menu-item__check" aria-hidden />}
        {body}
      </BaseMenu.Item>
    );
  } else {
    item = (
      <div
        ref={ref}
        role="menuitem"
        tabIndex={-1}
        aria-disabled={disabled || undefined}
        aria-checked={selected ?? undefined}
        className={cls}
        style={st}
        onClick={disabled ? undefined : onClick}
        onKeyDown={(e) => {
          if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            (e.currentTarget as HTMLElement).click();
          }
        }}
        {...rest}
      >
        {selected && <span className="rc-menu-item__check" aria-hidden />}
        {body}
      </div>
    );
  }
  return divider ? (
    <>
      {item}
      <MenuDivider />
    </>
  ) : (
    item
  );
});

// ---------------------------------------------------------------------------

export interface MenuCheckboxItemProps extends Omit<MenuItemProps, 'selected' | 'value' | 'onChange'> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

/** A toggleable entry (UIDropDownMenu `keepShownOnClick` + `checked`). */
export const MenuCheckboxItem = React.forwardRef<HTMLDivElement, MenuCheckboxItemProps>(function MenuCheckboxItem(
  { checked, defaultChecked, onCheckedChange, disabled, dense, icon, secondary, closeOnClick, label, onClick, sx, className, style, children, ...rest },
  ref,
) {
  const play = useUiSound();
  return (
    <BaseMenu.CheckboxItem
      ref={ref}
      checked={checked}
      defaultChecked={defaultChecked}
      onCheckedChange={(c) => onCheckedChange?.(c)}
      disabled={disabled}
      closeOnClick={closeOnClick}
      label={label}
      onClick={(e) => {
        if (!disabled) play('UChatScrollButton'); // UIDropDownMenuButton_OnClick
        onClick?.(e);
      }}
      className={cx('rc-menu-item', dense && 'rc-menu-item--dense', className)}
      style={sxToStyle(sx, style)}
      {...rest}
    >
      <BaseMenu.CheckboxItemIndicator className="rc-menu-item__check" />
      {icon && <span className="rc-menu-item__icon">{icon}</span>}
      <span className="rc-menu-item__text">{children}</span>
      {secondary && <span className="rc-menu-item__secondary">{secondary}</span>}
    </BaseMenu.CheckboxItem>
  );
});

export interface MenuRadioGroupProps {
  value?: unknown;
  defaultValue?: unknown;
  onValueChange?: (value: any) => void;
  children?: React.ReactNode;
}

export function MenuRadioGroup({ value, defaultValue, onValueChange, children }: MenuRadioGroupProps) {
  return (
    <BaseMenu.RadioGroup value={value} defaultValue={defaultValue} onValueChange={(v) => onValueChange?.(v)}>
      {children}
    </BaseMenu.RadioGroup>
  );
}

export interface MenuRadioItemProps extends Omit<MenuItemProps, 'selected'> {
  value: unknown;
}

export const MenuRadioItem = React.forwardRef<HTMLDivElement, MenuRadioItemProps>(function MenuRadioItem(
  { value, disabled, dense, icon, secondary, closeOnClick, label, onClick, sx, className, style, children, ...rest },
  ref,
) {
  const play = useUiSound();
  return (
    <BaseMenu.RadioItem
      ref={ref}
      value={value}
      disabled={disabled}
      closeOnClick={closeOnClick}
      label={label}
      onClick={(e) => {
        if (!disabled) play('UChatScrollButton'); // UIDropDownMenuButton_OnClick
        onClick?.(e);
      }}
      className={cx('rc-menu-item', dense && 'rc-menu-item--dense', className)}
      style={sxToStyle(sx, style)}
      {...rest}
    >
      <BaseMenu.RadioItemIndicator className="rc-menu-item__check rc-menu-item__check--radio" />
      {icon && <span className="rc-menu-item__icon">{icon}</span>}
      <span className="rc-menu-item__text">{children}</span>
      {secondary && <span className="rc-menu-item__secondary">{secondary}</span>}
    </BaseMenu.RadioItem>
  );
});

// ---------------------------------------------------------------------------

export interface SubMenuProps {
  /** Text of the entry that opens the submenu. */
  label: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
  variant?: 'tooltip' | 'dark';
  children?: React.ReactNode;
}

/** Nested list with the expand arrow, opening to the right like UIDropDownMenu levels. */
export function SubMenu({ label, icon, disabled, variant = 'tooltip', children }: SubMenuProps) {
  const portal = usePopupThemeProps('rc-menu-positioner');
  return (
    <BaseMenu.SubmenuRoot>
      <BaseMenu.SubmenuTrigger disabled={disabled} className="rc-menu-item">
        {icon && <span className="rc-menu-item__icon">{icon}</span>}
        <span className="rc-menu-item__text">{label}</span>
        <span className="rc-menu-item__expand" aria-hidden />
      </BaseMenu.SubmenuTrigger>
      <BaseMenu.Portal>
        <BaseMenu.Positioner {...portal} sideOffset={-6} alignOffset={-14}>
          <BaseMenu.Popup className={cx('rc-menu-popup', menuSurfaceClass(variant))}>
            <ListKindContext.Provider value="menu">
              <div className="rc-menu-scroll">{children}</div>
            </ListKindContext.Provider>
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.SubmenuRoot>
  );
}

// ---------------------------------------------------------------------------

/** A gold, non-interactive title row (UIDropDownMenu `isTitle`, MUI ListSubheader). */
export const MenuLabel = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & { sx?: SxProps }>(
  function MenuLabel({ className, sx, style, ...rest }, ref) {
    return <div ref={ref} role="presentation" className={cx('rc-menu-label', className)} style={sxToStyle(sx, style)} {...rest} />;
  },
);

export const MenuDivider = React.forwardRef<HTMLDivElement, { className?: string }>(function MenuDivider({ className }, ref) {
  const kind = React.useContext(ListKindContext);
  const cls = cx('rc-menu-divider', className);
  if (kind === 'menu') return <BaseMenu.Separator ref={ref} className={cls} />;
  if (kind === 'select') return <BaseSelect.Separator ref={ref} className={cls} />;
  return <div ref={ref} role="separator" className={cls} />;
});

// ---------------------------------------------------------------------------

export interface MenuListProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Focus the first item on mount (MUI). */
  autoFocusItem?: boolean;
  /** Draw the dropdown backdrop around the list (default true). */
  surface?: boolean | 'tooltip' | 'dark';
  sx?: SxProps;
}

const ITEM_SELECTOR = '[role="menuitem"]:not([aria-disabled="true"])';

/** A static, always-visible menu list with arrow-key navigation (MUI `MenuList`). */
export const MenuList = React.forwardRef<HTMLDivElement, MenuListProps>(function MenuList(
  { autoFocusItem, surface = true, className, sx, style, onKeyDown, children, ...rest },
  ref,
) {
  const inner = React.useRef<HTMLDivElement>(null);
  React.useImperativeHandle(ref, () => inner.current!);

  React.useEffect(() => {
    const items = inner.current?.querySelectorAll<HTMLElement>(ITEM_SELECTOR);
    items?.forEach((el, i) => (el.tabIndex = i === 0 ? 0 : -1));
    if (autoFocusItem) items?.[0]?.focus();
  });

  return (
    <div
      ref={inner}
      role="menu"
      className={cx(
        'rc-menu-list rc-menu-list--static',
        surface && menuSurfaceClass(surface === 'dark' ? 'dark' : 'tooltip'),
        className,
      )}
      style={sxToStyle(sx, style)}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        const items = Array.from(inner.current?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? []);
        const i = items.indexOf(document.activeElement as HTMLElement);
        let next = -1;
        if (e.key === 'ArrowDown') next = (i + 1) % items.length;
        else if (e.key === 'ArrowUp') next = (i - 1 + items.length) % items.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = items.length - 1;
        if (next >= 0 && items[next]) {
          e.preventDefault();
          items.forEach((el) => (el.tabIndex = -1));
          items[next].tabIndex = 0;
          items[next].focus();
        }
      }}
      {...rest}
    >
      <ListKindContext.Provider value="static">{children}</ListKindContext.Provider>
    </div>
  );
});
