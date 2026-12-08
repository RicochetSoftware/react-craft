import * as React from 'react';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import './Money.css';

export interface MoneyProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Amount in copper (1g = 100s = 10000c). */
  amount: number;
  /** small = SmallMoneyFrameTemplate (13), medium = MoneyFrameTemplate (19). */
  size?: 'small' | 'medium';
  /**
   * MoneyTypeInfo behaviour (MoneyFrame.lua):
   * - `static` (tooltips, prices): only non-zero coins — 1g 0s 5c shows "1g 5c"
   * - `backpack` (player money): every coin below the first non-zero one — "1g 0s 5c"
   */
  mode?: 'static' | 'backpack';
  /** Show all three denominations, even zero ones. */
  showZero?: boolean;
  /** Render the numbers red, as when you can't afford something. */
  insufficient?: boolean;
  sx?: SxProps;
}

const COINS = [
  ['gold', 10000],
  ['silver', 100],
  ['copper', 1],
] as const;

export function splitMoney(copper: number) {
  const c = Math.max(0, Math.floor(copper));
  return { gold: Math.floor(c / 10000), silver: Math.floor((c % 10000) / 100), copper: c % 100 };
}

/** Formats copper as "12g 34s 56c" (screen-reader friendly label). */
export function formatMoney(copper: number) {
  const m = splitMoney(copper);
  const parts = COINS.filter(([k]) => m[k] > 0).map(([k]) => `${m[k]} ${k}`);
  return parts.length ? parts.join(' ') : '0 copper';
}

/** MoneyFrameTemplate: amount with gold/silver/copper coin icons. */
export const Money = React.forwardRef<HTMLSpanElement, MoneyProps>(function Money(
  { amount, size = 'small', mode = 'static', showZero, insufficient, sx, className, style, ...rest },
  ref,
) {
  const m = splitMoney(amount);
  const first = COINS.findIndex(([k]) => m[k] > 0);
  const shown = showZero
    ? COINS
    : first === -1
      ? COINS.slice(2) // zero money still shows "0c"
      : mode === 'backpack'
        ? COINS.slice(first)
        : COINS.filter(([k]) => m[k] > 0);
  return (
    <span
      ref={ref}
      role="img"
      aria-label={formatMoney(amount)}
      className={cx('rc-money', `rc-money--${size}`, insufficient && 'rc-money--insufficient', className)}
      style={sxToStyle(sx, style)}
      {...rest}
    >
      {shown.map(([k]) => (
        <span key={k} className={`rc-money__coin rc-money__coin--${k}`} aria-hidden>
          {m[k]}
        </span>
      ))}
    </span>
  );
});
