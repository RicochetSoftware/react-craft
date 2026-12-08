/**
 * UI sounds, as FrameXML plays them with PlaySound(). The names are the game's
 * own (SoundEntries.dbc), resolved to files by the asset extractor.
 *
 * Which component plays what, following the FrameXML that each mirrors:
 *  igMainMenuOption              Button (GameMenu buttons)
 *  igMainMenuOptionCheckBoxOn/Off Checkbox, Switch, Radio, ToggleButton, Rating (options check
 *                                buttons); Select/Menu opening (dropdown arrow); Accordion
 *                                (options list +/-), IconButton plus/minus
 *  UChatScrollButton             MenuItem / Select option / Autocomplete option (dropdown
 *                                item clicks), ScrollArea and IconButton scroll arrows
 *  igCharacterInfoTab            Tabs (CharacterFrame tabs)
 *  igCharacterInfoOpen/Close     Drawer (UI panels)
 *  igMainMenuOpen/Close          Dialog (StaticPopup show/hide)
 *  igAbiliityPageTurn            Pagination, IconButton prev/next (spellbook pages)
 */
export type UiSound =
  | 'igMainMenuOption'
  | 'igMainMenuOptionCheckBoxOn'
  | 'igMainMenuOptionCheckBoxOff'
  | 'UChatScrollButton'
  | 'igCharacterInfoTab'
  | 'igCharacterInfoOpen'
  | 'igCharacterInfoClose'
  | 'igMainMenuOpen'
  | 'igMainMenuClose'
  | 'igAbiliityPageTurn'
  | 'igQuestLogOpen'
  | 'igQuestLogClose';

/** Music sits under the effects, as with the game's default mix. */
const MUSIC_LEVEL = 0.5;

type AudioCtor = typeof AudioContext;
const AudioCtx: AudioCtor | undefined =
  typeof window === 'undefined'
    ? undefined
    : (window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext);

/** One per ThemeProvider: decodes and plays effects, loops the menu music. */
export class SoundEngine {
  private ctx: AudioContext | null = null;
  private gain: GainNode | null = null;
  private buffers = new Map<string, Promise<AudioBuffer | null>>();
  private musicEl: HTMLAudioElement | null = null;
  private musicUrl: string | undefined;
  private wantMusic = false;
  private retry: (() => void) | null = null;
  volume = 0.5;
  sfx = true;

  private context() {
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.gain = this.ctx.createGain();
      this.gain.gain.value = this.volume;
      this.gain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private load(url: string) {
    let p = this.buffers.get(url);
    if (!p) {
      const ctx = this.context();
      p = ctx
        ? fetch(url)
            .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
            .then((b) => ctx.decodeAudioData(b))
            .catch(() => null)
        : Promise.resolve(null);
      this.buffers.set(url, p);
    }
    return p;
  }

  /** Decode ahead of time so the first click isn't silent. */
  preload(urls: string[]) {
    if (this.sfx) urls.forEach((u) => this.load(u));
  }

  /** Play one of `urls` at random (the game's multi-file sound entries). */
  play(urls: string[] | undefined) {
    if (!this.sfx || !urls?.length || this.volume <= 0) return;
    const ctx = this.context();
    if (!ctx || !this.gain) return;
    if (ctx.state === 'suspended') void ctx.resume();
    const url = urls[Math.floor(Math.random() * urls.length)];
    void this.load(url).then((buf) => {
      if (!buf || !this.gain) return;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(this.gain);
      src.start();
    });
  }

  setVolume(v: number) {
    this.volume = Math.min(1, Math.max(0, v));
    if (this.gain) this.gain.gain.value = this.volume;
    if (this.musicEl) this.musicEl.volume = this.volume * MUSIC_LEVEL;
  }

  /** Loop `url` while `on`; browsers may block it until the first user gesture. */
  setMusic(on: boolean, url: string | undefined) {
    this.wantMusic = on;
    if (typeof Audio === 'undefined') return;
    if (url !== this.musicUrl) {
      this.musicEl?.pause();
      this.musicEl = url ? Object.assign(new Audio(url), { loop: true, preload: 'none' }) : null;
      this.musicUrl = url;
    }
    const el = this.musicEl;
    if (!el) return;
    el.volume = this.volume * MUSIC_LEVEL;
    if (!on) {
      el.pause();
      return;
    }
    el.play().catch(() => this.retryOnGesture());
  }

  private retryOnGesture() {
    if (this.retry || typeof window === 'undefined') return;
    const go = () => {
      this.clearRetry();
      if (this.wantMusic) void this.musicEl?.play().catch(() => this.retryOnGesture());
    };
    this.retry = go;
    window.addEventListener('pointerdown', go, { once: true });
    window.addEventListener('keydown', go, { once: true });
  }

  private clearRetry() {
    if (!this.retry) return;
    window.removeEventListener('pointerdown', this.retry);
    window.removeEventListener('keydown', this.retry);
    this.retry = null;
  }

  dispose() {
    this.clearRetry();
    this.musicEl?.pause();
    this.musicEl = null;
    this.musicUrl = undefined;
    void this.ctx?.close();
    this.ctx = null;
    this.gain = null;
    this.buffers.clear();
  }
}
