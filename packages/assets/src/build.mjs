// Build react-craft web textures from a local World of Warcraft client.
//
//   1. open the client's stock MPQ archives in patch order
//   2. index FrameXML/GlueXML layout files straight from the archives
//   3. render every recipe (recipes.mjs) into <out>/<era>/
//   4. copy fonts (and icons), write <out>/<era>/theme.json
//
// Only stock Blizzard archives are read, never third-party patch-*.mpq mods, so
// the output matches what the original client shows.

import fs from 'node:fs';
import path from 'node:path';
import { ArchiveSet, findCi } from './mpq.mjs';
import { indexFrameXml, isLayoutFile } from './framexml.mjs';
import { RECIPES, FONTS } from './recipes.mjs';
import { MENU_MUSIC, SOUNDS, readSoundEntries } from './sounds.mjs';
import { additiveToAlpha, backdropNineSlice, create, cropTexCoords, decodeBlp, encodePng, mirrorTile, paste } from './image.mjs';

export const ERAS = ['classic', 'wotlk'];

const ARCHIVES = {
  classic: {
    base: ['base.MPQ', 'interface.MPQ', 'fonts.MPQ', 'misc.MPQ', 'sound.MPQ', 'patch.MPQ', 'patch-2.MPQ'],
    locale: [],
  },
  wotlk: {
    base: ['common.MPQ', 'common-2.MPQ', 'expansion.MPQ', 'lichking.MPQ', 'patch.MPQ', 'patch-2.MPQ', 'patch-3.MPQ'],
    locale: [
      'locale-{l}.MPQ', 'expansion-locale-{l}.MPQ', 'lichking-locale-{l}.MPQ',
      'patch-{l}.MPQ', 'patch-{l}-2.MPQ', 'patch-{l}-3.MPQ',
    ],
  },
};

export class BuildError extends Error {}

export function dataDir(client) {
  return findCi(client, 'Data') ?? client;
}

export function detectEra(data) {
  if (findCi(data, 'lichking.MPQ') || findCi(data, 'common.MPQ')) return 'wotlk';
  if (findCi(data, 'interface.MPQ')) return 'classic';
  throw new BuildError(
    `Could not detect the client version in ${data}.\n` +
      'Point --client at the WoW folder that contains Data/ (supported: 1.12, 3.3.5a).',
  );
}

export function archiveList(client, era, locale) {
  const data = dataDir(client);
  const spec = ARCHIVES[era];
  const out = spec.base.map((a) => findCi(data, a));
  const locDir = findCi(data, locale);
  if (locDir) out.push(...spec.locale.map((a) => findCi(locDir, a.replaceAll('{l}', locale))));
  else if (spec.locale.length) throw new BuildError(`No ${locale} folder in ${data}; pass --locale (e.g. enGB, deDE).`);
  return out.filter(Boolean);
}

// --- template lookup ---------------------------------------------------------

export class Index {
  constructor(data) {
    this.t = data.templates;
    this.fonts = data.fonts;
  }

  /**
   * Resolve `p` inside `template`, following inherits for both the frame and
   * the texture. `p` may descend into child frames: "$parentGoldButton/NormalTexture".
   */
  element(template, p) {
    const slash = p.indexOf('/');
    if (slash >= 0) {
      const head = p.slice(0, slash);
      const rest = p.slice(slash + 1);
      const kid = this.element(template, head);
      if (kid.name && kid.name in this.t) return this.element(kid.name, rest);
      // anonymous child: index it under a synthetic name and recurse
      const synthetic = `${template}>${head}`;
      this.t[synthetic] = kid;
      return this.element(synthetic, rest);
    }
    let frame = this.t[template];
    const seen = new Set();
    while (frame) {
      let el = frame.buttonTextures?.[p] ?? null;
      for (const tex of frame.textures ?? []) if (tex.name === p) el = tex;
      for (const kid of frame.children ?? []) if (kid.name === p) el = kid;
      if (el) return this.resolveTexture(el);
      const parent = frame.inherits;
      if (!parent || seen.has(parent)) break;
      seen.add(parent);
      frame = this.t[parent];
    }
    throw new Error(`${template}: no element ${p}`);
  }

  resolveTexture(el) {
    const merged = { ...el };
    let parent = el.inherits;
    while (parent && parent in this.t) {
      const base = this.t[parent];
      for (const [k, v] of Object.entries(base)) if (!(k in merged)) merged[k] = v;
      parent = base.inherits;
    }
    return merged;
  }

  frame(template, childName) {
    let f = this.t[template];
    if (!f) throw new Error(`no template ${template}`);
    if (childName) {
      f = (f.children ?? []).find((k) => k.name === childName);
      if (!f) throw new Error(`${template}: no child ${childName}`);
    }
    return f;
  }

  /** Flatten a font object's inherits chain. */
  font(name) {
    const chain = [];
    let n = name;
    while (n && n in this.fonts && !chain.includes(n)) {
      chain.push(n);
      n = this.fonts[n].inherits;
    }
    const out = {};
    for (const c of chain.reverse()) {
      for (const [k, v] of Object.entries(this.fonts[c])) if (k !== 'name' && k !== 'inherits') out[k] = v;
    }
    return Object.keys(out).length ? out : null;
  }
}

// --- recipes -------------------------------------------------------------------

function recipeBuilder(archives, outDir) {
  const load = (p) => {
    const bytes = archives.read(`${p}.blp`);
    if (!bytes) throw new Error(`no such texture: ${p}.blp`);
    return decodeBlp(bytes);
  };
  const save = (img, key, suffix = '') => {
    const rel = `${key}${suffix}.png`;
    const dst = path.join(outDir, rel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.writeFileSync(dst, encodePng(img));
    return rel;
  };

  return function build(key, r, idx) {
    switch (r.kind) {
      case 'file': {
        let img = cropTexCoords(load(r.path), r.texCoords);
        if (r.mirror) img = mirrorTile(img);
        if (r.additive) img = additiveToAlpha(img);
        return { url: save(img, key), w: img.width, h: img.height };
      }
      case 'texture': {
        const el = idx.element(r.template, r.path);
        if (!el.file) throw new Error(`${r.template} › ${r.path} has no file`);
        let img = cropTexCoords(load(el.file), el.texCoords);
        if (el.alphaMode === 'ADD') img = additiveToAlpha(img);
        const meta = { url: save(img, key), w: img.width, h: img.height };
        if (el.size && Object.keys(el.size).length) meta.display = el.size;
        if (el.alphaMode) meta.blend = el.alphaMode.toLowerCase();
        if (r.slice) meta.slice = r.slice;
        return meta;
      }
      case 'strip': {
        const parts = r.parts.map((p) => idx.element(r.template, p));
        const imgs = parts.map((p) => {
          if (!p.file) throw new Error(`${r.template} › ${p.name} has no file`);
          return cropTexCoords(load(p.file), p.texCoords);
        });
        const h = Math.max(...imgs.map((i) => i.height));
        const out = create(imgs.reduce((s, i) => s + i.width, 0), h);
        let x = 0;
        for (const i of imgs) {
          paste(out, i, x, 0);
          x += i.width;
        }
        const disp = parts.map((p) => p.size ?? {});
        return {
          url: save(out, key),
          w: out.width,
          h,
          // source-pixel slices for border-image-slice
          slice: { left: imgs[0].width, right: imgs[2].width },
          // FrameXML display sizes for border-image-width / element height
          display: { left: disp[0].x ?? null, right: disp[2].x ?? null, y: disp[0].y ?? null },
        };
      }
      case 'backdrop': {
        const bd = idx.frame(r.template, r.child).backdrop;
        if (!bd) throw new Error(`${r.template} has no backdrop`);
        const meta = {};
        for (const k of ['edgeSize', 'insets', 'tile', 'tileSize', 'color', 'borderColor']) if (k in bd) meta[k] = bd[k];
        if (bd.edgeFile) {
          const edge = load(bd.edgeFile);
          const e = edge.height; // source segment size; edgeSize is the display size
          meta.edge = save(backdropNineSlice(edge, e), key, '.edge');
          meta.edgeSource = e;
        }
        if (bd.bgFile) {
          const bg = load(bd.bgFile);
          meta.bg = save(bg, key, '.bg');
          meta.bgSource = bg.width;
        }
        return meta;
      }
      default:
        throw new Error(`${key}: unknown kind ${r.kind}`);
    }
  };
}

const nonEmpty = (o) => (o && Object.keys(o).length ? o : null);

export function fontToken(f) {
  if (!f) return null;
  const c = nonEmpty(f.color) ?? { r: 1, g: 1, b: 1 };
  const tok = {
    family: path.posix.basename(f.font ?? 'fonts/frizqt__').split('.')[0],
    size: f.height ?? null,
    color: [c.r ?? 1, c.g ?? 1, c.b ?? 1, c.a ?? 1],
  };
  if (f.outline) tok.outline = f.outline.toLowerCase();
  if (f.shadow) {
    const sc = nonEmpty(f.shadow.color) ?? {};
    const off = nonEmpty(f.shadow.offset) ?? {};
    tok.shadow = { x: off.x ?? 1, y: off.y ?? -1, color: [sc.r ?? 0, sc.g ?? 0, sc.b ?? 0, sc.a ?? 1] };
  }
  if (f.justifyH) tok.align = f.justifyH.toLowerCase();
  return tok;
}

// --- main ------------------------------------------------------------------------

/**
 * @param {object} o
 * @param {string} o.client   WoW install folder (the one containing Data/)
 * @param {string} o.out      output folder; files go to <out>/<era>/
 * @param {string} [o.era]    force 'classic' | 'wotlk' instead of detecting
 * @param {string} [o.locale] client locale folder, default enUS
 * @param {boolean} [o.icons] also convert Interface/Icons (~4.5k files), default true
 * @param {boolean} [o.sounds] also copy UI sounds and the menu music, default true
 * @param {string} [o.dump]   also write framexml.json + raw FrameXML/Lua here (for contributors)
 * @param {(msg: string) => void} [o.log]
 */
export async function build({ client, out, era, locale = 'enUS', icons = true, sounds = true, dump, log = console.log }) {
  if (!fs.existsSync(client)) throw new BuildError(`Client folder not found: ${client}`);
  const data = dataDir(client);
  era ??= detectEra(data);
  if (!ERAS.includes(era)) throw new BuildError(`Unknown era "${era}" (expected ${ERAS.join(', ')})`);
  const outDir = path.join(out, era);
  const files = archiveList(client, era, locale);
  log(`era ${era}, ${files.length} archives`);

  const archives = await ArchiveSet.open(files);
  try {
    const all = archives.list();

    // 1. index layout files
    const layout = [...all.keys()].filter(isLayoutFile).map((p) => [p, archives.read(p)]);
    const { index, errors } = indexFrameXml(layout);
    log(`indexed ${Object.keys(index.templates).length} templates, ${Object.keys(index.fonts).length} fonts from ${layout.length} layout files`);
    for (const e of errors) log(`  parse error ${e}`);
    const idx = new Index(structuredClone(index));

    if (dump) writeDump(archives, all, index, path.join(dump, era));

    // 2. recipes
    fs.rmSync(outDir, { recursive: true, force: true });
    fs.mkdirSync(outDir, { recursive: true });
    const buildRecipe = recipeBuilder(archives, outDir);
    const textures = {};
    const missing = [];
    for (const [key, r] of Object.entries(RECIPES)) {
      let last;
      for (const candidate of [r, ...(r.alts ?? [])]) {
        try {
          textures[key] = buildRecipe(key, candidate, idx);
          last = null;
          break;
        } catch (e) {
          last = e;
        }
      }
      if (last) missing.push({ key, optional: !!r.optional, reason: last.message });
    }

    // 3. fonts
    const fontsOut = path.join(outDir, 'fonts');
    fs.mkdirSync(fontsOut);
    const fontFiles = [...all.keys()].filter((p) => /^fonts\/[^/]+$/.test(p));
    for (const p of fontFiles) fs.writeFileSync(path.join(fontsOut, path.posix.basename(p)), archives.read(p));
    const typography = {};
    for (const n of FONTS) {
      const tok = fontToken(idx.font(n));
      if (tok) typography[n] = tok;
    }

    // 4. icons
    let iconCount = 0;
    if (icons) {
      const iconsOut = path.join(outDir, 'icons');
      fs.mkdirSync(iconsOut);
      const iconFiles = [...all.keys()].filter((p) => /^interface\/icons\/[^/]+\.blp$/.test(p));
      for (const p of iconFiles) {
        try {
          const png = encodePng(decodeBlp(archives.read(p)));
          fs.writeFileSync(path.join(iconsOut, path.posix.basename(p).replace(/\.blp$/, '.png')), png);
          iconCount++;
        } catch (e) {
          log(`  skipped icon ${p}: ${e.message}`);
        }
        if (iconCount % 500 === 0 && iconCount) log(`  icons ${iconCount}/${iconFiles.length}`);
      }
    }

    // 5. UI sounds (via SoundEntries.dbc) and the login-screen music
    const soundMap = {};
    let music;
    if (sounds) {
      const dbc = archives.read('dbfilesclient/soundentries.dbc');
      const entries = dbc ? readSoundEntries(dbc) : new Map();
      const soundOut = path.join(outDir, 'sound');
      fs.mkdirSync(soundOut);
      for (const name of SOUNDS) {
        const urls = [];
        (entries.get(name) ?? []).forEach((file, i) => {
          const bytes = archives.read(file);
          if (!bytes) return;
          const rel = `sound/${name.toLowerCase()}-${i + 1}${path.posix.extname(file)}`;
          fs.writeFileSync(path.join(outDir, rel), bytes);
          urls.push(rel);
        });
        if (urls.length) soundMap[name] = urls;
        else log(`  missing sound ${name}`);
      }
      const track = archives.read(MENU_MUSIC[era]);
      if (track) {
        music = { menu: 'sound/menu-music.mp3' };
        fs.writeFileSync(path.join(outDir, music.menu), track);
      } else log(`  missing music ${MENU_MUSIC[era]}`);
    }

    const theme = {
      era,
      textures,
      typography,
      icons,
      fonts: fs.readdirSync(fontsOut).sort(),
      ...(sounds && { sounds: soundMap, music }),
    };
    fs.writeFileSync(path.join(outDir, 'theme.json'), JSON.stringify(theme, null, 1));

    log(`wrote ${Object.keys(textures).length} textures, ${Object.keys(typography).length} font tokens` +
      `${icons ? `, ${iconCount} icons` : ''}${sounds ? `, ${Object.keys(soundMap).length} sounds${music ? ' + menu music' : ''}` : ''} -> ${outDir}`);
    for (const m of missing) log(`  missing ${m.key}${m.optional ? ' (optional)' : ''}: ${m.reason}`);
    return { era, outDir, theme, missing };
  } finally {
    archives.close();
  }
}

/** Contributor aid: the index plus the raw layout sources it was built from. */
function writeDump(archives, all, index, dir) {
  fs.rmSync(path.join(dir, 'interface'), { recursive: true, force: true });
  let n = 0;
  for (const p of all.keys()) {
    if (!/^interface\/(framexml|gluexml|addons)\/.*\.(xml|lua|toc)$/.test(p)) continue;
    const dst = path.join(dir, p);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.writeFileSync(dst, archives.read(p));
    n++;
  }
  fs.writeFileSync(path.join(dir, 'framexml.json'), JSON.stringify(index, null, 1));
}
