#!/usr/bin/env node
import path from 'node:path';
import { parseArgs } from 'node:util';
import { build, BuildError, ERAS } from '../src/build.mjs';

const HELP = `Usage: react-craft-assets <wow-folder> [options]

Extracts the UI textures, fonts, icons and sounds that @react-craft/ui needs from your
own World of Warcraft install (1.12 or 3.3.5a) and writes them where your app
can serve them.

Options
  -o, --out <dir>      output folder (default: public/wow); files go to <dir>/<era>/
      --era <era>      ${ERAS.join(' | ')} (default: detected from the client)
      --locale <code>  client locale folder (default: enUS)
      --no-icons       skip the ~4.5k spell/item icons
      --no-sound       skip UI sounds and the menu music
      --dump <dir>     also write framexml.json and the raw FrameXML/Lua (contributors)
  -h, --help

Then point <ThemeProvider assetBase="/wow"> at the served folder.`;

const NOTICE = `Note: these files are Blizzard Entertainment's copyrighted artwork, fonts and audio,
taken from your own client for your personal use. Don't redistribute them or
commit them to a public repository.`;

let args;
try {
  args = parseArgs({
    allowPositionals: true,
    options: {
      out: { type: 'string', short: 'o', default: 'public/wow' },
      era: { type: 'string' },
      locale: { type: 'string', default: 'enUS' },
      icons: { type: 'boolean', default: true },
      'no-icons': { type: 'boolean' },
      'no-sound': { type: 'boolean' },
      dump: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  });
} catch (e) {
  console.error(`${e.message}\n\n${HELP}`);
  process.exit(2);
}

const { values, positionals } = args;
if (values.help || positionals.length !== 1) {
  console.log(HELP);
  process.exit(values.help ? 0 : 2);
}

const started = Date.now();
try {
  await build({
    client: path.resolve(positionals[0]),
    out: path.resolve(values.out),
    era: values.era,
    locale: values.locale,
    icons: values.icons && !values['no-icons'],
    sounds: !values['no-sound'],
    dump: values.dump && path.resolve(values.dump),
    log: (m) => console.log(m),
  });
  console.log(`done in ${((Date.now() - started) / 1000).toFixed(1)}s\n\n${NOTICE}`);
} catch (e) {
  if (e instanceof BuildError) {
    console.error(`error: ${e.message}`);
    process.exit(1);
  }
  throw e;
}
