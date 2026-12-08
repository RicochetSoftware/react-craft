// Read-only access to a client's MPQ archives through StormLib (WebAssembly).
//
// Archives are given in load order; a file in a later archive replaces the same
// path in an earlier one, and a zero-length file marks a deletion. That is how
// 1.12 – 3.3.5 clients layer patch-*.MPQ over the base archives.

import fs from 'node:fs';
import path from 'node:path';

process.env.NODE_ENV ??= 'production'; // stormjs loads its debug build otherwise
const { FS, MPQ } = await import('@wowserhq/stormjs');

let mounts = 0;

/** Mount a host directory into the Emscripten filesystem, return its virtual path. */
function mount(dir) {
  const at = `/host${mounts++}`;
  FS.mkdir(at);
  FS.mount(FS.filesystems.NODEFS, { root: dir }, at);
  return at;
}

/** MPQ paths are case-insensitive and backslash-separated. */
export const toMpqPath = (p) => p.replaceAll('/', '\\');
export const normPath = (p) => p.replaceAll('\\', '/').toLowerCase();

export class ArchiveSet {
  /** @param {string[]} files absolute archive paths, in load order */
  static async open(files) {
    const set = new ArchiveSet();
    const mounted = new Map();
    for (const file of files) {
      const dir = path.dirname(file);
      if (!mounted.has(dir)) mounted.set(dir, mount(dir));
      const mpq = await MPQ.open(`${mounted.get(dir)}/${path.basename(file)}`, 'r');
      set.archives.push({ name: path.basename(file), mpq });
    }
    return set;
  }

  constructor() {
    /** @type {{name: string, mpq: any}[]} */
    this.archives = [];
    /** @type {Map<string, {name: string, archive: number, size: number}> | null} */
    this._list = null;
  }

  /**
   * Every live file across all archives, keyed by normalised path
   * (lowercase, forward slashes). Later archives win; deletions are dropped.
   */
  list() {
    if (this._list) return this._list;
    const files = new Map();
    this.archives.forEach(({ mpq }, i) => {
      for (const f of mpq.search('*')) {
        const name = f.fileName;
        if (!name || name.startsWith('(')) continue; // (listfile), (attributes)...
        files.set(normPath(name), { name, archive: i, size: f.fileSize });
      }
    });
    for (const [k, v] of files) if (v.size === 0) files.delete(k);
    this._list = files;
    return files;
  }

  has(p) {
    return this.list().has(normPath(p));
  }

  /** File contents, or null if no archive has it. */
  read(p) {
    const hit = this.list().get(normPath(p));
    if (!hit) return null;
    const file = this.archives[hit.archive].mpq.openFile(hit.name);
    try {
      // the returned view points into WASM memory; copy before it is reused
      return Buffer.from(file.read());
    } finally {
      file.close();
    }
  }

  close() {
    for (const { mpq } of this.archives) mpq.close();
    this.archives = [];
  }
}

/** Case-insensitive lookup of `name` inside `dir` (Windows installs mix .MPQ and .mpq). */
export function findCi(dir, name) {
  let entries;
  try {
    entries = fs.readdirSync(dir);
  } catch {
    return null;
  }
  const want = name.toLowerCase();
  const hit = entries.find((f) => f.toLowerCase() === want);
  return hit ? path.join(dir, hit) : null;
}
