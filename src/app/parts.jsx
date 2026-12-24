// Small pieces used in several places.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { placeName } from '../places.js';
import { NAMES } from '../crops.js';
import { INC, calc, official, sample, setCrop, setNumber, verdictKey } from './actions.js';
import { engine } from './engine.js';
import { calm, get, set, useApp, useSlow } from './store.js';
import { cropName, inr, iso, pre, useT } from './text.js';
import { current, readAnswer, readPast, readSection } from './voice.js';
export const Speaker = () => <svg className="spk" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" /><path className="w1" d="M16 9c1.3 1.5 1.3 4.500 0 6" /><path className="w2" d="M18.500 6.500c3 3 3 8 0 11" /></svg>;
export const Tiles = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h6v6H4zM14 5h6v6h-6zM4 15h6v5H4zM14 15h6v5h-6z" /></svg>;
/* headlines: letters rise from a blur. Only Latin is split into letters; other scripts would break apart, so they move by word */
export function Head({ k, as: Tag = 'h2', id, watch = true }) {
  const t = useT(), text = t(k), en = get().lang === 'en', ref = useRef(null), first = useRef(true); let n = 0;
  useLayoutEffect(() => { const e = ref.current; if (first.current) { first.current = false; return; } if (e.classList.contains('in')) { e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); } }, [text]);
  useEffect(() => { if (!watch || calm.matches) return; const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { e.target.classList.add('in'); o.disconnect(); } }, { threshold: .3 }); o.observe(ref.current); return () => o.disconnect(); }, [watch]);
  if (calm.matches) return <Tag id={id} ref={ref}>{text}</Tag>;
  return <Tag id={id} ref={ref} className="sp" aria-label={text} style={{ '--st': en ? '20ms' : '85ms' }}>{text.split(' ').flatMap((w, i) => [i ? ' ' : '', <span className="w" aria-hidden="true" key={text + i}>{(en ? [...w] : [w]).map((c, j) => <span className="c" style={{ '--n': n++ }} key={j}>{c}</span>)}</span>])}</Tag>;
}
export function Listen({ id, of, className = 'btn ghost', quiet }) {
  const t = useT(), on = useApp(s => s.talking === id), hide = useApp(s => id === 'fab' && s.fabHide);
  const go = e => of === 'answer' ? readAnswer(id) : of === 'past' ? readPast(id) : readSection(id === 'fab' ? current() : e.currentTarget.closest('section'), id);
  return <button id={id === 'fab' ? id : undefined} className={className + (on ? ' talking' : '') + (hide ? ' hide' : '')} onClick={go}><Speaker /><span className={quiet ? 'sr' : undefined}>{t('listen')}</span></button>;
}
export const Bulb = ({ g = 0, size = true }) => { const crop = useApp(s => s.crop), wh = size ? { width: 300, height: 300 } : {}; return <span className="bulb" aria-hidden="true"><img src={`img/${pre(crop)}on${g}.webp`} alt="" draggable="false" {...wh} /><img className="bad" src={`img/${pre(crop)}on${g}b.webp`} alt="" draggable="false" {...wh} /></span>; };
export function Crops({ className = '' }) {
  const t = useT(), { crop } = get();
  return <div className={('crops ' + className).trim()} role="group" aria-label={t('cropq')}>{NAMES.map(c => <button key={c} data-crop={c} aria-pressed={c === crop} onClick={() => setCrop(c)}><img src={`img/${pre(c)}on0.webp`} alt="" width="40" height="40" /><span>{cropName(c)}</span></button>)}</div>;
}
/* the dashboard: jump straight to a part */
export function Jump({ to, children, ...rest }) { return <a href={'#' + to} data-jump="" {...rest} onClick={e => { e.preventDefault(); e.stopPropagation(); if (get().menu) set({ menu: false }); history.replaceState(null, '', '#' + to); engine.jump(to); }}>{children}</a>; }
export function Dash({ className = '' }) {
  const t = useT(), s = useSlow(), L = official(s), { bad, n } = sample(s), worth = Math.max(1, Math.round(s.quintals * (1 - bad / n))) * (s.want ?? s.price);
  const rows = [['check', `${pre(s.crop)}on1b`, 'cta', s.checked ? t(verdictKey(calc(s))) : ''], ['past', `${pre(s.crop)}on2`, 'dpast', iso(`${placeName(s.market, s.lang)} ₹${inr(L.price)}`)], ['sell', 'crate', 'dsell', iso('₹' + inr(worth))], ['store', 'store', 'dstore'], ['call', 'phone', 'dphone'], ['story', `${pre(s.crop)}on0b`, 'dwhy']];
  return <nav className={('dash ' + className).trim()} aria-labelledby="menuh">{rows.map(([to, im, k, v]) => <Jump to={to} key={to} hidden={to === 'store' && s.crop === 'apple'}><img src={`img/${im}.webp`} alt="" loading="lazy" /><b>{t(k)}</b>{v !== undefined && <span>{v}</span>}</Jump>)}</nav>;
}
/* a number with minus and plus. Holding a button keeps counting; typing is checked when the farmer leaves the box */
export function Stepper({ k }) {
  const v = useApp(s => s[k]), inc = INC[k], [draft, setDraft] = useState(null), timer = useRef([]);
  const stop = () => { clearTimeout(timer.current[0]); clearInterval(timer.current[1]); }, step = d => { setDraft(null); const x = get()[k]; setNumber(k, (d > 0 ? Math.floor(x / inc) : Math.ceil(x / inc)) * inc + d * inc); };
  const done = () => { if (draft === null) return; const x = +draft.replace(/[^\d]/g, ''); setDraft(null); if (x && draft !== inr(v)) setNumber(k, x); }; useEffect(() => stop, []);
  const btn = d => <button aria-label={(d > 0 ? '+' : '−') + inc} onPointerDown={e => { if (e.button) return; stop(); timer.current[0] = setTimeout(() => { timer.current[1] = setInterval(() => step(d), 80); }, 420); }} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onClick={() => step(d)} onContextMenu={e => e.preventDefault()}>{d > 0 ? '+' : '−'}</button>;
  return <div className="step">{btn(-1)}<input id={k} inputMode="numeric" autoComplete="off" value={draft ?? inr(v)} onChange={e => setDraft(e.target.value)} onFocus={e => e.target.select()} onBlur={done} onKeyDown={e => { if (e.key === 'Enter') done(); }} />{btn(1)}</div>;
}
export function Dialog({ name, id, labelledby, children }) {
  const open = useApp(s => s[name]), ref = useRef(null);
  useLayoutEffect(() => { const d = ref.current; if (open && !d.open) { d.showModal(); engine.lock(true); } if (!open && d.open) d.close(); }, [open]);
  return <dialog id={id} aria-labelledby={labelledby} ref={ref} onClose={() => { set({ [name]: false }); engine.lock(false); }} onClick={e => { if (e.target === ref.current) set({ [name]: false }); }}><div className="langbox">{children}</div></dialog>;
}
/* a rupee amount that counts to its new value */
export function Money({ id, value }) {
  const ref = useRef(null), at = useRef(0);
  useLayoutEffect(() => { const put = v => { at.current = v; ref.current.textContent = '₹' + inr(v); }; if (calm.matches || document.hidden) return put(value); const from = at.current, s = performance.now(); let id; put(from); (function f(n) { const p = Math.min(1, Math.max(0, (n - s) / 360)); put(from + (value - from) * (1 - (1 - p) ** 3)); if (p < 1) id = requestAnimationFrame(f); })(s); return () => cancelAnimationFrame(id); }, [value]);
  return <dd id={id} ref={ref} />;
}
