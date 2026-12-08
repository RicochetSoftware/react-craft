import * as React from 'react';
import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import { AlertDialog as BaseAlertDialog } from '@base-ui/react/alert-dialog';
import { usePortalThemeProps, useTheme, useOpenSound } from '../../theme/ThemeProvider';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import { PanelCloseButton } from './PanelCloseButton';
import './Dialog.css';

/*
 * Based on StaticPopupTemplate (staticpopup.xml): 320x72 minimum, UI-DialogBox
 * backdrop, buttons centred along the bottom. Panel-style titles use
 * UI-DialogBox-Header the way GameMenuFrame / OptionsFrame do: a 256x64 header
 * anchored TOP with y=+12, text 14 units below the header's top.
 */

export type DialogCloseReason = 'backdropClick' | 'escapeKeyDown' | 'closeButton' | (string & {});
export type DialogMaxWidth = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | false;

interface DialogContextValue {
  Parts: typeof BaseDialog | typeof BaseAlertDialog;
}
const DialogContext = React.createContext<DialogContextValue>({ Parts: BaseDialog });

export interface DialogProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'role'> {
  open: boolean;
  /** MUI signature: reason is "backdropClick" | "escapeKeyDown" | "closeButton". */
  onClose?: (event: Event | React.SyntheticEvent | undefined, reason: DialogCloseReason) => void;
  fullWidth?: boolean;
  /** Default "sm". "xs" is StaticPopup's 320 units. */
  maxWidth?: DialogMaxWidth;
  fullScreen?: boolean;
  /** `alertdialog` uses Base UI AlertDialog: no outside-click dismissal. */
  role?: 'dialog' | 'alertdialog';
  /** Show the UIPanelCloseButton in the top-right corner. */
  showCloseButton?: boolean;
  /** `dialog` (UI-DialogBox) or `dark` (UI-DialogBox-Background-Dark). */
  variant?: 'dialog' | 'dark';
  /** Hide the dimmed overlay behind the dialog. */
  hideBackdrop?: boolean;
  disableEscapeKeyDown?: boolean;
  keepMounted?: boolean;
  /** Called once open/close animations finish. */
  onTransitionEnd?: () => void;
  sx?: SxProps;
}

function mapReason(reason: string): DialogCloseReason {
  if (reason === 'outside-press') return 'backdropClick';
  if (reason === 'escape-key') return 'escapeKeyDown';
  if (reason === 'close-press') return 'closeButton';
  return reason;
}

export const Dialog = React.forwardRef<HTMLDivElement, DialogProps>(function Dialog(
  {
    open,
    onClose,
    fullWidth,
    maxWidth = 'sm',
    fullScreen,
    role = 'dialog',
    showCloseButton,
    variant = 'dialog',
    hideBackdrop,
    disableEscapeKeyDown,
    keepMounted,
    onTransitionEnd,
    sx,
    className,
    style,
    children,
    ...rest
  },
  ref,
) {
  const portal = usePortalThemeProps();
  // portaled roots carry .rc-root, so they need the ready flag too or the
  // 'textures not loaded' fallbacks apply inside them
  const ready = useTheme().data ? '' : undefined;
  const alert = role === 'alertdialog';
  const Parts = (alert ? BaseAlertDialog : BaseDialog) as typeof BaseDialog;
  const ctx = React.useMemo(() => ({ Parts }), [Parts]);
  useOpenSound(open, 'igMainMenuOpen', 'igMainMenuClose'); // StaticPopup_OnShow / OnHide

  return (
    <DialogContext.Provider value={ctx}>
      <Parts.Root
        open={open}
        onOpenChange={(next, details) => {
          if (next) return;
          if (disableEscapeKeyDown && details.reason === 'escape-key') {
            details.cancel();
            return;
          }
          onClose?.(details.event as Event | undefined, mapReason(details.reason));
        }}
        onOpenChangeComplete={onTransitionEnd ? () => onTransitionEnd() : undefined}
      >
        <Parts.Portal keepMounted={keepMounted}>
          {!hideBackdrop && (
            <Parts.Backdrop
              className={cx('rc-dialog-backdrop', portal.className)}
              style={portal.style}
              data-rc-ready={ready}
            />
          )}
          <Parts.Viewport
            className={cx('rc-dialog-viewport', portal.className, fullScreen && 'rc-dialog-viewport--full')}
            style={portal.style}
            data-rc-ready={ready}
          >
            <Parts.Popup
              ref={ref}
              className={cx(
                'rc-dialog',
                'rc-bd',
                'rc-bd--dialog',
                variant === 'dark' && 'rc-bd--dark',
                maxWidth && `rc-dialog--${maxWidth}`,
                fullWidth && 'rc-dialog--full-width',
                fullScreen && 'rc-dialog--full-screen',
                className,
              )}
              style={sxToStyle(sx, style)}
              {...rest}
            >
              {children}
              {showCloseButton && <Parts.Close render={<PanelCloseButton className="rc-dialog__close" />} />}
            </Parts.Popup>
          </Parts.Viewport>
        </Parts.Portal>
      </Parts.Root>
    </DialogContext.Provider>
  );
});

export interface DialogTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  /**
   * `header`: UI-DialogBox-Header plate sitting on the top edge (panel frames).
   * `plain`: gold GameFontNormal text inside the dialog (StaticPopup style).
   */
  variant?: 'header' | 'plain';
  sx?: SxProps;
}

export const DialogTitle = React.forwardRef<HTMLHeadingElement, DialogTitleProps>(function DialogTitle(
  { variant = 'header', sx, className, style, children, ...rest },
  ref,
) {
  const { Parts } = React.useContext(DialogContext);
  return (
    <Parts.Title
      ref={ref}
      className={cx('rc-dialog-title', `rc-dialog-title--${variant}`, className)}
      style={sxToStyle(sx, style)}
      {...rest}
    >
      {variant === 'header' ? <span className="rc-dialog-title__plate">{children}</span> : children}
    </Parts.Title>
  );
});

export interface DialogContentProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Draw UI-DialogBox-Divider lines above and below the content. */
  dividers?: boolean;
  sx?: SxProps;
}

export const DialogContent = React.forwardRef<HTMLDivElement, DialogContentProps>(function DialogContent(
  { dividers, sx, className, style, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cx('rc-dialog-content', dividers && 'rc-dialog-content--dividers', className)}
      style={sxToStyle(sx, style)}
      {...rest}
    />
  );
});

export interface DialogContentTextProps extends React.HTMLAttributes<HTMLParagraphElement> {
  sx?: SxProps;
}

/** Wired up as the dialog's aria-describedby. */
export const DialogContentText = React.forwardRef<HTMLParagraphElement, DialogContentTextProps>(
  function DialogContentText({ sx, className, style, ...rest }, ref) {
    const { Parts } = React.useContext(DialogContext);
    return (
      <Parts.Description
        ref={ref}
        className={cx('rc-dialog-text', 'rc-font-GameFontHighlight', className)}
        style={sxToStyle(sx, style)}
        {...rest}
      />
    );
  },
);

export interface DialogActionsProps extends React.HTMLAttributes<HTMLDivElement> {
  /** MUI default aligns right; StaticPopup centres, which is the default here. */
  align?: 'center' | 'right' | 'left' | 'space-between';
  disableSpacing?: boolean;
  sx?: SxProps;
}

export const DialogActions = React.forwardRef<HTMLDivElement, DialogActionsProps>(function DialogActions(
  { align = 'center', disableSpacing, sx, className, style, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cx('rc-dialog-actions', `rc-dialog-actions--${align}`, disableSpacing && 'rc-dialog-actions--tight', className)}
      style={sxToStyle(sx, style)}
      {...rest}
    />
  );
});

/** Closes the enclosing Dialog; renders its child (e.g. a Button) as the close control. */
export function DialogClose({ children }: { children: React.ReactElement }) {
  const { Parts } = React.useContext(DialogContext);
  return <Parts.Close render={children} />;
}
