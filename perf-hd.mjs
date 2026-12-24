// True cost of each part on a sharp (retina) screen, with the frame cap off: node perf-hd.mjs [w h scale cpu]
import { chromium } from 'playwright-core'; const [, , w = '1512', h = '860', s = '2', cpu = '1'] = process.argv;
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu', '--disable-frame-rate-limit', '--disable-gpu-vsync'] }), p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +s }); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto(`file://${process.cwd()}/site/index.html`); await p.waitForTimeout(1500); if (+cpu > 1) await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: +cpu });
const out = await p.evaluate(async () => {
  const S = [...document.querySelectorAll('section')], name = y => { let n = 'top'; for (const e of S) if (e.getBoundingClientRect().top <= innerHeight / 2) n = e.id || e.className; return n; };
  const o = {}, end = () => document.documentElement.scrollHeight - innerHeight; let y = 0, l = performance.now(); const t0 = l;
  while (y < end() && performance.now() - t0 < 40000) { y += 24; scrollTo({ top: y, behavior: 'instant' }); await new Promise(requestAnimationFrame); const n = performance.now(); (o[name(y)] ??= []).push(n - l); l = performance.now(); }
  return { reached: y / end(), r: Object.entries(o).map(([k, a]) => { a.sort((x, y) => x - y); const q = f => a[Math.floor(a.length * f)].toFixed(1); return `${k}: median ${q(.5)}ms p95 ${q(.95)} worst ${a.at(-1).toFixed(0)}`; }) }; });
console.log(`${w}x${h}@${s} cpu/${cpu}`, out); await b.close();
