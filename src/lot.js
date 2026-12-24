import { isCrop } from './crops.js';
// One lot for sale. The farmer's page writes it as a message; the admin portal reads it back.
export const phone10 = s => { const d = String(s).replace(/\D/g, '').replace(/^(0|91)(?=\d{10}$)/, ''); return /^[6-9]\d{9}$/.test(d) ? d : ''; };
const plain = (s, n = 60) => String(s).replace(/[|\r\n\u0000-\u001f\u200e\u200f\u202a-\u202e\u2066-\u2069]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const F = ['name', 'village', 'phone', 'market', 'q', 'price', 'bad', 'n', 'months', 'date', 'crop'];
export const lotCode = l => 'SAMAY1|' + F.map(k => plain(k === 'crop' ? l.crop || 'onion' : l[k])).join('|');
const int = (v, lo, hi) => { const x = Number(v); return /^\d+$/.test(v) && x >= lo && x <= hi ? x : null; };
export function readLots(text) { // many messages can be pasted at once; anything damaged is reported, never guessed
  const lots = []; let broken = 0;
  for (const line of String(text).split(/\r?\n/)) {
    const i = line.search(/(SAMAY|PARAT)1\|/); if (i < 0) continue; const v = line.slice(i + 7).split('|').map(x => x.trim()); if (v.length === F.length - 1) v.push('onion'); if (v.length !== F.length) { // messages from before other crops were added
      broken++; continue; }
    const l = Object.fromEntries(F.map((k, j) => [k, v[j]])); l.name = plain(l.name); l.village = plain(l.village); l.phone = phone10(l.phone);
    l.q = int(l.q, 1, 100000); l.price = int(l.price, 1, 100000); l.n = int(l.n, 0, 2000); l.bad = int(l.bad, 0, l.n ?? 0); l.months = int(l.months, 0, 12);
    if (l.n > 0 && l.n < 20 || !l.name || !l.phone || [l.q, l.price, l.n, l.bad, l.months].includes(null) || !/^[a-z]{0,20}$/.test(l.market) || !/^20\d\d-[01]\d-[0-3]\d$/.test(l.date) || isNaN(Date.parse(l.date)) || !isCrop(l.crop)) broken++; else lots.push(l);
  }
  return { lots, broken };
}
export const sameLot = (a, b) => a.phone === b.phone && a.date === b.date && a.q === b.q && (a.crop || 'onion') === (b.crop || 'onion');
