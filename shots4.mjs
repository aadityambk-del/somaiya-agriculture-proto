// The tool, its answer slip in all three states, on any size: node shots4.mjs out w h lang
import { chromium } from 'playwright-core';
const [out, w = 1440, h = 900, lang = 'en'] = process.argv.slice(2);
const b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage({ viewport: { width: +w, height: +h } }), errs = [];
p.on('pageerror', e => errs.push(e.message));
await p.addInitScript(l => { try { localStorage.setItem('parat-lang', l); localStorage.setItem('lang', l); } catch {} }, lang);
await p.goto('file://' + process.cwd() + '/site/index.html#check'); await p.waitForTimeout(1500);
if (lang !== 'en') await p.evaluate(l => document.querySelector(`[data-code="${l}"]`).click(), lang);
for (const [n, days, price] of [['sell', 80, 1250], ['wait', 30, 1500], ['close', 60, 1330], ['big', 120, 10000]]) {
  for (const [id, v] of [['wait', days], ['expected', price]]) { await p.fill('#' + id, String(v)); await p.press('#' + id, 'Tab'); }
  await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(700);
  await p.locator('.cols').scrollIntoViewIfNeeded(); await (await p.$('.cols')).screenshot({ path: `${out}-${n}.png` });
}
console.log(w, lang, 'verdict', await p.evaluate(() => document.querySelector('#answer').dataset.v), 'overflow', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), errs); await b.close();
