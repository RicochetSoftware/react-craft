import type { UiSound } from './sound';
export type Era = 'classic' | 'wotlk';

/** A plain texture or a strip/3-slice produced by packages/assets/build.py. */
export interface TextureMeta {
  url: string;
  /** source pixel size */
  w: number;
  h: number;
  /** FrameXML display size (x/y) or, for strips, per-slice display widths */
  display?: { x?: number; y?: number; left?: number; right?: number };
  /** source-pixel slice insets (border-image-slice) */
  slice?: { left?: number; right?: number; top?: number; bottom?: number };
  blend?: string;
}

/** A Backdrop (edgeFile + bgFile) re-packed as a 9-slice. */
export interface BackdropMeta {
  edge?: string;
  bg?: string;
  edgeSize?: number;
  edgeSource?: number;
  insets?: { left?: number; right?: number; top?: number; bottom?: number };
  tile?: boolean;
  tileSize?: number;
  bgSource?: number;
}

export type RGBA = [number, number, number, number];

/** A FrameXML Font object, flattened through its inherits chain. */
export interface FontToken {
  family: string;
  size?: number;
  color: RGBA;
  outline?: 'normal' | 'thick' | 'monochrome' | string;
  shadow?: { x: number; y: number; color: RGBA };
  align?: string;
}

export interface WowThemeData {
  era: Era;
  /** strips/textures carry url/w/h; backdrops carry edge/bg */
  textures: Record<string, Partial<TextureMeta> & BackdropMeta>;
  typography: Record<string, FontToken>;
  icons: boolean;
  fonts: string[];
  /** PlaySound() name -> files (one is picked at random per play) */
  sounds?: Record<string, string[]>;
  /** login-screen music */
  music?: { menu?: string };
}

export interface RcTheme {
  era: Era;
  /** URL prefix the asset build was published under, e.g. "/wow" */
  assetBase: string;
  /** CSS px per WoW UI unit. 1 = texture-native size. */
  scale: number;
  /** Class to put on any element rendered outside the provider (portals). */
  className: string;
  data: WowThemeData | null;
  /** Absolute URL for a texture key, or undefined if this era lacks it. */
  texture(key: string): string | undefined;
  /** Absolute URL for an icon by its file name (e.g. "inv_sword_04"). */
  icon(name: string): string;
  /** Play a UI sound by its PlaySound() name (no-op if effects are off or missing). */
  playSound(name: UiSound): void;
}
