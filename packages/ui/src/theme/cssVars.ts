import type { FontToken, RGBA, WowThemeData } from './types';

/** "button/panel-up" -> "--rc-button-panel-up" */
export function varName(key: string, suffix = ''): string {
  return `--rc-${key.replace(/[^a-z0-9]+/gi, '-')}${suffix ? `-${suffix}` : ''}`;
}

const rgba = ([r, g, b, a]: RGBA) =>
  `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${a})`;

/** Friz Quadrata etc. are registered once per era so two providers can coexist. */
export function fontFamily(era: string, file: string): string {
  return `rc-${era}-${file.replace(/\.[^.]+$/, '').replace(/[^a-z0-9]+/gi, '')}`;
}

const FALLBACK_STACK: Record<string, string> = {
  frizqt: '"Friz Quadrata", Georgia, serif',
  morpheus: '"Morpheus", "Trajan Pro", Georgia, serif',
  arialn: '"Arial Narrow", "Roboto Condensed", Arial, sans-serif',
  skurri: '"Skurri", Impact, sans-serif',
};

export function fontStack(era: string, family: string): string {
  const base = family.replace(/[^a-z0-9]+/gi, '');
  return `"${fontFamily(era, family)}", ${FALLBACK_STACK[base] ?? 'serif'}`;
}

function textShadow(t: FontToken): string | undefined {
  const parts: string[] = [];
  if (t.outline) {
    const w = t.outline === 'thick' ? 2 : 1;
    const c = 'rgba(0,0,0,1)';
    for (const [x, y] of [[-w, 0], [w, 0], [0, -w], [0, w], [-w, -w], [w, w], [-w, w], [w, -w]]) {
      parts.push(`calc(${x} * var(--rc-px)) calc(${y} * var(--rc-px)) 0 ${c}`);
    }
  }
  if (t.shadow) {
    // WoW's y axis points up
    parts.push(`calc(${t.shadow.x} * var(--rc-px)) calc(${-t.shadow.y} * var(--rc-px)) 0 ${rgba(t.shadow.color)}`);
  }
  return parts.length ? parts.join(', ') : undefined;
}

/**
 * Turns a theme.json into a stylesheet scoped to `.rc-theme-<era>`:
 *  - one custom property per texture URL and metric
 *  - @font-face for the client's fonts
 *  - `.rc-font-<FontObject>` classes for every exported FrameXML font
 */
export function buildThemeCss(data: WowThemeData, assetBase: string): string {
  const era = data.era;
  const base = `${assetBase.replace(/\/$/, '')}/${era}/`;
  const scope = `.rc-theme-${era}`;
  const decl: string[] = [];
  const url = (p: string) => `url("${base}${p}")`;

  for (const [key, t] of Object.entries(data.textures)) {
    if (t.url) {
      decl.push(`${varName(key)}: ${url(t.url)};`);
      if (t.w != null) decl.push(`${varName(key, "w")}: ${t.w};`, `${varName(key, "h")}: ${t.h};`);
      if (t.slice?.left != null) decl.push(`${varName(key, 'slice-l')}: ${t.slice.left};`);
      if (t.slice?.right != null) decl.push(`${varName(key, 'slice-r')}: ${t.slice.right};`);
      if (t.display?.left != null) decl.push(`${varName(key, 'disp-l')}: ${t.display.left};`);
      if (t.display?.right != null) decl.push(`${varName(key, 'disp-r')}: ${t.display.right};`);
      if (t.display?.x != null) decl.push(`${varName(key, 'disp-x')}: ${t.display.x};`);
      if (t.display?.y != null) decl.push(`${varName(key, 'disp-y')}: ${t.display.y};`);
    }
    if (t.edge) decl.push(`${varName(key, 'edge')}: ${url(t.edge)};`);
    if (t.bg) decl.push(`${varName(key, 'bg')}: ${url(t.bg)};`);
    if (t.edgeSize != null) decl.push(`${varName(key, 'edge-size')}: ${t.edgeSize};`);
    if (t.edgeSource != null) decl.push(`${varName(key, 'edge-src')}: ${t.edgeSource};`);
    if (t.tileSize != null) decl.push(`${varName(key, 'tile')}: ${t.tileSize};`);
    if (t.insets) {
      const i = t.insets;
      decl.push(
        `${varName(key, 'inset-l')}: ${i.left ?? 0};`,
        `${varName(key, 'inset-r')}: ${i.right ?? 0};`,
        `${varName(key, 'inset-t')}: ${i.top ?? 0};`,
        `${varName(key, 'inset-b')}: ${i.bottom ?? 0};`,
      );
    }
  }

  const faces = data.fonts.map(
    (f) =>
      `@font-face { font-family: "${fontFamily(era, f)}"; src: url("${base}fonts/${f}") format("truetype"); font-display: swap; }`,
  );

  const fonts = Object.entries(data.typography).map(([name, t]) => {
    const rules = [
      `font-family: ${fontStack(era, t.family)};`,
      t.size ? `font-size: calc(${t.size} * var(--rc-px));` : '',
      `color: ${rgba(t.color)};`,
    ];
    const sh = textShadow(t);
    if (sh) rules.push(`text-shadow: ${sh};`);
    return `${scope} .rc-font-${name}, ${scope}.rc-font-${name} { ${rules.join(' ')} }`;
  });

  return [...faces, `${scope} { ${decl.join(' ')} }`, ...fonts].join('\n');
}
