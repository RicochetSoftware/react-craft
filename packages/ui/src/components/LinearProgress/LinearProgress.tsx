import * as React from 'react';
import { Progress } from '@base-ui/react/progress';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx, resolveColor } from '../../utils';
import './LinearProgress.css';

export type PowerColor =
  | 'health' | 'mana' | 'rage' | 'energy' | 'focus' | 'runic' | 'cast' | 'channel' | 'xp' | 'rested';

const POWER = new Set<string>(['health', 'mana', 'rage', 'energy', 'focus', 'runic', 'cast', 'channel', 'xp', 'rested']);

export interface LinearProgressProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'color'> {
  /**
   * MUI variants plus two WoW frames:
   * - `cast`: CastingBarFrameTemplate (border, spark, flash on completion)
   * - `xp`: MainMenuExpBar (segmented frame; `valueBuffer` = rested XP)
   */
  variant?: 'determinate' | 'indeterminate' | 'buffer' | 'query' | 'cast' | 'xp';
  /** 0–100 */
  value?: number;
  /** 0–100, the lighter second bar for `buffer` / rested XP for `xp`. */
  valueBuffer?: number;
  /** Power color (PowerBarColor), palette name or any CSS color. */
  color?: PowerColor | 'primary' | 'secondary' | 'error' | 'success' | 'warning' | 'info' | (string & {});
  /** Centered text, e.g. "350 / 1200" or the spell name on a cast bar. */
  label?: React.ReactNode;
  /** Bar height in UI units (status/xp variants). */
  thickness?: number;
  sx?: SxProps;
}

function barColor(color: string | undefined, variant: string) {
  if (!color) {
    if (variant === 'cast') return 'var(--rc-power-cast)';
    if (variant === 'xp') return 'var(--rc-power-xp)';
    return 'var(--rc-power-health)';
  }
  if (POWER.has(color)) return `var(--rc-power-${color})`;
  if (color === 'primary') return 'var(--rc-color-normal)';
  return resolveColor(color);
}

const clamp = (n: number) => Math.min(100, Math.max(0, n));

/**
 * StatusBar with Interface\TargetingFrame\UI-StatusBar, vertex-colored like
 * unit frames. Accessible via Base UI Progress (role="progressbar").
 */
export const LinearProgress = React.forwardRef<HTMLDivElement, LinearProgressProps>(function LinearProgress(
  { variant = 'indeterminate', value = 0, valueBuffer, color, label, thickness, sx, className, style, ...rest },
  ref,
) {
  const indeterminate = variant === 'indeterminate' || variant === 'query';
  const pct = clamp(value);
  const buffer = valueBuffer != null ? clamp(valueBuffer) : undefined;
  const frame = variant === 'cast' ? 'cast' : variant === 'xp' ? 'xp' : 'status';

  // CastingBarFrame flashes when the cast completes
  const [flash, setFlash] = React.useState(0);
  const prev = React.useRef(pct);
  React.useEffect(() => {
    if (variant === 'cast' && pct >= 100 && prev.current < 100) setFlash((n) => n + 1);
    prev.current = pct;
  }, [pct, variant]);

  return (
    <Progress.Root
      ref={ref}
      value={indeterminate ? null : pct}
      className={cx(
        'rc-lp',
        `rc-lp--${frame}`,
        indeterminate && 'rc-lp--indeterminate',
        variant === 'query' && 'rc-lp--query',
        className,
      )}
      style={sxToStyle(sx, {
        ['--lp-color' as string]: barColor(color, variant),
        ['--lp-h' as string]: thickness,
        ...style,
      })}
      {...rest}
    >
      <div className="rc-lp__track">
        {buffer != null && !indeterminate && (
          <div className="rc-lp__clip" style={{ width: `${buffer}%` }}>
            <div className={cx('rc-lp__bar', 'rc-lp__bar--buffer')} />
          </div>
        )}
        {indeterminate ? (
          <div className={cx('rc-lp__bar', 'rc-lp__bar--value')} />
        ) : (
          // StatusBar:SetValue crops the texture rather than scaling it: the bar is
          // always track-wide and this box uncovers `pct` of it
          <div className="rc-lp__clip" style={{ width: `${pct}%` }}>
            <div className={cx('rc-lp__bar', 'rc-lp__bar--value')} />
          </div>
        )}
        {variant === 'cast' && !indeterminate && (
          // the spark rides the right edge of a box that has the fill's width and
          // transition and stays mounted, so the two always move together (also
          // when a new cast resets); hidden at empty and full, like the game's
          <div className="rc-lp__spark-anchor" style={{ width: `${pct}%` }}>
            {pct > 0 && pct < 100 && <div className="rc-lp__spark" />}
          </div>
        )}
      </div>
      <div className="rc-lp__frame" aria-hidden />
      {variant === 'cast' && flash > 0 && <div key={flash} className="rc-lp__flash" aria-hidden />}
      {label != null && <div className="rc-lp__label">{label}</div>}
    </Progress.Root>
  );
});
