// node shots5.mjs outdir w h lang : the past-years section, in two views
import { chromium } from 'playwright-core'; const [, , out, w, h, l] = process.argv;
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu'] }), p = await b.newPage({ viewport: { width: +w, height: +h } }); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto(`file://${process.cwd()}/site/index.html?lang=${l}`); await p.waitForTimeout(700); const go = s => p.evaluate(s => { const e = document.querySelector(s); scrollTo({ top: e.getBoundingClientRect().top + scrollY - 10, behavior: 'instant' }); }, s);
await go('#past .head'); await p.waitForTimeout(1500); await p.screenshot({ path: `${out}/past-${w}-${l}-1.png` }); await go(w < 900 ? '.yrnote' : '.pastgrid'); await p.waitForTimeout(900); await p.screenshot({ path: `${out}/past-${w}-${l}-2.png` });
console.log(l, w, 'sideways', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), await p.textContent('#paid')); await b.close();
