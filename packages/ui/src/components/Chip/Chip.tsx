import * as React from 'react';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx, resolveColor, type Color } from '../../utils';
import './Chip.css';

export interface ChipProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'color'> {
  label?: React.ReactNode;
  /** `filled`: dark tooltip-style fill; `outlined`: border only. */
  variant?: 'filled' | 'outlined';
  size?: 'small' | 'medium';
  /** Label color: palette name, quality, or CSS color. */
  color?: Color | (string & {});
  icon?: React.ReactElement;
  avatar?: React.ReactElement;
  /** Shows the close (X) button; called with the click event. */
  onDelete?: (event: React.SyntheticEvent) => void;
  deleteIcon?: React.ReactElement;
  /** Makes the chip interactive even without onClick. */
  clickable?: boolean;
  disabled?: boolean;
  component?: React.ElementType;
  sx?: SxProps;
}

/**
 * MUI `Chip` as a small GameTooltip-edged tag. The delete button uses
 * UIPanelCloseButton art (UI-Panel-MinimizeButton).
 */
export const Chip = React.forwardRef<HTMLDivElement, ChipProps>(function Chip(
  {
    label,
    variant = 'filled',
    size = 'medium',
    color,
    icon,
    avatar,
    onDelete,
    deleteIcon,
    clickable: clickableProp,
    disabled,
    onClick,
    onKeyDown,
    component,
    sx,
    className,
    style,
    ...rest
  },
  ref,
) {
  const clickable = !disabled && (clickableProp ?? !!onClick);
  const Comp = component ?? 'div';

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.target !== e.currentTarget || disabled) return;
    if (onDelete && (e.key === 'Backspace' || e.key === 'Delete')) {
      e.preventDefault();
      onDelete(e);
    } else if (clickable && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onClick?.(e as unknown as React.MouseEvent<HTMLDivElement>);
    }
  };

  return (
    <Comp
      ref={ref}
      role={clickable ? 'button' : undefined}
      tabIndex={clickable || onDelete ? (disabled ? -1 : 0) : undefined}
      aria-disabled={disabled || undefined}
      data-disabled={disabled ? '' : undefined}
      className={cx(
        'rc-chip',
        `rc-chip--${variant}`,
        `rc-chip--${size}`,
        clickable && 'rc-chip--clickable rc-focusable',
        onDelete && !clickable && 'rc-focusable',
        className,
      )}
      style={sxToStyle(sx, { color: resolveColor(color as string), ...style })}
      onClick={disabled ? undefined : onClick}
      onKeyDown={handleKeyDown}
      {...rest}
    >
      {avatar && <span className="rc-chip__avatar">{avatar}</span>}
      {!avatar && icon && <span className="rc-chip__icon">{icon}</span>}
      <span className="rc-chip__label">{label}</span>
      {onDelete && (
        <span
          className="rc-chip__delete"
          role="button"
          aria-label="Remove"
          tabIndex={-1}
          onClick={(e) => {
            e.stopPropagation();
            if (!disabled) onDelete(e);
          }}
        >
          {deleteIcon}
        </span>
      )}
    </Comp>
  );
});
