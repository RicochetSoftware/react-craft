import * as React from 'react';
import { useTheme } from '../../theme/ThemeProvider';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx, type Quality } from '../../utils';
import './Avatar.css';

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string;
  /** Icon file name from Interface/Icons, e.g. "inv_sword_04". */
  icon?: string;
  alt?: string;
  /**
   * - `square`: icon in an item-slot frame (UI-Quickslot2)
   * - `rounded`: icon with soft corners and a thin border
   * - `circular`: unit-portrait style, round with a gold ring
   */
  variant?: 'square' | 'rounded' | 'circular';
  /** Size in WoW units. Default 32. */
  size?: number;
  /** Tint the frame with an item quality color. */
  quality?: Quality;
  sx?: SxProps;
}

/** MUI `Avatar`: a spell/item icon or portrait; children (initials) as fallback. */
export const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(function Avatar(
  { src, icon, alt = '', variant = 'circular', size = 32, quality, sx, className, style, children, ...rest },
  ref,
) {
  const theme = useTheme();
  const url = src ?? (icon ? theme.icon(icon) : undefined);
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => setFailed(false), [url]);
  const showImg = url && !failed;

  return (
    <div
      ref={ref}
      className={cx('rc-avatar', `rc-avatar--${variant}`, !showImg && 'rc-avatar--fallback', className)}
      style={sxToStyle(sx, {
        ['--av' as string]: size,
        ...(quality ? { ['--av-ring' as string]: `var(--rc-quality-${quality})` } : null),
        ...style,
      })}
      {...rest}
    >
      {showImg ? (
        <img className="rc-avatar__img" src={url} alt={alt} draggable={false} onError={() => setFailed(true)} />
      ) : (
        children ?? <span className="rc-avatar__glyph" aria-hidden>?</span>
      )}
    </div>
  );
});

export interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Max avatars shown including the "+N" surplus avatar. Default 5. */
  max?: number;
  /** Overlap in WoW units, or MUI's 'medium' (8) / 'small' (14). */
  spacing?: 'small' | 'medium' | number;
  total?: number;
  sx?: SxProps;
}

export const AvatarGroup = React.forwardRef<HTMLDivElement, AvatarGroupProps>(function AvatarGroup(
  { max = 5, spacing = 'medium', total, sx, className, style, children, ...rest },
  ref,
) {
  const items = React.Children.toArray(children).filter(React.isValidElement) as React.ReactElement<AvatarProps>[];
  const count = total ?? items.length;
  const clamped = Math.max(max, 2);
  const shown = count > clamped ? items.slice(0, clamped - 1) : items;
  const extra = count - shown.length;
  const overlap = spacing === 'small' ? 14 : spacing === 'medium' ? 8 : spacing;
  const size = items[0]?.props.size;
  const variant = items[0]?.props.variant;

  return (
    <div
      ref={ref}
      className={cx('rc-avatar-group', className)}
      style={sxToStyle(sx, { ['--av-overlap' as string]: overlap, ...style })}
      {...rest}
    >
      {shown}
      {extra > 0 && (
        <Avatar className="rc-avatar-group__surplus" size={size} variant={variant}>
          +{extra}
        </Avatar>
      )}
    </div>
  );
});
