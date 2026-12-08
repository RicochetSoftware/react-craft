// usage: node scripts/shot.mjs <demo> [era] [out.png] [width]
// Screenshots one demo page from the running dev server.
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';

const [demo = 'button', era = 'wotlk', out = path.join(os.tmpdir(), `shot-${demo}-${era}.png`), width = '1100'] = process.argv.slice(2);
// reuse an already-downloaded browser when the pinned one is missing
const executablePath = process.env.RC_CHROME || undefined;
const browser = await chromium.launch({ executablePath });
const page = await browser.newPage({ viewport: { width: +width, height: 800 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto(`http://localhost:5178/#demo=${demo}&era=${era}&scale=1.25&bare`);
await page.waitForSelector('[data-rc-ready]', { timeout: 10000 });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log(out, errors.length ? `\nerrors:\n${errors.join('\n')}` : '');
