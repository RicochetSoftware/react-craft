import * as React from 'react';
import { cx } from '../../utils';
import './PanelCloseButton.css';

/**
 * UIPanelCloseButton art (UI-Panel-MinimizeButton-Up/Down/Highlight, 32x32).
 * Internal to the feedback/surfaces components; the public close IconButton
 * lives with the inputs.
 */
export const PanelCloseButton = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  function PanelCloseButton({ className, type = 'button', 'aria-label': label = 'Close', ...rest }, ref) {
    return <button ref={ref} type={type} aria-label={label} className={cx('rc-close', 'rc-focusable', className)} {...rest} />;
  },
);
