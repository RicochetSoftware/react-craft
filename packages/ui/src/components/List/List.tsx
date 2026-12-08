import * as React from 'react';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import './List.css';

const ListContext = React.createContext<{ dense: boolean }>({ dense: false });

export interface ListProps extends React.HTMLAttributes<HTMLUListElement> {
  dense?: boolean;
  disablePadding?: boolean;
  subheader?: React.ReactNode;
  component?: React.ElementType;
  sx?: SxProps;
}

/** MUI `List`. Rows follow QuestLogTitleButtonTemplate / FriendsFrame button metrics. */
export const List = React.forwardRef<HTMLUListElement, ListProps>(function List(
  { dense = false, disablePadding, subheader, component: Comp = 'ul', sx, className, style, children, ...rest },
  ref,
) {
  const ctx = React.useMemo(() => ({ dense }), [dense]);
  return (
    <ListContext.Provider value={ctx}>
      <Comp
        ref={ref}
        className={cx('rc-list', dense && 'rc-list--dense', disablePadding && 'rc-list--no-padding', className)}
        style={sxToStyle(sx, style)}
        {...rest}
      >
        {subheader}
        {children}
      </Comp>
    </ListContext.Provider>
  );
});

export interface ListItemProps extends React.LiHTMLAttributes<HTMLLIElement> {
  dense?: boolean;
  disableGutters?: boolean;
  disablePadding?: boolean;
  divider?: boolean;
  alignItems?: 'center' | 'flex-start';
  /** Element pinned to the right (e.g. an IconButton). */
  secondaryAction?: React.ReactNode;
  component?: React.ElementType;
  sx?: SxProps;
}

export const ListItem = React.forwardRef<HTMLLIElement, ListItemProps>(function ListItem(
  {
    dense,
    disableGutters,
    disablePadding,
    divider,
    alignItems = 'center',
    secondaryAction,
    component: Comp = 'li',
    sx,
    className,
    style,
    children,
    ...rest
  },
  ref,
) {
  const ctx = React.useContext(ListContext);
  return (
    <Comp
      ref={ref}
      className={cx(
        'rc-list-item',
        (dense ?? ctx.dense) && 'rc-list-item--dense',
        disableGutters && 'rc-list-item--no-gutters',
        disablePadding && 'rc-list-item--no-padding',
        divider && 'rc-list-item--divider',
        alignItems === 'flex-start' && 'rc-list-item--align-start',
        secondaryAction != null && 'rc-list-item--with-action',
        className,
      )}
      style={sxToStyle(sx, style)}
      {...rest}
    >
      {children}
      {secondaryAction != null && <div className="rc-list-item__action">{secondaryAction}</div>}
    </Comp>
  );
});

export interface ListItemButtonProps extends React.HTMLAttributes<HTMLDivElement> {
  selected?: boolean;
  disabled?: boolean;
  dense?: boolean;
  divider?: boolean;
  disableGutters?: boolean;
  alignItems?: 'center' | 'flex-start';
  autoFocus?: boolean;
  href?: string;
  component?: React.ElementType;
  sx?: SxProps;
}

/**
 * Interactive row: UI-QuestTitleHighlight (ADD) on hover, held on when selected,
 * as in the quest log and friends list.
 */
export const ListItemButton = React.forwardRef<HTMLDivElement, ListItemButtonProps>(function ListItemButton(
  {
    selected,
    disabled,
    dense,
    divider,
    disableGutters,
    alignItems = 'center',
    autoFocus,
    href,
    component,
    sx,
    className,
    style,
    onClick,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const ctx = React.useContext(ListContext);
  const Comp: React.ElementType = component ?? (href ? 'a' : 'div');
  const native = Comp === 'a' || Comp === 'button';
  const innerRef = React.useRef<HTMLDivElement | null>(null);
  React.useEffect(() => {
    if (autoFocus) innerRef.current?.focus();
  }, [autoFocus]);
  const setRef = (el: HTMLDivElement | null) => {
    innerRef.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
  };
  return (
    <Comp
      ref={setRef}
      href={href}
      role={native ? undefined : 'button'}
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled || undefined}
      aria-selected={selected ?? undefined}
      data-selected={selected ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      className={cx(
        'rc-list-item',
        'rc-list-item-button',
        'rc-focusable',
        (dense ?? ctx.dense) && 'rc-list-item--dense',
        divider && 'rc-list-item--divider',
        disableGutters && 'rc-list-item--no-gutters',
        alignItems === 'flex-start' && 'rc-list-item--align-start',
        className,
      )}
      style={sxToStyle(sx, style)}
      onClick={disabled ? undefined : onClick}
      onKeyDown={(e: React.KeyboardEvent<HTMLDivElement>) => {
        onKeyDown?.(e);
        if (!native && !disabled && (e.key === 'Enter' || e.key === ' ') && e.target === e.currentTarget) {
          e.preventDefault();
          e.currentTarget.click();
        }
      }}
      {...rest}
    />
  );
});

export interface ListItemIconProps extends React.HTMLAttributes<HTMLDivElement> {
  sx?: SxProps;
}

export const ListItemIcon = React.forwardRef<HTMLDivElement, ListItemIconProps>(function ListItemIcon(
  { sx, className, style, ...rest },
  ref,
) {
  return <div ref={ref} className={cx('rc-list-item-icon', className)} style={sxToStyle(sx, style)} {...rest} />;
});

export const ListItemAvatar = React.forwardRef<HTMLDivElement, ListItemIconProps>(function ListItemAvatar(
  { sx, className, style, ...rest },
  ref,
) {
  return <div ref={ref} className={cx('rc-list-item-avatar', className)} style={sxToStyle(sx, style)} {...rest} />;
});

export interface ListItemTextProps extends React.HTMLAttributes<HTMLDivElement> {
  primary?: React.ReactNode;
  secondary?: React.ReactNode;
  inset?: boolean;
  /** Render primary/secondary as given, without wrapping typography. */
  disableTypography?: boolean;
  primaryTypographyProps?: React.HTMLAttributes<HTMLSpanElement>;
  secondaryTypographyProps?: React.HTMLAttributes<HTMLSpanElement>;
  sx?: SxProps;
}

/** primary = GameFontNormal (gold, white when the row is hot), secondary = GameFontHighlightSmall dimmed. */
export const ListItemText = React.forwardRef<HTMLDivElement, ListItemTextProps>(function ListItemText(
  {
    primary,
    secondary,
    inset,
    disableTypography,
    primaryTypographyProps,
    secondaryTypographyProps,
    sx,
    className,
    style,
    children,
    ...rest
  },
  ref,
) {
  const p = primary ?? children;
  return (
    <div
      ref={ref}
      className={cx('rc-list-item-text', inset && 'rc-list-item-text--inset', className)}
      style={sxToStyle(sx, style)}
      {...rest}
    >
      {p != null &&
        (disableTypography ? (
          p
        ) : (
          <span
            {...primaryTypographyProps}
            className={cx('rc-list-item-text__primary', primaryTypographyProps?.className)}
          >
            {p}
          </span>
        ))}
      {secondary != null &&
        (disableTypography ? (
          secondary
        ) : (
          <span
            {...secondaryTypographyProps}
            className={cx('rc-list-item-text__secondary', secondaryTypographyProps?.className)}
          >
            {secondary}
          </span>
        ))}
    </div>
  );
});

export interface ListSubheaderProps extends React.HTMLAttributes<HTMLLIElement> {
  disableSticky?: boolean;
  disableGutters?: boolean;
  inset?: boolean;
  component?: React.ElementType;
  sx?: SxProps;
}

/** Quest-log zone header style: GameFontNormal over a faint bar. */
export const ListSubheader = React.forwardRef<HTMLLIElement, ListSubheaderProps>(function ListSubheader(
  { disableSticky, disableGutters, inset, component: Comp = 'li', sx, className, style, ...rest },
  ref,
) {
  return (
    <Comp
      ref={ref}
      className={cx(
        'rc-list-subheader',
        !disableSticky && 'rc-list-subheader--sticky',
        disableGutters && 'rc-list-subheader--no-gutters',
        inset && 'rc-list-subheader--inset',
        className,
      )}
      style={sxToStyle(sx, style)}
      {...rest}
    />
  );
});
