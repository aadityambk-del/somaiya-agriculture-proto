// The 20-item check and the pad: x is days, y is price as a multiple of today's price.
import { memo, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { left } from '../calc.js';
import { CROPS } from '../crops.js';
import { odds, wilson } from '../market.js';
import { YR, calc, change, checkMore, like, needText, sample, startAgain, toggleBad, verdictKey } from './actions.js';
import { Bulb, Crops, Head, Listen, Money, Stepper } from './parts.jsx';
import { calm, get, set, useApp, useSlow } from './store.js';
import { clamp, ease, inr, lerp, useT } from './text.js';
const replay = e => { e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); };
function Tray() {
  const bad = useApp(s => s.bad), tray = useApp(s => s.tray), pastN = useApp(s => s.pastN), ref = useRef(null);
  useLayoutEffect(() => replay(ref.current), [tray]);
  useEffect(() => { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { replay(e.target); o.disconnect(); } }, { threshold: .3 }); o.observe(ref.current); return () => o.disconnect(); }, []);
  return <div className="tray" id="tray" ref={ref}>{Array.from({ length: 20 }, (_, i) => <button className="on" key={tray + '-' + i} aria-pressed={bad.has(i)} aria-label={i + 1} style={{ '--i': i, '--rot': `${((i * 37) % 26) - 13}deg` }} onClick={() => toggleBad(i)}><Bulb g={(i * 7 + (i / 5 | 0) + pastN / 20) % 4} /></button>)}</div>;
}
const yOf = (p, price) => 100 - (p / price - YR[0]) / (YR[1] - YR[0]) * 100;
function Zones({ s }) { // the coloured areas change only when the heap or the price does, not while dragging
  const { bad: k, n } = sample(s), max = CROPS[s.crop].max, d = useMemo(() => {
    const line = key => Array.from({ length: 25 }, (_, i) => { const d = i * max / 24; return [i / 24 * 100, clamp(yOf(d ? calc(s, { wait: d })[key] : s.price, s.price), -5, 105)]; }), P = a => a.map(p => p.map(x => x.toFixed(2)).join(' ')).join('L'), hi = line('needHi'), lo = line('needLo');
    return { zw: `M0 0L${P(hi)}L100 0Z`, zc: `M${P(hi)}L${P([...lo].reverse())}Z`, ln: 'M' + P(line('need')) };
  }, [s.crop, k, n, s.price, s.months]);
  return <svg id="padsvg" preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden="true"><rect className="zs" width="100" height="100" /><path className="zc" id="zc" d={d.zc} /><path className="zw" id="zw" d={d.zw} /><path className="ln" id="ln" d={d.ln} /></svg>;
}
function Pad({ touched }) {
  const t = useT(), s = useApp(), max = CROPS[s.crop].max, pad = useRef(null), drag = useRef(null), move = useRef({ pos: null, held: false, id: 0 });
  const target = { x: s.wait / max * 100, y: clamp(yOf(s.expected, s.price), 0, 100) };
  const place = () => { const { pos } = move.current; drag.current.style.transform = `translate(${pos.x / 100 * pad.current.clientWidth}px,${pos.y / 100 * pad.current.clientHeight}px)`; };
  useLayoutEffect(() => { move.current.pos = null; }, [s.crop]);
  useLayoutEffect(() => { // the bulb glides to where the numbers say, and stops the loop once it is there
    const m = move.current; m.target = target; if (!m.pos || calm.matches) { m.pos = { ...target }; return place(); } if (m.id) return; let last = performance.now();
    m.id = requestAnimationFrame(function f(now) { const dt = Math.min(.05, Math.max(0, now - last) / 1000), k = 1 - Math.exp(-dt * (m.held ? 40 : 14)); last = now; m.pos.x = lerp(m.pos.x, m.target.x, k); m.pos.y = lerp(m.pos.y, m.target.y, k); const far = Math.abs(m.pos.x - m.target.x) + Math.abs(m.pos.y - m.target.y) > .02; place(); m.id = far ? requestAnimationFrame(f) : 0; });
  }, [target.x, target.y]);
  useEffect(() => { addEventListener('resize', place); return () => removeEventListener('resize', place); }, []);
  useEffect(() => { // the first time the pad is seen, the bulb shows how it is dragged: sell, unsure, wait
    const o = new IntersectionObserver(([e]) => { if (!e.isIntersecting || calm.matches) return; o.disconnect(); if (touched.current) return; const s = get(), end = [s.wait, s.expected], max = CROPS[s.crop].max, P = [[max * .8, s.price * .85], [max * .67, s.price * 1.13], end], t0 = performance.now(), box = pad.current; box.classList.add('held');
      (function go(n) { if (touched.current || get().crop !== s.crop) return box.classList.remove('held'); const u = clamp((n - t0) / 3000, 0, 1) * 2, i = Math.min(1, Math.floor(u)), k = ease((u - i) * 1.35 - .15); if (u < 2) { set({ wait: Math.round(lerp(P[i][0], P[i + 1][0], k)), expected: Math.round(lerp(P[i][1], P[i + 1][1], k) / 10) * 10 }); requestAnimationFrame(go); } else { set({ wait: end[0], expected: end[1] }); box.classList.remove('held'); } })(t0); }, { threshold: .8 });
    o.observe(pad.current); return () => o.disconnect();
  }, []);
  const from = e => { const r = pad.current.getBoundingClientRect(); set({ own: true, wait: clamp(Math.round((e.clientX - r.left) / r.width * max), 5, max), expected: Math.max(10, Math.round(s.price * lerp(YR[1], YR[0], clamp((e.clientY - r.top) / r.height, 0, 1)) / 10) * 10) }); };
  const drop = () => { move.current.held = false; pad.current.classList.remove('held'); };
  const key = e => { const m = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!m) return; e.preventDefault(); const s = get(); set({ own: true, wait: clamp(s.wait + m[0], 5, max), expected: clamp(s.expected + m[1] * Math.max(10, Math.round(s.price / 240) * 10), Math.round(s.price * YR[0]), Math.round(s.price * YR[1])) }); };
  return <div className="pad" id="pad" dir="ltr" ref={pad} onPointerDown={e => { if (e.button) return; move.current.held = true; pad.current.setPointerCapture(e.pointerId); pad.current.classList.add('held'); from(e); }} onPointerMove={e => { if (move.current.held) from(e); }} onPointerUp={drop} onPointerCancel={drop}>
    <Zones s={s} /><span className="zone zwt">{t('wait')}</span><span className="zone zst">{t('sell')}</span><button className="drag" id="drag" aria-describedby="draghelp" ref={drag} onKeyDown={key}><Bulb /></button>
  </div>;
}
const Answer = memo(function Answer({ touched }) {
  const t = useT(), s = useApp(), r = calc(s), top = Math.max(r.now, r.later), v = useRef(null);
  useLayoutEffect(() => { const e = v.current; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); }, [r.verdict]);
  return <div className="right" id="answer" data-v={r.verdict}>
    <div className="ansTop"><div aria-live="polite"><p className="verdict" id="verdict" ref={v}>{t(verdictKey(r))}</p><p className="need" id="need">{needText(r, s.wait)}</p></div><Listen id="answer" of="answer" className="round" quiet /></div>
    <Pad touched={touched} /><p className="hint" id="draghelp">{t('drag')}</p>
    <div className="two"><div className="field"><label htmlFor="wait">{t('days')}</label><Stepper k="wait" /></div><div className="field"><label htmlFor="expected">{t('exp')}</label><Stepper k="expected" /></div></div>
    <dl className="money"><div><dt>{t('now')}</dt><Money id="mnow" value={r.now} /><i id="bnow" style={{ '--p': r.now / top }} /></div><div><dt id="laterlab">{t('later', { d: s.wait })}</dt><Money id="mlater" value={r.later} /><i id="blater" style={{ '--p': r.later / top }} /></div></dl>
    <p className="small">{t('est')}</p><p className="small" id="room" hidden={s.crop === 'onion'}>{t('room')}</p>
  </div>;
});
// the same answer to one decimal place, each with the range it could really lie in
const pc = x => (x * 100).toFixed(1) + '%';
const Exact = memo(function Exact() {
  const t = useT(), s = useSlow(), c = CROPS[s.crop], { bad, n } = sample(s), r = calc(s), week = q => 1 - left(q, 7, c), kept = q => left(q, s.wait, c), o = odds(like(s), r.leftShare), top = Math.max(r.needHi, s.price) * 1.08, low = s.price * .9, X = v => (v - low) / (top - low), rs = v => '₹' + inr(v);
  const rows = [['xbad', pc(bad / n), wilson(bad, n), pc, x => x], ['xweek', pc(week(r.r.mid)), [week(r.r.lo), week(r.r.hi)], pc, x => x * 5, week(r.r.mid)], ['xleft', pc(r.leftShare), [kept(r.r.hi), kept(r.r.lo)], pc, x => x, r.leftShare], ['xneed', rs(r.need), [r.needLo, r.needHi], rs, X, r.need], ['xrise', '₹' + ((r.need - s.price) / s.wait).toFixed(1), [(r.needLo - s.price) / s.wait, (r.needHi - s.price) / s.wait], v => '₹' + v.toFixed(1), v => v * s.wait / (top - s.price), (r.need - s.price) / s.wait], ['xchance', pc(o.p), [o.lo, o.hi], pc, x => x, o.p]];
  return <section className="exact" id="exact" aria-labelledby="exacth"><h3 id="exacth">{t('exact')}</h3><dl>{rows.map(([k, v, [a, b], f, x, m = bad / n]) => <div key={k}><dt>{t(k, { d: s.wait })}</dt><dd id={k} dir="ltr">{v}</dd><i className="rng" aria-hidden="true" style={{ '--a': clamp(x(a), 0, 1), '--b': clamp(x(b), 0, 1), '--m': clamp(x(m), 0, 1) }} /><small>{t('xrange', { a: f(a), b: f(b) })}</small></div>)}</dl><p className="small">{t('xnote', { n: o.n })}</p></section>;
});
export function Check() { // listens only to what it shows, so a drag on the pad redraws the answer and nothing else
  useApp(s => s.bad); useApp(s => s.tray); useApp(s => s.months); const t = useT(), s = get(), { bad: k, n } = sample(s), touched = useRef(false), more = useRef(null), touch = () => { touched.current = true; }, checked = e => { if (e.key !== 'Tab' && !get().checked) set({ checked: true }); };
  return <section className="sheet tool" id="check" data-say="@verdict" onPointerDownCapture={touch} onKeyDownCapture={touch}><div className="wrap">
    <div className="head"><Head k="take" /><p>{t('takeb')}</p></div><Crops />
    <div className="cols"><div className="left" onPointerDown={checked} onKeyDown={checked}>
      <Tray /><div className="trayrow"><output id="badn" className="badn">{t('badn', { k, n })}</output><span><button className="link" id="more" ref={more} onClick={checkMore}>{t('more20')}</button><button className="link" id="reset" hidden={!(n > 20 || k)} onClick={() => { startAgain(); more.current.focus({ preventScroll: true }); }}>{t('reset')}</button></span></div>
      <fieldset className="months"><legend>{t(s.crop === 'apple' ? 'storedw' : 'stored')}</legend><div id="months">{Array.from({ length: CROPS[s.crop].steps }, (_, i) => <button key={i} data-m={i + 1} aria-pressed={s.months === i + 1} onClick={() => set({ months: i + 1 })}>{i + 1}</button>)}</div></fieldset>
      <div className="two"><div className="field"><label htmlFor="price">{t('price')}</label><Stepper k="price" /><small>{t('perq')}</small></div><div className="field"><label htmlFor="quintals">{t('qty')}</label><Stepper k="quintals" /><small>{t('quin')}</small></div></div>
    </div><Answer touched={touched} /></div><Exact />
  </div></section>;
}
