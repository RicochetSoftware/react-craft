import * as React from 'react';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx, u } from '../../utils';
import { Paper, type PaperVariant } from '../Paper/Paper';
import './Card.css';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Backdrop under the card. `dialog` by default. */
  variant?: PaperVariant | 'outlined';
  /** Highlight the frame on hover (for clickable cards). */
  raised?: boolean;
  component?: React.ElementType;
  sx?: SxProps;
}

/** A Paper with MUI Card's slot layout. `outlined` = OptionsBox border. */
export const Card = React.forwardRef<HTMLDivElement, CardProps>(function Card(
  { variant = 'dialog', raised, className, ...rest },
  ref,
) {
  return (
    <Paper
      ref={ref}
      variant={variant === 'outlined' ? 'box' : variant}
      disablePadding
      className={cx('rc-card', `rc-card--${variant}`, raised && 'rc-card--raised', className)}
      {...rest}
    />
  );
});

export interface CardHeaderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: React.ReactNode;
  subheader?: React.ReactNode;
  /** Left element, e.g. an icon. */
  avatar?: React.ReactNode;
  /** Right element, e.g. a close or menu button. */
  action?: React.ReactNode;
  disableTypography?: boolean;
  sx?: SxProps;
}

export const CardHeader = React.forwardRef<HTMLDivElement, CardHeaderProps>(function CardHeader(
  { title, subheader, avatar, action, disableTypography, sx, className, style, ...rest },
  ref,
) {
  return (
    <div ref={ref} className={cx('rc-card-header', className)} style={sxToStyle(sx, style)} {...rest}>
      {avatar && <div className="rc-card-header__avatar">{avatar}</div>}
      <div className="rc-card-header__content">
        {title != null &&
          (disableTypography ? title : <div className="rc-card-header__title rc-font-GameFontNormalLarge">{title}</div>)}
        {subheader != null &&
          (disableTypography ? (
            subheader
          ) : (
            <div className="rc-card-header__subheader rc-font-GameFontHighlightSmall">{subheader}</div>
          ))}
      </div>
      {action && <div className="rc-card-header__action">{action}</div>}
    </div>
  );
});

export interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {
  component?: React.ElementType;
  sx?: SxProps;
}

export const CardContent = React.forwardRef<HTMLDivElement, CardContentProps>(function CardContent(
  { component: Comp = 'div', sx, className, style, ...rest },
  ref,
) {
  return <Comp ref={ref} className={cx('rc-card-content', className)} style={sxToStyle(sx, style)} {...rest} />;
});

export interface CardActionsProps extends React.HTMLAttributes<HTMLDivElement> {
  disableSpacing?: boolean;
  sx?: SxProps;
}

export const CardActions = React.forwardRef<HTMLDivElement, CardActionsProps>(function CardActions(
  { disableSpacing, sx, className, style, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cx('rc-card-actions', disableSpacing && 'rc-card-actions--tight', className)}
      style={sxToStyle(sx, style)}
      {...rest}
    />
  );
});

export interface CardMediaProps extends React.HTMLAttributes<HTMLElement> {
  /** Background image URL (or src when component="img"). */
  image?: string;
  src?: string;
  alt?: string;
  /** Height in UI units, or any CSS length. */
  height?: number | string;
  component?: React.ElementType;
  sx?: SxProps;
}

/** Image well with a dark inset frame, as on loading screens and the dungeon journal. */
export const CardMedia = React.forwardRef<HTMLElement, CardMediaProps>(function CardMedia(
  { image, src, alt, height, component, sx, className, style, ...rest },
  ref,
) {
  const Comp = component ?? 'div';
  const isMedia = typeof Comp === 'string' && ['img', 'video', 'picture', 'iframe', 'audio'].includes(Comp);
  return (
    <Comp
      ref={ref}
      className={cx('rc-card-media', isMedia && 'rc-card-media--media', className)}
      src={isMedia ? (src ?? image) : undefined}
      alt={isMedia ? alt : undefined}
      role={!isMedia && alt ? 'img' : undefined}
      aria-label={!isMedia && alt ? alt : undefined}
      style={sxToStyle(sx, {
        height: typeof height === 'number' ? u(height) : height,
        backgroundImage: !isMedia && image ? `url("${image}")` : undefined,
        ...style,
      })}
      {...rest}
    />
  );
});
