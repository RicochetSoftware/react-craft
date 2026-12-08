// Minimal RGBA image operations: just what the recipes need.

import { Blp, BLP_IMAGE_FORMAT } from '@wowserhq/format';
import { PNG } from 'pngjs';

/** @typedef {{ width: number, height: number, data: Uint8Array }} Image */

/** @returns {Image} */
export function create(width, height) {
  return { width, height, data: new Uint8Array(width * height * 4) };
}

/** Decode a BLP texture to RGBA. @returns {Image} */
export function decodeBlp(bytes) {
  const blp = new Blp().load(new Uint8Array(bytes));
  const img = blp.getImage(0, BLP_IMAGE_FORMAT.IMAGE_ABGR8888); // bytes in R,G,B,A order
  return { width: img.width, height: img.height, data: img.data };
}

/** @param {Image} img */
export function encodePng(img) {
  const png = new PNG({ width: img.width, height: img.height });
  png.data = Buffer.from(img.data.buffer, img.data.byteOffset, img.data.byteLength);
  return PNG.sync.write(png, { deflateLevel: 9 });
}

/** @returns {Image} */
export function decodePng(bytes) {
  const png = PNG.sync.read(bytes);
  return { width: png.width, height: png.height, data: new Uint8Array(png.data) };
}

/** Pixels outside the source come out transparent, like Pillow's crop. */
export function crop(img, x0, y0, x1, y1) {
  const out = create(x1 - x0, y1 - y0);
  for (let y = 0; y < out.height; y++) {
    const sy = y0 + y;
    if (sy < 0 || sy >= img.height) continue;
    for (let x = 0; x < out.width; x++) {
      const sx = x0 + x;
      if (sx < 0 || sx >= img.width) continue;
      const s = (sy * img.width + sx) * 4;
      out.data.set(img.data.subarray(s, s + 4), (y * out.width + x) * 4);
    }
  }
  return out;
}

/** Copy `src` into `dst` at (x, y), replacing pixels (Pillow `paste` without a mask). */
export function paste(dst, src, x, y) {
  for (let row = 0; row < src.height; row++) {
    const dy = y + row;
    if (dy < 0 || dy >= dst.height) continue;
    for (let col = 0; col < src.width; col++) {
      const dx = x + col;
      if (dx < 0 || dx >= dst.width) continue;
      const s = (row * src.width + col) * 4;
      dst.data.set(src.data.subarray(s, s + 4), (dy * dst.width + dx) * 4);
    }
  }
}

/** Rotate 90° clockwise (Pillow's Transpose.ROTATE_270). */
export function rotateCw(img) {
  const out = create(img.height, img.width);
  for (let y = 0; y < out.height; y++) {
    for (let x = 0; x < out.width; x++) {
      const s = ((img.height - 1 - x) * img.width + y) * 4;
      out.data.set(img.data.subarray(s, s + 4), (y * out.width + x) * 4);
    }
  }
  return out;
}

/** Mirror horizontally and/or vertically. */
export function flip(img, horizontal, vertical) {
  const out = create(img.width, img.height);
  for (let y = 0; y < img.height; y++) {
    const sy = vertical ? img.height - 1 - y : y;
    for (let x = 0; x < img.width; x++) {
      const sx = horizontal ? img.width - 1 - x : x;
      const s = (sy * img.width + sx) * 4;
      out.data.set(img.data.subarray(s, s + 4), (y * img.width + x) * 4);
    }
  }
  return out;
}

/**
 * 2×2 mirrored tile (original, flipped right, flipped down, both): seamless when
 * repeated, for art that was never meant to tile.
 */
export function mirrorTile(img) {
  const out = create(img.width * 2, img.height * 2);
  paste(out, img, 0, 0);
  paste(out, flip(img, true, false), img.width, 0);
  paste(out, flip(img, false, true), 0, img.height);
  paste(out, flip(img, true, true), img.width, img.height);
  return out;
}

/**
 * Re-encode an additive (alphaMode="ADD") texture so its black carries no
 * coverage: alpha scales with brightness and colour is scaled back up. Drawn
 * with plus-lighter over an opaque backdrop the result is identical (the
 * premultiplied colour is unchanged); over a transparent one (an isolated
 * group, a panel without fill) the glow shows instead of a black box.
 */
export function additiveToAlpha(img) {
  const out = create(img.width, img.height);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const m = Math.max(d[i], d[i + 1], d[i + 2]);
    const a = (d[i + 3] * m) / 255;
    if (a < 0.5 || m === 0) continue; // stays transparent black
    out.data[i] = Math.min(255, Math.round((d[i] * 255) / m));
    out.data[i + 1] = Math.min(255, Math.round((d[i + 1] * 255) / m));
    out.data[i + 2] = Math.min(255, Math.round((d[i + 2] * 255) / m));
    out.data[i + 3] = Math.round(a);
  }
  return out;
}

/** Python's round(): halves go to the even neighbour. */
export function roundHalfEven(v) {
  const r = Math.round(v);
  return Math.abs(v % 1) === 0.5 && r % 2 !== 0 ? r - 1 : r;
}

/** Crop to FrameXML <TexCoords> (fractions of the texture). */
export function cropTexCoords(img, tc) {
  if (!tc) return img;
  const { width: w, height: h } = img;
  return crop(
    img,
    roundHalfEven((tc.left ?? 0) * w),
    roundHalfEven((tc.top ?? 0) * h),
    roundHalfEven((tc.right ?? 1) * w),
    roundHalfEven((tc.bottom ?? 1) * h),
  );
}

/**
 * WoW backdrop edge files are 8 e×e segments in a row: L R T B TL TR BL BR,
 * with T and B stored as vertical strips. Re-pack them as a 3e×3e image for
 * CSS border-image.
 */
export function backdropNineSlice(edge, e) {
  const seg = Array.from({ length: 8 }, (_, i) => crop(edge, i * e, 0, (i + 1) * e, e));
  const [L, R, T0, B0, TL, TR, BL, BR] = seg;
  const T = rotateCw(T0);
  const B = rotateCw(B0);
  const out = create(3 * e, 3 * e);
  const place = [
    [TL, 0, 0], [T, 1, 0], [TR, 2, 0],
    [L, 0, 1], [R, 2, 1],
    [BL, 0, 2], [B, 1, 2], [BR, 2, 2],
  ];
  for (const [img, x, y] of place) paste(out, img, x * e, y * e);
  return out;
}
