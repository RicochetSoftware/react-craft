import * as React from 'react';
// Base layer (scale variable, backdrops, colours). Imported here rather than only
// from index.ts: index.ts just re-exports, so with "sideEffects" limited to CSS a
// production bundler drops it, and its CSS import along with it.
import '../styles/base.css';
import { buildThemeCss } from './cssVars';
import type { Era, RcTheme, WowThemeData } from './types';
import { SoundEngine, type UiSound } from './sound';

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
  /** Play the game's UI sound effects (clicks, tabs, dialogs…). Default true. */
  sfx?: boolean;
  /** Loop the era's login-screen music. Default false. */
  music?: boolean;
  /** Master volume for effects and music, 0–1. Default 0.5. */
  volume?: number;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

export function ThemeProvider({
  era = 'wotlk',
  assetBase = '/wow',
  theme,
  scale = 1.25,
  sfx = true,
  music = false,
  volume = 0.5,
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

  // sound: one engine per provider, settings pushed in from props
  const engine = React.useMemo(() => new SoundEngine(), []);
  React.useEffect(() => () => engine.dispose(), [engine]);
  const base = `${assetBase.replace(/\/$/, '')}/${era}/`;
  const soundUrls = React.useCallback(
    (name: string) => data?.sounds?.[name]?.map((p) => base + p),
    [data, base],
  );
  React.useEffect(() => {
    engine.sfx = sfx;
    engine.setVolume(volume);
    if (sfx && data?.sounds) engine.preload(Object.keys(data.sounds).flatMap((n) => soundUrls(n) ?? []));
  }, [engine, sfx, volume, data, soundUrls]);
  const musicUrl = data?.music?.menu ? base + data.music.menu : undefined;
  React.useEffect(() => {
    engine.setMusic(music, musicUrl);
  }, [engine, music, musicUrl]);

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
      playSound: (name: UiSound) => engine.play(soundUrls(name)),
    };
  }, [era, assetBase, scale, data, engine, soundUrls]);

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
  playSound: () => {},
};

export function useTheme(): RcTheme {
  return React.useContext(ThemeContext) ?? fallback;
}

/**
 * Play a UI sound: `const play = useUiSound(); play('igMainMenuOption')`.
 * Components with a `sound` prop pass it as `override`: a sound name replaces
 * the default, `false` silences it.
 */
export function useUiSound() {
  const { playSound } = useTheme();
  return React.useCallback(
    (name: UiSound, override?: UiSound | false) => {
      if (override === false) return;
      playSound(override ?? name);
    },
    [playSound],
  );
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

/**
 * Play `onOpen` / `onClose` when a controlled `open` flag changes (not on first
 * render), like a frame's OnShow/OnHide PlaySound.
 */
export function useOpenSound(open: boolean, onOpen: UiSound, onClose: UiSound) {
  const play = useUiSound();
  const prev = React.useRef(open);
  React.useEffect(() => {
    if (prev.current === open) return;
    prev.current = open;
    play(open ? onOpen : onClose);
  }, [open, onOpen, onClose, play]);
}
