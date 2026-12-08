// usage: node scripts/shot-click.mjs <demo> <era> <out.png> <selector-to-click> [waitMs] [width]
// Like shot.mjs, but clicks something first (to open a dialog, drawer, snackbar…).
import { chromium } from 'playwright';

const [demo, era = 'wotlk', out, selector, wait = '400', width = '1100'] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: process.env.RC_CHROME || undefined });
const page = await browser.newPage({ viewport: { width: +width, height: 800 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto(`http://localhost:5178/#demo=${demo}&era=${era}&scale=1.25&bare`);
await page.waitForSelector('[data-rc-ready]', { timeout: 10000 });
await page.evaluate(() => document.fonts.ready);
if (selector) await page.click(selector);
await page.waitForTimeout(+wait);
await page.screenshot({ path: out });
await browser.close();
console.log(out, errors.length ? `\nerrors:\n${errors.join('\n')}` : '');
