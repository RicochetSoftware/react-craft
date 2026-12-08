// Index Blizzard FrameXML/GlueXML layout files into plain JSON.
//
//   {
//     fonts:     { GameFontNormal: {font, height, color, shadow, outline, inherits, justifyH} },
//     templates: { UIPanelButtonTemplate: {type, virtual, inherits, size, backdrop,
//                                          textures: [...], fontStrings: [...],
//                                          buttonTextures: {NormalTexture: {...}}, children: [...]} },
//     files:     { UIPanelButtonTemplate: "framexml/uipaneltemplates.xml" }
//   }
//
// Texture `file` paths are normalised to lowercase forward-slash paths without
// extension, e.g. "interface/buttons/ui-panel-button-up".

import { DOMParser } from '@xmldom/xmldom';

const FRAME_TAGS = new Set([
  'Frame', 'Button', 'CheckButton', 'EditBox', 'ScrollFrame', 'Slider', 'StatusBar',
  'GameTooltip', 'MessageFrame', 'ScrollingMessageFrame', 'SimpleHTML', 'Cooldown',
  'ColorSelect', 'Model', 'PlayerModel', 'DressUpModel', 'TabardModel', 'Minimap',
  'MovieFrame', 'Browser', 'QuestPOIFrame', 'TaxiRouteFrame', 'Checkout',
]);
const BUTTON_TEXTURE_TAGS = new Set([
  'NormalTexture', 'PushedTexture', 'DisabledTexture', 'HighlightTexture',
  'CheckedTexture', 'DisabledCheckedTexture', 'ThumbTexture', 'BarTexture',
]);
const BUTTON_FONT_TAGS = new Set(['NormalFont', 'HighlightFont', 'DisabledFont', 'ButtonText']);

// --- helpers ----------------------------------------------------------------

const tag = (el) => el.localName;
const elements = (el) => [...el.childNodes].filter((n) => n.nodeType === 1);
const child = (el, name) => elements(el).find((c) => tag(c) === name) ?? null;
const children = (el, name) => elements(el).filter((c) => tag(c) === name);
const attr = (el, name) => (el.hasAttribute(name) ? el.getAttribute(name) : null);

/** Drop null/undefined values (the Python version drops None). */
function compact(obj) {
  const out = {};
  for (const [k, v] of Object.entries(obj)) if (v !== null && v !== undefined) out[k] = v;
  return out;
}

export function normFile(p) {
  if (!p) return null;
  return p.replaceAll('\\', '/').toLowerCase().replace(/\.(blp|tga)$/, '');
}

/** Numeric attribute → number, anything else unchanged. */
function num(v) {
  if (v === null) return null;
  const s = v.trim();
  return s !== '' && Number.isFinite(Number(s)) ? Number(s) : v;
}

function pick(el, keys) {
  const out = {};
  for (const k of keys) if (attr(el, k) !== null) out[k] = num(attr(el, k));
  return out;
}

/** <Size x= y=> or <Size><AbsDimension x= y=/></Size> */
function parseDim(el) {
  if (!el) return null;
  const src = child(el, 'AbsDimension') ?? el;
  const out = pick(src, ['x', 'y']);
  return Object.keys(out).length ? out : null;
}

/** <EdgeSize val=> or <EdgeSize><AbsValue val=/></EdgeSize> */
function parseValue(el) {
  if (!el) return null;
  if (attr(el, 'val') !== null) return num(attr(el, 'val'));
  const a = child(el, 'AbsValue');
  return a ? num(attr(a, 'val')) : null;
}

function parseInset(el) {
  if (!el) return null;
  return pick(child(el, 'AbsInset') ?? el, ['left', 'right', 'top', 'bottom']);
}

function parseColor(el) {
  return el ? pick(el, ['r', 'g', 'b', 'a']) : null;
}

function parseAnchors(el) {
  const anchors = child(el, 'Anchors');
  if (!anchors) return null;
  return children(anchors, 'Anchor').map((a) => {
    const d = {};
    for (const k of ['point', 'relativeTo', 'relativePoint']) if (attr(a, k)) d[k] = attr(a, k);
    const off = child(a, 'Offset');
    if (off) d.offset = parseDim(off);
    else if (attr(a, 'x') || attr(a, 'y')) d.offset = pick(a, ['x', 'y']);
    return d;
  });
}

// --- element parsers ----------------------------------------------------------

function parseTexture(el) {
  const d = {
    name: attr(el, 'name'),
    inherits: attr(el, 'inherits'),
    file: normFile(attr(el, 'file')),
    alphaMode: attr(el, 'alphaMode'),
    hidden: attr(el, 'hidden') === 'true' || null,
    size: parseDim(child(el, 'Size')),
    anchors: parseAnchors(el),
    color: parseColor(child(el, 'Color')),
  };
  const tc = child(el, 'TexCoords');
  if (tc) d.texCoords = pick(tc, ['left', 'right', 'top', 'bottom']);
  if (attr(el, 'setAllPoints') === 'true' || child(el, 'SetAllPoints')) d.setAllPoints = true;
  return compact(d);
}

function parseFontString(el) {
  return compact({
    name: attr(el, 'name'),
    inherits: attr(el, 'inherits'),
    text: attr(el, 'text'),
    justifyH: attr(el, 'justifyH'),
    justifyV: attr(el, 'justifyV'),
    size: parseDim(child(el, 'Size')),
    anchors: parseAnchors(el),
    color: parseColor(child(el, 'Color')),
  });
}

function parseFont(el) {
  const d = {
    name: attr(el, 'name'),
    inherits: attr(el, 'inherits'),
    font: normFile(attr(el, 'font')),
    outline: attr(el, 'outline'),
    monochrome: attr(el, 'monochrome') === 'true' || null,
    justifyH: attr(el, 'justifyH'),
    height: parseValue(child(el, 'FontHeight')),
    color: parseColor(child(el, 'Color')),
  };
  const sh = child(el, 'Shadow');
  if (sh) d.shadow = { color: parseColor(child(sh, 'Color')), offset: parseDim(child(sh, 'Offset')) };
  return compact(d);
}

function parseFrame(el) {
  const d = {
    type: tag(el),
    name: attr(el, 'name'),
    virtual: attr(el, 'virtual') === 'true' || null,
    inherits: attr(el, 'inherits'),
    text: attr(el, 'text'),
    size: parseDim(child(el, 'Size')),
    anchors: parseAnchors(el),
    hitRectInsets: parseInset(child(el, 'HitRectInsets')),
  };
  for (const a of ['minValue', 'maxValue', 'defaultValue', 'valueStep', 'orientation', 'letters', 'autoFocus', 'multiLine']) {
    if (attr(el, a) !== null) d[a] = num(attr(el, a));
  }

  const bd = child(el, 'Backdrop');
  if (bd) {
    d.backdrop = compact({
      bgFile: normFile(attr(bd, 'bgFile')),
      edgeFile: normFile(attr(bd, 'edgeFile')),
      tile: attr(bd, 'tile') === 'true',
      tileSize: parseValue(child(bd, 'TileSize')),
      edgeSize: parseValue(child(bd, 'EdgeSize')),
      insets: parseInset(child(bd, 'BackgroundInsets')),
      color: parseColor(child(bd, 'Color')),
      borderColor: parseColor(child(bd, 'BorderColor')),
    });
  }

  const textures = [];
  const fontStrings = [];
  const layers = child(el, 'Layers');
  if (layers) {
    for (const layer of children(layers, 'Layer')) {
      const level = attr(layer, 'level') ?? 'ARTWORK';
      for (const item of elements(layer)) {
        if (tag(item) === 'Texture') textures.push({ layer: level, ...parseTexture(item) });
        else if (tag(item) === 'FontString') fontStrings.push({ layer: level, ...parseFontString(item) });
      }
    }
  }
  if (textures.length) d.textures = textures;
  if (fontStrings.length) d.fontStrings = fontStrings;

  const btex = {};
  for (const c of elements(el)) {
    const t = tag(c);
    if (BUTTON_TEXTURE_TAGS.has(t)) btex[t] = parseTexture(c);
    else if (BUTTON_FONT_TAGS.has(t)) {
      const fs = { inherits: attr(c, 'inherits') || attr(c, 'style'), ...parseFontString(c) };
      btex[t] = Object.fromEntries(Object.entries(fs).filter(([, v]) => v));
    } else if (t === 'PushedTextOffset') d.pushedTextOffset = parseDim(c);
  }
  if (Object.keys(btex).length) d.buttonTextures = btex;

  const frames = child(el, 'Frames');
  if (frames) {
    const kids = elements(frames).filter((c) => FRAME_TAGS.has(tag(c))).map(parseFrame);
    if (kids.length) d.children = kids;
  }

  const scripts = child(el, 'Scripts');
  if (scripts) d.scripts = [...new Set(elements(scripts).map(tag))].sort();
  return compact(d);
}

function collect(el, rel, out) {
  const t = tag(el);
  if (t === 'Font') {
    const f = parseFont(el);
    if (f.name) {
      out.fonts[f.name] = f;
      out.files[f.name] = rel;
    }
    return;
  }
  if (FRAME_TAGS.has(t)) {
    const f = parseFrame(el);
    if (f.name) {
      out.templates[f.name] = f;
      out.files[f.name] = rel;
    }
    // nested named frames are also indexed on their own
    const frames = child(el, 'Frames');
    if (frames) for (const c of elements(frames)) collect(c, rel, out);
    return;
  }
  if (t === 'Texture' && attr(el, 'name') && attr(el, 'virtual') === 'true') {
    out.templates[attr(el, 'name')] = { type: 'Texture', virtual: true, ...parseTexture(el) };
    out.files[attr(el, 'name')] = rel;
    return;
  }
  for (const c of elements(el)) collect(c, rel, out);
}

/** Which layout files to index: FrameXML, GlueXML and each Blizzard addon's top-level XML. */
export function isLayoutFile(p) {
  return /^interface\/(framexml|gluexml|addons\/[^/]+)\/[^/]+\.xml$/.test(p);
}

/**
 * @param {Iterable<[string, Buffer]>} files [normalised path, contents] pairs
 *   ("interface/framexml/uipaneltemplates.xml")
 */
export function indexFrameXml(files) {
  const out = { fonts: {}, templates: {}, files: {} };
  const errors = [];
  // FrameXML first, then GlueXML, then addons, each sorted: later definitions win
  const order = (p) => (p.includes('/framexml/') ? 0 : p.includes('/gluexml/') ? 1 : 2);
  const sorted = [...files].sort(([a], [b]) => order(a) - order(b) || (a < b ? -1 : a > b ? 1 : 0));
  for (const [p, buf] of sorted) {
    let raw = buf.toString('utf8');
    raw = raw.slice(Math.max(0, raw.indexOf('<'))); // a few files carry stray bytes before the prolog
    const rel = p.replace(/^interface\//, '');
    let doc;
    try {
      doc = new DOMParser({
        onError: (level, msg) => {
          if (level === 'fatalError') throw new Error(msg);
        },
      }).parseFromString(raw, 'text/xml');
    } catch (e) {
      errors.push(`${rel}: ${e.message}`);
      continue;
    }
    if (doc.documentElement) collect(doc.documentElement, rel, out);
  }
  return { index: out, errors };
}
