import type { Plugin } from 'vite';

/**
 * Gives every `<Section>` in a `*.demo.tsx` file a `code` prop holding the
 * source of its children, so the docs can show a Preview / Code toggle without
 * duplicating each example by hand.
 *
 * The snippet is prefixed with an import of the `@react-craft/ui` names it uses
 * and any top-level constants it references (e.g. sample data arrays).
 */
export function demoSource(): Plugin {
  return {
    name: 'react-craft:demo-source',
    enforce: 'pre',
    transform(src, id) {
      if (!/\.demo\.tsx$/.test(id.split('?')[0])) return;
      return { code: inject(src), map: null };
    },
  };
}

export function inject(src: string): string {
  const uiNames = importedNames(src, '@react-craft/ui');
  const consts = topLevelConsts(src);
  const hooks = stateHooks(src);
  let out = '';
  let pos = 0;
  const open = /<Section\b/g;
  let m: RegExpExecArray | null;
  while ((m = open.exec(src))) {
    const tagEnd = findTagEnd(src, m.index);
    if (tagEnd < 0 || src[tagEnd - 1] === '/') continue;
    const close = findClose(src, tagEnd + 1);
    if (close < 0) continue;
    const snippet = buildSnippet(src.slice(tagEnd + 1, close), uiNames, consts, hooks);
    out += src.slice(pos, m.index + '<Section'.length) + ` code={${JSON.stringify(snippet)}}`;
    pos = m.index + '<Section'.length;
    open.lastIndex = close;
  }
  return out + src.slice(pos);
}

/** Index of the `>` closing an opening tag, skipping `{…}` and quoted strings. */
function findTagEnd(src: string, from: number): number {
  let depth = 0;
  let quote = '';
  for (let i = from; i < src.length; i++) {
    const c = src[i];
    if (quote) {
      if (c === quote) quote = '';
    } else if (c === '"' || c === "'" || c === '`') quote = c;
    else if (c === '{') depth++;
    else if (c === '}') depth--;
    else if (c === '>' && depth === 0) return i;
  }
  return -1;
}

/** Index of the matching `</Section>`, allowing nested Sections. */
function findClose(src: string, from: number): number {
  const re = /<Section\b|<\/Section>/g;
  re.lastIndex = from;
  let depth = 1;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    depth += m[0] === '</Section>' ? -1 : 1;
    if (depth === 0) return m.index;
  }
  return -1;
}

function importedNames(src: string, pkg: string): string[] {
  const re = new RegExp(`import\\s*\\{([^}]*)\\}\\s*from\\s*['"]${pkg.replace(/[/@]/g, '\\$&')}['"]`, 'g');
  const names: string[] = [];
  for (const m of src.matchAll(re)) {
    for (const part of m[1].split(',')) {
      const name = part.replace(/^\s*type\s+/, '').split(/\s+as\s+/).pop()!.trim();
      if (name) names.push(name);
    }
  }
  return names;
}

/** Top-level `const NAME = …;` statements, by name. */
function topLevelConsts(src: string): Map<string, string> {
  const map = new Map<string, string>();
  const lines = src.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const m = /^(?:export\s+)?const\s+([A-Za-z_$][\w$]*)\s*[:=]/.exec(lines[i]);
    if (!m) continue;
    let depth = 0;
    let j = i;
    for (; j < lines.length; j++) {
      for (const c of lines[j]) {
        if ('([{'.includes(c)) depth++;
        else if (')]}'.includes(c)) depth--;
      }
      if (depth <= 0 && /;\s*$/.test(lines[j])) break;
    }
    map.set(m[1], lines.slice(i, j + 1).join('\n'));
    i = j;
  }
  return map;
}

/**
 * Single-line `const … = …;` declarations inside the demo component (state,
 * refs, `useTheme()`), kept when the snippet uses a name they bind.
 */
function stateHooks(src: string): { names: string[]; decl: string }[] {
  return [...src.matchAll(/^[ \t]+(const\s+(\[[^\]]*\]|\{[^}]*\}|[A-Za-z_$][\w$]*)\s*=.*;)\s*$/gm)].map((m) => ({
    names: m[2].match(/[A-Za-z_$][\w$]*/g) ?? [],
    decl: m[1],
  }));
}

const uses = (code: string, name: string) => new RegExp(`(?<![\\w$.])${name.replace(/\$/g, '\\$')}(?![\\w$])`).test(code);

function buildSnippet(
  body: string,
  uiNames: string[],
  consts: Map<string, string>,
  hooks: { names: string[]; decl: string }[],
): string {
  const jsx = dedent(body);
  const state = hooks.filter((h) => h.names.some((n) => uses(jsx, n))).map((h) => h.decl);
  // constants used by the snippet, plus constants those constants use
  const needed = new Set<string>();
  const visit = (code: string) => {
    for (const [name, decl] of consts) {
      if (!needed.has(name) && uses(code, name)) {
        needed.add(name);
        visit(decl);
      }
    }
  };
  visit(jsx);
  const decls = [...consts].filter(([n]) => needed.has(n)).map(([, d]) => d);
  const all = [jsx, ...decls, ...state].join('\n');
  const used = uiNames.filter((n) => uses(all, n));
  const imports: string[] = [];
  if (state.some((d) => d.includes('React.'))) imports.push(`import * as React from 'react';`);
  if (used.length) imports.push(formatImport(used, '@react-craft/ui'));
  const head: string[] = [];
  if (imports.length) head.push(imports.join('\n'));
  if (decls.length) head.push(decls.join('\n\n'));
  if (state.length) head.push(state.join('\n'));
  return [...head, jsx].join('\n\n');
}

function formatImport(names: string[], pkg: string): string {
  const one = `import { ${names.join(', ')} } from '${pkg}';`;
  return one.length <= 80 ? one : `import {\n${names.map((n) => `  ${n},`).join('\n')}\n} from '${pkg}';`;
}

function dedent(s: string): string {
  const lines = s.replace(/^\s*\n/, '').replace(/\n\s*$/, '').split('\n');
  const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => /^ */.exec(l)![0].length));
  return lines.map((l) => l.slice(indent)).join('\n');
}
