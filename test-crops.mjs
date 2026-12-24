// Potato, garlic and apple: losses follow their trials, prices match the source files, messages carry the crop, pages carry the latest results.
import assert from 'node:assert'; import { readFileSync } from 'node:fs';
import { CROPS, NAMES } from './src/crops.js'; import { left, spoilRate, decide } from './src/calc.js'; import { outlook, idx } from './src/market.js'; import { PLACES, placeName } from './src/places.js'; import { readLots } from './src/lot.js';
const { crops } = JSON.parse(readFileSync('src/market-crops.json')); let n = 0;
for (const c of NAMES.filter(c => c !== 'onion')) {
  const C = CROPS[c], none = { bad: 0, n: 0, daysStored: 0, crop: C }, r = spoilRate(none).mid, rot = 1 - Math.exp(-r * C.days), all = 1 - left(r, C.days, C);
  assert(rot > C.bad * .6 && rot < C.bad * 1.05, `${c}: with no sample, rot follows the trial (${rot.toFixed(3)} against ${C.bad})`); assert(all < C.bad + C.dry && all > C.bad * .9, c + ' total');
  assert(left(r, C.max, C) > .4 && left(r, 0, C) === 1);
  const b = { bad: 2, n: 20, daysStored: C.unit * 2, price: 1000, quintals: 10, wait: Math.min(30, C.max), expected: 1000, crop: C };
  assert.equal(decide(b).verdict, 'sell'); assert(decide({ ...b, bad: 8 }).need > decide(b).need); assert(decide({ ...b, wait: C.max }).need > decide({ ...b, wait: 10 }).need);
  const csv = readFileSync(`data/prices-${c}.csv`, 'utf8').split('\n'); assert(Object.keys(crops[c]).length >= 3, c + ' has markets');
  for (const [id, m] of Object.entries(crops[c])) {
    const [d, re] = PLACES[id]; for (const l of csv) { const [dd, mk, t, p] = l.split(','); if (dd !== d || !re.test(mk) || !(p > 0)) continue; const v = m.p[idx(m, +t.slice(0, 4), +t.slice(5) - 1)]; if (v != null) { assert.equal(v, Math.round(p)); n++; } }
    for (const lang of 'en hi mr gu pa bn as or ta te kn ml ur ne kok mai'.split(' ')) assert(placeName(id, lang), id + lang);
    const o = outlook(m, { ...none, month: 3, wait: 30 }); assert(o.N >= 5 && o.wins <= o.N, c + id);
  }
}
// an old message has no crop and means onion; a new one carries it; an unknown crop is refused
const old = 'PARAT1|Asha|Niphad|9876543210|lasalgaon|10|2000|1|20|2|2026-12-01';
assert.equal(readLots(old).lots[0].crop, 'onion'); assert.equal(readLots(old + '|garlic').lots[0].crop, 'garlic'); assert.equal(readLots(old + '|mango').lots.length, 0);
const BT = JSON.parse(readFileSync('data/backtest-crops.json')), pr = readFileSync('site/project.html', 'utf8'), md = readFileSync('README.md', 'utf8');
for (const [c, x] of Object.entries(BT)) assert(pr.includes(x.n.toLocaleString('en-IN')) && md.includes(`${x.n.toLocaleString('en-IN')} | ₹${Math.round(x.wait)}`), 'run npm run build: ' + c);
console.log('crops ok:', Object.keys(BT).join(', ') + ',', n, 'prices match the source files');
