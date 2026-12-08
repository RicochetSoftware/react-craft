import * as React from 'react';
import { useTheme } from '../../theme/ThemeProvider';

export interface CssBaselineProps {
  /**
   * Page background behind the UI:
   * - `stone` (default): ItemText-Stone, the stone-tablet book page, tiled
   * - `none`: flat black
   */
  background?: 'stone' | 'none';
  /**
   * How far to darken the texture toward black (0–1), so panels drawn over it
   * keep their contrast. Default 0.6.
   */
  dim?: number;
  /** Accepted for MUI compatibility; the kit is always dark. */
  enableColorScheme?: boolean;
  children?: React.ReactNode;
}

/**
 * MUI `CssBaseline`: page-level defaults on `<body>` (no margin, the WoW page
 * background). `<body>` sits outside the ThemeProvider, so the texture is
 * applied from the loaded theme here rather than through its CSS variables.
 * Render it once inside `ThemeProvider`; previous body styles are restored on
 * unmount.
 */
export function CssBaseline({ background = 'stone', dim = 0.6, children }: CssBaselineProps) {
  const theme = useTheme();
  const tex = theme.data?.textures['page/background'];
  const url = background === 'stone' ? theme.texture('page/background') : undefined;

  React.useEffect(() => {
    if (typeof document === 'undefined') return;
    const body = document.body;
    const props = ['margin', 'backgroundColor', 'backgroundImage', 'backgroundSize', 'backgroundRepeat', 'backgroundAttachment'] as const;
    const prev = props.map((p) => body.style[p]);
    const shade = `rgb(0 0 0 / ${Math.min(1, Math.max(0, dim))})`;
    Object.assign(body.style, {
      margin: '0',
      backgroundColor: '#000',
      backgroundImage: url ? `linear-gradient(${shade}, ${shade}), url("${url}")` : 'none',
      // 1 texel = 1 UI unit, like every other texture in the kit
      backgroundSize: url && tex?.w && tex?.h ? `auto, ${tex.w * theme.scale}px ${tex.h * theme.scale}px` : '',
      backgroundRepeat: 'repeat',
      backgroundAttachment: 'fixed',
    });
    return () => {
      props.forEach((p, i) => {
        body.style[p] = prev[i];
      });
    };
  }, [url, tex?.w, tex?.h, theme.scale, dim]);

  return <>{children}</>;
}
