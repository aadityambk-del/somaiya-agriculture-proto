// "What happened in past years?": one onion per year, and how the price moved from this month.
import { useRef, useState } from 'react';
import { left, spoilRate } from '../calc.js';
import { CROPS } from '../crops.js';
import { outlook, path } from '../market.js';
import { marketsOf, monthName } from '../markets.js';
import { placeName } from '../places.js';
import { daysStored, official, sample, setMarket, setMonth, usePrice } from './actions.js';
import { Head, Listen } from './parts.jsx';
import { set, useSlow } from './store.js';
import { inr, pre, useT } from './text.js';
const W = 640, H = 340, LX = 80;
function Yard({ s, o, t, pick }) { // the ground is ₹100: what the same stock fetches today. The scale is linear on both sides
  const top = Math.max(80, ...o.ys.map(x => x.v - 100)), low = Math.max(45, ...o.ys.map(x => 100 - x.v)), all = top + low;
  return <div className="yard" id="yard" style={{ '--g': top / all, '--n': o.N }}>{o.ys.map((x, i) => <button key={`${s.crop}${o.N}-${i}`} className={x.v > 100 ? 'up' : 'dn'} data-y={x.y} aria-pressed={x.y === pick} aria-label={t('yr', { y: x.y, p: Math.round(x.v) })} style={{ '--h': (Math.abs(x.v - 100) / all).toFixed(4) }} onClick={() => set({ pick: x.y })}><i /><span className="bulb" aria-hidden="true"><img src={`img/${pre(s.crop)}on${i % 4}.webp`} alt="" draggable="false" /><img className="bad" src={`img/${pre(s.crop)}on${i % 4}b.webp`} alt="" draggable="false" /></span><b>{`’${String(x.y).slice(2)}`}</b></button>)}</div>;
}
function Fan({ s, t, rate }) {
  const c = CROPS[s.crop], ahead = Math.ceil(c.max / 30.44), steps = ahead * 2, ref = useRef(null), key = [s.crop, s.market, s.month, s.wait, s.price, rate].join(), [read, setRead] = useState({ key, i: null });
  const ds = path(marketsOf(s.crop)[s.market], s.month, ahead).map(q => ({ d: q.d, lo: q.lo * s.price, mid: q.mid * s.price, hi: q.hi * s.price, need: s.price / left(rate, q.d, c) }));
  const max = Math.max(...ds.map(q => Math.max(q.hi, q.need))) * 1.06, step = [100, 200, 500, 1000, 2000, 5000, 10000].find(k => max / k <= 5) || 20000, X = d => LX + d / (ahead * 30.44) * (W - LX - 16), Y = v => H - 42 - v / max * (H - 56), P = k => ds.map(q => `${X(q.d).toFixed(1)} ${Y(q[k]).toFixed(1)}`), ticks = []; for (let v = 0; v <= max; v += step) ticks.push(v);
  const fit = i => Math.max(0, Math.min(steps, i)), i = read.key === key && read.i !== null ? read.i : Math.max(1, fit(Math.round(s.wait / 15.22))), q = ds[i], go = i => setRead({ key, i: fit(i) });
  const at = e => { const r = ref.current.getBoundingClientRect(); go(Math.round(((e.clientX - r.left) / r.width * W - LX) / (W - LX - 16) * steps)); };
  return <figure><figcaption>{t('usual')}</figcaption>
    <svg id="path" dir="ltr" viewBox={`0 0 ${W} ${H}`} tabIndex="0" role="img" aria-labelledby="pathnote" ref={ref} onPointerMove={at} onPointerDown={at} onKeyDown={e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); go(i + k); } }}>
      {ticks.map(v => <g key={v}><line className="gr" x1={LX} x2={W - 16} y1={Y(v)} y2={Y(v)} /><text x={LX - 8} y={Y(v) + 6} textAnchor="end">{inr(v)}</text></g>)}{Array.from({ length: ahead + 1 }, (_, i) => <text key={i} x={X(i * 30.44)} y={H - 8} textAnchor={i === ahead ? 'end' : 'middle'}>{monthName(s.lang, (s.month + i) % 12, 'short')}</text>)}
      <path className="bd" d={`M${P('lo').join('L')}L${P('hi').reverse().join('L')}Z`} /><path className="nd" d={'M' + P('need').join('L')} /><path className="md" d={'M' + P('mid').join('L')} /><g className="cur" transform={`translate(${X(q.d)} 0)`}><line y1="10" y2={H - 42} /><circle r="7" cy={Y(q.mid)} /></g></svg>
    <ul className="key" id="pathnote">{[['mdk', 'midyr', '₹' + inr(q.mid)], ['bdk', 'most', `₹${inr(q.lo)} – ₹${inr(q.hi)}`], ['ndk', 'needp', '₹' + inr(q.need)]].map(([c, k, v]) => <li className={c} key={c}><span>{t(k)}</span><b dir="ltr">{v}</b></li>)}</ul></figure>;
}
export function Past() {
  const t = useT(), s = useSlow(), c = CROPS[s.crop], { bad, n } = sample(s), days = daysStored(s), L = official(s), o = outlook(marketsOf(s.crop)[s.market], { month: s.month, wait: s.wait, bad, n, daysStored: days, crop: c });
  const pick = o.ys.some(x => x.y === s.pick) ? s.pick : o.ys.at(-1)?.y, p = o.ys.find(x => x.y === pick), now = s.quintals * (1 - bad / n) * s.price, rows = [['now', now], ['bady', o.low / 100 * now], ['midyr', o.mid / 100 * now], ['goody', o.high / 100 * now]], mx = Math.max(...rows.map(r => r[1]));
  return <section className="sheet past" id="past" data-say="past pastb"><div className="wrap">
    <div className="head"><Head k="past" /><p>{t('pastb')}</p></div>
    <div className="picks"><div><label htmlFor="market">{t('market')}</label><select id="market" value={s.market} onChange={e => setMarket(e.target.value)}>{Object.keys(marketsOf(s.crop)).map(id => <option key={id} value={id}>{placeName(id, s.lang)}</option>)}</select></div><div><label htmlFor="month">{t('month')}</label><select id="month" value={s.month} onChange={e => setMonth(+e.target.value)}>{Array.from({ length: 12 }, (_, m) => <option key={m} value={m}>{monthName(s.lang, m)}</option>)}</select></div>
      <p className="official"><span id="official">{t('official', { m: `${monthName(s.lang, L.m)} ${L.y}`, p: inr(L.price) })}</span> <button className="link" id="usep" hidden={Math.abs(s.price - L.price) < 26} onClick={() => usePrice(L.price)}>{t('usep')}</button></p></div>
    <div className="paidrow"><p className="paid" id="paid" aria-live="polite">{t('paid', { d: s.wait, k: o.wins, n: o.N })}</p><Listen id="past" of="past" className="round" quiet /></div>
    <div className="yardbox" dir="ltr"><span className="side sup">{t('gained')}</span><span className="side sdn">{t('lost')}</span><Yard s={s} o={o} t={t} pick={pick} /></div>
    <p className="yrnote" id="yrnote" aria-live="polite" data-up={!!p && p.v > 100}>{p ? t('yr', { y: p.y, p: inr(p.v) }) : ''}</p><ul className="sr" id="yeartable">{o.ys.map(x => <li key={x.y}>{t('yr', { y: x.y, p: Math.round(x.v) })}</li>)}</ul>
    <div className="pastgrid"><Fan s={s} t={t} rate={spoilRate({ bad, n, daysStored: days, crop: c }).mid} /><dl className="money cases" id="cases">{rows.map(([k, v]) => <div key={k}><dt>{t(k)}</dt><dd>₹{inr(Math.round(v / 100) * 100)}</dd><i style={{ '--p': v / mx }} /></div>)}</dl></div>
    <p className="small">{t('psrc')}</p>
  </div></section>;
}
