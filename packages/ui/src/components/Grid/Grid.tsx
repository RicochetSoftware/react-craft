import * as React from 'react';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx, spacing as toSpacing } from '../../utils';
import './Grid.css';

const BREAKPOINTS = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
type Bp = (typeof BREAKPOINTS)[number];
type Responsive<T> = T | Partial<Record<Bp, T>>;
type GridSize = number | 'auto' | 'grow';

interface GridCtx {
  columns: Partial<Record<Bp, number>>;
  colGap: Partial<Record<Bp, string>>;
}
const GridContext = React.createContext<GridCtx | null>(null);

export interface GridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Makes this a flex container for Grid items. */
  container?: boolean;
  /** Item size in columns, 'grow' or 'auto'; responsive like `{ xs: 12, md: 6 }`. */
  size?: Responsive<GridSize>;
  /** Columns to skip before this item. */
  offset?: Responsive<number | 'auto'>;
  /** Container: gap in 8-unit steps (or CSS length). */
  spacing?: Responsive<number | string>;
  rowSpacing?: Responsive<number | string>;
  columnSpacing?: Responsive<number | string>;
  /** Container: number of columns (default 12). */
  columns?: Responsive<number>;
  direction?: 'row' | 'row-reverse' | 'column' | 'column-reverse';
  wrap?: 'wrap' | 'nowrap' | 'wrap-reverse';
  alignItems?: React.CSSProperties['alignItems'];
  justifyContent?: React.CSSProperties['justifyContent'];
  component?: React.ElementType;
  sx?: SxProps;
}

function toMap<T>(v: Responsive<T> | undefined): Partial<Record<Bp, T>> {
  if (v == null) return {};
  if (typeof v === 'object' && !Array.isArray(v)) return v as Partial<Record<Bp, T>>;
  return { xs: v as T };
}

/** Cascade a breakpoint map up: md inherits sm, etc. */
function cascade<T>(m: Partial<Record<Bp, T>>, fallback?: T): Partial<Record<Bp, T>> {
  const out: Partial<Record<Bp, T>> = {};
  let last = fallback;
  for (const bp of BREAKPOINTS) {
    if (m[bp] !== undefined) last = m[bp];
    if (last !== undefined) out[bp] = last;
  }
  return out;
}

const gapOf = (v: number | string) => toSpacing(v) ?? '0px';

/**
 * MUI Grid (v2): `<Grid container spacing={2}><Grid size={{ xs: 12, md: 6 }}>…`.
 * Item widths are computed from the parent container's columns and gap, so
 * nested containers work. Breakpoints use MUI's viewport widths (600/900/1200/1536px).
 */
export const Grid = React.forwardRef<HTMLDivElement, GridProps>(function Grid(
  {
    container,
    size,
    offset,
    spacing,
    rowSpacing,
    columnSpacing,
    columns,
    direction = 'row',
    wrap = 'wrap',
    alignItems,
    justifyContent,
    component: Comp = 'div',
    className,
    style,
    sx,
    children,
    ...rest
  },
  ref,
) {
  const parent = React.useContext(GridContext);
  const vars: Record<string, string> = {};
  const classes: string[] = [];

  // --- this element as an item of its parent ---
  if (parent) {
    classes.push('rc-grid--item');
    const sizes = toMap(size);
    const offsets = toMap(offset);
    const cols = cascade(parent.columns, 12);
    const gaps = cascade(parent.colGap, '0px');
    for (const bp of BREAKPOINTS) {
      const s = sizes[bp];
      if (s !== undefined) {
        classes.push(`rc-grid--${bp}`);
        const c = cols[bp] ?? 12;
        const g = gaps[bp] ?? '0px';
        if (s === 'grow') {
          vars[`--rc-gf-${bp}`] = '1 1 0';
          vars[`--rc-gw-${bp}`] = 'auto';
        } else if (s === 'auto') {
          vars[`--rc-gf-${bp}`] = '0 0 auto';
          vars[`--rc-gw-${bp}`] = 'auto';
        } else {
          vars[`--rc-gf-${bp}`] = '0 0 auto';
          vars[`--rc-gw-${bp}`] = `calc((100% - ${c - 1} * ${g}) * ${s} / ${c} + ${s - 1} * ${g})`;
        }
      }
      const o = offsets[bp];
      if (o !== undefined) {
        classes.push(`rc-grid--o-${bp}`);
        const c = cols[bp] ?? 12;
        const g = gaps[bp] ?? '0px';
        vars[`--rc-go-${bp}`] = o === 'auto' ? 'auto' : `calc((100% - ${c - 1} * ${g}) * ${o} / ${c} + ${o} * ${g})`;
      }
    }
  }

  // --- this element as a container ---
  let ctx: GridCtx | null = null;
  if (container) {
    classes.push('rc-grid--container');
    const sp = toMap(spacing);
    const rs = cascade({ ...sp, ...toMap(rowSpacing) });
    const cs = cascade({ ...sp, ...toMap(columnSpacing) });
    const colGap: Partial<Record<Bp, string>> = {};
    for (const bp of BREAKPOINTS) {
      if (rs[bp] !== undefined) vars[`--rc-grg-${bp}`] = gapOf(rs[bp]!);
      if (cs[bp] !== undefined) colGap[bp] = vars[`--rc-gcg-${bp}`] = gapOf(cs[bp]!);
    }
    ctx = { columns: toMap(columns), colGap };
  }

  const el = (
    <Comp
      ref={ref}
      className={cx('rc-grid', ...classes, className)}
      style={sxToStyle(sx, {
        ...vars,
        ...(container ? { flexDirection: direction, flexWrap: wrap, alignItems, justifyContent } : null),
        ...style,
      } as React.CSSProperties)}
      {...rest}
    >
      {children}
    </Comp>
  );
  // items of a container see it; a plain item resets so its children aren't treated as items
  return <GridContext.Provider value={ctx}>{el}</GridContext.Provider>;
});
