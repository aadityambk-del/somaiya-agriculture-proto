// data/prices.csv -> src/market.json (small enough to ship inside the page) and a data-quality report
import { readFileSync, writeFileSync } from 'node:fs';
import { PLACES } from '../src/places.js';
const rows = readFileSync(new URL('./prices.csv', import.meta.url), 'utf8').trim().split('\n').slice(1).map(l => l.split(',')), Y0 = 2009, now = new Date(), last = (now.getFullYear() - Y0) * 12 + now.getMonth(); // the running month is left out
const out = {}, report = {};
for (const [id, [district, re]] of Object.entries(PLACES)) {
  const p = Array(last).fill(null), a = Array(last).fill(null); let src = new Set(), odd = 0;
  for (const [d, m, t, price, arr] of rows) if (d === district && re.test(m)) { const i = (+t.slice(0, 4) - Y0) * 12 + +t.slice(5) - 1; if (i < 0 || i >= last) continue; src.add(m); if (price > 0) p[i] = Math.round(price); if (arr > 0) a[i] = Math.round(arr); }
  if (src.size > 1) throw Error(id + ' matches ' + [...src]);
  // a monthly average more than 6 times away from both neighbours is treated as a typing error and left blank
  for (let i = 1; i < p.length - 1; i++) if (p[i] && p[i - 1] && p[i + 1]) { const f = Math.max(p[i] / p[i - 1], p[i - 1] / p[i]), g = Math.max(p[i] / p[i + 1], p[i + 1] / p[i]); if (f > 6 && g > 6) { p[i] = null; odd++; } }
  const have = p.filter(Boolean).length; report[id] = { market: [...src][0], months: have, first: (i => `${Y0 + (i / 12 | 0)}-${i % 12 + 1}`)(p.findIndex(Boolean)), latest: p.at(-1), odd };
  if (have >= 96) out[id] = { y0: Y0, p, ...(a.some(Boolean) ? { a } : {}) };
}
writeFileSync(new URL('../src/market.json', import.meta.url), JSON.stringify({ updated: `${Y0 + ((last - 1) / 12 | 0)}-${String((last - 1) % 12 + 1).padStart(2, 0)}`, markets: out })); console.table(report);
