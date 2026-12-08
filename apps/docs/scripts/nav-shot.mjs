// usage: node scripts/nav-shot.mjs <demo> <era> <out.png> [clickSelector] [hoverSelector]
// Like shot.mjs, but can click/hover something first (open menus, selects, popovers).
import { chromium } from 'playwright';

const [demo, era = 'wotlk', out, click, hover] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: process.env.RC_CHROME || undefined });
const page = await browser.newPage({ viewport: { width: 1100, height: 800 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto(`http://localhost:5178/#demo=${demo}&era=${era}&scale=1.25&bare`);
await page.waitForSelector('[data-rc-ready]', { timeout: 10000 });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
if (click) await page.click(click);
if (hover) await page.hover(hover);
await page.waitForTimeout(400);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log(out, errors.length ? `\nerrors:\n${errors.join('\n')}` : '');
