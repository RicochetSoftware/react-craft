// Screenshots every demo in both eras into <outDir>/<era>/<id>.png and reports page errors.
// usage: node scripts/shot-all.mjs [outDir]
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';
import { readdirSync, readFileSync, mkdirSync } from 'node:fs';

const out = process.argv[2] ?? path.join(os.tmpdir(), 'react-craft-shots');
const ids = readdirSync(new URL('../src/demos', import.meta.url))
  .filter((f) => f.endsWith('.demo.tsx'))
  .map((f) => /id:\s*'([^']+)'/.exec(readFileSync(new URL(`../src/demos/${f}`, import.meta.url), 'utf8'))?.[1])
  .filter(Boolean);

const browser = await chromium.launch({ executablePath: process.env.RC_CHROME || undefined });
const page = await browser.newPage({ viewport: { width: 1100, height: 800 } });
let errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
for (const era of ['wotlk', 'classic']) {
  mkdirSync(`${out}/${era}`, { recursive: true });
  for (const id of ids) {
    errors = [];
    await page.goto(`http://localhost:5178/#demo=${id}&era=${era}&scale=1.25&bare`);
    await page.reload();
    await page.waitForSelector('[data-rc-ready]', { timeout: 10000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${out}/${era}/${id}.png`, fullPage: true });
    if (errors.length) console.log(`${era}/${id}:`, [...new Set(errors)].join(' | ').slice(0, 300));
  }
}
await browser.close();
console.log(`${ids.length} demos x 2 eras -> ${out}`);
