import * as React from 'react';
import { Tabs as BaseTabs } from '@base-ui/react/tabs';
import { sxToStyle, type SxProps } from '../../system/sx';
import { useTheme, useUiSound } from '../../theme/ThemeProvider';
import { cx } from '../../utils';
import './Tabs.css';

type TabValue = unknown;
type ChangeHandler = (event: React.SyntheticEvent | Event | undefined, value: any) => void;

interface RootCtx {
  /** Tabs inside a TabContext register their onChange here. */
  listeners: React.MutableRefObject<Set<ChangeHandler>>;
}
const TabRootContext = React.createContext<RootCtx | null>(null);

interface ListCtx {
  variant: 'bottom' | 'top' | 'list';
  flipped: boolean;
}
const TabListContext = React.createContext<ListCtx>({ variant: 'top', flipped: false });

// ---------------------------------------------------------------------------

export interface TabContextProps {
  value?: TabValue;
  defaultValue?: TabValue;
  onChange?: ChangeHandler;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
  style?: React.CSSProperties;
  sx?: SxProps;
  children?: React.ReactNode;
}

/**
 * Wraps `Tabs` and `TabPanel`s so panels switch with the tabs (MUI lab's
 * TabContext). Renders a plain div.
 */
export function TabContext({ value, defaultValue, onChange, orientation, className, style, sx, children }: TabContextProps) {
  const listeners = React.useRef(new Set<ChangeHandler>());
  const ctx = React.useMemo(() => ({ listeners }), []);
  const play = useUiSound();
  return (
    <BaseTabs.Root
      value={value}
      defaultValue={defaultValue ?? (value === undefined ? 0 : undefined)}
      orientation={orientation}
      onValueChange={(v, details) => {
        play('igCharacterInfoTab'); // CharacterFrameTab_OnClick
        onChange?.(details?.event, v);
        listeners.current.forEach((fn) => fn(details?.event, v));
      }}
      className={cx('rc-tab-context', orientation === 'vertical' && 'rc-tab-context--vertical', className)}
      style={sxToStyle(sx, style)}
    >
      <TabRootContext.Provider value={ctx}>{children}</TabRootContext.Provider>
    </BaseTabs.Root>
  );
}

// ---------------------------------------------------------------------------

export type TabsVariant = 'bottom' | 'top' | 'standard' | 'fullWidth' | 'scrollable';

export interface TabsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  value?: TabValue;
  defaultValue?: TabValue;
  /** MUI signature: (event, newValue). */
  onChange?: ChangeHandler;
  /**
   * - `bottom`: CharacterFrameTabButtonTemplate, tabs hanging under a panel
   * - `top` / `standard`: OptionsFrameTabButtonTemplate, bracket tabs above a panel
   *   (classic has no such art and uses the bottom tabs flipped)
   * - `fullWidth`: `top`, tabs share the width
   * - `scrollable`: `top`, overflowing tabs scroll
   * Vertical tabs always use the options-list look.
   */
  variant?: TabsVariant;
  orientation?: 'horizontal' | 'vertical';
  centered?: boolean;
  /** Move focus and select with arrow keys (default: arrows move focus, Enter selects). */
  selectionFollowsFocus?: boolean;
  sx?: SxProps;
}

export const Tabs = React.forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  {
    value,
    defaultValue,
    onChange,
    variant = 'top',
    orientation = 'horizontal',
    centered,
    selectionFollowsFocus,
    className,
    style,
    sx,
    children,
    ...rest
  },
  ref,
) {
  const root = React.useContext(TabRootContext);
  const theme = useTheme();
  const onChangeRef = React.useRef(onChange);
  onChangeRef.current = onChange;

  React.useEffect(() => {
    if (!root) return;
    const fn: ChangeHandler = (e, v) => onChangeRef.current?.(e, v);
    root.listeners.current.add(fn);
    return () => {
      root.listeners.current.delete(fn);
    };
  }, [root]);

  const art: ListCtx['variant'] = orientation === 'vertical' ? 'list' : variant === 'bottom' ? 'bottom' : 'top';
  const flipped = art === 'top' && !!theme.data && !theme.data.textures['tab/top-active'];
  const listCtx = React.useMemo(() => ({ variant: art, flipped }), [art, flipped]);

  // MUI: a Tab without `value` takes its index
  let index = 0;
  const tabs = React.Children.map(children, (child) => {
    if (!React.isValidElement(child)) return child;
    const props = child.props as { value?: unknown };
    const i = index++;
    return props.value === undefined ? React.cloneElement(child as React.ReactElement<{ value?: unknown }>, { value: i }) : child;
  });

  const list = (
    <TabListContext.Provider value={listCtx}>
      <BaseTabs.List
        ref={ref}
        activateOnFocus={selectionFollowsFocus}
        className={cx(
          'rc-tabs',
          `rc-tabs--${art}`,
          flipped && 'rc-tabs--flipped',
          variant === 'fullWidth' && 'rc-tabs--full',
          variant === 'scrollable' && 'rc-tabs--scrollable',
          centered && 'rc-tabs--centered',
          className,
        )}
        style={sxToStyle(sx, style)}
        {...rest}
      >
        {tabs}
      </BaseTabs.List>
    </TabListContext.Provider>
  );

  if (root) return list;
  return (
    <BaseTabs.Root
      value={value}
      defaultValue={defaultValue ?? (value === undefined ? 0 : undefined)}
      orientation={orientation}
      onValueChange={(v, details) => {
        theme.playSound('igCharacterInfoTab');
        onChange?.(details?.event, v);
      }}
      className="rc-tabs-root"
    >
      {list}
    </BaseTabs.Root>
  );
});

// ---------------------------------------------------------------------------

export interface TabProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'value'> {
  label?: React.ReactNode;
  value?: TabValue;
  icon?: React.ReactElement;
  iconPosition?: 'start' | 'end' | 'top' | 'bottom';
  disabled?: boolean;
  /** Allow the label to wrap (MUI). */
  wrapped?: boolean;
  sx?: SxProps;
}

export const Tab = React.forwardRef<HTMLButtonElement, TabProps>(function Tab(
  { label, value, icon, iconPosition = 'start', disabled, wrapped, className, style, sx, children, ...rest },
  ref,
) {
  const { variant, flipped } = React.useContext(TabListContext);
  return (
    <BaseTabs.Tab
      ref={ref}
      value={value}
      disabled={disabled}
      className={cx(
        'rc-tab',
        'rc-focusable',
        `rc-tab--${variant}`,
        flipped && 'rc-tab--flipped',
        wrapped && 'rc-tab--wrapped',
        icon && `rc-tab--icon-${iconPosition}`,
        className,
      )}
      style={sxToStyle(sx, style)}
      {...rest}
    >
      <span className="rc-tab__content">
        {icon && <span className="rc-tab__icon">{icon}</span>}
        {label ?? children}
      </span>
    </BaseTabs.Tab>
  );
});

// ---------------------------------------------------------------------------

export interface TabPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  value: TabValue;
  /** Keep the panel mounted while hidden. */
  keepMounted?: boolean;
  sx?: SxProps;
}

/** Content for one tab; must be inside a `TabContext`. */
export const TabPanel = React.forwardRef<HTMLDivElement, TabPanelProps>(function TabPanel(
  { value, keepMounted, className, style, sx, ...rest },
  ref,
) {
  return (
    <BaseTabs.Panel
      ref={ref}
      value={value}
      keepMounted={keepMounted}
      className={cx('rc-tab-panel', className)}
      style={sxToStyle(sx, style)}
      {...rest}
    />
  );
});
