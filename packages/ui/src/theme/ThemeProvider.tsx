import * as React from 'react';
import { buildThemeCss } from './cssVars';
import type { Era, RcTheme, WowThemeData } from './types';

const ThemeContext = React.createContext<RcTheme | null>(null);

const cache = new Map<string, Promise<WowThemeData>>();

function loadTheme(assetBase: string, era: Era): Promise<WowThemeData> {
  const url = `${assetBase.replace(/\/$/, '')}/${era}/theme.json`;
  let p = cache.get(url);
  if (!p) {
    p = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`react-craft: failed to load ${url} (${r.status})`);
      return r.json() as Promise<WowThemeData>;
    });
    p.catch(() => cache.delete(url));
    cache.set(url, p);
  }
  return p;
}

/** Injects one <style> per (era, assetBase) no matter how many providers use it. */
function useThemeStyle(data: WowThemeData | null, assetBase: string) {
  const css = React.useMemo(() => (data ? buildThemeCss(data, assetBase) : ''), [data, assetBase]);
  React.useInsertionEffect(() => {
    if (!css || typeof document === 'undefined') return;
    const id = `rc-theme-${data!.era}-${assetBase}`;
    let el = document.querySelector<HTMLStyleElement>(`style[data-rc-theme="${CSS.escape(id)}"]`);
    if (!el) {
      el = document.createElement('style');
      el.dataset.rcTheme = id;
      el.dataset.rcUsers = '0';
      document.head.appendChild(el);
    }
    el.textContent = css;
    el.dataset.rcUsers = String(Number(el.dataset.rcUsers) + 1);
    return () => {
      const n = Number(el!.dataset.rcUsers) - 1;
      el!.dataset.rcUsers = String(n);
      if (n <= 0) el!.remove();
    };
  }, [css]);
}

export interface ThemeProviderProps {
  /** Which client's art to use. */
  era?: Era;
  /** Where `packages/assets/build.py --out` was published. Default "/wow". */
  assetBase?: string;
  /** Pre-loaded theme.json (skips the fetch, e.g. for SSR). */
  theme?: WowThemeData;
  /**
   * CSS px per WoW UI unit. WoW's UI is laid out on a 768-unit-tall canvas, so
   * at 1080p and UI scale 1.0 a unit is ~1.4px. Default 1.25.
   */
  scale?: number;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

export function ThemeProvider({
  era = 'wotlk',
  assetBase = '/wow',
  theme,
  scale = 1.25,
  className,
  style,
  children,
}: ThemeProviderProps) {
  const [data, setData] = React.useState<WowThemeData | null>(theme ?? null);
  const [error, setError] = React.useState<Error | null>(null);

  React.useEffect(() => {
    if (theme) {
      setData(theme);
      return;
    }
    let live = true;
    setData(null);
    loadTheme(assetBase, era).then(
      (d) => live && setData(d),
      (e: Error) => live && setError(e),
    );
    return () => {
      live = false;
    };
  }, [era, assetBase, theme]);

  if (error) throw error;
  useThemeStyle(data, assetBase);

  const value = React.useMemo<RcTheme>(() => {
    const base = `${assetBase.replace(/\/$/, '')}/${era}/`;
    return {
      era,
      assetBase,
      scale,
      className: `rc-root rc-theme-${era}`,
      data,
      texture: (key) => {
        const t = data?.textures[key];
        const p = t?.url ?? t?.edge;
        return p ? base + p : undefined;
      },
      icon: (name) => `${base}icons/${name.toLowerCase().replace(/\.(blp|png)$/, '')}.png`,
    };
  }, [era, assetBase, scale, data]);

  return (
    <ThemeContext.Provider value={value}>
      <div
        className={[value.className, className].filter(Boolean).join(' ')}
        data-rc-ready={data ? '' : undefined}
        style={{ ['--rc-scale' as string]: scale, ...style }}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

const fallback: RcTheme = {
  era: 'wotlk',
  assetBase: '/wow',
  scale: 1.25,
  className: 'rc-root rc-theme-wotlk',
  data: null,
  texture: () => undefined,
  icon: (n) => `/wow/wotlk/icons/${n.toLowerCase()}.png`,
};

export function useTheme(): RcTheme {
  return React.useContext(ThemeContext) ?? fallback;
}

/**
 * Props for popups rendered through a portal: they live outside the provider's
 * DOM subtree, so they need the theme class (CSS variables + fonts) and scale.
 */
export function usePortalThemeProps() {
  const t = useTheme();
  return {
    className: t.className,
    style: { ['--rc-scale' as string]: t.scale } as React.CSSProperties,
    // without this, portaled popups match the `:not([data-rc-ready])` fallbacks
    'data-rc-ready': t.data ? '' : undefined,
  };
}
