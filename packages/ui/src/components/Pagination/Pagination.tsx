import * as React from 'react';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx, useControlled } from '../../utils';
import './Pagination.css';
import { useUiSound } from '../../theme/ThemeProvider';

export interface PaginationProps extends Omit<React.HTMLAttributes<HTMLElement>, 'onChange'> {
  /** Number of pages. */
  count?: number;
  page?: number;
  defaultPage?: number;
  /** MUI signature: (event, page) with 1-based pages. */
  onChange?: (event: React.ChangeEvent<unknown>, page: number) => void;
  /**
   * - `spellbook`: prev/next page buttons around "Page N" (SpellBookFrame), the default
   * - `numbered`: MUI-style page number buttons between prev/next
   */
  variant?: 'spellbook' | 'numbered';
  disabled?: boolean;
  /** Pages at the start/end always shown (numbered). */
  boundaryCount?: number;
  /** Pages either side of the current one (numbered). */
  siblingCount?: number;
  hidePrevButton?: boolean;
  hideNextButton?: boolean;
  showFirstButton?: boolean;
  showLastButton?: boolean;
  /** Text for the spellbook variant, e.g. (page, count) => `Page ${page}`. */
  getPageLabel?: (page: number, count: number) => React.ReactNode;
  size?: 'small' | 'medium' | 'large';
  sx?: SxProps;
}

type Entry = number | 'start-ellipsis' | 'end-ellipsis';

/** MUI's usePagination range algorithm. */
export function paginationRange(page: number, count: number, boundaryCount = 1, siblingCount = 1): Entry[] {
  const range = (a: number, b: number) => Array.from({ length: Math.max(b - a + 1, 0) }, (_, i) => a + i);
  const startPages = range(1, Math.min(boundaryCount, count));
  const endPages = range(Math.max(count - boundaryCount + 1, boundaryCount + 1), count);
  const siblingsStart = Math.max(
    Math.min(page - siblingCount, count - boundaryCount - siblingCount * 2 - 1),
    boundaryCount + 2,
  );
  const siblingsEnd = Math.min(
    Math.max(page + siblingCount, boundaryCount + siblingCount * 2 + 2),
    endPages.length > 0 ? endPages[0] - 2 : count - 1,
  );
  return [
    ...startPages,
    ...(siblingsStart > boundaryCount + 2
      ? ['start-ellipsis' as const]
      : boundaryCount + 1 < count - boundaryCount
        ? [boundaryCount + 1]
        : []),
    ...range(siblingsStart, siblingsEnd),
    ...(siblingsEnd < count - boundaryCount - 1
      ? ['end-ellipsis' as const]
      : count - boundaryCount > boundaryCount
        ? [count - boundaryCount]
        : []),
    ...endPages,
  ];
}

/** SpellBookFrame paging: UI-SpellbookIcon-{Prev,Next}Page buttons. */
export const Pagination = React.forwardRef<HTMLElement, PaginationProps>(function Pagination(
  {
    count = 1,
    page: pageProp,
    defaultPage = 1,
    onChange,
    variant = 'spellbook',
    disabled,
    boundaryCount = 1,
    siblingCount = 1,
    hidePrevButton,
    hideNextButton,
    showFirstButton,
    showLastButton,
    getPageLabel = (p) => `Page ${p}`,
    size = 'medium',
    className,
    style,
    sx,
    ...rest
  },
  ref,
) {
  const [page, setPage] = useControlled(pageProp, defaultPage);
  const play = useUiSound();
  const go = (e: React.SyntheticEvent, p: number) => {
    if (disabled || p < 1 || p > count || p === page) return;
    play('igAbiliityPageTurn'); // SpellBookPrevPage/NextPage
    setPage(p);
    onChange?.(e as React.ChangeEvent<unknown>, p);
  };

  const arrow = (dir: 'prev' | 'next' | 'first' | 'last') => {
    const target = dir === 'prev' ? page - 1 : dir === 'next' ? page + 1 : dir === 'first' ? 1 : count;
    const off = disabled || target < 1 || target > count || target === page;
    const labels = { prev: 'Go to previous page', next: 'Go to next page', first: 'Go to first page', last: 'Go to last page' };
    return (
      <li key={dir}>
        <button
          type="button"
          className={cx('rc-pagination__arrow', 'rc-focusable', `rc-pagination__arrow--${dir}`)}
          aria-label={labels[dir]}
          disabled={off}
          onClick={(e) => go(e, target)}
        />
      </li>
    );
  };

  return (
    <nav
      ref={ref}
      aria-label="pagination navigation"
      className={cx('rc-pagination', `rc-pagination--${variant}`, `rc-pagination--${size}`, className)}
      style={sxToStyle(sx, style)}
      {...rest}
    >
      <ul className="rc-pagination__list">
        {showFirstButton && arrow('first')}
        {!hidePrevButton && arrow('prev')}
        {variant === 'spellbook' ? (
          <li className="rc-pagination__label rc-font-GameFontNormal" aria-live="polite">
            {getPageLabel(page, count)}
          </li>
        ) : (
          paginationRange(page, count, boundaryCount, siblingCount).map((p, i) =>
            typeof p === 'number' ? (
              <li key={i}>
                <button
                  type="button"
                  className="rc-pagination__page rc-focusable"
                  aria-current={p === page ? 'page' : undefined}
                  aria-label={p === page ? `page ${p}` : `Go to page ${p}`}
                  disabled={disabled}
                  onClick={(e) => go(e, p)}
                >
                  {p}
                </button>
              </li>
            ) : (
              <li key={i} className="rc-pagination__ellipsis">
                …
              </li>
            ),
          )
        )}
        {!hideNextButton && arrow('next')}
        {showLastButton && arrow('last')}
      </ul>
    </nav>
  );
});
