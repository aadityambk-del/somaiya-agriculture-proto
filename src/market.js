// What the market did in past years, joined to this farmer's own spoilage. Counts history; does not predict a price.
import { left, spoilRate } from './calc.js';
const at = (s, i) => (i >= 0 && i < s.p.length ? s.p[i] : null);
export const idx = (s, y, m) => (y - s.y0) * 12 + m;                 // m is 0 to 11
// price 'wait' days after the middle of month i, as a multiple of month i (straight line between monthly averages)
export function ratio(s, i, wait) {
  const f = wait / 30.44, a = Math.floor(f), k = f - a, p0 = at(s, i), p1 = at(s, i + a), p2 = k > 1e-6 ? at(s, i + a + 1) : p1;
  return p0 && p1 && p2 ? (p1 * (1 - k) + p2 * k) / p0 : null;
}
// every past year with a complete record, for the same calendar month. `before` stops the back-test from seeing the future.
export function years(s, month, wait, before = Infinity) {
  const out = [];
  for (let i = month; i < s.p.length; i += 12) { if (i + Math.ceil(wait / 30.44) >= before) break; const r = ratio(s, i, wait); if (r) out.push({ y: s.y0 + (i - month) / 12, r }); }
  return out;
}
export const quant = (a, q) => { const s = [...a].sort((x, y) => x - y), h = (s.length - 1) * q, l = Math.floor(h); return s.length ? s[l] + (s[Math.min(l + 1, s.length - 1)] - s[l]) * (h - l) : NaN; };
// 80% range for a share seen k times in n (Wilson score interval)
export function wilson(k, n, z = 1.2816) { const p = k / n, d = 1 + z * z / n, c = p + z * z / (2 * n), w = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return [Math.max(0, (c - w) / d), Math.min(1, (c + w) / d)]; }
// For each past year: rupees left after waiting, for every ₹100 of onions sold today
export function outlook(s, { month, wait, bad = 0, n = 0, daysStored = 0, cost = 0, before, crop }) {
  const keep = left(spoilRate({ bad, n, daysStored, crop }).mid, wait, crop), ys = years(s, month, wait, before).map(o => ({ ...o, v: o.r * keep * 100 - cost }));
  const wins = ys.filter(o => o.v > 100).length, v = ys.map(o => o.v), N = ys.length;
  return { ys, N, wins, keep, chance: N ? (wins + 1) / (N + 2) : .5, range: N ? wilson(wins, N) : [0, 1], low: quant(v, .1), mid: quant(v, .5), high: quant(v, .9) };
}
// usual price by month ahead, as multiples of today's price
export const path = (s, month, ahead = 4) => Array.from({ length: ahead * 2 + 1 }, (_, i) => { const d = i * 15.22, r = years(s, month, d).map(o => o.r); return { d, lo: quant(r, .1), mid: quant(r, .5), hi: quant(r, .9) }; });
