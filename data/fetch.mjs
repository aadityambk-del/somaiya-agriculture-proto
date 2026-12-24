// Monthly wholesale prices from Agmarknet, Government of India. One polite request at a time.
//   node data/fetch.mjs            onion; add potato, garlic or apple for another crop
//                                  uses saved reports in data/raw, fetches the rest
//   node data/fetch.mjs --fresh    keeps data/prices.csv and fetches only the current year
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
const API = 'https://api.agmarknet.gov.in/v1/price-trend/', CROP = process.argv.slice(2).find(a => !a.startsWith('-')) || 'onion', FROM = 2010, OUT = new URL(CROP === 'onion' ? './prices.csv' : `./prices-${CROP}.csv`, import.meta.url), RAW = new URL('./raw/', import.meta.url);
const ALL = {
  onion: [23, [[20, 'Nashik', 'prices'], [20, 'Pune', 'prices'], [20, 'Solapur', 'prices'], [19, 'Indore', 'prices'], [16, 'Bengaluru', 'prices'], [11, 'Bhavnagar', 'prices'], [25, 'Delhi', 'prices'], [2, 'Kurnool', 'prices']]],
  potato: [24, [[34, 'Agra', 'prices'], [25, 'Delhi', 'prices'], [19, 'Indore', 'prices'], [20, 'Pune', 'prices'], [16, 'Bengaluru', 'prices']]],
  garlic: [25, [[19, 'Mandsaur', 'prices'], [19, 'Neemuch', 'prices'], [19, 'Indore', 'prices'], [25, 'Delhi', 'prices'], [20, 'Pune', 'prices']]],
  apple: [17, [[25, 'Delhi', 'prices'], [13, 'Shimla', 'prices'], [20, 'Pune', 'prices'], [16, 'Bengaluru', 'prices'], [28, 'Amritsar', 'prices']]],
}, [CODE, WANT] = ALL[CROP], PRE = CROP === 'onion' ? '' : CROP + '_';
const M = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'], wait = ms => new Promise(f => setTimeout(f, ms));
const now = new Date(), fresh = process.argv.includes('--fresh'), dead = Date.now() + 25 * 6e4; mkdirSync(RAW, { recursive: true }); let pause = 450, asked = 0; const missing = [];
async function get(u, name, cur) {
  const f = new URL(name + '.json', RAW); if (existsSync(f) && !(fresh && cur)) return JSON.parse(readFileSync(f));
  for (let k = 0; k < 6 && Date.now() < dead; k++) { try { await wait(pause); asked++; const r = await fetch(API + u, { headers: { 'User-Agent': 'onion-price-study/1.0' }, signal: AbortSignal.timeout(40000) }); if (r.ok) { const j = await r.json(); writeFileSync(f, JSON.stringify(j)); return j; } if (r.status === 429) { pause = Math.min(1500, pause * 1.3); await wait(1000 * (+r.headers.get('retry-after') || 12)); } else await wait(3000); } catch { await wait(4000); } }
  missing.push(name); return {};
}
const all = new Map(), clash = [];
if (fresh && existsSync(OUT)) for (const l of readFileSync(OUT, 'utf8').trim().split('\n').slice(1)) { const [d, k, t, p, a] = l.split(','); all.set([d, k, t].join(), { prices: p && +p, arrivals: a && +a }); }
for (const [s, name, kind] of WANT) {
  const d = ((await get(`district-filter?commodity=${CODE}&state=${s}`, `${PRE}state_${s}`)).data || []).find(d => d.district_name.trim().startsWith(name)); if (!d) { console.log('no district', name); continue; }
  for (let y = fresh ? now.getFullYear() : FROM; y <= now.getFullYear(); y++) for (let m = 2; m <= 12; m += 2) {
    const r = await get(`wholesale-${kind}-monthly?report_mode=Marketwise&commodity=${CODE}&year=${y}&month=${m}&state=${s}&district=${d.district_id}`, `${PRE}${kind}_${d.district_id}_${y}_${m}`, y === now.getFullYear());
    for (const row of r.rows || []) for (const k in row) { const g = k.match(/^(prices|arrivals)_(\w+)_(\d{4})$/); if (!g || row[k] == null) continue;
      const key = [name, row.market.trim().replace(/,/g, ' '), `${g[3]}-${String(M.indexOf(g[2]) + 1).padStart(2, 0)}`].join(), o = all.get(key) || {}; if (o[g[1]] && Math.abs(o[g[1]] - row[k]) > .02) clash.push(key); o[g[1]] = row[k]; all.set(key, o); } }
  writeFileSync(OUT, 'district,market,month,price_rs_q,arrivals_t\n' + [...all].sort((a, b) => a[0] < b[0] ? -1 : 1).map(([k, o]) => `${k},${o.prices ?? ''},${o.arrivals ?? ''}`).join('\n') + '\n');
  console.log(name, kind, 'done;', asked, 'requests,', missing.length, 'missing, pause', Math.round(pause));
}
console.log(all.size, 'market-months;', clash.length, 'conflicts', clash.slice(0, 5), 'missing', missing);
