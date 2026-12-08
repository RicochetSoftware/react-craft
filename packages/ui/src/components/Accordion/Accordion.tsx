import * as React from 'react';
import { Collapsible } from '@base-ui/react/collapsible';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import './Accordion.css';
import { useUiSound } from '../../theme/ThemeProvider';

/*
 * Quest-log headers (QuestLogTitleButtonTemplate, questlogframe.xml): a 16-unit
 * row with the UI-PlusButton / UI-MinusButton art on the left, GameFontNormal
 * text and UI-QuestTitleHighlight (alphaMode ADD) on hover.
 *
 * MUI's Accordion is a standalone expandable item, which is exactly Base UI's
 * Collapsible; group several for the accordion pattern.
 */

interface AccordionCtx {
  expanded: boolean;
  disabled: boolean;
}
const Ctx = React.createContext<AccordionCtx>({ expanded: false, disabled: false });

export interface AccordionProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  expanded?: boolean;
  defaultExpanded?: boolean;
  onChange?: (event: Event | React.SyntheticEvent | undefined, expanded: boolean) => void;
  disabled?: boolean;
  /** `plain`: quest-log rows. `outlined`: inside an OptionsBox border. */
  variant?: 'plain' | 'outlined';
  disableGutters?: boolean;
  /** Keep details in the DOM while collapsed (MUI `slotProps.transition.unmountOnExit=false`). */
  keepMounted?: boolean;
  sx?: SxProps;
}

export const Accordion = React.forwardRef<HTMLDivElement, AccordionProps>(function Accordion(
  {
    expanded,
    defaultExpanded = false,
    onChange,
    disabled = false,
    variant = 'plain',
    disableGutters,
    keepMounted,
    sx,
    className,
    style,
    children,
    ...rest
  },
  ref,
) {
  const [inner, setInner] = React.useState(defaultExpanded);
  const open = expanded ?? inner;
  const [summary, ...details] = React.Children.toArray(children);
  const ctx = React.useMemo(() => ({ expanded: open, disabled }), [open, disabled]);
  const play = useUiSound();

  return (
    <Ctx.Provider value={ctx}>
      <Collapsible.Root
        ref={ref}
        open={open}
        disabled={disabled}
        onOpenChange={(next, d) => {
          play('igMainMenuOptionCheckBoxOn'); // OptionsListButtonToggle_OnClick (+/-)
          if (expanded === undefined) setInner(next);
          onChange?.(d.event as Event | undefined, next);
        }}
        className={cx(
          'rc-accordion',
          `rc-accordion--${variant}`,
          variant === 'outlined' && 'rc-bd rc-bd--box',
          disableGutters && 'rc-accordion--no-gutters',
          disabled && 'rc-accordion--disabled',
          className,
        )}
        style={sxToStyle(sx, style)}
        {...rest}
      >
        {summary}
        <Collapsible.Panel keepMounted={keepMounted} className="rc-accordion__panel">
          {details}
        </Collapsible.Panel>
      </Collapsible.Root>
    </Ctx.Provider>
  );
});

export interface AccordionSummaryProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Replaces the plus/minus button art. Rotated 180° when expanded. */
  expandIcon?: React.ReactNode;
  /** Where the toggle art goes; quest log puts it on the left. */
  expandIconPosition?: 'start' | 'end';
  sx?: SxProps;
}

export const AccordionSummary = React.forwardRef<HTMLButtonElement, AccordionSummaryProps>(function AccordionSummary(
  { expandIcon, expandIconPosition = 'start', sx, className, style, children, ...rest },
  ref,
) {
  const { expanded } = React.useContext(Ctx);
  const icon = (
    <span
      className={cx(
        'rc-accordion__icon',
        expandIcon ? 'rc-accordion__icon--custom' : expanded ? 'rc-accordion__icon--minus' : 'rc-accordion__icon--plus',
      )}
      aria-hidden
    >
      {expandIcon}
    </span>
  );
  return (
    <Collapsible.Trigger
      ref={ref}
      className={cx('rc-accordion-summary', 'rc-focusable', `rc-accordion-summary--icon-${expandIconPosition}`, className)}
      style={sxToStyle(sx, style)}
      {...rest}
    >
      {expandIconPosition === 'start' && icon}
      <span className="rc-accordion-summary__content">{children}</span>
      {expandIconPosition === 'end' && icon}
    </Collapsible.Trigger>
  );
});

export interface AccordionDetailsProps extends React.HTMLAttributes<HTMLDivElement> {
  sx?: SxProps;
}

export const AccordionDetails = React.forwardRef<HTMLDivElement, AccordionDetailsProps>(function AccordionDetails(
  { sx, className, style, ...rest },
  ref,
) {
  return <div ref={ref} className={cx('rc-accordion-details', className)} style={sxToStyle(sx, style)} {...rest} />;
});

export interface AccordionActionsProps extends React.HTMLAttributes<HTMLDivElement> {
  disableSpacing?: boolean;
  sx?: SxProps;
}

export const AccordionActions = React.forwardRef<HTMLDivElement, AccordionActionsProps>(function AccordionActions(
  { disableSpacing, sx, className, style, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cx('rc-accordion-actions', disableSpacing && 'rc-accordion-actions--tight', className)}
      style={sxToStyle(sx, style)}
      {...rest}
    />
  );
});
