import * as React from 'react';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import './Backdrop.css';

export interface BackdropProps extends React.HTMLAttributes<HTMLDivElement> {
  open: boolean;
  /** Transparent overlay (still catches clicks). */
  invisible?: boolean;
  /** Fade duration in ms. */
  transitionDuration?: number;
  sx?: SxProps;
}

/**
 * MUI Backdrop: a fixed, dimmed overlay; children are centred on top of it
 * (e.g. a CircularProgress while the world loads). Stays mounted for the
 * fade-out, then unmounts.
 */
export const Backdrop = React.forwardRef<HTMLDivElement, BackdropProps>(function Backdrop(
  { open, invisible, transitionDuration = 200, sx, className, style, children, ...rest },
  ref,
) {
  const [mounted, setMounted] = React.useState(open);
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setMounted(true);
      const id = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(id);
    }
    setVisible(false);
    const t = setTimeout(() => setMounted(false), transitionDuration);
    return () => clearTimeout(t);
  }, [open, transitionDuration]);

  if (!mounted) return null;
  return (
    <div
      ref={ref}
      aria-hidden
      data-open={visible ? '' : undefined}
      className={cx('rc-backdrop', invisible && 'rc-backdrop--invisible', className)}
      style={sxToStyle(sx, { transitionDuration: `${transitionDuration}ms`, ...style })}
      {...rest}
    >
      {children}
    </div>
  );
});
