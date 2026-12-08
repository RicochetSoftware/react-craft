import * as React from 'react';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx, resolveColor, u, type Color, type WowClass } from '../../utils';
import './Typography.css';

export type TypographyVariant =
  | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
  | 'subtitle1' | 'subtitle2' | 'body1' | 'body2'
  | 'caption' | 'overline' | 'button' | 'inherit'
  // WoW-specific
  | 'questTitle' | 'quest' | 'book' | 'number' | 'error' | 'combat' | 'glue' | 'chat';

/**
 * Each MUI variant maps onto a FrameXML Font object; theme.json carries that
 * font's exact face/size/color/shadow per era. `size` overrides the height for
 * variants where WoW's value would be unusable on a web page.
 */
const VARIANTS: Record<Exclude<TypographyVariant, 'inherit'>, { font: string; tag: string; size?: number }> = {
  h1: { font: 'ZoneTextFont', tag: 'h1', size: 48 },
  h2: { font: 'SubZoneTextFont', tag: 'h2' },
  h3: { font: 'GameFontNormalHuge', tag: 'h3' },
  h4: { font: 'GlueFontNormalLarge', tag: 'h4' },
  h5: { font: 'GameFontNormalLarge', tag: 'h5' },
  h6: { font: 'GameTooltipHeaderText', tag: 'h6' },
  subtitle1: { font: 'GameFontNormal', tag: 'h6' },
  subtitle2: { font: 'GameFontNormalSmall', tag: 'h6' },
  body1: { font: 'GameFontHighlight', tag: 'p' },
  body2: { font: 'GameFontHighlightSmall', tag: 'p' },
  caption: { font: 'GameTooltipTextSmall', tag: 'span' },
  overline: { font: 'GameFontNormalSmall', tag: 'span' },
  button: { font: 'GameFontNormal', tag: 'span' },
  questTitle: { font: 'QuestTitleFont', tag: 'h3' },
  quest: { font: 'QuestFont', tag: 'p' },
  book: { font: 'ItemTextFontNormal', tag: 'p' },
  number: { font: 'NumberFontNormal', tag: 'span' },
  error: { font: 'ErrorFont', tag: 'p' },
  combat: { font: 'CombatTextFont', tag: 'span' },
  glue: { font: 'GlueFontNormal', tag: 'p' },
  chat: { font: 'ChatFontNormal', tag: 'p' },
};

export interface TypographyProps extends React.HTMLAttributes<HTMLElement> {
  variant?: TypographyVariant;
  /** Use any FrameXML font object by name, e.g. "GameFontGreen". Overrides `variant`'s font. */
  font?: string;
  /** MUI palette color, an item quality, or any CSS color. */
  color?: Color | (string & {});
  /** Color text with a class color (RAID_CLASS_COLORS). */
  classColor?: WowClass;
  align?: 'inherit' | 'left' | 'center' | 'right' | 'justify';
  gutterBottom?: boolean;
  noWrap?: boolean;
  paragraph?: boolean;
  component?: React.ElementType;
  /** Override the font height, in WoW UI units. */
  size?: number;
  sx?: SxProps;
}

export const Typography = React.forwardRef<HTMLElement, TypographyProps>(function Typography(
  {
    variant = 'body1',
    font,
    color,
    classColor,
    align,
    gutterBottom,
    noWrap,
    paragraph,
    component,
    size,
    sx,
    className,
    style,
    ...rest
  },
  ref,
) {
  const v = variant === 'inherit' ? null : VARIANTS[variant];
  const Comp = component ?? (paragraph ? 'p' : v?.tag ?? 'span');
  const fontName = font ?? v?.font;
  const fontSize = size ?? (font ? undefined : v?.size);
  return (
    <Comp
      ref={ref}
      className={cx(
        'rc-typography',
        `rc-typography--${variant}`,
        fontName && `rc-font-${fontName}`,
        gutterBottom && 'rc-typography--gutter',
        noWrap && 'rc-typography--nowrap',
        paragraph && 'rc-typography--paragraph',
        className,
      )}
      style={sxToStyle(sx, {
        textAlign: align === 'inherit' ? undefined : align,
        fontSize: fontSize ? u(fontSize) : undefined,
        // inline so it beats the generated .rc-font-* color
        color: classColor ? `var(--rc-class-${classColor})` : resolveColor(color),
        ...style,
      })}
      {...rest}
    />
  );
});
