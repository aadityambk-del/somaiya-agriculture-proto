import assert from 'node:assert'; import { readFileSync } from 'node:fs';
import { ratio, years, outlook, quant, wilson, idx } from './src/market.js'; import { PLACES, placeName } from './src/places.js'; import { left, spoilRate, decide } from './src/calc.js';
const s = { y0: 2010, p: Array.from({ length: 60 }, (_, i) => 1000 + (i % 12) * 100) }, near = (a, b, m) => assert(Math.abs(a - b) < 1e-3, `${m}: ${a} ${b}`);
near(ratio(s, 0, 30.44), 1.1, 'one month'); near(ratio(s, 0, 15.22), 1.05, 'half a month'); assert.equal(ratio({ y0: 2010, p: [100, null, 100] }, 0, 30), null, 'a missing month is never filled in'); assert.equal(ratio(s, 59, 30), null, 'no peeking past the end');
assert.equal(years(s, 0, 60).length, 5); assert.deepEqual(years(s, 0, 60, idx(s, 2012, 0) + 1).map(o => o.y), [2010, 2011], 'the back-test only sees finished years');
near(quant([1, 2, 3, 4], .5), 2.5, 'middle'); const [a, b] = wilson(5, 10); assert(a < .5 && b > .5 && a > 0 && b < 1);
const o = outlook(s, { month: 0, wait: 90, bad: 0, n: 0 }), worse = outlook(s, { month: 0, wait: 90, bad: 10, n: 20, daysStored: 60 }); assert(worse.mid < o.mid, 'a rotting heap earns less from the same market');
const MK = JSON.parse(readFileSync('src/market.json')), csv = readFileSync('data/prices.csv', 'utf8').split('\n'); let checked = 0;
for (const [id, m] of Object.entries(MK.markets)) { // the page and the source file must agree
  const [d, re] = PLACES[id]; for (const l of csv) { const [dd, mk, t, p] = l.split(','); if (dd !== d || !re.test(mk) || !p) continue; const v = m.p[idx(m, +t.slice(0, 4), +t.slice(5) - 1)]; if (v != null) { assert.equal(v, Math.round(p)); checked++; } }
  for (const lang of 'en hi mr gu pa bn as or ta te kn ml ur ne kok mai'.split(' ')) assert(placeName(id, lang), id + lang);
  // the history sentence and the price needed are the same rule seen from two sides
  for (const w of [15, 30, 75]) { const k = { bad: 3, n: 20, daysStored: 60 }, x = outlook(m, { month: 5, wait: w, ...k }), need = decide({ ...k, price: 1000, quintals: 1, wait: w, expected: 1000 }).need / 1000; assert.equal(x.wins, x.ys.filter(q => q.r > need).length); }
}
assert(checked > 300); console.log('market ok:', Object.keys(MK.markets).length, 'markets,', checked, 'prices match the source file');
// the published page and README must carry the latest test results
const BT = JSON.parse(readFileSync('data/backtest.json')), gov = readFileSync('site/government.html', 'utf8'), md = readFileSync('README.md', 'utf8'), num = BT.all.n.toLocaleString('en-IN') + ' past decisions';
assert(gov.includes(num) && md.includes(num), 'run npm run build: the page or README is older than the data'); console.log('page and README match the results:', num);

// chance from past seasons: later months must stay unseen, and more agreement means a narrower range
{ const { similar, odds, wquant } = await import('./src/market.js'), f = { y0: 2000, p: Array.from({ length: 240 }, (_, i) => 100 + i) }, all = similar(f, { month: 3, wait: 60 }), cut = similar(f, { month: 3, wait: 60, before: 120 });
  assert(cut.length < all.length && cut.every(o => o.y < 2010), 'only finished seasons count'); assert(Math.max(...all.map(o => o.w)) === 1 && all.some(o => o.w < 1), 'the same month counts most');
  const a = odds(all, 1), c = odds(cut, 1); assert(a.p > c.p && a.hi - a.lo < c.hi - c.lo && a.lo < a.p && a.hi > a.p, 'more seasons, tighter range'); assert(odds([], 1).p === .5, 'nothing known means even odds'); assert(wquant([{ r: 1, w: 1 }, { r: 2, w: 5 }, { r: 3, w: 1 }], .5) === 2); console.log('chance ok'); }
