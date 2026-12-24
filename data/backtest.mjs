// Walk-forward test: for every month since 2016, decide using only the years before it, then see what really happened.
import { readFileSync, writeFileSync } from 'node:fs';
import { odds, years, ratio, similar, idx } from '../src/market.js';
import { left, spoilRate } from '../src/calc.js';
const MK = JSON.parse(readFileSync(new URL('../src/market.json', import.meta.url))), SAMPLE = { bad: 2, n: 20, daysStored: 60 }, keepR = spoilRate(SAMPLE).mid;
const SEASON = [3, 4, 5, 6, 7, 8, 9]; // April to October: when rabi onions sit in stores
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
export function run({ waits = [30, 60, 90], keepOf = w => left(keepR, w), cut = .5, from = 2016 } = {}) {
  const rows = [];
  for (const [id, s] of Object.entries(MK.markets)) for (let y = from; y <= 2026; y++) for (const m of SEASON) for (const w of waits) {
    const i = idx(s, y, m), real = ratio(s, i, w); if (!real) continue;
    const past = years(s, m, w, i + 1).map(o => o.r * keepOf(w)); if (past.length < 5) continue;   // only records complete by month i
    const chance = odds(similar(s, { month: m, wait: w, before: i + 1 }), keepOf(w)).p, got = real * keepOf(w); rows.push({ id, y, m, w, chance, got, won: got > 1 ? 1 : 0, wait: chance >= cut, lo: [...past].sort((a, b) => a - b), n: past.length });
  }
  return rows;
}
const q = (s, p) => { const h = (s.length - 1) * p, l = Math.floor(h); return s[l] + (s[Math.min(l + 1, s.length - 1)] - s[l]) * (h - l); };
export function score(r) {
  const base = mean(r.map(x => x.won)), brier = mean(r.map(x => (x.chance - x.won) ** 2)), pol = f => mean(r.map(x => f(x) ? x.got : 1)) * 100, p10 = f => q(r.map(x => f(x) ? x.got : 1).sort((a, b) => a - b), .1) * 100;
  return { n: r.length, right: mean(r.map(x => +(x.wait === !!x.won))), base, brier, brierBase: base * (1 - base), sellNow: 100, alwaysWait: pol(() => 1), parat: pol(x => x.wait), half: pol(() => 0) / 2 + pol(() => 1) / 2, worstWait: p10(() => 1), worstParat: p10(x => x.wait), cover: mean(r.map(x => +(x.got >= q(x.lo, .1) && x.got <= q(x.lo, .9)))) };
}
// uncertainty: whole years are resampled, because all markets move together inside a year
export function boot(r, f, B = 2000) { const ys = [...new Set(r.map(x => x.y))], by = Object.fromEntries(ys.map(y => [y, r.filter(x => x.y === y)])); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; const v = Array.from({ length: B }, () => f(ys.flatMap(() => by[ys[Math.floor(rnd() * ys.length)]]))).sort((a, b) => a - b); return [q(v, .1), q(v, .9)]; }
if (import.meta.url === `file://${encodeURI(process.argv[1])}`) {
  const r = run(), all = score(r), out = { all, ci: { gainVsSell: boot(r, x => score(x).parat - 100, 400), gainVsWait: boot(r, x => { const s = score(x); return s.parat - s.alwaysWait; }, 400) }, byWait: {}, byMarket: {}, byYear: {}, calib: [] };
  for (const w of [30, 60, 90]) out.byWait[w] = score(r.filter(x => x.w === w)); for (const id in MK.markets) { const z = r.filter(x => x.id === id); if (z.length) out.byMarket[id] = score(z); }
  for (let y = 2016; y <= 2026; y++) { const z = r.filter(x => x.y === y); if (z.length) out.byYear[y] = score(z); }
  for (const [a, b] of [[0, .3], [.3, .45], [.45, .6], [.6, .75], [.75, 1.01]]) { const z = r.filter(x => x.chance >= a && x.chance < b); if (z.length) out.calib.push({ a, b, n: z.length, said: mean(z.map(x => x.chance)), was: mean(z.map(x => x.won)) }); }
  // same test with the gentler month-by-month losses farmers reported (Joshi et al. 2025, Table 6)
  const SURVEY = { 30: .95, 60: .92, 90: .88 }; out.survey = score(run({ keepOf: w => SURVEY[w] }));
  writeFileSync(new URL('./backtest.json', import.meta.url), JSON.stringify(out, null, 1)); const f = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, +v.toFixed(3)]));
  console.log('all', f(all), out.ci); for (const k of ['byWait', 'byMarket', 'byYear']) console.table(Object.fromEntries(Object.entries(out[k]).map(([a, b]) => [a, f(b)]))); console.table(out.calib); console.log('survey losses', f(out.survey));
}
