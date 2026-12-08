import * as React from 'react';
import { useTheme } from '../../theme/ThemeProvider';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx, type Quality } from '../../utils';
import './ItemSlot.css';

export interface ItemSlotProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Icon file name from Interface/Icons, e.g. "inv_sword_04". */
  icon?: string;
  /** Explicit image URL (wins over `icon`). */
  src?: string;
  /** Quality glow border (UI-ActionButton-Border tinted, ADD blended). Common/poor draw no border. */
  quality?: Quality;
  /** Stack count shown bottom-right. Hidden when <= 1 unless `showCount`. */
  count?: number;
  showCount?: boolean;
  /** Key binding label top-left (ActionButtonTemplate HotKey). */
  hotkey?: React.ReactNode;
  /** Remaining cooldown 0..1: dark radial swipe over the icon. */
  cooldown?: number;
  /** Checked state (CheckButtonHilight), e.g. an active stance or selected slot. */
  checked?: boolean;
  /** Greys the icon out (unusable item / not enough mana). */
  disabled?: boolean;
  /** Red tint, as for items you can't use. */
  unusable?: boolean;
  /** Size in WoW units. ItemButtonTemplate = 37, ActionButtonTemplate = 36. */
  size?: number;
  /** Accessible name; defaults to the icon name. */
  label?: string;
  sx?: SxProps;
}

/**
 * ItemButtonTemplate: a 37x37 icon inside UI-Quickslot2 (64x64 drawn around it,
 * offset 1 down), ButtonHilight-Square on hover, count in NumberFontNormal at
 * BOTTOMRIGHT (-5, 2). Renders a <button>; with no icon/src it shows UI-EmptySlot.
 */
export const ItemSlot = React.forwardRef<HTMLButtonElement, ItemSlotProps>(function ItemSlot(
  {
    icon,
    src,
    quality,
    count,
    showCount,
    hotkey,
    cooldown,
    checked,
    disabled,
    unusable,
    size = 37,
    label,
    type = 'button',
    sx,
    className,
    style,
    ...rest
  },
  ref,
) {
  const theme = useTheme();
  const url = src ?? (icon ? theme.icon(icon) : undefined);
  const empty = !url;
  const cd = cooldown != null ? Math.min(1, Math.max(0, cooldown)) : 0;
  const showBorder = quality && quality !== 'common' && quality !== 'poor';

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      aria-pressed={checked ?? undefined}
      aria-label={label ?? icon?.replace(/_/g, ' ') ?? (empty ? 'Empty slot' : undefined)}
      data-empty={empty ? '' : undefined}
      data-checked={checked ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      className={cx('rc-item-slot', 'rc-focusable', unusable && 'rc-item-slot--unusable', className)}
      style={sxToStyle(sx, { ['--slot' as string]: size, ...style })}
      {...rest}
    >
      {url && <img className="rc-item-slot__icon" src={url} alt="" draggable={false} />}
      {cd > 0 && (
        <span
          className="rc-item-slot__cooldown"
          role="progressbar"
          aria-label="Cooldown"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(cd * 100)}
          style={{ ['--cd' as string]: `${(1 - cd) * 360}deg` }}
        />
      )}
      {showBorder && (
        <span className="rc-item-slot__border" style={{ ['--q' as string]: `var(--rc-quality-${quality})` }} />
      )}
      {hotkey != null && <span className="rc-item-slot__hotkey">{hotkey}</span>}
      {count != null && (count > 1 || showCount) && <span className="rc-item-slot__count">{count}</span>}
    </button>
  );
});
