import * as React from 'react';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx, resolveColor, type Quality } from '../../utils';
import { Money } from '../Money/Money';
import { TooltipPopupContext } from '../Tooltip/Tooltip';
import './ItemTooltip.css';

export type ItemTooltipLineColor = 'white' | 'green' | 'yellow' | 'red' | 'gray' | 'gold' | Quality | (string & {});

export interface ItemTooltipLineObject {
  /** Left-aligned text. */
  text: React.ReactNode;
  /** Right-aligned text on the same line (e.g. "Plate", "Speed 3.60"). */
  right?: React.ReactNode;
  color?: ItemTooltipLineColor;
  rightColor?: ItemTooltipLineColor;
}

export type ItemTooltipLine = string | ItemTooltipLineObject | null | false;

export interface ItemTooltipProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  name: React.ReactNode;
  quality?: Quality;
  /**
   * Body lines. Strings starting with "Equip:", "Use:" or "Chance on hit:"
   * turn green automatically, like the real client.
   */
  lines?: ItemTooltipLine[];
  /** Yellow quoted flavor text at the bottom. */
  flavor?: React.ReactNode;
  /** Vendor price in copper. */
  sellPrice?: number;
  sx?: SxProps;
}

const LINE_COLORS: Record<string, string> = {
  white: 'var(--rc-color-highlight)',
  green: 'var(--rc-color-green)',
  yellow: 'rgb(255 209 0)',
  gold: 'var(--rc-color-normal)',
  red: 'var(--rc-color-red)',
  gray: 'var(--rc-color-gray)',
};

const color = (c?: string) => (c ? LINE_COLORS[c] ?? resolveColor(c) : undefined);
const SPECIAL = /^(Equip|Use|Chance on hit):/;

function normalize(line: ItemTooltipLine): ItemTooltipLineObject | null {
  if (!line) return null;
  if (typeof line === 'string') return { text: line, color: SPECIAL.test(line) ? 'green' : undefined };
  return line;
}

/**
 * A structured GameTooltip for items: quality-colored name (GameTooltipHeaderText),
 * GameTooltipText lines with optional right column, green on-use/equip lines,
 * flavor text and sell price. Standalone it draws its own tooltip backdrop;
 * inside <Tooltip title={…}> it renders just the content.
 */
export const ItemTooltip = React.forwardRef<HTMLDivElement, ItemTooltipProps>(function ItemTooltip(
  { name, quality = 'common', lines = [], flavor, sellPrice, sx, className, style, ...rest },
  ref,
) {
  const inPopup = React.useContext(TooltipPopupContext);
  return (
    <div
      ref={ref}
      className={cx(
        'rc-item-tooltip',
        !inPopup && 'rc-paper rc-paper--tooltip rc-bd rc-bd--tooltip rc-bd--tinted',
        className,
      )}
      style={sxToStyle(sx, style)}
      {...rest}
    >
      <div className="rc-item-tooltip__name rc-font-GameTooltipHeaderText" style={{ color: resolveColor(quality) }}>
        {name}
      </div>
      {lines.map(normalize).map(
        (l, i) =>
          l && (
            <div key={i} className="rc-item-tooltip__line">
              <span style={{ color: color(l.color) }}>{l.text}</span>
              {l.right != null && (
                <span className="rc-item-tooltip__right" style={{ color: color(l.rightColor) }}>
                  {l.right}
                </span>
              )}
            </div>
          ),
      )}
      {flavor && <div className="rc-item-tooltip__flavor">"{flavor}"</div>}
      {sellPrice != null && sellPrice > 0 && (
        <div className="rc-item-tooltip__line">
          <span>
            Sell Price: <Money amount={sellPrice} />
          </span>
        </div>
      )}
    </div>
  );
});
