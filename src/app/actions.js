// Everything a farmer can change, in one place.
import { flushSync } from 'react-dom';
import { decide } from '../calc.js';
import { CROPS, isCrop } from '../crops.js';
import { similar, wquant } from '../market.js';
import { latest, marketsOf } from '../markets.js';
import { S } from '../strings.js';
import { calm, disk, freshCheck, get, newTray, set } from './store.js';
import { clamp, inr, t } from './text.js';
import { hush } from './voice.js';
import { engine } from './engine.js';
export const YR = [.6, 2.6], INC = { price: 50, quintals: 5, wait: 5, expected: 50 };
const LIM = { price: () => [100, 60000], quintals: () => [1, 5000], wait: () => [5, CROPS[get().crop].max], expected: () => [50, 150000] };
export const sample = (s = get()) => ({ bad: s.pastBad + s.bad.size, n: s.pastN + 20 }), daysStored = (s = get()) => s.months * CROPS[s.crop].unit;
export const calc = (s = get(), over = {}) => decide({ ...sample(s), daysStored: daysStored(s), crop: CROPS[s.crop], price: s.price, quintals: s.quintals, wait: s.wait, expected: s.expected, ...over });
export const verdictKey = r => ({ sell: 'vSell', wait: 'vWait', close: 'vClose' })[r.verdict], needText = (r, d) => t('need', { d, p: inr(Math.ceil(r.need / 10) * 10) });
const inPad = (v, price) => clamp(v, Math.round(price * YR[0]), Math.round(price * YR[1]));
// past seasons at this market, around this time of year
export const like = (s = get()) => similar(marketsOf(s.crop)[s.market], { month: s.month, wait: s.wait });
// until the farmer says what price they expect, use the middle of those
export function change(patch) {
  const s = { ...get(), ...patch }; if (!s.own) { const mid = wquant(like(s), .5) * s.price; patch = { ...patch, expected: inPad(Math.round(mid / 10) * 10, s.price) }; }
  set(patch);
}
export function setNumber(k, v) {
  const [lo, hi] = LIM[k](), patch = { [k]: clamp(Math.round(v), lo, hi) }; if (k === 'expected') return set({ ...patch, own: true }); if (k === 'quintals') return set(patch);
  if (k === 'price' && get().own) patch.expected = inPad(get().expected, patch.price); change(patch);
}
export const usePrice = (p, patch = {}) => change({ ...patch, price: clamp(p, 100, 60000), own: false });
export const official = (s = get()) => latest(s.market, s.crop);
export const setMarket = market => usePrice(latest(market, get().crop).price, { market, pick: null }), setMonth = month => usePrice(get().price, { month, pick: null });
export function toggleBad(i) { const bad = new Set(get().bad); bad.has(i) ? bad.delete(i) : bad.add(i); navigator.vibrate?.(10); set({ bad }); }
export const checkMore = () => { const s = get(); set({ pastBad: s.pastBad + s.bad.size, pastN: s.pastN + 20, bad: new Set(), tray: newTray() }); };
export const startAgain = () => set({ pastBad: 0, pastN: 0, bad: new Set(), tray: newTray() });
let gone; export function toast(m) { set({ toast: m }); clearTimeout(gone); gone = setTimeout(() => set({ toast: '' }), 3600); }
export const root = () => { const { lang, crop } = get(); document.documentElement.lang = lang; document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr'; document.body.dataset.kind = crop; document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(document.body).getPropertyValue('--ground').trim()); };
// the page fades for a moment, changes, and keeps the reader on the same spot although the text length differs
function swap(fn, then) {
  const go = () => { const back = engine.anchor(); flushSync(() => { fn(); root(); }); then?.(); engine.measure(); back(); requestAnimationFrame(() => document.body.classList.remove('sw')); };
  if (calm.matches) return go(); document.body.classList.add('sw'); setTimeout(go, 160);
}
export function setLang(l) { if (!Object.hasOwn(S, l) || l === get().lang) return; hush(); disk.set('parat-lang', l); engine.kick(); swap(() => set({ lang: l })); }
export function setCrop(c) {
  if (!isCrop(c) || c === get().crop) return; hush(); disk.set('parat-crop', c);
  swap(() => { const L = marketsOf(c), m = get().market; change(freshCheck(c, L[m] ? m : Object.keys(L)[0])); }, () => engine.useCrop(c));
}
