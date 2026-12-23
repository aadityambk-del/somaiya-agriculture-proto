// "What happened in past years?": one onion per year, and how the price moved from this month.
import MK from './market.json';
import { outlook, path, quant, years } from './market.js';
import { left, spoilRate } from './calc.js';
import { placeName } from './places.js';
export const MARKETS = Object.keys(MK.markets);
export const latest = id => { const s = MK.markets[id]; let i = s.p.length - 1; while (!s.p[i]) i--; return { price: s.p[i], y: s.y0 + (i / 12 | 0), m: i % 12 }; };
const LOC = { kok: 'mr-IN', mai: 'hi-IN' };
// browsers have no month names for these four
const OWN = {
  pa: 'ਜਨਵਰੀ ਫ਼ਰਵਰੀ ਮਾਰਚ ਅਪ੍ਰੈਲ ਮਈ ਜੂਨ ਜੁਲਾਈ ਅਗਸਤ ਸਤੰਬਰ ਅਕਤੂਬਰ ਨਵੰਬਰ ਦਸੰਬਰ', ne: 'जनवरी फेब्रुअरी मार्च अप्रिल मे जुन जुलाई अगस्ट सेप्टेम्बर अक्टोबर नोभेम्बर डिसेम्बर',
  or: 'ଜାନୁଆରୀ ଫେବୃଆରୀ ମାର୍ଚ୍ଚ ଅପ୍ରେଲ ମଇ ଜୁନ ଜୁଲାଇ ଅଗଷ୍ଟ ସେପ୍ଟେମ୍ବର ଅକ୍ଟୋବର ନଭେମ୍ବର ଡିସେମ୍ବର', as: 'জানুৱাৰী ফেব্ৰুৱাৰী মাৰ্চ এপ্ৰিল মে\' জুন জুলাই আগষ্ট ছেপ্টেম্বৰ অক্টোবৰ নৱেম্বৰ ডিচেম্বৰ' };
export const monthName = (lang, m, style = 'long') => OWN[lang] ? OWN[lang].split(' ')[m] : new Intl.DateTimeFormat((LOC[lang] || lang + '-IN') + '-u-nu-latn-ca-gregory', { month: style }).format(new Date(2024, m, 15));
export function createPast($, { t, inr, state, lang, usePrice }) {
  const els = { market: $('#market'), month: $('#month'), paid: $('#paid'), yard: $('#yard'), yr: $('#yrnote'), off: $('#official'), fig: $('#path'), out: $('#pathnote'), money: $('#cases'), tab: $('#yeartable') };
  const me = { id: MARKETS[0], m: new Date().getMonth(), pick: null }; let ds = [];
  els.market.addEventListener('change', () => { me.id = els.market.value; me.pick = null; usePrice(latest(me.id).price); });
  els.month.addEventListener('change', () => { me.m = +els.month.value; me.pick = null; usePrice(state().price); });
  $('#usep').addEventListener('click', () => usePrice(latest(me.id).price));
  els.yard.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { me.pick = +b.dataset.y; draw(); } });
  function names() {
    els.market.innerHTML = MARKETS.map(id => `<option value="${id}">${placeName(id, lang())}</option>`).join(''); els.market.value = me.id;
    els.month.innerHTML = Array.from({ length: 12 }, (_, m) => `<option value="${m}">${monthName(lang(), m)}</option>`).join(''); els.month.value = me.m;
  }
  function draw() {
    const s = MK.markets[me.id], { bad, n, daysStored, wait, price, good } = state(), o = outlook(s, { month: me.m, wait, bad, n, daysStored }), L = latest(me.id);
    els.paid.textContent = t('paid', { d: wait, k: o.wins, n: o.N }); els.off.textContent = t('official', { m: `${monthName(lang(), L.m)} ${L.y}`, p: inr(L.price) }); $('#usep').hidden = Math.abs(price - L.price) < 26;
    if (!o.ys.some(x => x.y === me.pick)) me.pick = o.ys.at(-1)?.y;
    // the ground is ₹100: what the same onions fetch today. The scale is linear on both sides.
    const top = Math.max(80, ...o.ys.map(x => x.v - 100)), low = Math.max(45, ...o.ys.map(x => 100 - x.v)), H = top + low; els.yard.style.setProperty('--g', top / H); els.yard.style.setProperty('--n', o.N);
    const had = els.yard.children.length === o.N; const html = x => { const up = x.v > 100, h = Math.abs(x.v - 100) / H; return [up, h]; };
    if (!had) els.yard.innerHTML = o.ys.map((x, i) => `<button><i></i><span class="bulb" aria-hidden="true"><img src="img/on${i % 4}.webp" alt="" draggable="false"><img class="bad" src="img/on${i % 4}b.webp" alt="" draggable="false"></span><b></b></button>`).join('');
    o.ys.forEach((x, i) => { const b = els.yard.children[i], [up, h] = html(x); b.dataset.y = x.y; b.className = up ? 'up' : 'dn'; b.style.setProperty('--h', h.toFixed(4)); b.lastChild.textContent = `’${String(x.y).slice(2)}`; b.setAttribute('aria-pressed', x.y === me.pick); b.setAttribute('aria-label', t('yr', { y: x.y, p: Math.round(x.v) })); });
    const p = o.ys.find(x => x.y === me.pick); els.yr.textContent = p ? t('yr', { y: p.y, p: inr(p.v) }) : ''; els.yr.dataset.up = p && p.v > 100;
    els.tab.innerHTML = o.ys.map(x => `<li>${t('yr', { y: x.y, p: Math.round(x.v) })}</li>`).join('');
    // money in a bad, middle and good year
    const now = good * price, rows = [['now', now], ['bady', o.low / 100 * now], ['midyr', o.mid / 100 * now], ['goody', o.high / 100 * now]], mx = Math.max(...rows.map(r => r[1]));
    if (!els.money.children.length) els.money.innerHTML = rows.map(() => '<div><dt></dt><dd></dd><i></i></div>').join('');
    rows.forEach(([k, v], i) => { const d = els.money.children[i]; d.children[0].textContent = t(k); d.children[1].textContent = '₹' + inr(Math.round(v / 100) * 100); d.children[2].style.cssText = `--p:${v / mx}`; });
    fan(s, price, spoilRate({ bad, n, daysStored }).mid);
  }
  // the middle past year at this market, month and wait: the starting value for the price the farmer expects
  const middle = (price, wait) => quant(years(MK.markets[me.id], me.m, wait).map(o => o.r), .5) * price;
  const W = 640, H = 340, LX = 80, X = d => LX + d / 121.76 * (W - LX - 16); let Y;
  function fan(s, price, rate) {
    ds = path(s, me.m).map(q => ({ d: q.d, lo: q.lo * price, mid: q.mid * price, hi: q.hi * price, need: price / left(rate, q.d) }));
    const max = Math.max(...ds.map(q => Math.max(q.hi, q.need))) * 1.06, step = [100, 200, 500, 1000, 2000, 5000, 10000].find(k => max / k <= 5) || 20000; Y = v => H - 42 - v / max * (H - 56);
    const P = k => ds.map(q => `${X(q.d).toFixed(1)} ${Y(q[k]).toFixed(1)}`), ticks = []; for (let v = 0; v <= max; v += step) ticks.push(v);
    els.fig.innerHTML = ticks.map(v => `<line class="gr" x1="${LX}" x2="${W - 16}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${LX - 8}" y="${Y(v) + 6}" text-anchor="end">${inr(v)}</text>`).join('') + [0, 1, 2, 3, 4].map(i => `<text x="${X(i * 30.44)}" y="${H - 8}" text-anchor="${i === 4 ? 'end' : 'middle'}">${monthName(lang(), (me.m + i) % 12, 'short')}</text>`).join('') + `<path class="bd" d="M${P('lo').join('L')}L${P('hi').reverse().join('L')}Z"/><path class="nd" d="M${P('need').join('L')}"/><path class="md" d="M${P('mid').join('L')}"/><g class="cur"><line y1="10" y2="${H - 42}"/><circle r="7"/></g>`;
    point(Math.max(1, Math.min(8, Math.round(state().wait / 15.22))));
  }
  function point(i) { const q = ds[i], g = els.fig.querySelector('.cur'); g.setAttribute('transform', `translate(${X(q.d)} 0)`); g.lastChild.setAttribute('cy', Y(q.mid)); els.out.innerHTML = [['mdk', 'midyr', '₹' + inr(q.mid)], ['bdk', 'most', `₹${inr(q.lo)} – ₹${inr(q.hi)}`], ['ndk', 'needp', '₹' + inr(q.need)]].map(([c, k, v]) => `<li class="${c}"><span>${t(k)}</span><b dir="ltr">${v}</b></li>`).join(''); els.fig.dataset.i = i; }
  const at = e => { const r = els.fig.getBoundingClientRect(); point(Math.max(0, Math.min(8, Math.round(((e.clientX - r.left) / r.width * W - LX) / (W - LX - 16) * 8)))); };
  els.fig.addEventListener('pointermove', at); els.fig.addEventListener('pointerdown', at);
  els.fig.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); point(Math.max(0, Math.min(8, +els.fig.dataset.i + k))); } });
  return { market: () => me.id, names, draw, middle, text: () => els.paid.textContent, me };
}
