import { S, LANGS } from '../strings.js';
import { C } from '../crop-strings.js';
import { CROPS } from '../crops.js';
import { get, useApp } from './store.js';
export { LANGS, C };
export const inr = n => Math.round(n).toLocaleString('en-IN');
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ease = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
export const iso = s => get().lang === 'ur' ? s.replace(/₹[\d,]+(\.\d+)?/g, '\u2066$&\u2069') : s; // keep ₹ in front of the number in right-to-left text
export const pre = (c = get().crop) => c === 'onion' ? '' : c + '-', cropName = (c, l = get().lang) => c === 'onion' ? LANGS[l][1] : C[l][c];
// onion has its own wording; the other crops share a set that names no crop, so the grammar holds in every language
export function t(k, v) {
  const { lang, crop } = get(), c = CROPS[crop], o = crop !== 'onion' && C[lang][k] || S[lang][k] || C[lang][k], a = { c: cropName(crop), d: c.days, p: Math.round(c.story.reduce((x, y) => x + y)), ...v };
  return iso(o.replace(/\{(\w)\}/g, (_, x) => a[x]));
}
export const useT = () => { useApp(s => s.lang); useApp(s => s.crop); return t; };
