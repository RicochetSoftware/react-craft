import * as React from 'react';

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

/** WoW UI units -> CSS length using the theme's --rc-px. */
export function u(n: number | string | undefined): string | undefined {
  if (n == null) return undefined;
  if (typeof n === 'string') return n;
  return `calc(${n} * var(--rc-px))`;
}

/** MUI-style spacing: 1 unit = 8 WoW units, matching MUI's 8px grid. */
export const SPACING = 8;
export function spacing(n: number | string | undefined): string | undefined {
  if (n == null) return undefined;
  if (typeof n === 'string') return n;
  return `calc(${n * SPACING} * var(--rc-px))`;
}

export type Quality = 'poor' | 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'artifact' | 'heirloom';
export const QUALITIES: Quality[] = ['poor', 'common', 'uncommon', 'rare', 'epic', 'legendary', 'artifact', 'heirloom'];

export type WowClass =
  | 'deathknight' | 'druid' | 'hunter' | 'mage' | 'paladin'
  | 'priest' | 'rogue' | 'shaman' | 'warlock' | 'warrior';

export type Color =
  | 'primary' | 'secondary' | 'error' | 'success' | 'warning' | 'info' | 'disabled' | 'inherit'
  | Quality;

/** Polymorphic `component` prop as in MUI. */
export type PolymorphicProps<E extends React.ElementType, P = object> = P &
  Omit<React.ComponentPropsWithoutRef<E>, keyof P | 'component'> & {
    component?: E;
  };

export function useControlled<T>(controlled: T | undefined, defaultValue: T) {
  const isControlled = controlled !== undefined;
  const [state, setState] = React.useState(defaultValue);
  const value = isControlled ? (controlled as T) : state;
  const set = React.useCallback((v: T) => {
    if (!isControlled) setState(v);
  }, [isControlled]);
  return [value, set] as const;
}

const COLOR_VARS: Record<string, string> = {
  primary: 'var(--rc-color-normal)',
  secondary: 'var(--rc-color-highlight)',
  error: 'var(--rc-color-red)',
  success: 'var(--rc-color-green)',
  warning: 'var(--rc-color-orange)',
  info: 'var(--rc-color-blue)',
  disabled: 'var(--rc-color-gray)',
  inherit: 'inherit',
  ...Object.fromEntries(QUALITIES.map((q) => [q, `var(--rc-quality-${q})`])),
};

/** Palette name / quality -> CSS color; anything else passes through. */
export function resolveColor(c: string | undefined): string | undefined {
  if (!c) return undefined;
  return COLOR_VARS[c] ?? c;
}
