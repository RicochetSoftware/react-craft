// UI sounds and menu music.
//
// Sound names are the ones FrameXML passes to PlaySound(); SoundEntries.dbc maps
// each to one or more files (the game picks one at random per play). Which
// widget plays which sound is mirrored in @react-craft/ui (see theme/sound.ts).

/** PlaySound() names used by the components, with where FrameXML plays them. */
export const SOUNDS = [
  'igMainMenuOption', // GameMenu buttons: Button
  'igMainMenuOptionCheckBoxOn', // options check buttons, dropdown arrow, list +/-: Checkbox, Switch, Select, Accordion
  'igMainMenuOptionCheckBoxOff',
  'UChatScrollButton', // scroll buttons, dropdown item clicks: ScrollArea, MenuItem
  'igCharacterInfoTab', // character sheet tabs: Tabs
  'igCharacterInfoOpen', // UI panels: Drawer
  'igCharacterInfoClose',
  'igMainMenuOpen', // StaticPopup show/hide: Dialog
  'igMainMenuClose',
  'igAbiliityPageTurn', // spellbook pages: Pagination (sic, Blizzard's spelling)
  'igQuestLogOpen',
  'igQuestLogClose',
];

/** The login screen theme of each client. */
export const MENU_MUSIC = {
  classic: 'sound/music/gluescreenmusic/wow_main_theme.mp3',
  wotlk: 'sound/music/gluescreenmusic/wotlk_main_title.mp3',
};

/**
 * Minimal WDBC reader for SoundEntries.dbc. 1.12 and 3.3.5a differ in trailing
 * fields only; the ones used here sit at the same indices in both:
 * 2 Name, 3–12 File[10], 23 DirectoryBase (all string-block offsets).
 * @returns {Map<string, string[]>} sound name -> normalised file paths
 */
export function readSoundEntries(buf) {
  if (buf.toString('ascii', 0, 4) !== 'WDBC') throw new Error('SoundEntries.dbc: not a WDBC file');
  const n = buf.readUInt32LE(4);
  const size = buf.readUInt32LE(12);
  const strBase = 20 + n * size;
  const str = (o) => {
    let e = strBase + o;
    while (buf[e]) e++;
    return buf.toString('utf8', strBase + o, e);
  };
  const out = new Map();
  for (let i = 0; i < n; i++) {
    const r = 20 + i * size;
    const f = (k) => buf.readUInt32LE(r + k * 4);
    const dir = str(f(23)).replaceAll('\\', '/').toLowerCase();
    const files = [];
    for (let k = 0; k < 10; k++) {
      const o = f(3 + k);
      if (o) files.push(`${dir}/${str(o).toLowerCase()}`);
    }
    out.set(str(f(2)), files);
  }
  return out;
}
