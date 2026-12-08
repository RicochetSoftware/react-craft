import * as React from 'react';
import { createPortal } from 'react-dom';
import { usePortalThemeProps, useTheme } from '../../theme/ThemeProvider';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import './Snackbar.css';

export type SnackbarCloseReason = 'timeout' | 'clickaway' | 'escapeKeyDown';

export interface SnackbarOrigin {
  vertical: 'top' | 'bottom';
  horizontal: 'left' | 'center' | 'right';
}

export interface SnackbarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  open: boolean;
  onClose?: (event: Event | React.SyntheticEvent | null, reason: SnackbarCloseReason) => void;
  /** ms before onClose(…, "timeout"). `null` disables. Default: none, or 5000 for `error` (UIErrorsFrame displayDuration). */
  autoHideDuration?: number | null;
  message?: React.ReactNode;
  action?: React.ReactNode;
  anchorOrigin?: SnackbarOrigin;
  /**
   * - `default`: small GameTooltip-backdrop toast
   * - `error`: UIErrorsFrame, red ErrorFont centred near the top of the screen
   *   ("Not enough rage."), no box, fades out
   */
  variant?: 'default' | 'error';
  /** Exit fade length in ms. UIErrorsFrame fades its lines over ~1s. */
  transitionDuration?: number;
  /** Render inline instead of portaling to document.body (useful in demos). */
  disablePortal?: boolean;
  sx?: SxProps;
}

/**
 * MUI Snackbar. Handles timeout (paused while hovered), click-away and Escape.
 * Pass `children` (e.g. an <Alert>) to replace the default content.
 */
export const Snackbar = React.forwardRef<HTMLDivElement, SnackbarProps>(function Snackbar(
  {
    open,
    onClose,
    autoHideDuration,
    message,
    action,
    anchorOrigin,
    variant = 'default',
    transitionDuration,
    disablePortal,
    sx,
    className,
    style,
    children,
    onMouseEnter,
    onMouseLeave,
    ...rest
  },
  ref,
) {
  const portal = usePortalThemeProps();
  const ready = useTheme().data ? '' : undefined;
  const isError = variant === 'error';
  const origin = anchorOrigin ?? (isError ? { vertical: 'top', horizontal: 'center' } : { vertical: 'bottom', horizontal: 'left' });
  const hide = autoHideDuration === undefined ? (isError ? 5000 : null) : autoHideDuration;
  const fade = transitionDuration ?? (isError ? 1000 : 200);

  const [mounted, setMounted] = React.useState(open);
  const [visible, setVisible] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const onCloseRef = React.useRef(onClose);
  onCloseRef.current = onClose;

  // enter / exit
  React.useEffect(() => {
    if (open) {
      setMounted(true);
      const id = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(id);
    }
    setVisible(false);
    const t = setTimeout(() => setMounted(false), fade);
    return () => clearTimeout(t);
  }, [open, fade]);

  // auto-hide, paused while hovered
  const [paused, setPaused] = React.useState(false);
  React.useEffect(() => {
    if (!open || hide == null || paused) return;
    const t = setTimeout(() => onCloseRef.current?.(null, 'timeout'), hide);
    return () => clearTimeout(t);
  }, [open, hide, paused, message]);

  // click-away + Escape
  React.useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) onCloseRef.current?.(e, 'clickaway');
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current?.(e, 'escapeKeyDown');
    };
    // defer so the click that opened the snackbar doesn't immediately close it
    const id = setTimeout(() => document.addEventListener('pointerdown', onDown), 0);
    document.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(id);
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const setRefs = React.useCallback(
    (el: HTMLDivElement | null) => {
      rootRef.current = el;
      if (typeof ref === 'function') ref(el);
      else if (ref) ref.current = el;
    },
    [ref],
  );

  if (!mounted) return null;

  const node = (
    <div
      ref={setRefs}
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
      data-open={visible ? '' : undefined}
      data-rc-ready={disablePortal ? undefined : ready}
      className={cx(
        'rc-snackbar',
        `rc-snackbar--${variant}`,
        `rc-snackbar--${origin.vertical}`,
        `rc-snackbar--${origin.horizontal}`,
        disablePortal && 'rc-snackbar--inline',
        !disablePortal && portal.className,
        className,
      )}
      style={sxToStyle(sx, { ...(disablePortal ? null : portal.style), transitionDuration: `${fade}ms`, ...style })}
      onMouseEnter={(e) => {
        setPaused(true);
        onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        setPaused(false);
        onMouseLeave?.(e);
      }}
      {...rest}
    >
      {children ?? (isError ? <span className="rc-snackbar__error rc-font-ErrorFont" style={{ color: "var(--rc-color-red)" }}>{message}</span> : <SnackbarContent message={message} action={action} />)}
    </div>
  );

  return disablePortal || typeof document === 'undefined' ? node : createPortal(node, document.body);
});

export interface SnackbarContentProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  message?: React.ReactNode;
  action?: React.ReactNode;
  sx?: SxProps;
}

/** The tooltip-backdrop body of a default Snackbar. */
export const SnackbarContent = React.forwardRef<HTMLDivElement, SnackbarContentProps>(function SnackbarContent(
  { message, action, sx, className, style, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cx('rc-snackbar-content', 'rc-bd', 'rc-bd--tooltip', 'rc-bd--tinted', className)}
      style={sxToStyle(sx, style)}
      {...rest}
    >
      <div className="rc-snackbar-content__message">{message}</div>
      {action && <div className="rc-snackbar-content__action">{action}</div>}
    </div>
  );
});
