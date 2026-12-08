import * as React from 'react';
import { usePortalThemeProps } from '../../theme/ThemeProvider';

/**
 * Where a MenuItem is being rendered. The same item component serves a Base UI
 * Menu, a Base UI Select and a static MenuList, so it needs to know which
 * primitive to render.
 */
export type ListKind = 'static' | 'menu' | 'select';
export const ListKindContext = React.createContext<ListKind>('static');

/** usePortalThemeProps (className, scale, data-rc-ready) plus an extra class for the positioner. */
export function usePopupThemeProps(extraClass?: string) {
  const p = usePortalThemeProps();
  return { ...p, className: [p.className, extraClass].filter(Boolean).join(' ') };
}
