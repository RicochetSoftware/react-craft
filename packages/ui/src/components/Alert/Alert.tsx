import * as React from 'react';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import { PanelCloseButton } from '../Dialog/PanelCloseButton';
import './Alert.css';

export type AlertSeverity = 'success' | 'info' | 'warning' | 'error';
export type AlertVariant = 'standard' | 'outlined' | 'filled';

export interface AlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  severity?: AlertSeverity;
  /**
   * - `standard`: GameTooltip backdrop (navy)
   * - `outlined`: OptionsBox border, no fill
   * - `filled`: UI-DialogBox, as StaticPopup alerts
   */
  variant?: AlertVariant;
  /** Replace the severity icon, or `false` to hide it. */
  icon?: React.ReactNode | false;
  /** Rendered at the end, e.g. a small Button. */
  action?: React.ReactNode;
  /** Shows a close button when set. */
  onClose?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  /** Override the text color (any palette name or CSS color). */
  color?: AlertSeverity;
  sx?: SxProps;
}

const ROLE: Record<AlertSeverity, 'alert' | 'status'> = {
  error: 'alert',
  warning: 'alert',
  info: 'status',
  success: 'status',
};

/** DialogAlertIcon for warning/error (StaticPopup's AlertIcon), checkmark and "?" for the rest. */
function SeverityIcon({ severity }: { severity: AlertSeverity }) {
  return <span className={cx('rc-alert__icon', `rc-alert__icon--${severity}`)} aria-hidden />;
}

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(function Alert(
  { severity = 'success', variant = 'standard', icon, action, onClose, color, role, sx, className, style, children, ...rest },
  ref,
) {
  const tone = color ?? severity;
  return (
    <div
      ref={ref}
      role={role ?? ROLE[severity]}
      className={cx(
        'rc-alert',
        `rc-alert--${variant}`,
        `rc-alert--${tone}`,
        variant === 'standard' && 'rc-bd rc-bd--tooltip rc-bd--tinted',
        variant === 'outlined' && 'rc-bd rc-bd--box',
        variant === 'filled' && 'rc-bd rc-bd--dialog',
        className,
      )}
      style={sxToStyle(sx, style)}
      {...rest}
    >
      {icon !== false && (icon ?? <SeverityIcon severity={severity} />)}
      <div className="rc-alert__message">{children}</div>
      {(action || onClose) && (
        <div className="rc-alert__action">
          {action}
          {onClose && !action && <PanelCloseButton className="rc-alert__close" onClick={onClose} />}
        </div>
      )}
    </div>
  );
});

export interface AlertTitleProps extends React.HTMLAttributes<HTMLDivElement> {
  sx?: SxProps;
}

export const AlertTitle = React.forwardRef<HTMLDivElement, AlertTitleProps>(function AlertTitle(
  { sx, className, style, ...rest },
  ref,
) {
  return <div ref={ref} className={cx('rc-alert-title', className)} style={sxToStyle(sx, style)} {...rest} />;
});
