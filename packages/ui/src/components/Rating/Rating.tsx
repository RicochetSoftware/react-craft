import * as React from 'react';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import './Rating.css';
import { useUiSound } from '../../theme/ThemeProvider';

export interface RatingProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'onChange' | 'defaultValue'> {
  value?: number | null;
  defaultValue?: number | null;
  /** MUI signature: (event, value). Clicking the current value clears it. */
  onChange?: (event: React.SyntheticEvent, value: number | null) => void;
  onChangeActive?: (event: React.SyntheticEvent, value: number) => void;
  max?: number;
  /** 1 or 0.5 */
  precision?: number;
  readOnly?: boolean;
  disabled?: boolean;
  name?: string;
  size?: 'small' | 'medium' | 'large';
  highlightSelectedOnly?: boolean;
  getLabelText?: (value: number) => string;
  sx?: SxProps;
}

/**
 * Gold stars (WoW has no star widget; these are CSS, colored like
 * NORMAL_FONT_COLOR with a dark rim). Radio inputs underneath give the same
 * keyboard behaviour as MUI's Rating.
 */
export const Rating = React.forwardRef<HTMLSpanElement, RatingProps>(function Rating(
  {
    value: valueProp,
    defaultValue = null,
    onChange,
    onChangeActive,
    max = 5,
    precision = 1,
    readOnly,
    disabled,
    name,
    size = 'medium',
    highlightSelectedOnly,
    getLabelText = (v) => `${v} Star${v === 1 ? '' : 's'}`,
    sx,
    className,
    style,
    ...rest
  },
  ref,
) {
  const autoName = React.useId();
  const groupName = name ?? `rc-rating${autoName}`;
  const [internal, setInternal] = React.useState<number | null>(defaultValue);
  const value = valueProp !== undefined ? valueProp : internal;
  const [hover, setHover] = React.useState<number | null>(null);
  const play = useUiSound();
  const shown = hover ?? value ?? 0;
  const interactive = !readOnly && !disabled;

  const commit = (e: React.SyntheticEvent, v: number | null) => {
    play('igMainMenuOptionCheckBoxOn');
    if (valueProp === undefined) setInternal(v);
    onChange?.(e, v);
  };

  const steps: number[] = [];
  for (let v = precision; v <= max + 1e-9; v += precision) steps.push(Math.round(v * 100) / 100);

  const fillFor = (star: number) => {
    if (highlightSelectedOnly) return Math.ceil(shown) === star ? 1 : 0;
    return Math.max(0, Math.min(1, shown - (star - 1)));
  };

  return (
    <span
      ref={ref}
      role={readOnly ? 'img' : undefined}
      aria-label={readOnly ? getLabelText(value ?? 0) : undefined}
      className={cx(
        'rc-rating',
        `rc-rating--${size}`,
        readOnly && 'rc-rating--readonly',
        disabled && 'rc-rating--disabled',
        className,
      )}
      style={sxToStyle(sx, style)}
      onMouseLeave={() => setHover(null)}
      {...rest}
    >
      {Array.from({ length: max }, (_, i) => {
        const star = i + 1;
        const fill = fillFor(star);
        return (
          <span
            key={star}
            className={cx('rc-rating__star', fill > 0 && 'rc-rating__star--on', hover != null && star <= Math.ceil(hover) && 'rc-rating__star--hover')}
            style={{ ['--fill' as string]: `${fill * 100}%` }}
            aria-hidden
          />
        );
      })}
      {!readOnly && (
        <span className="rc-rating__inputs">
          {steps.map((v) => {
            const star = Math.ceil(v);
            const half = v !== star;
            return (
              <label
                key={v}
                className={cx('rc-rating__hit', half && 'rc-rating__hit--half')}
                style={{ left: `${((star - 1) / max) * 100}%`, width: `${(half ? 0.5 : 1) * (100 / max)}%` }}
                onMouseEnter={(e) => {
                  if (!interactive) return;
                  setHover(v);
                  onChangeActive?.(e, v);
                }}
              >
                <input
                  type="radio"
                  className="rc-sr-only"
                  name={groupName}
                  value={v}
                  checked={value === v}
                  disabled={disabled}
                  aria-label={getLabelText(v)}
                  onChange={(e) => interactive && commit(e, v)}
                  onClick={(e) => {
                    // MUI: clicking the selected star again clears the rating
                    if (interactive && value === v) commit(e, null);
                  }}
                />
              </label>
            );
          })}
        </span>
      )}
    </span>
  );
});
