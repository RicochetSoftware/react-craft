import * as React from 'react';
import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip';
import { usePortalThemeProps } from '../../theme/ThemeProvider';
import { cx } from '../../utils';
import './Tooltip.css';

export type TooltipPlacement =
  | 'top' | 'top-start' | 'top-end'
  | 'bottom' | 'bottom-start' | 'bottom-end'
  | 'left' | 'left-start' | 'left-end'
  | 'right' | 'right-start' | 'right-end';

export interface TooltipProps {
  /** Tooltip content. Strings render as GameTooltipText; empty title disables the tooltip. */
  title: React.ReactNode;
  /** A single element that can hold a ref. */
  children: React.ReactElement;
  placement?: TooltipPlacement;
  /** Accepted for MUI compatibility; GameTooltip has no arrow. */
  arrow?: boolean;
  /** ms before opening. Default 100. */
  enterDelay?: number;
  /** ms before closing. Default 0. */
  leaveDelay?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpen?: (event: Event | undefined) => void;
  onClose?: (event: Event | undefined) => void;
  /** Keep the popup next to the mouse, like GameTooltip_SetDefaultAnchor with ANCHOR_CURSOR. */
  followCursor?: boolean;
  disableHoverListener?: boolean;
  /** Distance from the trigger, WoW units. Default 4. */
  offset?: number;
  /** Max width in WoW units. Default 300 (MUI: 300px). */
  maxWidth?: number;
  className?: string;
  /** Props for the popup element (MUI `slotProps.tooltip`). */
  slotProps?: { tooltip?: React.HTMLAttributes<HTMLDivElement> };
}

/** True while rendering inside a Tooltip popup, so ItemTooltip can skip its own backdrop. */
export const TooltipPopupContext = React.createContext(false);

/** MUI `Tooltip` on Base UI, drawn as WoW's GameTooltip (GameTooltipTemplate backdrop). */
export const Tooltip = React.forwardRef<HTMLDivElement, TooltipProps>(function Tooltip(
  {
    title,
    children,
    placement = 'bottom',
    arrow: _arrow,
    enterDelay = 100,
    leaveDelay = 0,
    open,
    defaultOpen,
    onOpen,
    onClose,
    followCursor,
    disableHoverListener,
    offset = 4,
    maxWidth = 300,
    className,
    slotProps,
  },
  ref,
) {
  const portal = usePortalThemeProps();
  const [side, align = 'center'] = placement.split('-') as [
    'top' | 'bottom' | 'left' | 'right',
    ('start' | 'end' | undefined)?,
  ];
  const empty = title == null || title === '' || title === false;
  const scale = Number(portal.style['--rc-scale' as keyof React.CSSProperties] ?? 1.25);

  return (
    <BaseTooltip.Root
      open={open}
      defaultOpen={defaultOpen}
      disabled={empty || disableHoverListener}
      trackCursorAxis={followCursor ? 'both' : 'none'}
      onOpenChange={(next, details) => (next ? onOpen?.(details?.event) : onClose?.(details?.event))}
    >
      <BaseTooltip.Trigger render={children} delay={enterDelay} closeDelay={leaveDelay} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner
          className={cx(portal.className, 'rc-tooltip-positioner')}
          style={portal.style}
          side={side}
          align={align}
          sideOffset={offset * scale}
          data-rc-ready={portal['data-rc-ready']}
        >
          <BaseTooltip.Popup
            ref={ref}
            {...slotProps?.tooltip}
            className={cx(
              'rc-tooltip',
              'rc-paper',
              'rc-paper--tooltip',
              'rc-bd',
              'rc-bd--tooltip',
              'rc-bd--tinted',
              className,
              slotProps?.tooltip?.className,
            )}
            style={{ maxWidth: `calc(${maxWidth} * var(--rc-px))`, ...slotProps?.tooltip?.style }}
          >
            <TooltipPopupContext.Provider value={true}>
              {typeof title === 'string' ? <span className="rc-tooltip__text rc-font-GameTooltipText">{title}</span> : title}
            </TooltipPopupContext.Provider>
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
});
