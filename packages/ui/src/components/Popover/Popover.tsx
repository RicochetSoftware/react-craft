import * as React from 'react';
import { Popover as BasePopover } from '@base-ui/react/popover';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import { usePopupThemeProps } from '../Menu/context';
import './Popover.css';

type Vertical = 'top' | 'center' | 'bottom';
type Horizontal = 'left' | 'center' | 'right';

export interface PopoverProps {
  open?: boolean;
  defaultOpen?: boolean;
  /** MUI: element to anchor to. */
  anchorEl?: Element | null | (() => Element | null);
  /** MUI: (event, reason) when the popover asks to close. */
  onClose?: (event: Event | undefined, reason: 'escapeKeyDown' | 'backdropClick' | (string & {})) => void;
  onOpenChange?: (open: boolean) => void;
  /** Alternative to anchorEl: an element that toggles the popover. */
  trigger?: React.ReactElement;
  openOnHover?: boolean;
  /** MUI anchorOrigin: which point of the anchor the popover attaches to. */
  anchorOrigin?: { vertical: Vertical; horizontal: Horizontal };
  /** Distance from the anchor, in px. */
  offset?: number;
  /** `tooltip` (GameTooltip, default), `dialog` (UI-DialogBox) or `dark`. */
  variant?: 'tooltip' | 'dialog' | 'dark';
  /** Optional heading in GameTooltipHeaderText / GameFontNormal. */
  title?: React.ReactNode;
  /** Trap focus inside while open. */
  modal?: boolean | 'trap-focus';
  className?: string;
  style?: React.CSSProperties;
  sx?: SxProps;
  children?: React.ReactNode;
}

const REASONS: Record<string, string> = { 'escape-key': 'escapeKeyDown', 'outside-press': 'backdropClick' };

function placement(o?: PopoverProps['anchorOrigin']) {
  const v = o?.vertical ?? 'bottom';
  const h = o?.horizontal ?? 'left';
  if (v === 'center') {
    return { side: h === 'right' ? ('right' as const) : ('left' as const), align: 'center' as const };
  }
  return { side: v as 'top' | 'bottom', align: h === 'left' ? ('start' as const) : h === 'right' ? ('end' as const) : ('center' as const) };
}

/** MUI Popover on Base UI Popover, framed as a GameTooltip or dialog. */
export function Popover({
  open,
  defaultOpen,
  anchorEl,
  onClose,
  onOpenChange,
  trigger,
  openOnHover,
  anchorOrigin,
  offset = 4,
  variant = 'tooltip',
  title,
  modal,
  className,
  style,
  sx,
  children,
}: PopoverProps) {
  const portal = usePopupThemeProps('rc-popover-positioner');
  const { side, align } = placement(anchorOrigin);
  return (
    <BasePopover.Root
      open={open}
      defaultOpen={defaultOpen}
      modal={modal}
      onOpenChange={(next, details) => {
        onOpenChange?.(next);
        if (!next) onClose?.(details?.event, REASONS[details?.reason as string] ?? (details?.reason as string));
      }}
    >
      {trigger && <BasePopover.Trigger render={trigger} openOnHover={openOnHover} />}
      <BasePopover.Portal>
        <BasePopover.Positioner {...portal} anchor={anchorEl ?? undefined} side={side} align={align} sideOffset={offset}>
          <BasePopover.Popup
            className={cx(
              'rc-popover',
              `rc-popover--${variant}`,
              variant === 'tooltip' ? 'rc-bd rc-bd--tooltip rc-bd--tinted' : 'rc-bd rc-bd--dialog',
              variant === 'dark' && 'rc-bd--dark',
              className,
            )}
            style={sxToStyle(sx, style)}
          >
            {title && <BasePopover.Title className="rc-popover__title">{title}</BasePopover.Title>}
            {children}
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}
