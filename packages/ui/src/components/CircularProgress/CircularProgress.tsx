import * as React from 'react';
import { Progress } from '@base-ui/react/progress';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx, resolveColor, u } from '../../utils';
import './CircularProgress.css';

export interface CircularProgressProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'color'> {
  /**
   * - `determinate`: the action-button cooldown swipe. `value` is the elapsed
   *   share (0–100); the remaining part is darkened, sweeping clockwise.
   * - `indeterminate`: a spinning gold arc.
   */
  variant?: 'determinate' | 'indeterminate';
  value?: number;
  /** Size in UI units (action buttons are 36). */
  size?: number;
  /** Arc thickness for the indeterminate spinner / empty ring, in UI units. */
  thickness?: number;
  color?: 'primary' | 'secondary' | 'error' | 'success' | 'warning' | 'info' | (string & {});
  /** `square` matches an action button/icon; `circle` matches MUI. */
  shape?: 'square' | 'circle';
  /** Centered countdown text (NumberFont), e.g. "12" or "1m". */
  label?: React.ReactNode;
  /** Show the bright edge line at the sweep (the 3.x "cooldown edge"). */
  showEdge?: boolean;
  /** Content under the swipe, typically an icon <img>. */
  children?: React.ReactNode;
  sx?: SxProps;
}

export const CircularProgress = React.forwardRef<HTMLDivElement, CircularProgressProps>(function CircularProgress(
  {
    variant = 'indeterminate',
    value = 0,
    size = 36,
    thickness = 3.6,
    color = 'primary',
    shape,
    label,
    showEdge = true,
    children,
    sx,
    className,
    style,
    ...rest
  },
  ref,
) {
  const determinate = variant === 'determinate';
  const pct = Math.min(100, Math.max(0, value));
  const form = shape ?? (children ? 'square' : 'circle');
  return (
    <Progress.Root
      ref={ref}
      value={determinate ? pct : null}
      className={cx('rc-cp', `rc-cp--${variant}`, `rc-cp--${form}`, !children && 'rc-cp--empty', className)}
      style={sxToStyle(sx, {
        width: u(size),
        height: u(size),
        ['--cp-p' as string]: `${pct}%`,
        ['--cp-deg' as string]: `${pct * 3.6}deg`,
        ['--cp-t' as string]: thickness,
        ['--cp-color' as string]: color === 'primary' ? 'var(--rc-color-normal)' : resolveColor(color),
        ...style,
      })}
      {...rest}
    >
      {children && <div className="rc-cp__content">{children}</div>}
      {determinate ? (
        pct < 100 && (
          <>
            <div className="rc-cp__swipe" aria-hidden />
            {showEdge && pct > 0 && <div className="rc-cp__edge" aria-hidden />}
          </>
        )
      ) : (
        <div className="rc-cp__spinner" aria-hidden />
      )}
      {label != null && <div className="rc-cp__label">{label}</div>}
    </Progress.Root>
  );
});
