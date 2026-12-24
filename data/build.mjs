// data/prices.csv -> src/market.json (small enough to ship inside the page) and a data-quality report
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { PLACES } from '../src/places.js';
const Y0 = 2009, now = new Date(), last = (now.getFullYear() - Y0) * 12 + now.getMonth(); // the running month is left out
const LIST = { onion: ['lasalgaon', 'pimpalgaon', 'pune', 'solapur', 'mahuva', 'indore', 'bengaluru', 'kurnool', 'delhi'], potato: ['agra', 'delhi', 'indore', 'pune', 'bengaluru'], garlic: ['mandsaur', 'neemuch', 'indore', 'delhi', 'pune'], apple: ['delhi', 'shimla', 'pune', 'bengaluru', 'amritsar'] };
const report = {};
function build(crop) {
  const f = new URL(crop === 'onion' ? './prices.csv' : `./prices-${crop}.csv`, import.meta.url); if (!existsSync(f)) return {};
  const rows = readFileSync(f, 'utf8').trim().split('\n').slice(1).map(l => l.split(',')), out = {};
  for (const id of LIST[crop]) {
    const [district, re] = PLACES[id], p = Array(last).fill(null), a = Array(last).fill(null), src = new Set(); let odd = 0;
    for (const [d, m, t, price, arr] of rows) if (d === district && re.test(m)) { const i = (+t.slice(0, 4) - Y0) * 12 + +t.slice(5) - 1; if (i < 0 || i >= last) continue; src.add(m); if (price > 0) p[i] = Math.round(price); if (arr > 0) a[i] = Math.round(arr); }
    if (src.size > 1) throw Error(crop + ' ' + id + ' matches ' + [...src]);
    // a monthly average more than 6 times away from both neighbours is treated as a typing error and left blank
    for (let i = 1; i < p.length - 1; i++) if (p[i] && p[i - 1] && p[i + 1]) { const f = Math.max(p[i] / p[i - 1], p[i - 1] / p[i]), g = Math.max(p[i] / p[i + 1], p[i + 1] / p[i]); if (f > 6 && g > 6) { p[i] = null; odd++; } }
    const have = p.filter(Boolean).length; report[crop + ' ' + id] = { market: [...src][0], months: have, first: (i => `${Y0 + (i / 12 | 0)}-${i % 12 + 1}`)(p.findIndex(Boolean)), latest: p.at(-1), odd };
    if (have >= 96) out[id] = { y0: Y0, p, ...(a.some(Boolean) ? { a } : {}) };
  }
  return out;
}
const out = build('onion');
writeFileSync(new URL('../src/market.json', import.meta.url), JSON.stringify({ updated: `${Y0 + ((last - 1) / 12 | 0)}-${String((last - 1) % 12 + 1).padStart(2, 0)}`, markets: out })); writeFileSync(new URL('../src/market-crops.json', import.meta.url), JSON.stringify({ crops: Object.fromEntries(['potato', 'garlic', 'apple'].map(c => [c, build(c)])) })); console.table(report);
