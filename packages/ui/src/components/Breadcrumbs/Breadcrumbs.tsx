import * as React from 'react';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import './Breadcrumbs.css';

export interface BreadcrumbsProps extends React.HTMLAttributes<HTMLElement> {
  /** Between items. Default a small gold arrow. */
  separator?: React.ReactNode;
  /** Collapse to first `itemsBeforeCollapse` + … + last `itemsAfterCollapse` when longer. */
  maxItems?: number;
  itemsBeforeCollapse?: number;
  itemsAfterCollapse?: number;
  expandText?: string;
  sx?: SxProps;
}

/** MUI Breadcrumbs: a path of Links, last item as the current location (white). */
export const Breadcrumbs = React.forwardRef<HTMLElement, BreadcrumbsProps>(function Breadcrumbs(
  {
    separator,
    maxItems = 8,
    itemsBeforeCollapse = 1,
    itemsAfterCollapse = 1,
    expandText = 'Show path',
    className,
    style,
    sx,
    children,
    ...rest
  },
  ref,
) {
  const [expanded, setExpanded] = React.useState(false);
  const items = React.Children.toArray(children).filter(React.isValidElement);

  let shown: React.ReactNode[] = items;
  if (!expanded && items.length > maxItems && itemsBeforeCollapse + itemsAfterCollapse < items.length) {
    shown = [
      ...items.slice(0, itemsBeforeCollapse),
      <button
        key="__collapsed"
        type="button"
        className="rc-breadcrumbs__collapsed rc-focusable"
        aria-label={expandText}
        onClick={() => setExpanded(true)}
      >
        …
      </button>,
      ...items.slice(items.length - itemsAfterCollapse),
    ];
  }

  return (
    <nav ref={ref} aria-label="breadcrumb" className={cx('rc-breadcrumbs', className)} style={sxToStyle(sx, style)} {...rest}>
      <ol className="rc-breadcrumbs__list">
        {shown.map((child, i) => (
          <React.Fragment key={i}>
            {i > 0 && (
              <li aria-hidden className="rc-breadcrumbs__separator">
                {separator ?? <span className="rc-breadcrumbs__arrow" />}
              </li>
            )}
            <li className="rc-breadcrumbs__item">{child}</li>
          </React.Fragment>
        ))}
      </ol>
    </nav>
  );
});
