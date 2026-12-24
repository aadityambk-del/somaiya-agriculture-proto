// node crop-shots.mjs crop outdir [w h lang]   opens the site on one crop and photographs each section
import { chromium } from 'playwright-core'; import { pathToFileURL } from 'url';
const [crop, out, w = 1440, h = 860, lang = 'en'] = process.argv.slice(2), b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=metal'] });
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 }), bad = []; p.on('pageerror', e => bad.push(e.message)); p.on('requestfailed', r => bad.push(r.url().split('/').pop()));
await p.addInitScript(l => { try { if (!localStorage.getItem('x')) { localStorage.setItem('parat-lang', l); localStorage.setItem('x', 1); } } catch {} }, lang);
await p.goto(pathToFileURL('site/index.html').href); await p.waitForTimeout(1500); if (crop !== 'onion') await p.locator('.herocrops [data-crop=' + crop + ']').click(); await p.waitForTimeout(1800);
const n = `${out}/${crop}-${w}-${lang}`, shot = k => p.screenshot({ path: `${n}-${k}.png` }); await shot('0hero');
const go = async (y, k) => { await p.evaluate(y => window.scrollTo(0, y), y); await p.waitForTimeout(1300); await shot(k); };
const s = await p.evaluate(() => { const r = document.querySelector('#story').getBoundingClientRect(); return [r.top + scrollY, r.height - innerHeight]; });
for (const [i, f] of [.2, .42, .66, .93].entries()) await go(s[0] + s[1] * f, `${i + 1}story`);
const top = id => p.evaluate(i => { const e = document.querySelector(i); return e.hidden ? null : e.getBoundingClientRect().top + scrollY; }, id);
await go(await top('#check'), '5check'); for (const x of [2, 7, 11]) await p.locator('#tray button').nth(x).click().catch(() => {}); await p.locator('#go').click().catch(() => {}); await p.waitForTimeout(2200); await shot('6answer');
for (const [id, k] of [['#past', '7past'], ['#store', '8store'], ['#sell', '9sell'], ['#call', 'acall']]) { const y = await top(id); if (y != null) await go(y, k); }
await go(1e7, 'bend'); console.log(crop, lang, w, 'overflow', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), bad.length ? bad : 'no errors'); await b.close();
