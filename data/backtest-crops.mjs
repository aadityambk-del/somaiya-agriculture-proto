// The same walk-forward test for potato, garlic and apple, in the months each is really kept, with each crop's own trial losses.
import { readFileSync, writeFileSync } from 'node:fs';
import { odds, years, ratio, similar, idx } from '../src/market.js'; import { left, spoilRate } from '../src/calc.js'; import { CROPS } from '../src/crops.js'; import { score, boot } from './backtest.mjs';
const { crops } = JSON.parse(readFileSync(new URL('../src/market-crops.json', import.meta.url))), PLAN = { potato: { months: [2, 3, 4], waits: [30, 60, 90] }, garlic: { months: [3, 4, 5, 6, 7, 8, 9], waits: [30, 60, 90] }, apple: { months: [7, 8, 9, 10], waits: [30] } }, out = {};
for (const [crop, { months, waits }] of Object.entries(PLAN)) {
  const c = CROPS[crop], rate = spoilRate({ bad: 2, n: 20, daysStored: 2 * c.unit, crop: c }).mid, rows = [];
  for (const [id, s] of Object.entries(crops[crop])) for (let y = 2016; y <= 2026; y++) for (const m of months) for (const w of waits) {
    const i = idx(s, y, m), real = ratio(s, i, w), k = left(rate, w, c); if (!real) continue; const past = years(s, m, w, i + 1).map(o => o.r * k); if (past.length < 5) continue; // only years already complete by then
    const chance = odds(similar(s, { month: m, wait: w, before: i + 1 }), k).p, got = real * k; rows.push({ id, y, m, w, chance, got, won: +(got > 1), wait: chance >= .5, lo: [...past].sort((a, b) => a - b), n: past.length });
  }
  if (!rows.length) continue; const s = score(rows); out[crop] = { n: s.n, markets: Object.keys(crops[crop]).length, right: s.right, base: s.base, brier: s.brier, sell: 100, wait: s.alwaysWait, parat: s.parat, worstWait: s.worstWait, worstParat: s.worstParat, waited: rows.filter(r => r.wait).length / rows.length, gain: boot(rows, x => score(x).parat - 100, 400) };
}
writeFileSync(new URL('./backtest-crops.json', import.meta.url), JSON.stringify(out, null, 1)); console.table(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, Object.fromEntries(Object.entries(v).map(([a, b]) => [a, Array.isArray(b) ? b.map(x => x.toFixed(1)).join(' to ') : +(+b).toFixed(3)]))])));
