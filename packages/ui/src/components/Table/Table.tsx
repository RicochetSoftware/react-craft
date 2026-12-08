import * as React from 'react';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import './Table.css';

type Section = 'head' | 'body' | 'footer';
const TableContext = React.createContext<{ size: 'small' | 'medium'; stickyHeader: boolean }>({
  size: 'medium',
  stickyHeader: false,
});
const SectionContext = React.createContext<Section>('body');

export interface TableContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  component?: React.ElementType;
  sx?: SxProps;
}

/** Scroll wrapper. Pass `component={Paper}` for a framed table, as in MUI. */
export const TableContainer = React.forwardRef<HTMLDivElement, TableContainerProps>(function TableContainer(
  { component: Comp = 'div', sx, className, style, ...rest },
  ref,
) {
  return <Comp ref={ref} className={cx('rc-table-container', className)} style={sxToStyle(sx, style)} {...rest} />;
});

export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  size?: 'small' | 'medium';
  stickyHeader?: boolean;
  padding?: 'normal' | 'checkbox' | 'none';
  sx?: SxProps;
}

/** MUI `Table` styled after the Who / Auction House lists (WhoFrameColumnHeaderTemplate headers). */
export const Table = React.forwardRef<HTMLTableElement, TableProps>(function Table(
  { size = 'medium', stickyHeader = false, padding: _padding, sx, className, style, ...rest },
  ref,
) {
  const ctx = React.useMemo(() => ({ size, stickyHeader }), [size, stickyHeader]);
  return (
    <TableContext.Provider value={ctx}>
      <table
        ref={ref}
        className={cx('rc-table', `rc-table--${size}`, stickyHeader && 'rc-table--sticky', className)}
        style={sxToStyle(sx, style)}
        {...rest}
      />
    </TableContext.Provider>
  );
});

function section(tag: 'thead' | 'tbody' | 'tfoot', s: Section, display: string) {
  const C = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement> & { sx?: SxProps }>(
    function TableSection({ sx, className, style, ...rest }, ref) {
      const Tag = tag;
      return (
        <SectionContext.Provider value={s}>
          <Tag ref={ref} className={cx(`rc-table-${s}`, className)} style={sxToStyle(sx, style)} {...rest} />
        </SectionContext.Provider>
      );
    },
  );
  C.displayName = display;
  return C;
}

export const TableHead = section('thead', 'head', 'TableHead');
export const TableBody = section('tbody', 'body', 'TableBody');
export const TableFooter = section('tfoot', 'footer', 'TableFooter');

export interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  hover?: boolean;
  selected?: boolean;
  sx?: SxProps;
}

export const TableRow = React.forwardRef<HTMLTableRowElement, TableRowProps>(function TableRow(
  { hover, selected, sx, className, style, ...rest },
  ref,
) {
  return (
    <tr
      ref={ref}
      aria-selected={selected ?? undefined}
      data-selected={selected ? '' : undefined}
      className={cx('rc-table-row', hover && 'rc-table-row--hover', className)}
      style={sxToStyle(sx, style)}
      {...rest}
    />
  );
});

export interface TableCellProps extends Omit<React.TdHTMLAttributes<HTMLTableCellElement>, 'align'> {
  align?: 'inherit' | 'left' | 'center' | 'right' | 'justify';
  padding?: 'normal' | 'checkbox' | 'none';
  size?: 'small' | 'medium';
  sortDirection?: 'asc' | 'desc' | false;
  variant?: 'head' | 'body' | 'footer';
  component?: React.ElementType;
  sx?: SxProps;
}

export const TableCell = React.forwardRef<HTMLTableCellElement, TableCellProps>(function TableCell(
  { align = 'inherit', padding = 'normal', size, sortDirection, variant, component, scope, sx, className, style, ...rest },
  ref,
) {
  const table = React.useContext(TableContext);
  const sec = React.useContext(SectionContext);
  const v = variant ?? sec;
  const Comp: React.ElementType = component ?? (v === 'head' ? 'th' : 'td');
  return (
    <Comp
      ref={ref}
      scope={Comp === 'th' ? (scope ?? 'col') : scope}
      aria-sort={sortDirection ? (sortDirection === 'asc' ? 'ascending' : 'descending') : undefined}
      className={cx(
        'rc-table-cell',
        `rc-table-cell--${v}`,
        `rc-table-cell--${size ?? table.size}`,
        padding !== 'normal' && `rc-table-cell--pad-${padding}`,
        align !== 'inherit' && `rc-table-cell--${align}`,
        v === 'head' && table.stickyHeader && 'rc-table-cell--sticky',
        className,
      )}
      style={sxToStyle(sx, style)}
      {...rest}
    />
  );
});

export interface TableSortLabelProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  direction?: 'asc' | 'desc';
  hideSortIcon?: boolean;
  sx?: SxProps;
}

/** Sort toggle for a header cell, with UI-SortArrow (down = descending). */
export const TableSortLabel = React.forwardRef<HTMLButtonElement, TableSortLabelProps>(function TableSortLabel(
  { active = false, direction = 'asc', hideSortIcon, sx, className, style, children, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      data-active={active ? '' : undefined}
      className={cx('rc-table-sort-label', `rc-table-sort-label--${direction}`, className)}
      style={sxToStyle(sx, style)}
      {...rest}
    >
      {children}
      {!(hideSortIcon && !active) && <span className="rc-table-sort-label__icon" aria-hidden />}
    </button>
  );
});
