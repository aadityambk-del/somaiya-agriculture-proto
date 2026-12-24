// What the portal works out: how fast each heap is spoiling, one offer from many farmers, and the spreadsheet.
import MK from '../market.json';
import MORE from '../market-crops.json';
import { left, spoilRate } from '../calc.js';
import { CROPS, NAMES } from '../crops.js';
import { outlook } from '../market.js';
import { PLACES } from '../places.js';
export { CROPS, NAMES, outlook };
export const UPDATED = MK.updated, MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), STATUS = ['New', 'Offered', 'Sold'], STEP = ['Not started', 'Applied', 'Approved', 'Not possible'];
export const inr = n => Math.round(n).toLocaleString('en-IN'), money = n => n >= 1e7 ? `₹${(n / 1e7).toFixed(2)} crore` : n >= 1e5 ? `₹${(n / 1e5).toFixed(1)} lakh` : '₹' + inr(n);
const day = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, 0)}-${String(d.getDate()).padStart(2, 0)}`; export const today = (ago = 0) => day(new Date(Date.now() - ago * 864e5));
export const many = { onion: 'Onions', potato: 'Potatoes', garlic: 'Garlic', apple: 'Apples' }, cropOf = l => CROPS[l.crop] ? l.crop : 'onion', marketsOf = c => c === 'onion' ? MK.markets : MORE.crops[c], mk = id => Object.hasOwn(PLACES, id) ? PLACES[id][2].en : 'Not given';
export const newId = () => 'x' + Array.from(crypto.getRandomValues(new Uint8Array(8)), x => x.toString(16).padStart(2, 0)).join('');
const BUYERS = () => [
  { name: 'Blinkit', how: 'Register the group on Seller Hub. Needs GST, bank details and usually an FSSAI licence. Ask if it takes your crop in your city.', url: 'https://seller.blinkit.com/' },
  { name: 'BigBasket', how: 'Buys from farmers at its collection centres. Ask which centre is nearest and what grade it accepts.', url: 'https://www.bigbasket.com/' },
  { name: 'e-NAM', how: 'Government online market. Farmers and farmer groups can register. Free phone 1800 270 0224.', url: 'https://enam.gov.in/web/stakeholders-Involved/farmers' },
  { name: 'ONDC', how: 'Join through a seller app. Compare each app’s fees first.', url: 'https://ondc.org/' },
].map((b, i) => ({ id: 'b' + i, phone: '', step: 'Not started', note: '', ...b }));
export const fresh = () => ({ lots: [], buyers: BUYERS(), group: { name: '', phone: '' } });
const TYPICAL = Object.fromEntries(NAMES.map(c => [c, 1 - left(spoilRate({ bad: 0, n: 0, daysStored: 0, crop: CROPS[c] }).mid, 30, CROPS[c])])); // a heap nobody has checked
export function look(l) {
  const age = Math.max(0, Math.round((Date.parse(today()) - Date.parse(l.date)) / 864e5)), c = cropOf(l), crop = CROPS[c], daysStored = l.months * crop.unit, loss = 1 - left(spoilRate({ bad: l.bad, n: l.n, daysStored, crop }).mid, 30, crop), s = marketsOf(c)[l.market];
  const o = s && outlook(s, { crop, month: new Date().getMonth(), wait: 30, bad: l.bad, n: l.n, daysStored }); return { age, loss, wins: o?.wins, N: o?.N, first: l.n > 0 && loss > TYPICAL[c] };
}
export function offerText(L, group, names) {
  const sum = (a, f) => a.reduce((x, l) => x + f(l), 0), q = l => l.q, c = L.filter(l => l.n), kinds = NAMES.filter(k => L.some(l => cropOf(l) === k)), one = kinds.length === 1, of = k => L.filter(l => cropOf(l) === k);
  return [...kinds.map(k => `${many[k]} for sale: ${inr(sum(of(k), q))} quintals (${(sum(of(k), q) / 10).toFixed(1)} tonnes)`), group.name && `From: ${group.name}`, `Farmers: ${new Set(L.map(l => l.phone)).size}`, `Near: ${[...new Set(L.map(l => mk(l.market)))].join(', ')}`,
    ...kinds.map(k => `Average price wanted${one ? '' : ', ' + k}: ₹${inr(sum(of(k), l => l.q * l.price) / sum(of(k), q))} per quintal`), c.length ? `Farmers’ own check: ${sum(c, l => l.bad)} bad out of ${sum(c, l => l.n)} checked, from ${c.length} of ${L.length} heaps` : 'Quality: not checked yet', '',
    ...L.map((l, i) => `${i + 1}. ${names ? l.name : 'Farmer ' + (i + 1)}, ${l.village}: ${one ? '' : many[cropOf(l)].toLowerCase() + ', '}${inr(l.q)} quintals at ₹${inr(l.price)}`), '', group.phone && `Contact: +91 ${group.phone}`].filter(x => x || x === '').join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
const cell = v => { v = String(v); if (/^[=+\-@\t]/.test(v)) v = "'" + v; return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; }; // stops a name from running as a formula
export const sheet = L => '\ufeff' + [['Date', 'Farmer', 'Village', 'Mobile', 'Crop', 'Market', 'Quintals', 'Price wanted (₹ per quintal)', 'Bad ones', 'Number checked', 'Days stored', 'Status'], ...L.map(l => { const c = cropOf(l); return [l.date, l.name, l.village, l.phone, c[0].toUpperCase() + c.slice(1), mk(l.market), l.q, l.price, l.n ? l.bad : '', l.n || '', l.n ? l.months * CROPS[c].unit : '', l.status]; })].map(r => r.map(cell).join(',')).join('\r\n');
// made-up farmers, never saved
export const sampleDb = () => ({ ...fresh(), group: { name: 'Sample farmer group', phone: '' }, lots: [['A', 'Niphad', 'lasalgaon', 60, 3900, 1, 20, 3, 0], ['B', 'Yeola', 'lasalgaon', 35, 3700, 6, 20, 5, 1], ['C', 'Saykheda', 'pimpalgaon', 120, 3850, 2, 40, 2, 2], ['D', 'Chakan', 'pune', 45, 2900, 0, 0, 0, 3], ['E', 'Barshi', 'solapur', 80, 2800, 4, 20, 2, 4], ['F', 'Taleja', 'mahuva', 150, 2450, 1, 40, 1, 6], ['G', 'Etmadpur', 'agra', 200, 0, 3, 20, 2, 1, 'potato'], ['H', 'Malhargarh', 'mandsaur', 40, 0, 1, 20, 4, 2, 'garlic'], ['I', 'Theog', 'shimla', 70, 0, 4, 20, 3, 3, 'apple']].map(([name, village, market, q, price, bad, n, months, ago, crop = 'onion'], i) => ({ id: newId(), crop, name: 'Sample farmer ' + name, village, market, q, price: price || Math.round((marketsOf(crop)[market]?.p.findLast(Boolean) || 2000) / 50) * 50, bad, n, months, phone: '900000000' + i, date: today(ago), status: i === 5 ? 'Offered' : 'New' })) });
