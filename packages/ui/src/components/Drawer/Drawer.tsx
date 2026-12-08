import * as React from 'react';
import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import { usePortalThemeProps, useTheme, useOpenSound } from '../../theme/ThemeProvider';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import { PanelCloseButton } from '../Dialog/PanelCloseButton';
import './Drawer.css';

export type DrawerAnchor = 'left' | 'right' | 'top' | 'bottom';

export interface DrawerProps extends React.HTMLAttributes<HTMLDivElement> {
  anchor?: DrawerAnchor;
  open?: boolean;
  onClose?: (event: Event | React.SyntheticEvent | undefined, reason: 'backdropClick' | 'escapeKeyDown' | 'closeButton') => void;
  /**
   * - `temporary`: modal panel over a dimmed page (Base UI Dialog)
   * - `persistent`: in-flow panel shown while `open`
   * - `permanent`: always-visible in-flow panel
   */
  variant?: 'temporary' | 'persistent' | 'permanent';
  /** `dialog` (UI-DialogBox) or `dark`. */
  backdropVariant?: 'dialog' | 'dark';
  showCloseButton?: boolean;
  hideBackdrop?: boolean;
  keepMounted?: boolean;
  sx?: SxProps;
}

/** A side panel framed like a UIPanel (CharacterFrame, SpellBookFrame…). */
export const Drawer = React.forwardRef<HTMLDivElement, DrawerProps>(function Drawer(
  {
    anchor = 'left',
    open = false,
    onClose,
    variant = 'temporary',
    backdropVariant = 'dialog',
    showCloseButton,
    hideBackdrop,
    keepMounted,
    sx,
    className,
    style,
    children,
    ...rest
  },
  ref,
) {
  const portal = usePortalThemeProps();
  const ready = useTheme().data ? '' : undefined;
  const paperClass = cx(
    'rc-drawer',
    `rc-drawer--${anchor}`,
    `rc-drawer--${variant}`,
    'rc-bd',
    'rc-bd--dialog',
    backdropVariant === 'dark' && 'rc-bd--dark',
    className,
  );

  // UI panels (CharacterFrame &c.) open and close with the character-sheet sounds
  useOpenSound(variant !== 'permanent' && !!open, 'igCharacterInfoOpen', 'igCharacterInfoClose');

  if (variant !== 'temporary') {
    if (variant === 'persistent' && !open) return null;
    return (
      <div ref={ref} className={paperClass} style={sxToStyle(sx, style)} {...rest}>
        {children}
      </div>
    );
  }

  return (
    <BaseDialog.Root
      open={open}
      onOpenChange={(next, d) => {
        if (next) return;
        const reason = d.reason === 'outside-press' ? 'backdropClick' : d.reason === 'escape-key' ? 'escapeKeyDown' : 'closeButton';
        onClose?.(d.event as Event | undefined, reason);
      }}
    >
      <BaseDialog.Portal keepMounted={keepMounted}>
        {!hideBackdrop && <BaseDialog.Backdrop className={cx('rc-drawer-backdrop', portal.className)} style={portal.style} data-rc-ready={ready} />}
        <BaseDialog.Popup ref={ref} data-rc-ready={ready} className={cx(paperClass, portal.className)} style={sxToStyle(sx, { ...portal.style, ...style })} {...rest}>
          {children}
          {showCloseButton && <BaseDialog.Close render={<PanelCloseButton className="rc-drawer__close" />} />}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
});
