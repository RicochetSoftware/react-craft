import type * as React from 'react';
import { spacing, u } from '../utils';

/**
 * A small subset of MUI's `sx`: spacing shorthands use the 8-unit grid,
 * palette strings resolve to theme variables, and everything else passes
 * through as inline style. Pseudo-selectors and breakpoints are not supported.
 */
export type SxProps = React.CSSProperties & {
  [K in SpacingKey]?: number | string;
} & {
  [K in SizeKey]?: number | string;
};

type SpacingKey =
  | 'm' | 'mt' | 'mr' | 'mb' | 'ml' | 'mx' | 'my'
  | 'p' | 'pt' | 'pr' | 'pb' | 'pl' | 'px' | 'py';
type SizeKey = 'gap' | 'rowGap' | 'columnGap';

const SPACING_MAP: Record<SpacingKey, Array<keyof React.CSSProperties>> = {
  m: ['margin'], mt: ['marginTop'], mr: ['marginRight'], mb: ['marginBottom'], ml: ['marginLeft'],
  mx: ['marginLeft', 'marginRight'], my: ['marginTop', 'marginBottom'],
  p: ['padding'], pt: ['paddingTop'], pr: ['paddingRight'], pb: ['paddingBottom'], pl: ['paddingLeft'],
  px: ['paddingLeft', 'paddingRight'], py: ['paddingTop', 'paddingBottom'],
};

const SPACING_LONGHAND = new Set([
  'margin', 'marginTop', 'marginRight', 'marginBottom', 'marginLeft',
  'padding', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
  'gap', 'rowGap', 'columnGap',
]);

/** Unitless width/height/etc. are WoW UI units (MUI treats them as px). */
const LENGTH_KEYS = new Set([
  'width', 'height', 'minWidth', 'minHeight', 'maxWidth', 'maxHeight',
  'top', 'right', 'bottom', 'left', 'borderRadius', 'fontSize',
]);

const PALETTE: Record<string, string> = {
  'primary.main': 'var(--rc-color-normal)',
  primary: 'var(--rc-color-normal)',
  'text.primary': 'var(--rc-color-highlight)',
  'text.secondary': 'var(--rc-color-normal)',
  'text.disabled': 'var(--rc-color-gray)',
  'error.main': 'var(--rc-color-red)',
  'success.main': 'var(--rc-color-green)',
  'warning.main': 'var(--rc-color-orange)',
  'info.main': 'var(--rc-color-blue)',
};

function resolveColor(v: unknown) {
  if (typeof v !== 'string') return v;
  if (PALETTE[v]) return PALETTE[v];
  const m = /^(quality|class|power)\.(\w+)$/.exec(v);
  return m ? `var(--rc-${m[1]}-${m[2]})` : v;
}

export function sxToStyle(sx?: SxProps, style?: React.CSSProperties): React.CSSProperties | undefined {
  if (!sx) return style;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(sx)) {
    if (v == null) continue;
    if (k in SPACING_MAP) {
      for (const prop of SPACING_MAP[k as SpacingKey]) out[prop] = spacing(v as number);
    } else if (SPACING_LONGHAND.has(k)) {
      out[k] = spacing(v as number);
    } else if (LENGTH_KEYS.has(k) && typeof v === 'number') {
      out[k] = v > 0 && v <= 1 && k !== 'fontSize' && k !== 'borderRadius' ? `${v * 100}%` : u(v);
    } else if (k === 'color' || k === 'bgcolor' || k === 'backgroundColor' || k === 'borderColor') {
      out[k === 'bgcolor' ? 'backgroundColor' : k] = resolveColor(v);
    } else {
      out[k] = v;
    }
  }
  return { ...out, ...style } as React.CSSProperties;
}
